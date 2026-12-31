# Entwicklungsübersicht · NovaSpace Connector

**Veröffentlichungsübersicht: 31. Dezember 2026** · [Einstieg und Downloads](README.md) · [Einrichtung für die eigene Nextcloud](docs/steuer-app-0.8.0-beta.4.md) · [Offene Aufgaben](https://github.com/Windwanderer74/novaspace-connector/issues). Die darunter dokumentierten Entwicklungsziele und historischen Prüfungen behalten ihren jeweiligen Stand.

**Paket 1 ist abgeschlossen.** Für Paket 2 unterscheiden wir den erprobten Online-Zugang, die persönlichen LM-Studio-Quellen und die Downloads für die eigene Nextcloud. [Funktionsvergleich](README.md#welche-funktionen-bekomme-ich-mit-meinem-paket)

## Was als Nächstes ansteht

1. **Ersteinrichtung erproben.** Eine weitere Person soll das Plugin aus dem Hub mit einer eigenen Nextcloud und App 0.6.3 einrichten. Eine freigegebene Testdatei muss lesbar sein, eine zweite gesperrt bleiben. Nach dem Entzug darf auch der erneute Abruf der ersten Datei keinen Inhalt liefern. Hilfestellungen, Versionen und Ergebnis in [#1](https://github.com/Windwanderer74/novaspace-connector/issues/1) dokumentieren.
2. **Funktionsumfang des nächsten Pakets bestimmen.** Forms, Bookmarks und Mailentwürfe für die eigene Nextcloud einzeln bewerten. Bestehende Such- und Mindmap-Funktionen erhalten. Den früheren Deck-Abgleich mit GitHub nicht wieder aufnehmen. [Lieferplan · #2](https://github.com/Windwanderer74/novaspace-connector/issues/2)
3. **Update und Rückweg prüfen.** Vor einer Freigabe den Übergang von der vorherigen Version mit Testdaten erproben. Die Zuordnung von Quellen, Lizenzhinweisen und Paketen in [#4](https://github.com/Windwanderer74/novaspace-connector/issues/4) nachführen.

## Wie wir Versionen unterscheiden

Der [Quellstand vom 31. Oktober](https://github.com/Windwanderer74/novaspace-connector/tree/cdc9fc46318a7fea89963154b551d354a55a454d/components/nextcloud/platform) und der heutige Entwicklungsstand der Plattform-App tragen intern beide die Version 0.6.0. Seit [#68](https://github.com/Windwanderer74/novaspace-connector/pull/68) unterscheiden sich der Funktionskatalog und zwei PHP-Dateien. Der [Paketbau](components/nextcloud/platform/README.md) kennzeichnet neue Testarchive daher mit `dev` und einer Kennung aus der Prüfsummenliste. Die frühere Veröffentlichung bleibt unverändert.

Für eine Freigabe halten wir fest, welche App, welcher Connector und welcher Client zusammen getestet wurden. Zum Paket gehören eine eindeutige Version, der Quellstand, Prüfsummen und die Ergebnisse für Einrichtung, Rechteentzug, Update und Rückweg.

## Was ist verfügbar?

| Einsatz | Einstieg | Prüfstand |
| --- | --- | --- |
| NovaSpace Online Connector | [Quellen](https://github.com/Windwanderer74/novaspace-connector/tree/main/components/online/connector) · [Vorabversion rc.2](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.2) | Der [Online-Praxistest](docs/updates/wave2-live-evidence.md) bezieht sich auf die damals eingesetzte Verbindung. Die Versionsnummer des Quellarchivs beschreibt keinen laufenden Dienst. |
| Persönlicher LM-Studio-Anschluss | [Quellen 0.3.0 R4 · DE/EN](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md) · [Früherer Quellstand 0.1.38](components/local/lmstudio/connector/README.md) | Persönliche Windows-Installation über NovaSpace; R4-Praxisprobe für Datei erstellen, Papierkorb und Wiederherstellung im persönlichen Zugang dokumentiert. Kein persönlicher Installer auf GitHub. <!-- ns-current: lm-konto --> |
| Eigene Nextcloud · bisheriger Stand | [Steuer-App 0.6.3](docs/steuer-app-0.6.3.md)<!-- ns-archive-link --> | Manuelle Schlüsselbestätigung; für die dokumentierte Leseprobe mit Plugin 0.3.0 kann eine bestehende 0.6.3 erhalten bleiben. <!-- ns-current: lm-nextcloud --> |
| Eigene Nextcloud · öffentliche App-Beta | [Steuer-App 0.8.0-beta.4](docs/steuer-app-0.8.0-beta.4.md) · [Archiv: 0.6.6-rc.3](docs/steuer-app-0.6.6-rc.3.md)<!-- ns-archive-link --> | Separate Nextcloud-34-/35-Testinstanz, Herkunft von Dateiaktionen und unabhängiges Journal. Nativer Upgradepfad von Beta.3 auf Nextcloud 35.0.4.3 bestanden; vollständige Neuinstallation und weitere Client-Kombinationen noch nicht abgenommen. <!-- ns-current: steuer-app --> |
| LM Studio mit eigener Nextcloud | [Plugin 0.3.0 · R4](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.3.0) · [Hub](https://lmstudio.ai/novaspace/nextcloud-connector) · [DE](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) · [EN](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md) | Linux und Windows mit WSL. 109 automatisierte Prüfungen am R4-Quellbuild; die früheren Integrationsproben gelten für einen älteren 0.3.0-Build. Hub-Version und vollständiger Modellchat separat prüfen. <!-- ns-current: lm-nextcloud --> |
| Lokaler MCP-Client | [NovaSpace ULC 0.3.0-beta.1](docs/ulc.md) | Eigenständiger MCP/stdio-Zugang; drei Lesewerkzeuge standardmäßig, App 0.8.0-beta.3 separat erforderlich. Kopplung, Freigabe und Dateinamensuche erfolgreich am 29.12.2026 mit LM Studio als generischem MCP-Client. Andere Clients und MCPB-Import nicht praktisch geprüft. Die neue eigenständige Server-App 0.8.0-beta.4 ist noch nicht für diese ULC-Ausgabe freigegeben. <!-- ns-current: ulc steuer-app --> |
| ChatGPT mit eigener Nextcloud | [HTTPS-Anleitung](docs/novaspace-stufe-1-installationsanleitung.md) · [Pilotpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) | Enthält dieselbe App 0.6.3 wie der Einzeldownload. Ein vollständiger Erstlauf nach dieser Beta-Anleitung steht aus. |
| Windows All-in-One | [0.11.16-beta.5](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.5) · [NovaSpace-Download](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns71-aio) | Start mit bestehendem Testbestand und Suchprobe JSON, BMP-OCR, ZIP/CSV belegt; Neuinstallation und Wiederherstellung von Beta 5 offen. <!-- ns-current: aio-windows aio-beta --> |

**Historische Prüfungen des LM-Studio-Plugins.** Ein Testprogramm prüfte 0.2.0-rc.1 mit Nextcloud 35.0.4 und Steuer-App 0.6.6-rc.1: Lesen und Entzug bestanden in beiden Sprachen. Die automatisierten R4-Prüfungen und früheren Integrationsläufe von 0.3.0 sind im [aktuellen Prüfbericht](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/PRUEFUNG.md) getrennt dokumentiert. Das Plugin `novaspace/nextcloud-connector` ist vom persönlichen Anschluss `novaspace/connector` getrennt. <!-- ns-current: lm-nextcloud -->

**Online-Betrieb 1.38.5:** Zusätzlich zur Absatzkorrektur unterstützt K489 den Entwurfsweg von Nextcloud Mail 6 in der geprüften IMAP-Konfiguration. Der öffentliche Hauptzweig bleibt auf der Quellbasis 1.37.6-rc.1; kein neues Quellarchiv und kein vollständiges Abbild des laufenden Dienstes. [Prüfbericht](docs/updates/online-mail-k489.md) <!-- ns-online-live -->

## Wo stehen die drei Lieferpakete?

| Paket | Erreicht | Ausblick |
| --- | --- | --- |
| **1 · Alltag und Planung** | [32 von 32 Bedingungen erfüllt](https://github.com/Windwanderer74/novaspace-connector/issues/3). Dazu gehören Dateien, Deck, Mindmaps, Notizen, Aufgaben, Kalender und Kontakte. | Die [gemeinsame Abnahme](docs/updates/0.1.26.md) gilt für den damaligen persönlichen Einsatz. Die Ersteinrichtung für weitere Personen wird separat geprüft. |
| **2 · Kommunikation und Daten** | In der bestehenden ChatGPT-Verbindung wurden Antworten aus Nextcloud Forms gelesen, Lesezeichen in Bookmarks gesucht, eine Mailübersicht abgerufen und ein Entwurf ohne Empfänger gespeichert. | Weitere Abläufe für Kommunikation, Tabellen, Suche und Auswertung sind offen. Der Mailtest umfasste keinen Versand. |
| **3 · Fachfunktionen und Office** | Als eigener Arbeitsbereich vorgemerkt. | Umfang und Abnahmekriterien für die Dokumentarbeit zu Beginn festlegen. |

[Lieferplan mit offenen Arbeiten · #2](https://github.com/Windwanderer74/novaspace-connector/issues/2) · [Praxistest vom 8. Dezember](docs/updates/wave2-live-evidence.md) · [Gemeinsame Änderung für Forms, Bookmarks und Mail · #68](https://github.com/Windwanderer74/novaspace-connector/pull/68)

## Wie wir Änderungen nachweisen

Die Mindmap hält Ziele und Zusammenhänge fest. In Nextcloud Deck prüfen wir die Abnahmekriterien. Auf GitHub verknüpfen wir eine Änderung mit dem betroffenen Quellstand, dem veröffentlichten Paket und dem passenden Prüfbericht. Ein erfolgreicher Test in einer bestehenden Installation belegt genau diesen Ablauf.

Der Versuch, Deck und GitHub Projects zu synchronisieren, ist beendet. Die frühere Testbrücke ist in der [Entwicklungsgeschichte](https://github.com/Windwanderer74/novaspace-connector/issues/4) dokumentiert. Änderungen auf GitHub lösen keinen automatischen Abgleich mit Deck aus.

[Quellübersicht](docs/SOURCE_STATUS.md) · [Lizenzzuordnung](LICENSING.md) · [Beiträge zum Online Connector](CONTRIBUTING.md) · [Sicherheitsproblem vertraulich melden](SECURITY.md)

<details>
<summary>Frühere Meilensteine und Prüfberichte aus Oktober und November 2026</summary>

- **30. November** · [Texterkennung und Suche in freigegebenen Ordnern](docs/updates/rag-lokale-testcloud-2026-11-30.md) und [Neuinstallation auf der Testcloud](docs/updates/neuinstallation-0.6.1-2026-11-30.md).
- **25. November** · [Projektarbeit mit dem Prompt-Assistenten](docs/updates/prompt-assistent-2026-11-25.md). Das Modell fand die Projektdatei, las Mindmap und Deckkarte und gab den dokumentierten nächsten Schritt wieder.
- **20. und 13. November** · [Weitere Dateiformate und Suchindizes](docs/updates/rag-kontoindizes-2026-11-20.md) sowie [Korrekturen bei PDF-Seitenbelegen](docs/updates/rag-suchqualitaet-2026-11-13.md).
- **12. und 11. November** · [Inhaltssuche über ChatGPT](docs/updates/rag-chatgpt-2026-11-12.md) und [Verarbeitung freigegebener Ordner](docs/updates/rag-ordnerbetrieb-2026-11-11.md).
- **31. Oktober** · [Einzelrechte in App 0.5.0](docs/updates/platform-0.5.0.md) und [automatisches Speichern in App 0.6.0](docs/updates/platform-0.6.0.md).
- **30. Oktober** · [Abnahme von Paket 1](docs/updates/0.1.26.md) mit dem persönlichen Kern 1.36.3-local.1 und Plugin 0.1.26. Der Wunsch nach Bereichsüberschriften mit Trennlinien bleibt bei [#1](https://github.com/Windwanderer74/novaspace-connector/issues/1) vorgemerkt.

[Ausführliche frühere Fassung der Entwicklungsübersicht](https://github.com/Windwanderer74/novaspace-connector/blob/17d1ccfa0eb5d70c6ad8237c8ca9bcc9c74fce98/ROADMAP.md)

</details>
