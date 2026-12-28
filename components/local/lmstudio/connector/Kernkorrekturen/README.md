# Local core corrections R1–R4 / Lokale Kernkorrekturen R1–R4

These JSON files are the exact correction manifests for the previously installed personal Windows core. They record the expected before/after hashes and replacement pairs. They are source material, not a standalone installer. Do not apply them to an arbitrary build. There are no account credentials in the manifests.

| Revision | Scope |
|---|---|
| R1 | Local write permissions, server-side connection confirmation and scope enforcement |
| R2 | File ownership and mount metadata in trash safety checks |
| R3 | Strong ETag normalization |
| R4 | Conditional restore request correction |

Final personal core SHA-256: `5974f98f80b6d303a64daeadee088617fa08bc15d13f1aa4a4337b5064b512b3`.

Practical acceptance, 2026-12-28: create with content verification, inspect current metadata, restore from trash and send back to trash in LM Studio. The server-side NovaSpace platform 0.8.0-beta.3 also identified local write/restore/delete origins in Activity. The ordinary portal installation/update path is not yet accepted. The generic Nextcloud package is separate.

Die JSON-Dateien enthalten die exakten Korrekturmanifeste zum zuvor installierten persönlichen Windows-Kern. Sie dokumentieren Vorher-/Nachher-Prüfsummen und Ersetzungen; sie sind kein Installationsprogramm. Nicht auf einen beliebigen Kern anwenden. Ein regulärer Portal-Download ist nicht Bestandteil dieses Quellreleases.
