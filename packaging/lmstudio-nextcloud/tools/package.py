# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Assemble the optional offline lab from the checked core and official Node archive."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE_FILE = 'node-v22.23.5-linux-x64.tar.xz'
NODE_HASH = 'cdeb8670a0c81f51b4dc4ac61919f9b1ad917b304bf8221eb939570663d240f8'
PREFIX = 'NovaSpace-Leseprobe-01/'
parser = argparse.ArgumentParser()
parser.add_argument('archive', type=Path)
parser.add_argument('--distribution', required=True)
parser.add_argument('--output', type=Path, default=ROOT / 'NovaSpace-Leseprobe-01.zip')
options = parser.parse_args()
if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,127}', options.distribution):
    raise SystemExit('Ungültiger WSL-Name.')
runtime = options.archive.read_bytes()
if hashlib.sha256(runtime).hexdigest() != NODE_HASH:
    raise SystemExit('Falsches Node-Archiv.')
probe = (ROOT / 'dist/probe.cjs').read_bytes()
cmd = """@echo off
setlocal
echo NovaSpace - lokale Leseprobe fuer die eigene Nextcloud
echo Keine Anmeldung, keine Installation, keine Aenderung an LM Studio.
"%SystemRoot%\\System32\\wsl.exe" --distribution DISTRIBUTION --cd "%~dp0." --exec /bin/bash ./Pruefung/probe-linux.sh
if errorlevel 1 (
  echo NS_LMS_PROBE_STOPP - Bitte die Meldung direkt darueber beachten.
  pause
  exit /b 1
)
echo NS_LMS_PROBE_OK
pause
""".replace('DISTRIBUTION', options.distribution).replace('\n', '\r\n')


def put(name, data, method=zipfile.ZIP_DEFLATED):
    info = zipfile.ZipInfo(PREFIX + name, date_time=(2026, 12, 12, 0, 0, 0))
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=method)


with zipfile.ZipFile(options.output, 'w') as archive:
    put('Start-Leseprobe.cmd', cmd)
    put('LESEN.txt', 'ZIP vollstaendig entpacken und Start-Leseprobe.cmd doppelklicken.\r\n'
        'Die Probe nutzt ' + options.distribution + ' als normaler WSL-Benutzer.\r\n'
        'Sie entpackt Node.js nur voruebergehend. Es werden keine echten Konten benutzt.\r\n'
        'Sie prueft den Anschluss mit einer simulierten Cloud, ohne LM Studio zu starten.\r\n'
        'Erfolgsmeldung: NS_LMS_PROBE_OK. Technische Hinweise stehen in Plugin/README.md.\r\n')
    put('Pruefung/' + NODE_FILE, runtime, zipfile.ZIP_STORED)
    put('Pruefung/probe-linux.sh', (ROOT / 'tools/probe-linux.sh').read_bytes())
    put('Pruefung/probe.cjs', probe)
    put('Pruefung/probe.sha256', hashlib.sha256(probe).hexdigest() + '  probe.cjs\n')
    for f in ('index.cjs.LEGAL.txt', 'probe.cjs.LEGAL.txt'):
        put('Pruefung/Lizenzen/' + f, (ROOT / 'dist' / f).read_bytes())
    lock = json.loads((ROOT / 'package-lock.json').read_text(encoding='utf-8'))
    for package, details in sorted(lock['packages'].items()):
        if not package or details.get('dev'):
            continue
        path = ROOT / package
        docs = [x for x in path.iterdir() if x.name.lower().startswith(('license', 'notice', 'licence'))]
        if not docs:
            raise SystemExit('Fehlende Lizenz für ' + package)
        for doc in sorted(docs):
            name = package.replace('node_modules/', '').replace('/', '_') + '-' + details['version']
            put('Pruefung/Lizenzen/' + name + '/' + doc.name, doc.read_bytes())
    for name in ['QUICKSTART.en.md', 'TOOLS.en.md', 'tests/quickstart.test.cjs',
                 'HUB.md', 'FREIGABE.md', 'src/tools.ts', 'src/feedback.ts', 'src/transfer.ts', 'setup/access.cjs',
                 'tests/grants.test.cjs', 'tests/transfer.test.cjs', 'README.md', 'PRUEFUNG.md', 'REUSE.toml', 'package.json', 'package-lock.json', 'manifest.json',
                 'tsconfig.json', 'src/index.ts', 'src/fields.ts', 'tests/fields.test.cjs', 'src/launch.ts', 'src/core.generated.ts',
                 'src/setup.ts', 'src/startup.ts', 'src/runtime.ts', 'src/setup.generated.ts', 'setup/entry.cjs', 'setup/view.html',
             'setup/messages.json', 'tools/preview.cjs', 'tests/i18n-fixture.cjs', 'tests/i18n.test.cjs', 'tests/service.test.cjs', 'tests/startup.test.cjs', 'tests/feedback.test.cjs',
                 'tests/setup.test.cjs', 'tests/runtime.test.cjs', 'tools/embed.cjs',
                 'tests/fixture.cjs', 'tests/session.test.cjs', 'fixtures/catalogue.json',
                 'tools/prepare.py', 'tools/package.py', 'tools/build-plugin.py', 'tools/probe-linux.sh']:
        put('Plugin/' + name, (ROOT / name).read_bytes())
    for doc in sorted((ROOT / 'notices').rglob('*')):
        if doc.is_file():
            put('Plugin/' + doc.relative_to(ROOT).as_posix(), doc.read_bytes())
print(options.output.name, hashlib.sha256(options.output.read_bytes()).hexdigest())
