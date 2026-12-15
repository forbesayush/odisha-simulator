import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const directory=resolve(process.argv[2]||'extracted');
const project=await readFile(join(directory,'blender','odisha-asset-library.blend'));
assert.equal(project.subarray(0,7).toString(),'BLENDER');
console.log('Extracted an editable Blender project.');

const profile=await mkdtemp(join(tmpdir(),'odisha-chromium-'));
const game='http://127.0.0.1:44173/';
const server=spawn(process.execPath,[join(directory,'browser','serve.mjs')],{
 env:{...process.env,ODISHA_PORT:'44173'},stdio:'inherit',
});
let browser;
let socket;
let browserExited;
try{
 const started=await retry(async()=>{
  try{return (await fetch(game)).ok;}
  catch{return false;}
 });
 assert.ok(started,'The extracted game server did not start');

 for(const name of ['cow','deer','dog','mousa','mousi','scooty','wayfinding-sign']){
  const response=await fetch(new URL('assets/blender/'+name+'.glb',game));
  assert.equal(response.status,200,name);
  const model=Buffer.from(await response.arrayBuffer());
  assert.equal(model.subarray(0,4).toString(),'glTF',name);
  assert.equal(model.readUInt32LE(4),2,name);
  assert.equal(model.readUInt32LE(8),model.length,name);
 }
 const response=await fetch(new URL('survival_core.wasm',game));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('content-type'),'application/wasm');
 console.log('The extracted game serves all seven Blender models and the Rust WebAssembly module.');

 browser=spawn(process.env.CHROME_BIN||'google-chrome',[
  '--headless=new','--no-sandbox','--disable-background-networking',
  '--enable-unsafe-swiftshader','--use-angle=swiftshader',
  '--remote-debugging-port=44223','--user-data-dir='+profile,'about:blank',
 ],{stdio:'ignore'});
 browserExited=once(browser,'exit');
 browserExited.catch(()=>{});
 const tab=await retry(async()=>{
  try{return (await (await fetch('http://127.0.0.1:44223/json/list')).json()).find(page=>page.type==='page');}
  catch{return null;}
 });
 assert.ok(tab,'Chromium DevTools did not start');
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{
  socket.addEventListener('open',ok,{once:true});
  socket.addEventListener('error',fail,{once:true});
 });

 const responses=new Map();
 const thrown=[];
 const pending=new Map();
 let id=0;
 socket.addEventListener('message',event=>{
  const message=JSON.parse(event.data);
  if(message.id){pending.get(message.id)?.(message);pending.delete(message.id);}
  if(message.method==='Network.responseReceived'){
   const {url,status}=message.params.response;
   responses.set(url,status);
  }
  if(message.method==='Runtime.exceptionThrown')thrown.push(message.params.exceptionDetails.text);
 });
 const call=(method,params={})=>new Promise((ok,fail)=>{
  const next=++id;
  const timeout=setTimeout(()=>{
   pending.delete(next);
   fail(new Error('Chromium timed out: '+method));
  },15000);
  pending.set(next,message=>{
   clearTimeout(timeout);
   if(message.error)fail(new Error(JSON.stringify(message.error)));
   else ok(message.result);
  });
  socket.send(JSON.stringify({id:next,method,params}));
 });
 const evaluate=async expression=>{
  const result=await call('Runtime.evaluate',{expression,returnByValue:true});
  assert.ok(!result.exceptionDetails,result.exceptionDetails?.exception?.description);
  return result.result.value;
 };
 await call('Runtime.enable');
 await call('Network.enable');
 await call('Page.enable');
 const navigation=await call('Page.navigate',{url:game});
 assert.ok(!navigation.errorText,navigation.errorText);
 assert.ok(await retry(()=>evaluate(`document.documentElement?.dataset.game==='ready' &&
   document.documentElement.dataset.engine==='rust' && !!document.querySelector('#viewport canvas')`)),
 'The game did not initialize WebGL and activate its Rust engine');
 assert.ok(await evaluate(`document.getElementById('explore').click();
   !document.getElementById('hud').hidden`));
 assert.equal(await evaluate(`document.getElementById('switchCharacter').click();
   document.getElementById('switchCharacter').textContent`),'Mousi');
 for(const filename of ['mousa','mousi','scooty','cow','deer','dog']){
  const url=new URL('assets/blender/'+filename+'.glb',game).href;
  assert.ok(await retry(()=>responses.get(url)===200),'The game did not load '+filename);
 }
 assert.equal(responses.get(new URL('survival_core.wasm',game).href),200);
 assert.deepEqual(thrown,[]);
 console.log('Chromium entered Free Roam, switched to Mousi, loaded Blender models, and ran with the Rust engine.');
}finally{
 socket?.close();
 browser?.kill();
 server.kill();
 await browserExited?.catch(()=>{});
 await rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:150});
}

async function retry(attempt){
 for(let count=0;count<100;count++){
  const value=await attempt();
  if(value)return value;
  await wait(200);
 }
 return null;
}
