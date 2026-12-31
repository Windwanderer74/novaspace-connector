# Welche Quellen gehören zu welchem Paket?

## Veröffentlichte Ausgaben · 31. Dezember 2026

Die Release-Tags und die jeweils mitgelieferten Quellen beschreiben die veröffentlichten Ausgaben. Der Hauptzweig enthält teilweise ältere Quellstände; dessen Manifeste werden hier nicht auf neuere Versionsnummern umetikettiert.

| Produkt | Aktuell veröffentlichte Quellen / Paket |
| --- | --- |
| Eigene Nextcloud · LM Studio | [0.3.0 R4](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.3.0) · [Quellstand und Anleitung](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-nextcloud-v0.3.0/packaging/lmstudio-nextcloud/README.md) <!-- ns-current: lm-nextcloud --> |
| Persönlicher NovaSpace-Zugang | [0.3.0 R4](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-novaspace-v0.3.0) · [Quellstand](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md); persönliche Installation über NovaSpace <!-- ns-current: lm-konto --> |
| Universal Local Connector | [0.3.0-beta.1](ulc.md), separate Server-App erforderlich <!-- ns-current: ulc --> |
| Nextcloud-Steuer-App | [0.8.0-beta.4](steuer-app-0.8.0-beta.4.md), öffentliche Beta für getrennte Testinstanzen <!-- ns-current: steuer-app --> |
| Windows All-in-One | [0.11.16-beta.5](https://github.com/Windwanderer74/novaspace-connector/releases/tag/aio-v0.11.16-beta.5), Quellcode im Windows-ZIP <!-- ns-current: aio-windows --> |

**Server-App Beta.4:** Das eigenständige öffentliche General-Archiv (91 Dateien) ist im nativen Upgrade von Beta.3 auf Nextcloud 35.0.4.3 geprüft. Die produktive Hosting-Fassung (81 Dateien) ist separat aktualisiert und verifiziert; sie enthält instanzspezifische Erweiterungen, die nicht Teil dieses Archivs sind. ULC benötigt weiterhin Beta.3. Windows bleibt bei Beta 5.

## Online-Betrieb · 31. Dezember 2026

**Online-Betrieb 1.38.5:** Zusätzlich zur Absatzkorrektur unterstützt K489 den Entwurfsweg von Nextcloud Mail 6 in der geprüften IMAP-Konfiguration. Der öffentliche Hauptzweig bleibt auf der Quellbasis 1.37.6-rc.1; kein neues Quellarchiv und kein vollständiges Abbild des laufenden Dienstes. [Prüfbericht](updates/online-mail-k489.md) <!-- ns-online-live -->

## Historischer Quell- und Funktionsvergleich

**26. Dezember 2026** · Der folgende Ausgangsvergleich bezieht sich auf den damaligen Quellstand und die damaligen Pakete. Spätere Nachträge sind jeweils datiert. [Aktuelle Installationswege](../ROADMAP.md#was-ist-verfügbar)

| Bestandteil | Quelle und Abgrenzung |
| --- | --- |
| [Online Connector](../components/online/connector/README.md) | [rc.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.1) und [rc.2](https://github.com/Windwanderer74/novaspace-connector/releases/tag/online-v1.37.6-rc.2) sind datierte Quellarchive. Für den damaligen Betrieb gilt der [Praxistest](updates/wave2-live-evidence.md). |
| [NovaSpace-Konto in LM Studio · Windows](../components/local/lmstudio/connector/README.md) | Plugin 0.1.38 als Quellstand mit deutschen und englischen Hilfen. Die persönliche Einrichtung mit Kern 1.37.3-local.2 erfolgt über das NovaSpace-Portal. Der Portalstand kann abweichen. |
| [Frühere persönliche LM-Studio-Quellen](../components/local/lmstudio/README.md) | Der lokale Kern und die Themenauswahl haben eigene Manifeste. Die folgenden Berichte über ältere persönliche Installationen behalten ihren jeweiligen Versionsstand. |
| [Plugin 0.2.0 für die eigene Nextcloud](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.2.0) | Das [ZIP](../downloads/NovaSpace-LMStudio-Nextcloud-0.2.0.zip?raw=true) enthält `Plugin/`, `Quellen/`, die Anleitungen auf Deutsch und Englisch sowie den [Prüfbericht](../packaging/lmstudio-nextcloud/PRUEFUNG.md). Die [Bauanleitung](../packaging/lmstudio-nextcloud/README.md) beschreibt die Übernahme des MCP-Kerns aus `1.38.0-pilot.18.1`. Das [Vorgängerpaket 0.1.0](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.1.0) bleibt verfügbar. |
| [Steuer-App 0.6.3](steuer-app-0.6.3.md) | Das Downloadarchiv stimmt mit der App in [pilot.18.1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/mcp-1.38.0-pilot.18.1) überein. Das Paketprogramm unter `components/nextcloud/platform` baut einen anderen Entwicklungsstand. |
| [Steuer-App 0.6.6-rc.3](steuer-app-0.6.6-rc.3.md) | [App und vollständiger Quellstand](../downloads/novaspace-platform-app-0.6.6-rc.3.tar.gz?raw=true) für eine separate Testinstanz. Der eingebaute Prompteditor nutzt acht Vorlagen. Der Portal-Editor und die persönlichen Verbindungen auf novaspace.info sind davon unabhängig. |

## Welche Werkzeuge unterscheiden sich?

Der [Katalog im Hauptzweig](../components/nextcloud/platform/app/appinfo/connector-functions.json) enthält 214 Namen, das App-Archiv 0.6.3 und die gleichlautende Katalogdatei im Plugin-ZIP enthalten je 209. Von diesen Namen stimmen 203 überein.

- **Nur im Hauptzweig dieses Vergleichs** stehen `forms_list`, `forms_list_submissions`, `forms_read_submission`, `bookmarks_search`, `mail_create_draft` und sechs GitHub-Funktionen.
- **Nur in der Auslieferung für die eigene Nextcloud** stehen in diesem Vergleich `files_rag` und fünf Funktionen der Gruppe `mindmap_relocation_*`.

Für eine Übernahme müssen die gewünschten Funktionen einzeln mit den zugehörigen Rechten und ihrem Verhalten nach Entzug geprüft werden. Der Austausch des gesamten Katalogs würde sechs vorhandene Einträge verdrängen. Die Zahlen beschreiben Katalogeinträge. Die [englische Übersicht](../packaging/lmstudio-nextcloud/TOOLS.en.md) beschreibt die 207 Werkzeuge, die das Plugin 0.2.0 je nach Einstellungen anbieten kann. Welche Werkzeuge ein Konto nutzen kann, hängt von der Verbindung und den Freigaben ab.

## Frühere Quellstände und Nachweise

## Persönlicher Lesepilot abgeschlossen · 25. November 2026

Der [aktualisierte Prüfbericht zum Prompt-Assistenten](updates/prompt-assistent-2026-11-25.md) dokumentiert das eingebaute und persönlich verwendete **Profil 0.1.3** mit dem persönlichen **LM-Studio-Connector 0.1.31**. Im abschließenden einzelnen Projekt-Leseauftrag wurden Suche, Mindmap und aktuelle Deckkarte ohne nachgeschobene Kartenaufforderung aufgerufen. Die wesentlichen Angaben stimmen mit der Referenz überein; Formulierungs- und Quellenpfadgrenzen sind festgehalten. Die erste Erprobung und die begrenzte Editor-Nachführung sind mit Auswertung abgeschlossen.

Diese Veröffentlichung aktualisiert vier Dokumentationsdateien. Sie liefert kein neues öffentliches Programmquell- oder Installationspaket aus. Die folgenden Quell-, Komponenten- und Downloadstände behalten ihren jeweils bezeichneten Versions- und Prüfumfang. Der persönliche erfolgreiche Lesepilot ist keine heutige Geräteprüfung oder allgemeine Freigabe aller Modell-, Schreib- und Clientabläufe.

--- Historische Zwischenstände und Quellveröffentlichungen ---

## Dokumentationsfortschreibung 25. November 2026

Der [Fortschrittsbericht zum Prompt-Assistenten](updates/prompt-assistent-2026-11-25.md) dokumentiert die eingebaute erste Stufe, Profil **0.1.1**, den persönlichen LM-Studio-Connector **0.1.30** und die bestätigten Bedienungs- und Leseproben. Der begleitete Mindmap-/Deck-Versuch bestand aus zwei Nachrichten; die eigenständige vollständige Modellbearbeitung bleibt offen.

Diese Fortschreibung veröffentlicht Dokumentation. Die bereits hier angebotenen Programmquellen, Komponentenmanifeste, Prüfsummen und Downloads behalten ihre jeweils angegebenen Versionsstände. Ein zusammengeführtes öffentliches Quell- oder Erstinstallationspaket des heutigen Betriebsstands ist damit nicht veröffentlicht.

---

## Quellfortschreibung 31. Oktober 2026

Native Plattform-App **0.6.0** mit Branding, alphabetischen Funktionsnamen und automatischem Speichern ist als aufbereitete AGPL-Quelle nachgeführt. App-/Quellpakete, Dateinachweise und **3/3** Autosave-Live-Testbericht sind verknüpft. Online-Rechteauswertung bleibt **1.37.0**. [Veröffentlichung](updates/platform-0.6.0.md). Persönliche Quelle und frühere Integrationsberichte behalten ihre datierten Stände.

--- Historischer Stand bis30. Oktober ---

## Gemeinsame Schlussabnahme · 30. Oktober 2026

**Paket 1 ist mit 32/32 Bedingungen abgeschlossen.** Nach der erfolgreichen
Windows-Fortsetzung mit Abschlusscode 0 hat der Projektverantwortliche die neue
Oberfläche persönlich angesehen, sich zufrieden erklärt und den Abschluss
ausdrücklich freigegeben. A01, A02 und Z01 sind erfüllt.

Bestätigter persönlicher Stand: **1.36.3-local.1 / NovaSpace Connector 0.1.26**,
Eintrag **novaspace/connector**. Programm-/SDK-Dateien stimmen überein;
alle 17 Einstellungen wurden umgestellt und bytegenau zurückgelesen. Kern und
MCP-Einträge bleiben erhalten, Vorgänger und Rückweg sind in derselben Sicherung
aufbewahrt. Die beiden vom lokalen Installationsprozess angepassten npm-Lockdateien
wurden gezielt als Metadaten behandelt. Die Installationsfehler sind aufgeklärt
und durch den tatsächlichen erfolgreichen Abschluss überholt.

Die aktuelle Oberfläche mit Arbeit / Kommunikation / Verwaltung und beiden
erweiterten Werkzeugfeldern ist akzeptiert. Für das nächste Update ist der
Gestaltungswunsch nach echten Überschriften und Trennlinien mit den Tools darunter
aufgenommen; die technische Unterstützung wird dann geprüft.
Er ist keine offene Bedingung der jetzigen Abnahme.

Die dokumentierten Beta-, Modell-, Rechte-, Kalenderrollen-/Serien- und
Rückweggrenzen gelten weiter. Neue Nutzer, weitere Clients, Pakete 2/3 und OCR/RAG
sind damit nicht pauschal abgenommen. Der öffentliche Programmquellausschnitt
behält seinen gesonderten datierten Stand. Es wurde keine neue Softwareversion
oder allgemeine Funktions-/Laufzeitserie für diesen Abschluss erzeugt.

--- Historischer Vorbereitungs- und Prüfstand vor der Schlussabnahme ---

## Aktuelle Fortschreibung · 30. Oktober 2026

NovaSpace Connector **0.1.26** ist als persönliches Updatepaket vorbereitet und geprüft.
Die neue persönliche Kernquelle **1.36.3-local.1** und Pluginquelle **0.1.26** sind gesichert;
der öffentliche Programmquellstand bleibt auf dem bisherigen datierten Ausschnitt.
Paket 1 **31/32**, A01/A02 abgeschlossen, Z01 offen. Windows-Einbau und Sichtprüfung
des neuen Plugins sind noch nicht belegt. [Umfang und Prüfungen](updates/0.1.26.md).

--- Historische datierte Grundlagen ---

# Quellstand 1.36.0 · Fortschreibung 29. Oktober 2026

## Fortschreibung 29. Oktober 2026

Die Themenauswahl **0.1.19** ist mit Quellen, Prüfbericht und erfolgreicher
persönlicher Quellenbindungsprobe nachgeführt. [Update](updates/0.1.19.md).

Aktuell veröffentlicht: Online-Connector **1.36.0**, persönlicher Kern
**1.36.0-local.1**, Themenauswahl **0.1.19** sowie native Plattformquellen mit
Hilfe **0.4.0-ui.9** und Scope-Korrektur **0.4.0-scope.1**. Die Projekt-App bleibt
bei **0.2.13**. Herkunft und Bereinigung stehen in den jeweiligen Komponentenmanifesten.

Paket 1 steht bei **29/32**; offen sind **A01, A02 und Z01**. Die nachfolgenden
älteren Bestandsaufnahmen behalten ihren historischen Geltungsbereich.
[Aktueller Änderungs- und Belegstand](updates/1.36.0.md).


--- Historischer Stand 1.35.1 ---

Online 1.35.1, persönlicher Kern1.35.1-local.1/Themen0.1.13 und native Projekte0.2.13 mit Browserworkflow1.6.2 sind als zusammengehörige aufbereitete AGPL-Quellen nachgeführt. Andere native Komponenten behalten ihren gesonderten historischen Stand.

[Update1.35.1](updates/1.35.1.md) beschreibt den abgeschlossenen begrenzten Projekt-Betablock, den technischen Notizabgleich, Einbau und offene Grenzen. Quellprüfungen und praktische Client-/Nutzerrückmeldungen bleiben getrennt ausgewiesen. Der vollständige Paketabschluss steht noch aus; Paket 1 jetzt22/32.

Die aktuelle dateigenaue Herkunft und alle Manifest-/Prüfberichtshashes stehen in [PUBLICATION_1_35_1.json](PUBLICATION_1_35_1.json). Die vollständigen früheren Nachweise bleiben unten und im Vorgängermanifest erhalten.

--- Historischer Stand 1.35.0 ---

# Quellstand1.35 · Fortschreibung27. Oktober2026

Online 1.35.0, persönlich1.35.0-local.1/Themen0.1.12 und native Projekte0.2.12 sind als aufbereitete eigene AGPL-Quellen aufgenommen. Der genaue Umfang, Eingangs- und Veröffentlichungshashes stehen in den Komponenten-SOURCE_PROVENANCE.json-Dateien. Beispiele ersetzen Betriebsadressen; private Betriebsberichte, Zugangsdaten, erzeugte Bündel und vollständige private Historie gehören nicht zu dieser Quellveröffentlichung.

[Update1.35](updates/1.35.0.md) beschreibt den bestätigten Einbau, die lesende API und den persönlichen LM-Studio-Lesetest. Eine erste gemeinsame Projektanlage im persönlichen Anschluss wurde erfolgreich zurückgemeldet. Diese begrenzte Pilotabnahme beruht auf der Ergebnisrückmeldung des Clients; weitere Inhalts- und Wiederaufnahmeprüfungen bleiben offen. Komponentenberichte beschreiben weiterhin ihre zum Veröffentlichungszeitpunkt ausgeführten isolierten Quellprüfungen und übernehmen diese praktische Rückmeldung nicht als neuen Quelltest.

Der ältere öffentliche Plattform-/GitHub-Brücken-Snapshot wird hier nicht stillschweigend als aktueller Betriebsquellstand ausgegeben. Sein eigener bisheriger Integrationsnachweis bleibt auf die dort dokumentierten Versionen begrenzt. Der persönliche DPAPI-Wrapper und ein unabhängiger Erstinstallationsweg bleiben gesonderte Arbeit; der vorhandene Herkunftsnachtrag gilt weiterhin.

---

## Historische Quellaufnahmen bis25. Oktober2026

Die folgenden unveränderten Angaben beschreiben frühere Snapshots und deren damalige Grenzen. Für den oben genannten aktuellen Umfang sind die neuen Komponentenberichte maßgeblich.

# Quellaufnahme und Veröffentlichungsstand

Stand: **24. Oktober 2026**. Führende Arbeit: [Aufgabe #4](https://github.com/Windwanderer74/novaspace-connector/issues/4).

## Aktueller Betrieb und veröffentlichte Quellen

Im bestehenden Arbeitsumfeld sind inzwischen Online **1.32.0**, persönlicher Kern **1.32.0-local.1**, Themenauswahl **0.1.11** und native Apphilfe/Policy **0.4.0-ui.8** eingebaut. Der Windows-Installer endete mit Abschlusscode 0; Neustart und sichtbare Konnektoren sind vom Nutzer bestätigt. Der Modell-Funktionstest und die vollständige Bedienungsabnahme stehen noch aus.

Diese Statusfortschreibung aktualisiert die unten beschriebenen Quellpakete nicht. Deren öffentliche Snapshots bleiben Online **1.31.1** und persönlich **1.31.0-local.1 / Themen 0.1.10**. Passende bereinigte 1.32-Quellen und ein öffentliches Downloadpaket sind noch gesondert nachzuführen. [Datierter Einbau- und Prüfstand](updates/1.32.0.md).

Die folgenden Abschnitte dokumentieren die bisherigen Quellaufnahmen und die damaligen Prüfgrenzen. Aussagen über einen damals nicht vorgenommenen Einbau beziehen sich auf diese historischen Quelllieferungen.

## Erhaltener Ausgangsstand

Der aufgenommene Quellbestand enthält 461 versionierte Dateien und 93 erreichbare Commits bis `ca1fb50642c0b3cab7c5f9d898e36fba7befdf38`. Der Arbeitsbaum war bei der Aufnahme unverändert. Dieser Checkpoint entspricht dem getrennten Online-Lieferstand **1.31.1**.

Der damalige vorbereitete Entwicklungsstand **1.32** bleibt im erhaltenen Checkpoint `c7fe8522131d72cf057586888dc28682096895aa` getrennt. Er ist ein historischer Vorbereitungsstand und kein Nachweis für die inzwischen aktualisierte Installation oder die noch ausstehende Gesamtabnahme.

Das öffentliche Repository erhält ausgewählte, geprüfte Quellstände mit Herkunftsnachweis. Die vollständige bisherige Historie wird erst nach einer eigenständigen Veröffentlichungsprüfung übernommen. Interne Installationskonfigurationen und generierte Betriebspakete werden nicht ungeprüft als allgemeine App-Pakete ausgegeben.

## Komponentenaufnahme

| Bereich im vorhandenen Quellbestand | Bisheriger Befund | Veröffentlichung / nächster Schritt |
|---|---|---|
| Native GitHub-Brücke 0.1.0 (historisch) | Drei PHP-Klassen und ein Kerntest für den früheren Deck-Abgleich | [Archivierter Quellstand mit Lizenz und Herkunft](https://github.com/Windwanderer74/novaspace-connector/blob/35dc6d96eff7b54cbabfcc90f89efa84973f39f6/components/nextcloud/github-bridge/README.md). Das separate Modul wurde mit [#7](https://github.com/Windwanderer74/novaspace-connector/pull/7) entfernt. |
| Native Plattform-App 0.6.0 | [App-Quellbaum](../components/nextcloud/platform/README.md) mit Autosave, Einzelrechten, GitHub-Brücke, AGPL-Zuordnung, inaktiver Beispielkonfiguration und reproduzierbarer Paketierung | Bestandsupdate 0.5.0→0.6.0 und gezielte Live-Abnahme 3/3 bestätigt; frühere frische Serverprüfungen behalten ihre ursprünglichen Versionsstände. |
| Weitere native Nextcloud-Erweiterungen | Weitere App-/Integrationsstände und vorbereitete Quellen im Bestand | Als eigene Komponenten mit vollständiger Herkunft, Lizenz, Abhängigkeiten und Einbaugrenzen prüfen |
| Browser-/Nextcloud-Integration | Direkte Nutzung von `@nextcloud/files`; tatsächlicher Browser-Aufbau erfasst 17 Fremdpakete und 14 eigene Quellen | Bearbeitbare Quellen und benötigte JSLoader-Grundlage im [Online-Quellpaket](../components/online/connector/README.md); Bundle-Aufbau geprüft, keine generierten Bündel im Quellarchiv |
| Online-Connector und gemeinsame Bibliotheken | Bereinigter Snapshot aus Betriebscheckpoint 1.31.1, einschließlich Anwendung, MCP/OAuth, Worker und gemeinsamer Kerne | Als zusammengehöriger eigener Nextcloud-Teil unter AGPL-3.0-or-later veröffentlicht; dateigenaue Herkunft, inaktive Konfiguration, Bauanleitung und Fremdhinweise liegen bei; unabhängige kommerzielle Abtrennung nicht behauptet |
| Persönlicher LM-Studio-Anschluss und Themenauswahl | Original-ZIP 1.31.0-local.1 vollständig gehasht, drei Manifeste mit 1750/124/1615 Einträgen geprüft; dokumentierter Windows-Einbau von Kern 1.31.0-local.1/Themen 0.1.10 | [Bereinigtes Quellpaket](../components/local/lmstudio/README.md) mit 200 Dateien, Lizenz, Herkunft, gesperrten Installationsaufrufen, Lockfiles und Bauanleitung veröffentlicht; älterer externer DPAPI-Startweg bleibt gesonderte offene Voraussetzung |
| Installer, Tests, Vorlagen und Betriebsdateien | Mischung aus Quellmaterial, generierten Bündeln, Prüfhilfen und installationsbezogener Konfiguration | Für jedes Auslieferungspaket benötigte Quellen auswählen, sichere Beispiele erstellen und Herkunft/Lizenzen erhalten |

Die veröffentlichten Snapshots haben dateigenaue Herkunfts- und Lizenzzuordnungen. Die vollständige bisherige Git-Historie, weitere native Apps und der ältere externe lokale DPAPI-Startweg sind damit nicht vollständig aufgearbeitet. Ein allgemein installierbares Gesamtprodukt ist noch nicht abgeschlossen.

## Abhängigkeiten

Das vorhandene Lockfile unterscheidet unter anderem MIT-, Apache-2.0-, MPL-2.0-, GPL-/LGPL- und AGPL-Einträge. Ein Eintrag allein beweist noch nicht, dass ein Paket im jeweiligen Auslieferungsweg enthalten ist. Build-Werkzeuge, Browser-Bündel, Server-Betrieb und native App werden deshalb getrennt geprüft.

Für die Browser-Integration ist `@nextcloud/files` als **AGPL-3.0-or-later** erfasst; `ical.js` ist als **MPL-2.0** erfasst. Vor weiteren Paketen müssen die tatsächlich mitgelieferten Dateien, ihre Änderungen und erforderlichen Hinweise zugeordnet werden. Für das erste PHP-Quellmodul werden keine dieser JavaScript-Abhängigkeiten gebündelt.

## Online-Quelllieferung 1.31.1

Das [Online-Quellpaket](../components/online/connector/README.md) übernimmt 214 ausgewählte Quelldateien aus dem erhaltenen Betriebscheckpoint. Zusätzliche Dateien liefern Lizenz, sichere Konfiguration, Bauanleitung, Herkunft und Prüfergebnisse. Aktive Installationsadressen, persönliche Verweise und Hosting-Identität werden nicht übernommen. Die historische Pflege von Tabellen-/PDF-Brücken ist als installationsgebundener Code enthalten; acht unmittelbar angebotene PHP-Programme stoppen zusätzlich vor Bootstrap und Passwortabfrage. Zwei Installer-Vorlagen enthalten bewusst noch Ersetzungsmarker und sind keine eigenständig ausführbaren PHP-Dateien.

Der gesperrte Abhängigkeitsstand installiert erfolgreich. Worker und Browser-Erweiterung lassen sich bauen. **503/503 isolierte JavaScript-Prüfungen**, **2/2 Prüfungen der gebauten Ausgabe**, **16/16 Python-Prüfungen**, **20 PHP-Syntaxprüfungen** und die Sperre aller **8** historischen CLI-Programme sind erfolgreich. Zwei historische Tests wurden an die bereits bestehende Implementierung angepasst: 158 Werkzeuge anstelle von 152, Version 1.31.1 anstelle von 1.21.1 und vorhandenes Papierkorb-Löschen. Die Anwendung wurde dafür nicht geändert. [TEST_RESULTS.json](../components/online/connector/TEST_RESULTS.json) benennt die genauen Grenzen.

Die Quellfassung ist wegen der dokumentierten Bereinigung kein byteidentisches Produktionsarchiv. Sie enthält keine produktiven Zugangsdaten, keinen Git-Historienimport und keinen fertig eingerichteten unabhängigen Login-Host. Die bestehende Hosting-Anmeldung und feste Pilot-/Kontogrenzen sind in BUILD.md und LEGACY_OPS.md beschrieben. Es wurde keine laufende Installation aktualisiert und die vorbereitete Version 1.32 nicht ausgeliefert. Der persönliche LM-Studio-Lieferstand ist inzwischen im folgenden Abschnitt als eigener Quellsnapshot zusammengeführt; sein älterer externer DPAPI-Startweg, erfolgreiche externe Zusatz-App-Abläufe, native Updates und der begrenzte GitHub-Pilot bleiben eigene Abnahmen.

## Persönliche Quelllieferung 1.31.0-local.1 / Themen 0.1.10

Ausgangspunkt ist das erhaltene Original-ZIP `NovaSpace-Connector-LMStudio-1.31.0-local.1.zip`, SHA256 `9375e7bc1f7189bc3f624f6308ec3bff03de9fc850577704e2b7dab5c7b2a7db`, 4.927.405 Byte, 1.751 Dateien. Der Archivhash und alle drei enthaltenen Manifeste wurden vollständig geprüft. Die vom Nutzer bereitgestellte Windows-Ausgabe bestätigt den ursprünglichen Einbau mit Abschlusscode 0. Die ältere Aussage im Paket, der Einbau sei noch nicht bestätigt, beschreibt den damaligen Vorbereitungsstand und wird nicht als aktueller Befund übernommen.

142 ausgewählte ursprüngliche Dateien sind dateigenau zugeordnet. Mit ergänzten Bauhilfen, Lockfiles, Beispielen, Lizenz-/Fremdunterlagen und Prüfberichten umfasst das reproduzierbare öffentliche Quellarchiv 200 Dateien. 83 von 84 gemeinsamen Bibliotheksdateien stimmen bytegenau mit dem aufgezeichneten Online-Checkpoint 1.31.0 überein; die einzige ursprüngliche Adapteränderung ist die optionale Serverinjektion in `mcp.ts`. Der lokale Katalog bleibt 130, die Themenauswahl 129. Die Online-1.31.1-GitHub-Brücke und vorbereitete 1.32-Funktionen werden nicht übernommen.

Beide Quellkomponenten bauen erfolgreich. **21 lokale JavaScript-, 20 Themen-/SDK- und 16 Python-Prüfungen** bestehen, einschließlich aller 16.384 Themenkombinationen, realer SDK-Konfigurationsprüfung und echter lokaler MCP-Kindprozesse mit synthetischen Netzwerkantworten. Die Standardsperren aller drei historischen Installer stoppen vor Konfigurations- und Zugangsdatenzugriff. Der Kern verwendet 39 gesperrte Abhängigkeitseinträge mit unveränderten ursprünglichen Versionen/Paketquellen/Integritätswerten; die Themen verwenden 55 Einträge aus dem ursprünglichen Entwicklungs-Lockfile. Alle 13 ursprünglich vendorten SDK-Laufzeitversionen stimmen überein. [Prüfbericht](../components/local/lmstudio/TEST_RESULTS.json).

Der ältere Windows-DPAPI-Startweg aus `nextcloud-mcp-connector` 0.1.13 ist eine tatsächlich im Startcode geprüfte externe Voraussetzung. Die Python-Grundlage ist inzwischen am dokumentierten Installationscommit ef6c481db897e1409b9e83dc0602ccbb3f73cf6b mit Version 0.1.13, AGPL-3.0-or-later, Einstieg und Upstream-Lockfile nachgewiesen; der [datierte Herkunftsnachtrag](LEGACY_STARTUP_SOURCE.md) ergänzt den unveränderten Snapshot. Offen bleiben der genaue persönliche Wrapper-Quellcode und die tatsächlich installierte Windows-Paketinventur; das Upstream-Lockfile ist dafür kein Ersatz. Persönliche geschützte Zugangsdaten wurden nicht gelesen oder kopiert. Deshalb wird kein unabhängiger Erstinstaller und keine frische Windows-/Modellabnahme behauptet. Zwei historische Kerninstaller-Testdateien mit früheren kompilierten Binärfixtures sind ausgeschlossen; ihre ursprüngliche Abnahme wird nicht als neu ausgeführt ausgegeben. Die originale Library-ZIP und die laufende Installation bleiben unverändert. Nächste offene Quellgrenze ist der ältere DPAPI-Startweg; weitere native Komponenten, Historienprüfung, Updates und GitHub-Pilot bleiben eigene Schritte.

## Nativer Quellabgleich und Neuinstallation

Das native [App-Quellpaket](../components/nextcloud/platform/README.md) führt die benötigten Klassen und GitHub-Einbauänderungen nun zusammen. Eigener AGPL-Lizenztext, erhaltene Fremdhinweise, inaktive Beispielkonfiguration, Entwicklungsprüfungen und reproduzierbare Quell-/App-Archive sind enthalten.

Der anschließend bereitgestellte lesende SSH-Nachweis enthält die vollständigen Metadaten und SHA-256-Hashes aller 26 gemeldeten App-Dateien. Sämtliche Hashes stimmen mit dem rekonstruierten Betriebsstand überein; es fehlen keine erwarteten Dateien und es gibt keine zusätzlichen gemeldeten Dateien. Die frühere `info.xml`-Abweichung betrifft ausschließlich `max-version="35"` anstelle von `34`. Das Quellpaket übernimmt die belegte XML-Datei bytegenau. [DEPLOYED_SOURCE_CHECK.json](../components/nextcloud/platform/DEPLOYED_SOURCE_CHECK.json) hält die Herkunft des vom Nutzer bereitgestellten Nachweises und die Grenzen des Vergleichs fest. Dieser Dateiabgleich ist ein eigener Nachweis; die anschließend ausgeführten nativen Neuinstallationen sind in [INTEGRATION_RESULTS.json](../components/nextcloud/platform/INTEGRATION_RESULTS.json) dokumentiert.

Zwei vollständige frische Nextcloud-Installationen (34.0.4 und 35.0.0) wurden anschließend mit PHP 8.3.6 und MariaDB 10.11.14 ausgeführt. Beide bestehen jeweils 36 native Prüfungen einschließlich echter Migrationen, Anmeldung, HTTP/CSRF, Freigabe/Widerruf und Webserver-Neustart. Die abgesicherte Abwesenheit der optionalen GitHub-/Inventory-Apps wurde geprüft; erfolgreiche externe App-Operationen und ein Update einer bestehenden Installation bleiben getrennte Abnahmen. Andere Laufzeitkombinationen werden damit nicht pauschal freigegeben. Bis dahin ist das Quellpaket kein freigegebenes Produktionsupdate und kein App-Store-Release. Die weitere Connector-Quellübernahme bleibt als eigener Arbeitsumfang offen.
