// SPDX-License-Identifier: AGPL-3.0-or-later
import type { BrowserDeckBoard, BrowserDeckStack, Client } from './deck-mindmap-client';
import type { WorkCard, WorkStepClient } from '../lib/work-step-core';

export function browserWorkStepClient(client: Client, request: (url: string, init?: RequestInit) => Promise<Response>, api: string, uid: string): WorkStepClient {
  return {
    map: client.map, saveMap: client.saveMap,
    target: async (boardId, stackId) => {
      const boards = await (await request(`${api}/boards`)).json() as BrowserDeckBoard[];
      const board = boards.find(b => b.id === boardId && !b.archived && !b.deletedAt);
      const stacks = await (await request(`${api}/boards/${boardId}/stacks`)).json() as BrowserDeckStack[];
      if (!board || board.permissions?.PERMISSION_EDIT !== true || !stacks.some(s => s.id === stackId && s.boardId === boardId && !s.deletedAt)) throw Error('Beschreibbares Board oder Anfangsspalte nicht bestätigt.');
    },
    cards: async boardId => {
      const stacks = await (await request(`${api}/boards/${boardId}/stacks`)).json() as BrowserDeckStack[];
      const cards = stacks.flatMap(s => (s.cards ?? []).filter(c => !c.deletedAt).map(c => ({ ...c, stackId: s.id })));
      const out:WorkCard[] = [];
      for (let i = 0; i < cards.length; i += 6) out.push(...await Promise.all(cards.slice(i, i + 6).map(c => typeof c.description === 'string' ? c : client.card({ boardId, stackId: c.stackId, cardId: c.id }))));
      return out;
    },
    createCard: async (boardId, stackId, title, description) => (await request(`${api}/boards/${boardId}/stacks/${stackId}/cards`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description, type: 'plain', owner: uid, order: 999 }) })).json(),
    card: (boardId, stackId, cardId) => client.card({ boardId, stackId, cardId }),
    saveCard: (boardId, card, title, description) => client.saveCard({ boardId, stackId: card.stackId, cardId: card.id }, card, title, description),
  };
}
