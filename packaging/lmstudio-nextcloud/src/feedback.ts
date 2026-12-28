// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
import type { StartupLanguage } from "./startup";

// These are local messages only. Never translate file contents, tool metadata or remote text.
const de = {
  noContent: "Kein Inhalt. Freigabe, Verbindung und Testdatei prüfen.",
  stopped: "Kein bestätigtes Ergebnis. Freigabe und Verbindung prüfen.",
  uncertain: "Änderung nicht bestätigt. Ziel neu lesen. Den Auftrag nicht automatisch wiederholen.",
  invalid: "Die Eingaben passen nicht zur freigegebenen Funktion.",
  confirmTransfer: "Übertragung im Browser bestätigen oder abbrechen.",
  cancelled: "Dateiübertragung nicht ausgeführt.",
  unconfirmed: "Dateiübertragung nicht bestätigt. Ziel prüfen und nicht erneut ausführen.",
  denied: {
    function_access_disabled: "Diese Funktion ist für die Verbindung nicht freigegeben.",
    function_area_disabled: "Der Bereich für diese Funktion ist in der Verbindung ausgeschaltet.",
    function_write_disabled: "In diesem Bereich darf die Verbindung nur lesen.",
    connection_disabled: "Die KI-Verbindung ist ausgeschaltet.",
    connection_unavailable: "Die Verbindung ist nicht aktiv oder konnte nicht bestätigt werden.",
    app_access_disabled: "Der Zugriff auf diese App ist für die Verbindung ausgeschaltet.",
    app_write_disabled: "In dieser App darf die Verbindung nur lesen.",
    connection_changed: "Die Freigabe hat sich während der Abfrage geändert oder ließ sich nicht bestätigen. Das Ergebnis wird nicht angezeigt."
  },
  dialog: {
    title: "NovaSpace · Datei übertragen",
    heading: "Dateiübertragung",
    checking: "Übertragung wird geprüft.",
    fileLabel: "Lokale Datei auswählen",
    confirm: "Bestätigen",
    cancel: "Abbrechen",
    upload: "Neue Datei hochladen",
    download: "Datei herunterladen",
    uploadHint: "Wähle die Datei für genau diesen Zielpfad aus. Maximal 50 MiB. Vorhandene Dateien bleiben erhalten.",
    downloadHint: "Prüfe die Adresse und den Dateipfad vor dem Download.",
    startUpload: "Datei jetzt hochladen",
    startDownload: "Download starten",
    invalidSize: "Wähle eine nicht leere Datei bis 50 MiB.",
    cancelled: "Abgebrochen. Du kannst diesen Tab schließen.",
    sending: "Datei wird übertragen …",
    uploaded: "Upload bestätigt. Du kannst diesen Tab schließen.",
    delivered: "An den Browser übergeben. Prüfe deinen Download.",
    failure: "Übertragung nicht bestätigt. Bitte zuerst den Stand in Nextcloud prüfen."
  }
};

type Feedback = {
  [K in keyof typeof de]: typeof de[K] extends string ? string : Record<keyof typeof de[K], string>
};

const en: Feedback = {
  noContent: "No content returned. Check the permissions, connection and test file.",
  stopped: "No confirmed result. Check the permissions and connection.",
  uncertain: "The change could not be confirmed. Read the target again. Do not retry automatically.",
  invalid: "The inputs do not match the approved tool.",
  confirmTransfer: "Confirm or cancel the file transfer in your browser.",
  cancelled: "The file transfer did not take place.",
  unconfirmed: "The file transfer could not be confirmed. Check the target. Do not repeat the transfer.",
  denied: {
    function_access_disabled: "This connection does not have permission to use this tool.",
    function_area_disabled: "The section containing this tool is turned off for this connection.",
    function_write_disabled: "This connection has read-only access to this section.",
    connection_disabled: "The AI connection is turned off.",
    connection_unavailable: "The connection is inactive or could not be verified.",
    app_access_disabled: "Access to this app is turned off for this connection.",
    app_write_disabled: "This connection has read-only access to this app.",
    connection_changed: "Permissions changed during the request or could not be verified. The result is withheld."
  },
  dialog: {
    title: "NovaSpace · Transfer a file",
    heading: "File transfer",
    checking: "Checking the transfer.",
    fileLabel: "Choose a local file",
    confirm: "Confirm",
    cancel: "Cancel",
    upload: "Upload a new file",
    download: "Download a file",
    uploadHint: "Choose the file to upload to this exact path. Maximum size 50 MiB. Existing files will not be overwritten.",
    downloadHint: "Check the address and file path before downloading.",
    startUpload: "Upload file now",
    startDownload: "Start download",
    invalidSize: "Choose a non-empty file of up to 50 MiB.",
    cancelled: "Cancelled. You can close this tab.",
    sending: "Transferring file …",
    uploaded: "Upload confirmed. You can close this tab.",
    delivered: "File handed to your browser. Check your downloads.",
    failure: "The transfer could not be confirmed. Check the file in Nextcloud first."
  }
};

export function feedback(language: StartupLanguage): Feedback {
  return language === "en" ? en : de;
}

// The original eight access codes are the complete allowlist. Do not expose arbitrary outcomes.
export function denial(text: Feedback, outcome: unknown): string | undefined {
  if (typeof outcome !== "string" || !Object.hasOwn(text.denied, outcome)) return undefined;
  return text.denied[outcome as keyof Feedback["denied"]];
}

// Status messages are optional. A host display error must never change a tool result.
export function reportStatus(ctx: {status?: (text:string) => unknown}, message:string) {
  try {
    void Promise.resolve(ctx.status?.(message)).catch(() => {});
  } catch { /* Older hosts can reject a status update synchronously. */ }
}
