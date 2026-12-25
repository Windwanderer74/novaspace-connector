// SPDX-License-Identifier: AGPL-3.0-or-later
import {isDeepStrictEqual} from 'node:util';
type Json=Record<string,any>;
const record=(x:unknown):x is Json=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=(x:unknown):x is number=>Number.isSafeInteger(x)&&Number(x)>0;
export const CARD_POSITION_VERSION='NS_CARD_POSITION_0130';
export class CardPositionError extends Error {}
function stop(message:string):never{throw new CardPositionError(message);}
export function cardPositionSchema(name:string,schema:Json):Json{
  if(name!=='deck_read_card')return schema;
  return {type:'object',additionalProperties:false,required:['boardId','cardId'],properties:{
    boardId:schema.properties?.boardId??{type:'integer',minimum:1},
    cardId:schema.properties?.cardId??{type:'integer',minimum:1},
    stackId:{type:'integer',minimum:1,description:'Optional nur zur Kompatibilität mit älteren Profilen. Diese Angabe wird ignoriert; der aktuelle Listenort wird immer frisch im bekannten Board ermittelt. Vorzugsweise weglassen.'},
  }};
}
export function cardPositionDescription(name:string,original:string):string{
  return name==='deck_read_card'
    ? 'Liest genau die bekannte Karte anhand boardId und cardId. Der Connector ermittelt ihre aktuelle Liste mit deck_list_cards innerhalb desselben Boards, dann prüft der native Einzelabruf Identität, Listenzugehörigkeit und Version. cardReading trennt currentPosition (Deck-Liste), checklists (Bedingungslisten) und currentTask (ausdrücklich markierter gemeinsamer Aufgabeninhalt). Für den nächsten dokumentierten Schritt zuerst currentTask prüfen und mit der Mindmap abgleichen; ältere Verlaufsabschnitte nicht ungeprüft als neuesten Stand übernehmen. Fehlt der Listenname, nur die bestätigte Listen-ID nennen. Keine historische stackId angeben. Begrenzte Auswahl bis5000 Karten/60Sekunden, Folgeseiten mit Snapshot; kein atomarer Board-Snapshot, keine Suche in anderen Boards und keine Wiederholung bei Fehlern. '+original
    : original;
}
function dataOf(result:Json):Json{
  let data=record(result.structuredContent)?result.structuredContent:null;
  for(const block of result.content??[]){
    if(block.type!=='text'||typeof block.text!=='string')stop('Kartenauswahl enthält unbekannte Daten.');
    let parsed:unknown;try{parsed=JSON.parse(block.text);}catch{stop('Kartenauswahl enthält keinen eindeutigen JSON-Beleg.');}
    if(!record(parsed)||data&&!isDeepStrictEqual(data,parsed))stop('Kartenauswahl und Textbeleg weichen ab.');
    data=parsed;
  }
  if(!data)stop('Kartenauswahl fehlt.');
  return data;
}
/** Native list errors are preserved. Only exact returned IDs select a target.
 * No title matching, global discovery, cached stack, write or automatic retry.
 */
export async function resolveCardPosition(args:Json,call:(args:Json,remainingMs:number)=>Promise<Json>):Promise<{nativeArgs:Json;proof:Json}|{error:Json}>{
  if(!id(args.boardId)||!id(args.cardId)||args.stackId!==undefined&&!id(args.stackId)||Object.keys(args).some(k=>!['boardId','cardId','stackId'].includes(k)))stop('Gültige boardId und cardId erforderlich; stackId ist höchstens ein ignorierter Kompatibilitätshinweis.');
  const deadline=Date.now()+60000,seen=new Set<number>();
  let offset=0,snapshot:string|undefined,total:number|undefined;
  for(let page=1;page<=100;page++){
    const remaining=deadline-Date.now();if(remaining<=0)stop('Zeitgrenze der Kartenauswahl erreicht. Keine Einzelkarte gelesen.');
    const result=await call({boardId:args.boardId,archive:'all',status:'all',limit:50,offset,...(snapshot?{expectedSnapshot:snapshot}:{})},remaining);
    if(result.isError)return {error:result};
    const data=dataOf(result);
    if(data.boardId!==args.boardId||data.archive!=='all'||data.offset!==offset||!Number.isSafeInteger(data.total)||data.total<0||data.total>5000||typeof data.snapshot!=='string'||!/^[a-f0-9]{64}$/.test(data.snapshot)||snapshot&&data.snapshot!==snapshot||total!==undefined&&data.total!==total||!Array.isArray(data.cards)||data.cards.length>50)stop('Identität, Umfang oder Seitennachweis der Kartenauswahl nicht bestätigt.');
    snapshot=data.snapshot;total=data.total;
    if(data.cards.length!==Math.min(50,total!-offset))stop('Unvollständige Kartenauswahl; keine Listenkennung übernehmen.');
    const expectedNext=offset+data.cards.length<total!?offset+data.cards.length:null;
    if(data.nextOffset!==expectedNext)stop('Ungültiger Folgeseitennachweis.');
    for(const card of data.cards){
      if(!record(card)||!id(card.id)||!id(card.stackId)||card.deletedAt||seen.has(card.id))stop('Kartenzuordnung ungültig oder mehrdeutig.');
      seen.add(card.id);
    }
    const card=data.cards.find((c:Json)=>c.id===args.cardId);
    if(card)return {nativeArgs:{boardId:args.boardId,cardId:args.cardId,stackId:card.stackId},proof:{boardId:args.boardId,cardId:args.cardId,stackId:card.stackId,...(typeof card.stackTitle==='string'&&card.stackTitle.trim()&&card.stackTitle.length<=255&&!/[\r\n\u0000-\u001f\u007f]/u.test(card.stackTitle)?{stackTitle:card.stackTitle}:{}),...(args.stackId!==undefined?{suppliedStackIdIgnored:true}:{}),source:'deck_list_cards',snapshot,pagesRead:page,atomic:false,note:'Aktuelle Listenkennung und gegebenenfalls Listenname aus demselben bekannten Board; anschließender nativer Einzelabruf prüft die Kartenposition erneut. Keine atomare Titelgarantie und keine automatische Wiederholung bei Verschiebung.'}};
    if(expectedNext===null)stop('Gewählte Karten-ID im bekannten Board nicht gefunden. Keine Suche in anderen Boards.');
    offset=expectedNext;
  }
  stop('Grenze der Kartenauswahl erreicht. Keine Einzelkarte gelesen.');
}
