import * as T from 'three';
import {blenderAsset} from './world.js';

const sphere=new T.IcosahedronGeometry(1,1);
const cube=new T.BoxGeometry(1,1,1);
const horn=new T.ConeGeometry(1,1,6);
const palette={
 cow: new T.MeshStandardMaterial({color:0xc9af88,roughness:.95}),
 deer: new T.MeshStandardMaterial({color:0xb07848,roughness:.9}),
 dog: new T.MeshStandardMaterial({color:0x95664a,roughness:.94}),
 cream: new T.MeshStandardMaterial({color:0xf1d6b4}),
 dark: new T.MeshStandardMaterial({color:0x312723}),
};

function part(parent,geo,material,x,y,z,sx,sy,sz){
 const mesh=new T.Mesh(geo,material);
 mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);
 parent.add(mesh);
 return mesh;
}

function animal(scene,kind,scale){
 const root=new T.Group();
 root.scale.setScalar(scale);
 scene.add(root);
 const coat=palette[kind],dog=kind==='dog',cow=kind==='cow';
 part(root,sphere,coat,0,.87,0,.35,.34,cow?.82:.66);
 if(cow)part(root,sphere,palette.cream,.13,.88,-.24,.27,.31,.34);
 const neck=new T.Group();
 neck.position.set(0,.94,.47);root.add(neck);
 part(neck,sphere,coat,0,.17,.12,.18,dog?.22:.39,.19).rotation.x=.38;
 part(neck,sphere,coat,0,.38,.26,.19,.18,.24);
 part(neck,sphere,palette.dark,0,.36,.47,.12,.087,.088);
 for(const side of [-1,1]){
  part(neck,sphere,palette.dark,.145*side,.42,.34,.022,.022,.022);
  part(neck,sphere,coat,.19*side,.48,.20,.16,.065,.077).rotation.z=side*.5;
  if(!dog)part(neck,horn,palette.cream,.13*side,.58,.183,.038,cow?.19:.24,.042).rotation.z=-side*.40;
 }
 const tail=part(root,cube,coat,0,.92,-.7,.058,.41,.054);
 tail.rotation.x=dog?.78:.38;
 const legs=[];
 for(const side of [-1,1])for(const front of [-1,1]){
  const pivot=new T.Group();pivot.position.set(side*.22,.775,front*.43);root.add(pivot);
  part(pivot,cube,coat,0,-.33,0,.10,.67,.105);
  part(pivot,cube,palette.dark,0,-.69,.021,.12,.16,.16);
  legs.push(pivot);
 }
 return {root,neck,tail,legs};
}

const habitats=[
 {kind:'cow',x:-361,z:95,count:4,rx:18,rz:10,scale:1.02},
 {kind:'deer',x:-172,z:217,count:4,rx:22,rz:16,scale:1.01},
 {kind:'dog',x:-107,z:-118,count:2,rx:9,rz:2,scale:1},
 {kind:'dog',x:50,z:57,count:2,rx:23,rz:2.3,scale:1},
];

export function makeWildlife(scene){
 const herd=habitats.flatMap(({kind,x,z,count,rx,rz,scale})=>Array.from({length:count},(_,i)=>({
  ...animal(scene,kind,scale*(.87+i*.064)),x,z,rx,rz,phase:i/count*Math.PI*2,kind,
 })));
 let ready=0;
 for(const kind of new Set(habitats.map(h=>h.kind)))blenderAsset(kind).then(model=>{
  if(!model)return;
  for(const member of herd.filter(member=>member.kind===kind)){
   const {root}=member,visual=model.clone(),joint=key=>visual.getObjectByName(kind+key);
   const legs=[0,1,2,3].map(i=>joint('Leg'+i)),tail=joint('Tail'),neck=joint('Neck');
   if(!legs.every(Boolean)||!tail||!neck)continue;
   root.clear();root.add(visual);Object.assign(member,{legs,tail,neck});
   document.documentElement.dataset.herd=String(++ready);
  }
 });
 return {
  update(time,player){
   for(const member of herd){
    const {root,neck,tail,legs,x,z,rx,rz,phase,kind}=member;
    const orbit=time*(kind==='dog'?.068:.041)+phase;
    const px=x+Math.sin(orbit)*rx,pz=z+Math.cos(orbit)*rz;
    const ds=member.spawned?Math.hypot(px-root.position.x,pz-root.position.z):0;
    member.spawned=true;
    member.step=((member.step||0)+ds*(kind==='dog'?6.4:4.1)/root.scale.x)%(2*Math.PI);
    root.position.set(px,.018,pz);
    root.rotation.y=Math.atan2(Math.cos(orbit)*rx,-Math.sin(orbit)*rz);
    root.visible=Math.hypot(player.x-px,player.z-pz)<340;
    if(!root.visible)continue;
    const stride=Math.sin(member.step+phase)*(kind==='dog'?.38:.28);
    legs.forEach((leg,i)=>{leg.rotation.x=(i===0||i===3?1:-1)*stride;});
    tail.rotation.z=Math.sin(time*3+phase)*.27;
    neck.rotation.x=Math.sin(time*1.25+phase)*.07+(kind==='cow'?.6:kind==='dog'?.23:.3)*Math.max(0,Math.sin(time*.47+phase))**4;
    neck.rotation.y=Math.sin(time*.95+phase)*.18;
   }
  },
 };
}
