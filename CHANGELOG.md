# NovaSpace Online Connector – Versionshinweise

Diese Datei dokumentiert die öffentlichen Quellstände unter
[`components/online/connector/`](components/online/connector/). Sie gilt nicht
für das separate MCP-Pilotpaket und die übrigen Komponenten des Repositorys.
Die Versionsangaben sind Quellstände, keine Ankündigung eines Live-Deployments.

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

Belegt durch den [Versionsstand im Komponenten-README](components/online/connector/README.md),
[Aufbau und Prüfgrenzen](components/online/connector/BUILD.md) und
[datierte Prüfergebnisse](components/online/connector/TEST_RESULTS.json).

## 1.36.0 – 29. Oktober 2026 (öffentlicher Beta-Quellstand)

- Der Online-Connector enthält die Weboberfläche, MCP- und OAuth-Adapter,
  Nextcloud-Anbindungen, Browser-Quellen sowie Bau- und Testhilfen.
- **Bei der Nutzung des Quellpakets** beachten, dass Installationsadressen und persönliche
  Verweise für die öffentliche Fassung durch Beispiele ersetzt wurden.
  Das Quellpaket ist kein byteidentischer Export einer laufenden Installation
  und kein direkt auszurollendes Update. Für einen eigenen Testbetrieb den
  dokumentierten Bauweg und die Vertrauensgrenze der Anmeldung beachten.

Belegt durch den [historischen Paketstand im Komponenten-README](components/online/connector/README.md), die
[Bauanleitung](components/online/connector/BUILD.md) und die
[Dateiherkunft](components/online/connector/SOURCE_PROVENANCE.json).

Die [Schnittstellenreferenz](docs/online-connector-interface.md) gilt für 1.37.0.
