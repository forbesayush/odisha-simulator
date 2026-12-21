import {nightCamera,relative} from './night-camera.js';
import {narration} from './ticket-lines.js';
import {hush,listening,logs,jump,advance,savePoint,near,start,flare,sighting,zone,tunnelAt,tasks,sections,barricades} from './hollow-route.js';
import {hollowWorld} from './hollow-world.js';
import {dread} from './dread.js';
import {sample} from './mix.js';

import {nearby,lockers,journal,dispatch,walls,targets,exits,lodgeStart,clock,within,useLodge,pulse,moveLodge,gap} from './lodge.js';

function progress(slot){
const read=()=>{try{const i=Number(localStorage.getItem(slot));return Number.isInteger(i)&&i>0&&i<7?i:0;}catch{return 0;}};
const write=i=>{try{localStorage.setItem(slot,String(i));}catch{}};
 return {read,answer:v=>{try{localStorage.setItem(slot+'-voice',v?'1':'0');}catch{}},
  answered:()=>{try{return localStorage.getItem(slot+'-voice')==='1';}catch{return false;}},write};
}
export function escapeRoute(root,api,exit,quiet){
 const draw=hollowWorld(),audio=dread(api);
 const L=(en,hi,or)=>api.text({en,hi,or}),name=a=>L(...a.slice(2));
 const btn=(id,title,cl='')=>'<button type="button" class="'+cl+'" data-road="'+id+'">'+title+'</button>';
 const held=new Set(),fingers=new Map(),has=k=>held.has(k)||[...fingers.values()].includes(k);
 const title=L('The Hollow Road','सुनसान रास्ता','ନିଛାଟିଆ ବାଟ');
 const begin=L('Enter the forest','जंगल में जाओ','ବଣକୁ ଯାଆନ୍ତୁ');
 const back=L('Back to The Last Conch','अंतिम शंख पर लौटो','ଶେଷ ଶଙ୍ଖକୁ ଫେରନ୍ତୁ');
 const goal=L('Ring two bells before dawn.','भोर से पहले दोनों घंटियाँ बजाओ।','ଭୋର ପୂର୍ବରୁ ଦୁଇ ଘଣ୍ଟି ବଜାନ୍ତୁ।');
 const escape=L('Run','दौड़ो','ଦୌଡ଼ନ୍ତୁ'),use=L('Use','उपयोग','ବ୍ୟବହାର'),repel=L('Repel','बचाव','ରକ୍ଷା'),pause=L('Pause','विराम','ବିରାମ');
 const find=id=>root.querySelector('#hr'+id);
 const choices=[[1,3,2],[3,1,2,1]];
 let jungle=false,campaign,read,write,store;
 const walk=L('Walk','धीरे','ଧୀରେ');
 function transmission(key){
  const line=narration[key];say('89.5  FM   /   '+api.text(line),6.6);api.speak?.(key,line);
 }
 const leap=L('Jump','कूदो','ଡେଇଁବା'),sprint=L('Sprint','तेज़ भागो','ଦୌଡ଼ନ୍ତୁ');
 const lens=nightCamera();
 let join;
 const signal=L('Signal the far bank with your lantern','लालटेन से इशारा करो','ଲଣ୍ଠନରେ ସଙ୍କେତ ଦିଅନ୍ତୁ');
 const crank=L('Turn the sluice valve','वाल्व घुमाओ','ଭଲଭ୍ ବୁଲାନ୍ତୁ');
 const goalText=()=>jungle&&p.step===2?signal:jungle&&p.step===4?crank+'  '+p.action+'/3':name(tasks[p.step]);
 let p,mode,mild=false,lock=[],idx=0,showUntil=0,tip='',tipUntil=0,elapsed=0,prev=-1;
 function say(text,seconds=3){tip=text;tipUntil=p.t+seconds;}
 function clear(){lens.release();held.clear();fingers.clear();if(p)p.look=false;}
 let practice=false,lastDoor=-1,rescued=false;
 const radioReply=L('River patrol · We have the nurse. Both passengers are aboard.','नदी गश्त · नर्स मिल गई। दोनों यात्री नाव पर हैं।','ନଦୀ ପାଟ୍ରୋଲ୍ · ନର୍ସ ମିଳିଲେ। ଦୁଇ ଯାତ୍ରୀ ଡଙ୍ଗାରେ ଅଛନ୍ତି।');
 const hint=q=>q.sent?L('Dispatch received','संदेश पहुँचा','ବାର୍ତ୍ତା ପହଞ୍ଚିଲା'):q.found?L('Optional · Radio beside CCTV','रेडियो कैमरे के पास है','ରେଡିଓ କ୍ୟାମେରା ପାଖରେ'):L('Optional · Search the linen room','कपड़ों का कमरा देखो','କପଡ଼ା ଘର ଦେଖନ୍ତୁ');
 const interactions={
  journal:L('Read the nurse’s log','डायरी पढ़ो','ଡାଏରୀ ପଢ଼ନ୍ତୁ'),
  call:L('Call river patrol','नदी गश्त को बुलाओ','ନଦୀ ପାଟ୍ରୋଲ୍ ଡାକନ୍ତୁ'),
  hide:L('Hide in cupboard','अलमारी में छिपो','ଆଲମାରୀରେ ଲୁଚନ୍ତୁ'),
  leave:L('Step out','बाहर आओ','ବାହାରନ୍ତୁ'),
  unsafe:L('She checked here','उसने यहाँ देख लिया','ସେ ଏଠି ଦେଖିଛି')
 };
 const lodgeTitle=L('Nuanai rest house','नुआनई विश्राम गृह','ନୂଆନଈ ବିଶ୍ରାମ ଗୃହ');
 const plan=L('Floor plan','नक्शा','ମାନଚିତ୍ର');
 const resumeLodge=()=>btn('inside',L('Return','वापस','ଫେରନ୍ତୁ'),'hrMain');
 function house(reset=false){
  const old=p.lodge,q=p.lodge=lodgeStart();
  if(!reset)rescued=false;
  else Object.assign(q,{found:old.found,sent:old.sent,first:old.first,door:old.door,time:old.time,minute:old.minute});
  if(reset){q.stage=3;q.x=1.65;q.z=-16.1;}
  else if(lastDoor===q.door)q.door=(q.door+1)%3;
  lastDoor=q.door;tipUntil=0;lens.reset();show('lodge');
 }
 function lodgeTask(q){
  return [
   L('Ring the night clerk’s bell','काउंटर की घंटी बजाओ','ଘଣ୍ଟି ବଜାନ୍ତୁ'),
   L('Room 04 · Set the alarm for the evacuation','कमरा 04 · अलार्म मिलाओ','କୋଠରି ୦୪ · ଆଲାର୍ମ ଲଗାନ୍ତୁ'),
   L('Room 03 · Take the spare fuse','कमरा 03 · फ़्यूज़ लो','କୋଠରି ୦୩ · ଫ୍ୟୁଜ୍ ନିଅନ୍ତୁ'),
   L('Restore power at the end of the hall','गलियारे में बिजली चालू करो','ବିଦ୍ୟୁତ୍ ଚାଲୁ କରନ୍ତୁ'),
   L('Run to the door with three knocks','तीन दस्तक वाले दरवाज़े तक भागो','ତିନି ଠକ୍ ଶବ୍ଦ ଶୁଣି ଦୌଡ଼ନ୍ତୁ')
  ][q.stage];
 }
 function lodgeUI(q,panel){
  const duty=L('Cyclone register · Nurse on duty','तूफ़ान रजिस्टर · ड्यूटी नर्स','ବାତ୍ୟା ଖାତା · ନର୍ସ');
  const note=L('Wake the nurse before the last boat. The keeper has the radio fuse.','आखिरी नाव से पहले नर्स को जगाओ। चौकीदार के पास फ़्यूज़ है।','ଶେଷ ଡଙ୍ଗା ପୂର୍ବରୁ ନର୍ସଙ୍କୁ ଉଠାନ୍ତୁ। ଜଗୁଆଳି ପାଖରେ ଫ୍ୟୁଜ୍ ଅଛି।');
  if(mode==='lodge'){
   root.innerHTML='<div class="hrPlay lodgePlay"><div class="hrTask"><div class="hrLabel">'+lodgeTitle+'</div><strong id="hrGoal"></strong><div id="hrWhere"></div></div>'+
    '<div class="hrSettings">'+btn('map','Tab · '+plan)+btn('first','V ◉')+btn('light','F ◐')+btn('pause','Ⅱ')+'</div>'+
    '<div id="hrThreat" role="status"></div><div id="hrPrompt"></div><div class="hrFoot" id="hrCount"></div>'+
    '<div class="hrKeys">WASD · Shift '+sprint+' · E '+use+' · Q '+repel+' · C ↶ · V '+L('View','कैमरा','ଦୃଶ୍ୟ')+' · '+L('Click to look freely','क्लिक करके देखो','କ୍ଲିକ୍ କରି ଦେଖନ୍ତୁ')+'</div>'+
    '<div class="hrPad">'+btn('up','▲')+btn('left','◀')+btn('down','▼')+btn('right','▶')+'</div>'+
    '<div class="hrTouch">'+btn('rear','↶')+btn('sprint',sprint)+btn('flare',repel)+btn('use',use)+'</div></div>';
   lodgeHud(q);return;
  }
  if(mode==='journal')panel('NUANAI   /   02:53',interactions.journal,'<p>'+L('“The last boat left without us. I carried the little boy to the old pump landing. His blue scarf is tied to the rail. Call river patrol on the battery set under the monitor.”','“आखिरी नाव चली गई। मैं बच्चे को पुराने पंप घाट ले गई। उसका नीला मफलर रेलिंग पर है। मॉनिटर के नीचे रेडियो से गश्त को बुलाओ।”','“ଶେଷ ଡଙ୍ଗା ଚାଲିଗଲା। ପିଲାଟିକୁ ପୁରୁଣା ପମ୍ପ ଘାଟକୁ ନେଇଛି। ରେଲିଂରେ ନୀଳ ଗାମୁଛା ଅଛି। ମନିଟର ତଳ ରେଡିଓରେ ପାଟ୍ରୋଲ୍ ଡାକନ୍ତୁ।”')+'</p>',resumeLodge());
  if(mode==='book')panel(duty,'04   /   '+clock(q.time),'<p>'+note+'</p>',resumeLodge());
  if(mode==='timer')panel('04   /   '+clock(q.time),clock(q.minute),'<p>'+lodgeTask(q)+'</p>',
   btn('minus','− 10')+btn('plus','+ 10')+btn('set','E · '+L('Set alarm','अलार्म लगाओ','ଆଲାର୍ମ ଲଗାନ୍ତୁ'),'hrMain')+resumeLodge());
  if(mode==='plan'){
   panel(plan,lodgeTitle,'<canvas id="hrPlan" width="360" height="400"></canvas><p>'+lodgeTask(q)+'</p>',resumeLodge());
   const c=find('Plan').getContext('2d');
   c.translate(180,355);c.scale(9,9);c.fillStyle='#193333';c.fillRect(-8,-36,16,40);
   c.fillStyle='#d4ad79';for(const [x,z,w,d] of walls)c.fillRect(x-w/2,z-d/2,w,d);
   c.fillStyle='#efdabc';c.font='bold 1.97px sans-serif';
   for(const [z,s] of [[1,'01'],[-7,'03 / 04'],[-16,L('Power','बिजली','ବିଦ୍ୟୁତ୍')],[-34,L('River','नदी','ନଦୀ')]])c.fillText(s,9.4,z);
   c.fillStyle='#ffba54';for(const [x,z] of (q.stage===4?exits.map(x=>[x,-35]):[targets[q.stage]]))c.fillRect(x-.56,z-.56,1.12,1.12);
   c.fillStyle='#7de2dc';
   if(q.stage===3&&!q.sent){
    const [x,z]=q.found?dispatch:journal;c.fillRect(x-.65,z-.65,1.3,1.3);
   }
   for(const [i,[x,z]] of lockers.entries())if(!q.searched[i])c.fillRect(x-.4,z-.75,.8,1.5);
   c.fillText(L('Hide','छिपो','ଲୁଚନ୍ତୁ'),9.4,-22);
   c.translate(q.x,q.z);c.rotate(-p.lens.yaw);c.fillStyle='#80ffef';c.beginPath();c.moveTo(0,-1.05);c.lineTo(.72,.72);c.lineTo(-.72,.72);c.fill();
  }
  if(mode==='lodgePause'||mode==='lost'){
   const lost=mode==='lost';
   panel(lodgeTitle,lost?L('She reached the door first','वह पहले पहुँच गई','ସେ ଆଗେ ପହଞ୍ଚିଲା'):pause,
    '<p>'+lodgeTask(q)+'</p><p>'+L('Drag to look around. Tap V to change view. A flash buys time, but she returns faster.','खींचकर देखो। V से कैमरा बदलो। हर चमक के बाद वह और तेज़ लौटेगी।','ଟାଣି ଦେଖନ୍ତୁ। V ଦବାଇ ଦୃଶ୍ୟ ବଦଳାନ୍ତୁ। ଆଲୋକ ପରେ ସେ ଅଧିକ ବେଗରେ ଫେରିବ।')+'</p>',
    (lost?btn('breaker',L('Retry at the breaker','फिर कोशिश','ପୁଣି ଚେଷ୍ଟା'),'hrMain'):resumeLodge())+btn('sound',api.audio()?'♪ On':'♪ Off')+btn('back',back,'hrExit'));
  }
 }
 function lodgeHud(q){
  const context=nearby(q);
  const view=root.querySelector('.lodgePlay');
  view.classList.toggle('inCover',!!q.hidden);view.classList.toggle('seized',!!q.grab);
  root.dataset.lodge=q.stage;root.dataset.view=q.first?'first':'third';
  const hunt=q.stage===4,danger=hunt?Math.max(0,1-gap(q)/15):0;
  root.style.setProperty('--fear',quiet()?'0':String(danger));
  find('Goal').textContent=q.hidden?L('Wait for her to turn','उसके लौटने तक रुको','ସେ ଫେରିବା ଯାଏ ଅପେକ୍ଷା କରନ୍ତୁ'):lodgeTask(q);
  root.querySelector('[data-road=light]').setAttribute('aria-pressed',String(q.lit));
  root.querySelector('[data-road=use]').textContent=context==='hide'||context==='leave'?interactions[context]:use;
  const dir=[L('Left','बाएँ','ବାମ'),L('Centre','बीच','ମଝି'),L('Right','दाएँ','ଡାହାଣ')][q.door];
  find('Where').textContent=hunt?(q.pulse>0?'●  '+dir+'  ·  '+(q.knock||3):q.hidden?'':q.alert>0?L('Tracking you','पीछा कर रही है','ପିଛା କରୁଛି'):L('Searching','तलाश जारी','ଖୋଜୁଛି')):q.stage===3?hint(q):q.stage===1?'04   /   '+clock(q.time):'Tab  ·  '+plan;
  find('Threat').textContent=q.hidden?interactions.leave+'  '+Math.ceil(6-q.hideTime)+'s':hunt&&!q.wait?(q.stun>0?'✦  '+q.stun.toFixed(1)+' s':'↶  '+Math.ceil(gap(q))+' m'):'';
  find('Count').textContent=hunt?'Q   ·   '+repel+'   × '+q.charges+'    '+(q.noise>.5?'▂▅█':q.noise?'▂▅':'▂'):q.stage===3?'03  /  '+L('Fuse','फ़्यूज़','ଫ୍ୟୁଜ୍'):'89.5 FM';
  find('Prompt').textContent=q.t<tipUntil?tip:context?(context==='unsafe'?'':'E · ')+interactions[context]:within(q)>=0?'E · '+use:hunt&&q.z< -28?L('Listen for three knocks','तीन दस्तक सुनो','ତିନି ଠକ୍ ଶୁଣନ୍ତୁ'):'';
 }
 function lodgeAction(id){
  const q=p.lodge;
  if(id==='inside'){show('lodge');return;}
  if(id==='breaker'){house(true);return;}
  if(mode==='timer'){
   if(id==='minus'||id==='plus'){q.minute=(q.minute+(id==='plus'?1:5))%6;sample('lantern',.34);show('timer');}
   if(id==='set'){
    if(useLodge(q)==='early'){sample('impact',.26,.75);return;}
    sample('bell',.53,1.35);show('lodge');
   }
   return;
  }
  if(mode!=='lodge')return;
  if(q.grab)return;
  if(id==='pause')show('lodgePause');
  if(id==='map')show('plan');
  if(id==='first')q.first=!q.first;
  if(id==='light'&&!q.hidden){q.lit=!q.lit;sample('lantern',.24);}
  if(id==='flare'&&pulse(q)){sample('bell',.75,.58);sample('impact',.33,.95);}
  if(id!=='use'||(within(q)<0&&!nearby(q)))return;
  if(q.stage===1){show('timer');return;}
  switch(useLodge(q)){
   case 'journal':sample('cloth',.39);show('journal');break;
   case 'sent':sample('pick',.42,.83);tip=L('Patrol 2 · Heading to the old pump landing.','गश्त दल घाट जा रहा है।','ଦଳ ଘାଟକୁ ଯାଉଛି।');tipUntil=q.t+3;break;
   case 'hidden':case 'left':clear();tipUntil=0;sample('cloth',.42,.65);break;
   case 'seen':tip=L('She saw you. Flash first.','उसने देख लिया। पहले चमकाओ।','ସେ ଦେଖିଲା। ଆଗେ ଆଲୋକ ଦିଅନ୍ତୁ।');tipUntil=q.t+1;break;
   case 'desk':sample('bell',.56,1.22);show('book');break;
   case 'fuse':sample('pick',.42);break;
   case 'blackout':audio.stop();api.stop?.();lens.reset();tip=L('Run through the centre shutter','बीच के रास्ते से भागो','ମଝି ରାସ୍ତାରେ ଦୌଡ଼ନ୍ତୁ');tipUntil=q.t+2.3;break;
   case 'wrong':sample('impact',.51,.57);tip=L('Bolted. Listen again.','बंद है। फिर सुनो।','ବନ୍ଦ। ପୁଣି ଶୁଣନ୍ତୁ।');tipUntil=q.t+.85;break;
   case 'safe':
    rescued=q.sent;
    delete p.lodge;delete root.dataset.lodge;delete root.dataset.view;lens.reset();
    if(practice){sample('bell',.5);show('escaped');}else{complete();if(rescued)say(radioReply,6);}
  }
 }
 function lodgeFrame(q,dt){
  if(q.grab){
   q.grab+=dt;q.t+=dt;
   if(q.grab>.98)show('lost');
   return;
  }
  q.rear=has('rear');
  const m=relative(+has('right')-has('left'),+has('down')-has('up'),p.lens.yaw);
  const n=Math.ceil(dt*60);
  for(let i=0;i<n;i++){
   const event=moveLodge(q,dt/n,m,has('sprint'),mild);
   if(event==='caught'){
    clear();q.speed=0;audio.stop();sample('impact',.54,.48);
    if(quiet())show('lost');else{q.grab=.001;lodgeHud(q);}
    return;
   }
   if(event==='slam'){sample('impact',.75,.51);sample('splash',.31,.69);}
   if(event==='knock'){
    const a=q.hidden?-q.hidden*Math.PI/2:p.lens.yaw+(q.rear?Math.PI:0),dx=exits[q.door]-q.x,dz=-36-q.z;
    const pan=(dx*Math.cos(a)-dz*Math.sin(a))/Math.max(5,Math.hypot(dx,dz)*.52);
    sample('impact',.58,1.18,Math.max(-.95,Math.min(.95,pan)));
   }
  }
  const a=q.hidden?-q.hidden*Math.PI/2:p.lens.yaw+(q.rear?Math.PI:0);
  const side=((q.gx-q.x)*Math.cos(a)-(q.gz-q.z)*Math.sin(a))/Math.max(2,gap(q));
  if(!q.wait)audio.update(q.stage===4?Math.max(.1,1-gap(q)/20):0,q.speed,1,quiet(),Math.max(-.95,Math.min(.95,side)),false,1200,0,q);
  lodgeHud(q);
 }
 function show(next){
  if(document.pointerLockElement&&root.contains(document.pointerLockElement))document.exitPointerLock();
  root.classList.remove('hrHunt');
  mode=next;root.dataset.road=mode;clear();audio.stop();api.stop?.();
  if(mode==='run'){
   root.innerHTML='<div class="hrPlay"><div class="hrTask"><div class="hrLabel" id="hrArea"></div><strong id="hrGoal"></strong><div id="hrWhere"></div><div class="hrTrack"><i id="hrBar"></i></div></div>'+
    '<div class="hrSettings">'+btn('walk','Z · '+walk)+btn('light','F ◐')+btn('center','◎')+btn('pause','Ⅱ')+'</div><div id="hrThreat" role="status"></div><div id="hrPrompt"></div>'+
    '<div class="hrFoot"><div id="hrEnergy"><i></i></div><span id="hrCount"></span></div>'+
    '<div class="hrKeys">WASD  ·  '+L('Drag to look','खींचकर देखो','ଟାଣି ଦେଖନ୍ତୁ')+'  ·  X ◎  ·  Z '+walk+'  ·  Shift '+(jungle?sprint+' · Space '+leap:escape)+'  ·  E '+use+'  ·  Q '+repel+'  ·  C '+L('Look back','पीछे देखो','ପଛକୁ ଦେଖନ୍ତୁ')+'  ·  Esc '+pause+'</div>'+
    '<div class="hrPad">'+btn('up','▲')+btn('left','◀')+btn('down','▼')+btn('right','▶')+'</div>'+
    '<div class="hrTouch">'+btn('rear','↶')+btn('sprint',jungle?sprint:escape)+btn('flare',repel)+btn('use',jungle?leap:use)+'</div></div>';
   hud();return;
  }
  const panel=(label,heading,body,actions,style='')=>{
   root.innerHTML='<div class="hrScreen '+style+'"><article><div class="hrLabel">'+label+'</div><h2>'+heading+'</h2>'+body+'<div class="hrChoices">'+actions+'</div></article></div>';
   root.querySelector('.hrMain')?.focus({preventScroll:true});
  };
  if(p.lodge){lodgeUI(p.lodge,panel);return;}
  if(mode==='escaped'){
   panel(lodgeTitle,L('You made it to the river','नदी तक पहुँच गए','ନଦୀରେ ପହଞ୍ଚିଲେ'),rescued?'<p>'+radioReply+'</p>':'',btn('again',lodgeTitle)+btn('intro',title,'hrMain'));return;
  }
  if(mode==='intro'){
   const saved=read();
   panel('PURI &nbsp; / &nbsp; 01:47 AM &nbsp; · &nbsp; 2.4 KM',jungle?L('The Voice at Nuanai','नुआनई की आवाज़','ନୂଆନଈର ସ୍ୱର'):title,
    '<p>'+L('A radio calls from a locked rest house. The woman on the other end has your voice. Carry two bells through the forest before dawn.','बंद विश्राम गृह के रेडियो पर एक औरत बोल रही है। आवाज़ तुम्हारी है। भोर से पहले दोनों घंटियाँ मंदिर पहुँचाओ।','ବନ୍ଦ ବିଶ୍ରାମ ଗୃହର ରେଡିଓରେ ଜଣେ ସ୍ତ୍ରୀ କଥା କହୁଛି। ସ୍ୱର ତୁମର। ଭୋର ପୂର୍ବରୁ ଦୁଇ ଘଣ୍ଟି ମନ୍ଦିରକୁ ନିଅ।')+'</p>'+
    '<div class="hrOptions">'+btn('level',mild?L('Story pace','आसान','ସହଜ'):L('Chase mode','पीछा','ପିଛା'))+btn('sound',api.audio()?L('Sound on','ध्वनि चालू','ଶବ୍ଦ ଚାଲୁ'):L('Enable audio','ध्वनि चलाओ','ଶବ୍ଦ ଚାଲୁ କରନ୍ତୁ'))+'</div>',
    (jungle&&new URLSearchParams(location.search).get('lodge')==='1'?btn('again',lodgeTitle+' →','hrMain'):'')+(saved?btn('resume',L('Continue','जारी रखो','ଚାଲୁ ରଖନ୍ତୁ')+' · '+(tasks[saved-1][0])+' m','hrMain'):'')+btn('start',saved?L('New run','नई दौड़','ନୂଆ ଦୌଡ଼'):begin,saved?'':'hrMain')+(jungle&&new URLSearchParams(location.search).get('lodge')!=='1'?btn('again',lodgeTitle+' ↗'):'')+btn('back',back,'hrExit'),'hrIntro');
  }else if(mode==='pause'||mode==='caught'){
   const dead=mode==='caught';
   panel(name(sections[zone(p.d)])+' · '+Math.floor(p.d)+' m',dead?L('She found you','उसने तुम्हें ढूँढ लिया','ସେ ତୁମକୁ ପାଇଲା'):pause,
    '<p>'+(jungle?L('Run forward with W. Press Space to jump a log. Hold Shift to sprint. Dodge left or right with A and D. Q repels a pursuer. Stand beside each object and press E. Turn the sluice wheel three times.','W से भागो, Space से कूदो। Shift से तेज़ दौड़ो। A और D से बचो। Q से उसे रोको।','W ରେ ଦୌଡ଼ନ୍ତୁ। Space ରେ ଡିଅନ୍ତୁ। Shift ରେ ଜୋରରେ ଦୌଡ଼ନ୍ତୁ। Q ରେ ତାକୁ ରୋକନ୍ତୁ।'):L('Hold Shift or Space to sprint. Pass striped barriers on the open side. Hold C to look behind. Use Q during a chase to push her back. Reach a golden light and press E.','Shift या Space से दौड़ो। अवरोध के खुले हिस्से से निकलो। C से पीछे देखो। Q से उसे दूर करो। सुनहरी रोशनी पर E दबाओ।','Shift ବା Space ଧରି ଦୌଡ଼ନ୍ତୁ। ଖୋଲା ପାଖ ଦେଇ ଯାଆନ୍ତୁ। C ରେ ପଛକୁ ଦେଖନ୍ତୁ। Q ରେ ତାକୁ ହଟାନ୍ତୁ। ସୁନେଲି ଆଲୋକ ପାଖରେ E ଦବାନ୍ତୁ।'))+'</p><p>'+goalText()+'</p>',
    btn(dead?'retry':'continue',dead?L('Retry checkpoint','फिर कोशिश','ପୁଣି ଚେଷ୍ଟା'):L('Resume','जारी रखो','ଚାଲୁ ରଖନ୍ତୁ'),'hrMain')+btn('sound',api.audio()?'♪ On':'♪ Off')+btn('back',back,'hrExit'));
  }else if(mode==='radio'){
   panel('REST HOUSE  /  89.5 FM',L('The unplugged radio','बिना तार का रेडियो','ତାର ନଥିବା ରେଡିଓ'),
    '<p>“'+api.text(narration.tape3)+'”</p><p>'+L('Answer for an extra repel charge at each stop. She will hunt faster.','जवाब देने से हर पड़ाव पर एक अतिरिक्त बचाव मिलेगा। वह और तेज़ दौड़ेगी।','ଉତ୍ତର ଦେଲେ ପ୍ରତି ପଡ଼ାବରେ ଆଉ ଥରେ ରକ୍ଷା ମିଳିବ। ସେ ଆହୁରି ଜୋରରେ ଦୌଡ଼ିବ।')+'</p>',
    btn('silent','1 · '+L('Stay silent','चुप रहो','ଚୁପ୍ ରୁହନ୍ତୁ'),'hrMain')+btn('answer','2 · '+L('Say Mohini','मोहिनी कहो','ମୋହିନୀ କୁହନ୍ତୁ')));
   api.speak?.('tape3',narration.tape3);
  }else if(mode==='lock'){
   panel(name(sections[zone(p.d)]),goalText(),'<p>'+L('Repeat the signal from left to right.','बाएँ से दाएँ संकेत दोहराओ।','ବାମରୁ ଡାହାଣକୁ ସଙ୍କେତ ଦୋହରାନ୍ତୁ।')+'</p><div id="hrCode"></div>',
    [1,2,3].map(i=>btn('key'+i,i,'hrKey')).join('')+btn('replay','↻')+btn('continue','×'));
   replay();
  }else if(mode==='won'){
   panel('2,400 m  /  7 '+L('checkpoints','पड़ाव','ପର୍ଯ୍ୟାୟ'),L('The bells answer','घंटियाँ गूँज उठीं','ଘଣ୍ଟି ବାଜିଲା'),
    '<p>'+(p.answered?L('Both bells fall silent. From your pocket, your own voice whispers, “You let me in.”','दोनों घंटियाँ शांत हैं। जेब से तुम्हारी आवाज़ आती है, “तुमने मुझे अंदर आने दिया।”','ଦୁଇ ଘଣ୍ଟି ନିରବ। ପକେଟରୁ ତୁମ ସ୍ୱର ଶୁଭିଲା, “ତୁମେ ମୋତେ ଭିତରକୁ ଛାଡ଼ିଲ।”'):L('The extra footsteps stop at the gate. In the morning light you find a cinema key inside the bell.','आहट द्वार पर थम गई। सुबह घंटी में सिनेमा की चाबी मिली।','ଫାଟକ ପାଖରେ ପାଦ ଶବ୍ଦ ଥମିଗଲା। ସକାଳେ ଘଣ୍ଟି ଭିତରେ ସିନେମାର ଚାବି ମିଳିଲା।'))+'</p>',(campaign||join)?btn('next',L('Continue to the cinema','सिनेमा जाओ','ସିନେମାକୁ ଯାଆନ୍ତୁ'),'hrMain'):btn('back',back,'hrMain')+btn('start',begin));
  }
 }
 function replay(){idx=0;showUntil=elapsed+3.2;find('Code').textContent=lock.join('  ·  ');sample('bell',.4,.72);}
 function complete(){
  sample('bell',.72,p.step%2?.76:1);if(p.step===6){if(campaign)campaign.finish();else write(0);show('won');return;}
  savePoint(p);p.charges+=Number(p.answered);write(p.step,p.answered);store.answer?.(p.answered);prev=-1;
  // Every interaction commits the new goal and clears held input before the player moves again.
  show('run');
  if(p.step===4)say(p.answered?L('She heard you. Run.','उसने सुन लिया। भागो।','ସେ ଶୁଣିଲା। ଦୌଡ଼।'):L('The latch opens by itself.','कुंडी अपने आप खुल गई।','କବାଟ ଆପେ ଖୋଲିଗଲା।'),4);
  else transmission('tape'+(p.step-1));
 }
 function action(id){
  if(id==='back'||id==='next'){root.classList.remove('hrHunt');clear();audio.stop();api.stop?.();delete root.dataset.road;delete root.dataset.lodge;delete root.dataset.view;
   if(document.pointerLockElement&&root.contains(document.pointerLockElement))document.exitPointerLock();
   if(id==='next'){if(campaign)campaign.next();else join(mild);}else exit();return;}
  if(id==='sound'){api.toggle();show(mode);return;}
  if(id==='again'){practice=true;api.autoAudio();api.audio()?.resume();house();return;}
  if(id==='intro'){show('intro');return;}
  if(p.lodge){lodgeAction(id);return;}
  if(id==='level'){mild=!mild;show('intro');return;}
  if(['resume','start','retry'].includes(id)){
   if(id==='start'){write(0,false);store.answer?.(false);}
   lens.reset();p=start(id==='start'?0:read());p.jungle=jungle;p.answered=p.step>=4&&!!store.answered?.();if(p.answered)p.charges++;prev=-1;api.autoAudio();api.audio()?.resume();show('run');
   if(!p.step)transmission('arrival');else say(goal,4);sample('impact',.36,.51);return;
  }
  if(id==='continue'){show('run');return;}
  if(mode==='lock'){
   if(id==='replay'){replay();return;}
   if(!/^key[123]$/.test(id))return;
   const n=+id.slice(-1);sample('bell',.34,.65+n*.18);
   if(n!==lock[idx]){sample('impact',.45,.6);replay();return;}
   idx++;if(idx===lock.length)complete();else showUntil=0;return;
  }
  if(mode==='radio'&&(id==='answer'||id==='silent')){p.answered=id==='answer';if(jungle){practice=false;house();}else complete();return;}
  if(mode!=='run')return;
  if(id==='center')lens.reset();
  if(id==='walk')p.careful=!p.careful;
  if(id==='pause')show('pause');
  if(id==='light')p.lantern=!p.lantern;
  if(id==='flare'&&flare(p)){sample('bell',.9,.53);say(L('Run now','अभी भागो','ଏବେ ଦୌଡ଼ନ୍ତୁ'),1.8);}
  if(jungle&&(id==='jump'||(id==='use'&&!near(p)))){
   if(jump(p))sample('gravel',.26,1.32);return;
  }
  if(id==='use'&&near(p)){
   if(p.step===3)show('radio');
   else if(jungle&&p.step===2){
    if(!p.lantern){say('F  ·  '+L('Light the lantern','लालटेन जलाओ','ଲଣ୍ଠନ ଜଳାନ୍ତୁ'));return;}
    p.flash=1.1;sample('lantern',.42);complete();
   }else if(jungle&&p.step===4){
    sample('impact',.28,.62+p.action*.18);
    if(++p.action===3){sample('splash',.52,.84);complete();}
    else hud();
   }
   else if(p.step===2||p.step===4){lock=choices[p.step===2?0:1];show('lock');}
   else complete();
  }
 }
 function hud(){
  const [d,x]=tasks[p.step],left=d-p.d,z=zone(p.d),dist=Math.ceil(left);
  const direction=left<8&&Math.abs(x-p.x)>1.25?(x>p.x?'→':'←'):'↑';
  find('Area').textContent='0'+(p.step+1)+' / 07   ·   '+name(sections[z]);
  find('Goal').textContent=goalText();find('Bar').style.width=p.d/24+'%';
  find('Where').textContent=(near(p)?'◆':direction+' '+(direction==='↑'?dist:Math.ceil(Math.abs(x-p.x)))+' m')+'   /   '+Math.floor(p.d)+' m · 2,400 m';
  find('Energy').firstChild.style.width=p.breath+'%';
  find('Count').textContent=(p.step>=6?2:p.step>=2?1:0)+' / 2  ◈     Q  ·  '+repel+' × '+p.charges;
  const urgent=p.chase>=0;
  root.querySelector('[data-road=walk]').setAttribute('aria-pressed',String(p.walk));
  root.classList.toggle('hrHunt',urgent);
  find('Threat').textContent=urgent?(p.stun>0?'✦ '+p.stun.toFixed(1)+' s':L('Behind you','पीछे देखो','ପଛରେ')+'  ·  '+Math.ceil(p.gap)+' m'):'';
  const quietPath=hush(p.d)||listening.some(([y])=>y>p.d&&y-p.d<23);
  const obstacle=barricades.find(o=>o.d>p.d&&o.d-p.d<15);
  const log=jungle&&logs.find(y=>y>p.d&&y-p.d<13);
  if(jungle)root.querySelector('[data-road=use]').textContent=near(p)?use:leap;
  find('Prompt').textContent=near(p)&&jungle&&p.step===2&&!p.lantern?'F  ·  '+L('Light the lantern','लालटेन जलाओ','ଲଣ୍ଠନ ଜଳାନ୍ତୁ'):log?(log-p.d>6?'↑ '+Math.ceil(log-p.d)+' m · '+leap:'Space  ·  '+leap):near(p)?'E  ·  '+goalText():left<6?direction+' '+(direction==='↑'?dist:Math.ceil(Math.abs(x-p.x)))+' m':obstacle?(obstacle.side>0?'◀  ':'  ▶')+' '+L('Dodge','बचो','ବାଟ ବଦଳାନ୍ତୁ'):quietPath&&!urgent?(p.walk?'◌  '+walk:'Z  ·  '+L('Walk softly','धीरे चलो','ଧୀରେ ଚାଲନ୍ତୁ')):tipUntil>p.t?tip:'';
  root.dataset.metres=Math.floor(p.d);root.dataset.checkpoint=p.step;
 }
 const keys={KeyW:'up',KeyA:'left',KeyD:'right',KeyS:'down',ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',Space:'sprint',ShiftLeft:'sprint',ShiftRight:'sprint',KeyC:'rear'};
 return {
  open(running=false,story=null,continuation=null){
   join=continuation;lens.reset();
   jungle=running;campaign=story;
   store=campaign||progress(jungle?'odisha-jungle-1':'odisha-hollow-1');({read,write}=store);
   mild=campaign?.easy??false;
   p=start();p.jungle=jungle;show('intro');
  },
  blur(){clear();if(mode==='lodge')show('lodgePause');else if(mode==='run')show('pause');},
  press(e){
   if((mode==='lodge'||mode==='run')&&lens.key(e))return;
   const k=keys[e.code];
   if(e.type==='keyup'){held.delete(k);return;}
   if(p.lodge){
    if(e.code==='Enter'&&e.target.closest?.('button'))return;
    e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
    if(mode==='lodge'&&k){held.add(k);return;}
    if(mode==='lodge')action(({KeyE:'use',KeyV:'first',Tab:'map',KeyM:'map',KeyQ:'flare',KeyF:'light',KeyP:'pause',Escape:'pause'})[e.code]);
    else if(mode==='lost'){if(['Enter','KeyE'].includes(e.code))action('breaker');else if(e.code==='Escape')action('back');}
    else if(e.code==='Escape'||(mode==='plan'&&['Tab','KeyM'].includes(e.code)))action('inside');
    else if(mode==='timer')action(({KeyA:'minus',ArrowLeft:'minus',ArrowRight:'plus',KeyD:'plus',KeyE:'set',Enter:'set'})[e.code]);
    else if(['KeyE','Enter','KeyP'].includes(e.code))action('inside');
    return;
   }
   if(e.code==='Tab'||(e.code==='Enter'&&e.target.closest?.('button')))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(e.code==='Escape'){action(mode==='run'?'pause':mode==='pause'||mode==='lock'?'continue':'back');return;}
   if(mode==='run'){if(jungle&&e.code==='Space')action('jump');else if(k)held.add(k);else action(({KeyE:'use',KeyQ:'flare',KeyZ:'walk',KeyF:'light',KeyP:'pause'})[e.code]);}
   else if(mode==='radio'&&['1','2'].includes(e.key))action(e.key==='1'?'silent':'answer');
   else if(mode==='lock')action(e.code==='KeyR'?'replay':'key'+e.key);
  },
  click(e){const b=e.target.closest('[data-road]');if(b?.tagName==='BUTTON'){action(b.dataset.road);return;}
   if(mode==='lodge'&&e.pointerType==='mouse'&&!document.pointerLockElement){
    const view=root.querySelector('.lodgePlay');view?.requestPointerLock?.()?.catch?.(()=>{});
   }},
  down(e){
   if(mode==='run'||mode==='lodge')lens.down(e);
   const k=e.target.closest('button')?.dataset.road;
   if((mode==='run'||mode==='lodge')&&Object.values(keys).includes(k)){e.preventDefault();fingers.set(e.pointerId,k);e.target.setPointerCapture(e.pointerId);}
  },
  move(e){if(mode==='run'||mode==='lodge')lens.move(e);},
  wheel(e){if(mode==='run'||mode==='lodge')lens.wheel(e);},
  up(e){lens.up(e);fingers.delete(e.pointerId);},
  frame(renderer,dt){
   elapsed+=dt;p.lens=lens.update(dt);
   root.dataset.bearing=String((Math.round(p.lens.yaw*180/Math.PI)%360+360)%360);
   if(p.lodge){
    if(mode==='lodge')lodgeFrame(p.lodge,dt);
    draw(renderer,p,api.hero(),mode,quiet());return;
   }
   if(mode==='run')p.flash=Math.max(0,(p.flash||0)-dt);
   if(mode==='run'){
    const n=Math.ceil(dt*60);p.look=has('rear');p.walk=!!p.careful&&!has('sprint');
    const move=relative(+has('right')-has('left'),+has('down')-has('up'),p.lens.yaw);
    for(let i=0;i<n;i++){
     if(advance(p,dt/n,move.x,-move.z,has('sprint'),mild)){
      if(campaign?.protect?.()){p.gap=22;p.stun=4;say(L('The red thread broke. Run!','लाल धागा टूट गया। भागो!','ନାଲି ସୂତା ଛିଣ୍ଡିଲା। ଦୌଡ଼!'));continue;}
      campaign?.captured?.();show('caught');sample('impact',.68,.56);break;
     }
    }
    if(mode==='run'){

     audio.update(p.chase<0?0:Math.max(.17,1-p.gap/35),p.speed,tunnelAt(p.d)+1,quiet(),Math.max(-.78,Math.min(.78,(p.foeX-p.x)*.5+Math.sin(p.t*1.45)*.32)),sighting(p.d),p.d,p.air);
     if(p.chase!==prev&&p.chase>=0)say('Q  ·  '+repel+'   /   ⇧  '+escape,3.8);
     prev=p.chase;hud();
    }
   }else if(mode==='intro')p.t+=dt;
   else if(mode==='lock'&&elapsed>=showUntil&&!mild)find('Code').textContent=lock.map((n,i)=>i<idx?n:'·').join('   ');
   draw(renderer,p,api.hero(),mode,quiet());
  }
 };
}
