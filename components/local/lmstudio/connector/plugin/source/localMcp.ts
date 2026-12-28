import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {rawFunctionTool,type Tool} from '@lmstudio/sdk';
import {Client} from '@modelcontextprotocol/client';
import {StdioClientTransport,type StdioServerParameters} from '@modelcontextprotocol/client/stdio';
import {selectTools,type Selection} from './selection';
import {connectorVersion, requiredCore, sessionStatus, withStatus} from './status';
import {calendarMeetingModelSchema,calendarMeetingNativeArguments} from './calendarMeetingInput';
import {ReadReferences,ReadReferenceError,readReferenceModelSchema,readReferenceDescription} from './readReferences';
import {CardEdits,CardEditError,cardEditModelSchema,cardEditDescription} from './cardEdits';
import {NameSelectionError,nameSelectionSchema,nameSelectionDescription,nameSelectionArguments,nameSelectionResult} from './nameSelection';
import {CardPositionError,cardPositionSchema,cardPositionDescription,resolveCardPosition} from './cardPosition';

const { TextPassages, passageTool } = require('./textPassages.cjs');

export interface SourceSettings {parameters:StdioServerParameters;expectedUser:string;coreVersion?:string}
export interface LocalSession {tools:Tool[];[Symbol.dispose]():void}

const json=(path:string)=>JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''));
export function loadSourceSettings(home=homedir(),platform=process.platform,language:'de'|'en'='de'):SourceSettings {
  if(platform!=='win32')throw new Error(language==='en'?'This connector requires the verified Windows launcher.':'Dieser Connector verwendet den bestätigten Windows-Startweg.');
  const config=json(join(home,'.lmstudio','mcp.json'));
  const entry=config?.mcpServers?.['nextcloud-novaspace'];
  if(!entry||typeof entry.command!=='string'||!Array.isArray(entry.args)||entry.args.some((a:unknown)=>typeof a!=='string'))throw new Error(language==='en'?'The verified MCP launch configuration is missing.':'Bestätigter MCP-Startweg fehlt.');
  const scripts=entry.args.filter((a:string)=>a.endsWith('start_local.py'));
  if(scripts.length!==1)throw new Error(language==='en'?'Unexpected MCP launch configuration.':'Unerwarteter MCP-Startweg.');
  const root=dirname(resolve(scripts[0]));
  const receipt=json(join(root,'installation.json')),local=json(join(root,'local.json'));
  if(receipt.version!==requiredCore||JSON.stringify(receipt.installedEntry)!==JSON.stringify(entry)||
    !local.expectedUser||local.expectedUser!==receipt.expectedUser||local.baseUrl!=='https://novaspace.info')throw new Error(language==='en'?'The MCP installation or linked account does not match.':'MCP-Installation oder Kontozuordnung weicht ab.');
  const hashes=json(join(root,'SHA256SUMS.json'));
  for(const file of ['start_local.py','dist/nextcloud-local.cjs']){
    if(typeof hashes[file]!=='string'||createHash('sha256').update(readFileSync(join(root,file))).digest('hex')!==hashes[file])throw new Error(language==='en'?'The local MCP program files have changed.':'Vorhandener MCP-Programmstand wurde verändert.');
  }
  // Never pass LM Studio's plugin identity/passkey, API tokens or inherited
  // Nextcloud secrets into this child. Its existing launcher obtains DPAPI data.
  return {expectedUser:local.expectedUser,coreVersion:receipt.version,parameters:{command:entry.command,args:entry.args,
    cwd:root,env:{PYTHONUTF8:'1',NC_MCP_TALK_SEND:'false'},stderr:'ignore',maxBufferSize:16*1024*1024}};
}

export async function connectLocalMcp(source:SourceSettings,selection:Selection,signal:AbortSignal,presentImage?:(result:Record<string,any>,signal:AbortSignal)=>Promise<Record<string,any>>,presentResult?:(name:string,result:Record<string,any>)=>Record<string,any>|string,language:'de'|'en'='de'):Promise<LocalSession> {
  signal.throwIfAborted();
  const client=new Client({name:'novaspace-connector',version:connectorVersion});
  const transport=new StdioClientTransport(source.parameters);
  const references=new ReadReferences(source.expectedUser);
  const cardEdits=new CardEdits(source.expectedUser);
  const passages = new TextPassages(source.expectedUser);
  let closed=false;
  const close=()=>{
    if(closed)return;closed=true;passages.clear();references.clear();cardEdits.clear();signal.removeEventListener('abort',close);
    void client.close().catch(()=>{});
  };
  signal.addEventListener('abort',close,{once:true});
  try {
    await client.connect(transport,{signal,timeout:45000});
    const listed=await client.listTools({}, {signal,timeout:45000});
    const selected=selectTools(listed.tools,selection);
    const allowed=new Set(selected.map(tool=>tool.name));
    const editEnabled = allowed.has('files_read_text') && allowed.has('files_update_text') && !allowed.has('files_replace_text');
    const account=await client.callTool({name:'nextcloud_account',arguments:{}},{signal,timeout:45000});
    let identity:any=account.structuredContent;
    if(!identity?.uid){
      const block=account.content.find(c=>c.type==='text');
      if(block?.type==='text')identity=JSON.parse(block.text);
    }
    if(account.isError||identity?.uid!==source.expectedUser)throw new Error(language==='en'?'MCP account verification failed.':'MCP-Kontoprüfung fehlgeschlagen.');
    signal.throwIfAborted();
    // After filtering, approval and the account handshake. No extra reads for the status.
    const offered = [...allowed];
    if (editEnabled) offered.push('files_replace_text');
    const status = sessionStatus(language, source.coreVersion, offered);
    const raw = (def:Parameters<typeof rawFunctionTool>[0]) => rawFunctionTool(withStatus(def, status, language));
    const tools=selected.map(definition=>raw({name:definition.name,description:cardPositionDescription(definition.name,nameSelectionDescription(definition.name,cardEditDescription(definition.name,readReferenceDescription(definition.name,(definition.description??'') + (editEnabled && definition.name === 'files_update_text' ? ' Für einzelne Absätze und Textzeilen files_replace_text verwenden.' : ''))))),
      parametersJsonSchema:cardPositionSchema(definition.name,nameSelectionSchema(definition.name,cardEditModelSchema(definition.name,readReferenceModelSchema(definition.name,calendarMeetingModelSchema(definition.name,definition.inputSchema))))),
      implementation:async(args,ctx)=>{
        if(closed)throw new Error(language==='en'?'The local tool session has ended.':'Lokale Werkzeug-Sitzung ist beendet.');
        ctx.signal.throwIfAborted();
        cardEdits.forgetRead(definition.name,args);
        let nativeArgs;
        try {nativeArgs=nameSelectionArguments(definition.name,references.nativeArguments(definition.name,cardEdits.nativeArguments(definition.name,calendarMeetingNativeArguments(definition.name,definition.inputSchema,args))));}
        catch(error){
          if(!(error instanceof ReadReferenceError)&&!(error instanceof CardEditError)&&!(error instanceof NameSelectionError))throw error;
          const data={code:error instanceof NameSelectionError?'name_selection_required':error instanceof CardEditError?'card_read_reference_required':'read_reference_required',message:error.message};
          return {isError:true,structuredContent:data,content:[{type:'text' as const,text:JSON.stringify(data)}]};
        }
        try{
          let position:Record<string,any>|undefined;
          if(definition.name==='deck_read_card'){
            if(!allowed.has('deck_list_cards'))throw new CardPositionError('Aktuelle Kartenauswahl benötigt das ebenfalls ausgewählte Werkzeug deck_list_cards. Keine ausgeschlossenen Werkzeuge aufgerufen.');
            const resolved=await resolveCardPosition(args,async(selection,remainingMs)=>client.callTool({name:'deck_list_cards',arguments:selection},{signal:ctx.signal,timeout:remainingMs}));
            if('error' in resolved)return resolved.error;
            nativeArgs=resolved.nativeArgs;position=resolved.proof;
          }
          if (editEnabled && definition.name === 'files_update_text') {
            const recovered = await passages.recoverHtmlUpdate(nativeArgs, (name:string, data:Record<string,unknown>) =>
              client.callTool({name, arguments:data}, {signal:ctx.signal, timeout:60000}));
            if (recovered) return recovered;
          }
          const result=await client.callTool({name:definition.name,arguments:nativeArgs},{signal:ctx.signal,timeout:60000});
          const checked=nameSelectionResult(definition.name,args,result,source.expectedUser);
          const observed=references.observe(definition.name,nativeArgs,checked,args);
          const response=await cardEdits.observe(definition.name,nativeArgs,observed,async path=>{
            if(!allowed.has('mindmap_read'))return {isError:true,content:[]};
            return client.callTool({name:'mindmap_read',arguments:{path}},{signal:ctx.signal,timeout:60000});
          });
          const positioned=position&&!response.isError?{...response,structuredContent:{...response.structuredContent,cardPosition:position},content:[...response.content,{type:'text' as const,text:JSON.stringify({cardPosition:position})}]}:response;
          const presented=definition.name==='files_read_image'&&presentImage&&!positioned.isError?await presentImage(positioned,ctx.signal):positioned;
          // Preserve full native results for the internal observers above.
          // Only the final model-facing return removes proven duplicate copies.
          if (editEnabled && definition.name === 'files_read_text' && typeof nativeArgs.path === 'string') {
            return passages.observe(nativeArgs.path, presented);
          }
          return presentResult?presentResult(definition.name,presented):presented;
        }
        catch(error){
          if(error instanceof CardPositionError){const data={code:'card_position_unconfirmed',message:error.message};return {isError:true,structuredContent:data,content:[{type:'text' as const,text:JSON.stringify(data)}]};}
          if(error instanceof NameSelectionError){const data={code:'name_selection_required',message:error.message};return {isError:true,structuredContent:data,content:[{type:'text' as const,text:JSON.stringify(data)}]};}
          throw new Error(language==='en'?'The local MCP call was not confirmed. Check the current state before retrying any changes.':'Lokaler MCP-Aufruf nicht bestätigt. Bei Änderungen zuerst den tatsächlichen Objektstand prüfen.');
        }
      }}));
    if (editEnabled) {
      tools.push(raw(passageTool(passages, (name:string, data:Record<string,unknown>, ctx:{signal:AbortSignal}) => {
        if (closed) throw new Error(language==='en'?'The local tool session has ended.':'Lokale Werkzeug-Sitzung ist beendet.');
        ctx.signal.throwIfAborted();
        return client.callTool({name, arguments:data},{signal:ctx.signal, timeout:60000});
      })));
    }
    return {tools,[Symbol.dispose]:close};
  }catch{
    close();await transport.close().catch(()=>{});
    throw new Error(language==='en'?'The local MCP connection did not start. Check the Windows launcher, the linked account and access to novaspace.info.':'Lokaler MCP-Zugang nicht gestartet. Bestätigten Startweg, eigene Kontokennung und Erreichbarkeit von novaspace.info prüfen.');
  }
}
