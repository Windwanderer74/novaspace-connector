<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# Prüfergebnisse der LM-Studio-Leseprobe

Stand 13. Dezember 2026 · Entwicklungsfassung `0.1.0-dev.3`

## Was ist geprüft?

| Umgebung | Ergebnis |
| --- | --- |
| Windows mit LM Studio 0.4.31 und WSL, Version `dev.2` | Persönliche Kopplung, Dateiabruf und Entzug in der temporären Testcloud bestanden. Die Testumgebung wurde entfernt. |
| Linux mit Chromium und Nextcloud 34.0.2, Version `dev.3` | Browserablauf mit Testtreiber, echter Steuer-App 0.6.4 und eingebettetem MCP-Kern bestanden. |
| Windows mit Version `dev.3` | Die Windows-Aufrufe wurden simuliert. Ein eigenständiger Test in LM Studio ohne Teststarter ist offen. |
| Öffentlicher Hub, unabhängige HTTPS-Cloud, Nextcloud 35 | Noch offen. |

## Windows-Test 05 mit der Vorversion

Der Starter erzeugte eine frische lokale Nextcloud mit Testkonten und stellte
Node.js bereit. Er startete das unveränderte Plugin über `lms dev`. Das
Vertrauensprofil wurde über die Nextcloud-Verwaltung eingerichtet, die
persönliche Verbindung separat bestätigt und der Bereich Dateien auf Lesen
gesetzt. Der Zufallscode aus der Werkzeugantwort stimmte. Nach dem Entzug
der einzelnen Lesefunktion blieb die Freigabe bestehen. Eine erneute
Statusanfrage löste keinen weiteren Dateiabruf aus. Die private Kontrolldatei
blieb gesperrt. Die letzte Werkzeugantwort enthielt `ok=false` ohne Inhalt.

Der erste Tab des Assistenten war zeitweise unerreichbar. Ein neuer Aufruf
mit ausgewählter WSL-Distribution funktionierte. Die Ursache ist ungeklärt.
Das Modell rief das Werkzeug vor dem Entzug zweimal und danach fünfmal auf,
obwohl jeweils nur ein Aufruf gewünscht war.

## Was ändert sich in dev.3?

- Der Browser öffnet sich erst nach einer Antwort der passenden lokalen
  Instanz. Die Verfügbarkeitsprüfung übermittelt kein Sitzungstoken.
- Der Assistent zeigt die Restzeit an. Erfolgreiche Schritte und die
  Schaltfläche **Mehr Zeit** geben erneut 15 Minuten. Der persönliche
  Bestätigungslink behält seine eigene Frist von zehn Minuten.
- Beim Zurückwechseln aus der persönlichen Bestätigung oder der Steuer-App
  prüft der Assistent den Status einmal. Berechtigungen werden dabei nicht
  verändert. Ein manueller Prüfknopf bleibt verfügbar.
- WSL-Auswahl, Einrichtung, Dateipfad und Leseprobe stehen in Bedienreihenfolge.
  Der Werkzeugtext fordert nur einen Aufruf an. Die Zahl der Aufrufe hängt
  weiter vom Modell ab. Jede Anfrage prüft die Berechtigung erneut.

## Reproduzierbare Prüfungen

Die [Bauanleitung](README.md) beschreibt die Vorbereitung des unveränderten
Kerns `pilot.18.1` und die Tests. Mit Node.js 22.23.5 und dem angegebenen
Originalarchiv wurden 20 Tests bestanden. Ohne das Archiv entfällt der
optionale Laufzeittest. Er nutzt lokale Archivdaten anstelle des Downloads.
Der Windows-Netzabruf steht aus.

Der getrennte Browserlauf nutzte das entpackte Plugin mit einem Testtreiber.
Chromium öffnete die Einrichtungsseite und die Verwaltung, verglich den
Fingerabdruck und durchlief die persönliche Bestätigung. Die Lesefunktion
wurde separat entzogen. Zwei erfolgreiche Leseaufrufe und fünf anschließende
Abrufe ohne Dateiinhalt wurden kontrolliert. Der Test verwendete weder ein
Sprachmodell noch die Windows-Oberfläche von LM Studio.

Die getestete Steuer-App 0.6.4 ist ein eigener Entwurf. Ihr Archiv hat die
SHA-256-Prüfsumme `d00bd673d0588e4e4a18460ae4e6f045a95ec469c0a2c94f0e1b2c1e738335c9`.
Das Plugin enthält keine Testcloud und keine Zugangsdaten.
