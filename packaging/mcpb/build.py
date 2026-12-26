# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Build the Linux MCPB from the checked ULC ZIP and preserve the reader and notices."""

import argparse
import hashlib
import io
import json
import subprocess
import tempfile
from pathlib import Path, PurePosixPath
from zipfile import ZIP_STORED, ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
VERSION = "1.38.0-rc.3.1"
STARTER = f"novaspace-ulc-{VERSION}"
ARCHIVE_SHA256 = "97a5f913b1cdb3e7f1c4aa0897deeca768a87a6f67719dcc5421a5bc7aa21a5a"
CONNECTOR_SHA256 = "da29cce01654ea349718992d5a255c14cb95cb4c97a5ce9ded8c129d66cad273"
NODABLE_NOTICE = "licenses/@nodable/entities/LICENSE"
NODABLE_SHA256 = "750cb3fb6362804957ef52caaf9b5c824015be44d494637330d7cd8834d31d40"
ROOT_FILES = {
    "connector.cjs", "connector.cjs.LEGAL.txt", "LICENSE",
    "BUILD.cjs", "package.json", "package-lock.json",
}


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def load_starter(path):
    archive = path.read_bytes()
    if sha256(archive) != ARCHIVE_SHA256:
        raise SystemExit("ULC ZIP does not match the expected SHA-256.")
    payload = {}
    with ZipFile(io.BytesIO(archive)) as starter:
        for info in starter.infolist():
            path = PurePosixPath(info.filename)
            if info.is_dir() or path.parts[:1] != (STARTER,):
                continue
            relative = PurePosixPath(*path.parts[1:])
            if not relative.parts or ".." in relative.parts or "\\" in str(relative):
                raise SystemExit("Unexpected path in starter ZIP.")
            if str(relative) in ROOT_FILES or relative.parts[0] in {"src", "licenses"}:
                if str(relative) in payload:
                    raise SystemExit("Duplicate file in starter ZIP.")
                payload[str(relative)] = starter.read(info)
        fixture = starter.read(f"{STARTER}/fixture.mjs")
    if not ROOT_FILES <= payload.keys() or not all(
        required in payload for required in ("src/stdio.ts", "src/lib/connection-functions.json")
    ) or not any(name.startswith("licenses/") for name in payload):
        raise SystemExit("ULC package is incomplete.")
    if sha256(payload["connector.cjs"]) != CONNECTOR_SHA256:
        raise SystemExit("Connector does not match the published SHA-256.")
    if sha256(payload.get(NODABLE_NOTICE, b"")) != NODABLE_SHA256:
        raise SystemExit("Missing or modified MIT notice for @nodable/entities.")
    return payload, fixture


def build(payload, output):
    manifest = (HERE / "manifest.json").read_bytes()
    spec = json.loads(manifest)
    if (spec["name"] != "novaspace-mcp-connector" or spec["version"] != VERSION
            or spec["server"]["entry_point"] != "connector.cjs"):
        raise SystemExit("Manifest does not match the ULC identity, version or executable.")
    files = {**payload, "manifest.json": manifest,
             "manifest.json.license": (HERE / "manifest.json.license").read_bytes(),
             "README.md": (HERE / "README.md").read_bytes()}
    # Stable paths, bytes, timestamps and permissions without a compressor dependency.
    archive = io.BytesIO()
    with ZipFile(archive, "w", compression=ZIP_STORED) as bundle:
        for name, data in sorted(files.items()):
            entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, data)
    data = archive.getvalue()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(data)
    output.with_suffix(output.suffix + ".sha256").write_text(
        f"{sha256(data)}  {output.name}\n", encoding="ascii"
    )
    print(f"Built {output.name}, SHA-256 {sha256(data)}", flush=True)


def smoke(bundle, fixture):
    with tempfile.TemporaryDirectory(prefix="novaspace mcpb smoke ") as directory:
        work = Path(directory)
        stage, tests = work / "Extracted bundle", work / "Client working directory"
        tests.mkdir()
        with ZipFile(bundle) as archive:
            if archive.testzip() is not None:
                raise SystemExit("MCPB archive failed its integrity check.")
            if sha256(archive.read(NODABLE_NOTICE)) != NODABLE_SHA256:
                raise SystemExit("The MCPB does not contain the expected Nodable notice.")
            archive.extractall(stage)
        spec = json.loads((stage / "manifest.json").read_bytes())
        cfg = spec["server"]["mcp_config"]
        command = cfg["command"]
        args = cfg["args"]
        if command != "node" or len(args) != 2 or args[1] != "${user_config.profile_directory}":
            raise SystemExit("Unexpected MCPB launch configuration.")
        entry = Path(args[0].replace("${__dirname}", str(stage)))
        if entry != stage / spec["server"]["entry_point"]:
            raise SystemExit("MCPB launch path not bound to the unpacked executable.")
        if sha256(entry.read_bytes()) != CONNECTOR_SHA256:
            raise SystemExit("Extracted connector does not match the published SHA-256.")

        # The upstream fixture uses a temporary private profile and a mock Nextcloud.
        # Point it at the exact manifest executable, with a different process cwd.
        source = fixture.decode()
        if source.count("['connector.cjs',directory") != 2 or source.count(
            "new URL('./src/lib/connection-functions.json',import.meta.url)"
        ) != 1:
            raise SystemExit("The upstream fixture layout changed.")
        source = source.replace("['connector.cjs',directory", f"[{json.dumps(str(entry))},directory")
        source = source.replace(
            "new URL('./src/lib/connection-functions.json',import.meta.url)",
            json.dumps(str(stage / "src/lib/connection-functions.json")),
        ).replace("ns-starter-fixture-", "ns starter profile ")
        fixture_path = tests / "fixture.mjs"
        fixture_path.write_text(source, encoding="utf-8")
        missing = subprocess.run(
            [command, str(entry), str(tests / "missing profile")],
            cwd=tests, capture_output=True, timeout=10,
        )
        if missing.returncode != 1 or missing.stdout:
            raise SystemExit("The connector did not reject a missing profile cleanly.")
        for mode in ([], ["--projekt"], ["--kombiniert"]):
            subprocess.run([command, str(fixture_path), *mode], cwd=tests, check=True, timeout=30)
        print("MCPB_SMOKE_OK missing profile, simulated Nextcloud, and paths with spaces", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--starter-zip", type=Path,
                        default=HERE.parents[1] / "downloads" / f"{STARTER}.zip")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--smoke", action="store_true", help="Run the packaged connector against a local fixture.")
    options = parser.parse_args()
    if options.output.suffix != ".mcpb":
        parser.error("--output must end in .mcpb")
    payload, fixture = load_starter(options.starter_zip)
    build(payload, options.output)
    if options.smoke:
        smoke(options.output, fixture)


if __name__ == "__main__":
    main()
