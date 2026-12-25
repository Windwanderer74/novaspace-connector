"use strict";
const { parseFragment } = require("parse5");
function passages(path, text) {
  const ranges = [];
  if (/\.html?\.txt$/i.test(path)) {
    const tree = parseFragment(text, { sourceCodeLocationInfo: true });
    const visit = (node) => {
      if (node.tagName === "p" && node.namespaceURI === "http://www.w3.org/1999/xhtml") {
        const location = node.sourceCodeLocation;
        const children = node.childNodes;
        if (location?.startTag && location.endTag && children.length === 1 && children[0].nodeName === "#text" && children[0].value.trim()) {
          ranges.push({
            start: location.startTag.endOffset,
            end: location.endTag.startOffset,
            text: children[0].value,
            label: node.attrs.find((a) => a.name === "class")?.value || "Absatz",
            html: true
          });
        }
      } else {
        for (const child of node.childNodes || []) visit(child);
      }
    };
    visit(tree);
  } else if (/\.(?:txt|md)$/i.test(path)) {
    for (const match of text.matchAll(/[^\r\n]+/g)) {
      const value = match[0].trim();
      if (value) {
        const start = match.index + match[0].indexOf(value);
        ranges.push({ start, end: start + value.length, text: value, label: "Textzeile", html: false });
      }
    }
  }
  return ranges;
}
function pack(fields, failed = false) {
  return { isError: failed, structuredContent: fields, content: [{ type: "text", text: JSON.stringify(fields) }] };
}
function failure(message) {
  return pack({ verified: false, message }, true);
}
function verifiedRead(r, account, path) {
  const d = r?.structuredContent;
  return !r?.isError && d?.versionVerified === true && d.account === account && d.path === path && typeof d.fileId === "string" && d.fileId.length > 0 && typeof d.etag === "string" && /^"[^"\r\n]+"$/.test(d.etag) && typeof d.text === "string";
}
function changedParagraph(record, candidate) {
  const { d, ranges } = record;
  const ending = d.text.match(/(?:\r\n|\n|\r)$/)?.[0];
  if (ending && !/[\r\n]$/.test(candidate)) candidate += ending;
  const proposed = passages(d.path, candidate);
  if (proposed.length !== ranges.length) return null;
  const i = proposed.findIndex((range, index) => range.text !== ranges[index].text);
  if (i < 0 || i >= 250) return null;
  const before = ranges[i], after = proposed[i];
  if (candidate.slice(after.start, after.end).includes("<") || d.text.slice(0, before.start) !== candidate.slice(0, after.start) || d.text.slice(before.end) !== candidate.slice(after.end)) return null;
  return { index: i, text: after.text };
}
var TextPassages = class {
  constructor(account) {
    this.account = account;
    this.reads = /* @__PURE__ */ new Map();
    this.sequence = 0;
  }
  clear() {
    this.reads.clear();
  }
  observe(path, response) {
    if (!verifiedRead(response, this.account, path)) return response;
    const d = response.structuredContent;
    for (const [key2, record] of this.reads) if (record.d.path === path) this.reads.delete(key2);
    const ranges = passages(path, d.text);
    if (!ranges.length) return response;
    const key = "L" + ++this.sequence;
    if (this.reads.size >= 4) this.reads.delete(this.reads.keys().next().value);
    this.reads.set(key, { d, ranges });
    const items = ranges.slice(0, 250).map((range, i) => ({
      stelle: key + "-P" + (i + 1),
      bezeichnung: range.label,
      anfang: range.text.slice(0, 120)
    }));
    const edit = { werkzeug: "files_replace_text", gesamt: ranges.length, stellen: items };
    return {
      ...response,
      structuredContent: { ...d, textEdit: edit },
      content: [{ type: "text", text: JSON.stringify({ textEdit: edit }) }, ...response.content]
    };
  }
  async recoverHtmlUpdate(args, call) {
    if (!/\.html?\.txt$/i.test(args?.path) || typeof args.text !== "string") return null;
    const raw = args.text;
    const encoded = !/[\r\n]/.test(raw) && (/=\\+"/.test(raw) || />\\+(?:r\\+n|n|r)\s*</.test(raw));
    const strong = typeof args.etag === "string" && /^"[^"\r\n]+"$/.test(args.etag);
    if (strong && !encoded) return null;
    const entry = [...this.reads].find(([, r]) => r.d.path === args.path);
    if (!entry || args.etag !== entry[1].d.etag && args.etag !== entry[1].d.etag.slice(1, -1))
      return failure("Für diese Datei und Versionskennung fehlt eine passende Lesefassung. Datei neu lesen.");
    if (Buffer.byteLength(raw, "utf8") > 6 * 131072) return failure("Textvorschlag ist zu groß.");
    let candidate = raw;
    if (encoded) {
      try {
        candidate = JSON.parse('"' + raw + '"');
      } catch {
        return failure("HTML-Textvorschlag enthält uneinheitliche JSON-Escapierung.");
      }
      if (JSON.stringify(candidate).slice(1, -1) !== raw)
        return failure("Textdarstellung nicht eindeutig. Den Absatz über files_replace_text auswählen.");
    }
    if (Buffer.byteLength(candidate, "utf8") > 131072) return failure("Textvorschlag ist zu groß.");
    const [key, record] = entry;
    const edit = changedParagraph(record, candidate);
    if (!edit) return failure("Keine eindeutige einzelne Absatzänderung. Bitte die Stelle aus files_read_text verwenden.");
    return this.replace({ stelle: key + "-P" + (edit.index + 1), neuerText: edit.text }, call, true);
  }
  async replace(args, call, returnNativeProof = false) {
    const id = /^(L[1-9]\d*)-P([1-9]\d*)$/.exec(args?.stelle);
    const record = id && this.reads.get(id[1]);
    const range = record && Number(id[2]) <= 250 && record.ranges[Number(id[2]) - 1];
    if (!range) return failure("Stelle unbekannt. Datei mit files_read_text lesen und eine angezeigte Stelle wählen.");
    const value = args.neuerText;
    if (typeof value !== "string" || !value.trim() || /[\r\n\x00]/.test(value))
      return failure("Einen Absatz als einzeiligen Klartext angeben.");
    const { d } = record;
    const insert = range.html ? value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;") : value;
    const next = value === range.text ? d.text : d.text.slice(0, range.start) + insert + d.text.slice(range.end);
    if (Buffer.byteLength(next, "utf8") > 131072) return failure("Bearbeitete Datei überschreitet die Textgrößengrenze.");
    this.reads.delete(id[1]);
    const current = await call("files_read_text", { path: d.path });
    if (current.isError) return current;
    if (!verifiedRead(current, this.account, d.path) || current.structuredContent.fileId !== d.fileId || current.structuredContent.etag !== d.etag || current.structuredContent.text !== d.text)
      return failure("Dateifassung hat sich geändert. Bitte neu lesen und die Stelle erneut auswählen.");
    if (next === d.text) return pack({ verified: true, changed: false, path: d.path, text: value });
    const write = await call("files_update_text", { path: d.path, etag: d.etag, text: next });
    if (write.isError) return write;
    const result = write.structuredContent;
    if (!verifiedRead(write, this.account, d.path) || result.verified !== true || result.writeAccepted !== true || result.fileId !== d.fileId || result.text !== next)
      return failure("Schreibstand unbestätigt. Datei erneut lesen, bevor du eine weitere Änderung versuchst.");
    if (returnNativeProof) {
      const proof = { stelle: args.stelle, volltextVerglichen: true };
      return {
        ...write,
        structuredContent: { ...result, absatzAenderung: proof },
        content: [...write.content || [], { type: "text", text: JSON.stringify({ absatzAenderung: proof }) }]
      };
    }
    return pack({ verified: true, changed: true, path: d.path, fileId: d.fileId, text: value });
  }
};
function passageTool(edits, call) {
  return {
    name: "files_replace_text",
    description: "Für eine einzelne Textänderung diesen Befehl verwenden. Datei mit files_read_text lesen, in textEdit.stellen den gewünschten Absatz auswählen, dessen Stelle und neuen Wortlaut angeben. Der Connector schützt die Fassung und prüft den vollständigen gespeicherten Text.",
    parametersJsonSchema: {
      type: "object",
      additionalProperties: false,
      required: ["stelle", "neuerText"],
      properties: {
        stelle: { type: "string", description: "Kennung der gelesenen Stelle, z. B. L1-P2." },
        neuerText: { type: "string", description: "Nur der gewünschte Absatz als Klartext." }
      }
    },
    implementation: (args, ctx) => edits.replace(args, (name, data) => call(name, data, ctx))
  };
}
module.exports = { TextPassages, passageTool };
