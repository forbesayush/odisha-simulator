// Three memories between the market radio and the lamp trail.
export const unit=4.5,N=17,stops=7,chapters=['station','cinema','shelter'];
export const jobs=[
 ['case','clock','ledger','punch','signalBox','locker','express'],
 ['poster','reel','lampHouse','filmCan','booth','splice','screenDoor'],
 ['logbook','fuse','siren','keyRing','desk','callSign','dawnDoor']
];
const layouts=[
 [[7,13],[1,9],[13,13],[15,3],[3,3],[1,13],[13,1]],
 [[13,11],[3,13],[1,3],[11,5],[15,13],[5,7],[9,1]],
 [[1,13],[5,3],[13,7],[15,13],[7,11],[1,5],[15,1]]
];
const shelters=[[[3,11],[9,5],[13,9],[5,1]],[[7,13],[13,7],[1,9],[5,3]],[[5,9],[11,13],[13,3],[3,1]]];
const solutions=[[2,1,3],[3,1,2],[1,3,2]];
export const cell=(x,z)=>z*N+x;
export const tile=p=>cell(Math.round(p.x/unit),Math.round(p.z/unit));
export const position=i=>({x:i%N*unit,z:Math.floor(i/N)*unit});
const entry=cell(9,15);
export const fields=chapters.map((name,index)=>{
 const walls=new Set();
 const wall=(x,z)=>walls.add(cell(x,z));
 for(let i=0;i<N;i++){wall(i,0);wall(i,16);wall(0,i);wall(16,i);}
 if(!index){
  for(const x of [2,6,10,14])for(let z=2;z<=14;z++){
   if(!([2,10].includes(x)?[6,11]:[4,9,13]).includes(z))wall(x,z);
  }
  for(const z of [4,8,12])for(const x of [4,8,12])wall(x,z);
 }else if(index===1){
  for(const z of [2,6,10,14])for(let x=2;x<15;x++)if(![3+(z%8),9,13].includes(x))wall(x,z);
  for(const z of [4,8,12])for(const x of [2,4,6,10,12,14])wall(x,z);
 }else{
  for(let z=2;z<=14;z+=4)for(let x=2;x<=14;x+=4){
   wall(x,z);wall(x,z+1);wall(x-1,z);
   if((x+z)%8===0)wall(x,z-1);else wall(x+1,z);
  }
 }
 for(let z=11;z<=15;z++)walls.delete(cell(9,z));
 const spots=layouts[index].map(([x,z])=>cell(x,z));
 const hides=shelters[index].map(([x,z])=>cell(x,z));
 const walkable=i=>i>=0&&i<N*N&&!walls.has(i);
 const links=Array.from({length:N*N},(_,i)=>walkable(i)?[i-N,i+1,i+N,i-1].filter(walkable):[]);
 return {name,walls,walkable,spots,hides,links};
});
export function path(field,start,end){
 if(start===end)return [start];
 const from=new Int16Array(N*N).fill(-1),queue=[start];from[start]=start;
 for(let i=0;i<queue.length;i++){
  for(const k of field.links[queue[i]]){
   if(from[k]!==-1)continue;
   from[k]=queue[i];
   if(k===end){
    const out=[end];while(out[0]!==start)out.unshift(from[out[0]]);
    return out;
   }
   queue.push(k);
  }
 }
 return [];
}
export function restoreTicket(r){
 // Old saves that have already reached the lamp trail stay there.
 if(!Number.isInteger(r.reel)||r.reel<0||r.reel>21)r.reel=r.radio?21:0;
 if(r.lights||r.bell||r.marker!=='radio'&&r.radio)r.reel=21;
 if(!r.radio)r.reel=0;
 if(!Number.isFinite(r.extra)||r.extra<0||r.extra>r.seconds)r.extra=0;
}
export function enterMemory(p,intro=false){
 const r=p.r;
 if(!r.radio||r.reel>=21)return;
 const level=Math.floor(r.reel/stops),step=r.reel%stops,field=fields[level];
 const origin=step?field.spots[step-1]:entry;
 const start=position(origin);
 const distant=field.hides.slice().sort((a,b)=>path(field,origin,b).length-path(field,origin,a).length)[0];
 const enemy=position(distant);
 p.memory={field,level,step,elapsed:0,repath:0,target:origin,route:[],lock:[],fright:0,echo:0,flash:0,seen:0,foeYaw:0,alarm:0};
 Object.assign(p,start,{shadow:enemy,ward:false,chase:0,exhausted:false,grace:5,fear:0,charge:100,breath:100,stun:0,decoy:0,hidden:false,blackout:0,phase:0,speed:0,yaw:Math.PI,status:intro?'reveal':'play'});
}
export function nextStop(p){
 const {field,step,level}=p.memory,pt=position(field.spots[step]);
 return [jobs[level][step],pt.x,pt.z];
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const nextTo=p=>{
 const m=p.memory;
 if(p.hidden)return ['hide'];
 if(dist(p,position(m.field.spots[m.step]))<=2.35)return nextStop(p);
 if(m.field.hides.some(c=>dist(p,position(c))<2.17))return ['hide'];
};
export function openTile(p,x,z){
 const f=p.memory.field;
 for(const a of [-.4,.4])for(const b of [-.4,.4])if(!f.walkable(tile({x:x+a,z:z+b})))return false;
 return true;
}
export function advance(p){
 const m=p.memory,r=p.r;
 r.reel++;p.grace=3.5;p.chase=0;p.exhausted=false;p.stun=1;p.charge=100;p.fear=0;p.breath=100;p.status='play';
 if(++m.step===7){
  if(r.reel===21){
   p.memory=null;Object.assign(p,{x:0,z:49,yaw:Math.PI,shadow:{x:4,z:59},speed:0,decoy:0,grace:6,chase:0});
   return 'ticketHome';
  }
  enterMemory(p,true);return chapters[p.memory.level];
 }
 m.repath=0;m.fright=m.step===3||m.step===6?2.7:0;
 return 'tape'+(r.reel-1);
}
export function search(p){
 const m=p.memory;
 if(p.hidden){p.hidden=false;p.grace=2;return 'leave';}
 const hit=nextTo(p);
 if(!hit)return 'guide';
 if(hit[0]==='hide'){p.hidden=true;p.lamp=false;return 'hidden';}
 if(m.step===5){p.status='cipher';m.lock=[];return 'cipher';}
 return advance(p);
}
export function answer(p,k){
 if(!p.memory||p.status!=='cipher'||![1,2,3].includes(k))return;
 const m=p.memory;
 if(solutions[m.level][m.lock.length]!==k){m.lock=[];m.flash=1.2;return 'miss';}
 m.lock.push(k);
 return m.lock.length===3?advance(p):'ok';
}
export function haunt(p,dt){
 const m=p.memory,s=p.shadow,r=p.r,f=m.field;
 r.extra+=dt;m.elapsed+=dt;
 for(const id of ['fright','alarm','flash','seen'])m[id]=Math.max(0,m[id]-dt);
 p.ward=p.hidden;
 p.charge=Math.max(0,Math.min(100,p.charge+(p.hidden?24:p.lamp?-1.26:4.8)*dt));
 if(!p.charge)p.lamp=false;
 const d=dist(s,p),escape=m.step===6;
 m.repath-=dt;
 if(m.repath<=0){
  m.route=path(f,tile(p),f.spots[m.step]);
  const direct=path(f,tile(s),tile(p));
  if(!p.hidden&&(escape||direct.length<3+2*p.noise+Number(p.lamp)||p.running))m.seen=5;
  let end=m.seen>0&&!p.hidden?tile(p):f.hides[Math.floor(m.elapsed/9)%4];
  if(p.decoy>9)end=m.target;
  if(p.hidden||p.stun>0)end=f.hides.slice().sort((a,b)=>dist(p,position(b))-dist(p,position(a)))[0];
  if(!r.difficulty)end=f.spots[(m.step+2)%7];
  m.hunt=path(f,tile(s),end);
  m.repath=.17;
 }
 if(m.hunt?.length){
  const k=m.hunt[1]??m.hunt[0],to=position(k);
  // Finish bends at cell centres so the pursuer cannot cut through a corner.
  const current=position(tile(s));
  if(Math.abs(to.x-current.x)>1&&Math.abs(s.z-current.z)>.15)to.x=current.x;
  if(Math.abs(to.z-current.z)>1&&Math.abs(s.x-current.x)>.15)to.z=current.z;
  if(k===tile(p)&&m.hunt.length===1&&!p.hidden&&!p.stun&&p.decoy<=9&&r.difficulty){to.x=p.x;to.z=p.z;}
  const speed=p.stun?4.8:!r.difficulty?1.4:(escape?3.78:m.seen?2.95:1.76)+(r.difficulty===2?.75:0);
  const step=Math.min(1,speed*dt/Math.max(.001,dist(to,s)));
  if(dist(to,s)>.1)m.foeYaw=Math.atan2(to.x-s.x,to.z-s.z);
  s.x+=(to.x-s.x)*step;s.z+=(to.z-s.z)*step;
 }
 const threat=r.difficulty&&!p.hidden&&!p.grace&&!p.stun;
 p.chase=threat?Math.max(0,1-d/14):0;
 p.fear=Math.max(0,Math.min(100,p.fear+(p.chase>.68?16:-7)*dt));
 if(threat&&(d<1.06||p.fear>=100)){p.status='caught';r.caught++;}
}
export function distract(p){
 const m=p.memory;
 m.target=m.field.hides.slice().sort((a,b)=>dist(p,position(b))-dist(p,position(a)))[0];
 m.repath=0;
}
