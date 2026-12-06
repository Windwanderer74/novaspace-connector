#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Run the pinned, local release scan of a NovaSpace Online Connector source archive."""

import argparse
from collections import Counter
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tarfile
import tempfile

from ruamel.yaml import YAML

VERSION = "1.188.0"
RULE_COMMIT = "8eb1ac1eaf0926a8b0434a68552f74edcda40db4"
RULE_ARCHIVE_SHA = "8ed3ded7ad8380329d56ac54885f25654b08bf70db3027523c14d8dc7fcfd8c2"
RULE_CONFIG_SHA = "c065b439080e6113d821d71a344a66702ea551f66a989041eeb60164f5ed7164"
LANGUAGES = {
    ".ts": "TypeScript", ".tsx": "TypeScript", ".js": "JavaScript",
    ".jsx": "JavaScript", ".mjs": "JavaScript", ".php": "PHP", ".py": "Python",
}
RULE_DIRS = (
    "javascript/lang/", "javascript/browser/", "javascript/node-crypto/",
    "typescript/lang/", "typescript/react/", "typescript/mcp/",
    "python/lang/", "python/requests/", "php/lang/",
)
RULE_LANGS = {"js", "javascript", "typescript", "ts", "jsx", "tsx", "py", "python", "php"}
SPECIAL_BUILD_FILE = "build/sites-vite-plugin.ts"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def entries(archive, wanted_root):
    with tarfile.open(archive, "r:gz") as source:
        for member in source:
            if not member.isfile():
                continue
            native = PurePosixPath(member.name)
            parts = native.parts
            if native.is_absolute() or len(parts) < 2 or parts[0] != wanted_root or ".." in parts:
                raise ValueError(f"Unexpected archive path: {member.name}")
            yield PurePosixPath(*parts[1:]).as_posix(), source.extractfile(member).read()


def stage_source(archive, base):
    files = {}
    for path, data in entries(archive, "novaspace-online-connector"):
        if path in files:
            raise ValueError(f"Duplicate source file: {path}")
        files[path] = data
    manifest = json.loads(files.pop("SHA256SUMS.json"))["files"]
    if {p: sha(b) for p, b in files.items()} != manifest:
        raise ValueError("Source archive does not match SHA256SUMS.json")
    if json.loads(files["package.json"])["name"] != "novaspace-online-connector":
        raise ValueError("Expected the Online Connector source archive")
    scope = {
        p: LANGUAGES[PurePosixPath(p).suffix]
        for p in files
        if PurePosixPath(p).suffix in LANGUAGES
        and not p.startswith(("tests/", "snapshots/"))
        and p != "browser/jsloader-mindmap-v1.js"
    }
    for path in scope:
        # Semgrep's default ignore patterns exclude build/. Scan this tracked
        # source file under a separate name and map it back in the summary.
        target = base / ("coverage/sites-vite-plugin.ts" if path == SPECIAL_BUILD_FILE else f"target/{path}")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(files[path])
    return scope


def prepare_rules(archive, destination):
    if sha(archive.read_bytes()) != RULE_ARCHIVE_SHA:
        raise ValueError("Rule archive checksum differs from the pinned input")
    parser = YAML(typ="safe")
    rules = {}
    for path, data in entries(archive, f"semgrep-rules-{RULE_COMMIT}"):
        if not (path.startswith(RULE_DIRS) and "/security/" in path and path.endswith((".yaml", ".yml"))):
            continue
        config = parser.load(data.decode("utf-8"))
        if not isinstance(config, dict) or not isinstance(config.get("rules"), list):
            continue
        for rule in config["rules"]:
            if any("validator" in key or "depends-on" in key or key == "scripts" for key in rule):
                continue
            if not RULE_LANGS.intersection(rule.get("languages", [])):
                continue
            key = path.rsplit(".", 1)[0].replace("/", ".") + "." + rule["id"]
            if key in rules:
                raise ValueError(f"Duplicate rule ID: {key}")
            rules[key] = {**rule, "id": key}
    data = json.dumps({"rules": list(rules.values())}, ensure_ascii=False, default=str).encode("utf-8")
    if sha(data) != RULE_CONFIG_SHA:
        raise ValueError("Selected rules do not match the reviewed local configuration")
    destination.write_bytes(data)
    return len(rules)


def scan(work, output, targets):
    semgrep = Path(sys.executable).absolute().with_name("semgrep")
    env = {
        "PATH": os.defpath, "LANG": "C.UTF-8",
        "SEMGREP_SETTINGS_FILE": str(work / "semgrep-settings.yml"),
        "SEMGREP_SEND_METRICS": "off", "SEMGREP_ENABLE_VERSION_CHECK": "false",
    }
    if subprocess.check_output([semgrep, "--version"], env=env, text=True, timeout=30).strip() != VERSION:
        raise ValueError(f"Expected Semgrep CE {VERSION} in the active Python environment")
    report = output / "semgrep.json"
    args = [
        semgrep, "scan", "--oss-only", "--config", str(work / "rules.json"),
        "--metrics=off", "--disable-version-check", "--no-secrets-validation",
        "--no-rewrite-rule-ids", "--disable-nosem", "--jobs", "2", "--timeout", "15",
        "--json", "--output", str(report), *targets,
    ]
    with (output / "semgrep.log").open("w") as log:
        subprocess.run(args, cwd=work, env=env, stdout=log, stderr=log, check=True, timeout=180)
    return json.loads(report.read_text())


def source_name(path):
    if path == "coverage/sites-vite-plugin.ts":
        return SPECIAL_BUILD_FILE
    return path.removeprefix("target/")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-archive", type=Path, required=True)
    parser.add_argument("--source-commit", required=True, help="Full Git commit ID used to create the archive")
    parser.add_argument("--rules-archive", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True, help="New directory for local reports")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-f0-9]{40}", args.source_commit):
        parser.error("--source-commit must be a full Git commit ID")
    out = args.out.resolve()
    out.mkdir(mode=0o700, parents=True)
    with tempfile.TemporaryDirectory(prefix="novaspace-static-") as workdir:
        work = Path(workdir)
        scope = stage_source(args.source_archive, work)
        rule_count = prepare_rules(args.rules_archive, work / "rules.json")
        targets = ["target"]
        if SPECIAL_BUILD_FILE in scope:
            targets.append("coverage/sites-vite-plugin.ts")
        result = scan(work, out, targets)
    scanned = {source_name(p) for p in result["paths"]["scanned"]}
    partial = {source_name(e["path"]) for e in result.get("errors", []) if e.get("path")}
    findings = Counter((source_name(f["path"]), f["check_id"]) for f in result["results"])
    evidence = {
        "sourceCommit": args.source_commit,
        "sourceArchiveSha256": sha(args.source_archive.read_bytes()),
        "semgrepVersion": result["version"],
        "rulesCommit": RULE_COMMIT,
        "rulesetSha256": RULE_CONFIG_SHA,
        "ruleCount": rule_count,
        "eligibleFilesByLanguage": dict(Counter(scope.values())),
        "completelyScannedFiles": len((scanned & scope.keys()) - partial),
        "partialFiles": sorted(partial),
        "unscannedFiles": sorted(scope.keys() - scanned - partial),
        "otherAnalysisErrors": sum(not e.get("path") for e in result.get("errors", [])),
        "findings": sum(findings.values()),
        "findingsByFileAndRule": [
            {"file": path, "rule": rule, "count": count}
            for (path, rule), count in sorted(findings.items())
        ],
        "status": "review_required",
    }
    (out / "evidence.json").write_text(json.dumps(evidence, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({key: value for key, value in evidence.items() if key != "findingsByFileAndRule"}))


if __name__ == "__main__":
    main()
