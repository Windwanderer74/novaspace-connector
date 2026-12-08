// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { requireScope, scopeMetadata } from './access';
import { BOOKMARKS_READ_SCOPE } from './oauth';
import { BOOKMARK_LIMIT_MAX, BOOKMARK_PAGE_MAX, searchBookmarks } from './nextcloud-bookmarks-read';

export function registerBookmarksReadTools(server: McpServer) {
  server.registerTool('bookmarks_search', {
    ...scopeMetadata(BOOKMARKS_READ_SCOPE),
    title: 'Nextcloud-Lesezeichen suchen',
    description: 'Sucht mit Suchtext, Schlagwort oder bekannter Ordner-ID die nativ zugänglichen Lesezeichen. Gibt Metadaten und gültige HTTP(S)-Links zurück und öffnet keine Zielseiten. Ordner-ID -1 ist die Wurzel; ohne Ordner-ID gilt der native Suchbereich des aktiven Kontos.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: z.object({
      query: z.string().trim().min(1).max(160).optional(),
      tag: z.string().trim().min(1).max(80).optional(),
      folderId: z.union([z.literal(-1), z.number().int().positive().max(Number.MAX_SAFE_INTEGER)]).optional(),
      page: z.number().int().min(0).max(BOOKMARK_PAGE_MAX).default(0),
      limit: z.number().int().min(1).max(BOOKMARK_LIMIT_MAX).default(5),
    }).strict(),
  }, async (input, context) => {
    const denied = requireScope(context, BOOKMARKS_READ_SCOPE);
    if (denied) return denied;
    const data = await searchBookmarks(input);
    return { content: [{ type: 'text' as const, text: JSON.stringify(data) }], structuredContent: data };
  });
}
