import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const url='http://127.0.0.1:4203/?horror=jungle';
const profile=await mkdtemp(join(tmpdir(),'odisha-chrome-'));
const server=spawn('python3',['-m','http.server','4203','--bind','127.0.0.1','--directory','play-test'],{stdio:'ignore'});const browser=spawn(process.env.CHROME_BIN||'google-chrome',[
 '--headless=new','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--no-sandbox',
 '--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1000,700',
 '--remote-debugging-port=9379','--user-data-dir='+profile,'about:blank',
 ],{stdio:['ignore','ignore','pipe'],windowsHide:true});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let startup='';
browser.stderr.on('data',data=>{startup=(startup+data).slice(-1200);if(/DevTools|ERROR/.test(data.toString()))console.log(data.toString().slice(0,150))});const errors=[];
let socket;
try{
 let page;
 for(let i=0;i<180&&!page;i++){
  if(browser.exitCode!==null)throw Error('Chrome exited before DevTools: '+browser.exitCode+' '+startup.slice(-640));
  try{page=(await (await fetch('http://127.0.0.1:9379/json/list')).json()).find(x=>x.type==='page');}
  catch{await wait(200);}
 }
 assert.ok(page,'Chrome debugger did not start '+startup.slice(-640));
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
   if(await run('document.documentElement?.dataset.game==="ready"&&!document.getElementById("start")?.disabled'))return;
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
const rigs=()=>run("[document.documentElement.dataset.mohini,document.documentElement.dataset.vimla]");
for(let i=0;i<60&&(await rigs()).includes('loading');i++)await wait(250);
assert.deepEqual(await rigs(),['ready','ready']);
console.log('Both forest ghost rigs loaded');
await act("start");await wait(1300);
assert.equal(await status(),'run');
// Orbit through a complete revolution, release, then reset without moving.
await run(`window.pointerTrace=[];for(const type of ['pointerdown','pointermove','pointerup','lostpointercapture'])document.addEventListener(type,e=>{if(pointerTrace.length<12)pointerTrace.push([type,e.target.id,e.target.className,e.pointerId,e.buttons,e.clientX,e.clientY,innerWidth,innerHeight])},true)`);
const bearing=()=>run("Number(document.querySelector('#conch').dataset.bearing)");
await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,x:860,y:315});
for(const [x,angle] of [[680,90],[500,180],[320,270],[140,0]]){
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x,y:315});
 for(let i=0;i<20&&await bearing()!==angle;i++)await wait(100);
 assert.equal(await bearing(),angle,JSON.stringify([angle,await bearing(),await run("pointerTrace"),errors]).slice(0,1100));
}
await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:140,y:315});
await key('KeyX','x');
console.log('Full mouse orbit passed');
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
await nc('mohini');await wait(850);assert.equal(await status(),'intro');
await act('again');await wait(900);assert.equal(await status(),'lodge');await snap('lodge');
await key('KeyV','v');await wait(450);await snap('desk');
assert.equal(await run("document.querySelector('#conch').dataset.view"),"first");
// Start directly on the reticle. No HUD child may swallow a camera drag.
const cy=await run('innerHeight/2');
await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,x:500,y:cy});
await call('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:320,y:cy});
for(let i=0;i<25&&await bearing()!==90;i++)await wait(100);
assert.equal(await bearing(),90);
await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:320,y:cy});
await key('KeyX','x');await key('Tab','Tab');assert.equal(await status(),'plan');await snap('plan');
await key('Tab','Tab');assert.equal(await status(),'lodge');
await act('pause');await act('back');
for(const i of [1,2,3,4,5,6]){
 await run("localStorage.setItem('odisha-jungle-1','"+i+"')");
 if(i===4){
  await call("Emulation.setDeviceMetricsOverride",{width:820,height:390,deviceScaleFactor:1,mobile:true});
  await call("Emulation.setTouchEmulationEnabled",{enabled:true});
 }else if(i===5){
  await call('Emulation.clearDeviceMetricsOverride');await call("Emulation.setTouchEmulationEnabled",{enabled:false});
 }
 await nc('forest');await act('resume');await wait(450);assert.equal(await status(),'run');await snap('zone'+i);
 await act('pause');await act('back');
}
// Exercise the real DOM, checkpoint persistence and both locks at accelerated time.
const playThrough=async(jungle=false)=>{
 const {escapeRoute}=await import('./hollow.js'),{barricades,tasks,logs}=await import('./hollow-route.js');
 const shell=document.createElement('div'),api={text:t=>t.en,hero:()=>'mousi',autoAudio(){},audio:()=>null};
 const r=escapeRoute(shell,api,()=>{},()=>false);
 const press=(code,type='keydown')=>r.press({code,type,key:code.slice(-1),preventDefault(){},stopImmediatePropagation(){},target:shell});
 const click=id=>r.click({target:shell.querySelector('[data-road='+id+']')});
 const frame=()=>r.frame({render(){}},1/15);
 const data=shell.dataset;
 const report=[];
 const slot='odisha-hollow-1',prior=localStorage.getItem(slot);
 try{
  let finish=false,next=false,saves=[],hunts=0,danger=false;
  const story={read:()=>0,write:i=>saves.push(i),finish:()=>finish=true,next:()=>next=true};
  r.open(jungle,jungle?story:null);if(!jungle)click('level');click('start');press('KeyW');press('ShiftLeft');
  let lane=0;
  for(let tick=0;tick<7500;tick++){
   frame();
   if(data.road==='radio'){
    press(jungle?'Digit2':'Digit1');
    if(jungle){
     const walk=(k,n)=>{press(k);for(let i=0;i<n;i++)frame();press(k,'keyup');};
     const check=mode=>{if(data.road!==mode)throw Error(mode+' expected, got '+data.road+' '+shell.textContent.slice(0,150));};
     check('lodge');walk('KeyA',5);walk('KeyW',6);press('KeyE');check('book');press('KeyE');
     walk('KeyD',5);walk('KeyW',46);walk('KeyD',30);walk('KeyW',7);press('KeyE');check('timer');
     press('KeyE');check('timer');
     for(let i=0;i<5&&data.road==='timer';i++){press('ArrowRight');press('KeyE');}
     check('lodge');walk('KeyS',7);walk('KeyA',60);walk('KeyW',7);press('KeyE');
     walk('KeyS',7);walk('KeyD',30);walk('KeyW',29);
     walk('KeyA',30);walk('KeyW',6);press('KeyE');check('journal');press('KeyE');
     walk('KeyS',6);walk('KeyD',30);walk('KeyW',13);
     walk('KeyA',9);press('KeyE');frame();
     if(!shell.querySelector('#hrWhere').textContent.includes('Dispatch'))throw Error('Missing rescue call');
     walk('KeyD',16);press('KeyE');frame();
     if(data.lodge!=='4')throw Error('Breaker failed '+shell.textContent);
     walk('KeyA',7);press('ShiftLeft');walk('KeyW',48);
     for(let i=0;i<32&&!shell.querySelector('#hrWhere').textContent;i++)frame();
     const clue=shell.querySelector('#hrWhere').textContent;
     if(!clue)throw Error('No knocks');
     if(!clue.includes('Centre'))walk(clue.includes('Left')?'KeyA':'KeyD',13);
     press('KeyE');check('run');
    }
    press('KeyW');press('ShiftLeft');lane=0;continue;
   }
   if(data.road==='caught')throw Error('Caught at '+data.metres);
   if(data.road==='won')break;
   const d=Number(data.metres),step=Number(data.checkpoint),[end,x]=tasks[step];
   if(jungle&&logs.some(x=>x>d&&x-d<=4))press('Space');
   if(shell.querySelector('#hrThreat').textContent){if(!danger)hunts++;danger=true}else danger=false;
   if(shell.querySelector('#hrThreat').textContent.includes('Behind')&&parseInt(shell.querySelector('#hrThreat').textContent.split('·')[1])<8)press('KeyQ');
   const block=barricades.find(o=>o.d>d-3&&o.d-d<13);
   let goal=block?-block.side:Math.sign(x)||-1;
   if(step===6&&d>=2390)goal=0;
   if(goal!==lane){
    press('KeyD','keyup');press('KeyA','keyup');
    if(goal)press(goal>0?'KeyD':'KeyA');
    else{
     press(lane===1?'KeyA':'KeyD');
     for(let i=0;i<8;i++)frame();
     press('KeyD','keyup');press('KeyA','keyup');
    }
    lane=goal;
   }
   if(d===end){
    if(jungle&&step===2){press('KeyF');press('KeyE');if(+data.checkpoint!==2)throw Error('Signalled with an unlit lamp');press('KeyF');}
    if(jungle&&step===4){press('KeyE');press('KeyE');if(+data.checkpoint!==4)throw Error('Valve opened early');}
    press('KeyE');
    if(data.road==='radio'){report.push([d,'choice']);continue;}
    if(data.road==='lock'){
     press('Digit2');press('KeyR');
     for(const digit of step===2?'132':'3121')press('Digit'+digit);
    }
    report.push([d,data.road,localStorage.getItem(slot)]);
    if(data.road==='won')break;
    if(+data.checkpoint===step)throw Error('Stuck '+JSON.stringify(report)+' '+shell.querySelector('#hrPrompt')?.textContent);
    press('KeyW');press('ShiftLeft');lane=0;
   }
  }
  if(data.road!=='won')throw Error('Failed at '+data.metres+' '+JSON.stringify(report));
  if(jungle){click('next');return {finish,next,saves,hunts,d:Number(data.metres)}}
  return report;
 }finally{if(prior===null)localStorage.removeItem(slot);else localStorage.setItem(slot,prior)}
};
console.log('checkpoints',JSON.stringify(await run('('+playThrough.toString()+')()')));
const chase=await run('('+playThrough.toString()+')(true)');
console.log('Jungle finish',JSON.stringify(chase));
assert.deepEqual(chase,{finish:true,next:true,saves:[0,1,2,3,4,5,6],hunts:11,d:2400});
// Resume an old Platform Two save that used to point at the locker.
await nc("back");
await run(`(()=>{
 const key='odisha-roads-of-home-v1',record=JSON.parse(localStorage.getItem(key));
 record.nightRecord.run.reel=5;record.nightRecord.run.forestStep=3;
 localStorage.setItem(key,JSON.stringify(record));
})()`);
await call('Page.reload');await wait(1500);await ready();await wait(1250);
await act('back');await nc('resume');assert.equal(await status(),'intro');
await act('resume');await wait(600);
assert.equal(await run("document.querySelector('#conch').dataset.metres"),"840");
console.log('Legacy save entered the forest');
console.log('test complete',JSON.stringify(errors).slice(0,490));
assert.equal(errors.length,0);
}finally{socket?.close();browser.kill();server.kill()}