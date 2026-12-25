// SPDX-License-Identifier: AGPL-3.0-or-later
import {isDeepStrictEqual} from 'node:util';
type Json=Record<string,any>;
const record=(v:unknown):v is Json=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const id=/^[1-9][0-9]{0,19}$/;
export const NAME_SELECTION_VERSION='NS_NAME_SELECTION_0129';
export class NameSelectionError extends Error {}
const fail=(message:string):never=>{throw new NameSelectionError(message);};
const isName=(name:string,args:Json)=>name==='files_search'&&(args.mode===undefined||args.mode==='name');

/** Name-mode expectedFileId is an explicit post-search identity constraint.
 * It is NOT forwarded to native status/RAG parameters, never an ID-only lookup.
 * Every other mode and every scope/folder/query is kept exactly as requested.
 */
export function nameSelectionSchema(name:string,schema:Json):Json {
  if(name!=='files_search')return schema;
  return {...schema,properties:{...schema.properties,expectedFileId:{type:'string',pattern:'^[1-9][0-9]{0,19}$',description:'Bei mode=name optional: ausdrücklich gewählte Datei-ID. Der Connector filtert das tatsächliche Namenssuchergebnis auf diese ID; query bleibt nötig. Bei file_status gilt der native Statusmodus. Nicht bei content/rag_status/rag_pilot verwenden.'}}};
}
export function nameSelectionDescription(name:string,text:string):string {
  if(name!=='files_search')return text;
  return 'Für eine Dateinamensuche mode=name und query=Dateiname angeben. Eine ausdrücklich vorgegebene Datei-ID darf als expectedFileId mitgegeben werden: Der Connector prüft sie am wirklichen Suchtreffer, ohne RAG aufzurufen. fileRef des passenden Treffers für mindmap_read übernehmen. '+text;
}
export function nameSelectionArguments(name:string,args:Json):Json {
  if(!isName(name,args)||args.expectedFileId===undefined)return args;
  if(typeof args.expectedFileId!=='string'||!id.test(args.expectedFileId)||typeof args.query!=='string'||!args.query.trim())fail('Namenssuche mit expectedFileId benötigt einen Dateinamen in query und eine gültige ausdrücklich gewählte Datei-ID.');
  // Keep source, folder, recursive and limit verbatim. Native scope and invalid
  // source/mode combinations remain native decisions, never silently removed.
  const {expectedFileId,...native}=args;
  return native;
}
export function nameSelectionResult(name:string,requested:Json,result:Json,expectedUser:string):Json {
  if(!isName(name,requested)||requested.expectedFileId===undefined||result.isError)return result;
  const data=result.structuredContent;
  if(!record(data)||data.account!==expectedUser||data.searchMode!=='literal_name_fragment'||!Array.isArray(data.entries)||typeof data.hasMore!=='boolean')fail('Namenssuchergebnis oder handelndes Konto nicht bestätigt. Keine Dateireferenz ausgegeben.');
  if(data.entries.some((e:unknown)=>!record(e)||typeof e.fileId!=='string'||!id.test(e.fileId)))fail('Dateiidentität im Namenssuchergebnis fehlt. Keine Dateireferenz ausgegeben.');
  // Do not lose independent content/metadata or leave an unfiltered text copy.
  if(!Array.isArray(result.content)||result.content.length!==1||result.content[0]?.type!=='text')fail('Format des Namenssuchergebnisses nicht bestätigt.');
  let parsed:unknown;
  try{parsed=JSON.parse(result.content[0].text);}catch{fail('Text des Namenssuchergebnisses nicht bestätigt.');}
  if(!isDeepStrictEqual(parsed,data))fail('Struktur und Text des Namenssuchergebnisses weichen ab.');
  const entries=data.entries.filter((e:Json)=>e.fileId===requested.expectedFileId);
  const filtered={...data,entries,identitySelection:{expectedFileId:requested.expectedFileId,matched:entries.length,hasMore:data.hasMore,note:'Nur tatsächlich zurückgegebene Treffer dieser ausdrücklich gewählten Datei-ID. hasMore bleibt erhalten; ein fehlender Treffer beweist bei begrenzter Suche keine Abwesenheit. Keine zusätzliche Suche, Freigabe oder RAG-Abfrage.'}};
  return {...result,structuredContent:filtered,content:[{type:'text',text:JSON.stringify(filtered)}]};
}
