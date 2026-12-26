<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace-Steuer-App 0.6.6-rc.3 · Nextcloud

[Deutsch](#deutsch) · [English](#english)

## Deutsch

**Vorabversion für eine separate Testinstanz mit Nextcloud 34 oder 35.** Die Administration installiert den **NovaSpace KI Connector** (`novaspace_platform`) auf dem Server. Unter **KI-Verbindungen** entscheidest du, was deine KI tun darf.

[Steuer-App und Quellcode (tar.gz)](../downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz?raw=true) · [SHA-256-Prüfsumme](../downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz.sha256?raw=true)

> **Du hast schon eine Steuer-App?** Lass den bisherigen App-Ordner an seinem Platz. Lies zuerst [Update von 0.6.3](#update-von-063) oder [Update von 0.6.6-rc.1](#update-von-066-rc1).

**LM Studio mit deiner eigenen Nextcloud** funktioniert nur mit der Steuer-App. Zusätzlich brauchst du ein separates Dienstkonto ohne Adminrechte und das [Plugin 0.2.0 für die eigene Nextcloud](https://github.com/Windwanderer74/novaspace-connector/blob/main/packaging/lmstudio-nextcloud/README.md) auf dem Rechner. Ein Konto auf novaspace.info brauchst du dafür nicht. Hast du eine Einladung zu NovaSpace, melde dich dort an und wähle **KI einrichten → In LM Studio installieren**. Für diesen Weg installierst du selbst keine Server-App.

| Was liegt vor? | Wo geht es weiter? |
| --- | --- |
| Noch keine Steuer-App | [Archiv prüfen](#vor-dem-einbau) und [App installieren](#neuinstallation) |
| Erst einmal einen Auftrag formulieren | [Prompteditor](#prompteditor) in der installierten App |
| App 0.6.3 oder 0.6.6-rc.1 | [Update vorbereiten](#update-vorbereiten), bevor der alte App-Ordner ausgetauscht wird |
| Die Administration hat die App bereits eingerichtet | [Persönliche Verbindung](#persönliche-verbindung) |

### Prompteditor

Öffne **KI-Verbindungen → Prompteditor**. Auf dem Handy findest du ihn über **Menü**. Schon vor der ersten Verbindung kannst du in deiner Nextcloud einen Auftrag für deine KI formulieren.

1. Wähle eine der acht Aufgaben. Unter **Sprache des Prompts** wählst du Deutsch oder Englisch unabhängig von der Sprache deiner Nextcloud. Der Editor benötigt JavaScript.
2. Unter **Arbeitsbezug (optional)** kannst du etwa einen Projektnamen ergänzen. Dein Hinweis wird mitkopiert. Lass Passwörter und Schlüssel weg. Unter **Antwort anpassen** wählst du Umfang, Umgang mit Unklarheiten und Ton.
3. Prüfe **Dein Systemprompt**. Mit **Text bearbeiten** kannst du direkt im Text schreiben. **Zurück zur Vorlage** verwirft diese freien Änderungen. Kopiere sie vorher, wenn du sie behalten möchtest.
4. Wähle **Prompt kopieren**. Falls dein Browser das verhindert, wähle **Text markieren** und kopiere den Text manuell. Füge ihn bei Bedarf als Systemanweisung in deinem KI-Programm ein und stelle anschließend deine konkrete Frage im Chat.

<details>
<summary>Die acht Aufgaben im Prompteditor</summary>

| Bereich | Aufgaben |
| --- | --- |
| Projekte bearbeiten | Bestehendes Projekt weiterführen · Nächsten Projektschritt planen |
| Unterlagen verstehen | Unterlagen suchen und belegen · Eine Unterlage verstehen |
| Arbeit organisieren | Aufgaben mit Deck ordnen · Termine überblicken und planen · Mailtext vorbereiten |
| KI einrichten | Verbindung und Freigaben prüfen |

</details>

**Mailtext vorbereiten** bittet die KI um einen Betreff und einen Text im Chat. Das Postfach bleibt geschlossen. Die Vorlage sieht weder das Speichern eines Entwurfs noch den Versand vor.

Der Editor arbeitet im Browser. Er speichert oder versendet deine Eingaben nicht, fragt keine Kontodaten ab, ändert keine Rechte und ruft keine externe KI auf. **Welche Werkzeuge passen dazu?** zeigt Beispiele aus dem Katalog. Deine Verbindung, die Freigaben und der Chat bestimmen, welche du tatsächlich verwenden kannst.

Die Website-Auswahl gehört zum NovaSpace-Portal. Das Nextcloud-Plugin 0.2.0 bietet keine Formulare, Lesezeichen oder Speicherung von Mailentwürfen an.

### Vor dem Einbau

Lege Archiv und Prüfsummendatei in einem leeren Ordner außerhalb des Webverzeichnisses ab. Prüfe und entpacke das Archiv dort.

```sh
sha256sum -c novaspace-platform-app-0.6.6-rc.3.tar.gz.sha256 &&
  tar -xzf novaspace-platform-app-0.6.6-rc.3.tar.gz
```

Prüfe in `novaspace_platform/appinfo/info.xml` die Version **0.6.6-rc.3**. Führe die folgenden PHP-Befehle im Nextcloud-Stammverzeichnis mit dem Betriebssystemkonto und der PHP-Version der Instanz aus.

### Neuinstallation

1. Prüfe mit `php occ app:list`, ob die App bereits vorhanden ist. Bei einer bestehenden Installation folge dem Updateweg. Lege auch bei einem vorhandenen App-Ordner oder einer Verknüpfung keine zweite Kopie an.
2. Lege den entpackten Ordner `novaspace_platform` im konfigurierten App-Verzeichnis ab. Führe `php occ app:enable novaspace_platform` aus. Prüfe mit `php occ app:list`, dass **0.6.6-rc.3** aktiviert ist.
3. Richte das separate Dienstkonto ein. Öffne in LM Studio `novaspace/nextcloud-connector` und schalte **Einrichtung im Browser öffnen** ein. Erstelle im Assistenten ein Profil für deine Cloud. Gib nur die öffentliche Datei `trusted-gateway.json` an die Administration. Privater Schlüssel und App-Passwort bleiben auf dem Connector-Rechner.
4. Öffne als Administrator **Verwaltung → Sicherheit → NovaSpace KI Connector**. Bei einer leeren Einrichtung wähle **Öffentliche Datei auswählen** und öffne die öffentliche Datei. Der Schlüssel gilt für die gesamte Instanz. Vergleiche Cloud-Adresse und vollständigen SHA-256-Fingerabdruck über einen unabhängigen, vertrauten Weg mit dem Connector. Nur bei Übereinstimmung und einem vertrauenswürdigen Betreiber wähle **Angaben stimmen überein – Schlüssel bestätigen**. Ein vorhandenes Profil lässt sich hier nicht ersetzen.

Weiter mit der [persönlichen Verbindung](#persönliche-verbindung).

### Update vorbereiten

Prüfe zuerst das [neue Archiv](#vor-dem-einbau). Halte Änderungen und Hintergrundaufträge an. Sichere Datenbank, Konfiguration, Daten und den vollständigen alten App-Ordner einschließlich `appinfo/trusted-gateway.json` zusammen. Prüfe mit `php occ app:list` die Ausgangsversion und mit `php occ config:system:get overwrite.cli.url` die Cloud-Adresse einschließlich eines möglichen Unterpfads. Bei ungeklärten Abweichungen halte an.

#### Update von 0.6.3

Diese Schritte gelten für die ursprüngliche öffentliche 0.6.3. Beginne mit der [gemeinsamen Vorbereitung](#update-vorbereiten). **Der alte App-Ordner muss noch an seinem Platz sein.**

1. Lege [prepare-063.php](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/prepare-063.php) und [die Prüfsumme](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/prepare-063.php.sha256) als Originaldateien außerhalb des Webverzeichnisses ab. Prüfe dort `sha256sum -c prepare-063.php.sha256`. Ersetze in den folgenden Befehlen den Beispielpfad durch den tatsächlichen Pfad.
2. Im Nextcloud-Stammverzeichnis führe `php /pfad/zu/prepare-063.php --check` aus. Bei `NS48_STOP` halte an und bewahre die Sicherung auf. Bei `NS48_EMPTY` ohne Profil und Verbindungen geht es direkt zum [App-Wechsel](#app-wechsel).
3. Bei `NS48_CHECK` vergleiche die angezeigte Cloud-Adresse und die vollständige Schlüsselkennung mit den unabhängig bekannten Angaben des bisherigen Connectors. Die Kennung ist der SHA-256-Wert des öffentlichen PEM-Schlüssels einschließlich des letzten Zeilenumbruchs. Die Prüfsumme des Archivs dient nur der Dateiprüfung.
4. Nur bei Übereinstimmung führe `php /pfad/zu/prepare-063.php --prepare=FINGERABDRUCK` mit der tatsächlichen 64-stelligen Kennung in Kleinbuchstaben aus. Dieser Schritt speichert die vorbereitete Übernahme. Prüfe erneut mit `--check`. Erst wenn `NS48_PREPARED` mit derselben Adresse und Schlüsselkennung erscheint, gehe zum [App-Wechsel](#app-wechsel). Prüfe auch eine bereits vorbereitete Übernahme auf diese Weise.

#### Update von 0.6.6-rc.1

Verwende `prepare-063.php` ausschließlich mit der ursprünglichen 0.6.3. Nach der [gemeinsamen Vorbereitung](#update-vorbereiten) prüfe als Administrator unter **Sicherheit → NovaSpace KI Connector**, wo das Profil liegt.

- **Profil in Nextcloud gespeichert** oder **noch kein Profil und keine Verbindungen**. Halte die bisherige Schlüsselkennung fest, sofern vorhanden. Gehe zum App-Wechsel.
- **Übernahme aus 0.6.3 noch offen**. Prüfe zuerst die frühere Vorbereitung, Cloud-Adresse und Sicherung. Wenn nur die Adresse abwich, stelle die korrekte ursprüngliche Zuordnung wieder her. Beim Update kann die App die vorbereitete Übernahme erneut prüfen.
- **Profil in der bisherigen Konfigurationsdatei** oder **Ursache der Sperre unbekannt**. Halte an. Ein Ordnerwechsel kann das bisherige Profil entfernen. Dieser Leitfaden deckt dafür keine Migration ab.

#### App-Wechsel

1. Sichere den bisherigen App-Ordner außerhalb aller App-Pfade. Ersetze den Ordner vollständig durch den geprüften neuen Ordner. Lass den mitgelieferten Platzhalter `appinfo/trusted-gateway.json` unverändert.
2. Führe `php occ upgrade` aus. Prüfe anschließend `php occ status` und `php occ app:list`. Es darf kein Datenbankupdate ausstehen. Prüfe, ob die App in Version **0.6.6-rc.3** aktiv ist.
3. Auch nach erfolgreichem Nextcloud-Update kann die KI-Verbindung gesperrt sein. Vergleiche unter **Sicherheit → NovaSpace KI Connector** Aussteller und Schlüsselkennung mit dem bisherigen Profil. Prüfe bestehende Freigaben, bewusst gesperrte Funktionen und frühere Widerrufe vor der Wiederaufnahme.

**Bei `NS48_PROFILE_REVIEW`** bleibt die Verbindung gesperrt. Prüfe Sicherung, ursprüngliche Cloud-Adresse und Profil. Nur bei nachweislich vorbereiteter Übernahme und geklärter Ursache kann `php occ novaspace:gateway:finish` die Übernahme abschließen. Der Befehl kann Daten ändern. `NS48_PROFILE_IMPORTED` meldet die Übernahme. `NS48_UNCHANGED database` bedeutet, dass bereits ein Datenbankprofil vorliegt. `NS48_UNCHANGED empty` ist nur bei einer tatsächlich leeren Einrichtung zu erwarten. Bei fehlender Vorbereitung oder ungeklärtem Ergebnis halte an und stelle bei Bedarf den gesamten zusammengehörigen Sicherungsstand wieder her.

### Persönliche Verbindung

1. Sobald die Administration den Schlüssel bestätigt hat, schließe die Profilprüfung im lokalen Assistenten ab. Öffne für eine neue Verbindung den Einrichtungslink im persönlichen Konto. Prüfe Konto, Kennung des Anschlusses und technischen Zugang. Wähle nur bei Übereinstimmung **Verbindung bestätigen**. Neue Verbindungen starten ausgeschaltet. Beim erneuten Bestätigen einer widerrufenen Verbindung können frühere Rechte wieder gelten.
2. Verwende für die Probe eine eigene Testverbindung. Teile nur eine harmlose UTF-8-Textdatei mit dem Dienstkonto zum Lesen. Öffne **KI-Verbindungen** und wähle die Testverbindung. Lass den Hauptschalter zunächst aus. Auf dem Handy öffnet **Menü** die Bereichsauswahl.
3. Wähle **Arbeit → Dateien → Lesen**. Aktiviere nur **Textdatei lesen**. Schalte den Hauptschalter zuletzt ein und warte auf **Gespeichert**. Bei unklarem Speicherstand lade die Seite neu und prüfe die Auswahl.
4. Schließe die Einrichtung im Assistenten ab. Schalte in LM Studio **Einrichtung im Browser öffnen** und **Freigegebene Funktionen nutzen** aus. Trage unter **Testdatei in der Nextcloud** den Pfad aus Sicht des Dienstkontos ein. Schalte nur **Leseprobe aktivieren** ein.
5. Lies die Testdatei über den Connector. Deaktiviere in Nextcloud **Textdatei lesen**, warte auf **Gespeichert** und ändere selbst den Testtext. Prüfe am Ergebnis eines neuen Werkzeugaufrufs, ob das Lesen gesperrt ist. Eine alte Chatantwort belegt keine Sperre. Schalte am Ende die Leseprobe und den Hauptschalter aus.

**Verbindung verwalten → Verbindung widerrufen** sperrt weitere Aufrufe. Laufende Aufrufe können noch abschließen. Direkte Dateifreigaben und App-Passwörter verwaltest du getrennt.

### Sprache und verfügbare Funktionen

Bei englischer Nextcloud-Sprache erscheint die Seite **AI connections** auf Englisch, sonst auf Deutsch. Die Sprache im LM-Studio-Plugin wählst du unabhängig davon. Die Steuer-App legt die erlaubten Zugriffe fest. In LM Studio kannst du die Auswahl für den Chat weiter eingrenzen. Ein dort eingeschaltetes Thema gibt dir keine zusätzlichen Rechte in der Cloud.

Unter **Tabellen** findest du 21 reguläre Funktionen. Der Nextcloud-Connector 0.2.0 kann davon bei vollständiger Tabellenfreigabe 20 ohne Dateizugriff nutzen. Für den Dokumenteintrag braucht er zusätzlich Lese- und Downloadrechte an der Datei. Die drei **Sonderfunktionen für die Betreiberinstallation** sind separat aufgeführt. Der Connector 0.2.0 bietet sie auch bei eingeschalteter Freigabe nicht an.

**ChatGPT** braucht zusätzlich einen von außen erreichbaren HTTPS-Dienst. **NovaSpace ULC** richtet sich an lokale Programme, die MCP über stdio unterstützen. Das ULC-Testpaket bringt eine ältere App für eine eigene Testumgebung mit. Überschreibe damit keine bestehende Installation.

### Prüfstand

Die App ist für Nextcloud 34 und 35 vorgesehen. In einer isolierten Nextcloud 35.0.4 mit SQLite wurden eine Neuinstallation und die Profilübernahme aus 0.6.3 direkt sowie über 0.6.6-rc.1 geprüft. Menüs und Sprachwahl wurden zusätzlich mit den entsprechenden Nextcloud-34- und 35-Quellständen getestet.

In Chromium wurden die acht Vorlagen vor und nach dem Verbinden geprüft. Der Editor kopierte den angezeigten Text. Die Freigabeformulare blieben unverändert. Mit dem Plugin 0.2.0 und einem SDK-Testprogramm unter Node.js 22 und 24 gelang der Lesezugriff in beiden Sprachen. Nach Entzug der Lesefunktion und nach Widerruf der Verbindung gab es keine neue Dateianfrage. Die LM-Studio-Oberfläche und ein Modellchat waren nicht Teil dieser Tests.

## English

**Release candidate for a separate Nextcloud 34 or 35 test instance.** Your administrator installs **NovaSpace KI Connector** (`novaspace_platform`) on the server. Under **AI connections** you choose what your AI can do.

[Control app and source code (tar.gz)](../downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz?raw=true) · [SHA-256 checksum](../downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz.sha256?raw=true)

> **Already using the control app?** Keep the existing app directory in place. Start with [Upgrade from 0.6.3](#upgrade-from-063) or [Upgrade from 0.6.6-rc.1](#upgrade-from-066-rc1).

**Connecting LM Studio to your own Nextcloud requires the control app.** You also need a separate service account without admin rights and the [Nextcloud plugin 0.2.0](https://github.com/Windwanderer74/novaspace-connector/blob/main/packaging/lmstudio-nextcloud/QUICKSTART.en.md) on your computer. You do not need a novaspace.info account. If you have an invited NovaSpace account, sign in to NovaSpace and choose **KI einrichten → In LM Studio installieren**. You do not install a server app yourself for that connection.

| Where are you starting? | Next step |
| --- | --- |
| No control app yet | [Verify the archive](#before-installation) and [install the app](#new-installation) |
| Prepare a request first | [Prompt editor](#prompt-editor) in the installed app |
| App 0.6.3 or 0.6.6-rc.1 | [Prepare the upgrade](#prepare-the-upgrade) before replacing the old app directory |
| Your administrator has already set up the app | [Personal connection](#personal-connection) |

### Prompt editor

Open **AI connections → Prompt editor**. On a phone, open **Menu** first. You can prepare a request for your AI in Nextcloud even before setting up your first connection.

1. Choose one of eight tasks. Set **Prompt language** to German or English independently of your Nextcloud language. The editor requires JavaScript.
2. Use **Context (optional)** to add a project name, for example. Your note is copied with the prompt. Leave out passwords and keys. Under **Response preferences**, choose the length, how to handle unclear details and the tone.
3. Review **Your system prompt**. Select **Edit text** to make changes directly. **Return to template** discards your manual edits. Copy them first if you want to keep them.
4. Choose **Copy prompt**. If your browser blocks copying, choose **Select text** and copy it manually. You can paste it into the system instructions field of your AI app, then ask your specific question in the chat.

<details>
<summary>The eight tasks in the prompt editor</summary>

| Group | Tasks |
| --- | --- |
| Work on projects | Continue an existing project · Plan the next project step |
| Understand documents | Find documents and cite sources · Understand a document |
| Organise work | Organise tasks in Deck · Review and plan appointments · Draft email text |
| Set up AI | Check connection and permissions |

</details>

**Draft email text** asks the AI to write a subject line and a message in the chat. The template tells it to leave your mailbox untouched, without saving a draft or sending email.

The editor runs in your browser. It does not save or send your input, retrieve account data, change permissions or contact an external AI service. **Which tools could help?** shows examples from the catalogue. Your connection, permissions and chat determine which tools are available.

Website selection is a NovaSpace portal feature. The Nextcloud plugin 0.2.0 does not support forms, bookmarks or saving email drafts.

### Before installation

Place the archive and checksum file together in an empty directory outside the web root. Verify and extract the archive there.

```sh
sha256sum -c novaspace-platform-app-0.6.6-rc.3.tar.gz.sha256 &&
  tar -xzf novaspace-platform-app-0.6.6-rc.3.tar.gz
```

Check that `novaspace_platform/appinfo/info.xml` lists **0.6.6-rc.3**. Run the following PHP commands from the Nextcloud root directory using the operating system account and PHP version of the instance.

### New installation

1. Run `php occ app:list`. If the app is already installed, follow the upgrade instructions. If an app directory or symbolic link already exists, stop before creating another copy.
2. Place the extracted `novaspace_platform` directory in the configured apps directory. Run `php occ app:enable novaspace_platform`. Use `php occ app:list` to verify that **0.6.6-rc.3** is enabled.
3. Create the separate service account. In LM Studio, open `novaspace/nextcloud-connector` and enable **Einrichtung im Browser öffnen** (Open setup in your browser). Use the wizard to create a profile for your cloud. Give the administrator only the public file `trusted-gateway.json`. Keep the private key and app password on the computer running the connector.
4. As an administrator, open **Administration settings → Security → NovaSpace KI Connector**. If no profile exists, select **Choose public file** and open the public file. The key applies to the entire instance. Compare the cloud address and full SHA-256 fingerprint with the connector through an independent trusted channel. Select **Both match – confirm key** only if both match and you trust the operator. You cannot replace an existing profile here.

Continue to [Personal connection](#personal-connection).

### Prepare the upgrade

First [verify the new archive](#before-installation). Pause changes and background jobs. Back up the database, configuration, data and complete old app directory together, including `appinfo/trusted-gateway.json`. Run `php occ app:list` to identify your current version. Check `php occ config:system:get overwrite.cli.url` against the actual cloud address, including any subpath. Resolve any discrepancies before proceeding.

#### Upgrade from 0.6.3

These steps apply to the original public 0.6.3. Complete the [upgrade preparation](#prepare-the-upgrade) first. **Keep the old app directory in place during preparation.**

1. Save [prepare-063.php](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/prepare-063.php) and [its checksum](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/prepare-063.php.sha256) as raw files outside the web root. Run `sha256sum -c prepare-063.php.sha256` there. Replace the sample path below with the actual path.
2. From the Nextcloud root, run `php /path/to/prepare-063.php --check`. Stop on `NS48_STOP` and keep your backup. If you see `NS48_EMPTY` with no profile or connections, proceed to [Replace the app](#replace-the-app).
3. On `NS48_CHECK`, compare the cloud address and full key ID with the independently verified details of the existing connector. The ID is the SHA-256 fingerprint of the public PEM key including its final newline. The archive checksum only verifies the file.
4. Only if both match, run `php /path/to/prepare-063.php --prepare=FINGERPRINT` using the actual 64-character lowercase key ID. This saves the pending transfer. Run `--check` again. Proceed to [Replace the app](#replace-the-app) only after `NS48_PREPARED` shows the same address and key ID. Apply the same checks to a transfer prepared earlier.

#### Upgrade from 0.6.6-rc.1

Use `prepare-063.php` only with the original 0.6.3. Complete the [upgrade preparation](#prepare-the-upgrade) first. As an administrator, check the profile under **Security → NovaSpace KI Connector**.

- **Profile stored in Nextcloud** or **no profile and no connections yet**. Record any existing key ID and proceed to replace the app.
- **Pending transfer from 0.6.3**. First verify the previous preparation, cloud address and backup. If a changed address was the only issue, restore the correct original address. The upgrade can retry the pending transfer.
- **Profile in the previous configuration file** or **unexplained block**. Stop. Replacing the directory can remove the existing profile. This guide does not cover that migration.

#### Replace the app

1. Keep the old app directory outside all app paths. Replace the entire directory with the verified new copy. Leave the supplied `appinfo/trusted-gateway.json` placeholder unchanged.
2. Run `php occ upgrade`, then check `php occ status` and `php occ app:list`. Verify that no database upgrade is pending and that **0.6.6-rc.3** is enabled.
3. A successful Nextcloud upgrade can still leave AI access blocked. Under **Security → NovaSpace KI Connector**, compare the issuer and key ID with the previous profile. Check existing permissions, deliberately blocked tools and previous revocations before resuming use.

**If you see `NS48_PROFILE_REVIEW`**, access remains blocked. Check the backup, original cloud address and profile. Only after confirming the transfer was prepared and resolving the cause, run `php occ novaspace:gateway:finish` to retry it. This command can change stored data. `NS48_PROFILE_IMPORTED` reports a completed transfer. `NS48_UNCHANGED database` means a database profile already exists. Expect `NS48_UNCHANGED empty` only on an empty setup. If preparation is missing or the result is unclear, stop and restore the complete matching backup if needed.

### Personal connection

1. Once your administrator has confirmed the key, complete the profile check in the local wizard. For a new connection, open the setup link in your personal account. Check the account, connection ID and service account before selecting **Confirm connection**. New connections start switched off. Reconfirming a revoked connection can reactivate previous permissions.
2. Use a separate test connection. Share just one harmless UTF-8 text file with the service account, read-only. Open **AI connections** and select your test connection. Leave the master switch off for now. On mobile, select **Menu** to access the areas.
3. Choose **Work → Files → Read**. Enable only **Read a selected UTF-8 text file**. Turn on the master switch last and wait for **Saved**. If the save status is unclear, reload and verify the selection.
4. Finish setup in the wizard. In LM Studio, turn off **Open setup in your browser** and **Use approved tools**. In **Test file in Nextcloud**, enter the path shown to the service account. Enable only **Read a test file**.
5. Read the file through the connector. In Nextcloud, disable **Read a selected UTF-8 text file**, wait for **Saved** and change the test text yourself. Check the result of a fresh tool call to verify that reading is denied. A previous chat response cannot establish this. Turn off the file test and master switch when finished.

**Manage connection → Revoke connection** blocks future calls. Calls already running can finish. Manage direct file shares and app passwords separately.

### Language and available tools

The **AI connections** page uses English when your Nextcloud account uses English. Otherwise the page uses German. You can choose a different language in the LM Studio plugin. The control app sets the permissions. In LM Studio you can narrow down the selection for a chat. Enabling a topic there cannot grant additional cloud permissions.

**Tables** lists 21 regular tools. With full table permissions, the Nextcloud connector 0.2.0 can use 20 of them without file access. Creating and verifying a document register entry also requires permission to read and download the file. The three **Operator-specific tools** appear separately. The connector does not offer them even when enabled.

**ChatGPT** requires a separate, publicly reachable HTTPS service. **NovaSpace ULC** is for local clients that support MCP over stdio. The ULC test bundle includes an older app for a separate test environment. Never overwrite an existing installation with it.

### Test coverage

The app targets Nextcloud 34 and 35. Tests on an isolated Nextcloud 35.0.4 instance with SQLite covered a fresh installation and profile transfers from 0.6.3 both directly and via 0.6.6-rc.1. Menu and language tests also used the relevant source files from Nextcloud 34 and 35.

Chromium tests covered all eight templates before and after connecting. The copied text matched the preview. Permission forms stayed unchanged. Tests with plugin 0.2.0 and an SDK driver on Node.js 22 and 24 confirmed file access in both languages. The plugin made no further file request after the read permission was removed or the connection was revoked. These tests did not include the LM Studio interface or a model chat.
