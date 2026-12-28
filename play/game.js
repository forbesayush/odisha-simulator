import {streetMenu,approach,serviceAt,servicePrompt,useService} from './street-visits.js';
import {record} from './conch.js';
import {chapter} from './conch-ui.js';
import {score} from './mix.js';
import {footing} from './court.js';
import {shrineCopy,tales,progress,finishStep,stations} from './tales.js';
import * as T from 'three';
import {interfacePanel,interfaceCopy} from './interface.js';
import {monsoon} from './monsoon.js';
import {grass} from './grass.js';
import {instruments,freeLook} from './cockpit.js';
import {streetLife,posters} from './streets.js';
import {seaside,gates,onSand} from './seaside.js';
import {channel,driveMix,levels,setLevels,defaults,sample} from './mix.js';
import * as audioFX from './soundscape.js';
import {makeTraffic} from './traffic.js';
import {wallet,words,makeBazaar} from './bazaar.js';
import {buildWorld,point,yawAt,closest,roadGrip,isWater,worldLimit,zoneAt,surveyPaths,discoveryPoints} from './world.js';
import {makeCar,makeBus,pedestrians,makeTraveler} from './actors.js';
import {ridePanel,rideText} from './ride.js';
import {olaSpec,urbanSpec,carSpecs,twoWheelerSpecs,carState,drive,vehicleSpecs,finitePose} from './driving.js';
import {stories,ui,tr} from './stories.js';
import {navigatorFor} from './navigation.js';
import {setupCourts,trailWords,stalls,silk,courtBlocked,restoreTrail,transact,sellerAt} from './heritage.js';
import {temples,copy,travelModes,walk,sprint} from './exploration.js';
import {makeAtmosphere} from './atmosphere.js';
import {makeWildlife} from './wildlife.js';
import {createSupplies,loadRustMeter,survivalCopy} from './survival.js';
import {restoreSurvival,survivalMeter} from './survival-rules.js';
import {craftStart,craftStops,craftCopy} from './craft-run.js';
import {createStoryEncounters,finaleAt,storyCopy} from './story-encounters.js';
import {director,sceneFor,resumeScene,cinemaText,lightingPrompt} from './cinema.js';
import {makeVehicleFX} from './effects.js';
import {makeFoodStalls} from './food-stalls.js';
Object.assign(ui,{nightLabel:tr("The Last Conch  ·  Puri horror","अंतिम शंख  ·  पुरी की डरावनी रात","ଶେଷ ଶଙ୍ଖ  ·  ପୁରୀର ଭୂତ କାହାଣୀ")},shrineCopy,rideText,cinemaText,words,copy,survivalCopy,craftCopy,storyCopy,{error:tr(
 'The 3D world could not load. Reload in a browser with WebGL enabled.',
 '3D दुनिया लोड नहीं हुई। WebGL चालू करके फिर खोलें।',
 '୩ଡି ଦୁନିଆ ଲୋଡ୍ ହେଲା ନାହିଁ। WebGL ଚାଲୁ କରି ପୁଣି ଖୋଲନ୍ତୁ।'
)});

const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp;
const storageKey='odisha-roads-of-home-v1';
const held=new Map();
const photos=new Map();
const bounds=(x,z)=>Math.abs(x)>worldLimit||Math.abs(z)>worldLimit||isWater(x,z);
const startAt=.991;
const options=new Set(Object.keys(ui.language));
const storyIds=new Set(stories.map(story=>story.id));
const read=()=>{
 try{return JSON.parse(localStorage.getItem(storageKey))||{};}
 catch{return {};}
};
const loaded=read();
const nightRecord=record(loaded.nightRecord);
setLevels(loaded.mix);
const season=monsoon(loaded.weather),climate=season.state;
let meadows,voiceMode=['classic','field','device'].includes(loaded.voiceMode)?loaded.voiceMode:'classic';
let lightning=loaded.lightning!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
$('forecast').value=climate.mode;$('voices').value=voiceMode;$('flashes').checked=lightning;
$('flashes').disabled=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('forecast').onchange=e=>{season.select(e.target.value,story?.id==='shelter');syncSky();save();};
$('flashes').onchange=e=>{lightning=e.target.checked;save();};
$('voices').onchange=e=>{voiceMode=e.target.value;audioFX.configure(voiceMode,lang);save();};
function stopNews(){
 $('broadcast').replaceChildren();$('television').hidden=true;
}
function news(id,name){
 stopNews();journal.close();held.clear();audioFX.stopVoice();
 const frame=document.createElement('iframe');
 frame.title=name;frame.allow='fullscreen; encrypted-media; picture-in-picture';
 frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&rel=0';
 $('watch').href='https://www.youtube.com/watch?v='+id;$('watch').textContent=name+' ↗';
 $('television').hidden=false;$('broadcast').append(frame);
}
$('odiaNews').onclick=()=>news('_rAUfD7LZS0','News18 Odia · 14 Aug 2026');
$('hindiNews').onclick=()=>news('o7SRVlmuujA','DD News · Puri 2025');
$('stopNews').onclick=stopNews;
let streets,shore,look,drawDash,signal=-1,indicator=0,highBeam=false;
const paints=[0xc44028,0x127c84,0x23416c,0xe9debb,0x37393d,0xb68c43];
const validBodies=Object.keys(carSpecs);
let style=validBodies.includes(loaded.style)?loaded.style:'ghats-suv';
let scooterStyle=['ola','urban','bicycle'].includes(loaded.scooterStyle)?loaded.scooterStyle:'ola';
let bikeStyle=loaded.bikeStyle==='sport-bike'?'sport-bike':'road-bike';
let paint=paints.includes(loaded.paint)?loaded.paint:paints[0];
let trip=Number.isFinite(loaded.trip)?Math.max(0,loaded.trip):0;
const stamps=new Set(posters.map((_,i)=>i).filter(i=>Array.isArray(loaded.stamps)&&loaded.stamps.includes(i)));
let trial=null,bestSand=Number.isFinite(loaded.bestSand)&&loaded.bestSand>0?loaded.bestSand:null;
let stripEnd=0;
const optionsText={
 deerGrove:tr('Deer grove','हिरण का वन','ହରିଣ ବଣ'),
 pasture:tr('Cattle & horses','मवेशी और घोड़े','ଗୋରୁ ଓ ଘୋଡ଼ା'),
 paddies:tr('Rice fields','धान के खेत','ଧାନ କ୍ଷେତ'),
 fishing:tr('Puri fishing boats','पुरी की नावें','ପୁରୀର ମାଛଧରା ଡଙ୍ଗା'),
 busTrip:tr('Meet the Ama Bus','आम बस तक जाएँ','ଆମ ବସ୍ ପାଖକୁ ଯାଆନ୍ତୁ'),
 forecast:tr('Weather','मौसम','ପାଣିପାଗ'),
 cycleSky:tr('Dynamic','बदलता मौसम','ପରିବର୍ତ୍ତନଶୀଳ'),
 blueSky:tr('Clear','साफ़','ପରିଷ୍କାର'),fogSky:tr('Mist','धुंध','କୁହୁଡ଼ି'),
 rainSky:tr('Monsoon rain','मानसून की बारिश','ମୌସୁମୀ ବର୍ଷା'),
 stormSky:tr('Thunderstorm','गरज और बारिश','ଘଡ଼ଘଡ଼ି ଓ ବର୍ଷା'),
 lightning:tr('Lightning flashes','बिजली की चमक','ବିଜୁଳି ଚମକ'),
 voices:tr('Voices','आवाज़ें','ସ୍ୱର'),natural:tr('Device voices','डिवाइस की आवाज़','ଡିଭାଇସ୍ ସ୍ୱର'),
 field:tr('Ambience only','सिर्फ़ वातावरण','କେବଳ ପରିବେଶ'),
 legacy:tr('Packaged speech','पुरानी आवाज़','ପୁରୁଣା ସ୍ୱର'),
 voiceHint:tr('Device speech uses a local voice when available. Story dialogue falls back to synthesized recordings. Choose ambience only for subtitles without speech.','उपलब्ध होने पर डिवाइस की आवाज़ चलेगी। अन्यथा कहानी में संश्लेषित आवाज़ होगी। बिना आवाज़ के संवाद पढ़ने के लिए सिर्फ़ वातावरण चुनें।','ଉପଲବ୍ଧ ଥିଲେ ଡିଭାଇସର ସ୍ୱର ଶୁଣିବେ। ନହେଲେ କୃତ୍ରିମ ସ୍ୱରରେ କାହାଣୀ ଶୁଣିବେ। କେବଳ ପଢ଼ିବାକୁ କେବଳ ପରିବେଶ ବାଛନ୍ତୁ।'),
 bulletins:tr('Odisha news archive','ओडिशा समाचार संग्रह','ଓଡ଼ିଶା ଖବର ସଂଗ୍ରହ'),
 streamHint:tr('Press Play in YouTube to hear an archived report. Internet required. Close the player to stop.','पुरानी रिपोर्ट सुनने के लिए YouTube में प्ले दबाएँ। इंटरनेट ज़रूरी है।','ପୁରୁଣା ଖବର ପାଇଁ YouTube ରେ ପ୍ଲେ ଦବାନ୍ତୁ। ଇଣ୍ଟରନେଟ୍ ଆବଶ୍ୟକ।'),
 beachRace:tr('Puri Sand Sprint','पुरी की रेत पर रेस','ପୁରୀ ବାଲି ଦୌଡ଼'),
 garage:tr('Garage','गैरेज','ଗ୍ୟାରେଜ୍'),
 hatch:tr('City hatch','सिटी हैच','ସିଟି ହ୍ୟାଚ୍'),
 suv:tr('Thar Roxx','थार रॉक्स','ଥାର ରକ୍ସ'),
 passport:tr('Odisha passport · stop by each billboard','ओडिशा पासपोर्ट · हर बोर्ड के पास रुकें','ଓଡ଼ିଶା ପାସପୋର୍ଟ · ପ୍ରତି ବୋର୍ଡ ପାଖେ ରୁହନ୍ତୁ'),
 lookHelp:tr('Drag to look around. Scroll or pinch to zoom. I J K L move the camera, U O change height. C resets the view. B horn · Z X signals · G lights · P photo.','खींचकर देखें, दो उँगलियों से ज़ूम करें। C कैमरा · B हॉर्न · Z X संकेत · G लाइट · P फोटो।','ଟାଣି ଦେଖନ୍ତୁ, ଦୁଇ ଆଙ୍ଗୁଠିରେ ଜୁମ୍ କରନ୍ତୁ। C କ୍ୟାମେରା · B ହର୍ଣ୍ଣ · G ଆଲୁଅ · P ଫଟୋ।'),
 gate:tr('Pass between the orange flags','नारंगी झंडों के बीच से जाएँ','କମଳା ପତାକା ମଝିରେ ଯାଆନ୍ତୁ'),
 sandDone:tr('Finish · +₹180','रेस पूरी · +₹180','ଦୌଡ଼ ଶେଷ · +₹180'),
 beachHelp:tr('R to retry · Journal to exit','R फिर कोशिश · जर्नल से बाहर','R ପୁଣି ଆରମ୍ଭ · ଜର୍ଣ୍ଣାଲରୁ ବାହାରନ୍ତୁ'),
 quit:tr('Leave sand sprint','रेस छोड़ें','ଦୌଡ଼ ଛାଡ଼ନ୍ତୁ'),
 stopLight:tr('Traffic police · Stop at red','ट्रैफिक पुलिस · लाल बत्ती पर रुकें','ଟ୍ରାଫିକ ପୋଲିସ · ନାଲି ବତିରେ ଅଟକନ୍ତୁ')
};
Object.assign(ui,optionsText,trailWords,interfaceCopy);
const trail=restoreTrail(loaded.trail);
let courts;
const journey=progress(loaded.journey);
const taleIndex=()=>tales.findIndex(t=>t.id===journey.id);
const templeHere=()=>mode==='walk'&&!riding?footing(vehicle.x,vehicle.z):null;
let tripView='shrines',lastLine=null,leaveMessage=0;
function taleTarget(){
 const i=taleIndex();
 if(i<0)return null;
 const [x,z]=stations[tales[i].order[journey.stage]];
 return new T.Vector3(temples[i].x+x,1.26,temples[i].z+z);
}
function sections(view){
 tripView=view;
 for(const b of $('tripTabs').children){
  b.setAttribute('aria-pressed',b.dataset.view===view);
  $(b.dataset.view).hidden=b.dataset.view!==view;
 }
 $('pages').scrollTop=0;
}
for(const b of $('tripTabs').children)b.onclick=()=>sections(b.dataset.view);
function stationHint(t){
 const place=[ui.entranceMark,ui.leftMark,ui.rightMark][t.order[journey.stage]];
 return label(t.action)+' · '+label(place);
}
function templeMenu(){
 $('hindiTrack').checked=journey.hindi;
 const total=tales.length+stories.length+1;
 $('journeyMeter').max=total;
 $('journeyCount').textContent=label(ui.progressText)+'  '+(journey.done.length+complete.size+Number(nightRecord.awards.includes("dawn")))+' / '+total;
 $('journeyMeter').value=journey.done.length+complete.size+Number(nightRecord.awards.includes("dawn"));
 $('taleList').replaceChildren(...tales.map((t,i)=>{
  const article=document.createElement('article'),captions=document.createElement('div');
  const small=document.createElement('small'),title=document.createElement('strong');
  const done=journey.done.includes(t.id),active=journey.id===t.id;
  article.className='tale'+(active?' current':'');article.dataset.id=t.id;
  small.textContent=(done?'✓  ':'')+label(temples[i].name)+(active?' · '+journey.stage+'/3':done?'':' · ₹150');
  title.textContent=label(t.title);const action=document.createElement('span');
  action.textContent=active?stationHint(t):label(t.action);
  if(active)small.textContent=label(temples[i].name)+' · '+(journey.stage+1)+' / 3';
  captions.append(small,title,action);
  const play=document.createElement('button');
  play.textContent=label(active?ui.keepGoing:done?ui.replay:ui.playTale)+'  →';
  play.disabled=!ready||!!craft||!!trial;
  play.setAttribute('aria-label',play.textContent+' '+label(t.title));
  play.onclick=()=>launchTale(i,active);
  article.append(captions,play);return article;
 }));
 sections(tripView);
}
$('hindiTrack').onchange=e=>{journey.hindi=e.target.checked;save();};
function narrate(i,k){
 if(!tales[i]||cut)return;
 const line=tales[i].lines[k],code=journey.hindi?'hi':lang;
 lastLine={i,k};leaveMessage=time+Math.max(8,label(line).length*.12);
 $('taleLine').textContent=label(line);
 $('taleLine').scrollTop=$('taleSpeech').scrollTop=0;
 $('taleReplay').textContent='↻ '+code.toUpperCase();
 $('taleSpeech').hidden=false;
 if(!audio&&loaded.soundEnabled!==false)toggleSound();
 if(sound)audioFX.say('court-'+tales[i].id+'-'+k+'-'+code,true,line,code);
}
$('taleReplay').onclick=()=>{
 if(!lastLine)return;
 if(!sound||voiceMode==='field'||!levels.master||!levels.dialogue)enableVoice();
 narrate(lastLine.i,lastLine.k);$('taleReplay').blur();
};
function launchTale(i,resume){
 if(!ready||trial||craft)return;
 if(!resume){
  clearTasks();journey.id=tales[i].id;
  const site=temples[i];vehicle=carState(site.x,site.z+18.9,Math.PI);
  riding=false;mode='walk';view=0;
 }
 journal.close();begin();save();narrate(i,journey.stage);
}
function reachStation(){
 const target=taleTarget(),spot=templeHere();
 return target&&spot&&!spot.stairs&&spot.i===taleIndex()&&Math.hypot(vehicle.x-target.x,vehicle.z-target.z)<1.42;
}
function interactTemple(){
 if(!reachStation())return false;
 const i=taleIndex(),line=journey.stage+1;
 releaseControls();vehicle.speed=0;
 const cash=finishStep(journey,account);
 if(sound){
  if(i===1&&audio?.ac&&channel('effects')){
   const ctx=audio.ac;
   for(const ratio of [1,2.02,3.93]){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=[392,493.88,587.33][line-1]*ratio;
    g.gain.value=.085/ratio;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1.28);
    o.connect(g).connect(channel('effects'));o.start();o.stop(ctx.currentTime+1.35);
   }
  }else audioFX.effect(i===0?'lantern':'stamp');
 }
 if(line===3){
  if(i===2)trail.flowers=true;
  note('✓ '+label(tales[i].title)+(cash?' +₹'+cash:''));
 }
 refreshObjective();save();narrate(i,line);return true;
}
const silkStop=()=>stalls[trail.index];
function deliveryPrompt(){
 const s=silkStop();
 if(!s)return '';
 const instruction=mode!=='walk'||riding?ui.foot:[ui.take,ui.pass,ui.finish][trail.index];
 return label(s.name)+' · '+s.host+' · '+label(instruction);
}
function trailJournal(){
 $('templeVisits').replaceChildren(...temples.map((site,i)=>{
  const el=document.createElement('button');
  el.dataset.stall=site.shop||site.id;el.textContent=(i+1)+' · '+label(site.name);
  el.disabled=!ready||!!trial||!!craft;
  el.onclick=()=>{
   if(!ready||trial||craft)return;
   if(journey.id&&i!==taleIndex())clearTasks();
   riding=false;mode='walk';view=0;
   vehicle=site.shop?carState(site.x+6.55,site.z+20.58,Math.PI-.58):carState(site.x,site.z+18.9,Math.PI);
   journal.close();begin();save();
  };
  return el;
 }));
 $('silk').disabled=!ready||!!silkStop();
 $('silk').textContent=(trail.finished?'✓ ':'')+label(ui.errands)+'  →';
 $('leaveActivity').hidden=!(journey.id||silkStop()||craft||tracked||story);
 $('trailState').textContent=[silkStop()?label(silkStop().name)+' · '+silkStop().host:'',trail.flowers?label(ui.garland):''].filter(Boolean).join(' · ');
}
function clearTasks(){
 journey.id=null;journey.stage=0;lastLine=null;$('taleSpeech').hidden=true;audioFX.stopVoice();
 trial=story=tracked=craft=null;trail.index=-1;step=0;slowWarning=0;
}
$('leaveActivity').onclick=()=>{clearTasks();journal.close();begin();save();};
$('silk').onclick=()=>{
 if(!ready||silkStop())return;
 clearTasks();trail.index=0;riding=false;mode='walk';view=0;
 const s=stalls[0];vehicle=carState(s.x-2.45,s.z+3.58,Math.PI-.58);
 journal.close();begin();save();
};
function openSeller(s){
 releaseControls();vehicle.speed=0;vehicle.gaitSpeed=0;
 $('tradeTitle').textContent=label(s.name);
 $('tradeCash').textContent=s.host+'  ·  ₹'+account.cash;
 $('tradeLine').textContent=label(s.note);
 const box=$('tradeChoices');box.replaceChildren();
 const add=(id,title,disabled,fn)=>{
  const b=document.createElement('button');b.dataset.choice=id;b.textContent=title;b.disabled=disabled;
  b.onclick=()=>{if(b.isConnected&&trade.open&&!b.disabled)fn();};box.append(b);
 };
 if(s===silkStop()){
  add('silk',label([ui.take,ui.pass,ui.finish][trail.index]),false,()=>{
   if(!silk(s,account,trail))return;
   trade.close();refreshObjective();save();
   note(silkStop()?label(silkStop().name)+' · '+silkStop().host:'✓ '+label(ui.errands)+' · +₹225');
  });
 }
 const full=s.stock?survival[s.stock]>=9:trail.flowers;
 add(s.shop,label(s.item)+' · ₹'+s.price+(s.stock?'  ('+survival[s.stock]+'/9)':full?' ✓':''),
  full||account.cash<s.price,()=>{
   if(transact(s,account,survival,trail)){save();openSeller(s);}
  });
 if(!trade.open)trade.showModal();
}

function note(message){
 $('strip').hidden=false;$('strip').textContent=message;stripEnd=time+3.1;
}
function refreshGarage(){
 ride.refresh();
 for(const b of document.querySelectorAll('[data-scooter]')){
  b.setAttribute('aria-pressed',b.dataset.scooter===scooterStyle);
  b.onclick=()=>{scooterStyle=b.dataset.scooter;if(playing&&!riding&&!trial&&!templeHere()&&!bazaar?.nearby(vehicle)&&mode!=='scooter')changeMode('scooter',true);refreshGarage();refreshObjective();save();note(b.textContent);};
 }
 for(const b of document.querySelectorAll('[data-bike]')){
  b.setAttribute('aria-pressed',b.dataset.bike===bikeStyle);
  b.onclick=()=>{bikeStyle=b.dataset.bike;if(playing&&!riding&&!trial&&!templeHere()&&!bazaar?.nearby(vehicle)&&mode!=='bike')changeMode('bike',true);refreshGarage();refreshObjective();save();note(b.textContent);};
 }
 for(const b of document.querySelectorAll('[data-body]')){
  b.setAttribute('aria-pressed',b.dataset.body===style);
  b.onclick=()=>{style=b.dataset.body;car?.repaint(style,paint);if(playing&&!riding&&!trial&&!templeHere()&&!bazaar?.nearby(vehicle)&&mode!=='car')changeMode('car',true);refreshGarage();refreshObjective();save();note(b.textContent);};
 }
 $('paints').replaceChildren(...paints.map((hex,i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',['Vermilion','Peacock','Indigo','Ivory','Graphite','Brass'][i]);
  b.style.backgroundColor='#'+hex.toString(16).padStart(6,'0');b.setAttribute('aria-pressed',hex===paint);
  b.onclick=()=>{paint=hex;car?.repaint(style,paint);refreshGarage();save();};
  return b;
 }));
 $('passport').replaceChildren(...posters.map((row,i)=>{
  const cell=document.createElement('span');cell.classList.toggle('stamped',stamps.has(i));
  cell.textContent=(stamps.has(i)?'✓ ':'○ ')+(lang==='or'?row[1]:row[2]);return cell;
 }));
 $('bestSand').textContent=bestSand?label(ui.beachRace)+' · ★ '+bestSand.toFixed(2)+' s':'';
 $('quitSprint').hidden=!trial;
 $('outings').hidden=!!journey.id||!!story||!!trial||!!silkStop()||!!craft||!!cut||!!tracked||!!riding;
}
function raceStart(){
 if(!ready)return;
 clearTasks();mode='scooter';view=0;riding=false;craft=null;tracked=null;story=null;held.clear();
 hour=9.25;indicator=0;
 // Keep the player's weather and forecast progress when starting a race.
 trial={index:0,elapsed:0,running:false};vehicle=carState(540,54,0);
 resetCamera=true;begin();save();note(label(ui.beachHelp));
}
function raceStep(dt,p){
 if(!trial)return;
 if(Math.abs(vehicle.speed)>.12)trial.running=true;
 if(!trial.running)return;
 trial.elapsed+=dt;
 const gate=gates[trial.index];
 if(Math.abs(p.x-gate.x)>4.64||Math.abs(p.z-gate.z)>2.65)return;
 if(sound)audioFX.effect('stamp');
 trial.index++;
 if(trial.index<gates.length)save();
 if(trial.index===gates.length){
  bestSand=Math.min(trial.elapsed,bestSand||Infinity);
  account.cash+=180;
  note(label(ui.sandDone)+' · '+trial.elapsed.toFixed(2)+' s');
  trial=null;refreshObjective();save();
 }
}
function cameraMode(next=view===6?0:view>3?0:(view===3?6:view+1)){
 if(!survivalActive())return;
 view=next;look.reset(); resetCamera=true;
 if(view===3)note(label(tr('Free camera · drag to orbit','फ़्री कैमरा · खींचकर घुमाएँ','ମୁକ୍ତ କ୍ୟାମେରା · ଟାଣି ଘୁରାନ୍ତୁ')));
 if(view===6)note(label(tr('Drone View · aerial orbit','ड्रोन व्यू · हवाई दृश्य','ଡ୍ରୋନ୍ ଦୃଶ୍ୟ · ଆକାଶରୁ')));
}
function capture(){
 if(!survivalActive())return;
 renderer.render(scene,camera);
 const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/jpeg',.93);
 a.download='Odisha-'+Date.now()+'.jpg';a.click();flash();
}
function lineKey(line){
 const {s,kind,stop}=cut;
 const part=kind==='finale'?'finale-'+line:
  s.id+'-'+(kind==='open'&&line?'reply-'+character:kind==='handoff'&&stop===1?'last':kind);
 return part+'-'+lang;
}
function speech(replay=false){
 if(!cut)return;
 cut.elapsed=0;$('dialogue').scrollTop=0;
 if(!sound){sceneState();return;}
 const {line,kind}=cut;
 audioFX.say(lineKey(line),true,cut.lines[line]);
 if(line+1<cut.lines.length)audioFX.preload(lineKey(line+1));
 sceneState();
 if(replay)return;
 if(kind==='finale'&&line===2)audioFX.effect('lantern');
 else if(kind==='end'&&!line)audioFX.effect('arrive');
}
function sceneState(){
 if(!cut)return;
 const muted=!sound||!levels.master||!levels.dialogue||voiceMode==='field';
 const state=document.documentElement.dataset.narration;
 const blocked=state==='blocked'||state==='retry'||audio?.ac.state==='interrupted';
 const show=(id,message)=>{if($(id).textContent!==message)$(id).textContent=message;};
 show('listen',label(muted?ui.enableVoice:blocked?ui.blocked:ui.listen));
 show('voiceStatus',muted?label(ui.mutedLine):blocked?label(ui.blocked):state==='loading'?label(ui.loadingLine):state==='playing'?label(ui.voiced)+' · '+lang.toUpperCase():'');
}
function enableVoice(){
 if(!levels.master||!levels.dialogue)setLevels({master:levels.master||defaults.master,dialogue:levels.dialogue||defaults.dialogue});
 if(voiceMode==='field'){voiceMode='classic';$('voices').value=voiceMode;}
 audioFX.configure(voiceMode,lang);
 if(!sound)toggleSound();else if(cut)speech(true);
 buildMixer();save();
}
$('listen').onclick=enableVoice;
$('backLine').onclick=()=>{
 if(cut?.kind!=='open'||!cut.line)return;
 audioFX.stopVoice();cut.line=0;refreshCut();speech(true);save();$('next').focus({preventScroll:true});
};
$('sceneLang').onchange=e=>{lang=e.target.value;localize();speech(true);save();e.target.blur();};
$('pace').onchange=e=>{speechSpeed=Number(e.target.value);audioFX.pace(speechSpeed);speech(true);save();e.target.blur();};
$('captions').onclick=()=>{big=!big;showCaptions();save();};
function showCaptions(){$('cut').classList.toggle('big',big);$('captions').setAttribute('aria-pressed',big);}
$('fixVoice').onclick=()=>{enableVoice();audioFX.say('first-open-'+lang,true,stories[0].open);};
$('testVoice').onclick=()=>{
 if(!sound)toggleSound();
 if(voiceMode==='field'||!levels.master||!levels.dialogue){$('fixVoice').focus();return;}
 audioFX.say('first-open-'+lang,true,stories[0].open);
};
function horn(){
 const run=()=>audioFX.effect(riding?'coach':mode==='scooter'||mode==='bike'?'toot':'horn');
 if(!sound)toggleSound().then(()=>{if(sound)run();});
 else run();
}
function extras(dt,p,room,active){
 const driving=playing&&!cut&&!riding&&mode!=='walk';
 signal=streets.update(camera.position,p,time,traffic,cut,driving&&active,key=>{
  if(key==='crossing')note(label(ui.stopLight));
  if(sound&&!cut&&$('television').hidden)audioFX.say(key,true);
 });
 if(active&&!riding){
  if(trial)raceStep(dt,p);
  else if(!story&&!craft&&Math.abs(vehicle.speed)<1.5){
   streets.boards.forEach((board,i)=>{
    if(!stamps.has(i)&&board.position.distanceToSquared(p)<18**2){
     stamps.add(i);const reward=stamps.size===8?250:25;
     account.cash+=reward;note('✓ '+posters[i][2]+' · '+stamps.size+'/8 · +₹'+reward);
     if(sound)audioFX.effect('stamp');save();
    }
   });
  }
 }
 shore(p,vehicle.yaw,active&&!riding?mode:null,vehicle.speed,trial,time,camera.position);
 drawDash(driving&&view===1,vehicle,time,hour,mode,trip,indicator,signal,highBeam||(ride.cfg.rainBeam&&storm>.22)||hour<6||hour>=18);
 $('cameraMode').textContent=panel.key('C')+' · '+['3D','POV','↑','360°','↶','◉','DRONE'][view];
 $('quick').hidden=!!room||!!journey.id;
 if(time>leaveMessage&&!audioFX.speaking())$('taleSpeech').hidden=true;
 if(time>stripEnd)$('strip').hidden=true;
 if(sound){
  const news=!$('television').hidden,sand=onSand(p.x,p.z);
  audioFX.ambient(active||!!cut,p,room?storm*.16:storm,active&&mode==='walk'&&!riding,Math.abs(vehicle.speed),sand,driving&&indicator!==0,bus.root.position.distanceToSquared(p)<17**2,news||!!cut);
  driveMix({cars:traffic.cars,bus,listener:p,camera,mode,scooterStyle,vehicle,riding,active,sand,
   wet:climate.wet,inside:!!room,hour,chapter:cut?.s.id||story?.id,cinematic:cut?.kind,
   speaking:audioFX.speaking(),menu:!playing||journal.open,news,storm});
 }
}

const account=wallet(loaded.account);
const trade=$('trade');
let bazaar,traffic,damageCooldown=0,trafficTime=0;
const playerPosition=new T.Vector3();
// Dialog close events are queued. Clear movement on entry only, so a late
// event cannot erase a new key press after travelling to the next stop.
trade.addEventListener('close',()=>{
 if(!trade.open&&!cut)audioFX.stopVoice();
 if(!trade.open&&trade.contains(document.activeElement))document.activeElement.blur();
});
function streetLocked(){return !!(story||tracked||craft||trial||journey.id||riding||cut);}
function visitStreet(site){
 if(streetLocked()||!ready)return;
 const before=mode;mode='car';
 let stop=approach(site,collision);
 mode='walk';
 stop??=approach(site,collision);mode=before;
 if(!stop){note(label(ui.moving));return;}
 visit(stop);note(label(stop.title));
}
function nearbyService(){
 return mode==='walk'&&!streetLocked()?serviceAt(vehicle):null;
}
document.addEventListener('streetsready',()=>{if(journal.open)streetMenu(label,visitStreet,streetLocked());});
function visit(site){
 if(craft||trial||journey.id)return;
 trial=null;journal.close();begin();riding=false;view=0;mode='walk';held.clear();
 const p=site.facade;
 vehicle=carState(p.x,p.z,site.angle+Math.PI);
 refreshObjective();save();
}
function rest(){
 hour=6.5;
 Object.assign(survival,{stamina:100,food:Math.max(survival.food,65),water:100});
}
function openDirectory(){
 if(!playing||cut||trade.open||journal.open)return;
 openMenu('destinations');
}
$('wallet').onclick=openDirectory;
const survival=restoreSurvival(loaded.survival);
let resources=[],supplyMessage=null,supplyMessageUntil=0;
let meter=survivalMeter;
const compiledBuild=document.querySelector('meta[name="odisha-build"]')?.content==='rust-blender';
if(location.protocol!=='file:'&&(compiledBuild||new URLSearchParams(location.search).get('engine')==='rust')){
 loadRustMeter().then(compiled=>{meter=compiled;document.documentElement.dataset.engine='rust';})
  .catch(error=>{console.warn(error.message);document.documentElement.dataset.engine='javascript';});
}
let mode=travelModes.includes(loaded.mode)?loaded.mode:'car';
const characters=['mousa','mousi'];
let character=characters.includes(loaded.character)?loaded.character:'mousa';
let hour=Number.isFinite(loaded.hour)?((loaded.hour%24)+24)%24:7.3;
const discovered=new Set(discoveryPoints.filter(p=>Array.isArray(loaded.discovered)&&loaded.discovered.includes(p.id)).map(p=>p.id));
let tracked=discoveryPoints.find(p=>p.id===loaded.tracked)||null;
let notice=null;
let lang=options.has(loaded.lang)?loaded.lang:'en';
let complete=new Set(Array.isArray(loaded.complete)?loaded.complete.filter(id=>storyIds.has(id)):[]);
let story=stories.find(s=>s.id===loaded.story)||null;
let step=story&&Number.isInteger(loaded.step)?clamp(loaded.step,0,story.stops.length-1):0;
let craft=null;
const validRun=(run,key,list)=>Number.isInteger(run?.[key])&&!!list[run[key]]&&Number.isFinite(run.elapsed)&&run.elapsed>=0;
if(story||tracked)trail.index=-1;
if(story||tracked||silkStop()){journey.id=null;journey.stage=0;}
else if(!silkStop()){
 if(validRun(loaded.craft,'step',craftStops))craft={step:loaded.craft.step,elapsed:loaded.craft.elapsed};
 else if(mode==='scooter'&&validRun(loaded.trial,'index',gates))
  trial={index:loaded.trial.index,elapsed:loaded.trial.elapsed,running:loaded.trial.running===true};
}
let courierBest=Number.isFinite(loaded.courierBest)&&loaded.courierBest>0?loaded.courierBest:null;
let finaleComplete=loaded.finaleComplete===true&&complete.size===stories.length;
const startPoint=point(startAt,-3.4);
const saved=Array.isArray(loaded.car)&&loaded.car.length===3&&loaded.car.every(Number.isFinite)&&!bounds(...loaded.car);
let vehicle=carState(...(saved?loaded.car:[startPoint.x,startPoint.z,yawAt(startAt)]));
const homePose=()=>carState(startPoint.x,startPoint.z,yawAt(startAt));
let lastGood=carState(vehicle.x,vehicle.z,vehicle.yaw);
function validateMotion(){
 if(finitePose(vehicle)&&!bounds(vehicle.x,vehicle.z)){
  lastGood.x=vehicle.x;lastGood.z=vehicle.z;lastGood.yaw=vehicle.yaw;
  return;
 }
 vehicle=finitePose(lastGood)?carState(lastGood.x,lastGood.z,lastGood.yaw):homePose();
 held.clear();previousVehicle=lastVehicle=null;look.reset();resetCamera=true;view=0;
 document.documentElement.dataset.motionRecovery='true';
}
let cinema,resetCamera=false,autoScene=loaded.autoScene===true;
let pendingScene=loaded.scene;
let playing=false,riding=false,ready=false,cut=null,view=0,slowWarning=0;
let audio=null,sound=false;
let speechSpeed=[.8,1,1.2].includes(loaded.speechSpeed)?loaded.speechSpeed:1,big=loaded.big===true;
audioFX.pace(speechSpeed);$('pace').value=speechSpeed;
const label=x=>x?.[lang]||x?.en||'';
const langEl=$('language'),intro=$('intro'),journal=$('journal');
const map=$('map'),ctx=map.getContext('2d');
const speedEl=$('speed'),gearEl=$('gear'),distanceEl=$('distance'),nearby=$('nearby'),regionEl=$('region');
const allComplete=()=>complete.size===stories.length;
const finaleReady=()=>!journey.id&&!silkStop()&&!trial&&allComplete()&&!finaleComplete&&!story&&!craft&&!tracked;
const craftStop=()=>craft&&craftStops[craft.step];
const goalPoint=()=>{
 if(journey.id)return taleTarget();
 if(trial)return gates[trial.index];
 if(silkStop())return new T.Vector3(silkStop().x-2.45,0,silkStop().z+3.58);
 const stop=craftStop();
 if(stop)return new T.Vector3(stop.x,0,stop.z);
 return tracked?.position||(story&&point(story.stops[step][0],-5.1))||(finaleReady()?point(finaleAt,-5.1):null);
};
const save=()=>{
 if(!finitePose(vehicle))return;
 try{localStorage.setItem(storageKey,JSON.stringify({
  scene:cut?{id:cut.s.id,kind:cut.kind,line:cut.line}:pendingScene,autoScene,
  ...panel.settings(),ride:ride.settings(),speechSpeed,big,mix:levels,soundEnabled:audio?sound:loaded.soundEnabled,
  weather:{mode:climate.mode,elapsed:climate.elapsed,wet:climate.wet,rain:climate.rain,cloud:climate.cloud,mist:climate.mist},lightning,voiceMode,
  nightRecord,style,scooterStyle,bikeStyle,paint,trail,journey,craft,trial,stamps:[...stamps],bestSand,trip,
  account,lang,complete:[...complete],story:story?.id,step,car:[vehicle.x,vehicle.z,vehicle.yaw],mode,hour,
  discovered:[...discovered],tracked:tracked?.id,character,survival,finaleComplete,courierBest,
  supplies:Object.fromEntries(resources.map(item=>[item.id,item.readyAt]))
 }));}
 catch{ /* The game can run with browser storage disabled. */ }
};
function openMenu(id='trips'){
 if(cut||trade.open||$('discovery').open||journal.open||$('foodStallDialog')?.open)return;
 // Release input before opening. The dialog's close event is delivered
 // asynchronously and must not discard keys pressed after resuming.
 if(id==='trips'&&(story||journey.id))tripView=journey.id?'shrines':'chapters';
 releaseControls();document.activeElement?.blur();renderJournal();buildMixer();journal.showModal();panel.page(id);
}
const ride=ridePanel(loaded.ride,k=>label(ui[k]),save,note);
const panel=interfacePanel({label,ui,loaded,save,open:openMenu,climate,story:()=>story?.id,
 ride:()=>playing&&!trial&&!riding&&!templeHere()&&!bazaar?.nearby(vehicle)?mode:null,
 changeRide:changeMode,clock:()=>hour,setHour:value=>{hour=value;}});
const syncSky=panel.syncSky;
function localize(){
 audioFX.configure(voiceMode,lang);
 document.documentElement.lang=lang;
 langEl.value=lang;
 $('travel').setAttribute('aria-label',label(ui.travel));
 telemetryFormatter=new Intl.NumberFormat(lang==='or'?'or-IN':lang==='hi'?'hi-IN':'en-IN');
 document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=label(ui[el.dataset.t]);});
 $('character').value=character;
 $('switchCharacter').setAttribute('aria-label',label(ui.switchCharacter));
 const title=$('title');
 if(lang==='en'){
  const emphasis=document.createElement('em');emphasis.textContent='Home.';
  title.replaceChildren('Roads',document.createElement('br'),'of ',emphasis);
 }else title.textContent=label(ui.title);
 $('start').textContent=label(ready?(journey.id||story||silkStop()||trial||craft||tracked||complete.size?ui.resume:ui.start):ui.loading);
 [['map','map'],['touchInteract','interact'],['touchCam','camera'],['touchRecover','recover']].forEach(([id,key])=>$(id).setAttribute('aria-label',label(ui[key])));
 for(const [code,key] of Object.entries({ArrowLeft:'steerLeft',ArrowRight:'steerRight',Space:'brake',ArrowDown:'reverse',ArrowUp:'accelerate'})){
  document.querySelector('[data-key="'+code+'"]').setAttribute('aria-label',label(ui[key]));
 }
 refreshObjective();renderJournal();refreshCut();refreshDiscovery();panel.localize();buildMixer();
}
function refreshObjective(){
 const index=stories.indexOf(story);

 $('chapter').textContent=tracked?label(ui.landmarks):story?(index+1)+' / '+stories.length:label(allComplete()?ui.all:ui.free);
 $('mission').textContent=label(tracked?.name||story?.title);
 $('mission').hidden=!tracked&&!story;
 $('goal').textContent=label(tracked?ui.visit:story?story.stops[step][1]:ui.freeGoal);
 if(finaleReady()){
  $('chapter').textContent=label(ui.finaleTitle);
  $('goal').textContent=label(ui.finaleReady);
 }else if(finaleComplete&&!story&&!tracked){
  $('goal').textContent=label(ui.finaleDone);
 }
 if(silkStop()){
  $('chapter').textContent=label(ui.errands)+' · '+(trail.index+1)+' / 3';
  $('goal').textContent=deliveryPrompt();
 }
 if(craft){
  $('chapter').textContent=label(ui.craftTitle);
  $('goal').textContent=label(craftStop()?.instruction||ui.craftFinish);
 }
 if(journey.id){
  const i=taleIndex();
  $('chapter').textContent=label(temples[i].name)+'  ·  '+(journey.stage+1)+' / 3';
  $('mission').hidden=false;$('mission').textContent=label(tales[i].title);
  $('goal').textContent=stationHint(tales[i]);
 }
 const carNames={ambassador:tr('Ambassador','एम्बेसडर','ଆମ୍ବାସାଡର'),'ghats-suv':ui.suv,'touring-car':ui.hatch,'sports-gt':tr('Kalinga GT','कलिंगा GT','କଳିଙ୍ଗ GT'),'coastal-suv':tr('Chilika SUV','चिलिका SUV','ଚିଲିକା SUV'),'odisha-taxi':tr('City Taxi','सिटी टैक्सी','ସିଟି ଟ୍ୟାକ୍ସି'),'police-cruiser':tr('Patrol Cruiser','पेट्रोल क्रूज़र','ପାଟ୍ରୋଲ୍ କ୍ରୁଜର୍'),'delivery-van':tr('Courier Van','कूरियर वैन','କୁରିଅର ଭ୍ୟାନ୍'),'pickup-truck':tr('Ghat Pickup','घाट पिकअप','ଘାଟ ପିକଅପ୍')};
 const scooterNames={ola:'OLA Electric',urban:'Urban',bicycle:'Desi Cycle'};
 const bikeNames={'road-bike':'Street Bike','sport-bike':'Puri Racer 400'};
 $('vehicle').textContent=label(riding?ui.riding:mode==='car'?(carNames[style]||ui.hatch):mode==='scooter'?tr(...Array(3).fill(scooterNames[scooterStyle]||'OLA Electric')):mode==='bike'?tr(...Array(3).fill(bikeNames[bikeStyle]||'Street Bike')):ui[mode]);
 $('switchCharacter').textContent=label(ui[character]);
 $('travel').disabled=!playing||riding||!!bazaar?.nearby(vehicle);
 $('speed').parentElement.classList.toggle('walking',mode==='walk'&&!riding);
 for(const [code,key] of Object.entries({Space:mode==='walk'?'sprint':'brake',ArrowDown:mode==='walk'?'back':'reverse',ArrowUp:mode==='walk'?'forward':'accelerate'})){
  const button=document.querySelector('[data-key="'+code+'"]');
  button.setAttribute('aria-label',label(ui[key]));
  if(code==='Space')button.textContent=label(ui[key]);
 }
}
function renderJournal(){
 templeMenu();
 trailJournal();
 refreshGarage();
 bazaar?.directory();streetMenu(label,visitStreet,streetLocked());
 for(const b of document.querySelectorAll('#addresses button'))b.disabled=!!craft||!!trial||!!journey.id;
 const list=$('stories');
 list.replaceChildren(...stories.map((s,i)=>{
  const row=document.createElement('article'),copy=document.createElement('div'),title=document.createElement('strong'),info=document.createElement('small'),button=document.createElement('button');
  row.className='story';title.textContent=label(s.title);
  const current=story===s;
  row.classList.toggle('current',current);
  info.textContent=current?(step+1)+' / '+s.stops.length+' · '+label(s.stops[step][1]):(complete.has(s.id)?'✓ '+label(ui.done)+' · ':'')+label(zoneAt(s.at));
  button.textContent=label(current?ui.keepGoing:complete.has(s.id)?ui.replay:ui.select);button.disabled=!ready;
  button.addEventListener('click',()=>{journal.close();begin();if(!current)startStory(i,true);});
  copy.append(title,info);row.append(copy,button);
  if(s.id==='sun'&&photos.size){
   const strip=document.createElement('div');strip.className='photos';
   photos.forEach(src=>{const pic=document.createElement('img');pic.src=src;pic.alt=label(s.title);strip.append(pic);});
   row.append(strip);
  }
  return row;
 }));
 if(finaleComplete&&!journey.id&&!story&&!trial&&!tracked&&!craft&&!silkStop()){
  const replay=document.createElement('button');
  replay.textContent=label(ui.replayFinale);
  replay.onclick=()=>{journal.close();riding=false;begin();showCut(stories[0],'finale');};
  list.append(replay);
 }
 $('landmarkCount').textContent=discovered.size+' / '+discoveryPoints.length;
 $('landmarks').replaceChildren(...discoveryPoints.map(item=>{
  const row=document.createElement('article'),text=document.createElement('div');
  const name=document.createElement('strong'),note=document.createElement('small'),button=document.createElement('button');
  row.className='story';name.textContent=label(item.name);
  const visited=discovered.has(item.id);
  note.textContent=label(visited?item.note:ui.undiscovered);
  button.textContent=label(tracked===item?ui.untrack:ui.track);
  button.disabled=!ready;
  button.addEventListener('click',()=>{
   journey.id=null;journey.stage=0;trial=null;craft=null;trail.index=-1;tracked=tracked===item?null:item;
   journal.close();begin();refreshObjective();save();
  });
  text.append(name,note);row.append(text,button);return row;
 }));
}
function refreshDiscovery(){
 if(!notice)return;
 $('discoveryName').textContent=label(notice.name);
 $('discoveryBody').textContent=label(notice.note);
}
function visitLandmark(item){
 discovered.add(item.id);
 if(tracked===item)tracked=null;
 notice=item;releaseControls();refreshDiscovery();refreshObjective();save();
 $('discovery').showModal();
}
function changeMode(next=travelModes[(travelModes.indexOf(mode)+1)%travelModes.length],fromGarage=false){
 if(!survivalActive(fromGarage)||riding)return;
 if(trial){note(label(ui.beachHelp));return;}
 if(next===mode||trade.open)return;
 if(templeHere()){note(label(ui.stepOut));return;}
 if(bazaar.nearby(vehicle)){alertSupplies(ui.walkIn);return;}
 if(Math.abs(vehicle.speed)>1.3){modeWarning=2;return;}
 const before=mode;mode=next;
 if(next!=='walk'&&collision(vehicle.x,vehicle.z)){mode=before;note(label(ui.moving));return;}
 indicator=0;
 vehicle=carState(vehicle.x,vehicle.z,vehicle.yaw);
 look.reset();resetCamera=true;held.clear();view=0;refreshObjective();save();
}
const fullFleet=[
 {mode:'walk',label:'On foot'},
 {mode:'scooter',scooter:'ola',label:'OLA Electric'},
 {mode:'scooter',scooter:'urban',label:'Urban Scooty'},
 {mode:'scooter',scooter:'bicycle',label:'Desi Cycle'},
 {mode:'bike',bike:'road-bike',label:'Street Bike'},
 {mode:'bike',bike:'sport-bike',label:'Puri Racer 400'},
 {mode:'car',body:'touring-car',label:'City hatch'},
 {mode:'car',body:'ghats-suv',label:'Thar Roxx'},
 {mode:'car',body:'ambassador',label:'Ambassador'},
 {mode:'car',body:'sports-gt',label:'Kalinga GT'},
 {mode:'car',body:'coastal-suv',label:'Chilika SUV'},
 {mode:'car',body:'odisha-taxi',label:'City Taxi'},
 {mode:'car',body:'police-cruiser',label:'Patrol Cruiser'},
 {mode:'car',body:'delivery-van',label:'Courier Van'},
 {mode:'car',body:'pickup-truck',label:'Ghat Pickup'},
];
function cycleVehicle(){
 if(!survivalActive()||riding||trade.open)return;
 if(trial){note(label(ui.beachHelp));return;}
 if(templeHere()){note(label(ui.stepOut));return;}
 if(bazaar.nearby(vehicle)){alertSupplies(ui.walkIn);return;}
 if(Math.abs(vehicle.speed)>1.3){modeWarning=2;note(label(ui.moving));return;}
 const idx=fullFleet.findIndex(v=>v.mode===mode&&(v.body?v.body===style:v.scooter?v.scooter===scooterStyle:v.bike?v.bike===bikeStyle:true));
 const nextIdx=(idx+1)%fullFleet.length;
 const target=fullFleet[nextIdx];
 const before=mode;mode=target.mode;
 if(target.mode!=='walk'&&collision(vehicle.x,vehicle.z)){mode=before;note(label(ui.moving));return;}
 if(target.body){style=target.body;car?.repaint(style,paint);}
 if(target.scooter)scooterStyle=target.scooter;
 if(target.bike)bikeStyle=target.bike;
 indicator=0;
 vehicle=carState(vehicle.x,vehicle.z,vehicle.yaw);
 look.reset();resetCamera=true;held.clear();view=0;
 refreshGarage();refreshObjective();save();
 note(`${target.label} (${nextIdx+1}/${fullFleet.length})`);
}
function setCharacter(value){
 if(!characters.includes(value))return;
 character=value;
 $('character').value=value;
 refreshObjective();save();
}
function switchCharacter(){
 if(!survivalActive())return;
 setCharacter(character==='mousa'?'mousi':'mousa');
}
// Garage selections may change a stationary vehicle while the Journal pauses movement.
function survivalActive(fromGarage=false){
 return !night.active&&playing&&!cut&&!trade.open&&(fromGarage||!journal.open)&&!$('discovery').open&&!document.hidden;
}
function alertSupplies(text){
 supplyMessage=text;supplyMessageUntil=Date.now()+2800;
}
function nearestSupply(){
 if(trial||riding||Math.abs(vehicle.speed)>1.4)return null;
 return resources.find(item=>item.readyAt<Date.now()&&Math.hypot(vehicle.x-item.p.x,vehicle.z-item.p.z)<8);
}
function gather(){
 if(!survivalActive()||trial)return;
 const item=nearestSupply();
 if(!item){alertSupplies(ui.noSupplies);return;}
 if(item.kind==='camp'){
  Object.assign(survival,{food:Math.max(65,survival.food),water:100,stamina:100});
  alertSupplies(ui.recovered);
 }else{
  const stock=item.kind==='food'?'meals':'bottles';
  if(survival[stock]===9)return;
  survival[stock]++;
  item.readyAt=Date.now()+75000;
 }
 save();
}
function consume(stat,inventory){
 if(!survivalActive())return;
 if(!survival[inventory]){alertSupplies(ui.empty);return;}
 if(survival[stat]>=100)return;
 survival[inventory]--;
 survival[stat]=Math.min(100,survival[stat]+42);
 save();
}
function tickSurvival(dt,running){
 const movement=mode==='walk'&&!riding?Math.min(1,Math.abs(vehicle.speed)/6):0;
 for(const [i,stat] of ['food','water','stamina'].entries()){
  survival[stat]=meter(survival[stat],movement,running?1:0,bazaar.nearby(vehicle)?0:storm,dt,i);
 }
 if(survival.food===0||survival.water===0){
  Object.assign(survival,{food:70,water:70,stamina:100});
  recover(.858,-11);held.clear();alertSupplies(ui.exhausted);
 }
}
function begin(){
 if(!ready)return;
 ride.cancel();stopNews();held.clear();indicator=0;damageCooldown=0;modeWarning=0;slowWarning=0;
 look.reset();resetCamera=true;intro.hidden=true;pendingScene=null;$('hud').hidden=false;playing=true;refreshObjective();document.activeElement?.blur();
}
function recover(t=closest(vehicle.x,vehicle.z).t,offset=-3.8){
 ride.cancel();
 if(trial){raceStart();return;}
 if(journey.id){
  const site=temples[taleIndex()];releaseControls();vehicle=carState(site.x,site.z+18.9,Math.PI);
  riding=false;mode='walk';view=0;resetCamera=true;save();refreshObjective();return;
 }
 let p=point(t,offset);
 if(collision(p.x,p.z)){
  // Recover beside a stopped vehicle instead of spawning inside it.
  outer:for(const lane of [-8.1,8.1,-5.9,5.9])for(const shift of [0,.003,-.003,.006,-.006]){
   const q=point(t+shift,lane);if(!collision(q.x,q.z)){p=q;break outer;}
  }
 }
 releaseControls();indicator=0;resetCamera=true;
 vehicle=carState(p.x,p.z,yawAt(t));riding=false;slowWarning=0;save();refreshObjective();
}
function showCut(s,kind,stop=0,line=0){
 stopNews();ride.cancel();audioFX.stopVoice();
 if(!audio&&loaded.soundEnabled!==false)toggleSound();
 trial=null;
 releaseControls();pendingScene=null;
 cut=sceneFor(s,kind,stop,line);
 $('cut').hidden=false;$('hud').hidden=true;
 document.querySelector('.bar').hidden=true;
 refreshCut();speech();save();$('next').focus({preventScroll:true});
}
function refreshCut(){
 if(!cut)return;
 showCaptions();$('sceneLang').value=lang;$('backLine').hidden=cut.kind!=='open'||!cut.line;
 const reply=cut.kind==='open'&&cut.line===1;
 $('cutName').textContent=label(cut.title);
 $('speaker').textContent=label(reply?ui[character]:cut.s.person);
 $('dialogue').textContent=label(cut.lines[cut.line]);
 $('sceneStep').textContent=(cut.line+1)+' / '+cut.lines.length;
 $('cut').dataset.kind=cut.kind;
 $('cut').dataset.line=String(cut.line);
 $('cut').dataset.frame='waiting';
 $('next').textContent=label(lightingPrompt(cut)?ui.lightLantern:
  reply?ui.depart:cut.kind==='handoff'?ui.returnRoad:ui.nextChapter);
 $('autoScene').textContent=label(autoScene?ui.pause:ui.auto);
 $('autoScene').setAttribute('aria-pressed',String(autoScene));
 $('autoScene').hidden=lightingPrompt(cut);
 $('skip').hidden=lightingPrompt(cut);
}
function advanceCut(skip=false){
 if(!cut||skip&&lightingPrompt(cut))return;
 audioFX.stopVoice();
 if(cut.kind==='finale'&&skip&&cut.line<2){
  cut.line=1;
 }else if(!skip&&cut.line+1<cut.lines.length){
  cut.line++;
 }else{
  const {kind}=cut;
  cut=null;resetCamera=true;
  $('cut').hidden=true;$('hud').hidden=false;
  document.querySelector('.bar').hidden=false;
  held.clear();
  if(kind==='finale')finaleComplete=true;
  if(kind==='end'){
   const next=stories.findIndex(chapter=>!complete.has(chapter.id));
   if(next>=0){startStory(next,false);return;}
  }
  refreshObjective();renderJournal();save();
  document.activeElement?.blur();return;
 }
 cut.elapsed=0;refreshCut();speech();save();$('next').focus({preventScroll:true});
}
function tickCut(dt){
 if(!cut||document.hidden)return;
 sceneState();cut.time+=dt;
 if(cut.ready||cut.time>2)cut.elapsed+=dt;
 if(autoScene&&!lightingPrompt(cut)&&!audioFX.speaking()&&cut.elapsed>Math.max(4,1.8+label(cut.lines[cut.line]).length/14))advanceCut();
}
function startStory(index,move){
 riding=false;
 clearTasks();
 craft=null;
 story=stories[index];tracked=null;step=0;slowWarning=0;
 if(move)recover(story.at-.022);
 save();refreshObjective();
 showCut(story,'open');
}
function vehicleDistanceToGoal(){
 const p=goalPoint();return p?Math.hypot(vehicle.x-p.x,vehicle.z-p.z):Infinity;
}
function threshold(speeds,limit){return Math.abs(speeds)*3.6<limit;}
function flash(){
 const el=document.createElement('div');el.className='flash';document.body.append(el);setTimeout(()=>el.remove(),330);
}
function takePhoto(){
 try{
  const photo=camera.clone(),hall=point(.338,-38);
  photo.aspect=16/9;photo.fov=step===0?38:48;photo.updateProjectionMatrix();
  if(step===0){
   photo.position.copy(hall).add(new T.Vector3(-7,4.2,-14.8));
   photo.lookAt(hall.clone().add(new T.Vector3(-5.7,3.8,-8.64)));
  }else{
   photo.position.copy(hall).add(new T.Vector3(-32,8,-24));
   photo.lookAt(hall.clone().add(new T.Vector3(0,8,0)));
  }
  renderer.render(scene,photo);
  const preview=document.createElement('canvas');preview.width=240;preview.height=135;
  preview.getContext('2d').drawImage(renderer.domElement,0,0,240,135);
  photos.set(step,preview.toDataURL('image/jpeg',.85));renderer.render(scene,camera);flash();
 }catch{ /* A photo objective can still advance if browser capture is disabled. */ }
}
function nearbyLandmark(){
 const near=item=>Math.hypot(vehicle.x-item.position.x,vehicle.z-item.position.z)<11;
 if(tracked&&near(tracked))return tracked;
 return discoveryPoints.find(item=>!discovered.has(item.id)&&near(item));
}
function interact(){
 if(trial)return;
 if(!playing||cut||journal.open||trade.open||$('discovery').open||$('foodStallDialog')?.open)return;
 const b=bus.root.position;
 if(riding){
  if(bus.stopped){
   mode='walk';view=0;resetCamera=true;held.clear();
   recover(bus.progress,-8.65);
  }
  return;
 }
 if(interactTemple())return;
 if(journey.id&&vehicleDistanceToGoal()<18){note(label(ui.climb));return;}
 const service=nearbyService();
 if(service){
  const message=useService(service,account,survival,{visit:visitStreet,night:()=>$('nightTrip').click()});
  if(message){note(label(message));refreshObjective();save();}
  return;
 }
 const shop=sellerAt(vehicle);
 if(shop&&mode==='walk'){openSeller(shop);return;}
 const fs=foodStalls?.nearby(vehicle.x,vehicle.z);
 if(fs&&(mode==='walk'||Math.abs(vehicle.speed)<6)){held.clear();vehicle.speed=0;foodStalls.open(fs);return;}
 const site=bazaar.nearby(vehicle);
 if(site&&mode==='walk'){held.clear();vehicle.speed=0;bazaar.open(site);
 if(sound)audioFX.say(['kitchen','house','garage'][site.i],true);return;}
 const delivery=craftStop();
 if(finaleReady()&&vehicleDistanceToGoal()<9&&threshold(vehicle.speed,5)){
  showCut(stories[0],'finale');
  return;
 }
 if(delivery&&Math.hypot(vehicle.x-delivery.x,vehicle.z-delivery.z)<6&&threshold(vehicle.speed,6)){
  craft.step++;
  if(craftStop())save();
  if(!craftStop()){
   account.cash+=150;
   alertSupplies(tr('Delivery complete · +₹150','डिलीवरी पूरी · +₹150','ବିତରଣ ସରିଲା · +₹150'));
   const result=craft.elapsed;
   courierBest=Math.min(courierBest??Infinity,Math.max(.01,result));craft=null;
   save();
  }
  refreshObjective();
  return;
 }
 const item=nearbyLandmark();
 if(item&&threshold(vehicle.speed,6)&&(tracked||!story||vehicleDistanceToGoal()>15)){
  visitLandmark(item);return;
 }
 const target=goalPoint();
 if(story&&!tracked&&target&&Math.hypot(vehicle.x-target.x,vehicle.z-target.z)<9&&threshold(vehicle.speed,5)&&slowWarning<=0){
  if(story.id==='sun')takePhoto();
  if(step+1<story.stops.length){
   const previous=step++;
   refreshObjective();showCut(story,'handoff',previous);return;
  }
  const finished=story,last=step;
  if(!complete.has(story.id))account.cash+=120;
  complete.add(story.id);story=null;step=0;save();refreshObjective();
  showCut(finished,'end',last);
  return;
 }
 if(mode==='walk'&&bus.stopped&&Math.hypot(vehicle.x-b.x,vehicle.z-b.z)<13&&threshold(vehicle.speed,8)){
  held.clear();vehicle.speed=0;riding=true;refreshObjective();
 }
}
function buildMixer(){
 const rows=[];
 for(const id of Object.keys(defaults)){
  const row=document.createElement('label'),slider=document.createElement('input'),value=document.createElement('output');
  const title=document.createElement('span');
  title.textContent=label(ui['mix'+id[0].toUpperCase()+id.slice(1)]);
  slider.type='range';slider.min=0;slider.max=100;slider.id='volume-'+id;slider.value=levels[id];
  slider.setAttribute('aria-label',title.textContent);
  const refresh=()=>{value.textContent=slider.value+'%';slider.style.setProperty('--level',value.textContent);};
  slider.oninput=()=>{setLevels({[id]:+slider.value});refresh();};
  slider.onchange=()=>{
   if(!levels.master||!levels.dialogue)audioFX.stopVoice();
   save();
  };
  refresh();row.append(title,slider,value);rows.push(row);
 }
 $('mixer').replaceChildren(...rows);
 $('nowPlaying').textContent=label(story?.title||ui.playTheme);
}
$('resetMix').onclick=()=>{setLevels(defaults);buildMixer();save();};
$('testMix').onclick=async()=>{
 if(!sound)await toggleSound();
 if(sound){sample('pick',.66);sample('toot',.42,.96,-.52,'traffic');}
};
$('openMix').onclick=()=>openMenu('radio');
$('openControls').onclick=()=>openMenu('bindings');
function updateSoundButton(){
 for(const id of ['sound','mixPower','sceneSound']){
  const el=$(id);el.dataset.t=sound?'soundOn':'soundOff';el.textContent=label(ui[el.dataset.t]);el.setAttribute('aria-pressed',String(sound));
 }
}
async function toggleSound(){
 try{
  if(!audio){
   const ac=new AudioContext();
   audioFX.connect(ac);
   audio={ac};
  }
  sound=!sound;
  audioFX.setEnabled(sound);updateSoundButton();
  if(sound){
   const waking=audio.ac.resume();
   if(cut)speech(true);
   save();await waking;
  }
  else{audioFX.stopVoice();audioFX.ambient(false,where,0,false,0,false,false,false);}
  updateSoundButton();save();
 }catch{sound=false;audioFX.setEnabled(false);updateSoundButton();}
}
const travelKeys={Digit1:'walk',Digit2:'scooter',Digit3:'bike',Digit4:'car'};
const controls=new Set(['KeyY','KeyN','BracketLeft','BracketRight','KeyQ','ShiftLeft','ShiftRight','KeyB','KeyZ','KeyX','KeyG','KeyP','KeyI','KeyJ','KeyK','KeyL','KeyU','KeyO','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE','KeyC','KeyR','KeyV','KeyH','KeyF',...Object.keys(travelKeys)]);
function rideAction(code){
 if(!survivalActive()||riding||mode==='walk')return;
 if(code==='KeyY'&&!trial)ride.toggle(vehicle);
 if(code==='KeyN'||code==='KeyZ'||code==='KeyX'){
  const side=code==='KeyN'?2:code==='KeyZ'?-1:1;
  indicator=indicator===side?0:side;ride.resetSignal();
 }
 if(code==='KeyG'){highBeam=!highBeam;note(highBeam?'☀ ON':'☀ AUTO');}
 if(code==='BracketLeft'||code==='BracketRight'){
  const next=code==='BracketLeft'?4:5;cameraMode(view===next?0:next);
 }
}
for(const [id,key] of Object.entries({cruise:'KeyY',hazards:'KeyN',behind:'BracketLeft',sideCam:'BracketRight',leftSignal:'KeyZ',rightSignal:'KeyX',beam:'KeyG'})){
 $(id).onclick=()=>{rideAction(key);ride.hide();$(id).blur();};
}
$('tune').onclick=()=>openMenu('garage');
if($('turbo'))$('turbo').onclick=()=>{
 if(!playing||cut||riding||mode==='walk'||trial||turboCooldown>0)return;
 turboTimer=1.4;turboCooldown=4.5;
 if(sound)audioFX.effect('stamp');
 $('turbo').blur();
 note('⚡ NITRO!');
};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(panel.captureKey(e))return;
 if(!$('television').hidden&&e.code==='Escape'){stopNews();return;}
 if(cut){
  if(e.target.closest?.('select,input'))return;
  if(e.code==='KeyR'){e.preventDefault();if(!e.repeat)enableVoice();return;}
  if(e.code==='ArrowLeft'&&cut.kind==='open'&&cut.line){e.preventDefault();if(!e.repeat)$('backLine').click();return;}
  if(['KeyE','Enter','Space','Escape'].includes(e.code)){
   if((e.code==='Space'||e.code==='Enter')&&e.target.closest?.('#autoScene,#skip,#sceneSound,#listen,#captions,#backLine'))return;
   e.preventDefault();if(!e.repeat)advanceCut(e.code==='Escape');
  }
  return;
 }
 const code=panel.mapCode(e.code);
 if(journal.open){
  if(code==='Escape'&&!e.target.closest?.('select')){
   e.preventDefault();if(!e.repeat)journal.close();return;
  }
  if(!e.repeat&&!e.target.closest?.('select,input')&&(code==='KeyM'||code==='KeyT')){
   e.preventDefault();
   if(code==='KeyT'&&journal.dataset.page!=='conditions')panel.page('conditions');
   else journal.close();
  }
  return;
 }
 if(!trade.open&&!$('discovery').open&&!e.target.closest?.('select,input,dialog')&&
   (code==='KeyM'||code==='KeyT'||code==='Escape'&&playing)){
  e.preventDefault();if(!e.repeat)openMenu(code==='KeyT'?'conditions':'trips');return;
 }
 if(e.target.closest?.('button,select,input,dialog')){
  if(code==='Escape')held.clear();
  return;
 }
 if(!survivalActive()||!controls.has(code))return;
 e.preventDefault();
 if(!e.repeat){
  if(code==='KeyQ')panel.toggleFocus();
  if(code==='KeyE')interact();
  if(code==='KeyC')cameraMode();
  if(code==='KeyB')horn();
  if(code==='KeyP')capture();
  if(['KeyG','KeyN','KeyZ','KeyX','KeyY','BracketLeft','BracketRight'].includes(code))rideAction(code);
  if(['KeyI','KeyJ','KeyK','KeyL','KeyU','KeyO'].includes(code)&&view!==3)cameraMode(3);
  if(code==='KeyV')cycleVehicle();
  if(travelKeys[code])changeMode(travelKeys[code]);
  if(code==='KeyH')switchCharacter();
  if(code==='KeyF')gather();
  if(code==='KeyR'&&!riding)recover();
 }
 if(!cut&&!journal.open&&!trade.open&&!$('discovery').open&&!e.repeat)held.set(code,true);
});
window.addEventListener('keyup',e=>held.delete(panel.mapCode(e.code)));
const touchOwners=new Map();
function releaseControls(){
 held.clear();ride.cancel();
 for(const [el,id] of touchOwners){
  el.classList.remove('pressed');
  if(el.hasPointerCapture(id))el.releasePointerCapture(id);
 }
 touchOwners.clear();
}
window.addEventListener('blur',releaseControls);
 window.addEventListener('pagehide',()=>{if(playing)save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseControls();else held.clear();if(playing)save();});
document.querySelectorAll('[data-key]').forEach(el=>{
 const code=el.dataset.key;
 el.addEventListener('pointerdown',e=>{
  e.preventDefault();if(!survivalActive()||touchOwners.has(el))return;
  el.setPointerCapture(e.pointerId);touchOwners.set(el,e.pointerId);
  held.set(code,true);el.classList.add('pressed');
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{if(e.pointerId!==touchOwners.get(el))return;touchOwners.delete(el);held.delete(code);el.classList.remove('pressed');});
});
for(const id of ['touchCam','touchRecover','touchInteract'])$(id).addEventListener('click',()=>$(id).blur());
$('touchInteract').onclick=interact;
$('travel').onclick=()=>{changeMode();$('travel').blur();};
$('character').onchange=()=>setCharacter($('character').value);
$('switchCharacter').onclick=()=>{switchCharacter();$('switchCharacter').blur();};
$('gather').onclick=()=>{gather();$('gather').blur();};
$('eat').onclick=()=>{consume('food','meals');$('eat').blur();};
$('drink').onclick=()=>{consume('water','bottles');$('drink').blur();};
$('discoveryClose').onclick=()=>$('discovery').close();
$('discovery').addEventListener('close',()=>{held.clear();document.activeElement?.blur();});
$('touchCam').onclick=()=>cameraMode();
for(const [id,fn] of [['cameraMode',()=>cameraMode()],['honk',horn],['snap',capture],['sandRun',raceStart],['quitSprint',()=>{
 trial=null;journal.close();held.clear();refreshObjective();save();
}]])$(id).onclick=()=>{fn();$(id).blur();};
$('touchRecover').onclick=()=>{if(!riding)recover();};
langEl.onchange=()=>{lang=langEl.value;localize();save();langEl.blur();};
$('journalToggle').onclick=()=>openMenu();
$('close').onclick=()=>journal.close();
journal.addEventListener('close',()=>{if(!journal.open&&!cut&&!journey.id)audioFX.stopVoice();});
for(const id of ['sound','mixPower','sceneSound'])$(id).onclick=()=>{toggleSound();$(id).blur();};
document.addEventListener('click',e=>{
 if(sound&&e.target.closest?.('#sections button,.launch button,#close,#presets button'))audioFX.effect('menu');
});
document.addEventListener('click',e=>{
 if(!audio&&loaded.soundEnabled===true&&!e.target.closest?.('#sound,#mixPower,#sceneSound,#testMix,#testVoice,#fixVoice'))toggleSound();
 else if(sound&&audio?.ac.state!=='running')audio.ac.resume().catch(()=>{});
},{capture:true});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&sound&&cut&&document.documentElement.dataset.narration==='idle')speech(true);
});
$('next').onclick=()=>advanceCut();
$('skip').onclick=()=>advanceCut(true);
$('autoScene').onclick=()=>{
 autoScene=!autoScene;cut.elapsed=0;refreshCut();save();$('next').focus({preventScroll:true});
};
$('start').onclick=()=>{
 if(!ready)return;
 const resume=resumeScene(pendingScene,story,step,complete,allComplete());
 begin();
 pendingScene=null;
 if(resume){showCut(resume.s,resume.kind,resume.stop,resume.line);return;}
 if(journey.id){narrate(taleIndex(),journey.stage);return;}
 if(tracked||craft||trial||silkStop())return;
 if(!story&&!complete.size)startStory(0,false);
 else if(!story&&!allComplete())startStory(stories.findIndex(s=>!complete.has(s.id)),true);
};
$('explore').onclick=()=>{
 if(!ready)return;
 clearTasks();mode='walk';view=0;riding=false;craft=null;
 vehicle=carState(vehicle.x,vehicle.z,vehicle.yaw);
 begin();story=null;tracked=null;step=0;refreshObjective();save();
};
$('craftRun').onclick=()=>{
 if(!ready)return;
 clearTasks();craft={step:0,elapsed:0};story=null;tracked=null;step=0;mode='scooter';view=0;riding=false;
 vehicle=carState(craftStart.x,craftStart.z,craftStart.yaw);
 begin();save();
};
function outing(x,z,yaw){
 if(!ready||journey.id||story||silkStop()||trial||craft||tracked||cut||riding)return;
 const before=mode;mode='walk';
 let pos;
 for(let i=0;i<30;i++){
  const dx=x+Math.sin(i*2.4)*i*.2,dz=z+Math.cos(i*2.4)*i*.2;
  if(!collision(dx,dz)){pos=carState(dx,dz,yaw);break;}
 }
 if(!pos){mode=before;return;}
 journal.close();held.clear();vehicle=pos;view=0;indicator=0;resetCamera=true;
 begin();save();
}
$('deerGrove').onclick=()=>outing(-172,199,0);
$('pasture').onclick=()=>outing(-349,91,0);
$('paddies').onclick=()=>outing(-368,54,.93);
$('fishing').onclick=()=>outing(525,102,1.05);
$('busTrip').onclick=()=>{
 const t=bus.progress,p=point(t,-8.94);
 outing(p.x,p.z,yawAt(t)-1.56);
};
const go=()=>held.has('KeyW')||held.has('ArrowUp');
const backwards=()=>held.has('KeyS')||held.has('ArrowDown');
const steer=()=>Number(held.has('KeyA')||held.has('ArrowLeft'))-Number(held.has('KeyD')||held.has('ArrowRight'));

let renderer,scene,camera,bus,world,car,people,hemi,sun,traveler,weather,wildlife,encounters,vfx,foodStalls,turboTimer=0,turboCooldown=0,fxCooldown=0;
const targetLook=new T.Vector3(),smoothLook=new T.Vector3(),camGoal=new T.Vector3();
const where=new T.Vector3();
const busDelta=new T.Vector3();
const forward=new T.Vector3();
const right=new T.Vector3();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mapRoad=Array.from({length:200},(_,i)=>point(i/200));
const planRoute=navigatorFor([Array.from({length:721},(_,i)=>point(i/720)),...surveyPaths.map(s=>s.samples)]);
const mapX=x=>119+x*.188;
const mapY=z=>77+z*.178;
function drawMap(p,yaw,target,route){
 ctx.fillStyle='#1b3029';ctx.fillRect(0,0,238,156);
 ctx.fillStyle='#365956';ctx.fillRect(mapX(552),0,238,156);ctx.fillRect(mapX(-370),mapY(410),175,30);
 ctx.beginPath();mapRoad.forEach((v,i)=>i?ctx.lineTo(mapX(v.x),mapY(v.z)):ctx.moveTo(mapX(v.x),mapY(v.z)));
 ctx.closePath();ctx.lineWidth=2.2;ctx.strokeStyle='#849888';ctx.stroke();
 ctx.lineWidth=1;ctx.strokeStyle='#718471';
 for(const {samples} of surveyPaths){
  ctx.beginPath();samples.forEach((v,i)=>i?ctx.lineTo(mapX(v.x),mapY(v.z)):ctx.moveTo(mapX(v.x),mapY(v.z)));ctx.stroke();
 }
 for(const item of discoveryPoints){
  ctx.fillStyle=discovered.has(item.id)?'#a0d4a2':'#d3a16b';
  ctx.fillRect(mapX(item.position.x)-1.75,mapY(item.position.z)-1.75,3.5,3.5);
 }
 for(const item of resources){
  if(item.readyAt>Date.now())continue;
  ctx.fillStyle=item.kind==='camp'?'#abd279':item.kind==='water'?'#5ac7db':'#dfa24c';
  ctx.fillRect(mapX(item.p.x)-1,mapY(item.p.z)-1,2.5,2.5);
 }
 if(!story&&!craft&&!trial)for(const [i,b] of streets.boards.entries()){
  ctx.fillStyle=stamps.has(i)?'#41d3ac':'#ffca62';ctx.beginPath();ctx.arc(mapX(b.position.x),mapY(b.position.z),2.5,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle='#ef8c89';
 for(const site of bazaar.buildings){
  const v=site.facade;
  ctx.beginPath();ctx.arc(mapX(v.x),mapY(v.z),2.1,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle='#b4e4b4';
 for(const v of [bus.root.position]){
  ctx.fillRect(mapX(v.x)-2,mapY(v.z)-2,4,4);
 }
 if(target){
  ctx.beginPath();ctx.moveTo(mapX(p.x),mapY(p.z));for(const v of route)ctx.lineTo(mapX(v.x),mapY(v.z));
  ctx.setLineDash([2,3]);ctx.strokeStyle='#f6bb72';ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(mapX(target.x),mapY(target.z),4,0,Math.PI*2);ctx.fillStyle='#ffcf87';ctx.fill();
 }
 ctx.save();ctx.translate(mapX(p.x),mapY(p.z));ctx.rotate(-yaw+Math.PI);ctx.fillStyle='#fff9e7';
 ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,4);ctx.lineTo(0,2);ctx.lineTo(-4,4);ctx.closePath();ctx.fill();ctx.restore();
}
function collision(x,z){
 const padding=mode==='car'?1:mode==='walk'?.27:.55;
 if(courtBlocked(x,z,padding)||bazaar.blocked(x,z,padding,mode==='walk')||traffic.blocked(x,z,padding))return true;
 if(bounds(x,z)||world.obstacles.some(o=>{
  if(o.interior)return false;
  const dx=x-o.x,dz=z-o.z;
  if(dx*dx+dz*dz>=(o.r+padding)**2)return false;
  if(!o.footprint)return true;
  const {w,d,sin,cos}=o.footprint;
  return Math.abs(dx*cos-dz*sin)<w+padding&&Math.abs(dx*sin+dz*cos)<d+padding;
 }))return true;
 const p=bus.root.position,yaw=bus.root.rotation.y;
 busDelta.set(x-p.x,0,z-p.z);
 return Math.abs(busDelta.x*Math.sin(yaw)+busDelta.z*Math.cos(yaw))<5.9&&Math.abs(busDelta.x*Math.cos(yaw)-busDelta.z*Math.sin(yaw))<2.59;
}
function hud(p,yaw,target,zone){
 const inside=!riding&&bazaar.nearby(vehicle);
 $('travel').disabled=!!inside||riding||!!templeHere();
 const summary='₹'+account.cash+(mode!=='walk'&&!riding?' · '+label(words.condition)+' '+(100-account.damage[mode])+'%':'');
 const court=temples.find(s=>Math.hypot(p.x-s.x,p.z-s.z-8)<35);
  const region=court?court.name:p.x>-416&&p.x< -232&&p.z>14&&p.z<97?ui.paddies:zoneAt(zone);
 const sub=account.parcel?label(words.drop):climate.sky==='thunder'?label(ui.stormSky):storm>.44?label(words.rain):label(region);
 const walletButton=$('wallet');
 if(walletButton.dataset.status!==summary+sub){
  const line=document.createElement('small');line.textContent=sub;
  walletButton.replaceChildren(summary,line);
  walletButton.dataset.status=summary+sub;
 }
 const kmh=Math.round(Math.abs(riding?bus.speed:vehicle.speed)*3.6);
 speedEl.textContent=String(kmh).padStart(3,'0');
 const clockHour=Math.floor(hour),clockMinutes=Math.floor((hour-clockHour)*60);
 const period=hour<5||hour>=20?'night':hour<8?'dawn':hour<17?'day':'dusk';
 $('clock').textContent=label(ui[period])+' · '+String(clockHour).padStart(2,'0')+':'+String(clockMinutes).padStart(2,'0');
 gearEl.textContent=riding?'A':vehicle.gear<0?'R':mode==='scooter'&&vehicle.gear?'D':vehicle.gear||'N';
 $('cruise').disabled=!!trial;
 const turboBtn=$('turbo');
 if(turboBtn){
  turboBtn.disabled=turboCooldown>0||!!riding||mode==='walk'||!!trial;
  turboBtn.textContent=turboTimer>0?'⚡ BOOST!':turboCooldown>0?`⚡ ${turboCooldown.toFixed(1)}s`:'⚡ NITRO';
 }
 ride.status(!cut&&!riding&&mode!=='walk'&&!inside,vehicle,view,indicator,highBeam,
  onSand(p.x,p.z)?'loose':!roadGrip(p.x,p.z)?'offroad':climate.wet>.13?'wetGrip':'asphalt',!!trial);
 regionEl.textContent=label(region);
 const d=target?Math.hypot(p.x-target.x,p.z-target.z):Infinity;
 if(craft){
  const seconds=(Math.floor(craft.elapsed*10)/10).toFixed(1);
  const best=courierBest?' · '+label(ui.craftBest)+' '+courierBest.toFixed(1)+' s':'';
  $('chapter').textContent=label(ui.craftTitle)+' · '+seconds+' s'+best;
 }
 if(trial){
  $('chapter').textContent=label(ui.beachRace)+' · '+trial.elapsed.toFixed(1)+' s';
  $('goal').textContent=label(ui.gate)+' · '+(trial.index+1)+' / 8';
 }
 const route=target?(trial||journey.id?[target]:planRoute(p,target)):[];
 const waypoint=route.find(v=>Math.hypot(v.x-p.x,v.z-p.z)>Math.max(13,Math.abs(vehicle.speed)*.93))||target;
 const t=(templeHere()&&view!==1?Math.PI:yaw)-Math.atan2((waypoint?.x??p.x)-p.x,(waypoint?.z??p.z)-p.z);
 let roadDistance=0,prev=p;
 for(const v of route){roadDistance+=Math.hypot(v.x-prev.x,v.z-prev.z);prev=v;}
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][((Math.round(t/(Math.PI/4))%8)+8)%8];
 distanceEl.textContent=target?(d<1.5?'✓':arrow+' '+telemetryFormatter.format(Math.round(roadDistance))+' m'):'';
 const b=bus.root.position;
 for(const stat of ['food','water','stamina']){
  const value=Math.round(survival[stat]);
  $('stat-'+stat).value=value;
  $('value-'+stat).textContent=value+'%';
 }
 $('mealCount').textContent=survival.meals;
 $('bottleCount').textContent=survival.bottles;
 const item=nearestSupply();
 let hint='';
 const seller=!riding&&sellerAt(vehicle),service=nearbyService(),fs=!riding&&foodStalls?.nearby(vehicle.x,vehicle.z);
 if(reachStation())hint=panel.key('E')+' · '+label(tales[taleIndex()].action);
 else if(journey.id&&mode==='walk'&&(!templeHere()||templeHere().stairs))hint=label(ui.climb);
 else if(service)hint=panel.key('E')+' · '+label(servicePrompt(service));
 else if(fs&&(mode==='walk'||Math.abs(vehicle.speed)<6))hint=panel.key('E')+' · '+label(fs.title);
 else if(seller)hint=mode==='walk'?label(words.talk)+' '+seller.host:label(ui.foot);
 else if(inside)hint=label(words.talk)+' '+inside.name;
 else if(!riding&&craftStop()&&d<6)hint=label(!threshold(vehicle.speed,6)?ui.craftSlow:craft.step?ui.craftInteract:ui.craftPickup);
 else if(Date.now()<supplyMessageUntil)hint=label(supplyMessage);
 else if(riding&&bus.stopped)hint=label(ui.exit);
 else if(!riding&&d<15&&slowWarning>0)hint=label(tr('Slow down and stop here.','धीरे चलें और यहीं रुकें।','ଧୀରେ ଚଲାଇ ଏଠି ରହନ୍ତୁ।'));
 else if(!riding&&modeWarning>0)hint=label(ui.moving);
 else if(!journey.id&&!riding&&!trial&&nearbyLandmark()&&(tracked||!story||d>15))hint=label(threshold(vehicle.speed,6)?ui.examine:ui.stop);
 else if(!riding&&!tracked&&d<9&&(story||finaleReady()))hint=label(threshold(vehicle.speed,5)?ui.meet:ui.stop);
 else if(!riding&&mode==='walk'&&bus.stopped&&Math.hypot(vehicle.x-b.x,vehicle.z-b.z)<13)hint=label(threshold(vehicle.speed,8)?ui.board:ui.stop);
 else if(item&&!trial)hint=label(item.kind==='camp'?ui.camp:ui.cache);
 else if(!riding){
  const site=bazaar.buildings.find(b=>Math.hypot(vehicle.x-b.facade.x,vehicle.z-b.facade.z)<7);
  if(site)hint=mode==='walk'?label(site.title)+' · '+label(words.walkIn):label(words.walkIn);
 }
 nearby.hidden=!hint;nearby.textContent=hint;drawMap(p,yaw,target,route);
}
let weatherTime=0,last=0,time=0,uiTimer=0,saveTimer=0,accumulator=0,storm=0,modeWarning=0;
const FIXED=1/90;
const visualVehicle={};
let previousVehicle=null,lastVehicle=null;
const angleLerp=(a,b,alpha)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*alpha;
let telemetryFormatter;
const night=chapter(nightRecord,{
 toggle:toggleSound,autoAudio:()=>{if(!audio&&loaded.soundEnabled!==false)toggleSound();},text:label,hero:()=>character,reduced:reduceMotion,save,account,
 audio:()=>sound?audio?.ac:null,speaking:audioFX.speaking,stop:audioFX.stopVoice,
 speak:(id,line)=>{
  const code=journey.hindi?'hi':lang;
  if(sound)audioFX.say('conch-'+id+'-'+code,true,line,code);
 },
 close:()=>{
  document.body.classList.remove('nightActive');releaseControls();resetCamera=true;save();
  if(!playing)$('nightStart').focus({preventScroll:true});
 }
});
$('nightStart').onclick=$('nightTrip').onclick=()=>{
 if(!ready||cut||night.active)return;
 if(journal.open)journal.close();
 stopNews();releaseControls();audioFX.stopVoice();document.activeElement?.blur();
 if(!audio&&loaded.soundEnabled!==false)toggleSound();
 night.open();document.body.classList.add('nightActive');
};
function render(now){
 const frameSeconds=Math.max(.001,(now-(last||now))/1000);
 const dt=document.hidden?0:Math.min(.20,frameSeconds);last=now;
 if(adaptive&&!document.hidden&&!journal.open&&(playing||night.active)&&frameSeconds<.5){
  sampleTime+=frameSeconds;frames++;
  if(sampleTime>=2.4){
   const fps=frames/sampleTime;
   const next=Math.max(Math.min(.72,ceiling),Math.min(ceiling,resolution+(fps<27?-.12:fps>47?.06:0)));
   if(Math.abs(next-resolution)>.01){
    resolution=next;renderer.setPixelRatio(resolution);
   }
   sampleTime=frames=0;
  }
 }
 if(night.active){
  if(sound){
   audioFX.ambient(false,where,0,false,0,false,false,false);
   driveMix({cars:traffic.cars,bus,listener:where,camera,mode,scooterStyle,vehicle,riding,active:false,sand:false,wet:0,inside:true,hour,news:true,storm:0,chapter:'shelter'});
   score('shelter',audioFX.speaking()?.04:.13);
  }
  night.frame(renderer,dt);requestAnimationFrame(render);return;
 }
 tickCut(dt);
 const active=survivalActive();
 if(active||cut||!playing)time+=dt;
 if(!document.hidden)weatherTime+=Math.min(.20,frameSeconds);
 const indoor=playing&&!riding&&mode==='walk'&&(!!bazaar.nearby(vehicle)||!!templeHere()&&!templeHere().stairs);
 season.update(Math.min(1,frameSeconds),active,story?.id==='shelter',indoor,reduceMotion||!lightning,audioFX.thunder);
 storm=climate.rain;
 syncSky();
 if(active&&craftStop())craft.elapsed+=dt;
 if(active)hour=(hour+dt/35)%24;
 modeWarning=Math.max(0,modeWarning-dt);
 if(active||(!playing&&!journal.open)){
  accumulator+=dt;
  while(accumulator>=FIXED){

   if(active&&!riding){

    lastVehicle=vehicle;
    previousVehicle={...vehicle};
    const input={up:go(),down:backwards(),brake:held.has('Space'),steer:steer()};
    if(mode==='walk'){
      const request=input.up&&!input.down&&(input.brake||held.has('ShiftLeft')||held.has('ShiftRight'));
      const spot=templeHere();
      vehicle.running=sprint(vehicle,request&&!spot,survival.stamina);
      const screen=!!spot&&view!==1;
      walk(vehicle,{...input,stairs:spot?.stairs,hall:!!spot,relative:screen,brake:vehicle.running},FIXED,collision);
      if(screen&&!templeHere()&&input.down){
       vehicle.yaw=Math.PI;vehicle.speed=-Math.abs(vehicle.speed);
      }
    }else {
     vehicle.damage=account.damage[mode];input.rain=climate.wet;input.sand=onSand(vehicle.x,vehicle.z);
     const spec=mode==='car'?(carSpecs[style]||vehicleSpecs.car):mode==='scooter'?(twoWheelerSpecs[scooterStyle]||olaSpec):(twoWheelerSpecs[bikeStyle]||vehicleSpecs.bike);
     ride.input(vehicle,input,trial);
     if((held.has('ShiftLeft')||held.has('ShiftRight'))&&!trial)input.power*=.42;
     drive(vehicle,input,FIXED,roadGrip(vehicle.x,vehicle.z),collision,spec);
     indicator=ride.record(vehicle,FIXED,indicator);
     if(Number.isFinite(vehicle.distance))trip+=vehicle.distance;
     if(turboTimer>0&&!trial){
      const boostSpec=mode==='car'?(carSpecs[style]||vehicleSpecs.car):mode==='scooter'?(twoWheelerSpecs[scooterStyle]||olaSpec):(twoWheelerSpecs[bikeStyle]||vehicleSpecs.bike);
      vehicle.speed=Math.min(boostSpec.forward*1.28,vehicle.speed+11*FIXED);
      vfx?.boost(vehicle.x,vehicle.z,vehicle.yaw);
     }
     if(vehicle.impact>3.5&&fxCooldown<=0){
      vfx?.impact(vehicle.x,vehicle.z,(vehicle.impact-3)/6);
      fxCooldown=.16;
     }
     if(vehicle.impact>5&&damageCooldown<=0){
      account.damage[mode]=Math.min(100,account.damage[mode]+Math.round((vehicle.impact-4)*1.45));
      damageCooldown=.75;if(sound)audioFX.effect('crash');alertSupplies(words.crash);save();
     }
    }
    validateMotion();
    damageCooldown=Math.max(0,damageCooldown-FIXED);
    fxCooldown=Math.max(0,fxCooldown-FIXED);
   }
   playerPosition.set(vehicle.x,0,vehicle.z);
   trafficTime+=FIXED;
   if(trafficTime>=FIXED*3){
    bus.queued=traffic.update(trafficTime,playerPosition,bus,riding);
    trafficTime=0;
   }
   bus.update(FIXED,playing&&!riding?vehicle:{x:Infinity,z:Infinity},bus.queued);
   accumulator-=FIXED;
  }
 }
 Object.assign(visualVehicle,vehicle);
 visualVehicle.blink=time%1<.5?indicator:0;
 if(active&&lastVehicle===vehicle&&previousVehicle){
  const blend=accumulator/FIXED;
  visualVehicle.x=T.MathUtils.lerp(previousVehicle.x,vehicle.x,blend);
  visualVehicle.z=T.MathUtils.lerp(previousVehicle.z,vehicle.z,blend);
  visualVehicle.yaw=angleLerp(previousVehicle.yaw,vehicle.yaw,blend);
  visualVehicle.wheel=mode==='walk'?angleLerp(previousVehicle.wheel,vehicle.wheel,blend):T.MathUtils.lerp(previousVehicle.wheel,vehicle.wheel,blend);
  for(const k of ['frontTravel','rearTravel','yawTravel','bank','steer','pitch']){
   visualVehicle[k]=T.MathUtils.lerp(previousVehicle[k],vehicle[k],blend);
  }
 }
 if(active||cut||!playing)people.forEach(person=>{
  if(cut)person.root.visible=false;else person.update(time,camera.position);
 });
 bus.root.visible=!cut&&!(riding&&view===1);bus.shade.visible=!cut;
 for(const item of traffic.cars)item.root.visible=!cut&&item.root.position.distanceToSquared(camera.position)<190**2;
 car.root.visible=mode==='car'&&!riding&&!cut&&view!==1;
 car.update(visualVehicle,dt,car.root.visible);
 const room=playing&&!cut&&!riding&&mode==='walk'?bazaar.nearby(vehicle):null;
 const courtSpot=playing&&!cut&&!riding&&mode==='walk'?footing(visualVehicle.x,visualVehicle.z):null;
 if(courtSpot){
  const id=temples[courtSpot.i].id;
  if(document.documentElement.dataset.hall!==id)document.documentElement.dataset.hall=id;
 }else if(document.documentElement.dataset.hall)delete document.documentElement.dataset.hall;
 visualVehicle.elevation=courtSpot?.y||0;visualVehicle.clock=reduceMotion?0:time;
 const freeWalking=playing&&!story&&!journey.id&&!cut&&mode==='walk'&&!riding;
 traveler.update(visualVehicle,mode,mode!=='car'&&!riding&&!cut&&view!==1,dt,character,freeWalking,trail.flowers,scooterStyle,bikeStyle);
 world.landscape.update(time);
 const busPos=bus.root.position;
 where.set(riding?busPos.x:visualVehicle.x,0,riding?busPos.z:visualVehicle.z);
 wildlife.update(time,where);
 const pose=riding?bus.root.rotation.y:visualVehicle.yaw;
 forward.set(Math.sin(pose),0,Math.cos(pose));right.set(-forward.z,0,forward.x);
 const target=goalPoint();
 encounters.update(story,step,finaleReady()||(finaleComplete&&!story&&!craft),playing&&!cut,craftStop(),time,finaleComplete);
 const finalSlow=!riding&&!tracked&&story?.stops[step]?.[2];
 if(active&&finalSlow&&target&&where.distanceTo(target)<48&&!threshold(vehicle.speed,finalSlow))slowWarning=2.3;
 else if(active)slowWarning=Math.max(0,slowWarning-dt);
 if(!playing){
   const angle=.52+(reduceMotion?0:Math.sin(time*.18)*.24);
  const focus=point(.338,-38);
  targetLook.copy(focus).add(new T.Vector3(0,6.4,0));
  camGoal.set(focus.x-Math.cos(angle)*43,15.8,focus.z-Math.sin(angle)*43);
 }else{
  const high=view===2;
  const attached=view===1;
  const onFoot=mode==='walk'&&!riding;
  const speedOffset=reduceMotion?0:Math.min(2.8,Math.abs(vehicle.speed)*.08);
  const distanceFactor=ride.cfg.chase==='wide'?1.35:ride.cfg.chase==='close'?.7:1;
  const gap=attached?(onFoot?-.24:-.42):riding?16:high?15:onFoot?5.3:((mode==='car'?8.6:5.8)+speedOffset)*distanceFactor;
  const height=attached?(riding?3.1:1.73):high?13.5:riding?6:onFoot?2.7:mode==='car'?3.6:2.36;
  camGoal.copy(where).addScaledVector(forward,-gap).addScaledVector(right,attached&&mode==='car'&&!riding?.34:0);
  camGoal.y=height+visualVehicle.elevation;
  targetLook.copy(where).addScaledVector(forward,attached?34:high?12:onFoot?3.5:mode==='car'||riding?11:5.8);
  targetLook.y=(attached?1.74:1.3)+visualVehicle.elevation;
  if(!cut&&!reduceMotion&&!onFoot&&!riding&&view===0){
   // In this coordinate system camera-right is opposite positive yaw.
   targetLook.addScaledVector(right,-clamp(vehicle.turnRate*.84,-.95,.95));
   const base=innerWidth<innerHeight?62:56;
   const fov=T.MathUtils.damp(camera.fov,base+Math.min(7,Math.abs(vehicle.speed)*.19),4,dt);
   if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix();}
  }
 }
 if(playing&&!cut&&!riding&&mode!=='walk'&&(view===4||view===5)){
  const side=view===5,carBody=mode==='car';
  // Fit both axles even on a narrow portrait screen.
  const framing=Math.max(1,.68/camera.aspect);
  camGoal.copy(where).addScaledVector(right,side?(carBody?5.5:3.15)*framing:0)
    .addScaledVector(forward,side?(carBody?1.6:.7):carBody?6:4);
  camGoal.y=side?(carBody?1.15:.88):1.8;
  targetLook.copy(where).addScaledVector(forward,side?0:-4);
  targetLook.y=side?(carBody?.82:.79):1.25;
 }
 if(playing&&!cut&&view===3)look.position(camGoal,targetLook,where,pose,held,dt);
 if(playing&&!cut&&view===6){
  const orbitAngle=time*.18;
  const dist=mode==='walk'?30:42;
  camGoal.set(where.x+Math.sin(orbitAngle)*dist,27+Math.sin(time*.35)*3.5,where.z+Math.cos(orbitAngle)*dist);
  targetLook.set(where.x,1.8,where.z);
 }
 if(playing&&!cut&&view===1&&!riding&&mode==='car'){
  camGoal.y=1.32;targetLook.y=1.48;
 }
 if(courtSpot&&view!==1){
  const {u,v,y,stairs}=courtSpot;
  const blend=T.MathUtils.smoothstep(v,10.5,14.9);
  const approach=1-T.MathUtils.smoothstep(v,6,10);
  camGoal.set(where.x-.7*u+approach*.82,3.12+y-.32*blend,where.z+4.3+blend);
  targetLook.set(where.x-.15*u,y+1+.76*approach,where.z-1.1);
 }
 if(room){
  const local=room.local(vehicle.x,vehicle.z);
  camGoal.copy(room.world(local.x*.72,3.72));camGoal.y=5.65;
  targetLook.copy(room.world(local.x*.73,1+local.z*.41));targetLook.y=.76;
 }
 const alpha=view===1||view===5||view===4?1:1-Math.exp(-dt*(mode==='walk'?10:riding?6:8));
 if(resetCamera||!Number.isFinite(camera.position.lengthSq()+smoothLook.lengthSq())){
  resetCamera=false;camera.fov=innerWidth<innerHeight?62:56;camera.updateProjectionMatrix();
  camera.position.copy(camGoal);smoothLook.copy(targetLook);
 }
 if(room||camera.position.distanceTo(camGoal)>56){camera.position.copy(camGoal);smoothLook.copy(targetLook);}
 else{camera.position.lerp(camGoal,alpha);smoothLook.lerp(targetLook,alpha);}
 camera.lookAt(smoothLook);
 courts(camera.position,time,trade.open,journey);
 turboTimer=Math.max(0,turboTimer-dt);turboCooldown=Math.max(0,turboCooldown-dt);
 vfx?.update(dt,camera,{x:vehicle.x,z:vehicle.z,yaw:vehicle.yaw,damage:account.damage[mode]||0,driving:playing&&mode!=='walk'&&!riding&&!cut,reduceMotion});
 cinema.update(cut,character,camera,reduceMotion);
 bazaar.update(camera.position,room,time,vehicle);
 world.scenery(time,camera.position,world.water.uniforms.day.value);
 world.districts(time,camera.position,world.water.uniforms.day.value,storm,reduceMotion);
 world.garlands(time,world.water.uniforms.day.value,storm);
 extras(dt,where,room,active);
 world.sky.position.copy(camera.position);

 world.objective.visible=(!!tracked||!!silkStop())&&!!target&&playing&&!cut&&where.distanceToSquared(target)>12**2;
 if(target){
  world.objective.position.copy(target);world.objective.position.y=.13;
  world.beacon.position.y=2.45+Math.sin(time*2.8)*.45;world.beacon.rotation.y=time;
 }
 world.wetRoad.value=climate.wet;
 meadows(camera.position,time,climate.wind,world.water.uniforms.day.value,climate.cloud);
 if(active)tickSurvival(dt,mode==='walk'&&!riding&&vehicle.running&&vehicle.speed>0);
 for(const item of resources)item.mesh.visible=!cut&&item.readyAt<Date.now();

 weather({climate,indoor,highBeam:highBeam||(ride.cfg.rainBeam&&storm>.22),world,sun,hemi,camera,time:weatherTime,hour:cut?.kind==='finale'?18.12:hour,storm,position:where,forward,headlights:playing&&!cut&&mode!=='walk'&&!riding});


 uiTimer+=dt;saveTimer+=dt;
 if(uiTimer>.095&&playing){hud(where,pose,target,closest(where.x,where.z).t); uiTimer=0;}
 if(saveTimer>6){if(playing)save();saveTimer=0;}
 renderer.render(scene,camera);
 if(cut&&cut.ready)$('cut').dataset.frame='rendered';
 requestAnimationFrame(render);
}

// Slow adjustments and a dead band avoid reallocating the back buffer on each hitch.
let resolution=1,ceiling=1,sampleTime=0,frames=0,adaptive=false;
function resize(){
 const isMobile=matchMedia('(pointer:coarse)').matches||innerWidth<700;
 const maxDpr=isMobile?(innerWidth<=420?1.0:1.15):1.75;
 adaptive=isMobile;sampleTime=frames=0;
 ceiling=Math.min(window.devicePixelRatio||1,maxDpr);resolution=ceiling;
 renderer.setPixelRatio(resolution);
 renderer.setSize(innerWidth,innerHeight);
 camera.far=isMobile?850:1900;
 camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?62:56;camera.updateProjectionMatrix();
}
function fail(){
 intro.hidden=false;$('hud').hidden=true;$('cut').hidden=true;
 $('error').hidden=false;$('error').textContent=label(ui.error);
 $('sandRun').disabled=true;$('craftRun').disabled=true;$('start').disabled=true;$('explore').disabled=true;ready=false;
}
localize();
try{
 renderer=new T.WebGLRenderer({antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
 $('viewport').append(renderer.domElement);
 drawDash=instruments($('dashboard'));
 look=freeLook(renderer.domElement,()=>survivalActive()&&!bazaar.nearby(vehicle),()=>{if(view!==3){view=3;resetCamera=true;}});
 scene=new T.Scene();scene.fog=new T.FogExp2(0xc8ac80,.00175);scene.background=new T.Color(0xbaaa85);
 camera=new T.PerspectiveCamera(56,innerWidth/innerHeight,.12,matchMedia('(pointer:coarse)').matches?850:1900);
 hemi=new T.HemisphereLight(0xffe1b9,0x59705d,1.6);scene.add(hemi);
 sun=new T.DirectionalLight(0xffd1a0,2.25);sun.position.set(-80,74,112);scene.add(sun);
 const reserved=[];
 courts=setupCourts(scene,reserved);
 bazaar=makeBazaar(scene,{account,stock:survival,translate:label,ui,visit,save,rest,obstacles:reserved});
 // A pre-expansion save can be inside a new counter, wall or room.
 if(saved&&(courtBlocked(vehicle.x,vehicle.z,mode==='walk'?.27:1)||bazaar.blocked(vehicle.x,vehicle.z,mode==='walk'?.27:1,mode==='walk'))){
  const p=point(closest(vehicle.x,vehicle.z).t,-6.3);
  vehicle=carState(p.x,p.z,vehicle.yaw);
 }
 world=buildWorld(scene,reserved);traffic=makeTraffic(scene);car=makeCar(scene);bus=makeBus(scene);people=pedestrians(scene);
 car.repaint(style,paint);streets=streetLife(scene,world.obstacles);shore=seaside(scene,world.obstacles);
 meadows=grass(scene,world.obstacles,matchMedia('(pointer:coarse)').matches);
 encounters=createStoryEncounters(scene,stories);cinema=director(scene);
 traveler=makeTraveler(scene);weather=makeAtmosphere(scene,matchMedia('(pointer:coarse)').matches?260:1100);
 wildlife=makeWildlife(scene);
 vfx=makeVehicleFX(scene);
 foodStalls=makeFoodStalls(scene,{point,yawAt,account,survival,label,save,note,soundFx:()=>{if(sound)audioFX.effect('stamp');}});
 resources=createSupplies(scene,point);
 for(const item of resources){
  const readyAt=loaded.supplies?.[item.id];
  if(Number.isFinite(readyAt))item.readyAt=Math.min(readyAt,Date.now()+75000);
 }
 resize();window.addEventListener('resize',resize);
 ready=true;$('nightStart').disabled=false;$('sandRun').disabled=false;$('start').disabled=false;$('explore').disabled=false;$('craftRun').disabled=false;localize();
 document.documentElement.dataset.game='ready';
 const horror=new URLSearchParams(location.search).get('horror');
 if(['run','jungle'].includes(horror)){
  night.open(horror);document.body.classList.add('nightActive');
 }
 requestAnimationFrame(render);
}catch(error){console.error(error);fail();}
