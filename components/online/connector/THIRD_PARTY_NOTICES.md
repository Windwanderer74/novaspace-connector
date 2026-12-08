# Fremdsoftware und Lizenzhinweise

Stand des Connector-Pakets **1.37.6-rc.1**. Eigener Connector-Code steht unter AGPL-3.0-or-later. Fremdsoftware und Fremdassets behalten ihre jeweiligen Bedingungen und Urheberhinweise.

Das Quellarchiv enthält die Quellen und das bereits erzeugte Browser-Bündel [jsloader-mindmap-v1.js](browser/jsloader-mindmap-v1.js). Es enthält keinen installierten `node_modules/`-Baum und keine gebaute Worker-Ausgabe. Das Lockfile dokumentiert die zum Bau bezogenen Pakete, nicht die Liste der im Archiv ausgelieferten Fremdmodule.

Die Ausgabebytes in der Tabelle betreffen nur den neu erzeugten esbuild-Block des bytegleich nachgebauten Browser-Bündels. Ein Eintrag mit 0 Bytes wurde beim Browser-Bau gelesen, trägt aber keinen Code zur Ausgabe bei. Der vorangestellte historische Snapshot ist eigener Connector-Code mit eigener [Herkunftsangabe](SOURCE_PROVENANCE.json). Der Bericht erfasst kein gebautes Worker-Paket.

## Zusätzliche Lizenzbeilagen und Fremdassets

- **Nextcloud Event Bus.** Vollständiger GPL-Text aus dem Commit des veröffentlichten npm-Pakets. Die kurze originale vendor.LICENSE.txt und die eingebetteten Copyright-Vermerke bleiben erhalten. [GPL-3.0-or-later.txt](THIRD_PARTY_LICENSES/_nextcloud_event-bus/GPL-3.0-or-later.txt) · [Upstream-Nachweis](https://github.com/nextcloud/nextcloud-event-bus/blob/4dfdb6fd5a84a33a071ff1220cb4a35a581602f2/LICENSES/GPL-3.0-or-later.txt)
- **In DOMPurify eingebetteter Regenerator-Helfer.** Der eingebettete MIT-Vermerk nennt Facebook und Babel Helpers. Der beigefügte Originaltext stammt aus dem unveränderten npm-Paket @babel/helpers 7.29.16, das im Lockfile des DOMPurify-Quellstands mit Integritätswert verzeichnet ist. Dies ist kein separat installierter Connector-Bestandteil. [LICENSE](THIRD_PARTY_LICENSES/babel-helpers/LICENSE) · [Upstream-Nachweis](https://github.com/cure53/DOMPurify/blob/64db587148c15e3c7be227f360e0c6d2f139e536/package-lock.json)
- **Next.js-Vorlagengrafiken.** public/file.svg, public/globe.svg und public/window.svg stammen aus der Next.js-Vorlage und behalten den Vercel-MIT-Vermerk. [license.md](THIRD_PARTY_LICENSES/next/license.md) · [Upstream-Nachweis](https://github.com/vercel/next.js/blob/v16.2.6/license.md)
- **ChatGPT Sites-Vorlagendateien.** public/favicon.svg und .openai/hosting.json behalten den OpenAI-MIT-Vermerk. Der bereits vorhandene Originaltext bleibt im Quellpaket. [LICENSE](THIRD_PARTY_LICENSES/openai-sites/LICENSE) · [Upstream-Nachweis](https://github.com/openai/sites/blob/7eb9d4b9cf93ad7e64aebc8a5ca70e29ec2cfb94/LICENSE)

Die MIT-Zuordnungen der genannten Vorlagendateien und die gemischten Angaben zum Browser-Bündel stehen in [REUSE.toml](REUSE.toml). Das historische Herkunftsmanifest ist nicht die aktuelle Lizenzzuordnung für diese Dateien.

DOMPurify bietet MPL-2.0 **oder** Apache-2.0 an; beide Texte liegen unverändert bei. Die MCP-Pakete deklarieren Apache-2.0. Der gemeinsame unveränderte Upstream-Lizenztext dokumentiert den Übergang und behält die Hinweise auf die weiterhin unter MIT stehenden Beiträge.

## Lockfile- und Browser-Nachweise

| Paket | Version | Lizenz laut Paket | Erfasster Einsatz | Browser-Ausgabebytes | Mitgelieferte Hinweise |
|---|---|---|---|---:|---|
| @cloudflare/vite-plugin | 1.37.1 | MIT | direct build dependency | – | Siehe Paketquelle |
| @file-type/xml | 0.4.4 | MIT | observed browser build input | 0 | [LICENSE.txt](THIRD_PARTY_LICENSES/_file-type_xml/LICENSE.txt) |
| @modelcontextprotocol/core | 2.4.0 | Apache-2.0 | transitive SDK dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_modelcontextprotocol_server/LICENSE) |
| @modelcontextprotocol/server | 2.4.0 | Apache-2.0 | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_modelcontextprotocol_server/LICENSE) |
| @nextcloud/auth | 2.6.0 | GPL-3.0-or-later | observed browser build input | 703 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_auth/LICENSE) |
| @nextcloud/browser-storage | 0.5.0 | GPL-3.0-or-later | observed browser build input | 884 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_browser-storage/LICENSE) |
| @nextcloud/capabilities | 1.2.1 | GPL-3.0-or-later | observed browser build input | 0 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_capabilities/LICENSE) |
| @nextcloud/event-bus | 3.3.3 | GPL-3.0-or-later | observed browser build input | 1381 | [vendor.LICENSE.txt](THIRD_PARTY_LICENSES/_nextcloud_event-bus/dist/vendor.LICENSE.txt), [GPL-3.0-or-later.txt](THIRD_PARTY_LICENSES/_nextcloud_event-bus/GPL-3.0-or-later.txt) |
| semver | 7.8.5 | ISC | observed browser build input | 9168 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_event-bus_node_modules_semver/LICENSE) |
| @nextcloud/files | 4.1.0 | AGPL-3.0-or-later | direct dependency, observed browser build input | 2498 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_files/LICENSE) |
| @nextcloud/initial-state | 3.0.0 | GPL-3.0-or-later | observed browser build input | 0 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_initial-state/LICENSE) |
| @nextcloud/l10n | 3.4.1 | GPL-3.0-or-later | observed browser build input | 397 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_l10n/LICENSE) |
| @nextcloud/logger | 3.0.3 | GPL-3.0-or-later | observed browser build input | 1978 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_logger/LICENSE) |
| @nextcloud/paths | 3.1.0 | GPL-3.0-or-later | observed browser build input | 0 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_paths/LICENSE) |
| @nextcloud/router | 3.2.0 | GPL-3.0-or-later | observed browser build input | 0 | [LICENSE](THIRD_PARTY_LICENSES/_nextcloud_router/LICENSE) |
| @tailwindcss/postcss | 4.2.1 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_tailwindcss_postcss/LICENSE) |
| @types/node | 22.19.19 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_types_node/LICENSE) |
| @types/react | 19.2.14 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_types_react/LICENSE) |
| @types/react-dom | 19.2.3 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_types_react-dom/LICENSE) |
| @vitejs/plugin-react | 6.0.2 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/_vitejs_plugin-react/LICENSE) |
| @vitejs/plugin-rsc | 0.5.26 | MIT | direct build dependency | – | Siehe Paketquelle |
| dompurify | 3.5.1 | (MPL-2.0 OR Apache-2.0) | observed browser build input | 32511 | [LICENSE](THIRD_PARTY_LICENSES/dompurify/LICENSE), [LICENSE-MPL](THIRD_PARTY_LICENSES/dompurify/LICENSE-MPL), [LICENSE](THIRD_PARTY_LICENSES/babel-helpers/LICENSE) |
| drizzle-kit | 0.31.10 | MIT | direct build dependency | – | Siehe Paketquelle |
| drizzle-orm | 0.45.2 | Apache-2.0 | direct dependency | – | Siehe Paketquelle |
| escape-html | 1.0.3 | MIT | observed browser build input | 404 | [LICENSE](THIRD_PARTY_LICENSES/escape-html/LICENSE) |
| eslint | 9.39.4 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/eslint/LICENSE) |
| eslint-config-next | 16.2.6 | MIT | direct build dependency | – | Siehe Paketquelle |
| fast-xml-parser | 5.12.1 | MIT | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/fast-xml-parser/LICENSE) |
| ical.js | 2.2.1 | MPL-2.0 | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/ical.js/LICENSE) |
| is-svg | 6.1.0 | MIT | observed browser build input | 0 | [license](THIRD_PARTY_LICENSES/is-svg/license) |
| next | 16.5.0 | MIT | direct dependency | – | [license.md](THIRD_PARTY_LICENSES/next/license.md) |
| react | 19.2.9 | MIT | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/react/LICENSE) |
| react-dom | 19.2.9 | MIT | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/react-dom/LICENSE) |
| react-server-dom-webpack | 19.2.9 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/react-server-dom-webpack/LICENSE) |
| sax | 1.6.1 | BlueOak-1.0.0 | observed browser build input | 0 | [LICENSE.md](THIRD_PARTY_LICENSES/sax/LICENSE.md) |
| tailwindcss | 4.2.1 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/tailwindcss/LICENSE) |
| typescript | 5.9.3 | Apache-2.0 | direct build dependency | – | [LICENSE.txt](THIRD_PARTY_LICENSES/typescript/LICENSE.txt) |
| typescript-event-target | 1.1.2 | MIT | observed browser build input | 89 | [LICENSE](THIRD_PARTY_LICENSES/typescript-event-target/LICENSE) |
| vinext | 0.0.50 | MIT | direct build dependency | – | [LICENSE](THIRD_PARTY_LICENSES/vinext/LICENSE) |
| vite | 8.0.13 | MIT | direct build dependency | – | [LICENSE.md](THIRD_PARTY_LICENSES/vite/LICENSE.md) |
| wrangler | 4.92.0 | MIT OR Apache-2.0 | direct build dependency | – | Siehe Paketquelle |
| zod | 4.6.7 | MIT | direct dependency | – | [LICENSE](THIRD_PARTY_LICENSES/zod/LICENSE) |

[DEPENDENCIES.json](DEPENDENCIES.json) enthält die Lockfile- und Browser-Prüfsummen, Paketquellen, Integritätswerte und Lizenztext-Hashes. [LICENSE_SOURCES.json](LICENSE_SOURCES.json) hält die separat belegten Lizenzbeilagen fest. Nach `npm ci` erzeugt `python3 tools/dependency-report.py` den Bericht und prüft dafür das eingecheckte Browser-Bündel gegen einen frischen Build.
