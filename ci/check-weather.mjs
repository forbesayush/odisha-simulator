import assert from 'node:assert/strict';
import {monsoon} from '../_game/monsoon.js';
const season=monsoon(),{state,select,update}=season;
const advance=(seconds,shelter=false)=>{for(let i=0;i<seconds;i++)update(1,true,shelter,false,false,()=>{});};
for(const [elapsed,sky] of [[0,'clear'],[35,'mist'],[62,'rain'],[101,'thunder'],[150,'rain'],[195,'clear'],[275,'mist'],[342,'rain'],[435,'clear']]){
 advance(elapsed-state.elapsed);
 assert.equal(state.sky,sky);
 assert.ok(state.seconds>0);
}
advance(1,true);
assert.equal(state.sky,'thunder');
for(const mode of ['clear','mist','rain','thunder']){
 select(mode,true);advance(1,true);
 assert.equal(state.sky,mode);
 const restored=monsoon(state);
 assert.equal(restored.state.mode,mode);
 assert.equal(restored.state.sky,mode);
 const t=state.elapsed;
 update(.2,false,true,false,false,assert.fail);
 assert.equal(state.elapsed,t);
}
select('clear');
assert.equal(state.rain,0);
assert.equal(state.flash,0);
select('thunder');let claps=0;
for(let i=0;i<5;i++)update(1,true,false,false,true,()=>claps++);
assert.equal(state.flash,0);
assert.equal(claps,1);
select('auto',true);assert.equal(state.sky,'thunder');
advance(1);assert.equal(state.sky,'clear');
console.log('Weather cycle, cyclone override, manual selection, pause, saved modes and reduced motion passed.');
