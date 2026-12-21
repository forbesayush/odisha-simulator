// Render the real rigs, camera, and lighting for chase states that fly by in a playthrough.
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir='play-test',profile=await mkdtemp(join(tmpdir(),'nuanai-views-'));
const html=await readFile(join(dir,'index.html'),'utf8');
const imports=html.match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
const script=`
import * as T from 'three';
import {lodgeWorld} from './lodge-world.js';
import {lodgeStart,useLodge} from './lodge.js';
import {apparition} from './mohini.js';
async function capture(){
 const ghost=await apparition();
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(760,440);
 const player=new T.Group(),draw=lodgeWorld(),view={yaw:0,pitch:0,zoom:1};
 const q=Object.assign(lodgeStart(),{stage:4,x:1.95,z:-22,gz:-19,gx:0,blackoutAt:0,t:2,first:false});
 if(useLodge(q)!=='hidden')throw Error('Cannot enter cupboard');
 const frames={};
 for(const mode of ['cover','grab','river']){
  if(mode==='grab'){useLodge(q);q.gz=-21.7;q.gx=1.3;q.grab=.6;}
  if(mode==='river')Object.assign(q,{x:0,z:-31,grab:0,gz:-23,gx:0,lit:true,first:true,pulse:.2,door:1});
  draw(renderer,q,view,player,ghost,false);
  const gl=renderer.getContext();
  if(gl.getError()!==gl.NO_ERROR||renderer.info.render.triangles<1000)throw Error('Incomplete frame '+mode);
  frames[mode]=renderer.domElement.toDataURL('image/jpeg',.78).split(',')[1];
 }
 renderer.dispose();return frames;
}
capture().then(data=>document.body.textContent=JSON.stringify(data)).catch(e=>document.body.textContent=String(e));
`;
const page=join(dir,'lodge-views.html');
await writeFile(page,'<!doctype html><meta charset=utf-8>'+imports+'<body><script type=module>'+script+'</script>');
const server=spawn('python3',['-m','http.server','4298','--bind','127.0.0.1','--directory',dir],{stdio:'ignore'});
let browser;
try{
 const url='http://127.0.0.1:4298/lodge-views.html';
 for(let i=0;i<40;i++){
  try{if((await fetch(url)).ok)break;}catch{}
  await new Promise(r=>setTimeout(r,100));
 }
 browser=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage',
  '--use-angle=swiftshader','--enable-unsafe-swiftshader','--user-data-dir='+profile,'--no-first-run',
  '--virtual-time-budget=12000','--dump-dom',url],{timeout:75000,stdio:['ignore','pipe','ignore']});
 let dom='';for await(const data of browser.stdout)dom+=data;
 const body=dom.match(/<body>([\s\S]*?)<\/body>/)?.[1]||'';
 assert.ok(body.startsWith('{"cover":'),body.slice(0,240));
 const frames=JSON.parse(body);
 assert.equal(new Set(Object.values(frames)).size,3);
 for(const [name,b] of Object.entries(frames)){
  assert.ok(b.startsWith('/9j/')&&b.length>4000,name+' image too small');
  for(let i=0;i<b.length;i+=3000)console.log('FRAME_'+name+' '+b.slice(i,i+3000));
 }
 console.log('Lodge hiding, capture, and river cameras rendered');
}finally{
 server.kill();browser?.kill();await rm(page,{force:true});
 await rm(profile,{recursive:true,force:true,maxRetries:4});
}
