// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
// Shared between the local browser assistant and the Linux grant reader.
// This is discovery only. Every operation still goes through the MCP server.
const catalogue = require("../fixtures/catalogue.json");
const localOnly = new Set(["tables_pilot_version", "tables_pilot_update", "tables_share_soul"]);
const apps = new Set(catalogue.tools.map(t => t.app));
const levels = new Set(["off", "read", "write"]);
function selection(policy) {
  const f = policy?.functions;
  if (policy?.version !== 2 || policy.configured !== true || typeof policy.enabled !== "boolean" ||
      f?.version !== 1 || f.catalogue !== catalogue.hash || !Array.isArray(f.allowedTools) ||
      !f.allowedTools.every(n => typeof n === "string") || !f.areas || !policy.apps ||
      !catalogue.areas.every(a => levels.has(f.areas[a.id])) ||
      Object.keys(policy.apps).some(a => !apps.has(a) || !levels.has(policy.apps[a]))) {
    throw new Error("Unconfirmed policy");
  }
  const picked = new Set(f.allowedTools);
  const permits = (level, ro) => level === "write" || (level === "read" && ro);
  const selected = catalogue.tools.filter(t => policy.enabled && picked.has(t.name) &&
    !localOnly.has(t.name) && permits(policy.apps[t.app], t.readOnly) &&
    (t.legacy === true || permits(f.areas[t.area], t.readOnly)));
  return {
    read: selected.filter(t => t.readOnly).map(t => t.name),
    write: selected.filter(t => !t.readOnly).map(t => t.name),
    apps: Object.fromEntries([...apps].map(k => [k, policy.enabled ? policy.apps[k] ?? "off" : "off"]))
  };
}
module.exports = { selection };
