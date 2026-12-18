import * as T from 'three';
import {point,yawAt,length} from './world.js';
import {human} from './stride.js';
import {crossings} from './traffic.js';

export const posters=[
 [.003,'ଭୁବନେଶ୍ୱର','BHUBANESWAR','Temple lanes at dawn','#124956','#ffbf67'],
 [.128,'ଧଉଳି','DHAULI','The hill of peace','#724243','#f9d88b'],
 [.212,'ପିପିଲି','PIPILI','Stitched by hand','#7a1843','#ffd579'],
 [.317,'କୋଣାର୍କ','KONARK','Follow the sun','#653528','#ffbf53'],
 [.409,'ଚନ୍ଦ୍ରଭାଗା','CHANDRABHAGA','First light on the coast','#1a536a','#ffc774'],
 [.476,'ପୁରୀ','PURI','Golden sands','#0c5957','#ffd48b'],
 [.571,'ରଘୁରାଜପୁର','RAGHURAJPUR','Pattachitra village','#8b3526','#ffe496'],
 [.674,'ଚିଲିକା','CHILIKA','Boats and migratory birds','#143d5d','#ffb474']
];
const tau=2*Math.PI;
function art(ctx,[,odia,name,motto,base,gold],i){
 const c=ctx;
 c.fillStyle=base;c.fillRect(0,0,1024,400);
 const path=(color,pts)=>{c.fillStyle=color;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill();};
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 c.fillStyle=gold;c.fillRect(20,25,5,350);
 for(let x=46;x<1012;x+=30)for(let y of [24,376])path(gold,[[x-9,y],[x,y-6],[x+9,y],[x,y+6]]);
 c.fillStyle=gold;c.font='700 22px system-ui';c.fillText('O D I S H A    /    0'+(i+1),62,76);
 c.fillStyle='#fff4dd';c.font='bold 72px Odisha, sans-serif';c.fillText(odia,58,177,596);
 c.font='900 68px system-ui';c.fillText(name,55,255,618);
 c.fillStyle=gold;c.font='500 38px Georgia';c.fillText(motto,62,321,610);
 c.save();c.translate(835,200);disk(0,0,133,gold);
 c.strokeStyle=base;c.lineWidth=8;
 if([4,5,7].includes(i)){
  path(base,[[-86,38],[91,38],[47,72],[-54,72]]);
  path(base,[[-10,27],[-10,-92],[-77,26]]);path(base,[[3,26],[3,-69],[68,26]]);
  for(let j=0;j<3;j++){c.beginPath();for(let k=-145;k<145;k++)c.lineTo(k,87+j*15+5*Math.sin(k/17));c.stroke();}
 }else if(i===0||i===1){
  for(let j=0;j<8;j++)c.fillRect(-95+j*10,72-j*14,190-20*j,11);
  c.fillStyle=base;for(let j=0;j<10;j++)c.fillRect(-94+j*8,74-j*14,188-16*j,12);
  disk(0,-63,23,base);c.fillRect(-4,-109,8,58);path(base,[[2,-109],[49,-99],[2,-89]]);
 }else{
  disk(0,0,120,base);disk(0,0,107,gold);
  for(let k=0;k<16;k++){
   c.rotate(tau/16);
   path(base,[[0,0],[-(k%2?8:15),-66],[0,-109],[k%2?8:15,-66]]);
   if(i===2||i===6)disk(0,-68,4,'#ffeabc');
  }
  disk(0,0,30,base);disk(0,0,15,gold);
 }
 c.restore();
}
export function streetLife(scene,obstacles){
 const boards=[],police=[];
 const steel=new T.MeshStandardMaterial({color:0x373738}),paint=new T.MeshStandardMaterial({color:0xefe0bd});
 const orange=new T.MeshStandardMaterial({color:0xff6a18}),navy=new T.MeshStandardMaterial({color:0x132b42});
 const box=new T.BoxGeometry();
 function part(parent,g,m,x,y,z,w=1,h=1,d=1){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a;
 }
 const compiled=document.querySelector('meta[name="odisha-build"]');
 const ready=compiled?document.fonts.load('bold 72px Odisha','ଓଡ଼ିଶା').catch(()=>[]):Promise.resolve([]);
 ready.then(fonts=>{if(fonts.length)document.documentElement.dataset.odia='ready';});
 for(const [i,data] of posters.entries()){
  const root=new T.Group(),pos=point(data[0],11.9);
  root.position.copy(pos);root.rotation.y=yawAt(data[0])-.29;scene.add(root);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=400;
  const ctx=canvas.getContext('2d');art(ctx,data,i);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  ready.then(()=>{art(ctx,data,i);map.needsUpdate=true;});
  const face=new T.MeshBasicMaterial({map});
  const panel=new T.PlaneGeometry(7.9,3.09);
  part(root,box,steel,0,4.5,0,8.06,3.25,.18);
  for(const sign of [-1,1]){
   const front=part(root,panel,face,0,4.5,sign*.106);
   front.rotation.y=sign===1?0:Math.PI;
   part(root,box,steel,sign*2.65,1.52,0,.135,3.05,.135);
   const v=root.localToWorld(new T.Vector3(sign*2.65,0,0));
   obstacles.push({x:v.x,z:v.z,r:.18});
  }
  boards.push(root);
 }
 const cone=new T.ConeGeometry(.21,.67,12),cap=new T.CylinderGeometry(.112,.101,.067,20);
 const flash=new T.MeshBasicMaterial({color:0xff4537});
 for(const i of [0,1,2,3,4,5,6,7]){
  const at=crossings[i]-4/length;
  const group=new T.Group();
  group.position.copy(point(at,-7.55));group.rotation.y=yawAt(at)+Math.PI*.87;scene.add(group);
  const rig={group,i};police.push(rig);
  for(const z of [-1.3,1.3]){
   part(group,cone,orange,0,.39,z);
   part(group,box,steel,0,.07,z,.42,.065,.42);
   part(group,new T.CylinderGeometry(.073,.111,.11,12),paint,0,.438,z);
  }
  human('officer').then(model=>{
   if(!model)return;
   group.add(model.model);rig.model=model;
   const head=model.model.getObjectByName('head');
   const hat=part(group,cap,paint,0,1.793,-.007);
   const visor=part(group,box,navy,0,1.768,.088,.193,.021,.119);
   if(head){head.attach(hat);head.attach(visor);}
   part(group,new T.CylinderGeometry(.186,.182,.052,20),navy,0,.926,0,1,1,.73);
   const hand=model.model.getObjectByName('forearm_L');
   const baton=part(group,new T.CylinderGeometry(.021,.023,.41,10),flash,-.29,.866,.177);
   baton.rotation.x=Math.PI/2;
   if(hand)hand.attach(baton);
   rig.baton=baton;
   if(police.every(v=>v.model))document.documentElement.dataset.officers=String(police.length);
  });
 }
 let red=-1,previous=-1;
 return {boards,police,update(eye,where,time,traffic,cut,drive,call){
  for(const board of boards)board.visible=board.position.distanceToSquared(eye)<235**2;
  let closest=42**2,index=-1;
  for(const cop of police){
   const {group,i,model}=cop;
   group.visible=!cut&&group.position.distanceToSquared(eye)<115**2;
   const d=group.position.distanceToSquared(where);
   if(d<closest){closest=d;index=i;}
   if(!model||!group.visible)continue;
   const stop=traffic.phase(i)===2;
   model.gesture(time,stop,false,1);
   cop.baton.visible=stop;
  }
  const phase=index>=0?traffic.phase(index):-1;
  if(drive&&phase===2&&red!==index){call('crossing');red=index;}
  if(drive&&phase===0&&previous===2&&index===red)call('green');
  if(phase!==2)red=-1;
  previous=phase;
  return phase;
 }};
}
