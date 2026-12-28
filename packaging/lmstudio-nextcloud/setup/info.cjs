// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";
// Render public build metadata only. Never infer the installed control app
// from the cloud product, registry protocol or connector version.
const { version, novaSpaceCore } = require("../package.json");
const messages = require("./messages.json");
const result = {};
for (const language of ["de", "en"]) {
  const words = messages[language];
  result[language] = {
    ...words,
    buildInfo: words.buildInfo.replace("{version}", version).replace("{core}", novaSpaceCore)
  };
}
module.exports = result;
