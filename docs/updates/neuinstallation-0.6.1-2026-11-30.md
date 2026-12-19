# NovaSpace KI Connector 0.6.1 · Vorabdownload und Neuinstallationsprobe

**30. November 2026**

Das App-Archiv 0.6.1 steht als Vorabdownload für Betreiber einer eigenen Nextcloud bereit. Geprüft wurde das Archiv in einer frisch eingerichteten **Nextcloud 34.0.2** mit separatem Docker-Daemon. [App-Archiv herunterladen](../../downloads/novaspace-platform-app-0.6.1.tar.gz?raw=true) · [SHA-256-Prüfsummen](../../downloads/SHA256SUMS.txt)

| Prüfung | Ergebnis |
| --- | --- |
| Installation | Steuer-App 0.6.1, AppAPI und HaRP wurden auf der neuen Instanz eingerichtet. Der separat gebaute Suchdienst lief als Linux/AMD64-Image. |
| OCR | Workflow OCR 1.34.1 und Backend 1.34.0 verarbeiteten einen neuen Scan über den regulären Cronlauf. „Gartenlaterne“ stand danach auf Seite 1 der gespeicherten PDF. |
| Ordnersuche | Eine neu bestätigte Gateway-Verbindung fand „Gartenlaterne“ auf Seite 1 und „Kupferfalter“ in einer separaten Textdatei. |
| Entzug der Freigabe | Beide Suchanfragen lieferten nach Aufhebung der Lesefreigabe HTTP 403. Die Prüfsummen beider Originaldateien wurden im Eigentümerkonto bestätigt. |

Die App stellt die Steuerung in Nextcloud bereit. Beim Einbau werden Gateway-Vertrauen, Dienstkonto und Ordnerfreigabe in der jeweiligen Instanz eingerichtet. Der öffentliche GHCR-Abruf wurde ohne Anmeldung geprüft. Tag und Digest lieferten dasselbe AMD64-Manifest. Die Image-Konfiguration und alle zehn Layer (61.804.048 Byte) stimmten mit den SHA-256-Angaben des Manifests überein. [Einbauanleitung](../rag-einbau-0.6.1.md) · [Einbaupaket herunterladen](../../downloads/novaspace-rag-einbau-0.6.1.zip?raw=true) · [Container-Paket](https://github.com/users/Windwanderer74/packages/container/package/novaspace-rag)

`ghcr.io/windwanderer74/novaspace-rag@sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913`

 Die Neuinstallationsprobe nutzte ein lokal bereitgestelltes Image und einen Gateway-Prüfclient. [Frühere Abnahme mit separater MCP-Gegenprobe](rag-lokale-testcloud-2026-11-30.md)
