# Erstinstallation des NovaSpace MCP-Starters 1.38.0-rc.1

**1. Dezember 2026.** Auf einer frischen, isolierten Nextcloud 34.0.2 hat der GitHub-Download die erste Inhaltssuche und beide Widerrufsproben bestanden. Der lokale stdio-Client hat den ausgelieferten Starter mit Node.js 22.23.5 gestartet.

[Gemeinsame Einbauanleitung](../mcp-starter-1.38.0-rc.1.md) · [Getesteter Downloadstand](https://github.com/Windwanderer74/novaspace-connector/tree/25af5b449dc2eace07136c613a18becbe6c79991/downloads)

| Prüfschritt | Beobachtung |
| --- | --- |
| Bezug und Installation | ZIP und äußere Prüfsumme anonym von GitHub geladen. ZIP-SHA-256 `3157d3e52409bd33b046db8dd8c95939f6439ebfedac61492eec05c1b26f7993`. Innere Prüfsummen vollständig bestätigt. Mitgeliefertes App-Archiv in den freien App-Pfad entpackt, App 0.6.2 mit `occ` aktiviert. |
| Eigenes Gateway | Neues lokales Profil erzeugt, öffentlichen Schlüssel in das leere Vertrauensprofil eingetragen, persönliches Dienstkonto-App-Passwort über den interaktiven Prompt eingegeben. Der Eigentümer hat den Einrichtungslink in einer angemeldeten Chromium-Sitzung bestätigt. |
| Rechte | Bereich Dateien auf Lesen und die beiden Einzelrechte für KI-Suche und PDF-Originalabschnitt gespeichert. Nach Neuladen waren genau diese beiden Einzelrechte gewählt. `MCP_ERSTEINRICHTUNG_OK` und `MCP_GATEWAY_OK` bestätigten Kontobindung und Zugriff. |
| Ordner und Index | Prüf-PDF über WebDAV hochgeladen, über die Nextcloud-Freigabe-API eine persönliche Lesefreigabe (Rechtewert 1) angelegt. Der mitgelieferte Ordnerhelfer bestätigte Ordner 164 und Freigabe 1, band sie und meldete für den echten Index `completed`. |
| Erster Treffer | MCP-Initialisierung über stdio, Serverversion 1.38.0, Werkzeugliste ausschließlich `files_search`. Die Suche nach **Mondsichelgarten** fand **Ersttreffer.pdf, Datei 165, Seite 1**. Textstelle, Link zur eigenen Instanz und Dateikennung stimmten. Der SHA-256 des Treffers entsprach dem hochgeladenen Original. |
| Ordnerfreigabe entzogen | Nach Entzug von Freigabe 1 verweigerte derselbe laufende MCP-Prozess die identische Suche mit `isError` und Stufe `folder_metadata`. Der Dienstpfad lieferte WebDAV 404 und das Gateway `GATEWAY_TEST_WIDERRUF_OK HTTP 403`. Der Eigentümer konnte das Original weiterhin bytegleich herunterladen. |
| Verbindung widerrufen | Der Widerruf in der Browseroberfläche wurde als **Widerrufen** angezeigt. Die laufende MCP-Sitzung meldete `connection_unavailable`, der separate Statusaufruf wies das widerrufene Profil zurück. |

## Laufumgebung und Reichweite

Der Live-Lauf verwendete die originale Nextcloud 34.0.2 mit ihrer AppAPI, PHP 8.4.27, SQLite, Python 3.12 und zwei synthetische Nutzerkonten. Der RAG-Dienst lief aus dem per Digest verifizierten veröffentlichten Linux/AMD64-Image (Manifest `sha256:f5ffc693fa83377341addffbbe2481de19e8cd8acc4642c325e950b1dfac2913`). AppAPI registrierte ihn für diesen Lauf im manuellen Deploy-Modus. Index, AppAPI-Anfragen, Freigaben, Browser-Genehmigung und Treffer kamen von den laufenden Originalkomponenten. Der Test verwendete eine PDF mit eingebettetem Text.

Die ältere Neuinstallationsprobe deckt AppAPI/HaRP und die OCR eines Scans ab. Der gemeinsame P620-Lauf `DEMO57342_GESAMT_OK` belegt im dort geprüften Umfang Deck-Lesen und -Bearbeiten, Listenwechsel, die jeweiligen Rechtesperren, den PDF-Treffer auf Seite 1, den Entzug in derselben MCP-Sitzung und den Vergleich des wiederhergestellten Ausgangsbestands. `ZUGANG57342_BESTAND_OK` bleibt der übernommene Bestandsnachweis für das Demo-Prüfkonto. Diese früheren Läufe ergänzen die Erstinstallation. Der hier angebotene Starter stellt ausschließlich die Inhaltssuche bereit.

Die isolierten Einrichtungsproben mit simulierten OCS-Antworten liefen aus dem entpackten Paket für die beiden App-Archive 0.6.1 und 0.6.2 erfolgreich. Die getrennte stdio-Fixture bestätigte Werkzeugliste, Treffer und Sperre. Der Liefertest auf der frischen Nextcloud verwendete App 0.6.2, Linux und den direkten stdio-Anschluss. Die Windows-/WSL-Startkonfiguration steht als Betreiberbeispiel in der Anleitung.

[Dokumentierter HaRP-/OCR-Aufbau](../rag-einbau-0.6.1.md) · [App-Release 0.6.2 RC 1](https://github.com/Windwanderer74/novaspace-connector/releases/tag/v0.6.2-rc.1)
