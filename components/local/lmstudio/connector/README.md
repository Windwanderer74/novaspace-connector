# NovaSpace für LM Studio · 0.1.38

> **Aktueller Quellrelease / current source release:** [0.3.0 R4 · Deutsch / English](https://github.com/Windwanderer74/novaspace-connector/blob/lmstudio-novaspace-v0.3.0/components/local/lmstudio/connector/README.md). Persönliche Einrichtung nur über NovaSpace / personal setup through NovaSpace. Dieser Hauptzweig / this main-branch snapshot: 0.1.38.

**Windows · Persönliches NovaSpace-Konto · Deutsch und Englisch**
[English](#english) · [24 Einstellungen / 24 settings](Feldhilfe.md) · [Build](#build)

## Deutsch

Für diesen Connector brauchst du ein eingeladenes NovaSpace-Konto und den zugehörigen lokalen Kern. Melde dich auf [NovaSpace](https://novaspace.info/) an und öffne **KI einrichten → In LM Studio installieren**. Welche Version das Portal ausliefert, hängt vom dortigen Stand ab. Hier findest du den Quellcode des Plugins. Die Einrichtung ist in der [Windows-Anleitung](https://novaspace.info/index.php/apps/novaspace_site/anleitungen?kapitel=lm-studio-installieren) beschrieben.

Öffne in LM Studio die Integration `novaspace/connector`. Unter **Sprache / Language** wählst du Deutsch oder English. Die Auswahl gilt für Meldungen und neue Rückfragen beim nächsten Aufruf. Die 22 Themenschalter und zwei Werkzeuglisten behalten deutsche Titel mit zweisprachigen Hilfen. Deine Dokumente und Karten bleiben in ihrer Originalsprache.

Bei der ersten Einrichtung sind alle Themen ausgeschaltet. Wähle nur die benötigten Bereiche. Die Auswahl steuert das Werkzeugangebot. Wenn du eine Lesefreigabe ablehnst, erscheinen für den abgelehnten Bereich keine neuen Werkzeuge. Der Schalter kann dabei eingeschaltet aussehen. Das Ausschalten eines Themas lässt frühere Freigaben bestehen.

Für deine eigene Nextcloud gibt es das [separate Plugin 0.2.0](../../../../packaging/lmstudio-nextcloud/README.md).

## English

This plugin connects LM Studio on Windows to an invited NovaSpace account. Sign in at [NovaSpace](https://novaspace.info/) and choose **KI einrichten → In LM Studio installieren**. The version supplied by the portal may differ from this source snapshot. The Windows setup provisions the local core separately.

Open `novaspace/connector` under **Integrations** and select **English** under **Sprache / Language**. New messages and permission requests use that language on the next call. The [24 field hints](Feldhilfe.md) remain bilingual. Account content stays in its original language.

All topics start off. Enable only the ones you need. Declining a request adds no new tools for that topic, even if its switch still looks active. Turning a topic off keeps prior permissions. For your own Nextcloud server, use the [separate Nextcloud plugin](../../../../packaging/lmstudio-nextcloud/QUICKSTART.en.md).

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

The build verifies the SHA-256 digests of the three runtime modules. The plugin targets LM Studio SDK 1.5.0 and requires a separately provisioned NovaSpace core 1.37.3-local.2 with a topic profile. The source tree excludes account data, personal setup links, the portal launcher and generated bundles.

| Runtime file | SHA-256 |
| --- | --- |
| `plugin/plugin.cjs` | `b90d4ba34fca880aa8f1dbb42fa0485ebce4fc918e913072e55933e939c56f6c` |
| `plugin/source/leserechte.cjs` | `515424510606ac43547212f88316189ec7a8ee2850c8526d628f4eea032da374` |
| `plugin/source/textPassages.cjs` | `0c112373b351755da0812fef91240768b0861ff8feedc300faeb84ffa7e54698` |

The Windows development build was checked with LM Studio 0.4.32 for English messages, the Files and Deck selection, card and text reads and two chat-triggered card calls. The main bundle differs from that build only in the version string. This scope excludes an end-to-end installation through the production portal.

To reproduce the standalone source ZIP with Python 3.11 or newer, run `python3 package-source.py NovaSpace-LMStudio-0.1.38-Quellcode.zip` in this directory. Choose an output path that does not exist yet.

## License

NovaSpace plugin sources are provided under [AGPL-3.0-or-later](../../../../LICENSES/AGPL-3.0-or-later.txt). The separate [third-party notices](plugin/THIRD_PARTY_NOTICES.md) and [file annotations](REUSE.toml) identify other terms. The [earlier personal sources](../README.md) have their own manifests.
