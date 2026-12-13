// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const test = require("node:test");
const assert = require("node:assert/strict");
const {spawn, spawnSync} = require("node:child_process");
const {once} = require("node:events");
const {createServer} = require("node:http");
const fs = require("node:fs");
const {tmpdir} = require("node:os");
const {join} = require("node:path");
const crypto = require("node:crypto");
const catalogue = require("../fixtures/catalogue.json");
const {cloudUrl, approval} = require("../setup/entry.cjs");

const source = fs.readFileSync(join(__dirname,"../src/setup.generated.ts"),"utf8");
const helper = JSON.parse(source.slice(source.indexOf(" = ") + 3, -2));
const owner = "owner", actor = "service";
const secret = crypto.randomBytes(24).toString("hex");
async function setup(t, fakeTime = false) {
  const home = fs.mkdtempSync(join(tmpdir(),"ns-setup-test-"));
  const file = join(home, "setup.cjs");
  const env = {HOME:home, PATH:process.env.PATH};
  const profile = join(home, ".novaspace-lmstudio", "profile");
  const clock = join(home, "clock");
  const setOffset = value => fs.writeFileSync(clock,String(value));
  let script=helper;
  if (fakeTime) {
    setOffset(0);
    const prelude = 'const realTime = Date.now; Date.now = () => realTime() + Number(require("node:fs").readFileSync(' +
      JSON.stringify(clock) + ', "utf8"));';
    script = helper.replace('"use strict";','"use strict";\n'+prelude);
    assert.notEqual(script,helper);
  }
  fs.writeFileSync(file, script);
  const child = spawn(process.execPath,[file,"--serve"],{env});
  t.after(() => {
    if (child.exitCode === null) child.kill();
    fs.rmSync(home,{force:true,recursive:true});
  });
  const [chunk] = await once(child.stdout,"data");
  const [origin, token] = chunk.toString().trim().split("/#");
  assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
  async function send(action, values = {}, code = 200, headers = {}) {
    const response = await fetch(origin + "/api", {method:"POST",
      headers:{origin, authorization:"Bearer " + token, "content-type":"application/json", ...headers},
      body: JSON.stringify({action,...values})});
    const body = await response.text();
    assert.ok(!body.includes(secret) && !body.includes("PRIVATE KEY") && !body.includes(token));
    assert.equal(response.status,code,body);
    return JSON.parse(body);
  }
  const locate = () => spawnSync(process.execPath,[file,"--locate"],{env, encoding:"utf8"});
  return { send, origin, profile, locate, child, token, setOffset };
}

test("only direct cloud URLs and matching single-ticket approval links", () => {
  for (const bad of ["http://cloud.invalid","https://u@cloud.invalid","https://cloud.invalid/a/../b",
    "https://cloud.invalid/%2f","https://cloud.invalid/?x","https://cloud.invalid/#foo"]) {
    assert.throws(() => cloudUrl(bad));
  }
  const cloud = cloudUrl("https://cloud.invalid/portal/");
  const client = "a".repeat(64);
  const url = cloud + "/index.php/apps/novaspace_platform/connections/new?ticket=ab%2bcd";
  const validate = setupUrl => approval({cloud,client},{setupUrl,clientDisplay:client.slice(0,12),
    requiresWebApproval:true,registeredByThisCall:false,expiresIn:600});
  assert.equal(validate(url),url);
  for (const bad of [url + "&extra=1",url + "#x",url + "?ticket=y",url.replace("portal","other"),
    url.replace("cloud.invalid","example.invalid"),url.replace("ab%2bcd","")]) assert.throws(() => validate(bad));
});

test("local page hides its token and rejects unrelated origins, missing token and linked profiles", async t => {
  const {send,origin,profile,token,child} = await setup(t);
  const page = await fetch(origin);
  assert.equal(page.headers.get("cache-control"), "no-store");
  assert.match(page.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  const html = await page.text();
  assert.ok(html.includes("Eigene Nextcloud verbinden") && !html.includes(token));
  await send("info",{},403,{origin:"https://other.invalid"});
  await send("info",{},403,{authorization:""});
  await send("info",{},403,{"content-type":"text/plain"});
  await send("create",{cloud:"https://cloud.invalid",owner:actor,actor},400);
  assert.deepEqual(await send("info"),{step:"start"});
  fs.symlinkSync(tmpdir(),join(profile,".."));
  await send("info",{},400);
  const exited = once(child,"exit");
  await send("close");
  assert.equal((await exited)[0],0);
});

test("pair after explicit approval, preserve the key and recheck single-function permission", t => pairing(t,false));
test("extending the local session never extends the Nextcloud ticket", t => pairing(t,true));

async function pairing(t, fakeTime) {
  const {send, profile, locate, setOffset} = await setup(t, fakeTime);
  let trust, confirmed = false, bound = "different", allowed = true, revoked = false, setups = 0;
  const server = createServer((req,res) => {
    function respond(data) {
      res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify(data));
    }
    if (req.url === "/portal/status.php") {
      assert.equal(req.headers.authorization,undefined);
      return respond({installed:true,maintenance:false,version:"34.0.2",productname:"Nextcloud"});
    }
    if (!req.headers.authorization && req.url === "/portal/ocs/v2.php/apps/novaspace_platform/api/v1/registry/status?format=json") {
      assert.equal(req.headers["x-novaspace-client"], undefined);
      return res.writeHead(401,{"content-type":"application/json"}).end(JSON.stringify({
        ocs:{meta:{status:"failure",statuscode:997},data:[]}}));
    }
    assert.ok(req.headers.authorization === "Basic " + Buffer.from(actor+":"+secret).toString("base64"));
    const [head,payload,sig] = req.headers["x-novaspace-client"].split(".");
    assert.equal(crypto.verify("RSA-SHA256",Buffer.from(head+"."+payload),trust.publicKey,
      Buffer.from(sig,"base64url")),true);
    const claims = JSON.parse(Buffer.from(payload,"base64url"));
    assert.equal(claims.aud,trust.audienceBase+"/"+claims.purpose);
    assert.equal(claims.exp-claims.iat,30);
    assert.equal(req.url,new URL(claims.aud).pathname+"?format=json");
    const data = {registryVersion:"0.2.0",nativeUid:actor};
    if (claims.purpose === "setup") {
      setups++;
      Object.assign(data,{clientDisplay:claims.client.slice(0,12),expiresIn:600,
        setupUrl:cloud+"/apps/novaspace_platform/connections/new?ticket=test",
        requiresWebApproval:true,registeredByThisCall:false});
    } else {
      assert.equal(claims.purpose,"status");
      data.connection = {registered:confirmed, active:confirmed && !revoked,
        reason:revoked ? "revoked" : "not_registered", connection:{nativeUid:actor,ownerUid:bound},
        accessPolicy:{version:2,configured:true,enabled:true,apps:{files:"read"},
          functions:{version:1, catalogue:catalogue.hash,
            areas:Object.fromEntries(catalogue.areas.map(a=>[a.id,a.id==="files"?"read":"off"])),
            allowedTools:allowed ? ["files_read_text"] : []}}};
    }
    respond({ocs:{meta:{status:"ok",statuscode:200},data}});
  });
  server.listen(0,"127.0.0.1");
  t.after(() => { server.close(); server.closeAllConnections(); });
  await once(server,"listening");
  const cloud = "http://127.0.0.1:"+server.address().port+"/portal";
  const initial = await send("create",{cloud,owner,actor});
  assert.equal(initial.adminUrl,cloud + "/index.php/settings/admin/security#ns-gateway");
  trust = initial.trust;
  assert.equal(initial.step,"trust");
  assert.deepEqual(Object.keys(trust).sort(),["audienceBase","issuer","kid","label","publicKey"]);
  await send("create",{cloud,owner,actor:"another"},400);
  assert.equal((await send("info")).trust.kid,trust.kid);
  const login = {password:secret, kid:trust.kid, confirmed:true};
  await send("connect",{...login, confirmed:false},400);
  const invitation = await send("connect",login);
  assert.equal(invitation.step,"approve");
  assert.equal(invitation.actor,actor);
  assert.ok(invitation.ticketUntil <= Date.now() + 600000);
  if (fakeTime) {
    setOffset(590000);
    assert.deepEqual(await send("extend"),{step:"extended"});
    setOffset(600001);
    confirmed = true;
    bound = owner;
    assert.match((await send("check",{},400)).error,/erneut beginnen/);
    assert.equal(fs.existsSync(join(profile,"app-password")),false);
    assert.equal((await send("info")).trust.kid,trust.kid);
    return;
  }
  assert.deepEqual(await send("extend"), {step:"extended"});
  await send("check",{},400);
  confirmed = true;
  await send("check",{},400);
  const path = join(profile,"app-password");
  assert.equal(fs.existsSync(path),false);
  assert.notEqual(locate().status,0);
  bound = owner;
  const granted = await send("check");
  assert.equal(granted.allowed,true);
  assert.equal(granted.write,false);
  assert.equal(fs.statSync(profile).mode & 0o777,0o700);
  for (const name of fs.readdirSync(profile)) assert.equal(fs.statSync(join(profile,name)).mode & 0o777,0o600);
  assert.deepEqual(JSON.parse(locate().stdout),{profile,actor});
  assert.equal((await send("info")).step,"saved");
  allowed = false;
  assert.equal((await send("check")).allowed,false);
  revoked = true;
  await send("check",{},400);
  assert.equal(setups,1);
  fs.chmodSync(path,0o644);
  await send("info",{},400);
  assert.notEqual(locate().status,0);
}

test("a local time extension requires a valid session and leaves the profile untouched", async t => {
  const {origin,token,send,profile} = await setup(t);
  async function call(action) {
    const r = await fetch(origin + "/api", {method:"POST",
      headers:{origin, authorization:"Bearer " + token, "content-type":"application/json"},
      body:JSON.stringify({action})});
    assert.equal(r.status,200);
    await r.json();
    return Number(r.headers.get("x-novaspace-until"));
  }
  const before = await call("info");
  assert.ok(before > Date.now() && before <= Date.now()+900000);
  await send("extend",{},403,{authorization:""});
  await send("extend",{},403,{origin:"http://other.invalid"});
  assert.equal(await call("info"),before);
  await new Promise(resolve => setTimeout(resolve,10));
  const after = await call("extend");
  assert.ok(after > before && after <= Date.now()+900000);
  assert.equal(fs.existsSync(profile),false);
  const ready = await fetch(origin + "/ready",{method:"HEAD"});
  assert.equal(ready.status,204);
  assert.equal(ready.headers.get("x-novaspace-instance"),crypto.createHash("sha256").update(token).digest("hex"));
  assert.equal((await fetch(origin + "/ready")).status,403);
});

test("missing, redirected or incompatible cloud never creates a key or receives credentials", async t => {
  const {send,profile} = await setup(t);
  const hits = [];
  let mode = "missing";
  const server = createServer((req,res) => {
    assert.equal(req.method,"GET");
    assert.equal(req.headers.authorization,undefined);
    assert.equal(req.headers["x-novaspace-client"],undefined);
    hits.push(req.url);
    const status = (code,obj) => res.writeHead(code,{"Content-Type":"application/json"}).end(JSON.stringify(obj));
    if (req.url === "/portal/status.php") {
      if (mode === "redirect") return res.writeHead(302,{Location:"/unwanted"}).end();
      if (mode === "html") return res.end("<html>");
      return status(200,{productname:"Nextcloud",version:mode === "old"?"33.0.0":"35.0.0",installed:true,maintenance:mode === "maintenance"});
    }
    assert.equal(req.url, "/portal/ocs/v2.php/apps/novaspace_platform/api/v1/registry/status?format=json");
    assert.equal(req.headers["ocs-apirequest"],"true");
    if (mode === "missing") return status(404,{});
    if (mode === "proxy") return status(401,{ocs:{meta:{statuscode:998,status:"failure"}}});
    return status(200,{});
  });
  server.listen(0,"127.0.0.1");
  t.after(() => {server.close();server.closeAllConnections();});
  await once(server,"listening");
  const cloud = "http://127.0.0.1:"+server.address().port+"/portal";
  for (const [failure,reason] of [
    ["missing",/Steuer-App/],["old",/34 und 35/],["maintenance",/gewartet/],
    ["redirect",/Weiterleitungen/],["html",/API-Antwort/],["proxy",/Anmeldeschritt/],["open",/Anmeldedienst/],
  ]) {
    mode = failure;
    const result = await send("create",{cloud,owner,actor},400);
    assert.match(result.error,reason);
    assert.equal(fs.existsSync(profile),false);
  }
  assert.equal(hits.includes("/unwanted"),false);
});

test("Windows runtime selection uses only an unambiguous user distribution and supported Node", () => {
  const {selectDistribution, checkNode} = require("../dist/index.cjs");
  const from = names => Buffer.from("\uFEFF" + names.join("\r\n") + "\r\n","utf16le");
  assert.equal(selectDistribution(from(["Ubuntu","docker-desktop"]),""),"Ubuntu");
  assert.equal(selectDistribution(Buffer.from("Debian\n"),""),"Debian");
  const list = from(["Ubuntu","NC-Lab","docker-desktop"]);
  assert.throws(() => selectDistribution(list,""),/Mehrere/);
  assert.throws(() => selectDistribution(list,"unknown"),/nicht verfügbar/);
  assert.throws(() => selectDistribution(from(["docker-desktop"]),"docker-desktop"));
  assert.throws(() => selectDistribution(from(["Dev Machine","Debian"]),""));
  assert.equal(selectDistribution(list,"nc-lab"),"NC-Lab");
  for (const good of ["v22.13.0","22.23.5","v24.1.0"]) checkNode(good);
  for (const bad of ["v20.19.6","22.12.0","v22","garbage","v22.13.0\nbad"]) assert.throws(() => checkNode(bad));
});
