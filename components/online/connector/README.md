# NovaSpace Online Connector

**Quellstand und Vorabversionen.** Dieses Verzeichnis enthält die Entwicklung
des Online Connectors. Die Kennung in [package.json](package.json) lautet
`1.37.6-rc.1`. Für die Dateien einer bestimmten Veröffentlichung wähle das
zugehörige Archiv mit Prüfsumme.

- [1.37.6-rc.2](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.2) ergänzt unter anderem Lizenzbeilagen für eine eigenständige Prüfung.
- [1.37.6-rc.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.1) enthält den früheren Stand mit aktualisierten Abhängigkeiten.

Die [Versionshinweise](https://github.com/Windwanderer74/novaspace-connector/blob/main/CHANGELOG.md) beschreiben die beiden Quellarchive.
Der [Praxistest für Forms, Bookmarks und Mailentwürfe](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/wave2-live-evidence.md)
bezieht sich auf eine bereits eingerichtete Online-Verbindung. Für die eigene
Nextcloud gibt es [separate Pakete](https://github.com/Windwanderer74/novaspace-connector/blob/main/ROADMAP.md#was-ist-verfügbar).

**Online-Betrieb 1.38.4:** Mailentwürfe behalten beim Öffnen, Speichern und Wiederöffnen ihre Absatzstruktur. Der öffentliche Hauptzweig enthält die gezielte K536-Korrektur auf der Quellbasis 1.37.6-rc.1; kein neues Quellarchiv und kein vollständiges Abbild des laufenden Dienstes. [Abnahme und Quellabgleich](../../../docs/updates/online-mail-k536.md) <!-- ns-online-live -->

[Lokaler Aufbau und Prüfungen](BUILD.md)

**Projektkontakt** · Arne Dammann – [Impressum und Kontakt](https://novaspace.info/index.php/apps/novaspace_legal/impressum).
Der Urhebervermerk für die einzeln aufgeführten eigenen Dateien steht in
[`REUSE.toml`](REUSE.toml). Die [Hinweise zu Fremdsoftware](THIRD_PARTY_NOTICES.md)
bleiben unverändert.

---

## Fortschreibung 31. Oktober 2026 · Online 1.37.0

Die Rechteauswertung unterstützt jetzt explizite v2-Einzelregeln aus der nativen
Plattform-App0.5.0. Direkte MCP-Aufrufe und vorhandene Download-/Uploadtickets
prüfen die aktuelle Auswahl je Verbindung. Bereichs- und Hauptsperren bleiben
vorrangig. Der gemeinsame Katalog wird aus den tatsächlichen Registrierungen
und den 19 bestehenden Themenkennungen erzeugt.

**36** gezielte Gateway-/Policy-/Registrierungsprüfungen, Katalogabgleich und
Produktionsbuild der aufbereiteten Fassung sind erfolgreich. Die kleine
[Live-Probe mit der App](../../nextcloud/platform/LIVE-TEST.md) besteht **3/3**.
Die übrigen Komponenten und früheren Nachweise behalten ihren datierten Stand.

--- Historischer Quellpaketstand 1.36.0 ---

## Online-Connector 1.36.0 – Quellpaket

Dieses Paket veröffentlicht den zusammengehörigen Nextcloud-Teil des Online-Connectors unter **AGPL-3.0-or-later**. Ausgangspunkt ist der erhaltene Betriebscheckpoint `e2fd91539d4ba5855646f18eefd06e03609a957a`. Es enthält Anwendung, MCP-/OAuth-Adapter, gemeinsame Bibliotheken, Browser-Erweiterung und die zum Bauen benötigten Eingaben.

Dies ist eine **bereinigte Quellfassung**: Beispiele ersetzen Installationsadressen und persönliche Verweise; historische Wartungsskripte sind zusätzlich gesperrt. Sie ist deshalb kein byteidentischer Export des laufenden Workers und kein automatisch auszurollendes Update. Die Änderungen jeder übernommenen Datei stehen in [SOURCE_PROVENANCE.json](SOURCE_PROVENANCE.json).

| Bereich | Enthalten |
|---|---|
| `app/`, `lib/`, `worker/` | Oberfläche, OAuth, MCP-Werkzeuge, Nextcloud-Adapter und gemeinsame Kerne |
| `browser/`, `snapshots/` | Bearbeitbare Browser-Quellen und die benötigte frühere JSLoader-Grundlage |
| `ops/` | Vom Worker angebotene historische Wartungsprogramme und vorhandene Tables-Quellen; Grenzen in [LEGACY_OPS.md](LEGACY_OPS.md) |
| `tests/` | Ausgewählte isolierte JavaScript-/Python-Prüfungen; kein Zugriff auf gespeicherte Live-Zugangsdaten |
| `config/`, `.openai/hosting.json` | Leere Zugangsdaten und Beispiele ohne fremde Site-Identität |

[BUILD.md](BUILD.md) beschreibt Aufbau, Prüfungen und Betriebsgrenzen. [DEPENDENCIES.json](DEPENDENCIES.json) und [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) ordnen Fremdsoftware zu. [TEST_RESULTS.json](TEST_RESULTS.json) hält die tatsächlich ausgeführten Prüfungen fest. Quellarchive können mit `python3 tools/package.py --output /tmp/novaspace-online-source.tar.gz` erzeugt werden.

Die native Plattform-App wird [separat](../../nextcloud/platform/README.md) veröffentlicht. Diese Komponente allein enthält keine anderen nativen Apps oder persönliche Installation; die private Entwicklungshistorie wird nicht importiert. Die native Projekt-App0.2.13 wird [als eigene Komponente](../../nextcloud/projects/README.md) veröffentlicht. Der persönliche Anschluss 1.36 ist eine getrennte Quellkomponente.

Für diese AGPL-Dateien ist keine zusätzliche kommerzielle Erlaubnis nötig. Gesonderte kommerzielle Bedingungen bleiben rechtlich eigenständigen eigenen Komponenten vorbehalten; dieses Paket behauptet keine solche Abtrennung. Fremdsoftware behält ihre Lizenz.

## Fortschreibung 29. Oktober 2026

Am 29. Oktober waren beim damaligen Stand (Online 1.36.0, persönlich 1.36.0-local.1,
Themen 0.1.17) noch drei der 32 Bedingungen offen. Die [damaligen Ergebnisse](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/1.36.0.md)
und die [Schlussabnahme am 30. Oktober mit 32 von 32 erfüllten Bedingungen](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/0.1.26.md)
gehören zu diesem persönlichen Einsatz.
