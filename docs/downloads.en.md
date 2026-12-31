<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace · Choose your setup

[Deutsch](../README.md#wie-richte-ich-das-ein) · [Downloads and setup](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en)

## I have my own Nextcloud · LM Studio

Use the **Nextcloud connector for LM Studio 0.3.0** on Linux or on Windows with WSL. Ask your administrator to install the **required NovaSpace control app** on your server and create a dedicated service account without admin privileges. You do not need a NovaSpace account. <!-- ns-current: lm-nextcloud -->

[English quick start](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md) · [Open the plugin in LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector) · [Download the plugin ZIP](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-nextcloud-v0.3.0/NovaSpace-LMStudio-Nextcloud-0.3.0.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-nextcloud-v0.3.0/NovaSpace-LMStudio-Nextcloud-0.3.0.zip.sha256)

## I have my own Nextcloud · other local AI apps

**NovaSpace ULC · Universal Local Connector 0.3.0-beta.1** is an independent public connector for local MCP clients using `stdio` on Linux or Windows with WSL. It offers three default read-only tools for file search, mind maps and Deck cards; optional extended modes require explicit grants. Install the [required control app 0.8.0-beta.3](steuer-app-0.8.0-beta.3.md#english)<!-- ns-archive-link --> separately on a test instance. The server app is not bundled. Live test: pairing, approval and filename search via generic MCP/stdio in LM Studio 0.4.32 with Gemma 4 e4b and Nextcloud 34.0.2 passed on 29 December 2026. Other clients and MCPB import have not been live-tested. The newer [server app 0.8.0-beta.4](steuer-app-0.8.0-beta.4.md#english) is not approved for this ULC release. <!-- ns-current: ulc steuer-app -->

[ULC guide](ulc.md#english) · [GitHub prerelease](https://github.com/Windwanderer74/novaspace-connector/releases/tag/ulc-v0.3.0-beta.1) · [ZIP](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-ulc-0.3.0-beta.1.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-ulc-0.3.0-beta.1.zip.sha256) · [Linux MCPB](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-mcp-connector-0.3.0-beta.1.mcpb) · [SHA-256 (MCPB)](https://github.com/Windwanderer74/novaspace-connector/releases/download/ulc-v0.3.0-beta.1/novaspace-mcp-connector-0.3.0-beta.1.mcpb.sha256) · [NovaSpace downloads](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en#ns73-ulc)

## Hosted online service · mail drafts

**Hosted online service 1.38.5:** In addition to the Mail draft formatting fix, the K489 update supports Nextcloud Mail 6 in the tested IMAP configuration. Public main remains on source base 1.37.6-rc.1; no new archive or complete hosted snapshot. [Acceptance report](updates/online-mail-k489.md#english) <!-- ns-online-live -->

## I have a hosted NovaSpace account

Sign in to NovaSpace for the **NovaSpace connector for LM Studio 0.3.0 (R4)** on Windows. The server app is already installed. Keep the personal starter private. After signing in, use **KI einrichten → In LM Studio installieren** in your NovaSpace account. The [GitHub source release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-novaspace-v0.3.0) is not a personal installer. <!-- ns-current: lm-konto -->

[Sign in to NovaSpace](https://novaspace.info/) · [Windows guide](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md#english)

## I manage a Nextcloud server

**Public control app beta 0.8.0-beta.4 for separate Nextcloud 34/35 test instances.** Registered file action origins, LC/GW/AIO, independent journal and optional Activity integration. Native upgrade from Beta.3 on Nextcloud 35.0.4.3 and targeted database checks passed; fresh installation and other client combinations are not yet accepted. <!-- ns-current: steuer-app -->

[**Control app and source code**](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256?raw=true) · [English installation guide](steuer-app-0.8.0-beta.4.md#english)

### Earlier control app previews

For the **LM Studio plugin for your own Nextcloud**, an existing NovaSpace control app **0.6.3** can remain in place for the read-only test described in the 0.3.0 guide. This earlier preview requires manual approval of the connection profile. Users grant or revoke access under **KI-Verbindungen** (AI connections). Check the existing configuration before updating. <!-- ns-current: lm-nextcloud -->

[Control app](../downloads/novaspace-platform-app-0.6.3.tar.gz?raw=true)<!-- ns-archive-link --> · [SHA-256](../downloads/novaspace-platform-app-0.6.3.tar.gz.sha256?raw=true)<!-- ns-archive-link --> · [Installation guide in German](steuer-app-0.6.3.md)<!-- ns-archive-link -->

**For a separate test instance** · [Control app 0.6.6-rc.3 with the built-in prompt editor](steuer-app-0.6.6-rc.3.md#english)<!-- ns-archive-link -->. Choose from eight tasks, generate instructions in English or German and edit the text before copying it into your AI client. This grants no permissions. Read the upgrade instructions before replacing an existing app directory.

## I want to set up a new cloud

**NovaSpace All-in-One for Windows · Beta 5 (0.11.16-beta.5)** sets up your own Nextcloud with files, Deck, mind maps, calendars, contacts, notes, Collabora Office, OCR and full-text search. You can optionally connect LM Studio locally. Beta 5 extends text and office formats, image OCR and ZIP content search, and improves the processing status display. <!-- ns-current: aio-windows aio-beta -->

**Windows 11 x64 requirements** · Install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) separately and start it with Linux containers. NovaSpace checks that Docker is running. Extract the entire Windows ZIP and open `Start.html`. Setup downloads Collabora CODE if needed (about 285 MB).

For **administrator access**, select **Show admin password** in the installer. The username `nsadmin` appears on the left and the initial password appears on the right for up to 90 seconds.

This unsigned beta supports new installations through **5 February 2027**. Use only disposable test data in an isolated Docker environment. Startup with existing test data and search in JSON, a BMP image (OCR) and a CSV inside a ZIP were demonstrated. Fresh installation and backup restoration of this beta have yet to be verified.

[**Windows ZIP · 935.93 MB**](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.5/NovaSpace-Lokal-11-R16-Beta5-Windows-x64.zip) · [Quick start, SHA-256 and source](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.5) · [Beta 4 (archive)](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.4)<!-- ns-archive-link -->. Beta 5 source is included in the Windows ZIP. The checksum is listed with the GitHub release asset. <!-- ns-current: aio-beta aio-size -->

## Cloud AI via HTTPS

[ChatGPT and the Online Connector](online-connector-quick-start.en.md) use a separate HTTPS service. The [self-hosted setup guide in German](novaspace-stufe-1-installationsanleitung.md) is in beta.

## What do the switches control?

Use the control app to grant or revoke permissions for a connection. Choosing tools in LM Studio controls what appears in that chat. Hiding Deck in one chat leaves existing permissions in place. A system prompt can describe a task, but cannot grant access.
