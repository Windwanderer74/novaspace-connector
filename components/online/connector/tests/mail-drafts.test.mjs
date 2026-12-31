// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { registryConfig, registryResponse, testPrincipal } from './platform-registry-fixture.mjs';
await mkdir('.sites-runtime/test', { recursive: true });
await build({stdin:{contents:`export {createDeckMcpServer} from './lib/mcp'; export {setDeckRuntimeConfig} from './lib/runtime-config'; export {normalizeScope} from './lib/oauth'; export {parseConnectionPolicy,inheritedPolicy} from './lib/connection-policy'; export {withGatewayPrincipal} from './lib/platform-registry'; export {CONNECTION_FUNCTIONS} from './lib/connection-functions';`,resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',packages:'external',outfile:'.sites-runtime/test/mail-drafts.mjs'});
const api=await import('../.sites-runtime/test/mail-drafts.mjs');
const {createMcpHandler}=await import('@modelcontextprotocol/server');
api.setDeckRuntimeConfig({NEXTCLOUD_BASE_URL:'https://cloud.example.test/portal',NEXTCLOUD_LOGIN_NAME:'service-login',NEXTCLOUD_APP_PASSWORD:'test-only',OAUTH_SIGNING_SECRET:'local-test-key-not-a-production-key-123',CONNECTOR_ALLOWED_EMAIL:'owner@example.test',CONNECTOR_PUBLIC_ORIGIN:'https://connector.example.test',...registryConfig});
const handler=createMcpHandler(()=>api.createDeckMcpServer(),{legacy:'stateless',responseMode:'json'});
const nativeFetch=globalThis.fetch;
let requests=[],replies=[];
globalThis.fetch=async(url,options)=>{requests.push({url,options});const reply=replies.shift();assert.ok(reply,'Unexpected upstream request');return new Response(reply.body,{status:reply.status??200,headers:reply.headers??{'content-type':'application/json'}});};
const ocs=data=>({body:JSON.stringify({ocs:{meta:{status:'ok',statuscode:200},data}})});
const identity=()=>({status:207,body:'<d:multistatus xmlns:d="DAV:"><d:response><d:href>/portal/remote.php/dav/</d:href><d:propstat><d:prop><d:current-user-principal><d:href>/portal/remote.php/dav/principals/users/ChatGPT/</d:href></d:current-user-principal></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>'});
const reset=(data=[])=>{requests=[];replies=[...data];};
async function call(name,args={},scopes=['mail:read']){
 const response=await handler.fetch(new Request('https://connector.example.test/deck-mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream','mcp-protocol-version':'2025-06-18'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}),{authInfo:{token:'mock',clientId:'mock',scopes,resource:new URL('https://connector.example.test/deck-mcp')}});
 const text=await response.text();const data=response.headers.get('content-type')?.includes('text/event-stream')?text.split('\n').filter(x=>x.startsWith('data:')).map(x=>JSON.parse(x.slice(5))).find(x=>x.id===1):JSON.parse(text);
 assert.ok(data.result,JSON.stringify(data));return data.result;
}
const json=data=>({body:JSON.stringify(data)});
const input={accountId:2,mailboxId:14,expectedAddress:'pilot@example.test',subject:'NovaSpace draft probe',text:'Draft probe only.'};
const scopes=['mail:read','mail:draft'];
const account=[{accountId:2,name:'Pilot',emailAddress:'pilot@example.test',isDelegated:true,draftsMailboxId:14}];
const mailbox={databaseId:14,accountId:2,name:'Drafts',specialUse:['\\Drafts'],attributes:[]};
const atDrafts=[identity(),json(account),json({id:2,mailboxes:[mailbox]}),json(account)];
const header={databaseId:41,uid:51,mailboxId:14,subject:input.subject,dateInt:1700000000,flags:{draft:true,seen:false},messageId:'<dummy@test.invalid>',to:[],cc:[],bcc:[]};
const mailBody={id:41,uid:51,messageId:header.messageId,flags:{draft:true,seen:false},body:'<p>Draft probe only.</p>',attachments:[]};
const readBack=[identity(),json(account),json({id:2,mailboxes:[mailbox]}),json(header),ocs(mailBody)];
const mutations=()=>requests.filter(r=>r.options.method==='POST');
test('Separate consent, no historical grant and no SEND schema fields',async()=>{
 assert.doesNotMatch(api.normalizeScope(null),/mail:draft/);
 for(const granted of [[],['mail:read'],['mail:draft']]){
  reset();const r=await call('mail_create_draft',input,granted);assert.equal(r.isError,true);assert.equal(requests.length,0);
 }
 for(const a of [{...input,sendAt:123},{...input,draftId:41},{...input,attachments:[5]},{...input,to:['a@b.test\r\nBcc: other@b.test']}]){
  reset();const r=await call('mail_create_draft',a,scopes);assert.equal(r.isError,true);assert.equal(requests.length,0);
 }
});
test('Native delegated target is checked and saved once via the exact draft-only POST followed by a readback',async()=>{
 reset([...atDrafts,json({id:41}),...readBack]);
 const r=await call('mail_create_draft',input,scopes);
 assert.equal(r.structuredContent.outcome,'verified');assert.equal(r.structuredContent.sent,false);
 assert.equal(r.structuredContent.bodyReadBack,true);assert.equal(r.structuredContent.submittedTextFound,true);
 assert.equal(r.structuredContent.messageId,41);assert.equal(r.structuredContent.draftFlag,true);
 assert.equal(mutations().length,1);const post=mutations()[0];
 assert.equal(new URL(post.url).pathname,'/portal/index.php/apps/mail/api/accounts/2/draft');
 assert.deepEqual(JSON.parse(post.options.body),{subject:input.subject,body:'<p>Draft probe only.</p>',to:'',cc:'',bcc:'',isHtml:true});
 assert.ok(requests.every(x=>x.options.redirect==='manual'&&new URL(x.url).hostname==='cloud.example.test'));
});
test('Draft addresses reject oversized, ambiguous and line-breaking values before any request', async () => {
 const invalid = ['a'.repeat(249) + '@b.test', 'a@@b.test', 'a@b..test', 'a@b', 'a@b.test\n', ' Name <a@b.test>'];
 for (const address of invalid) {
  for (const a of [{ ...input, expectedAddress: address }, { ...input, to: [address] }]) {
   reset();
   assert.equal((await call('mail_create_draft', a, scopes)).isError, true);
   assert.equal(requests.length, 0);
  }
 }
});
test('Read-back requires all recipient lists and matches exactly the requested To addresses',async()=>{
 const prefix=[...atDrafts,json({id:41}),...readBack.slice(0,3)];
 const address={label:'Fixture recipient',email:'colleague@example.test'};
 for(const field of ['to','cc','bcc']){
  for(const value of [undefined,null,{},[{}],[address]]){
   reset([...prefix,json({...header,[field]:value})]);
   const {structuredContent:r}=await call('mail_create_draft',input,scopes);
   assert.equal(r.outcome,'unknown',field);assert.equal(r.messageId,41);assert.equal(r.retryAutomatically,false);
   assert.equal(mutations().length,1);
   assert.ok(requests.every(x=>!String(x.url).includes('/ocs/v2.php/apps/mail/message/')));
  }
 }
 const specified={...input,to:[address.email,'second@example.test']};
 const returned=[{email:'SECOND@example.test'},address];
 reset([...prefix,json({...header,to:returned}),ocs(mailBody)]);
 const {structuredContent:r}=await call('mail_create_draft',specified,scopes);
 assert.equal(r.outcome,'verified');assert.equal(r.recipientCount,2);assert.equal(r.sent,false);
 assert.equal(mutations().length,1);
});
test('Wrong mailbox or account stops before POST',async()=>{
 reset([identity(),json(account)]);
 assert.equal((await call('mail_create_draft',{...input,expectedAddress:'foreign@example.test'},scopes)).isError,true);
 assert.equal(mutations().length,0);
 reset(atDrafts);
 assert.equal((await call('mail_create_draft',{...input,mailboxId:15},scopes)).isError,true);
 assert.equal(mutations().length,0);
});
test('Configured and visible draft mailbox wins over the IMAP role, and is rechecked before POST', async () => {
 const other={...mailbox,databaseId:15,name:'Custom Drafts',specialUse:[]};
 const atFolders=json({id:2,mailboxes:[mailbox,other]});
 const configured=[{...account[0],draftsMailboxId:15}];
 for(const before of [[identity(), json(configured)], [identity(), json([{...account[0], draftsMailboxId:null}])],
  [identity(), json(account), atFolders, json(configured)]]) {
  reset(before);
  assert.equal((await call('mail_create_draft',input,scopes)).isError,true);
  assert.equal(requests.length,before.length);
  assert.equal(mutations().length,0);
 }
 reset([identity(),json(configured)]);
 const listed=await call('mail_list_accounts',{},['mail:read']);
 assert.equal(listed.structuredContent.accounts[0].draftsMailboxId,15);
 reset([identity(),json(configured),atFolders,json(configured),json({id:41}),identity(),json(configured),atFolders,json({...header,mailboxId:15}),ocs(mailBody)]);
 assert.equal((await call('mail_create_draft',{...input,mailboxId:15},scopes)).structuredContent.outcome,'verified');
 assert.equal(mutations().length,1);
});
test('Read-back confirms the whole displayed text and the current draft flag or returns unknown without retry', async () => {
 for(const readBody of [{...mailBody,body:'<p>Wrong text.</p>'},{...mailBody,body:'<p>Draft probe only. Extra text.</p>'},
  {...mailBody,body:'<a href="Draft probe only.">Different text</a>'},{...mailBody,flags:{draft:false,seen:false}}]) {
  reset([...atDrafts,json({id:41}),...readBack.slice(0,-1),ocs(readBody)]);
  const {structuredContent:r}=await call('mail_create_draft',input,scopes);
  assert.equal(r.outcome,'unknown');assert.equal(r.messageId,41);assert.equal(r.retryAutomatically,false);
  assert.equal(mutations().length,1);
 }
 const text='Grüße & <Notiz>\r\nhttps://example.test/a?x=1&y=2';
 const rendered='<p>Grüße &amp; &lt;Notiz&gt;<br />\n<a href="https://example.test/a?x=1&amp;y=2">https://example.test/a?x=1&amp;y=2</a></p>';
 reset([...atDrafts,json({id:41}),...readBack.slice(0,-1),ocs({...mailBody,body:rendered})]);
 assert.equal((await call('mail_create_draft',{...input,text},scopes)).structuredContent.outcome,'verified');
 assert.equal(mutations().length,1);
});
test('44 line breaks, blank paragraphs, special characters, addresses and URLs are explicitly preserved as safe HTML', async () => {
 const lines=['','Sehr geehrte Damen und Herren,','','Grüße & <Notiz> "Zitat" und \'Apostroph\'','- Punkt A','  - Unterpunkt','Kontakt: pilot@example.test','URL https://example.test/a?x=1&y=2','<script>alert(1)</script>','Literale Entity: &lt;','Emoji: 🌱 – äöüß',''];
 while (lines.length < 44) lines.push('Fortsetzung ' + lines.length);
 lines.push('');
 const text=lines.join('\r\n');
 const expected=['<p>&nbsp;</p>','<p>Sehr geehrte Damen und Herren,</p>','<p>&nbsp;</p>',
  '<p>Grüße &amp; &lt;Notiz&gt; &quot;Zitat&quot; und &#39;Apostroph&#39;</p>',
  '<p>- Punkt A</p>','<p>&nbsp;&nbsp;- Unterpunkt</p>','<p>Kontakt: pilot@example.test</p>',
  '<p>URL https://example.test/a?x=1&amp;y=2</p>','<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>',
  '<p>Literale Entity: &amp;lt;</p>','<p>Emoji: 🌱 – äöüß</p>','<p>&nbsp;</p>',
  ...lines.slice(12,-1).map(l=>'<p>'+l+'</p>'),'<p>&nbsp;</p>'].join('');
 assert.equal(lines.length-1,44);
 // Mail may introduce links and use literal NBSP after sanitizing HTML.
 const read=expected.replace('Kontakt: pilot@example.test','Kontakt: <a href="mailto:pilot@example.test">pilot@example.test</a>')
  .replace('URL https://example.test/a?x=1&amp;y=2','URL <a href="https://example.test/a?x=1&amp;y=2">https://example.test/a?x=1&amp;y=2</a>')
  .replaceAll('&nbsp;','\u00a0');
 reset([...atDrafts,json({id:41}),...readBack.slice(0,-1),ocs({...mailBody,body:read})]);
 const {structuredContent:r}=await call('mail_create_draft',{...input,text},scopes);
 assert.equal(r.outcome,'verified');assert.equal(r.sent,false);assert.equal(mutations().length,1);
 const payload=JSON.parse(mutations()[0].options.body);
 assert.equal(payload.isHtml,true);assert.equal(payload.body,expected);
 assert.equal([...payload.body.matchAll(/<p>/g)].length,45);
 assert.doesNotMatch(payload.body,/<script>|href=/);
});
test('Read-back rejects collapsed or missing visual line boundaries and unexpected markup without a repeat POST', async () => {
 const text='Zeile eins\n\nKontakt: pilot@example.test\nEnde';
 const prefix=[...atDrafts,json({id:41}),...readBack.slice(0,-1)];
 for(const body of [
  '<p>Zeile eins\n\nKontakt: <a href="mailto:pilot@example.test">pilot@example.test</a>\nEnde</p>',
  '<p>Zeile eins</p><p>Kontakt: pilot@example.test</p><p>Ende</p>',
  '<p>Zeile eins Kontakt: pilot@example.test Ende</p>',
  '<p>Zeile eins</p><p>&nbsp;</p><p>Kontakt: pilot@example.test</p><p>Ende</p><img src="x">',
  '<p>Zeile eins</p><p>&nbsp;</p><p>Kontakt: pilot@example.test</p><p>Ende extra</p>',
 ]) {
  reset([...prefix,ocs({...mailBody,body})]);
  const {structuredContent:r}=await call('mail_create_draft',{...input,text},scopes);
  assert.equal(r.outcome,'unknown',body);assert.equal(r.retryAutomatically,false);
  assert.equal(mutations().length,1);
 }
 for(const body of [
  '<p>Zeile eins</p>\n<p>&nbsp;</p>\n<p>Kontakt: pilot@example.test</p>\n<p>Ende</p>',
  '<p>Zeile eins</p><p><br /></p><p>Kontakt: pilot@example.test</p><p>Ende</p>',
  '<p>Zeile eins<br />\n<br />\nKontakt: pilot@example.test<br />\nEnde</p>',
 ]) {
  reset([...prefix,ocs({...mailBody,body})]);
  const {structuredContent:r}=await call('mail_create_draft',{...input,text},scopes);
  assert.equal(r.outcome,'verified',body);assert.equal(mutations().length,1);
 }
});
test('Maximum permitted text does not overflow read-back merely because HTML is longer',async()=>{
 const text='A'+'\n'.repeat(7999);
 const body='<p>A</p>'+'<p>&nbsp;</p>'.repeat(7999);
 assert.equal(text.length,8000);assert.ok(body.length>64000);
 reset([...atDrafts,json({id:41}),...readBack.slice(0,-1),ocs({...mailBody,body})]);
 const {structuredContent:r}=await call('mail_create_draft',{...input,text},scopes);
 assert.equal(r.outcome,'verified');assert.equal(mutations().length,1);
 assert.equal(JSON.parse(mutations()[0].options.body).body,body);
});
test('Ambiguous save or wrong post-save metadata never sends a second POST or reads other mail content',async()=>{
 for(const bad of [{status:302,body:'redirect'},{status:500,body:'access log'},{body:'not JSON'},json({id:0})]){
  reset([...atDrafts,bad]);const r=await call('mail_create_draft',input,scopes);
  assert.equal(r.structuredContent.outcome,'unknown');assert.equal(r.structuredContent.retryAutomatically,false);
  assert.equal(mutations().length,1);
 }
 for(const bad of [{...header,flags:{seen:false,draft:false}},{...header,subject:'Other Message'},{...header,mailboxId:15}]){
  reset([...atDrafts,json({id:41}),...readBack.slice(0,3),json(bad)]);
  const r=await call('mail_create_draft',input,scopes);
  assert.equal(r.structuredContent.outcome,'unknown');assert.equal(mutations().length,1);
  assert.ok(requests.every(x=>!String(x.url).includes('/ocs/v2.php/apps/mail/message/')));
 }
});
test('Old policies preserve Mail reading but cannot grant writing a draft; revoke before mutation',async()=>{
 const p=api.inheritedPolicy();
 const oldApps={...p.apps};delete oldApps.mailDrafts;
 assert.equal(api.parseConnectionPolicy({...p,apps:oldApps}).apps.mailDrafts,'off');
 const principal={...testPrincipal,scopes};
 const app={...p.apps,mailDrafts:'write'};
 const areas=Object.fromEntries(api.CONNECTION_FUNCTIONS.areas.map(a=>[a.id,app[a.app]]));
 const option=async (apps,allowedTools)=>{
  const response=await registryResponse('active').json();
  response.ocs.data.connection.accessPolicy={...p,version:2,apps,functions:{version:1,catalogue:api.CONNECTION_FUNCTIONS.hash,areas,allowedTools}};
  return json(response);
 };
 const invoke=()=>api.withGatewayPrincipal(principal,()=>call('mail_create_draft',input,scopes));
 const legacy=await registryResponse('active').json();
 legacy.ocs.data.connection.accessPolicy={...p,apps:app}; // App allowed, no explicit tool snapshot.
 reset([json(legacy)]);
 assert.equal((await invoke()).structuredContent.outcome,'function_access_disabled');assert.equal(requests.length,1);
 reset([json(legacy),identity(),json(account)]);
 const oldRead=await api.withGatewayPrincipal(principal,()=>call('mail_list_accounts',{},scopes));
 assert.equal(oldRead.structuredContent.accounts[0].accountId,2);assert.equal(mutations().length,0);
 reset([await option(app,[])]);
 assert.equal((await invoke()).structuredContent.outcome,'function_access_disabled');assert.equal(requests.length,1);
 reset([await option({...app,mailDrafts:'off'},['mail_create_draft'])]);
 assert.equal((await invoke()).structuredContent.outcome,'app_access_disabled');assert.equal(requests.length,1);
 reset([await option(app,['mail_create_draft']),...atDrafts,json({id:41}),...readBack]);
 assert.equal((await invoke()).structuredContent.outcome,'verified');assert.equal(mutations().length,1);
});
process.on('exit',()=>{globalThis.fetch=nativeFetch;});

// Mail 6.0.2: local draft IDs are not IMAP message IDs. The actual editor
// save/reopen acceptance is separate from these deterministic MCP regressions.
const modernAccount=[{...account[0],saveSentCopy:true,oauthNeedsReauth:false,protocol:'imap'}];
const modernTarget=[identity(),json(modernAccount),json({id:2,mailboxes:[mailbox]}),json(modernAccount)];
const modernBefore=[...modernTarget,json({}),json([])];
const localDraft={id:7,type:1,accountId:2,sendAt:null,subject:input.subject,isHtml:true,
 bodyPlain:input.text,bodyHtml:mailBody.body,editorBody:mailBody.body,failed:false,
 smimeSign:false,smimeEncrypt:false,isPgpMime:false,attachments:[],to:[],cc:[],bcc:[]};
const localSaved={status:201,body:JSON.stringify({status:'success',data:localDraft})};
const localMoved={status:202,body:JSON.stringify({status:'success',data:'Message moved to IMAP'})};
const modernRead=[identity(),json(modernAccount),json({id:2,mailboxes:[mailbox]}),json(header),ocs(mailBody)];
const draftWrites=()=>mutations().filter(x=>!new URL(x.url).pathname.endsWith('/sync'));
test('Mail 6 native draft and move are once-only, with identity checked independently in IMAP',async()=>{
 reset([...modernBefore,localSaved,localMoved,json({}),json([header]),...modernRead]);
 const {structuredContent:r}=await call('mail_create_draft',input,scopes);
 assert.equal(r.outcome,'verified');assert.equal(r.localDraftId,7);assert.equal(r.messageId,41);
 assert.equal(r.sent,false);assert.equal(r.matchMethod,'unique-new-draft');assert.equal(replies.length,0);
 const writes=draftWrites();
 assert.deepEqual(writes.map(x=>new URL(x.url).pathname),['/portal/index.php/apps/mail/api/drafts','/portal/index.php/apps/mail/api/drafts/move/7']);
 const payload=JSON.parse(writes[0].options.body);
 assert.equal(payload.sendAt,null);assert.equal(payload.draftId,null);assert.equal(payload.bodyHtml,mailBody.body);
 assert.deepEqual(payload.to,[]);assert.deepEqual(payload.cc,[]);assert.deepEqual(payload.bcc,[]);
 assert.equal(mutations().length,4);
 assert.ok(requests.every(x=>x.options.redirect==='manual'&&new URL(x.url).hostname==='cloud.example.test'));
});
test('Mail 6 uncertain create, validation or move never falls back to another draft write',async()=>{
 for(const [responses,writes] of [
  [[...modernBefore,{status:500,body:'unknown'}],1],
  [[...modernBefore,{status:201,body:JSON.stringify({status:'success',data:{...localDraft,bodyHtml:'bad'}})}],1],
  [[...modernBefore,localSaved,{status:500,body:'unknown'}],2],
  [[...modernBefore,localSaved,localMoved,json({}),json([header,{...header,databaseId:42,uid:52}])],2],
  [[...modernTarget,json({}),json([header]),localSaved,localMoved,json({}),json([header])],2],
 ]){
  reset(responses);
  const {structuredContent:r}=await call('mail_create_draft',input,scopes);
  assert.equal(r.outcome,'unknown');assert.equal(r.retryAutomatically,false);
  assert.equal(draftWrites().length,writes);assert.equal(replies.length,0);
 }
});
test('Mail 6 rejects unknown contract and unconfirmed cache before creating a draft',async()=>{
 for(const a of [[{...account[0],saveSentCopy:true}],[{...modernAccount[0],protocol:'jmap'}]]){
  reset([identity(),json(a)]);
  assert.equal((await call('mail_create_draft',input,scopes)).isError,true);
  assert.equal(mutations().length,0);
 }
 reset([...modernTarget,json({}),{status:400,body:'unconfirmed cache'}]);
 assert.equal((await call('mail_create_draft',input,scopes)).structuredContent.outcome,'not_confirmed');
 assert.equal(draftWrites().length,0);
});
