// SPDX-License-Identifier: AGPL-3.0-or-later
// NovaSpace 619, Windows: Freigabe am PC, vor dem ersten Öffnen der gewählten Themen.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {execFile} = require('node:child_process');
const REQUIRED_CORE_VERSION = '1.37.3-local.2';
const areas = Object.freeze({
  files: ['Dateien', ['files'], ['files:read']],
  deck: ['Deck (Boards und Karten)', ['deck'], ['deck:read']],
  mindmap: ['Mindmaps einschließlich Dateizugriff', ['mindmap','files'], ['files:read']],
  calendar: ['Kalender und Termine', ['calendar'], ['calendar:read']],
  notes: ['Notizen', ['notes'], ['notes:read']],
  tasks: ['Aufgaben', ['tasks'], ['tasks:read']],
  contacts: ['Adressbücher und Kontakte', ['contacts'], ['contacts:read']],
  tables: ['Tabellen', ['tables'], ['tables:read']],
  forms: ['Formularantworten', ['forms'], ['forms:read']],
  bookmarks: ['Lesezeichen', ['bookmarks'], ['bookmarks:read']],
  mail: ['E-Mails', ['communication'], ['mail:read']],
  talk: ['Talk', ['communication'], ['talk:read']],
  announcements: ['Mitteilungen', ['communication'], ['announcements:read']]
});
const sub = {sharing:'files',trash:'files',boardShares:'deck',deckTrash:'deck',
  contactBooks:'contacts',calendarManagement:'calendar',invitationReplies:'calendar',
  calendarInvitations:'calendar',mailDrafts:'mail'};
// Labels are separate from the permission map so they cannot affect group,
// scope or bit-mask ordering. Only the exact value "en" selects English.
const englishNames = Object.freeze({
  files:'Files', deck:'Deck (boards and cards)', mindmap:'Mind maps, including file access',
  calendar:'Calendars and events', notes:'Notes', tasks:'Tasks',
  contacts:'Address books and contacts', tables:'Tables', forms:'Form responses',
  bookmarks:'Bookmarks', mail:'Email', talk:'Talk', announcements:'Announcements'
});
class DialogFailure extends Error {}
class ReadGrantError extends Error {
  constructor(dialog, language) {
    const en=language==='en';
    super(dialog
      ? (en ? 'NovaSpace could not confirm the response to the read access request.'
            : 'NovaSpace konnte die Antwort auf die Lesefreigabe nicht bestätigen.')
      : (en ? 'NovaSpace could not verify the local profile, account and read permissions.'
            : 'NovaSpace konnte das lokale Profil, das Konto und die Lesefreigaben nicht bestätigen.'));
    this.name='ReadGrantError';
    this.code=dialog ? 'NS_READ_DIALOG' : 'NS_READ_PROFILE';
  }
}
function check(ok) { if (!ok) throw Error('NovaSpace konnte die lokalen Lesefreigaben nicht bestätigen.'); }
function areaFor(t) { if (Object.hasOwn(areas,t)) return t; check(Object.hasOwn(sub,t)); return sub[t]; }
function forExtra(n, catalog) {
  if (catalog.BASE_TOOLS.includes(n)) return [];
  if (catalog.MINDMAP_DECK.includes(n)) return ['mindmap','deck'];
  if (catalog.NOTES_TRASH.includes(n)) return ['notes','files'];
  const hit = Object.keys(catalog.TOPIC_TOOLS).find(k=>catalog.TOPIC_TOOLS[k].includes(n));
  return hit ? [areaFor(hit)] : null;
}
function plan(sel, catalog) {
  const extras = new Map(sel.extraTools.map(n=>[n,forExtra(n,catalog)]).filter(([n,a])=>a!==null));
  const needed = [...new Set([...sel.topics.map(areaFor), ...[...extras.values()].flat()])];
  return {needed, restrict(yes) {
    return {topics:sel.topics.filter(t=>yes.includes(areaFor(t))),
      extraTools:[...extras].filter(([,a])=>a.every(t=>yes.includes(t))).map(([n])=>n),
      excludedTools:sel.excludedTools};
  }};
}
function settings(user, instance, granted) {
  check(typeof user==='string' && user.length>0 && user.length<=128 && !/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(user));
  check(typeof instance==='string' && /^[a-f0-9]{24}$/.test(instance));
  check(Array.isArray(granted) && granted.every(a=>typeof a==='string' && Object.hasOwn(areas,a)));
  const ordered=Object.keys(areas).filter(a=>granted.includes(a));
  const groups=[...new Set(ordered.flatMap(a=>areas[a][1]))];
  const scopes=[...new Set(['calendar:read', ...ordered.flatMap(a=>areas[a][2])])];
  check(scopes.every(s=>s.endsWith(':read')));
  return {baseUrl:'https://novaspace.info',expectedUser:user,groups,scopes,ns619:{instance,granted:ordered}};
}
function plain(p, isDir=false) {
  const stat=fs.lstatSync(p);
  check(!stat.isSymbolicLink() && (isDir?stat.isDirectory():(stat.isFile() && stat.nlink===1)));
}
function small(p) {
  plain(p);const b=fs.readFileSync(p);check(b.length<262144);
  return JSON.parse(b.toString('utf8').replace(/^\uFEFF/,''));
}
function profileKey(home) {
  // LM Studio kann alte Chateinstellungen auf ein neu installiertes Plugin anwenden.
  // Nur eine neue Kerninstallation erzeugt eine neue, zufällige Kennung.
  try {
    const m=small(path.join(home,'.lmstudio','mcp.json')).mcpServers['nextcloud-novaspace'];
    check(m.args.length===2 && m.args[0]==='-u' && path.isAbsolute(m.args[1]) && path.basename(m.args[1])==='start_local.py');
    const root=path.dirname(m.args[1]);plain(root,true);
    const rec=small(path.join(root,'installation.json'));
    check(isDeepStrictEqual(rec.installedEntry,m) && typeof rec.topicInstance==='string' && /^[a-f0-9]{24}$/.test(rec.topicInstance));
    return rec.topicInstance;
  } catch {return 'unavailable';}
}
function verifyProfile(source,instance) {
  const {cwd,command,args}=source.parameters;
  check(path.isAbsolute(cwd) && args.length===2 && args[0]==='-u' && args[1]===path.join(cwd,'start_local.py'));
  plain(cwd,true);
  const rec=small(path.join(cwd,'installation.json'));
  check(rec.expectedUser===source.expectedUser && rec.topicInstance===instance && rec.version===REQUIRED_CORE_VERSION
    && rec.installedEntry.command===command && isDeepStrictEqual(rec.installedEntry.args,args));
  const filename=path.join(cwd,'local.json'), local=small(filename);
  check(isDeepStrictEqual(local, settings(rec.expectedUser,instance,local.ns619?.granted)));
  return {filename,local};
}
const pyBox = [
  'import ctypes,sys',
  'r=ctypes.windll.user32.MessageBoxW(None,sys.argv[1],sys.argv[2],0x10000|0x100|0x20|0x04)',
  'print({6:"YES",7:"NO"}.get(r,"ERROR"))'
].join('\n');
function ask(source, names, signal, language) {
  const python=source.parameters.command;
  check(process.platform==='win32' && path.isAbsolute(python) && path.basename(python).toLowerCase()==='python.exe');
  plain(python);
  check(crypto.createHash('sha256').update(fs.readFileSync(python)).digest('hex')==='31fe10b4ed82a2f960af0ef9931f46a4b84ff286f8b6ffd9dee098cf4f10f17f');
  const en=language==='en';
  const title=en ? 'NovaSpace · Read access' : 'NovaSpace · Lesefreigabe';
  const question=en
    ? 'May the connector read the following content for the account “'+source.expectedUser+'” on novaspace.info?'
    : 'Darf der Connector für das Konto „'+source.expectedUser+'“ auf novaspace.info diese Inhalte lesen?';
  const lines=names.map(n=>{
    const label=en ? englishNames[n] : areas[n][0];
    check(typeof label==='string' && label.length>0);
    return '• '+label;
  });
  const details=en
    ? 'Read access applies to this connection on this PC. It stays saved when you turn off a topic. Your chat settings determine which tools are offered. This grants no write access.\n\nYes = allow reading · No = keep existing permissions'
    : 'Die Lesefreigabe gilt für diesen Anschluss auf dem PC. Wenn du ein Thema ausschaltest, bleibt die Freigabe gespeichert. Im Chat bestimmen die Schalter, welche Werkzeuge angeboten werden. Du erteilst keine Schreibrechte.\n\nJa = Lesen erlauben · Nein = bisherige Rechte behalten';
  const message=[question,lines.join('\n'),details].join('\n\n');
  return new Promise((resolve,reject)=>{
    execFile(python,['-I','-c',pyBox,message,title],{cwd:source.parameters.cwd,windowsHide:true,signal,
      env:{SystemRoot:process.env.SystemRoot, WINDIR:process.env.WINDIR},timeout:120000,maxBuffer:512},
      (err,out,stderr)=>{
        if(err || stderr || !['YES','NO'].includes(out.trim()))return reject(Error('Lokale Rückfrage nicht bestätigt.'));
        resolve(out.trim()==='YES');
      });
  });
}
function commit(source,instance,prior,approved,signal) {
  signal.throwIfAborted();
  const file=path.join(source.parameters.cwd,'local.json');
  const lock=file+'.ns619.lock',tmp=file+'.'+crypto.randomBytes(12).toString('hex')+'.tmp';
  const guard=fs.openSync(lock,'wx',0o600);
  let created=false;
  try {
    const before=verifyProfile(source,instance).local;
    check(prior.every(k=>before.ns619.granted.includes(k)));
    const after=settings(source.expectedUser,instance,[...before.ns619.granted,...approved]);
    const fd=fs.openSync(tmp,'wx',0o600);created=true;
    try{fs.writeFileSync(fd,JSON.stringify(after,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
    check(isDeepStrictEqual(small(tmp),after) && isDeepStrictEqual(verifyProfile(source,instance).local,before));
    signal.throwIfAborted();
    fs.renameSync(tmp,file);created=false;
    check(isDeepStrictEqual(verifyProfile(source,instance).local,after));
    return after.ns619.granted;
  } finally {
    try{if(created)fs.unlinkSync(tmp);}finally{fs.closeSync(guard);fs.unlinkSync(lock);}
  }
}
// The same tools list can be requested by both the chat and the settings
// panel. Coalesce callers here, and coordinate separate hosts via a local
// directory published atomically before opening the native prompt.
// An owner marker can only suppress a question. It NEVER grants access.
const {setTimeout:delay}=require('node:timers/promises');
const {performance:clock}=require('node:perf_hooks');
const inFlight=new Map();
const order=Object.keys(areas);
const maskOf=names=>names.reduce((m,n)=>m|(1<<order.indexOf(n)),0);
function ownerAt(active) {
  try {
    plain(active,true);
    const entries=fs.readdirSync(active);
    if(!entries.length)return null; // owner between unlink and rmdir
    check(entries.length===1 && /^[a-f0-9]{24}-[1-9][0-9]{0,3}$/.test(entries[0]));
    return entries[0];
  } catch(e) { if(e.code==='ENOENT')return null; throw e; }
}
function retire(dir,owner) {
  // A stale cleaner can remove only the marker it actually observed.
  try { fs.unlinkSync(path.join(dir,owner)); }
  catch(e) { if(e.code==='ENOENT')return; throw e; }
  try { fs.rmdirSync(dir); }
  catch(e) { if(!['ENOENT','ENOTEMPTY','EEXIST'].includes(e.code))throw e; }
}
function reserve(active,owner) {
  const temp=active+'.'+owner;
  fs.mkdirSync(temp,{mode:0o700});
  let published=false;
  try {
    fs.writeFileSync(path.join(temp,owner),'',{flag:'wx',mode:0o600});
    try {
      // No replacement of a nonempty directory on either NTFS or POSIX.
      fs.renameSync(temp,active);
      published=true;
      return true;
    } catch(e) {
      if(['EEXIST','ENOTEMPTY','EPERM','EACCES','EBUSY'].includes(e.code))return false;
      throw e;
    }
  } finally { if(!published) retire(temp,owner); }
}
async function request(source,instance,needed,signal,language) {
  const active=path.join(source.parameters.cwd,'.ns619-dialog-'+instance);
  const started=clock.now();
  let handled=0;
  for(;;) {
    signal.throwIfAborted();
    const before=verifyProfile(source,instance).local.ns619.granted;
    const pending=needed.filter(k=>!before.includes(k)&&!(maskOf([k])&handled));
    if(!pending.length)return;
    check(clock.now()-started<125000);
    const owner=crypto.randomBytes(12).toString('hex')+'-'+maskOf(pending);
    if(reserve(active,owner)) {
      try {
        signal.throwIfAborted();
        const prior=verifyProfile(source,instance).local.ns619.granted;
        const missing=pending.filter(k=>!prior.includes(k));
        if(!missing.length)return;
        let ok;
        try { ok=await ask(source,missing,signal,language); }
        catch { throw new DialogFailure(); }
        signal.throwIfAborted();
        if(ok)commit(source,instance,prior,missing,signal);
        return;
      } finally { retire(active,owner); }
    }
    const current=ownerAt(active);
    if(!current) {
      // Windows cannot replace even an empty directory after a host crash.
      try {fs.rmdirSync(active);}
      catch(e){if(!['ENOENT','ENOTEMPTY','EEXIST'].includes(e.code))throw e;}
      await delay(20,null,{signal});continue;
    }
    let stamp;
    try { stamp=fs.lstatSync(path.join(active,current)); }
    catch(e){if(e.code!=='ENOENT')throw e;}
    if(stamp) {
      check(stamp.isFile() && !stamp.isSymbolicLink() && stamp.nlink===1);
      // The Windows prompt times out after 120 seconds. Never reuse a stale
      // answer. After a crashed host only a new explicit 'yes' can add rights.
      if(Date.now()-stamp.mtimeMs>150000) {retire(active,current);continue;}
    }
    while(ownerAt(active)===current) {
      check(clock.now()-started<125000);
      await delay(45,null,{signal});
    }
    // A concurrent 'no' or failed prompt must not be followed by the same
    // question. Any distinct, still missing topics get their own question.
    handled|=Number(current.split('-')[1]);
  }
}
function share(source,instance,missing,signal,language) {
  // The first caller determines the prompt language. A language change alone
  // must never start another prompt for the same pending permissions.
  const key=JSON.stringify([source.parameters.cwd,source.expectedUser,instance,maskOf(missing)]);
  let batch=inFlight.get(key);
  if(!batch) {
    const ctl=new AbortController();
    batch={ctl,count:0,done:false};
    inFlight.set(key,batch);
    batch.work=request(source,instance,missing,ctl.signal,language).finally(()=>{
      batch.done=true;
      if(inFlight.get(key)===batch)inFlight.delete(key);
    });
  }
  batch.count++;
  return new Promise((resolve,reject)=>{
    let closed=false;
    function finish(fn,value) {
      if(closed)return;
      closed=true;
      signal.removeEventListener('abort',cancel);
      if(--batch.count===0 && !batch.done) {
        batch.ctl.abort();
      }
      fn(value);
    }
    function cancel(){finish(reject,signal.reason);}
    batch.work.then(()=>finish(resolve),e=>finish(reject,e));
    signal.addEventListener('abort',cancel,{once:true});
    if(signal.aborted)cancel();
  });
}
async function authorize(source, instance, sel, catalog, signal, language='de') {
  try {
    signal.throwIfAborted();
    const {needed,restrict}=plan(sel,catalog);
    const before=verifyProfile(source,instance).local.ns619.granted;
    const missing=needed.filter(k=>!before.includes(k));
    if(!missing.length)return restrict(before);
    await share(source,instance,missing,signal,language);
    signal.throwIfAborted();
    // Recheck identity + stored grants per caller. Never share tool selections.
    return restrict(verifyProfile(source,instance).local.ns619.granted);
  } catch (error) {
    signal.throwIfAborted();
    // Never pass paths, raw process errors or account values out of the module.
    // Localize per caller even when the failed prompt was shared.
    throw new ReadGrantError(error instanceof DialogFailure,language);
  }
}
module.exports={profileKey,authorize,ReadGrantError,REQUIRED_CORE_VERSION};
