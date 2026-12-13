# Entwicklungsübersicht · NovaSpace Connector

**Stand 13. Dezember 2026** · [Einstieg und Downloads](README.md) · [Einrichtung für die eigene Nextcloud](docs/steuer-app-0.6.3.md) · [Offene Aufgaben](https://github.com/Windwanderer74/novaspace-connector/issues)

**Paket 1 ist abgeschlossen.** Für Paket 2 wurden in einer bestehenden ChatGPT-Verbindung bereits Formulare, Lesezeichen und Mailentwürfe erprobt. Für die eigene Nextcloud gibt es jetzt ein separates LM-Studio-Plugin. Als Nächstes wollen wir prüfen, wie gut die Einrichtung mit den veröffentlichten Paketen beim ersten Versuch gelingt.

## Was als Nächstes ansteht

1. **Installationswege prüfen.** Für LM Studio, andere lokale MCP-Clients und ChatGPT die Voraussetzungen, Anleitungen und Downloads abgleichen. Veraltete Verweise kennzeichnen und die passenden Pakete eindeutig zuordnen. [Einrichtung und Zugriffe · #1](https://github.com/Windwanderer74/novaspace-connector/issues/1)
2. **Ersten Zugriff und Widerruf erproben.** Eine weitere Person soll das Plugin aus dem Hub mit einer eigenen Nextcloud einrichten, eine freigegebene Testdatei lesen und die Freigabe zurücknehmen. Beim erneuten Abruf darf kein Dateiinhalt zurückkommen. Versionen, erforderliche Hilfestellungen und Ergebnis dokumentieren.
3. **Quellen und Pakete abgleichen.** Prüfen, welche Quellstände, Tests und Lizenzhinweise zu welcher Auslieferung gehören. Bei ähnlichen Dateien zuerst klären, welche Komponenten sie für den Betrieb oder den Paketbau benötigen. [Quellen und Prüfungen · #4](https://github.com/Windwanderer74/novaspace-connector/issues/4)

## Was ist verfügbar?

| Einsatz | Einstieg | Prüfstand |
| --- | --- | --- |
| Eigene Nextcloud | [Steuer-App 0.6.3](docs/steuer-app-0.6.3.md) | Vorabversion zur manuellen Installation. Die Administration bestätigt den öffentlichen Schlüssel manuell. |
| LM Studio mit eigener Nextcloud | [Plugin 0.1.0 im Hub](https://lmstudio.ai/novaspace/nextcloud-connector) · [GitHub-Release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.1.0) · [Anleitung](packaging/lmstudio-nextcloud/README.md) | Für Linux und Windows mit WSL. Der vollständige Weg vom Hub bis zum Rechteentzug ist noch offen. |
| Lokaler MCP-Client | [MCP-Starter 1.38.0-rc.3](docs/mcp-starter-1.38.0-rc.3.md) | Auf Nextcloud 34.0.2 wurden Projektzugriff, Inhaltssuche und Entzug der jeweiligen Freigaben geprüft. |
| ChatGPT mit eigener Nextcloud | [HTTPS-Anleitung](docs/novaspace-stufe-1-installationsanleitung.md) · [Pilotpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) | Beta. Ein vollständiger Erstlauf nach dieser Anleitung steht aus. |

**Welche Tests gelten für das LM-Studio-Plugin?** Die Leseprobe mit `dev.3` und dem App-Entwurf 0.6.4 lief mit einer echten Nextcloud. Nach dem Entzug des Leserechts kam kein Dateiinhalt mehr zurück. Der Kurztest mit `dev.4` verwendete eine simulierte Nextcloud. Der [Prüfbericht](packaging/lmstudio-nextcloud/PRUEFUNG.md) beschreibt beide Versuche. Das neue Plugin `novaspace/nextcloud-connector` ist vom früheren persönlichen Anschluss `novaspace/connector` getrennt.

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
