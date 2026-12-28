# LM Studio mit deiner eigenen Nextcloud

**Version 0.3.0 · Deutsch und Englisch · `novaspace/nextcloud-connector`**

[English quick start](QUICKSTART.en.md) · [Tool reference in English](TOOLS.en.md) · [Versionshinweise](FREIGABE.md) · [Prüfbericht](PRUEFUNG.md)

Mit dem Plugin kannst du dein Modell eine freigegebene Textdatei lesen, einen Ordner auflisten oder deine Deck-Boards anzeigen lassen. Du legst die Rechte in deiner eigenen Nextcloud und in LM Studio fest.

**Die [NovaSpace-Steuer-App](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.3.md) auf deinem Nextcloud-Server ist erforderlich.** Deine Administration installiert sie einmalig und richtet ein separates Dienstkonto ohne Adminrechte ein. Das Plugin aus dem Hub läuft auf deinem Rechner unter Linux oder Windows mit WSL. Du brauchst dafür weder ein Konto auf novaspace.info noch den zusätzlichen MCP-Starter.

Möchtest du dein Konto auf novaspace.info verbinden? Dann folge der [Anleitung für dein NovaSpace-Konto](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren).

## Version und Zugriffe prüfen

Diese Anleitung gilt für das ZIP 0.3.0 (Revision 4). Prüfe im Hub vor dem Installieren die angebotene Version. Für den lokalen Teststart liegt dem ZIP die Datei `Start.cmd` für Windows bei.

Unter **Sprache / Language** und im Browserassistenten siehst du den Zugang **Eigene Nextcloud**, die Connector-Version und den MCP-Kern 1.38.0-pilot.18.1+ns030.r4. Die Steuer-App meldet hier keine verlässlich bestimmbare Version. Ihre installierte Version kann die Administration in Nextcloud nachsehen.

Öffne nach dem Prüfen im Assistenten die Liste der freigegebenen Werkzeuge für Lesen und Ändern. Deine lokalen Einstellungen können die Liste weiter einschränken. In LM Studio siehst du beim Aufruf eines regulären Werkzeugs im Status, wie viele Werkzeuge beim Verbinden nach den lokalen Filtern übrig waren. Leseprobe und Dateiübertragungen haben eigene Meldungen. Bei jedem Aufruf prüft der Kern den Zugriff erneut. Nach Änderungen verbinde das Plugin erneut, um die Liste zu aktualisieren.

## Über den LM Studio Hub installieren

1. Öffne [NovaSpace für Nextcloud im LM Studio Hub](https://lmstudio.ai/novaspace/nextcloud-connector) und wähle **Run in LM Studio**. Prüfe die Kennung `novaspace/nextcloud-connector` und bestätige die Installation in LM Studio.
2. Lade ein lokales Modell und öffne einen neuen Chat. Aktiviere unter **Integrations** den installierten Eintrag **novaspace/nextcloud-connector**. Lass eine parallel laufende **DEV**-Variante ausgeschaltet.
3. Wähle die Sprache. Für einen ersten Versuch brauchst du eine vorbereitete Nextcloud und nur eine Lesefreigabe. Die [Leseprobe](#leseprobe-und-rechteentzug) zeigt, wie du sie anschließend wieder entziehst.

Zum Installieren aus dem Hub brauchst du weder das ZIP noch das Startskript. Für einen [lokalen Test aus dem ZIP](#lokaler-test-aus-dem-zip) gibt es einen eigenen Startweg.

## Sprache wählen

Unter **Sprache / Language** wählst du Deutsch oder Englisch. Sobald LM Studio die Auswahl beim nächsten Aufruf übergibt, verwendet das Plugin diese Sprache für Meldungen, neue Einrichtungen und Dateitransfers. Im offenen Einrichtungsfenster gilt der Sprachwechsel sofort und nur für diesen Tab.

Alle 13 Einstellungen bleiben zweisprachig sichtbar. Der englische Name steht unter dem deutschen. Im Browser findest du unter **Alle 13 Einstellungen in LM Studio** die Hilfen in der Sprache des Tabs. Die [englische Übersicht](TOOLS.en.md) erklärt die Werkzeuge. Die technischen Werkzeugnamen und die Anweisungen für das Modell bleiben unverändert.

## Welche Steuer-App verwendest du?

- **[0.6.3 aus dem Pilotpaket](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.3.md)** nutzt die manuelle Bestätigung in Abschnitt 3. Die Leseprobe erfordert kein Update.
- **[0.6.6-rc.1 für Nextcloud 34 und 35](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.6-rc.1.md)** ist eine Vorabversion für eine separate Testinstanz. Wenn die App den Browserimport anbietet, bestätigt die Administration dort den öffentlichen Schlüssel.

> **Wechsel von 0.6.3 auf 0.6.6-rc.1**
>
> Sichere die Instanz einschließlich des bisherigen App-Ordners. Folge vor dem Austausch der [Anleitung zur Profilübernahme](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.6-rc.1.md#update-von-063). Sonst kann die Verbindung gesperrt bleiben.

## Start mit einer vorbereiteten Nextcloud und geladenem Plugin

1. Wähle **novaspace/nextcloud-connector** in LM Studio unter **Integrations**.
   Unter Windows bei mehreren WSL-Umgebungen zuerst die **WSL-Distribution** eintragen.
   Fehlt Node.js in WSL, schalte auf Windows x64 vor der Einrichtung **Node.js für WSL bereitstellen** ein. Lass dabei **Node.js in WSL (optional)** leer. [Mehr zu den drei Möglichkeiten](#2-einrichtung-auf-dem-eigenen-rechner).
2. Schalte **Einrichtung im Browser öffnen** ein. Bleibt der Browser geschlossen, sende im neuen Chat eine kurze Nachricht wie „Hallo“. Damit ruft LM Studio das Plugin auf. Prüfe im Assistenten die Cloud-Adresse und das Dienstkonto. Bei einem passenden Profil wähle **Zugriff prüfen**. Für eine neue Verbindung mit der Steuer-App 0.6.3 gilt der manuelle Weg in Abschnitt 3.
   Andere Fassungen können den Import in der Verwaltung anbieten.
3. Genehmige die Verbindung persönlich in Nextcloud. Wähle den Bereich und
   die einzelnen Funktionen. Für den Einstieg reichen Leserechte. Gib dem
   Dienstkonto nur die dafür benötigten Inhalte frei.
4. Schließe die Einrichtung ab. Schalte **Einrichtung im Browser öffnen** aus.
   Für die Dateiübersicht **Freigegebene Funktionen nutzen** einschalten.
   Für die Leseprobe diesen Schalter aus lassen, den TXT-Pfad eintragen und
   nur **Leseprobe aktivieren** einschalten.
   Die Felder für Profil und Dienstkonto bleiben bei automatischer Einrichtung leer.

## Auswahl in LM Studio

| Einstellung | Wirkung |
| --- | --- |
| Freigegebene Funktionen nutzen | Startet mit den in Nextcloud freigegebenen Lesefunktionen. |
| Änderungen zulassen | Erlaubt zusätzlich freigegebene Schreibaktionen. Dazu zählen auch Löschen, Teilen und Einladungen. Es gibt im Plugin keine zusätzliche Rückfrage vor jeder Änderung. |
| Dateitransfer im Browser | Öffnet pro Auftrag eine lokale Bestätigung. Erfordert den passenden Transferdienst der eigenen Cloud. Uploads erfordern zusätzlich die Freigabe für Änderungen. |
| Kontoinformationen erlauben | Ergänzt bei aktiven Freigaben Server- und Kontostatus. Für die Kontoprüfung verlangt der Kern Kalender-Lesezugriff. |
| Werkzeuge einschränken | Eine Liste wie `files_list, files_read_text, list_boards` grenzt die Auswahl weiter ein. Leer lassen, um alle zulässigen Werkzeuge anzubieten. |
| Leseprobe aktivieren | Liest eine fest gewählte TXT-Datei. Der allgemeine Modus muss aus sein. |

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

**Browserimport, falls verfügbar.** Die Administration prüft unter
**Verwaltung → Sicherheit → NovaSpace KI Connector**, ob **Öffentliche Datei auswählen**
angeboten wird. Das ist zum Beispiel in der Laborfassung der Steuer-App
0.6.6-rc.1 der Fall. Der Assistent erkennt die genaue App-Version nicht.

Nur die öffentliche Datei `trusted-gateway.json` auswählen. Der Schlüssel gilt
für die gesamte Nextcloud. Cloud-Adresse und vollständigen SHA-256-Fingerabdruck
über einen unabhängigen, vertrauten Weg vergleichen. Nur bei vollständiger
Übereinstimmung **Angaben stimmen überein – Schlüssel bestätigen** wählen. Bei einem vorhandenen Profil Aussteller und
Schlüsselkennung vergleichen, nichts ersetzen. Bei abweichenden Angaben,
einer Sperre oder unklarem Installationsstand anhalten und die Administration fragen.
Du kannst die Einrichtung schließen und später mit demselben Profil fortsetzen.

Für die [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.2.0/docs/steuer-app-0.6.3.md)
bleibt der manuelle Weg im Linux-Pilotpaket erhalten. Nach dem Abgleich von
Herkunft, Cloud und Fingerabdruck mit den eigenen Pfaden ausführen.

```sh
python3 gateway-setup.py vertrauen /pfad/zu/novaspace_platform /pfad/zu/trusted-gateway.json
```

Dieser ältere Installer akzeptiert 0.6.1 bis 0.6.3. Bei anderen Versionen
die zugehörige Anleitung prüfen. Der lokale Assistent selbst hat keine
administrativen Schreibrechte.

### 4. Verbindung und Leserecht bestätigen

Auf der lokalen Einrichtungsseite die Adresse und das Dienstkonto überprüfen.
Erst nach der Rückmeldung der Administration das **App-Passwort des Dienstkontos**
eingeben. Das persönliche Passwort, private Schlüssel und App-Passwörter gehören
weder in den Chat noch in die Plugin-Einstellungen.

Falls du gerade als Administrator angemeldet bist, melde dich in Nextcloud ab.
Über **Nextcloud öffnen** mit dem persönlichen Konto anmelden. Persönliches
Konto, Dienstkonto und Verbindungskennung mit dem Assistenten vergleichen.
Nur bei Übereinstimmung die Verbindung bestätigen. Der Link gilt zehn Minuten.

Unter **KI-Verbindungen** die richtige Verbindung wählen. Bei 0.6.6-rc.1 erreichst du die Auswahl auf dem Handy über **Menü**. Über **Bereich oder Funktion** kannst du suchen. Prüfe alle Freigaben, denn bei der erneuten Bestätigung einer früheren Verbindung können ihre bisherigen Rechte wieder gelten. Nach jeder Änderung
auf **Gespeichert** warten. Bei einer neuen Verbindung den Hauptschalter
zunächst aus lassen. Für eine erste Dateiübersicht **Arbeit → Dateien → Lesen**
wählen und unter **Einzelne Funktionen** nur **Ordner lesen** aktivieren.
Für die Leseprobe stattdessen nur **Textdatei lesen** auswählen. Den Hauptschalter
zuletzt einschalten. Beim Zurückwechseln in den Assistenten wird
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

## Leseprobe und Rechteentzug

1. Teile eine kleine UTF-8-Textdatei mit dem Dienstkonto zum Lesen. Verwende einen unverfänglichen, eindeutigen Testsatz. Prüfe den Pfad aus Sicht des Dienstkontos.
2. Gib in der Testverbindung ausschließlich **Textdatei lesen** frei. Schalte in LM Studio **Einrichtung im Browser öffnen** und **Freigegebene Funktionen nutzen** aus. Trage unter **Testdatei in der Nextcloud** den genauen Pfad ein. Aktiviere **Leseprobe aktivieren**. Änderungen, Transfers und Kontoinformationen bleiben aus.
3. Bitte das Modell im neuen Chat, `files_read_text` genau einmal aufzurufen und den Satz wiederzugeben. Vergleiche das Werkzeugergebnis mit der Datei.
4. Entferne **Textdatei lesen**, warte auf **Gespeichert** und ändere den Satz selbst in Nextcloud. Wiederhole die Anfrage in einem neuen Chat mit denselben Testeinstellungen. Prüfe, ob der Aufruf abgewiesen wird. Ein fehlendes Werkzeug oder eine alte Antwort allein belegt den Entzug noch nicht.
5. Erscheint der neue Satz, deaktiviere die Verbindung und informiere die Administration. Schalte zum Abschluss den Hauptschalter der Testverbindung und die Leseprobe aus. Direkte Dateifreigaben und App-Passwörter verwaltest du getrennt.

## Lokaler Test aus dem ZIP

Dieser Weg startet das Plugin vorübergehend mit der LM-Studio-Befehlszeile `lms`. Die Schritte für die Einrichtung und die Freigaben bleiben gleich.

1. Entpacke `NovaSpace-LMStudio-Nextcloud-0.3.0.zip` vollständig in einen eigenen Ordner und öffne LM Studio.
2. Unter Windows doppelklicke im Ordner `NovaSpace-Nextcloud` auf `Start.cmd`. Alternativ öffne ein Terminal im Unterordner `Plugin` und starte `lms dev`. Lass das Fenster offen.
3. Lade ein lokales Modell. Aktiviere in einem neuen Chat unter **Integrations** nur **novaspace/nextcloud-connector** mit dem Zusatz **DEV**. Der installierte Hub-Eintrag hat dieselbe Kennung. Beide Varianten können auf dasselbe Linux-Profil zugreifen.
4. Zum Beenden deaktiviere den DEV-Eintrag und drücke im zugehörigen Terminal **Strg+C**.

## Lokale Probe ohne echte Nextcloud

Die automatisierten Tests führen den unveränderten MCP-Kern als eigenen
Prozess aus. Ein lokaler Testserver unter 127.0.0.1 simuliert die
Steuer-App und die Dateischnittstelle. Er prüft die signierten Anfragen
mit einem neu erzeugten Testschlüssel. Alle Konten und Inhalte sind
vorübergehende Testdaten. Die Tests starten weder die LM-Studio-Oberfläche
noch ein Sprachmodell.

## Aus dem Quellcode bauen

Unter Linux Python ab 3.9, Node.js ab 22.13 und npm verwenden. Das Originalarchiv
`novaspace-mcp-1.38.0-pilot.18.1.zip` aus dem oben verlinkten Release laden.
Für den passenden Quellstand im Verzeichnis `packaging/lmstudio-nextcloud` den Pfad anpassen. Beim Nachbau aus dem ZIP im Ordner `Quellen` direkt mit `npm ci` beginnen. Dort ist der Kern bereits vorbereitet.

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
das Versionsarchiv mit dem vorbereiteten Plugin-Ordner. Die gemeinsame Ansicht ist voreingestellt. Für einen separaten Vergleich kannst du mit `--labels de` oder `--labels en` einsprachige Feldtexte in einem eigenen Archiv erzeugen. Alle Varianten verwenden dieselbe Plugin-Kennung.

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
