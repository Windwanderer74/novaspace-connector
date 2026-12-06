// SPDX-License-Identifier: AGPL-3.0-or-later
import { nextcloudIdentity } from './nextcloud-read';
import { planningJson, planningVersion } from './planning-json';
import * as z from 'zod/v4';
type NativeRecord=Record<string,unknown>;
export type PlanningBoard=NativeRecord & {id:number;permissions?:Record<string,unknown> | null};
type PlanningStack=NativeRecord & {id?:unknown;boardId?:unknown;cards?:unknown;title?:unknown};
type PlanningCard=NativeRecord & {id:number;stackId:number;description:string | null;order?:number | null};
type PlanningLabel={id?:unknown;title:string;color?:string | null};
type PlanningIdentity={uid?:unknown;primaryKey?:unknown};
type PlanningAssignee=PlanningIdentity & {participant?:PlanningIdentity | string | null};
type PlanningRelation=PlanningAssignee & {id?:unknown};
const root='/index.php/apps/deck/api/v1.0';
const request=async(path:string,method='GET',body?:unknown):Promise<unknown>=>(await planningJson(root+path,method,body)).data;
function object(x:unknown):NativeRecord { if (!x || typeof x!=='object' || Array.isArray(x)) throw new Error('Ungültige Deck-Antwort.'); return x as NativeRecord; }
function array<T>(x:unknown):T[] { if(!Array.isArray(x)||x.length>5000)throw new Error('Deck-Auswahl zu groß oder ungültig.');return x as T[]; }
const assignedUid=(u:PlanningAssignee)=>typeof u.participant==='string'?u.participant:(u.participant?.uid??u.participant?.primaryKey??u.uid??u.primaryKey);
const boardPath=(id:number)=>`/boards/${id}`;
export async function readPlanningBoard(boardId:number) {
  const board=object(await request(boardPath(boardId))) as PlanningBoard;
  if(board.id!==boardId||board.deletedAt)throw new Error('Board nicht verfügbar.');
  return {board,version:await planningVersion(Object.fromEntries(['id','title','color','archived','deletedAt','permissions','labels','users','acl'].map(k=>[k,board[k]??null])))};
}
export async function readPlanningCard(boardId:number,stackId:number,cardId:number) {
  const {version:boardVersion}=await readPlanningBoard(boardId);
  const stacks=array<PlanningStack>(await request(`${boardPath(boardId)}/stacks`));
  if(!stacks.some(s=>s.id===stackId&&!s.deletedAt&&s.boardId===boardId))throw new Error('Liste gehört nicht zum gewählten Board.');
  const card=object(await request(`${boardPath(boardId)}/stacks/${stackId}/cards/${cardId}`)) as PlanningCard;
  if(card.id!==cardId||card.stackId!==stackId||card.deletedAt)throw new Error('Karte nicht verfügbar oder inzwischen verschoben.');
  return {card,version:await planningVersion(card),boardVersion};
}
export async function listPlanningCards(a:{boardId:number;archive:'active'|'archived'|'all';query?:string;status:'all'|'open'|'done';labelId?:number;assignee?:string;dueFilter?:'all'|'dated'|'undated';dueStart?:string;dueEnd?:string;limit:number;offset:number;expectedSnapshot?:string}) {
  const dueFilter=a.dueFilter??'all';if(!['all','dated','undated'].includes(dueFilter))throw Error('Unbekannter Terminfilter.');
  const bound=(value:string|undefined)=>{if(value===undefined)return null;if(!z.iso.datetime({offset:true,precision:0}).safeParse(value).success||!Number.isFinite(Date.parse(value)))throw Error('Termingrenze benötigt einen gültigen ISO-Zeitpunkt mit Sekunden und Offset.');return Date.parse(value);};
  const from=bound(a.dueStart),until=bound(a.dueEnd),hasRange=from!==null||until!==null;
  if(from!==null&&until!==null&&from>=until||dueFilter==='undated'&&hasRange)throw Error('Terminbereich leer oder widersprüchlich zu ohne Termin.');
  await readPlanningBoard(a.boardId);
  const base=boardPath(a.boardId);
  const active=a.archive==='archived'?[]:array<PlanningStack>(await request(`${base}/stacks`));
  const archived=a.archive==='active'?[]:array<PlanningStack>(await request(`${base}/stacks/archived`));
  // Native archived-stack responses omit assignments. Do not silently report no matches.
  if(a.assignee&&a.archive!=='active')throw new Error('Zuständigkeitsfilter im Archiv nicht verfügbar. Archiv ohne diesen Filter lesen und einzelne Karten prüfen.');
  const cards=new Map<number,PlanningCard & {stackTitle:unknown}>();
  for(const stack of [...active,...archived]) {
    if(stack.deletedAt)continue;
    if(stack.boardId!==a.boardId)throw new Error('Fremde Liste in Deck-Antwort.');
    for(const card of array<PlanningCard>(stack.cards??[])) {
      if(card.deletedAt)continue;
      if(card.stackId!==stack.id||!Number.isSafeInteger(card.id))throw new Error('Ungültige Kartenzuordnung.');
      if(a.archive==='active'&&card.archived||a.archive==='archived'&&!card.archived)continue;
      cards.set(card.id,{...card,stackTitle:stack.title});
      if(cards.size>5000)throw new Error('Board zu groß: mehr als 5000 Karten.');
    }
  }
  const all=[...cards.values()].sort((x,y)=>x.stackId-y.stackId||(x.order??0)-(y.order??0)||x.id-y.id);
  const dates=new Map<number,number|null>();
  if(dueFilter!=='all'||hasRange)for(const card of all){
    if(!Object.hasOwn(card,'duedate'))throw Error('Terminwert fehlt in der nativen Kartenauswahl; kein verlässlicher Terminfilter.');
    const value=card.duedate;if(value===null){dates.set(card.id,null);continue;}
    if(typeof value!=='string'||!z.iso.datetime({offset:true}).safeParse(value).success||!Number.isFinite(Date.parse(value)))throw Error('Unbekanntes natives Terminformat; nicht als ohne Termin behandeln.');dates.set(card.id,Date.parse(value));
  }
  const snapshot=await planningVersion({boardId:a.boardId,archive:a.archive,query:a.query??'',status:a.status,labelId:a.labelId??null,assignee:a.assignee??null,dueFilter,dueStart:from,dueEnd:until,cards:all});
  if((a.offset>0&&!a.expectedSnapshot)||(a.expectedSnapshot&&a.expectedSnapshot!==snapshot))throw new Error('Kartenauswahl verändert oder Seitennachweis fehlt. Bei Seite 1 beginnen.');
  const needle=(a.query??'').trim().toLocaleLowerCase('de');
  const filtered=all.filter(c=>{const due=dates.get(c.id),dateMatches=(dueFilter==='all'||dueFilter==='undated'&&due===null||dueFilter==='dated'&&due!==null)&&(from===null||typeof due==='number'&&due>=from)&&(until===null||typeof due==='number'&&due<until);return dateMatches&&(!needle||`${c.title}\n${c.description??''}`.toLocaleLowerCase('de').includes(needle)) && (a.status==='all'||(a.status==='done')===Boolean(c.done)) && (!a.labelId||array<Pick<PlanningLabel,'id'>>(c.labels??[]).some(l=>l.id===a.labelId)) && (!a.assignee||array<PlanningAssignee>(c.assignedUsers??[]).some(u=>assignedUid(u)===a.assignee));});
  return {boardId:a.boardId,archive:a.archive,dueFilter,dueStart:a.dueStart??null,dueEnd:a.dueEnd??null,snapshot,total:filtered.length,offset:a.offset,cards:filtered.slice(a.offset,a.offset+a.limit),nextOffset:a.offset+a.limit<filtered.length?a.offset+a.limit:null,consistency:'Mehrere native Lesezugriffe; kein atomarer Board-Snapshot. Snapshot bindet Filter und schützt Folgeseiten vor erkannten Änderungen. Terminbereich beginnt einschließlich dueStart und endet ausschließlich dueEnd; explizite Offsets, keine automatische lokale Tages-/Überfälligkeitsannahme.'};
}
async function account(expected:string) { if((await nextcloudIdentity()).uid!==expected)throw new Error('Kontowechsel: Änderung gestoppt.'); }
async function writable(board:PlanningBoard,permission:string) {
  if(board.archived||board.deletedAt||board.permissions?.[permission]!==true)throw new Error('Board archiviert oder native Berechtigung fehlt.');
}
export async function savePlanningLabel(a:{boardId:number;labelId?:number;title:string;color:string;expectedBoardVersion:string;expectedAccount:string}) {
  await account(a.expectedAccount);
  const before=await readPlanningBoard(a.boardId);await writable(before.board,'PERMISSION_MANAGE');
  if(before.version!==a.expectedBoardVersion)throw new Error('Board verändert: neu lesen.');
  const labels=array<PlanningLabel>(before.board.labels??[]);
  if(a.labelId&&!labels.some(l=>l.id===a.labelId))throw new Error('Label gehört nicht zum Board.');
  if(labels.some(l=>l.id!==a.labelId&&l.title.toLocaleLowerCase('de')===a.title.toLocaleLowerCase('de')))throw new Error('Labeltitel bereits vorhanden. Vorhandene ID verwenden.');
  await request(`${boardPath(a.boardId)}/labels${a.labelId?'/'+a.labelId:''}`,a.labelId?'PUT':'POST',{title:a.title,color:a.color});
  let after;try { after=await readPlanningBoard(a.boardId); }catch { return {outcome:'unknown',boardId:a.boardId,note:'Labeländerung gesendet; Rücklesen fehlgeschlagen. Nicht automatisch wiederholen.'}; }
  const label=array<PlanningLabel>(after.board.labels??[]).find(l=>a.labelId?l.id===a.labelId:l.title===a.title);
  return {outcome:label?.title===a.title&&label?.color?.toUpperCase()===a.color.toUpperCase()?'verified':'unknown',label:label??null,boardVersion:after.version,atomic:false,note:'Native Deck-API bietet hier keine atomare Versionsbedingung. Bei unknown nicht automatisch wiederholen.'};
}
export async function setPlanningCardRelation(a:{boardId:number;stackId:number;cardId:number;expectedVersion:string;expectedBoardVersion:string;expectedAccount:string;present:boolean;labelId?:number;userId?:string}) {
  await account(a.expectedAccount);
  const {board,version}=await readPlanningBoard(a.boardId);await writable(board,'PERMISSION_EDIT');
  const before=await readPlanningCard(a.boardId,a.stackId,a.cardId);
  if(version!==a.expectedBoardVersion||before.boardVersion!==version||before.version!==a.expectedVersion)throw new Error('Board oder Karte verändert: neu lesen.');
  if(before.card.archived)throw new Error('Archivierte Karte zuerst bewusst wieder aktivieren.');
  const label=a.labelId!==undefined;
  if(label&&!array<Pick<PlanningLabel,'id'>>(board.labels??[]).some(l=>l.id===a.labelId))throw new Error('Label gehört nicht zum Board.');
  const uid=assignedUid;
  if(!label&&!array<PlanningIdentity>(board.users??[]).some(u=>(u.uid??u.primaryKey)===a.userId))throw new Error('Benutzer ist kein bestätigtes Board-Mitglied.');
  const field=label?'labels':'assignedUsers',key=(x:PlanningRelation)=>label?x.id:uid(x),target=label?a.labelId:a.userId;
  const previous=array<PlanningRelation>(before.card[field]??[]).map(key);
  if(previous.includes(target)===a.present)return {outcome:'unchanged',...before,atomic:false};
  await request(`${boardPath(a.boardId)}/stacks/${a.stackId}/cards/${a.cardId}/${label?(a.present?'assignLabel':'removeLabel'):(a.present?'assignUser':'unassignUser')}`,'PUT',label?{labelId:a.labelId}:{userId:a.userId});
  let after;try { after=await readPlanningCard(a.boardId,a.stackId,a.cardId); }catch { return {outcome:'unknown',cardId:a.cardId,note:'Zuordnung gesendet; Rücklesen fehlgeschlagen. Nicht automatisch wiederholen.'}; }
  const expected=a.present?[...previous,target]:previous.filter(x=>x!==target);
  const actual=array<PlanningRelation>(after.card[field]??[]).map(key);
  const stable=(c:PlanningCard)=>Object.fromEntries(['title','description','duedate','done','archived','stackId'].map(k=>[k,c[k]??null]));
  const verified=JSON.stringify([...expected].sort())===JSON.stringify([...actual].sort())&&JSON.stringify(stable(before.card))===JSON.stringify(stable(after.card));
  return {outcome:verified?'verified':'unknown',...after,atomic:false,note:'Deck-Zuordnungen sind nicht atomar versionsbedingt. Native Benachrichtigungen bei Zuständigkeiten sind möglich. Bei unknown nicht automatisch wiederholen.'};
}
