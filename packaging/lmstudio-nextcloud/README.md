# NovaSpace für die eigene Nextcloud in LM Studio

**Version 0.1.0 · `novaspace/nextcloud-connector` · 13. Dezember 2026**

Mit diesem Plugin kann dein Modell zum Beispiel einen Ordner auflisten, eine
Datei lesen oder die Boards in Deck anzeigen. Welche Funktionen es erhält,
bestimmst du in deiner Nextcloud und in LM Studio. Du brauchst ein eigenes
Dienstkonto in der Nextcloud. Ein Konto bei NovaSpace ist dafür entbehrlich.

Die [Versionshinweise](FREIGABE.md) erklären, was das Paket enthält.
Der [Prüfbericht](PRUEFUNG.md) unterscheidet den Praxistest mit Nextcloud
von den Tests mit Beispieldaten.

## Welche Steuer-App verwendest du?

- **[0.6.6-rc.1 für Nextcloud 34 und 35](../../docs/steuer-app-0.6.6-rc.1.md)** ist eine Vorabversion für eine separate Testinstanz. Die Administration bestätigt den öffentlichen Schlüssel im Browser.
- **[0.6.3 aus dem Pilotpaket](../../docs/steuer-app-0.6.3.md)** nutzt die manuelle Bestätigung in Abschnitt 3. Du kannst diese Version weiterverwenden.

> **Wechsel von 0.6.3 auf 0.6.6-rc.1**
>
> Sichere die Instanz einschließlich des bisherigen App-Ordners. Folge vor dem Austausch der [Anleitung zur Profilübernahme](../../docs/steuer-app-0.6.6-rc.1.md#update-von-063). Sonst kann die Verbindung gesperrt bleiben.

## Start mit einer vorbereiteten Nextcloud und geladenem Plugin

1. Wähle **novaspace/nextcloud-connector** in LM Studio unter **Integrations**.
   Wenn mehrere Linux-Umgebungen vorhanden sind, zuerst die **WSL-Distribution**
   eintragen. Prüfe unten, ob Node.js bereitsteht.
2. Schalte **Einrichtung im Browser öffnen** ein. Folge dem Assistenten und
   prüfe das Dienstkonto. In Abschnitt 3 findest du die Schritte für die
   installierte Version der Steuer-App.
3. Genehmige die Verbindung persönlich in Nextcloud. Wähle den Bereich und
   die einzelnen Funktionen. Für den Einstieg reichen Leserechte. Gib dem
   Dienstkonto nur die dafür benötigten Inhalte frei.
4. Schließe die Einrichtung ab. Schalte **Einrichtung im Browser öffnen** aus.
   Schalte **Freigegebene Funktionen nutzen** ein. Die Leseprobe bleibt aus.
   Die Felder für Profil und Dienstkonto bleiben bei automatischer Einrichtung leer.

## Auswahl in LM Studio

| Einstellung | Wirkung |
| --- | --- |
| Freigegebene Funktionen nutzen | Startet mit den in Nextcloud freigegebenen Lesefunktionen. |
| Änderungen zulassen | Erlaubt zusätzlich freigegebene Schreibaktionen. Dazu zählen auch Löschen, Teilen und Einladungen. Es gibt im Plugin keine zusätzliche Rückfrage vor jeder Änderung. |
| Dateitransfer im Browser | Öffnet pro Auftrag eine lokale Bestätigung. Erfordert den passenden Transferdienst der eigenen Cloud. Uploads erfordern zusätzlich die Freigabe für Änderungen. |
| Kontoinformationen erlauben | Ergänzt bei aktiven Freigaben Server- und Kontostatus. Für die Kontoprüfung verlangt der Kern Kalender-Lesezugriff. |
| Werkzeuge einschränken | Eine Liste wie `files_list, files_read_text, list_boards` grenzt die Auswahl weiter ein. Leer lassen, um alle zulässigen Werkzeuge anzubieten. |
| Leseprobe aktivieren | Bisheriger Einzeltest für eine fest gewählte TXT-Datei. Der allgemeine Modus muss aus sein. |

Alle Schalter sind anfangs aus. Im allgemeinen Modus kann das Modell selbst
Pfade im Rahmen der eingeräumten Rechte auswählen. Das Feld **Testdatei in
der Nextcloud** begrenzt nur die Leseprobe. Gelesene Daten gelangen an das
verwendete Modell und können im Chat bleiben. Das gilt auch bei externen
Modellanbietern. Für neue Freigaben oder eine aktualisierte Werkzeugliste
das Plugin aus- und wieder einschalten. Ein entzogener Zugriff wird vom
Kern schon beim nächsten Aufruf geprüft.

### Dateitransfers

Für `files_download` brauchst du Pfad, Datei-ID und ETag. Der Browser fragt nach,
bevor er die Datei empfängt. Die Bestätigung im Chat besagt nur, dass die
Daten an den Browser übergeben wurden. Prüfe den Download dort. Für
`files_prepare_upload` gibt das Modell nur den neuen Cloud-Pfad an.
Wähle die Datei selbst und bestätige den Zielpfad im lokalen Browserfenster.
Maximal 50 MiB, keine leeren Dateien, kein Überschreiben. Der Client berechnet
Größe und SHA-256. Er vergleicht die Rückmeldung des Transferdienstes mit dem
gewählten Inhalt. Bleibt die Bestätigung aus, prüfe zuerst das Ziel in der
Nextcloud. Für die beiden Funktionen ist eine eigene Transferroute unter
`/novaspace-transfer` erforderlich. Die App allein stellt diese Route nicht bereit.

Das Browserfenster hat vier Minuten Zeit. Es kann nur ein Transferdialog je
Plugin-Prozess geöffnet sein. Der separate Bildabruf gibt in LM Studio
Metadaten zurück. Die Textschnittstelle zeigt keine MCP-Bildanhänge.

## Vor dem ersten Start

- Eine eigene Nextcloud mit der Steuer-App und einem separaten Dienstkonto.
  Der ursprüngliche Test des Plugins im Browser lief mit Nextcloud 34.0.2
  und dem internen Entwurf 0.6.4. Die [Tests von 0.6.6-rc.1](../../docs/steuer-app-0.6.6-rc.1.md#was-wurde-geprüft)
  umfassen die Steuer-App und die Kopplung mit Nextcloud 34 und 35.
  Ein vollständiger Modellchat mit dieser Kombination steht noch aus.
- Linux mit Standardbrowser und Node.js ab 22.13 oder Windows mit WSL
  und einem normalen Linux-Konto. Die Einrichtung setzt voraus, dass der
  Windows-Browser den lokalen WSL-Port erreichen kann.
- Die Cloud ist direkt über HTTPS erreichbar, auch in einem Unterordner.
  Die lokale Testumgebung darf HTTP mit 127.0.0.1 oder [::1] verwenden.
  Weiterleitungen und eine Transportbrücke über Unix-Sockets werden hier
  nicht unterstützt.
- Falls das [vollständige Pilotpaket](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1)
  bereits gekoppelt ist, kann das vorhandene Linux-Profil weiterverwendet
  werden. In diesem Fall die Einrichtung ausgeschaltet lassen und in LM Studio
  den absoluten Profilpfad sowie die Kennung des Dienstkontos eintragen.

## Wer übernimmt welchen Schritt?

### 1. Administration der Nextcloud

Die Steuer-App installieren oder die vorhandene Version prüfen. Das Dienstkonto
soll nur für diesen Zweck genutzt werden. Die App akzeptiert ein Vertrauensprofil.
Vorab prüfen, ob der Platz bereits belegt ist. Bestehende Schlüssel erhalten.
Mehrere voneinander unabhängige Schlüssel auf einer Instanz unterstützt dieser
Stand nicht.

### 2. Einrichtung auf dem eigenen Rechner

Unter Windows wird bei einer eindeutig erkennbaren Linux-Distribution der
Name automatisch gewählt. Bei mehreren Installationen in **WSL-Distribution**
die gewünschte angeben. Die Verteilungen für Docker und Rancher Desktop eignen
sich nicht. Das Plugin prüft das Linux-Konto und die Node-Version.

- Wenn `node` in WSL direkt startet, können beide Node-Einstellungen leer bzw. aus bleiben.
- Für eine vorhandene Installation außerhalb des Suchpfads unter **Node.js in WSL**
  den absoluten Linux-Pfad zu einer vertrauenswürdigen Node-Datei angeben.
- Fehlt Node in WSL, kann auf x64 vor dem Start der Einrichtung **Node.js für WSL
  bereitstellen** aktiviert werden. Diese Option ist standardmäßig aus. Sie lädt
  beim ersten Einrichten einmalig rund 30 MiB [von nodejs.org](https://nodejs.org/dist/v22.23.5/node-v22.23.5-linux-x64.tar.xz).
  Das Plugin verifiziert Archiv und ausführbare Datei mit SHA-256, verwendet
  `tar` und `xz` und legt die Laufzeit unter
  `~/.novaspace-lms-runtime/node-v22.23.5-linux-x64` im WSL-Konto ab.
  Dafür sind rund 200 MiB freier Platz während der Einrichtung sinnvoll.
  Es ändert weder Systempfade noch die vorhandene Node-Installation.
  Den Schalter für die weitere Nutzung aktiviert lassen. Keine zusätzliche
  Binärdatei angeben. Beim Lesen wird keine Software nachgeladen. Nach Ende
  der Nutzung kann diese separate Laufzeit nach dem Ausschalten des Plugins
  entfernt werden. Die Profilablage ist davon unabhängig.

**Einrichtung im Browser öffnen** einschalten. Solange dieser Schalter aktiv
ist, bietet das Plugin dem Modell keine Werkzeuge an. Die lokale Seite nimmt
Cloud-Adresse und die beiden Benutzerkennungen entgegen. Vor der Bestätigung
die Schreibweise prüfen. Die Seite prüft zuerst den Cloud-Status und den Anmeldeschritt
der Steuer-App ohne Zugangsdaten. Die Prüfung erwartet für die geschützte
Statusroute HTTP 401 mit OCS-Code 997 und folgt keinen Weiterleitungen.
Sie prüft noch keinen Schlüssel und erkennt keine genaue App-Version.
Anschließend entsteht das lokale Schlüsselpaar.
Nur die heruntergeladene Datei `trusted-gateway.json` und den Fingerabdruck der
Administration zur Verfügung stellen. Der private Schlüssel bleibt lokal.

### 3. Administration bestätigt das öffentliche Profil

**Steuer-App 0.6.6-rc.1** · Öffne als Administrator in Nextcloud
**Verwaltung → Sicherheit → NovaSpace KI Connector**. Wähle bei der
Ersteinrichtung nur die öffentliche Datei `trusted-gateway.json` aus.
Vergleiche die Cloud-Adresse und den vollständigen SHA-256-Fingerabdruck
mit den Angaben im Einrichtungsassistenten. Wenn jemand anderes die Cloud
verwaltet, gib nur die öffentliche Datei weiter. Vergleicht den Fingerabdruck
über einen unabhängigen, vertrauten Weg. Klicke nur bei
Übereinstimmung auf **Angaben stimmen überein – Schlüssel bestätigen**.
Ist bereits ein Profil vorhanden, prüfe zuerst die angezeigte Schlüsselkennung.
Du kannst die Einrichtung schließen und später mit demselben Profil fortsetzen.

Für die [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md)
bleibt der manuelle Weg im Linux-Pilotpaket erhalten. Nach dem Abgleich von
Herkunft, Cloud und Fingerabdruck mit den eigenen Pfaden ausführen.

```sh
python3 gateway-setup.py vertrauen /pfad/zu/novaspace_platform /pfad/zu/trusted-gateway.json
```

Dieser Befehl gilt nur für 0.6.1 bis 0.6.3. Der lokale Assistent selbst
hat keine administrativen Schreibrechte.

### 4. Verbindung und Leserecht bestätigen

Auf der lokalen Einrichtungsseite die Adresse und das Dienstkonto überprüfen.
Erst nach der Rückmeldung der Administration das **App-Passwort des Dienstkontos**
eingeben. Das persönliche Passwort, private Schlüssel und App-Passwörter gehören
weder in den Chat noch in die Plugin-Einstellungen.

Falls du gerade als Administrator angemeldet bist, melde dich in Nextcloud ab.
Über **Nextcloud öffnen** mit dem persönlichen Konto die Kennung und das
Dienstkonto vergleichen und die Verbindung genehmigen. Der Link gilt zehn
Minuten.

Für eine erste Ordnerübersicht reicht ein Testordner, den das Dienstkonto
lesen darf.

- **0.6.6-rc.1** · Öffne **KI-Verbindungen** und wähle deine Verbindung.
  Auf dem Handy öffnest du dazu **Menü**. Stelle unter **Arbeit → Dateien**
  die Stufe **Lesen** ein. Wähle **Ordner lesen**. Du findest die Funktion
  auch über das Suchfeld **Bereich oder Funktion**. Prüfe die übrigen
  Freigaben, bevor du den Hauptschalter einschaltest. Neue Verbindungen
  starten ausgeschaltet. Bei erneuter Bestätigung einer früheren Verbindung
  können die bisherigen Rechte wieder gelten.
- **0.6.3** · Schalte die Verbindung ein. Wähle **Arbeit → Dateien → Lesen**
  und **Nextcloud-Ordner lesen**.

Warte jeweils auf **Gespeichert**. Beim Zurückwechseln in den Assistenten wird
die Auswahl erneut abgefragt. **Rechte erneut prüfen** aktualisiert die
Anzeige ohne Dateiabruf. Zusätzliche App-Rechte einzelner Funktionen und
die lokalen Schalter können die Liste weiter einschränken.

### Wenn du mehr Zeit brauchst

Nach der Profilerstellung und jedem erfolgreichen Verbindungs- oder
Rechtecheck hast du wieder 15 Minuten. Mit **Mehr Zeit** kannst du die
lokale Frist jederzeit vor Ablauf wieder auf 15 Minuten setzen. Die Frist
für die persönliche Bestätigung in Nextcloud bleibt dabei unverändert.
Ist der Link abgelaufen, wähle **Zurück zum Dienstkonto**. Gib das
App-Passwort noch einmal ein, um den Status zu prüfen und bei Bedarf
einen neuen Link zu erhalten.

Ist die Sitzung beendet oder der Tab nicht mehr erreichbar, schalte in
LM Studio **Einrichtung im Browser öffnen** aus und wieder ein. Verwende
den neuen Tab. Der Assistent erkennt das vorhandene Profil. Er prüft vor
dem Start des Browsers bis zu zehn Sekunden, ob der passende lokale Dienst
antwortet. Ein erneutes Laden einer alten Adresse startet keine Sitzung.

### Lokale Daten

Es gibt ein verwaltetes Profil pro Linux-Benutzerkonto. Schlüssel und
Zustand liegen in `~/.novaspace-lmstudio/profile`. Nach bestätigter Kontobindung
liegt dort auch das App-Passwort als Klartextdatei. Verzeichnis und Dateien
sind nur für das Linux-Konto zugänglich (0700 und 0600, keine Verschlüsselung).
Bei falschen Profildaten, verlorenem Schlüssel oder Widerruf das Profil und die
Zugänge mit der Administration klären. Der Assistent ersetzt sie nicht automatisch.

## Vorbereiteter Plugin-Ordner

Im ZIP enthält der Ordner `Plugin` die Fassung mit SDK, Manifest und
eingebettetem MCP-Kern. Ist der Connector bereits aus dem Hub geladen,
genügt der Eintrag unter **Integrations**. Wer direkt mit dem ZIP arbeiten
möchte, kann das entpackte Plugin in einem Terminal aus dem Ordner `Plugin`
mit `lms dev` vorübergehend starten. Dabei erscheint der Zusatz **DEV**.
Für das Beenden den Eintrag ausschalten und in diesem Terminal **Strg+C**
drücken. Der Entwicklungsstart gilt nur für die laufende Sitzung.

## Lokale Probe ohne echte Nextcloud

Die automatisierten Tests führen den unveränderten MCP-Kern als eigenen
Prozess aus. Ein lokaler Testserver unter 127.0.0.1 simuliert die
Steuer-App und die Dateischnittstelle. Er prüft die signierten Anfragen
mit einem neu erzeugten Testschlüssel. Alle Konten und Inhalte sind
vorübergehende Testdaten. Die Tests starten weder die LM-Studio-Oberfläche
noch ein Sprachmodell.

## Aus dem Repository bauen

Unter Linux Python ab 3.9, Node.js ab 22.13 und npm verwenden. Das Originalarchiv
`novaspace-mcp-1.38.0-pilot.18.1.zip` aus dem oben verlinkten Release laden.
Im Verzeichnis `packaging/lmstudio-nextcloud` ausführen und den Pfad anpassen.

```sh
python3 tools/prepare.py /pfad/novaspace-mcp-1.38.0-pilot.18.1.zip
npm ci --ignore-scripts
npm test
```

Die Vorbereitung prüft das Archiv und den enthaltenen Kern mit SHA-256.
Sie erzeugt `src/core.generated.ts`, den Testkatalog und die Lizenzhinweise.
Der Build bettet die lokale Seite und den Helfer in `src/setup.generated.ts`
ein. Im Paket unter `Quellen` sind diese Dateien bereits vorhanden.
`npm test` prüft zusätzlich zur Offline-Probe die lokale Einrichtung, den
Bestätigungslink, die Kontobindung und den erneuten Rechteabruf.
Mit `NS_NODE_ARCHIVE` als absolutem Pfad zum Originalarchiv von Node.js
22.23.5 für Linux x64 prüft `npm test` zusätzlich die lokale Bereitstellung,
Wiederverwendung und Ablehnung einer veränderten Laufzeit ohne Netzabruf.
Nach erfolgreichem Build erzeugt `python3 tools/build-plugin.py paket.zip`
das Versionsarchiv mit dem vorbereiteten Plugin-Ordner.

Zum Nachbauen der separaten Offline-Probe das [offizielle Linux-x64-Archiv
von Node.js 22.23.5](https://nodejs.org/dist/v22.23.5/node-v22.23.5-linux-x64.tar.xz)
verwenden. Der Paketbau prüft die [veröffentlichte Prüfsumme](https://nodejs.org/en/blog/release/v22.23.5).

```sh
npm run probe
python3 tools/package.py /pfad/node-v22.23.5-linux-x64.tar.xz --distribution Ubuntu
```

## Quellen und Lizenz

Die eigenen Quellen stehen unter AGPL-3.0-or-later. Der vollständige
Quellstand des mitgelieferten Kerns liegt im verlinkten Pilotarchiv.
Lizenztexte des Kerns liegen nach der Vorbereitung unter `notices/`.
Die optionale Offline-Probe enthält zusätzlich die Lizenztexte der
gebündelten npm-Abhängigkeiten und das unveränderte Node.js-Archiv.
