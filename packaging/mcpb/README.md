<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace ULC · Universal Local Connector

**Linux MCPB · 1.38.0-rc.3.1 · Node.js 22+** · [Downloads](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns73-ulc) · [Anleitung / Setup](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/ulc.md)

## Deutsch

Mit dieser Erweiterung kann dein lokales KI-Programm in deiner eigenen Nextcloud
Dateien suchen, Mindmaps lesen und Deckkarten öffnen. Es gelten die vorhandenen
Leserechte. Der Client muss MCPB unter Linux unterstützen und Node.js ab Version 22
starten können.

1. **Erste Einrichtung** · Die Server-App und das private Verbindungsprofil sind
   im MCPB nicht enthalten. Für eine frische Testinstanz nutze das ULC-ZIP und
   die [Anleitung](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/ulc.md).
   Installiere die enthaltene App 0.6.2-projekt1 niemals über eine vorhandene App.
2. **Profil bereits gekoppelt** · Lade die Datei mit der Endung `.mcpb` und ihre
   `.sha256`-Datei in denselben Ordner. Prüfe die Datei mit dem Befehl unten.
   Öffne sie anschließend im Client und wähle den lokalen Profilordner.
3. **Zugriff prüfen** · Der Client muss den Prozess unter dem Linux-Konto starten,
   dem das Profil gehört. Teile eine Testkarte über ein eigenes Testboard nur
   zum Lesen. Prüfe den Titel und entziehe die Boardfreigabe. Ein erneuter
   Abruf im selben Prozess muss jetzt scheitern.

## English

Use a Linux MCPB client with Node.js 22 or later to search files and read mind
maps and Deck cards in your own Nextcloud. Access is read-only and follows
your existing permissions.

1. **First setup** · The MCPB omits the server app and private gateway profile.
   For a fresh test instance, use the ULC ZIP and follow the
   [setup guide](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/ulc.md).
   Never install its bundled app over an existing installation.
2. **Already paired** · Download the `.mcpb` and its `.sha256` file into the same
   directory. Verify the download with the command below. Open it in your client
   and select your existing private profile directory. The Linux user running
   the connector must own that directory.
3. **Check access** · Share a private test board for reading only. Read one card,
   remove the board share and repeat the same call. The second call must fail.

## Prüfsumme / Checksum

```sh
sha256sum -c novaspace-mcp-connector-1.38.0-rc.3.1.mcpb.sha256
```

## Build and verification

From the repository root, use Python 3.10+ and Node.js 22+.

```sh
python3 packaging/mcpb/build.py \
  --output dist/novaspace-mcp-connector-1.38.0-rc.3.1.mcpb --smoke
```

The build verifies the ULC ZIP, the unchanged 1.38.0-rc.3 executable and the
MIT notice for `@nodable/entities` 3.1.0. The smoke test runs the packaged
executable over `stdio` with temporary profiles and simulated Nextcloud
responses. It does not test graphical import into a desktop client.
