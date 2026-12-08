// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { getDeckRuntimeConfig } from './runtime-config';
import { readBody } from './nextcloud-read';
import { readMailMessage, verifyMailDraftTarget } from './nextcloud-mail-read';

type Input = { accountId: number; mailboxId: number; expectedAddress: string; subject: string; text: string; to: string[] };
export function isDraftAddress(value: string): boolean {
  if (value.length > 254) return false;
  const [local, domain, extra] = value.split('@');
  if (!local || !domain || extra !== undefined || /[^a-z0-9.!#$%&'*+/=?^_`{|}~-]/i.test(local)) return false;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every(label => label.length > 0 && !/[^a-z0-9-]/i.test(label));
}
const validId = (id: unknown): id is number => typeof id === 'number' && Number.isSafeInteger(id) && id > 0;
const note = 'Nur neuer Entwurf. Kein Versand, keine Terminierung, keine Änderung bestehender Mails. Ein unklarer Speicherausgang darf nicht automatisch erneut angelegt werden.';

function submittedTextMatches(body: string, submitted: string): boolean {
  const lf = (value: string) => value.replace(/\r\n?/g, '\n');
  const formatted = lf(body);
  // Mail renders plain text with escaped entities and link markup. Only compare text, never an attribute or a substring.
  const wrapped = formatted.endsWith('\n') ? formatted.slice(0, -1) : formatted;
  const paragraph = wrapped.startsWith('<p>') && wrapped.endsWith('</p>') ? wrapped.slice(3, -4) : formatted;
  const text = paragraph.replace(/<br ?\/?>\n?/gi, '\n').replace(/<a\b[^<>]*>|<\/a>/gi, '');
  if (/[<>]/.test(text)) return false; // Unknown markup is not confirmation.
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  const decoded = text.replace(/&(amp|lt|gt|quot|apos|nbsp|#[0-9]{1,7}|#x[0-9a-f]{1,6});/gi, (original, entity: string) => {
    const name = entity.toLowerCase();
    if (!name.startsWith('#')) return entities[name];
    const code = name.startsWith('#x') ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : original;
  });
  const expected = lf(submitted);
  return decoded === expected || decoded === expected + '\n'; // Allow the MIME trailing line break.
}

export async function createMailDraft(input: Input) {
  const { accountId, mailboxId, expectedAddress, subject, text, to } = input;
  if (!validId(accountId) || !validId(mailboxId) || !isDraftAddress(expectedAddress)
    || !subject.trim() || subject.length > 160 || /[\x00-\x1f\x7f]/u.test(subject)
    || !text.trim() || text.length > 8000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u.test(text)
    || to.length > 10 || to.some(a => !isDraftAddress(a))
    || new Set(to.map(a => a.toLowerCase())).size !== to.length) throw new Error('Ungültige Angaben für den Mail-Entwurf.');
  const conf = getDeckRuntimeConfig();
  const base = conf?.baseUrl ?? process.env.NEXTCLOUD_BASE_URL;
  const login = conf?.login ?? process.env.NEXTCLOUD_LOGIN_NAME;
  const password = conf?.password ?? process.env.NEXTCLOUD_APP_PASSWORD;
  if (!base || !login || !password) throw new Error('Nextcloud-Zugang ist nicht vollständig konfiguriert.');
  const url = new URL(base);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('Ungültige Nextcloud-Basisadresse.');
  const target = await verifyMailDraftTarget(accountId, mailboxId, expectedAddress);
  const credentials = btoa(Array.from(new TextEncoder().encode(`${login}:${password}`), byte => String.fromCharCode(byte)).join(''));
  let messageId: number | null = null;
  try {
    // Audited Nextcloud Mail 5.11.5 and 5.13.5 AccountsController::draft. The route appends
    // an IMAP Draft with a null transport. It is not the local outbox/draft scheduling route.
    const response = await fetch(`${url.origin}${url.pathname.replace(/\/$/, '')}/index.php/apps/mail/api/accounts/${accountId}/draft`, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'OCS-APIRequest': 'true', Authorization: `Basic ${credentials}` },
      body: JSON.stringify({ subject, body: text, to: to.join(','), cc: '', bcc: '', isHtml: false }),
    });
    if (response.status !== 200) {
      await response.body?.cancel();
      if ([401, 403, 404, 405].includes(response.status)) return { outcome: 'not_confirmed', httpStatus: response.status, messageId, accountId, mailboxId, retryAutomatically: false, note };
      return { outcome: 'unknown', httpStatus: response.status, messageId, accountId, mailboxId, retryAutomatically: false, note };
    }
    const saved: unknown = JSON.parse(await readBody(response, 16 * 1024));
    if (!saved || typeof saved !== 'object' || !('id' in saved) || !validId(saved.id)) throw new Error('Native Entwurfskennung fehlt.');
    messageId = saved.id;
    const back = await readMailMessage(accountId, mailboxId, messageId, 64000, { subject, expectedAccount: target.account, to });
    if (back.partial || back.body === null || back.truncated || back.message.flags.draft !== true
      || !submittedTextMatches(back.body, text)) throw new Error('Entwurfsstatus oder vollständiger Text nicht bestätigt.');
    return { outcome: 'verified', account: target.account, accountId, mailboxId, messageId, subject, recipientCount: to.length,
      draftFlag: true, bodyReadBack: true, submittedTextFound: true,
      sent: false, note };
  } catch {
    return { outcome: 'unknown', accountId, mailboxId, messageId, retryAutomatically: false, note };
  }
}
