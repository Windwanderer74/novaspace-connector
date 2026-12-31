<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# K489 · Mail 6.0.2 und der Online-Connector

**Stand: 31. Dezember 2026.** Online-Connector 1.38.5 ist bereitgestellt und lesend bestätigt. Die [K536-Absatzkorrektur](online-mail-k536.md) bleibt erhalten.

Nextcloud Mail 6.0.2 stellt einen anderen nativen Entwurfsweg bereit. Der Connector erkennt den bestätigten Kontovertrag vor dem Schreibzugriff, legt für IMAP einmal einen lokalen Entwurf an, übernimmt ihn einmal nach IMAP und bestätigt die eigene Entwurfsidentität, Empfänger, Entwurfsflag und den vollständigen Text. Bei nicht eindeutig bestätigtem Ergebnis erfolgt kein automatischer erneuter Schreibversuch. Der bisherige Mail-5-Weg bleibt erhalten. Keine Freigabenerweiterung, kein Versand und keine Terminierung.

| Prüfung | Ergebnis |
| --- | --- |
| Isoliertes Labor · Nextcloud 35.0.4 / Mail 6.0.2 | 45 Zeilen / 44 Umbrüche exakt beim Öffnen, Speichern und Wiederöffnen |
| Schreibvorgänge im Labor | ein Entwurfs-POST, ein IMAP-Move-POST |
| Versand und Labor-INBOX | 0 Versandversuche, INBOX vor/nach unverändert leer |
| Online-Connector-Quellbasis | 59/59 relevante MCP-Regressionsprüfungen, Produktionsbuild erfolgreich |
| Typprüfung | unverändert 234 projektweite Bestandsdiagnosen, keine zusätzliche Diagnose |
| Betrieb | Version 1.38.5 lesend bestätigt, Mail-Lesen und Entwurf implementiert, Versand nicht implementiert |

Die beiden C1-Programmdateien sind bytegleich zur Laborabnahme. Die automatisierten Regressionen wurden am vollständigen Online-Betriebsquellstand ausgeführt. Diese Abnahme ist kein Nachweis für JMAP oder andere nicht geprüfte Mail-Versionen. Sie ist auch kein Nachweis für eine produktive Mail-App-Migration.

## Öffentlicher Quellabgleich

Der öffentliche bereinigte Hauptzweig behält seine Basis **1.37.6-rc.1**. Die beiden Mail-Module und die ergänzten Regressionstests werden gezielt übernommen. Es entsteht kein vollständiges öffentliches 1.38.5-Quellabbild und kein neues Paketarchiv; andere Paketversionen und historische Releases bleiben unverändert.

- [nextcloud-mail-read.ts](../../components/online/connector/lib/nextcloud-mail-read.ts) · SHA-256 `9d8dc302ac3a90883b681715cf0aa0246fe82ec88eaae2829b73742d1a72a252`
- [nextcloud-mail-draft.ts](../../components/online/connector/lib/nextcloud-mail-draft.ts) · SHA-256 `2ac46c510a09cf70673d3233735419500a61d40238ea36b04c40e646b0830c77`
- [mail-drafts.test.mjs](../../components/online/connector/tests/mail-drafts.test.mjs) · SHA-256 `0e8111f9821d0da06f64691c22c4f996e9307e9ba8c29f705ae5116c310f12f2`

## English

Hosted connector 1.38.5 preserves the Mail 5 formatting fix and adds the verified Mail 6.0.2 IMAP draft path. It creates a single local draft, moves it once to IMAP, and checks its separately identified IMAP draft, recipients, flag and full text. No sending, scheduling, permission changes or automatic retry when the write outcome is uncertain.

An isolated Nextcloud 35.0.4 / Mail 6.0.2 editor test confirmed 45 lines and 44 line breaks when opening and reopening after saving, zero send attempts, and an unchanged empty laboratory inbox. The full hosted source passed 59 targeted MCP regression tests and the production build. Existing project-wide TypeScript diagnostics were identical to the previous version. The live connector version and disabled sending were confirmed without writing a production message.

Public main retains its 1.37.6-rc.1 source base with the targeted K489 changes, not a complete hosted snapshot or new release archive. The test does not establish JMAP support or a completed production Mail app migration.
