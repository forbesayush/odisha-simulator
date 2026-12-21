// World units are metres. The map, camera, player and scenery share these bounds.
export const walls=[
 [0,4,16,.24],[0,-36,16,.24],[-8,-16,.22,40],[8,-16,.22,40],
 ...[-1,1].flatMap(s=>[
  [5.4*s,-3,5.2,.2],[5.4*s,-11,5.2,.2],[5.4*s,-18,5.2,.2],
  [2.8*s,-4.85,.22,3.7],[2.8*s,-10.95,.22,3.5],[2.8*s,-16.6,.22,2.8],
  [5.4*s,-28,5.2,.2],[2.8*s,-23,.22,10],
  [6.5*s,-5,1.5,3],[6.4*s,-16.6,2,1.6]
 ]),[-2,0,3,1.05],[4,1,2,1],[1.9,-17.65,1.55,.6]
];
export const exits=[-5,0,5];
export const targets=[[-1.25,.54],[6,-9.9],[-6,-9.9],[1.8,-17.25]];
export function lodgeStart(random=Math.random){
 return {x:0,z:2.6,t:0,phase:0,speed:0,face:0,stage:0,minute:0,
  time:1+Math.floor(random()*5),door:Math.floor(random()*3),charges:3,lit:true,
  gx:0,gz:-8,wait:0,stun:0,used:0,wrong:0,pulse:0,next:0,knock:0,flash:0};
}
export const clock=n=>'02:'+String(n*10).padStart(2,'0');
// The trailing limit must clear every point within reach of the breaker.
// Keep the camera boom free to see over the player's shoulder here.
const reach=2;
export const blocked=(p,x,z,r=.31)=>Math.abs(x)>8-r||z>4-r||z< -36+r||
 (p.stage===4&&r>=.31&&z>targets[3][1]+reach+.15)||(p.stage<4&&z< -17.9+r)||walls.some(([u,v,w,h])=>Math.abs(x-u)<w/2+r&&Math.abs(z-v)<h/2+r);
export const gap=p=>Math.hypot(p.gx-p.x,p.gz-p.z);
export function within(p){
 if(p.stage===4)return exits.findIndex(x=>Math.hypot(p.x-x,p.z+35.75)<1.9);
 const [x,z]=targets[p.stage];
 return Math.hypot(x-p.x,z-p.z)<reach?0:-1;
}
export function useLodge(p){
 const door=within(p);
 if(door<0)return;
 if(p.stage===4){
  if(door===p.door)return 'safe';
  // A false exit costs time, but never puts the pursuer between doors.
  p.wrong++;p.stun=Math.max(p.stun,1.6);return 'wrong';
 }
 if(p.stage===1&&p.minute!==p.time)return 'early';
 if(p.stage===3){p.wait=1.45;p.next=p.t+1.55;}
 return ['desk','transfer','fuse','blackout'][p.stage++];
}
export function pulse(p){
 if(p.stage!==4||p.wait>0||p.stun>0||!p.charges)return false;
 p.charges--;p.used++;p.stun=1.55;p.flash=.36;return true;
}
export function moveLodge(p,dt,m,sprint,easy){
 p.t+=dt;p.flash=Math.max(0,p.flash-dt);p.pulse=Math.max(0,p.pulse-dt);
 const k=(sprint?5.8:3.05)/Math.max(1,Math.hypot(m.x,m.z)),x=m.x*k,z=m.z*k;
 const a=p.x,b=p.z;
 if(!blocked(p,a+x*dt,b))p.x+=x*dt;
 if(!blocked(p,p.x,b+z*dt))p.z+=z*dt;
 p.speed=Math.hypot(p.x-a,p.z-b)/dt;p.phase+=p.speed*dt*2.5;
 if(p.speed>.01)p.face=Math.atan2(-x,-z);
 if(p.stage!==4)return;
 if(p.wait>0){
  p.wait=Math.max(0,p.wait-dt);
  if(!p.wait)return 'slam';
  return;
 }
 p.stun=Math.max(0,p.stun-dt);
 // Follow the gallery through its opening instead of cutting through the corners.
 const dx=(p.gz> -28.8?Math.max(-1,Math.min(1,p.x)):p.x)-p.gx,dz=p.z-p.gz;
 const f=Math.min(1,dt*(easy?2.1:3.95+p.used*.29)/Math.max(.001,Math.hypot(dx,dz)));
 if(!p.stun){p.gx+=dx*f;p.gz+=dz*f;}
 if(!p.stun&&gap(p)<1.04)return 'caught';
 if(p.t>=p.next){
  p.knock=(p.knock+1)%3;p.next=p.t+(p.knock?.33:1.35);p.pulse=.23;
  return 'knock';
 }
}
