# Lizenzzuordnung

**Stand 26. Dezember 2026**

Die Lizenz gilt jeweils für die ausdrücklich zugeordneten Dateien. Dieses Repository enthält das zusammengeführte native App-Quellpaket, bereinigte Online-/LM-Studio-Quellfassungen sowie die Projekt- und Entwicklungsdokumentation. Die separate GitHub-Brücke wurde mit [Änderung #7](https://github.com/Windwanderer74/novaspace-connector/pull/7) entfernt. Der Tabelleneintrag verweist seit dem 13. Dezember 2026 auf den archivierten Stand.

| Veröffentlichter Bestandteil | Zuordnung | Lizenztext |
|---|---|---|
| Native GitHub-Brücke 0.1.0 (historisch) · PHP-Dateien unter `components/nextcloud/github-bridge/src/` und `components/nextcloud/github-bridge/tests/` | **AGPL-3.0-or-later** | [Lizenztext im archivierten Quellstand](https://github.com/Windwanderer74/novaspace-connector/blob/35dc6d96eff7b54cbabfcc90f89efa84973f39f6/components/nextcloud/github-bridge/LICENSE) |
| Native Plattform-App: eigene Dateien unter `components/nextcloud/platform/`, einschließlich App-Quellen, Assets, Prüfhilfen und Dokumentation | **AGPL-3.0-or-later** | [Vollständiger Lizenztext](components/nextcloud/platform/LICENSE) |
| Online-Connector 1.37.0: eigene Dateien unter `components/online/connector/`, einschließlich Browser-Integration, gemeinsamer Kerne, Bauhilfen und Dokumentation | **AGPL-3.0-or-later**; die Zuordnung jeder übernommenen Datei ist dokumentiert | [Lizenztext](components/online/connector/LICENSE) · [Dateiherkunft](components/online/connector/SOURCE_PROVENANCE.json) |
| [LM-Studio-Plugin für die eigene Nextcloud 0.2.0](packaging/lmstudio-nextcloud/README.md) | Eigene Implementierung **AGPL-3.0-or-later**. Für einzelne Dateien gelten die jeweiligen SPDX-Kennungen. | [Lizenztext](LICENSES/AGPL-3.0-or-later.txt) · [Dateizuordnung](packaging/lmstudio-nextcloud/REUSE.toml) · [Archivübersicht](downloads/REUSE.toml) |
| [NovaSpace für LM Studio 0.1.38](components/local/lmstudio/connector/README.md) für eingeladene Konten | Eigene Plugin-Quellen unter **AGPL-3.0-or-later**. Die Dateizuordnungen und separaten Fremdlizenzen bleiben erhalten. | [REUSE](components/local/lmstudio/connector/REUSE.toml) · [Fremdhinweise](components/local/lmstudio/connector/plugin/THIRD_PARTY_NOTICES.md) |
| Persönlicher LM-Studio-Anschluss: eigene Quellen von Kern 1.36.0-local.1, Themenauswahl 0.1.19 und zugehörigen Hilfen unter `components/local/lmstudio/` | **AGPL-3.0-or-later** als konkrete eigene Nextcloud-Anbindung | [Lizenztext](components/local/lmstudio/LICENSE) · [Dateiherkunft](components/local/lmstudio/SOURCE_PROVENANCE.json) |
| Native Projekt-App0.2.13: eigene Dateien unter `components/nextcloud/projects/` | **AGPL-3.0-or-later** | [Lizenztext](components/nextcloud/projects/LICENSE) · [Dateiherkunft](components/nextcloud/projects/SOURCE_PROVENANCE.json) |
| Unveränderte lokale Fremdhinweise und separat bezogene SDK-/Bibliothekspakete | Jeweilige Upstream-Lizenz, darunter Apache-2.0 für LM Studio SDK 1.5.0 und MPL-2.0 für ical.js | [Lokale Fremdhinweise](components/local/lmstudio/THIRD_PARTY_NOTICES.md) |
| Unveränderte Fremdhinweise unter `components/online/connector/THIRD_PARTY_LICENSES/` und beim Aufbau bezogene Fremdsoftware | Jeweilige Upstream-Lizenz; keine pauschale Umbenennung in AGPL | [Fremdhinweise](components/online/connector/THIRD_PARTY_NOTICES.md) · [Abhängigkeiten](components/online/connector/DEPENDENCIES.json) |
| Unveränderte Nextcloud-Testschnittstelle `components/nextcloud/platform/tests/fixtures/platform-native/IProvider.php` | **AGPL-3.0-only**, bestehende Hinweise bleiben erhalten | [Fremdhinweise](components/nextcloud/platform/THIRD_PARTY_NOTICES.md) |
| Unveränderte Nextcloud-Testschnittstelle `components/nextcloud/platform/tests/fixtures/platform-native/IToken.php` | **AGPL-3.0-or-later**, bestehende Hinweise bleiben erhalten | [Fremdhinweise](components/nextcloud/platform/THIRD_PARTY_NOTICES.md) |

Für weitere AGPL-gebundene beziehungsweise entsprechend eingebundene Nextcloud-Bestandteile ist ebenfalls eine AGPL-konforme Veröffentlichung vorgesehen. Die Online-/Browser-Quellen und der konkrete persönliche Nextcloud-Anschluss werden als eigene zusammengehörige Projektteile unter AGPL veröffentlicht. Das ist die gewählte Zuordnung; die bloße Nutzung einer Nextcloud-API oder eines SDK wird damit nicht als allgemeine gesetzliche Lizenzpflicht ausgegeben. Weitere native Komponenten bleiben eigene Quelllieferungen. Die externe Python-Grundlage `nextcloud-mcp-connector` 0.1.13 ist inzwischen am dokumentierten Installationscommit mit AGPL-3.0-or-later nachgewiesen; [Herkunft und Abhängigkeiten](docs/LEGACY_STARTUP_SOURCE.md) sind gesondert erfasst. Sie wird hier nicht gebündelt oder neu lizenziert. Der zusätzliche persönliche Windows-DPAPI-Wrapper und die tatsächlich installierte Python-Umgebung bleiben als Quellen-/Inventurprüfung offen.

Fremdsoftware behält ihre eigenen Lizenzbedingungen. Die [Quellübersicht](docs/SOURCE_STATUS.md) beschreibt den bisherigen Bestand und die noch offenen Prüfungen. Die Dokumentation oder eine geplante Zuordnung erteilt keine pauschale Nutzungslizenz für unveröffentlichten Connector-Code.

## NovaSpace ULC · ZIP und Linux-MCPB

Das [ULC-ZIP und die Linux-Erweiterung 1.38.0-rc.3.1](docs/ulc.md) enthalten den MIT-Lizenztext für `@nodable/entities` 3.1.0 (Copyright 2026 Nodable) unter `licenses/@nodable/entities/LICENSE`. Diese Datei fehlte im Starter-ZIP und im Linux-MCPB 1.38.0-rc.3. Der ausführbare Connector ist unverändert. Für die eigenen Quellen gilt AGPL-3.0-or-later. Die Lizenztexte der Abhängigkeiten und die Hinweise in der separaten Nextcloud-App bleiben erhalten. Siehe [Archivzuordnung](downloads/REUSE.toml) und [Bauanleitung für das MCPB](packaging/mcpb/README.md).

## Fremdhinweise im LM-Studio-Plugin 0.2.0

Das ZIP enthält die Lizenzdateien der Abhängigkeiten unter `Plugin/notices/dependencies/` und die Hinweise des MCP-Kerns unter `Plugin/notices/core/`. Bei zwei Paketen weichen die Angaben in `package.json` vom mitgelieferten Lizenztext ab.

| Paket | Angabe in `package.json` | Mitgelieferte Datei `LICENSE` |
| --- | --- | --- |
| `@lmstudio/sdk` 2.1.0 | MIT | Apache-2.0 |
| `@lmstudio/lms-isomorphic` 0.5.0 | Apache-2.0 | MIT |

Das ZIP bewahrt beide Originalangaben. Die Archivübersicht fasst die enthaltenen Lizenztexte zusammen. Sie legt für diese Abhängigkeiten keine Lizenzwahl fest.

## Lizenz des MCP-Connector-Kerns

Der von NovaSpace entwickelte Connector-Kern im [Release `1.38.0-pilot.18.1`](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) steht unter **AGPL-3.0-or-later** (GNU Affero General Public License, Version 3 oder eine spätere Version). Im Release-ZIP trägt `src/stdio.ts` diese SPDX-Kennung. Der vollständige Lizenztext liegt dort in `LICENSE`. Für eingebundene Fremdsoftware gelten die jeweiligen Lizenzhinweise des Pakets.

[Vollständiger Lizenztext im Repository](https://github.com/Windwanderer74/novaspace-connector/blob/mcp-1.38.0-pilot.18.1/components/online/connector/LICENSE)

## MCP-Pilotpaket und XML-Parser

Im MCP-Paket 1.38.0-pilot.18 verwendet `fast-xml-parser` 5.11.1 die Bibliothek `@nodable/entities` 3.1.0. Der gebündelte Code enthält Teile dieser Bibliothek. Für diese Teile gilt die MIT-Lizenz mit dem Vermerk „Copyright (c) 2026 Nodable“. Der vollständige Originaltext gehört bei Paketbauten mit dieser Bibliotheksfassung unter `licenses/@nodable/entities/LICENSE` in das ZIP und in dessen `SHA256SUMS.txt`.

[Mitgelieferter Lizenztext](licenses/@nodable/entities/LICENSE) · [Original zum veröffentlichten npm-Quellstand](https://github.com/nodable/val-parsers/blob/ac48e7ea591da372be023a481875c747535812b3/LICENSE)

Das Korrekturpaket 1.38.0-pilot.18.1 lässt sich mit Python ab 3.11 aus dem [veröffentlichten pilot.18-ZIP](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18) erstellen:

```sh
python3 tools/package-mcp-pilot18-license.py novaspace-mcp-1.38.0-pilot.18.zip dist/
```

Der Paketbau prüft die SHA-256-Werte von Ausgangsarchiv und Original-Lizenztext. Er erzeugt das versionierte ZIP, sein Dateiprüfverzeichnis und die zugehörige SHA-256-Datei.
