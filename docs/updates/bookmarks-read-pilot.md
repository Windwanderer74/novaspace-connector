<!--
SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Nextcloud Bookmarks read pilot

Both the Online Connector and the personal MCP expose one tool, `bookmarks_search`, with the same input and result shape. It searches by text, exact tag or known folder ID. At least one filter is required. Results are small pages of titles, tags, IDs and eligible HTTP(S) URLs. The tool does not open the URLs, request previews, import, add, edit or remove bookmarks. It omits arbitrary targets, archive fields, cached page content, owner identifiers and unrelated folder memberships. The app's native REST filter and permissions determine what the connected account can see.

## Scope and compatibility

- The Online Connector requires the separate `bookmarks:read` OAuth grant and the Bookmarks app and tool choices for the connection. Missing Bookmarks keys in preexisting policy snapshots normalize to off; saved tool selections are not expanded. The personal MCP requires an explicit `bookmarks:read` grant and exposes a separate optional topic.
- Uses the [Nextcloud Bookmarks REST API](https://nextcloud-bookmarks.readthedocs.io/en/latest/bookmark.html#query-bookmarks), accessed with native authenticated Nextcloud requests. Routes and response shape were checked against [Bookmarks v17.0.1 source](https://github.com/nextcloud/bookmarks/blob/v17.0.1/lib/Controller/BookmarkController.php). Target URLs are never used as request destinations.
- Bounded reads, no following redirects and no deleted or recursive search. A full page can be followed by an empty page because this endpoint has no authoritative total.
- Automated checks cover both MCP paths, personal MCP stdio, explicit opt-in, native errors and withdrawal of the tool grant. API responses for Bookmarks are simulated in these tests. [Pull request #68](https://github.com/Windwanderer74/novaspace-connector/pull/68) integrated the search tool into the main branch on 8 December 2026.

## Live check on 8 December 2026

The [existing ChatGPT connection](wave2-live-evidence.md) found the expected test bookmark in a shared folder without opening the destination. This check covered the ChatGPT connection only.
