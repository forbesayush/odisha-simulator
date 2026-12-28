import {channel,sample} from './mix.js';
export function dread(api){
 let ctx,bus,drone,echo,wind,seen,pulse=0,cry=0,step=0,was=false,last=-1;
 let wasMoving=false,echoSteps=0,footTime=0;
 const nodes=[];
 // Real surf and rainfall from the credited field library. Keep decoded
 // buffers between pauses but never restart a loop from a stale promise.
 const decoded=new Map(),beds=new Map();
 let generation=0;
 let nextCall=0,variant=0,shout,entryUntil=0;
 function clip(name){
   const url=['rain','surf'].includes(name)?'./assets/field/'+name+'.ogg':'./assets/hollow/'+name+'.mp3';
   if(!decoded.has(name))decoded.set(name,fetch(url).then(r=>{
    if(!r.ok)throw Error(name);
    return r.arrayBuffer();
   }).then(bytes=>ctx.decodeAudioData(bytes)));
   return decoded.get(name);
 }
 async function call(side,token,entry=false){
  const name=variant++%2?'wail':'cry';
  try{
   const buffer=await clip(name);
   if(token!==generation||!bus||!api.audio()||document.hidden)return;
   if(!entry&&(api.speaking?.()||ctx.currentTime<entryUntil))return;
   const source=ctx.createBufferSource(),pan=ctx.createStereoPanner(),volume=ctx.createGain();
   source.buffer=buffer;pan.pan.value=side;volume.gain.value=.62;
   source.connect(volume).connect(pan).connect(bus);
   if(shout)shout.source.stop();
   if(entry){
    source.playbackRate.value=name==='cry'?.9:1.035;
    pan.connect(bus.delaySend);
    entryUntil=ctx.currentTime+buffer.duration/source.playbackRate.value;
   }
   shout={source,volume,entry};
   source.onended=()=>{
    if(shout?.source===source)shout=null;
    source.disconnect();volume.disconnect();pan.disconnect();
   };
   source.start();
  }catch{decoded.delete(name);}
 }
 async function bed(name,token){
  try{
   const buffer=await clip(name);
   if(token!==generation||!bus)return;
   const source=ctx.createBufferSource(),volume=ctx.createGain();
   source.buffer=buffer;source.loop=true;volume.gain.value=0;
   source.connect(volume).connect(channel(name==='pursuit'?'music':'ambience'));
   source.onended=()=>{source.disconnect();volume.disconnect();};
   source.start(0,ctx.currentTime%buffer.duration);
   beds.set(name,{source,volume});
  }catch{decoded.delete(name);}
 }
 function prepareDoor(){
  if(!bus)return;
  for(const key of ['cry','wail'])if(!decoded.has(key))clip(key).catch(()=>{});
 }
 function doorway(x){
  if(!bus||!api.audio()||document.hidden)return;
  if(ctx.currentTime<entryUntil)return false;
  // Reserve the cue while its buffer loads. Safe zones mute ordinary chase cries.
  entryUntil=ctx.currentTime+1.5;
  call(x<0?.48:x>0?-.48:.16,generation,true);
 }
 function stop(){
  entryUntil=0;
  generation++;
  if(shout){shout.source.stop(ctx.currentTime+.1);shout=null;}
  for(const {source,volume} of beds.values()){
   volume.gain.setTargetAtTime(0,ctx.currentTime,.025);
   source.stop(ctx.currentTime+.16);
  }
  beds.clear();
  if(bus){
   const old=bus;old.gain.setTargetAtTime(0,ctx.currentTime,.025);
   nodes.splice(0).forEach(n=>n.stop(ctx.currentTime+.14));
   const send=echo;
   setTimeout(()=>{old.disconnect();old.delaySend.disconnect();send.disconnect();},190);
  }
  bus=null;was=false;wasMoving=false;echoSteps=0;
 }
 function init(ac){
  ctx=ac;bus=ctx.createGain();bus.gain.value=.66;bus.connect(channel('effects'));
  drone=ctx.createGain();drone.gain.value=.004;drone.connect(bus);
  for(const f of [46,46.61,69,93.1,138.75]){
   const osc=ctx.createOscillator();osc.frequency.value=f;osc.connect(drone);osc.start();nodes.push(osc);
  }
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
  wind=ctx.createBiquadFilter();wind.type='lowpass';wind.frequency.value=200;
  src.connect(wind).connect(drone);src.start();nodes.push(src);
  echo=ctx.createGain();echo.gain.value=.1;
  const delay=ctx.createDelay();delay.delayTime.value=.263;
  delay.connect(echo).connect(bus);echo.connect(delay);
  bus.delaySend=delay;pulse=cry=step=ctx.currentTime;
 }
 function note(f,end,vol,len,pan,delay=0,voice=false){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain(),st=ctx.createStereoPanner();
  st.pan.value=pan;o.type=voice?'triangle':'sine';
  o.frequency.setValueAtTime(f,t);
  if(voice){
   o.frequency.linearRampToValueAtTime(f*1.23,t+len*.39);
   o.frequency.linearRampToValueAtTime(f*.98,t+len*.43);
  }
  o.frequency.exponentialRampToValueAtTime(end,t+len);
  v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(vol,t+(voice?.26:.016));
  v.gain.exponentialRampToValueAtTime(.00001,t+len);
  o.connect(v).connect(st).connect(bus);st.connect(bus.delaySend);o.start(t);o.stop(t+len+.02);
  o.onended=()=>{o.disconnect();v.disconnect();st.disconnect();};
 }
 function update(danger,speed,tunnel,quiet=false,side=0,reveal,distance,air=0,indoor=false){
  const ac=api.audio();
  if(!ac||!channel('effects')||document.hidden){stop();return;}
  if(!bus){
   init(ac);nextCall=0;
   if(Number.isFinite(distance)){bed('rain',generation);bed('surf',generation);}
  }
  const hushed=quiet||api.speaking?.();
  if(shout){
   const level=shout.entry?(quiet?0:api.speaking?.()?.29:.77):hushed||danger<=0?0:.62;
   shout.volume.gain.setTargetAtTime(level,ac.currentTime,.07);
  }
  if(!hushed&&danger>0&&ac.currentTime>=nextCall){
   if(!beds.has('pursuit'))bed('pursuit',generation);
   call(side,generation);nextCall=ac.currentTime+9+Math.random()*5;
  }
  for(const [name,{volume}] of beds){
   if(name==='pursuit'){
    volume.gain.setTargetAtTime(hushed||danger<=0?0:.31+.43*danger,ac.currentTime,.36);
    continue;
   }
   const tide=distance<300||(distance>640&&distance<1050);
   const level=name==='surf'?(tide?.24:.014):(tide?.065:.16);
   volume.gain.setTargetAtTime(level*(indoor?(name==='rain'?.83:.03):tunnel?.22:1)*(quiet?.65:1),ac.currentTime,.55);
  }
  const now=ac.currentTime;
  const urgent=danger>0;
  drone.gain.setTargetAtTime(.015+danger*.026,now,.18);
  wind.frequency.setTargetAtTime(160+speed*55+Math.cos(now)*80,now,.14);
  echo.gain.setTargetAtTime(tunnel?.39:.135,now,.13);
  if(tunnel!==last){if(tunnel)sample('impact',.27,.42);last=tunnel;}
  if(reveal&&reveal!==seen&&!quiet){
   seen=reveal;
   sample('impact',.37,.44,-.36);
   note(197,51,.115,1.3,-.57,.03,true);
   note(442,207,.042,1.9,.62,.18,true);
   note(451,201,.037,1.8,-.45,.23,true);
   cry=now+5;
  }
  if(indoor&&urgent&&!indoor.stun&&indoor.t>=indoor.foot){
   sample('step',(.055+.24*danger)*(indoor.hidden?.58:1),.61+Math.random()*.08,side);
   indoor.foot=indoor.t+(indoor.alert?.42:.62);
  }
  if(indoor&&urgent&&!quiet&&now>=cry){
   sample('cloth',.28+danger*.18,.53,side);
   sample('gravel',.08+danger*.12,.46,side*.85);
   cry=now+1.15-danger*.53;
  }
  if(urgent&&now>=pulse){
   note(91,36,.25,.29,0);note(76,32,.14,.24,0,.153);
   pulse=now+.81-.41*danger;
  }
  if(!indoor&&!quiet&&((urgent&&!was)||now>=cry)){
   const pan=side||Math.sin(now*.92)*.77;
   const f=urgent?338:214;
   for(const ratio of [1,1.018,1.49,2.02])note(f*ratio,f*.41*ratio,(urgent?.04:.013)/ratio,2.7,pan,.12*ratio,true);
   cry=now+(urgent?4.8:10)+Math.random()*4;
  }
  if(!quiet&&!indoor&&wasMoving&&speed<.4){echoSteps=3;footTime=now+.23;wasMoving=false;}
  if(speed>2){wasMoving=true;echoSteps=0;}
  if(echoSteps&&now>=footTime){
   sample(tunnel===2?'splash':'step',.18+(3-echoSteps)*.09,.64,echoSteps%2?.74:-.65);
   footTime=now+.47;echoSteps--;
  }
  if(speed>1&&!air&&now>=step){
   sample(tunnel===2?'splash':tunnel||distance>640&&distance<1050?'step':distance<300?'sand':'gravel',speed<3?.085:.21,.83+Math.random()*.2,Math.sin(now*10)*.26);
   step=now+Math.min(.49,Math.max(.215,1.83/speed));
  }
  was=urgent;
 }
 return {update,stop,prepareDoor,doorway};
}
