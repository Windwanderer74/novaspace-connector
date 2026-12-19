# NovaSpace KI Connector · Quellstand der Plattform-App

**Du möchtest die App installieren?** Die [Anleitung zur Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md) beschreibt den Download für die eigene Nextcloud und die Einrichtung mit LM Studio.

## Welches Paket entsteht hier?

Die App meldet in `appinfo/info.xml` weiterhin 0.6.0. Der [veröffentlichte Stand vom 31. Oktober](https://github.com/Windwanderer74/novaspace-connector/tree/cdc9fc46318a7fea89963154b551d354a55a454d/components/nextcloud/platform) ist über die unten verlinkten Archive verfügbar. Seit [Änderung #68](https://github.com/Windwanderer74/novaspace-connector/pull/68) enthalten der Funktionskatalog und zwei PHP-Dateien zusätzliche Regeln für Forms, Bookmarks und Mailentwürfe. Der [Vergleich der Kataloge](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/SOURCE_STATUS.md#welche-werkzeuge-unterscheiden-sich) beschreibt auch die Unterschiede zur separat angebotenen 0.6.3.

Aus diesem Quellverzeichnis erzeugst du **Entwicklungsarchive für Tests**. Die Dateinamen enthalten die interne App-Version, `dev` und die ersten zwölf Zeichen der SHA-256-Prüfsumme von `SHA256SUMS.json`. Das App- und das Quellarchiv erhalten dieselbe Kennung. Den vollständigen Wert gibt das Programm als `manifestSha256` aus. Ein geänderter Name bewirkt kein Nextcloud-Update.

```sh
python3 tests/test_package.py
python3 tools/package.py /tmp/novaspace-platform-test
```

Wähle ein freies Ausgabeverzeichnis außerhalb der Quellen. Existiert einer der beiden Zielnamen, bricht das Programm vor dem Schreiben ab. Die Prüfung umfasst die Namen, die wiederholbare Erstellung, die Inhalte und den Schutz vorhandener Dateien.

## Veröffentlichung 0.6.0 vom 31. Oktober 2026

Stand: **31. Oktober 2026**. Die Verwaltungsseite **KI-Verbindungen** erhält den
Namen **NovaSpace KI Connector**, kurze Funktionsnamen und deutsche alphabetische
Sortierung innerhalb der Bereiche. Unter **Arbeit**, **Kommunikation** und
**Verwaltung** bleiben die 19 bekannten Bereiche und ihre Einzelrechte erhalten.

Dropdown- und Häkchenänderungen werden nach ungefähr 500 ms Pause automatisch
gespeichert. Eine beim Scrollen sichtbare Leiste meldet „Speichert …“, erst nach
geprüfter Serverquittung „Gespeichert“ oder einen Fehler mit „Erneut versuchen“.
Schnelle Änderungen folgen geordnet je Verbindung. Unbekannte Ergebnisse werden
mit derselben Absicht und Request-ID wiederholt; Versionskonflikte stoppen.
Der manuelle Speicherweg bleibt als Rückfall vorhanden.

Bestehende Verbindungen, technische App-/Werkzeugkennungen, zusätzliche
Connectorrechte und native Objektgrenzen bleiben erhalten. Haupt- und
Bereichsschalter begrenzen die Einzelwahl weiterhin. Der Online-Anschluss nutzt
die bereits veröffentlichte Rechteauswertung **1.37.0**.

- [App 0.6.0 herunterladen](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/novaspace-platform-app-0.6.0.tar.gz?raw=true)
- [Vollständiges Quellarchiv herunterladen](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/novaspace-platform-source-0.6.0.tar.gz?raw=true)
- [SHA-256-Prüfsummen](https://github.com/Windwanderer74/novaspace-connector/blob/main/downloads/SHA256SUMS.txt)
- [Kleine Live-Testreihe:3/3 bestanden](LIVE-TEST.md)
- [Änderungsübersicht](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/updates/platform-0.6.0.md)
- [Einbau](INSTALL.md) · [Quellenherkunft](SOURCE_PROVENANCE.json) · [Prüfbericht](TEST_RESULTS.json)

Das Bestandsupdate **0.5.0→0.6.0** ist auf Nextcloud 35.0.2.2 / PHP 8.5.12
installiert. Private Quellen-/Datenbanksicherung und Rückprüfung aller sieben
Plattformtabellen einschließlich Einzelrechten sind bestätigt. Keine zusätzliche
Tabellenmigration. Die kleine produktive Abnahme umfasst Autosave aus/an,
Neuladen, wirksame MCP-Sperre und Wiederfreigabe an einer bestehenden Verbindung.

Die veröffentlichten Vertrauensdateien sind inaktive Beispiele. Eine bestehende
eigene Gateway-Konfiguration wird beim Update installationsbezogen erhalten.
Die eigenen Quellen stehen unter **AGPL-3.0-or-later**, Fremdhinweise bleiben erhalten.

## Prüfen und Pakete erzeugen

`node tests/run.mjs` benötigt Node.js sowie PHP mit OpenSSL und PDO_SQLite.
Es prüft PHP-Syntax, native Fixtures einschließlich der 70 UI-/Registryfälle,
acht JavaScript-Speicher-/Transportfälle und die Veröffentlichungsgrenzen.
Die öffentliche Fassung wurde hier mit PHP 8.3/WASM und SQLite geprüft; der
separate produktive Update-/Webnachweis steht im Live-Testbericht.

Die Prüfergebnisse in diesem Abschnitt gelten für die damalige Veröffentlichung. Um ihre Dateien nachzubauen, verwende den oben verlinkten Quellstand vom 31. Oktober. Für die spätere Entwicklung gilt die aktuelle [Bauanleitung](#welches-paket-entsteht-hier).

## Historische Quell- und Integrationsnachweise bis 29. Oktober 2026

# NovaSpace Plattformgrundlage · App-Quellpaket

## Aktuelle Quellfortschreibung · 29. Oktober 2026

Appmetadaten bleiben **0.4.0**. Enthalten sind jetzt die Kalenderhilfe
**0.4.0-ui.9** und **0.4.0-scope.1**: Die signierte Scope-Liste darf bis64 statt32
Einträge enthalten; Signatur-, Identitäts- und Rechteprüfungen bleiben erhalten.
Nur ConnectionPolicy.php, die Verbindungsvorlage und GatewayVerifier.php werden
für diesen Stand nachgeführt. Die inaktive öffentliche Vertrauenskonfiguration
bleibt erhalten. Frühere Integrationsberichte unten bleiben historische Nachweise;
daraus wird keine frische Neuinstallation dieses Quellupdates behauptet.


Quellaufnahme vom **23. Oktober 2026**: App-Metadaten **0.4.0**, Hilfeänderungen bis **0.4.0-ui.7** und native GitHub-Brücke **0.1.0**. Der zusammengeführte Baum liegt in [app/](app/). Er umfasst die eigenen Klassen, Migrationen, Ansichten, Styles und das App-Symbol einschließlich der zuvor einzeln veröffentlichten GitHub-Brücke.

**Lizenz der eigenen Dateien: AGPL-3.0-or-later.** Der vollständige Text liegt in [LICENSE](LICENSE) und für das App-Paket zusätzlich in [app/LICENSE](app/LICENSE). Die beiden unveränderten Nextcloud-Testschnittstellen behalten ihre jeweiligen SPDX-Hinweise und Copyright-Angaben; siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Umfang und Stand

- Native Identitätsprüfung für Websitzungen und persönliche App-Passwörter.
- Persönliche Registrierung, Freigaben, Widerruf und Konfigurationsverlauf.
- Bestehender begrenzter Inventory-Adapter mit expliziter Freigabe und Versions-/Quellprüfung; daraus folgt keine allgemeine Freigabe für andere Inventory-Versionen.
- Native GitHub-Brücke für Präsentationen und bereits vorhandene persönliche Deck-GitHub-Zuordnungen.

Das Paket veröffentlicht den zusammengeführten **App-Quellstand zur Prüfung und Testinstallation**. Es ist noch kein abgenommenes Produktionsupdate und kein veröffentlichtes Nextcloud-App-Store-Release. Online-Connector und persönlicher LM-Studio-Anschluss sind eigene Komponenten.

## Abgleich mit dem belegten Betriebsstand

Der ursprüngliche Einbaubeleg und die später bereitgestellte lesende SSH-Ausgabe sind gemeinsam ausgewertet. Die aktuelle Ausgabe enthält die vollständige `info.xml` und SHA-256-Hashes aller **26 gemeldeten App-Dateien**. Alle 26 passen zum rekonstruierten Betriebsstand, einschließlich GitHub-Route, GitHub-Klassen und Gateway-Prüfer. Es fehlen keine erwarteten Dateien und es gibt keine zusätzlichen gemeldeten Dateien.

Die Metadatenabweichung ist aufgelöst: Die Betriebsdatei enthält `max-version="35"` statt `34`; sämtliche anderen Bytes der XML-Datei stimmen überein. Das Quellpaket übernimmt diese Datei mit dem belegten Hash `f06fdf8b1f960e3a34de22bd18a93c9569e690cf77b47ceefc922e5574b9097d`. Die deklarierte Spanne **Nextcloud 34–35** ist zunächst ein übernommener Metadateneintrag. Die nachfolgende native Integrationsprüfung ergänzt ihn um Nachweise für zwei konkrete Kombinationen.

Der Vergleich beruht auf der vom Nutzer bereitgestellten Ausgabe, nicht auf einem unabhängigen direkten Serverzugriff der Assistenz. [DEPLOYED_SOURCE_CHECK.json](DEPLOYED_SOURCE_CHECK.json) hält den Nachweis fest. Die unten beschriebenen bewussten Veröffentlichungsänderungen bleiben bestehen; insbesondere werden aktive Vertrauensdaten nicht ausgeliefert.

Für die Veröffentlichung wurden SPDX-Zeilen ergänzt, die Testpfade angepasst und Testkonten durch allgemeine Namen ersetzt. Die Online-Hilfe verweist auf die veröffentlichte [Integrationsanleitung](INSTALL.md). Die produktive Vertrauenskonfiguration wurde durch inaktive Beispiele mit leerem öffentlichem Schlüssel ersetzt. Die eigentliche App-Implementierung wurde ansonsten beibehalten. [SOURCE_PROVENANCE.json](SOURCE_PROVENANCE.json) dokumentiert die Dateizuweisung und die offenen Grenzen.

## Prüfen und Pakete erzeugen

Die PHP-Quellen und Styles liegen direkt vor; Composer oder ein JavaScript-Build werden für diesen App-Baum nicht benötigt. Zum Ausführen der Entwicklungsprüfungen werden **Node.js sowie PHP 8.3 mit OpenSSL und PDO_SQLite** benötigt:

```sh
node tests/run.mjs
```

Der Prüflauf erzeugt ausschließlich einen kurzlebigen lokalen Testschlüssel und entfernt ihn anschließend. Er verwendet Testdoubles und eine SQLite-Datenbank im Speicher. Ein anderer PHP-Pfad kann über `NF_PHP_BINARY` gewählt werden. Die Tests installieren keine Nextcloud-App und rufen GitHub nicht auf.

Mit Python 3 lassen sich aus den geprüften Manifestdateien zwei reproduzierbare Archive erzeugen:

```sh
python3 tools/package.py /tmp/novaspace-platform-packages
```

Das Skript prüft zuerst [SHA256SUMS.json](SHA256SUMS.json). Es erzeugt ein vollständiges Quellarchiv und ein getrenntes App-Archiv mit dem Verzeichnis `novaspace_platform/`. Das App-Archiv enthält den Lizenztext, aber keine Entwicklungsfixtures oder echten Vertrauensschlüssel. Ein Archiv allein bestätigt keine erfolgreiche Installation.

## Nachweise und nächste Abnahme

Die isolierten PHP-Fixture-Prüfungen bleiben in [TEST_RESULTS.json](TEST_RESULTS.json) dokumentiert. Sie umfassen 32 syntaktisch gültige PHP-Dateien und die vorhandenen Identitäts-, Registry-/Freigabe-, Inventory- und GitHub-Kernprüfungen.

Zusätzlich wurde die App in zwei vollständigen frischen Nextcloud-Installationen mit echten Datenbankmigrationen und HTTP-Anfragen geprüft:

| Nextcloud | PHP | Datenbank | Ergebnis |
|---|---|---|---|
| 34.0.4 | 8.3.6 | MariaDB 10.11.14 | **36/36 erfolgreich** |
| 35.0.0 | 8.3.6 | MariaDB 10.11.14 | **36/36 erfolgreich** |

Installation und App-Aktivierung, sechs Migrationstabellen, native Anmeldung, persönliche Registrierung, CSRF-Abwehr, Identitätstrennung, Hauptschalter, idempotente Wiederholungen, veraltete Formulare, Widerruf und tatsächlicher Webserver-Neustart sind damit für diese Kombinationen belegt. Die App-Implementierung musste dafür nicht geändert werden.

[INTEGRATION_RESULTS.json](INTEGRATION_RESULTS.json) enthält die Ergebnisse und die Hashes der geprüften App-Dateien. [integration/README.md](integration/README.md) beschreibt den ebenfalls erhaltenen Testaufbau. Testpasswörter, aktive Schlüssel und Rohprotokolle sind nicht Bestandteil der Veröffentlichung.

Die externen GitHub-/Inventory-Apps waren nicht installiert; ihre abgesicherte Abwesenheit ist geprüft. Erfolgreiche externe App-Operationen, ein Update einer bestehenden Installation sowie andere PHP-/Datenbank-/Webserverkombinationen bleiben eigene Abnahmen. Die laufende Installation wurde durch diese Tests nicht verändert.
