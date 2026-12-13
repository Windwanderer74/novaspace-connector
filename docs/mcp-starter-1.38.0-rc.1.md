# NovaSpace MCP-Starter 1.38.0-rc.1 · frühere Anleitung

**Frühere Version für die Inhaltssuche.** Für eine neue Einrichtung mit einem lokalen MCP-Client verwende die [Anleitung zu 1.38.0-rc.3](mcp-starter-1.38.0-rc.3.md). Sie umfasst zusätzlich Deck und Mindmaps. Die folgenden Befehle und Prüfsummen gehören zu rc.1.

**Installationskandidat 1.38.0-rc.1** · Nextcloud-Steuer-App **0.6.2 RC 1** · RAG-Suchdienst **0.1.0-rc.1**

Am Ende dieses Wegs kannst du in einem lokalen MCP-Client einen freigegebenen Ordner durchsuchen, den PDF-Beleg öffnen und den Zugriff in deiner Nextcloud entziehen. Der Starter bietet genau ein Werkzeug, `files_search`. Das Paket enthält die fertige Node-Datei, die Steuer-App, das AppAPI-Manifest, den Ordnerhelfer und eine einseitige Prüf-PDF.

| Wo | Was du brauchst |
| --- | --- |
| Nextcloud-Server | Nextcloud 34.0.2 als geprüfte Basis, Zugriff auf den konfigurierten App-Pfad und `occ` als Webserver-Benutzer. Für die Suche einen eingerichteten RAG-Dienst oder AppAPI und einen betriebsbereiten Linux/AMD64-HaRP-Deploy-Daemon. |
| Starter-Rechner | Linux oder WSL, Python 3.10+, OpenSSL, Node.js 22, unzip und sha256sum. Der Client muss einen lokalen stdio-Prozess in dieser Umgebung starten können. Für den Betrieb genügt die enthaltene `connector.cjs`. |
| Konten | Ein Eigentümerkonto für Genehmigung und Testordner sowie ein eigenes Dienstkonto ohne Adminrolle. Erzeuge für das Dienstkonto unter **Persönliche Einstellungen → Sicherheit** ein eigenes App-Passwort. |

## 1. Paket herunterladen

Lade ZIP und gleichnamige SHA-256-Datei aus derselben Fassung des [GitHub-Downloadordners](https://github.com/Windwanderer74/novaspace-connector/tree/main/downloads) in ein frisches Verzeichnis. Führe dort aus:

```bash
sha256sum -c novaspace-mcp-starter-1.38.0-rc.1.zip.sha256 &&
unzip -q novaspace-mcp-starter-1.38.0-rc.1.zip &&
cd novaspace-mcp-starter-1.38.0-rc.1 &&
sha256sum --quiet -c SHA256SUMS.txt
```

Alle folgenden relativen Paketpfade beginnen in diesem entpackten Ordner. Wenn Server und Starter getrennt laufen, entpacke das geprüfte Paket auch auf dem Server. Das App-Archiv unter `app/` entspricht dem [veröffentlichten App-Release](https://github.com/Windwanderer74/novaspace-connector/releases/tag/v0.6.2-rc.1).

## 2. Steuer-App und Suchdienst bereitstellen · Server

Setze die Pfade auf die Werte deiner Installation. `APPS_DIR` ist ein konfigurierter, persistenter App-Pfad. Führe die PHP-Befehle mit der PHP-Version und dem Webserver-Benutzer deiner Nextcloud aus. Bei Containern müssen die Pfade aus Sicht des ausführenden Prozesses stimmen.

```bash
PAKET="$PWD"
NC_ROOT=/var/www/nextcloud
APPS_DIR="$NC_ROOT/custom_apps"
DIENST=mcp-dienst
```

**Frischinstallation.** Dieser Block setzt voraus, dass der Zielordner der App frei ist. Bei einer vorhandenen App prüfe zuerst mit `php "$NC_ROOT/occ" app:list` die aktive Version. Eine bereits aktive 0.6.1 oder 0.6.2 kann direkt mit ihrem passenden Gateway-Profil weiterverwendet werden.

```bash
test -d "$APPS_DIR" && test ! -e "$APPS_DIR/novaspace_platform" &&
tar -xzf "$PAKET/app/novaspace-platform-app-0.6.2.tar.gz" -C "$APPS_DIR" &&
php "$NC_ROOT/occ" app:enable novaspace_platform &&
php "$NC_ROOT/occ" app:list --enabled
```

Erwartet wird `novaspace_platform: 0.6.2`. Prüfe den Suchdienst mit `php "$NC_ROOT/occ" app_api:app:list` und die Dienstkennung mit `php "$NC_ROOT/occ" config:app:get novaspace_platform rag_service_account`. Bei einem eingerichteten Suchdienst müssen `novaspace_rag_pilot` 0.1.0 aktiv und die Kennung dein vorgesehenes Dienstkonto sein.

**Wenn du den Suchdienst neu einrichtest**, prüfe zuerst den Test-Deploy deines AppAPI-/HaRP-Daemons. Rufe auf dessen Docker-Host das Image ab und vergleiche den Digest des Tags mit dem hier angegebenen Digest:

```bash
docker pull --platform linux/amd64 ghcr.io/windwanderer74/novaspace-rag@sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913
docker buildx imagetools inspect ghcr.io/windwanderer74/novaspace-rag:0.1.0-rc.1
```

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

**Starter-Rechner.** Setze die Browser-Basisadresse deiner Nextcloud, gegebenenfalls mit Unterpfad, sowie die tatsächlichen Konto-UIDs. Für entfernte Instanzen wird HTTPS benötigt. Lokal sind HTTP-Adressen mit numerischem Loopback möglich. Verwende für das Profil einen privaten Pfad im Linux-Dateisystem.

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

Öffne den ausgegebenen Link innerhalb von zehn Minuten im Browser deiner Nextcloud. Melde dich als das angegebene **Eigentümerkonto** an, prüfe die Dienstkennung und wähle **Verbindung bestätigen**. Unter **KI-Verbindungen** schalte den Zugang ein. Wähle im Bereich **Dateien** die Stufe **Lesen** und unter **Einzelne Funktionen** die beiden Rechte **KI-Suche (RAG)** und **PDF-Originalabschnitt übertragen**. Weitere Bereiche können auf **Aus** stehen. Warte auf **Gespeichert**. Prüfe danach im Terminal:

```bash
python3 gateway-setup.py status "$profil"
node connector.cjs "$profil" --check
```

Erst `MCP_ERSTEINRICHTUNG_OK` und `MCP_GATEWAY_OK` bestätigen die benötigten Rechte und das technische Konto. Bei `MCP_KOPPLUNG_OK` ist die Verbindung angelegt, die Freigabe für die Suche steht noch aus.

## 4. Einen Ordner freigeben und indexieren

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

Lege im MCP-Client einen lokalen Server mit Transport **stdio** an. Ermittle auf dem Starter-Rechner mit `command -v node`, `realpath connector.cjs` und `realpath "$profil"` die drei tatsächlichen absoluten Pfade. Beispiel für einen Client mit `mcpServers`-Konfiguration:

```json
{
  "mcpServers": {
    "novaspace": {
      "command": "/usr/bin/node",
      "args": ["/home/user/novaspace-mcp-starter-1.38.0-rc.1/connector.cjs", "/home/user/.novaspace-mcp"]
    }
  }
}
```

Bei einem Windows-Client, der den Prozess in WSL starten soll, verwende `wsl.exe` als Befehl und die Argumente `-d`, den Namen deiner Distribution, `--exec`, dann die drei aufgelösten Linux-Pfade in dieser Reihenfolge. Der Prozess muss unter dem Linux-Nutzer laufen, dem das Profil gehört.

Öffne die Werkzeugliste. Rufe **files_search** mit dem zurückgelesenen Dienstpfad und dem Prüfwort auf, zum Beispiel:

```json
{"folder":"/MCP-Erstprobe","query":"Mondsichelgarten","mode":"content"}
```

Der Beleg muss **Ersttreffer.pdf, Seite 1** nennen. Öffne den Dateilink als Eigentümer und vergleiche Datei-ID, Textstelle und SHA-256 mit dem hochgeladenen Original. Die unveränderte Prüf-PDF hat den SHA-256 `32fad1c76f499e947c5b6cd014808cd6f5a78ef995ba2026cd9ca619fd9c0b52`.

## 6. Zugriff entziehen und Wirkung prüfen

Entferne als Eigentümer bei **MCP-Erstprobe → Teilen** die Benutzerfreigabe an das Dienstkonto. Lass die MCP-Sitzung geöffnet und rufe dieselbe Suche erneut auf. Erwartet wird ein Werkzeugfehler ohne Fundstelle. Nach Entfernen des Mounts meldet der Starter die Stufe `folder_metadata`. Prüfe zusätzlich den direkten Gateway-Aufruf mit der vorher notierten Ordner-ID und dem Dienstpfad:

```bash
read -r -p 'ordnerId aus check: ' ORDNER_ID
read -r -p 'dienstpfad aus check: ' DIENSTPFAD
python3 gateway_test.py search "$profil" "$ORDNER_ID" "$DIENSTPFAD" Mondsichelgarten --denied
```

`GATEWAY_TEST_WIDERRUF_OK HTTP 403` bestätigt den wirksamen Entzug. Eine leere Trefferliste, ein Timeout oder ein Verbindungsfehler reicht dafür nicht aus. Die PDF lässt sich als Eigentümer weiterhin öffnen.

Für die **vollständige Trennung** wähle in **KI-Verbindungen** bei genau diesem Anschluss **Verbindung widerrufen**. Der Statusaufruf aus Schritt 3 muss die widerrufene Verbindung melden. Das App-Passwort kannst du anschließend im Dienstkonto unter **Sicherheit** ebenfalls widerrufen und den lokalen Server aus deinem MCP-Client entfernen.

## Quellen und Lizenz

Starter-Kern 1.38.0 und Einrichtungshelfer stammen aus dem gesicherten Quellarchiv (SHA-256 `ced86fc3b5aef6d3f94e58ece87ee96de7a07570b43c3c1f13507abdb3dccf5e`). Das App-Archiv hat SHA-256 `94ee60fe4df755370df8a01f1c67ebb83a03407ddaef551a13a7678788530793`. Manifest und Ordnerhelfer stammen aus dem RAG-Einbaupaket 0.6.1. Beim Ordnerhelfer umfasst die Versionsprüfung zusätzlich 0.6.2.

Die eigenen Quellen stehen unter AGPL-3.0-or-later (`LICENSE`), die Abhängigkeiten unter den jeweils mitgelieferten Lizenzen in `licenses/` und `connector.cjs.LEGAL.txt`. Die App enthält ihren eigenen Lizenztext. Für einen Neubau des Starters im Paketordner `npm ci` und `node BUILD.cjs` ausführen. `setup-fixture.py` und `fixture.mjs` sind eigenständige Prüfungen mit simulierten Antworten. Der Prüfumfang des ausgelieferten Pakets steht im [Abnahmebericht](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/mcp-starter-1.38.0-rc.1.md).
