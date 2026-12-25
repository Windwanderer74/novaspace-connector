<!-- SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/> -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->

# NovaSpace für LM Studio 0.1.38 · Persönliches Konto unter Windows (DE/EN)

[Anleitung für Windows](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren) · [Deutsch](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.1.38/components/local/lmstudio/connector/README.md#deutsch) · [English](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.1.38/components/local/lmstudio/connector/README.md#english) · [24 Feldhilfen / 24 settings](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.1.38/components/local/lmstudio/connector/Feldhilfe.md)

## Deutsch

Du hast eine Einladung zu NovaSpace und möchtest mit deinem lokalen Modell eine Deck-Karte lesen? Melde dich auf [NovaSpace](https://novaspace.info/) an und öffne **KI einrichten → In LM Studio installieren**. Dort erhältst du die persönliche Einrichtung mit dem passenden lokalen Kern. Die im Portal angebotene Version kann von diesem Quellstand abweichen.

**Neu in 0.1.38** · In LM Studio findest du unter **Integrations → novaspace/connector → Sprache / Language** die Auswahl **Deutsch** und **English**. Deine Wahl gilt beim nächsten Aufruf für Meldungen und neue Rückfragen. Die 22 Themenschalter und die beiden Werkzeuglisten behalten deutsche Titel mit Hilfen in beiden Sprachen. Karten und Dateien bleiben in ihrer Originalsprache.

### Eine Karte lesen

Schalte **Arbeit · Deck** ein und erlaube den Lesezugriff, wenn du den Inhalt mit deinem Modell teilen möchtest. Wähle eine Karte ohne vertrauliche Angaben. Ersetze die Namen im folgenden Beispiel durch die Namen deiner Karte und deines Boards.

> Lies die Karte „Wochenplan“ auf meinem Board „Beispiel“. Welche Aufgabe steht als Nächstes an? Falls die Karte dazu nichts sagt, sag mir das bitte. Ändere nichts.

Prüfe am Werkzeugaufruf im Chat, welche Karte gelesen wurde. Das Ausschalten von Deck blendet die zugehörigen Werkzeuge aus, soweit sie nicht einzeln hinzugefügt sind. Eine erteilte Lesefreigabe bleibt gespeichert. Lehnst du eine Anfrage ab, kann der Schalter aktiv aussehen, obwohl keine neue Freigabe erteilt wurde.

## English

If you have an invitation to NovaSpace, sign in at [NovaSpace](https://novaspace.info/) and select **KI einrichten → In LM Studio installieren**. The personal Windows setup includes the matching local core. The portal may offer a different version from this source release.

**New in 0.1.38** · Open **Integrations → novaspace/connector → Sprache / Language** in LM Studio. Choose **English** or **Deutsch**. Messages and new permission requests use that language on the next call. The 22 topic switches and two tool lists have German titles with bilingual hints. Cards and files stay in their original language.

### Read a card

Enable **Arbeit · Deck**. Grant read access if you want to share the contents with your model. Choose a card without sensitive information. Replace the names in this example with your own.

> Read the “Weekly plan” card on my “Example” board. Which task is next? If the card doesn't say, tell me. Leave everything unchanged.

Check the tool call in the chat to see which card was read. Turning Deck off hides its tools unless you added them individually. It keeps existing read permissions. If you decline a request, the switch may still look active even though no new permission was granted.

## Quellcode / Source

[**NovaSpace-LMStudio-0.1.38-Quellcode.zip**](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-novaspace-v0.1.38/NovaSpace-LMStudio-0.1.38-Quellcode.zip) · [SHA-256](https://github.com/Windwanderer74/novaspace-connector/releases/download/lmstudio-novaspace-v0.1.38/NovaSpace-LMStudio-0.1.38-Quellcode.zip.sha256)

`4469e6b0fd7e80b5b4867e103cb8c4043aac5fa2556a960179eda4d95ebea010`

Das ZIP enthält Plugin-Quellen, Tests, Bauanleitung und Lizenztexte. Für die persönliche Installation nutze das NovaSpace-Portal.

The ZIP contains plugin sources, tests, build instructions and license texts. Use the NovaSpace portal for personal setup.

[Build und Prüfstand / Build and test scope](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.1.38/components/local/lmstudio/connector/README.md#build) · [Lizenzen / Licenses](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.1.38/LICENSING.md) · [Eigene Nextcloud / Self-hosted Nextcloud](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.2.0)
