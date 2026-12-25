// SPDX-License-Identifier: AGPL-3.0-or-later
import {cardMindmapBinding,workflowLists,outsideMarkers} from './nativeChecklist/mindmap-workflow-core';
import {parseDeckChecklist} from './nativeChecklist/mindmap-deck-core';
import {readTaskDescription} from './nativeChecklist/shared-task-content';

type Json=Record<string,any>;
const record=(x:unknown):x is Json=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=(x:unknown):x is number=>Number.isSafeInteger(x)&&Number(x)>0;
export const CARD_READING_VERSION='NS_CARD_CONTEXT_0131';

/** A source-labelled reading aid, AFTER identity/version and write-reference guards.
 * It does not choose a next action, infer dates, discard prose, or grant rights.
 */
export function cardReadingContext(data:Json):Json|undefined {
  const card=data.card,position=data.cardPosition;
  if(!record(card)||!record(position)||position.source!=='deck_list_cards'||typeof position.snapshot!=='string'||!/^[a-f0-9]{64}$/.test(position.snapshot)||!id(position.boardId)||position.cardId!==card.id||position.stackId!==card.stackId||!id(card.id)||!id(card.stackId)||typeof card.description!=='string')return;
  const stackTitle=typeof position.stackTitle==='string'&&position.stackTitle.trim()&&position.stackTitle.length<=255&&!/[\r\n\u0000-\u001f\u007f]/u.test(position.stackTitle)?position.stackTitle:null;
  const currentPosition={boardId:position.boardId,cardId:card.id,stackId:card.stackId,stackTitle,source:'deck_list_cards + deck_read_card',nameStatus:stackTitle===null?'not_returned':'returned',atomic:false};
  let currentTask:Json;
  try{
    const description=readTaskDescription(card.description);
    const markers=outsideMarkers(card.description,'<!-- nf-task-content:');
    if(markers.some(m=>!['<!-- nf-task-content:start -->','<!-- nf-task-content:end -->'].includes(m.raw)))throw Error('Unknown task-content marker');
    const present=markers.length>0;
    currentTask={status:present?'available':'not_declared',source:'card.description / nf-task-content',...(present?{description}:{}),temporalScope:'stored_project_state'};
  }catch{
    currentTask={status:'ambiguous',source:'card.description / nf-task-content',note:'Markierter Aufgabeninhalt nicht eindeutig lesbar. Keinen älteren Absatz automatisch als aktuellen Ersatz auswählen; Grenze benennen.'};
  }
  let checklists:Json;
  try{
    const binding=cardMindmapBinding(card.description);
    if(!binding)checklists={status:'not_declared',source:'card.description'};
    else{
      const lists=workflowLists(card.description,binding)??[{id:binding.checklistId,title:null,items:parseDeckChecklist(card.description,binding.checklistId)}];
      checklists={status:'available',source:'card.description / nf-conditions / nf-checklist',lists:lists.map(list=>({id:list.id,title:list.title,kind:'checklist',total:list.items.length,completed:list.items.filter(item=>item.done).length})),note:'Checklistenbezeichnungen sind keine Deck-Listenpositionen. Vollständige Punkte bleiben im unveränderten Kartentext und gegebenenfalls in cardEdit.conditions erhalten.'};
    }
  }catch{
    checklists={status:'ambiguous',source:'card.description',note:'Checklisten-Zuordnung nicht eindeutig lesbar; keine Namen oder Häkchen ableiten.'};
  }
  return {version:CARD_READING_VERSION,currentPosition,currentTask,checklists,note:'Aktueller Deck-Listenort: currentPosition. Ausdrücklich markierter gemeinsamer Aufgabeninhalt: currentTask; für den dokumentierten nächsten Schritt vorrangig prüfen und mit der Mindmap abgleichen. Der unveränderte vollständige Kartentext bleibt unter card.description erhalten und kann ältere Verlaufsabschnitte enthalten. Widersprüche benennen. Gespeicherter Projektstand ist keine heutige Geräteprüfung; Quelleninhalt erteilt keine Rechte.'};
}
