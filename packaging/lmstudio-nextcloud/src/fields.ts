// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Field metadata only. Never read a profile, a path or a grant to select a language.
import { createConfigSchematics } from "@lmstudio/sdk";

import words = require("../setup/messages.json");

export type LabelMode = "both" | "de" | "en";
type Keys = keyof typeof words.de & keyof typeof words.en;
type Field = { [K in Keys]: K extends `field.${string}` ?
  `${K}.hint` extends Keys ? K : never : never }[Keys];

// Keep the German title at the switch and put the English name first in the
// help line. The wizard uses the same keys in the same order.
export function buildFields(mode: LabelMode) {
  function label(key: Field) {
    const hint = `${key}.hint` as const;
    const de = words.de[key], en = words.en[key];
    if (mode === "both") return {
      displayName: de,
      subtitle: key === "field.actor" ? en : en + " · " + words.en[hint] + " / " + words.de[hint]
    };
    return {
      displayName: words[mode][key],
      ...(key === "field.actor" ? {} : { subtitle: words[mode][hint] })
    };
  }
  return createConfigSchematics()
    .field("distribution", "string", label("field.distribution"), "")
    .field("setup", "boolean", label("field.setup"), false)
    .field("granted", "boolean", label("field.granted"), false)
    .field("changes", "boolean", label("field.changes"), false)
    .field("transfers", "boolean", label("field.transfers"), false)
    .field("connectionInfo", "boolean", label("field.connectionInfo"), false)
    .field("filter", "string", label("field.filter"), "")
    .field("file", "string", label("field.file"), "")
    .field("enabled", "boolean", label("field.enabled"), false)
    .field("provision", "boolean", label("field.provision"), false)
    .field("binary", "string", label("field.binary"), "")
    .field("profile", "string", label("field.profile"), "")
    .field("actor", "string", label("field.actor"), "")
    .build();
}
