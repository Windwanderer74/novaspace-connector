// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
const fs = require("node:fs");
const http = require("node:http");
const crypto = require("node:crypto");
const { homedir } = require("node:os");
const { join } = require("node:path");
const { selection } = require("./access.cjs");
const PAGE = /* embed */ require("node:fs").readFileSync(join(__dirname, "view.html"), "utf8");
const root = join(homedir(), ".novaspace-lmstudio");
const profile = join(root, "profile");
const registry = "/ocs/v2.php/apps/novaspace_platform/api/v1/registry";
const random = () => crypto.randomBytes(32).toString("hex");
const id = /^[a-f0-9]{64}$/;
const pass = /^[\x21-\x7e]{1,512}$/;
const conflict = "Das lokale Profil ist unvollständig oder nicht privat. Bitte das vorhandene Profil prüfen.";
class Problem extends Error {}
function check(ok, message = conflict) { if (!ok) throw new Problem(message); }
function cloudUrl(value) {
  const hint = "Bitte die HTTPS-Adresse der Nextcloud ohne Anmeldedaten oder Zusätze eingeben.";
  check(typeof value === "string" && value.length < 2048 &&
    /^https?:\/\/[^/?#@\\\s]+(?:\/[a-zA-Z0-9_~.-]+)*\/?$/.test(value) &&
    !value.split("/").some(part => part === "." || part === ".."), hint);
  let u;
  try { u = new URL(value); } catch { throw new Problem(hint); }
  check(/^[a-z0-9.-]+$/.test(u.hostname) || u.hostname === "[::1]", hint);
  check(u.protocol === "https:" || ["127.0.0.1", "[::1]"].includes(u.hostname), hint);
  const cloud = u.href.replace(/\/$/, "");
  check(cloud.length <= 255, "Die Cloud-Adresse ist für die Steuer-App zu lang.");
  return cloud;
}
function identities({cloud, owner, actor}) {
  for (const uid of [owner, actor]) check(typeof uid === "string" && uid.length &&
    uid === uid.trim() && Buffer.byteLength(uid) <= 255 && !/[:\x00-\x1f\x7f]/.test(uid),
    "Bitte die beiden Nextcloud-Kennungen prüfen.");
  check(owner.toLowerCase() !== actor.toLowerCase(), "Das Dienstkonto muss ein eigenes Konto sein.");
  return { cloud: cloudUrl(cloud), owner, actor };
}
function publicPart(cloud, key) {
  const pub = crypto.createPublicKey(key);
  check(pub.asymmetricKeyType === "rsa" && pub.asymmetricKeyDetails.modulusLength >= 2048);
  const publicKey = pub.export({type: "spki", format: "pem"});
  return { kid: crypto.createHash("sha256").update(publicKey).digest("hex"), issuer: cloud,
    audienceBase: cloud + registry, publicKey, label: "NovaSpace MCP" };
}
function guarded(path, directory = false) {
  const st = fs.lstatSync(path, { throwIfNoEntry: false });
  if (!st) return false;
  check((directory ? st.isDirectory() : st.isFile() && st.size <= 16384 && st.nlink === 1) &&
    st.uid === process.geteuid() && !(st.mode & 0o077));
  return true;
}
function read(directory = profile) {
  const managed = directory === profile;
  if ((managed && !guarded(root, true)) || !guarded(directory, true)) return null;
  try {
    function file(name) {
      const path = join(directory, name);
      check(guarded(path));
      return fs.readFileSync(path, "utf8");
    }
    const state = JSON.parse(file("state.json"));
    check(identities(state).cloud === state.cloud && id.test(state.client) && id.test(state.subject));
    const key = crypto.createPrivateKey(file("gateway.pem"));
    const trust = publicPart(state.cloud, key);
    const saved = JSON.parse(file("trusted-gateway.json"));
    // Manually coupled pilot profiles may omit the display label.
    check(["kid","issuer","audienceBase","publicKey"].every(k => saved[k] === trust[k]));
    if (managed) check(Object.keys(saved).length === Object.keys(trust).length && saved.label === trust.label);
    let password;
    if (guarded(join(directory, "app-password"))) {
      password = file("app-password").trim();
      check(pass.test(password));
    }
    return { state, key, trust, password };
  } catch { throw new Problem(conflict); }
}
function write(path, data) {
  fs.writeFileSync(path, data + "\n", { flag: "wx", mode: 0o600 });
}
function prepare(input) {
  if (!guarded(root, true)) fs.mkdirSync(root, {mode: 0o700});
  const lock = join(root, ".creating");
  fs.mkdirSync(lock, {mode: 0o700});
  try {
    check(!read(), "Ein Profil ist bereits vorhanden. Bitte die Einrichtung erneut öffnen.");
    const {privateKey} = crypto.generateKeyPairSync("rsa", {modulusLength: 3072});
    const state = {...input, subject: random(), client: random()};
    const dir = join(lock, "profile");
    fs.mkdirSync(dir, {mode: 0o700});
    write(join(dir, "gateway.pem"), privateKey.export({type: "pkcs8", format: "pem"}).trimEnd());
    write(join(dir, "state.json"), JSON.stringify(state));
    write(join(dir, "trusted-gateway.json"), JSON.stringify(publicPart(input.cloud, privateKey)));
    fs.renameSync(dir, profile);
  } finally { fs.rmSync(lock, {recursive: true, force: true}); }
  return read();
}
async function json(url, headers = {}, signal, kind = "signed") {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json", ...headers },
      redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]) });
  } catch {
    throw new Problem("Die Cloud ist nicht direkt erreichbar. Prüfe Adresse, HTTPS und den Netzwerkzugang. Weiterleitungen werden nicht verfolgt.");
  }
  if (response.status === 404 && kind !== "cloud") {
    await response.body?.cancel();
    throw new Problem("Die Steuer-App ist unter dieser Adresse nicht erreichbar. Prüfe den Cloud-Pfad und ob „NovaSpace KI Connector“ installiert und aktiviert ist.");
  }
  if (response.status !== (kind === "preflight" ? 401 : 200) || !response.body) {
    await response.body?.cancel();
    if (kind === "cloud") throw new Problem("Der Nextcloud-Status ist nicht erreichbar. Gib die Basisadresse deiner Cloud ein.");
    if (kind === "preflight") throw new Problem("Der Anmeldedienst der Steuer-App antwortet anders als erwartet. Prüfe die App und den direkten Zugriff auf die Nextcloud-API.");
    if (response.status === 401) throw new Problem("Die Anmeldung wurde abgelehnt. Prüfe die Kennung und das App-Passwort des Dienstkontos.");
    if (response.status === 403) throw new Problem("Die Cloud hat den Zugriff verweigert. Prüfe das bestätigte Schlüsselprofil und die Rechte des Dienstkontos.");
    throw new Problem("Die Steuer-App hat die Verbindung nicht bestätigt. Prüfe Dienstkonto und Vertrauensprofil.");
  }
  const parts = [];
  let size = 0;
  for await (const chunk of response.body) {
    check((size += chunk.length) <= 1024 * 1024, "Die Antwort der Nextcloud ist zu groß.");
    parts.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(parts).toString()); }
  catch { throw new Problem("Die Cloud liefert keine lesbare API-Antwort. Prüfe die Basisadresse und die Steuer-App."); }
}
async function ready(cloud, signal) {
  const nc = await json(cloud + "/status.php", {}, signal, "cloud");
  check(nc?.productname === "Nextcloud" && nc.installed === true, "Unter dieser Adresse wurde keine eingerichtete Nextcloud gefunden.");
  check(nc.maintenance === false && !nc.needsDbUpgrade, "Die Nextcloud wird gewartet oder aktualisiert. Probiere es danach erneut.");
  check(typeof nc.version === "string" && /^(34|35)\./.test(nc.version), "Der Entwurf unterstützt Nextcloud 34 und 35.");
  // A protected registry requires a login. Never send credentials to discover it.
  const result = await json(cloud + registry + "/status?format=json", {"OCS-APIRequest":"true"}, signal, "preflight");
  check(result?.ocs?.meta?.status === "failure" && result.ocs.meta.statuscode === 997,
    "Die Cloud hat den erwarteten Anmeldeschritt nicht bestätigt. Prüfe die Steuer-App und die Adresse.");
}
async function rpc(p, password, purpose, signal) {
  const {state, key, trust} = p;
  const now = Math.floor(Date.now() / 1000);
  const enc = x => Buffer.from(JSON.stringify(x)).toString("base64url");
  const url = trust.audienceBase + "/" + purpose;
  const payload = enc({alg: "RS256", kid: trust.kid, typ: "novaspace-client+jwt"}) + "." +
    enc({iss: state.cloud, aud: url, sub: state.subject, client: state.client, purpose,
      scope: ["nextcloud:read"], iat: now, exp: now + 30, nonce: crypto.randomUUID()});
  const token = payload + "." + crypto.sign("RSA-SHA256", Buffer.from(payload), key).toString("base64url");
  const {ocs} = await json(url + "?format=json", {"OCS-APIRequest": "true", "X-NovaSpace-Client": token,
    Authorization: "Basic " + Buffer.from(state.actor + ":" + password).toString("base64")}, signal);
  check(ocs?.meta?.status === "ok" && [100, 200].includes(ocs.meta.statuscode) &&
    ocs.data?.registryVersion === "0.2.0", "Die Steuer-App hat die Verbindung nicht bestätigt.");
  return ocs.data;
}
function approval(state, result) {
  const msg = "Nextcloud hat keinen gültigen Bestätigungslink für diese Cloud geliefert.";
  check(result.requiresWebApproval === true && result.registeredByThisCall === false &&
    result.clientDisplay === state.client.slice(0, 12) && result.expiresIn === 600, msg);
  const link = result.setupUrl;
  check(typeof link === "string" && link.length < 16384 && ["", "/index.php"].some(prefix =>
    link.startsWith(state.cloud + prefix + "/apps/novaspace_platform/connections/new?ticket=")) &&
    /^(?:[A-Za-z0-9_.~-]|%[0-9a-f]{2})+$/i.test(link.split("?ticket=")[1]) && link.split("?").length === 2, msg);
  return link;
}
function summary(p) {
  if (!p) return {step: "start"};
  const identity = identities(p.state);
  if (p.password) return {step: "saved", ...identity};
  return {step: "trust", ...identity, trust: p.trust,
    adminUrl: identity.cloud + "/index.php/settings/admin/security#ns-gateway"};
}
function session(signal) {
  let pending;
  return async input => {
    const p = read();
    if (input.action === "info") {
      pending = undefined;
      return summary(p);
    }
    if (input.action === "create") {
      check(!p, "Ein Profil ist schon vorhanden. Es bleibt unverändert.");
      const base = identities(input);
      await ready(base.cloud, signal);
      signal.throwIfAborted();
      return summary(prepare(base));
    }
    check(p, "Bitte zuerst die Cloud einrichten.");
    const {state, trust} = p;
    const connecting = input.action === "connect";
    if (connecting) {
      pending = undefined;
      check(!p.password && input.confirmed === true && input.kid === trust.kid &&
        typeof input.password === "string" && pass.test(input.password),
        "Vertrauensprofil bestätigen und das App-Passwort des Dienstkontos eingeben.");
    } else check(input.action === "check", "Unbekannte Aktion.");
    const password = p.password ?? (connecting ? input.password :
      (pending?.kid === trust.kid && pending.expires > Date.now() ? pending.password : undefined));
    check(password, "Bitte die Verbindung mit dem App-Passwort erneut beginnen.");
    if (connecting) await ready(state.cloud, signal);
    const data = await rpc(p, password, "status", signal);
    const c = data.connection;
    check(data.nativeUid === state.actor && c, "Das Dienstkonto stimmt nicht überein.");
    if (c.active !== true) {
      check(c.registered === false && c.reason === "not_registered" && !p.password,
        "Verbindung in Nextcloud gesperrt oder widerrufen. Bitte dort prüfen.");
      check(connecting, "Die Bestätigung in Nextcloud steht noch aus.");
      const link = approval(state, await rpc(p, password, "setup", signal));
      pending = {kid: trust.kid, password, expires: Date.now() + 600000};
      return {step: "approve", owner: state.owner, actor: state.actor, link,
        client: state.client.slice(0, 12), ticketUntil: pending.expires};
    }
    check(c.registered === true && c.connection?.ownerUid === state.owner &&
      c.connection.nativeUid === state.actor, "Die Bestätigung gehört zu einem anderen Konto.");
    signal.throwIfAborted();
    if (!p.password) {
      const current = read();
      check(current?.trust.kid === trust.kid && current.state.client === state.client &&
        !current.password);
      write(join(profile, "app-password"), password);
    }
    pending = undefined;
    const grants = selection(c.accessPolicy);
    return {step: "paired", allowed: !!(grants.read.length || grants.write.length),
      write: grants.write.length > 0, reads: grants.read.length, writes: grants.write.length,
      textRead: grants.read.includes("files_read_text"), actor: state.actor, cloud: state.cloud};
  };
}
function serve() {
  const secret = random(), ctl = new AbortController();
  const act = session(ctl.signal);
  const instance = crypto.createHash("sha256").update(secret).digest("hex");
  let deadline, timer;
  function extend() {
    clearTimeout(timer);
    deadline = Date.now() + 15 * 60 * 1000;
    timer = setTimeout(stop, 15 * 60 * 1000);
  }
  let origin, busy = false;
  const server = http.createServer({requestTimeout: 10000, headersTimeout: 8000}, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    const send = (code, obj) => {
      res.writeHead(code, {"Content-Type": "application/json; charset=utf-8"});
      res.end(JSON.stringify(obj));
    };
    if ("http://" + req.headers.host !== origin) return send(403, {});
    // Let the launcher recognize this exact helper across WSL before opening a tab.
    if (req.method === "HEAD" && req.url === "/ready") {
      res.writeHead(204, {"X-NovaSpace-Instance": instance});
      return res.end();
    }
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, {"Content-Type": "text/html; charset=utf-8"});
      return res.end(PAGE);
    }
    if (req.method !== "POST" || req.url !== "/api" || req.headers.origin !== origin ||
        req.headers.authorization !== "Bearer " + secret ||
        req.headers["content-type"] !== "application/json") return send(403, {});
    if (busy) return send(409, {error: "Bitte die laufende Prüfung abwarten."});
    busy = true;
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        check(body.length <= 8192, "Eingabe zu lang.");
      }
      const input = JSON.parse(body);
      if (ctl.signal.aborted || Date.now() >= deadline) return stop();
      if (input.action === "close") {
        res.once("finish", stop);
        return send(200, {step: "closed"});
      }
      // Only deliberate steps or a manual extension buy time. No keepalive polling.
      // The independent ten-minute approval ticket can never be extended here.
      const data = input.action === "extend" ? {step: "extended"} : await act(input);
      if (ctl.signal.aborted || Date.now() >= deadline) return stop();
      if (["create","connect","check","extend"].includes(input.action)) extend();
      res.setHeader("X-NovaSpace-Until", String(deadline));
      send(200, data);
    } catch (e) {
      send(400, {error: e instanceof Problem ? e.message :
        "Einrichtung unterbrochen. Lokales Profil und direkte Erreichbarkeit der Cloud prüfen."});
    } finally { busy = false; }
  });
  extend();
  function stop() {
    clearTimeout(timer);
    ctl.abort();
    server.close();
    server.closeAllConnections();
  }
  server.listen(0, "127.0.0.1", () => {
    origin = "http://127.0.0.1:" + server.address().port;
    process.stdout.write(origin + "/#" + secret + "\n");
  });
}
// No new server or file writes. Only the selection crosses the WSL boundary.
async function grants(directory, actor) {
  check(directory?.startsWith("/") && actor);
  const p = read(directory);
  check(p?.password && p.state.actor === actor);
  const d = await rpc(p, p.password, "status", AbortSignal.timeout(20000));
  const c = d.connection;
  check(d.nativeUid === actor && d.ownerDelegationEnabled === false &&
    d.journalScope === "connection_configuration" && c?.registered === true &&
    c.active === true && c.reason === "active" && c.connection?.ownerUid === p.state.owner &&
    c.connection.nativeUid === actor && c.connection.channel === "cloud_connector" &&
    Number.isSafeInteger(c.connection.revision) && c.connection.revision > 0 &&
    typeof c.connection.connectionId === "string" && /^[a-f0-9-]{36}$/.test(c.connection.connectionId));
  process.stdout.write(JSON.stringify({...selection(c.accessPolicy), cloud:p.state.cloud}));
}
if (require.main === module) {
  try {
    const [major, minor] = process.versions.node.split(".").map(Number);
    check(process.platform === "linux" && (major > 22 || major === 22 && minor >= 13));
    process.umask(0o077);
    if (process.argv[2] === "--serve") serve();
    else if (process.argv[2] === "--grants") {
      grants(process.argv[3], process.argv[4]).catch(() => { process.exitCode = 1; });
    } else {
      check(process.argv[2] === "--locate");
      const p = read();
      check(p?.password);
      process.stdout.write(JSON.stringify({profile, actor:p.state.actor}));
    }
  } catch { process.exitCode = 1; }
}
module.exports = { cloudUrl, approval };
