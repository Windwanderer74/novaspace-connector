# NovaSpace für die eigene Nextcloud in LM Studio

**Version 0.1.0 · 13. Dezember 2026 · Kennung `novaspace/nextcloud-connector`**

Das Plugin stellt dem Modell die für das Dienstkonto freigegebenen Werkzeuge zur Verfügung. Es liest zum Beispiel Ordner, Textdateien und Deck-Boards. Die Auswahl folgt den Rechten in Nextcloud und den lokalen Einstellungen. Änderungen, Transfers und Kontoinformationen sind anfangs ausgeschaltet.

## Einstieg

- Die [Anleitung](README.md) beschreibt die Einrichtung mit einer eigenen Nextcloud und dem separaten Dienstkonto. Für Windows ist WSL erforderlich.
- Mit der [Steuer-App 0.6.3](https://github.com/Windwanderer74/novaspace-connector/blob/main/docs/steuer-app-0.6.3.md) bestätigt die Administration den öffentlichen Schlüssel manuell. Der Browserweg für die Administration benötigt den separaten Entwurf 0.6.4.
- Wer bereits ein passendes Linux-Profil besitzt, kann Profilpfad und Dienstkonto direkt angeben. Der persönliche Anschluss `novaspace/connector` ist ein anderes Plugin.
- Prüfe vor dem Einschalten von Änderungen, auf welche Daten das Dienstkonto zugreifen kann. Der [Prüfbericht](PRUEFUNG.md) beschreibt die getesteten Funktionen und Grenzen.

## Dateien im ZIP

| Pfad | Inhalt |
| --- | --- |
| `Plugin/` | Plugin mit Manifest, SDK, MCP-Kern, Beschreibung und Lizenzhinweisen. Nur dieser Ordner gehört in den LM Studio Hub. |
| `Quellen/` | Quellcode, Tests und Bauwerkzeuge für diese Version. |
| `README.md` | Einrichtung, Freigaben und Betrieb. |
| `PRUEFUNG.md` | Tests unter Windows mit WSL und unter Linux. |
| `SHA256SUMS.txt` | Prüfsummen der einzelnen Dateien relativ zum entpackten Hauptordner. |

Die Versionsnummer des Pakets und die Revisionsnummer im Hub sind unabhängig. Das Archiv enthält weder ein persönliches Profil noch eine konfigurierte Nextcloud. Für die eigenen Quellen gilt AGPL-3.0-or-later. Die Lizenzhinweise der eingebundenen Komponenten liegen dem Paket bei.
