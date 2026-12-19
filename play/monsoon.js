// Progress in simulation seconds, separate from the clock and cutscenes.
export const seasons=['auto','clear','mist','rain','thunder'];
export function monsoon(saved){
 const level=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
 const state={mode:seasons.includes(saved?.mode)?saved.mode:'auto',
  elapsed:Number.isFinite(saved?.elapsed)?Math.max(0,saved.elapsed):0,wet:level(saved?.wet),rain:level(saved?.rain),cloud:level(saved?.cloud),mist:level(saved?.mist),flash:0,wind:0,sky:'clear'};
 let until=4,previous=false;
 const strong=[[35,'clear'],[62,'mist'],[101,'rain'],[150,'thunder'],[195,'rain'],[240,'clear']];
 const mild=[[35,'clear'],[62,'mist'],[195,'rain'],[240,'clear']];
 function resolve(shelter){
  const cycle=state.elapsed%240;
  const phases=Math.floor(state.elapsed/240)%2===0?strong:mild;
  const index=phases.findIndex(([end])=>cycle<end);
  const [end,sky]=phases[index];
  state.next=phases[index+1]?.[1]||'mist';
  state.seconds=Math.ceil((end===240?275:end)-cycle);
  state.sky=state.mode==='auto'?(shelter?'thunder':sky):state.mode;
 }
 // Apply a deliberate change even when the journal pauses gameplay. Do not
 // advance the survival clock, the forecast or the thunder timer in preview.
 function select(mode,shelter=false){
  if(!seasons.includes(mode))return;
  state.mode=mode;resolve(shelter);
  const thunder=state.sky==='thunder',rain=state.sky==='rain',mist=state.sky==='mist';
  state.cloud=thunder?1:rain?.76:mist?.48:.08;
  state.rain=thunder?.96:rain?.57:0;
  state.mist=mist?.92:state.rain*.42;
  state.wind=.16+.7*state.cloud;
  if(state.rain)state.wet=Math.max(state.wet,state.rain*.75);
  state.flash=0;until=3;previous=false;
 }
 resolve(false);
 function update(dt,active,shelter,indoor,reduce,clap){
  if(reduce||indoor)state.flash=0;
  if(!active)return;
  state.elapsed+=dt;
  resolve(shelter);
  const e=state.elapsed,sky=state.sky;
  const lightning=sky==='thunder',raining=lightning||sky==='rain';
  const approach=(v,target,k)=>target+(v-target)*Math.exp(-k*dt);
  state.cloud=approach(state.cloud,lightning?1:raining?.76:sky==='mist'?.48:.08,.56);
  state.rain=approach(state.rain,raining?(lightning?.96:.57)+.04*Math.sin(e*.9):0,.78);
  state.wet=approach(state.wet,state.rain,state.rain>state.wet?.58:.067);
  state.mist=approach(state.mist,sky==='mist'?.92:state.rain*.42,.42);
  state.wind=(.16+.7*state.cloud)*(.81+.19*Math.sin(e*1.8));
  state.flash*=Math.exp(-dt*6);
  if(!lightning||indoor){until=3;state.flash=0;previous=false;return;}
  if(!previous){until=3;previous=true;}
  until-=dt;
  if(until<=0){
   until=10+Math.random()*15;
   if(!reduce)state.flash=.88;
   clap(.58+Math.random()*2.35);
  }
 }
 return {state,update,select};
}
