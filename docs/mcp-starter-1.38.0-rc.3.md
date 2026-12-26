# Eigene Nextcloud mit dem NovaSpace MCP-Starter verbinden · 1.38.0-rc.3

> **Der MCP-Starter heißt jetzt [NovaSpace ULC](ulc.md).** Für neue Installationen findest du dort das ZIP und das Linux-MCPB 1.38.0-rc.3.1 mit ergänztem Lizenzhinweis. Für [LM Studio](../README.md#wie-richte-ich-das-ein) gibt es eigene Plugins.
>
> **Looking for the MCP Starter?** Use [NovaSpace ULC · setup and downloads](ulc.md#english) for the updated packages. This page documents the earlier 1.38.0-rc.3 tests.

**Installationskandidat 1.38.0-rc.3** · Nextcloud-Steuer-App **0.6.2-projekt1** · RAG-Suchdienst **0.1.0-rc.1**

**Deine Nextcloud bleibt deine Nextcloud.** Du brauchst kein Konto auf novaspace.info. Du installierst einmal die Steuer-App auf deiner eigenen Instanz und richtest ein privates Verbindungsprofil auf dem Rechner ein, auf dem der Connector läuft.

Diese Anleitung verwendet die **im Starter enthaltene App 0.6.2-projekt1**. In der App-Liste erscheint sie als 0.6.2. Für das [LM-Studio-Plugin 0.2.0 mit Steuer-App 0.6.3](steuer-app-0.6.3.md) gibt es einen eigenen Installationsweg. Wenn die App schon läuft, kläre die vorhandene Version, bevor du ein Archiv entpackst.

## So greift der Connector auf deine Cloud zu

```mermaid
flowchart TD
    accTitle: Eigene Nextcloud mit einem lokalen KI-Client verbinden
    accDescr: Das Eigentümerkonto bestätigt die Verbindung und teilt ein Board. Der lokale Connector verwendet ein privates Profil und liest mit dem Dienstkonto.
    O["Eigentümerkonto"] -->|bestätigt Verbindung und Werkzeuge| N["Eigene Nextcloud mit Steuer-App und Deck"]
    O -->|teilt ein Board zum Lesen| D["Separates Dienstkonto"]
    C["KI-Client"] -->|startet lokal| L["NovaSpace-Connector"]
    P["Privates Profil auf deinem Rechner"] -->|konfiguriert| L
    L -->|verwendet das App-Passwort des Dienstkontos| D
    D -->|liest nur freigegebene Karten| N
```

Die **Steuer-App** merkt sich, welche Verbindung und Werkzeuge das Eigentümerkonto freigegeben hat. Das **Dienstkonto** hat keine Adminrolle. Es kann nur auf Daten zugreifen, für die es in Nextcloud Rechte hat. Gib ihm für den Einstieg nur Leserechte am Testboard. Das **private Profil** enthält den Schlüssel und das App-Passwort für den lokalen Connector. Auf den Server kommt nur die öffentliche Vertrauensdatei `trusted-gateway.json`.

## Welcher Weg passt?

- **Zum ersten Mal verbinden.** Beginne bei [Schritt 1](#1-paket-herunterladen). Für den Einstieg genügt eine harmlose **Deck-Testkarte**, ohne Mindmap, OCR oder RAG.
- **Linux-Profil schon gekoppelt.** Wenn dein Client MCPB importieren kann, geh zum [Linux-Vorabrelease](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcpb-1.38.0-rc.3) und verwende dein vorhandenes Profil. Du musst die Steuer-App nicht erneut installieren.
- **Mit LM Studio oder einem anderen stdio-Client starten.** Benutze den lokalen Starter. [Schritt 5](#5-mcp-client-starten-und-ersten-treffer-prüfen) zeigt die Einstellungen für Linux und WSL. Ein MCPB-Import ist dafür nicht nötig.

Das **Starter-ZIP** enthält die Steuer-App und den lokalen Connector. Die **`.mcpb`-Datei** startet nur den Connector. Sie enthält weder die Server-App noch dein Profil.

| Wo | Was du brauchst |
| --- | --- |
| Nextcloud-Server | Nextcloud 34.0.2 als geprüfte Basis, Zugriff auf den konfigurierten App-Pfad und `occ` als Webserver-Benutzer. Für die erste Deckkarte und das Projektlesen Deck aktivieren. Nur für die Inhaltssuche einen eingerichteten RAG-Dienst oder AppAPI und einen betriebsbereiten Linux/AMD64-HaRP-Deploy-Daemon. |
| Starter-Rechner | Linux oder WSL, Python 3.10+, OpenSSL, Node.js 22, unzip und sha256sum. Der Client muss einen lokalen stdio-Prozess in dieser Umgebung starten können. Für den Betrieb genügt die enthaltene `connector.cjs`. |
| Konten | Ein Eigentümerkonto für Genehmigung und Testordner sowie ein eigenes Dienstkonto ohne Adminrolle. Verwende ein eigenes Dienstkonto für diesen Arbeitsraum und teile nur die vorgesehenen Daten mit ihm. Der Starter arbeitet mit den nativen Zugriffsrechten dieses Kontos. Erzeuge für das Dienstkonto unter **Persönliche Einstellungen → Sicherheit** ein eigenes App-Passwort. |

## 1. Paket herunterladen

[Archivstand 1.38.0-rc.3 (ZIP)](../downloads/novaspace-mcp-starter-1.38.0-rc.3.zip?raw=true) · [SHA-256-Datei](../downloads/novaspace-mcp-starter-1.38.0-rc.3.zip.sha256?raw=true)

Lege das ZIP und die zugehörige SHA-256-Datei gemeinsam in einem frischen Verzeichnis ab. Führe dort aus:

```bash
sha256sum -c novaspace-mcp-starter-1.38.0-rc.3.zip.sha256 &&
unzip -q novaspace-mcp-starter-1.38.0-rc.3.zip &&
cd novaspace-mcp-starter-1.38.0-rc.3 &&
sha256sum --quiet -c SHA256SUMS.txt
```

Alle folgenden relativen Paketpfade beginnen in diesem entpackten Ordner. Wenn Server und Starter getrennt laufen, entpacke das geprüfte Paket auch auf dem Server. Das App-Archiv unter `app/` basiert auf [0.6.2 RC 1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/v0.6.2-rc.1) und enthält zusätzlich die Hilfe für die Kopplung, den Projekt-Leseweg und die erste Inhaltssuche. Nextcloud zeigt für beide App-Fassungen die Version 0.6.2 an.

## 2. Steuer-App und Suchdienst bereitstellen · Server

Setze die Pfade auf die Werte deiner Installation. `APPS_DIR` ist ein konfigurierter, persistenter App-Pfad. Führe die PHP-Befehle mit der PHP-Version und dem Webserver-Benutzer deiner Nextcloud aus. Bei Containern müssen die Pfade aus Sicht des ausführenden Prozesses stimmen.

```bash
PAKET="$PWD"
NC_ROOT=/var/www/nextcloud
APPS_DIR="$NC_ROOT/custom_apps"
DIENST=mcp-dienst
```

**Frischinstallation.** Dieser Block setzt voraus, dass der Zielordner der App frei ist. Bei einer vorhandenen App prüfe zuerst mit `php "$NC_ROOT/occ" app:list` die aktive Version. Eine bereits aktive 0.6.1 oder 0.6.2 kann direkt mit ihrem passenden Gateway-Profil weiterverwendet werden. Die neuen Hilfetexte sind in der beiliegenden Fassung `0.6.2-projekt1` enthalten. Wer bereits das unveränderte App-Release 0.6.2 RC 1 verwendet, kann die bisherige Datei `templates/connections.php` sichern und nur diese Datei durch die gleichnamige Vorlage aus dem neuen App-Archiv ersetzen. Die übrigen App-Dateien einschließlich des eigenen Gateway-Profils werden für diese Hilfeänderung weiterverwendet.

```bash
test -d "$APPS_DIR" && test ! -e "$APPS_DIR/novaspace_platform" &&
tar -xzf "$PAKET/app/novaspace-platform-app-0.6.2-projekt1.tar.gz" -C "$APPS_DIR" &&
php "$NC_ROOT/occ" app:enable novaspace_platform &&
php "$NC_ROOT/occ" app:list --enabled
```

Erwartet wird `novaspace_platform: 0.6.2`. Für eine erste Deckkarte oder das Projektlesen aktiviere Deck und geh direkt zu Schritt 3. Den folgenden Abschnitt zum Suchdienst brauchst du nur für die Inhaltssuche.

**Nur für die Inhaltssuche.** Prüfe den Suchdienst mit `php "$NC_ROOT/occ" app_api:app:list` und die Dienstkennung mit `php "$NC_ROOT/occ" config:app:get novaspace_platform rag_service_account`. Bei einem eingerichteten Suchdienst müssen `novaspace_rag_pilot` 0.1.0 aktiv und die Kennung dein vorgesehenes Dienstkonto sein.

**Wenn du den Suchdienst neu einrichtest**, prüfe zuerst den Test-Deploy deines AppAPI-/HaRP-Daemons. Rufe auf dessen Docker-Host das Image ab und vergleiche den Digest des Tags mit dem hier angegebenen Digest:

```bash
docker pull --platform linux/amd64 ghcr.io/windwanderer74/novaspace-rag@sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913
docker buildx imagetools inspect ghcr.io/windwanderer74/novaspace-rag:0.1.0-rc.1
```

Falls HaRP beim Start „Cannot raise FD limit“ meldet, vergleiche den angeforderten Wert im Containerprotokoll mit dem harten `nofile`-Limit des HaRP-Containers. In der Testinstallation erforderte HaRP 16.416 offene Dateideskriptoren. Dort gelang der Start mit `--ulimit nofile=65536:65536` am HaRP-Container.

Bei Übereinstimmung setze `HARP_DAEMON` auf den Namen aus `occ app_api:daemon:list`. Führe die Registrierung einmal für den neuen Dienst aus:

```bash
HARP_DAEMON=mein-harp
php "$NC_ROOT/occ" config:app:set novaspace_platform rag_service_account --value="$DIENST" &&
php "$NC_ROOT/occ" app_api:app:register novaspace_rag_pilot "$HARP_DAEMON" \
  --info-xml="$PAKET/server/info.xml" --env="NOVASPACE_RAG_SERVICE_ACCOUNT=$DIENST" \
  --wait-finish --no-interaction &&
php "$NC_ROOT/occ" app_api:app:list
```

Prüfe am Docker-Host das laufende Image mit `docker inspect --format '{{.Image}}' nc_app_novaspace_rag_pilot`. Erwartete Image-Konfiguration: `sha256:d250d5613d4005809d4be0b9172e82fd53a1603a61c6c0f4ee208147ac2877e5`, je nach Imagespeicher auch der obige Manifestdigest. Die Prüf-PDF enthält bereits Text. Für eingescannte Dokumente beschreibt die [RAG-Einbauanleitung](https://github.com/Windwanderer74/novaspace-connector/blob/f62f439391dfb67bffdd8858204a7e8d5cfa4467/docs/rag-einbau-0.6.1.md) die zusätzliche OCR-Einrichtung und Cron.

## 3. Persönliches Gateway vorbereiten und koppeln

**Starter-Rechner.** Setze die Browser-Basisadresse deiner Nextcloud, gegebenenfalls mit Unterpfad, sowie die tatsächlichen Konto-UIDs. Für entfernte Instanzen wird HTTPS benötigt. Lokal sind HTTP-Adressen mit numerischem Loopback möglich. Verwende für das Profil einen privaten Pfad im Linux-Dateisystem. Nutze später dieselbe erreichbare Nextcloud-Adresse wie bei der Kopplung. Das Profil ist an diese Adresse gebunden. Eine HTTPS-Adresse kannst du deshalb nicht einfach durch eine lokale HTTP-Adresse ersetzen.

```bash
profil="$HOME/.novaspace-mcp"
python3 gateway-setup.py vorbereiten "$profil" 'https://cloud.example.org' 'ordnerbesitzer' 'mcp-dienst'
```

Nach `MCP_PROFIL_BEREIT` überträgst du ausschließlich `trusted-gateway.json` aus diesem Profil zum Server. Privater Schlüssel, Zugangsdaten und `state.json` gehören auf den Starter-Rechner.

**Server.** Im Paketordner, mit Schreibrecht auf den installierten App-Pfad:

```bash
python3 gateway-setup.py vertrauen "$APPS_DIR/novaspace_platform" /pfad/zur/trusted-gateway.json
```

Erwartet wird `MCP_VERTRAUEN_OK`. Die App hat einen Vertrauensplatz. Bei einem bereits belegten Platz nutze das zugehörige vorhandene Starter-Profil oder eine eigene Testinstallation mit leerem Profil. Ein anderes Profil wird abgewiesen. Bewahre das bestehende Profil bei App-Updates auf.

**Starter-Rechner.** Gib das App-Passwort des Dienstkontos im lokalen Terminal ein:

```bash
python3 gateway-setup.py koppeln "$profil"
```

Öffne den ausgegebenen Link innerhalb von zehn Minuten im Browser deiner Nextcloud. Melde dich als das angegebene **Eigentümerkonto** an, prüfe die Dienstkennung und wähle **Verbindung bestätigen**. Unter **KI-Verbindungen** schalte den Zugang ein. Wähle die Funktionen für deinen Arbeitsweg.

| Arbeitsweg | Bereiche mit Stufe Lesen | Einzelne Funktionen |
| --- | --- | --- |
| Erste Deckkarte | Deck | Deck-Karte mit Versionsnachweis lesen |
| Projektlesen | Dateien, Mindmap, Deck | Dateinamensuche, Mindmap strukturiert lesen, Deck-Karte mit Versionsnachweis lesen |
| Inhaltssuche | Dateien | KI-Suche (RAG), PDF-Originalabschnitt übertragen |

Wenn du Funktionen aus mehreren Zeilen brauchst, kombiniere die ausgewählten Leserechte. Warte auf **Gespeichert**. Prüfe danach im Terminal:

```bash
python3 gateway-setup.py status "$profil"
node connector.cjs "$profil" --check
```

Erst `MCP_ERSTEINRICHTUNG_OK` und `MCP_GATEWAY_OK` bestätigen die benötigten Rechte und das technische Konto. Bei `MCP_KOPPLUNG_OK` ist die Verbindung angelegt, die Freigabe einer Starter-Funktion steht noch aus.

## 4. Projekt oder Suchordner freigeben

**Für eine erste Deckkarte.** Lege ein Testboard mit einer Karte ohne private Inhalte an oder nimm ein vorhandenes Testboard. Teile es in Deck mit dem Dienstkonto, ohne Bearbeiten, Teilen oder Verwalten zu erlauben. Die Werkzeugfreigabe aus Schritt 3 ersetzt diese Boardfreigabe nicht. Kopiere den Kartenlink und geh zu Schritt 5.

**Für Projektlesen.** Teile im Eigentümerkonto den Projektordner mit einer vorhandenen KityMinder-Datei (`.km`) zum Lesen mit dem Dienstkonto. Teile das zugehörige Board in Deck mit demselben Konto zum Lesen. Der Kartenlink in der Mindmap muss zu dieser Nextcloud und einer vorhandenen Karte führen. Verwende den Ordnerpfad, unter dem das Dienstkonto die Freigabe sieht. Dafür sind weder Indexierung noch PDF-Freigaben vorgesehen. Fahre mit Schritt 5 fort.

**Für die Inhaltssuche.**

Im Eigentümerkonto einen neuen Ordner **MCP-Erstprobe** anlegen und `probe/Ersttreffer.pdf` hochladen. Den Ordner über **Teilen** als persönliche Benutzerfreigabe an das Dienstkonto geben. Lesen und Herunterladen erlauben, Bearbeiten und Weiterteilen ausschalten. Im Dienstkonto die Freigabe gegebenenfalls annehmen.

Auf dem Server den Eigentümerpfad als Webserver-Benutzer prüfen:

```bash
EIGENTUEMER=ordnerbesitzer
ORDNER=/MCP-Erstprobe
php -d apc.enable_cli=1 "$PAKET/server/Ordnerfreigabe.php" "$NC_ROOT" check "$EIGENTUEMER" "$ORDNER"
```

Übernimm die ausgegebene `freigabeId` und notiere `ordnerId` sowie `dienstpfad`. Der Dienstpfad ist der eingebundene Pfad aus Sicht des Dienstkontos und kann vom Eigentümerpfad abweichen.

```bash
read -r -p 'freigabeId aus check: ' FREIGABE
php -d apc.enable_cli=1 "$PAKET/server/Ordnerfreigabe.php" "$NC_ROOT" bind "$EIGENTUEMER" "$ORDNER" "$FREIGABE" &&
php -d apc.enable_cli=1 "$PAKET/server/Ordnerfreigabe.php" "$NC_ROOT" index "$EIGENTUEMER" "$ORDNER" "$FREIGABE"
```

Bei `completed` oder `unchanged` kannst du suchen. Bei `paused`, `deferred` oder `busy` wiederhole den Index-Aufruf später mit denselben Werten.

## 5. MCP-Client starten und ersten Treffer prüfen

**Linux mit MCPB-fähigem Desktop-Client.** Lade das [MCPB-Vorabpaket](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcpb-1.38.0-rc.3) herunter und wähle es in deinem Client beim Installieren einer Erweiterung aus. Wähle als Profilordner den Ordner aus Schritt 3. Der Lesetest mit einer echten Nextcloud ist bestanden. Der Import per Klick in einer Desktop-App ist für dieses Vorabpaket noch nicht abgenommen.

**LM Studio und andere stdio-Clients.** Lege im MCP-Client einen lokalen Server mit Transport **stdio** an. Ermittle auf dem Starter-Rechner mit `command -v node`, `realpath connector.cjs` und `realpath "$profil"` die drei tatsächlichen absoluten Pfade. Beispiel für einen Client mit `mcpServers`-Konfiguration:

```json
{
  "mcpServers": {
    "novaspace": {
      "command": "/usr/bin/node",
      "args": ["/home/user/novaspace-mcp-starter-1.38.0-rc.3/connector.cjs", "/home/user/.novaspace-mcp"]
    }
  }
}
```

Bei einem Windows-Client, der den Prozess in WSL starten soll, verwende `wsl.exe` als Befehl und die Argumente `-d`, den Namen deiner Distribution, `--exec`, dann die drei aufgelösten Linux-Pfade in dieser Reihenfolge. Der Prozess muss unter dem Linux-Nutzer laufen, dem das Profil gehört.

### Erste Deckkarte prüfen

Übergib dem Werkzeug `deck_read_card` unter `link` den unveränderten Link deiner Testkarte. In einem KI-Client kannst du auch sagen: „Lies diese Deckkarte über NovaSpace und nenne mir ihren Titel: [dein Kartenlink].“ Vergleiche den Titel mit der Karte in deinem Nextcloud-Board.

Wenn das Werkzeug fehlt, kontrolliere in **KI-Verbindungen** die Deck-Lesefreigabe und starte den lokalen MCP-Prozess neu. Wenn das Werkzeug da ist, aber die Karte nicht gelesen werden darf, prüfe die Boardfreigabe für das Dienstkonto. Das sind zwei getrennte Rechte.

### Mindmap und verknüpfte Deckkarte prüfen

Nach einer neu erteilten Berechtigung den lokalen MCP-Prozess neu starten, damit die Werkzeugliste neu eingelesen wird. Der Entzug einer Berechtigung wirkt auch in einer laufenden Sitzung.

1. Rufe `files_search` mit `mode: "name"`, dem Dienstkonto-Pfad des Projektordners und dem Dateinamen auf.
2. Übernimm aus dem passenden Treffer `path` und `fileId` für `mindmap_read` (als `path` und `expectedFileId`).
3. Übergib den unveränderten Kartenlink des gewünschten Knotens als `link` an `deck_read_card`. Enthält die Mindmap stattdessen numerische Bindungsdaten, akzeptiert das Werkzeug auch `cardId` und die bekannten Board- und Listenkennungen.

Für eine zusammenhängende, rein lesende Probe setze deinen tatsächlichen Mindmap-Pfad und die erwartete, darin verlinkte Kartennummer ein. Das Skript benutzt den mitgelieferten Starter über MCP. Es prüft Dateiname, Datei-ID, Mindmap-Version, Kartenlink und die vom Board gelieferte Karte.

```bash
node projektprobe.mjs "$profil" "/Projekte/MeinProjekt.km" 42
```

Der Erfolgscode lautet `PROJEKT_LESEN_LIVE_OK` mit den Kennungen der tatsächlich gefundenen Objekte. Für den KI-Client kannst du entsprechend sagen: „Finde MeinProjekt.km im Ordner Projekte und lies die darin verknüpfte Karte 42.“

### Optional einen Treffer in einem Dokument prüfen

Öffne die Werkzeugliste. Rufe **files_search** mit dem zurückgelesenen Dienstpfad und dem Prüfwort auf, zum Beispiel:

```json
{"folder":"/MCP-Erstprobe","query":"Mondsichelgarten","mode":"content"}
```

Der Beleg muss **Ersttreffer.pdf, Seite 1** nennen. Öffne den Dateilink als Eigentümer und vergleiche Datei-ID, Textstelle und SHA-256 mit dem hochgeladenen Original. Die unveränderte Prüf-PDF hat den SHA-256 `32fad1c76f499e947c5b6cd014808cd6f5a78ef995ba2026cd9ca619fd9c0b52`.

## 6. Zugriff entziehen und Wirkung prüfen

Für die Deck-Testkarte oder das Projektlesen kannst du die Boardfreigabe oder das Einzelrecht für die Kartenlesung entziehen. Danach muss der Kartenaufruf in derselben Sitzung scheitern. Wenn auch eine Mindmap freigegeben ist, bleibt diese separat lesbar.

Für die Inhaltssuche entferne als Eigentümer bei **MCP-Erstprobe → Teilen** die Benutzerfreigabe an das Dienstkonto. Lass die MCP-Sitzung geöffnet und rufe dieselbe Suche erneut auf. Erwartet wird ein Werkzeugfehler ohne Fundstelle. Nach Entfernen des Mounts meldet der Starter die Stufe `folder_metadata`. Prüfe zusätzlich den direkten Gateway-Aufruf mit der vorher notierten Ordner-ID und dem Dienstpfad:

```bash
read -r -p 'ordnerId aus check: ' ORDNER_ID
read -r -p 'dienstpfad aus check: ' DIENSTPFAD
python3 gateway_test.py search "$profil" "$ORDNER_ID" "$DIENSTPFAD" Mondsichelgarten --denied
```

`GATEWAY_TEST_WIDERRUF_OK HTTP 403` bestätigt den wirksamen Entzug. Eine leere Trefferliste, ein Timeout oder ein Verbindungsfehler reicht dafür nicht aus. Die PDF lässt sich als Eigentümer weiterhin öffnen.

Für die **vollständige Trennung** wähle in **KI-Verbindungen** bei genau diesem Anschluss **Verbindung widerrufen**. Der Statusaufruf aus Schritt 3 muss die widerrufene Verbindung melden. Das App-Passwort kannst du anschließend im Dienstkonto unter **Sicherheit** ebenfalls widerrufen und den lokalen Server aus deinem MCP-Client entfernen.

## Prüfstand von RC 3

| Arbeitsweg auf Nextcloud 34.0.2 | Beobachtung |
| --- | --- |
| Projekt mit Deck 1.18.7 lesen | Der Starter fand die freigegebene Mindmap über ihren Dateinamen, prüfte die Datei-ID und las die darin verknüpfte Deckkarte. Der Entzug der Boardfreigabe sperrte die Karte. Der Entzug der Ordnerfreigabe sperrte die Mindmap. |
| Inhaltssuche und Freigabeentzug | „Gartenlaterne“ führte zu `Testseite.pdf`, Seite 1. Nach Entzug der Freigabe lieferte dieselbe MCP-Sitzung einen Fehler ohne Fundstelle. Das Gateway antwortete mit HTTP 403. Die Datei blieb für den Eigentümer unverändert lesbar. |
| Suchdienst über Docker und HaRP neu einrichten | Auf einer zweiten frischen Instanz registrierte AppAPI 34.0.0 den Suchdienst mit der beiliegenden `server/info.xml`. Das laufende Linux/AMD64-Image entsprach der geprüften Version. Anschließend fand der Starter „Mondsichelgarten“ in der mitgelieferten `Ersttreffer.pdf` auf Seite 1. |

## Quellen und Lizenz

Grundlage für RC 3 ist der gesicherte RC 2. Die Dateinamensuche übernimmt die dokumentierte Projektfassung aus dem Online-Stand 210. Mindmap-Lesen verwendet die vorhandenen DAV- und KityMinder-Routinen. Die Kartenlesung nutzt die native Deck-API, die bestehende Zuordnungs- und Versionsprüfung und den von Deck geprüften kurzen Kartenlink. Die App-Hilfe ergänzt den Projekt-Leseweg. Ihre Programmlogik und ihr interner Versionswert 0.6.2 entsprechen der Vorfassung.

Die Quellen stehen unter AGPL-3.0-or-later (`LICENSE`), die Abhängigkeiten unter den beigefügten Lizenzen in `licenses/` und `connector.cjs.LEGAL.txt`. Neubau im Paketordner mit `npm ci` und `node BUILD.cjs`. Die Befehle `node fixture.mjs`, `node fixture.mjs --projekt` und `node fixture.mjs --kombiniert` prüfen das gebaute Programm mit simulierten Nextcloud-Antworten. Die Datei `ABNAHME.md` im ZIP dokumentiert den Stand beim Packen. Die späteren Live-Prüfungen zur Inhaltssuche und zum HaRP-Einbau sind oben im Prüfstand ergänzt. [Frühere Live-Abnahme der Inhaltssuche mit RC 1](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/mcp-starter-1.38.0-rc.1.md).
