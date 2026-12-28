import {nightCamera,relative} from './night-camera.js';
import {escapeRoute} from './hollow.js';
import {dread} from './dread.js';
import {memoryWorld} from './memory-world.js';
import {enterMemory,answer,chapters,nextTo,nextStop,position,N,unit} from './return-ticket.js';
const intros=['arrival','showing','rollcall'];
function memoryMap(c,p,g,hints){
 const m=p.memory,k=168/N,X=x=>(x/unit+.5)*k;
 const dot=({x,z},radius,color)=>{
  c.fillStyle=color;c.beginPath();c.arc(X(x),X(z),radius,0,Math.PI*2);c.fill();
 };
 c.fillStyle='#52616d';
 for(const i of m.field.walls)c.fillRect(i%N*k,Math.floor(i/N)*k,k+.5,k+.5);
 if(hints){
  c.strokeStyle='#edc076';c.lineWidth=2;c.setLineDash([3,2]);c.beginPath();c.moveTo(X(p.x),X(p.z));
  for(const i of m.route){const a=position(i);c.lineTo(X(a.x),X(a.z));}
  c.stroke();
 }
 for(const i of m.field.hides)dot(position(i),4.1,'#47f5dc');
 dot({x:g[1],z:g[2]},7,'#ffbf50');
 if(p.r.difficulty)dot(p.shadow,6,'#ff4557');
 dot(p,5,'white');
}
import {visitTemples,halls,hallAt,threshold,canTalk,ritual,pattern,rites,spawn,goal,tick,finish,action,nearby,collected,tool,puzzle,places,badges,distance,melody} from './conch.js';
import {copy,lines} from './conch-lines.js';
import {nightWorld} from './conch-world.js';
import {channel} from './mix.js';
const $=id=>document.getElementById(id),clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const keys={KeyE:'use',KeyF:'lamp',KeyQ:'pulse',KeyG:'lure',KeyC:'view',KeyM:'map',KeyR:'replay',Escape:'pause',KeyP:'pause'};
const held={Space:'run',ShiftLeft:'run',ShiftRight:'run',KeyZ:'sneak',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const words=(en,hi,or)=>({en,hi,or});
const visitorLines={
 speak:words('Speak to the villager','बुज़ुर्ग से बात करो','ବୃଦ୍ଧଙ୍କ ସହ କଥା ହୁଅନ୍ତୁ'),
 visitor:words('The old fisherman','बूढ़ा मछुआरा','ବୁଢ଼ା ମାଛୁଆ'),
 warningLane:words('“The radio called my name at 89.5. I answered. That was thirty years ago.”','“रेडियो पर 89.5 से किसी ने मेरा नाम पुकारा। मैंने जवाब दिया। तीस साल बीत गए।”','“୮୯.୫ରେ ରେଡିଓ ମୋ ନାଁ ଡାକିଲା। ମୁଁ ଉତ୍ତର ଦେଲି। ତିରିଶ ବର୍ଷ ବିତିଗଲା।”'),
 promise:words('The red thread breaks once to save you from capture.','लाल धागा टूटकर एक बार तुम्हें बचाएगा।','ଲାଲ ସୂତା ଛିଣ୍ଡି ଥରେ ଆପଣଙ୍କୁ ବଞ୍ଚାଇବ।'),
 accept:words('Tie the thread','धागा बाँधो','ସୂତା ବାନ୍ଧନ୍ତୁ'),
 leaveSeat:words('Walk away','आगे बढ़ो','ଆଗକୁ ଯାଆନ୍ତୁ'),
 bound:words('Red thread','लाल धागा','ଲାଲ ସୂତା'),
 savedByThread:words('The thread snapped. Run!','धागा टूट गया। भागो!','ସୂତା ଛିଣ୍ଡିଗଲା। ଦୌଡ଼ନ୍ତୁ!')
};
export function chapter(book,api){
 const shell=document.createElement('section');shell.id='conch';shell.hidden=true;document.body.append(shell);
 const L=k=>api.text(copy[k]||lines[k]||visitorLines[k])||k;
 let drawMemory,p,draw,stage='closed',difficulty=book.run?.difficulty??1,sceneTime=0,shot=0,day=0,view=0,
  line='',subtitle=0,voice='',notice='',timer=0,showMap=true,guide=0,reward=0,toneAt=0,stepAt=0,warning=false;
 let ax=0,az=0,stickId,uiTime=0;
 const down=new Set(),touch=new Map();
 const pressed=k=>down.has(k)||[...touch.values()].includes(k);
 const calm=()=>book.quiet||api.reduced;
 const button=(key,title='',style='')=>'<button type="button" class="'+style+'" data-do="'+key+'">'+(title||L(key))+'</button>';
 const toggles=()=>'<div class="ncOpts">'+['quiet','contrast','large','hints'].map(k=>'<label><input type="checkbox" data-opt="'+k+'" '+(book[k]?'checked':'')+'>'+L(k)+'</label>').join('')+'</div>';
 function sound(freq,seconds=.32,volume=.09,delay=0,end=freq){
  const a=api.audio();if(!a||!channel('effects'))return;
  const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+seconds);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.022);
  g.gain.exponentialRampToValueAtTime(.0001,t+seconds);o.connect(g).connect(channel('effects'));
  o.start(t);o.stop(t+seconds+.01);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 function chime(i){
  for(const f of [1,2.01,3.97])sound([330,392,494][i-1]*f,1.44,.12/f);
 }
 function say(key){
  if(!lines[key])return;
  voice=key;line=L(key);subtitle=sceneTime+Math.max(5,line.length*.078);
  api.speak(key,lines[key]);
 }
 function anklets(){
  if(calm()||!p.r.difficulty)return;
  const ac=api.audio();if(!ac||!channel('effects'))return;
  const pan=ac.createStereoPanner?.();
  if(!pan)return;
  pan.connect(channel('effects'));
  pan.pan.setValueAtTime(-.91,ac.currentTime);
  pan.pan.linearRampToValueAtTime(.86,ac.currentTime+1.7);
  for(let i=0;i<12;i++){
   const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+Math.floor(i/3)*.41+(i%3)*.053;
   o.frequency.value=[1479,2230,2917][i%3]+13*Math.sin(i);
   g.gain.setValueAtTime(.019,at);g.gain.exponentialRampToValueAtTime(.0001,at+.46);
   o.connect(g).connect(pan);o.start(at);o.stop(at+.48);
   o.onended=()=>{g.disconnect();o.disconnect();if(i===11)pan.disconnect();};
  }
 }
 function notify(msg){notice=msg;timer=sceneTime+2.4;}
 function clear(){
  lens.release();
  down.clear();touch.clear();ax=az=0;stickId=undefined;
  if($('ncKnob'))$('ncKnob').style.transform='';
 }
 const panel=(title,html)=>{
  shell.innerHTML='<div class="ncVeil"><section class="ncPanel" role="dialog" aria-modal="true" aria-labelledby="ncTitle"><div class="ncTag">'+L('type')+'</div><h2 id="ncTitle">'+title+'</h2>'+html+'</section></div>';
  shell.querySelector('button.primary,button')?.focus({preventScroll:true});
 };
 function badgesRow(){
  return '<div class="ncAwards">'+badges.map(k=>'<span class="'+(book.awards.includes(k)?'earned':'')+'">'+(book.awards.includes(k)?'✓ ':'◇ ')+L(k)+'</span>').join('')+'</div>';
 }
 let road;
 const lens=nightCamera();
 const tension=dread(api);
 function coastEscape(){
  if(p.status!=='coast')return false;
  api.save();
  openRun(true,{
   read:()=>Number.isInteger(p.r.forestStep)&&p.r.forestStep>=0&&p.r.forestStep<=6?p.r.forestStep:0,
   write:(step,answered)=>{p.r.forestStep=step;p.r.radioAnswered=!!answered;api.save();},
   answered:()=>!!p.r.radioAnswered,
   captured:()=>{p.r.caught++;api.save();},
   protect:()=>{if(p.r.thread!=='held')return false;p.r.thread='spent';api.save();return true;},
   finish:()=>{
    delete p.r.forestStep;delete p.r.radioAnswered;
    p.r.reel=7;enterMemory(p,true);api.save();
   },
   next:()=>reveal(),easy:p.r.difficulty===0
  });return true;
 }
 function openRun(jungle=true,campaign=null){
  clear();api.stop();tension.stop();stage='road';shell.dataset.stage=stage;
  road??=escapeRoute(shell,api,()=>{shell.classList.remove('hrHunt');screen('menu');},calm);
  // Standalone games may start the next chapter without overwriting a campaign save.
  const join=!campaign&&!book.run?easy=>{
   p=spawn(book,easy?0:difficulty);
   p.r.radio=true;p.r.marker='radio';p.r.reel=7;
   enterMemory(p,true);reveal();
  }:null;
  road.open(jungle,campaign,join);
 }
 function screen(next){
  if(next!=='play')tension.stop();
  clear();shell.style.setProperty('--alarm','0');stage=next;shell.dataset.stage=stage;
  shell.classList.toggle('ncVisit',!!p.tour&&stage==='play');
  shell.classList.toggle('ncBig',book.large);
  const buttons=(...ids)=>'<div class="ncActions">'+ids.map((k,i)=>button(k,k==='menu'?L('back'):'',i?'':'primary')).join('')+'</div>';
  const settings=()=>'<p>'+L(p.tour?'exploreHalls':'help')+'</p>'+toggles();
  const stats=()=>'<div class="ncStats">◷ '+clock(p.r.seconds)+'   ·   ✉ '+collected(p.r)+'/3   ·   '+'☾'+' × '+p.r.caught+'</div>';
  if(stage==='menu'){
   panel(L('title'),button('forest',api.text({en:'The Voice at Nuanai',hi:'नुआनई की आवाज़',or:'ନୂଆନଈର ସ୍ୱର'})+'   ·   2.4 km   →','ncRoad')+'<p>'+L('warning')+'</p><p class="ncTicket">'+L('route')+'</p><div class="ncChoices">'+['story','chase','hard'].map((k,i)=>'<button data-do="diff'+i+'" aria-pressed="'+(difficulty===i)+'" '+(i===2&&!book.awards.includes('dawn')?'disabled':'')+'>'+L(k)+'<small>'+(book.best[i]?'★ '+clock(book.best[i]):i===2&&!book.awards.includes('dawn')?'◇ '+L('dawn'):['○','○ ○','○ ○ ○'][i])+'</small></button>').join('')+'</div>'+
    (book.run?buttons('resume','restart','back'):buttons('play','mohini','back'))+button('tour',L('visitTemples')+'  →','ncRoad')+'<p>'+L('exploreHalls')+'</p>'+settings()+badgesRow());
  }else if(stage==='confirm')panel(L('confirm'),buttons('play','mohini','menu'));
  else if(stage==='pause'){
   panel(L('pause'),p.tour?buttons('resume','back')+settings():stats()+buttons('resume','back')+settings()+
    '<p class="ncKeys">WASD · Shift '+L('run')+' · Z '+L('sneak')+' · Q '+L('pulse')+' · G '+L('lure')+' · F '+L('lamp')+' · C '+L('view')+' · M '+L('map')+'</p>'+
    p.r.items.filter(k=>k.startsWith('note')).map(k=>'<p>'+L(k)+'</p>').join('')+badgesRow());
  }else if(stage==='reveal'||stage==='snare'){
   const i=p.memory.level;
   shell.innerHTML='<div class="ncFilm ncReveal">'+(stage==='reveal'?'<div><small>0'+(i+1)+' / 03   ·   '+L(chapters[i])+'</small><p>'+L(intros[i])+'</p></div>':'')+button('skip',L('skip')+'  E')+'</div>';
  }else if(stage==='cipher'){
   const i=p.memory.level,choices=[['●●','●●●','●'],['alarm','haven','sea'],['low','mid','high']][i];
   panel(L(nextStop(p)[0]),'<p>'+L(['depth','tape11','tape18'][i])+'</p><div class="ncChoices">'+choices.map((k,j)=>button('stamp'+(j+1),(j+1)+'<small>'+(i?L(k):k)+'</small>')).join('')+'</div><p id="ticketLock" role="status">◇ ◇ ◇</p>'+button('cancel',L('back'))+' '+button('replay','↻ '+L('replay')));
  }else if(stage==='film'){
   shell.innerHTML='<div class="ncFilm"><div><small>'+L('type')+'</small><h2>'+L('title')+'</h2><p>'+L('intro')+'</p></div>'+button('skip',L('skip')+'  E')+'</div>';
  }else if(stage==='visitor'){
   const clue=L('warningLane');
   shell.innerHTML='<div class="ncEncounter" role="dialog" aria-modal="true" aria-labelledby="ncPassenger">'+
    '<div class="ncSeat"><img alt="" src="./assets/lanes/villager.webp"></div>'+
    '<section><small>'+L('title')+'</small><h2 id="ncPassenger">'+L('visitor')+'</h2>'+
    '<p>'+clue+'</p><div class="ncGift">'+L('promise')+'</div>'+
    '<div class="ncDeal">'+button('accept','','primary')+button('leaveSeat')+'</div></section></div>';
   shell.querySelector('[data-do=accept]').focus({preventScroll:true});
  }else if(stage==='play'){
   shell.innerHTML=`<section class="ncGuide"><small id="ncTime"></small><b id="ncGoal"></b><span id="ncDist"></span><div id="ncExtra"></div></section>
    <div class="ncRight">${button('pause','Ⅱ  '+L('pause'))}${button('map',L('map'))}${button('view',L('view'))}
    <canvas id="ncMap" width="168" height="276"></canvas></div>
    <div class="ncBars">${['energy','lamp','fear'].map(k=>'<label>'+L(k)+'<progress id="nc'+k+'" max="100"></progress></label>').join('')}</div>
    <div class="ncCenter"><div id="ncWarn"></div><strong id="ncUse"></strong></div>
    <div id="ncSpeech" role="status"><span></span>${button('replay','↻')}</div>
    <div id="ncStick"><div id="ncKnob"></div></div>
    <div class="ncPad">${[['use','E'],['pulse','Q'],['lure','G'],['lamp','F'],['run','⇧'],['sneak','Z']].map(([id,key])=>button(id,'<kbd>'+key+'</kbd> '+L(id))).join('')}</div>`;
   if(p.memory)$('ncMap').height=168;
   if(p.tour)$('ncMap').height=125;
   $('ncMap').hidden=!showMap;hud();
  }else if(rites.includes(stage)){
   const petal=stage==='petals',water=stage==='water';
   const board=petal?
    '<div class="lotus">'+pattern.map((n,i)=>'<button data-do="ward'+n+'" style="--i:'+i+'">'+n+'</button>').join('')+'</div>':
    water?'<div class="vessels"><b></b><b></b></div><div class="potKeys">'+['fill','pour','emptyPot','resetPot'].map((k,i)=>button('ward'+(i+1),(i+1)+' · '+L(k))).join('')+'</div>':
    '<div class="lampDial"><div id="wick">◈</div><div class="breeze"><i></i></div>'+button('ward1','E  ·  '+L('shield'),'primary')+'</div>';
   const tip=petal?'draw':water?'measure':gentle()?'guided':'steady';
   panel(L(stage),'<p>'+L(tip)+'</p>'+board+'<p id="wardState" role="status"></p><div class="ncActions">'+button('cancel',L('back'))+button('replay','↻ '+L('replay'))+'</div>');
   paintWard();say(stage);
  }else if(stage==='radio'||stage==='bell'){
   panel(L(stage),(stage==='radio'?'<p>◉ 89.5 MHz</p><div class="ncDial" id="ncDial"></div>':'<p>♪  1  ·  3  ·  2</p><div class="ncDial" id="ncDial"></div>')+
    '<div class="ncChoices">'+(stage==='radio'?['−','◎','+']:['1 ♪','2 ♪','3 ♪']).map((s,i)=>button('num'+(i+1),s)).join('')+'</div>'+
    '<p id="ncStatus" aria-live="polite"></p>'+button('cancel',L('back')));
   dial();
  }else if(stage==='caught')panel(L('danger'),'<p>'+L('caught')+'</p>'+buttons('retry','back'));
  else if(stage==='won')panel(L('dawn'),'<p>'+L(p.r.rescue?'home':'alone')+'</p>'+stats()+'<b>+₹'+reward+'</b>'+badgesRow()+buttons('back','restart'));
  else if(stage==='sunrise')shell.innerHTML='<div class="ncFilm"><div><small>'+L('gate')+'</small><h2>'+L('refuge')+'</h2></div>'+button('skip')+'</div>';
 }
 function gentle(){return calm()||p.r.difficulty===0;}
 function needle(){
  const pos=gentle()?0:Math.sin(p.beat*2.1);
  const pin=shell.querySelector('.breeze i');
  pin.style.left=(50+pos*49)+'%';
  pin.classList.toggle('ready',Math.abs(pos)<=.49);
 }
 function paintWard(miss=false){
  let value;
  if(stage==='petals'){
   for(const [i,b] of shell.querySelectorAll('.lotus button').entries()){
    b.classList.toggle('lit',i<p.index);b.disabled=i<p.index;
    b.setAttribute('aria-pressed',i===p.index);
   }
   value=p.index+' / 6';
  }else if(stage==='water'){
   for(const [i,b] of shell.querySelectorAll('.vessels b').entries()){
    const capacity=i?3:5;
    b.textContent=p.pots[i]+' / '+capacity;
    b.style.setProperty('--water',100*p.pots[i]/capacity+'%');
   }
   value='◉  4 / 5';
  }else{
   needle();value='✦  '+p.index+' / 3';
   $('wick').textContent='✦'.repeat(p.index)+'◇'.repeat(3-p.index);
  }
  $('wardState').textContent=(miss?'↺ '+L('tryAgain')+'   ':'')+value;
 }
 function dial(){
  $('ncDial').textContent=stage==='radio'?(p.channel/10).toFixed(1)+' MHz':melody.map((n,i)=>i<p.index?'●':'○').join('   ');
 }
 function hud(){
  if(stage!=='play')return;
  const r=p.r,m=p.memory,g=m?nextStop(p):goal(p),next=m?nextTo(p):nearby(p),dist=distance(p,g);
  const prompt=canTalk(p)?'speak':p.hidden?'leave':next?next[0].replace(/[123]$/,''):'';
  shell.style.setProperty('--alarm',calm()?0:p.chase*.62);
  const hall=m?null:hallAt(p.x,p.z);
  const exit=hall&&hall.x!==0;
  const approach=!m&&r.wards===3&&!hall&&Math.abs(p.x)>1.36;
  const dir=Math.atan2((exit?hall.x:g[1])-p.x,p.z-(exit?0:approach?Math.max(p.z,0):g[2]))+(p.lens?.yaw||0)+(view===1?Math.PI:0);
  const arrow='↑↗→↘↓↙←↖'[(Math.round(dir*4/Math.PI)+8)%8];
  $('ncTime').textContent='PURI    /    '+clock(r.seconds)+'   ·   ✉ '+collected(r)+'/3';
  $('ncGoal').textContent=L(g[0]);$('ncDist').textContent=(book.hints||guide>sceneTime?arrow+'  '+Math.round(dist)+' m    ':'')+'✦ '+((r.lights&1)+((r.lights&2)>>1))+'/2';
  $('ncExtra').textContent=r.bell?L('wards')+'  '+r.wards+' / 3'+(!r.rescue?'   ◇ '+L('rescue'):''):'';
  if(m){
   $('ncTime').textContent=(m.level+1)+'/3  ·  '+L(chapters[m.level])+'   '+clock(r.seconds);
   $('ncDist').textContent=(book.hints||guide>sceneTime?arrow+'  '+Math.round(dist)+' m   ·   ':'')+(m.step+1)+' / 7';
   $('ncExtra').textContent=m.step===6&&r.difficulty?'⚠  '+L('run'):'';
  }
  if(!m&&r.wards===3){
   $('ncGoal').textContent=hall?L(hall.id):L('courtyard');
   const guidance=p.tour?'':Math.round(dist)+' m · ';
   $('ncDist').textContent=hall
    ?exit&&!p.tour?L('leaveHall'):L(prompt==='gate'?'finishNight':prompt?'offering':'approach')
    :arrow+' '+guidance+L('gate');
   if(p.tour)$('ncTime').textContent='PURI    /    '+clock(r.seconds);
   $('ncExtra').textContent=hall?.id==='jagannath'?L('triad'):p.tour?'':r.rescue?'✓ '+L('rescue'):'';
  }
  if(r.thread==='held')$('ncExtra').textContent+=($('ncExtra').textContent?'  ·  ':'')+'⌁ '+L('bound');
  $('ncenergy').value=p.breath;$('nclamp').value=p.charge;$('ncfear').value=p.fear;
  $('ncWarn').textContent=timer>sceneTime?notice:p.hidden?L('hidden'):p.tour?'':p.ward?'✦ '+L('refuge'):p.chase>.38?L('danger'):'';
  $('ncUse').textContent=prompt&&!p.tour?'E  ·  '+L(prompt==='gate'?'finishNight':prompt):'';
  if(p.tour){
   const use=shell.querySelector('[data-do=use]'),label=L(prompt||'use');
   if(use.lastChild.textContent.trim()!==label)use.lastChild.textContent=' '+label;
  }
  $('ncSpeech').hidden=sceneTime>subtitle||!line;$('ncSpeech').firstChild.textContent=line;
  const btn=id=>shell.querySelector('[data-do="'+id+'"]');
  btn('lamp').setAttribute('aria-pressed',p.lamp);btn('lure').disabled=p.decoy>0;
  if(p.decoy>0)btn('lure').textContent='◷ '+Math.ceil(p.decoy);
  else if(!btn('lure').firstElementChild)btn('lure').innerHTML='<kbd>G</kbd> '+L('lure');
  btn('pulse').disabled=p.charge<32;
  if(!showMap)return;
  const c=$('ncMap').getContext('2d');c.clearRect(0,0,168,276);c.fillStyle='#102330dd';c.fillRect(0,0,168,276);
  if(m)return memoryMap(c,p,g,book.hints||guide>sceneTime);
  const X=x=>104+x*5.15,Z=z=>p.tour?86+z*5.75:60+z*3.55;
  const dot=(x,z,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(X(x),Z(z),r,0,Math.PI*2);c.fill();};
  const depth=Z(threshold)-Z(-13.65);
  c.fillStyle='#ffd98844';c.fillRect(0,0,168,Z(5.4));
  for(const h of halls){
   c.fillStyle=h===hall?'#72f3cd':'#c7a669';c.fillRect(X(h.x-h.half),Z(-13.65),h.half*10.3,depth);
   c.fillStyle='#102330';c.fillRect(X(h.x-h.half)+2,Z(-13.65)+2,h.half*10.3-4,depth-4);c.fillRect(X(h.x)-7,Z(threshold)-4,14,8);
   if(p.tour){
    c.fillStyle=h===hall?'#72f3cd':'#ffdb93';c.textAlign='center';c.font='bold 14px system-ui';
    c.fillText(L(h.id==='jagannath'?'gate':h.id).split(' ')[0].slice(0,1),X(h.x),Z(-10));
   }
  }
  if((book.hints||guide>sceneTime)&&!p.tour){c.strokeStyle='#ffcb76';c.setLineDash([4,5]);c.beginPath();c.moveTo(X(p.x),Z(p.z));if(exit){c.lineTo(X(hall.x),Z(0));c.lineTo(X(0),Z(0));}else if(approach)c.lineTo(X(0),Z(Math.max(p.z,0)));c.lineTo(X(g[1]),Z(g[2]));c.stroke();c.setLineDash([]);}
  for(const [id,x,z] of places){
   if(p.tour)continue;
   if(r.items.includes(id)||id==='rescue'&&(!r.bell||r.rescue))continue;
   dot(x,z,id===g[0]?'#ffbe55':id.startsWith('hide')?'#54e6cd':id==='rescue'?'#bc99ff':'#c7d7cc99',id===g[0]?8:4);
  }
  if(r.radio&&r.difficulty&&!p.ward)dot(p.shadow.x,p.shadow.z,'#ff5656',6);
  dot(p.x,p.z,'#fff',6);
 }
 function reveal(){
  if(coastEscape())return;
  shot=0;timer=guide=0;view=0;lens.reset();
  api.save();screen('reveal');say(intros[p.memory.level]);anklets();
 }
 function start(resume,shortcut=false){
  lens.reset();
  if(!resume)book.run=null;
  p=spawn(book,difficulty);view=0;warning=false;sceneTime=shot=day=timer=guide=stepAt=toneAt=0;
  line=voice='';
  if(shortcut){
   p.r.radio=true;p.r.marker='radio';enterMemory(p,true);reveal();return;
  }
  if(coastEscape())return;
  api.save();screen(resume||calm()?'play':'film');
  if(p.memory){say(p.memory.step?'tape'+(p.r.reel-1):intros[p.memory.level]);return;}
  say(p.r.wards?['','woven','filled','lit'][p.r.wards]:p.r.rescue?'rescue':p.r.bell?'ring':p.r.radio?'signal':'intro');
 }
 function perform(id){
  if(stage==='visitor'){
   if(id!=='leaveSeat'&&id!=='accept')return;
   if(id==='accept'){
    p.r.thread='held';chime(1);notify(L('bound'));api.save();
   }
   screen('play');return;
  }
  if(id==='tour'&&stage==='menu'){
   lens.reset();p=visitTemples();view=0;warning=true;line=voice='';
   subtitle=shot=day=timer=guide=stepAt=toneAt=sceneTime=0;
   api.autoAudio?.();api.audio()?.resume();screen('play');return;
  }
  if(id==='forest'){openRun();return;}
  if(id==='back'){tension.stop();api.stop();clear();stage='closed';shell.hidden=true;shell.replaceChildren();api.close();return;}
  if(id.startsWith('diff')){difficulty=Number(id.at(-1));screen('menu');return;}
  if(id==='menu'){screen('menu');return;}
  if(id==='restart'){screen(book.run?'confirm':'menu');return;}
  if(id==='mohini'&&(!book.run||stage==='confirm')){start(false,true);return;}
  if(stage==='snare'||stage==='reveal'){
   if(id!=='skip')return;
   shot=0;
   if(stage==='snare'){p.status='caught';screen('caught');say('caught');}
   else{p.status='play';screen('play');}
   return;
  }
  if(stage==='cipher'&&id==='replay'){say('tape'+(p.r.reel-1));return;}
  if(stage==='cipher'&&id.startsWith('stamp')){
   const k=Number(id.at(-1)),result=answer(p,k);
   if(result==='miss')sound(125,.46,.11,0,42);else chime(k);
   if(p.status==='play'){
    api.save();screen('play');say(result);notify('✓ '+L('save'));anklets();return;
   }
   $('ticketLock').textContent=result==='miss'?'↺ '+L('tryAgain'):[0,1,2].map(i=>p.memory.lock[i]||'◇').join('  ');
   return;
  }
  if(id==='play'){start(false);return;}
  if(id==='retry'||id==='resume'&&stage==='menu'){start(true);return;}
  if(stage==='sunrise'){if(id==='skip')end();return;}
  if(id==='resume'||id==='skip'){shot=0;screen('play');if(id==='resume'&&voice&&sceneTime<subtitle)say(voice);return;}
  if(id==='cancel'){p.scare=0;p.status='play';screen('play');return;}
  if(id==='replay'&&rites.includes(stage)){say(stage);return;}
  if(id.startsWith('ward')){
   const result=ritual(p,Number(id.slice(4)),gentle());
   if(!result)return;
   if(result==='miss'){if(!calm()&&p.r.difficulty&&!(p.scare>0)){p.scare=1.6;anklets();}paintWard(true);sound(117,.29,.084,0,53);return;}
   if(result==='ok'){
    paintWard();sound(stage==='water'?216+p.pots[0]*46:440+p.index*52,.38,.1,0,590);
    return;
   }
   p.scare=0;api.save();screen('play');say(result);notify('✓ '+L('save'));
   if(result==='woven')anklets();
   for(let i=0;i<5;i++)sound(990+i*160,.66,.055,i*.115);
   return;
  }
  if(id.startsWith('num')){
   const key=Number(id.at(-1));if(stage==='bell')chime(key);else sound(280,.15);
   const result=puzzle(p,key);
   if(p.status==='coast'||p.status==='reveal'){reveal();return;}
   if(p.status==='play'){
    if(result==='signal'&&p.blackout&&!calm())sound(270,2.25,.098,0,42);
    api.save();screen('play');say(result);notify('✓ '+L('save'));return;}
   dial();$('ncStatus').textContent=['wrong','static'].includes(result)?'×   ↻':result==='note'?'✓':'';
   if(result==='wrong'||result==='static')sound(92,.3);
   return;
  }
  if(stage!=='play')return;
  if(id==='pause'){api.save();api.stop();screen('pause');return;}
  if(id==='view'){lens.reset();view=(view+1)%3;return;}
  if(id==='map'){showMap=!showMap;$('ncMap').hidden=!showMap;return;}
  if(id==='replay'){say(voice);return;}
  if(p.tour&&['pulse','lure'].includes(id))return;
  if(id==='use'){
   if(canTalk(p)){
    api.stop();subtitle=0;line='';sound(178,1.7,.06,0,71);screen('visitor');return;
   }
   const event=action(p);
   if(p.status==='coast'||p.status==='reveal'){reveal();return;}
   if(event==='ticketHome'){view=0;lens.reset();screen('play');}
   if(p.memory?.fright>2.6&&event.startsWith('tape'))anklets();
   if(event==='offering'){chime(2);notify(L('offered'));return;}
   if(event==='won'){
    reward=finish(book,api.account);api.save();day=.01;screen('sunrise');say('safe');
    [220,330,440].forEach((f,i)=>sound(f,3,.108,i*.27));return;
   }
   if(p.status!=='play'){screen(p.status);return;}
   if(event==='guide'&&p.tour){notify([...halls].sort((a,b)=>a.x-b.x).map(h=>L(h.id==='jagannath'?'gate':h.id).split(' · ')[0]).join(' · '));return;}
   if(event==='guide'){guide=sceneTime+5;notify('↝  '+L((p.memory?nextStop(p):goal(p))[0]));return;}
   if(lines[event]){say(event);chime(2);notify('✓ '+L('save'));}
   if(event.startsWith('note')){line=L(event);subtitle=sceneTime+7;}
   if(event==='cell'){notify('100%');sound(490,.5,.1,0,870);}
   api.save();hud();return;
  }
  const result=tool(p,id);
  if(result==='pulse')sound(175,1.2,.19,0,860);
  if(result==='lure')notify('♪  ↝  5s');
  if(result==='lure')for(let i=0;i<4;i++)sound(720,1,.12,.32*i,330);
  if(result==='empty')notify(L('empty'));
 }
 function end(){day=4;screen('won');say(p.r.rescue?'home':'alone');}
 shell.onclick=e=>{if(stage==="road")return road.click(e);const b=e.target.closest('[data-do]');if(!b||b.disabled)return;perform(b.dataset.do);b.blur();};
 shell.onchange=e=>{const k=e.target.dataset.opt;if(k){book[k]=e.target.checked;shell.classList.toggle('ncBig',book.large);api.save();}};
 function stick(e){
  if(stickId!==e.pointerId)return;
  const b=$('ncStick').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
  const r=Math.max(1,Math.hypot(x,z)/38);ax=x/r/38;az=z/r/38;
  $('ncKnob').style.transform='translate('+ax*38+'px,'+az*38+'px)';
 }
 shell.onpointerdown=e=>{if(stage==="road")return road.down(e);
  if(stage==='play')lens.down(e);
  const action=e.target.closest('[data-do]')?.dataset.do;
  if(stage!=='play')return;
  if(e.target.closest('#ncStick')){stickId=e.pointerId;stick(e);}
  else if(['run','sneak'].includes(action))touch.set(e.pointerId,action);else return;
  shell.setPointerCapture(e.pointerId);e.preventDefault();
 };
 shell.onpointermove=e=>{if(stage==='road')road.move(e);else{lens.move(e);stick(e);}};
 shell.onwheel=e=>{if(stage==='road')road.wheel(e);else if(stage==='play')lens.wheel(e);};
 shell.onpointerup=shell.onlostpointercapture=shell.onpointercancel=e=>{
  if(stage==="road")return road.up(e);
  lens.up(e);
  if(stickId===e.pointerId){ax=az=0;stickId=undefined;if($('ncKnob'))$('ncKnob').style.transform='';}
  touch.delete(e.pointerId);
 };
 function key(e){if(stage==="road")return road.press(e);
  if(stage==='closed'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(stage==='play'&&lens.key(e))return;
  const code=e.code;
  if(e.type==='keyup'){if(held[code])down.delete(held[code]);return;}
  if(code==='Tab')return;
  if(e.target.closest?.('button,input')&&['Space','Enter'].includes(code)&&stage!=='play')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(stage==='play'&&held[code]){down.add(held[code]);return;}
  if(e.repeat)return;
  if(stage==='play'){if(keys[code])perform(keys[code]);}
  else if(stage==='visitor'){
   if(code==='Escape')perform('leaveSeat');
   if(code==='KeyE'||code==='Enter')perform('accept');
  }
  else if(stage==='cipher'){
   if(/^(Digit|Numpad)[1-3]$/.test(code))perform('stamp'+code.at(-1));
   else if(code==='Escape')perform('cancel');else if(code==='KeyR')perform('replay');
  }
  else if(rites.includes(stage)){
   const input=/^(Digit|Numpad)[1-6]$/.test(code)?Number(code.at(-1)):stage==='flame'&&['Space','KeyE','Enter'].includes(code)?1:0;
   if(input)perform('ward'+input);else if(code==='Escape')perform('cancel');else if(code==='KeyR')say(stage);
  }
  else if(stage==='radio'||stage==='bell'){
   const digit={ArrowLeft:1,ArrowRight:3,KeyE:2,Enter:2,Digit1:1,Digit2:2,Digit3:3}[code];
   if(digit)perform('num'+digit);else if(code==='Escape')perform('cancel');
  }else if(['film','sunrise','reveal','snare'].includes(stage)&&['Escape','KeyE','Space','Enter'].includes(code))perform('skip');
  else if(code==='Escape')perform(stage==='pause'?'resume':stage==='confirm'?'menu':'back');
 }
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
 const pause=()=>{if(stage==="road")return road.blur();clear();if(stage==='play')perform('pause');};
 window.addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 return {
  get active(){return stage!=='closed';},
  open(direct=false){
   draw??=nightWorld();shell.hidden=false;difficulty=book.run?.difficulty??difficulty;
   p=spawn({run:null},difficulty);day=shot=sceneTime=0;view=0;if(direct)openRun(direct!=='run');else screen('menu');
  },
  frame(renderer,dt){
   if(stage==='road')return road.frame(renderer,dt);
   p.lens=lens.update(dt);
   if(stage==='play'){
    tension.update(p.chase,0,p.memory?1:0,calm(),p.shadow.x>p.x?.65:-.65);
    if(!calm()&&!p.memory&&p.r.wards===3&&p.z<6)tension.prepareDoor();
   }
   if(stage==='reveal'||stage==='snare'){
    const prev=shot;shot+=dt;sceneTime+=dt;
    if(!calm()&&prev<=5.3&&shot>5.3){sound(162,1.4,.15,0,33);sound(1430,.59,.038,0,210);}
    if(shot>=(stage==='snare'?1.13:calm()?3.6:7.28))perform('skip');
   }else if(stage==='film'){
    shot+=dt;sceneTime+=dt;
    if(shot>1.85&&toneAt===0){sound(144,1.8,.16,0,42);toneAt=1;}
    if(shot>=4.35){shot=0;screen('play');}
   }else if(rites.includes(stage)){
    sceneTime+=dt;p.scare=Math.max(0,(p.scare||0)-dt);
    if(stage==='flame'){
     p.beat+=dt;
     needle();
    }
   }else if(stage==='sunrise'){day+=dt;if(day>4.6)end();}
   else if(stage==='play'){
    sceneTime+=dt;
    const move={x:ax+Number(pressed('right'))-Number(pressed('left')),z:az+Number(pressed('down'))-Number(pressed('up')),run:pressed('run'),sneak:pressed('sneak')};
    Object.assign(move,relative(move.x,move.z,p.lens.yaw+(view===1?Math.PI:0)));
    const beforeEntry=p.entry;
    const protectedBefore=p.r.thread==='held';
    const steps=Math.ceil(dt*60);
    for(let j=0;j<steps;j++)tick(p,dt/steps,move);
    if(protectedBefore&&p.r.thread==='spent'){
     api.save();notify(L('savedByThread'));chime(3);sound(470,.52,.095,.1,81);
    }
    if(p.status==='caught'){
     api.save();
     if(p.memory&&!calm()){shot=0;p.status='snare';screen('snare');}
     else{screen('caught');say('caught');}
     if(!calm())sound(124,1,.18,0,36);
    }else{
     if(p.entry!==beforeEntry){
      const h=hallAt(p.x,p.z);
      if(h&&!calm()){
       if(tension.doorway(h.x)!==false)notify(L('scream'));
      }
     }
     if(!p.memory&&p.ward&&p.z<=5.4&&!warning){
      warning=true;notify(L('courtyard'));
      for(const harmonic of [1,2,3,4])sound(172*harmonic,3.4,.18/harmonic,0,211*harmonic);
     }
     if(sceneTime>=toneAt){
      if(!calm()&&p.chase>.24){sound(77,.19,.13,0,43);sound(68,.2,.1,.18,42);}
      else sound(110,2,.028,0,103);
      toneAt=sceneTime+(p.chase>.24?.97-.48*p.chase:2);
     }
     if(p.speed>.6&&sceneTime>stepAt){sound(94,.11,.08*p.noise,0,42);stepAt=sceneTime+(p.running?.24:.39);}
     uiTime-=dt;if(uiTime<=0){hud();uiTime=.08;}
    }
   }
   if(p.memory){
    drawMemory??=memoryWorld();
    drawMemory(renderer,p,sceneTime,api.hero(),view,calm(),shot,book.contrast,book.hints||guide>sceneTime);
   }else draw(renderer,p,sceneTime,api.hero(),view,calm(),shot,day,book.contrast);
  }
 };
}
