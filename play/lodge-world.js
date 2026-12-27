import * as T from 'three';
import {orbit} from './night-camera.js';
import {walls,blocked,exits,gap} from './lodge.js';
import {placeFreeProp,makeHandheldTorch} from './free-props.js';

export function lodgeWorld(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.045,55);
 scene.background=new T.Color(0x090f17);scene.fog=new T.FogExp2(0x0c1922,.028);
 const boxGeo=new T.BoxGeometry(),dummy=new T.Object3D(),batches=new Map();
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.76});
 const lit=color=>new T.MeshBasicMaterial({color});
 const wood=mat(0x623b2e),iron=mat(0x273030),brass=mat(0xe89a42),blue=mat(0x22454b),cream=mat(0xe5ccb0),linen=mat(0xb9ada0);
 const gold=lit(0xffd692),red=lit(0xff3a1a),green=lit(0x83ffd7);
 const put=(o,x,y,z)=>{o.position.set(x,y,z);scene.add(o);return o;};
 function box(m,x,y,z,w,h,d,dynamic=false){
  if(dynamic){
   const o=put(new T.Mesh(boxGeo,m),x,y,z);o.scale.set(w,h,d);return o;
  }
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
  if(!batches.has(m))batches.set(m,[]);
  batches.get(m).push(dummy.matrix.clone());
 }
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
 }
 function grain(c,w,h,count){
  for(let i=0;i<count;i++){
   c.fillStyle=i%2?'#0002':'#fff1';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*4);
  }
 }
 const floor=canvas(512,512,(c,w,h)=>{
  c.fillStyle='#242221';c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.fillStyle=(i+j)%2?'#785f55':'#bda88e';c.fillRect(128*i+1,128*j+1,126,126);
   c.strokeStyle='#503d3880';c.strokeRect(128*i+9,128*j+9,110,110);
  }
  grain(c,w,h,34000);
 });
 floor.repeat.set(5,12.5);
 const plaster=canvas(512,512,(c,w,h)=>{
  c.fillStyle='#a8977a';c.fillRect(0,0,w,h);grain(c,w,h,32000);
  for(let i=0;i<800;i++){
   c.fillStyle='#2418080c';c.fillRect(Math.random()*w,0,3+Math.random()*14,Math.random()**3*370);
  }
 });
 plaster.repeat.set(3,1);
 const wall=new T.MeshStandardMaterial({map:plaster});
 box(new T.MeshStandardMaterial({map:floor,roughness:.36}),0,-.05,-16,16,.1,40);
 box(iron,0,3.66,-16,16,.12,40);
 for(const [x,z,w,d] of walls){
  if(Math.min(w,d)>.3)continue;
  box(wall,x,1.8,z,w,3.6,d);box(blue,x,.57,z,w+.035,1.14,d+.035);
  for(const y of [.12,1.12,3.47])box(wood,x,y,z,w+.09,.09,d+.09);
 }
 function sign(label,x,y,z,w,h=.37,rot=0){
  const map=canvas(512,112,c=>{
   c.fillStyle='#0e2929';c.fillRect(0,0,512,112);c.strokeStyle='#dfa761';c.lineWidth=4;c.strokeRect(6,6,500,100);
   c.fillStyle='#ffe8bc';c.textAlign='center';c.font='bold 56px Georgia';c.fillText(label,256,76,474);
  });
  put(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map})),x,y,z).rotation.y=rot;
 }
 const lamp=(color,x,y,z,power,d)=>put(new T.PointLight(color,power,d,1.7),x,y,z);
 const sky=new T.HemisphereLight(0xb7d4ee,0x9f6e50,.86);scene.add(sky);
 const spot=put(new T.SpotLight(0xffdfa3,52,16,.65,.6,1.45),0,1,0);scene.add(spot.target);
 const amber=lamp(0xff9d4b,-1.1,2.6,.8,17,10),cold=lamp(0x8cdafa,0,2,-9,18,12);
 const alarm=lamp(0xff4a17,0,2.3,-20,18,13),exit=lamp(0x74d6e6,0,2,-32,25,12);
 const hand=lamp(0xffcd83,0,1,0,5,5);
 // Teak reception, open register, brass service bell and the key rack.
 box(wood,-2,.53,0,3,1.06,1);box(iron,-2,1.066,0,3.12,.09,1.13);
 for(let i=0;i<19;i++)box(brass,-3.42+i*.158,.51,.51,.016,.81,.02);
 for(const x of [-2.56,-2.13])box(cream,x,1.13,0,.415,.035,.61);
 for(let i=0;i<9;i++)box(iron,-2.13,1.151,i*.052-.2,.34,.004,.007);
 const round=(m,x,y,z,r,h)=>put(new T.Mesh(new T.CylinderGeometry(r,r,h,28),m),x,y,z);
 round(iron,-1.25,1.14,.29,.18,.055);
 put(new T.Mesh(new T.SphereGeometry(.15,24,12,0,Math.PI*2,0,Math.PI/2),brass),-1.25,1.17,.29);
 round(gold,-1.25,1.34,.29,.04,.055);
 box(wood,-4.45,1.74,-2.79,2.54,1.72,.18);
 for(let i=0;i<18;i++)box(i%4?brass:iron,-5.42+i%6*.38,1.22+Math.floor(i/6)*.45,-2.66,.095,.19,.08);
 sign('NUANAI   /   FOREST  LODGE',0,2.94,-2.78,4.6,.62);
 box(blue,4,.38,1,2,.74,1);box(wood,4,.93,.57,2,.56,.14);
 const rain=canvas(256,512,(c,w,h)=>{
  c.fillStyle='#39586c';c.fillRect(0,0,w,h);grain(c,w,h,4600);
  for(let i=0;i<320;i++){c.fillStyle='#ddfbff44';c.fillRect(Math.random()*w,Math.random()*h,1,Math.random()*29);}
 });
 const glass=new T.MeshBasicMaterial({map:rain});
 for(const s of [-1,1]){
  for(const z of [0,-8,-14,-32]){
   box(glass,s*7.81,2.12,z,.04,2,3.6);
   for(let i=-3;i<=3;i++)box(iron,s*7.74,2.12,z+i*.59,.11,2.18,.045);
   for(const y of [1.14,2.14,3.12])box(wood,s*7.74,y,z,.14,.085,3.65);
  }
  box(wood,s*6.5,.31,-5,1.5,.62,3);box(linen,s*6.5,.72,-5,1.46,.22,2.96);
  box(cream,s*6.5,.9,-4,1,.17,.54);box(blue,s*6.5,.86,-5.8,1.45,.11,1.27);
  box(wood,s*6,.5,-10.21,2,1,.98);box(iron,s*6,1.04,-10.21,2.1,.08,1);
  box(blue,s*6.4,.54,-16.6,2,1.08,1.6);
  for(const z of [-8,-14]){
   for(const off of [-1.21,1.21])box(wood,s*2.8,1.31,z+off,.32,2.62,.16);
   box(wood,s*2.8,3.09,z,.32,1.02,2.56);
   sign(z===-8?(s<0?'03   •   KEEPER':'04   •   NURSE'):(s<0?'LINEN':'SECURITY'),s*2.62,2.85,z,2.2,.4,-s*Math.PI/2);
  }
 }
 for(let i=0;i<6;i++)box(i%2?cream:linen,-6.4,1.16+i*.1,-16.6,1.4,.09,1);
 for(const [x,z] of [[-5.9,-10.54],[6,-10.54]]){
  sign(x<0?'03   /   SPARES':'04   /   NIGHT DUTY',x,2.44,z,2.5);
 }
 box(iron,-6,1.21,-10,.76,.24,.41);const spare=box(gold,-6,1.38,-10,.48,.09,.13,true);
 const clock=round(cream,6,1.64,-10,.52,.12);clock.rotation.x=Math.PI/2;
 const minute=put(new T.Group(),6,1.64,-9.91);
 const needle=new T.Mesh(boxGeo,iron);needle.position.y=.19;needle.scale.set(.035,.4,.025);minute.add(needle);
 box(wood,6.12,1.7,-9.9,.27,.048,.03,true).rotation.z=.46;
 for(let j=0;j<12;j++)box(iron,6+Math.sin(j*Math.PI/6)*.44,1.64+Math.cos(j*Math.PI/6)*.44,-9.92,.04,.045,.02);
 // Security display takes a separate exposure, leaving the real corridor empty.
 const feed=new T.WebGLRenderTarget(384,224),cctv=new T.PerspectiveCamera(60,384/224,.1,48);
 box(iron,-1.95,1.78,-17.7,1.46,1.05,.26);
 const tv=box(new T.MeshBasicMaterial({map:feed.texture,color:0xaaffdd}),-1.95,1.78,-17.55,1.29,.84,.02,true);
 sign('CAM   02',-1.95,2.51,-17.52,1.32,.27);
 box(iron,1.9,1.1,-17.65,1.55,2.2,.6);
 sign('RADIO   /   MAINS',1.9,2.52,-17.31,1.67);
 for(let j=0;j<5;j++)box(j===2?red:cream,1.42+j*.24,1.6,-17.3,.16,.4,.15);
 const shutter=box(blue,0,1.8,-18,5.6,3.6,.17,true);
 const lamps=[];
 for(let z=-2;z>-36;z-=4){
  box(wood,0,3.43,z,5.5,.17,.24);
  lamps.push(box(gold,0,3.28,z,1.43,.12,.28,true));
  for(const s of [-1,1]){
   if(z< -18&&z> -28){
    box(wood,s*2.6,1.36,z, .2,2.72,2);
    box(brass,s*2.45,1.12,z+.7,.16,.08,.21);
   }
  }
 }
 // A hand-written shift book and battery set remain usable with the mains off.
 const page=box(gold,-6.16,1.82,-15.73,.78,.56,.085,true);
 box(wood,-6.16,1.79,-15.87,.88,.72,.16);
 for(let j=0;j<5;j++)box(iron,-6.22,1.96-.073*j,-15.67,.46-(j%2)*.13,.016,.01);
 sign('NIGHT LOG',-6.16,2.53,-15.75,1.98,.49);
 box(wood,-1.94,.86,-17.59,1.36,.5,.33);
 for(let i=0;i<14;i++)box(iron,-2.49+i*.04,.88,-17.4,.017,.35,.035);
 const radioLed=box(red,-1.6,.97,-17.4,.45,.11,.04,true);
 for(let i=0;i<3;i++)box(brass,-1.77+i*.18,.77,-17.4,.11,.1,.06);
 const vents=[];
 for(const s of [-1,1]){
  box(blue,s*2.51,1.33,-22,.24,2.66,1.94);
  for(const z of [-22.85,-22,-21.15])box(brass,s*2.37,1.32,z,.03,2.6,.034);
  for(let j=0;j<7;j++)box(iron,s*2.36,1.94-j*.065,-22,.035,.031,1.38);
  sign('LINEN',s*2.35,2.22,-22,1.49,.35,-s*Math.PI/2);
  vents.push(box(green,s*2.35,2.56,-22,.05,.085,1.62,true));
 }
 // Fans coast to a stop when the shutter trips.
 const fans=[1,-7,-14,-31].map(z=>{
  const blades=put(new T.Group(),0,2.95,z);
  round(iron,0,3.33,z,.041,.6);round(brass,0,2.99,z,.19,.16);
  for(let j=0;j<3;j++){
   const pivot=new T.Group(),blade=new T.Mesh(boxGeo,wood);
   blade.position.x=.64;blade.scale.set(1.01,.03,.24);blade.rotation.x=.1;
   pivot.add(blade);pivot.rotation.y=j*2*Math.PI/3;blades.add(pivot);
  }
  return blades;
 });
 // Rain-streaked drapes share a single cloth mesh. Displace only the hem.
 const curtain=new T.PlaneGeometry(.92,2.39,20,7);
 const pos=curtain.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,Math.sin(pos.getX(i)*29)*.086);
 curtain.computeVertexNormals();
 const fabric=new T.MeshStandardMaterial({color:0x75534b,side:T.DoubleSide,roughness:1});
 const drapes=[];
 for(const s of [-1,1])for(const z of [0,-8,-14,-32])for(const edge of [-1,1]){
  const cloth=put(new T.Mesh(curtain,fabric),s*7.45,1.96,z+edge*1.52);
  cloth.rotation.order='YXZ';cloth.rotation.y=-s*Math.PI/2;drapes.push(cloth);
 }
 const indicators=exits.map(x=>{
  box(wood,x,1.42,-35.78,2.33,2.84,.2);
  for(const y of [.71,1.94])box(iron,x,y,-35.64,1.93,1.05,.08);
  box(brass,x+.84,1.12,-35.53,.25,.08,.19);sign('RIVER  EXIT',x,2.04,-35.55,1.63);
  return box(red,x,3.06,-35.6,.62,.12,.12,true);
 });
 for(const [m,list] of batches){
  const o=new T.InstancedMesh(boxGeo,m,list.length);list.forEach((a,i)=>o.setMatrixAt(i,a));scene.add(o);
 }
 // Bundled CC0 props from Poly Haven & KayKit (build-time fetch, silent fallback if absent).
 placeFreeProp(scene,'vintage_oil_lamp.glb',{x:-3.12,y:1.11,z:.16,height:.42,rotY:.3});
 placeFreeProp(scene,'book_set.glb',{x:-2.92,y:1.11,z:-.28,height:.18,rotY:-.22});
 placeFreeProp(scene,'cabinet_medium.glb',{x:4.1,y:0,z:-2.35,height:1.35,rotY:Math.PI});
 placeFreeProp(scene,'lantern_01.glb',{x:-5.25,y:1.10,z:-10.22,height:.44,rotY:.4});
 placeFreeProp(scene,'lantern_01.glb',{x:2.65,y:0,z:-34.85,height:.48,rotY:-.3});
 placeFreeProp(scene,'book_set.glb',{x:5.22,y:1.08,z:-10.21,height:.20,rotY:.35});
 placeFreeProp(scene,'cabinet_medium.glb',{x:-6.6,y:0,z:-1.6,height:1.32,rotY:Math.PI/2});
 placeFreeProp(scene,'cabinet_medium.glb',{x:6.6,y:0,z:-1.6,height:1.32,rotY:-Math.PI/2});
 placeFreeProp(scene,'bookcase_open.glb',{x:6.1,y:0,z:-2.55,height:1.78,rotY:0});
 placeFreeProp(scene,'chair.glb',{x:-2.1,y:0,z:-1.35,height:.88,rotY:.12});
 placeFreeProp(scene,'chair.glb',{x:4.25,y:0,z:-1.15,height:.88,rotY:-.45});
 placeFreeProp(scene,'chest.glb',{x:-6.8,y:0,z:-8.9,height:.62,rotY:Math.PI/2});
 placeFreeProp(scene,'candle_triple.glb',{x:-1.72,y:1.11,z:.22,height:.28,rotY:.2});
 placeFreeProp(scene,'candle_triple.glb',{x:5.3,y:1.08,z:-9.9,height:.28,rotY:-.3});
 for(const z of [-12,-20,-28]){
  placeFreeProp(scene,'caged_hanging_light.glb',{x:0,y:3.56,z,height:.48,hang:true});
 }
 let exposure,handheld;
 return (renderer,p,view,player,ghost,calm)=>{
  if(player.parent!==scene)scene.add(player);
  if(!handheld){
   handheld=makeHandheldTorch();
   handheld.group.position.set(-.33,.98,.26);
   handheld.group.rotation.x=-.22;
   player.add(handheld.group);
  }
  handheld.update(p.t,p.lit&&!p.hidden&&!p.grab,p.flash>0?1:0);
  if(ghost&&ghost.root.parent!==scene)scene.add(ghost.root);
  const hunting=p.stage===4,black=hunting&&p.wait>0,near=hunting?Math.max(0,1-gap(p)/11):0;
  const yaw=view.yaw+(p.rear?Math.PI:0),s=Math.sin(yaw),c=Math.cos(yaw);
  page.material=p.found?linen:gold;radioLed.material=p.sent?green:p.found?gold:red;
  vents.forEach((v,i)=>v.material=p.searched[i]?red:green);
  const age=p.t-(p.blackoutAt??p.t);
  const spin=hunting?(p.blackoutAt??p.t)+.43*(1-Math.exp(-age/.43)):p.t;
  fans.forEach((b,i)=>b.rotation.y=spin*(calm?.7:2.9+i*.41));
  drapes.forEach((m,i)=>m.rotation.x=calm?0:.075*Math.sin(p.t*1.14+i*.82));
  const sway=calm?0:near*Math.sin(p.t*5)*.019;
  rain.offset.y=p.t*.52;minute.rotation.z=-p.minute*Math.PI/3;spare.visible=p.stage<3;
  shutter.position.y=hunting?1.8+4.2*Math.min(1,age*3):1.8;lamps.forEach((m,i)=>{
   const z=-2-4*i;
   m.visible=!black&&(hunting?z<p.gz-1:i<5&&z<p.z+6);
   m.material=hunting&&i<7?red:gold;
  });
  indicators.forEach((m,i)=>m.material=i===p.door&&p.pulse>0?green:red);
  sky.intensity=black?.135:.82;amber.intensity=black||hunting?0:Math.max(0,Math.min(17,(p.z+10)*3));
  cold.intensity=black?0:hunting?Math.max(0,18+(p.gz+8)*3):18;
  alarm.intensity=black?0:hunting?22+sway*180:8;exit.intensity=hunting?26:4;
  hand.position.set(p.x,1.86,p.z);hand.intensity=black?.15:p.lit?5:1;
  spot.position.set(p.x,.99,p.z);spot.target.position.set(p.x-6*s,1-4*view.pitch,p.z-6*c);
  spot.intensity=black?0:p.flash>0?130:p.lit?45:0;
  player.position.set(p.x,.02,p.z);player.rotation.y=Math.PI+p.face;player.visible=true;
  if(ghost){
   const g=ghost.root;
   ghost.pose(p.t,p.grab?1.08:p.stun?0:p.alert?.91:.35,p.grab||p.alert?0:.53*Math.sin(p.t*3),calm);
   if(exposure!==p&&p.stage===3&&p.z< -11.1&&Math.abs(p.x)<2.5&&renderer.setRenderTarget){
    g.visible=true;g.position.set(p.x,.01,p.z+1.4);g.rotation.y=Math.PI;
    cctv.position.set(0,2.7,-17.3);cctv.lookAt(p.x,1.2,p.z+.62);
    tv.visible=false;const prev=renderer.getRenderTarget();
    try{renderer.setRenderTarget(feed);renderer.render(scene,cctv);exposure=p;}
    finally{renderer.setRenderTarget(prev);tv.visible=true;}
   }
   g.visible=hunting&&!black;g.position.set(p.gx,.03,p.gz);g.rotation.y=Math.atan2(p.x-p.gx,p.z-p.gz);
  }
  camera.aspect=innerWidth/innerHeight;camera.fov=(p.first?76:67)+(calm?0:near*9+p.speed*.63);
  const reach=orbit(camera,p.x,p.z,view,p.first?0:2.61,.44,(x,z)=>blocked(p,x,z,.1),0,p.rear?Math.PI:0);
  if(reach<.76){player.visible=false;camera.position.y=1.55;}
  camera.position.y=Math.min(3.21,camera.position.y);
  if(p.hidden){
   player.visible=false;
   camera.position.set(2.31*p.hidden,1.69,-22);
   camera.lookAt(0,1.48,Math.max(-24,Math.min(-19,p.gz)));
   camera.fov=78;
  }
  if(p.grab&&!calm){
   // Reverse to the victim's eye line as the rig reaches forward.
   player.visible=false;
   const d=Math.max(.001,gap(p)),dx=(p.gx-p.x)/d,dz=(p.gz-p.z)/d;
   const u=Math.min(1,p.grab*2.7),reach=1.23-.31*u;
   camera.position.set(p.gx-dx*reach,1.66-.055*u,p.gz-dz*reach);
   camera.lookAt(p.gx,1.74,p.gz);camera.rotateZ(.065*u);
   hand.position.set(p.gx-dx*.7,1.76,p.gz-dz*.7);hand.intensity=1.16;
   camera.fov=76-8*u;
  }
  camera.rotateZ(sway);camera.updateProjectionMatrix();renderer.render(scene,camera);
 };
}
