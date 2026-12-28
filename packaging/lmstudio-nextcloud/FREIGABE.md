# NovaSpace für Nextcloud · 0.3.0

[Deutsche Anleitung](README.md) · [English quick start](QUICKSTART.en.md) · [Tool reference](TOOLS.en.md) · [Prüfbericht](PRUEFUNG.md)

## Deutsch · ZIP 0.3.0, Revision 4

Die Spracheinstellung und die Einrichtung zeigen den Zugang für die eigene Nextcloud, die Connector-Version und den MCP-Kern 1.38.0-pilot.18.1+ns030.r4. Die installierte Steuer-App-Version bleibt unbekannt. Die Einrichtung schlüsselt die von Nextcloud freigegebenen Werkzeuge nach Lesen und Ändern auf. Der Status beim regulären Aufruf zeigt die Anzahl nach lokalen Filtern beim Verbindungsaufbau. Der Kern prüft die Freigabe bei jedem Aufruf erneut. Die 13 Einstellungen bleiben erhalten. Prüfe die angebotene Version im Hub separat.

## English · ZIP 0.3.0, revision 4

The language setting and setup window show the connection to your own Nextcloud, the connector version and MCP core 1.38.0-pilot.18.1+ns030.r4. The installed control app version remains unknown. Setup lists server grants by read and change access. The status for regular tool calls shows the counts after local filtering at connection time. The core rechecks access on each call. All 13 settings remain available. Check the version available in the Hub separately.

## Korrekturen / Fixes · R4

- Heimspeicherprüfung für die eigenen Papierkorbobjekte korrigiert; Freigabe- und Mountwurzeln bleiben geschützt. / Corrected the home-storage guard for own trash objects; shared and mount roots remain protected.
- Eindeutige hexadezimale ETags werden bei Werkzeugaufrufen in starke ETags normalisiert. / Unambiguous hexadecimal ETags are normalized to strong ETags at the tool boundary.
- Wiederherstellung verwendet das virtuelle Papierkorbziel ohne unzulässigen Overwrite-Header. / Restore uses the virtual trash destination without an unsupported Overwrite header.
- Der eingebettete Kern ist eine SHA-256-geprüfte Ableitung des öffentlichen Piloten; das Quellpaket enthält die exakte R2–R4-Patchkette. / The embedded core is a SHA-256-verified derivative of the public pilot; the source package includes the exact R2–R4 patch chain.

## Rückblick / Previous release · 0.2.0

### Deutsch

Im [LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector) findest du das Plugin unter `novaspace/nextcloud-connector`. Prüfe vor einem Update, welche Version dort angeboten wird. Der Download enthält zusätzlich die Quellen und einen optionalen Start für einen lokalen Test.

- Unter **Sprache / Language** wählst du Deutsch oder Englisch für Meldungen, neu geöffnete Einrichtungsfenster und Dateiübertragungen. LM Studio übergibt die Auswahl beim nächsten Aufruf. Im offenen Browserfenster kannst du die Sprache sofort für diesen Tab wechseln.
- Die 13 Einstellungen zeigen beide Namen. Unter dem deutschen Feldnamen findest du die englische Bezeichnung. Die englische Kurzanleitung führt von der ersten Leseprobe bis zum Entzug der Freigabe.
- Das Plugin verwendet das LM-Studio-SDK 2.1.0. Der [MCP-Kern](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1), die Werkzeugnamen und die Eingabeschemata bleiben erhalten. Die Steuer-App für Nextcloud hat eine eigene Versionsnummer.

Unter Windows benötigt der Connector Node.js in WSL. Fehlt es, kannst du auf Windows x64 vor der Einrichtung **Node.js für WSL bereitstellen** einschalten. Falls nach **Einrichtung im Browser öffnen** kein Fenster erscheint, sende im neuen Testchat eine kurze Nachricht. Für den ersten Versuch reicht eine unverfängliche Textdatei mit Leserecht. Das gewählte Modell erhält die gelesenen Inhalte.

### English

Find `novaspace/nextcloud-connector` on the [LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector). Check the version offered there before updating. The ZIP also includes source code and an optional local development launcher.

- Choose **Sprache / Language** for messages, new setup windows and file transfers. The selection applies when LM Studio next calls the plugin. In an open setup tab, the browser selector switches that tab immediately.
- Each of the 13 settings shows an English name below the German label. The quick start covers reading one test file and revoking access.
- The plugin uses LM Studio SDK 2.1.0. The MCP core, tool names and input schemas are unchanged. The Nextcloud control app is versioned separately.

On Windows the connector needs Node.js in WSL. If it is missing, Windows x64 users can enable **Set up Node.js in WSL** first. If **Open setup in your browser** does not open a window, send a short message in a new test chat. Start with read-only access to one harmless text file. Your selected model receives the contents.

## Archiv und Quellen / Archive and source

| Pfad / Path | Inhalt / Contents |
| --- | --- |
| `Plugin/` | Hub-Paket mit SDK und Lizenztexten / Hub package with SDK and license texts |
| `Quellen/` | Quellcode, Bauwerkzeuge und Tests / Source, build tools and tests |
| `SHA256SUMS.txt` | Prüfsummen aller übrigen Dateien / Checksums of all other files |
| `Start.cmd` | Lokaler DEV-Start unter Windows, mit Strg+C beenden / Local Windows DEV session, stop with Ctrl+C |

Der DEV-Start installiert das Plugin nicht dauerhaft. Erteilte Testrechte in Nextcloud getrennt entziehen. / DEV mode is temporary. Revoke any test grants separately in Nextcloud.

[Vorige Version / Previous version 0.1.0](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.1.0) · [Quellstand / Source 0.2.0](https://github.com/Windwanderer74/novaspace-connector/tree/lmstudio-nextcloud-v0.2.0/packaging/lmstudio-nextcloud)
