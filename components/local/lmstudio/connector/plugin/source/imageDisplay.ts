import {createHash,randomBytes} from 'node:crypto';
import {open,readFile,realpath,stat,unlink} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';

type Json=Record<string,any>;
const extensions:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/gif':'gif','image/webp':'webp'};
const maxBytes=10*1024*1024;
class DisplayError extends Error {}
const fail=(code:string):never=>{throw new DisplayError(code);};

/** Present an already authorized, version-verified native original. No fetching,
 * model analysis or conversion. The SDK chat working directory owns its lifetime.
 */
export async function presentOriginalImage(result:Json,workingDirectory:()=>string,signal:AbortSignal):Promise<Json>{
  if(result.isError)return result;
  let created:string|undefined;
  try{
    signal.throwIfAborted();
    const metadata=result.structuredContent;
    const images=Array.isArray(result.content)?result.content.filter((c:Json)=>c.type==='image'):[];
    if(!metadata||metadata.versionVerified!==true||metadata.resized!==false||images.length!==1)fail('unverified_original');
    const image=images[0],extension=extensions[image.mimeType];
    if(!extension||image.mimeType!==metadata.mimeType||!Number.isSafeInteger(metadata.size)||metadata.size<1||metadata.size>maxBytes||typeof image.data!=='string'||image.data.length>4*Math.ceil(maxBytes/3)||!/^[a-f0-9]{64}$/.test(metadata.sha256??''))fail('invalid_image_metadata');
    const bytes=Buffer.from(image.data,'base64');
    if(bytes.length!==metadata.size||bytes.toString('base64')!==image.data||createHash('sha256').update(bytes).digest('hex')!==metadata.sha256)fail('image_integrity_failed');
    let directory='';
    try{directory=workingDirectory();}catch{fail('working_directory_unavailable');}
    if(!directory||!isAbsolute(directory))fail('working_directory_unavailable');
    const root=await realpath(directory);
    if(!(await stat(root)).isDirectory())fail('working_directory_unavailable');
    signal.throwIfAborted();
    // No source filename enters the local path or Markdown. Exclusive creation
    // prevents overwrites and existing symlink traversal at the target name.
    const fileName='novaspace-image-'+metadata.sha256.slice(0,16)+'-'+randomBytes(8).toString('hex')+'.'+extension;
    const destination=join(root,fileName);
    const handle=await open(destination,'wx',0o600);
    created=destination;
    try{await handle.writeFile(bytes,{signal});}finally{await handle.close();}
    signal.throwIfAborted();
    const saved=await readFile(destination,{signal});
    if(saved.length!==bytes.length||createHash('sha256').update(saved).digest('hex')!==metadata.sha256)fail('local_image_verification_failed');
    signal.throwIfAborted();
    const markdown='![NovaSpace Originalbild]('+fileName+')';
    const presentation={status:'ready',markdown,fileName,sha256:metadata.sha256,size:bytes.length,localCopyVerified:true,graphicalDisplayVerified:false};
    return {...result,structuredContent:{...metadata,presentation},content:[...result.content,{type:'text',text:'Für die Bildanzeige diesen Bildverweis unverändert in einer eigenen Antwortzeile ausgeben, außerhalb eines Codeblocks:\n'+markdown+'\nOriginaldatei im lokalen Chat-Arbeitsordner geprüft. Die sichtbare Darstellung durch den Client ist dadurch noch nicht bestätigt.'}]};
  }catch(error){
    if(created)await unlink(created).catch(()=>{});
    const reason=signal.aborted?'aborted':error instanceof DisplayError?error.message:'local_image_write_failed';
    const presentation={status:'unavailable',reason,localCopyVerified:false,graphicalDisplayVerified:false};
    return {...result,structuredContent:{...(result.structuredContent??{}),presentation},content:[{type:'text',text:JSON.stringify({presentation,note:'Keine lokale Bildanzeige vorbereitet. Den nativen Bildabruf nicht automatisch wiederholen.'})}]};
  }
}
