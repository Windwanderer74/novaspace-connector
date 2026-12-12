<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace KI Connector für die eigene Nextcloud

**Steuer-App 0.6.3 · Vorabversion für die manuelle Installation** · [App herunterladen (tar.gz, 101 KB)](../downloads/novaspace-platform-app-0.6.3.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.6.3.tar.gz.sha256?raw=true)

Mit der Steuer-App entscheidest du in deiner Nextcloud, welche Verbindung aktiv ist und welche Funktionen du freigibst. Dafür brauchst du kein Konto auf novaspace.info. Die App heißt in der Oberfläche **NovaSpace KI Connector**, ihre technische Kennung ist `novaspace_platform`.

## Welchen Download brauche ich?

- **Ich verwalte den Server.** Für die Installation der App genügt das kleine Archiv oben. Es enthält die unveränderte Steuer-App aus dem [Komplettpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1). Wenn du das Paket schon hast, findest du dieselbe Datei im Ordner `app/`.
- **Ich nutze eine verwaltete Nextcloud.** Schicke diese Seite an deine Administration oder deinen Hoster. Kläre zuerst, ob eigene Apps, ein separates Dienstkonto und die Einrichtung des Vertrauensprofils möglich sind.
- **Ich möchte auch LM Studio verbinden.** Für diesen Pilot brauchst du zusätzlich den MCP-Connector und die persönliche Kopplung. Das Komplettpaket enthält die App und den Connector für Linux oder WSL. Das einzelne App-Archiv installiert kein LM-Studio-Plugin.

## Erstinstallation auf dem Server

Die App nennt Nextcloud 34 und 35 als unterstützte Hauptversionen. Die dokumentierte Testbasis ist Nextcloud 34.0.2. Für den Einstieg mit Deck wurde Deck 1.18.7 verwendet. Deck ist nur für die Kartenfunktionen erforderlich.

1. Lade das Archiv und die Prüfsummendatei in dasselbe Verzeichnis. Prüfe den Download dort mit `sha256sum -c novaspace-platform-app-0.6.3.tar.gz.sha256`. Der erwartete SHA-256-Wert lautet `b157348d707901aa5b3b6fff3c6c7d8b54e5280e26e3c62191daef289196a0b4`.
2. Prüfe in Nextcloud die installierten Apps und alle konfigurierten App-Verzeichnisse. Falls `novaspace_platform` bereits vorhanden ist, verwende den Updateweg deiner Installation. Überschreibe keine bestehende App oder Vertrauensdatei.
3. Entpacke bei einer Neuinstallation den enthaltenen Ordner `novaspace_platform` in das für eigene Apps vorgesehene Verzeichnis. Aktiviere die App mit der PHP-Version und dem Systemkonto deiner Nextcloud. Das folgende Beispiel setzt die Pfade einer üblichen Linux-Installation voraus. Passe sie vorab an.

```bash
NC_ROOT=/var/www/nextcloud
APPS_DIR="$NC_ROOT/custom_apps"
test -d "$APPS_DIR" && test ! -e "$APPS_DIR/novaspace_platform" &&
  tar -xzf novaspace-platform-app-0.6.3.tar.gz -C "$APPS_DIR" &&
  php "$NC_ROOT/occ" app:enable novaspace_platform
php "$NC_ROOT/occ" app:list --enabled
```

Prüfe, ob `novaspace_platform` in Version 0.6.3 aktiv ist und **KI-Verbindungen** in der Nextcloud erscheint. Das ist zunächst der Nachweis für die Server-App.

## Persönliche Verbindung einrichten

Die App wird ohne eingerichteten Vertrauenseintrag ausgeliefert. Im Pilot koppeln Administration und Nutzer die eigene Nextcloud mit dem lokalen Connector. Dazu gehören ein getrenntes Dienstkonto ohne Adminrechte, ein privates Profil auf dem Connector-Rechner und der dazugehörige öffentliche Vertrauenseintrag auf dem Server. App-Passwort und privater Schlüssel bleiben auf dem Connector-Rechner.

Die [Kurzanleitung für LM Studio](https://github.com/Windwanderer74/novaspace-connector/releases/download/mcp-1.38.0-pilot.18/NovaSpace-Erste-Deckkarte-pilot.18.md) beschreibt die Kopplung ab Schritt 3. Verwende den entpackten Ordner `novaspace-mcp-1.38.0-pilot.18.1` und für das Kartenbeispiel zusätzlich Deck. Gib für die erste Probe nur die benötigten Lesefunktionen und ein Testboard frei. Prüfe anschließend, dass ein entzogener Zugriff gesperrt bleibt.

Der Pilot nutzt das lokale MCP-Profil über Linux oder WSL. Die geführte Installation über den LM Studio Hub und die Aufnahme in den Nextcloud App Store sind weitere Vorhaben.
