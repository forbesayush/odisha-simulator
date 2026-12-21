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
  // Parse actual imports. A regular expression also matched code inside HTML templates.
  function check(source,base){
   const mod=new vm.SourceTextModule(source,{identifier:path});
   const specs=mod.moduleRequests?.map(r=>r.specifier)??mod.dependencySpecifiers;
   modules++;
   for(const spec of specs){
    if(!spec.startsWith('./')&&!spec.startsWith('../'))continue;
    const target=resolve(base,spec.split('?')[0]);
    assert.ok(existsSync(target),file+' missing '+relative('.',target));
    links++;
   }
  }
  check(js,dirname(path));
  if(file==='lodge-visual.mjs'){
   // The inline module runs beside the packaged game, outside the ci/ directory.
   const inline=js.match(/const script=`([\s\S]*?)`;/);
   assert.ok(inline,'Visual test page module missing');
   check(inline[1],resolve('_game'));
  }
 }
}
console.log('Scanned',modules,'JS modules and',links,'local imports');
