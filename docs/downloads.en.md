<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace · Choose your setup

[Deutsch](../README.md#wie-richte-ich-das-ein) · [Downloads and setup](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en)

## I have my own Nextcloud

Use the **Nextcloud connector for LM Studio 0.2.0** on Linux or on Windows with WSL. Ask your administrator to install the **required NovaSpace control app** on your server and create a dedicated service account without admin privileges. You do not need a NovaSpace account.

[English quick start](../packaging/lmstudio-nextcloud/QUICKSTART.en.md) · [Open the plugin in LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector) · [Download the plugin ZIP](../downloads/NovaSpace-LMStudio-Nextcloud-0.2.0.zip?raw=true) · [SHA-256](../downloads/NovaSpace-LMStudio-Nextcloud-0.2.0.zip.sha256?raw=true)

## I have a NovaSpace account

Sign in to NovaSpace for the **NovaSpace connector for LM Studio 0.1.38** on Windows. The server app is already installed. Keep the personal starter private. The GitHub archive contains source code.

[Get your personal starter](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en#ns619-account) · [Windows guide](../components/local/lmstudio/connector/README.md#english)

## I manage a Nextcloud server

For the **LM Studio plugin for your own Nextcloud**, install the NovaSpace control app **0.6.3** once. This preview requires manual approval of the connection profile. Users grant or revoke access under **KI-Verbindungen** (AI connections). Check the existing configuration before updating.

[Control app](../downloads/novaspace-platform-app-0.6.3.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.6.3.tar.gz.sha256?raw=true) · [Installation guide in German](steuer-app-0.6.3.md)

**For a separate test instance** · [Control app 0.6.6-rc.3 with the built-in prompt editor](steuer-app-0.6.6-rc.3.md#english). Choose from eight tasks, generate instructions in English or German and edit the text before copying it into your AI client. This grants no permissions. Read the upgrade instructions before replacing an existing app directory.

## I want to set up a new cloud

[NovaSpace All-in-One for Windows](https://novaspace.info/index.php/apps/novaspace_site/downloads?downloads_lang=en#ns71-aio) is in development. It will bring together cloud storage, AI connectivity, document search, text recognition, office tools and project management. There is no installer yet.

## Other AI applications

- [NovaSpace ULC · Universal Local Connector](ulc.md#english) lets an AI app launch a local MCP server via `stdio` on Linux or Windows with WSL. It offers three read-only tools for file search, mind maps and Deck cards. Use the bundled control app 0.6.2-projekt1 on a fresh test instance only. Never replace an existing 0.6.3 installation with it.
- [ChatGPT and the Online Connector](online-connector-quick-start.en.md) use a separate HTTPS service. The [self-hosted setup guide in German](novaspace-stufe-1-installationsanleitung.md) is in beta.

## What do the switches control?

Use the control app to grant or revoke permissions for a connection. Choosing tools in LM Studio controls what appears in that chat. Hiding Deck in one chat leaves existing permissions in place. A system prompt can describe a task, but cannot grant access.
