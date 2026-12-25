// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
const { readFileSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { createHash } = require("node:crypto");
const file = name => resolve(__dirname, "..", name);
const read = name => readFileSync(file(name), "utf8");
const catalogue = read("fixtures/catalogue.json");
if (createHash("sha256").update(catalogue).digest("hex") !==
    "e0184d37ce999e996d11533d557daf390c521c56f62d7a288a15d109961eebfb") {
  throw new Error("Katalog passt nicht zum geprüften Kern.");
}
const page = read("setup/view.html");
const words = JSON.parse(read("setup/messages.json"));
const placeholder = 'require("./messages.json")';
const entry = read("setup/entry.cjs");
if (entry.split(placeholder).length !== 2 || page.split("/* i18n */{}").length !== 2)
  throw new Error("Missing or repeated language marker");
const source = entry.replace(placeholder, () => JSON.stringify(words));
const marker = /^const PAGE = \/\* embed \*\/ .*;$/m;
const access = read("setup/access.cjs")
  .replace('require("../fixtures/catalogue.json")', () => JSON.stringify(JSON.parse(catalogue)))
  .replace('module.exports = { selection };', 'return { selection };');
const importAccess = 'require("./access.cjs")';
if (!marker.test(source) || !page.includes("</html>") || !source.includes(importAccess) ||
    !access.includes("return { selection };") || access.includes("require(")) throw new Error("Unvollständige Einrichtung.");
const bundled = source.replace(importAccess, () => "(() => {\n" + access + "\n})()")
  .replace(marker, () => "const PAGE = " + JSON.stringify(page) + ";");
writeFileSync(file("src/setup.generated.ts"), "export const setupSource: string = " + JSON.stringify(bundled) + ";\n");
