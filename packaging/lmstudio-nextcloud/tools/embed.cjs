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
const words = require("../setup/info.cjs");
const pkg = require("../package.json");
const raw = read("src/core.generated.ts").match(/^export const core: string = (.+);\s*$/);
if (!raw || createHash("sha256").update(JSON.parse(raw[1])).digest("hex") !==
    "d169877b96c848026c7ad4561732c4696f65bb8f617e2321a52d9cbd0e0f90f9" ||
    pkg.novaSpaceCore !== "1.38.0-pilot.18.1+ns030.r4" || pkg.novaSpaceCoreBase !== "1.38.0-pilot.18.1") throw new Error("Unbekannter MCP-Kern.");
const build = [
  ...readFileSync(__filename, "utf8").split(/\r?\n/, 2),
  `export const clientInfo = { name: ${JSON.stringify(pkg.name)}, version: ${JSON.stringify(pkg.version)} };`,
  `export const coreVersion = ${JSON.stringify(pkg.novaSpaceCore)};`, ""
];
writeFileSync(file("src/build.generated.ts"), build.join("\n"));
const placeholder = 'require("./info.cjs")';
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
