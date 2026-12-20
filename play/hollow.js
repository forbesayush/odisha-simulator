import {logs,jump,advance,savePoint,near,start,flare,sighting,zone,tunnelAt,tasks,sections,barricades} from './hollow-route.js';
import {hollowWorld} from './hollow-world.js';
import {dread} from './dread.js';
import {sample} from './mix.js';

function progress(slot){
const read=()=>{try{const i=Number(localStorage.getItem(slot));return Number.isInteger(i)&&i>0&&i<7?i:0;}catch{return 0;}};
const write=i=>{try{localStorage.setItem(slot,String(i));}catch{}};
 return {read,write};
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
 let jungle=false,campaign,read,write;
 const leap=L('Jump','कूदो','ଡେଇଁବା'),sprint=L('Sprint','तेज़ भागो','ଦୌଡ଼ନ୍ତୁ');
 const race=[
  L('Run past the lantern hut','लालटेन वाली झोपड़ी पार करो','ଲଣ୍ଠନ ଥିବା କୁଡ଼ିଆ ପାର କରନ୍ତୁ'),
  L('Outrun her through the bamboo','बाँस के जंगल से भागो','ବାଉଁଶ ବଣ ଦେଇ ଦୌଡ଼ନ୍ତୁ'),
  L('Break through the rail tunnel','रेल सुरंग पार करो','ରେଳ ସୁଡ଼ଙ୍ଗ ପାର କରନ୍ତୁ'),
  L('Follow the fires to the ruins','रोशनी के पीछे भागो','ଆଲୁଅକୁ ଅନୁସରଣ କରନ୍ତୁ'),
  L('Cross the flooded passage','पानी वाली सुरंग पार करो','ପାଣି ସୁଡ଼ଙ୍ଗ ପାର କରନ୍ତୁ'),
  L('Get the bell at the old house','पुराने घर की घंटी लो','ପୁରୁଣା ଘରର ଘଣ୍ଟି ନିଅନ୍ତୁ'),
  name(tasks[6])
 ];
 const goalText=()=>jungle?race[p.step]:name(tasks[p.step]);
 let p,mode,mild=false,lock=[],idx=0,showUntil=0,tip='',tipUntil=0,elapsed=0,prev=-1;
 function say(text,seconds=3){tip=text;tipUntil=p.t+seconds;}
 function clear(){held.clear();fingers.clear();if(p)p.look=false;}
 function show(next){
  mode=next;root.dataset.road=mode;clear();audio.stop();
  if(mode==='run'){
   root.innerHTML='<div class="hrPlay"><div class="hrTask"><div class="hrLabel" id="hrArea"></div><strong id="hrGoal"></strong><div id="hrWhere"></div><div class="hrTrack"><i id="hrBar"></i></div></div>'+
    '<div class="hrSettings">'+btn('light','F ◐')+btn('pause','Ⅱ')+'</div><div id="hrThreat" role="status"></div><div id="hrPrompt"></div>'+
    '<div class="hrFoot"><div id="hrEnergy"><i></i></div><span id="hrCount"></span></div>'+
    '<div class="hrKeys">W A S D  ·  Shift '+(jungle?sprint+' · Space '+leap:escape)+'  ·  E '+use+'  ·  Q '+repel+'  ·  C '+L('Look back','पीछे देखो','ପଛକୁ ଦେଖନ୍ତୁ')+'  ·  Esc '+pause+'</div>'+
    '<div class="hrPad">'+btn('up','▲')+btn('left','◀')+btn('down','▼')+btn('right','▶')+'</div>'+
    '<div class="hrTouch">'+btn('rear','↶')+btn('sprint',jungle?sprint:escape)+btn('flare',repel)+btn('use',jungle?leap:use)+'</div></div>';
   hud();return;
  }
  const panel=(label,heading,body,actions,style='')=>{
   root.innerHTML='<div class="hrScreen '+style+'"><article><div class="hrLabel">'+label+'</div><h2>'+heading+'</h2>'+body+'<div class="hrChoices">'+actions+'</div></article></div>';
   root.querySelector('.hrMain')?.focus({preventScroll:true});
  };
  if(mode==='intro'){
   const saved=read();
   panel((campaign?'PLATFORM TWO':'PURI')+' &nbsp; / &nbsp; 01:47 AM &nbsp; · &nbsp; 1.5 KM',jungle?L('Jungle Escape','जंगल से भागो','ବଣରୁ ବାହାରନ୍ତୁ'):title,
    '<p>'+(jungle?L('The last train is gone. Run through the bamboo. Jump fallen trees with Space, dodge barriers and hold Shift to sprint when she closes in.','आखिरी ट्रेन चली गई। बाँस के बीच दौड़ो। Space से कूदो, रास्ता बदलो और Shift से तेज़ भागो।','ଶେଷ ଟ୍ରେନ୍ ଚାଲିଗଲା। ବାଉଁଶ ବଣରେ ଦୌଡ଼ନ୍ତୁ। Space ରେ ଡିଅନ୍ତୁ ଓ Shift ରେ ଜୋରରେ ଦୌଡ଼ନ୍ତୁ।'):L('A woman is following you through the sal forest. Cross two tunnels and carry the missing bells to the temple.','साल के जंगल में कोई तुम्हारा पीछा कर रहा है। दो सुरंगें पार करके घंटियाँ मंदिर पहुँचाओ।','ଶାଳ ବଣରେ ଜଣେ ସ୍ତ୍ରୀ ତୁମ ପିଛା କରୁଛି। ଦୁଇଟି ସୁଡ଼ଙ୍ଗ ଡେଇଁ ଘଣ୍ଟିଗୁଡ଼ିକ ମନ୍ଦିରକୁ ନିଅ।'))+'</p>'+
    '<div class="hrOptions">'+btn('level',mild?L('Story pace','आसान','ସହଜ'):L('Chase mode','पीछा','ପିଛା'))+btn('sound',api.audio()?L('Sound on','ध्वनि चालू','ଶବ୍ଦ ଚାଲୁ'):L('Enable audio','ध्वनि चलाओ','ଶବ୍ଦ ଚାଲୁ କରନ୍ତୁ'))+'</div>',
    (saved?btn('resume',L('Continue','जारी रखो','ଚାଲୁ ରଖନ୍ତୁ')+' · '+(tasks[saved-1][0])+' m','hrMain'):'')+btn('start',saved?L('New run','नई दौड़','ନୂଆ ଦୌଡ଼'):begin,saved?'':'hrMain')+btn('back',back,'hrExit'),'hrIntro');
  }else if(mode==='pause'||mode==='caught'){
   const dead=mode==='caught';
   panel(name(sections[zone(p.d)])+' · '+Math.floor(p.d)+' m',dead?L('She found you','उसने तुम्हें ढूँढ लिया','ସେ ତୁମକୁ ପାଇଲା'):pause,
    '<p>'+(jungle?L('Run forward with W. Press Space to jump a log. Hold Shift to sprint. Dodge left or right with A and D. Q repels a pursuer. Bells are collected as you pass.','W से भागो, Space से कूदो। Shift से तेज़ दौड़ो। A और D से बचो। Q से उसे रोको।','W ରେ ଦୌଡ଼ନ୍ତୁ। Space ରେ ଡିଅନ୍ତୁ। Shift ରେ ଜୋରରେ ଦୌଡ଼ନ୍ତୁ। Q ରେ ତାକୁ ରୋକନ୍ତୁ।'):L('Hold Shift or Space to sprint. Pass striped barriers on the open side. Hold C to look behind. Use Q during a chase to push her back. Reach a golden light and press E.','Shift या Space से दौड़ो। अवरोध के खुले हिस्से से निकलो। C से पीछे देखो। Q से उसे दूर करो। सुनहरी रोशनी पर E दबाओ।','Shift ବା Space ଧରି ଦୌଡ଼ନ୍ତୁ। ଖୋଲା ପାଖ ଦେଇ ଯାଆନ୍ତୁ। C ରେ ପଛକୁ ଦେଖନ୍ତୁ। Q ରେ ତାକୁ ହଟାନ୍ତୁ। ସୁନେଲି ଆଲୋକ ପାଖରେ E ଦବାନ୍ତୁ।'))+'</p><p>'+goalText()+'</p>',
    btn(dead?'retry':'continue',dead?L('Retry checkpoint','फिर कोशिश','ପୁଣି ଚେଷ୍ଟା'):L('Resume','जारी रखो','ଚାଲୁ ରଖନ୍ତୁ'),'hrMain')+btn('sound',api.audio()?'♪ On':'♪ Off')+btn('back',back,'hrExit'));
  }else if(mode==='lock'){
   panel(name(sections[zone(p.d)]),goalText(),'<p>'+L('Repeat the signal from left to right.','बाएँ से दाएँ संकेत दोहराओ।','ବାମରୁ ଡାହାଣକୁ ସଙ୍କେତ ଦୋହରାନ୍ତୁ।')+'</p><div id="hrCode"></div>',
    [1,2,3].map(i=>btn('key'+i,i,'hrKey')).join('')+btn('replay','↻')+btn('continue','×'));
   replay();
  }else if(mode==='won'){
   panel('1,500 m  /  7 '+L('checkpoints','पड़ाव','ପର୍ଯ୍ୟାୟ'),L('The bells answer','घंटियाँ गूँज उठीं','ଘଣ୍ଟି ବାଜିଲା'),
    '<p>'+L('One voice fades in the trees. A second answers from inside the temple. Both bells are home.','एक आवाज़ जंगल में खो गई। मंदिर से दूसरी आवाज़ आई। दोनों घंटियाँ घर लौट आईं।','ଗୋଟିଏ ସ୍ୱର ବଣରେ ମିଳେଇଗଲା। ମନ୍ଦିରରୁ ଆଉ ଏକ ସ୍ୱର ଆସିଲା। ଦୁଇ ଘଣ୍ଟି ଫେରିଲା।')+'</p>',campaign?btn('next',L('Continue to the cinema','सिनेमा जाओ','ସିନେମାକୁ ଯାଆନ୍ତୁ'),'hrMain'):btn('back',back,'hrMain')+btn('start',begin));
  }
 }
 function replay(){idx=0;showUntil=elapsed+3.2;find('Code').textContent=lock.join('  ·  ');sample('bell',.4,.72);}
 function complete(){
  sample('bell',.72,p.step%2?.76:1);if(p.step===6){if(campaign)campaign.finish();else write(0);show('won');return;}
  savePoint(p);write(p.step);prev=-1;
  say(L('Checkpoint saved','पड़ाव सुरक्षित','ପର୍ଯ୍ୟାୟ ସଞ୍ଚିତ')+'  ·  2 '+repel);if(!jungle)show('run');
 }
 function action(id){
  if(id==='back'||id==='next'){root.classList.remove('hrHunt');clear();audio.stop();delete root.dataset.road;if(id==='next')campaign.next();else exit();return;}
  if(id==='sound'){api.toggle();show(mode);return;}
  if(id==='level'){mild=!mild;show('intro');return;}
  if(['resume','start','retry'].includes(id)){
   if(id==='start')write(0);
   p=start(id==='start'?0:read());p.jungle=jungle;prev=-1;api.autoAudio();api.audio()?.resume();show('run');
   say(goal,4);sample('impact',.36,.51);return;
  }
  if(id==='continue'){show('run');return;}
  if(mode==='lock'){
   if(id==='replay'){replay();return;}
   if(!/^key[123]$/.test(id))return;
   const n=+id.slice(-1);sample('bell',.34,.65+n*.18);
   if(n!==lock[idx]){sample('impact',.45,.6);replay();return;}
   idx++;if(idx===lock.length)complete();else showUntil=0;return;
  }
  if(mode!=='run')return;
  if(id==='pause')show('pause');
  if(id==='light')p.lantern=!p.lantern;
  if(id==='flare'&&flare(p)){sample('bell',.9,.53);say(L('Run now','अभी भागो','ଏବେ ଦୌଡ଼ନ୍ତୁ'),1.8);}
  if(jungle&&(id==='jump'||(id==='use'&&(p.step!==6||!near(p))))){
   if(jump(p))sample('gravel',.26,1.32);return;
  }
  if(id==='use'&&near(p)){
   if(p.step===2||p.step===4){lock=choices[p.step===2?0:1];show('lock');}
   else complete();
  }
 }
 function hud(){
  const [d,x]=tasks[p.step],left=d-p.d,z=zone(p.d),dist=Math.ceil(left);
  const direction=(!jungle||p.step===6)&&left<8&&Math.abs(x-p.x)>1.25?(x>p.x?'→':'←'):'↑';
  find('Area').textContent='0'+(p.step+1)+' / 07   ·   '+name(sections[z]);
  find('Goal').textContent=goalText();find('Bar').style.width=p.d/15+'%';
  find('Where').textContent=((!jungle||p.step===6)&&near(p)?'◆':direction+' '+(direction==='↑'?dist:Math.ceil(Math.abs(x-p.x)))+' m')+'   /   '+Math.floor(p.d)+' m · 1,500 m';
  find('Energy').firstChild.style.width=p.breath+'%';
  find('Count').textContent=(p.step>=6?2:p.step>=2?1:0)+' / 2  ◈     Q  ·  '+repel+' × '+p.charges;
  const urgent=p.chase>=0;
  root.classList.toggle('hrHunt',urgent);
  find('Threat').textContent=urgent?(p.stun>0?'✦ '+p.stun.toFixed(1)+' s':L('Behind you','पीछे देखो','ପଛରେ')+'  ·  '+Math.ceil(p.gap)+' m'):'';
  const obstacle=barricades.find(o=>o.d>p.d&&o.d-p.d<15);
  const log=jungle&&logs.find(y=>y>p.d&&y-p.d<13);
  if(jungle)root.querySelector('[data-road=use]').textContent=p.step===6&&near(p)?use:leap;
  find('Prompt').textContent=log?(log-p.d>6?'↑ '+Math.ceil(log-p.d)+' m · '+leap:'Space  ·  '+leap):(!jungle||p.step===6)&&near(p)?'E  ·  '+goalText():(!jungle||p.step===6)&&left<6?direction+' '+(direction==='↑'?dist:Math.ceil(Math.abs(x-p.x)))+' m':obstacle?(obstacle.side>0?'◀  ':'  ▶')+' '+L('Dodge','बचो','ବାଟ ବଦଳାନ୍ତୁ'):tipUntil>p.t?tip:'';
  root.dataset.metres=Math.floor(p.d);root.dataset.checkpoint=p.step;
 }
 const keys={KeyW:'up',KeyA:'left',KeyD:'right',KeyS:'down',ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',Space:'sprint',ShiftLeft:'sprint',ShiftRight:'sprint',KeyC:'rear'};
 return {
  open(running=false,story=null){
   jungle=running;campaign=story;
   ({read,write}=campaign||progress(jungle?'odisha-jungle-1':'odisha-hollow-1'));
   mild=campaign?.easy??false;
   p=start();p.jungle=jungle;show('intro');
  },
  blur(){clear();if(mode==='run')show('pause');},
  press(e){
   const k=keys[e.code];
   if(e.type==='keyup'){held.delete(k);return;}
   if(e.code==='Tab'||(e.code==='Enter'&&e.target.closest?.('button')))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(e.code==='Escape'){action(mode==='run'?'pause':mode==='pause'||mode==='lock'?'continue':'back');return;}
   if(mode==='run'){if(jungle&&e.code==='Space')action('jump');else if(k)held.add(k);else action(({KeyE:'use',KeyQ:'flare',KeyF:'light',KeyP:'pause'})[e.code]);}
   else if(mode==='lock')action(e.code==='KeyR'?'replay':'key'+e.key);
  },
  click(e){const b=e.target.closest('[data-road]');if(b?.tagName==='BUTTON')action(b.dataset.road);},
  down(e){
   const k=e.target.closest('button')?.dataset.road;
   if(mode==='run'&&Object.values(keys).includes(k)){e.preventDefault();fingers.set(e.pointerId,k);e.target.setPointerCapture(e.pointerId);}
  },
  up(e){fingers.delete(e.pointerId);},
  frame(renderer,dt){
   elapsed+=dt;
   if(mode==='run'){
    const n=Math.ceil(dt*60);p.look=has('rear');
    for(let i=0;i<n;i++){
     if(advance(p,dt/n,+has('right')-has('left'),+has('up')-has('down'),has('sprint'),mild)){
      show('caught');sample('impact',.68,.56);break;
     }
    }
    if(mode==='run'){
     if(jungle&&p.step<6&&p.d>=tasks[p.step][0])complete();
     audio.update(p.chase<0?0:Math.max(.17,1-p.gap/35),p.speed,tunnelAt(p.d)+1,quiet(),Math.max(-.78,Math.min(.78,(p.foeX-p.x)*.5+Math.sin(p.t*1.45)*.32)),sighting(p.d));
     if(p.chase!==prev&&p.chase>=0)say('Q  ·  '+repel+'   /   ⇧  '+escape,3.8);
     prev=p.chase;hud();
    }
   }else if(mode==='intro')p.t+=dt;
   else if(mode==='lock'&&elapsed>=showUntil&&!mild)find('Code').textContent=lock.map((n,i)=>i<idx?n:'·').join('   ');
   draw(renderer,p,api.hero(),mode,quiet());
  }
 };
}
