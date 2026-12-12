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
  const state = { allowed: true, revision: 1, active: true, reads: 0, dav: 0, checks: 0,
    text: "Zufall " + hex(), unexpected: [], revoke() { this.allowed = false; this.revision++; } };
  const server = createServer((req, res) => {
    req.resume();
    function reject() {
      state.unexpected.push(req.method + " " + req.url);
      res.writeHead(403).end();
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
          accessPolicy: { version: 2, configured: true, enabled: true, apps, functions: {
            version: 1, catalogue: catalogue.hash, areas: areas(catalogue.areas.map(a => a.id)),
            allowedTools: state.allowed ? ["files_read_text"] : []
          } }
        } };
      return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({
        ocs: { meta: { status: "ok", statuscode: 200 }, data }
      }));
    }
    state.dav++;
    if (req.url === fileUrl && state.hidden) return res.writeHead(404).end();
    if (req.method === "PROPFIND") {
      let props;
      if (req.url === dav) props = "<d:current-user-principal><d:href>" + principal + "</d:href></d:current-user-principal>";
      if (req.url === principal) props = "<c:calendar-home-set><d:href>" + dav + "calendars/" + actor + "/</d:href></c:calendar-home-set>";
      if (req.url === fileUrl) props = '<d:resourcetype/><d:getetag>"v1"</d:getetag><oc:fileid>72</oc:fileid>' +
        '<d:getcontenttype>text/plain</d:getcontenttype><d:getcontentlength>' + Buffer.byteLength(state.text) +
        '</d:getcontentlength><oc:permissions>R</oc:permissions>';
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
