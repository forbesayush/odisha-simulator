// Progress in simulation seconds, separate from the clock and cutscenes.
export const seasons=['auto','clear','mist','rain','thunder'];
export function monsoon(saved){
 const level=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
 const state={mode:seasons.includes(saved?.mode)?saved.mode:'auto',
  elapsed:Number.isFinite(saved?.elapsed)?Math.max(0,saved.elapsed):0,wet:level(saved?.wet),rain:level(saved?.rain),cloud:level(saved?.cloud),mist:level(saved?.mist),flash:0,wind:0,sky:'clear'};
 let until=4,previous=false;
 function update(dt,active,shelter,indoor,reduce,clap){
  if(reduce||indoor)state.flash=0;
  if(!active)return;
  state.elapsed+=dt;
  const e=state.elapsed,cycle=e%305;
  // Alternate a coastal squall with a quieter shower on the next circuit.
  const auto=cycle<52?'clear':cycle<84?'mist':cycle<132?'rain':cycle<195&&Math.floor(e/305)%2===0?'thunder':cycle<238?'rain':'clear';
  const sky=state.sky=shelter?'thunder':state.mode==='auto'?auto:state.mode;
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
 return {state,update};
}
