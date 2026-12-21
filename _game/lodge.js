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
export const journal=[-6.15,-15.6],dispatch=[-1.9,-17.25],lockers=[[-2.45,-22],[2.45,-22]];
export function nearby(p){
 if(p.grab)return '';
 const near=([x,z],r)=>Math.hypot(p.x-x,p.z-z)<r;
 if(p.stage===4){
  if(p.hidden)return 'leave';
  const i=lockers.findIndex(v=>near(v,1.6));
  if(i!==-1)return p.searched[i]?'unsafe':'hide';
 }else if(p.stage===3){
  if(!p.found&&near(journal,1.95))return 'journal';
  if(p.found&&!p.sent&&near(dispatch,1.56))return 'call';
 }
 return '';
}
export function lodgeStart(random=Math.random){
 return {x:0,z:2.6,t:0,phase:0,speed:0,face:0,stage:0,minute:0,
  time:1+Math.floor(random()*5),door:Math.floor(random()*3),charges:3,lit:true,
  hidden:0,hideTime:0,searched:[false,false],found:false,sent:false,grab:0,
  alert:0,trackX:0,trackZ:-19,search:0,noise:0,foot:0,gx:0,gz:-8,wait:0,stun:0,used:0,wrong:0,pulse:0,next:0,knock:0,flash:0};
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
 const interaction=nearby(p);
 if(interaction==='journal'){p.found=true;return 'journal';}
 if(interaction==='call'){p.sent=true;return 'sent';}
 if(interaction==='hide'){
  if(gap(p)<2.8&&!p.stun)return 'seen';
  p.hidden=p.x<0?-1:1;p.hideTime=0;p.lit=false;p.speed=0;
  p.searched[p.hidden<0?0:1]=true;
  p.alert=0;p.trackX=0;p.trackZ=-21;p.search=0;
  return 'hidden';
 }
 if(interaction==='leave'){
  p.hidden=0;
  return 'left';
 }
 if(p.grab||interaction==='unsafe')return;
 const door=within(p);
 if(door<0)return;
 if(p.stage===4){
  if(door===p.door)return 'safe';
  // A false exit costs time, but never puts the pursuer between doors.
  if(!p.wrong){p.wrong=1;p.stun=Math.max(p.stun,1.6);}
  return 'wrong';
 }
 if(p.stage===1&&p.minute!==p.time)return 'early';
 if(p.stage===3){p.blackoutAt=p.t;p.wait=1.45;p.next=p.t+1.55;}
 return ['desk','transfer','fuse','blackout'][p.stage++];
}
export function pulse(p){
 if(p.hidden||p.grab||p.stage!==4||p.wait>0||p.stun>0||!p.charges)return false;
 p.charges--;p.used++;p.stun=1.55;p.flash=.36;return true;
}
export function moveLodge(p,dt,m,sprint,easy){
 p.t+=dt;p.flash=Math.max(0,p.flash-dt);p.pulse=Math.max(0,p.pulse-dt);
 if(p.hidden){m={x:0,z:0};p.hideTime+=dt;}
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
 // No new line of sight through linen doors. She checks the corridor, then doubles back.
 const range=gap(p);
 p.noise=p.hidden?0:p.speed>4?1:p.speed>.4?.36:0;
 const visible=!p.hidden&&range<(p.lit?17:3.1);
 const heard=!p.hidden&&range<p.noise*25;
 if(visible||heard){
  p.trackX=p.x;p.trackZ=p.z;p.alert=1.35;p.search=0;
 }else{
  p.alert=Math.max(0,p.alert-dt);
  if(Math.hypot(p.gx-p.trackX,p.gz-p.trackZ)<.8){
   p.search+=dt;
   if(p.search>.55){
    p.trackX=0;p.trackZ=p.hidden?-16:p.trackZ< -24?-18:-32;p.search=0;
   }
  }
 }
 if(p.hidden&&p.hideTime>=6){p.hidden=0;return 'caught';}
 // Follow the gallery through its opening instead of cutting through the corners.
 const bend=p.gz> -28.8||p.trackZ> -28.8;
 const dx=(bend?Math.max(-1,Math.min(1,p.trackX)):p.trackX)-p.gx;
 const dz=(Math.abs(p.gx)>1.25&&bend?-29:p.trackZ)-p.gz;
 const f=Math.min(1,dt*(easy?2.1:3.95+p.used*.29)/Math.max(.001,Math.hypot(dx,dz)));
 if(!p.stun){p.gx+=dx*f;p.gz+=dz*f;}
 if(!p.hidden&&!p.stun&&gap(p)<1.04)return 'caught';
 if(p.t>=p.next){
  p.knock=(p.knock+1)%3;p.next=p.t+(p.knock?.33:1.35);p.pulse=.23;
  return 'knock';
 }
}
