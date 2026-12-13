# NovaSpace KI Connector

**Augmented Workspace – die Schnittstelle zwischen Mensch und KI.**

Dateien finden, Aufgaben organisieren, Termine planen und Informationen miteinander verbinden: Der Nextcloud Connector von NovaSpace macht unterstützte Funktionen einer angebundenen Nextcloud-Installation für KI-Programme zugänglich. Welche Bereiche eine Verbindung lesen oder bearbeiten darf, wird ausdrücklich festgelegt.

## Einstieg für die eigene Nextcloud · App und MCP-Starter

Du kannst NovaSpace mit **deiner eigenen Nextcloud** nutzen. Ein Konto auf novaspace.info brauchst du nicht. Die Steuer-App kommt einmalig auf deinen Server und der Connector läuft auf deinem Rechner.

### LM Studio mit der eigenen Nextcloud verbinden · Plugin 0.1.0

[**Plugin im LM Studio Hub öffnen**](https://lmstudio.ai/novaspace/nextcloud-connector) · [Plugin und Quellcode herunterladen (ZIP, 3 MB)](downloads/NovaSpace-LMStudio-Nextcloud-0.1.0.zip?raw=true) · [SHA-256](downloads/NovaSpace-LMStudio-Nextcloud-0.1.0.zip.sha256?raw=true) · [Einrichtung](packaging/lmstudio-nextcloud/README.md) · [Prüfergebnisse](packaging/lmstudio-nextcloud/PRUEFUNG.md)

Mit `novaspace/nextcloud-connector` kann dein Modell zum Beispiel einen Ordner auflisten, eine Textdatei lesen und Deck-Boards anzeigen. Du wählst die Funktionen in deiner Nextcloud aus. Änderungen sind im Plugin anfangs ausgeschaltet.

Für Windows mit WSL und Linux. Du brauchst die [Steuer-App 0.6.3](docs/steuer-app-0.6.3.md) und ein eigenes Dienstkonto. Bei dieser App-Version bestätigt die Administration den öffentlichen Schlüssel manuell. Das ZIP enthält Plugin, Anleitung und Quellen. Der persönliche Anschluss `novaspace/connector` bleibt eigenständig.

### Steuer-App 0.6.3 einzeln herunterladen

[**NovaSpace KI Connector für die eigene Nextcloud (tar.gz, 101 KB)**](downloads/novaspace-platform-app-0.6.3.tar.gz?raw=true) · [SHA-256](downloads/novaspace-platform-app-0.6.3.tar.gz.sha256?raw=true) · [Installation und Voraussetzungen](docs/steuer-app-0.6.3.md)

Diese Vorabversion enthält die Server-App aus dem [Komplettpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1). Die Administration installiert sie auf der eigenen Nextcloud. Für LM Studio brauchst du zusätzlich den MCP-Connector und ein gekoppeltes Profil.

### Einstieg mit dem MCP-Starter 1.38.0-rc.3

| Wo stehst du? | Dein nächster Schritt |
| --- | --- |
| **Noch keine Verbindung eingerichtet** | Die [Einbauanleitung für die eigene Nextcloud](docs/mcp-starter-1.38.0-rc.3.md) führt von der Steuer-App bis zur ersten Deckkarte. Dazu brauchst du Zugriff auf den App-Ordner und den Nextcloud-Befehl `occ` oder Hilfe von deinem Admin. |
| **Profil schon gekoppelt, Linux-Client mit MCPB-Unterstützung** | Das [Linux-MCPB-Vorabpaket](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcpb-1.38.0-rc.3) herunterladen und den vorhandenen Profilordner auswählen. Das Paket installiert nichts auf dem Server. |
| **LM Studio oder ein anderer lokaler Client mit stdio** | Den Connector aus dem Starter verwenden. Die [Anleitung zur Client-Konfiguration](docs/mcp-starter-1.38.0-rc.3.md#5-mcp-client-starten-und-ersten-treffer-prüfen) zeigt die Einstellungen für Linux und WSL. |

[Steuer-App und lokalen Starter herunterladen (ZIP)](downloads/novaspace-mcp-starter-1.38.0-rc.3.zip?raw=true) · [SHA-256 für das Starter-ZIP](downloads/novaspace-mcp-starter-1.38.0-rc.3.zip.sha256?raw=true)

**Für den Anfang reicht eine Testkarte in Deck.** Eine Mindmap, OCR und der Suchdienst sind dafür nicht nötig. Inhaltssuche in freigegebenen Dokumenten ist ein eigener, optionaler Schritt. Geprüfte Basis für die Einrichtung ist Nextcloud 34.0.2.

## Vollständigen Connector für Nextcloud 34 herunterladen

**NovaSpace MCP 1.38.0-pilot.18.1** ist als Vorabversion verfügbar. Das Korrekturpaket ergänzt den MIT-Lizenztext für `@nodable/entities` 3.1.0. Das ZIP enthält den Connector, seinen Quellcode und die mitgelieferten Nextcloud-Apps. Für den Einstieg in LM Studio mit einem eigenen Deck-Board brauchst du die Steuer-App 0.6.3 und Deck 1.18.7. Die Kurzanleitung führt von der Installation bis zum Lesen der ersten Karte. Die PDF eignet sich zum Vorlesen und enthält die Befehle im Anhang. Für diese Version setze im ersten Befehlsblock der Anleitung `paket=novaspace-mcp-1.38.0-pilot.18.1`.

Im Test mit einem simulierten Nextcloud-Server konnte der Connector Titel und Beschreibung einer Karte lesen. Nach dem Entzug der Leseberechtigung war der nächste Abruf gesperrt. Der Praxistest mit LM Studio unter Windows und einer echten Nextcloud steht für diese Version noch aus.

[Vollständigen Connector herunterladen (ZIP)](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/novaspace-mcp-1.38.0-pilot.18.1.zip) · [SHA-256-Prüfsumme](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/novaspace-mcp-1.38.0-pilot.18.1.zip.sha256) · [Änderungen und Prüfergebnisse](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1)

**ChatGPT (Beta)** · [Installationsanleitung online lesen](https://github.com/Windwanderer74/novaspace-connector/blob/f85f60c81878505adcd3b0a1d9f166031a2ef32f/docs/novaspace-stufe-1-installationsanleitung.md) · [Markdown herunterladen](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/NovaSpace-Stufe-1-Installationsanleitung.md)

**LM Studio** · [Kurzanleitung zur ersten Deckkarte](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18/NovaSpace-Erste-Deckkarte-pilot.18.md) · [PDF zum Vorlesen](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18/NovaSpace-Erste-Deckkarte-pilot18-Hoerfassung.pdf)

## NovaSpace Online Connector · öffentlicher Quellcode

[![OpenSSF Best Practices – Passing für den NovaSpace Online Connector](https://www.bestpractices.dev/projects/17537/badge)](https://www.bestpractices.dev/en/projects/17537/passing)
[![REUSE – Lizenzprüfung für das gesamte Repository](https://github.com/Windwanderer74/novaspace-connector/actions/workflows/novaspace-reuse.yml/badge.svg?branch=main&event=push)](https://github.com/Windwanderer74/novaspace-connector/actions/workflows/novaspace-reuse.yml?query=branch%3Amain+event%3Apush)

Der öffentliche **NovaSpace Online Connector** hat im OpenSSF-Best-Practices-Profil #17537 **100 % auf der Stufe Passing** erreicht. Das Abzeichen gilt für den Online Connector, nicht für das gesamte Repository oder den separaten MCP-Starter.

[Quellcode und Bauanleitung](components/online/connector/README.md) · [English quick start](docs/online-connector-quick-start.en.md) · [Downloads & Quellcode auf NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/downloads)

## Vorabdownload 0.6.1 · Neuinstallation abgenommen

Auf einer frisch eingerichteten Nextcloud 34.0.2 wurden AppAPI, HaRP, automatische OCR, Ordnersuche und der Entzug der Lesefreigabe geprüft. Das dabei verwendete App-Archiv 0.6.1 ist als Vorabdownload verfügbar. Das veröffentlichte Suchdienst-Image `0.1.0-rc.1` für Linux/AMD64 ist ohne Anmeldung abrufbar. [Einbauanleitung](docs/rag-einbau-0.6.1.md) · [Einbaupaket](downloads/novaspace-rag-einbau-0.6.1.zip). [App-Archiv herunterladen](downloads/novaspace-platform-app-0.6.1.tar.gz) · [Prüfsummen](downloads/SHA256SUMS.txt) · [Abnahmebericht](docs/updates/neuinstallation-0.6.1-2026-11-30.md)

## Fortschritt 30. November 2026 · OCR und freigegebene Ordnersuche lokal abgenommen

In einer separaten **Nextcloud 34.0.2** wurde ein neu hochgeladener PDF-Scan automatisch per OCR verarbeitet. In einer weiteren Probe fand die Ordnersuche ein Wort mit Seitenbeleg im Scan und ein zweites in einer Textdatei. Nach dem Entzug der Lesefreigabe war die Suche über das Gateway und einen separaten MCP-Client gesperrt. Das Eigentümerkonto konnte die Originale weiterhin lesen.

[Prüfbericht zur damaligen lokalen Abnahme](docs/updates/rag-lokale-testcloud-2026-11-30.md)

## Prompteditor 0.1.7 · Drei neue Aufgabenprofile

Der Web-Prompteditor bietet jetzt Vorlagen für Formulare, Lesezeichen und Mail-Entwürfe. Er erzeugt Systemanweisungen und schaltet keine Connectorrechte frei. [Änderungen und veröffentlichte Profile](docs/updates/prompteditor-0.1.7/README.md).

## Fortschritt 25. November 2026 · Projekt-Lesepilot mit erzeugtem Prompt abgeschlossen

Der **Prompt-Assistent** bietet vier Aufgabenbereiche, eine Vorschau der Arbeitsanweisung und die Übernahme in den eigenen KI-Client. Einbau, persönliche Vorschau sowie Kopieren und Einfügen sind bestätigt.

Mit dem von der Seite erzeugten **Profil 0.1.3** und dem eingebauten persönlichen **LM-Studio-Connector 0.1.31** hat Gemma einen einzelnen Projekt-Leseauftrag durchgängig bearbeitet: Dateinamenssuche, Mindmap lesen und aktuelle Deckkarte lesen. Kartenkennung, aktuelle Liste, gespeicherte Bedingungen und das wörtliche Zitat des maßgeblichen nächsten Schritts stimmen mit dem Referenzstand überein. Eine nachgeschobene Aufforderung zur Kartenlesung war in diesem Lauf nicht nötig.

Die begrenzte Erprobung und die anschließende Nachführung des Projektprofils sind ausgewertet und abgeschlossen. Gespeicherte Häkchen belegen den dokumentierten Stand; eine heutige technische Geräteprüfung erfolgte dabei nicht. Einzelne Formulierungs- und Quellenpfadgrenzen bleiben dokumentiert.

[Prompt-Assistent öffnen](https://novaspace.info/index.php/apps/novaspace_site/ki-einrichten) · [Persönlicher Nachweis und Prüfgrenzen](docs/updates/prompt-assistent-2026-11-25.md). Diese Fortschreibung beschreibt den persönlichen Betriebs- und Prüfstand. Die unten genannten öffentlichen Programmquellen und Downloads behalten ihre gesonderten Versionsstände.

## Fortschritt 20. November 2026 · weitere Dateiformate und automatische Kontoindizes

Der Bestandsabgleich umfasst **2.875 Dateifassungen**. Die Inhaltssuche unterstützt weitere Dokument- und Bildformate. Der reguläre Hintergrundlauf hat vier zusätzliche Kontoaufträge gestartet. Für mindestens einen Kontoindex hat der Indexdienst Suchbereitschaft bestätigt.

Der [Fortschrittsbericht](docs/updates/rag-kontoindizes-2026-11-20.md) beschreibt die Formatverarbeitung, die Gruppenfreigaben und den noch offenen Suchtest aus einem neu freigeschalteten Konto.

## Fortschritt 13. November 2026 · weitere Ordner und passende PDF-Seiten

Eine weitere Importetappe mit sieben freigegebenen Bereichen und **371 Dateien** ist mit getrennt ausgewiesenen Dateiausnahmen geprüft. Ein vorab festgelegter 20-Fälle-Prüfsatz hat konkrete Suchlücken sichtbar gemacht. Zwei davon – richtige Datei, aber falsche PDF-Seite – sind im laufenden Online-Anschluss **1.37.8** korrigiert.

Der passende persönliche LM-Studio-Anschluss ist eingebaut; die direkte Werkzeugausgabe einer freien Frage bestätigt den neuen Suchschritt und die erwartete Seite 2 mit passender Dateiversion. Der [Fortschrittsbericht](docs/updates/rag-suchqualitaet-2026-11-13.md) trennt Basismessung, gezielte Nachprüfung, Ergebnisberichte und offene Datums-, OCR- und Formatfälle. Öffentliche Programmquellen und Downloads behalten ihren datierten Stand.

## Abschluss 12. November 2026 · weiterer RAG-Ausbau und Inhaltssuche über ChatGPT

Vier weitere freigegebene Arbeitsbereiche sind mit **18/18 Aufgabenbedingungen** erschlossen. Der laufende Online-Connector **1.37.5** kann vorhandene berechtigte Ordnerindizes jetzt auch über den ChatGPT-Anschluss durchsuchen und den OCR-/RAG-Dateistatus abrufen. Tatsächliche Suchanfragen aus der ersten und zweiten Ausbauetappe lieferten die bekannten Dateifassungen mit passenden Seitenbelegen.

Begrenzte Importetappen, Übertragungsfortsetzung und die Verwaltung verbleibender Dateiprobleme sind eingebaut. Dokumentierte OCR-, Passwort- und Formatfälle bleiben für eine eigene Korrekturrunde offen. Der [Fortschrittsbericht](docs/updates/rag-chatgpt-2026-11-12.md) trennt echte Anfragen, isolierte Fehlerprüfungen und verbleibende Grenzen. Öffentliche Programmquellen und Downloads behalten ihren datierten Stand.

## Abschluss 11. November 2026 · erste RAG-Ausbauetappe

Der RAG-Pilot verarbeitet jetzt ausdrücklich freigegebene Ordner einschließlich ihrer Unterordner im Hintergrund. Neue und geänderte Fassungen, die Kette von einem PDF-Prüfscan über OCR bis zur Fundstelle, die Fortsetzung einer unterbrochenen Übertragung und die Suchsperre nach Freigabeentzug sind im dokumentierten Pilotumfang bestätigt.

Die erste Ausbauetappe mit vier bestehenden Arbeitsbereichen ist mit **5/5 Aufgabenbedingungen** abgenommen. Der allgemeine Dateistatus im persönlichen LM-Studio-Anschluss ist eingebaut und im persönlichen Bedienweg bestätigt. Eine aktuelle PDF-Fundstelle wurde zusätzlich mit der vollständig gelesenen Originaldatei und ihrer Prüfsumme abgeglichen. Der [Fortschrittsbericht](docs/updates/rag-ordnerbetrieb-2026-11-11.md) beschreibt die Nachweise und die nächsten Schritte: größere vorhandene Bereiche erschließen und anschließend den allgemeinen Cloud-RAG-Zugang für denselben Bestand erweitern. Öffentliche Quellpakete und Downloads behalten ihren datierten Stand.

## Zwischenstand 10. November 2026 · mehrseitiger RAG-Pilot

Im persönlichen LM-Studio-Anschluss wurde die Indexsuche in einem fiktiven sechsseitigen Betriebsheft live geprüft. Eine normal formulierte Frage führte zu einem Treffer mit richtigem Seitenbeleg. Die direkte Textsuche in derselben PDF wurde separat am Original geprüft. Der automatische Wechsel bei einem technischen Ausfall wurde in Connector-Tests simuliert.

Der Nachweis gilt für die freigegebene Pilotquelle. Automatische Indexierung nach dem Upload und die Qualität von Antworten aus mehreren Fundstellen sind weitere Ausbauschritte. Die unten verlinkten Quellpakete und Downloads behalten ihren datierten öffentlichen Stand.

## Zwischenstand 8. November 2026 · begrenzter RAG-Pilot

Der begrenzte RAG-Pilot ist über den Online-Anschluss und den persönlichen LM-Studio-Connector im dokumentierten Prüfumfang abgenommen. Status, Treffer mit Quellenbeleg, leere Gegenprobe und lokale Dateilesesperre sind praktisch geprüft; die Prüfkopie ist bereinigt. Der [Abnahmebericht](docs/updates/rag-pilot-2026-11-08.md) trennt die Nachweise und ihre Grenzen. Als Nächstes folgt die RAG-Steuerung in der vorhandenen NovaSpace-App. Eine automatische Verarbeitung aller Dateien ist damit noch nicht eingerichtet.

Die folgenden Versionsangaben und Downloads behalten ihren datierten öffentlichen Quell- und Paketstand.

## Neu: App 0.6.0 mit automatischem Speichern

Die App **NovaSpace KI Connector** bietet kurze, alphabetisch sortierte Funktionsnamen
und automatische Speicherung mit sichtbarem Status. **Arbeit**, **Kommunikation**
und **Verwaltung** gliedern weiterhin 19 Bereiche mit Einzelrechten. Die kleine
Live-Testreihe für Autosave, Sperre und Rücknahme besteht **3/3**.

[App 0.6.0 herunterladen](downloads/novaspace-platform-app-0.6.0.tar.gz) · [Prüfsummen](downloads/SHA256SUMS.txt) · [Live-Testbericht](components/nextcloud/platform/LIVE-TEST.md) · [Änderungen und Einbau](docs/updates/platform-0.6.0.md)

## Was sich damit machen lässt

| Bereich | Beispiele aus dem vorhandenen Funktionsumfang |
|---|---|
| Dateien | Nach Namen suchen, Text lesen, Dateien kopieren und ausgewählte Freigaben bearbeiten |
| Deck | Boards und Karten lesen, Aufgaben anlegen und bearbeiten, Listen und Zuständigkeiten verwalten |
| Projekte | Gemeinsames Board und Mindmap, Standardablage und ausdrückliche Wiederaufnahme; Projekt-Grundpilot im dokumentierten Umfang als Beta-Arbeitsblock abgeschlossen |
| Mindmaps | Entwicklungsgrundlagen strukturieren, Arbeitsschritte mit Deckkarten verbinden und Checklistenfortschritt abgleichen |
| Planung | Kalender und Aufgaben lesen und bearbeiten, freie Zeitfenster ermitteln und einfache Terminserien sowie ausdrücklich beauftragte Einladungen verwalten |
| Notizen und Kontakte | Inhalte pflegen und ausgewählte Text-, Kalender- und Kontaktdaten austauschen |
| [Nextcloud Forms](docs/updates/forms-read-pilot.md) | Freigegebene Formulare finden, Eingänge auflisten und mit Ergebnisrechten einzelne Antworten lesen |
| [Nextcloud Bookmarks](docs/updates/bookmarks-read-pilot.md) | Lesezeichen nach Text, Schlagwort oder Ordner suchen, ohne die Zielseiten aufzurufen |

Der [Praxistest vom 8. Dezember 2026](docs/updates/wave2-live-evidence.md) zeigt, wie die beiden Lesefunktionen in der bestehenden ChatGPT-Verbindung geprüft wurden.

Ein mögliches Arbeitsgespräch: „Finde die Unterlagen zu diesem Vorhaben, fasse den Stand zusammen und ergänze die nächsten vereinbarten Schritte auf der zugehörigen Deckkarte.“ Die Ausführung hängt von den tatsächlich eingeräumten Rechten und den unterstützten Werkzeugen ab.

## Persönliche Zugänge und nachvollziehbare Arbeit

Der Connector prüft das verbundene Konto und die verfügbaren Rechte. Bei unterstützten Änderungen werden außerdem aktuelle Objektkennungen und Versionsstände geprüft. Persönliche Verbindungen lassen sich in der angebundenen Nextcloud-Umgebung verwalten und widerrufen.

Die Entwicklung umfasst einen Online-Anschluss und einen persönlichen Anschluss für LM Studio. Die Themenauswahl stellt passende Fachbereiche zusammen. Automatisierte Prüfungen und praktische Erprobung werden getrennt dokumentiert.

Die Themenauswahl bietet **19 Schalter und damit 524.288 mögliche Themenkonfigurationen**. Alle Kombinationen werden automatisiert auf ihre Werkzeugauswahl geprüft. Das zählt Schalterbelegungen; verschiedene Belegungen können dieselben Werkzeuge ergeben. Es sind keine 524.288 praktischen Modelltests. [Prüfumfang](components/local/lmstudio/TEST_RESULTS.json).

## Entwicklungsstand

Stand: **31. Oktober 2026 · App 0.6.0 / Online 1.37.0 · Paket 1 abgenommen, 32/32**.

Die erste Stufe **Alltag und Planung** ist im vereinbarten und dokumentierten
Beta-Umfang abgeschlossen. Fachliche Modellabnahme A01, Bedienungsabnahme A02 und
gemeinsame Schlussabnahme Z01 sind erfüllt. Nach erfolgreichem Windows-Abschluss
hat der Projektverantwortliche die neue Oberfläche angesehen und ausdrücklich abgenommen.

| Bestandteil | Bestätigter Stand |
|---|---|
| Online-Connector | **1.37.0** |
| Native Plattform-App / KI-Verbindungen | **0.6.0**, Autosave-Live-Probe **3/3** |
| Persönlicher LM-Studio-Kern | **1.36.3-local.1** |
| LM Studio für die eigene Nextcloud | [**0.1.0**](packaging/lmstudio-nextcloud/README.md), Eintrag **novaspace/nextcloud-connector** |
| NovaSpace Connector in LM Studio | **0.1.26**, Eintrag **novaspace/connector** |

Der vorhandene persönliche Anschluss wurde ohne erneute Installation weiterverwendet.
Alle **17 Einstellungen** wurden umgestellt und bytegenau zurückgelesen;
Kern, MCP-Einträge und vorhandene Freigaben blieben erhalten. Vorgänger und Rückweg
sind gesichert. Die Bereiche heißen **Arbeit**, **Kommunikation** und **Verwaltung**;
die ergänzende und ausschließende Einzelwerkzeugauswahl bleibt erhalten.
[Abnahme, Prüfungen und Grenzen](docs/updates/0.1.26.md).

Für ein späteres Update ist vorgemerkt: echte Bereichsüberschriften mit Trennlinien
und den Tools darunter. Die Machbarkeit in SDK und Client wird beim nächsten
Oberflächenschritt geprüft. Die aktuelle Darstellung ist abgenommen.

Der öffentliche Programmquellausschnitt behält seinen datierten Versionsstand.
Die Paketabnahme bestätigt den dokumentierten Betrieb; allgemeine Erstinstallation
für neue Personen, weitere Clients und die späteren Pakete bleiben eigene Arbeit.

Der weitere Ausbau läuft in drei Lieferpaketen:

1. **Alltag und Planung:** Dateien, Deck, Mindmaps, Notizen, Kalender, Aufgaben und Kontakte.
2. **Kommunikation und Daten:** unter anderem Mail, Talk und Tabellen.
3. **Fachfunktionen und Office:** weitere vereinbarte Fachbereiche und Dokumentarbeit.

Der Umfang befindet sich in Entwicklung. Vorbereitete Funktionen und abgeschlossene praktische Abnahmen werden unterschiedlich ausgewiesen. Die Übersicht beschreibt den Projektumfang; einzelne Funktionen können je nach Anschluss, Berechtigung und Einbaustand unterschiedlich verfügbar sein.

## Entwicklungsübersicht und laufende Aufgaben

Die [Entwicklungsübersicht](ROADMAP.md) verbindet den dokumentierten Stand mit den [laufenden Aufgaben](https://github.com/Windwanderer74/novaspace-connector/issues). Sie unterscheidet vorhandenen Betrieb, vorbereitete Erweiterungen und offene Abnahmen.

## Über NovaSpace

Unter dem Namen **NovaSpace** entstehen Werkzeuge für die Arbeit mit Nextcloud und KI. Der Nextcloud Connector verbindet ausgewählte Nextcloud-Funktionen mit angebundenen KI-Programmen.

Entwicklung und praktische Erprobung finden in unserer eigenen Nextcloud-Arbeitsumgebung statt.

[NovaSpace im Web](https://novaspace.info/) · [Praxisbeispiele zur Arbeit mit Nextcloud und KI](https://novaspace.info/index.php/apps/novaspace_site/praxisbeispiele)

## Fragen und Rückmeldungen

Fragen zum Projekt, konkrete Anwendungsfälle und Rückmeldungen können über die Issues dieses Repositories eingebracht werden.

## Veröffentlichungsumfang

Dieses Repository enthält die Projekt- und Entwicklungsübersicht sowie folgende Quellbereiche:

- Das [zusammengeführte Quellpaket der nativen Plattform-App](components/nextcloud/platform/README.md) mit Tests, sicherer Beispielkonfiguration und reproduzierbarer Paketierung.
- Den [öffentlichen Online-Connector-Quellstand](components/online/connector/README.md), einschließlich gemeinsamer Bibliotheken und bearbeitbarer Browser-Erweiterung1.6.2, Herkunft, Lizenzzuordnung, Fremdhinweisen und Bauanleitung. [English quick start](docs/online-connector-quick-start.en.md).
- Den [persönlichen LM-Studio-Quellausschnitt 1.36.0-local.1 mit Themenauswahl 0.1.19](components/local/lmstudio/README.md), aufbereitet aus dem hashgeprüften ausgelieferten Paket. Der ältere externe Windows-DPAPI-Startweg bleibt eine benannte Voraussetzung.
- Die [native Projekt-App 0.2.13](components/nextcloud/projects/README.md) mit vollständig zusammengeführtem Appbaum und isolierten Protokoll-/Adapterprüfungen.


Die eigenen Dateien dieser Bereiche stehen unter **AGPL-3.0-or-later**; übernommene Fremdhinweise bleiben erhalten. Das App-Paket dient der Prüfung und Testinstallation. Der aktuelle App-Quellstand ist den 33 vom Installer bestätigten Laufzeitdateien zugeordnet; 32 Implementierungen stimmen nach den erklärten Lizenz-/Hilfelink-Anpassungen überein, die Vertrauensdatei bleibt öffentlich inaktiv. Frische Testinstallationen auf Nextcloud **34.0.4 und 35.0.0** haben mit PHP 8.3.6 und MariaDB 10.11.14 jeweils **36 native Integrationsprüfungen** bestanden. [Testaufbau und Ergebnisse](components/nextcloud/platform/integration/README.md) sind dokumentiert. Online-/lokale Quellen enthalten inaktive Beispiele und ersetzen keine fertige unabhängige Hosting-/Anmelde- oder Erstinstallation. Der Quellen-/Lizenznachweis des älteren DPAPI-Startwegs, allgemeine Updatepfade außerhalb der dokumentierten Bestandspiloten und erfolgreiche Abläufe mit externen Zusatz-Apps bleiben gesonderte Arbeit. [Lizenzzuordnung](LICENSING.md) und [Quellübersicht](docs/SOURCE_STATUS.md) beschreiben den genauen Umfang.

---

**English:** NovaSpace Connector is an Augmented Workspace connecting people and AI with supported Nextcloud workflows. Package 1 is accepted at 32/32. Native app0.6.0 adds automatic saving, clearer labels and alphabetical ordering to per-function permissions; focused live acceptance passed3/3. Source, installed versions and verification limits are documented separately.

Die Fortschreibung der Themenauswahl 0.1.19 hat einen eigenen
[dateigenauen Veröffentlichungsnachweis](docs/PUBLICATION_TOPICS_0_1_19.json).
