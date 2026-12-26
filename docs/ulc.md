<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace ULC · Universal Local Connector

**1.38.0-rc.3.1** · [Deutsch](#deutsch) · [English](#english) · [ZIP](../downloads/novaspace-ulc-1.38.0-rc.3.1.zip?raw=true) · [SHA-256](../downloads/novaspace-ulc-1.38.0-rc.3.1.zip.sha256?raw=true) · [Linux MCPB](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcpb-1.38.0-rc.3.1)

## Deutsch

Dein KI-Programm kann einen lokalen MCP-Server über `stdio` starten? Mit dieser Vorabversion kannst du in deiner eigenen Nextcloud Dateien suchen, Mindmaps lesen und Deckkarten öffnen. Dafür brauchst du kein NovaSpace-Konto.

- **Erste Einrichtung auf einer frischen Testinstanz** · Lade das [ULC-ZIP mit Prüfsumme](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns73-ulc). Folge der `README.md` im Archiv. Die Administration installiert die mitgelieferte Steuer-App 0.6.2-projekt1 auf dem Server und richtet ein separates Dienstkonto ohne Adminrechte ein. Auf dem KI-Rechner brauchst du Linux oder Windows mit WSL und Node.js ab 22. Dort koppelst du dein privates Profil.
- **Bereits gekoppeltes Profil unter Linux** · Wenn dein Programm MCPB unterstützt, kannst du die [Linux-Erweiterung](../packaging/mcpb/README.md) mit Node.js ab 22 nutzen. Wähle den vorhandenen Profilordner. Die Erweiterung enthält weder die Server-App noch dein Profil.

**Schon eine Steuer-App installiert?** Behalte die App und das Vertrauensprofil. Überschreibe insbesondere keine 0.6.3 mit der älteren App aus dem ZIP. Das enthaltene Kopplungswerkzeug unterstützt nur die internen App-Versionen 0.6.1 und 0.6.2.

Das Eigentümerkonto bestätigt die Verbindung und gibt die benötigten Funktionen und Inhalte frei. Teile für den ersten Test ein Board mit dem Dienstkonto nur zum Lesen. Lies eine Testkarte, entziehe die Boardfreigabe und rufe die Karte erneut auf. Der zweite Zugriff muss scheitern.

Für die [LM-Studio-Plugins](../README.md#wie-richte-ich-das-ein) und [ChatGPT über einen eigenen HTTPS-Dienst](novaspace-stufe-1-installationsanleitung.md) brauchst du ULC nicht.

## English

If your AI app can run a local MCP server over `stdio`, this preview lets you search files and read mind maps and Deck cards in your own Nextcloud. No NovaSpace account is required.

- **Setting up a fresh test instance** · Get the [ULC ZIP and checksum](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en#ns73-ulc). Follow `QUICKSTART.en.md` in the archive. Your administrator installs the bundled control app 0.6.2-projekt1 on the server and sets up a separate service account without admin rights. Pair your private profile on the client machine running Linux or Windows with WSL and Node.js 22 or later.
- **Already paired on Linux** · If your client supports MCPB, use the [Linux extension](../packaging/mcpb/README.md#english) with Node.js 22 or later. Select the existing profile directory. The extension includes neither the server app nor your profile.

**Already have the control app?** Keep it and your trust profile. Never overwrite 0.6.3 with the older app in the ZIP. The bundled pairing tool supports only internal app versions 0.6.1 and 0.6.2.

The owner approves the connection, enables the tools and shares the relevant content. To test access, share a test board with the service account for reading only. Read one card, remove the board share and read the card again. The second call should fail.

The [LM Studio plugins and the separate ChatGPT HTTPS service](downloads.en.md) work independently of ULC.

## Lesewerkzeuge / Read-only tools

| MCP | Deutsch | English |
| --- | --- | --- |
| `files_search` | Dateien suchen. Die Inhaltssuche benötigt zusätzlich einen RAG-Suchdienst. | Search for files. Searching document contents requires a separate RAG service. |
| `mindmap_read` | Eine freigegebene Mindmap lesen. | Read a shared mind map. |
| `deck_read_card` | Eine Karte von einem freigegebenen Board lesen. | Read a card on a shared board. |

[Frühere Praxistests / Earlier live tests · 1.38.0-rc.3](mcp-starter-1.38.0-rc.3.md#prüfstand-von-rc-3) · [Änderungen und Testumfang / Changes and test scope](../packaging/mcpb/RELEASE-1.38.0-rc.3.1.md)
