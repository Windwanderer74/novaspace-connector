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



CURRENT_PRODUCTS = {"aio-windows", "lm-konto", "lm-nextcloud", "steuer-app", "ulc"}


def current_entries(reg):
    """Trenne aktuelle Ausgaben von historischen Paket- und Quellständen."""
    mapping = reg["aktuelle_ausgaben"]
    if set(mapping) != CURRENT_PRODUCTS or len(set(mapping.values())) != len(mapping):
        raise ValueError("Aktuelle Ausgaben fehlen oder sind mehrdeutig")
    packages = reg["pakete"]
    entries = {product: one((item for item in packages if item["id"] == key), key)
               for product, key in mapping.items()}
    for product, entry in entries.items():
        assets = entry["dateien"] + entry.get("pruefsummendateien", [])
        names = [a["name"] for a in assets]
        if not entry["dateien"] or len(set(names)) != len(names):
            raise ValueError(f"{product}: fehlende oder doppelte Dateinamen")
        for a in assets:
            if (not re.fullmatch(r"[A-Za-z0-9._-]+", a["name"])
                    or a["name"] in (".", "..")
                    or not re.fullmatch(r"[0-9a-f]{64}", a["sha256"])
                    or type(a["bytes"]) is not int or a["bytes"] <= 0):
                raise ValueError(f"{product}: ungültige Dateimetadaten")
        if product == "steuer-app":
            if entry["tag"] is not None or entry["github_vorabversion"] is not None:
                raise ValueError("Separates App-Archiv ist kein GitHub-Release")
        else:
            if (not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", entry["tag"])
                    or not entry["tag"].endswith("-v" + entry["version"])
                    or entry["github_unveraenderlich"] is not True
                    or type(entry["github_vorabversion"]) is not bool
                    or not entry["veroeffentlicht_utc"]
                    or entry["beleg"] != reg["repository"] + "/releases/tag/" + entry["tag"]):
                raise ValueError(f"{product}: ungültige Release-Metadaten")
    tags = [e["tag"] for e in entries.values() if e["tag"] is not None]
    if len(set(tags)) != len(tags):
        raise ValueError("Aktuelle Release-Tags sind nicht eindeutig")
    ulc = entries["ulc"]
    dependency = ulc["steuer_app"]
    # A released client pins the archived server app, not the latest standalone app.
    app = one((p for p in packages if p.get("app_id") == dependency["app_id"]
               and p["version"] == dependency["version"] and p["tag"] is None),
              "Gepinntes ULC-App-Archiv")
    asset = one(app["dateien"], "Gepinntes App-Archiv")
    if (app["nextcloud"] != dependency["nextcloud"]
            or asset["name"] != dependency["datei"] or asset["sha256"] != dependency["sha256"]
            or ulc["komponenten"]["novaspace_platform"] != dependency["version"]
            or dependency["version"] not in dependency["gateway_unterstuetzt"]):
        raise ValueError("Gepinntes App-Archiv weicht von der ULC-Abhängigkeit ab")
    return entries


def check_release_metadata(reg, metadata_dir):
    """Prüfe Release-Metadaten lokal; keine Netzwerk- oder Paketaufrufe."""
    errors = []

    def compare(field, actual, expected):
        if type(actual) != type(expected) or actual != expected:
            errors.append(f"{field}: {actual!r} statt {expected!r}")

    for product, entry in current_entries(reg).items():
        tag = entry["tag"]
        if tag is None:
            continue
        release = read(metadata_dir / (tag + ".json"))
        for field, expected in (
                ("tag_name", tag), ("draft", False),
                ("immutable", entry["github_unveraenderlich"]),
                ("prerelease", entry["github_vorabversion"]),
                ("published_at", entry["veroeffentlicht_utc"]), ("html_url", entry["beleg"])):
            compare(f"{product} {field}", release.get(field), expected)
        expected = entry["dateien"] + entry.get("pruefsummendateien", [])
        actual = release["assets"]
        compare(product + " Dateiliste",
                sorted(a["name"] for a in actual), sorted(a["name"] for a in expected))
        for item in expected:
            name = item["name"]
            asset = one((a for a in actual if a["name"] == name), name)
            compare(name + " status", asset.get("state"), "uploaded")
            compare(name + " bytes", asset.get("size"), item["bytes"])
            compare(name + " SHA-256", asset.get("digest"), "sha256:" + item["sha256"])
            compare(name + " URL", asset.get("browser_download_url"),
                    reg["repository"] + "/releases/download/" + tag + "/" + name)
    return errors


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

    def download(entry, name, individual_sidecar=False):
        if Path(name).name != name:
            raise ValueError("Ungültiger Archivname")
        path = root / "downloads" / name
        if path.stat().st_size > MAX_BYTES:
            raise ValueError("Archiv zu groß")
        data = path.read_bytes()
        digest = sha(data)
        target = one((f for f in entry["dateien"] if f["name"] == name), name)
        compare(entry["id"] + " Archiv", digest, target["sha256"])
        lines = ((path.parent / (name + ".sha256")).read_text(encoding="utf-8").splitlines()
                 if individual_sidecar else [s for s in sums if s.endswith("  " + name)])
        compare(entry["id"] + " Prüfsumme", lines, [digest + "  " + name])
        if "bytes" in target:
            compare(entry["id"] + " Archivgröße", len(data), target["bytes"])
        return data

    current = current_entries(reg)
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

    for key, path in [("lm-konto-main", "components/local/lmstudio/connector/plugin"),
                      ("lm-nextcloud-main", "packaging/lmstudio-nextcloud")]:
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

    d = current["steuer-app"]
    name = "novaspace-platform-app-" + d["version"] + ".tar.gz"
    compare(d["id"] + " Dateiliste", [f["name"] for f in d["dateien"]], [name])
    check_app(d["id"], app_xml(download(d, name, individual_sidecar=True)), d)

    d = items["ulc-registry-archive"]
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


def check_ulc_release(root, reg, assets):
    """Prüfe veröffentlichte Pakete und die separat installierte App; führe nichts aus."""
    entry = current_entries(reg)["ulc"]
    errors = []

    def compare(field, actual, expected):
        if type(actual) != type(expected) or actual != expected:
            errors.append(f"{field}: {actual!r} statt {expected!r}")

    def verify_asset(item):
        name = item["name"]
        if Path(name).name != name:
            raise ValueError("Ungültiger ULC-Archivname")
        path = assets / name
        if path.stat().st_size > MAX_BYTES:
            raise ValueError("ULC-Archiv zu groß")
        data = path.read_bytes()
        digest = sha(data)
        compare(name + " SHA-256", digest, item["sha256"])
        sidecar = (assets / (name + ".sha256")).read_text(encoding="utf-8").splitlines()
        compare(name + " Prüfsummendatei", sidecar, [digest + "  " + name])
        return data

    compare("ULC Reifegrad", entry["github_vorabversion"], True)
    compare("ULC Versionstag", entry["tag"], "ulc-v" + entry["version"])
    prefix = "novaspace-ulc-" + entry["version"]
    zipitem = one((x for x in entry["dateien"] if x["name"] == prefix + ".zip"), "ULC ZIP")
    mcpbitem = one((x for x in entry["dateien"] if x["name"] == "novaspace-mcp-connector-" + entry["version"] + ".mcpb"), "ULC MCPB")
    compare("ULC Paketanzahl", len(entry["dateien"]), 2)
    files = ulc_contents(verify_asset(zipitem), prefix + "/")
    bundle = ulc_contents(verify_asset(mcpbitem), "")
    compare("ULC ZIP Manifest", json.loads(files["manifest.json"])["version"], entry["version"])
    compare("ULC MCPB Manifest", json.loads(bundle["manifest.json"])["version"], entry["version"])
    compare("ULC MCPB Transport", json.loads(bundle["manifest.json"])["server"]["mcp_config"]["command"], "node")
    for label, contents in [("ZIP", files), ("MCPB", bundle)]:
        compare("ULC " + label + " Kern", sha(contents["connector.cjs"]), entry["kern_sha256"])
        compare("ULC " + label + " keine mitgelieferte App",
                [p for p in contents if p.startswith("app/") or p.endswith(".tar.gz") and "novaspace-platform" in p], [])
        compare("ULC " + label + " Gateway-Versionen", gateway_versions(contents["gateway-setup.py"]),
                sorted(entry["steuer_app"]["gateway_unterstuetzt"]))
    compare("ULC Paketinhalt ZIP/MCPB", {p: sha(b) for p, b in files.items()},
            {p: sha(b) for p, b in bundle.items()})
    compare("ULC App separat", entry["komponenten"]["steuer_app_enthalten"], False)
    app = entry["steuer_app"]
    compare("ULC App-Abhängigkeit", entry["komponenten"]["novaspace_platform"], app["version"])
    compare("ULC Gateway unterstützt App", app["version"] in app["gateway_unterstuetzt"], True)
    name = app["datei"]
    if Path(name).name != name:
        raise ValueError("Ungültiger App-Archivname")
    path = root / "downloads" / name
    if path.stat().st_size > MAX_BYTES:
        raise ValueError("App-Archiv zu groß")
    appdata = path.read_bytes()
    compare("ULC separate App SHA-256", sha(appdata), app["sha256"])
    compare("ULC separate App Prüfsummendatei",
            (root / "downloads" / (name + ".sha256")).read_text(encoding="utf-8").splitlines(),
            [sha(appdata) + "  " + name])
    info = ET.fromstring(app_xml(appdata))
    compare("ULC separate App ID", info.findtext("id"), app["app_id"])
    compare("ULC separate App Version", info.findtext("version"), app["version"])
    nc = one(info.findall("dependencies/nextcloud"), "Nextcloud-Abhängigkeit")
    for bound in ("min", "max"):
        compare("ULC separate App Nextcloud " + bound, nc.get(bound + "-version"), app["nextcloud"][bound])
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--register", type=Path, default=Path(__file__).with_name("versions.json"))
    parser.add_argument("--release-assets", type=Path, help="Ordner mit den vier unveränderlichen ULC-Release-Assets (Standard: downloads/)")
    parser.add_argument("--release-metadata", type=Path, help="Ordner mit JSON-Metadaten der aktuellen GitHub-Releases")
    args = parser.parse_args()
    try:
        reg = read(args.register)
        problems = check(args.repo, reg)
        problems += check_ulc_release(args.repo, reg, args.release_assets or args.repo / "downloads")
        if args.release_metadata is not None:
            problems += check_release_metadata(reg, args.release_metadata)
            print("Aktuelle GitHub-Release-Metadaten geprüft.")
        else:
            print("Hinweis: GitHub-Release-Metadaten nicht geprüft (kein --release-metadata).")
    except (OSError, EOFError, ValueError, TypeError, KeyError, AttributeError, IndexError,
            SyntaxError, tarfile.TarError, zipfile.BadZipFile, zlib.error, RuntimeError) as err:
        print("Nicht prüfbar:", err, file=sys.stderr)
        return 2
    for problem in problems:
        print("ABWEICHUNG:", problem)
    print("LM Studio (beide Plugins), ULC (Archiv und aktuelle Release-Assets, separate App), Online-Quellstand, "
          f"Steuer-App (Entwicklung und drei Archive): {len(problems)} Abweichung(en).")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
