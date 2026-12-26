#!/usr/bin/env python3
# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""NovaSpace · Lokaler Versionsabgleich ohne Netz, Archivinstallation oder Paketaufruf."""
import argparse
import ast
import gzip
import hashlib
import io
import json
import re
import sys
import tarfile
import zipfile
import zlib
from pathlib import Path
from xml.etree import ElementTree as ET

MAX_BYTES = 64 * 1024 * 1024


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def one(values, label):
    values = list(values)
    if len(values) != 1:
        raise ValueError(f"{label} fehlt oder ist mehrdeutig")
    return values[0]


def app_xml(data):
    """Lies nur das Manifest. Begrenze die Größe auch nach der Dekompression."""
    with gzip.GzipFile(fileobj=io.BytesIO(data)) as stream:
        raw = stream.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("Entpacktes App-Archiv zu groß")
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:") as archive:
        member = one((m for m in archive if m.name.endswith("/appinfo/info.xml")), "App-Manifest")
        if (member.name != "novaspace_platform/appinfo/info.xml"
                or not member.isfile() or member.size > 1048576):
            raise ValueError("Unerwartetes App-Manifest")
        return archive.extractfile(member).read()


def gateway_versions(source):
    """Lies die deklarierte Versionsmenge, ohne gateway-setup.py auszuführen."""
    tree = ast.parse(source, filename="gateway-setup.py")
    assignments = (node.value for node in tree.body if isinstance(node, ast.Assign)
                   and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name)
                   and node.targets[0].id == "SUPPORTED_APP_VERSIONS")
    value = one(assignments, "ULC SUPPORTED_APP_VERSIONS")
    if not isinstance(value, ast.Set) or not all(
            isinstance(e, ast.Constant) and isinstance(e.value, str) for e in value.elts):
        raise ValueError("ULC erwartet eine explizite Menge von Versionsnummern")
    return sorted(e.value for e in value.elts)


def ulc_contents(data, prefix):
    """Prüfe die innere SHA256SUMS.txt gegen alle Dateien im ULC-Paket."""
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        members = archive.infolist()
        if sum(m.file_size for m in members) > MAX_BYTES:
            raise ValueError("Entpacktes ULC-ZIP zu groß")
        files = {}
        for member in members:
            if member.is_dir():
                continue
            if not member.filename.startswith(prefix):
                raise ValueError("Unerwarteter ULC-Paketordner")
            name = member.filename[len(prefix):]
            if name in files or ".." in name.split("/") or name.startswith("/"):
                raise ValueError(f"Doppelter oder ungültiger ULC-Pfad {name!r}")
            files[name] = archive.read(member)
    sums = files.pop("SHA256SUMS.txt").decode("utf-8").splitlines()
    if sorted(sums) != sorted(sha(data) + "  " + name for name, data in files.items()):
        raise ValueError("Interne ULC-Prüfsummen stimmen nicht mit dem ZIP überein")
    return files


def check(root, reg):
    errors = []

    def compare(field, actual, expected):
        if type(actual) != type(expected) or actual != expected:
            errors.append(f"{field}: {actual!r} statt {expected!r}")

    def check_app(label, data, entry):
        info = ET.fromstring(data)
        for tag, field in (("id", "app_id"), ("version", "version")):
            compare(f"{label} {tag}", one(info.findall(tag), tag).text, entry[field])
        nc = one(info.findall("dependencies/nextcloud"), "Nextcloud-Abhängigkeit")
        for bound in ("min", "max"):
            compare(f"{label} Nextcloud {bound}", nc.get(bound + "-version"), entry["nextcloud"][bound])

    def download(entry, name):
        if Path(name).name != name:
            raise ValueError("Ungültiger Archivname")
        path = root / "downloads" / name
        if path.stat().st_size > MAX_BYTES:
            raise ValueError("Archiv zu groß")
        data = path.read_bytes()
        digest = sha(data)
        target = one((f for f in entry["dateien"] if f["name"] == name), name)
        compare(entry["id"] + " Archiv", digest, target["sha256"])
        compare(entry["id"] + " Prüfsumme", [s for s in sums if s.endswith("  " + name)],
                [digest + "  " + name])
        return data

    rows = reg["pakete"] + reg["quellstaende"]
    items = {d["id"]: d for d in rows}
    compare("Eindeutige Paketkennungen", len(items), len(rows))
    for entry in reg["pakete"]:
        tag = entry["tag"]
        if tag is not None:
            compare(entry["id"] + " Tag-Endung",
                    tag.endswith(("-v" + entry["version"], "-" + entry["version"])), True)
    for a, b, _ in reg["beziehungen"]:
        compare("Bezug " + a + " / " + b, a in items and b in items, True)

    for key, path in [("lm-konto", "components/local/lmstudio/connector/plugin"),
                      ("lm-nextcloud", "packaging/lmstudio-nextcloud")]:
        d = items[key]
        plug = read(root / path / "manifest.json")
        compare(key + " Produkt", plug["owner"] + "/" + plug["name"], d["plugin"])
        compare(key + " Version", read(root / path / "package.json")["version"], d["version"])
        compare(key + " Revision", plug["revision"], d["revision"])

    d = items["online-main"]
    folder = root / "components/online/connector"
    compare("Online-Paket auf main", read(folder / "package.json")["version"], d["version"])
    ts = (folder / "lib/connector-version.ts").read_text(encoding="utf-8")
    for field, want in [("CONNECTOR_VERSION", d["version"]), ("CONNECTION_CATALOGUE_VERSION", d["katalog"])]:
        compare(field, re.findall(r'(?m)^export const ' + field + r'\s*=\s*"([^"]+)"', ts), [want])

    sums = (root / "downloads/SHA256SUMS.txt").read_text(encoding="utf-8").splitlines()
    xml = root / "components/nextcloud/platform/app/appinfo/info.xml"
    check_app("steuer-entwicklung", xml.read_bytes(), items["steuer-entwicklung"])
    for key in ["steuer-app", "steuer-app-test"]:
        d = items[key]
        name = "novaspace-platform-app-" + d["version"] + ".tar.gz"
        compare(key + " Dateiliste", [f["name"] for f in d["dateien"]], [name])
        check_app(key, app_xml(download(d, name)), d)

    d = items["ulc"]
    server = read(root / "server.json")
    compare("ULC im Register", server["version"], d["version"])
    compare("ULC im Manifest", read(root / "packaging/mcpb/manifest.json")["version"], d["version"])
    mcpb = one((e for e in d["dateien"] if e["name"].endswith(".mcpb")), "MCPB-Ziel")
    url = reg["repository"] + "/releases/download/" + d["tag"] + "/" + mcpb["name"]
    compare("MCPB im Register", [(p["identifier"], p["fileSha256"]) for p in server["packages"]
                                  if p["registryType"] == "mcpb"], [(url, mcpb["sha256"])])

    prefix = "novaspace-ulc-" + d["version"]
    files = ulc_contents(download(d, prefix + ".zip"), prefix + "/")
    app = d["steuer_app"]
    name = "app/novaspace-platform-app-" + d["komponenten"]["novaspace_platform"] + ".tar.gz"
    compare("ULC App-Archiv", [p for p in files if p.startswith("app/") and p.endswith(".tar.gz")], [name])
    compare("ULC App-Prüfsumme", sha(files[name]), app["sha256"])
    check_app("ULC Steuer-App", app_xml(files[name]), app)
    supported = gateway_versions(files["gateway-setup.py"])
    compare("ULC Gateway-Versionen", supported, sorted(app["gateway_unterstuetzt"]))
    compare("ULC Gateway unterstützt mitgelieferte App", app["version"] in supported, True)
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--register", type=Path, default=Path(__file__).with_name("versions.json"))
    args = parser.parse_args()
    try:
        problems = check(args.repo, read(args.register))
    except (OSError, EOFError, ValueError, TypeError, KeyError, AttributeError, IndexError,
            SyntaxError, tarfile.TarError, zipfile.BadZipFile, zlib.error, RuntimeError) as err:
        print("Nicht prüfbar:", err, file=sys.stderr)
        return 2
    for problem in problems:
        print("ABWEICHUNG:", problem)
    print("LM Studio (beide Plugins), ULC (ZIP, App, Gateway, MCPB-Verweis), Online-Quellstand, "
          f"Steuer-App (Entwicklung und zwei Archive): {len(problems)} Abweichung(en).")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
