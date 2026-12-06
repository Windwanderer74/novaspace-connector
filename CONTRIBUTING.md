# Am NovaSpace Online Connector mitwirken

Diese Anleitung gilt für den **Online-Connector** unter
[`components/online/connector/`](components/online/connector/). Andere
Komponenten und der separate MCP-Pilotdownload sind nicht erfasst.

[English quick start and reporting guide](docs/online-connector-quick-start.en.md). Englisch ist für Fehlermeldungen, Pull Requests und Kommentare zum Code willkommen.

## Quellcode, Rückmeldungen und Änderungen

- Der öffentliche Quellcode liegt auf [`main`](https://github.com/Windwanderer74/novaspace-connector/tree/main/components/online/connector).
  Das [Komponenten-README](components/online/connector/README.md) erklärt den
  Quellstand. Die [Bauanleitung](components/online/connector/BUILD.md) führt
  durch den lokalen Aufbau. [Versionshinweise und Freigaberegel](CHANGELOG.md)
  und [Schnittstellenreferenz](docs/online-connector-interface.md) helfen bei der
  Einordnung.
- Gewöhnliche Fehler und Verbesserungsideen gehören in
  [GitHub Issues](https://github.com/Windwanderer74/novaspace-connector/issues).
  Gib bei einem Fehler die Version, das erwartete und das beobachtete Verhalten
  an. Verwende Beispieldaten und entferne Zugangsdaten und personenbezogene
  Angaben. Mögliche Sicherheitslücken bitte nicht öffentlich melden. Dafür
  gilt der vertrauliche Weg in [SECURITY.md](SECURITY.md).
- Reiche Änderungen als Pull Request gegen `main` ein. Halte die Änderung
  überschaubar und beschreibe Ziel, Auswirkung und durchgeführte Prüfungen.
  Ein öffentlicher Entwurfs-Pull-Request kann für frühes Feedback sinnvoll sein,
  wenn der Inhalt zur Veröffentlichung geeignet ist.

## Welche Prüfungen gehören zum Beitrag?

- Ergänze bei wesentlichen neuen Funktionen und bei wesentlichen Änderungen
  am Verhalten passende automatisierte Tests unter
  [`components/online/connector/tests/`](components/online/connector/tests/).
  Bei Fehlerkorrekturen sollte ein Regressionstest das erwartete Verhalten
  absichern, wenn es sich sinnvoll ohne Live-Daten prüfen lässt.
- Benutze synthetische Eingaben oder Ersatzantworten statt echten Konten,
  Zugangsdaten oder Beständen. Führe die passenden Prüfungen aus der
  [Bauanleitung](components/online/connector/BUILD.md) aus. Nenne im Pull Request
  die ausgeführten Befehle und ihre Ergebnisse sowie Grenzen der Prüfung.
- Bei Änderungen an Schnittstellen oder sichtbarem Verhalten aktualisiere
  die zugehörige Dokumentation. Bei reinen Dokumentationsänderungen prüfe die
  betroffenen Links, Beispiele und Aussagen gegen den öffentlichen Quellstand.

Der [GitHub-Workflow](.github/workflows/novaspace-online-ci.yml) baut den
Online-Connector und prüft das fertige Build-Ergebnis bei den dafür erfassten
Änderungen. Er ersetzt weder die passenden fachlichen Tests noch eine
Produktivabnahme.

Vor größeren Produktionsveröffentlichungen den genauen Release-Kandidaten mit
der [statischen Prüfung](docs/online-connector-static-analysis.md) analysieren
und die Befunde vor der Freigabe sichten.
