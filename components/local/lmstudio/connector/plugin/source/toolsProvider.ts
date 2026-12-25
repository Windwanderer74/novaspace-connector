// SPDX-License-Identifier: AGPL-3.0-or-later
import {type Tool, type ToolsProviderController} from '@lmstudio/sdk';
import {configSchematics,globalFields,nsInstance,nsKey,nsRead} from './config';
import {MAIN_TOPICS,EXTENSIONS,selectedNames,BASE_TOOLS,TOPIC_TOOLS,MINDMAP_DECK,NOTES_TRASH,type Selection} from './selection';
import {loadSourceSettings,connectLocalMcp,type LocalSession} from './localMcp';
import {presentOriginalImage} from './imageDisplay';
import {modelResult} from './modelResult';

type Language='de'|'en';
type OpenSession=(selection:Required<Selection>,signal:AbortSignal,language:Language)=>Promise<LocalSession>;
export const imagePresenter=(ctl:Pick<ToolsProviderController,'getWorkingDirectory'>)=>(result:Record<string,any>,signal:AbortSignal)=>presentOriginalImage(result,()=>ctl.getWorkingDirectory(),signal);
const messages={
  de:{
    invalid:'Themenauswahl ungültig. Prüfe die Themen und die Namen der zusätzlichen und ausgeschlossenen Werkzeuge.',
    startup:'NovaSpace konnte die Sitzung nicht starten. Prüfe den lokalen Anschluss nextcloud-novaspace, das zugeordnete Konto und die Verbindung zu novaspace.info.',
    stopped:'Die Werkzeug-Sitzung wurde beendet.',
  },
  en:{
    invalid:'Invalid selection. Check your topics and the names of added and excluded tools.',
    startup:'NovaSpace could not start the session. Check the local nextcloud-novaspace connection, the linked account and access to novaspace.info.',
    stopped:'The tool session has ended.',
  },
} as const;
function readLanguage(ctl:ToolsProviderController):Language {
  try { return ctl.getGlobalPluginConfig?.(globalFields).get('language')==='en'?'en':'de'; }
  catch { return 'de'; }
}
export async function provideSelectedTools(ctl:ToolsProviderController,open:OpenSession):Promise<Tool[]> {
  const language=readLanguage(ctl), message=messages[language], signal=ctl.abortSignal;
  if(signal.aborted)throw new Error(message.stopped);
  let selection:Required<Selection>, requested:Set<string>;
  try {
    const config=ctl.getPluginConfig(configSchematics);
    selection={
      topics:[...MAIN_TOPICS,...EXTENSIONS].filter(t=>config.get(nsKey(t))),
      extraTools:config.get(nsKey('extraTools')),excludedTools:config.get(nsKey('excludedTools')),
    };
    requested=selectedNames(selection);
  } catch { throw new Error(signal.aborted?message.stopped:message.invalid); }
  if(signal.aborted)throw new Error(message.stopped);
  // R3a does not open a channel when the chat has selected nothing.
  if(!requested.size||(!selection.topics.length&&!selection.extraTools.length))return [];
  let session:LocalSession|undefined;
  let disposed=false;
  const dispose=()=>{
    if(disposed)return;
    disposed=true;
    signal.removeEventListener('abort',dispose);
    session?.[Symbol.dispose]();
  };
  signal.addEventListener('abort',dispose,{once:true});
  try {
    const opened=await open(selection,signal,language);
    session=opened;
    if(disposed||signal.aborted){
      if(disposed)opened[Symbol.dispose]();
      else dispose();
      throw new Error(message.stopped);
    }
    return opened.tools;
  } catch (error) {
    dispose();
    if(signal.aborted)throw new Error(message.stopped);
    // Construct fresh, fixed messages. Never echo paths, tokens or raw exceptions.
    if(error instanceof nsRead.ReadGrantError) {
      throw new nsRead.ReadGrantError((error as {code:string}).code==='NS_READ_DIALOG',language);
    }
    throw new Error(message.startup);
  }
}
export async function toolsProvider(ctl:ToolsProviderController):Promise<Tool[]> {
  return provideSelectedTools(ctl,async(selection,signal,language)=>{
    const source=loadSourceSettings(undefined,undefined,language);
    const approved:Required<Selection>=await nsRead.authorize(source,nsInstance,selection,
      {BASE_TOOLS,TOPIC_TOOLS,MINDMAP_DECK,NOTES_TRASH},signal,language);
    signal.throwIfAborted();
    if(!approved.topics.length&&!approved.extraTools.length)return {tools:[],[Symbol.dispose]() {}};
    return connectLocalMcp(source,approved,signal,imagePresenter(ctl),modelResult,language);
  });
}
