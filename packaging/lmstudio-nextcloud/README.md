# NovaSpace für die eigene Nextcloud in LM Studio

**Entwicklungsstand 0.1.0-dev.1 · Leseprobe**  
Der Entwurf `novaspace/nextcloud-connector` lässt das Modell genau eine
vorab gewählte Textdatei lesen. Er ist bisher nur für die Entwicklung
gedacht. Die geführte Ersteinrichtung und der Test im LM Studio Hub stehen aus.

## Was bereits vorhanden sein muss

- Eine eigene Nextcloud mit der [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md)
  und einem eigenen Dienstkonto für die Verbindung.
- Ein mit dem [vollständigen Pilotpaket](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1)
  gekoppeltes privates Linux-Profil. Der Kern bezieht die Cloud-Adresse
  und Kontobindung aus diesem Profil. Ein Konto beim Projektbetreiber entfällt.
  Der Pilot nutzt die direkte Verbindung zur eigenen Cloud. Eine gesonderte
  Transportbrücke über einen privaten Unix-Socket ist hier nicht enthalten.
- Eine harmlose UTF-8-Datei mit der Endung `.txt`, die das Dienstkonto
  lesen darf. In der Steuer-App den Bereich **Dateien** auf Lesen stellen
  und die Funktion `files_read_text` freigeben. Deck ist dafür entbehrlich.
- Für den lokalen Versuch Linux oder Windows mit WSL und Node.js ab 22.13
  in der gewählten Distribution. Der Windows-Start steht noch zur Prüfung aus.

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
Im vorbereiteten Prüfarchiv sind diese Dateien bereits vorhanden.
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
2. Unter Windows die WSL-Distribution eintragen. Das Feld **Node.js in WSL**
   bleibt leer, falls `node` für den WSL-Benutzer direkt ausführbar ist.
   Sonst den absoluten Linux-Pfad einer vertrauenswürdigen Node-Datei angeben.
   Die temporäre Laufzeit der Offline-Probe ist nach dem Test wieder entfernt.
3. Den absoluten Linux-Pfad des gekoppelten Profils, die Kennung des
   Dienstkontos und den Dateipfad aus dessen Sicht eintragen, etwa
   `/Test/Leseprobe.txt`. Keine Schlüssel oder Passwörter in den Chat
   oder die Einstellungen kopieren. Erst dann **Leseprobe aktivieren**.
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
