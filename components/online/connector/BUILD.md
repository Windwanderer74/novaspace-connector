# Aufbau und Prüfung

Geprüfter Aufbau: Linux x86_64, Node.js 24.22.1 und npm 11.9.0. Das bestehende Manifest verlangt mindestens Node.js 22.13.0; einzelne gesperrte Abhängigkeiten können höhere Anforderungen stellen. Für die hier dokumentierte Wiederholung Node 24 verwenden. Python 3 ist für Paketierung und die gesonderten Python-Prüfungen nötig. Die Bash-Hilfen verwenden GNU `timeout` und `flock`.

Im Verzeichnis dieser Komponente ausführen:

```sh
npm run install:ci
npm run test:unit
npm run check:browser
npm run build
npm run test:built
```

`npm ci` verwendet das Lockfile. Die Installationshilfe installiert ausschließlich Projektabhängigkeiten und startet keinen Dienst. Bei Änderungen an den Browserquellen erzeugt `npm run build:browser` `browser/jsloader-mindmap-v1.js` aus bearbeitbaren Quellen und schreibt ihre Eingaben nach `.sites-runtime/browser-build-inputs.json`. Die Worker-Paketierung erzeugt `dist/`. Beide Ausgaben sind lokale Bauprodukte und kein Deployment.

`npm run check:browser` prüft die Syntax der mitgelieferten JavaScript-Datei und vergleicht sie bytegenau mit einem Neubau im Speicher. Die Prüfung überschreibt nichts und läuft auch auf GitHub. `npm run lint` lässt nur diese erzeugte Browserdatei aus. Ihre Quellmodule und die Vorlage bleiben im Lint, dessen bestehende Befunde separat behoben werden.

Vor dem Paketbau das Lizenzinventar aus den gesperrten Abhängigkeiten aktualisieren:

```sh
python3 tools/dependency-report.py
```

Der Bericht prüft das eingecheckte Browser-Bündel gegen einen frischen Build und unterscheidet Lockfile-Einträge, gelesene Browser-Baueingaben und Pakete mit tatsächlichem Ausgabebeitrag. Die separat belegten Lizenzbeilagen sind in [LICENSE_SOURCES.json](LICENSE_SOURCES.json) festgehalten. Bei Versionswechseln von dort referenzierten Paketen die Herkunft und Lizenztexte erneut prüfen.

Anschließend die geprüfte Paketversion und die Hashes geänderter oder neuer Paketdateien in `SHA256SUMS.json` nachführen. Dann das Quellarchiv erzeugen:

```sh
python3 tools/package.py --output /tmp/novaspace-online-source.tar.gz
```

Das Archiv enthält nur die in `SHA256SUMS.json` festgelegten Dateien und das Manifest selbst. Dazu gehören die Quellen, das eingecheckte Browser-Bündel, die Lizenzbeilagen und `REUSE.toml` mit der Zuordnung der Fremdassets. Die referenzierten Lizenztexte liegen auch unter `LICENSES/` bei, damit sich das entpackte Quellpaket eigenständig mit REUSE prüfen lässt. Ein installierter Abhängigkeitsbaum, eine gebaute Worker-Ausgabe, zusätzliche Laufzeitdateien und Zugangsdaten werden nicht mitgeliefert.

Der Paketbau stoppt bei einem veralteten Lizenzinventar oder bei fehlenden bzw. abweichenden Lizenzbeilagen. Vor einer Veröffentlichung das fertige Archiv zurücklesen und zusammen mit Versionsstand, Prüfsumme, Lizenzinventar und Beilagen ablegen. [SOURCE_PROVENANCE.json](SOURCE_PROVENANCE.json) bleibt der historische Herkunftsnachweis und ist kein aktuelles Release-Manifest.

## Konfiguration und Anmeldung

[config/environment.example](config/environment.example) enthält **keine aktiven Zugangsdaten**. Der Build benötigt sie nicht. Für einen späteren eigenen Betrieb werden sieben serverseitige Werte benötigt: Nextcloud-Adresse, technisches Konto und App-Passwort, OAuth-Signiergeheimnis, erlaubte E-Mail-Adresse, öffentliche Connector-Adresse und ein zur nativen Vertrauenskonfiguration passender privater Assertion-JWK. Das OAuth-Signiergeheimnis muss nach dem vorhandenen Code mindestens 32 Zeichen lang sein. Assertion-Schlüssel und Passwörter gehören ausschließlich in den Secret-Speicher des jeweiligen Betreibers.

Die vorhandene Anmeldung setzt die von der Hosting-Plattform geprüften `oai-authenticated-user-*`-Header voraus. Diese Header sind **kein allgemein verfügbarer selbständiger Login**. Ein anderer Hoster braucht einen vertrauenswürdigen vorgeschalteten Identitätsdienst, der vom Client gelieferte Identitätsheader entfernt und erst nach geprüfter Anmeldung eigene setzt. Ohne diesen Adapter darf die Anwendung nicht öffentlich als anmeldesicherer eigenständiger Server angeboten werden. Die lokalen OAuth-Tests simulieren diese Vertrauensgrenze; sie beweisen keinen anderen Hosting-Login.

`.openai/hosting.json` enthält nur die benötigten leeren Bindungseinstellungen. Eine konkrete Site-ID, Datenbank, Bucket-Zuordnung oder Veröffentlichung ist nicht enthalten. Die ursprüngliche D1-Referenzimplementierung ist kein Beleg dafür, dass der Worker diese Datenbank tatsächlich verwendet. Die produktiven Verbindungsfreigaben laufen über die native Nextcloud-Plattform-App.

## Prüfgrenzen

Die JavaScript-Prüfungen verwenden synthetische Daten, Ersatzantworten für HTTP und temporär erzeugte Testschlüssel; sie führen keine gewollten echten Nextcloud- oder GitHub-Änderungen aus. Die Prüfung der gebauten Ausgabe ruft den erzeugten Worker im lokalen Node-Prozess auf. Das ist weder ein Cloudflare-Laufzeittest noch ein produktiver End-to-End-Test. Die native App hat einen [eigenen Integrationsnachweis](../../nextcloud/platform/INTEGRATION_RESULTS.json).

Die festen technischen Kontobezeichnungen und Pilotgrenzen einiger Adapter stammen aus dem Ausgangsstand. Sie sind dokumentierter bestehender Code, keine allgemeine Mehrmandanten-Konfiguration. [LEGACY_OPS.md](LEGACY_OPS.md) beschreibt die besonders installationsgebundenen Programme. Bestehende Produktionsabnahmen werden durch diese Quellprüfung nicht ersetzt. Ein frischer Online-Betrieb, ein Update der laufenden Installation, echte externe GitHub-Schreibvorgänge bleiben eigene Abnahmen. Persönliche Quellen1.36.0 und die Projekt-App0.2.13 werden als eigene Komponenten veröffentlicht.

## Fortschreibung 29. Oktober 2026

Aktueller Beta-Quellstand: Online1.36.0, persönlich1.36.0-local.1, Themen0.1.17.
Paket1:29/32; A01/A02/Z01 offen. Ältere Prüfzahlen oben sind historische
Nachweise und werden nicht als aktuelle Wiederholung ausgegeben. Der aktuelle
Prüfumfang steht in TEST_RESULTS.json und im [Update](../../../docs/updates/1.36.0.md).
