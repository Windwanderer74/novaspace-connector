<!--
SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
SPDX-License-Identifier: AGPL-3.0-or-later
-->

# NovaSpace Online Connector · Forms, Bookmarks and Mail drafts

This source candidate combines the work reviewed in [Forms #50](https://github.com/Windwanderer74/novaspace-connector/pull/50) and [Bookmarks #62](https://github.com/Windwanderer74/novaspace-connector/pull/62) with the Mail draft pilot. It is based on the public `main` REUSE baseline `b75ae31`, with its existing licensing metadata and unrelated feature catalogue preserved.

## Production acceptance on 2026-12-08

| Feature | Observation on the existing authenticated ChatGPT connection |
| --- | --- |
| Forms read | A native shared test form was discovered. One synthetic submission was listed and its complete answer read back. |
| Bookmarks read | A search scoped to the shared test folder returned exactly one test link with the expected URL. No destination was opened by the connector. |
| Mail read | Account and folder discovery worked, and a selected inbox's message overview was read without opening the existing messages. |
| Mail draft | Exactly one new plain-text draft, with no recipients, was stored in the chosen account's native Drafts folder. The response verified the Draft flag and submitted text. A separate folder listing found the draft once. Nothing was sent or scheduled. |

The draft test ran on **Online Connector 1.38.3** (deployment source commit `6a8c40572b3f2a10fda26408342632da6a9cc061`) against Nextcloud Mail 5.13.5. The public candidate ports the tested draft implementation and its tests to the existing public source and policy catalogues. It is not a byte-for-byte export of the separately deployed application or its configuration. The public package has not been installed by this PR.

## Draft boundary

- `mail_create_draft` requires `mail:read`, the distinct `mail:draft` grant, and the explicit connection/app/tool choices. These permissions are not inherited. Existing Mail reading stays separate.
- A draft is created only for an explicitly selected account and its visible, selectable, configured Drafts folder. The `draftsMailboxId` reported by Mail is checked before and after the folder listing, not inferred from the IMAP role. A concurrent change after that check cannot be made atomic with the native account-level POST. The draft is only reported as verified when its chosen folder, current draft flag and full text are confirmed after the save. An unconfirmed result retains any returned draft ID for manual inspection and is not retried automatically. There is no editing, sending, scheduling, replying or attachment handling.
- Connections without an individual tool list cannot create a draft, even if the draft app area is set to write. Existing Mail reads remain usable under their previous permissions.
- The public candidate checks address length before parsing and checks domain labels individually with a regression test for invalid destinations. This validation change has not been installed in production.
- Source checked against the native [Mail 5.13.5 account draft route](https://github.com/nextcloud/mail/blob/v5.13.5/lib/Controller/AccountsController.php) and [draft transmission logic](https://github.com/nextcloud/mail/blob/v5.13.5/lib/Service/MailTransmission.php). It saves with IMAP Draft status and a null mail transport. The connector does not expose a sending route.
- The personal MCP draft feature is not included in this candidate. This does not claim production acceptance of the personal MCP path.
