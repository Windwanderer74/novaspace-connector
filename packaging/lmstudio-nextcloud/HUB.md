# NovaSpace für deine eigene Nextcloud

**Version 0.1.0 · Plugin für LM Studio**

Du kannst dein Modell bitten, einen geteilten Ordner zu zeigen, eine Textdatei zu lesen oder deine Deck-Boards aufzulisten. Du entscheidest in deiner Nextcloud, welche Funktionen der Connector verwenden darf. Du brauchst kein Konto bei NovaSpace.

[Steuer-App und Tutorials auf NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/anleitungen#eigene-nextcloud) · [Einrichtung und Freigaben](https://github.com/Windwanderer74/novaspace-connector/blob/main/packaging/lmstudio-nextcloud/README.md)

## Was du brauchst

- Eine eigene Nextcloud mit der [Steuer-App NovaSpace KI Connector](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md), ein separates Dienstkonto und die Zustimmung der Administration. Die Freigaben des Dienstkontos begrenzen, welche Daten verfügbar sind.
- Linux mit Node.js ab 22.13 oder Windows mit WSL und einem normalen Linux-Benutzerkonto. Für Windows x64 kann der Assistent auf Wunsch [Node.js 22.23.5](https://nodejs.org/dist/v22.23.5/node-v22.23.5-linux-x64.tar.xz) herunterladen und im WSL-Benutzerkonto bereitstellen. Zusätzlich werden tar und xz benötigt.
- Für die Übergabe des öffentlichen Schlüssels im Browser wird die separate Entwicklungsfassung 0.6.4 der Steuer-App benötigt. Mit Version 0.6.3 richtet die Administration das Vertrauensprofil manuell über das [Linux-Pilotpaket](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) ein. Vorhandene Schlüssel müssen erhalten bleiben.

## So beginnst du

1. Öffne in LM Studio die Einstellungen von **novaspace/nextcloud-connector**. Bei mehreren WSL-Umgebungen wähle deine Linux-Distribution.
2. Schalte **Einrichtung im Browser öffnen** ein. Vergleiche die Adresse und den Fingerabdruck des Schlüssels mit der Administration. Gib das App-Passwort des Dienstkontos nur im lokalen Assistenten ein.
3. Bestätige die Verbindung persönlich in Nextcloud. Erlaube zum Beispiel den Bereich Dateien zum Lesen und die Funktion **Nextcloud-Ordner lesen**. Teile einen Testordner mit dem Dienstkonto.
4. Schließe die Einrichtung ab. Schalte **Einrichtung im Browser öffnen** aus und **Freigegebene Funktionen nutzen** ein. Die Leseprobe bleibt aus.
5. Frage dein Modell „Welche Dateien liegen im geteilten Ordner /Probe?“ Verwende dafür den Ordnernamen, den das Dienstkonto sieht.

## Kontrolle über deine Daten

Die Freigaben werden beim Laden abgefragt. Für eine aktualisierte Liste schalte das Plugin aus und wieder ein. Der Connector prüft Rechte zusätzlich beim Aufruf. Ein Entzug löscht bereits erhaltene Inhalte im Chat nicht.

Das ausgewählte Modell erhält die Ergebnisse. Prüfe deshalb, ob dein Modell lokal arbeitet oder Daten an einen externen Anbieter sendet. Schlüssel und App-Passwort bleiben im privaten Linux-Profil. Das App-Passwort liegt dort als Datei mit eingeschränkten Zugriffsrechten im Klartext.

**Änderungen zulassen** ist standardmäßig aus. Je nach Freigabe kann das Modell nach dem Einschalten auch Daten löschen, teilen oder Einladungen verschicken. Für die meisten Änderungen gibt es keine zusätzliche Nachfrage im Plugin. Beschränke die Werkzeugauswahl bei Bedarf auf wenige Namen, etwa `files_list, files_read_text, list_boards`.

Dateitransfers und die beiden Statusabfragen sind separat zuschaltbar. Für Uploads und Downloads sind der Transferdienst der eigenen Cloud und eine Bestätigung im Browser erforderlich. Für Bilder liefert die Textschnittstelle Metadaten. Je nach Funktion werden zusätzliche Nextcloud-Apps benötigt.

Die Werkzeugauswahl wurde mit dem LM-Studio-SDK unter Linux und Windows mit WSL an einer simulierten Nextcloud geprüft. Die Leseprobe der Vorgängerversion lief in LM Studio 0.4.31 mit Nextcloud 34.0.2. Für Nextcloud 35 liegt noch kein Praxistest dieses Plugins vor.

[Anleitung und Quellcode des Plugins](https://github.com/Windwanderer74/novaspace-connector/tree/50af7ab8a0985264f1138498bab492521bd7289a/packaging/lmstudio-nextcloud) · [MCP-Kern](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) · AGPL-3.0-or-later
