<p align="center">
  <img src="https://novaspace.info/index.php/apps/novaspace_site/media/02-novaspace-vermittelt.webp" width="292" alt="Nova und Soul prüfen den Brückenentwurf am Bildschirm. Daneben steht ein Modell aus Holz.">
</p>

# NovaSpace KI Connector

Verbinde deine KI mit deiner eigenen Nextcloud: mit dem Nextcloud-Connector für LM Studio oder mit dem Universal Local Connector (ULC) für andere lokale MCP-Clients. Für ein gehostetes NovaSpace-Konto gibt es einen eigenen persönlichen Anschluss. Gib deiner KI zum Beispiel eine Textdatei zum Lesen oder lass sie eine Deckkarte finden. In deiner Cloud entscheidest du für jede Verbindung, welche Funktionen erlaubt sind.

[English · Choose your setup](docs/downloads.en.md) · [Downloads auf NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/downloads) · [Freigaben](#was-darf-die-ki) · [Funktionsumfang](#welche-funktionen-bekomme-ich-mit-meinem-paket) · [Technik](#technische-dokumentation-und-entwicklungsstand)

## Wie richte ich das ein?

| Was hast du vor? | Was brauchst du? | Wo fängst du an? |
| --- | --- | --- |
| **Eigene Nextcloud · LM Studio** | Nextcloud-Connector für LM Studio **0.3.0** auf Linux oder Windows mit WSL. **Die Steuer-App auf dem Server ist erforderlich.** | [Anleitung](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) · [Plugin im Hub](https://lmstudio.ai/novaspace/nextcloud-connector) · [ZIP](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-nextcloud-v0.3.0/NovaSpace-LMStudio-Nextcloud-0.3.0.zip) <!-- ns-current: lm-nextcloud --> |
| **Eigene Nextcloud · andere lokale KI-Programme** | NovaSpace ULC **0.3.0-beta.1**, Linux oder Windows mit WSL, MCP über `stdio`. Standardmäßig drei Lesewerkzeuge; separate Testinstanz. App 0.8.0-beta.3 erforderlich. | [Anleitung](docs/ulc.md) · [GitHub-Release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/ulc-v0.3.0-beta.1) Die neue eigenständige Server-App 0.8.0-beta.4 ist noch nicht für diese ULC-Ausgabe freigegeben. <!-- ns-current: ulc steuer-app --> |
| **Ich verwalte den Nextcloud-Server.** | NovaSpace-Connector-App **0.8.0-beta.4** für separate Testinstanzen (Nextcloud 34/35); Herkunft von Dateiaktionen, DE/EN, persönliche Freigaben. | [Server-App installieren](docs/steuer-app-0.8.0-beta.4.md#deutsch) · [Archiv](downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz?raw=true) · [0.6.3 (bisheriger Stand)](docs/steuer-app-0.6.3.md)<!-- ns-archive-link --> <!-- ns-current: steuer-app --> |
| **Ich möchte eine neue Cloud einrichten.** | NovaSpace All-in-One · Windows 11 x64 · 0.11.16-beta.5. Docker Desktop erforderlich. | [Windows-ZIP · 935,93 MB](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.5/NovaSpace-Lokal-11-R16-Beta5-Windows-x64.zip) · [Kurzanleitung, SHA-256 und Quellen](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.5) <!-- ns-current: aio-windows aio-size --> |

**Gehostetes NovaSpace-Konto:** Der persönliche NovaSpace-Connector für LM Studio **0.3.0 (R4)** unter Windows wird im eigenen NovaSpace-Konto über **KI einrichten → In LM Studio installieren** eingerichtet. Melde dich auf [NovaSpace](https://novaspace.info/) an. Auf GitHub steht der [Quellcode](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-novaspace-v0.3.0), kein persönlicher Installer. <!-- ns-current: lm-konto -->

**Online-Betrieb 1.38.5:** Zusätzlich zur Absatzkorrektur unterstützt K489 den Entwurfsweg von Nextcloud Mail 6 in der geprüften IMAP-Konfiguration. Der öffentliche Hauptzweig bleibt auf der Quellbasis 1.37.6-rc.1; kein neues Quellarchiv und kein vollständiges Abbild des laufenden Dienstes. [Prüfbericht](docs/updates/online-mail-k489.md) <!-- ns-online-live -->

### LM Studio mit deiner eigenen Nextcloud

Die Administration installiert zuerst die Steuer-App und richtet das Dienstkonto ein. Für separate Testinstanzen steht die [öffentliche Beta 0.8.0-beta.4](docs/steuer-app-0.8.0-beta.4.md#deutsch) als eigenständiger Teststand bereit (keine neue LM-Studio-Kompatibilitätsabnahme); für die Leseprobe mit dem Plugin 0.3.0 bleibt eine vorhandene [0.6.3](docs/steuer-app-0.6.3.md)<!-- ns-archive-link --> laut Anleitung nutzbar. Dann öffnest du [`novaspace/nextcloud-connector`](https://lmstudio.ai/novaspace/nextcloud-connector) in LM Studio. Dafür brauchst du kein NovaSpace-Konto. [Deutsch](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) · [English](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md) <!-- ns-current: steuer-app lm-nextcloud -->

### Andere lokale KI-Programme mit deiner eigenen Nextcloud

**[NovaSpace ULC · Universal Local Connector](docs/ulc.md)** ist ein eigenständiger öffentlicher Connector für KI-Programme, die einen lokalen MCP-Server über `stdio` starten. Das [Release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/ulc-v0.3.0-beta.1) bietet ZIP und Linux-MCPB. Die [KI Connector-App 0.8.0-beta.3](docs/steuer-app-0.8.0-beta.3.md#deutsch)<!-- ns-archive-link --> wird separat installiert. Die neue eigenständige Server-App 0.8.0-beta.4 ist noch nicht für diese ULC-Ausgabe freigegeben. <!-- ns-current: steuer-app -->

### Cloud-KI über HTTPS

Der [NovaSpace Online Connector](docs/novaspace-stufe-1-installationsanleitung.md) ist eine separate Online-Anbindung, etwa für ChatGPT. Er benötigt einen erreichbaren Serverdienst und eine persönliche Anmeldung. Die Anleitung ist eine Beta. Der vollständige Erstlauf anhand dieser Anleitung steht aus.

### NovaSpace All-in-One · Windows Beta 5 (0.11.16-beta.5) <!-- ns-current: aio-windows aio-beta -->

Richte eine eigene Nextcloud mit Dateien, Deck, Mindmap, Kalender, Kontakten, Notizen, Collabora Office, Texterkennung und Volltextsuche ein. LM Studio kannst du auf Wunsch lokal verbinden. Beta 5 erweitert die unterstützten Text- und Office-Formate, Bild-OCR und ZIP-Inhaltssuche und verbessert die Statusanzeige. <!-- ns-current: aio-beta -->

**Voraussetzungen für Windows 11 x64** · [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) separat installieren und mit Linux-Containern starten. NovaSpace prüft beim Start, ob Docker läuft. Entpacke die Windows-ZIP vollständig und öffne `Start.html`. Der Installer lädt bei Bedarf Collabora CODE nach (rund 285 MB).

**Admin-Zugang** findest du im Installer unter **Adminpasswort zeigen**. Links siehst du den Benutzernamen `nsadmin`, rechts für bis zu 90 Sekunden das Erstpasswort.

Diese unsignierte Beta ist für Neuinstallationen bis einschließlich **5. Februar 2027** vorgesehen. Verwende nur entbehrliche Testdaten in einer separaten Docker-Umgebung. Der Start mit einem vorhandenen Testbestand und die Suche in JSON, einem BMP-Bild (OCR) und CSV im ZIP wurden praktisch geprüft; eine frische Neuinstallation sowie die Wiederherstellung dieser Beta sind noch nicht verifiziert.

[**Windows-ZIP · 935,93 MB**](https://github.com/Windwanderer74/novaspace-connector/releases/download/aio-v0.11.16-beta.5/NovaSpace-Lokal-11-R16-Beta5-Windows-x64.zip) · [Kurzanleitung, SHA-256 und Quellen](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.5) · [Beta 4 (Archiv)](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.4)<!-- ns-archive-link -->. Die Quellen der Beta 5 sind im Windows-ZIP enthalten. Die SHA-256-Angabe steht am GitHub-Release-Asset. <!-- ns-current: aio-beta aio-size -->

<details>
<summary>Erste Leseprobe mit LM Studio und deiner eigenen Nextcloud</summary>

Lege in Nextcloud einen Ordner „Test“ mit einer Beispieldatei an. Gib ihn für das Dienstkonto nur zum Lesen frei und frage deine KI.

> Welche Dateien liegen im Ordner „Test“?

Vergleiche die Liste mit dem Ordner in Nextcloud. Entziehe die Freigabe und wiederhole die Frage in einem neuen Chat. Prüfe, ob der Connector den Zugriff jetzt verweigert.

</details>

## Was darf die KI?

- **Was kann sie lesen?** In Nextcloud wählst du die Funktionen aus. Bei der Einrichtung mit einem Dienstkonto gibst du diesem Konto die benötigten Inhalte frei. Im allgemeinen Modus kann das Modell in LM Studio innerhalb dieser Rechte selbst Dateien auswählen. Das Feld „Testdatei“ begrenzt nur die Leseprobe.
- **Kann sie etwas ändern?** Beim Plugin für die eigene Nextcloud sind alle Schalter anfangs aus. Für Schreibzugriffe brauchst du die passenden Rechte in Nextcloud und den aktivierten Schalter **Änderungen zulassen** in LM Studio. Das kann auch Löschen oder Teilen erlauben. Das Plugin fragt dabei nicht vor jeder Aktion erneut nach.
- **Wohin gelangen meine Daten?** Abgerufene Inhalte gehen an das verwendete Modell und können im Chat bleiben. Nutzt du einen externen Anbieter, erhält auch dieser die abgerufenen Inhalte.
- **Wie nehme ich eine Freigabe zurück?** Entziehe in Nextcloud das einzelne Recht oder die Freigabe für den Ordner. Lass die Datei erneut über den Connector abrufen und prüfe, ob der Zugriff gesperrt ist. Bereits im Chat enthaltene Texte werden dadurch nicht gelöscht.

[Schalter und Datenwege im LM-Studio-Plugin](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md#auswahl-in-lm-studio) · [Zugriff beim lokalen Connector entziehen und prüfen](docs/mcp-starter-1.38.0-rc.3.md#6-zugriff-entziehen-und-wirkung-prüfen) · [Sicherheitsproblem vertraulich melden](SECURITY.md)

**Was wurde geprüft?** Für den eigenen Nextcloud-Connector 0.3.0 (R4) dokumentiert der [Prüfbericht](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/PRUEFUNG.md) 109 automatisierte Prüfungen am R4-Quellbuild. Die früheren Integrationsprüfungen in Deutsch und Englisch mit Nextcloud 35.0.4 und App 0.6.6-rc.3 gehören zu einem älteren 0.3.0-Build; der Hub-Modellchat mit R4 ist nicht belegt. Die Hub-Version vor der Installation separat prüfen. <!-- ns-current: lm-nextcloud -->

[![OpenSSF Best Practices – Passing für den NovaSpace Online Connector](https://www.bestpractices.dev/projects/17537/badge)](https://www.bestpractices.dev/en/projects/17537/passing)
[![Toolpulse-Siegel – Registereintrag des lokalen MCP-Connectors](https://toolpulse.avanciq.com/seal/io-github-windwanderer74-novaspace-connector-fcfea6.svg)](https://toolpulse.avanciq.com/s/io-github-windwanderer74-novaspace-connector-fcfea6/#seal)
[![REUSE – Lizenzprüfung für das gesamte Repository](https://github.com/Windwanderer74/novaspace-connector/actions/workflows/novaspace-reuse.yml/badge.svg?branch=main&event=push)](https://github.com/Windwanderer74/novaspace-connector/actions/workflows/novaspace-reuse.yml?query=branch%3Amain+event%3Apush)

OpenSSF **Passing** gilt für den **NovaSpace Online Connector**. Das Siegel von **Toolpulse by Avanciq** dokumentiert Änderungen am öffentlichen MCP-Registereintrag des **lokalen MCP-Connectors**. **REUSE** prüft Lizenz- und Urheberrechtsangaben im gesamten Repository.

## Was ist NovaSpace?

Mit **Augmented Workspace** meinen wir einen gemeinsamen Arbeitsraum für Menschen und KI. Die Geschichte „Der Name am Briefkasten“ zeigt im [Kapitel „Zwei Anschriften“](https://novaspace.info/index.php/apps/novaspace_site/praxisbeispiele/briefkasten#zwei-adressen), warum es sich lohnt, die Adressfelder zweier Schreiben zu vergleichen.

## Was kann ich damit machen?

> „In meinen Unterlagen stehen zwei Anschriften. Welche steht in welchem Schreiben? Zeig mir die Fundstellen.“

Mit eingerichteter Inhaltssuche kannst du die Fundstellen in den freigegebenen Dokumenten aufrufen und mit dem Original vergleichen. Welche Aufgaben darüber hinaus möglich sind, hängt von den installierten Apps, deiner Verbindung und deinen Freigaben ab.

| Aufgabe | So könntest du fragen |
| --- | --- |
| Dateien finden und lesen | „Welche Dateien liegen im Ordner Projektstart? Fasse die Notiz zum Auftakt zusammen.“ |
| Aufgaben in Nextcloud Deck verwalten | „Was steht auf der Karte zur Website? Ergänze den vereinbarten nächsten Schritt.“ |
| An einem Projekt weiterarbeiten | „Vergleiche die Mindmap mit der verknüpften Deckkarte. Welche Punkte sind noch offen?“ |
| Termine planen | „Wann habe ich nächste Woche eine Stunde frei?“ |
| Notizen und Kontakte | „Welche Telefonnummer steht im Kontakt der Werkstatt? Ergänze sie in meiner Notiz zur Reparatur.“ |
| [Nextcloud Forms auslesen](docs/updates/forms-read-pilot.md) | „Welche Rückmeldungen sind zu meiner Umfrage eingegangen?“ Für einzelne Antworten brauchst du Zugriff auf die Ergebnisse. |
| [Nextcloud-Lesezeichen durchsuchen](docs/updates/bookmarks-read-pilot.md) | „Welche Links habe ich zum Thema Barrierefreiheit gespeichert?“ Die Suche in Bookmarks ruft die Zielseiten nicht auf. |

### Welche Funktionen bekomme ich mit meinem Paket?

| Verbindung | Forms, Bookmarks und Mailentwürfe |
| --- | --- |
| [NovaSpace ULC](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns73-ulc) | Standardmäßig Dateisuche, Mindmaps und Deckkarten (lesend); erweiterte Modi nur mit ausdrücklicher Freigabe. |
| Bestehender NovaSpace-Onlinezugang mit ChatGPT | Im [Praxistest mit ChatGPT vom 8. Dezember 2026](docs/updates/wave2-live-evidence.md) wurden Antworten gelesen, Lesezeichen gesucht und ein Entwurf ohne Versand gespeichert. |
| Persönlicher [LM-Studio-Anschluss](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md) | Im Quellcode enthalten. Die Tests für diese Funktionen nutzten simulierte Nextcloud-Antworten. |
| Eigene Nextcloud mit [Steuer-App 0.6.3](docs/steuer-app-0.6.3.md)<!-- ns-archive-link --> | Forms, Bookmarks und Mailentwürfe waren im Prüfstand mit App 0.6.3, LM-Studio-Plugin 0.2.0 und MCP-Pilotpaket `pilot.18.1` noch nicht enthalten. Für 0.3.0 gilt das konkrete Werkzeugangebot der eingerichteten Verbindung. <!-- ns-current: lm-nextcloud --> |

**Für die eigene Nextcloud** kannst du mit einer Ordnerliste, einer Textdatei oder deinen Deck-Boards beginnen. Zusätzliche Freigaben schalten nur Funktionen frei, die dein Paket enthält. [Pakete und Prüfstand vergleichen](ROADMAP.md#was-ist-verfügbar)

## Pakete und Downloads

[Tutorials für die eigene Nextcloud](https://novaspace.info/index.php/apps/novaspace_site/anleitungen#eigene-nextcloud) · [Downloads und Quellcode](https://novaspace.info/index.php/apps/novaspace_site/downloads)

### LM Studio mit der eigenen Nextcloud verbinden · Plugin 0.3.0 <!-- ns-current: lm-nextcloud -->

**Auf dem Server erforderlich** · Deine Administration richtet die NovaSpace-Steuer-App separat und ein Dienstkonto ohne Adminrechte ein. Die [öffentliche Beta 0.8.0-beta.4](docs/steuer-app-0.8.0-beta.4.md#deutsch) ist für separate Testinstanzen vorgesehen; das Paar mit dem LM-Studio-Plugin wurde nicht erneut abgenommen. Eine bereits eingerichtete [0.6.3](docs/steuer-app-0.6.3.md)<!-- ns-archive-link --> kann laut Anleitung für die Leseprobe bestehen bleiben. Auf deinem Rechner installierst du das Plugin. <!-- ns-current: steuer-app -->

[**Plugin im LM Studio Hub öffnen**](https://lmstudio.ai/novaspace/nextcloud-connector) · [Plugin und Quellcode herunterladen (ZIP)](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-nextcloud-v0.3.0/NovaSpace-LMStudio-Nextcloud-0.3.0.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-nextcloud-v0.3.0/NovaSpace-LMStudio-Nextcloud-0.3.0.zip.sha256) · [Versionshinweise](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/FREIGABE.md) · [Prüfergebnisse](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/PRUEFUNG.md)

[Einrichtung auf Deutsch](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) · [English quick start](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md) · [Tool reference in English](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/TOOLS.en.md)

Unter **Sprache / Language** wählst du die Sprache für Meldungen, Einrichtung und Dateitransfers ab dem nächsten Aufruf. Die 13 Einstellungen zeigen weiterhin beide Sprachen. Im geöffneten Assistenten gilt die Auswahl sofort für diesen Tab.

1. Wähle mit deiner Administration den passenden App-Stand und richte ein eigenes Dienstkonto ohne Adminrechte ein. Die [0.8.0-beta.4](docs/steuer-app-0.8.0-beta.4.md#deutsch) gehört auf eine separate Testinstanz; keine neue LM-Studio-Kompatibilitätsabnahme; bei vorhandener 0.6.3 ist für die Leseprobe kein Update erforderlich. <!-- ns-current: steuer-app -->
2. Wähle im Hub **Run in LM Studio** und unter **Integrations** den Eintrag `novaspace/nextcloud-connector`. Prüfe, ob [Node.js ab 22.13 unter Linux oder in WSL](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md#vor-dem-ersten-start) verfügbar ist. Unter Windows x64 kannst du bei Bedarf **Node.js für WSL bereitstellen** einschalten. Aktiviere **Einrichtung im Browser öffnen**. Öffnet sich kein Fenster, sende in einem neuen Chat mit geladenem Modell eine kurze Nachricht.
3. Bei Version 0.6.3 bestätigt die Administration [das öffentliche Profil manuell](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md#3-administration-bestätigt-das-öffentliche-profil). Bei neueren App-Ständen folge dem jeweils dokumentierten Einrichtungsweg. Genehmige anschließend die Verbindung in Nextcloud und wähle für die erste Ordnerübersicht **Arbeit → Dateien → Lesen**. Aktiviere unter **Einzelne Funktionen** nur **Ordner lesen**. Schalte den Hauptschalter der neuen Verbindung zuletzt ein. Warte nach jeder Änderung auf **Gespeichert**.
4. Schließe die Einrichtung ab. Schalte **Einrichtung im Browser öffnen** aus und **Freigegebene Funktionen nutzen** ein. Gib den Ordner „Test“ für das Dienstkonto frei und frage „Welche Dateien liegen im Ordner Test?“

Das ZIP enthält Plugin, Anleitungen und Quellcode. Mit `Start.cmd` startest du unter Windows eine lokale DEV-Sitzung. Für die Hub-Installation brauchst du das ZIP nicht. Der persönliche Anschluss `novaspace/connector` ist ein separates Plugin.

### Dein NovaSpace-Konto in LM Studio · 0.3.0 (R4) <!-- ns-current: lm-konto -->

Melde dich bei deinem [NovaSpace-Konto](https://novaspace.info/) an und wähle **KI einrichten → In LM Studio installieren**. Der persönliche Windows-Starter wird dabei über das Portal bereitgestellt. Das ZIP auf GitHub enthält ausschließlich den Quellcode; es ist nicht der persönliche Installer.

[Anleitung für Windows](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren) · [Deutsch / English](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md) · [24 Feldhilfen](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/Feldhilfe.md) · [Quellcode (ZIP)](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-novaspace-v0.3.0/NovaSpace-LMStudio-0.3.0-Quellcode.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-novaspace-v0.3.0/NovaSpace-LMStudio-0.3.0-Quellcode.zip.sha256)

Unter **Sprache / Language** wählst du die Sprache für Meldungen und neue Rückfragen. Die Feldhilfen zeigen beide Sprachen. Der Starter richtet auch den passenden lokalen Kern ein. Die Version im Portal kann vom Quellstand hier abweichen.

### Steuer-App 0.8.0-beta.4 · öffentliche Beta <!-- ns-current: steuer-app -->

**Für separate Nextcloud-34-/35-Testinstanzen.** Herkunft von Dateiaktionen, LC/GW/AIO, optionale Activity-Ergänzung und unabhängiges Journal. Nativer Upgradepfad von Beta.3 auf Nextcloud 35.0.4.3 und gezielte Datenbankprüfungen bestanden; vollständige Neuinstallation und weitere Client-Kombinationen noch nicht abgenommen.

[**App und Quellcode (tar.gz)**](downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz?raw=true) · [SHA-256](downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256?raw=true) · [Deutsch](docs/steuer-app-0.8.0-beta.4.md#deutsch) · [English](docs/steuer-app-0.8.0-beta.4.md#english)

### Steuer-App 0.6.3 einzeln herunterladen (bisheriger Stand)

**Für die Administration einer eigenen Nextcloud.** Die App heißt in Nextcloud **NovaSpace KI Connector**. Unter **KI-Verbindungen** legen die Nutzer fest, welche Funktionen ihre KI verwenden darf.

[**NovaSpace KI Connector für die eigene Nextcloud (tar.gz, 101 KB)**](downloads/novaspace-platform-app-0.6.3.tar.gz?raw=true)<!-- ns-archive-link --> · [SHA-256](downloads/novaspace-platform-app-0.6.3.tar.gz.sha256?raw=true)<!-- ns-archive-link --> · [Installation und Voraussetzungen](docs/steuer-app-0.6.3.md)<!-- ns-archive-link -->

Diese Vorabversion ist auch im [MCP-Pilotpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) enthalten.

<details>
<summary>Für Testinstanzen · Steuer-App 0.6.6-rc.3 mit Prompteditor auf Deutsch und Englisch</summary>

### KI-Verbindungen für die eigene Nextcloud · 0.6.6-rc.3

**Nur für eine separate Testinstanz.** Die Vorabversion bringt den Prompteditor direkt in die Steuer-App. Unter **KI-Verbindungen → Prompteditor** wählst du eine von acht Aufgaben, passt den Text an und kopierst ihn in deinen KI-Client. Das geht schon vor der ersten Verbindung. Der Editor ändert keine Freigaben.

[Anleitung Deutsch](docs/steuer-app-0.6.6-rc.3.md#deutsch)<!-- ns-archive-link --> · [English guide](docs/steuer-app-0.6.6-rc.3.md#english)<!-- ns-archive-link --> · [App mit Quellcode](downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz?raw=true)<!-- ns-archive-link --> · [SHA-256](downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz.sha256?raw=true)<!-- ns-archive-link -->

**Vor dem Austausch des App-Ordners** bitte die Anleitung für [0.6.3](docs/steuer-app-0.6.6-rc.3.md#update-von-063)<!-- ns-archive-link --> oder [0.6.6-rc.1](docs/steuer-app-0.6.6-rc.3.md#update-von-066-rc1)<!-- ns-archive-link --> lesen und das Profil sichern. Für die Leseprobe mit dem Plugin 0.3.0 ist laut der aktuellen Anleitung kein Update von 0.6.3 erforderlich. <!-- ns-current: lm-nextcloud -->

</details>

<details>
<summary>Weitere Anschlüsse und technische Testpakete</summary>

<a name="einstieg-mit-dem-mcp-starter-1380-rc3"></a>

### NovaSpace ULC · Universal Local Connector

Der ULC 0.3.0-beta.1 findet freigegebene Dateien und liest Mindmaps und Deckkarten. Standardmäßig bietet er drei Lesewerkzeuge; optionale erweiterte Modi erfordern ausdrücklich erteilte Rechte. Linux oder Windows mit WSL und ein lokaler MCP-Client mit `stdio` sind erforderlich. Die LM-Studio-Plugins und der ChatGPT-Zugang funktionieren unabhängig vom ULC. <!-- ns-current: ulc -->

[ZIP oder Linux-MCPB auswählen](docs/ulc.md) · [GitHub-Release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/ulc-v0.3.0-beta.1) · [NovaSpace-Downloads](https://novaspace.info/index.php/apps/novaspace_site/downloads#ns73-ulc) · [Archiv: frühere Praxistests](docs/mcp-starter-1.38.0-rc.3.md#prüfstand-von-rc-3)

Für die Beta wird die **[KI Connector-App 0.8.0-beta.3](docs/steuer-app-0.8.0-beta.3.md#deutsch)<!-- ns-archive-link -->** separat auf einer Testinstanz eingerichtet. Praxistest am 29.12.2026: Kopplung, Freigabe und Dateinamensuche über generisches MCP/stdio in LM Studio 0.4.32 mit Gemma 4 e4b und Nextcloud 34.0.2 bestanden. Andere Clients, MCPB-Import und weitere Funktionen nicht praktisch geprüft. Bestehende Profile sichern und nicht überschreiben. Die neue eigenständige Server-App 0.8.0-beta.4 ist noch nicht für diese ULC-Ausgabe freigegeben. <!-- ns-current: steuer-app -->

<a name="vollständigen-connector-für-nextcloud-34-herunterladen"></a>

### MCP-Pilotpaket für eine bestehende Nextcloud 34

Dieses MCP-Pilotpaket setzt eine bestehende Nextcloud voraus. Es enthält unter anderem das Werkzeug zur manuellen Profilbestätigung für die Steuer-App 0.6.3.

[MCP-Pilotpaket für Nextcloud 34 herunterladen (ZIP)](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/novaspace-mcp-1.38.0-pilot.18.1.zip) · [SHA-256-Prüfsumme](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/novaspace-mcp-1.38.0-pilot.18.1.zip.sha256) · [Änderungen und Prüfergebnisse](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1)

**ChatGPT (Beta)** · [Installationsanleitung online lesen](https://github.com/Windwanderer74/novaspace-connector/blob/f85f60c81878505adcd3b0a1d9f166031a2ef32f/docs/novaspace-stufe-1-installationsanleitung.md) · [Markdown herunterladen](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18.1/NovaSpace-Stufe-1-Installationsanleitung.md)

Für die Beta-Anleitung steht ein vollständiger Erstlauf mit ChatGPT noch aus.

**LM Studio** · [Kurzanleitung zur ersten Deckkarte](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18/NovaSpace-Erste-Deckkarte-pilot.18.md) · [PDF zum Vorlesen](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18/NovaSpace-Erste-Deckkarte-pilot18-Hoerfassung.pdf)

<details>
<summary>Inhalt, Versionshinweise und Testgrenzen des MCP-Pilotpakets 1.38.0-pilot.18.1</summary>

**NovaSpace MCP 1.38.0-pilot.18.1** ist als Vorabversion verfügbar. Das Korrekturpaket ergänzt den MIT-Lizenztext für `@nodable/entities` 3.1.0. Das ZIP enthält den Connector, seinen Quellcode und die mitgelieferten Nextcloud-Apps. Für den Einstieg in LM Studio mit einem eigenen Deck-Board brauchst du die Steuer-App 0.6.3 und Deck 1.18.7. Die Kurzanleitung führt von der Installation bis zum Lesen der ersten Karte. Die PDF eignet sich zum Vorlesen und enthält die Befehle im Anhang. Für diese Version setze im ersten Befehlsblock der Anleitung `paket=novaspace-mcp-1.38.0-pilot.18.1`.

Im Test mit einem simulierten Nextcloud-Server konnte der Connector Titel und Beschreibung einer Karte lesen. Nach dem Entzug der Leseberechtigung war der nächste Abruf gesperrt. Der Praxistest mit LM Studio unter Windows und einer echten Nextcloud steht für diese Version noch aus.

</details>

</details>

## Technische Dokumentation und Entwicklungsstand

Die [Entwicklungsübersicht](ROADMAP.md) verbindet den dokumentierten Stand mit den [laufenden Aufgaben](https://github.com/Windwanderer74/novaspace-connector/issues). Sie unterscheidet vorhandenen Betrieb, vorbereitete Erweiterungen und offene Abnahmen.

### NovaSpace Online Connector · öffentlicher Quellcode

[Quellcode und Bauanleitung](components/online/connector/README.md) · [English quick start](docs/online-connector-quick-start.en.md) · [Downloads & Quellcode auf NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/downloads)

### Quellcode, Lizenzen und Tests

- [Steuer-App für Nextcloud](components/nextcloud/platform/README.md) mit Beispielkonfiguration, Tests und Bauanleitung
- [Online Connector](components/online/connector/README.md) mit gemeinsamen Bibliotheken und Browser-Erweiterung 1.6.2
- [LM-Studio-Plugin für die eigene Nextcloud](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) mit Bauanleitung und [Prüfbericht](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/PRUEFUNG.md)
- [NovaSpace-Konto in LM Studio · Quellrelease 0.3.0](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md) mit [24 Feldhilfen auf Deutsch und Englisch](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/Feldhilfe.md). Persönliche Einrichtung über NovaSpace unter „KI einrichten“. <!-- ns-current: lm-konto -->
- [Früherer persönlicher LM-Studio-Anschluss 1.36.0-local.1](components/local/lmstudio/README.md) mit [Nachweis zur Themenauswahl 0.1.19](docs/PUBLICATION_TOPICS_0_1_19.json)
- [Projekt-App 0.2.13 für Nextcloud](components/nextcloud/projects/README.md) mit Tests für Protokoll und Adapter

Die [Quellübersicht](docs/SOURCE_STATUS.md) und die [Lizenzzuordnung](LICENSING.md) unterscheiden die eigenen Dateien unter **AGPL-3.0-or-later** von übernommenen Komponenten und deren Lizenzhinweisen.

<details>
<summary>Veröffentlichungsumfang und Integrationsprüfungen der Plattform-App</summary>

Der dokumentierte App-Quellstand ist den 33 vom Installer bestätigten Laufzeitdateien zugeordnet. 32 Implementierungen stimmen nach den erläuterten Lizenz- und Hilfelink-Anpassungen überein. Die öffentliche Vertrauensdatei bleibt inaktiv.

Auf frischen Testinstallationen von Nextcloud **34.0.4 und 35.0.0** mit PHP 8.3.6 und MariaDB 10.11.14 bestanden jeweils **36 native Integrationsprüfungen**. Der [Testbericht](components/nextcloud/platform/integration/README.md) beschreibt den genauen Umfang. Die Ergebnisse beziehen sich auf die Plattform-App. Für eine vollständige Installation einschließlich KI-Client gelten die jeweiligen Paketberichte.

Die Online- und lokalen Quellen enthalten inaktive Beispiele. Für den älteren persönlichen Anschluss bleibt der externe Windows-Start über DPAPI erforderlich. Dessen Quell- und Lizenznachweis, weitere Updatewege und das Zusammenspiel mit externen Zusatz-Apps sind gesondert zu prüfen.

</details>

<details>
<summary>Dokumentensuche, OCR und frühere Downloads im November 2026</summary>

### Vorabdownload 0.6.1 · Neuinstallation abgenommen

Auf einer frisch eingerichteten Nextcloud 34.0.2 wurden AppAPI, HaRP, automatische OCR, Ordnersuche und der Entzug der Lesefreigabe geprüft. Das dabei verwendete App-Archiv 0.6.1 ist als Vorabdownload verfügbar. Das veröffentlichte Suchdienst-Image `0.1.0-rc.1` für Linux/AMD64 ist ohne Anmeldung abrufbar. [Einbauanleitung](docs/rag-einbau-0.6.1.md) · [Einbaupaket](downloads/novaspace-rag-einbau-0.6.1.zip?raw=true). [App-Archiv herunterladen](downloads/novaspace-platform-app-0.6.1.tar.gz?raw=true)<!-- ns-archive-link --> · [Prüfsummen](downloads/SHA256SUMS.txt) · [Abnahmebericht](docs/updates/neuinstallation-0.6.1-2026-11-30.md)

### Fortschritt 30. November 2026 · OCR und freigegebene Ordnersuche lokal abgenommen

In einer separaten **Nextcloud 34.0.2** wurde ein neu hochgeladener PDF-Scan automatisch per OCR verarbeitet. In einer weiteren Probe fand die Ordnersuche ein Wort mit Seitenbeleg im Scan und ein zweites in einer Textdatei. Nach dem Entzug der Lesefreigabe war die Suche über das Gateway und einen separaten MCP-Client gesperrt. Das Eigentümerkonto konnte die Originale weiterhin lesen.

[Prüfbericht zur damaligen lokalen Abnahme](docs/updates/rag-lokale-testcloud-2026-11-30.md)

- **20. November** · [Weitere Dateiformate und getrennte Suchindizes für Konten](docs/updates/rag-kontoindizes-2026-11-20.md) bei einem Bestand von 2.875 Dateifassungen.
- **13. November** · [Suche in weiteren Ordnern und Korrektur von zwei PDF-Seitenbelegen](docs/updates/rag-suchqualitaet-2026-11-13.md). Zur Prüfung gehörten 371 Dateien und 20 Suchfälle.
- **12. November** · [Inhaltssuche über ChatGPT und Status der Texterkennung](docs/updates/rag-chatgpt-2026-11-12.md) für freigegebene Ordner.
- **11. November** · [Verarbeitung von Ordnern und Unterordnern](docs/updates/rag-ordnerbetrieb-2026-11-11.md) einschließlich Wiederaufnahme unterbrochener Übertragungen und Suchsperre nach Entzug.
- **10. November** · Die Suche in einem fiktiven sechsseitigen Betriebsheft lieferte im persönlichen LM-Studio-Anschluss den passenden Seitenbeleg.
- **8. November** · [Erste Suchtests mit Quellenbeleg und leerer Gegenprobe](docs/updates/rag-pilot-2026-11-08.md) über den Online Connector und den persönlichen LM-Studio-Anschluss.

</details>

<details>
<summary>Prompteditor 0.1.7 und Projektarbeit mit Gemma im November 2026</summary>

[Prompteditor ausprobieren](https://novaspace.info/index.php/apps/novaspace_site/prompteditor)

Der [Prompteditor](https://novaspace.info/index.php/apps/novaspace_site/prompteditor) erstellt Arbeitsanweisungen. Eine solche Anweisung vergibt keine Zugriffsrechte. Version 0.1.7 ergänzt [Vorlagen für Formulare, Lesezeichen und Mailentwürfe](docs/updates/prompteditor-0.1.7/README.md).

Am 25. November fand Gemma mit dem Profil **0.1.3** und dem persönlichen LM-Studio-Connector **0.1.31** die Projektdatei, las die Mindmap und anschließend die aktuelle Deckkarte. Der nächste Schritt stimmte wörtlich mit der Referenz überein. [Versuchsaufbau und Grenzen](docs/updates/prompt-assistent-2026-11-25.md) · [Prompteditor mit NovaSpace-Konto öffnen](https://novaspace.info/index.php/login?redirect_url=/index.php/apps/novaspace_site/ki-einrichten)

</details>

<details>
<summary>Frühere Versionen und Prüfstand vom 31. Oktober 2026</summary>

### Entwicklungsstand

Im Beta-Umfang von **Paket 1 – Alltag und Planung** waren 32 von 32 Prüfungen abgeschlossen. Dazu gehörten Modellprüfung, Bedienung und gemeinsame Schlussabnahme.

| Bestandteil | Bestätigter Stand |
|---|---|
| Online-Connector | **1.37.0** |
| Native Plattform-App / KI-Verbindungen | **0.6.0**, Autosave-Live-Probe **3/3** |
| Persönlicher LM-Studio-Kern | **1.36.3-local.1** |
| NovaSpace Connector in LM Studio | **0.1.26**, Eintrag **novaspace/connector** |

Bei der [Prüfung des persönlichen Anschlusses](docs/updates/0.1.26.md) wurden die 17 Einstellungen geändert und vollständig zurückgelesen. Ein [automatisierter Test](components/local/lmstudio/TEST_RESULTS.json) prüfte die Werkzeugauswahl für alle 524.288 Kombinationen der 19 Bereichsschalter. Mehrere Kombinationen können dieselbe Auswahl ergeben. Die Zahl beschreibt keine praktischen Modelltests.

### App 0.6.0 mit automatischem Speichern

Die App 0.6.0 führte das automatische Speichern mit sichtbarem Status ein. Alle drei praktischen Tests für Speichern, Sperre und Rücknahme waren erfolgreich.

[App 0.6.0 herunterladen](downloads/novaspace-platform-app-0.6.0.tar.gz?raw=true)<!-- ns-archive-link --> · [Prüfsummen](downloads/SHA256SUMS.txt) · [Live-Testbericht](components/nextcloud/platform/LIVE-TEST.md) · [Änderungen und Einbau](docs/updates/platform-0.6.0.md)

</details>

### Fragen und Rückmeldungen

Wir entwickeln und erproben NovaSpace in unserer eigenen Nextcloud. In den [GitHub-Issues](https://github.com/Windwanderer74/novaspace-connector/issues) kannst du nach bestehenden Fragen suchen oder ein neues Thema eröffnen. Bitte melde mögliche Sicherheitslücken [vertraulich](SECURITY.md).

[NovaSpace im Web](https://novaspace.info/index.php/apps/novaspace_site/) · [Praxisbeispiele zur Arbeit mit Nextcloud und KI](https://novaspace.info/index.php/apps/novaspace_site/praxisbeispiele)

---

**English** · NovaSpace connects Nextcloud to AI tools. You choose which data and actions to share. See the [Online Connector quick start](docs/online-connector-quick-start.en.md) or [report a security issue privately](SECURITY.md).
