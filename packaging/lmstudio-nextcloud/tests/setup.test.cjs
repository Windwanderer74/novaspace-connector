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
const {cloudUrl, approval} = require("../setup/entry.cjs");

const source = fs.readFileSync(join(__dirname,"../src/setup.generated.ts"),"utf8");
const helper = JSON.parse(source.slice(source.indexOf(" = ") + 3, -2));
const owner = "owner", actor = "service";
const secret = crypto.randomBytes(24).toString("hex");
async function setup(t) {
  const home = fs.mkdtempSync(join(tmpdir(),"ns-setup-test-"));
  const file = join(home, "setup.cjs");
  const env = {HOME:home, PATH:process.env.PATH};
  const profile = join(home, ".novaspace-lmstudio", "profile");
  fs.writeFileSync(file, helper);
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
  return { send, origin, profile, locate, child, token };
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

test("pair after explicit approval, preserve the key and recheck single-function permission", async t => {
  const {send, profile, locate} = await setup(t);
  let trust, confirmed = false, bound = "different", allowed = true, revoked = false, setups = 0;
  const server = createServer((req,res) => {
    function respond(data) {
      res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify(data));
    }
    if (req.url === "/portal/status.php") {
      assert.equal(req.headers.authorization,undefined);
      return respond({installed:true,maintenance:false,version:"34.0.2",productname:"Nextcloud"});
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
          functions:{allowedTools:allowed ? ["files_read_text"] : []}}};
    }
    respond({ocs:{meta:{status:"ok",statuscode:200},data}});
  });
  server.listen(0,"127.0.0.1");
  t.after(() => { server.close(); server.closeAllConnections(); });
  await once(server,"listening");
  const cloud = "http://127.0.0.1:"+server.address().port+"/portal";
  const initial = await send("create",{cloud,owner,actor});
  trust = initial.trust;
  assert.equal(initial.step,"trust");
  assert.deepEqual(Object.keys(trust).sort(),["audienceBase","issuer","kid","label","publicKey"]);
  await send("create",{cloud,owner,actor:"another"},400);
  assert.equal((await send("info")).trust.kid,trust.kid);
  const login = {password:secret, kid:trust.kid, confirmed:true};
  await send("connect",{...login, confirmed:false},400);
  assert.equal((await send("connect",login)).step,"approve");
  await send("check",{},400);
  confirmed = true;
  await send("check",{},400);
  const path = join(profile,"app-password");
  assert.equal(fs.existsSync(path),false);
  assert.notEqual(locate().status,0);
  bound = owner;
  assert.equal((await send("check")).allowed,true);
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
});
