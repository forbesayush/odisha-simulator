// Run the real driving and traffic integrators without a renderer or downloads.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

registerHooks({resolve(specifier,context,next){
 const path=specifier==='three'?'three.module.js':
   specifier.startsWith('three/addons/')?specifier.slice('three/addons/'.length):null;
 if(!path)return next(specifier,context);
 return {url:new URL('../_game/vendor/'+path,import.meta.url).href,shortCircuit:true};
}});
globalThis.document={querySelector:()=>null};
globalThis.location={search:''};
const T=await import('three');
const {drive,carState,vehicleSpecs,busMotion}=await import('../_game/driving.js');
const {wallet,repair,buy}=await import('../_game/bazaar.js');
const {length,busStops,point,yawAt}=await import('../_game/world.js');
const {makeTraffic}=await import('../_game/traffic.js');

const dt=1/90;
for(const [key,spec] of Object.entries(vehicleSpecs)){
 function straight(damage,wall=Infinity){
  const car=carState(0,0,0);
  car.damage=damage;
  const gas={up:true,down:false,steer:0,brake:false,rain:0};
  for(let i=0;i<900;i++){
   drive(car,gas,dt,true,(_,z)=>z>=wall,spec);
   if(car.impact)break;
  }
  return car;
 }
 const crash=straight(0,60);
 assert.ok(crash.impact>5&&crash.z<60,key+' must stop at the wall');
 const account=wallet({damage:{[key]:25},cash:70});
 const damaged=straight(account.damage[key]).speed;
 assert.ok(repair(account,key));
 assert.equal(account.cash,20);
 assert.equal(account.damage[key],0);
 assert.ok(straight(account.damage[key]).speed>damaged);
 assert.equal(repair(account,key),false);
 assert.equal(account.cash,20);
}
const broke=wallet({cash:1,damage:{car:100}});
assert.equal(repair(broke,'car'),false);
assert.equal(buy(broke,{meals:0},'meals',35),false);
assert.equal(broke.cash,1);

const traffic=makeTraffic(new T.Scene());
const stops=busStops.map(t=>t*length);
const player=new T.Vector3(2000,0,2000);
let state={distance:length*.073,stopIndex:0,dwell:0,speed:0};
const bus={root:new T.Group(),get progress(){return state.distance/length},get speed(){return state.speed}};
const visited=new Set(),stopped=new Set(),resumed=new Set();
for(let i=0;i<30*650;i++){
 bus.root.position.copy(point(bus.progress,state.dwell>0?-5.5:-3.05));
 bus.root.rotation.y=yawAt(bus.progress);
 const queued=traffic.update(3*dt,player,bus,false);
 for(let j=0;j<3;j++)state=busMotion(state.distance,state.stopIndex,state.dwell,dt,stops,length,state.speed,queued);
 if(state.dwell)visited.add(state.distance);
 for(const car of traffic.cars){
  assert.ok(car.speed>=0&&car.speed<=car.limit);
  if(car.speed<.02)stopped.add(car);
  if(stopped.has(car)&&car.speed>3)resumed.add(car);
 }
}
assert.deepEqual([...visited],stops);
assert.equal(resumed.size,20);
console.log('Passed vehicle impacts, repairs and a 650-second traffic simulation with all bus stops.');

{
const {monsoon}=await import('../_game/monsoon.js');
const cycle=monsoon(null);
const visited=new Set();
let claps=0;
for(let i=0;i<3050;i++){
 cycle.update(.1,true,false,false,false,()=>claps++);
 visited.add(cycle.state.sky);
}
assert.equal(visited.size,4);
assert.ok(claps>=2);
const state=cycle.state;
state.mode='thunder';
for(let i=0;i<160;i++)cycle.update(.1,true,false,true,false,()=>assert.fail('Indoor thunder'));
assert.equal(state.flash,0);
const elapsed=state.elapsed;
cycle.update(8,false,false,false,false,()=>assert.fail('Paused thunder'));
assert.equal(state.elapsed,elapsed);
for(let i=0;i<160;i++){
 cycle.update(.1,true,false,false,true,()=>claps++);
 assert.equal(state.flash,0);
}
state.mode='clear';
for(let i=0;i<40;i++)cycle.update(.1,true,false,false,false,()=>{});
assert.ok(state.wet>.4&&state.rain<.1);
cycle.update(.1,true,true,false,false,()=>{});
assert.equal(state.sky,'thunder');
assert.equal(monsoon({mode:'invalid',elapsed:-4}).state.elapsed,0);
console.log('Passed dynamic weather, pause, shelter, reduced lightning and residual wetness.');
}
