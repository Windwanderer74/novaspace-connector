#!/usr/bin/env python3
# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Prüfe öffentliche aktuelle Versionsangaben und Links gegen versions.json.

Unsichtbare Markdown-Kommentare ns-current markieren aktuelle Anzeigen;
ns-archive-link kennzeichnet bewusst historische, unveränderte Linkziele.
Keine Netzwerkzugriffe, keine Neufassung historischer Testberichte.
"""
import argparse
import hashlib
from collections import Counter
import posixpath
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from repo_check import current_entries, read

# Mindestzahl der tatsächlich vorhandenen aktuellen Angaben je Dokument.
# Damit fällt auch ein versehentlich entfernter Prüfmarker auf.
MIN_MARKERS = {
    "README.md": {
        "lm-nextcloud": 6,
        "ulc": 2,
        "steuer-app": 8,
        "aio-windows": 2,
        "aio-size": 2,
        "lm-konto": 3,
        "aio-beta": 3
    },
    "docs/downloads.en.md": {
        "lm-nextcloud": 2,
        "ulc": 1,
        "steuer-app": 2,
        "lm-konto": 1,
        "aio-windows": 1,
        "aio-beta": 2,
        "aio-size": 1
    },
    "ROADMAP.md": {
        "lm-konto": 1,
        "lm-nextcloud": 3,
        "steuer-app": 2,
        "ulc": 1,
        "aio-windows": 1,
        "aio-beta": 1
    },
    "docs/SOURCE_STATUS.md": {
        "lm-nextcloud": 1,
        "lm-konto": 1,
        "ulc": 1,
        "steuer-app": 1,
        "aio-windows": 1
    },
    "docs/ulc.md": {
        "ulc": 1,
        "steuer-app": 2
    }
}

LINK = re.compile(r"\[(?P<label>[^\]\n]+)\]\((?P<url>[^)\s]+)\)(?P<archive><!-- ns-archive-link -->)?")
MARK = re.compile(r"<!-- ns-current: ([a-z0-9 -]+) -->")
VERSION = re.compile(r"(?<![\w.-])\d+\.\d+\.\d+(?:-[0-9A-Za-z]+(?:[.-][0-9A-Za-z]+)*)?(?![\w-])")
BETA = re.compile(r"\bBeta\s+(\d+)\b", re.IGNORECASE)
HISTORY_HEADING = "## Historischer Quell- und Funktionsvergleich"


def version_tokens(text):
    return set(VERSION.findall(text))


def classify(url, doc, reg, entries):
    """Erkenne nur die fünf öffentlichen Vertriebswege, keinen fremden Link."""
    u = urlsplit(url)
    base = reg["repository"]
    if url.startswith(base + "/"):
        rel = unquote(u.path[len(urlsplit(base).path) + 1:])
        m = re.fullmatch(r"(releases/(?:tag|download)|blob)/([^/]+)(?:/(.+))?", rel)
        if m:
            kind, tag, tail = m.groups()
            for product, entry in entries.items():
                if entry["tag"] is None:
                    continue
                prefix = entry["tag"][:-len(entry["version"])]
                if not tag.startswith(prefix):
                    continue
                if tag != entry["tag"]:
                    known = any(p.get("tag") == tag for p in reg["pakete"])
                    valid_archive = known and (
                        (kind == "releases/tag" and not tail)
                        or kind == "blob" and bool(tail)
                        or kind == "releases/download" and any(
                            a["name"] == tail for p in reg["pakete"] if p.get("tag") == tag
                            for a in p["dateien"] + p.get("pruefsummendateien", [])))
                    return product, ("archive-legacy" if valid_archive else None)
                if kind == "releases/tag" and not tail and not u.query:
                    return product, "tag"
                if kind == "releases/download" and not u.query and not u.fragment:
                    names = {a["name"] for a in entry["dateien"] + entry.get("pruefsummendateien", [])}
                    return product, ("asset:" + tail if tail in names else None)
                if kind == "blob" and not u.query:
                    guides = {
                        "lm-nextcloud": ("packaging/lmstudio-nextcloud/", {
                            "README.md", "QUICKSTART.en.md", "TOOLS.en.md", "FREIGABE.md", "PRUEFUNG.md"}),
                        "lm-konto": ("components/local/lmstudio/connector/", {"README.md", "Feldhilfe.md"}),
                    }
                    if product in guides and tail:
                        folder, names = guides[product]
                        if tail.startswith(folder) and tail[len(folder):] in names:
                            return product, "guide"
                return product, None
    if u.scheme or u.netloc:
        return None, None
    path = posixpath.normpath(posixpath.join(posixpath.dirname(doc), unquote(u.path)))
    if path == "docs/ulc.md":
        return "ulc", "guide"
    app = entries["steuer-app"]
    guide = re.fullmatch(r"docs/steuer-app-([^/]+)\.md", path)
    if guide:
        version = guide.group(1)
        if version == app["version"]:
            return "steuer-app", "guide"
        return "steuer-app", ("archive-legacy" if VERSION.fullmatch(version) else None)
    archive = re.fullmatch(r"downloads/novaspace-platform-app-([^/]+)\.tar\.gz(?:\.sha256)?", path)
    if archive:
        name = app["dateien"][0]["name"]
        if path in ("downloads/" + name, "downloads/" + name + ".sha256") and u.query == "raw=true":
            return "steuer-app", ("checksum" if path.endswith(".sha256") else "archive")
        version = archive.group(1)
        historical = version != app["version"] and VERSION.fullmatch(version) and u.query == "raw=true"
        return "steuer-app", ("archive-legacy" if historical else None)
    return None, None


def required_links(entries):
    """Die Hauptseiten müssen weiterhin echte aktuelle Einstiege enthalten."""
    def assets(product):
        entry = entries[product]
        return {"asset:" + a["name"] for a in entry["dateien"] + entry.get("pruefsummendateien", [])}
    app = {"guide", "archive", "checksum"}
    aio = {"tag"} | assets("aio-windows")
    return {
        "README.md": {
            "lm-nextcloud": {"guide"} | assets("lm-nextcloud"),
            "lm-konto": {"guide", "tag"} | assets("lm-konto"),
            "ulc": {"guide", "tag"}, "steuer-app": app, "aio-windows": aio},
        "docs/downloads.en.md": {
            "lm-nextcloud": {"guide"} | assets("lm-nextcloud"),
            "lm-konto": {"guide", "tag"}, "ulc": {"guide", "tag"} | assets("ulc"),
            "steuer-app": app, "aio-windows": aio},
        "ROADMAP.md": {"lm-nextcloud": {"tag", "guide"}, "lm-konto": {"guide"},
                       "ulc": {"guide"}, "steuer-app": {"guide"}, "aio-windows": {"tag"}},
        "docs/SOURCE_STATUS.md": {"lm-nextcloud": {"tag", "guide"}, "lm-konto": {"tag", "guide"},
                                  "ulc": {"guide"}, "steuer-app": {"guide"}, "aio-windows": {"tag"}},
        "docs/ulc.md": {"ulc": {"tag"} | assets("ulc"), "steuer-app": {"guide"}},
    }


def check_public_docs(documents, reg):
    entries = current_entries(reg)
    requirements = required_links(entries)
    errors = []
    stats = Counter()
    beta = re.search(r"-beta\.(\d+)$", entries["aio-windows"]["version"])
    size = f'{entries["aio-windows"]["dateien"][0]["bytes"] / 1000000:.2f}'

    for doc, minimum in MIN_MARKERS.items():
        seen = Counter()
        links = {product: set() for product in entries}
        content = documents[doc]
        if doc == "docs/SOURCE_STATUS.md":
            if content.count(HISTORY_HEADING) != 1:
                errors.append(f"{doc}: Grenze zum historischen Quellvergleich fehlt")
                continue
            content = content.split(HISTORY_HEADING, 1)[0]
        for num, line in enumerate(content.splitlines(), 1):
            location = f"{doc}:{num}"
            matches = list(LINK.finditer(line))
            if line.count("<!-- ns-archive-link -->") != sum(bool(m["archive"]) for m in matches):
                errors.append(f"{location}: Archivmarker ohne Link")
            for m in matches:
                product, role = classify(m["url"], doc, reg, entries)
                if m["archive"]:
                    if role != "archive-legacy":
                        errors.append(f"{location}: Archivmarker gehört nicht zu einem älteren Produktlink: {m['url']}")
                    else:
                        stats["archive_links"] += 1
                    continue
                if product is None:
                    continue
                if role is None or role == "archive-legacy":
                    errors.append(f"{location}: veralteter oder ungültiger {product}-Link: {m['url']}")
                    continue
                label_versions = version_tokens(m["label"])
                if label_versions and label_versions != {entries[product]["version"]}:
                    errors.append(f"{location}: Versionsangabe im Linktext weicht von {product} ab")
                links[product].add(role)
                stats["current_links"] += 1

            # Nur sichtbarer Text, nicht URL oder bewusst historischer Linktext.
            visible = MARK.sub("", LINK.sub(lambda m: "" if m["archive"] else m["label"], line))
            if line.count("<!-- ns-current:") != len(MARK.findall(line)):
                errors.append(f"{location}: ungültiger Versionsmarker")
            for marker in MARK.findall(line):
                for product in marker.split():
                    seen[product] += 1
                    stats["current_labels"] += 1
                    if product == "aio-beta":
                        if beta is None or set(BETA.findall(visible)) != {beta.group(1)}:
                            errors.append(f"{location}: Windows-Beta-Kurzbezeichnung stimmt nicht")
                    elif product == "aio-size":
                        expected = size if doc.endswith(".en.md") else size.replace(".", ",")
                        if expected + " MB" not in visible:
                            errors.append(f"{location}: Größe des Windows-ZIP stimmt nicht")
                    elif product not in entries:
                        errors.append(f"{location}: unbekannter Versionsmarker {product}")
                    elif entries[product]["version"] not in version_tokens(visible):
                        errors.append(f"{location}: {product} erwartet {entries[product]['version']} im sichtbaren Text")
        for product, count in minimum.items():
            if seen[product] < count:
                errors.append(f"{doc}: aktuelle Angaben für {product} unvollständig ({seen[product]}/{count})")
        for product, roles in requirements[doc].items():
            missing = roles - links[product]
            if missing:
                errors.append(f"{doc}: aktuelle {product}-Links fehlen: {', '.join(sorted(missing))}")
    return errors, stats


def self_test(documents, reg):
    """Mutationen der echten Dokumente prüfen; veröffentlichte Dateien bleiben unangetastet."""
    entries = current_entries(reg)
    url = reg["repository"] + "/releases/download/" + entries["lm-nextcloud"]["tag"] + "/"
    asset = entries["lm-nextcloud"]["dateien"][0]["name"]
    checks = [
        ("alte sichtbare Pluginversion trotz korrektem ZIP-Link", "README.md",
         "LM Studio **" + entries["lm-nextcloud"]["version"] + "**", "LM Studio **0.0.0**"),
        ("falscher Release-Tag", "docs/downloads.en.md", url, url.replace(entries["lm-nextcloud"]["tag"], "lmstudio-nextcloud-v0.0.0")),
        ("falscher Assetname", "docs/downloads.en.md", url + asset, url + "nicht-vorhanden.zip"),
        ("falscher Archivmarker am aktuellen ZIP", "docs/downloads.en.md", url + asset + ")", url + asset + ")<!-- ns-archive-link -->"),
        ("fehlender aktueller Download", "docs/downloads.en.md", url + asset, "https://example.invalid/"),
        ("veraltete App-Anleitung", "docs/ulc.md", "steuer-app-" + entries["steuer-app"]["version"] + ".md#english", "steuer-app-0.6.3.md#english"),
        ("fehlender Versionsmarker", "docs/SOURCE_STATUS.md", "<!-- ns-current: lm-nextcloud -->", ""),
        ("widersprüchliche AIO-Kurzversion", "README.md",
         "Windows Beta " + entries["aio-windows"]["version"].split("-beta.")[1], "Windows Beta 0"),
        ("falsche sichtbare ZIP-Größe", "docs/downloads.en.md",
         f'{entries["aio-windows"]["dateien"][0]["bytes"] / 1000000:.2f} MB', "1.00 MB"),
    ]
    for label, doc, old, new in checks:
        if old not in documents[doc]:
            raise ValueError(f"Selbsttest-Anker fehlt: {label}")
        modified = dict(documents)
        modified[doc] = documents[doc].replace(old, new, 1)
        if not check_public_docs(modified, reg)[0]:
            raise ValueError(f"Selbsttest erkennt Abweichung nicht: {label}")
        print("PASS", label)
    # Der eigene historische Abschnitt darf bei einem künftigen Release unverändert bleiben.
    modified = dict(documents)
    modified["docs/SOURCE_STATUS.md"] += "\nHistorischer Nachweis: ehemals Version 0.0.0.\n"
    if check_public_docs(modified, reg)[0]:
        raise ValueError("Selbsttest: historischer Abschnitt wird falsch als aktuell behandelt")
    print("PASS historischer Abschnitt bleibt unberührt")


ONLINE_DOCS = ("README.md", "ROADMAP.md", "docs/SOURCE_STATUS.md",
               "docs/downloads.en.md", "CHANGELOG.md", "components/online/connector/README.md")


def check_online_status(root, reg, documents=None):
    """Trenne den bestätigten Online-Betrieb vom unveröffentlichten main-Quellstand."""
    info = reg["online_betrieb"]
    expected = {info["betriebsversion"], info["quellbasis_main"]}
    errors = []
    package = read(root / "components/online/connector/package.json")
    if package["version"] != info["quellbasis_main"]:
        errors.append("Online-Quellbasis weicht vom Manifest ab")
    for path in ONLINE_DOCS:
        content = (root / path).read_text(encoding="utf-8") if documents is None else documents[path]
        lines = [line for line in content.splitlines() if "<!-- ns-online-live -->" in line]
        if len(lines) != 1 or version_tokens(lines[0]) != expected or info["korrektur"] not in lines[0]:
            errors.append(f"{path}: Online-Betrieb / Quellbasis / Korrektur weichen ab")
    if not (root / info["beleg"]).is_file():
        errors.append("Online-Abnahmebericht fehlt")
    if not info["dateien_sha256"]:
        errors.append("Online-Korrekturdateien fehlen")
    for path, digest in info["dateien_sha256"].items():
        if hashlib.sha256((root / path).read_bytes()).hexdigest() != digest:
            errors.append(f"{path}: Online-Korrektur-Hash weicht ab")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    try:
        reg = read(args.repo / "tools/versions.json")
        reg["online_betrieb"] = read(args.repo / "tools/online-betrieb.json")
        docs = {path: (args.repo / path).read_text(encoding="utf-8") for path in MIN_MARKERS}
        errors, stats = check_public_docs(docs, reg)
        errors.extend(check_online_status(args.repo, reg))
        for error in errors:
            print("ABWEICHUNG:", error)
        print(f"Öffentliche Beschreibungen: {len(docs)} Dokumente, "
              f"{stats['current_labels']} aktuelle Angaben, {stats['current_links']} aktuelle Links, "
              f"{stats['archive_links']} beabsichtigte Archivlinks; {len(errors)} Abweichung(en).")
        if errors:
            return 1
        if args.self_test:
            self_test(docs, reg)
            online_docs = {p: (args.repo / p).read_text(encoding="utf-8") for p in ONLINE_DOCS}
            bad = dict(online_docs)
            bad["README.md"] = bad["README.md"].replace(reg["online_betrieb"]["betriebsversion"], "0.0.0", 1)
            if not check_online_status(args.repo, reg, bad):
                raise ValueError("Selbsttest: falscher Online-Betriebsstand nicht erkannt")
            print("PASS falscher Online-Betriebsstand")
            bad = dict(online_docs)
            bad["ROADMAP.md"] = bad["ROADMAP.md"].replace("<!-- ns-online-live -->", "")
            if not check_online_status(args.repo, reg, bad):
                raise ValueError("Selbsttest: fehlender Online-Marker nicht erkannt")
            print("PASS fehlender Online-Marker")
            badreg = dict(reg)
            badreg["online_betrieb"] = dict(reg["online_betrieb"])
            badreg["online_betrieb"]["dateien_sha256"] = {
                k: "0" * 64 for k in reg["online_betrieb"]["dateien_sha256"]}
            if not check_online_status(args.repo, badreg):
                raise ValueError("Selbsttest: falscher Online-Korrekturhash nicht erkannt")
            print("PASS falscher Online-Korrekturhash")
        return 0
    except (OSError, ValueError, KeyError, TypeError, IndexError) as err:
        print("Nicht prüfbar:", err, file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
