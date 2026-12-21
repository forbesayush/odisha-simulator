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
