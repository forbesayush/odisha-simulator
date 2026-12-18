const clips=new Map(),beds={};
let context,voice,last=0,lastBell=-5,lastStep=-1,language='en',mode='device';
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
 context=ac;output=ac.createGain();output.gain.value=0;output.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function bed(key,hz){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=hz;gain.gain.value=0;
  src.connect(filter).connect(gain).connect(output);src.start();beds[key]={gain:gain.gain,recorded:false};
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
 window.speechSynthesis?.getVoices();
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
 src.connect(eq).connect(gain).connect(output);activeClaps.add(src);
 src.onended=()=>activeClaps.delete(src);src.start(t);
 document.documentElement.dataset.clap='scheduled';
}
function step(grit){
 const a=context,src=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;
 src.buffer=noise;filter.type='lowpass';filter.frequency.value=grit?1100:390;
 g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+(grit?.26:.14));
 src.connect(filter).connect(g).connect(output);src.start(t,Math.random()*1.8,.28);
}
function tone(hz,end,duration,volume,type='sine',delay=0){
 if(!context)return;
 const a=context,osc=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(g).connect(output);osc.start(t);osc.stop(t+duration+.01);
}
export function effect(id){
 if(!context)return;
 if(id==='horn'){tone(382,380,.4,.1,'square');tone(485,482,.45,.085,'triangle');}
 if(id==='crash'){tone(150,34,.42,.19,'sawtooth');tone(78,22,.45,.24);}
 if(id==='stamp'){tone(610,610,.23,.12);tone(918,918,.36,.12,'sine',.1);}
 if(id==='tick')tone(1080,235,.07,.042);
}
let generation=0;
export function stopVoice(){
 generation++;if(speaker){window.speechSynthesis?.cancel();speaker=null;}
 if(voice){voice.stop();voice=null;}
}
export async function say(key,force=false,dialogue=null){
 if(!enabled||document.hidden||mode==='field')return;
 if(!context||!key||(!force&&(voice||speaker||context.currentTime-last<9)))return;
 stopVoice();const gen=generation;
 last=context.currentTime;
 if(mode==='device'){
  const service=window.speechSynthesis;if(!service)return;
  const voices=service.getVoices().filter(v=>v.localService&&!/espeak|festival|flite/i.test(v.name));
  const order=language==='hi'?['hi','or']:['or','hi'];
  for(const code of order){
   const selected=voices.find(v=>v.lang.split(/[-_]/)[0]===code);
   const line=dialogue?.[code]||lines[key]?.[code==='or'?0:1];
   if(!selected||!line)continue;
   const u=new SpeechSynthesisUtterance(line);
   u.voice=selected;u.lang=selected.lang;u.volume=.73;u.rate=.97;
   u.onend=u.onerror=()=>{if(speaker===u)speaker=null;};
   speaker=u;service.speak(u);break;
  }
  return;
 }
 try{
  if(!clips.has(key))clips.set(key,fetch('./assets/voices/'+key+'.wav').then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)));
  const buffer=await clips.get(key);if(gen!==generation)return;
  const source=context.createBufferSource();source.buffer=buffer;voice=source;
  const g=context.createGain();g.gain.value=.46;source.connect(g).connect(output);
  source.onended=()=>{if(voice===source)voice=null;};
  source.start();document.documentElement.dataset.voice=key;
 }catch{clips.delete(key);}
}
export function ambient(active,where,storm,walk,speed,onSand,blink,nearBus,news=false){
 if(!context)return;
 const t=context.currentTime;
 const market=where.x< -315&&where.z< -210||where.z< -238&&where.x>0&&where.x<180||Math.abs(where.x-50)<70&&Math.abs(where.z-92)<60;
 const waves=Math.min(1,Math.max(0,(where.x-468)/73));
 const volumes={rain:storm*(beds.rain.recorded?.59:.092),surf:waves*(beds.surf.recorded?.57:.2)*(1+.22*Math.sin(t*.91)),wind:storm*.34,crowd:beds.crowd.recorded&&(market||nearBus)?.27:0};
 for(const [key,b] of Object.entries(beds))b.gain.setTargetAtTime(active?volumes[key]*(news?.28:1):0,t,.31);
 if(!active)return;
 if(blink&&t-lastBell>.53){lastBell=t;effect('tick');}
 if(walk&&speed>1&&t-lastStep>Math.max(.23,.52-speed*.034)){lastStep=t;step(onSand);}
 const key=nearBus?'bus':waves>.39?'coast':where.z>335?'lake':where.x< -315&&where.z< -210?'market':where.z< -238&&where.x>0&&where.x<180?'cloth':where.x>300&&where.z<0?'temple':market?'craft':'';
 if(!news&&key!==place){
  if(key&&speed<10&&t-last>12)say(key);
  place=key;
 }
}
