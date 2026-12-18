const clips=new Map();
let context,voice,rain,surf,last=0,lastBell=-5,lastStep=-1;
export function connect(ac){
 if(context)return;
 context=ac;
 const buffer=ac.createBuffer(1,2*ac.sampleRate,ac.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function bed(frequency){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=frequency;gain.gain.value=0;
  src.connect(filter).connect(gain).connect(ac.destination);src.start();return gain.gain;
 }
 rain=bed(4100);surf=bed(540);
}
function tone(hz,end,duration,volume,type='sine',delay=0){
 if(!context)return;
 const a=context,osc=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(g).connect(a.destination);osc.start(t);osc.stop(t+duration+.01);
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
 generation++;if(voice){voice.stop();voice=null;}
}
export async function say(key,force=false){
 if(!context||!key||(!force&&(voice||context.currentTime-last<6)))return;
 stopVoice();const gen=generation;
 last=context.currentTime;
 try{
  if(!clips.has(key))clips.set(key,fetch('./assets/voices/'+key+'.wav').then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)));
  const buffer=await clips.get(key);if(gen!==generation)return;
  const source=context.createBufferSource();source.buffer=buffer;voice=source;
  const g=context.createGain();g.gain.value=.7;source.connect(g).connect(context.destination);
  source.onended=()=>{if(voice===source)voice=null;};
  source.start();document.documentElement.dataset.voice=key;
 }catch{clips.delete(key);}
}
export function ambient(active,where,storm,walk,speed,onSand,blink,nearBus){
 if(!context)return;
 const t=context.currentTime;
 rain.setTargetAtTime(active?storm*.09:0,t,.28);
 surf.setTargetAtTime(active?Math.min(1,Math.max(0,(where.x-468)/73))*(.18+.088*Math.sin(t*.91)):0,t,.34);
 if(!active)return;
 if(blink&&t-lastBell>.53){lastBell=t;effect('tick');}
 if(walk&&speed>1&&t-lastStep>Math.max(.23,.52-speed*.034)){
  lastStep=t;tone(onSand?95:155,39,.115,.062,'triangle');
 }
 if(t-last<14||voice)return;
 if(nearBus)say('bus');
 else if(where.x>488&&where.z>20)say('coast');
 else if(where.z>335)say('lake');
 else if(where.x< -315&&where.z< -210)say('market');
 else if(where.z< -238&&where.x>0)say('cloth');
 else if(where.x>300&&where.z<0)say('temple');
 else if(Math.abs(where.x-50)<70&&Math.abs(where.z-92)<60)say('craft');
}
