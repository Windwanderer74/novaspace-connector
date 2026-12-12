# NovaSpace für die eigene Nextcloud in LM Studio

**Entwicklungsstand 0.1.0-dev.1 · Leseprobe**  
Der Entwurf `novaspace/nextcloud-connector` lässt das Modell genau eine
vorab gewählte Textdatei lesen. Er ist bisher nur für die Entwicklung
gedacht. Der Assistent ist ein erster Entwurf. Die Installation aus dem
LM Studio Hub und der Windows-Start des Assistenten stehen noch zur Prüfung aus.

## Vor dem ersten Start

- Eine eigene Nextcloud 34 oder 35 mit der [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md)
  und einem separaten Dienstkonto. Ein Konto bei NovaSpace ist entbehrlich.
- Ein vertrauenswürdiger Rechner mit Linux und Standardbrowser oder Windows
  mit WSL und Browser. Die Linux-Laufzeit braucht Node.js ab 22.13.
  Unter Windows muss der Browser den lokalen WSL-Port erreichen können.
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

Unter Windows die WSL-Distribution eintragen. Das Feld **Node.js in WSL** kann
leer bleiben, wenn `node` im normalen WSL-Konto ausführbar ist. Andernfalls
den absoluten Linux-Pfad einer vertrauenswürdigen Node-Datei angeben.

**Einrichtung im Browser öffnen** einschalten. Solange dieser Schalter aktiv
ist, bietet das Plugin dem Modell keine Werkzeuge an. Die lokale Seite nimmt
Cloud-Adresse und die beiden Benutzerkennungen entgegen. Vor der Bestätigung
die Schreibweise prüfen. Die Seite prüft die Cloud und legt ein Schlüsselpaar an.
Nur die heruntergeladene Datei `trusted-gateway.json` und den Fingerabdruck der
Administration zur Verfügung stellen. Der private Schlüssel bleibt lokal.

### 3. Administration bestätigt das öffentliche Profil

Herkunft, Cloud-Adresse und SHA-256-Fingerabdruck des öffentlichen Schlüssels
mit der Person abgleichen, die das Profil angelegt hat. Im entpackten
Pilotpaket den vorgesehenen Installationsbefehl mit den eigenen Pfaden nutzen.

```sh
python3 gateway-setup.py vertrauen /pfad/zu/novaspace_platform /pfad/zu/trusted-gateway.json
```

Der Befehl akzeptiert das leere Auslieferungsprofil oder denselben Schlüssel mit
identischen Profildaten. Bei abweichendem Vertrauen stoppen und die bestehende
Verbindung klären. Der Assistent hat keine administrativen Schreibrechte.

### 4. Verbindung und Leserecht bestätigen

Auf der lokalen Einrichtungsseite die Adresse und das Dienstkonto überprüfen.
Erst nach der Rückmeldung der Administration das **App-Passwort des Dienstkontos**
eingeben. Das persönliche Passwort, private Schlüssel und App-Passwörter gehören
weder in den Chat noch in die Plugin-Einstellungen.

Über **Nextcloud öffnen** mit dem persönlichen Konto die Kennung vergleichen
und die Verbindung genehmigen. Der Link gilt zehn Minuten. Auf der lokalen Seite
**Bestätigung prüfen** wählen. In der Steuer-App die Verbindung aktivieren, den
Bereich **Dateien** auf Lesen stellen und `files_read_text` freigeben. Der
Assistent kann diese Freigabe prüfen. Eine Datei liest er dabei noch nicht.

Die lokale Seite endet nach 15 Minuten oder mit **Beenden**. Den Schalter in
LM Studio wieder ausschalten. Bei Bedarf erneut einschalten. Der Assistent
erkennt sein Profil wieder. Ein noch offener Bestätigungslink kann neu beantragt
werden. Es gibt ein verwaltetes Profil pro Linux-Benutzerkonto. Schlüssel und
Zustand liegen in `~/.novaspace-lmstudio/profile`. Nach bestätigter Kontobindung
liegt dort auch das App-Passwort als Klartextdatei. Verzeichnis und Dateien
sind nur für das Linux-Konto zugänglich (0700 und 0600, keine Verschlüsselung).
Bei falschen Profildaten, verlorenem Schlüssel oder Widerruf das Profil und die
Zugänge mit der Administration klären. Der Assistent ersetzt sie nicht automatisch.

## Lokale Probe ohne echte Nextcloud

Die automatisierten Tests führen den unveränderten MCP-Kern als eigenen
Prozess aus. Ein lokaler Testserver unter 127.0.0.1 simuliert die
Steuer-App und die Dateischnittstelle. Er prüft die signierten Anfragen
mit einem neu erzeugten Testschlüssel. Alle Konten und Inhalte sind
vorübergehende Testdaten. Die Tests starten weder die LM-Studio-Oberfläche
noch ein Sprachmodell.

Wer das vorbereitete Prüfarchiv für Windows erhalten hat, entpackt es
vollständig und öffnet **Start-Leseprobe.cmd**. Die acht Tests laufen
im normalen WSL-Benutzerkonto. Node.js wird aus dem geprüften Archiv
für Linux x64 vorübergehend nach `/tmp` entpackt. Die Probe benötigt
Bash, tar, xz, sha256sum und Ausführungsrechte im temporären Verzeichnis.
Bei normalem Ende entfernt sie das Testverzeichnis wieder.
`NS_LMS_PROBE_OK` bestätigt nur diese lokale Prüfung.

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
Zum Nachbauen der optionalen Offline-Probe das [offizielle Linux-x64-Archiv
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
