// SPDX-License-Identifier: AGPL-3.0-or-later
import {createHash,randomBytes} from 'node:crypto';
import {cardMindmapBinding,workflowItems,type CardMindmapBinding} from './nativeChecklist/mindmap-workflow-core';
import {locateNode,validateMindmap} from './nativeChecklist/mindmap-core';

type Json=Record<string,any>;
type CardTarget={boardId:number;stackId:number;cardId:number};
type Snapshot=CardTarget&{version:string;description:string;binding:CardMindmapBinding|null;mapEtag?:string;conditions:Condition[]};
type Condition={number:number;id:string;text:string;done:boolean;listId?:string};
const record=(value:unknown):value is Json=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const strongEtag=/^"[^"\x00-\x20\x7f]+"$/;
const integer=(value:unknown):value is number=>Number.isSafeInteger(value)&&Number(value)>0;
const patchFields=new Set(['title','description','taskDescription','syncTaskContent','duedate','done','archived']);
const modelFields=new Set(['cardRef','conditionChanges','appendText',...patchFields]);
const readData=(result:Json):Json|null=>{
  if(record(result.structuredContent))return result.structuredContent;
  try{const value=JSON.parse(result.content?.find((block:Json)=>block.type==='text')?.text??'');return record(value)?value:null;}catch{return null;}
};
function versionOf(value:any):string {
  const stable=(x:any):any=>Array.isArray(x)?x.map(stable):record(x)?Object.fromEntries(Object.keys(x).sort().map(key=>[key,stable(x[key])])):x;
  return createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');
}
export class CardEditError extends Error {}
function issue(message:string):never{throw new CardEditError(message);}
const refError=(message:string)=>({isError:true,structuredContent:{code:'card_read_reference_required',message},content:[{type:'text',text:JSON.stringify({code:'card_read_reference_required',message})}]});

export function cardEditModelSchema(name:string,schema:Json):Json {
  if(name!=='update_card')return schema;
  return {type:'object',additionalProperties:false,required:['cardRef'],properties:{
    cardRef:{type:'string',minLength:1,maxLength:100,description:'Unveränderte cardRef aus deck_read_card in dieser Werkzeug-Sitzung.'},
    ...Object.fromEntries(Object.entries(schema.properties??{}).filter(([key])=>patchFields.has(key))),
    conditionChanges:{type:'array',minItems:1,maxItems:100,description:'Nur die bewusst gewählten Bedingungen umschalten. number stammt aus cardEdit.conditions der frischen Lesung; andere Punkte bleiben unverändert.',items:{type:'object',additionalProperties:false,required:['number','done'],properties:{number:{type:'integer',minimum:1,maximum:1000},done:{type:'boolean'}}}},
    appendText:{type:'string',minLength:1,maxLength:16000,description:'Bewusst beauftragten Text am Ende ergänzen, etwa einen Quellenlink. Nicht die vorhandene Beschreibung abschreiben. Nicht zusammen mit description oder taskDescription.'},
  }};
}
export function cardEditDescription(name:string,original:string):string {
  if(name==='deck_read_card')return original+' Liefert die aktuelle Karte mit Versionsnachweis. Eine zusätzliche cardRef für update_card entsteht nur bei vollständig bestätigten Bearbeitungsnachweisen. Bei ausdrücklicher Mindmapbindung wird diese zusätzlich nativ gelesen und ihre Identität/Version bestätigt. Ist nur dieser Zusatznachweis nicht verfügbar, bleibt die gültig gelesene Karte lesbar, mit cardEditUnavailable und ohne bearbeitbare Referenz. Keine Änderung.';
  if(name!=='update_card')return original;
  return 'Ändert genau die mit cardRef aus frischem deck_read_card gewählte Karte. Für einzelne Häkchen conditionChanges mit der gelesenen number und done verwenden; die ganze Beschreibung nicht abschreiben. appendText ergänzt ausdrücklich beauftragte Prosa oder einen Link. Titel, Termin, Erledigtstatus und Archivstatus nur bei Auftrag angeben. Nicht benötigte Felder weglassen. Keine IDs, Pfade oder Versionswerte ergänzen: Diese kommen unverändert aus dem gewählten Karten- und gegebenenfalls Mindmap-Lesebeleg. Native Rechte, Versions-/Konfliktprüfung, Mindmap-If-Match und Rücklesen bleiben wirksam. Die Referenz wird vor dem Schreibaufruf verbraucht. Bei Fehler oder unklarem Ergebnis zuerst dieselbe Karte frisch lesen; keine automatische Wiederholung. Bei mindmap.pending ist Deck bereits gespeichert: nur den Abgleich fortsetzen. description ersetzt weiterhin die gesamte Beschreibung und darf nicht mit conditionChanges, appendText oder taskDescription kombiniert werden. taskDescription und syncTaskContent benötigen die bestätigte Mindmapbindung. Kein Hintergrundabgleich; Deck hat keine atomare Versionsbedingung.';
}

/** Change only the checkbox character in the selected registered row. All
 * other bytes, including CRLF, prose, IDs, labels and fenced examples survive.
 * Recognition uses the exact retained native workflow parsers, not fuzzy text.
 */
export function patchConditions(description:string,binding:CardMindmapBinding,changes:Json[]):string {
  const items=workflowItems(description,binding),wanted=new Map<string,boolean>();
  if(!Array.isArray(changes)||!changes.length||changes.length>100)issue('Eine bis hundert ausdrücklich gewählte Bedingungen erforderlich.');
  for(const change of changes){
    if(!record(change)||Object.keys(change).length!==2||!integer(change.number)||typeof change.done!=='boolean')issue('Bedingung benötigt genau number und done.');
    const item=items[change.number-1];
    if(!item||wanted.has(item.id))issue('Bedingungsnummer fehlt oder wurde mehrfach angegeben. Neu lesen; keine Änderung.');
    wanted.set(item.id,change.done);
  }
  const listIds=new Set(items.map(item=>item.listId??binding.checklistId));
  const found=new Set<string>();
  let active:string|null=null,fence:{char:string;size:number}|null=null;
  const output=description.replace(/([^\r\n]*)(\r\n|\r|\n|$)/g,(whole,line:string,ending:string)=>{
    if(!whole)return whole;
    const code=/^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if(fence){if(code&&code[1][0]===fence.char&&code[1].length>=fence.size&&!code[2].trim())fence=null;return whole;}
    if(code){fence={char:code[1][0],size:code[1].length};return whole;}
    const start=/^<!-- nf-checklist:([a-zA-Z0-9_-]{1,64}):start -->$/.exec(line.trim());
    if(start&&listIds.has(start[1])){active=start[1];return whole;}
    if(!active)return whole;
    const end=`<!-- nf-checklist:${active}:end -->`;
    if(line.trim()===end){active=null;return whole;}
    // The native editor can join the closing marker to its final checkbox.
    const joined=line.trimEnd().endsWith(end);
    const row=joined?line.slice(0,line.lastIndexOf(end)).trimEnd():line;
    const match=/^( {0,3}[-*+] \[)([ xX])(\] .+?\s+<!-- nf-task:([a-zA-Z0-9_-]{1,64}) -->\s*)$/.exec(row);
    if(joined)active=null;
    if(!match||!wanted.has(match[4]))return whole;
    if(found.has(match[4]))issue('Bedingungskennung ist nicht eindeutig. Keine Änderung.');
    found.add(match[4]);
    return line.slice(0,match[1].length)+(wanted.get(match[4])?'x':' ')+line.slice(match[1].length+1)+ending;
  });
  if(found.size!==wanted.size)issue('Gewählte Bedingungszeile nicht eindeutig gefunden. Keine Änderung.');
  const after=workflowItems(output,binding);
  if(JSON.stringify(after)!==JSON.stringify(items.map(item=>wanted.has(item.id)?{...item,done:wanted.get(item.id)}:item)))issue('Unerwartete Änderung der Bedingungsliste. Keine Änderung.');
  return output;
}

/** In-memory read snapshots. A reference grants no access. No automatic version
 * refresh at write time and no automatic retry of any native mutation.
 */
export class CardEdits {
  private readonly snapshots=new Map<string,Snapshot>();
  constructor(private readonly expectedUser:string){}
  clear():void{this.snapshots.clear();}
  private forget(target:CardTarget):void{for(const [ref,snapshot] of this.snapshots)if(snapshot.cardId===target.cardId)this.snapshots.delete(ref);}
  forgetRead(name:string,args:Json):void{if(name==='deck_read_card')this.forget(args as CardTarget);}
  async observe(name:string,args:Json,result:Json,readMap:(path:string)=>Promise<Json>):Promise<Json>{
    if(name!=='deck_read_card')return result;
    this.forget(args as CardTarget);
    if(result.isError)return result;
    let readable=false;
    try{
      const data=readData(result),card=data?.card;
      if(!data||!record(card)||!integer(args.boardId)||!integer(args.stackId)||!integer(args.cardId)||card.id!==args.cardId||card.stackId!==args.stackId||card.deletedAt||typeof data.version!=='string'||!/^[a-f0-9]{64}$/.test(data.version)||versionOf(card)!==data.version)issue('Kartenidentität oder Versionsnachweis nicht bestätigt. Keine bearbeitbare Lesereferenz.');
      const description=card.description??'';
      if(typeof description!=='string'||Buffer.byteLength(description,'utf8')>131072)issue('Kartenbeschreibung nicht vollständig innerhalb von 128 KiB gelesen.');
      const binding=cardMindmapBinding(description);
      // A failed associated-map/edit proof cannot undo a complete, identity-
      // and version-checked card read. It still must never issue a write ref.
      readable=true;
      let mapEtag:string|undefined,mapProof:Json|undefined,conditions:Condition[]=[];
      if(binding){
        const mapResult=await readMap(binding.path),map=readData(mapResult);
        if(mapResult.isError||!map||map.account!==this.expectedUser||map.path!==binding.path||map.fileId!==binding.fileId||map.type!=='file'||map.format!=='kityminder-json'||map.versionVerified!==true||typeof map.etag!=='string'||!strongEtag.test(map.etag))issue('Die ausdrücklich gebundene Mindmap konnte nicht mit passender Identität und Version gelesen werden. Keine bearbeitbare Kartenreferenz.');
        validateMindmap(map.mindmap);
        const state=locateNode(map.mindmap,binding.nodeId).node.data.nfDeckSync as Json|undefined;
        if(!state||state.version!==1||state.boardId!==args.boardId||state.cardId!==args.cardId||state.checklistId!==binding.checklistId)issue('Die gelesene Mindmap bestätigt diese Kartenzuordnung nicht.');
        mapEtag=map.etag;
        mapProof={account:map.account,path:map.path,fileId:map.fileId,etag:map.etag,versionVerified:true,nodeId:binding.nodeId};
        conditions=workflowItems(description,binding).map((item,index)=>({number:index+1,...item}));
      }
      const ref='card-'+randomBytes(16).toString('hex');
      this.snapshots.set(ref,{boardId:args.boardId,stackId:args.stackId,cardId:args.cardId,version:data.version,description,binding,mapEtag,conditions});
      while(this.snapshots.size>16)this.snapshots.delete(this.snapshots.keys().next().value!);
      const cardEdit={cardRef:ref,conditions,...(mapProof?{boundMindmap:mapProof}:{}),note:'Sitzungsgebundener Lesebeleg für genau diese Karte und die gelesene gebundene Mindmap. Kein Zugriffsrecht; native Versionsprüfung bleibt erforderlich. Schreibversuch verbraucht die Referenz.'};
      return {...result,structuredContent:{...data,cardEdit},content:[...(result.content??[]),{type:'text',text:JSON.stringify({cardEdit})}]};
    }catch(error){
      const message=error instanceof CardEditError?error.message:'Zusätzlicher Karten-/Mindmap-Lesebeleg nicht bestätigt. Keine bearbeitbare Kartenreferenz.';
      if(readable){
        const cardEditUnavailable={code:'card_edit_proof_unavailable',message,readOnly:true,note:'Die Karte selbst wurde mit Identität und Version gelesen. Keine cardRef ausgegeben; ein Schreibversuch bleibt gesperrt. Der aktuelle Zustand der gebundenen Mindmap ist durch diese Kartenlesung nicht bestätigt.'};
        return {...result,structuredContent:{...readData(result),cardEditUnavailable},content:[...(result.content??[]),{type:'text',text:JSON.stringify({cardEditUnavailable})}]};
      }
      const failure=refError(message);
      return {...result,isError:true,structuredContent:{...readData(result),...failure.structuredContent},content:[...(result.content??[]),...failure.content]};
    }
  }
  nativeArguments(name:string,args:Json):Json{
    if(name!=='update_card')return args;
    const snapshot=typeof args.cardRef==='string'?this.snapshots.get(args.cardRef):undefined;
    if(!snapshot||Object.keys(args).some(key=>!modelFields.has(key)))issue('Keine passende aktuelle cardRef. Genau die gewählte Karte mit deck_read_card frisch lesen und cardRef unverändert übernehmen. Keine zusätzlichen IDs/Versionswerte. Kein Schreibaufruf ausgeführt.');
    const {cardRef,conditionChanges,appendText,...patch}=args;
    if(patch.description!==undefined&&(conditionChanges!==undefined||appendText!==undefined||patch.taskDescription!==undefined)||patch.taskDescription!==undefined&&(conditionChanges!==undefined||appendText!==undefined))issue('Vollständige Beschreibung, gemeinsame Aufgabenbeschreibung und kurze Text-/Bedingungsänderung getrennt beauftragen.');
    if(!snapshot.binding&&(conditionChanges!==undefined||patch.taskDescription!==undefined||patch.syncTaskContent!==undefined))issue('Bedingungen und gemeinsame Aufgabeninhalte benötigen eine bestätigte Mindmapbindung.');
    if(appendText!==undefined&&(typeof appendText!=='string'||!appendText.trim()||appendText.length>16000||appendText.includes('\0')))issue('appendText benötigt ausdrücklich gewählten Text bis 16000 Zeichen.');
    if(!Object.values(patch).some(value=>value!==undefined)&&conditionChanges===undefined&&appendText===undefined)issue('Mindestens eine ausdrücklich beauftragte Änderung erforderlich.');
    if(conditionChanges!==undefined||appendText!==undefined){
      let description=conditionChanges===undefined?snapshot.description:patchConditions(snapshot.description,snapshot.binding!,conditionChanges);
      if(appendText!==undefined){const newline=description.includes('\r\n')?'\r\n':'\n';description+=newline+newline+appendText;}
      if(Buffer.byteLength(description,'utf8')>131072)issue('Die neue Kartenbeschreibung überschreitet 128 KiB. Keine Änderung.');
      patch.description=description;
    }
    // Consume all references for this card before the native call, including
    // calls that are denied, conflict, time out, or leave only the map pending.
    this.forget(snapshot);
    return {...patch,boardId:snapshot.boardId,stackId:snapshot.stackId,cardId:snapshot.cardId,expectedVersion:snapshot.version,...(snapshot.mapEtag?{expectedMapEtag:snapshot.mapEtag}:{})};
  }
}
