# NovaSpace KI Connector 0.6.1 für Nextcloud 34 einbauen

**Vorabversion für eine eigene Testinstanz.** Der Einbau wurde auf Nextcloud
34.0.2 mit eigenem AppAPI-/HaRP-Daemon und Linux/AMD64 geprüft. Das App-Archiv
und das Suchdienst-Image sind öffentlich abrufbar. Der Funktionsnachweis
verwendete ein lokal geladenes Image mit demselben AMD64-Manifest und einen
Gateway-Prüfclient. Die Installation des vollständigen Ablaufs direkt aus
den öffentlichen Bezugsquellen und ein allgemeiner MCP-Einbau sind getrennte
Prüfungen.

| Bestandteil | Stand |
| --- | --- |
| Steuer-App | 0.6.1, `novaspace-platform-app-0.6.1.tar.gz` |
| Suchdienst | `ghcr.io/windwanderer74/novaspace-rag:0.1.0-rc.1`, Linux/AMD64 |
| Getesteter OCR-Stand | Workflow OCR 1.34.1 und Workflow OCR Backend 1.34.0 |

Die [Downloads und Prüfsummen](https://github.com/Windwanderer74/novaspace-connector/tree/main/downloads)
enthalten das App-Archiv und dieses Einbaupaket. Im Einbaupaket stehen
`info.xml` für AppAPI, der `Gateway-Test.py` und die `Ordnerfreigabe.php`
zur Verfügung. `SHA256SUMS.txt` im ZIP prüft die enthaltenen Dateien.

## 1. Voraussetzungen und Downloads prüfen

Eine frische Nextcloud 34 mit AppAPI und einem erreichbaren HaRP-Deploy-Daemon
für Linux/AMD64 verwenden. Den Test-Deploy aus der AppAPI-Verwaltung ausführen.
Das Eigentümerkonto und ein separates Nextcloud-Dienstkonto ohne Adminrolle
in der Testinstanz anlegen. Dem Dienstkonto ein eigenes Nextcloud-App-Passwort
geben. Für einen entfernten Zugriff die HTTPS-Adresse der Testinstanz
verwenden.

Die App-Prüfsumme auf dem Einbaurechner vergleichen:

```sh
printf '%s  %s\n' \
  '7b670d599932fb8e245e578d108c16e667b36a4d9eb95f3df3fe19ef7884facc' \
  'novaspace-platform-app-0.6.1.tar.gz' | sha256sum -c
```

Am Docker-Daemon, den HaRP verwendet, das Image per Digest abrufen. Die
Tag-Abfrage vor der Registrierung prüfen. Sie muss auf dasselbe Manifest
zeigen.

```sh
docker pull --platform linux/amd64 \
  ghcr.io/windwanderer74/novaspace-rag@sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913
docker buildx imagetools inspect ghcr.io/windwanderer74/novaspace-rag:0.1.0-rc.1
```

Der erwartete Digest lautet
`sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913`.
AppAPI 34 bezieht das Image über den Tag in `info.xml`. Nach der Registrierung
muss der laufende Container dieselbe Linux/AMD64-Image-Konfiguration
`sha256:d250d5613d4005809d4be0b9172e82fd53a1603a61c6c0f4ee208147ac2877e5`
verwenden. Je nach Docker-Imagespeicher erscheint stattdessen der Manifestdigest.
Der Baufingerabdruck im Label `info.novaspace.rag.build` lautet
`04ebffe6b1a1120803d922a8c3aec8a12355444524f169c267f9c11179d06b41`.

## 2. Steuer-App, Suchdienst und OCR einrichten

Das geprüfte App-Archiv in einen leeren benutzerdefinierten App-Pfad der
Nextcloud entpacken. Das Archiv legt dort den Unterordner
`novaspace_platform` an. Alle `occ`-Aufrufe laufen anschließend im
Nextcloud-Installationsverzeichnis mit dem Webserver-Benutzer.

```sh
php occ app:enable novaspace_platform
php occ status
```

`RAG_SERVICE_ACCOUNT` ist die UID des eigenen Dienstkontos.
`HARP_DAEMON` ist der Name des eingerichteten HaRP-Deploy-Daemons.
`EXAPP_MANIFEST` ist der absolute Pfad zur mitgelieferten `info.xml` im
Dateisystem, in dem `occ` läuft. Die Werte vor Ausführung setzen.

```sh
php occ config:app:set novaspace_platform rag_service_account --value="$RAG_SERVICE_ACCOUNT"
php occ app_api:app:register novaspace_rag_pilot "$HARP_DAEMON" \
  --info-xml="$EXAPP_MANIFEST" \
  --env="NOVASPACE_RAG_SERVICE_ACCOUNT=$RAG_SERVICE_ACCOUNT" \
  --wait-finish --no-interaction
php occ app_api:app:list
docker inspect --format '{{.Image}}' nc_app_novaspace_rag_pilot
```

Workflow OCR und das für Nextcloud 34 passende Workflow OCR Backend
einrichten. Nextcloud-Hintergrundaufgaben auf **Cron** stellen und
`cron.php` als Webserver-Benutzer alle fünf Minuten aufrufen lassen.
Im Eigentümerkonto einen persönlichen Flow für einen eindeutig benannten
Testscan anlegen. Einen neuen Scan ohne Textebene hochladen. Danach die
gespeicherte PDF herunterladen und die Textebene prüfen.
[Workflow OCR](https://apps.nextcloud.com/apps/workflow_ocr) · [OCR-Backend](https://apps.nextcloud.com/apps/workflow_ocr_backend) · [Nextcloud-Hintergrundaufgaben](https://docs.nextcloud.com/server/34/admin_manual/configuration_server/background_jobs_configuration.html)

## 3. Gateway-Verbindung im Eigentümerkonto bestätigen

`Gateway-Test.py` benötigt Python 3 und OpenSSL. `CLOUD_URL` ist die
Browseradresse der eigenen Nextcloud einschließlich eines eventuellen
Unterpfads. `GATEWAY_STATE` bezeichnet einen neuen privaten Ordner
außerhalb des Webroots. `OWNER` bezeichnet die Eigentümer-UID.

```sh
python3 Gateway-Test.py init "$GATEWAY_STATE" "$CLOUD_URL" "$OWNER" "$RAG_SERVICE_ACCOUNT"
```

Nur das dabei erzeugte öffentliche `trusted-gateway.json` nach
`novaspace_platform/appinfo/` der Testinstanz übernehmen. Der private
Schlüssel und `state.json` liegen im privaten Prüfverzeichnis. Das
App-Passwort des Dienstkontos wird vom Prüfclient interaktiv abgefragt.

```sh
python3 Gateway-Test.py pair "$GATEWAY_STATE"
```

Den Link als Eigentümer öffnen und die Verbindung bestätigen. Bei
**KI-Verbindungen** den Zugang einschalten, **Dateien → Lesen** wählen und
**KI-Suche (RAG)** sowie **PDF-Originalabschnitt übertragen** aktivieren.
Auf **Gespeichert** warten.

```sh
python3 Gateway-Test.py status "$GATEWAY_STATE"
```

Erwartet wird `GATEWAY_TEST_VERBUNDEN`.

## 4. Ordner indexieren, Suche und Entzug prüfen

Einen eigenen Testordner mit dem verarbeiteten Scan und einer Textdatei
anlegen. Beide Dateien sollen unterschiedliche Suchwörter enthalten.
Den Ordner dem Dienstkonto als Benutzerfreigabe mit Leserecht und
erlaubtem Download geben. Bearbeiten und Weiterteilen deaktivieren.
Im Dienstkonto die Freigabe annehmen und ihren eingebundenen Pfad prüfen.

`NEXTCLOUD_ROOT` ist der absolute Nextcloud-Installationspfad.
`FOLDER_PATH` ist der Pfad unter **Dateien** des Eigentümers und beginnt
mit einem Schrägstrich. Die Aufrufe laufen als Webserver-Benutzer.
Die erste Ausgabe nennt `ordnerId`, `freigabeId` und `dienstpfad`.
Die zurückgelesene `freigabeId` als `SHARE_ID` verwenden.

```sh
php -d apc.enable_cli=1 Ordnerfreigabe.php "$NEXTCLOUD_ROOT" check "$OWNER" "$FOLDER_PATH"
php -d apc.enable_cli=1 Ordnerfreigabe.php "$NEXTCLOUD_ROOT" bind "$OWNER" "$FOLDER_PATH" "$SHARE_ID"
php -d apc.enable_cli=1 Ordnerfreigabe.php "$NEXTCLOUD_ROOT" index "$OWNER" "$FOLDER_PATH" "$SHARE_ID"
```

`completed` und `unchanged` erlauben die Suche. Bei `paused`, `deferred`
oder `busy` den Index-Aufruf mit denselben Werten wiederholen.

Die `ordnerId` als `FOLDER_ID` und den `dienstpfad` als `MOUNT_PATH`
übernehmen. Die Suche einmal pro Testwort ausführen. Beim PDF-Treffer
Datei-ID und Seite prüfen. Bei der Textdatei wird die Datei-ID ohne
PDF-Seite erwartet. Danach die Lesefreigabe als Eigentümer widerrufen
und beide Suchen erneut mit `--denied` ausführen.

```sh
python3 Gateway-Test.py search "$GATEWAY_STATE" "$FOLDER_ID" "$MOUNT_PATH" "$TERM_WORD"
python3 Gateway-Test.py search "$GATEWAY_STATE" "$FOLDER_ID" "$MOUNT_PATH" "$TERM_WORD" --denied
```

Die Sperrprobe muss für beide Wörter `GATEWAY_TEST_WIDERRUF_OK HTTP 403`
liefern. Anschließend beide Dateien als Eigentümer erneut lesen und ihre
Prüfsummen mit denen vor dem Entzug vergleichen.
