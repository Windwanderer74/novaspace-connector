// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Keep the helper and its page available in a single LM Studio bundle.
const { readFileSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const file = name => resolve(__dirname, "..", name);
const page = readFileSync(file("setup/view.html"), "utf8");
const source = readFileSync(file("setup/entry.cjs"), "utf8");
const marker = /^const PAGE = \/\* embed \*\/ .*;$/m;
if (!marker.test(source) || !page.includes("</html>")) throw new Error("Einrichtungsseite fehlt.");
const bundled = source.replace(marker, () => "const PAGE = " + JSON.stringify(page) + ";");
writeFileSync(file("src/setup.generated.ts"), "export const setupSource: string = " + JSON.stringify(bundled) + ";\n");
