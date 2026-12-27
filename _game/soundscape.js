import {wire,channel,levels,sample} from './mix.js';
const clamp01=v=>Math.min(1,Math.max(0,v));
const clips=new Map(),beds={};
let context,voice,last=0,lastBell=-5,lastStep=-1,language='en',mode='classic';
let output,lines={},speaker=null,rumble,thunderClip,noise,place='',enabled=false;
const activeClaps=new Set();
const field=key=>fetch('./assets/field/'+key+'.ogg').then(r=>{
 if(!r.ok)throw Error(key);return r.arrayBuffer();
}).then(b=>context.decodeAudioData(b));
function master(){
 output.gain.cancelScheduledValues(context.currentTime);
 output.gain.setTargetAtTime(enabled&&!document.hidden?1:0,context.currentTime,.025);
}
export function configure(next,lang){
 stopVoice();mode=next;language=lang;place='';
}
export function setEnabled(next){
 if(!context)return;enabled=next;master();
 if(!enabled){
  stopVoice();for(const a of activeClaps)a.stop();
 }
}
export function connect(ac){
 if(context)return;
 context=ac;output=ac.createGain();output.gain.value=0;wire(ac,output);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function bed(key,hz){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=hz;gain.gain.value=0;
  src.connect(filter).connect(gain).connect(channel("ambience"));src.start();beds[key]={gain:gain.gain,recorded:false};
  if(key==='wind')return;
  field(key).then(b=>{
   const clip=ac.createBufferSource();clip.buffer=b;clip.loop=true;
   clip.connect(gain);clip.start();src.stop();beds[key].recorded=true;
   document.documentElement.dataset[key]='field';
  }).catch(()=>{});
 }
 bed('rain',3900);bed('surf',610);bed('crowd',300);bed('wind',182);
 field('thunder').then(b=>{thunderClip=b;document.documentElement.dataset.thunder='field';}).catch(()=>{});
 fetch('./assets/voices/lines.json').then(r=>r.json()).then(d=>{lines=d;}).catch(()=>{});

 document.addEventListener('visibilitychange',()=>{
  master();if(document.hidden){stopVoice();for(const a of activeClaps)a.stop();}
 });
}
export function thunder(delay){
 if(!context||!enabled||document.hidden)return;
 const a=context,src=a.createBufferSource(),eq=a.createBiquadFilter(),gain=a.createGain();
 const t=a.currentTime+delay;
 src.buffer=thunderClip||noise;src.playbackRate.value=.86+Math.random()*.16;
 eq.type='lowpass';eq.frequency.value=thunderClip?2350:135;
 gain.gain.setValueAtTime(.001,t);
 gain.gain.exponentialRampToValueAtTime(thunderClip?.9:.68,t+.13);
 gain.gain.exponentialRampToValueAtTime(.001,t+(thunderClip?8:2.5));
 src.connect(eq).connect(gain).connect(channel('ambience'));activeClaps.add(src);
 src.onended=()=>activeClaps.delete(src);src.start(t);
 document.documentElement.dataset.clap='scheduled';
}
export function effect(id){
 if(!enabled||!context||document.hidden)return;
 const key=({crash:'impact',tick:'menu',stamp:'pick'})[id]||id;
 sample(key,key==='menu'?.105:key==='impact'?.83:.56,key==='menu'?1.52:1);
}
let generation=0,waiting=false,timer=0,rate=1;
const status=document.documentElement.dataset;
export const speaking=()=>!!(waiting||voice||speaker);
export const pace=v=>{rate=Math.max(.75,Math.min(1.35,Number(v)||1));};
export function stopVoice(){
 generation++;clearTimeout(timer);waiting=false;
 if(speaker){speaker=null;window.speechSynthesis?.cancel();}
 if(voice){const old=voice;voice=null;old.stop();}
 delete status.voice;
 status.narration='idle';
}
function loadLine(key){
 if(clips.has(key))return clips.get(key);
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),7000);
 const p=fetch('./assets/voices/'+key+'.wav',{signal:controller.signal}).then(r=>{
  if(!r.ok)throw Error(key);return r.arrayBuffer();
 }).then(data=>context.decodeAudioData(data)).then(buffer=>{
  if(!buffer.duration)throw Error('Empty voice');
  return buffer;
 }).catch(err=>{if(clips.get(key)===p)clips.delete(key);throw err;}).finally(()=>clearTimeout(timeout));
 clips.set(key,p);
 if(clips.size>8)clips.delete(clips.keys().next().value);
 return p;
}
export function preload(key){
 if(context&&enabled&&mode!=='field'&&key&&!document.hidden)loadLine(key).catch(()=>{});
}
export async function say(key,force=false,dialogue=null,voiceLanguage=language,deviceOnly=false){
 if(!context||!key||!enabled||document.hidden||mode==='field'||!levels.master||!levels.dialogue)return;
 if(!force&&(speaking()||context.currentTime-last<9))return;
 stopVoice();const gen=generation;
 const valid=()=>gen===generation&&enabled&&!document.hidden;
 last=context.currentTime;waiting=true;status.narration='loading';
 const finish=(state='ended')=>{
  if(gen!==generation)return;
  clearTimeout(timer);waiting=false;voice=speaker=null;
  status.narration=state;
 };
 const file=async()=>{
  if(!valid())return;
  try{
   const buffer=await loadLine(key);
   if(!valid())return;
   if(context.state!=='running'){finish('blocked');return;}
   const src=context.createBufferSource(),gain=context.createGain();
   src.buffer=buffer;src.playbackRate.value=rate;gain.gain.value=.94;
   src.connect(gain).connect(channel('dialogue'));
   src.onended=()=>{src.disconnect();gain.disconnect();if(src===voice)finish();};
   src.start();voice=src;waiting=false;
   status.voice=key;status.narration='playing';
  }catch{
   if(!valid())return;
   if(mode!=='device'&&local(false))return;
   finish('retry');
  }
 };
 function local(fallback){
  let u;
  try{
   const service=window.speechSynthesis;
   if(!service||!window.SpeechSynthesisUtterance)return false;
   const voices=service.getVoices().filter(v=>v.localService&&!/espeak|festival|flite/i.test(v.name));
   const order=dialogue?[voiceLanguage]:language==='hi'?['hi','or']:['or','hi'];
   for(const code of order){
    const selected=voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===code);
    const line=dialogue?.[code]||lines[key]?.[code==='or'?0:1];
    if(!selected||!line)continue;
    u=new SpeechSynthesisUtterance(line);
    u.voice=selected;u.lang=selected.lang;u.volume=levels.dialogue*levels.master/10000;u.rate=.97*rate;
    const fail=()=>{
     if(!valid()||speaker!==u)return;
     clearTimeout(timer);speaker=null;service.cancel();
     if(fallback){waiting=true;file();}else finish('retry');
    };
    u.onstart=()=>{
     if(!valid()||speaker!==u)return;
     clearTimeout(timer);waiting=false;status.voice=key;status.narration='playing';
     timer=setTimeout(fail,Math.max(14000,line.length*180/rate));
    };
    u.onerror=fail;
    u.onend=()=>{if(speaker===u){if(waiting)fail();else finish();}};
    speaker=u;timer=setTimeout(fail,1700);service.speak(u);return true;
   }
  }catch{clearTimeout(timer);speaker=null;}
  return false;
 }
 if(context.state!=='running'){
  try{
   await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(reject,1500))]);
  }catch{if(valid())finish('blocked');return;}
  if(!valid())return;
 }
 if(deviceOnly){if(!local(false))finish('subtitles');return;}
 if(mode==='device'&&local(true))return;
 return file();
}
export function ambient(active,where,storm,walk,speed,onSand,blink,nearBus,news=false){
 if(!context)return;
 const t=context.currentTime;
 const market=where.x< -315&&where.z< -210||where.z< -238&&where.x>0&&where.x<180||Math.abs(where.x-50)<70&&Math.abs(where.z-92)<60;
 const waves=Math.max(clamp01((where.x-468)/68),where.x>0?clamp01((where.z-325)/78):0);
 const volumes={rain:storm*(beds.rain.recorded?.59:.092),surf:waves*(beds.surf.recorded?.57:.2)*(1+.22*Math.sin(t*.91)),wind:storm*.34,crowd:beds.crowd.recorded&&(market||nearBus)?.27:0};
 for(const [key,b] of Object.entries(beds))b.gain.setTargetAtTime(active?volumes[key]*(news?.16:speaking()?.4:1):0,t,.31);
 if(!active)return;
 if(blink&&t-lastBell>.53){lastBell=t;effect('tick');}
 if(walk&&speed>1&&t-lastStep>Math.max(.23,.52-speed*.034)){lastStep=t;sample(onSand?'sand':storm>.18?'splash':'step',.27,.9+Math.random()*.2,Math.sin(t*7)*.1);}
 const key=nearBus?'bus':waves>.39?'coast':where.z>335?'lake':where.x< -315&&where.z< -210?'market':where.z< -238&&where.x>0&&where.x<180?'cloth':where.x>300&&where.z<0?'temple':market?'craft':'';
 if(!news&&key!==place){
  if(!key)place='';
  else if(speed<10&&t-last>12&&!speaking()){place=key;say(key);}
 }
}
