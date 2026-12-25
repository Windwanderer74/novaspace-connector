// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {tmpdir} = require("node:os");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const {read,catalogue} = require("./i18n-fixture.cjs");
const source = read("src/setup.generated.ts");
const bundle = JSON.parse(source.slice(source.indexOf(" = ")+3,-2));
test("Local source and embedded helper serve the same translated page, error codes and old DE text", {timeout:15000},async t=>{
  const home=fs.mkdtempSync(path.join(tmpdir(),"ns697-"));
  const file=path.join(home,"helper.cjs");
  const children=[];
  t.after(()=>{
    for(const child of children)if(child.exitCode===null)child.kill();
    fs.rmSync(home,{force:true,recursive:true});
  });
  fs.writeFileSync(file,bundle);
  let page;
  for (const script of [path.join(__dirname,"../setup/entry.cjs"),file]) {
    const child=spawn(process.execPath,[script,"--serve"],{env:{HOME:home,PATH:process.env.PATH}});
    children.push(child);
    const [chunk]=await once(child.stdout,"data");
    const [origin,token]=chunk.toString().trim().split("/#");
    assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
    const html=await (await fetch(origin)).text();
    assert.equal(html,read("setup/view.html").replace("/* i18n */{}",()=>JSON.stringify(catalogue).replace(/</g,"\\u003c")));
    if(page)assert.equal(html,page);
    page=html;
    assert(!html.includes(token));
    const send=(input)=>fetch(origin+"/api",{method:"POST",
      headers:{origin,"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(input)});
    for (const [input,key] of [
      [{action:"create",cloud:"https://cloud.example.org",owner:"Alex",actor:"alex"},"error.separate"],
      [{action:"create",cloud:"no address",owner:"x",actor:"y"},"error.url"],
      [{action:"create",cloud:"no address",owner:"",actor:"y"},"error.ids"],
      [{action:"check"},"error.first"], [{action:"info",padding:"x".repeat(8192)},"error.size"]
    ]){
      const res=await send(input);assert.equal(res.status,400);
      assert.deepEqual(await res.json(),{errorCode:key,error:catalogue.de[key]});
    }
    assert.deepEqual(await (await send({action:"info"})).json(),{step:"start"});
    assert(!fs.existsSync(path.join(home,".novaspace-lmstudio")));
    const completed=once(child,"exit");await send({action:"close"});assert.equal((await completed)[0],0);
  }
});
