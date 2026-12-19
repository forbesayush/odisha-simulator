// A small set of buses feeding one output limiter. All looping voices have
// a single owner so a car leaving earshot releases both its panner and gain.
export const defaults={master:82,music:44,traffic:68,ambience:70,effects:78,dialogue:90};
export const levels={...defaults};
const groups={},loops=new Map(),buffers=new Map(),pending=new Map(),failed=new Map();
let ac,main,lastUpdate=-1,previousDistance=new Map(),lastHorn=-30,lastAir=-8,lastBell=-90,theme='',trackRequest=0;
const body=document.documentElement;
const clamp=x=>Math.max(0,Math.min(1,x));
function ramp(param,value,seconds=.06){
 if(!Number.isFinite(value))return;
 param.setTargetAtTime(value,ac.currentTime,seconds);
}
export function setLevels(values){
 for(const id of Object.keys(defaults)){
  const n=values?.[id];
  if(!Number.isFinite(n))continue;
  levels[id]=Math.round(clamp(n/100)*100);
  if(groups[id])ramp(groups[id].gain,levels[id]/100,.03);
 }
}
export function wire(context,gate){
 ac=context;main=gate;
 const limiter=ac.createDynamicsCompressor();
 limiter.threshold.value=-9;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.25;
 limiter.connect(ac.destination);
 main.connect(limiter);
 for(const id of Object.keys(levels)){
  const node=groups[id]=ac.createGain();node.gain.value=levels[id]/100;
  node.connect(id==='master'?main:groups.master);
 }
}
export const channel=id=>groups[id];
async function decode(key){
 if(buffers.has(key))return buffers.get(key);
 if(pending.has(key))return pending.get(key);
 if((failed.get(key)||0)>ac.currentTime)return;
 const request=fetch('./assets/sound/'+key+'.ogg').then(r=>{
  if(!r.ok)throw Error(key);return r.arrayBuffer();
 }).then(data=>ac.decodeAudioData(data)).then(buffer=>{
  buffers.set(key,buffer);
  if(buffer.duration>25){
   const music=[...buffers].filter(([,b])=>b.duration>25);
   if(music.length>2)buffers.delete(music[0][0]);
  }
  return buffer;
 }).catch(()=>{failed.set(key,ac.currentTime+6);console.warn('Unavailable sound',key);}).finally(()=>pending.delete(key));
 pending.set(key,request);return request;
}
function source(buffer,group,pan,volume,rate,loop){
 const src=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();
 src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate;g.gain.value=volume;p.pan.value=pan;
 src.connect(p).connect(g).connect(groups[group]);
 src.onended=()=>{src.disconnect();p.disconnect();g.disconnect();};
 src.start(0,loop&&group==='traffic'?Math.random()*buffer.duration:0);
 return {src,g,p};
}
export async function sample(key,volume=1,rate=1,pan=0,group='effects'){
 if(!ac||document.hidden)return;
 const t=ac.currentTime,b=await decode(key);
 if(!b||ac.currentTime-t>.8||document.hidden)return;
 source(b,group,pan,volume,rate,false);
}
function end(id,fade=.09){
 const entry=loops.get(id);if(!entry)return;
 ramp(entry.g.gain,0,fade);entry.src.stop(ac.currentTime+fade*5);loops.delete(id);
}
function loop(id,key,group,volume,rate=1,pan=0){
 const existing=loops.get(id);
 if(!Number.isFinite(volume)||volume<.002){end(id);return;}
 if(existing?.key!==key){
  if(existing)end(id);
  if(!buffers.has(key)){decode(key);return;}
  loops.set(id,{...source(buffers.get(key),group,pan,0,rate,true),key});
 }
 const item=loops.get(id);
 ramp(item.g.gain,volume,.12);ramp(item.src.playbackRate,rate,.09);ramp(item.p.pan,pan,.09);
}
export function score(key,volume){
 if(!ac)return;
 if(key!==theme&&!(failed.get(key)>ac.currentTime)){
  theme=key;const serial=++trackRequest;
  decode(key).then(b=>{
   if(serial!==trackRequest)return;
   if(!b){theme='';return;}
   end('music',.55);
   loops.set('music',{...source(b,'music',0,0,1,true),key});
   body.dataset.score=key;
  });
 }
 if(loops.has('music'))ramp(loops.get('music').g.gain,volume,volume<.26?.06:.38);
}
export function driveMix({cars,bus,listener,camera,mode,scooterStyle,vehicle,riding,active,sand,wet,inside,hour,chapter,cinematic,speaking,menu,news,storm}){
 if(!ac||ac.currentTime-lastUpdate<.055)return;
 const now=ac.currentTime,dt=now-lastUpdate;lastUpdate=now;
 const quiet=news?.08:speaking?.16:1;
 const music=cinematic==='finale'?'finale':chapter||'home';
 score(music,quiet*(cinematic?.94:menu?.74:active?.53:.38));
 const outdoor=(active||cinematic)&&!inside&&!news;
 const night=hour<5.8||hour>18.6;
 const rural=listener.z>0||listener.x>90;
 loop('nature',night?'night':'birds','ambience',outdoor?(rural?.34:.14)*(1-storm)*quiet:0);
 if(outdoor&&now-lastBell>65&&Math.hypot(listener.x-445,listener.z+110)<72){
  sample('bell',.32,.98,.17,'ambience');lastBell=now;
 }
 const moving=active&&!inside&&!news;
 const speed=Math.abs(riding?bus.speed:vehicle.speed),road=clamp(speed/23);
 const motor=riding?'bus':mode==='scooter'&&scooterStyle==='ola'?'electric':mode;
 const rate=riding?.74+road*.54:motor==='electric'?.62+road*1.65:.55+vehicle.rpm/3500;
 const powered=moving&&(mode!=='walk'||riding);
 loop('player',motor,'effects',powered?quiet*(.22+.28*vehicle.throttle+.14*road)*(motor==='electric'?.45:1):0,rate);
 loop('surface',sand?'gravel':'road','effects',powered?road*.36*quiet:0,.62+road*.69);
 loop('spray','spray','effects',powered?road*wet*.32*quiet:0,.65+road*.56);
 if(!moving){
  for(const id of previousDistance.keys())end(id);
  previousDistance.clear();body.dataset.nearTraffic='0';return;
 }
 const incoming=new Map(),right=camera.matrixWorld.elements;
 let nearby=0;
 for(const other of [...cars,bus]){
  if(other===bus&&riding)continue;
  const q=other.root.position,dx=q.x-listener.x,dz=q.z-listener.z;
  const distance=Math.hypot(dx,dz);
  if(distance>=58)continue;
  nearby++;
  const old=previousDistance.get(other),v=other.speed||0;
  const pan=Math.max(-.94,Math.min(.94,(dx*right[0]+dz*right[2])/Math.max(3,distance)));
  const radial=old&&dt<.45?(distance-old.distance)/dt:0;
  const shift=Math.max(.86,Math.min(1.15,343/(343+radial)));
  const amount=quiet*(1-distance/58)**2/(1+(distance/17)**2);
  const engine=other===bus?'bus':other.auto?'auto':'car';
  loop(other,engine,'traffic',amount*(.26+v*.021),(.75+v*.043)*shift,pan);
  if(old&&other===bus&&old.speed>1.3&&v<=1.3&&now-lastAir>7){
   sample('air',amount*.86,1,pan,'traffic');lastAir=now;
  }
  if(old&&distance<19&&old.speed>2.5&&v<=2.5&&now-lastHorn>17){
   sample(other===bus?'coach':'toot',amount*.46,.97,pan,'traffic');lastHorn=now;
  }
  incoming.set(other,{distance,speed:v});
 }
 for(const id of previousDistance.keys())if(!incoming.has(id))end(id);
 previousDistance=incoming;
 const count=String(nearby);if(body.dataset.nearTraffic!==count)body.dataset.nearTraffic=count;
}
