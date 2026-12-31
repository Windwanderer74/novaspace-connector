<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace ULC · Universal Local Connector

**0.3.0-beta.1** · [Deutsch](#deutsch) · [English](#english) · [GitHub prerelease](https://github.com/Windwanderer74/novaspace-connector/releases/tag/ulc-v0.3.0-beta.1) <!-- ns-current: ulc -->

[ZIP](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-ulc-0.3.0-beta.1.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-ulc-0.3.0-beta.1.zip.sha256) · [Linux MCPB](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-mcp-connector-0.3.0-beta.1.mcpb) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-mcp-connector-0.3.0-beta.1.mcpb.sha256)

## Deutsch

Der ULC verbindet lokale MCP-fähige KI-Anwendungen mit deiner eigenen Nextcloud über `stdio`. Universal bezieht sich auf den KI-Client, nicht auf verschiedene Cloud-Systeme. Ein NovaSpace-Konto ist nicht erforderlich.

1. Richte eine separate Nextcloud-Testinstanz mit der [KI Connector-App 0.8.0-beta.3](steuer-app-0.8.0-beta.3.md#deutsch)<!-- ns-archive-link --> ein. Die App ist ein eigenständiger Download und nicht im ULC enthalten. Vorhandene Installationen und Vertrauensprofile nicht überschreiben. Die neuere [Server-App 0.8.0-beta.4](steuer-app-0.8.0-beta.4.md#deutsch) ist für diese ULC-Ausgabe nicht freigegeben. <!-- ns-current: steuer-app -->
2. Lade das ZIP mit Prüfsumme herunter. Linux oder Windows mit WSL, Node.js ab 22, Python 3.10+ und OpenSSL sind erforderlich. Folge der README.md im ZIP; die Administration richtet ein separates Dienstkonto ohne Adminrechte ein.
3. Das Eigentümerkonto bestätigt die Kopplung im Browser und erteilt die benötigten Funktions- und Inhaltsfreigaben. Der lokale MCP-Client startet den Connector über stdio.
4. MCPB ist eine zusätzliche Linux-Option für kompatible Clients mit bereits gekoppeltem privatem Profil.

**Praxistest 29.12.2026 bestanden:** ULC 0.3.0-beta.1 und App 0.8.0-beta.3, Nextcloud 34.0.2, WSL2, Node.js 24.23.0, LM Studio 0.4.32 als generischer MCP-Client, Gemma 4 e4b. Kopplung und Dateinamensuche über `files_search` erfolgreich; andere Clients, MCPB-Import und übrige Funktionen nicht praktisch geprüft. Die Laufzeit im Release ist byteidentisch mit dem geprüften Kandidaten.

Für die [eigenständigen LM-Studio-Plugins](../README.md#wie-richte-ich-das-ein) und [Cloud-KI über HTTPS](novaspace-stufe-1-installationsanleitung.md) brauchst du ULC nicht.

## English

ULC connects local MCP-capable AI applications to your own Nextcloud through `stdio`. Universal refers to AI clients, not to different cloud systems. No NovaSpace account is required.

1. Set up a separate Nextcloud test instance with the [required KI Connector app 0.8.0-beta.3](steuer-app-0.8.0-beta.3.md#english)<!-- ns-archive-link -->. The server app is a separate download and is not bundled with ULC. Do not overwrite existing installations or trust profiles. The newer [server app 0.8.0-beta.4](steuer-app-0.8.0-beta.4.md#english) is not approved for this ULC release. <!-- ns-current: steuer-app -->
2. Download the ZIP and checksum. Linux or Windows with WSL, Node.js 22+, Python 3.10+ and OpenSSL are required. Follow QUICKSTART.en.md in the ZIP; your administrator sets up a dedicated non-admin service account.
3. The owner approves pairing in the browser and grants the required functions and content. The local MCP client starts the connector over stdio.
4. MCPB is an additional Linux option for compatible clients with an existing paired private profile.

**Live test passed on 29 December 2026:** ULC 0.3.0-beta.1 with app 0.8.0-beta.3, Nextcloud 34.0.2, WSL2, Node.js 24.23.0, LM Studio 0.4.32 as a generic MCP client, Gemma 4 e4b. Pairing and filename search via `files_search` succeeded. Other clients, MCPB import and remaining functions were not live-tested. The released runtime is byte-identical to the tested candidate.

The [dedicated LM Studio plugins and the separate cloud AI HTTPS service](downloads.en.md) work independently of ULC.

## Standard-Lesewerkzeuge / Default reader tools

| MCP | Deutsch | English |
| --- | --- | --- |
| `files_search` | Dateien suchen. Inhaltssuche benötigt zusätzlich einen RAG-Suchdienst. | Search for files. Content search requires a separate RAG service. |
| `mindmap_read` | Freigegebene Mindmap lesen. | Read a shared mind map. |
| `deck_read_card` | Freigegebene Deckkarte lesen. | Read a shared Deck card. |

Optionale erweiterte Modi benötigen ausdrückliche Freigaben. / Optional extended modes require explicit grants.

[Archiv / Archive: 1.38.0-rc.3.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcpb-1.38.0-rc.3.1) · [Frühere Praxistests / Earlier live tests](mcp-starter-1.38.0-rc.3.md#prüfstand-von-rc-3)
