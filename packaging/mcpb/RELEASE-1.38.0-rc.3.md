<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

## Linux pilot

This bundle packages the existing NovaSpace local starter for Linux and
Node.js 22 or later. It uses an already paired, private NovaSpace gateway
profile. The Nextcloud server, its apps, and the profile are not included.
Start with the [local starter instructions](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/mcp-starter-1.38.0-rc.3.md)
to set up that profile.

The official MCPB tools validated and extracted this bundle. An independent
MCP client read a Deck card from an isolated Nextcloud 34.0.2 with Deck
1.18.7. After removal of the native board share, the same session could no
longer read the card.

The graphical import into a Linux desktop app has not yet been verified.
This bundle does not replace the Windows installer and does not add native
MCPB import support to LM Studio. The SHA-256 file is included for download
verification. This release is not a submission to the official MCP Registry.

## Kurz auf Deutsch

MCPB-Vorabpaket für Linux mit Node.js 22 oder neuer und einem bereits
gekoppelten NovaSpace-Profil. Der Zugriff auf eine echte Deckkarte und der
Entzug der Lesefreigabe wurden geprüft. Der Import per Klick in einer
Desktop-App ist noch nicht geprüft.
