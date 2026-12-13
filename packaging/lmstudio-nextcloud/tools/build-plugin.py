# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Prepare the plugin directory and matching reproducible sources without publishing."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1])
pkg = json.loads((root / "package.json").read_bytes())
lock = json.loads((root / "package-lock.json").read_bytes())
manifest = json.loads((root / "manifest.json").read_bytes())
if (manifest["owner"], manifest["name"]) != ("novaspace", "nextcloud-connector"):
    raise ValueError("Unexpected plugin identity")
files = {}


def add(name, value):
    if name in files or ".." in name.split("/") or name.startswith("/"):
        raise ValueError(name)
    if isinstance(value, Path):
        if value.is_symlink() or not value.resolve().is_relative_to(root):
            raise ValueError("Unexpected file link")
        value = value.read_bytes()
    elif isinstance(value, str):
        value = value.encode("utf-8")
    files[name] = value


def document(name, obj):
    add(name, json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def include_tree(prefix, source):
    for f in sorted(source.rglob("*")):
        if any(part.startswith(".") for part in f.relative_to(source).parts) or f.suffix == ".log":
            continue
        if f.is_file():
            add(prefix + "/" + f.relative_to(source).as_posix(), f)


def plugin():
    names = set()
    queue = ["@lmstudio/sdk"]
    while queue:
        name = "node_modules/" + queue.pop()
        if name in names:
            continue
        entry = lock["packages"][name]
        installed = json.loads((root / name / "package.json").read_bytes())
        if installed["version"] != entry["version"] or entry.get("dev"):
            raise ValueError(name)
        names.add(name)
        queue.extend(entry.get("dependencies", {}).keys())
        queue.extend(dep for dep in entry.get("peerDependencies", {})
                     if not entry.get("peerDependenciesMeta", {}).get(dep, {}).get("optional"))
        include_tree("Plugin/" + name, root / name)
    unit = {k: pkg[k] for k in ("name", "version", "displayName", "description", "private", "license")}
    unit["dependencies"] = {"@lmstudio/sdk": pkg["dependencies"]["@lmstudio/sdk"]}
    document("Plugin/package.json", unit)
    document("Plugin/package-lock.json", {
        "name": unit["name"], "version": unit["version"], "lockfileVersion": 3, "requires": True,
        "packages": {"": {k: unit[k] for k in ("name", "version", "license", "dependencies")},
                     **{k: lock["packages"][k] for k in sorted(names)}}})
    add("Plugin/manifest.json", root / "manifest.json")
    add("Plugin/README.md", root / "HUB.md")
    header = "// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>\n// SPDX-License-Identifier: AGPL-3.0-or-later\n"
    add("Plugin/src/index.ts", header + 'export { main } from "../connector.cjs";\n')
    add("Plugin/connector.d.cts", header + 'import type { PluginContext } from "@lmstudio/sdk";\n'
        'export function main(context: PluginContext): Promise<void>;\n')
    add("Plugin/connector.cjs", root / "dist/index.cjs")
    add("Plugin/connector.cjs.LEGAL.txt", root / "dist/index.cjs.LEGAL.txt")
    add("Plugin/LICENSE", root / "notices/LICENSE")
    include_tree("Plugin/notices/core", root / "notices")
    for package, details in sorted(lock["packages"].items()):
        if not package or details.get("dev"):
            continue
        docs = [x for x in (root / package).iterdir() if x.name.lower().startswith(("license", "notice", "licence"))]
        if not docs:
            raise ValueError("License missing for " + package)
        for doc in sorted(docs):
            name = package.replace("node_modules/", "").replace("/", "_") + "-" + details["version"]
            add("Plugin/notices/dependencies/" + name + "/" + doc.name, doc)


plugin()
for name in ("README.md", "PRUEFUNG.md", "FREIGABE.md"):
    add(name, root / name)
for name in ("README.md", "PRUEFUNG.md", "HUB.md", "FREIGABE.md", "manifest.json",
             "src/tools.ts", "src/transfer.ts", "setup/access.cjs", "tests/grants.test.cjs", "tests/transfer.test.cjs", "package.json", "package-lock.json", "tsconfig.json",
             "REUSE.toml", ".gitignore", "src/index.ts", "src/launch.ts", "src/setup.ts", "src/core.generated.ts",
             "src/setup.generated.ts", "src/runtime.ts", "setup/entry.cjs", "setup/view.html", "tools/embed.cjs",
             "tools/prepare.py", "tools/probe-linux.sh", "tools/package.py", "tools/build-plugin.py", "tests/fixture.cjs",
             "tests/setup.test.cjs", "tests/runtime.test.cjs", "tests/session.test.cjs", "fixtures/catalogue.json"):
    add("Quellen/" + name, root / name)
include_tree("Quellen/notices", root / "notices")
add("SHA256SUMS.txt", "".join(hashlib.sha256(v).hexdigest() + "  " + k + "\n" for k,v in sorted(files.items())))
with zipfile.ZipFile(output, "x") as archive:
    for name, value in sorted(files.items()):
        member = zipfile.ZipInfo("NovaSpace-Nextcloud/" + name, (2026, 12, 13, 0, 0, 0))
        member.external_attr = (0o100755 if name.endswith(".sh") else 0o100644) << 16
        archive.writestr(member, value, compress_type=zipfile.ZIP_DEFLATED)
print(output.name, len(files), output.stat().st_size, hashlib.sha256(output.read_bytes()).hexdigest())
