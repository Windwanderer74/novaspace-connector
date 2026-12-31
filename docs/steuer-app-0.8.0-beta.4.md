<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace-Steuer-App 0.8.0-beta.4 · Nextcloud

[Deutsch](#deutsch) · [English](#english)

## Deutsch

**Eigenständige öffentliche Beta für getrennte Nextcloud-34-/35-Testinstanzen.** NovaSpace KI Connector (`novaspace_platform`) verwaltet persönliche KI-Verbindungen und ihre Freigaben; kein NovaSpace-Hostingkonto erforderlich.

[App einschließlich Quellcode (tar.gz)](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256?raw=true)

### Änderungen und Abnahme

- Gemeinsame Herkunftsregeln für die getrennten General- und AIO-Profile: LC, GW und AIO nur bei belegbarer Verbindung; ansonsten keine erfundene KI-Kennung. Eigenständige Journal-ID und optionale Activity-Ergänzung; keine automatische Rechtevergabe.
- 31.12.2026: Nativer Upgradepfad vom exakten öffentlichen Beta.3-Archiv auf Beta.4 in Nextcloud 35.0.4.3 bestanden (91 Dateien, vier geändert). Zwei bestehende Journalbelege, Verbindungen, Freigaben, Migrationen und Testdatei blieben unverändert. Geänderte Dienste gezielt gegen die native Datenbank geprüft; Activity blieb ausgeschaltet. Keine erneute vollständige HTTP/DAV-Abnahme. Manifest erlaubt Nextcloud 34/35; eine neue Vollinstallation oder sämtliche Client-Kombinationen sind nicht abgenommen.
- Das Hosting und das Windows-AIO verwenden getrennte Profile. Dieses allgemeine Archiv enthält keine instanzspezifischen Hosting-Erweiterungen oder den Windows-Installer.

**Wichtig:** ULC 0.3.0-beta.1 benötigt weiterhin genau [Beta.3](steuer-app-0.8.0-beta.3.md#deutsch) ([Archiv](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz?raw=true)); kein Upgrade dieses ULC-Paars auf Beta.4 ohne gesonderte Freigabe. Die übrigen Connector-Ausgaben wurden nicht verändert.

### Installation und Aktualisierung

1. Verwende eine separate Testinstanz und sichere Datenbank, Datenverzeichnis, Konfiguration und bisherigen vollständigen App-Ordner zusammen. Kein direkter Wechsel von einer unbekannten oder angepassten Installation.
2. Lade Archiv und Prüfsumme außerhalb des Webverzeichnisses herunter. Prüfe `sha256sum -c novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256`. Erst danach mit `tar -xzf novaspace-platform-app-0.8.0-beta.4.tar.gz` entpacken; Version und App-ID in `novaspace_platform/appinfo/info.xml` kontrollieren.
3. Der geprüfte Upgradepfad beginnt mit dem unveränderten allgemeinen Beta.3-Paket: nutze eine Wartungszeit, ersetze den App-Ordner vollständig durch den geprüften neuen Ordner (keine Mischung alter/neuer Dateien), nutze den nativen Nextcloud-App-Aktualisierungspfad deiner Instanz. Prüfe anschließend die registrierte Version, Migrationen, Verbindungen, Rechte, frühere Widerrufe und Journal. Die genau passende PHP-Version und das Betriebssystemkonto der Instanz verwenden.
4. Eine frische Installation ist ein separater Test: neuen Ordner in das konfigurierte App-Verzeichnis ablegen, `php occ app:enable novaspace_platform` und `php occ app:list` ausführen. Neue Verbindungen nur ausdrücklich freigeben. Bei Fehlern keine Rechte neu vergeben; bei Rücknahme den konsistenten Sicherungsstand verwenden.

## English

**Standalone public beta for separate Nextcloud 34/35 test instances.** The server-side NovaSpace KI Connector app (`novaspace_platform`) manages personal AI connections and permissions. No hosted NovaSpace account is required.

[App including source code (tar.gz)](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256?raw=true)

### Changes and validation

- Shared origin rules for the separate General and AIO profiles: LC, GW and AIO only for proven connections; unknown origin remains unknown. Independent journal ID and optional Activity entries; no automatic grants.
- 31 December 2026: native upgrade from the exact public Beta.3 archive to Beta.4 passed on Nextcloud 35.0.4.3 (91 files, four changed). Two existing journal entries, connections, permissions, migrations and test file remained unchanged. Targeted service checks used the native database; Activity remained disabled. No additional full HTTP/DAV test. The manifest allows Nextcloud 34/35; fresh installation and all client combinations have not been accepted.
- Hosting and Windows AIO use separate profiles. This general archive does not include instance-specific hosted extensions or the Windows installer.

**Important:** ULC 0.3.0-beta.1 still requires exactly [Beta.3](steuer-app-0.8.0-beta.3.md#english) ([archive](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz?raw=true)); do not upgrade this ULC pairing to Beta.4 without separate approval. Other connector releases are unchanged.

### Installation and upgrade

1. Use a separate test instance. Back up the database, data directory, configuration and complete existing app directory together. Do not directly upgrade an unknown or customised installation.
2. Download archive and checksum outside the web root. Verify `sha256sum -c novaspace-platform-app-0.8.0-beta.4.tar.gz.sha256`. Only then extract with `tar -xzf novaspace-platform-app-0.8.0-beta.4.tar.gz` and check app ID and version in `novaspace_platform/appinfo/info.xml`.
3. The tested upgrade starts from the unchanged general Beta.3 package. Use a maintenance window, replace the entire app directory with the verified candidate (do not mix old and new files), and follow your instance's native Nextcloud app upgrade procedure. Check registered version, migrations, connections, permissions, previous revocations and journal. Use your instance's PHP version and operating system account.
4. A fresh installation is a separate test: put the new directory in the configured app location, run `php occ app:enable novaspace_platform` and `php occ app:list`. Approve new connections explicitly. Do not regrant permissions on failure; restore the consistent backup when rolling back.
