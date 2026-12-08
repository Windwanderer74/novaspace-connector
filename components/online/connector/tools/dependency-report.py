#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Rebuild the release's dependency and license evidence from its locked sources."""
import hashlib
import json
import re
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(name):
    return json.loads((root / name).read_bytes())


package = load('package.json')
lock = load('package-lock.json')['packages']
supplements = load('LICENSE_SOURCES.json')['notices']
for entry in supplements:
    if 'lockPath' in entry and lock.get(entry['lockPath'], {}).get('version') != entry['version']:
        raise SystemExit('Recheck the supplemental license evidence for ' + entry['name'])
    if sha(root / entry['path']) != entry['sha256']:
        raise SystemExit('Supplemental license text changed: ' + entry['path'])

# Generate a fresh metafile only after reproducing the checked-in browser bundle.
subprocess.run(
    ['node', 'scripts/build-browser-workflow.mjs', '--check', '--write-metafile'],
    cwd=root, check=True,
)
meta_path = '.sites-runtime/browser-build-inputs.json'
browser = load(meta_path)
roles = {}
for group, label in [('dependencies', 'direct dependency'), ('devDependencies', 'direct build dependency')]:
    for name in package.get(group, {}):
        roles.setdefault('node_modules/' + name, []).append(label)

core = 'node_modules/@modelcontextprotocol/core'
server = 'node_modules/@modelcontextprotocol/server'
if core in lock:
    roles.setdefault(core, []).append('transitive SDK dependency')


def lock_path(filename):
    path = (root / filename).parent
    while path != root:
        relative = path.relative_to(root).as_posix()
        if relative in lock:
            return relative
        path = path.parent
    raise SystemExit('No lockfile package for browser input: ' + filename)


browser_inputs = {}
for filename in browser['inputs']:
    if filename.startswith('node_modules/'):
        browser_inputs.setdefault(lock_path(filename), {})[filename] = 0
for output in browser['outputs'].values():
    for filename, detail in output['inputs'].items():
        if filename.startswith('node_modules/'):
            browser_inputs[lock_path(filename)][filename] += detail['bytesInOutput']

for relative in browser_inputs:
    roles.setdefault(relative, []).append('observed browser build input')

notices = []
for relative, labels in sorted(roles.items()):
    path = root / relative
    metadata = json.loads((path / 'package.json').read_bytes())
    locked = lock[relative]
    if metadata['version'] != locked['version']:
        raise SystemExit('Installed package differs from release lockfile: ' + relative)
    if locked.get('license') and metadata.get('license') != locked['license']:
        raise SystemExit('Package license differs from release lockfile: ' + relative)
    destination = root / 'THIRD_PARTY_LICENSES' / re.sub(
        r'[^A-Za-z0-9._-]+', '_', relative.removeprefix('node_modules/'),
    )
    texts = []
    candidates = list(path.iterdir())
    if (path / 'dist').is_dir():
        candidates += list((path / 'dist').iterdir())
    for source in sorted(candidates):
        if not source.is_file() or not re.search(
            r'(?:license|licence|copying|notice|copyright)(?:[. -]|$)', source.name, re.I,
        ):
            continue
        target = destination / source.relative_to(path)
        if relative == core and source.name == 'LICENSE':
            shared = root / server / 'LICENSE'
            if shared.is_file() and source.read_bytes() == shared.read_bytes():
                target = root / 'THIRD_PARTY_LICENSES/_modelcontextprotocol_server/LICENSE'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(source.read_bytes())
        texts.append({'path': target.relative_to(root).as_posix(), 'sha256': sha(target)})
    for entry in supplements:
        if entry.get('lockPath') == relative:
            texts.append({'path': entry['path'], 'sha256': entry['sha256']})
    row = {
        'package': metadata['name'],
        'version': metadata['version'],
        'license': metadata.get('license'),
        'lockPath': relative,
        'roles': labels,
        'repository': metadata.get('repository'),
        'sourceTarball': locked.get('resolved'),
        'licenseFiles': texts,
    }
    if relative in browser_inputs:
        row['browserBytesInOutput'] = sum(browser_inputs[relative].values())
        row['browserInputFiles'] = sorted(browser_inputs[relative])
        if row['browserBytesInOutput'] and not texts:
            raise SystemExit('No packaged license text for browser output package: ' + relative)
    notices.append(row)

inventory = [
    {'path': k, **{x: v[x] for x in ('version', 'license', 'resolved', 'integrity', 'dev', 'optional') if x in v}}
    for k, v in sorted(lock.items()) if k
]
result = {
    'schemaVersion': 2,
    'packageVersion': package['version'],
    'scope': (
        'The lock inventory is not a shipped-module claim. Browser byte counts apply to the generated '
        'esbuild block only, not the prepended first-party snapshot. Nested prebundled content is '
        'documented separately; a Worker build is outside the scope of this inventory.'
    ),
    'packageLockSha256': sha(root / 'package-lock.json'),
    'browserBundleSha256': sha(root / 'browser/jsloader-mindmap-v1.js'),
    'browserMetafileSha256': sha(root / meta_path),
    'licenseSourcesSha256': sha(root / 'LICENSE_SOURCES.json'),
    'lockedPackages': inventory,
    'noticePackages': notices,
    'browserOwnInputs': sorted(x for x in browser['inputs'] if not x.startswith('node_modules/')),
}
(root / 'DEPENDENCIES.json').write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n')


def links(files):
    return ', '.join(f'[{Path(f["path"]).name}]({f["path"]})' for f in files) or 'Siehe Paketquelle'


rows = [
    f'| {x["package"]} | {x["version"]} | {x["license"] or "Nicht angegeben"} | '
    f'{", ".join(x["roles"])} | {x.get("browserBytesInOutput", "–")} | {links(x["licenseFiles"])} |'
    for x in notices
]
text = f'''# Fremdsoftware und Lizenzhinweise

Stand des Connector-Pakets **{package["version"]}**. Eigener Connector-Code steht unter AGPL-3.0-or-later. Fremdsoftware und Fremdassets behalten ihre jeweiligen Bedingungen und Urheberhinweise.

Das Quellarchiv enthält die Quellen und das bereits erzeugte Browser-Bündel [jsloader-mindmap-v1.js](browser/jsloader-mindmap-v1.js). Es enthält keinen installierten `node_modules/`-Baum und keine gebaute Worker-Ausgabe. Das Lockfile dokumentiert die zum Bau bezogenen Pakete, nicht die Liste der im Archiv ausgelieferten Fremdmodule.

Die Ausgabebytes in der Tabelle betreffen nur den neu erzeugten esbuild-Block des bytegleich nachgebauten Browser-Bündels. Ein Eintrag mit 0 Bytes wurde beim Browser-Bau gelesen, trägt aber keinen Code zur Ausgabe bei. Der vorangestellte historische Snapshot ist eigener Connector-Code mit eigener [Herkunftsangabe](SOURCE_PROVENANCE.json). Der Bericht erfasst kein gebautes Worker-Paket.

## Zusätzliche Lizenzbeilagen und Fremdassets

'''
for entry in supplements:
    text += (
        f'- **{entry["name"]}.** {entry["description"]} '
        f'[{Path(entry["path"]).name}]({entry["path"]}) · [Upstream-Nachweis]({entry["source"]})\n'
    )
text += '''
Die MIT-Zuordnungen der genannten Vorlagendateien und die gemischten Angaben zum Browser-Bündel stehen in [REUSE.toml](REUSE.toml). Das historische Herkunftsmanifest ist nicht die aktuelle Lizenzzuordnung für diese Dateien.

DOMPurify bietet MPL-2.0 **oder** Apache-2.0 an; beide Texte liegen unverändert bei. Die MCP-Pakete deklarieren Apache-2.0. Der gemeinsame unveränderte Upstream-Lizenztext dokumentiert den Übergang und behält die Hinweise auf die weiterhin unter MIT stehenden Beiträge.

## Lockfile- und Browser-Nachweise

| Paket | Version | Lizenz laut Paket | Erfasster Einsatz | Browser-Ausgabebytes | Mitgelieferte Hinweise |
|---|---|---|---|---:|---|
''' + '\n'.join(rows) + '''

[DEPENDENCIES.json](DEPENDENCIES.json) enthält die Lockfile- und Browser-Prüfsummen, Paketquellen, Integritätswerte und Lizenztext-Hashes. [LICENSE_SOURCES.json](LICENSE_SOURCES.json) hält die separat belegten Lizenzbeilagen fest. Nach `npm ci` erzeugt `python3 tools/dependency-report.py` den Bericht und prüft dafür das eingecheckte Browser-Bündel gegen einen frischen Build.
'''
(root / 'THIRD_PARTY_NOTICES.md').write_text(text)
print(json.dumps({
    'lockedPackages': len(inventory),
    'noticePackages': len(notices),
    'browserOutputPackages': sum(x.get('browserBytesInOutput', 0) > 0 for x in notices),
    'supplementalNotices': len(supplements),
}))
