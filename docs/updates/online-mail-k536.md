<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# K536 · Absatzstruktur in Mailentwürfen

**Historischer Nachweis · Stand: 31. Dezember 2026.** Der spätere Mail-6-Stand ist im [K489-Bericht](online-mail-k489.md) dokumentiert.

Der produktive Online-Connector 1.38.4 wurde nach erfolgreicher Laborabnahme aktualisiert. Die anschließende Nutzung im Produktivbetrieb wurde vom Betreiber bestätigt.

## Ursache und Korrektur

Nextcloud Mail kann Klartext mit E-Mail-Adressen durch Linkelemente als HTML interpretieren. Die Anzeige im Editor verlor dadurch die visuellen Zeilenumbrüche, obwohl sie im zurückgelesenen Entwurf vorhanden waren.

Der Connector akzeptiert weiterhin Klartext. Er maskiert Sonderzeichen, erzeugt intern HTML-Absätze einschließlich leerer Zeilen und übermittelt diese mit `isHtml: true`. Die Verifikation nach dem Speichern prüft Text und wirksame Absatzgrenzen. Fremdes HTML wird nicht übernommen. Die Freigaben bleiben unverändert: kein Versand, keine Terminierung und kein automatischer Wiederholungsversuch bei unklarem Speicherausgang.

## Nachweise

| Prüfung | Ergebnis |
| --- | --- |
| Isoliertes Labor · Nextcloud 35.0.4 / Mail 5.13.7 | 45 Zeilen / 44 Umbrüche exakt beim Öffnen, Speichern und erneuten Öffnen |
| Versand im Labor | 0 Versandversuche |
| Erneutes Öffnen | kein neuer Entwurfs-POST |
| Produktiver Online-Dienst 1.38.4 | technische Freigabe und praktische Nutzung bestätigt |
| Öffentlicher main-Quellstand mit K536 | 12 gezielte automatisierte Mail-Tests bestanden (lokal mit vorhandener Test-Toolchain; kein vollständiger Release-Build) |

Die Prüfung betrifft die konkrete Entwurfsfunktion und die genannten Versionen. Andere Mail-App-Versionen, insbesondere 6.0.2, und die separaten lokalen Connector-Pakete sind hier nicht neu abgenommen.

## Quellabgleich

Der öffentliche bereinigte Hauptzweig hat weiterhin die Paketbasis **1.37.6-rc.1**. Er enthält nun dieselben zwei K536-Dateien wie der abgenommene Online-Dienst 1.38.4. Die übrigen Quellstände unterscheiden sich; aus dieser Übernahme folgt weder ein vollständiger öffentlicher 1.38.4-Quellbuild noch ein neues Release. Die veröffentlichten rc.1-/rc.2-Archive und die übrigen Paketversionen bleiben unverändert.

- [`lib/nextcloud-mail-draft.ts`](https://github.com/Windwanderer74/novaspace-connector/blob/112beca264c87fc7af03aa959fff8d87f4477357/components/online/connector/lib/nextcloud-mail-draft.ts) · SHA-256 `21f33f9aac95f2ebd78ecc42a34a3d2159441a2ea2aed7046f0f9d78c79c3c6d`
- [`tests/mail-drafts.test.mjs`](https://github.com/Windwanderer74/novaspace-connector/blob/112beca264c87fc7af03aa959fff8d87f4477357/components/online/connector/tests/mail-drafts.test.mjs) · SHA-256 `74e1ca279ad1d81f1282b9f300a3143698899668230bb484325258edca48307b`

## English

The hosted online connector 1.38.4 fixes a formatting defect when opening a draft in Nextcloud Mail. Plain-text input is safely escaped and transformed into explicit HTML paragraphs; verification checks rendered line boundaries as well as text. Permissions are unchanged: draft creation only, no sending, scheduling or automatic retry when the save outcome is uncertain.

An isolated Nextcloud 35.0.4 / Mail 5.13.7 test confirmed 45 lines and 44 line breaks after saving and reopening the draft. No send was attempted and reopening created no new draft. The operator also confirmed practical use in production. All 12 targeted mail tests passed on the patched public main source using the available local test toolchain.

Public main remains based on package 1.37.6-rc.1 and now contains the same two K536 files as the tested hosted service. It is not a complete 1.38.4 snapshot or new release archive. Existing tagged releases and separate local packages are unchanged. The test does not establish compatibility with later Mail versions.
