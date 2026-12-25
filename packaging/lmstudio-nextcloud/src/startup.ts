// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later

export type StartupLanguage = "de" | "en";

// Keep the user-facing text separate from the key carried through the launcher.
export const startupMessages = {
  modeConflict: {
    de: "Entweder die Leseprobe oder die freigegebenen Funktionen einschalten.",
    en: "Choose either the test read or the approved tools. Only one mode can be active at a time."
  },
  profileFields: {
    de: "Linux-Profil, Kennung des Dienstkontos und absoluten TXT-Pfad prüfen.",
    en: "Check the Linux profile, service account ID and absolute path to the TXT file."
  },
  startupFailed: {
    de: "Kein Start. Profil, Freigaben, Werkzeugnamen und unter Windows WSL mit Node.js prüfen.",
    en: "The connector could not start. Check your profile, permissions and tool names. On Windows, also check WSL and Node.js."
  },
  profileMissing: {
    de: "Kein eingerichtetes Profil gefunden. Schalte „Einrichtung im Browser öffnen“ ein und bestätige die Verbindung.",
    en: "No profile is set up. Turn on “Einrichtung im Browser öffnen” (Open setup in your browser) and confirm the connection."
  },
  grantUnconfirmed: {
    de: "Unbestätigte Freigabe.",
    en: "Access has not been confirmed."
  },
  notReady: {
    de: "Die lokale Einrichtung ist noch nicht erreichbar. Prüfe die WSL-Distribution und schalte „Einrichtung im Browser öffnen“ aus und wieder ein.",
    en: "Local setup is not responding yet. Check your WSL distribution. Turn “Einrichtung im Browser öffnen” (Open setup in your browser) off and back on."
  },
  setupFailed: {
    de: "Die lokale Einrichtung konnte nicht starten. Prüfe dein Linux-Profil und den Standardbrowser.",
    en: "Local setup could not start. Check your Linux profile and default browser."
  },
  distributionName: {
    de: "Namen der WSL-Distribution prüfen.",
    en: "Check the name of the WSL distribution."
  },
  nodePath: {
    de: "Absoluten Linux-Pfad zur Node.js-Datei prüfen.",
    en: "Check the absolute Linux path to the Node.js executable."
  },
  nodeVersion: {
    de: "Die Leseprobe braucht Node.js ab 22.13 in der Linux-Umgebung.",
    en: "Reading a test file requires Node.js 22.13 or later in Linux."
  },
  distributionMissing: {
    de: "Die eingetragene WSL-Distribution ist nicht verfügbar. Prüfe ihren Namen in den Plugin-Einstellungen.",
    en: "The selected WSL distribution is unavailable. Check its name in the plugin settings."
  },
  noDistribution: {
    de: "Keine passende WSL-Distribution gefunden. Die Windows-Version braucht ein eigenes Linux in WSL.",
    en: "No suitable WSL distribution was found. On Windows, you need your own Linux distribution in WSL."
  },
  selectDistribution: {
    de: "Mehrere oder nicht eindeutig erkennbare WSL-Umgebungen. Trage unter „WSL-Distribution“ den Namen deiner Linux-Umgebung ein.",
    en: "The WSL distribution could not be determined automatically. Enter the name of your Linux distribution under “WSL-Distribution”."
  },
  platform: {
    de: "Linux oder Windows mit WSL erforderlich.",
    en: "Use Linux or Windows with WSL."
  },
  systemPath: {
    de: "Windows-Systempfad fehlt.",
    en: "The Windows system path is missing."
  },
  wslUnavailable: {
    de: "WSL ist nicht erreichbar. Prüfe, ob Windows eine Linux-Umgebung bereitstellt.",
    en: "WSL is unavailable. Check that you have a Linux distribution in WSL on Windows."
  },
  nodeConflict: {
    de: "Wähle die verwaltete Node-Laufzeit oder einen eigenen Node-Pfad in WSL.",
    en: "Choose either the managed Node.js runtime or a custom Node.js path in WSL."
  },
  accountUnavailable: {
    de: "Das Linux-Konto konnte nicht starten. Prüfe deine WSL-Distribution.",
    en: "The Linux user session could not start. Check your WSL distribution."
  },
  accountRequired: {
    de: "Für die Einrichtung ist ein normales Linux-Konto in WSL erforderlich. Prüfe den Standardbenutzer.",
    en: "Setup requires a regular Linux user account in WSL. Check the default user."
  },
  tempFolder: {
    de: "Der temporäre Windows-Ordner ist für WSL nicht erreichbar.",
    en: "WSL cannot access the temporary Windows folder."
  },
  wslPath: {
    de: "WSL-Pfad ungültig.",
    en: "The WSL path is invalid."
  },
  nodeUnavailable: {
    de: "Node.js startet im WSL-Konto nicht. Aktiviere „Node.js für WSL bereitstellen“ oder prüfe den eigenen Node-Pfad.",
    en: "Node.js could not start in your WSL account. Turn on “Node.js für WSL bereitstellen” (Set up Node.js in WSL) or check your custom Node.js path."
  },
  invalidProfile: {
    de: "Profil oder Connector ungültig.",
    en: "The profile or connector is invalid."
  },
  nodeDownload: {
    de: "Der geprüfte Node-Download von nodejs.org ist fehlgeschlagen. Prüfe den Internetzugang oder gib deine eigene Node-Datei in WSL an.",
    en: "Could not download and verify Node.js from nodejs.org. Check your internet connection or specify your own Node.js executable in WSL."
  },
  runtimeRequirements: {
    de: "Die lokale Node-Laufzeit benötigt WSL auf x64 mit tar, xz, einem normalen Linux-Konto und einem intakten Laufzeitordner. Vorhandene Dateien bleiben erhalten.",
    en: "The local Node.js runtime requires x64 WSL, tar, xz, a regular Linux account and an intact runtime folder. Existing files are kept."
  },
  setupFirst: {
    de: "Öffne zuerst die Einrichtung im Browser, um Node.js im WSL-Konto bereitzustellen.",
    en: "Open setup in your browser first to install Node.js in your WSL account."
  },
} as const satisfies Record<string, Record<StartupLanguage, string>>;

export type StartupKey = keyof typeof startupMessages;

export class StartupIssue extends Error {
  readonly key: StartupKey;
  constructor(key: StartupKey, language: StartupLanguage = "de") {
    super(startupMessages[key][language === "en" ? "en" : "de"]);
    this.key = key;
  }
}
