import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const url='http://127.0.0.1:4203/?horror=run';
const profile=await mkdtemp(join(process.cwd(),'odisha-chrome-'));
const server=spawn('python3',['-m','http.server','4203','--bind','127.0.0.1','--directory','play-test'],{stdio:'ignore'});const browser=spawn('google-chrome',[
 '--headless=new','--no-first-run','--disable-background-networking','--no-sandbox',
 '--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1000,700',
 '--remote-debugging-port=9379','--user-data-dir='+profile,'about:blank',
 ],{stdio:['ignore','ignore','pipe'],windowsHide:true});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
browser.stderr.on('data',data=>{if(/DevTools|ERROR/.test(data.toString()))console.log(data.toString().slice(0,150))});const errors=[];
let socket;
try{
 let page;
 for(let i=0;i<60&&!page;i++){
  try{page=(await (await fetch('http://127.0.0.1:9379/json/list')).json()).find(x=>x.type==='page');}
  catch{await wait(200);}
 }
 assert.ok(page,'Chrome debugger did not start');
 socket=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
 let id=0;
 const callbacks=new Map();
 socket.onmessage=event=>{
  const message=JSON.parse(event.data);
  if(message.id){
   callbacks.get(message.id)?.(message);
   callbacks.delete(message.id);
  }
  if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails);
  if(false&&message.method==='Log.entryAdded'&&message.params.entry.level==='error')errors.push(message.params.entry.text);
  if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')errors.push(message.params.args.map(x=>x.description||x.value));
 };
 const call=(method,params={})=>new Promise((resolve,reject)=>{
  const next=++id;
  callbacks.set(next,msg=>msg.error?reject(new Error(JSON.stringify(msg.error))):resolve(msg.result));
  socket.send(JSON.stringify({id:next,method,params}));
 });
 const run=async expression=>{
  const value=await call('Runtime.evaluate',{expression,userGesture:true,returnByValue:true,awaitPromise:true});
  if(value.exceptionDetails)throw new Error(value.exceptionDetails.exception?.description||value.exceptionDetails.text);
  return value.result.value;
 };
 const ready=async()=>{
  for(let i=0;i<60;i++){
   if(await run('document.documentElement.dataset.game==="ready"&&!document.getElementById("start").disabled'))return;
   await wait(250);
  }
  throw new Error('Game did not initialize '+JSON.stringify({errors,page:await run('({url:location.href,body:document.body?.innerText.slice(0,600)})')}));
 };
 const click=id=>run('document.getElementById('+JSON.stringify(id)+').click()');
 const text=id=>run('document.getElementById('+JSON.stringify(id)+').textContent');
 const open=async()=>{
  const navigation=await call('Page.navigate',{url});
  if(navigation.errorText)throw new Error(JSON.stringify(navigation));
  await wait(1200);await ready();
 };
 const storage='odisha-roads-of-home-v1';
 const saved=()=>run('JSON.parse(localStorage.getItem('+JSON.stringify(storage)+'))');
 const save=()=>run('document.dispatchEvent(new Event("visibilitychange"))');
 const key=async(code,key,duration=0)=>{
  await call('Input.dispatchKeyEvent',{type:'rawKeyDown',code,key});
  if(duration)await wait(duration);
  await call('Input.dispatchKeyEvent',{type:'keyUp',code,key});
 };
 const snap=async name=>{
  await wait(650);
  const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:63});
  for(let i=0;i<data.length;i+=3000)console.log('FRAME_'+name+' '+data.slice(i,i+3000));
 };
await call('Page.enable');await call('Runtime.enable');await open();
const act=id=>run("document.querySelector('button[data-road="+id+"]').click()");
const status=()=>run("document.querySelector('#conch').dataset.road");
await wait(2100);console.log('opened',await status(),errors.slice(-1));await snap('entry');
assert.equal(await status(),'intro');
await act("start");await wait(1300);
assert.equal(await status(),'run');
const peak=await run(`(async()=>{
 const {channel}=await import('./mix.js'),bus=channel('effects');
 if(!bus)return 0;
 const a=bus.context.createAnalyser();bus.connect(a);
 await new Promise(r=>setTimeout(r,650));const data=new Float32Array(a.fftSize);
 a.getFloatTimeDomainData(data);bus.disconnect(a);return Math.max(...data.map(Math.abs));
})()`);
console.log('effects peak',peak);assert.ok(peak>.0001);await snap("path");
await key("KeyW","w",1450);
console.log("advance",await run("document.querySelector('#conch').dataset.metres"));
await act('pause');await act("back");
const nc=id=>run("document.querySelector('[data-do="+id+"]').click()");
await nc('mohini');await wait(1400);if(await run("!!document.querySelector('[data-do=skip]')"))await nc('skip');await snap("railway");
await nc('pause');await nc('back');await click('nightStart');
for(const i of [1,2,3,4,5,6]){
 await run("localStorage.setItem('odisha-hollow-1','"+i+"')");
 if(i===4){
  await call("Emulation.setDeviceMetricsOverride",{width:820,height:390,deviceScaleFactor:1,mobile:true});
  await call("Emulation.setTouchEmulationEnabled",{enabled:true});
 }else if(i===5){
  await call('Emulation.clearDeviceMetricsOverride');await call("Emulation.setTouchEmulationEnabled",{enabled:false});
 }
 await nc('forest');await act('resume');await wait(450);assert.equal(await status(),'run');await snap('zone'+i);
 await act('pause');await act('back');
}
console.log('test complete',JSON.stringify(errors).slice(0,490));
assert.equal(errors.length,0);
}finally{socket?.close();browser.kill();server.kill()}