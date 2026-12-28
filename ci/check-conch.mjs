import assert from 'node:assert/strict';
import {halls,visitTemples,templeSolid,heightAt,ritual,pattern,record,spawn,goal,targets,action,puzzle,tool,point,tick,finish,protectedAt,nearby} from '../_game/conch.js';
const data=record(),account={cash:250};
const go=(p,id)=>{const [,x,z]=point(id);Object.assign(p,{x,z});assert.equal(nearby(p)?.[0],id);return action(p);};
const frames=(p,n,x=0,z=0,run=false,sneak=false)=>{for(let i=0;i<n;i++)tick(p,1/60,{x,z,run,sneak});};
assert.deepEqual(halls.map(h=>h.id).sort(),['durga','jagannath','lakshmi','saraswati']);
const terrace=visitTemples();
frames(terrace,248,-1);frames(terrace,200,0,1);
assert.ok(terrace.x< -14&&terrace.z<5.4);
frames(terrace,248,1);frames(terrace,265,0,-1);
assert.equal(terrace.inside,'jagannath');
for(const h of halls){
 const visitor=visitTemples();
 frames(visitor,Math.round(Math.abs(h.x)*60/3.55),Math.sign(h.x));
 frames(visitor,222,0,-1);
 assert.equal(visitor.entry,1);assert.equal(visitor.inside,h.id);
 assert.equal(heightAt(visitor.x,visitor.z),.54);
 assert.equal(action(visitor),'offering');assert.equal(visitor.status,'play');
 frames(visitor,100,0,-1);
 assert.ok(visitor.z>=-11.2&&visitor.z< -11);
 assert.ok(templeSolid(h.x+1.68,-4.1)&&templeSolid(h.x+h.half-1.05,-6.45));
 frames(visitor,225,0,1);assert.equal(visitor.inside,null);
 frames(visitor,130,0,-1);assert.equal(visitor.entry,2);
}
const locked=spawn(record(),0);locked.z=8;frames(locked,150,0,-1);
assert.equal(locked.z,6.1);assert.ok(!locked.entry);
console.log('All four temple routes, stairs, blocked doors, offerings and re-entry passed.');
const tune=(p,market=true)=>{
 assert.equal(go(p,'radio'),'radio');assert.equal(puzzle(p,2),'static');
 for(let i=0;i<3;i++)puzzle(p,3);assert.equal(puzzle(p,2),'signal');
 assert.equal(p.status,'coast');assert.equal(p.memory,null);
 if(market){p.r.reel=21;delete p.memory;Object.assign(p,spawn({run:p.r}));}
};
for(const mode of [0,1,2]){
 const p=spawn(data,mode);assert.equal(goal(p)[0],'radio');
 frames(p,60,0,-1,true);assert.ok(p.z<50&&p.breath<100);
 tune(p);assert.deepEqual(targets(p.r),['west','east']);
 const first=mode===1?'east':'west',other=first==='east'?'west':'east';
 go(p,first);assert.ok(protectedAt(p));assert.equal(goal(p)[0],other);
 const restored=spawn(record(JSON.parse(JSON.stringify(data))));
 assert.equal(restored.x,point(first)[1]);assert.equal(restored.r.difficulty,mode);
 go(p,other);assert.equal(goal(p)[0],'bell');
 go(p,'bell');assert.equal(puzzle(p,1),'note');assert.equal(puzzle(p,2),'wrong');assert.equal(p.index,0);
 for(const k of [1,3,2])puzzle(p,k);
 assert.equal(goal(p)[0],'petals');
 const old=JSON.parse(JSON.stringify(data));delete old.run.wards;
 assert.equal(record(old).run.wards,0);
 assert.equal(go(p,'petals'),'petals');
 assert.equal(ritual(p,4),'miss');assert.equal(p.index,0);
 for(const n of pattern)ritual(p,n);
 assert.equal(p.r.wards,1);
 const saved=spawn(record(JSON.parse(JSON.stringify(data))));
 assert.equal(saved.z,16.8);assert.equal(goal(saved)[0],'water');
 go(p,'water');for(const n of [1,2,3,2,1,2])ritual(p,n);
 assert.equal(p.pots[0],4);assert.equal(p.r.wards,2);
 go(p,'flame');assert.equal(ritual(p,1),'miss');
 for(let n=0;n<3;n++){if(mode)p.beat=0;ritual(p,1,mode===0);}
 assert.equal(p.r.wards,3);assert.equal(p.r.marker,'flame');
 assert.equal(goal(p)[0],'gate');
 if(mode){
  for(const k of ['note1','note2','note3'])go(p,k);
  go(p,'rescue');assert.ok(p.r.rescue);
 }
 Object.assign(p,{x:0,z:4,grace:0});p.shadow={x:0,z:4.1};
 frames(p,600);assert.equal(p.fear,0);assert.ok(p.ward);assert.equal(p.status,'play');
 frames(p,238,0,-1);assert.equal(p.inside,'jagannath');assert.equal(p.entry,1);
 assert.equal(action(p),'won');assert.equal(finish(data,account),[350,100,0][mode]);assert.equal(finish(data,account),0);
}
assert.equal(account.cash,700);assert.equal(data.awards.length,7);assert.ok(data.best.every(v=>v>0));
const b=record(),p=spawn(b);tune(p);frames(p,900);assert.equal(p.status,'caught');
const q=spawn(b);assert.equal(q.r.caught,1);assert.equal(tool(q,'pulse'),'pulse');
assert.equal(q.charge,68);assert.equal(tool(q,'lure'),'lure');assert.equal(tool(q,'lure'),'wait');
go(q,'cell1');assert.equal(q.charge,100);assert.equal(go(q,'hide2'),'hidden');
frames(q,720,1,-1);assert.equal(q.x,8);assert.equal(q.status,'play');assert.equal(action(q),'leave');
frames(q,30,0,-1,false,true);assert.ok(q.noise<.2);
assert.equal(record({run:{radio:true,items:[]}}).run,null);
const stuck=spawn(record());stuck.x=-3.7;frames(stuck,400,0,-1);assert.ok(stuck.z>45);
console.log('Conch chapter passed both lamp orders, movement, cover, capture, checkpoints, sanctuary, two endings, seven badges and one-time payouts.');

import {enterMemory,path,tile,position,unit,answer,nextStop,fields,openTile} from '../_game/return-ticket.js';
import {lines,copy} from '../_game/conch-lines.js';
const player=spawn(record(),0);tune(player,false);
for(let reel=0;reel<7;reel++){
 const old=spawn(record({run:{...player.r,reel}}));
 assert.equal(old.status,'coast');assert.equal(old.memory,null);
}
player.r.reel=7;enterMemory(player,true);
let metres=0;
for(let index=7;index<21;index++){
 const m=player.memory;
 if(!m.step)assert.equal(player.status,'reveal');
 player.status='play';
 const clone=spawn(record({run:structuredClone(player.r)}));
 assert.deepEqual(nextStop(clone),nextStop(player));
 const route=path(m.field,tile(player),m.field.spots[m.step]);
 assert.ok(route.length>1);metres+=unit*(route.length-1);
 assert.ok(copy[nextStop(player)[0]].or);
 for(const cell of route.slice(1)){
  const pt=position(cell);
  for(let j=0;j<100&&Math.hypot(pt.x-player.x,pt.z-player.z)>.05;j++){
   const dx=pt.x-player.x,dz=pt.z-player.z,d=Math.hypot(dx,dz);frames(player,1,dx/d,dz/d);
  }
  assert.equal(tile(player),cell);
 }
 let result=action(player);
 if(result==='cipher'){
  const seq=[[2,1,3],[3,1,2],[1,3,2]][m.level];
  assert.equal(answer(player,seq[1]),'miss');
  for(const k of seq)result=answer(player,k);
 }
 assert.equal(player.r.reel,index+1);
 if(player.status==='play')assert.ok(lines[result]?.hi);
}
assert.equal(player.memory,null);assert.equal(goal(player)[0],'west');assert.equal(player.r.extra,player.r.seconds);
assert.ok(metres>=700);
console.log('Walked '+metres+' m across 14 indoor tasks in '+Math.round(player.r.seconds)+' seconds, with two code puzzles and all checkpoints restored.');
for(const [level,f] of fields.entries()){
 if(!level)continue;
 const hunter=spawn(record(),1);tune(hunter,false);
 hunter.r.reel=level*7+6;
 const chase=spawn({run:hunter.r});
 for(const a of f.hides)assert.ok(path(f,tile(chase),a).length);
 const legacy={...hunter.r};delete legacy.reel;
 assert.equal(spawn(record({run:legacy})).memory,undefined);
 assert.equal(tool(chase,'lure'),'lure');frames(chase,30);assert.equal(chase.memory.hunt.at(-1),chase.memory.target);
 Object.assign(chase,position(f.hides[0]));assert.equal(action(chase),'hidden');frames(chase,900);
 assert.equal(chase.status,'play');assert.equal(action(chase),'leave');
 for(let n=0;n<3600&&chase.status==='play';n++){
  frames(chase,1);assert.ok(f.walkable(tile(chase.shadow)));
 }
 assert.equal(chase.status,'caught');assert.equal(chase.r.caught,1);
 const again=spawn({run:chase.r});assert.equal(again.memory.step,6);assert.equal(again.status,'play');
 assert.ok(openTile(again,again.x,again.z));
}
