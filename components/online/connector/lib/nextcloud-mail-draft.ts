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

const lf = (value: string) => value.replace(/\r\n?/g, '\n');

// Mail's editor treats each paragraph as one line. An explicit non-breaking
// space preserves an empty paragraph through the server's HTML sanitizer.
// This is generated markup, never user-supplied HTML or a link destination.
function draftHtml(text: string): string {
  const escape: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\t': '&#9;', '\u00a0': '&nbsp;' };
  return lf(text).split('\n').map(line => {
    const escaped = line.replace(/[&<>"'\t\u00a0]/g, c => escape[c]);
    const preserved = escaped.replace(/^ +| +$| {2,}/g, spaces => '&nbsp;'.repeat(spaces.length));
    return `<p>${preserved || '&nbsp;'}</p>`;
  }).join('');
}

function decodeTextEntities(text: string): string {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  return text.replace(/&(amp|lt|gt|quot|apos|nbsp|#[0-9]{1,7}|#x[0-9a-f]{1,6});/gi, (original, entity: string) => {
    const name = entity.toLowerCase();
    if (!name.startsWith('#')) return entities[name];
    const code = name.startsWith('#x') ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : original;
  });
}

function submittedTextMatches(body: string, submitted: string): boolean {
  // Require actual HTML line boundaries, not source newlines that the editor
  // can collapse. Allow only the generated paragraphs, equivalent br breaks,
  // and complete link wrappers introduced by Mail. Never compare attributes.
  const formatted = lf(body);
  const lines: string[] = [];
  let end = 0;
  for (const match of formatted.matchAll(/<p>([\s\S]*?)<\/p>/gi)) {
    if (!/^[\t\n ]*$/.test(formatted.slice(end, match.index))) return false;
    end = match.index + match[0].length;
    const paragraph = match[1];
    if (/^<br\s*\/?>$/i.test(paragraph)) { lines.push(''); continue; }
    for (const line of paragraph.split(/<br\s*\/?>\n?/gi)) {
      const visible = line.replace(/<a\b[^<>]*>([^<>]*)<\/a>/gi, '$1');
      if (/[<>\n]/.test(visible)) return false;
      lines.push(decodeTextEntities(visible));
    }
  }
  if (!lines.length || !/^[\t\n ]*$/.test(formatted.slice(end))) return false;
  const expected = lf(submitted).split('\n');
  if (lines.length !== expected.length) return false;
  return lines.every((actual, i) => {
    const wanted = expected[i];
    if (actual === wanted || (!wanted && actual === '\u00a0')) return true;
    // The generator uses NBSP for spaces that would otherwise collapse. Only
    // accept this substitution at a position where an ASCII space was supplied.
    return actual.length === wanted.length
      && actual.split('').every((c, j) => c === wanted[j] || (c === '\u00a0' && wanted[j] === ' '));
  });
}


type DraftObject = Record<string, unknown>;
const draftObject = (value: unknown): value is DraftObject => value !== null && typeof value === 'object' && !Array.isArray(value);
function localRecipientsMatch(saved: DraftObject, to: string[]): boolean {
  if (!Array.isArray(saved.to) || saved.to.length !== to.length || !Array.isArray(saved.cc) || saved.cc.length
    || !Array.isArray(saved.bcc) || saved.bcc.length) return false;
  const actual: string[] = [];
  for (const recipient of saved.to) {
    if (!draftObject(recipient) || typeof recipient.email !== 'string') return false;
    actual.push(recipient.email.toLowerCase());
  }
  return actual.sort().every((address, i) => address === to.map(a => a.toLowerCase()).sort()[i]);
}

// Mail 6 native draft-only path: create one local draft, immediately move that
// exact local id to IMAP, then independently identify and verify the new draft.
// Never reuse the local id as an IMAP/cache database id. No fallback write.
async function createLocalImapDraft(input: Input, target: { account: string; mailboxId: number }, root: string, credentials: string) {
  const { accountId, mailboxId, subject, text, to } = input;
  const localNote = note + ' Synchronisiert nur den gewählten Entwurfsordner zur Bestätigung.';
  let localDraftId: number | null = null;
  let messageId: number | null = null;
  let attempted = false;
  let moved = false;
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json', 'OCS-APIRequest': 'true', Authorization: `Basic ${credentials}`, 'Cache-Control': 'no-cache' };
  const request = (path: string, method: 'GET'|'POST', payload?: unknown) => fetch(root+path, {
    method, redirect: 'manual', signal: AbortSignal.timeout(20000), headers,
    ...(payload === undefined ? {} : {body: JSON.stringify(payload)})
  });
  async function syncDraftMailbox() {
    // Sync is cache maintenance scoped to the already confirmed Drafts folder.
    // Retry only transient cache-lock responses, not a draft write.
    for (let attempt=0; attempt<3; attempt++) {
      const r=await request(`/mailboxes/${mailboxId}/sync`,'POST',{init:true,view:'singleton'});
      await r.body?.cancel();
      if (r.status===200) return;
      if (![409,202,428].includes(r.status)) break;
      await new Promise(resolve=>setTimeout(resolve,750));
    }
    throw new Error('Entwurfsordner nicht synchronisiert.');
  }
  async function snapshot() {
    const query=new URLSearchParams({mailboxId:String(mailboxId),limit:'100',view:'singleton',filter:'subject:'+encodeURIComponent(subject)});
    const r=await request('/messages?'+query,'GET');
    if(r.status!==200){await r.body?.cancel();throw new Error('Entwurfsbestand nicht bestaetigt.');}
    const data: unknown=JSON.parse(await readBody(r,2*1024*1024));
    if(!Array.isArray(data)||data.length>=100)throw new Error('Entwurfsbestand nicht eindeutig begrenzt.');
    const rows: {id:number;uid:number;subject:string;draft:boolean;deleted:boolean}[]=[];
    for(const entry of data) {
      if(!draftObject(entry)||!validId(entry.databaseId)||!validId(entry.uid)||entry.mailboxId!==mailboxId
        ||typeof entry.subject!=='string'||!draftObject(entry.flags)||typeof entry.flags.draft!=='boolean')throw new Error('Ungueltige Entwurfsidentitaet.');
      rows.push({id:entry.databaseId,uid:entry.uid,subject:entry.subject,draft:entry.flags.draft,deleted:entry.flags.deleted===true});
    }
    if(new Set(rows.map(r=>r.id)).size!==rows.length||new Set(rows.map(r=>r.uid)).size!==rows.length)throw new Error('Mehrdeutige Entwurfsidentitaet.');
    return rows.filter(r=>r.subject===subject);
  }
  try {
    await syncDraftMailbox();
    const before=await snapshot();
    const html=draftHtml(text);
    attempted=true;
    const r=await request('/drafts','POST',{accountId,subject,bodyPlain:lf(text),bodyHtml:html,editorBody:html,isHtml:true,
      smimeSign:false,smimeEncrypt:false,to:to.map(email=>({label:email,email})),cc:[],bcc:[],attachments:[],
      aliasId:null,inReplyToMessageId:null,smimeCertificateId:null,sendAt:null,draftId:null,requestMdn:false,isPgpMime:false,isAiGenerated:false});
    if(r.status!==201){await r.body?.cancel();return {outcome:'unknown',httpStatus:r.status,accountId,mailboxId,messageId,localDraftId,retryAutomatically:false,note:localNote};}
    const result: unknown=JSON.parse(await readBody(r,512*1024));
    if(!draftObject(result)||result.status!=='success'||!draftObject(result.data)||!validId(result.data.id))throw new Error('Lokale Entwurfskennung fehlt.');
    const saved=result.data;
    localDraftId=saved.id as number;
    if(saved.accountId!==accountId||saved.type!==1||saved.sendAt!==null||saved.subject!==subject||saved.isHtml!==true
      ||saved.bodyHtml!==html||saved.bodyPlain!==lf(text)||saved.editorBody!==html
      ||saved.failed!==false||saved.smimeSign!==false||saved.smimeEncrypt!==false||saved.isPgpMime!==false
      ||!Array.isArray(saved.attachments)||saved.attachments.length!==0||!localRecipientsMatch(saved,to))throw new Error('Lokaler Entwurf nicht bestaetigt.');
    const mv=await request(`/drafts/move/${localDraftId}`,'POST',{});
    if(mv.status!==202){await mv.body?.cancel();throw new Error('IMAP-Uebernahme nicht bestaetigt.');}
    const movedReply: unknown=JSON.parse(await readBody(mv,16384));
    if(!draftObject(movedReply)||movedReply.status!=='success'||movedReply.data!=='Message moved to IMAP')throw new Error('IMAP-Uebernahme nicht bestaetigt.');
    moved=true;
    await syncDraftMailbox();
    const after=await snapshot();
    if(!before.every(b=>after.some(a=>a.id===b.id&&a.uid===b.uid)))throw new Error('Entwurfsbestand gleichzeitig veraendert.');
    const fresh=after.filter(a=>!before.some(b=>a.id===b.id||a.uid===b.uid));
    if(fresh.length!==1||!fresh[0].draft||fresh[0].deleted)throw new Error('Neuer IMAP-Entwurf nicht eindeutig.');
    messageId=fresh[0].id;
    const back=await readMailMessage(accountId,mailboxId,messageId,128000,{subject,expectedAccount:target.account,to});
    if(back.partial||back.body===null||back.truncated||back.message.flags.draft!==true||back.message.uid!==fresh[0].uid
      ||!submittedTextMatches(back.body,text))throw new Error('Neuer IMAP-Entwurf nicht vollstaendig bestaetigt.');
    return {outcome:'verified',account:target.account,accountId,mailboxId,messageId,localDraftId,subject,recipientCount:to.length,
      draftFlag:true,bodyReadBack:true,submittedTextFound:true,sent:false,matchMethod:'unique-new-draft',note:localNote};
  } catch {
    return {outcome:attempted?'unknown':'not_confirmed',accountId,mailboxId,messageId,localDraftId,imapMoveConfirmed:moved,retryAutomatically:false,note:localNote};
  }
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
  if (target.draftApi === "local-imap") return createLocalImapDraft(input,target,url.origin+url.pathname.replace(/\/$/,"")+"/index.php/apps/mail/api",credentials);
  let messageId: number | null = null;
  try {
    // Audited Nextcloud Mail 5.11.5 and 5.13.5 AccountsController::draft. The route appends
    // an IMAP Draft with a null transport. It is not the local outbox/draft scheduling route.
    const response = await fetch(`${url.origin}${url.pathname.replace(/\/$/, '')}/index.php/apps/mail/api/accounts/${accountId}/draft`, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'OCS-APIRequest': 'true', Authorization: `Basic ${credentials}` },
      body: JSON.stringify({ subject, body: draftHtml(text), to: to.join(','), cc: '', bcc: '', isHtml: true }),
    });
    if (response.status !== 200) {
      await response.body?.cancel();
      if ([401, 403, 404, 405].includes(response.status)) return { outcome: 'not_confirmed', httpStatus: response.status, messageId, accountId, mailboxId, retryAutomatically: false, note };
      return { outcome: 'unknown', httpStatus: response.status, messageId, accountId, mailboxId, retryAutomatically: false, note };
    }
    const saved: unknown = JSON.parse(await readBody(response, 16 * 1024));
    if (!saved || typeof saved !== 'object' || !('id' in saved) || !validId(saved.id)) throw new Error('Native Entwurfskennung fehlt.');
    messageId = saved.id;
    const back = await readMailMessage(accountId, mailboxId, messageId, 128000, { subject, expectedAccount: target.account, to });
    if (back.partial || back.body === null || back.truncated || back.message.flags.draft !== true
      || !submittedTextMatches(back.body, text)) throw new Error('Entwurfsstatus oder vollständiger Text nicht bestätigt.');
    return { outcome: 'verified', account: target.account, accountId, mailboxId, messageId, subject, recipientCount: to.length,
      draftFlag: true, bodyReadBack: true, submittedTextFound: true,
      sent: false, note };
  } catch {
    return { outcome: 'unknown', accountId, mailboxId, messageId, retryAutomatically: false, note };
  }
}

