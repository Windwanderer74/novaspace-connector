# NovaSpace Connector – Forms read pilot

This candidate adds the same read-only Forms workflow to the Online Connector and the personal MCP source. It is not a new release, a hosted deployment, or a live ChatGPT acceptance result.

1. Enable the Forms read permission for the chosen connection. In the personal MCP configuration, add `forms:read` explicitly and enable the **Formulare** topic in the client. Existing configurations do not acquire the new scope automatically.
2. Use `forms_list` for owned or shared forms. The returned `resultsAllowed` reflects the native Forms permission. No share token or question answers are returned at this stage.
3. Use `forms_list_submissions` with the selected form ID and list type. The result is a page of response IDs, timestamps and positions, without the answer text or account identifiers of respondents.
4. Read one response with `forms_read_submission` and the selected ID and position. If the ordering changed, list submissions again. Check the `truncated` flag before using the source text. A Deck card draft can be prepared from the chosen response, but neither a card nor any Forms data is written by these tools.

The upstream contract is [Nextcloud Forms API v3 at 5.4.5](https://github.com/nextcloud/forms/blob/v5.4.5/docs/API_v3.md). The connector rechecks visibility and the native `results` permission before reading responses. The Online Connector additionally enforces the app and individual tool selections in its gateway. Older app access settings and function snapshots retain their previous permissions with Forms off. The personal adapter uses its existing local permission mechanism and the native Forms access of the configured Nextcloud account.

The automated checks exercise the working flow and revoked access against simulated Nextcloud responses, including the actual stdio protocol for the personal build. Before rollout, align this source candidate with the deployed connector, platform app and personal package. Then run the same workflow with a synthetic form in a test Nextcloud, verify the current ChatGPT tool catalogue after publication on the intended connection, and call the tools from that connection. A test in a mock or only against the source tree is not live acceptance.
