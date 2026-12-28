# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Build the standalone, reproducible NovaSpace plugin source ZIP with Python 3.11+."""
import argparse
import json
import re
from pathlib import Path
import tomllib
import zipfile

ROOT = Path(__file__).resolve().parent
VERSION = json.loads((ROOT / "plugin/package.json").read_text(encoding="utf-8"))["version"]
if not re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", VERSION):
    raise ValueError("Invalid connector version")
PREFIX = f"NovaSpace-LMStudio-{VERSION}-Quellcode/"
REPO = f"https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v{VERSION}/"
LICENSES = ("AGPL-3.0-or-later", "BSD-2-Clause", "ISC", "LicenseRef-MCP-Transition", "MIT")


def sources():
    """Only take named source files, including the original license notices."""
    manifest = tomllib.loads((ROOT / "REUSE.toml").read_text(encoding="utf-8"))
    paths = {path for group in manifest["annotations"] for path in group["path"]}
    paths.update(("REUSE.toml", "package-source.py"))
    files = {}
    for path in sorted(paths):
        source = ROOT / path
        if source.resolve() != source or not source.is_relative_to(ROOT) or ".." in source.parts:
            raise ValueError(path)
        files[path] = source.read_bytes()
    licenses = ROOT / "LICENSES"
    if not licenses.is_dir():
        licenses = ROOT.parents[3] / "LICENSES"
    for name in LICENSES:
        files[f"LICENSES/{name}.txt"] = (licenses / f"{name}.txt").read_bytes()
    # Resolve links outside this component for readers of the standalone ZIP.
    files["README.md"] = (files["README.md"]
        .replace(b"](../../../../packaging/", f"]({REPO}packaging/".encode())
        .replace(b"](../../../../LICENSES/", b"](LICENSES/")
        .replace(b"](../README.md)", f"]({REPO}components/local/lmstudio/README.md)".encode()))
    notices = "plugin/THIRD_PARTY_NOTICES.md"
    files[notices] = files[notices].replace(b"](../../../../../LICENSES/", b"](../LICENSES/")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    files = sources()
    with zipfile.ZipFile(args.output, "x", compression=zipfile.ZIP_STORED) as archive:
        for path, data in sorted(files.items()):
            info = zipfile.ZipInfo(PREFIX + path, (2026, 12, 26, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data)


if __name__ == "__main__":
    main()
