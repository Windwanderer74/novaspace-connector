<!--
SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
SPDX-License-Identifier: AGPL-3.0-or-later
-->

# NovaSpace Connector – Forms read pilot

[Pull request #68](https://github.com/Windwanderer74/novaspace-connector/pull/68) integrated the read-only Forms workflow into the Online Connector and personal MCP source on 8 December 2026. The [live test report](wave2-live-evidence.md) records the separate check on the existing ChatGPT connection.

1. Enable the Forms read permission for the chosen connection. In the personal MCP configuration, add `forms:read` explicitly and enable the **Formulare** topic in the client. Existing configurations do not acquire the new scope automatically.
2. Use `forms_list` for owned or shared forms. The returned `resultsIndicated` is a listing hint. It may refer to a participant’s own submission only. No share token or question answers are returned at this stage.
3. Use `forms_list_submissions` with the selected form ID and list type. The result is a page of response IDs, timestamps and positions, without the answer text or account identifiers of respondents.
4. Read one response with `forms_read_submission` and the selected ID and position. If the ordering changed, list submissions again. Check the `truncated` flag before using the source text. A Deck card draft can be prepared from the chosen response, but neither a card nor any Forms data is written by these tools.

The upstream contract is [Nextcloud Forms API v3 at 5.4.5](https://github.com/nextcloud/forms/blob/v5.4.5/docs/API_v3.md). The connector rechecks visibility and reads the native `results` permission from the exact form detail before requesting submissions. The condensed form list can also show `results` for submitters allowed to see only their own answer; that hint is insufficient. The Online Connector additionally enforces the app and individual tool selections in its gateway. Older app access settings and function snapshots retain their previous permissions with Forms off. The personal adapter uses its existing local permission mechanism and the native Forms access of the configured Nextcloud account.

## Native acceptance in an isolated lab

On 7 December 2026 the read workflow passed 16 checks on a fresh, loopback-only **Nextcloud 35.0.3** with official **Forms 5.4.5**, PHP 8.4.27, SQLite and the candidate Nextcloud control app. Tests used two synthetic submissions and separate owner and app-password actor accounts. HTTPS was confined to the lab.

- The real Forms list shows `results` after a submit-only user sends their own answer. The form detail still omits that role. The corrected connector refuses the submissions endpoints in that case.
- After a native results grant, the personal MCP stdio adapter and the OAuth-authenticated Online MCP handler each returned the exact selected response. The personal summary omitted answer text.
- Removing the individual tool permission blocked the next online call. Removing the native results role blocked both connections without replacing their credentials. The owner could still read the unchanged response.

The standalone automated suite also covers the condensed-list edge case with a regression fixture. No Nextcloud installation or connection outside the lab was modified. The test did not use a remote ChatGPT client or the published personal launcher. The live check on 8 December covered a shared form, the submission list and one complete response.
