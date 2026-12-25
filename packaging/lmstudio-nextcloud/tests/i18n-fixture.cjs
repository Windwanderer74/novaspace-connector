// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Small DOM double for this view only, no browser or network.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const read = file => fs.readFileSync(path.join(__dirname, "..",file),"utf8");
const catalogue = require("../setup/messages.json");
const source = read("setup/view.html");
function fixture(preview=false,servedPage) {
  const page = servedPage ?? (preview ? require("../tools/preview.cjs") : source.replace("/* i18n */{}",()=>JSON.stringify(catalogue).replace(/</g,"\\u003c")));
  const [markup,code] = page.split("<script>");
  const calls = [], names = new Map(), tags = [];
  let active, section, form, seq = 0, now = 1760000000000;
  let answer = { step:"start" };
  const make = () => ({
    events:{},options:[],validity:{},dataset:{},children:[],classes:new Set(),value:"",checked:false,
    addEventListener(name,fn){ (this.events[name]??=[]).push(fn); },
    fire(name){ const e={target:this,preventDefault(){}};this["on"+name]?.(e); for(const fn of this.events[name]||[])fn(e); },
    focus(){active=this;},
    reset(){this.children.forEach(c=>{c.value="";c.checked=false;});},
    setAttribute(k,v){this[k]=v;}, removeAttribute(k){delete this[k];},
    setCustomValidity(v){this.validity.customError=!!v;this.validationMessage=v;},
    add(option){if(!this.options.length)this.value=option.value;this.options.push(option);},
    querySelector(tag){return tags.find(el=>el.scope===this&&el.tag===tag);}
  });
  for (const [,slash,tag,attributes] of markup.matchAll(/<(\/?)(\w+)([^>]*)>/g)) {
    if (slash) { if(tag==="section")section=null; if(tag==="form")form=null;continue; }
    const el = make();
    Object.assign(el,{tag,scope:section,hidden:/\shidden\b/.test(attributes),disabled:/\sdisabled\b/.test(attributes)});
    el.classList={toggle:(k,on)=>on?el.classes.add(k):el.classes.delete(k),
                   add:k=>el.classes.add(k), remove:k=>el.classes.delete(k)};
    for(const [,k,v] of attributes.matchAll(/([\w-]+)="([^"]*)"/g)) {
      if (k.startsWith("data-")) el.dataset[k.slice(5)]=v;
      else el[k]=v;
    }
    if(tag==="section")section=el;
    if(tag==="form") {form=el; el.elements={namedItem:k=>el.elements[k]};}
    if(form&&tag==="input"){form.children.push(el);form.elements[el.name]=el;}
    if(el.id){assert(!names.has(el.id),"duplicate id "+el.id);names.set(el.id,el);}
    tags.push(el);
  }
  const get=id=>names.get(id);
  const all=sel=>{
    if (sel==="ol li") return tags.filter(x=>x.tag==="li"&&!x.scope);
    if (sel==="#approve [data-action=check]") return tags.filter(x=>x.scope===get("approve")&&x.dataset.action==="check");
    if (sel.startsWith("[data-"))return tags.filter(x=>x.dataset[sel.slice(6,-1)]);
    return tags.filter(x=>x.tag===sel);
  };
  const document={documentElement:tags.find(x=>x.tag==="html"),getElementById:get,querySelectorAll:all,querySelector:s=>all(s)[0],addEventListener(){}};
  const context = vm.createContext({document,location:{hash:"#"+ "a".repeat(64)},history:{replaceState(){}},window:{addEventListener(){}},
    Date:{now:()=>now},setInterval:()=>1,clearInterval(){},Blob,
    Option:class{constructor(textContent,value){Object.assign(this,{textContent,value});}},
    URL:{createObjectURL:()=>"blob:fixture"+ ++seq,revokeObjectURL(){}},
    fetch:async (url,options)=>{
      assert.equal(url,"/api");calls.push(JSON.parse(options.body));
      return {ok:!answer.error,json:async()=>answer,headers:{get:()=>String(now+900000)}};
    }});
  const run = script=>vm.runInContext(script,context,{timeout:1500});
  run(code.split("</script>")[0]);
  const change=(id,value)=>{const el=get(id);el.value=value;el.fire("change");};
  const show=data=>{context.nextStep=data;run("show(nextStep)");};
  return {run,tags,get,all,document,show,change,calls,active:()=>active,lang:code=>change("locale",code),
    answer:v=>{answer=v;},advance:n=>{now+=n;run("tick()");},now:()=>now};
}
async function open(){
  const f=fixture();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(f.calls.shift(),{action:"info"});
  assert.equal(f.run("current"),"start");
  return f;
}
module.exports={fixture,open,read,catalogue,source};
