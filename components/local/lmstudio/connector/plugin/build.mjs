// SPDX-License-Identifier: AGPL-3.0-or-later
// Run from the plugin source root. The two adjacent CJS files stay external.
import {build} from './build/toolchain/node_modules/esbuild/lib/main.js';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const digest=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
if(await digest('source/textPassages.cjs')!=='0c112373b351755da0812fef91240768b0861ff8feedc300faeb84ffa7e54698')throw Error('textPassages.cjs');
await build({
  entryPoints:['source/index.ts'],outfile:'plugin.cjs',format:'cjs',platform:'node',bundle:true,
  nodePaths:['build/context-build-deps/node_modules'],external:['@lmstudio/sdk'],target:'node22',
  banner:{js:'"use strict";'},charset:'utf8',legalComments:'linked',
  tsconfigRaw:{compilerOptions:{strict:true,alwaysStrict:false,useDefineForClassFields:false}},
  plugins:[{name:'adjacent-runtime',setup(b){
    b.onResolve({filter:/^\.\/(textPassages|leserechte)\.cjs$/},({path})=>({path:'./source/'+path.slice(2),external:true}));
  }}]
});
console.log(await digest('plugin.cjs'),'plugin.cjs');
