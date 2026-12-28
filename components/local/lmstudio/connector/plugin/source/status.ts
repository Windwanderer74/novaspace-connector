// SPDX-License-Identifier: AGPL-3.0-or-later
import type {rawFunctionTool} from '@lmstudio/sdk';
import {version, novaSpaceCore} from '../package.json';
import {BASE_TOOLS, TOPIC_TOOLS} from './selection';

export const connectorVersion = version;
export const requiredCore = novaSpaceCore;
type Language = 'de' | 'en';
type Definition = Parameters<typeof rawFunctionTool>[0];

// Settings are static. Only the session label can report a verified local receipt.
export function accessLabel(language: Language, receipt?: string) {
  const en = language === 'en';
  const core = receipt === undefined
    ? (en ? 'Required core ' : 'Benötigter Kern ') + requiredCore
    : (en ? 'Core ' : 'Kern ') + (receipt === requiredCore ? requiredCore : en ? 'unknown' : 'unbekannt');
  return [en ? 'NovaSpace account' : 'NovaSpace-Konto', 'Connector ' + version,
    core, en ? 'Control app version unknown' : 'Steuer-App-Version unbekannt'].join(' · ');
}

// Group the actual tool names, not the requested switches. For example, mind maps
// also use file tools. Never display server strings, account names, paths or arguments.
const labels: Record<string, [string,string]> = {
  files:['Dateien','Files'], deck:['Deck','Deck'], mindmap:['Mindmaps','Mind maps'],
  notes:['Notizen','Notes'], tables:['Tabellen','Tables'], tasks:['Aufgaben','Tasks'],
  calendar:['Kalender','Calendar'], contacts:['Kontakte','Contacts'], forms:['Formulare','Forms'],
  bookmarks:['Lesezeichen','Bookmarks'], mail:['E-Mail','Email'], talk:['Talk','Talk'],
  announcements:['Mitteilungen','Announcements'], base:['Basis','Basic'], other:['Weitere','Other'],
};

export function sessionStatus(language: Language, receipt: string | undefined, names: string[]) {
  const en = language === 'en';
  const counts = new Map<string,number>();
  for (const name of new Set(names)) {
    const key = BASE_TOOLS.includes(name) ? 'base' : TOPIC_TOOLS.deck.includes(name)
      ? 'deck' : name.split('_')[0];
    const group = Object.hasOwn(labels, key) ? key : 'other';
    counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  const offer = Object.entries(labels).filter(([id]) => counts.has(id))
    .map(([id, names]) => names[en ? 1 : 0] + ' ' + counts.get(id)).join(', ');
  return accessLabel(language, receipt ?? '') + '\n' +
    (en ? 'Tools offered in this session · ' : 'Werkzeugangebot dieser Sitzung · ') + offer;
}

// ToolCallContext.status is for the local user only. Never change tool results,
// permissions or retries, even when the host can no longer display an update.
export function withStatus(def: Definition, status: string, language: Language): Definition {
  return {...def, implementation: async (args, ctx) => {
    ctx.signal.throwIfAborted();
    const show = (text: string) => { try { ctx.status(text); } catch { /* display only */ } };
    show(status);
    const result = await def.implementation(args, ctx);
    if (result?.isError && result.structuredContent?.code === 'connection_disabled') {
      show((language === 'en' ? 'Access denied. The connection is disabled.' :
        'Zugriff verweigert. Die Verbindung ist ausgeschaltet.') + '\n' + status);
    }
    return result;
  }};
}
