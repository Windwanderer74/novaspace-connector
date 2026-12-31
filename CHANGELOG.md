# NovaSpace Online Connector – Versionshinweise

Diese Datei dokumentiert die öffentlichen Quellstände unter
[`components/online/connector/`](components/online/connector/). Sie gilt nicht
für das separate MCP-Pilotpaket und die übrigen Komponenten des Repositorys.
Die Versionsangaben sind Quellstände, keine Ankündigung eines Live-Deployments.

Das [LM-Studio-Plugin für die eigene Nextcloud](packaging/lmstudio-nextcloud/FREIGABE.md) hat eigene Versionshinweise.

## So werden öffentliche Releases versioniert

Für künftige öffentliche Releases des Online-Connectors gilt
[Semantic Versioning 2.0.0](https://semver.org/). Maßgeblich ist die
[dokumentierte Web-, MCP- und OAuth-Schnittstelle](docs/online-connector-interface.md).

- `PATCH` für rückwärtskompatible Fehlerkorrekturen.
- `MINOR` für rückwärtskompatible Erweiterungen der Schnittstelle oder die
  Ankündigung, dass ein Teil der Schnittstelle künftig entfällt.
- `MAJOR` für nicht rückwärtskompatible Änderungen der Schnittstelle.

Bei `MINOR` beginnt `PATCH` wieder bei null, bei `MAJOR` beginnen `MINOR` und
`PATCH` wieder bei null. Öffentliche Vorabversionen können einen Zusatz wie
`-rc.1` tragen.

Für eine Veröffentlichung die Version im Komponentenmanifest und in der
Sperrdatei sowie den Versionsabschnitt hier abgleichen. Der Git-Tag
`online-v<VERSION>` bezeichnet den exakten veröffentlichten Quell-Commit.
Bei einer späteren Korrektur eine neue Version verwenden und den früheren Tag
oder das zugehörige Archiv unverändert lassen. Zwischenstände auf `main` sind
keine eigenen Releases. Die Versionsabschnitte unten belegen Quellstände, keine
nachträglich angelegten Release-Tags und keine Live-Deployments.

Die Versionshinweise fassen Änderungen und ihre Folgen für Aktualisierungen
zusammen. Wurden öffentlich bekannte Laufzeitschwachstellen im Connector mit
CVE oder vergleichbarer Kennung behoben, die Kennungen hier aufführen.
Für größere Produktionsveröffentlichungen zusätzlich die
[statische Prüfung des konkreten Kandidaten](docs/online-connector-static-analysis.md)
vor der Freigabe durchführen.

## Unveröffentlichter main-Nachtrag · K489 · 31. Dezember 2026

**Online-Betrieb 1.38.5:** Zusätzlich zur Absatzkorrektur unterstützt K489 den Entwurfsweg von Nextcloud Mail 6 in der geprüften IMAP-Konfiguration. Der öffentliche Hauptzweig bleibt auf der Quellbasis 1.37.6-rc.1; kein neues Quellarchiv und kein vollständiges Abbild des laufenden Dienstes. [Prüfbericht](docs/updates/online-mail-k489.md) <!-- ns-online-live -->

- Mail 6: eindeutiger lokaler Entwurf, einmalige IMAP-Übernahme und vollständige Rückleseprüfung; Mail 5 bleibt unterstützt.
- Labor: 45 Zeilen / 44 Umbrüche beim Speichern und Wiederöffnen, kein Versand.
- Online-Connector 1.38.5 bereitgestellt. Kein Mail-App-Update durch diese Veröffentlichung.

## Unveröffentlichter main-Nachtrag · K536 · 31. Dezember 2026

Historischer Online-Betrieb 1.38.4: [Abnahmebericht](docs/updates/online-mail-k536.md).

- Klartext wird intern in maskierte HTML-Absätze überführt; die Rückleseprüfung verlangt wirksame Zeilenumbrüche statt bloßer Quelltextumbrüche.
- Berechtigungen bleiben unverändert: nur neue Entwürfe mit ausdrücklicher Freigabe, kein Versand und keine automatische Wiederholung bei unklarem Speicherausgang.
- Die Abnahme verwendet Nextcloud 35.0.4 und Mail 5.13.7; 44 Umbrüche bleiben auch nach Speichern und erneutem Öffnen erhalten.

## 1.37.6-rc.2 · veröffentlichte Quellvorabversion

[Quellarchiv und Prüfsumme](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.2) · [Änderung #77](https://github.com/Windwanderer74/novaspace-connector/pull/77)

Die zweite Vorabversion aktualisiert das Lizenzinventar und ergänzt die
Lizenzbeilagen für die eigenständige REUSE-Prüfung. Sie übernimmt die
Aktualisierungen von `fast-xml-parser`, `webdav` und `minimatch` aus dem
Hauptzweig. Der Funktionsumfang des Connectors bleibt gegenüber rc.1 gleich.

## 1.37.6-rc.1 · veröffentlichte Quellvorabversion

[Quellarchiv und Prüfsumme](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.1)

Die erste Vorabversion aktualisiert Abhängigkeiten und das Browser-Bündel.
Die Softwareversion lautet `1.37.6-rc.1`. Die Kennung `1.37.0` im damaligen
Freigabekatalog bezeichnet dessen bisherigen Stand. Hinweise zur noch
ausstehenden Veröffentlichung im Archiv stammen aus der Vorbereitung.

Für beide Versionen gilt der Quellstand des jeweiligen Tags. Die tatsächliche
Installation eines Dienstes wird separat nachgewiesen.

## 1.37.0 – 31. Oktober 2026

- Die Rechteauswertung unterstützt explizite V2-Einzelregeln aus der nativen
  Plattform-App 0.5.0. Direkte MCP-Aufrufe und vorhandene Download- und
  Uploadtickets beachten die aktuelle Auswahl der jeweiligen Verbindung.
- Bereichs- und Hauptsperren bleiben vorrangig. Der gemeinsame Funktionskatalog
  wird aus den registrierten Werkzeugen und den bestehenden Themenkennungen
  erzeugt.
- **Beim Wechsel von 1.36.0** sollten Nutzer von V2-Einzelregeln die passende
  Plattform-App und die Freigaben ihrer Testverbindung prüfen.
  Der veröffentlichte Quellstand wird nicht automatisch ausgerollt.

Belegt durch den [Versionsstand im Komponenten-README](https://github.com/Windwanderer74/novaspace-connector/blob/1cee96f08c726316b14f3e09181d9034804689fa/components/online/connector/README.md),
[Aufbau und Prüfgrenzen](https://github.com/Windwanderer74/novaspace-connector/blob/1cee96f08c726316b14f3e09181d9034804689fa/components/online/connector/BUILD.md) und
[datierte Prüfergebnisse](https://github.com/Windwanderer74/novaspace-connector/blob/1cee96f08c726316b14f3e09181d9034804689fa/components/online/connector/TEST_RESULTS.json).

## 1.36.0 – 29. Oktober 2026 (öffentlicher Beta-Quellstand)

- Der Online-Connector enthält die Weboberfläche, MCP- und OAuth-Adapter,
  Nextcloud-Anbindungen, Browser-Quellen sowie Bau- und Testhilfen.
- **Bei der Nutzung des Quellpakets** beachten, dass Installationsadressen und persönliche
  Verweise für die öffentliche Fassung durch Beispiele ersetzt wurden.
  Das Quellpaket ist kein byteidentischer Export einer laufenden Installation
  und kein direkt auszurollendes Update. Für einen eigenen Testbetrieb den
  dokumentierten Bauweg und die Vertrauensgrenze der Anmeldung beachten.

Belegt durch den [historischen Paketstand im Komponenten-README](https://github.com/Windwanderer74/novaspace-connector/blob/23c15772560accc7676e6ae868cac2bab16c99ee/components/online/connector/README.md), die
[Bauanleitung](https://github.com/Windwanderer74/novaspace-connector/blob/23c15772560accc7676e6ae868cac2bab16c99ee/components/online/connector/BUILD.md) und die
[Dateiherkunft](https://github.com/Windwanderer74/novaspace-connector/blob/23c15772560accc7676e6ae868cac2bab16c99ee/components/online/connector/SOURCE_PROVENANCE.json).

Die [Schnittstellenreferenz](docs/online-connector-interface.md) gilt für 1.37.0.

## Historische öffentliche Quellstände

Die Links zeigen auf die Commits, in denen der jeweilige öffentliche
Quellstand des Online-Connectors bereitgestellt wurde. Die Versionsnummern
sind im Komponentenmanifest und in der Sperrdatei am jeweiligen Commit
nachprüfbar. Die Zuordnung belegt weder einen Git-Tag noch eine
Veröffentlichung als GitHub Release oder ein Live-Deployment.

| Version | Öffentlicher Quell-Commit |
| --- | --- |
| `1.31.1` | [`488e7d8`](https://github.com/Windwanderer74/novaspace-connector/commit/488e7d813d037896e9be868cf53ec46e688ecdc3) |
| `1.35.0` | [`04cf234`](https://github.com/Windwanderer74/novaspace-connector/commit/04cf234fcf73284fb89ea81760b748f846e24557) |
| `1.35.1` | [`041cc7c`](https://github.com/Windwanderer74/novaspace-connector/commit/041cc7c11388b348e49600636376b12aeb2d089e) |
| `1.36.0` | [`23c1577`](https://github.com/Windwanderer74/novaspace-connector/commit/23c15772560accc7676e6ae868cac2bab16c99ee) |
| `1.37.0` | [`1cee96f`](https://github.com/Windwanderer74/novaspace-connector/commit/1cee96f08c726316b14f3e09181d9034804689fa) |
