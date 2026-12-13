# Persönlicher LM-Studio-Anschluss

**Du möchtest deine eigene Nextcloud verbinden?** Dafür gibt es das
[Plugin `novaspace/nextcloud-connector`](https://github.com/Windwanderer74/novaspace-connector/blob/main/packaging/lmstudio-nextcloud/README.md).
Die Quellen in diesem Verzeichnis gehören zum früheren persönlichen Anschluss.

## Funktionsumfang der Quellen am 13. Dezember 2026

Der [Kern](nextcloud-local-candidate/TOOL-MANIFEST.json) führt 188 Werkzeuge,
die [Themenauswahl](topics-candidate/TOOL-MANIFEST.json) 184. Die vier zusätzlichen
Einträge des Kerns betreffen die Inventarverwaltung. Beide Listen enthalten die
Lesefunktionen für Forms und Bookmarks sowie das Speichern von Mailentwürfen.
Die verfügbare Auswahl hängt vom Konto, den Rechten und den gewählten Themen ab.

Der [lokale Test mit simulierten Antworten](BUILD.md) ist getrennt von der
[Erprobung des Online-Zugangs](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/wave2-live-evidence.md) dokumentiert.
Die [Übersicht der Softwarestände](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/SOURCE_STATUS.md) ordnet die Downloads zu.

## Früherer Quellstand 1.36.0

Der damalige Stand enthielt die bereinigten eigenen Nextcloud-Quellen des persönlichen Kerns **1.36.0-local.1** und der Themenauswahl **0.1.19**, Revision 19, unter **AGPL-3.0-or-later**. Grundlage war das damals ausgelieferte Original-ZIP. Seine Prüfsumme und alle drei Dateimanifeste wurden vor der Aufarbeitung vollständig geprüft.

| Bestandteil | Damaliger Stand |
|---|---|
| Gemeinsamer Ausgangskern | Online 1.36.0, 211 Werkzeugverträge, Quellcheckpoint `e2fd91539d4ba5855646f18eefd06e03609a957a` |
| Persönlicher Kern | 1.36.0-local.1, 183 Werkzeuge; gehostete Transferwege und kontogebundene Cloud-Funktionen ausgeschlossen |
| Themenauswahl | 0.1.19, 179 explizit auswählbare Werkzeuge; 19 kombinierbare Themenschalter |
| SDK-Laufzeit | LM Studio SDK 1.5.0, eigener unveränderter Apache-2.0-Lizenztext und gesperrte Abhängigkeiten |
| Einbau des Originalpakets | Durch die vom Nutzer bereitgestellte Windows-Abschlussausgabe mit Code 0 belegt; gezielter persönlicher Konto-/Versions-/Hilfe-/Ordnerlesetest vom Nutzer zurückgemeldet; keine allgemeine Modellabnahme durch diese Quellveröffentlichung |

Die gemeinsame [Online-Quellfassung 1.36](../../online/connector/README.md) enthält zusätzlich gehostete und kontogebundene Funktionen. GitHub-Werkzeuge und GitHub-Scopes bleiben im persönlichen Anschluss ausgeblendet. Die vier Projektwerkzeuge erscheinen bei gemeinsam gewählten Bereichen Mindmap und Deck. Die vorhandenen lokalen und nativen Rechte gelten weiterhin.

Enthalten sind bearbeitbare Adapter, gemeinsame Bibliotheken, Themenauswahl, Launcher, historische Installationsquellen, ausgewählte Tests, vollständige Lizenzunterlagen und sichere Beispiele. Generierte Bündel, historische kompilierte Testfixtures, `node_modules`, private Betriebsberichte und Zugangsdaten werden nicht öffentlich übernommen. [SOURCE_PROVENANCE.json](SOURCE_PROVENANCE.json) ordnet jede übernommene Datei ihrer Archivquelle und den dokumentierten Änderungen zu. [DEPENDENCIES.json](DEPENDENCIES.json) und [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) erhalten die Fremdzuordnung.

**Grenze:** Der vorhandene Anschluss verwendet weiterhin einen älteren Windows-DPAPI-Startweg aus `nextcloud-mcp-connector` 0.1.13. Dieser externe Launcher samt geschütztem Zugang ist nicht im Original-ZIP enthalten; die Grundlage ist gesondert zugeordnet; der persönliche Wrapper bleibt offen. Deshalb ist diese Veröffentlichung eine prüfbare Quelllieferung mit ausdrücklich benannter Voraussetzung und kein vollständig eigenständiger Erstinstaller. Aktive Installationsaufrufe sind in der Quellfassung standardmäßig gesperrt.

[BUILD.md](BUILD.md) beschreibt die reproduzierbaren Schritte und Grenzen. [TEST_RESULTS.json](TEST_RESULTS.json) dokumentiert die hier tatsächlich ausgeführten Prüfungen. Die Verzeichnisnamen `nextcloud-local-candidate` und `topics-candidate` stammen aus dem erhaltenen Paket; sie erklären keine neue Ausgabe als installiert.

Die eigenen Dateien dieser konkreten Nextcloud-Anbindung einschließlich Themenauswahl erhalten die vereinbarte AGPL-Zuordnung. Die Apache-/MIT-/MPL-/ISC-Bedingungen der Fremdsoftware bleiben erhalten. Gesonderte kommerzielle Bedingungen für andere rechtlich eigenständige eigene Komponenten werden durch diese Veröffentlichung nicht vorweggenommen.

## Fortschreibung 29. Oktober 2026

Am 29. Oktober waren beim damaligen Stand (Online 1.36.0, persönlich 1.36.0-local.1,
Themen 0.1.19) noch drei der 32 Bedingungen offen. Die [damaligen Ergebnisse](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/1.36.0.md)
und die [Schlussabnahme am 30. Oktober mit 32 von 32 erfüllten Bedingungen](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/0.1.26.md)
gehören zu diesem persönlichen Einsatz.

## Auswahl und Quellenbindung in 0.1.19

Vorhandene Dateien lassen sich aus Suchtreffern über fileRef lesen. Frische
Map-/Quellenbelege binden die Schreibanfrage, ohne Pfade, IDs und ETags erneut
vom Modell abzuschreiben. Native Rechte- und Versionsprüfungen bleiben erhalten.
Die tatsächliche Quellenbindungsprobe mit Gemma war erfolgreich; die gesamte
Modell-/Bedienungsabnahme bleibt offen. [Änderungen und Testergebnis](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/0.1.19.md).


## Ausbaublock 2 · Mail-Entwürfe im persönlichen Anschluss

Die neue Quellfassung übernimmt die in #68 geprüfte Entwurfslogik des
Online-Connectors. Forms und Bookmarks bleiben beim bisherigen lesenden Umfang.
Der persönliche Connector nutzt eigene native Nextcloud-Rechte und lokale
Freigaben. Die Schalter der ChatGPT-Verbindung geben hier keine Rechte frei.

Für die ausdrücklich gewünschte Entwurfsfunktion müssen in der persönlichen
Konfiguration die Scopes `mail:read` und `mail:draft` sowie die Bereiche
`communication` und `mailDrafts` vorhanden sein. In LM Studio muss außerdem
das Thema **Mail-Entwürfe** für den Chat gewählt werden. Ohne diese Kombination
ist das Werkzeug nicht verfügbar. Alte Konfigurationen bleiben unverändert.

Der Entwurfsordner wird anhand der nativen `draftsMailboxId` verifiziert.
Der Connector speichert genau einen neuen Entwurf und prüft das Entwurfsflag
und den vollständigen Text. Kein Versand, keine Terminierung, keine Anhänge.
Bei unklarem Speicherausgang den Vorgang nachlesen, nicht erneut speichern.

Diese Quellfassung wurde mit einem tatsächlichen lokalen MCP-Kindprozess und
synthetischen Nextcloud-Antworten geprüft. Sie ist kein installierbares
Windows-Update und belegt noch keine Abnahme am vorhandenen LM-Studio-Anschluss.
Die historischen Installer und ihre Versionsbindungen bleiben gesperrt.
