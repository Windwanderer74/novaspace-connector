# NovaSpace für LM Studio · 0.3.0

**Windows · Persönliches NovaSpace-Konto · Deutsch und Englisch**
[English](#english) · [24 Einstellungen / 24 settings](Feldhilfe.md) · [Build](#build)

## Release-Stand / Release status (2026-12-28)

**Quellrelease / source pre-release:** 0.3.0, Plugin-Revision 39; lokaler Kern 1.37.3-local.2 mit Korrekturen R1–R4. Die Korrekturfolge ist unter [Kernkorrekturen](Kernkorrekturen/README.md) dokumentiert. Die persönliche Windows-Installation wurde erfolgreich mit Erstellen, Wiederherstellen und Löschen in den Papierkorb geprüft. Die reguläre Portal-Installation und das Updatepaket sind davon getrennt und nicht Bestandteil dieses Releases.

**Source pre-release:** 0.3.0, plugin revision 39; local core 1.37.3-local.2 with R1–R4 fixes. See [core fixes](Kernkorrekturen/README.md). File creation, trash restoration and trash deletion succeeded with the personal Windows installation. The regular portal installer/update package is separate and not supplied by this release.

## Deutsch

Für diesen Connector brauchst du ein eingeladenes NovaSpace-Konto und den zugehörigen lokalen Kern. Melde dich auf [NovaSpace](https://novaspace.info/) an und öffne **KI einrichten → In LM Studio installieren**. Welche Version das Portal ausliefert, hängt vom dortigen Stand ab. Hier findest du den Quellcode des Plugins. Die Einrichtung ist in der [Windows-Anleitung](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren) beschrieben.

Öffne in LM Studio die Integration `novaspace/connector`. Unter **Sprache / Language** wählst du Deutsch oder English. Die Auswahl gilt für Meldungen und neue Rückfragen beim nächsten Aufruf. Die 22 Themenschalter und zwei Werkzeuglisten behalten deutsche Titel mit zweisprachigen Hilfen. Deine Dokumente und Karten bleiben in ihrer Originalsprache.

Bei der ersten Einrichtung sind alle Themen ausgeschaltet. Wähle nur die benötigten Bereiche. Die Auswahl steuert das Werkzeugangebot. Wenn du eine Lesefreigabe ablehnst, erscheinen für den abgelehnten Bereich keine neuen Werkzeuge. Der Schalter kann dabei eingeschaltet aussehen. Das Ausschalten eines Themas lässt frühere Freigaben bestehen.

**Zugang und Versionen.** Unter **Sprache / Language** findest du die Bezeichnung „NovaSpace-Konto“, die Connector-Version und den benötigten lokalen Kern 1.37.3-local.2. Bei fehlendem oder abweichendem Kern kann die Sitzung nicht starten. Die Version der Steuer-App ist unbekannt, da der persönliche Anschluss dafür keinen zuverlässigen Nachweis liefert.

**Werkzeugangebot.** Bei einem Aufruf meldet der Connector im lokalen Werkzeugstatus die Anzahl der angebotenen Werkzeuge je Bereich. „Dateien 1, Deck 1, Basis 1“ bedeutet beispielsweise, dass nach dem Abgleich mit dem Kern drei Werkzeuge übrig sind. Der Bereich „Basis“ umfasst Konto, Fähigkeiten und Hilfe, soweit diese ausgewählt und verfügbar sind. Der Server kann einen Aufruf weiterhin verweigern. Meldet der Kern `connection_disabled`, siehst du die Sperre im Status. Aktualisiere die Werkzeugliste nach einer Änderung der Freigaben. Der Status löst keine zusätzliche Anfrage aus und enthält weder Konto- noch Dateinamen.

Für deine eigene Nextcloud gibt es das [separate Plugin](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.3.0).

## English

This plugin connects LM Studio on Windows to an invited NovaSpace account. Sign in at [NovaSpace](https://novaspace.info/) and choose **KI einrichten → In LM Studio installieren**. The version supplied by the portal may differ from this source snapshot. The Windows setup provisions the local core separately.

Open `novaspace/connector` under **Integrations** and select **English** under **Sprache / Language**. New messages and permission requests use that language on the next call. The [24 field hints](Feldhilfe.md) remain bilingual. Account content stays in its original language.

All topics start off. Enable only the ones you need. Declining a request adds no new tools for that topic, even if its switch still looks active. Turning a topic off keeps prior permissions. For your own Nextcloud server, use the [separate Nextcloud plugin](https://github.com/Windwanderer74/novaspace-connector/releases/tag/lmstudio-nextcloud-v0.3.0).

**Access and versions.** Under **Sprache / Language** you can see “NovaSpace account”, the connector version and the required local core 1.37.3-local.2. The session requires a matching core. The control app version remains unknown because this connection provides no reliable version evidence.

**Tools offered.** During a call, the local tool status shows the number of tools offered per area after filtering the list from the core. “Files 1, Deck 1, Basic 1” means three tools are available to request. Basic covers account, capabilities and help when included. The server may deny a request. If the core reports `connection_disabled`, the status shows that access was denied. Refresh the list after changing permissions. The status adds no network requests and contains no account names or file names.

## Build

Run the following commands in this directory with Node.js 22 or 24, npm and a POSIX shell. The build uses the pinned dependencies and a temporary home for tests. The tests use simulated accounts and local fixtures. They require no Windows login or live NovaSpace connection.

```sh
set -e
for dir in . plugin plugin/build/toolchain plugin/build/context-build-deps plugin/build/work-lm24
do
  (cd "$dir" && npm ci --no-audit --ignore-scripts --no-fund)
done
npm test
```

The connector version used by the MCP client and the local display comes from `plugin/package.json`. Its `novaSpaceCore` field must match the installed profile requirement in `plugin/source/leserechte.cjs`. LM Studio revision 39 is tracked separately in `plugin/manifest.json`.

The build verifies the SHA-256 digests of the three runtime modules. The plugin targets LM Studio SDK 1.5.0 and requires a separately provisioned NovaSpace core 1.37.3-local.2 with a topic profile. The source tree excludes account data, personal setup links, the portal launcher and generated bundles.

| Runtime file | SHA-256 |
| --- | --- |
| `plugin/plugin.cjs` | `8cdcac05371ff7e5e4699ea8a29850e6ea8847f1a516148c17f50260c475e424` |
| `plugin/source/leserechte.cjs` | `c215e8e2da72d6fc24f55f35070ace728c9ac7d3a40009b54aa1781d6707f09f` |
| `plugin/source/textPassages.cjs` | `0c112373b351755da0812fef91240768b0861ff8feedc300faeb84ffa7e54698` |

## Prüfstand / Test scope

Alle 18 Tests bestanden unter Linux mit Node.js 22.23.5 und 24.24.0. Das gebaute Plugin kommunizierte über stdio mit einem simulierten Kern. Geprüft wurden unter anderem die MCP-Clientversion, die Kontozuordnung, 510 Sprach- und Auswahlkombinationen, der Leerlauf ohne Sitzung und das Angebot nach Ausschlüssen. Bei Dateien und Deck wurden Testdaten gelesen. Für Kalender folgten auf eine erfolgreiche Abfrage die simulierte Sperre in derselben Sitzung und eine leere Werkzeugliste nach erneuter Verbindung. Die ursprüngliche automatisierte Prüfung deckte die Anzeige im echten LM Studio, die Einrichtung über das Portal und den Modellchat mit einem Windows-Konto nicht ab. Der spätere R4-Praxistest ist oben dokumentiert; die reguläre Portal-Auslieferung bleibt offen.

All 18 tests passed on Linux with Node.js 22.23.5 and 24.24.0. The built plugin used a synthetic core over stdio. Coverage included client version and account checks, 510 language and selection combinations, an empty selection, tool exclusions, file and Deck reads, and calendar access followed by a simulated denial in the same session and an empty tool list on reconnection. These tests do not establish status rendering in LM Studio, installation via the production portal or a Windows model chat. See the later R4 practical test above; regular portal delivery remains pending.

To reproduce the standalone source ZIP with Python 3.11 or newer, run `python3 package-source.py NovaSpace-LMStudio-0.3.0-Quellcode.zip` in this directory. Choose an output path that does not exist yet.

## License

NovaSpace plugin sources are provided under [AGPL-3.0-or-later](LICENSES/AGPL-3.0-or-later.txt). The separate [third-party notices](plugin/THIRD_PARTY_NOTICES.md) and [file annotations](REUSE.toml) identify other terms. The [earlier personal sources](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/README.md) have their own manifests.
