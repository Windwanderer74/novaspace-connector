# NovaSpace für Nextcloud · Deutsch / English

**Version 0.3.0 · `novaspace/nextcloud-connector`**

Lass dein Modell in LM Studio einen freigegebenen Ordner deiner eigenen Nextcloud auflisten. Du bestimmst, welche Inhalte und Funktionen das Modell verwenden darf. Du brauchst kein NovaSpace-Konto.

Ask your model in LM Studio to list a shared folder in your own Nextcloud. You choose the content and tools it can use. No NovaSpace account is required.

ZIP 0.3.0 · Revision 4. Prüfe die angebotene Version im Hub. Check the version available in the Hub.

Anleitungen zur 0.2.0 / Earlier guides for 0.2.0 · [Deutsche Anleitung](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/packaging/lmstudio-nextcloud/README.md) · [English quick start](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md) · [207 tools explained](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/packaging/lmstudio-nextcloud/TOOLS.en.md)

## Deutsch

Du brauchst eine eigene Nextcloud mit der [Steuer-App](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.3.md), ein separates Dienstkonto und die Zustimmung der Administration. Der Connector läuft unter Linux oder Windows mit WSL. Nutze ein normales Linux-Konto mit Node.js ab 22.13.

1. Wähle im [Hub](https://lmstudio.ai/novaspace/nextcloud-connector) **Run in LM Studio** und bestätige die Installation. Lade ein lokales Modell und öffne einen neuen Chat. Aktiviere unter **Integrations** den Eintrag **novaspace/nextcloud-connector** ohne den Zusatz **DEV**.
2. Wähle unter **Sprache / Language** die gewünschte Sprache. Alle 13 Einstellungen zeigen beide Feldnamen. Meldungen, neue Einrichtungen und Transfers folgen der Auswahl ab dem nächsten Aufruf. Der Sprachwechsel im Browser wirkt sofort und nur im offenen Tab.
3. Unter Windows bei mehreren WSL-Umgebungen die gewünschte Distribution eintragen. Fehlt Node.js in WSL, aktiviere auf Windows x64 **Node.js für WSL bereitstellen** und lass den eigenen Pfad leer. Die Einrichtung lädt einmalig rund 30 MiB von nodejs.org. Lass den Schalter danach an.
4. Schalte **Einrichtung im Browser öffnen** ein. Bleibt der Browser geschlossen, sende im neuen Chat eine kurze Nachricht wie „Hallo“. Bei einem vorhandenen Profil prüfe die Adresse und das Dienstkonto und wähle **Zugriff prüfen**.
5. Bei einer neuen Verbindung gleiche die Cloud-Adresse und den vollständigen Fingerabdruck des öffentlichen Schlüssels mit der Administration ab. Die Steuer-App 0.6.3 erfordert eine manuelle Bestätigung. Wenn in der Verwaltung **Öffentliche Datei auswählen** erscheint, kann die Administration dort das öffentliche Profil importieren. Vorhandene Schlüssel beibehalten. Gib das App-Passwort des Dienstkontos erst nach Bestätigung des Schlüssels und nur im lokalen Assistenten ein.
6. Bestätige die Verbindung persönlich in Nextcloud. Teile einen Testordner nur lesend mit dem Dienstkonto. Gib unter **Dateien → Lesen** nur **Ordner lesen** frei. Schalte den Hauptschalter der neuen Verbindung zuletzt ein. Warte nach jeder Änderung auf **Gespeichert**.
7. Beende die Einrichtung und schalte **Einrichtung im Browser öffnen** aus. Aktiviere **Freigegebene Funktionen nutzen**. Die separate Leseprobe für eine einzelne TXT-Datei bleibt aus. Frage beispielsweise „Was liegt in /Probe?“ und verwende den Ordnernamen aus Sicht des Dienstkontos.

Das ausgewählte Modell erhält die Ergebnisse. Prüfe, wo es läuft. Das App-Passwort liegt als Klartext in einer Datei mit eingeschränkten Rechten im Linux-Profil. **Änderungen zulassen** ist anfangs aus. Bei Freigabe kann das Modell je nach Recht auch ohne weitere Rückfrage löschen, teilen oder Einladungen verschicken. Dateitransfers erfordern den Transferdienst der Cloud und eine Bestätigung im Browser. Ein Rechteentzug löscht keine Inhalte aus dem Chat.

## English

You need your own Nextcloud, the [control app](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.3.md), a separate service account and approval from your administrator. The connector runs on Linux or on Windows with WSL. Use a regular Linux account with Node.js 22.13 or later.

1. Select **Run in LM Studio** on the [Hub](https://lmstudio.ai/novaspace/nextcloud-connector) and confirm installation. Load a local model. In a new chat, open **Integrations** and enable **novaspace/nextcloud-connector**. Leave any **DEV** copy disabled.
2. Select **English** under **Sprache / Language**. All 13 settings show English names below the German ones. Messages, new setup sessions and transfers use your selection on the next call. The browser language switch takes effect immediately in that tab only.
3. On Windows, select your Linux distribution if you have several. If WSL lacks Node.js, enable **Set up Node.js in WSL** on Windows x64 and leave the custom path blank. Setup downloads about 30 MiB once from nodejs.org. Keep this option on.
4. Enable **Open setup in your browser**. If the browser stays closed, send a short message such as “Hello” in the new chat. For an existing profile, check the address and service account and select **Check access**.
5. For a new connection, compare the cloud address and full public key fingerprint with your administrator. Control app 0.6.3 requires manual approval. If **Öffentliche Datei auswählen** is available in the admin settings, the administrator can import the public profile there. Keep existing keys. After the administrator confirms the key, enter the service account’s app password only in the local setup wizard.
6. Confirm the connection yourself in Nextcloud. Share a test folder with the service account as read-only. Under **Dateien → Lesen** grant only **Ordner lesen** (list a folder). Turn on the new connection’s master switch last. Wait for **Gespeichert** (Saved) after each change.
7. Finish setup and turn off **Open setup in your browser**. Enable **Use approved tools** and leave **Read a test file** off. Ask “What’s in /Probe?” using the folder name as the service account sees it.

Your selected model receives the results. Check where it runs before sharing private data. The Linux profile stores the app password in a restricted plain-text file. **Allow changes** starts off. If enabled, some authorized actions can delete or share data or send invitations without further confirmation. File transfers require the cloud’s transfer service and browser confirmation. Revoking access cannot remove results already shown in a chat.

[NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/anleitungen#eigene-nextcloud) · [Control app 0.6.6-rc.1 for test instances](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.6-rc.1.md) · [MCP core](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) · AGPL-3.0-or-later
