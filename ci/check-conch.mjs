import assert from 'node:assert/strict';
import {record,spawn,goal,targets,action,puzzle,tool,point,tick,finish,protectedAt,nearby} from '../_game/conch.js';
const data=record(),account={cash:250};
const go=(p,id)=>{const [,x,z]=point(id);Object.assign(p,{x,z});assert.equal(nearby(p)?.[0],id);return action(p);};
const frames=(p,n,x=0,z=0,run=false,sneak=false)=>{for(let i=0;i<n;i++)tick(p,1/60,{x,z,run,sneak});};
const tune=p=>{
 assert.equal(go(p,'radio'),'radio');assert.equal(puzzle(p,2),'static');
 for(let i=0;i<3;i++)puzzle(p,3);assert.equal(puzzle(p,2),'signal');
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
 assert.equal(goal(p)[0],'gate');
 if(mode){
  for(const k of ['note1','note2','note3'])go(p,k);
  go(p,'rescue');assert.ok(p.r.rescue);
 }
 Object.assign(p,{x:0,z:4,grace:0});p.shadow={x:0,z:4.1};
 frames(p,600);assert.equal(p.fear,0);assert.ok(p.ward);assert.equal(p.status,'play');
 assert.equal(go(p,'gate'),'won');assert.equal(finish(data,account),[350,100,0][mode]);assert.equal(finish(data,account),0);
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
