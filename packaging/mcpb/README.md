<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace MCP Connector Bundle

Dieses MCPB-Paket startet den lokalen NovaSpace-Connector per stdio in einer
Linux-Umgebung mit Node.js 22 oder neuer. Es verwendet das unveränderte
Starter-Programm **1.38.0-rc.3**. Nextcloud, die native Steuer-App und das
private Gateway-Profil sind nicht Teil des Bundles.

## Einrichten

1. Richte App, Dienstkonto und Gateway-Profil nach der
   [Anleitung zum Starter 1.38.0-rc.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/mcp-starter-1.38.0-rc.3.md)
   ein. Ein schon gekoppeltes Profil kannst du weiterverwenden.
2. Öffne das Bundle in einem Client mit MCPB-Unterstützung auf Linux und
   wähle den Ordner des Profils. Der Prozess muss unter dem Linux-Nutzer
   laufen, dem die privaten Profildateien gehören.

Der Ordnerpfad wird lokal übergeben. Weder App-Passwort noch Schlüssel sind
Teil des Bundles. Die freigegebenen Werkzeuge hängen unverändert von Profil
und Nextcloud-Rechten ab. Dieses Paket ersetzt keinen Windows-Installer und
ist keine Aussage über native MCPB-Unterstützung in LM Studio. Für LM Studio
gilt der dokumentierte stdio- beziehungsweise WSL-Weg.

## Bauen und prüfen

Vom Repository-Hauptverzeichnis aus. Für den Prüflauf werden Python 3.10+
und Node.js 22+ benötigt.

```sh
python3 packaging/mcpb/build.py \
  --output dist/novaspace-mcp-connector-1.38.0-rc.3.mcpb --smoke
npx --yes @anthropic-ai/mcpb@2.1.2 validate packaging/mcpb/manifest.json
```

Der Build akzeptiert nur den geprüften ZIP-Stand aus `downloads/` und erzeugt
eine separate SHA-256-Datei. Der lokale Test entpackt das Bundle und nutzt
den im Manifest eingetragenen Programmaufruf. Er prüft ein fehlendes Profil,
Dateisuche, Mindmap, Deck und die Kombination mit simuliertem RAG. Die
Prüfprofile sind temporär. Es wird keine echte NovaSpace-Instanz kontaktiert.

## Veröffentlichung

Vor der öffentlichen Freigabe den Import in einem tatsächlichen
MCPB-fähigen Linux-Client prüfen. Danach das geprüfte Artefakt samt
Prüfsumme an ein GitHub-Release hängen. Für das offizielle MCP Registry
erst dann die tatsächliche Release-URL und SHA-256 in `server.json`
übernehmen und die Einreichung separat durchführen.
