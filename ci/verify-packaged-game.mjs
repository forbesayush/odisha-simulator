import assert from 'node:assert/strict';
import './check-weather.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const directory=resolve(process.argv[2]||'extracted');
const verifyArt=process.env.ODISHA_ART_EDITION==='1';
const project=await readFile(join(directory,'blender','odisha-asset-library.blend'));
assert.equal(project.subarray(0,7).toString(),'BLENDER');
console.log('Extracted an editable Blender project.');

const profile=await mkdtemp(join(tmpdir(),'odisha-chromium-'));
const chapterIds=['first','cloth','sun','shore','lagoon','shelter'];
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

 const retired=['sedan','traffic/taxi','traffic/suv','traffic/van','traffic/hatchback_sports',
  'blender/scooty','blender/motorbike','blender/ama-city-bus'].map(id=>'assets/'+id+'.glb');
 for(const path of retired)await assert.rejects(readFile(join(directory,'browser','_game',path)),{code:'ENOENT'},path);
 console.log('Confirmed all eight retired vehicles are absent from the archive.');
 if(verifyArt)await assert.rejects(readFile(join(directory,'browser','_game','assets/blender/officer.glb')),{code:'ENOENT'});
 const modelNames=['cow','deer','dog','mousa','mousi','wayfinding-sign'];
 if(verifyArt)modelNames.push('auto-rickshaw','ghats-suv','touring-car','babu','mili','saroj','rina','lata','prakash',
  'metro-taxi','coast-mpv','mukteswar','lingaraj','rajarani','pitha','coconuts','flowers','sun-hall','coastal-scenery','pipili-red','pipili-teal','provisions','homestead','workshop','tiled-roof');
 for(const name of modelNames){
  const response=await fetch(new URL('assets/blender/'+name+'.glb',game));
  assert.equal(response.status,200,name);
  const model=Buffer.from(await response.arrayBuffer());
  assert.equal(model.subarray(0,4).toString(),'glTF',name);
  assert.equal(model.readUInt32LE(4),2,name);
  assert.equal(model.readUInt32LE(8),model.length,name);
  if(name==='coastal-scenery'){
   const json=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)).toString());
   const groups=json.nodes.filter(node=>node.name?.startsWith('cc0_')&&node.children?.length);
   assert.equal(groups.length,27);
   assert.ok(model.length<5*1024*1024,'Scenery exceeds the browser download budget');
   console.log('Verified 27 imported scenery groups in '+model.length+' bytes.');
  }
  if(verifyArt&&['mousa','mousi','babu','mili','saroj','rina','lata','prakash'].includes(name)){
   const json=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)).toString());
   assert.ok(json.skins?.some(skin=>skin.joints.length>=13),name+' has an articulated skin');
   assert.ok(json.meshes.some(mesh=>mesh.primitives.some(p=>p.attributes.JOINTS_0!==undefined&&p.attributes.WEIGHTS_0!==undefined)));
  }
 }
 const response=await fetch(new URL('survival_core.wasm',game));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('content-type'),'application/wasm');
 console.log('The extracted game serves '+modelNames.length+' GLB files and the Rust WebAssembly module.');

 browser=spawn(process.env.CHROME_BIN||'google-chrome',[
  '--headless=new','--autoplay-policy=no-user-gesture-required','--no-sandbox','--disable-background-networking',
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
  if(message.method==='Runtime.exceptionThrown'){
   const details=message.params.exceptionDetails;
   console.error(details.exception?.description||details.text);
   thrown.push(details.text);
  }
  if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error'){
   const error=message.params.args.map(arg=>arg.value).join(' ');
   if(/shader|WebGLProgram/i.test(error))thrown.push(error);
  }
 });
 const call=(method,params={})=>new Promise((ok,fail)=>{
  const next=++id;
  const timeout=setTimeout(()=>{
   pending.delete(next);
   fail(new Error('Chromium timed out: '+method));
  },method==='Runtime.evaluate'&&params.awaitPromise?90000:method==='Page.captureScreenshot'?35000:15000);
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
 if(verifyArt)await call('Page.addScriptToEvaluateOnNewDocument',{source:`
  const gl=WebGL2RenderingContext.prototype;
  for(const method of ['drawElementsInstanced','drawArraysInstanced']){
   const draw=gl[method];
   gl[method]=function(...args){
    if(document.documentElement.dataset.scenery==='27')window.sceneryDraws=(window.sceneryDraws||0)+1;
    return draw.apply(this,args);
   };
  }
 `});
 const navigation=await call('Page.navigate',{url:game});
 assert.ok(!navigation.errorText,navigation.errorText);
 assert.ok(await retry(()=>evaluate(`document.documentElement?.dataset.game==='ready' &&
   document.documentElement.dataset.engine==='rust' && !!document.querySelector('#viewport canvas')`)),
 'The game did not initialize WebGL and activate its Rust engine');
 if(verifyArt){
  assert.ok(await retry(()=>evaluate("window.sceneryDraws>0")),'Scenery did not load and render');
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.stride==='captured' && document.documentElement.dataset.market==='ready' && document.documentElement.dataset.traffic==='30'")),'Buildings, hosts, traffic or captured strides unavailable');
  assert.ok(await retry(()=>evaluate(`(()=>{
   const d=document.documentElement.dataset;
   return d.sceneryComplete==='true' && d.ambassador==='ready' && ['village-pump','ricksha','mandapa','vendor','hut','construction','villa','terrace','heritage','courtyard','bhelpuri'].every(name=>d.odishaModels?.split(',').includes(name)) && d.canopyModels==='9' && d.herdModels==='6' && Number(d.trees)>180 && Number(d.houses)>18 && Number(d.understory)>500;
  })()`)),'District models or roadside placements missing');
  assert.equal(await evaluate('document.documentElement.dataset.coachbuilt'),'24');
  for(const name of ['city','creta','wagonr','nano','auto']){
   assert.equal(responses.get(new URL('assets/fleet/'+name+'.glb',game).href),200);
  }
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.fleet==='ready'&&document.documentElement.dataset.officers==='8'&&document.documentElement.dataset.scooty==='ola'&&document.documentElement.dataset.collection==='11'&&document.documentElement.dataset.odia==='ready'")),'Missing coast models or Odia typeface');

  const stems=[...chapterIds.flatMap(id=>['open','reply-mousa','reply-mousi','end','handoff'].map(k=>id+'-'+k)),'shore-last','finale-0','finale-1','finale-2'];
  for(const id of ['wick','echo','thread','pennant','slate'])for(let k=0;k<4;k++)stems.push('court-'+id+'-'+k);
  for(const k of ['intro','signal','west','east','ring','rescue','safe','home','alone','caught','petals','water','flame','woven','filled','lit'])stems.push('conch-'+k);
  for(const k of ['arrival','showing','rollcall','ticketHome'])stems.push('conch-'+k);
  for(let k=0;k<21;k++)if(k%7!==6)stems.push('conch-tape'+k);
  const speechFiles=stems.flatMap(key=>['or','en','hi'].map(code=>key+'-'+code));
  assert.equal(speechFiles.length,276);
  for(const voice of ['market','crossing','coast','kitchen',...speechFiles]){
   const sound=await fetch(new URL('assets/voices/'+voice+'.wav',game));
   assert.equal(sound.status,200,voice);
   const bytes=Buffer.from(await sound.arrayBuffer());
   let peak=0;
   for(let i=44;i+1<bytes.length;i+=2)peak=Math.max(peak,Math.abs(bytes.readInt16LE(i)));
   assert.ok(peak>200,'silent '+voice);
   assert.ok(bytes.length>9000&&bytes.subarray(0,4).toString()==='RIFF',voice);
  }
  console.log('Rendered the world and loaded all traffic models, captured strides and market hosts.');
 }
 assert.ok(await evaluate(`document.getElementById('explore').click();
   !document.getElementById('hud').hidden`));
 assert.equal(await evaluate(`document.getElementById('switchCharacter').click();
   document.getElementById('switchCharacter').textContent`),'Mousi');
 if(verifyArt){
  for(const filename of ["traffic-officer","road-bike","thar","city-bus","mousi","mousa","urban","ola","shrine0","shrine1","shrine2"]){
   const url=new URL('assets/collection/'+filename+'.glb',game).href;
   assert.equal(responses.get(url),200,filename);
  }
 }
 for(const filename of ['Cow','Bull','Deer','Stag','Horse','ShibaInu','CommonTree_1','CommonTree_3','CommonTree_5','PalmTree_1','PalmTree_2','PalmTree_3','PalmTree_4','Willow_3','Willow_4']){
  const url=new URL('assets/nature/'+filename+'.glb',game).href;
  assert.ok(await retry(()=>responses.get(url)===200),'The game did not load '+filename);
 }
 assert.equal(responses.get(new URL('survival_core.wasm',game).href),200);
 if(verifyArt){
  for(const material of ['asphalt_02','aerial_grass_rock','coast_sand_05','terlenka']){
   for(const type of ['diff','nor_gl','rough']){
    const url=new URL('assets/surfaces/'+material+'_'+type+'_1k.jpg',game).href;
    assert.ok(await retry(()=>responses.get(url)===200),'The game did not load '+url);
   }
  }
  for(const name of ['mclaren','scorpio','hilux','minivan','motorbike','royal-enfield-bullet','bmw_m3']){
   assert.ok(await retry(()=>responses.get(new URL('assets/fleet/'+name+'.glb',game).href)===200),'Missing fleet model '+name);
  }
  const saveState=()=>evaluate(`document.dispatchEvent(new Event('visibilitychange'));
   JSON.parse(localStorage.getItem('odisha-roads-of-home-v1'))`);
  const key=(type,code,value)=>call('Input.dispatchKeyEvent',{type,code,key:value});
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.coach==='ready' && document.documentElement.dataset.autos==='6' && Number(document.documentElement.dataset.blades)>2000")),'Missing bus, rickshaws or meadow geometry');
  assert.ok(await evaluate("!document.querySelector('#broadcast iframe')"),'Video player should start empty');
  await evaluate("document.getElementById('sound').click()");
  assert.ok(await retry(()=>evaluate("['thunder','rain','crowd','surf'].every(k=>document.documentElement.dataset[k]==='field')")),'Field recordings did not decode');
  const mixList=await (await fetch(new URL('assets/sound/manifest.json',game))).json();
  assert.equal(Object.keys(mixList).length,32);
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.score==='home'")),'Free roam music did not decode');
  await evaluate(`document.getElementById('journalToggle').click();
    document.querySelector('#sections [data-page=radio]').click();
    const slider=document.getElementById('volume-music');
    slider.value=51;slider.dispatchEvent(new Event('input'));slider.dispatchEvent(new Event('change'))`);
  assert.equal((await saveState()).mix.music,51);
  await thumbnail('mixer');
  await evaluate("document.getElementById('resetMix').click();document.getElementById('close').click()");
  assert.equal((await saveState()).mix.music,44);
  assert.ok(await evaluate("!document.documentElement.dataset.voice"),'Unexpected synthesized greeting');
  const weatherMode=mode=>evaluate(`document.getElementById('journalToggle').click();document.getElementById('forecast').value='${mode}';document.getElementById('forecast').dispatchEvent(new Event('change'));document.getElementById('close').click()`);
  await evaluate("document.getElementById('journalToggle').click();document.querySelector('#sections [data-page=bindings]').click();document.querySelector('[data-bind=W]').click()");
  await key('rawKeyDown','KeyS','s');await key('keyUp','KeyS','s');
  const bindings=(await saveState()).bindings;
  assert.equal(bindings.W,'S');assert.equal(bindings.S,'W');
  await evaluate("document.getElementById('resetKeys').click();document.getElementById('close').click()");
  assert.equal((await saveState()).bindings.W,'W');
  console.log('Verified the journal key swap and reset.');
  await evaluate("document.getElementById('skyButton').click()");
  assert.equal(await evaluate("document.getElementById('journal').dataset.page"),'conditions');
  const paused=await saveState();
  for(const mode of ['mist','rain','clear','auto','thunder']){
   await evaluate(`document.querySelector('#presets [data-sky="${mode}"]').click()`);
   const preview=await saveState();
   assert.equal(preview.weather.mode,mode);
   assert.equal(preview.weather.elapsed,paused.weather.elapsed);
   assert.equal(preview.hour,paused.hour);
   if(mode!=='auto')assert.equal(await evaluate('document.documentElement.dataset.sky'),mode);
   if(mode==='rain'||mode==='thunder')assert.ok(preview.weather.rain>.5);
   if(mode==='clear')assert.equal(preview.weather.rain,0);
  }
  await evaluate("document.getElementById('close').click()");
  console.log('All weather presets apply while the journal pauses gameplay.');
  await simulate(3800);await thumbnail('storm');
  assert.equal(await evaluate("document.documentElement.dataset.sky"),'thunder');
  assert.equal(await evaluate("document.documentElement.dataset.clap"),'scheduled');
  assert.equal((await saveState()).weather.mode,'thunder');
  await evaluate("document.getElementById('sound').click()");
  await weatherMode('auto');
  console.log('All four audio beds decoded, storm scheduled thunder, grass and new fleet loaded.');
  const before=await saveState();
  assert.equal(before.mode,'walk','Free Roam starts on foot');
  // The game caps delta at 200ms. Count simulated time, including under
  // software WebGL where the first frame can compile many shader variants.
  async function simulate(ms){
   const response=await call('Runtime.evaluate',{expression:`new Promise(resolve=>{
    let last=performance.now(),elapsed=0,frames=0;
    function next(t){
     elapsed+=Math.max(0,Math.min(200,t-last));last=t;frames++;
     if(elapsed>=${ms})resolve({frames,elapsed,speed:document.getElementById('speed').textContent});
     else requestAnimationFrame(next);
    }
    requestAnimationFrame(next);
   })`,awaitPromise:true,returnByValue:true});
   console.log('Simulated input',response.result.value);
  }
  await key('rawKeyDown','KeyW','w');
  await simulate(950);
  await key('keyUp','KeyW','w');
  const after=await saveState();
  assert.ok(Math.hypot(after.car[0]-before.car[0],after.car[1]-before.car[1])>.5,'Mousi should move on foot');
  await simulate(450);
  await thumbnail('saree');
  for(const mode of ['car','scooter','bike']){
   await evaluate(`document.getElementById('travel').click()`);
   if(mode==='car'){
    await evaluate("document.getElementById('journalToggle').click();document.querySelector('[data-body=ghats-suv]').click();document.querySelectorAll('#paints button')[1].click();document.getElementById('close').click()");
    assert.equal((await saveState()).style,'ghats-suv');
    await simulate(400);await thumbnail('suv');
    assert.equal(await evaluate("document.getElementById('vehicle').textContent"),'Thar Roxx');
    await evaluate("document.getElementById('cameraMode').click()");
    await simulate(400);
    assert.ok(await evaluate("!document.getElementById('dashboard').hidden"));
    await thumbnail('dash');
    await evaluate("document.getElementById('cameraMode').click();document.getElementById('cameraMode').click()");
    await simulate(300);
    assert.ok(await evaluate("document.getElementById('cameraMode').textContent.includes('360')"));
    await evaluate("document.getElementById('cameraMode').click()");
   }
   if(mode==='scooter'){
    await simulate(400);await thumbnail('ola');
    await key('rawKeyDown','BracketRight',']');await key('keyUp','BracketRight',']');
    await simulate(300);await thumbnail('wheelView');
    await key('rawKeyDown','BracketRight',']');await key('keyUp','BracketRight',']');
    for(const type of ['urban','ola']){
     await evaluate(`document.getElementById('journalToggle').click();document.querySelector('[data-scooter=${type}]').click();document.getElementById('close').click()`);
     await simulate(400);
     assert.equal((await saveState()).scooterStyle,type);
     assert.equal(await evaluate('document.documentElement.dataset.scooty'),type);
     if(type==='urban')await thumbnail('urban');
    }
   }
   const start=await saveState();
   assert.equal(start.mode,mode);
   await key('rawKeyDown','KeyW','w');
   await simulate(1100);
   await key('keyUp','KeyW','w');
   const finish=await saveState();
   console.log('Vehicle test',mode,start.car,finish.car,finish.account,thrown);
   assert.ok(Math.hypot(finish.car[0]-start.car[0],finish.car[1]-start.car[1])>.5,mode+' should move');
   await key('rawKeyDown','Space',' ');
   assert.ok(await retry(()=>evaluate(`Number(document.getElementById('speed').textContent)<3`)),mode+' should brake');
   await key('keyUp','Space',' ');
  }
  await evaluate('window.beforeReload=true');
  await call('Page.reload');
  assert.ok(await retry(()=>evaluate(`!window.beforeReload && document.documentElement?.dataset.game==='ready' &&
   !document.getElementById('craftRun').disabled`)));
  await evaluate(`document.getElementById('craftRun').click()`);
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.scenery==='27' && window.sceneryDraws>0")));
  assert.match(await evaluate(`document.getElementById('goal').textContent`),/Collect the painted scroll/);
  assert.equal((await saveState()).mode,'scooter');
  const avatarCheck=await call('Runtime.evaluate',{
   expression:`Promise.all([import('three'),import('./actors.js'),import('./driving.js')]).then(async ([{Scene},{makeTraveler},{carState}])=>{
    const actor=makeTraveler(new Scene());
    const walker=actor.root.getObjectByName('Walking avatars');
    const ids=['mousa','mousi'];
    await Promise.all(ids.map(id=>fetch('./assets/blender/'+id+'.glb')));
    return ids.map(id=>{
     actor.update(carState(0,0,0),'walk',true,1/60,id,true);
     return walker.children.filter(child=>child.visible&&child.userData.character).map(child=>child.userData.character);
    });
   })`,awaitPromise:true,returnByValue:true,
  });
  assert.ok(!avatarCheck.exceptionDetails,avatarCheck.exceptionDetails?.exception?.description);
  assert.deepEqual(avatarCheck.result.value,[['mousa'],['mousi']]);
  console.log('Verified Craft Courier, one walker at a time, the car, Scooty, and motorbike.');
  const press=async(code,value)=>{await key('rawKeyDown',code,value);await key('keyUp',code,value);};
  async function shot(kind,line){
   const ready=await retry(()=>evaluate(`(()=>{
    const view=document.getElementById('cut');
    return !view.hidden&&view.dataset.kind==='${kind}'&&view.dataset.line==='${line}'&&view.dataset.frame==='rendered';
   })()`));
   assert.ok(ready,'Missing rendered shot '+kind+' '+line);
   assert.ok(await evaluate(`['speaker','dialogue','next'].every(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return el.innerText.trim()&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;
   })`),'Cropped cutscene controls');
  }
  async function thumbnail(name){
   const {width,height}=await evaluate('({width:innerWidth,height:innerHeight})');
   const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:55,clip:{x:0,y:0,width,height,scale:Math.min(1,790/Math.max(width,height))}});
   for(let i=0;i<data.length;i+=3000)console.log('FRAME_'+name+' '+data.slice(i,i+3000));
  }
  for(let i=0;i<6;i++){
   await evaluate(`document.getElementById('journalToggle').click();document.querySelectorAll('#stories article button')[${i}].click()`);
   await shot('open',0);
   if(i>0){
    await evaluate("document.getElementById('listen').click()");
    assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='"+chapterIds[i]+"-open-en'")),chapterIds[i]);
   }
   if(i===0){
    await evaluate("document.getElementById('voices').value='classic';document.getElementById('voices').dispatchEvent(new Event('change'));document.getElementById('sceneSound').click()");
    assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='first-open-en' && document.documentElement.dataset.score==='first'")),'Opening dialogue or theme missing');
    await thumbnail('opening');
   }
   await press('KeyE','e');await shot('open',1);
   assert.equal(await evaluate("document.getElementById('speaker').textContent"),'Mousi');
   if(i===0){
    assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='first-reply-mousi-en'")),'Reply missing');
    await evaluate("document.getElementById('sceneSound').click()");
    await call('Page.reload');
    assert.ok(await retry(()=>evaluate("document.documentElement?.dataset.game==='ready' && !document.getElementById('start').disabled && !document.getElementById('intro').hidden")));
    await evaluate("document.getElementById('start').click()");
    await shot('open',1);
    await thumbnail('reply');
   }
   await press(i===1?'Escape':'Space',i===1?'Escape':' ');
   assert.ok(await evaluate("document.getElementById('cut').hidden && !document.getElementById('hud').hidden"));
  }
  console.log('Verified every chapter opening, Mousi replies, keyboard controls and reload during dialogue.');
  const setup=await call('Runtime.evaluate',{
   expression:`Promise.all([import('./stories.js'),import('./world.js'),import('./story-encounters.js')]).then(([{stories},{point,yawAt},{finaleAt}])=>{
    const location=at=>{const p=point(at,-5.1);return [p.x,p.z,yawAt(at)];};
    return {chapters:stories.map(story=>({id:story.id,stops:story.stops.map(([at])=>location(at))})),
     finale:location(finaleAt)};
   })`,awaitPromise:true,returnByValue:true,
  });
  assert.ok(!setup.exceptionDetails,setup.exceptionDetails?.exception?.description);
  const {chapters,finale}=setup.result.value;
  const completed=[];
  let sceneNumber=0;
  async function arrive(fixture){
   const {identifier}=await call('Page.addScriptToEvaluateOnNewDocument',{
    source:`localStorage.setItem('odisha-roads-of-home-v1',${JSON.stringify(JSON.stringify(fixture))})`,
   });
   const nextUrl=new URL(game);
   nextUrl.searchParams.set('chapterTest',String(++sceneNumber));
   await call('Page.navigate',{url:nextUrl.href});
   await retry(()=>evaluate(`location.href===${JSON.stringify(nextUrl.href)} &&
     document.documentElement?.dataset.game==='ready'`)).then(value=>assert.ok(value,'Story scene did not load'));
   await call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
   await evaluate(`document.getElementById('start').click()`);
   await key('rawKeyDown','KeyE','e');
   await key('keyUp','KeyE','e');
  }
  for(const chapter of chapters){
   for(const [step,car] of chapter.stops.entries()){
    await arrive({lang:'en',mode:'walk',character:'mousi',story:chapter.id,step,car,complete:completed});
    await shot(step+1<chapter.stops.length?'handoff':'end',0);
    const clip=chapter.id+'-'+(step+1===chapter.stops.length?'end':step===1?'last':'handoff')+'-en';
    assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='"+clip+"'")),clip);
    const state=await saveState();
    if(step+1<chapter.stops.length)assert.equal(state.step,step+1,chapter.id+' handoff');
    else assert.ok(state.complete.includes(chapter.id),chapter.id+' ending');
   }
   completed.push(chapter.id);
  }
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await arrive({lang:'en',mode:'walk',character:'mousi',car:finale,complete:completed,
   account:{cash:250,damage:{car:18,scooter:0,bike:0}}});
  await shot('finale',0);
  assert.match(await evaluate(`document.getElementById('cutName').textContent`),/The lantern comes home/);
  await evaluate(`document.getElementById('next').click()`);
  assert.equal(await evaluate(`document.getElementById('next').textContent`),'Light the lantern');
  await press('Escape','Escape');await shot('finale',1);
  assert.equal((await saveState()).finaleComplete,false);
  await evaluate("document.getElementById('next').click()");
  await shot('finale',2);await simulate(600);
  await thumbnail('lantern');
  await evaluate("document.getElementById('next').click()");
  await call('Emulation.clearDeviceMetricsOverride');
  assert.equal((await saveState()).finaleComplete,true);
  assert.match(await evaluate(`document.getElementById('goal').textContent`),/Story complete/);
  console.log('Completed every character handoff and the finale with its browser save.');
  async function enter(index){
   await evaluate(`document.getElementById('wallet').click();document.querySelectorAll('#addresses button')[${index}].click()`);
   await key('rawKeyDown','KeyW','w');
   await simulate(850);
   await key('keyUp','KeyW','w');
   const atDoor=await saveState();
   console.log('Visit',index,atDoor.car,atDoor.mode,await evaluate("document.activeElement.tagName"));
   assert.ok(await evaluate("document.getElementById('travel').disabled"),'Failed to enter building '+index);
   await key('rawKeyDown','KeyE','e');await key('keyUp','KeyE','e');
   assert.ok(await evaluate("document.getElementById('trade').open"),'Missing host');
  }
  const choose=id=>evaluate(`document.querySelector('[data-choice="${id}"]').click()`);
  const leave=()=>evaluate("document.getElementById('trade').close()");
  const cash=(await saveState()).account.cash;
  await enter(0);await choose('meals');await choose('parcel');await leave();
  assert.equal((await saveState()).account.cash,cash-35);
  await enter(2);await choose('deliver');
  assert.equal((await saveState()).account.cash,cash+45);
  await choose('car');
  const repaired=(await saveState()).account;
  assert.equal(repaired.cash,cash+9);
  assert.equal(repaired.damage.car,0);
  assert.ok(await evaluate(`document.querySelector('[data-choice="car"]').disabled`));
  await leave();
  await enter(1);await choose('sleep');await leave();
  const marketSave=await saveState();
  assert.ok(marketSave.hour>=6.5&&marketSave.hour<7);
  assert.equal(marketSave.finaleComplete,true);
  assert.equal(marketSave.account.parcel,false);
  assert.deepEqual(marketSave.account,repaired);
  await call('Page.reload');
  assert.ok(await retry(()=>evaluate("document.documentElement?.dataset.game==='ready'&&!document.getElementById('intro').hidden")));
  await evaluate("document.getElementById('sandRun').click()");
  await simulate(900);
  await thumbnail('beach');
  assert.equal((await saveState()).mode,'scooter');
  await call('Emulation.setDeviceMetricsOverride',{width:900,height:580,deviceScaleFactor:1,mobile:false});
  await simulate(600);await thumbnail('coast');
  for(const [width,height] of [[844,390],[390,844],[900,580]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   await simulate(250);
   const covered=await evaluate(`['cameraMode','honk','snap','wallet'].filter(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   })`);
   assert.deepEqual(covered,[], 'Controls covered at '+width+' × '+height);
  }
  await key('rawKeyDown','KeyW','w');
  // saveState dispatches visibilitychange, which deliberately releases the throttle.
  for(let i=0;i<16;i++){
   await simulate(1750);
   if(await evaluate("JSON.parse(localStorage.getItem('odisha-roads-of-home-v1'))?.bestSand>0"))break;
  }
  await key('keyUp','KeyW','w');
  const finishRace=await saveState();
  assert.ok(finishRace.bestSand>0,'Sand gates incomplete at '+finishRace.car);
  assert.equal(finishRace.account.cash,marketSave.account.cash+180);
  assert.equal(finishRace.finaleComplete,true);
  console.log('Sand sprint time',finishRace.bestSand);
  for(const key of ['deerGrove','pasture','paddies','fishing','busTrip']){
   await evaluate("document.getElementById('journalToggle').click();document.getElementById('"+key+"').click()");
   await simulate(520);await thumbnail(key);
   const outing=await saveState();assert.equal(outing.mode,'walk');assert.equal(outing.finaleComplete,true);
   if(key==='deerGrove'||key==='pasture'){
    const [x,z]=key==='deerGrove'?[-172,199]:[-349,91];
    assert.ok(Math.hypot(outing.car[0]-x,outing.car[1]-z)<6,'Outing failed '+key);
   }
   if(key==='paddies')assert.equal(await evaluate("document.getElementById('region').textContent"),'Rice fields');
  }
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.courts==='6'&&document.documentElement.dataset.herd==='20'")),'Missing courtyards or wildlife joints');
  const orderCash=(await saveState()).account.cash;
  for(const [i,name] of ['pitha','coconuts','flowers'].entries()){
   await evaluate("document.getElementById('journalToggle').click();document.querySelector('"+(i?'[data-stall='+name+']':'#silk')+"').click()");
   await simulate(410);
   if(i===0){
    await thumbnail('temple');
    assert.equal(await evaluate("document.getElementById('region').textContent"),'Mukteswar');
    assert.ok(!(await evaluate("document.getElementById('goal').textContent")).includes('switch to walking'));
   }
   await key('rawKeyDown','KeyE','e');await key('keyUp','KeyE','e');
   assert.ok(await evaluate("document.getElementById('trade').open"),'Seller '+name);
   await choose(name);
   await choose('silk');
   const progress=await saveState();
   assert.equal(progress.trail.index,i===2?-1:i+1);
   if(i===0){
    await call('Page.reload');
    assert.ok(await retry(()=>evaluate("document.documentElement?.dataset.game==='ready'&&!document.getElementById('intro').hidden")));
    await evaluate("document.getElementById('start').click()");
    assert.equal((await saveState()).trail.index,1);
   }
  }
  const delivered=await saveState();
  assert.ok(delivered.trail.finished&&delivered.trail.flowers);
  assert.equal(delivered.account.cash,orderCash-20-15-12+225);
  // Recover a legacy save written as null coordinates when NaN reached JSON.
  const recoverySeed=await call('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('odisha-roads-of-home-v1',JSON.stringify({mode:'bike',character:'mousi',hour:20.7,car:[null,null,null],account:{cash:164}}))"});
  await call('Page.reload');
  assert.ok(await retry(()=>evaluate("document.documentElement?.dataset.game==='ready'&&!document.getElementById('intro').hidden")));
  await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:recoverySeed.identifier});
  await evaluate("document.getElementById('explore').click()");
  await press('Digit3','3');
  await simulate(410);
  assert.equal((await saveState()).mode,'bike');
  await key('rawKeyDown','KeyW','w');await simulate(480);await key('keyUp','KeyW','w');
  await key('rawKeyDown','KeyS','s');await simulate(1100);await key('keyUp','KeyS','s');
  await key('rawKeyDown','Space',' ');await simulate(650);await key('keyUp','Space',' ');
  const safe=await saveState();
  assert.ok(safe.car.every(Number.isFinite)&&safe.character==='mousi'&&safe.hour>=20.7);
  assert.ok(await evaluate("!document.documentElement.dataset.motionRecovery"));
  const rendered=await call('Runtime.evaluate',{expression:`new Promise(resolve=>requestAnimationFrame(()=>{
   const source=document.querySelector('#viewport canvas'),canvas=document.createElement('canvas');
   canvas.width=64;canvas.height=36;
   const g=canvas.getContext('2d');g.drawImage(source,0,0,64,36);
   const pixels=new Uint32Array(g.getImageData(0,0,64,36).data.buffer);
   resolve(new Set(pixels).size);
  }))`,awaitPromise:true,returnByValue:true});
  assert.ok(rendered.result.value>16,'Night motorbike world rendered flat');
  await thumbnail('nightBike');
  await evaluate("document.getElementById('journalToggle').click();document.getElementById('hindiTrack').click();document.querySelector('[data-id=wick] button').click()");
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='court-wick-0-hi'")),'Hindi temple intro');
  let climbed=await saveState();
  for(let i=0;i<10&&climbed.car[1]>-139.55;i++){
   await key('rawKeyDown','KeyW','w');await simulate(i===0?2900:480);await key('keyUp','KeyW','w');await simulate(140);
   climbed=await saveState();
  }
  assert.equal(await evaluate('document.documentElement.dataset.hall'),'mukteswar');
  assert.ok(climbed.car[1]<-138.5,'stairs not climbed '+climbed.car);
  await thumbnail('mandapa');
  await press('KeyE','e');
  assert.equal((await saveState()).journey.stage,1,'Interact at the lamp inside the hall');
  console.log('Recovered a damaged save and tested night riding through reverse and braking.');
  console.log('Silk delivery, three purchases, a saved checkpoint, six market models and twenty rigged animals verified');
  for(const id of ['odiaNews','hindiNews']){
   const link=await evaluate(`(()=>{
    document.getElementById('journalToggle').click();
    document.getElementById('${id}').click();
    const frame=document.querySelector('#broadcast iframe');
    const address=frame.src;
    document.getElementById('stopNews').click();
    return document.querySelector('#broadcast iframe')?'player still attached':address;
   })()`);
   assert.ok(link.startsWith('https://www.youtube-nocookie.com/embed/'));
  }
  console.log('Verified outings and the two opt-in player controls.');
  const prior=await saveState();
  await evaluate("document.getElementById('nightStart').click()");
  const nightButton=key=>evaluate("document.querySelector('#conch [data-do="+key+"]').click()");
  await nightButton('diff0');
  await nightButton('play');
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='conch-intro-hi'")),'Hindi Puri intro');
  await evaluate("document.querySelector('#conch [data-do=skip]')?.click()");
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.nightModels==='5'")),'Expected all five night market GLBs, including the articulated mask');
  await simulate(460);await thumbnail('nightMarket');
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.villager==='ready'")),'Missing passenger portrait');
  await nightButton('use');
  assert.equal(await evaluate("document.getElementById('conch').dataset.stage"),'visitor');
  await nightButton('leaveSeat');await nightButton('use');await nightButton('accept');
  assert.equal((await saveState()).nightRecord.run.thread,'held');
  await nightButton('view');await nightButton('map');await nightButton('pause');await nightButton('back');
  const returned=await saveState();
  assert.equal(returned.nightRecord.run.difficulty,0);
  assert.equal(returned.journey.stage,prior.journey.stage);
  assert.equal(returned.character,prior.character);
  assert.equal(returned.mode,prior.mode);
  console.log('Verified night market, Hindi prologue and return to the temple story.');
  const seedNight=await call('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('odisha-roads-of-home-v1',JSON.stringify({nightRecord:{run:{difficulty:0,lights:3,wards:0,radio:true,bell:true,rescue:false,items:[],seconds:42,caught:0,pulses:0,marker:'bell'}}}));window.afterBell=true;`});
  await call('Page.reload');
  assert.ok(await retry(()=>evaluate("window.afterBell&&document.documentElement?.dataset.game==='ready'")));
  await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:seedNight.identifier});
  await evaluate("document.getElementById('nightStart').click()");
  await nightButton('resume');
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.nightModels==='5'")));
  for(const [stage,sequence] of [['petals',[1,3,5,6,4,2]],['water',[1,2,3,2,1,2]],['flame',[1,1,1]]]){
   for(let i=0;i<10&&!await evaluate("!!document.getElementById('ncUse').textContent");i++){
    await key('rawKeyDown','KeyW','w');await simulate(380);await key('keyUp','KeyW','w');await simulate(180);
   }
   await nightButton('use');
   assert.equal(await evaluate("document.getElementById('conch').dataset.stage"),stage);
   await simulate(320);await thumbnail(stage);
   for(const k of sequence)await nightButton('ward'+k);
   assert.equal(await evaluate("document.getElementById('conch').dataset.stage"),'play');
  }
  assert.equal((await saveState()).nightRecord.run.wards,3);
  console.log('Verified the three street puzzles with all five GLBs and saved progress.');
  await nightButton('pause');await nightButton('back');
  await evaluate("document.getElementById('nightStart').click()");
  await nightButton('restart');await nightButton('mohini');
  assert.ok(await retry(()=>evaluate("document.documentElement.dataset.mohini==='ready' && document.documentElement.dataset.vimla==='ready'")),'Expected both Mohini and Vimla rigs');
  assert.equal(await evaluate("document.getElementById('conch').dataset.road"),'intro');
  await evaluate("document.querySelector('#conch [data-road=start]').click()");
  await simulate(450);
  assert.equal(await evaluate("document.getElementById('conch').dataset.road"),'run');
  await evaluate("document.querySelector('#conch [data-road=pause]').click();document.querySelector('#conch [data-road=back]').click()");
  await nightButton('back');
  const savedTicket=(await saveState()).nightRecord.run;
  assert.equal(savedTicket.reel,0);assert.equal(savedTicket.marker,'radio');
  console.log('Verified Mohini, the coastal trail, restart and save.');
  console.log('Walked into three buildings, bought dalma, delivered lunch and rested without losing the ending.');
 }
 if(verifyArt){
  const init=await call('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.clear();window.freshStory=true;"});
  await call('Page.reload');
  assert.ok(await retry(()=>evaluate("window.freshStory && document.documentElement?.dataset.game==='ready' && !document.getElementById('start').disabled")));
  await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:init.identifier});
  const meter=await call('Runtime.evaluate',{expression:`(async()=>{
   const {channel}=await import('./mix.js');
   document.getElementById('start').click();
   const node=channel('dialogue'),analyser=node.context.createAnalyser();
   node.connect(analyser);
   const a=new Float32Array(4096);
   window.heard=false;
   const id=setInterval(()=>{
    analyser.getFloatTimeDomainData(a);
    if(a.some(v=>Math.abs(v)>.001)){window.heard=true;clearInterval(id);node.disconnect(analyser);}
   },35);return true;
  })()`,returnByValue:true,awaitPromise:true,userGesture:true});
  assert.ok(!meter.exceptionDetails,meter.exceptionDetails?.exception?.description);
  assert.ok(await retry(()=>evaluate("window.heard && document.documentElement.dataset.voice==='first-open-en'")),'silent dialogue');
  for(const code of ['hi','or','en']){
   await evaluate("document.getElementById('sceneLang').value='"+code+"';document.getElementById('sceneLang').dispatchEvent(new Event('change'))");
   assert.ok(await retry(()=>evaluate("document.documentElement.dataset.voice==='first-open-"+code+"'")),code);
  }
  console.log('Measured nonzero dialogue from fresh start and switched Hindi, Odia and English in scene.');
 }
 for(const path of retired)assert.ok(!responses.has(new URL(path,game).href),'Stale vehicle request '+path);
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
