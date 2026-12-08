#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Package only the reviewed, hash-pinned public source inputs."""
import argparse, gzip, hashlib, io, json, tarfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--output', required=True, type=Path)
args = parser.parse_args()
output = args.output.resolve()
try:
    output.relative_to(root)
except ValueError:
    pass
else:
    raise SystemExit('Write the archive outside the source component.')
manifest = json.loads((root / 'SHA256SUMS.json').read_text())
files = dict(manifest['files'])
package = json.loads((root / 'package.json').read_bytes())
inventory = json.loads((root / 'DEPENDENCIES.json').read_bytes())
if manifest.get('version') != package['version']:
    raise SystemExit('Archive manifest version differs from package.json.')
if inventory.get('schemaVersion') != 2 or inventory.get('packageVersion') != package['version']:
    raise SystemExit('License inventory does not match the release version. Run tools/dependency-report.py.')
bindings = {
    'packageLockSha256': 'package-lock.json',
    'browserBundleSha256': 'browser/jsloader-mindmap-v1.js',
    'licenseSourcesSha256': 'LICENSE_SOURCES.json',
}
for key, name in bindings.items():
    if hashlib.sha256((root / name).read_bytes()).hexdigest() != inventory.get(key):
        raise SystemExit('Stale license inventory for ' + name + '. Run tools/dependency-report.py.')
required = {'DEPENDENCIES.json', 'LICENSE', 'REUSE.toml', 'THIRD_PARTY_NOTICES.md', *bindings.values()}
if required - files.keys():
    raise SystemExit('Required license inventory files missing from the archive manifest.')
supplements = json.loads((root / 'LICENSE_SOURCES.json').read_bytes())['notices']
for entry in [*supplements, *(f for row in inventory['noticePackages'] for f in row['licenseFiles'])]:
    if files.get(entry['path']) != entry['sha256']:
        raise SystemExit('License text absent from archive manifest or out of date: ' + entry['path'])
files['SHA256SUMS.json'] = hashlib.sha256((root / 'SHA256SUMS.json').read_bytes()).hexdigest()
buffer = io.BytesIO()
with tarfile.open(fileobj=buffer, mode='w', format=tarfile.PAX_FORMAT) as archive:
    for name, expected in sorted(files.items()):
        relative = Path(name)
        if relative.is_absolute() or '..' in relative.parts:
            raise SystemExit('Invalid manifest path')
        path = root / relative
        if path.is_symlink() or not path.is_file():
            raise SystemExit('Expected a regular source file: ' + name)
        data = path.read_bytes()
        if hashlib.sha256(data).hexdigest() != expected:
            raise SystemExit('Source checksum changed: ' + name)
        info = tarfile.TarInfo('novaspace-online-connector/' + name)
        info.size = len(data)
        info.mode = 0o755 if name.endswith('.sh') else 0o644
        info.mtime = 0
        archive.addfile(info, io.BytesIO(data))
output.parent.mkdir(parents=True, exist_ok=True)
with output.open('wb') as raw:
    with gzip.GzipFile(filename='', mode='wb', fileobj=raw, mtime=0) as compressed:
        compressed.write(buffer.getvalue())
print(json.dumps({'archive': str(output), 'files': len(files), 'sha256': hashlib.sha256(output.read_bytes()).hexdigest()}))
