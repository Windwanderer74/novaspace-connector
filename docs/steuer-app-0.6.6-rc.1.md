<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# KI-Verbindungen für die eigene Nextcloud

**NovaSpace Steuer-App 0.6.6-rc.1** · Vorabversion vom 19. Dezember 2026 für manuelle Tests mit Nextcloud 34 und 35

Wähle deine Verbindung und suche zum Beispiel nach **Textdatei lesen**. Die Ansicht zeigt die passende Einstellung und die dafür nötige Zugriffsstufe. Auf dem Desktop stehen die Bereiche links, auf dem Handy öffnest du sie über das Menü. Im Verlauf siehst du nach dem Neuladen, welche Freigaben geändert wurden.

> **Schon auf 0.6.3?** Lass den bisherigen App-Ordner stehen und lies zuerst den Abschnitt [Update von 0.6.3](#update-von-063). Der bisherige öffentliche Schlüssel liegt in diesem Ordner. Ohne die Vorbereitung können deine Verbindungen gesperrt bleiben.

[**App und Quellcode herunterladen** (tar.gz)](../downloads/novaspace-platform-app-0.6.6-rc.1.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.6.6-rc.1.tar.gz.sha256?raw=true) · [Bisherige Version 0.6.3](steuer-app-0.6.3.md)

Enthalten ist die Server-App `novaspace_platform`. Für die Anbindung brauchst du zusätzlich einen passenden Connector, ein separates Dienstkonto ohne Adminrechte und die gewünschten Nextcloud-Apps. Das [Komplettpaket 1.38.0-pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) enthält weiterhin 0.6.3. Forms, Bookmarks und Mailentwürfe sind in diesem Freigabekatalog weiterhin nicht enthalten.

## Neuinstallation

Verwende eine separate Testinstanz. Lege Archiv und Prüfsummendatei zusammen außerhalb des Webverzeichnisses ab. Führe die Befehle mit dem Betriebssystemkonto der Instanz und ihrer PHP-Version aus. Passe die beiden Pfade an. Das App-Verzeichnis muss in Nextcloud eingerichtet sein.

```sh
NC_ROOT=/pfad/zur/nextcloud
APPS_DIR="$NC_ROOT/custom_apps"
sha256sum -c novaspace-platform-app-0.6.6-rc.1.tar.gz.sha256 &&
  test -d "$APPS_DIR" &&
  test ! -e "$APPS_DIR/novaspace_platform" &&
  test ! -L "$APPS_DIR/novaspace_platform" &&
  tar -xzf novaspace-platform-app-0.6.6-rc.1.tar.gz -C "$APPS_DIR" &&
  php "$NC_ROOT/occ" app:enable novaspace_platform
```

1. Richte auf dem Connector-Rechner ein Profil für deine Cloud ein. Beim [LM-Studio-Plugin 0.2.0](../packaging/lmstudio-nextcloud/README.md) bestätigt die Administration das öffentliche Profil für diese App-Version im Browser. Die [englische Kurzanleitung](../packaging/lmstudio-nextcloud/QUICKSTART.en.md) beschreibt die Leseprobe. Der ältere Befehl `gateway-setup.py vertrauen` ist für frühere App-Versionen vorgesehen.
2. Öffne als Administrator **Verwaltung → Sicherheit → NovaSpace KI Connector**. Wähle ausschließlich die öffentliche `trusted-gateway.json`. Prüfe Adresse und vollständigen Fingerabdruck über einen unabhängigen, vertrauten Weg. Bestätige erst bei Übereinstimmung. Der private Schlüssel und das App-Passwort bleiben auf dem Connector-Rechner.
3. Öffne den Einrichtungslink des Connectors in deinem persönlichen Konto. Prüfe den technischen Zugang und bestätige die Verbindung. Neue Verbindungen starten mit ausgeschaltetem Hauptschalter, ausgeschalteten Bereichen und leeren Einzelschaltern.

## Erste Leseprobe

1. Teile eine unkritische Testdatei mit dem Dienstkonto zum Lesen. Wähle unter **KI-Verbindungen** den richtigen Anschluss.
2. Stelle **Arbeit → Dateien** auf **Lesen**. Wähle nur **Textdatei lesen**. Schalte den Hauptschalter ein und warte auf **Gespeichert**. Die Rechte des Connectors und die Freigabe der Datei gelten zusätzlich.
3. Prüfe die Leseprobe mit dem bekannten Dateipfad. Schalte die Funktion aus, warte auf die Bestätigung und wiederhole die Probe. Der nächste Aufruf muss gesperrt sein. Bei unbestätigtem Speicherstand lade die Seite neu und prüfe die Auswahl.
4. Über **Verbindung verwalten → Verbindung widerrufen** sperrst du weitere Aufrufe. Laufende Aufrufe können abschließen. Beim erneuten Bestätigen einer früheren Verbindung können ihre bisherigen Rechte wieder gelten. App-Passwort und direkte Dateifreigaben verwaltest du getrennt.

## Update von 0.6.3

Dieser Weg gilt für die ursprüngliche öffentliche 0.6.3. Teste ihn an einer isolierten Kopie. Sichere Datenbank, Konfiguration, Daten und den vollständigen alten App-Ordner einschließlich `appinfo/trusted-gateway.json` zusammen. Halte während des Wechsels andere Änderungen und Hintergrundaufträge an. Die konfigurierte `overwrite.cli.url` muss zur tatsächlichen Cloud-Adresse passen.

1. Lade [prepare-063.php](../downloads/prepare-063.php?raw=true) und [die Prüfsumme](../downloads/prepare-063.php.sha256?raw=true) zum Archiv außerhalb des Webverzeichnisses. Prüfe dort beide Downloads.

   ```sh
   sha256sum -c prepare-063.php.sha256 &&
     sha256sum -c novaspace-platform-app-0.6.6-rc.1.tar.gz.sha256
   ```

2. Wechsle ins Nextcloud-Stammverzeichnis. Führe dort mit der **noch installierten 0.6.3** den Befehl `php /pfad/zu/prepare-063.php --check` aus. Bei `NS48_EMPTY` ohne Profil oder Verbindungen geht es direkt mit Schritt 4 weiter. Bei `NS48_STOP` halte an und bewahre den alten Ordner auf.
3. Bei `NS48_CHECK` prüfe die angezeigte Cloud-Adresse und vergleiche die 64-stellige Schlüsselkennung mit dem unabhängig bekannten SHA-256-Wert des öffentlichen PEM-Schlüssels des bisherigen Connectors einschließlich des letzten Zeilenumbruchs. **Die Prüfsumme des Downloads ist dafür ungeeignet.** Nur nach Übereinstimmung führe `php /pfad/zu/prepare-063.php --prepare=FINGERABDRUCK` mit dem tatsächlichen Wert in Kleinbuchstaben aus. Prüfe anschließend erneut mit `--check`. Erst bei `NS48_PREPARED` mit derselben Adresse und Schlüsselkennung fortfahren.
4. Entpacke das geprüfte Archiv separat. Tausche den App-Ordner vollständig aus. Halte den alten Ordner außerhalb der App-Pfade gesichert. Kopiere keine alte Profildatei über den Platzhalter der neuen App. Führe im Nextcloud-Stammverzeichnis `php occ upgrade`, anschließend `php occ status` und `php occ app:list` aus.
5. Prüfe unter **Verwaltung → Sicherheit** bei eingerichtetem Profil die bisherige Schlüsselkennung und die Speicherung in Nextcloud. Kontrolliere Freigaben, eine bewusst gesperrte Funktion und gegebenenfalls bereits widerrufene Verbindungen. Bei `NS48_PROFILE_REVIEW` bleibt die Anbindung gesperrt. Nach Klärung kann `php occ novaspace:gateway:finish` eine vorbereitete Übernahme abschließen. Der Befehl kann Daten ändern. Bei fehlender Vorbereitung brauchst du die ursprüngliche Sicherung. Stelle bei Bedarf den gesamten zusammengehörigen Stand wieder her.

## Was wurde geprüft?

| Separate Testinstanz | Installation und Wechsel | Rechteentscheidungen | Browser und Kopplung |
| --- | ---: | ---: | --- |
| Nextcloud 34.0.2 | 37/37 | 2.343/2.343 | bestanden |
| Nextcloud 35.0.2 | 37/37 | 2.343/2.343 | bestanden |
| Nextcloud 35.0.4 | 37/37 | 2.343/2.343 | bestanden |

Getestet mit PHP 8.4.27, SQLite und Testkonten. Beim Update blieben sieben bestehende Tabellen inhaltlich erhalten. Die Testverbindung A blieb widerrufen, B behielt genau ein Leserecht. Die Tests umfassen auch fehlende Vorbereitung und eine unterbrochene Übernahme.

Die Rechteprüfung verglich 254 gespeicherte Zustände je Instanz mit der Freigabelogik des Connectors aus `1.38.0-pilot.18.1`. Das umfasst 203 Einzelschalter und sechs über die Inventarverwaltung gesteuerte Einträge. Als Ziel der Werkzeugaufrufe dienten Testfunktionen. Zusätzlich wurde die echte Statusschnittstelle bei Einrichtung, Einzelfreigabe, Entzug und Widerruf mit dem Gateway-Client des Pilotpakets abgefragt.

Die Ergebnisse belegen keine vollständige Ausführung aller Fachfunktionen. MariaDB, PostgreSQL, ein Modellchat und der signierte App-Store-Weg wurden mit diesem Kandidaten nicht geprüft.
