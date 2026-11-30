# Automatische OCR und freigegebene Ordnersuche in der lokalen Nextcloud

**30. November 2026**

Die lokale Funktionsabnahme für automatische Texterkennung, Ordnersuche und Freigabeentzug ist abgeschlossen. Getestet wurde auf einer separaten Nextcloud **34.0.2** in Docker unter Windows. Die Steuer-App lief als lokaler Kandidat **0.6.1**, der Suchdienst als lokal gebautes **Linux/AMD64-Image**.

## Was praktisch geprüft wurde

| Prüfung | Ergebnis |
| --- | --- |
| Automatische OCR nach Upload | Workflow OCR **1.34.1** und das OCR-Backend **1.34.0** liefen mit AppAPI und HaRP. Der reguläre Fünf-Minuten-Cron verarbeitete einen neuen PDF-Scan automatisch. Das gesuchte Wort „Gartenlaterne“ stand anschließend in der Textschicht auf Seite 1 der gespeicherten PDF. |
| Inhaltssuche im freigegebenen Ordner | In einer eigenen Ordnerprobe fand die registrierte Gateway-Verbindung „Gartenlaterne“ auf Seite 1 eines Scans und „Kupferfalter“ in einer Textdatei. |
| Entzug der Lesefreigabe | Nach dem Widerruf wies das Gateway beide Suchanfragen zurück. Das Eigentümerkonto konnte beide Originale weiterhin lesen. Ihre SHA-256-Prüfsummen stimmten mit den erwarteten Werten überein. |
| Gegenprobe über MCP | Ein separater lokaler MCP-Client suchte erneut nach beiden Wörtern über den zuvor verfügbaren Ordnerpfad. Beide Aufrufe meldeten den Pfad als nicht verfügbar. Für das Eigentümerkonto war der Ordner weiterhin vorhanden. |

Die OCR-Probe und die Ordnersuche verwendeten getrennte Prüffälle. Die Gegenprobe belegt die Suchsperre für den geprüften Ordner nach dem Entzug seiner Freigabe.

## Nächster Meilenstein

Für eine weitere Nextcloud werden die App-Quellen und der Suchdienst als Installationspaket und Container-Image zusammengestellt. Danach folgt eine Neuinstallation mit eigener AppAPI-/HaRP-Registrierung, eigenen Konten und einer eigenen Ordnerfreigabe. Der derzeitige öffentliche Download ist [App 0.6.0](../../downloads/novaspace-platform-app-0.6.0.tar.gz).
