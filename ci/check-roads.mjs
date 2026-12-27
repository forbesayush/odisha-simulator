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
assert.equal(traffic.cars.length,30);
assert.equal(resumed.size,traffic.cars.length);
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
assert.equal(state.sky,'clear','A manual override stays active in the shelter chapter');
cycle.select('auto',true);
cycle.update(.1,true,true,false,false,()=>{});
assert.equal(state.sky,'thunder','Dynamic weather follows the cyclone chapter');
assert.equal(monsoon({mode:'invalid',elapsed:-4}).state.elapsed,0);
console.log('Passed dynamic weather, pause, shelter, reduced lightning and residual wetness.');
}

{
 const {walk,runSpeed,sprint}=await import('../_game/exploration.js');
 const {navigatorFor}=await import('../_game/navigation.js');
 const {stalls,transact,silk,restoreTrail,courtBlocked,sellerAt}=await import('../_game/heritage.js');
 const {surveyPaths,roadGrip}=await import('../_game/world.js');
 const player=carState(0,0,0),clear=()=>false;
 for(let i=0;i<90;i++)walk(player,{up:true,brake:true},dt,clear);
 assert.equal(player.speed,runSpeed);
 assert.ok(player.z>7);
 walk(player,{up:true},dt,()=>true);
 assert.equal(player.speed,0);
 assert.equal(sprint(player,true,3),false);
 assert.equal(sprint(player,true,5),false);
 assert.equal(sprint(player,true,25),true);
 for(const spec of Object.values(vehicleSpecs)){
  const c=carState(0,0,0);
  for(let i=0;i<120;i++)drive(c,{up:true},dt,true,clear,spec);
  const v=c.speed;
  drive(c,{},dt,true,clear,spec);assert.ok(c.speed<v);
  drive(c,{up:true,down:true},dt,true,clear,spec);assert.ok(c.braking>0);
  c.speed=-2;drive(c,{},dt,true,clear,spec);assert.equal(c.gear,-1);
  drive(c,{up:true},dt,true,clear,spec);assert.equal(c.gear,-1);
  c.speed=.17;drive(c,{brake:true,steer:1},dt,true,clear,spec);
  assert.ok(Number.isFinite(c.yaw));
  c.speed=20;c.yaw=.05;c.steer=c.turnRate=0;
  drive(c,{},dt,true,x=>x>c.x,spec);
  assert.ok(c.impact<2&&c.speed>17);
  drive(c,{},dt,true,()=>true,spec);assert.equal(c.distance,0);
  assert.equal(c.speed,0);
 }
 const plan=navigatorFor([Array.from({length:721},(_,i)=>point(i/720)),...surveyPaths.map(p=>p.samples)]);
 const money=wallet({cash:100}),stock={meals:9,bottles:0},trail=restoreTrail({index:0});
 assert.equal(restoreTrail({index:1000}).index,-1);
 assert.equal(silk(stalls[2],money,trail),false);
 assert.equal(transact(stalls[0],money,stock,trail),false);
 assert.equal(money.cash,100);
 for(const [i,s] of stalls.entries()){
  const spawn={x:s.x-2.45,z:s.z+3.58};
  assert.equal(sellerAt(spawn),s);assert.equal(courtBlocked(spawn.x,spawn.z,1),false);
  assert.ok(courtBlocked(s.x,s.z,.27));
  assert.equal(silk(s,money,trail),true);assert.equal(silk(s,money,trail),false);
  if(i){
   const r=plan(stalls[i-1],spawn);
   assert.ok(r.length>30&&r.slice(0,-1).every(p=>roadGrip(p.x,p.z)));
  }
 }
 assert.equal(money.cash,325);assert.ok(trail.finished);
 assert.ok(transact(stalls[2],money,stock,trail));
 assert.ok(!transact(stalls[2],money,stock,trail));
 assert.equal(money.cash,313);
 console.log('Passed handling, foot speed, recovery, routing, collision and silk reward checks.');
}

// Regression for the blank frame on downshifting to reverse. Old speed
// can be above .15 m/s while this integration step finishes at zero.
{
 const {finitePose}=await import('../_game/driving.js');
 const clear=()=>false;
 let transitions=0;
 for(const [name,spec] of Object.entries(vehicleSpecs)){
  for(const sign of [-1,1])for(const steer of [-1,0,1])for(const rain of [0,1]){
   for(const sand of [false,true])for(let i=1;i<=300;i++){
    const c=carState(12,20,.83);
    c.speed=sign*i/1000;
    drive(c,{up:sign<0,down:sign>0,steer,sand,rain},dt,!sand,clear,spec);
    assert.ok(finitePose(c),name+' at '+sign*i/1000);
    transitions++;
   }
  }
  const stop=(rain,sand)=>{
   const c=carState(0,0,0);c.speed=20;
   for(let k=0;k<900&&c.speed>0;k++)drive(c,{brake:true,rain,sand},dt,!sand,clear,spec);
   assert.equal(c.speed,0);return c.z;
  };
  const dry=stop(0,false),wet=stop(1,false),beach=stop(0,true);
  assert.ok(dry<wet&&dry<beach);
  const turn=carState(0,0,0);turn.speed=13;
  for(let k=0;k<70;k++)drive(turn,{steer:1},dt,true,clear,spec);
  assert.ok(turn.yaw>.2&&turn.x>0);
  if(name==='car')assert.equal(turn.bank,0);
  else assert.ok(turn.bank>0&&turn.bank<=spec.leanLimit);
  console.log(name,'braking distance dry/wet/sand',...[dry,wet,beach].map(x=>x.toFixed(2)),'turn yaw',turn.yaw.toFixed(2));
  for(let k=0;k<120;k++)drive(turn,{},dt,true,clear,spec);
  assert.ok(Math.abs(turn.bank)<.001&&Math.abs(turn.turnRate)<.001);
 }
 assert.equal(finitePose({...carState(0,0,0),yaw:NaN}),false);
 console.log('Finite position and yaw across',transitions,'low-speed direction changes');
}

{
 const {temples,walk}=await import('../_game/exploration.js');
 const {footing}=await import('../_game/court.js');
 const {courtBlocked}=await import('../_game/heritage.js');
 const {progress,tales,finishStep,stations}=await import('../_game/tales.js');
 const data=progress(null),bank={cash:0};
 assert.equal(temples.length,tales.length);
 assert.equal(new Set(temples.map(t=>t.id)).size,temples.length);
 assert.equal(new Set(tales.map(t=>t.id)).size,tales.length);
 for(const [i,t] of temples.entries()){
   const tale=tales[i];
   assert.deepEqual([...tale.order].sort(),[0,1,2]);
   assert.equal(tale.lines.length,4);
   for(const line of tale.lines)for(const lang of ['en','hi','or'])assert.ok(line[lang]?.trim());
   assert.ok(courtBlocked(t.x,t.z+4.5,.27),'Keep visitors off the altar');
   for(const [x,z] of stations){
    assert.equal(footing(t.x+x,t.z+z)?.i,i);
    for(let k=0;k<=40;k++){
     const f=k/40;
     assert.ok(!courtBlocked(t.x+x*f,t.z+9.55+(z-9.55)*f,.27),t.id+' blocked station');
    }
   }
   const p=carState(t.x,t.z+18.9,Math.PI);
   const move=(down=false)=>{
     const spot=footing(p.x,p.z);
     walk(p,{up:!down,down,relative:!!spot,hall:!!spot,stairs:spot?.stairs},1/90,(x,z)=>courtBlocked(x,z,.27));
   };
   let y=0;
   for(let k=0;k<560&&p.z>t.z+9;k++){
     move();const height=footing(p.x,p.z)?.y||0;
     assert.ok(height>=y&&height-y<.04);y=height;
   }
   assert.equal(y,1.26);assert.ok(courtBlocked(t.x,p.z,1));assert.ok(courtBlocked(t.x,t.z+1,.27));
   for(let k=0;k<500&&footing(p.x,p.z);k++)move(true);
   assert.equal(footing(p.x,p.z),null);
   for(let repeat=0;repeat<2;repeat++){data.id=tales[i].id;for(let j=0;j<3;j++)finishStep(data,bank);}
   assert.equal(bank.cash,(i+1)*150);
 }
 console.log('Verified',temples.length,'staircases, station paths, altar and car barriers and one-time rewards.');
}

await import('./check-conch.mjs');
