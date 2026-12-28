# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Prepare the plugin directory and matching reproducible sources without publishing."""
import argparse
import hashlib
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
parser.add_argument("--labels", choices=("both", "de", "en"), default="both",
                    help="Fixed labels for a local build. Use the default for distribution. Message language is set in LM Studio.")
args = parser.parse_args()
output = args.output
pkg = json.loads((root / "package.json").read_bytes())
lock = json.loads((root / "package-lock.json").read_bytes())
manifest = json.loads((root / "manifest.json").read_bytes())
if (manifest["owner"], manifest["name"]) != ("novaspace", "nextcloud-connector"):
    raise ValueError("Unexpected plugin identity")
if pkg["version"] != lock["version"] or pkg["version"] != lock["packages"][""]["version"]:
    raise ValueError("Version mismatch between package and lock")
client = f'name: "{pkg["name"]}", version: "{pkg["version"]}"'
bundle = (root / "dist/index.cjs").read_text(encoding="utf-8")
if client not in bundle or f'coreVersion = "{pkg["novaSpaceCore"]}"' not in bundle:
    raise ValueError("Rebuild before packaging: client version does not match package")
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
    unit["novaSpaceCore"] = pkg["novaSpaceCore"]
    unit["dependencies"] = {"@lmstudio/sdk": pkg["dependencies"]["@lmstudio/sdk"]}
    document("Plugin/package.json", unit)
    document("Plugin/package-lock.json", {
        "name": unit["name"], "version": unit["version"], "lockfileVersion": 3, "requires": True,
        "packages": {"": {k: unit[k] for k in ("name", "version", "license", "dependencies")},
                     **{k: lock["packages"][k] for k in sorted(names)}}})
    add("Plugin/manifest.json", root / "manifest.json")
    add("Plugin/README.md", root / "HUB.md")
    for guide in ("QUICKSTART.en.md", "TOOLS.en.md"):
        add("Plugin/" + guide, root / guide)
    header = "// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>\n// SPDX-License-Identifier: AGPL-3.0-or-later\n"
    entry = 'export { main } from "../connector.cjs";\n'
    if args.labels != "both":
        entry = ('import type { PluginContext } from "@lmstudio/sdk";\n'
                 'import { mainWithLabels } from "../connector.cjs";\n'
                 f'export function main(context: PluginContext) {{ return mainWithLabels(context, "{args.labels}"); }}\n')
    add("Plugin/src/index.ts", header + entry)
    add("Plugin/connector.d.cts", header + 'import type { PluginContext } from "@lmstudio/sdk";\n'
        'export function main(context: PluginContext): Promise<void>;\n'
        'export function mainWithLabels(context: PluginContext, labels: "de" | "en"): Promise<void>;\n')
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
template = (root / "tools/Start.cmd.in").read_text(encoding="ascii")
startup = template.replace("@VERSION@", pkg["version"]).replace("@SDK@", pkg["dependencies"]["@lmstudio/sdk"])
add("Start.cmd", startup.replace("\n", "\r\n"))
add("Quellen/tools/Start.cmd.in", template)
for name in ("README.md", "QUICKSTART.en.md", "TOOLS.en.md", "PRUEFUNG.md", "FREIGABE.md"):
    add(name, root / name)
for name in ("README.md", "QUICKSTART.en.md", "TOOLS.en.md", "tests/quickstart.test.cjs", "tests/release.test.cjs",
             "PRUEFUNG.md", "HUB.md", "FREIGABE.md", "manifest.json",
             "src/tools.ts", "src/feedback.ts", "src/transfer.ts", "setup/access.cjs", "tests/grants.test.cjs", "tests/transfer.test.cjs", "package.json", "package-lock.json", "tsconfig.json",
             "REUSE.toml", ".gitignore", "src/index.ts", "src/fields.ts", "tests/fields.test.cjs", "src/launch.ts", "src/setup.ts", "src/startup.ts", "src/core.generated.ts",
             "src/setup.generated.ts", "src/build.generated.ts", "setup/info.cjs", "tests/access-display.test.cjs", "src/runtime.ts", "setup/entry.cjs", "setup/view.html",
             "setup/messages.json", "tools/preview.cjs", "tests/i18n-fixture.cjs", "tests/i18n.test.cjs", "tests/service.test.cjs", "tests/startup.test.cjs", "tests/feedback.test.cjs", "tools/embed.cjs",
             "tools/prepare.py", "tools/core-r2-r4.json", "tools/probe-linux.sh", "tools/package.py", "tools/build-plugin.py", "tests/fixture.cjs",
             "tests/setup.test.cjs", "tests/runtime.test.cjs", "tests/session.test.cjs", "fixtures/catalogue.json"):
    add("Quellen/" + name, root / name)
include_tree("Quellen/notices", root / "notices")
add("SHA256SUMS.txt", "".join(hashlib.sha256(v).hexdigest() + "  " + k + "\n" for k,v in sorted(files.items())))
with zipfile.ZipFile(output, "x") as archive:
    for name, value in sorted(files.items()):
        member = zipfile.ZipInfo("NovaSpace-Nextcloud/" + name, (2026, 12, 26, 0, 0, 0))
        member.external_attr = (0o100755 if name.endswith(".sh") else 0o100644) << 16
        archive.writestr(member, value, compress_type=zipfile.ZIP_DEFLATED)
print(output.name, len(files), output.stat().st_size, hashlib.sha256(output.read_bytes()).hexdigest())
