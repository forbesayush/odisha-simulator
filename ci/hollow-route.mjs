import {logs,jump,start,advance,savePoint,tasks,barricades,near,flare} from '../_game/hollow-route.js';
import assert from 'node:assert/strict';
for(const fps of [30,60,120]){
 const p=start();let completed=0;
 for(let n=0;n<fps*600;n++){
  const [d,x]=tasks[p.step];
  const block=barricades.find(o=>o.d>p.d-1.2&&o.d-p.d<12);
  const target=block?-block.side*1.55:d-p.d<12?x:0;
  if(p.chase>=0&&p.gap<7)flare(p);
  const result=advance(p,1/fps,Math.abs(p.x-target)<.23?0:Math.sign(target-p.x),1,p.chase>=0||p.breath>86,false);
  assert.notEqual(result,'caught','Lost at '+p.d);
  if(p.d===d&&near(p)){
   completed++;if(p.step===6)break;
   savePoint(p);
  }
 }
 assert.equal(completed,7);
 assert.equal(p.d,2400);
 console.log('FINISH',fps,p.d,Math.floor(p.t));
}
const p=start(1);
p.d=282;
for(let i=0;i<600;i++)if(advance(p,1/60,0,0,false,false)==='caught')break;
assert.ok(p.gap<1.35);assert.equal(start(1).d,160);assert.equal(start().d,0);

const finish=start(6);
finish.d=2399.99;assert.equal(near(finish),false);
finish.d=2400;assert.equal(near(finish),true);

for(const fps of [30,60,120]){
 const p=start();p.jungle=true;let jumps=0;
 for(let n=0;n<fps*450;n++){
  const [end,x]=tasks[p.step];
  const b=barricades.find(o=>o.d>p.d-1.4&&o.d-p.d<11);
  const target=b?-b.side*1.7:end-p.d<11?x:0;
  if(logs.some(y=>y>p.d&&y-p.d<(p.speed>8?4.2:2.8))&&jump(p))jumps++;
  if(p.chase>=0&&p.gap<8)flare(p);
  assert.notEqual(advance(p,1/fps,Math.abs(p.x-target)<.24?0:Math.sign(target-p.x),1,p.chase>=0,false),'caught','Caught at '+p.d);
  if(p.d===end&&near(p)){if(p.step===6)break;savePoint(p);}
 }
 assert.equal(p.d,2400,'Jungle stopped at '+p.d);assert.equal(jumps,logs.length);
 console.log('JUNGLE',p.d,fps,jumps,Math.floor(p.t));
}

for(const walk of [false,true]){
 const q=start(2);q.d=654;q.walk=walk;
 for(let j=0;j<160;j++)advance(q,1/60,0,1,false,false);
 assert.equal(q.alert,!walk);
}

import {nightCamera,relative,orbit} from '../_game/night-camera.js';
const lens=nightCamera();
const ev={code:'KeyJ',preventDefault(){},stopImmediatePropagation(){}};
lens.key(ev);
for(let i=0;i<360;i++)lens.update(1/60);
assert.ok(lens.update(0).yaw>Math.PI*4);
lens.reset();
assert.equal(lens.update(0).yaw,0);
assert.ok(Math.abs(relative(0,-1,Math.PI/2).x+1)<.001);
const camera={position:{set(){}},lookAt(){}};
for(let i=0;i<360;i++){
 const yaw=i*Math.PI/180;
 const back=orbit(camera,0,0,{yaw,zoom:1,pitch:0},4,.4,(x,z)=>Math.hypot(x,z)>2);
 assert.ok(back>1.7&&back<=2);
}
console.log('Camera sweep, wall clearance, reset and relative movement passed');

import {blocked,lodgeStart,moveLodge,useLodge,within,exits,pulse} from '../_game/lodge.js';
for(const fps of [30,60,120])for(const door of [0,1,2])for(const wrong of [0,1,2]){
 const q=lodgeStart(()=>(door+.25)/3);
 const step=(x,z,sprint=true)=>{
  const event=moveLodge(q,1/fps,{x,z},sprint,false);
  assert.notEqual(event,'caught');
 };
 function walk(x,z){
  for(let i=0;i<fps*8;i++){
   const a=x-q.x,b=z-q.z;
   if(Math.hypot(a,b)<.14)return;
   step(Math.sign(a)*Number(Math.abs(a)>.09),Math.sign(b)*Number(Math.abs(b)>.09));
  }
  assert.fail('blocked '+JSON.stringify({x,z,q}));
 }
 assert.equal(within(q),-1);
 walk(-1,1.3);assert.equal(useLodge(q),'desk');
 walk(0,1.3);walk(0,-8);walk(6,-8);walk(6,-9.35);
 assert.equal(useLodge(q),'early');q.minute=q.time;assert.equal(useLodge(q),'transfer');
 walk(6,-8);walk(-6,-8);walk(-6,-9.35);assert.equal(useLodge(q),'fuse');
 walk(-6,-8);walk(0,-8);walk(0,-16.6);walk(1.45,-16.6);
 assert.equal(useLodge(q),'blackout');assert.equal(pulse(q),false);
 walk(0,-16.6);walk(0,-30);
 if(wrong!==door){walk(exits[wrong],-35);assert.equal(useLodge(q),'wrong');}
 walk(exits[door],-35);assert.equal(useLodge(q),'safe');
}
const idle=lodgeStart();idle.stage=4;idle.z=-16;
for(let i=0;i<3;i++){
 assert.ok(pulse(idle));assert.ok(!pulse(idle));
 for(let j=0;j<95;j++)moveLodge(idle,1/60,{x:0,z:0},false,false);
}
assert.ok(!pulse(idle));
assert.ok(Array.from({length:180},()=>moveLodge(idle,1/60,{x:0,z:0},false,false)).includes('caught'));
console.log('Lodge: 27 walks with correct and wrong doors, finite light, chase and capture passed');

let positions=0;
for(let x=-.2;x<2.45;x+=.04)for(let z=-17.5;z< -15.2;z+=.03){
 const q=Object.assign(lodgeStart(),{x,z,stage:3});
 if(blocked(q,x,z)||useLodge(q)!=='blackout')continue;
 positions++;
 assert.ok(!blocked(q,x,z),'Closing barrier trapped player at '+x+','+z);
}
assert.ok(positions>3400);
console.log('Breaker activation positions clear:',positions);

import {nearby} from '../_game/lodge.js';
for(const fps of [30,60,120]){
 const make=(x,z)=>Object.assign(lodgeStart(),{stage:4,x,z,gx:0,gz:-31,door:2});
 const wait=(q,seconds)=>{
  for(let i=0;i<seconds*fps;i++){
   if(moveLodge(q,1/fps,{x:0,z:0},false,false)==='caught')return true;
  }
  return false;
 };
 const door=make(0,-35);
 let caught=false;
 for(let i=0;i<20&&!caught;i++){
  assert.equal(useLodge(door),'wrong');
  caught=wait(door,1);
 }
 assert.ok(caught,'Repeated E must never refresh grace');
 for(const s of [-1,1]){
  const q=make(s*1.85,-22);q.gz=-15;
  assert.equal(nearby(q),'hide');assert.equal(useLodge(q),'hidden');
  assert.ok(!q.lit&&!pulse(q));assert.equal(wait(q,3.8),false);
  assert.equal(useLodge(q),'left');assert.equal(nearby(q),'unsafe');
  assert.equal(useLodge(q),undefined);
  const held=make(s*2,-22);held.gz=-10;
  useLodge(held);assert.ok(wait(held,7),'Hiding forever must not be safe');
  const seen=make(s*2,-22);seen.gz=-22;
  assert.equal(useLodge(seen),'seen');
  assert.ok(pulse(seen));assert.equal(useLodge(seen),'hidden');
 }
 const quiet=make(0,-20);quiet.gz=-9;quiet.lit=false;
 wait(quiet,.1);assert.equal(quiet.alert,0);
 moveLodge(quiet,1/fps,{x:0,z:-1},true,false);assert.ok(quiet.alert>0);
 const nurse=Object.assign(lodgeStart(),{stage:3,x:-6,z:-15});
 assert.equal(useLodge(nurse),'journal');assert.ok(!nurse.sent);
 nurse.x=-1.8;nurse.z=-16.4;assert.equal(useLodge(nurse),'sent');
 assert.equal(useLodge(nurse),undefined);assert.equal(nurse.stage,3);
}
console.log('Wrong-door spam, search, noise, cupboard memory, hide timeout and rescue passed');
