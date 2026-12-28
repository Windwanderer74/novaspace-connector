// SPDX-License-Identifier: AGPL-3.0-or-later
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import grants from './plugin/source/leserechte.cjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const dir=join(root,'plugin');
const meta=path=>JSON.parse(readFileSync(join(dir,path),'utf8'));
const digest=path=>createHash('sha256').update(readFileSync(join(dir,path))).digest('hex');
const manifest=meta('manifest.json');
assert.equal(manifest.owner+'/'+manifest.name,'novaspace/connector');
assert.ok(Number.isSafeInteger(manifest.revision) && manifest.revision>0);
assert.equal(meta('package.json').novaSpaceCore,grants.REQUIRED_CORE_VERSION);
const version=meta('package.json').version;
assert.match(version,/^[0-9]+[.][0-9]+[.][0-9]+$/);
for (const prefix of ['../','']) {
  const pkg=meta(prefix+'package.json');
  const lock=meta(prefix+'package-lock.json');
  assert.equal(pkg.version,version,prefix+'package.json');
  assert.equal(lock.version,version,prefix+'package-lock.json');
  assert.equal(lock.packages[''].version,version,prefix+'package-lock.json root');
}
const home=mkdtempSync(join(tmpdir(),'novaspace-plugin-build-'));
const run=(...args)=>execFileSync(process.execPath,args,{
  cwd:dir, stdio:'inherit',env:{...process.env,HOME:home,USERPROFILE:home,LOCALAPPDATA:home}
});
try {
  run(join(root,'node_modules/typescript/bin/tsc'),'--project','tsconfig.json');
  run('text-build.mjs');
  run('build.mjs');
  assert.equal(digest('plugin.cjs'),'8cdcac05371ff7e5e4699ea8a29850e6ea8847f1a516148c17f50260c475e424');
  assert.equal(digest('source/leserechte.cjs'),'c215e8e2da72d6fc24f55f35070ace728c9ac7d3a40009b54aa1781d6707f09f');
  if(process.argv.includes('--test')) run('--test','--test-reporter=tap','build/tests/integration.test.cjs','build/tests/language.test.cjs');
} finally {rmSync(home,{force:true,recursive:true})}
