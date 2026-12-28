// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const { createServer } = require("node:http");
const { once } = require("node:events");
const { generateKeyPairSync, randomBytes, randomUUID, createHash, verify } = require("node:crypto");
const { mkdtempSync, writeFileSync, rmSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const catalogue = require("../fixtures/catalogue.json");

const hex = () => randomBytes(32).toString("hex");
const actor = "test-files", owner = "test-owner", file = "/Probe/Grüße 1.txt";
const dav = "/portal/remote.php/dav/", principal = dav + "principals/users/" + actor + "/";
const registry = "/ocs/v2.php/apps/novaspace_platform/api/v1/registry";
const fileUrl = dav + "files/" + actor + file.split("/").map(encodeURIComponent).join("/");
const areas = names => Object.fromEntries(names.map(n => [n, n === "files" ? "read" : "off"]));
const apps = areas("files deck calendar mindmap tables mail talk announcements inventory notes tasks contacts".split(" "));

function multistatus(path, props) {
  return '<?xml version="1.0"?><d:multistatus xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns" ' +
    'xmlns:c="urn:ietf:params:xml:ns:caldav"><d:response><d:href>' + path + '</d:href>' +
    '<d:propstat><d:prop>' + props + '</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat>' +
    '</d:response></d:multistatus>';
}

// Real stdio connector against a disposable OCS/DAV double. No production credentials.
async function fixture(t) {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" }
  });
  const password = hex(), subject = hex(), client = hex(), connectionId = randomUUID();
  const auth = "Basic " + Buffer.from(actor + ":" + password).toString("base64");
  const ctl = new AbortController();
  const state = { apps: {...apps}, areas: areas(catalogue.areas.map(a => a.id)),
    names:["files_read_text"], enabled:true, writes:0, catalogue:catalogue.hash,
    allowed: true, revision: 1, active: true, reads: 0, dav: 0, checks: 0,
    text: "Zufall " + hex(), unexpected: [], revoke() { this.allowed = false; this.revision++; } };
  const server = createServer((req, res) => {
    req.resume();
    function reject() {
      state.unexpected.push(req.method + " " + req.url);
      res.writeHead(403).end();
    }
    const marker = createHash("sha256").update(JSON.stringify([
      cloud, owner, actor, connectionId, subject, client, publicKey])).digest("hex");
    if (req.method==="HEAD" && req.url==="/portal/novaspace-transfer/status") {
      return res.writeHead(204,{"X-NovaSpace-Transfer":"v1-"+marker}).end();
    }
    if (["/portal/novaspace-transfer/files-upload","/portal/novaspace-transfer/files-download"].includes(req.url)) {
      const [encoded,signature]=String(req.headers.authorization).slice(7).split(".");
      if(!signature || !verify("SHA256",Buffer.from("NovaSpace private file transfer v1\n"+encoded),
          publicKey,Buffer.from(signature,"base64url"))) return reject();
      const ticket=JSON.parse(Buffer.from(encoded,"base64url").toString());
      if(ticket.binding!==marker || ticket.revision!==state.revision || ticket.uid!==actor ||
          !state.allowed || !state.active) return res.writeHead(403).end();
      state.tickets=(state.tickets||0)+1;
      if(ticket.type==="download" && req.method==="GET" && ticket.path===file) {
        return res.writeHead(200,{"content-type":"application/octet-stream"}).end(state.text);
      }
      if(ticket.type==="upload" && req.method==="PUT" && ticket.path==="/Probe/New" &&
         req.headers["content-type"]===ticket.mimeType && req.headers["user-agent"]==="NOVAFORGE-FileTransfer/1.0") {
        const parts=[];
        req.on("data",chunk=>parts.push(chunk));
        req.on("end",()=>{
          const bytes=Buffer.concat(parts);
          if(bytes.length!==ticket.size || createHash("sha256").update(bytes).digest("hex")!==ticket.sha256) return reject();
          state.writes++; state.upload=bytes;
          res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify({
            path:ticket.path,account:actor,verified:true,uploadCompleted:true,overwrite:false,fileId:"84",etag:'"v2"',
            size:bytes.length,sha256:state.badHash?"0".repeat(64):ticket.sha256}));
        });
        return;
      }
      return reject();
    }
    if (req.headers.authorization !== auth) return reject();
    if (req.method === "GET" && req.url === "/portal" + registry + "/status?format=json") {
      const [h, p, sig] = (req.headers["x-novaspace-client"] || "").split(".");
      if (!sig || !verify("RSA-SHA256", Buffer.from(h + "." + p), publicKey, Buffer.from(sig, "base64url"))) return reject();
      const claims = JSON.parse(Buffer.from(p, "base64url").toString());
      if (claims.iss !== cloud || claims.aud !== cloud + registry + "/status" ||
          claims.sub !== subject || claims.client !== client || claims.purpose !== "status") return reject();
      state.checks++;
      const data = { registryVersion: "0.2.0", ownerDelegationEnabled: false,
        journalScope: "connection_configuration", nativeUid: actor, connection: {
          registered: true, active: state.active, reason: state.active ? "active" : "revoked",
          connection: { connectionId, ownerUid: owner, nativeUid: actor, label: "Test",
            channel: "cloud_connector", revision: state.revision },
          accessPolicy: { version: 2, configured: true, enabled: state.enabled, apps:state.apps, functions: {
            version: 1, catalogue: state.catalogue, areas: state.areas,
            allowedTools: state.allowed ? state.names : []
          } }
        } };
      return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({
        ocs: { meta: { status: "ok", statuscode: 200 }, data }
      }));
    }
    state.dav++;
    if (req.method==="GET" && req.url.split("?")[0]==="/portal/ocs/v2.php/cloud/capabilities") {
      const data={version:{string:"34.0.2"},capabilities:{files:{}}};
      return res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify({ocs:{meta:{status:"ok",statuscode:200},data}}));
    }
    if (req.method==="GET" && ["/portal/index.php/apps/deck/api/v1.0/boards","/portal/index.php/apps/deck/api/v1.1/boards"].includes(req.url)) {
      return res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify([{id:88,title:"TESTBOARD88",color:"123456"}]));
    }
    const boardPath = "/portal/index.php/apps/deck/api/v1.0/boards/88";
    if (req.method === "GET" && req.url.startsWith(boardPath)) {
      const row = {
        "": {id:88,title:"TESTBOARD88",color:"123456"},
        "/stacks": [{id:9,boardId:88,title:"Test"}],
        "/stacks/9/cards/713": {id:713,stackId:9,title:"DEMO-CARD",description:"Read only"}
      }[req.url.slice(boardPath.length)];
      if (row) return res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify(row));
    }
    if(req.method==="PROPFIND" && req.url===dav+"files/"+actor+"/Probe/") {
      return res.writeHead(207,{"content-type":"application/xml"}).end(multistatus(fileUrl,'<d:resourcetype/><d:displayname>Grüße 1.txt</d:displayname><d:getetag>"v1"</d:getetag><oc:fileid>72</oc:fileid><oc:permissions>RG</oc:permissions>'));
    }
    const folder = dav + "files/" + actor + "/Probe";
    if (req.method === "MKCOL" && req.url === folder + "/New" && req.headers["if-none-match"] === "*") {
      state.writes++;
      if (state.revokeDuringWrite) state.revoke();
      return res.writeHead(201).end();
    }
    if (req.method === "PROPFIND" && (req.url === folder || req.url === folder + "/New")) {
      if (req.url !== folder && (!state.writes || state.missingAfterWrite)) return res.writeHead(404).end();
      const prop = '<d:resourcetype><d:collection/></d:resourcetype><oc:fileid>73</oc:fileid><oc:permissions>RKC</oc:permissions>';
      return res.writeHead(207,{"content-type":"application/xml"}).end(multistatus(req.url,prop));
    }
    if (req.url === fileUrl && state.hidden) return res.writeHead(404).end();
    if (req.method === "PROPFIND" && req.url === dav + "calendars/" + actor + "/") {
      const props = '<d:resourcetype><d:collection/><c:calendar/></d:resourcetype>' +
        '<d:displayname>DEMO-CALENDAR</d:displayname><d:current-user-privilege-set>' +
        '<d:privilege><d:read/></d:privilege></d:current-user-privilege-set>';
      return res.writeHead(207, {"content-type":"application/xml"}).end(multistatus(req.url+"demo/", props));
    }
    if (req.method === "PROPFIND") {
      let props;
      if (req.url === dav) props = "<d:current-user-principal><d:href>" + principal + "</d:href></d:current-user-principal>";
      if (req.url === principal) props = "<c:calendar-home-set><d:href>" + dav + "calendars/" + actor + "/</d:href></c:calendar-home-set>";
      if (req.url === fileUrl) props = '<d:resourcetype/><d:getetag>"v1"</d:getetag><oc:fileid>72</oc:fileid>' +
        '<d:getcontenttype>text/plain</d:getcontenttype><d:getcontentlength>' + Buffer.byteLength(state.text) +
        '</d:getcontentlength><oc:permissions>RG</oc:permissions>';
      if (props) return res.writeHead(207, { "content-type": "application/xml" }).end(multistatus(req.url, props));
    }
    if (req.method === "GET" && req.url === fileUrl && req.headers["if-match"] === '"v1"') {
      state.reads++;
      if (state.revokeDuringRead) state.revoke();
      return res.writeHead(200, { etag: '"v1"', "content-type": "text/plain" }).end(state.text);
    }
    reject();
  });
  const profile = mkdtempSync(join(tmpdir(), "ns-lms-test-"));
  t.after(() => {
    ctl.abort();
    server.close();
    server.closeAllConnections();
    rmSync(profile, { recursive: true, force: true });
    require("node:assert/strict").deepEqual(state.unexpected, []);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const cloud = "http://127.0.0.1:" + server.address().port + "/portal";
  const files = {
    "gateway.pem": privateKey, "app-password": password,
    "state.json": JSON.stringify({ actor, owner, subject, client, cloud }),
    "trusted-gateway.json": JSON.stringify({ issuer: cloud, audienceBase: cloud + registry,
      publicKey, kid: createHash("sha256").update(publicKey).digest("hex") })
  };
  for (const [name, data] of Object.entries(files)) writeFileSync(join(profile, name), data, { mode: 0o600 });
  const config = { enabled: true, file, actor, profile, distribution: "", binary: "" };
  return { state, ctl, config };
}
module.exports = { fixture };
