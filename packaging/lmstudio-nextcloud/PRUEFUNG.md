<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# Prüfergebnisse für den Nextcloud-Connector

**13. Dezember 2026 · Version 0.1.0**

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
