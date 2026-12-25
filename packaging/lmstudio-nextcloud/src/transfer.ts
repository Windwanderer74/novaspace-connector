// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { createHash, randomBytes } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import { pipeline } from "node:stream/promises";
import { once } from "node:events";
import type { Client } from "@modelcontextprotocol/client";
import { feedback, denial } from "./feedback";
import type { StartupLanguage } from "./startup";
import { openBrowser } from "./setup";

const maximum = 50 * 1024 * 1024;
const hash = (v:string|Buffer) => createHash("sha256").update(v).digest("hex");
// Embed only the selected static UI strings. Account, path and origin arrive via /info.
function transferPage(language: StartupLanguage) {
  const lang = language === "en" ? "en" : "de";
  const {dialog, denied} = feedback(lang);
  const html = (s:string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const script = JSON.stringify({dialog, denied}).replaceAll("<", "\\u003c");
  return String.raw`
<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(dialog.title)}</title>
<style>
*{box-sizing:border-box}body{background:#f1f6f7;color:#152f42;font:16px/1.5 system-ui;margin:0;padding:16px}
main{background:white;margin:6vh auto;padding:clamp(18px,5vw,36px);max-width:560px;border:1px solid #d5e0e5;border-radius:20px}
b{color:#08685e}h1{font-size:25px}p,code{overflow-wrap:anywhere;white-space:pre-wrap}
code{display:block;font:16px/1.5 monospace;padding:14px;background:#eef6f5;border-radius:10px}
button,input{font:inherit;margin:12px 4px 0 0;max-width:100%}button{padding:10px 16px;border:0;border-radius:10px;background:#08685e;color:white;cursor:pointer}
#cancel{background:#e2eeed;color:#085e54}button:disabled{opacity:.55}
</style><main><b>NovaSpace · Nextcloud</b><h1 id="title">${html(dialog.heading)}</h1>
<p id="info"></p><code id="path"></code><p id="note">${html(dialog.checking)}</p>
<input type="file" id="file" hidden aria-label="${html(dialog.fileLabel)}">
<div><button id="submit" disabled>${html(dialog.confirm)}</button><button id="cancel" disabled>${html(dialog.cancel)}</button></div>
<p role="status" id="status"></p></main>
<script>
const {dialog:text, denied}=${script};
const $=id=>document.getElementById(id);
const token=location.hash.slice(1);history.replaceState(null,"","/");
const post=(path,body)=>fetch(path,{method:"POST",headers:{Authorization:"Bearer "+token},body});
function end(msg){$("status").textContent=msg;$("submit").disabled=$("cancel").disabled=$("file").disabled=true;}
const failure=()=>end(text.failure);
(async()=>{
 const r=await post("/info");if(!r.ok)throw Error();
 const i=await r.json();
 $("info").textContent=i.cloud+" · "+i.actor;
 $("path").textContent=i.path;
 $("title").textContent=i.upload?text.upload:text.download;
 $("note").textContent=i.upload?text.uploadHint:text.downloadHint;
 $("file").hidden=!i.upload;
 $("submit").textContent=i.upload?text.startUpload:text.startDownload;
 $("submit").disabled=i.upload;
 $("file").onchange=()=>{
   const f=$("file").files[0];
   $("submit").disabled=!f||!f.size||f.size>52428800;
   $("status").textContent=$("submit").disabled?text.invalidSize:"";
 };
 $("cancel").disabled=false;
 $("cancel").onclick=async()=>{
   end("");
   try{
     const response=await post("/cancel");
     if(response.status!==204)throw Error();
     end(text.cancelled);
   }catch{failure();}
 };
 $("submit").onclick=async()=>{
   const f=$("file").files[0];
   end(text.sending);
   try{
     const response=await post("/go",i.upload?f:undefined);
     if(response.status===409){
       const reason=await response.text();
       end(Object.hasOwn(denied,reason)?denied[reason]:text.failure);
       return;
     }
     if(response.status!==(i.upload?204:200))throw Error();
     if(!i.upload){
       const a=document.createElement("a");a.href=URL.createObjectURL(await response.blob());
       a.download=i.path.split("/").pop();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
     }
     end(i.upload?text.uploaded:text.delivered);
   }catch{failure();}
 };
})().catch(failure);
</script></html>`;
}

async function readFile(req:IncomingMessage) {
  const size=Number(req.headers["content-length"]);
  if (!Number.isSafeInteger(size) || size<1 || size>maximum) throw new Error();
  const chunks:Buffer[]=[];
  let total=0;
  for await (const part of req) {
    if ((total+=part.length)>size) throw new Error();
    chunks.push(part);
  }
  if (total!==size) throw new Error();
  return Buffer.concat(chunks);
}

type Answer = Record<string,unknown>;
let active = false;

// Only a human picks the local bytes. A model can supply a cloud path, never a local path.
// The single-use browser page sees neither the MCP ticket nor the account password.
export async function transferFile(client:Client, name:string, args:Answer, cloud:string, actor:string,
  parent:AbortSignal, language:StartupLanguage, launch=openBrowser):Promise<Answer> {
  const text=feedback(language);
  const upload=name==="files_prepare_upload", path=args.path;
  const cancelled={ok:false, retryable:false, message:text.cancelled};
  const failure={ok:false, retryable:false, message:text.unconfirmed};
  if (active || parent.aborted || typeof path!=="string" || !path.startsWith("/") || path.endsWith("/") ||
      /[\x00-\x1f\\\u202a-\u202e\u2066-\u2069]/.test(path) || path.slice(1).split("/").some(v=>!v||v==="."||v==="..")) return cancelled;
  const target=new URL(cloud);
  if (target.protocol!=="https:" && !["127.0.0.1","[::1]"].includes(target.hostname)) return cancelled;
  const key=randomBytes(32).toString("hex");
  const signal=AbortSignal.any([parent,AbortSignal.timeout(240000)]);
  let origin="", consumed=false;
  let finish!:(data:Answer)=>void;
  const done=new Promise<Answer>(resolve=>{finish=resolve;});
  const abort=()=>finish(consumed?failure:cancelled);
  const srv=createServer({requestTimeout:30000,headersTimeout:8000},async(req,res)=>{
    res.setHeader("Cache-Control","no-store");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","no-referrer");
    res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    if (!origin || "http://"+req.headers.host!==origin) { res.writeHead(403).end();return; }
    if (req.url==="/ready" && req.method==="HEAD") {
      res.writeHead(204,{"X-NovaSpace-Instance":hash(key)}).end();return;
    }
    if (req.url==="/" && req.method==="GET") {
      res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(transferPage(language));return;
    }
    if (req.method!=="POST" || req.headers.origin!==origin || req.headers.authorization!=="Bearer "+key || consumed) {
      res.writeHead(403).end();return;
    }
    if (req.url==="/info") {
      res.writeHead(200,{"Content-Type":"application/json"}).end(JSON.stringify({upload,path,actor,cloud}));return;
    }
    if (req.url==="/cancel") { consumed=true;res.writeHead(204).end(()=>finish(cancelled));return; }
    if (req.url!=="/go") {res.writeHead(404).end();return;}
    consumed=true;
    try {
      const file=upload?await readFile(req):undefined;
      const mimeType=path.toLowerCase().endsWith(".pdf")?"application/pdf":req.headers["content-type"]||"application/octet-stream";
      const sha256=file?hash(file):undefined;
      const input=file?{path,size:file.length,sha256,mimeType}:args;
      const reply=await client.callTool({name,arguments:input},{signal,timeout:60000});
      const data=reply.structuredContent as Answer;
      if (reply.isError) {
        const message=denial(text,data?.outcome);
        if (!message || typeof data?.outcome!=="string") throw new Error();
        // The browser looks up this allowed code locally. Never pass on the remote message.
        res.writeHead(409,{"Content-Type":"text/plain; charset=utf-8"})
          .end(data.outcome,()=>finish({...failure,message}));
        return;
      }
      if (data?.account!==actor || data.path!==path) throw new Error();
      const ticket=(upload?data.transfer:data.workspaceDownload) as Answer;
      const url=cloud+"/novaspace-transfer/files-"+(upload?"upload":"download");
      if (ticket?.url!==url || typeof ticket.authorization!=="string" ||
          !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(ticket.authorization)) throw new Error();
      const headers:Record<string,string>={Authorization:ticket.authorization};
      if (file) {
        if (data.size!==file.length || data.sha256!==sha256 || data.mimeType!==mimeType || data.overwrite!==false) throw new Error();
        Object.assign(headers,{"User-Agent":"NOVAFORGE-FileTransfer/1.0","Content-Type":mimeType,Accept:"application/json"});
      } else if (data.fileId!==args.fileId || data.etag!==args.etag) throw new Error();
      signal.throwIfAborted();
      const response=await fetch(url,{signal,headers,method:file?"PUT":"GET",body:file,redirect:"error",credentials:"omit"});
      if (response.status!==200 || !response.body) {await response.body?.cancel();throw new Error();}
      if (file) {
        const verified=await response.json() as Answer;
        if (verified.account!==actor || verified.path!==path || verified.verified!==true ||
            verified.uploadCompleted!==true || verified.overwrite!==false || verified.sha256!==sha256 ||
            verified.size!==file.length || !/^[0-9]+$/.test(String(verified.fileId)) || typeof verified.etag!=="string") throw new Error();
        res.writeHead(204).end(()=>finish({ok:true,verified:true,path,fileId:verified.fileId,etag:verified.etag,size:file.length,sha256}));
      } else {
        res.writeHead(200,{"Content-Type":"application/octet-stream"});
        await pipeline(response.body,res,{signal});
        finish({ok:true,path,deliveredToBrowser:true,savedLocally:"unconfirmed"});
      }
    } catch {
      if (!res.headersSent) res.writeHead(409).end(()=>finish(failure));
      else {res.destroy();finish(failure);}
    }
  });
  active=true;
  try {
    srv.listen(0,"127.0.0.1");
    await once(srv,"listening",{signal});
    const addr=srv.address();
    if (!addr || typeof addr==="string") throw new Error();
    origin="http://127.0.0.1:"+addr.port;
    signal.addEventListener("abort",abort,{once:true});
    signal.throwIfAborted();
    await launch(origin+"/#"+key,signal);
    return await done;
  } finally {
    signal.removeEventListener("abort",abort);
    srv.close();
    srv.closeAllConnections();
    active=false;
  }
}
