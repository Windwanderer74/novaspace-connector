// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {mkdtempSync,writeFileSync,readFileSync,rmSync}=require('node:fs');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const api=require('../plugin.cjs');

const address='mailbox@example.test';
const subject='Local draft acceptance';
const draftText='Erste Zeile & zweite Zeile\nKein Versand.';
const draftArgs={accountId:2,mailboxId:14,expectedAddress:address,subject,text:draftText,to:[]};

// Runs in the actual stdio child before its connector imports. No network is used.
function fixture() {
 const {appendFileSync}=require('node:fs');
 const mode=process.env.NF_TEST_MAIL_MODE;
 let saved=false;
 const json=data=>Response.json(data);
 const ocs=data=>json({ocs:{meta:{status:'ok',statuscode:200},data}});
 const header={databaseId:41,uid:51,mailboxId:14,subject:'Local draft acceptance',
  dateInt:1700000000,messageId:'<fixture@example.test>',flags:{seen:false,draft:true},to:[],cc:[],
  bcc:mode==='missing-bcc'?undefined:mode==='unexpected-bcc'?[{email:'other@example.test'}]:[]};
 globalThis.fetch=async (input,options={})=>{
  const u=new URL(String(input)), method=options.method??'GET';
  if(u.origin!=='https://cloud.example.invalid') throw Error('Outside fixture origin');
  appendFileSync(process.env.NF_TEST_MAIL_LOG,method+' '+u.pathname+'\n');
  if(method==='PROPFIND'&&['/remote.php/dav/','/remote.php/dav/principals/users/FixtureUser/'].includes(u.pathname)){
   return new Response(`<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:response><d:href>${u.pathname}</d:href><d:propstat><d:prop><d:current-user-principal><d:href>/remote.php/dav/principals/users/FixtureUser/</d:href></d:current-user-principal><c:calendar-home-set><d:href>/remote.php/dav/calendars/FixtureUser/</d:href></c:calendar-home-set></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>`,{status:207});
  }
  if(method==='GET'&&u.pathname==='/index.php/apps/mail/api/accounts'){
   return json([{accountId:2,emailAddress:'mailbox@example.test',name:'Fixture',draftsMailboxId:mode==='wrong-folder'?15:14}]);
  }
  if(method==='GET'&&u.pathname==='/index.php/apps/mail/api/mailboxes'){
   return json({id:2,mailboxes:[{databaseId:14,accountId:2,name:'Configured drafts',specialUse:[],attributes:[]}]});
  }
  if(method==='POST'&&u.pathname==='/index.php/apps/mail/api/accounts/2/draft'){
   const p=JSON.parse(options.body);
   if(saved||p.subject!==header.subject||p.body!=='Erste Zeile & zweite Zeile\nKein Versand.'||p.to||p.cc||p.bcc||p.isHtml!==false) throw Error('Wrong draft input');
   saved=true;return json({id:41});
  }
  if(method==='GET'&&u.pathname==='/index.php/apps/mail/api/messages/41'&&saved) return json(header);
  if(method==='GET'&&u.pathname==='/index.php/apps/mail/api/messages'&&u.searchParams.get('mailboxId')==='14') return json(saved?[header]:[]);
  if(method==='GET'&&u.pathname==='/ocs/v2.php/apps/mail/message/41'&&saved){
   return ocs({id:41,uid:51,messageId:header.messageId,flags:header.flags,attachments:[],
    body:mode==='wrong-text'?'<p>Different text</p>':'<p>Erste Zeile &amp; zweite Zeile<br />\nKein Versand.</p>'});
  }
  const form='/ocs/v2.php/apps/forms/api/v3/forms';
  if(method==='GET'&&u.pathname===form&&u.searchParams.get('type')==='shared')return ocs([{id:8,title:'Fixture',permissions:['results']}]);
  if(method==='GET'&&u.pathname===form+'/8')return ocs({id:8,permissions:['results']});
  if(method==='GET'&&u.pathname===form+'/8/submissions') return ocs({
   submissions:[{id:7,formId:8,timestamp:1700000000,answers:[{submissionId:7,questionId:3,text:'Fixture answer'}]}],
   questions:[{id:3,formId:8,text:'Fixture question'}],filteredSubmissionsCount:1});
  if(method==='GET'&&u.pathname==='/index.php/apps/bookmarks/public/rest/v2/bookmark'&&u.searchParams.get('folder')==='4'){
   return json({status:'success',data:[{id:4,title:'Fixture link',url:'https://example.test/known',tags:[],folders:[4]}]});
  }
  throw Error('Unexpected fixture request');
 };
}

const scopes=['calendar:read','mail:read','mail:draft','forms:read','bookmarks:read'];
const groups=['communication','mailDrafts','forms','bookmarks'];
async function use(t,{localScopes=scopes,localGroups=groups,topics=['mailDrafts'],mode='ok'}={},body){
 const root=mkdtempSync(join(tmpdir(),'ns-mail-draft-local-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const config=join(root,'local.json'),mock=join(root,'mock.cjs'),log=join(root,'requests.txt');
 writeFileSync(config,JSON.stringify({baseUrl:'https://cloud.example.invalid',expectedUser:'FixtureUser',scopes:localScopes,groups:localGroups}));
 writeFileSync(mock,`(${fixture.toString()})();\n`);
 const abort=new AbortController();
 const session=await api.connectLocalMcp({expectedUser:'FixtureUser',parameters:{
  command:process.execPath,args:['--require',mock,join(__dirname,'fixtures/nextcloud-local.cjs'),config],stderr:'ignore',
  env:{NC_MCP_URL:'https://cloud.example.invalid',NC_MCP_USER:'FixtureUser',NC_MCP_APP_PASSWORD:'fixture',
   NF_TEST_MAIL_LOG:log,NF_TEST_MAIL_MODE:mode}}},{topics},abort.signal);
 const names=session.tools.map(x=>x.name);
 const call=async (name,args={})=>{
  const tool=session.tools.find(x=>x.name===name);
  assert.ok(tool,name);
  tool.checkParameters(args);
  return tool.implementation(args,{signal:abort.signal,status(){},warn(){},callId:1});
 };
 try{await body({names,call,posts:()=>readFileSync(log,'utf8').split('\n').filter(l=>l.startsWith('POST '))});}
 finally{session[Symbol.dispose]();}
}
test('Real stdio and LM Studio selection require both Mail groups, scopes and the opt-in topic',async t=>{
 for(const opts of [{localScopes:scopes.filter(s=>s!=='mail:draft')},{localScopes:scopes.filter(s=>s!=='mail:read')},
  {localGroups:groups.filter(g=>g!=='mailDrafts')},{localGroups:groups.filter(g=>g!=='communication')},{topics:['mail']}]) {
  await use(t,opts,async ({names,posts})=>{
   assert.ok(!names.includes('mail_create_draft'));
   assert.ok(!names.includes('mail_send'));
   assert.deepEqual(posts(),[]);
  });
 }
});
test('Real stdio reads the existing Forms and Bookmarks contracts and verifies one new draft',async t=>{
 await use(t,{topics:['forms','bookmarks','mailDrafts']},async ({names,call,posts})=>{
  assert.deepEqual(names.filter(n=>n.startsWith('mail_')).sort(),['mail_create_draft','mail_list_accounts','mail_list_folders','mail_list_messages','mail_read_message']);
  const forms=await call('forms_list',{type:'shared'});assert.equal(forms.structuredContent.forms[0].formId,8);
  const submissions=await call('forms_list_submissions',{type:'shared',formId:8});
  assert.equal(submissions.structuredContent.submissions[0].submissionId,7);
  const form=await call('forms_read_submission',{type:'shared',formId:8,submissionId:7,offset:0});
  assert.equal(form.structuredContent.answers[0].text,'Fixture answer');
  const bookmarks=await call('bookmarks_search',{folderId:4});
  assert.equal(bookmarks.structuredContent.bookmarks[0].url,'https://example.test/known');
  const accounts=await call('mail_list_accounts');assert.equal(accounts.structuredContent.accounts[0].draftsMailboxId,14);
  const folders=await call('mail_list_folders',{accountId:2});assert.equal(folders.structuredContent.folders[0].mailboxId,14);
  const tpl=(await call('mail_create_draft',draftArgs)).structuredContent;
  assert.equal(tpl.outcome,'verified');assert.equal(tpl.submittedTextFound,true);
  assert.equal(tpl.recipientCount,0);assert.equal(tpl.draftFlag,true);assert.equal(tpl.sent,false);
  const list=await call('mail_list_messages',{accountId:2,mailboxId:14});
  assert.deepEqual(list.structuredContent.messages.map(m=>[m.messageId,m.flags.draft]),[[41,true]]);
  assert.deepEqual(posts(),['POST /index.php/apps/mail/api/accounts/2/draft']);
 });
});
test('Real stdio refuses the wrong configured folder and does not retry an unconfirmed readback',async t=>{
 await use(t,{mode:'wrong-folder'},async ({call,posts})=>{
  assert.equal((await call('mail_create_draft',draftArgs)).isError,true);
  assert.deepEqual(posts(),[]);
 });
 await use(t,{mode:'wrong-text'},async ({call,posts})=>{
  const r=(await call('mail_create_draft',draftArgs)).structuredContent;
  assert.equal(r.outcome,'unknown');assert.equal(r.messageId,41);assert.equal(r.retryAutomatically,false);
  assert.deepEqual(posts(),['POST /index.php/apps/mail/api/accounts/2/draft']);
 });
});
test('Real stdio never verifies a draft with missing or unexpected blind-copy recipients',async t=>{
 for(const mode of ['missing-bcc','unexpected-bcc']){
  await use(t,{mode},async ({call,posts})=>{
   const r=(await call('mail_create_draft',draftArgs)).structuredContent;
   assert.equal(r.outcome,'unknown');assert.equal(r.messageId,41);assert.equal(r.retryAutomatically,false);
   assert.deepEqual(posts(),['POST /index.php/apps/mail/api/accounts/2/draft']);
  });
 }
});
