# NovaSpace für die eigene Nextcloud in LM Studio

**Entwicklungsstand 0.1.0-dev.3 · Leseprobe**

Mit `novaspace/nextcloud-connector` kann dein Modell eine von dir festgelegte
Textdatei aus deiner eigenen Nextcloud lesen. Du brauchst kein NovaSpace-Konto.
Über die Steuer-App kannst du die Lesefunktion wieder entziehen, während die
Datei für das Dienstkonto freigegeben bleibt.

Der Connector wird derzeit über `lms dev` getestet. Für die Schlüsselübergabe
im Browser brauchst du die Steuer-App 0.6.4 aus der Entwicklung. Wenn du die
veröffentlichte 0.6.3 einsetzt, nutze den manuellen Weg in Abschnitt 3.
Der [Prüfbericht](PRUEFUNG.md) beschreibt den bisherigen Stand.

## Kurzweg mit vorbereiteter Cloud

1. Starte den Connector. Wähle in LM Studio unter **Integrations** den Eintrag
   **novaspace/nextcloud-connector**. Bei mehreren WSL-Umgebungen trage zuerst
   die gewünschte **WSL-Distribution** ein.
2. Schalte **Einrichtung im Browser öffnen** ein. Der Assistent führt dich
   durch die Schlüsselübergabe und die persönliche Bestätigung. Nach dem
   Wechsel zurück aus Nextcloud prüft er die Verbindung. Das Leserecht
   erteilst du selbst in Nextcloud.
3. Schließe die Einrichtung ab und schalte **Einrichtung im Browser öffnen**
   wieder aus. Trage bei **Testdatei in der Nextcloud** den Pfad aus Sicht des
   Dienstkontos ein. Schalte **Leseprobe aktivieren** ein. Die Felder für ein
   eigenes Profil und Dienstkonto bleiben bei der geführten Einrichtung leer.

## Vor dem ersten Start

- Eine eigene Nextcloud mit der Steuer-App und einem separaten Dienstkonto.
  Der Browserweg wurde mit Nextcloud 34.0.2 und dem internen App-Entwurf
  0.6.4 geprüft. Die Abnahme unter Nextcloud 35 ist offen.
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

Für den Entwurf **0.6.4** das öffentliche Profil herunterladen. Mit
**Verwaltung öffnen** gelangst du zur Sicherheit deiner Nextcloud.
Unter **NovaSpace KI Connector** die Datei `trusted-gateway.json` auswählen,
die Cloud-Adresse und den gesamten SHA-256-Fingerabdruck direkt vergleichen
und bei Übereinstimmung bestätigen. Wenn jemand anderes die Cloud verwaltet,
nur die öffentliche Datei weitergeben und den Fingerabdruck über einen
vertrauten Weg vergleichen. Ein anderer vorhandener Schlüssel bleibt bestehen.
Du kannst die Einrichtung schließen und später mit demselben Profil fortsetzen.

Für die [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md)
bleibt der manuelle Weg im Linux-Pilotpaket erhalten. Nach dem Abgleich von
Herkunft, Cloud und Fingerabdruck mit den eigenen Pfaden ausführen.

```sh
python3 gateway-setup.py vertrauen /pfad/zu/novaspace_platform /pfad/zu/trusted-gateway.json
```

Dieser ältere Installer akzeptiert 0.6.1 bis 0.6.3. Für 0.6.4 die Verwaltung
im Browser verwenden. Der lokale Assistent selbst hat keine administrativen
Schreibrechte.

### 4. Verbindung und Leserecht bestätigen

Auf der lokalen Einrichtungsseite die Adresse und das Dienstkonto überprüfen.
Erst nach der Rückmeldung der Administration das **App-Passwort des Dienstkontos**
eingeben. Das persönliche Passwort, private Schlüssel und App-Passwörter gehören
weder in den Chat noch in die Plugin-Einstellungen.

Falls du gerade als Administrator angemeldet bist, melde dich in Nextcloud ab.
Über **Nextcloud öffnen** mit dem persönlichen Konto die Kennung und das
Dienstkonto vergleichen und die Verbindung genehmigen. Der Link gilt zehn
Minuten. In der Steuer-App die Verbindung einschalten. Warte, bis die Seite
vollständig geladen ist und **Gespeichert** anzeigt. Unter **Arbeit → Dateien**
reicht **Lesen** aus. Unter **Einzelne Funktionen** muss **Textdatei lesen**
aktiv sein. Warte nach der Änderung wieder auf **Gespeichert**.

Wechsle zurück zum Assistenten. Nach dem Öffnen des Links zur persönlichen
Bestätigung oder zur Steuer-App prüft er beim Zurückwechseln einmal den Status.
Bleibt die Ansicht unverändert, wähle **Bestätigung prüfen** oder **Rechte
erneut prüfen**. Diese Abfrage liest keine Datei. Der Assistent zeigt auch
an, wenn der Bereich Dateien noch auf **Lesen und Schreiben** steht.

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

Im Entwicklungsarchiv liegt im Ordner `Plugin` die bei der lokalen Probe
verwendete Fassung mit SDK, Manifest und eingebettetem MCP-Kern. Der Start
für die Entwicklung erfolgt im Plugin-Ordner mit `lms dev`. Für die spätere
Abnahme muss LM Studio genau `novaspace/nextcloud-connector` anzeigen.
Es handelt sich um einen Entwicklungsstart. Ein Hub-Upload ist nicht erfolgt.

## Lokale Probe ohne echte Nextcloud

Die automatisierten Tests führen den unveränderten MCP-Kern als eigenen
Prozess aus. Ein lokaler Testserver unter 127.0.0.1 simuliert die
Steuer-App und die Dateischnittstelle. Er prüft die signierten Anfragen
mit einem neu erzeugten Testschlüssel. Alle Konten und Inhalte sind
vorübergehende Testdaten. Die Tests starten weder die LM-Studio-Oberfläche
noch ein Sprachmodell.

Die ältere Offline-Probe 01 mit `Start-Leseprobe.cmd` ist weiterhin
ein separater Test. Für diesen Entwurf gilt der Plugin-Ordner oben.

## Aus dem Repository bauen

Unter Linux Python ab 3.9, Node.js und npm verwenden. Das Originalarchiv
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
ein. Im vorbereiteten Prüfarchiv sind diese Dateien bereits vorhanden.
`npm test` prüft zusätzlich zur Offline-Probe die lokale Einrichtung, den
Bestätigungslink, die Kontobindung und den erneuten Rechteabruf.
Mit `NS_NODE_ARCHIVE` als absolutem Pfad zum Originalarchiv von Node.js
22.23.5 für Linux x64 prüft `npm test` zusätzlich die lokale Bereitstellung,
Wiederverwendung und Ablehnung einer veränderten Laufzeit ohne Netzabruf.
Nach erfolgreichem Build erzeugt `python3 tools/build-plugin.py paket.zip`
das Entwicklungsarchiv mit dem vorbereiteten Plugin-Ordner.

Zum Nachbauen der separaten Offline-Probe das [offizielle Linux-x64-Archiv
von Node.js 22.23.5](https://nodejs.org/dist/v22.23.5/node-v22.23.5-linux-x64.tar.xz)
verwenden. Der Paketbau prüft die [veröffentlichte Prüfsumme](https://nodejs.org/en/blog/release/v22.23.5).

```sh
npm run probe
python3 tools/package.py /pfad/node-v22.23.5-linux-x64.tar.xz --distribution Ubuntu
```

## Nächster Versuch in LM Studio

1. Ein frisches Testprofil und eine unabhängige Test-Nextcloud verwenden.
   Nach der Vorbereitung im Plugin-Verzeichnis `lms dev` starten.
2. Die Einrichtung wie oben beschrieben ausführen. Nach geführter
   Einrichtung bleiben die Felder für Profil und Dienstkonto leer.
3. Eine harmlose UTF-8-Datei mit der Endung `.txt` für das Dienstkonto
   zum Lesen freigeben und den Pfad aus dessen Sicht eintragen, etwa
   `/Test/Leseprobe.txt`. Erst dann **Leseprobe aktivieren**.
4. Eine neue zufällige Zeichenfolge aus der Datei mit `files_read_text`
   abrufen. Den Werkzeugaufruf und die Werkzeugantwort kontrollieren.
5. In der Steuer-App nur diese Funktion entziehen. In derselben Sitzung
   erneut aufrufen. Die neue Werkzeugantwort darf keinen Text liefern.
   Bereits ausgegebenen Inhalt kann das Modell im Chatverlauf weiterhin sehen.
   Zusätzlich den Entzug der Dateifreigabe in Nextcloud getrennt prüfen.

Der Pfad kommt aus der Konfiguration. Das Modell hat keine Parameter zur
Auswahl anderer Dateien. Der Kern prüft die Freigabe vor und nach dem Zugriff.
Das Plugin prüft Dienstkonto, Pfad und Dateiversion vor der Ausgabe. Die
Leseprobe ist standardmäßig aus. Erst nach echter Kopplung, Lese- und
Entzugsprobe sowie einer geführten Einrichtung ist eine Hub-Freigabe vorgesehen.

## Quellen und Lizenz

Die eigenen Quellen stehen unter AGPL-3.0-or-later. Der vollständige
Quellstand des mitgelieferten Kerns liegt im verlinkten Pilotarchiv.
Lizenztexte des Kerns liegen nach der Vorbereitung unter `notices/`.
Die optionale Offline-Probe enthält zusätzlich die Lizenztexte der
gebündelten npm-Abhängigkeiten und das unveränderte Node.js-Archiv.
