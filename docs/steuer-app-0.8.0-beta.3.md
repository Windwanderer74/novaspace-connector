<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace-Steuer-App 0.8.0-beta.3 · Nextcloud

[Deutsch](#deutsch) · [English](#english)

## Deutsch

**Öffentliche Beta für separate Nextcloud-34-/35-Testinstanzen.** Die serverseitige App **NovaSpace KI Connector** (`novaspace_platform`) verwaltet persönliche KI-Verbindungen und ihre Freigaben. Kein NovaSpace-Hostingkonto erforderlich.

[App einschließlich Quellcode (tar.gz)](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz.sha256?raw=true)

### Neu in Beta.3

- Herkunft von Dateiaktionen: serverseitig einer nachgewiesenen Verbindung zugeordnet, soweit diese eindeutig feststeht. LC bezeichnet die direkt registrierte lokale Verbindung, GW den vertrauenswürdig registrierten Gateway-Zugang. GW allein verrät nicht, ob das Modell in einer Cloud oder lokal läuft.
- Erstellen/Schreiben, Ordner, Verschieben, Kopieren, Löschen und Wiederherstellen; ein unabhängiges Aktionsjournal und optionale Ergänzungen für Nextcloud Activity. Normale Nextcloud-Ereignisse bleiben erhalten, mehrfache identische Herkunftseinträge werden vermieden.
- DE/EN, Prompteditor, bestehende Gateway-Einrichtung, Freigaben und Widerruf aus der öffentlichen 0.6.6-rc.3 bleiben erhalten. Der Katalog entspricht dem Nextcloud-Connector für LM Studio 0.3.0 (209 Werkzeuge in 19 Bereichen). Die tatsächliche Auswahl hängt von installierten Apps, Verbindung und Berechtigungen ab.
- Herkunft bleibt bei nicht zuordenbaren Zugangsdaten offen. Keine vollständige Überwachung menschlicher oder browserbasierter KI-Aktionen; keine Kennwörter, Dateipfade oder Inhalte im neuen Herkunftsjournal.

### Installation und Update

1. Nur für eine getrennte Testinstanz mit entbehrlichen Testdaten. Die vollständige Neuinstallation bzw. Aktualisierung dieser Beta in einer unabhängigen Nextcloud ist noch nicht abgenommen.
2. Lade Archiv und Prüfsummendatei abseits des Webverzeichnisses herunter und prüfe sie: `sha256sum -c novaspace-platform-app-0.8.0-beta.3.tar.gz.sha256`. Entpacke erst nach erfolgreicher Prüfung: `tar -xzf novaspace-platform-app-0.8.0-beta.3.tar.gz`.
3. Prüfe `novaspace_platform/appinfo/info.xml` (Version 0.8.0-beta.3). Bei einer neuen Installation den Ordner im konfigurierten App-Verzeichnis ablegen, mit der PHP-Version und dem Betriebssystemkonto der Instanz `php occ app:enable novaspace_platform` ausführen und Version in `php occ app:list` prüfen.
4. Bestehende Installationen nicht einfach überschreiben. Sichere Datenbank, Daten, Konfiguration und den vollständigen alten App-Ordner zusammen. Für 0.6.3 und 0.6.6-rc.1 die [bisherige Profilübernahme](steuer-app-0.6.6-rc.3.md#update-vorbereiten) zuerst prüfen; von einer unklaren oder instanzangepassten Konfiguration nicht direkt wechseln. Für 0.6.6-rc.3 mit bestätigt gespeichertem Gateway-Profil gilt der [App-Wechsel](steuer-app-0.6.6-rc.3.md#app-wechsel) sinngemäß mit dem neuen, geprüften Archiv. Prüfe nach `php occ upgrade` Version, Profil, Freigaben und frühere Widerrufe. Bei Abweichung keine Rechte erneut erteilen; bei Rücknahme zusammengehörigen Sicherungsstand wiederherstellen.
5. Richte das LM-Studio-Plugin nach der [0.3.0-Anleitung](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) mit einem separaten Dienstkonto ohne Adminrechte ein. Bestätige nur ein wirklich geprüftes öffentliches Gateway-Profil; private Schlüssel und App-Passwörter bleiben beim berechtigten Connector. Neue Verbindungen sind zunächst ausgeschaltet. Beginne mit einer einzigen freigegebenen Testdatei, prüfe anschließend Rechteentzug und Herkunft.
6. Das ältere ULC-Testpaket bleibt ein eigenständiges Produkt. Seine mitgelieferte ältere Steuer-App ersetzt diese Beta nicht; ULC 0.3.0-beta.1 benötigt diese App separat; Kopplung, Freigabe und Dateinamensuche wurden am 29.12.2026 praktisch geprüft. Beta.4 ist für diese ULC-Ausgabe nicht freigegeben.

### Prüfstand

Am 28.12.2026: SHA-256 des veröffentlichten Kandidaten verifiziert, alle 63 PHP-Dateien mit PHP 8.5 syntaktisch geprüft, 17 Identitäts-, 24 Dateiherkunfts- und 25 Registry-/Migrations-/Berechtigungs-Fixtures bestanden (66 insgesamt). Die Tests laufen isoliert mit synthetischen Identitäten und SQLite im Speicher, nicht gegen produktive Daten. Die Herkunftsfunktionen wurden zusätzlich in der separaten Hosting-Fassung praktisch für Dateischreiben, Löschen und Wiederherstellen erprobt. Keine Abnahme sämtlicher Werkzeuge, keine unabhängige vollständige Installations-/Upgrade-Abnahme dieser öffentlichen Beta. Hosting-Konfiguration und Vertrauensdaten sind nicht Bestandteil des Pakets.

[Reproduzierbare isolierte Prüfungen](../tests/platform-0.8.0-beta.3/) (PHP mit PDO SQLite, OpenSSL und mbstring; als Argument den entpackten App-Ordner übergeben).

## English

**Public beta for separate Nextcloud 34/35 test instances.** The server-side **NovaSpace KI Connector** app (`novaspace_platform`) manages personal AI connections and permissions. No hosted NovaSpace account is required.

[App including source code (tar.gz)](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz?raw=true) · [SHA-256](../downloads/novaspace-platform-app-0.8.0-beta.3.tar.gz.sha256?raw=true)

### What's new

- Server-side file action origin reporting for registered connections whose origin can be proven: LC for a directly registered local connection, GW for a registered trusted gateway. GW does not itself identify where the model runs.
- File/folder creation, writing, moves, copies, trash and restoration; independent journal and optional Nextcloud Activity entries. Existing Activity events remain intact, duplicate origin entries are avoided.
- German/English UI, prompt editor, gateway setup, permissions and revocation from public 0.6.6-rc.3 retained. The catalogue matches the Nextcloud connector for LM Studio 0.3.0 (209 tools in 19 areas); available tools depend on the apps, connection and permissions.
- Unknown origins remain unknown. No claim to identify all human or browser AI actions. No passwords, file paths or file contents in the new origin journal.

### Installation and upgrades

1. Use only a separate test instance with disposable data. A full fresh installation or upgrade of this specific public beta on an independent Nextcloud instance has not yet been accepted.
2. Save the archive and checksum outside the web root. Run `sha256sum -c novaspace-platform-app-0.8.0-beta.3.tar.gz.sha256`; extract only if it matches: `tar -xzf novaspace-platform-app-0.8.0-beta.3.tar.gz`.
3. Verify version 0.8.0-beta.3 in `novaspace_platform/appinfo/info.xml`. For a new installation, put the directory in the configured app location, run `php occ app:enable novaspace_platform` with the instance's PHP version and operating system account, then check `php occ app:list`.
4. Do not overwrite an existing app in place. Back up the database, data, configuration and complete existing app directory together. For 0.6.3 and 0.6.6-rc.1 review the [existing profile migration procedure](steuer-app-0.6.6-rc.3.md#prepare-the-upgrade) first. Do not directly upgrade an unknown or customised setup. For 0.6.6-rc.3 with a verified persisted gateway profile follow the [app replacement process](steuer-app-0.6.6-rc.3.md#replace-the-app) using the new verified archive. After `php occ upgrade`, check the version, profile, access settings and earlier revocations before resuming use. If anything differs, stop rather than regranting rights; restore the entire consistent backup if rolling back.
5. Follow the [0.3.0 LM Studio setup guide](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/QUICKSTART.en.md), using a dedicated non-admin service account. Confirm only a verified public gateway profile. Private keys and app passwords stay with the authorised connector. New connections start disabled. Start with one shared test file, then check revocation and the reported origin.
6. ULC remains a separate preview. Do not replace this beta with the older control app bundled with ULC. ULC 0.3.0-beta.1 requires this app separately; pairing, approval and filename search passed on 29 December 2026. Beta.4 is not approved for this ULC release.

### Validation

28 December 2026: candidate checksum verified; PHP 8.5 syntax checks on 63 PHP files and 17 identity, 24 file action origin and 25 registry/migration/permission fixtures passed (66 total). Fixtures use synthetic identities and in-memory SQLite rather than production data. File write, trash and restore were also exercised in the separate hosted edition. Full tool coverage and independent end-to-end installation/upgrade of this public beta remain unverified. No hosted configuration or instance trust data are included.

[Repeat the isolated fixtures](../tests/platform-0.8.0-beta.3/) with PHP, PDO SQLite, OpenSSL and mbstring, passing the extracted app directory as the argument.
