import {tr} from './stories.js';
const $=id=>document.getElementById(id);
export const rideText={
 gentle:tr('Gentle throttle','धीमी रफ़्तार','ଧୀର ଗତି'),
 previous:tr('Back','पीछे','ପଛକୁ'),listen:tr('Replay line','फिर सुनें','ପୁଣି ଶୁଣନ୍ତୁ'),
 previewVoice:tr('Test dialogue','संवाद सुनें','ସଂଳାପ ଶୁଣନ୍ତୁ'),enableVoice:tr('Enable voice','आवाज़ चालू करें','ସ୍ୱର ଚାଲୁ'),
 mutedLine:tr('Subtitles only','सिर्फ़ उपशीर्षक','କେବଳ ଲେଖା'),
 loadingLine:tr('Loading voice…','संवाद लोड हो रहा है…','ସ୍ୱର ଲୋଡ୍ ହେଉଛି…'),
 voiced:tr('Playing','चल रहा है','ଚାଲୁଛି'),blocked:tr('Tap to retry','फिर कोशिश करें','ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ'),
 easy:tr('City','शहर','ସହର'),tour:tr('Touring','सफ़र','ଭ୍ରମଣ'),sport:tr('Sport','स्पोर्ट','ସ୍ପୋର୍ଟ'),
 response:tr('Steering','स्टीयरिंग','ଷ୍ଟିୟରିଂ'),zoom:tr('Chase camera','कैमरा दूरी','କ୍ୟାମେରା ଦୂରତା'),
 closeUp:tr('Close','पास','ପାଖ'),normal:tr('Normal','सामान्य','ସାଧାରଣ'),wide:tr('Wide','दूर','ଦୂର'),
 limit:tr('Limit · km/h','सीमा · km/h','ସୀମା · km/h'),noLimit:tr('Off','बंद','ବନ୍ଦ'),
 assist:tr('Wet road steering assist','गीली सड़क पर सहायता','ଓଦା ରାସ୍ତାରେ ସହାୟତା'),
 cancelTurn:tr('Auto-cancel signals','संकेत अपने आप बंद','ସଙ୍କେତ ଆପେ ବନ୍ଦ'),
 rainBeam:tr('Rain headlights','बारिश में लाइट','ବର୍ଷାରେ ଆଲୋକ'),
 telemetry:tr('Show lean and surface','झुकाव और सतह दिखाएँ','ଢଳାଣ ଓ ରାସ୍ତା ଦେଖାନ୍ତୁ'),
 clearTrip:tr('Reset trip','सफ़र रीसेट','ଯାତ୍ରା ରିସେଟ୍'),defaultRide:tr('Reset handling','ड्राइविंग रीसेट','ଚାଳନା ରିସେଟ୍'),
 rideMenu:tr('Drive','ड्राइव','ଚାଳନା'),cruise:tr('Cruise','क्रूज़','କ୍ରୁଜ୍'),
 hazards:tr('Hazards','चेतावनी बत्ती','ବିପଦ ସଙ୍କେତ'),behind:tr('Rear view','पीछे देखें','ପଛ ଦୃଶ୍ୟ'),
 sideCam:tr('Wheel camera','पहिया कैमरा','ଚକ କ୍ୟାମେରା'),
 slowCruise:tr('Reach 15 km/h to cruise','क्रूज़ के लिए 15 km/h','କ୍ରୁଜ୍ ପାଇଁ 15 km/h'),
 tripKm:tr('Trip distance','दूरी','ଦୂରତା'),topKmh:tr('Top speed','अधिकतम गति','ସର୍ବାଧିକ ଗତି'),
 avgKmh:tr('Moving average','औसत गति','ହାରାହାରି ଗତି'),rideTime:tr('Moving time','समय','ସମୟ'),
 asphalt:tr('Road','सड़क','ରାସ୍ତା'),offroad:tr('Dirt','मिट्टी','ମାଟି'),loose:tr('Sand','रेत','ବାଲି'),wetGrip:tr('Wet','गीली','ଓଦା')
};
const factory={profile:'tour',limit:0,response:100,chase:'normal',assist:true,cancelTurn:true,rainBeam:true,telemetry:true};
const profiles={easy:[.67,.83],tour:[1,1],sport:[1,1.38]};
export function ridePanel(saved,text,save,note){
 const cfg={...factory};
 for(const [k,v] of Object.entries(cfg))if(typeof v==='boolean'&&typeof saved?.[k]==='boolean')cfg[k]=saved[k];
 if(Object.hasOwn(profiles,saved?.profile))cfg.profile=saved.profile;
 if([30,50,80,100].includes(saved?.limit))cfg.limit=saved.limit;
 if(['wide','normal','close'].includes(saved?.chase))cfg.chase=saved.chase;
 if(Number.isFinite(saved?.response))cfg.response=Math.max(55,Math.min(150,saved.response));
 const stats={km:0,seconds:0,peak:0};
 for(const k in stats)if(Number.isFinite(saved?.[k]))stats[k]=Math.max(0,saved[k]);
 let cruise=0,turn=0,blinkTime=0,owner=null;
 function refresh(){
  for(const b of $('profiles').children)b.setAttribute('aria-pressed',b.dataset.profile===cfg.profile);
  for(const [k,v] of Object.entries(cfg)){
   if(k==='profile')continue;
   if(typeof v==='boolean')$(k).checked=v;else $(k).value=v;
  }
  $('responsePct').textContent=cfg.response+'%';
  const data={tripKm:stats.km.toFixed(2)+' km',topKmh:Math.round(stats.peak)+' km/h',
   avgKmh:(stats.seconds?stats.km*3600/stats.seconds:0).toFixed(1)+' km/h',
   rideTime:Math.floor(stats.seconds/60)+'m '+Math.floor(stats.seconds%60)+'s'};
  $('rideRecords').replaceChildren(...Object.entries(data).map(([k,v])=>{
   const d=document.createElement('div'),b=document.createElement('strong');
   b.textContent=v;d.append(text(k),b);return d;
  }));
 }
 function hide(){ $('rideMenu').setAttribute('aria-expanded',false);$('rideActions').hidden=true; }
 $('rideMenu').onclick=()=>{
  $('rideActions').hidden=!$('rideActions').hidden;
  $('rideMenu').setAttribute('aria-expanded',!$('rideActions').hidden);$('rideMenu').blur();
 };
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rideBar'))hide();});
 for(const b of $('profiles').children)b.onclick=()=>{cfg.profile=b.dataset.profile;refresh();save();};
 for(const [k,v] of Object.entries(cfg)){
  if(k==='profile')continue;
  $(k).oninput=()=>{
   cfg[k]=typeof v==='boolean'?$(k).checked:typeof v==='number'?Number($(k).value):$(k).value;
   $('responsePct').textContent=cfg.response+'%';cruise=0;save();
  };
 }
 $('clearTrip').onclick=()=>{Object.assign(stats,{km:0,seconds:0,peak:0});refresh();save();};
 $('defaultRide').onclick=()=>{Object.assign(cfg,factory);refresh();save();};
 function toggle(car){
  if(cruise)cruise=0;
  else if(car.speed<15/3.6)note(text('slowCruise'));
  else{owner=car;cruise=car.speed;}
 }
 function input(car,keys,race){
  if(car!==owner||keys.down||keys.brake||race||car.speed<1||car.impact>0)cruise=0;
  const [power,response]=profiles[race?'tour':cfg.profile];
  if(cruise&&!keys.up){keys.up=true;keys.cruise=cruise;}
  keys.cap=race?0:cfg.limit/3.6;
  keys.assist=cfg.assist;keys.power=power;
  keys.response=response*cfg.response/100;
 }
 function record(car,dt,signal){
  if(car.distance>0&&Math.abs(car.speed)>.1){
   stats.km+=car.distance/1000;stats.seconds+=dt;stats.peak=Math.max(stats.peak,Math.abs(car.speed)*3.6);
  }
  if(!signal||signal===2||!cfg.cancelTurn)return signal;
  blinkTime+=dt;turn-=signal*car.turnRate*dt;
  return (turn>.38&&Math.abs(car.turnRate)<.16)||blinkTime>15?0:signal;
 }
 function status(driving,car,view,indicator,beams,surface,racing=false){
  $('rideBar').hidden=!driving;
  if(!driving){cruise=0;hide();return;}
  const bits=[];
  if(indicator)bits.push(indicator===2?'◀ ▶':indicator<0?'◀':'▶');
  if(beams)bits.push('☀');
  if(cruise)bits.push('◉ '+Math.round(cruise*3.6));
  $('cruise').disabled=racing;
  if(!racing&&cfg.limit)bits.push('≤'+cfg.limit);
  if(cfg.telemetry)bits.push(text(surface),Math.round(Math.abs(car.bank)*180/Math.PI)+'°');
  $('rideStatus').textContent=bits.join(' · ');
  for(const [k,v] of Object.entries({behind:view===4,sideCam:view===5,cruise:!!cruise,hazards:indicator===2,leftSignal:indicator===-1,rightSignal:indicator===1,beam:beams})){
   $(k).setAttribute('aria-pressed',v);
  }
 }
 return {cfg,toggle,refresh,hide,input,record,status,resetSignal(){blinkTime=turn=0;},cancel(){cruise=0;hide();},settings:()=>({...cfg,...stats})};
}
