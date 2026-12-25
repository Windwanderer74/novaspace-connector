// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Build an offline tour from the same view. No API, usable links or login fields.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const words = require("../setup/messages.json");
const source = fs.readFileSync(path.join(root,"setup","view.html"),"utf8");
const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`;
const extra = `
.tour{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding:12px 16px;background:#dcefe9;border-radius:12px;color:#0b504b}
.tour label{margin:0;max-width:100%}
.tour select{margin:0}
.tour small{color:#215b56}
button[disabled],input[disabled],article a{pointer-events:none;opacity:.76;cursor:default}
.tour b{display:block}
`;
const nav = `<div class="tour">
<div><b id="tourTitle"></b><small id="tourHint"></small></div>
<label><select id="example"></select></label>
</div>`;
const scenes = `
const examples = {
  de:["Offline-Vorschau", "Nur Beispieldaten. Keine Verbindung.", "Beispiel auswählen",
    "1 · Cloud", "2 · Schlüssel", "3 · Bestätigung", "4 · Nur Lesen", "5 · Mit Änderungen",
    "6 · Ohne Freigabe", "7 · Bestehendes Profil", "8 · Eingabefehler", "9 · Sitzung abgelaufen", "10 · Beendet"],
  en:["Offline preview", "Sample data only. No connection.", "Choose an example",
    "1 · Cloud", "2 · Key", "3 · Approval", "4 · Read only", "5 · With changes",
    "6 · No permissions", "7 · Existing profile", "8 · Input error", "9 · Session expired", "10 · Closed"]
};
const sample = {cloud:"https://cloud.example.org", owner:"alex", actor:"demo-service"};
const steps = [
  {step:"start"}, {step:"trust",trust:{kid:"0123456789abcdef".repeat(4)}},
  {step:"approve",client:"DEMO-697"}, {step:"paired",allowed:true,reads:1,writes:0,write:false,textRead:true},
  {step:"paired",allowed:true,reads:2,writes:1,write:true}, {step:"paired",allowed:false,reads:0,writes:0,write:false},
  {step:"saved"}, {step:"start"}, {step:"expired"}, {step:"closed"}
];
function decorate() {
  const [title,hint,label,...items]=examples[language];
  document.title=title+" · NovaSpace";
  $("tourTitle").textContent=title;
  $("tourHint").textContent=hint;
  $("example").setAttribute("aria-label",label);
  items.forEach((value,i)=>{
    if (!$("example").options[i]) $("example").add(new Option(value,String(i)));
    else $("example").options[i].textContent=value;
  });
}
function scene(){
  const n=Number($("example").value);
  $("leave").hidden=false;
  document.querySelector("ol").hidden=false;
  document.querySelector("footer").hidden=false;
  until=Date.now()+900000;
  show({...sample,...steps[n],ticketUntil:Date.now()+600000});
  $("next").hidden=$("testNext").hidden=true;
  const inputs=$("create").elements;
  for (const [k,v] of Object.entries(sample)) inputs.namedItem(k).value=v;
  if (n===7) { inputs.namedItem("actor").value=sample.owner; statusText("error.separate"); }
}
$("example").onchange=scene;
$("locale").addEventListener("change",decorate);
decorate();
scene();
`;
const template = source.split("// transport-start")[0]
  .replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+policy)
  .replace('</style>',extra+'</style>').replace('<article>',nav+'\n<article>')
  .replace(/<input /g,'<input disabled ').replace(/<button/g,'<button disabled')
  .replace(/<a /g,'<a aria-disabled="true" tabindex="-1" ')
  .replace(/let token = location[\s\S]*?let kid, blob/, 'let token = "";\nlet kid, blob')
  .replace("function tick() {", "function tick() {\n  if (until) { until=Date.now()+900000; ticketUntil=Date.now()+600000; }")
  .replace('const clock = setInterval(tick, 1000);','const clock = null;')
  .replace(/^\s*.*(?:\.href =|createObjectURL|revokeObjectURL|\.focus\(\)).*$/gm,'')
  .replace('/* i18n */{}',()=>JSON.stringify(words).replace(/</g,"\\u003c"));
const output=template+scenes+'\n</script>\n</body>\n</html>\n';
if (/fetch\(|\.href =|history\.|location\.|<input (?!disabled)|<button(?! disabled)|new Blob\(|<a [^>]*href/i.test(output)) {
  throw Error("Unexpected active control in offline preview.");
}
module.exports = output;
if (require.main === module) fs.writeFileSync(path.join(root,"Vorschau.html"),output);
