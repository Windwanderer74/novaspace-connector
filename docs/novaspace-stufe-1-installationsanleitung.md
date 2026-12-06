# NovaSpace Connector – Nextcloud mit ChatGPT verbinden

**Stufe 1 · Betafassung für `1.38.0-pilot.18.1` · Direkter HTTPS-Zugang**

Diese Anleitung führt vom öffentlichen GitHub-Paket bis zum ersten Deck-Abruf in ChatGPT. Der Servereinbau ist einmalig und gehört zur Nextcloud-Administration. Die persönliche Verbindung und den ersten Abruf erledigt anschließend der Nutzer. Beides kann dieselbe Person übernehmen. Für diese Probe genügen zwei fiktive Deck-Boards und Leserechte. RAG und die übrigen Funktionen bleiben aus.

**Prüfstand:** Die Anleitung bezieht sich auf das unveränderte Release-Paket und dessen mitgelieferte Apps. Ein vollständiger Erstlauf aus ChatGPT mit genau dieser Anleitung steht noch aus.

## 1. Passt der Installationsweg zu deiner Cloud?

**Wer:** Betreiber oder Hoster, gemeinsam mit dem späteren Nutzer.

| Was du brauchst | Woran du es erkennst |
| --- | --- |
| Nextcloud mit Deck | Paketbasis ist Nextcloud **34.0.2** mit Deck **1.18.7**. Die beiden NovaSpace-Apps werden aus dem Paket installiert. |
| Zugriff auf den Nextcloud-Server | Du oder dein Hoster kann die Apps in den konfigurierten App-Pfad einbauen und Nextclouds Verwaltungsbefehl `occ` ausführen. Ein normales Nextcloud-Nutzerkonto allein genügt nicht. |
| Rechner für den Connector | Dieses Beispiel nutzt Linux mit Node.js **ab 22.13**, Python **ab 3.10** und OpenSSL. Für die spätere Nutzung muss der Node-Dienst dauerhaft laufen können. |
| Vorhandene HTTPS-Adresse | Der Connector kann von seinem Rechner aus die normalen Nextcloud-APIs unter der Cloud-Adresse erreichen. Der Betreiber kann auf dem HTTPS-Webserver vier Pfade an den Connector weiterleiten. ChatGPT und der Browser müssen die dafür benötigten öffentlichen HTTPS-Endpunkte erreichen. |
| Passendes ChatGPT-Konto | Im ChatGPT-Webinterface darfst du einen benutzerdefinierten MCP-Server hinzufügen und OAuth konfigurieren. Prüfe das vor dem Servereinbau. |

Bei einer gehosteten Nextcloud klärst du den Serverzugriff und die Weiterleitung zuerst mit dem Hoster. Er kann die Betreiberschritte für dich übernehmen. Bei eigener Nextcloud zeigt diese Anleitung den konkreten Fall **Nginx und Connector auf demselben Linux-Host**. Die kanonische Cloud-Adresse ist im Beispiel `https://cloud.example.org/portal`. Ersetze sie überall durch deine tatsächliche Adresse, mit Unterpfad, falls deine Nextcloud einen hat. Wenn der Connector die normalen Nextcloud-APIs über diese Adresse nicht erreicht, passt dieser einfache Weg nicht. Das Paket dokumentiert in `CHATGPT.md`, Abschnitt 2, eine getrennte interne API-Anbindung.

**Weiter, wenn:** Betreiberzugriff, erreichbare HTTPS-Adresse und die Möglichkeit für eigene MCP-Verbindungen in ChatGPT geklärt sind.

## 2. Paket und Nextcloud vorbereiten

**Wer:** Nextcloud-Betreiber. Die Befehle für App-Installation und `occ` laufen unter dem für Nextcloud zuständigen Systembenutzer. Befehle für das private Connector-Profil laufen unter dem Benutzer, der später den Connector startet.

1. Öffne [die GitHub-Vorabversion](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1). Lade unter den Anhängen `novaspace-mcp-1.38.0-pilot.18.1.zip` herunter, nicht das automatisch erzeugte Quellcode-ZIP. Entpacke es außerhalb des öffentlichen Webverzeichnisses. Führe diesen und die folgenden Paketbefehle im entpackten Paketordner aus.

   ```bash
   sha256sum --quiet -c SHA256SUMS.txt
   ```

   Erfolg bedeutet Rückgabewert `0` ohne Ausgabe. Bei einem Prüffehler nicht installieren.

2. Setze `NC_ROOT` und `APPS_DIR` passend zur vorhandenen Installation. Der folgende Block ist für eine frische NovaSpace-Installation gedacht. Existierende NovaSpace-App-Verzeichnisse nicht überschreiben.

   ```bash
   NC_ROOT=/var/www/nextcloud
   APPS_DIR="$NC_ROOT/custom_apps"

   test -d "$APPS_DIR" && test ! -e "$APPS_DIR/novaspace_platform" &&
     tar -xzf app/novaspace-platform-app-0.6.3.tar.gz -C "$APPS_DIR" &&
     php "$NC_ROOT/occ" app:enable novaspace_platform

   test -d "$APPS_DIR" && test ! -e "$APPS_DIR/novaspace_remote" &&
     tar -xzf app/novaspace-remote-0.1.0.tar.gz -C "$APPS_DIR" &&
     php "$NC_ROOT/occ" app:enable novaspace_remote

   php "$NC_ROOT/occ" app:list --enabled
   ```

   Aktiviere auch **Deck**. Ist sie bereits installiert, genügt `php "$NC_ROOT/occ" app:enable deck`. Fehlt sie auf der genannten Testbasis, stelle erst mit `php "$NC_ROOT/occ" app:list` fest, dass Deck nicht bereits installiert ist, und nutze dann das mitgelieferte Archiv. Ein vorhandenes Deck nicht für die Probe zurückstufen.

   ```bash
   test -d "$APPS_DIR" && test ! -e "$APPS_DIR/deck" &&
     tar -xzf app/deck-v1.18.7.tar.gz -C "$APPS_DIR" &&
     php "$NC_ROOT/occ" app:enable deck
   ```

3. Lege ein technisches Nextcloud-Dienstkonto ohne Adminrolle an, zum Beispiel `mcp-dienst`. Dein persönliches Nextcloud-Konto ist der **Eigentümer**. Melde dich als Dienstkonto in Nextcloud an und erstelle unter **Persönliche Einstellungen → Sicherheit** ein App-Passwort. Das normale Kontopasswort wird vom Connector nicht benötigt.

**Weiter, wenn:** `deck`, `novaspace_platform` und `novaspace_remote` aktiviert sind und Eigentümer und Dienstkonto verschieden sind.

## 3. Eigentümer koppeln und Deck auf Lesen begrenzen

**Wer:** Betreiber am Connector. Eigentümer im eigenen Nextcloud-Browser.

1. Setze die Cloud-Adresse und beide Nextcloud-Benutzernamen auf deine Werte. Lege das private Profil am Connector an. Führe die folgenden Connector-Befehle im selben Terminal aus oder setze `cloud` und `profil` dort erneut auf dieselben Werte.

   ```bash
   cloud='https://cloud.example.org/portal'
   profil="$HOME/.local/share/novaspace-mcp-pilot"
   python3 gateway-setup.py vorbereiten "$profil" "$cloud" 'eigentuemer' 'mcp-dienst'
   ```

2. Installiere auf dem Nextcloud-Server **nur den öffentlichen Vertrauenseintrag**. Wenn beides auf demselben Host liegt und der Betreiber die Datei lesen darf, nutze den Befehl direkt mit ihrem tatsächlichen absoluten Pfad. Sonst übergib nur diese eine Datei an den Nextcloud-Betreiber. Privater Schlüssel und App-Passwort bleiben am Connector.

   ```bash
   python3 gateway-setup.py vertrauen "$APPS_DIR/novaspace_platform" /pfad/zur/trusted-gateway.json
   ```

   `trusted-gateway.json` stammt aus `$profil`. Der Befehl meldet `MCP_VERTRAUEN_OK`. Wenn ein anderes Vertrauensprofil bereits eingerichtet ist, nicht ersetzen.

3. Führe am Connector `python3 gateway-setup.py koppeln "$profil"` aus. Gib das App-Passwort des **Dienstkontos** in der verdeckten Eingabe ein. Öffne den ausgegebenen Link im Browser, melde dich als **Eigentümer** an und genehmige die Verbindung.
4. Öffne in Nextcloud **KI-Verbindungen**. Schalte die Verbindung ein und erlaube für die Probe nur **Deck → Lesen**. Sind einzelne Funktionen umschaltbar, erlaube für den Abruf `list_boards`, `get_board_structure` und `deck_list_cards`. Speichere die Auswahl. Lege in Deck zwei Boards mit fiktiven Karten an. Teile nur das erste Board mit dem Dienstkonto, ohne Bearbeitungsrecht. Das zweite Board bleibt ungeteilt. Notiere dir die Namen und für den Negativtest die ID des ungeteilten Boards aus seiner URL.

**Weiter, wenn:** Am Connector `python3 gateway-setup.py status "$profil"` erfolgreich endet und eine **Verbindungs-ID** ausgibt. Hebe diese ID für den nächsten Betreiberschritt auf.

## 4. HTTPS-Adresse für den Connector bereitstellen

**Wer:** Betreiber von Connector und Nginx.

1. Starte den Connector am Connector-Rechner. Für die erste Probe genügt ein laufendes Terminal. Der Dienst lauscht lokal auf `127.0.0.1:43822`. Lass dieses Terminal für die Probe offen.

   ```bash
   node connector.cjs "$profil" --https 43822
   ```

2. Erzeuge in einem zweiten Terminal im Paketordner die vier Nginx-Blöcke für dieselbe Basisadresse. Übernimm sie in den bestehenden TLS-Serverblock dieser Adresse. Die Nextcloud-Anmeldeseite bleibt beim normalen Nextcloud-Routing. Der lokale Port des Connectors wird nicht direkt nach außen geöffnet. Teste als Administrator die gesamte Nginx-Konfiguration mit `nginx -t`, bevor du Nginx neu lädst.

   ```bash
   python3 scripts/mcp-nginx.py 'https://cloud.example.org/portal'
   ```

3. Rufe die Connector-Adresse ohne Anmeldung aus einem Netz auf, das nicht nur intern auf deinen Server zugreifen kann. Prüfe danach, ob der im Header genannte Metadatenlink erreichbar ist.

   ```bash
   curl -sS -D - -o /dev/null 'https://cloud.example.org/portal/novaspace-mcp'
   ```

**Weiter, wenn:** Der Aufruf liefert **HTTP 401 mit `WWW-Authenticate`** und einem Link zu den OAuth-Metadaten. Das bedeutet hier, dass die geschützte MCP-Route antwortet. Es ist noch kein erfolgreicher Login. Bei `404`, `502` oder einem TLS-Fehler zuerst die Erreichbarkeit korrigieren, bevor du mit ChatGPT weitermachst.

## 5. Eigene ChatGPT-Verbindung anlegen

**Wer:** Nutzer in ChatGPT. Nextcloud-Betreiber für die einmalige Registrierung.

1. Öffne [ChatGPT Plugins](https://chatgpt.com/plugins), wähle **Benutzerdefinierten MCP-Server hinzufügen** und verwende die direkte **Server-URL**. Das ist deine Cloud-Basis plus `/novaspace-mcp`, im Beispiel `https://cloud.example.org/portal/novaspace-mcp`. Wähle **OAuth mit eigenen Client-Daten**. Kopiere die exakte **HTTPS-Rücksprungadresse**, die ChatGPT für diese Verbindung anzeigt. Wenn keine angezeigt wird, verwende keine geratene Adresse.
2. Der Betreiber registriert auf dem Nextcloud-Server genau diese Rücksprungadresse. Er setzt den Eigentümer-Benutzernamen, die Verbindungs-ID aus Schritt 3 und den kopierten Wert ein. Dieses Paket verwaltet **einen OAuth-Client pro Nextcloud-Installation**. Wenn schon einer registriert ist, die bestehende Zuordnung nicht löschen oder überschreiben, um die Probe zu starten.

   ```bash
   php "$NC_ROOT/occ" novaspace:remote:client EIGENTUEMER VERBINDUNGS_ID 'https://client.example.org/oauth/callback'
   ```

3. Übertrage `client_id` und das einmalig ausgegebene `client_secret` direkt aus der privaten Ausgabe in die vorgesehenen ChatGPT-Felder. Wenn die Einrichtung einen Scope verlangt, verwende für diese Probe `deck:read`. Es wird **kein OpenAI-API-Schlüssel** benötigt. Den Zugriffstoken erzeugt der Anmeldeablauf selbst.
4. Lege die Verbindung in ChatGPT an und wähle **Verbinden**. Melde dich auf der eigenen Nextcloud als **Eigentümer**, nicht als Dienstkonto, an. Prüfe, dass die Zustimmung zu deiner Cloud und zur Lesefreigabe passt. Bestätige sie und kehre zu ChatGPT zurück.

**Weiter, wenn:** ChatGPT die Verbindung als verbunden anzeigt. Das Paket gibt für eine erteilte Zustimmung ein Zugriffstoken mit einer Stunde Laufzeit aus. Danach kann eine erneute Zustimmung nötig sein.

## 6. Ersten Deck-Abruf abnehmen

**Wer:** Nutzer im eigenen ChatGPT.

Wähle den neu verbundenen NovaSpace-Connector im Chat aus. Bitte ihn, die Karten auf deinem **freigegebenen** Testboard aufzulisten. Prüfe, ob die erwartete fiktive Karte wirklich angezeigt wird. Bitte anschließend um die Karten auf dem **nicht freigegebenen** Testboard und gib seine ID an. Der Connector darf dessen Karten nicht lesen. Es zählt kein Ergebnis, wenn ChatGPT den Connector gar nicht aufgerufen hat.

**Bestanden, wenn** die erwartete Karte vom freigegebenen Board kommt und das ungeteilte Board unzugänglich bleibt. Halte für den Betatest die Stelle fest, an der der Ablauf erstmals nicht ohne Hilfe weiterging. Zugangsdaten gehören nicht ins Testprotokoll.

Für die dauerhafte Nutzung findest du die Paketvorlage `deploy/novaspace-mcp-https.service.example`. Verwende dieselben Node-, Paket- und Profilpfade wie beim erfolgreichen Start. Soll die Probe enden, stoppe den Testdienst. Der Eigentümer kann den Hauptschalter in **KI-Verbindungen** ausschalten oder seine Verbindung widerrufen.

[Offizielle ChatGPT-Anleitung für eigene MCP-Verbindungen](https://developers.openai.com/api/docs/guides/custom-mcp-server) · [Offizielle Erläuterung zur OAuth-Rücksprungadresse](https://developers.openai.com/plugins/build/auth#redirect-url)
