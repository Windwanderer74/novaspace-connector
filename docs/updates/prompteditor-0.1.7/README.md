<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace-Prompteditor 0.1.7

**Stand** 8. Dezember 2026

Im [Prompteditor auf NovaSpace](https://novaspace.info/index.php/apps/novaspace_site/prompteditor) gibt es unter **Arbeit organisieren** drei neue Vorlagen:

- **Formulare und Eingänge lesen** – das gewünschte Formular bestimmen und nur die benötigten Eingänge oder Antworten lesen.
- **Lesezeichen finden** – nach Begriff oder Schlagwort suchen und die passenden Titel und Links ausgeben.
- **Mail-Entwurf vorbereiten** – die Nachricht zunächst formulieren und nur auf ausdrücklichen Auftrag im gewählten Konto als Entwurf speichern. Kein Versand, keine Terminierung. Bei unbestätigter Rücklesung den Entwurf prüfen, ohne erneut zu speichern.

Die acht bestehenden Vorlagen bleiben unverändert. Eine Systemanweisung allein erteilt keine Rechte. Entscheidend sind die tatsächlich verfügbaren Werkzeuge und persönlichen Freigaben im jeweiligen KI-Client.

## Öffentlicher Quellstand und Prüfung

[Aufgabenprofile als JSON](prompt-profiles.json) enthält genau die drei eingebauten Ergänzungen. Die Datei ist weder ein vollständiger Profilkatalog noch ein Installationspaket. Der Editor bleibt Teil der NovaSpace-Website-App. Diese Veröffentlichung verändert keine vorhandenen Nextcloud-, Connector- oder LM-Studio-Installationspakete.

Alle drei Vorlagen wurden im veröffentlichten Editor einzeln ausgewählt. Die jeweilige Systemanweisung, das passende Werkzeug und die aktive Kopier-Schaltfläche wurden bestätigt. Der praktische Durchlauf der drei erzeugten Prompts in den KI-Clients ist davon getrennt und noch offen.
