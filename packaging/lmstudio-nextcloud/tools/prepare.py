# SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Extract only the verified connector and test catalogue from the public release."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PILOT = json.loads((ROOT / "package.json").read_bytes())["novaSpaceCoreBase"]
PREFIX = f"novaspace-mcp-{PILOT}/"
ZIP_HASH = '69d5370d4202b3e77263f661101dfff778272ee0ba5e6c534a9db35e56d4e3fe'
CORE_HASH = 'fc2c18f312737c871a3be6d89cf196ff6fec429e67188893286db26bc1936d74'


def check(data, expected):
    if hashlib.sha256(data).hexdigest() != expected:
        raise SystemExit('SHA-256 stimmt nicht. Vorbereitung abgebrochen.')


if len(sys.argv) != 2:
    raise SystemExit('python3 tools/prepare.py PFAD-ZUM-RELEASE-ZIP')

with Path(sys.argv[1]).open('rb') as handle:
    check(handle.read(), ZIP_HASH)
    with zipfile.ZipFile(handle) as archive:
        core = archive.read(PREFIX + 'connector.cjs')
        check(core, CORE_HASH)
        repair = json.loads((ROOT / 'tools/core-r2-r4.json').read_bytes())
        check(core, repair['before'])
        for old, new in repair['patches']:
            old, new = old.encode('utf-8'), new.encode('utf-8')
            if core.count(old) != 1: raise SystemExit('R2-R4: Ausgangsabschnitt nicht eindeutig.')
            core = core.replace(old, new, 1)
        check(core, repair['after'])
        # Import as data, so the LM Studio bundler does not need an asset directory.
        (ROOT / 'src/core.generated.ts').write_text(
            'export const core: string = ' + json.dumps(core.decode('utf-8')) + ';\n',
            encoding='utf-8')
        (ROOT / 'fixtures').mkdir(exist_ok=True)
        (ROOT / 'fixtures/catalogue.json').write_bytes(
            archive.read(PREFIX + 'src/lib/connection-functions.json'))
        for entry in archive.namelist():
            name = entry.removeprefix(PREFIX)
            if name in ('LICENSE', 'connector.cjs.LEGAL.txt') or name.startswith('licenses/'):
                target = ROOT / 'notices' / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(archive.read(entry))
print(f'MCP {PILOT} · Archiv, Ausgangskern und interner R2-R4-Kern geprüft')
