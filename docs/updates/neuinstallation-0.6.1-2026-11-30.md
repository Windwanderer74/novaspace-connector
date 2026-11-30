# NovaSpace KI Connector 0.6.1 · Vorabdownload und Neuinstallationsprobe

**30. November 2026**

Das App-Archiv 0.6.1 steht als Vorabdownload für Betreiber einer eigenen Nextcloud bereit. Geprüft wurde das Archiv in einer frisch eingerichteten **Nextcloud 34.0.2** mit separatem Docker-Daemon. [App-Archiv herunterladen](../../downloads/novaspace-platform-app-0.6.1.tar.gz) · [SHA-256-Prüfsummen](../../downloads/SHA256SUMS.txt)

| Prüfung | Ergebnis |
| --- | --- |
| Installation | Steuer-App 0.6.1, AppAPI und HaRP wurden auf der neuen Instanz eingerichtet. Der separat gebaute Suchdienst lief als Linux/AMD64-Image. |
| OCR | Workflow OCR 1.34.1 und Backend 1.34.0 verarbeiteten einen neuen Scan über den regulären Cronlauf. „Gartenlaterne“ stand danach auf Seite 1 der gespeicherten PDF. |
| Ordnersuche | Eine neu bestätigte Gateway-Verbindung fand „Gartenlaterne“ auf Seite 1 und „Kupferfalter“ in einer separaten Textdatei. |
| Entzug der Freigabe | Beide Suchanfragen lieferten nach Aufhebung der Lesefreigabe HTTP 403. Die Prüfsummen beider Originaldateien wurden im Eigentümerkonto bestätigt. |

Die App stellt die Steuerung in Nextcloud bereit. Beim Einbau werden Gateway-Vertrauen, Dienstkonto und Ordnerfreigabe in der jeweiligen Instanz eingerichtet. Für den vollständigen Bezug über GitHub folgen das AMD64-Image in der GitHub Container Registry, der öffentliche Abruf per Digest und die Einbauanleitung mit den verifizierten Bezugspunkten. Die Neuinstallationsprobe nutzte ein lokal bereitgestelltes Image und einen Gateway-Prüfclient. [Frühere Abnahme mit separater MCP-Gegenprobe](rag-lokale-testcloud-2026-11-30.md)
