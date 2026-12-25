// SPDX-License-Identifier: AGPL-3.0-or-later
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {build} from './build/toolchain/node_modules/esbuild/lib/main.js';

const output = 'source/textPassages.cjs';
const {outputFiles: [{contents}]} = await build({
  absWorkingDir: resolve('build'),
  entryPoints: ['work-lm24-r33/source/textPassages.cjs'],
  nodePaths: [resolve('build/work-lm24/node_modules')],
  write: false, bundle: true, platform: 'node', format: 'cjs',
  target: 'node22', charset: 'utf8', legalComments: 'none',
  tsconfigRaw: {compilerOptions: {strict: true, alwaysStrict: false, useDefineForClassFields: false}},
});
const hash = createHash('sha256').update(contents).digest('hex');
if (hash !== '0c112373b351755da0812fef91240768b0861ff8feedc300faeb84ffa7e54698') {
  throw new Error('Unexpected textPassages.cjs build digest');
}
try {
  await writeFile(output, contents, {flag: 'wx'});
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}
if (!(await readFile(output)).equals(contents)) throw new Error('Existing textPassages.cjs differs');
console.log(hash, output);
