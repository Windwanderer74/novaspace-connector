#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Build the license-only pilot.18.1 release from the published pilot.18 ZIP."""
import argparse
import copy
import hashlib
import json
import tempfile
import zipfile
from pathlib import Path

OLD = "1.38.0-pilot.18"
NEW = "1.38.0-pilot.18.1"
BASE_SHA256 = "2d30977391372ac5d86edfcfd0de2ea1badde4ab7073451eea73a903557a3ae2"
LICENSE_SHA256 = "750cb3fb6362804957ef52caaf9b5c824015be44d494637330d7cd8834d31d40"
NOTICE = "licenses/@nodable/entities/LICENSE"
MANIFEST = "SHA256SUMS.txt"


def file_digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def build(original, output_dir):
    if file_digest(original) != BASE_SHA256:
        raise ValueError("Expected the published pilot.18 ZIP")
    notice = (Path(__file__).resolve().parents[1] / NOTICE).read_bytes()
    if hashlib.sha256(notice).hexdigest() != LICENSE_SHA256:
        raise ValueError("Expected the upstream LICENSE for @nodable/entities 3.1.0")

    output_dir.mkdir(parents=True, exist_ok=True)
    name = f"novaspace-mcp-{NEW}"
    final_zip = output_dir / (name + ".zip")
    with tempfile.TemporaryDirectory(dir=output_dir) as temporary:
        candidate = Path(temporary) / final_zip.name
        with zipfile.ZipFile(original) as source, zipfile.ZipFile(candidate, "w") as target:
            prefix = f"novaspace-mcp-{OLD}/"
            entries = {item.filename.removeprefix(prefix): item for item in source.infolist()}
            sums = []
            for path in sorted((set(entries) | {NOTICE}) - {MANIFEST}):
                if path == NOTICE:
                    data = notice
                else:
                    data = source.read(entries[path])
                if path in ("README.md", "CHATGPT.md", "package.json", "package-lock.json"):
                    data = data.replace(OLD.encode(), NEW.encode())
                if path == "package-lock.json":
                    dependency = json.loads(data)["packages"]["node_modules/@nodable/entities"]
                    if dependency["version"] != "3.1.0" or dependency["license"] != "MIT":
                        raise ValueError("Unexpected dependency version or license")
                info = copy.copy(entries.get(path, entries["LICENSE"]))
                info.filename = f"{name}/{path}"
                target.writestr(info, data)
                sums.append(f"{hashlib.sha256(data).hexdigest()}  {path}\n")
            info = copy.copy(entries[MANIFEST])
            info.filename = f"{name}/{MANIFEST}"
            target.writestr(info, "".join(sums).encode())
        checksum = Path(temporary) / (final_zip.name + ".sha256")
        checksum.write_bytes(f"{file_digest(candidate)}  {final_zip.name}\n".encode())
        candidate.replace(final_zip)
        checksum.replace(output_dir / checksum.name)
    return final_zip


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path, help="published pilot.18 ZIP")
    parser.add_argument("output_dir", type=Path, help="where to write the ZIP and SHA-256 file")
    arguments = parser.parse_args()
    print(build(arguments.original, arguments.output_dir))
