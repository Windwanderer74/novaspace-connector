<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace für Nextcloud · Prüfbericht 0.3.0

**28. Dezember 2026 · R4:** Regulärer Quellbuild (Node.js 24.24.0, TypeScript und esbuild aus dem Lockfile) erfolgreich. 109 automatisierte Prüfungen am R4-Quellbuild bestanden, einschließlich Sprachwechsel, lokale Filter, Schreibfreigabe und Widerruf. Anschließend die Kennung auf Revision 4 und Kernableitung 1.38.0-pilot.18.1+ns030.r4 geändert und erneut gebaut. Vorherige Server-/LM-Studio-Praxisprüfungen unten betreffen ältere Builds; die erfolgreiche persönliche LC-R4-Praxisprobe ist kein Live-Test des allgemeinen Connectors.

**26. Dezember 2026** · ZIP, Revision 3 · [Versionshinweise](FREIGABE.md)

Die lokalen Tests prüfen unter anderem die Anzeige in Deutsch und Englisch, 13 Einstellungen, leere Freigaben, Textdatei, Deck-Boards, `deck_read_card`, Kalender, lokale Filter und Entzug. Ein Fehler der Statusanzeige darf den Werkzeugaufruf nicht verändern. Der Testtreiber nutzt den eingebetteten MCP-Kern mit lokal simulierten Diensten. Je 109 Prüfungen mit Node.js 22.23.5 und 24.24.0 bestanden nach Begrenzung auf zwei parallele Testdateien. Beim ersten parallelen Durchlauf traten Abbrüche und abweichende Antworten auf. 15 Prüfungen am entpackten Plugin bestanden.

### Integration von 0.3.0

Getrennte lokale Nextcloud-Instanzen 35.0.4 mit SQLite, Steuer-App 0.6.6-rc.3, PHP 8.5.14, Node.js 24.24.0 und SDK 2.1.0. Der erste Lauf kam bis zur Kopplung, die erste Leseprobe scheiterte. Im getrennten Lauf mit aktivem PHP-Opcode-Cache am Testserver bestanden Deutsch und Englisch mit demselben Plugin-Code. Die Ursache des ersten Abbruchs ist nicht abschließend geklärt.

Nach Kopplung waren die Freigaben aus. In beiden Sprachen wurden die feste TXT-Probe und der reguläre Zugriff geprüft. Je Modus und Sprache waren beide Lesevorgänge erfolgreich. Nach Entzug des Leserechts und nach Widerruf der Verbindung gab es jeweils eine Statusabfrage und keinen Dateiabruf. Ein Testtreiber rief das verpackte Plugin auf, mit dem SHA-256-Wert `9d200c7819a6d1d9e62b6b5718dc217adf3b0887e820451bbc8ea8c861800849` für `Plugin/connector.cjs`. Die Anzeige im echten LM-Studio-Fenster und ein Modellchat über den Hub sind damit noch offen.

## Historischer Prüfbericht 0.2.0

**25. Dezember 2026** · [Änderungen / Release notes](FREIGABE.md) · [English quick start](QUICKSTART.en.md)

## Was wurde geprüft?

| Umgebung | Ergebnis | Aussage |
| --- | --- | --- |
| Windows, WSL und LM Studio 0.4.32 Build 3 | DEV-Eintrag der 0.2.0-rc.1 registriert. Browserassistent auf Englisch geöffnet und im selben Tab auf Deutsch umgestellt. | Sichtprüfung der Bedienung. |
| Isolierte Nextcloud 35.0.4 Apache, Steuer-App 0.6.6-rc.1 | Leseprobe und Entzug mit dem gepackten Plugin 0.2.0-rc.1 auf Deutsch und Englisch bestanden. | Vier Prüfungen mit echten Datei- und Rechteabfragen über einen Testtreiber. |
| Linux x64, Node.js 22.23.5 und 24.24.0, SDK 2.1.0 | Je 105 automatisierte Tests der 0.2.0 bestanden. Beide Builds lieferten identische ZIP-Dateien. | Lokale Testdienste und simulierte Konten. Kein Zugriff auf produktive Dateien. |
| Chromium, Offline-Vorschau | Zehn Beispiele je bei 320 und 720 Pixel Breite, jeweils Deutsch → Englisch → Deutsch. | Alle 13 Feldhilfen erhalten, keine externen Anfragen und kein horizontales Überlaufen. |

### Lesen und Entzug mit einer echten Testcloud

Der Testtreiber rief das verpackte Plugin für jede Sprache auf. Ein Dienstkonto durfte eine Testdatei lesen. In beiden Sprachen stimmte der frisch abgerufene Text. Anschließend wurde die Berechtigung für `files_read_text` entzogen und der Text geändert. Beide laufenden Sitzungen fragten den Status ab. Ab dem Entzug wurde die Datei in keiner Sprache erneut abgerufen. Der Test meldete den erfolgreichen Rückbau der temporären Umgebung.

Der Test mit der Cloud galt für den Release-Kandidaten. Der Vergleich der ausgelieferten Datei `Plugin/connector.cjs` zeigte genau eine Änderung, die Versionsangabe des MCP-Clients von `0.2.0-rc.1` auf `0.2.0`. Der SHA-256-Wert des endgültigen Programms lautet `0212831b6d8ed4df3e299ac57caadfe24a8bac9156e99f12fa098256b07b6c2c`.

Die 207 möglichen Werkzeugdefinitionen wurden im Test mit vollständiger simulierter Freigabe gegen den bisherigen Katalog geprüft. Ein vollständiger Modellchat mit dieser Testcloud, 207 reale Vorgänge und eine Installation der 0.2.0 aus dem Hub sind durch diese Prüfungen nicht belegt.

### Reproduzieren

Im entpackten Hauptordner unter Linux mit `sha256sum -c SHA256SUMS.txt` alle Einträge prüfen. Für einen Neubau aus dem Paket in `Quellen/` wechseln und mit freiem Ausgabepfad ausführen.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
python3 tools/build-plugin.py ../neubau.zip
```

Beim Start aus dem Git-Repository zuerst den in der [Anleitung](README.md) beschriebenen MCP-Kern vorbereiten. Für einen Vergleich die Inhalte und ihre Prüfsummen verwenden. Je nach Kompressionsbibliothek kann sich die ZIP-Datei trotz gleicher Inhalte unterscheiden.

## English summary

The 0.2.0 release candidate passed a read and a revocation test in each language against a temporary Nextcloud 35.0.4 instance. After revocation both sessions checked the permission status and made zero further file requests. A test driver invoked the plugin. LM Studio registration and the browser language switch were checked separately on Windows. The final connector bundle differs only in the reported client version. All 105 automated tests passed on each of two Node.js versions. This evidence does not cover installation from the Hub or live execution of every tool.

---

# Historischer Prüfbericht · 13. Dezember 2026 · Version 0.1.0

Der geprüfte Funktionsstand ist `0.1.0-dev.4`. Für 0.1.0 wurden die Versionskennung in den Paketdaten und in der MCP-Clientmeldung sowie die Dokumentation aktualisiert. Der Funktionsumfang bleibt gleich.

## Kurztest unter Windows mit WSL

Am 13. Dezember meldete der lokale Test mit Windows-Node, Ubuntu unter WSL und dem gebauten Connector aus dev.4 vier bestandene Prüfungen. Die Gegenstelle simulierte die Nextcloud lokal. Die LM-Studio-Oberfläche war an diesem Lauf nicht beteiligt.

| Prüfung | Beobachtung |
| --- | --- |
| Ordner, Text und Deck | Die drei zugelassenen Werkzeuge lieferten die vorgesehenen Testdaten. |
| Rechteentzug | Der Entzug beider Dateirechte verhinderte weitere Dateizugriffe in derselben Sitzung. Das Board blieb erreichbar. Nach erneutem Laden blieb nur das Board-Werkzeug sichtbar. |
| Änderungen | Ohne lokale Freigabe wurde keine Schreibfunktion angeboten. Mit beiden Freigaben wurde genau eine simulierte Ordneranlage bestätigt. |
| Werkzeugliste | Bei maximaler Freigabe wurden 207 unterschiedliche Werkzeugnamen registriert. |

Der Kurztest verwendet `Plugin/connector.cjs` mit SHA-256 `0784bdb07bb272ea101b4846d04925fc2302eb2d8a29ff7805371f066367c34d` aus dev.4. Die entsprechenden automatisierten Prüfungen stehen in `tests/grants.test.cjs`.

## Umfang der Werkzeugauswahl

Die Steuer-App liefert die Freigaben. Der MCP-Kern nennt beim Abruf der Liste alle 210 Werkzeugnamen, auch nach einem Entzug. Diese Liste allein ist daher kein Rechtenachweis. Das Plugin prüft zusätzlich die signiert abgefragte Verbindung, Konto, Katalog, App, Bereich, einzelne Funktion, zusätzliche Zugriffsrechte und lokale Auswahl. Die Entscheidung über jeden Aufruf liegt weiter beim Kern.

| Auswahl im simulierten Maximalfall | Registrierte Werkzeuge |
| --- | ---: |
| Lesen ohne Änderungsrechte und ohne optionale Schalter | 98 |
| Mit Änderungen | 203 |
| Zusätzlich mit beiden Browsertransfers | 205 |
| Zusätzlich mit beiden Statusabfragen | 207 |

Die 207 sind registrierbare Werkzeugdefinitionen. Der Test ist kein Nachweis von 207 erfolgreichen Vorgängen auf einer realen Cloud. Die Funktionen `tables_pilot_version`, `tables_pilot_update` und `tables_share_soul` sind an die ursprüngliche Betreiberinstallation gebunden. Der Kern weist sie auf anderen Instanzen ab. Der Adapter bietet sie deshalb nicht an.

`files_rag` ist ein Recht für Suchmodi von `files_search`. Die beiden Statusabfragen sind eigene Funktionen des Kerns ohne Einzelschalter in der Steuer-App. Sie erfordern im Plugin eine ausdrückliche Auswahl und mindestens eine aktive Freigabe. Für die Kontoprüfung gilt zusätzlich der Kalender-Lesezugriff.

## Automatisierte Prüfungen unter Linux

Linux x64, Node.js 22.23.5, SDK 1.5.0, MCP-Client 2.0.0, eigener MCP-Prozess über Standardein- und -ausgabe. Die Nextcloud-Antworten stammen aus einem lokalen Testserver mit temporären Konten. Es wurde keine produktive Cloud angesprochen.

| Bereich | Ergebnis |
| --- | --- |
| Bisherige 20 Tests | Bestanden. Eingeschlossen sind Leseprobe, Kopplung, Sitzungsfristen und Offline-Bereitstellung der geprüften Node-Laufzeit. |
| 11 zusätzliche Tests zur Werkzeugauswahl | Bestanden. Unter anderem selektiver Entzug, Wechsel der Freigaben, Kontobindung, zusätzliche App-Rechte, Suchmodi, Status und Registrierung des gesamten übertragbaren Katalogs. |
| Ordneranlage | Nur mit doppelter Freigabe. Bestätigung durch Rücklesen. Bei Entzug während des Schreibens oder fehlendem Rücklesen keine Erfolgsmeldung und keine automatische Wiederholung. |
| 5 zusätzliche Transfertests | Bestanden. Signierte Testtickets, Dateiauswahl, Download, Abbruch, Entzug vor Übertragung und Zurückweisung einer falschen Prüfsumme. |
| Chromium | Profileinstieg mit vorbereitetem Linux-Testprofil, Rechteansicht, Upload, Download und Abbruch bei 320, 375 und 780 Pixeln geprüft. Der Browserstart wurde auf den Testbrowser umgeleitet. |


Der originale Kern hat die SHA-256-Prüfsumme `fc2c18f312737c871a3be6d89cf196ff6fec429e67188893286db26bc1936d74`. Die Anleitung zum Nachbauen und die benötigten Versionen stehen in README.md.

## Abgrenzung zum Windows-Test 06 R2

Mit dev.3, LM Studio 0.4.31, WSL und Nextcloud 34.0.2 gelang der Abruf der Testdatei. Nach dem Entzug des Leserechts kam kein Dateiinhalt zurück. Die Leseprobe in der Oberfläche nutzte eine eigene HTTPS-Testinstanz.

Das in Test 06 R2 verwendete App-Archiv 0.6.4 hat die SHA-256-Prüfsumme `d00bd673d0588e4e4a18460ae4e6f045a95ec469c0a2c94f0e1b2c1e738335c9`. Es ist ein gesonderter Entwurf. Die manuell verfügbare Vorabversion 0.6.3 wird in der Einrichtung gesondert behandelt.

## Grenzen

Die neue Werkzeugauswahl wurde mit simulierten Nextcloud-Antworten geprüft. Der frühere Test mit echter Nextcloud und LM Studio betraf die Leseprobe. Ein vollständiger Durchlauf aller Funktionen mit einer externen Nextcloud, Nextcloud 35, der optionale Node-Netzabruf unter Windows und eine Installation aus dem Hub sind durch diese Ergebnisse nicht belegt.
