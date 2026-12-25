// SPDX-License-Identifier: AGPL-3.0-or-later
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('.',import.meta.url));
const dir=join(root,'plugin');
const meta=path=>JSON.parse(readFileSync(join(dir,path),'utf8'));
const digest=path=>createHash('sha256').update(readFileSync(join(dir,path))).digest('hex');
const manifest=meta('manifest.json');
assert.equal(manifest.owner+'/'+manifest.name,'novaspace/connector');
assert.equal(manifest.revision,38);
assert.equal(meta('package.json').version,'0.1.38');
assert.equal(meta('package-lock.json').packages[''].version,'0.1.38');
const home=mkdtempSync(join(tmpdir(),'novaspace-plugin-build-'));
const run=(...args)=>execFileSync(process.execPath,args,{
  cwd:dir, stdio:'inherit',env:{...process.env,HOME:home,USERPROFILE:home,LOCALAPPDATA:home}
});
try {
  run(join(root,'node_modules/typescript/bin/tsc'),'--project','tsconfig.json');
  run('text-build.mjs');
  run('build.mjs');
  assert.equal(digest('plugin.cjs'),'b90d4ba34fca880aa8f1dbb42fa0485ebce4fc918e913072e55933e939c56f6c');
  assert.equal(digest('source/leserechte.cjs'),'515424510606ac43547212f88316189ec7a8ee2850c8526d628f4eea032da374');
  if(process.argv.includes('--test')) run('--test','--test-reporter=tap','build/tests/integration.test.cjs','build/tests/language.test.cjs');
} finally {rmSync(home,{force:true,recursive:true})}
