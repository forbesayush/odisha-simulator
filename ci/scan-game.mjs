import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {dirname,resolve,relative} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import vm from 'node:vm';
if(!vm.SourceTextModule){
 const result=spawnSync(process.execPath,['--experimental-vm-modules',process.argv[1]],{stdio:'inherit'});
 process.exit(result.status??1);
}
let modules=0, links=0;
for(const dir of ['_game','ci']){
 for(const file of readdirSync(dir).filter(f=>/\.m?js$/.test(f))){
  const path=resolve(dir,file),js=readFileSync(path,'utf8');
  new vm.SourceTextModule(js,{identifier:path});
  modules++;
  for(const [,spec] of js.matchAll(/^(?:import|export)\s+(?:[^;\n]*?\s+from\s*)?['"](\.{1,2}\/[^'"]+)['"]/gm)){
   const target=resolve(dirname(path),spec.split('?')[0]);
   assert.ok(existsSync(target),file+' missing '+relative('.',target));
   links++;
  }
 }
}
console.log('Scanned',modules,'JS modules and',links,'local imports');
