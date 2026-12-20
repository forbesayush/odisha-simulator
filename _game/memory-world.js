import {seatedVisitor} from './traveller.js';
import {prop} from './odisha-models.js';
import * as T from 'three';
import {human} from './stride.js';
import {apparition} from './mohini.js';
import {fields,unit,position,cell,nextStop} from './return-ticket.js';

function canvasTexture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
const gold=0xffb544,teal=0x50efd9,coal=0x11151f;
function room(level){
 const field=fields[level],root=new T.Group(),solid=[],neon=[];
 const swatch=[[0x385364,0x732a22,0x7f8782],[0x531f31,0x842336,0x6d4935],[0x265856,0x305645,0x907151]][level];
 let seed=level+29;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 function block(x,y,z,w,h,d,c,on=false,tilt=0){(on?neon:solid).push([x,y,z,w,h,d,c,tilt]);}
 const platform=level===0,theatre=level===1;
 const warm=[0xff9e5e,0xfc6326,0xa9e6ca][level];
 for(const i of field.walls){
  const {x,z}=position(i),edge=x===0||x===72||z===0||z===72;
  const height=edge?4.7:platform?2.96:theatre?2.53:2.78;
  const wall=theatre?swatch[0]:random()<.2?swatch[1]:swatch[0];
  block(x,height/2,z,4.51,height,4.51,wall);
  block(x,.2,z,4.54,.34,4.54,coal);
  block(x,height,z,4.58,.1,4.58,swatch[2]);
  block(x,height+.06,z,4.27,.04,4.27,coal);
  if(platform){
   block(x,.86,z,4.57,.12,4.57,0xf0dbab);
   for(const d of [-1,1]){
    block(x+d*2.26,1.84,z,.038,1.19,3.71,coal);
    for(let j=-1;j<=1;j++){
     block(x+d*2.29,1.87,z+j*1.22,.025,.95,1.07,random()<.16?warm:0x233444,random()<.18);
     for(let k=-1;k<=1;k++)block(x+d*2.32,1.8+k*.22,z+j*1.22,.035,.035,1.1,0x090e19);
    }
   }
  }else if(theatre){
   for(let j=-4;j<=4;j++)block(x+j*.49,height*.48,z+2.25,.24,height*.91,.13,0x821c25);
   block(x,2.28,z+2.31,4.3,.06,.04,gold,true);
   for(const d of [-1,1])block(x+d*1.99,height*.47,z+2.34,.22,height*.9,.3,0xb27a34);
  }else{
   block(x,.63,z,4.56,1.22,4.56,0x162a31);
   block(x,1.34,z,4.56,.07,4.56,0xe6c798);
   block(x,2.05,z+2.26,3.51,1.24,.04,0x101f22);
   for(let j=-3;j<=3;j++)block(x+j*.44,2.04,z+2.3,.045,1.24,.077,0x987d62);
  }
  if(field.walkable(i+17)&&i%3===0){
   block(x,height-.18,z+2.42,1.75,.095,.24,warm,true);
   block(x,.016,z+2.66,1.7,.02,.26,swatch[2]);
  }
 }
 for(let z=1;z<16;z++)for(let x=1;x<16;x++){
  const i=cell(x,z);if(!field.walkable(i))continue;
  const a=x*unit,b=z*unit;
  if(platform){
   for(const d of [-1,1])block(a+d*1.81,.012,b,.1,.024,4.51,0xcabb82);
   for(let j=0;j<8;j++)block(a-1.58,.012,b-2+j*.54,.13,.027,.15,0xeab333);
  }
  if(!theatre)for(let j=0;j<3;j++)block(a+random()*3-1.5,.014,b+random()*3-1.5,.2,.014,.29,0x9c937e,false,random()*2.6);
  if((i%4===0||theatre)&&field.walls.has(i-17)){
   for(const j of [-1,0,1]){
    const q=a+j*.91;
    block(q,.51,b-1.64,.83,.14,.73,swatch[1]);
    block(q,1,b-2,.83,1,.135,swatch[1]);
    for(const d of [-1,1])block(q+d*.33,.27,b-1.64,.065,.53,.61,coal);
   }
  }
 }
 for(const i of field.hides){
  const {x,z}=position(i);block(x,1.13,z-.77,1.55,2.27,.76,0x0a353a);
  block(x,2.28,z-.77,1.65,.081,.88,teal,true);
  for(let k=0;k<7;k++)block(x,1.55+.08*k,z-.376,1.11,.035,.025,0x396663);
  block(x+.52,.94,z-.37,.07,.23,.05,teal,true);
 }
 for(const [j,i] of field.spots.entries()){
  const {x,z}=position(i),key=j===5,exit=j===6;
  if(exit){
   for(const d of [-1,1])block(x+d,1.42,z-.72,.17,2.84,.22,0x1b2526);
   block(x,2.86,z-.72,2.18,.16,.24,teal,true);
   block(x,1.41,z-.79,1.86,2.78,.15,0x1c4346);
  }else{
   block(x,.94,z-.76,1.42,.1,.89,0x896043);
   for(const d of [-1,1])block(x+d*.53,.46,z-.76,.1,.94,.72,0x17222c);
   block(x,1.18,z-.8,key?.92:.58,key?.56:.35,.45,key?0x475c64:swatch[1]);
   block(x,1.18,z-.56,.42,.08,.031,key?teal:gold,true);
   for(const d of [-1,1])block(x+.23*d,1.19,z-.56,.035,.29,.042,coal);
  }
 }
 for(const [list,on] of [[solid,false],[neon,true]]){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),on?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.76}),list.length);
  const v=new T.Object3D();
  list.forEach(([x,y,z,w,h,d,c,tilt],i)=>{
   v.position.set(x,y,z);v.rotation.y=tilt;v.scale.set(w,h,d);v.updateMatrix();
   mesh.setMatrixAt(i,v.matrix);mesh.setColorAt(i,new T.Color(c));
  });
  root.add(mesh);
 }
 const floorTex=canvasTexture(512,512,g=>{
  g.fillStyle='#192125';g.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   g.fillStyle=theatre?((i+j)%2?'#632833':'#452630'):'hsl('+(platform?206:176)+' 17% '+(29+random()*11)+'%)';
   g.fillRect(i*64+1,j*64+1,62,62);
  }
  for(let n=0;n<44000;n++){
   g.fillStyle=n%2?'#010c212a':'#f0ecdc23';g.fillRect(random()*512,random()*512,random()*4+.5,1.4);
  }
  for(let j=0;j<18;j++){
   g.strokeStyle='#120e1366';g.beginPath();let x=random()*512,y=random()*512;
   g.moveTo(x,y);for(let k=0;k<12;k++)g.lineTo(x+=random()*9-4,y+=random()*6);g.stroke();
  }
 });
 floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(10,10);
 const floor=new T.Mesh(new T.PlaneGeometry(85,85),new T.MeshStandardMaterial({map:floorTex,bumpMap:floorTex,bumpScale:.079,roughness:theatre?.82:.33}));
 floor.rotation.x=-Math.PI/2;floor.position.set(36,0,36);root.add(floor);
 const poster=canvasTexture(1024,256,(g,w,h)=>{
  g.fillStyle=['#de993a','#571726','#105151'][level];g.fillRect(0,0,w,h);
  g.strokeStyle='#211720';g.lineWidth=18;g.strokeRect(3,3,w-6,h-6);
  g.fillStyle=platform?'#0e1525':'#ffe7b3';g.textAlign='center';g.font='bold 86px sans-serif';
  g.fillText(['PURI   /   02','KALINGA   TALKIES','CYCLONE   SHELTER'][level],w/2,119);
  g.font='bold 48px sans-serif';g.fillText(['LAST TRAIN    23 . 17','FINAL SHOW    23 . 17','ROLL CALL    23 . 17'][level],w/2,198);
 });
 if(level===2){
  const gate=position(field.spots[6]);
  prop(root,'broken-gate',gate.x,-.08,gate.z+3.55,0,12.8).catch(console.warn);
 }
 if(platform)prop(root,'railway',40.5,-.07,-10,0,30).catch(console.warn);
 const sign=new T.Mesh(new T.PlaneGeometry(6,1.5),new T.MeshBasicMaterial({map:poster,side:T.DoubleSide}));
 sign.position.set(40.5,3.5,54);root.add(sign);
 return root;
}
function lightMap(){
 return canvasTexture(128,128,g=>{
  const radial=g.createRadialGradient(64,64,0,64,64,64);
  for(const [n,a] of [[0,1],[.18,.48],[.47,.19],[1,0]])radial.addColorStop(n,'rgba(255,255,255,'+a+')');
  g.fillStyle=radial;g.fillRect(0,0,128,128);
 });
}
export function memoryWorld(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.04,118);
 const sky=new T.Color(),fog=new T.FogExp2(0x182b37,.043);scene.fog=fog;scene.background=sky;
 const visitor=seatedVisitor(scene);
 const cast={},rooms=[],glow=lightMap();
 for(const id of ['mousa','mousi']){
  const root=new T.Group();scene.add(root);cast[id]={root};
  human(id).then(body=>{if(body){cast[id].body=body;root.add(body.model);}});
 }
 let mohini,vimla;
 const ghost=new T.Group();scene.add(ghost);
 apparition().then(o=>{mohini=o;ghost.add(o.root);document.documentElement.dataset.mohini='ready';})
 .catch(e=>{console.warn('Mohini missing',e);document.documentElement.dataset.mohini='failed';});
 apparition(true).then(o=>{
  vimla=o;ghost.add(o.root);document.documentElement.dataset.vimla='ready';
 }).catch(e=>console.warn('Second apparition unavailable',e));
 const marker=new T.Mesh(new T.OctahedronGeometry(.29),new T.MeshBasicMaterial({color:gold}));scene.add(marker);
 const circle=new T.Mesh(new T.RingGeometry(1.23,1.33,48),new T.MeshBasicMaterial({color:gold}));circle.rotation.x=-Math.PI/2;scene.add(circle);
 const moon=new T.DirectionalLight(0xa4d9fc,1.34);moon.position.set(6,10,-6);
 const skyLight=new T.HemisphereLight(0xaccaff,0x75554b,.94);
 const torch=new T.PointLight(0xffcd8a,18,10,1.8);
 const red=new T.PointLight(0xff2a16,36,9,1.8);
 const track=new T.SpotLight(0xffe1ab,49,17,.52,.69,1.55);
 const exit=new T.PointLight(gold,14,7);
 scene.add(moon,skyLight,torch,red,track,track.target,exit);
 const shroud=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff2516,blending:T.AdditiveBlending,opacity:.26,transparent:true,depthWrite:false}));
 shroud.scale.set(4,4,1);scene.add(shroud);
 const footprints=new T.InstancedMesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({color:0x84dbd3}),36);
 const matrix=new T.Object3D();scene.add(footprints);
 const surface=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({map:glow,color:0x000000,transparent:true,opacity:.88,depthWrite:false}));
 surface.rotation.x=-Math.PI/2;surface.scale.set(.9,1.03,1);scene.add(surface);
 const ash=new Float32Array(420*3);
 for(let i=0;i<ash.length;i++)ash[i]=Math.sin(i*143.7)*14;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(ash,3));
 const flakes=new T.Points(g,new T.PointsMaterial({color:0xb1e4e9,size:.037,transparent:true,opacity:.54}));scene.add(flakes);
 let before;
 return function draw(renderer,p,t,hero,view,calm,shot,bright,hints){
  const m=p.memory,l=m.level,portrait=innerWidth<innerHeight;
  const film=p.status==='reveal',scare=p.status==='snare',close=film||scare;
  visitor(p,t,calm,close);
  const u=p.x,v=p.z;
  if(l!==before){
   rooms[l]??=room(l);scene.add(rooms[l]);rooms.forEach((o,i)=>o.visible=i===l);before=l;
   sky.set([0x102437,0x2e1019,0x113336][l]);fog.color.copy(sky);
  }
  camera.aspect=innerWidth/innerHeight;
  camera.fov=close?51:portrait?65:57;
  for(const [id,o] of Object.entries(cast)){
   o.root.visible=!close&&id===hero&&!p.hidden;
   o.root.position.set(u,0,v);o.root.rotation.y=p.yaw;o.body?.pose(p.phase,Math.min(1,p.speed*.54),p.running?1:0,false,'',0,0,t);
  }
  const [,x,z]=nextStop(p);
  marker.position.set(x,2.04+Math.sin(t*2.5)*.13,z);marker.rotation.y=t;
  marker.visible=circle.visible=!close;circle.position.set(x,.049,z);exit.position.set(x,2.21,z);
  surface.visible=!p.hidden&&!close;surface.position.set(u,.059,v);
  let at=0;
  if(!close&&hints)for(let j=1;j<Math.min(13,m.route.length);j++){
   const a=position(m.route[j-1]),b=position(m.route[j]);
   for(let k=0;k<3;k++){
    matrix.position.set(a.x+(b.x-a.x)*(k+.45)/3,.047,a.z+(b.z-a.z)*(k+.45)/3);
    matrix.rotation.set(-Math.PI/2,0,Math.atan2(b.x-a.x,b.z-a.z));matrix.scale.set(.063,.146,1);
    matrix.updateMatrix();footprints.setMatrixAt(at++,matrix.matrix);
   }
  }
  footprints.count=at;footprints.instanceMatrix.needsUpdate=true;footprints.frustumCulled=false;
  const dim=!calm&&m.fright>0;
  fog.density=close?.046:bright?.023:.037;
  skyLight.intensity=(bright?1.32:.73)*(dim?.4:1);moon.intensity=close?.89:1.41;
  const spirit=l===1&&vimla?vimla:mohini;
  if(mohini)mohini.root.visible=spirit===mohini;
  if(vimla)vimla.root.visible=spirit===vimla;
  ghost.visible=!!spirit;ghost.position.set(p.shadow.x,0,p.shadow.z);ghost.rotation.y=m.foeYaw;
  torch.position.set(u,1.95,v+.47);torch.intensity=p.lamp&&!p.hidden?11:1.7;
  track.position.set(u,1.78,v);track.target.position.set(u+Math.sin(p.yaw)*6,.28,v+Math.cos(p.yaw)*6);
  track.intensity=p.lamp&&!p.hidden?58:0;
  let reach=m.flash>0?1:p.chase,turn=0;
  if(close){
   // A single continuous dolly, a nearly silent turn, then a cut to the passenger.
   const a=40.5,b=60.5,hit=scare||shot>5.3&&!calm;
   const drift=calm?0:Math.sin(t*1.7)*.045;
   ghost.position.set(a,0,b);
   ghost.rotation.y=hit||calm?0:Math.PI*(1-T.MathUtils.smoothstep(shot,2.6,4.9));
   const offset=hit?(scare?.94:1.32)+Math.max(0,6.6-shot)*.07:calm?4.2:Math.max(3,8.5-shot*1.08);
   camera.position.set(a+(hit?drift:calm?.52:1.15-.17*shot),hit?1.7:1.53+drift,b+offset);
   camera.lookAt(a,hit?1.732:1.43,b);
   track.position.copy(camera.position);track.target.position.set(a,1.61,b);track.intensity=hit?3.1:23;
   torch.position.set(a-.78,hit?1.44:2.78,b+1.13);
   torch.intensity=hit?4.9:7.4;turn=calm?0:Math.sin(shot*1.2)*.33;
   reach=hit?.98:calm?.08:.23;
  }else{
   // Probe both sides of the shoulder rig before backing up to a wall.
   const sign=view===1?-1:1,extent=view===2?2.15:portrait?3.92:3.34;
   let back=0;
   for(let i=.08;i<=extent;i+=.08){
    const row=Math.round((v+sign*i)/unit);
    if([u-.06,u+.55].some(x=>m.field.walls.has(cell(Math.round(x/unit),row))))break;
    back=i;
   }
   if(back<.87)cast[hero].root.visible=false;
   camera.position.set(u+Math.min(.42,back*.22),back<.87?1.6:1.91,v+sign*back);
   camera.lookAt(u,back<.87?1.45:1.12,v-sign*4.3);
  }
  spirit?.pose(t,reach,turn,calm);
  red.position.copy(ghost.position);red.position.y=1.66;red.position.z-=.93;
  red.intensity=close?44:dim?49:14;
  shroud.position.copy(red.position);
  flakes.position.set(close?40.5:u,1+(t*.36)%5,close?60:v);
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
 };
}
