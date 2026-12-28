import {nextTo,restoreTicket,enterMemory,openTile,haunt,distract,search} from './return-ticket.js';
// Coordinates are metres along a fictional waterfront lane. Negative Z leads to safety.
export const rites=['petals','water','flame'];
export const places=[
 ['petals',-1.1,16.8],['water',1.1,12],['flame',0,7.7],
 ['radio',0,49],['west',-6,40],['east',6,31],['bell',0,21],['rescue',-6,12],['gate',0,-10.35],
 ['note1',6,51],['note2',-6,29],['note3',6,16],
 ['cell1',6,43],['cell2',-6,23],['cell3',5,8],
 ['hide1',-8,46],['hide2',8,25],['hide3',-8,17]
];
export const point=id=>places.find(a=>a[0]===id);
export const blocks=[[-3.7,45,1.45,.72],[3.9,36,1.7,.86],[-3.8,33,1.36,.83],[4,25,1.35,.8],[-3.6,17,1.4,.79],[3.8,12,1.35,.84]];
export const distance=(p,[,x,z])=>Math.hypot(p.x-x,p.z-z);
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
// The four doorways share the same coordinates with the renderer and map.
export const halls=[
 {id:'lakshmi',x:-7.65,half:3.02},
 {id:'durga',x:-14.65,half:3.45},
 {id:'saraswati',x:7.65,half:3.02},
 {id:'jagannath',x:0,half:4.23,altar:2.52}
];
const westWall=Math.min(...halls.map(h=>h.x-h.half));
const eastWall=Math.max(...halls.map(h=>h.x+h.half));
export const threshold=-4.1;
export const hallAt=(x,z)=>z<=threshold&&z>=-13.65?halls.find(h=>Math.abs(x-h.x)<h.half):undefined;
export const heightAt=(x,z)=>z>=-2.3?0:halls.some(h=>Math.abs(x-h.x)<h.half)?limit((-z-2.3)*.3,0,.54):0;
export function templeSolid(x,z,pad=.28){
 // The west terrace ends at the market wall. Slide along it without snapping
 // a player to the middle of the lane when they turn back towards town.
 if(x<westWall+pad||x>eastWall-pad||z>5.4-pad&&Math.abs(x)>9)return true;
 if(z>-2.3+pad)return false;
 const h=halls.find(a=>Math.abs(x-a.x)<a.half);
 if(!h||z< -13.48+pad)return true;
 const u=Math.abs(x-h.x);
 if(z>threshold-.32-pad)return u>1.66-pad;
 if(u>h.half-.27-pad)return true;
 if(z< -11.48+pad&&u<(h.altar||1.84)+pad)return true;
 return u>h.half-1.05-pad&&[6.45,9.64,12.66].some(row=>Math.abs(z+row)<.36+pad);
}
export function visitTemples(){
 // Separate transient run. Never overwrite story progress or unlock rewards.
 const p=spawn({},0);
 Object.assign(p.r,{radio:true,bell:true,lights:3,wards:3,reel:21});
 Object.assign(p,{tour:true,z:3.2,ward:true,grace:0});
 return p;
}
export const melody=[1,3,2];
const newRun=difficulty=>({difficulty,reel:0,extra:0,lights:0,wards:0,radio:false,bell:false,rescue:false,items:[],seconds:0,caught:0,pulses:0,marker:null});
export function record(raw){
 const r=raw?.run;
 const valid=r&&[0,1,2].includes(r.difficulty)&&Number.isInteger(r.lights)&&r.lights>=0&&r.lights<=3&&
  [r.radio,r.bell,r.rescue].every(v=>typeof v==='boolean')&&(!r.lights||r.radio)&&(!r.bell||r.lights===3)&&(!r.rescue||r.bell)&&
  [r.seconds,r.caught,r.pulses].every(n=>Number.isFinite(n)&&n>=0)&&Array.isArray(r.items)&&r.items.every(id=>typeof id==='string'&&/^(note|cell)[1-3]$/.test(id))&&
  [0,1,2,3].includes(r.wards??0)&&(!r.wards||r.bell)&&
  (!r.marker||['radio','west','east','bell','rescue',...rites].includes(r.marker));
 if(valid){if(!['held','spent'].includes(r.thread))delete r.thread;r.wards??=0;restoreTicket(r);}
 return {run:valid?r:null,best:[0,1,2].map(i=>Number.isFinite(raw?.best?.[i])&&raw.best[i]>0?raw.best[i]:0),
  awards:Array.isArray(raw?.awards)?raw.awards.filter(a=>badges.includes(a)):[],
  hints:raw?.hints!==false,quiet:!!raw?.quiet,contrast:!!raw?.contrast,large:!!raw?.large};
}
export const badges=['dawn','keeper','archivist','unseen','swift','silence','midnight'];
export function spawn(book,difficulty=1){
 const r=book.run??=newRun(difficulty);
 const [,x,z]=point(r.marker)||['start',0,56];
 const p={r,x,z,yaw:Math.PI,speed:0,phase:0,running:false,breath:100,charge:100,fear:0,
  shadow:{x:x>=0?-4:4,z:z+10},hidden:false,lamp:true,decoy:0,attract:null,grace:4,stun:0,
  status:'play',index:0,channel:892,exhausted:false,ward:false,chase:0,noise:0,blackout:0};
 enterMemory(p);return p;
}
export function targets(r){
 if(!r.radio)return ['radio'];
 if(r.lights!==3)return ['west','east'].filter((id,i)=>!(r.lights&(i+1)));
 if(!r.bell)return ['bell'];
 return [rites[r.wards]||'gate'];
}
export function goal(p){
 return targets(p.r).map(point).sort((a,b)=>distance(p,a)-distance(p,b))[0];
}
export const collected=r=>r.items.filter(s=>s.startsWith('note')).length;
// The traveller waits in the market. His gift lasts one run.
const laneSeat={x:-1.47,z:54.55};
export function traveller(p){
 if(p.r.thread)return null;
 return !p.r.radio?laneSeat:null;
}
export function canTalk(p){
 const seat=traveller(p);
 return !!seat&&!p.hidden&&p.status==='play'&&Math.hypot(p.x-seat.x,p.z-seat.z)<2.6&&
  (p.memory?!nextTo(p):!nearby(p));
}
export function nearby(p){
 const r=p.r;
 const h=hallAt(p.x,p.z);
 if(h&&(p.tour||h.x!==0)&&p.z<=-8.4)return ['offering',h.x,-10.35];
 if(p.tour)return;
 return places.filter(([id])=>targets(r).includes(id)||id==='rescue'&&r.bell&&!r.rescue||
  /^(note|cell|hide)/.test(id)&&!r.items.includes(id)).find(a=>distance(p,a)<(a[0]==='gate'?1.25:2.35));
}
export const protectedAt=p=>p.z<=5.4||p.r.lights&1&&distance(p,point('west'))<3.35||p.r.lights&2&&distance(p,point('east'))<3.35;
export function checkpoint(p,id){
 const r=p.r;r.marker=id;
 if(id==='radio'){r.radio=true;p.blackout=r.difficulty?2.8:0;}
 if(id==='west')r.lights|=1;
 if(id==='east')r.lights|=2;
 if(id==='bell')r.bell=true;
 if(id==='rescue')r.rescue=true;
 p.status='play';p.grace=3;p.charge=100;p.fear=0;
}
export function action(p){
 if(p.memory)return search(p);
 if(p.hidden){p.hidden=false;p.grace=1.8;return 'leave';}
 const [id]=nearby(p)||[];
 if(!id)return 'guide';
 if(id==='offering'){p.offering=2.5;return id;}
 if(rites.includes(id)){
  p.status=id;p.index=0;p.pots=[0,0];p.beat=-.75;return id;
 }
 if(id==='radio'||id==='bell'){p.status=id;p.index=0;return id;}
 if(id==='gate'){p.status='won';return 'won';}
 if(id.startsWith('hide')){p.hidden=true;p.lamp=false;return 'hidden';}
 if(id.startsWith('cell')){p.charge=100;p.breath=100;p.fear=Math.max(0,p.fear-45);p.r.items.push(id);return 'cell';}
 if(id.startsWith('note')){p.r.items.push(id);return id;}
 checkpoint(p,id);return id;
}
export function puzzle(p,key){
 if(p.status==='radio'){
  if(key===2){
   if(p.channel!==895)return 'static';
   checkpoint(p,'radio');enterMemory(p,true);return 'signal';
  }
  p.channel=limit(p.channel+(key===1?-1:1),890,899);return 'tune';
 }
 if(p.status==='bell'){
  if(melody[p.index]!==key){p.index=0;return 'wrong';}
  if(++p.index<3)return 'note';
  checkpoint(p,'bell');return 'ring';
 }
}
// Fictional puzzles. Only completed stations are saved, never half-entered input.
export const pattern=[1,3,5,6,4,2];
export function ritual(p,key,easy=false){
 const id=p.status;
 if(!rites.includes(id)||rites[p.r.wards]!==id||!p.r.bell)return;
 if(id==='petals'){
  if(key!==pattern[p.index])return 'miss';
  if(++p.index<pattern.length)return 'ok';
 }else if(id==='water'){
  let [a,b]=p.pots;
  if(key===1)a=5;
  else if(key===2){
   const amount=Math.min(3-b,a);
   a-=amount;b+=amount;
  }else if(key===3)b=0;
  else if(key===4){a=0;b=0;}
  else return;
  p.pots=[a,b];if(a!==4)return 'ok';
 }else{
  if(key!==1)return;
  if(!easy&&Math.abs(Math.sin(p.beat*2.1))>.49)return 'miss';
  p.beat=-.75;if(++p.index<3)return 'ok';
 }
 p.r.wards++;checkpoint(p,id);p.stun=4;p.grace=4;p.breath=100;
 return ['woven','filled','lit'][p.r.wards-1];
}
export function tool(p,id){
 if(p.hidden||p.status!=='play')return;
 if(id==='lamp'){if(p.charge>2)p.lamp=!p.lamp;return p.lamp?'on':'off';}
 if(id==='pulse'){
  if(p.charge<32)return 'empty';
  p.charge-=32;p.stun=4;p.r.pulses++;p.fear=Math.max(0,p.fear-25);return 'pulse';
 }
 if(id==='lure'){
  if(p.decoy)return 'wait';
  if(p.memory)distract(p);p.decoy=14;p.attract={x:p.x<0?8:-8,z:p.z+4};return 'lure';
 }
}
export function finish(book,account){
 const r=book.run;if(!r)return 0;
 const mark=(s)=>{if(!book.awards.includes(s))book.awards.push(s);};
 let cash=0;
 if(!book.awards.includes('dawn'))cash=350;
 mark('dawn');
 if(r.rescue){if(!book.awards.includes('keeper'))cash+=100;mark('keeper');}
 if(collected(r)===3)mark('archivist');
 if(r.difficulty&&r.caught===0)mark('unseen');
 if(r.seconds-(r.extra||0)<80)mark('swift');
 if(!r.pulses&&r.difficulty)mark('silence');
 if(r.difficulty===2)mark('midnight');
 const best=book.best[r.difficulty];
 if(!best||best>r.seconds)book.best[r.difficulty]=r.seconds;
 const paid=Math.min(cash,Math.max(0,999999-account.cash));
 account.cash+=paid;book.run=null;return paid;
}
export function tick(p,dt,input){
 const wasPlaying=p.status==='play';
 move(p,dt,input);
 if(wasPlaying&&p.status==='caught'&&p.r.thread==='held'){
  p.r.thread='spent';p.r.caught=Math.max(0,p.r.caught-1);
  p.status='play';p.fear=p.chase=0;p.grace=5;p.stun=4;p.breath=100;
  if(p.memory)distract(p);
 }
}
function move(p,dt,input){
 if(p.status!=='play'||!dt)return;
 const {r,shadow:s}=p;
 const dx=p.hidden?0:input.x,dz=p.hidden?0:input.z,len=Math.hypot(dx,dz);
 r.seconds+=dt;
 if(p.offering>0)p.offering=Math.max(0,p.offering-dt);
 for(const id of ['decoy','grace','stun','blackout'])p[id]=Math.max(0,p[id]-dt);
 if(p.breath>25)p.exhausted=false;
 p.running=!!(len&&input.run&&!input.sneak&&!p.exhausted);
 p.breath=limit(p.breath+(p.running?-17:p.hidden?39:13)*dt,0,100);
 if(p.breath===0)p.exhausted=true;
 const v=(input.sneak?1.55:p.running?6.3:3.55)*Math.min(1,len);
 const seat=traveller(p);
 const open=(x,z)=>(!seat||Math.hypot(x-seat.x,z-seat.z)>.71)&&
  (p.memory?openTile(p,x,z):!templeSolid(x,z)&&!blocks.some(([a,b,w,h])=>Math.abs(x-a)<w+.35&&Math.abs(z-b)<h+.35));
 const x=p.x,z=p.z;
 if(len){
  const dir=Math.atan2(dx,dz)-p.yaw;
  p.yaw+=Math.atan2(Math.sin(dir),Math.cos(dir))*(1-Math.exp(-17*dt));
  const nx=p.memory?x+v*dt*dx/len:limit(x+v*dt*dx/len,westWall,eastWall),nz=p.memory?z+v*dt*dz/len:limit(z+v*dt*dz/len,r.wards===3?-13.1:6.1,p.tour?4.9:58);
  if(open(nx,z))p.x=nx;if(open(p.x,nz))p.z=nz;
 }
 const moved=Math.hypot(p.x-x,p.z-z);
 p.speed+=(moved/dt-p.speed)*(1-Math.exp(-17*dt));p.phase+=moved*(p.running?2:3);
 p.noise=p.hidden?0:!moved?.06:input.sneak?.12:p.running?1:.54;
 if(p.memory){haunt(p,dt);return;}
 const hall=hallAt(p.x,p.z);
 if(hall&&!p.inside){
  p.inside=hall.id;
  p.entry=(p.entry||0)+1;
 }else if(p.z>threshold+.8){p.inside=null;p.offering=0;}
 p.ward=!!protectedAt(p);
 p.charge=limit(p.charge+(p.ward||p.hidden?20:p.lamp?-1.45:5.2)*dt,0,100);
 if(!p.charge)p.lamp=false;
 if(!r.radio||!r.difficulty)return;
 const range=Math.hypot(s.x-p.x,s.z-p.z);
 const retreat=p.ward||p.hidden||p.stun>0;
 const following=p.decoy<=9;
 const hunting=range<5+p.noise*12+(p.lamp?4:0)||r.bell;
 const target=retreat?{x:0,z:65}:!following?p.attract:hunting?p:{x:Math.sin(r.seconds*.49)*7,z:p.z+8};
 const vx=target.x-s.x,vz=target.z-s.z;
 const speed=retreat?4.1:!following?5.4:(r.difficulty===2?3.32:2.18)+(r.bell?1.17:0);
 const scale=Math.min(1,speed*dt/Math.max(.001,Math.hypot(vx,vz)));
 if(!p.grace||retreat){s.x+=vx*scale;s.z=limit(s.z+vz*scale,6.8,p.z+16);}
 if(p.grace||retreat||!following){p.chase=0;}else p.chase=limit(1-range/11,0,1);
 p.fear=limit(p.fear+(p.chase>.58?28*p.chase:p.ward||p.hidden?-39:-8)*dt,0,100);
 if(p.fear===100||p.chase>.91){p.status='caught';r.caught++;}
}
