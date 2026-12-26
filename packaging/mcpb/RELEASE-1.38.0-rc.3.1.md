<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

## NovaSpace ULC · Universal Local Connector

[Downloads](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns73-ulc) · [Anleitung / Setup](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/ulc.md)

### Deutsch

Mit dieser Vorabversion kannst du in deiner eigenen Nextcloud Dateien suchen, Mindmaps lesen und Deckkarten öffnen. Wähle **eine** der beiden Dateien und ihre passende SHA-256-Prüfsumme.

- **ULC-ZIP** · Für eine frische Testinstanz und einen lokalen MCP-Client mit `stdio` unter Linux oder WSL. Enthält die manuell zu installierende Steuer-App 0.6.2-projekt1. Bestehende Installationen, insbesondere 0.6.3, keinesfalls überschreiben.
- **MCPB** · Für Linux-Clients mit MCPB-Unterstützung, Node.js ab 22 und bereits gekoppeltem Profil. Die Server-App und dein privates Profil sind nicht enthalten.

Beide Pakete ergänzen den MIT-Lizenzhinweis für `@nodable/entities` 3.1.0. Das Leseprogramm aus 1.38.0-rc.3 bleibt unverändert. Der automatisierte MCPB-Test verwendet simulierte Nextcloud-Antworten. Der grafische Import ist noch offen.

### English

This preview searches files and reads mind maps and Deck cards in your own Nextcloud. Choose **one** package and its matching SHA-256 file.

- **ULC ZIP** · For a fresh test instance and a local `stdio` client on Linux or WSL. Includes control app 0.6.2-projekt1 for manual installation. Never overwrite an existing app, including 0.6.3.
- **MCPB** · For Linux MCPB clients with Node.js 22+ and an existing paired profile. The server app and private profile are not included.

Both packages add the MIT notice for `@nodable/entities` 3.1.0 and retain the unchanged 1.38.0-rc.3 reader. The automated MCPB test uses simulated Nextcloud responses. Graphical import remains unverified.
