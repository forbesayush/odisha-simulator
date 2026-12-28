import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {point,rites} from './conch.js';

export function decorate(scene,shade){
 const loader=new GLTFLoader(),flags=document.documentElement.dataset;
 const fallback=shade.children.slice();
 let count=0,head,ghost,glimpse;
 const paint=color=>new T.MeshBasicMaterial({color});
 const brass=new T.MeshStandardMaterial({color:0xb87325,metalness:.32,roughness:.4});
 const gold=paint(0xfcb141),orange=paint(0xff6737),ivory=paint(0xffedb8);
 const add=(parent,g,m,x,y,z)=>{
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 };
 const orb=new T.SphereGeometry(1,9,7);
 const ball=(parent,mat,x,y,z,w,h,d)=>{const b=add(parent,orb,mat,x,y,z);b.scale.set(w,h,d);return b;};
 const focus=new T.PointLight(0xffbf6c,0,6,1.7);scene.add(focus);
 const group=()=>{const o=new T.Group();scene.add(o);return o;};
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [at,color] of [[0,'#fffacc'],[.09,'#ffd482db'],[.3,'#ff802d60'],[1,'#db330000']])gradient.addColorStop(at,color);
 ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
 const haze=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true});
 const stations=rites.map((id,i)=>{
  const [,x,z]=point(id),base=group();
  base.position.set(x,0,z-.55);
  for(const [y,r,h] of [[.08,.49,.15],[.34,.33,.46],[.6,.56,.092]])
   add(base,new T.CylinderGeometry(r,r*1.08,h,24),brass,0,y,0);
  const border=add(base,new T.TorusGeometry(.554,.019,6,40),gold,0,.638,0);
  border.rotation.x=Math.PI/2;
  const petals=[];
  for(let j=0;j<12;j++){
   const angle=j*Math.PI/6;
   const petal=ball(base,j%2?orange:gold,Math.sin(angle)*1.03,.035,Math.cos(angle)*1.03,.092,.019,.25);
   petal.rotation.y=angle;petals.push(petal);
  }
  const fire=ball(base,ivory,0,.879,0,.027,.067,.027);
  const aura=new T.Sprite(haze);aura.scale.setScalar(.68);aura.position.copy(fire.position);base.add(aura);
  const water=[];
  if(i===1)for(const side of [-1,1]){
   const puddle=add(base,new T.CircleGeometry(side<0?.092:.067,24),paint(0x72e6e2),side*.226,.88,0);
   puddle.rotation.x=-Math.PI/2;water.push(puddle);
  }
  return {base,petals,fire,water,aura};
 });
 const lanterns=[];
 async function load(name,place){
  try{
   const {scene:root}=await loader.loadAsync('./assets/lanes/'+name+'.glb');
   const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
   const centre=bounds.getCenter(new T.Vector3());
   if(!Number.isFinite(size.y)||size.y<=0)throw Error('Empty model');
   root.traverse(o=>{if(o.isMesh){o.frustumCulled=true;
    if(o.material?.isMeshStandardMaterial){
     o.material.side=T.DoubleSide;
     if(name.startsWith('brass'))o.material.metalness=Math.min(.52,o.material.metalness);
    }
   }});
   function copy(parent,x,y,z,height,turn=0){
    const model=root.clone(),frame=new T.Group();
    model.position.sub(new T.Vector3(centre.x,bounds.min.y,centre.z));
    frame.add(model);frame.scale.setScalar(height/size.y);frame.rotation.y=turn;frame.position.set(x,y,z);
    parent.add(frame);return frame;
   }
   place(copy);
   flags.nightModels=String(++count);
  }catch(error){console.warn('Night market mesh unavailable',name,error);}
 }
 load('collector',copy=>{
  ghost=copy(shade,0,0,0,2.97);head=ghost.getObjectByName('Mask');
  if(!head)throw Error('Missing mask');
  fallback.forEach(o=>o.visible=false);
  glimpse=copy(scene,-7,0,24,2.4);glimpse.visible=false;
 });
 load('brass_diya_lantern',copy=>{
  for(let i=0;i<6;i++){
   const x=(i%2?1:-1)*6.9,z=47-i*7;
   const hanging=copy(scene,x,1.93,z,1.08,i*.6);
   add(scene,new T.CylinderGeometry(.014,.014,2.11,6),brass,x,4.05,z);
   const lamp=ball(scene,gold,x,2.16,z,.067,.12,.067);
   lanterns.push({hanging,lamp});
  }
 });
 load('brass_pot_01',copy=>{
  copy(stations[1].base,-.226,.647,0,.423);
  copy(stations[1].base,.226,.647,0,.31);
  for(const x of [-1,1])copy(scene,x*2.2,.01,4,.76);
 });
 load('dry_branches_medium_01',copy=>{
  for(const [x,z] of [[-7.1,52],[7.2,37],[-7.4,21],[7.7,11]]){
   const o=copy(scene,x,.02,z,.55,z);
   const span=new T.Box3().setFromObject(o).getSize(new T.Vector3());
   o.scale.multiplyScalar(2.5/Math.max(span.x,span.z));
  }
 });
 load('thali',copy=>{
  for(const i of [0,2])copy(stations[i].base,0,.647,0,.52);
  for(const x of [-1,1])copy(scene,1.62*x,.02,2.2,.75);
 });
 // Fine smoke trails and a path made of petals appear after the last lamp.
 const particles=new Float32Array(52*3);
 const smokeGeometry=new T.BufferGeometry();
 smokeGeometry.setAttribute('position',new T.BufferAttribute(particles,3));
 const incense=new T.Points(smokeGeometry,new T.PointsMaterial({color:0xffe7cd,size:.032,transparent:true,opacity:.38,depthWrite:false}));
 scene.add(incense);
 const petals=new T.InstancedMesh(orb,gold,72);scene.add(petals);
 const temp=new T.Object3D();
 for(let i=0;i<72;i++){
  temp.scale.set(.033,.015,.072);temp.position.set(Math.cos(i*35)*.72,.08,1+i*.087);
  temp.rotation.y=i;temp.updateMatrix();petals.setMatrixAt(i,temp.matrix);
 }
 const screen=group();
 for(let i=0;i<4;i++){
  const o=ball(screen,i%2?ivory:orange,0,0,0,.035,.024,.068);o.rotation.y=i*1.57;
 }
 return (p,t,calm,won)=>{
  const {r}=p,stage=rites.indexOf(p.status);
  const k=stage>=0?stage:Math.min(2,r.wards);
  const b=stations[k].base.position;
  focus.position.set(b.x+.6,1.8,b.z+.83);focus.intensity=stage>=0?5.7:r.bell?2.6:0;
  petals.visible=r.wards===3;
  if(ghost){
   const reach=calm?0:p.chase;
   ghost.rotation.x=.037*Math.sin(2*t)+reach*.24;
   ghost.rotation.z=calm?0:.046*Math.sin(t*1.68);
   ghost.position.y=.074+.071*Math.sin(t*2.92);
  }
  if(head){head.rotation.y=calm?0:.28*Math.sin(t*2);head.rotation.z=calm?0:.19*Math.sin(1.3*t);}
  if(glimpse){
   glimpse.visible=!!(r.difficulty&&r.radio&&!calm&&!won&&!p.ward&&stage<0&&
    ((p.z>32&&p.z<39&&r.lights===1)||(p.z>18&&p.z<22&&r.bell&&r.wards===0)));
   glimpse.position.set(p.z>32?6.88:-6.8,.05,p.z>32?27:13.4);
   glimpse.rotation.y=p.z>32?-.57:.78;
   if(stage>=0&&p.scare>0&&!calm&&r.difficulty){
    glimpse.visible=true;
    glimpse.position.set(b.x+(p.scare-.8)*1.6,-.69,b.z-1.56);
    glimpse.rotation.y=.18;
   }
  }
  for(const [i,{hanging,lamp}] of lanterns.entries()){
   hanging.rotation.z=calm?0:Math.sin(t*1.8+i)*.053;
   lamp.visible=!p.blackout||calm;
  }
  screen.visible=stage===0;
  screen.position.set(b.x,.87,b.z);
  screen.children.forEach((o,i)=>{o.position.set(.3*Math.cos(t+i*1.57),.05*Math.sin(2*t+i),.3*Math.sin(t+i*1.57));});
  for(const [i,{petals:row,fire,water,aura}] of stations.entries()){
   fire.visible=i!==1&&(r.wards>i||stage===i);
   fire.scale.y=.066+.012*Math.sin(t*8);
   fire.rotation.z=stage===2&&!calm?.28*Math.sin(p.beat*2.1):.08*Math.sin(t*4);
   aura.visible=fire.visible;aura.scale.setScalar(.62+.053*Math.cos(t*7));
   row.forEach((petal,j)=>{petal.visible=r.bell;petal.material=i<r.wards||stage===0&&i===0&&j<2*p.index?ivory:j%2?orange:gold;});
   water.forEach((o,j)=>{
    const fraction=stage===1?p.pots[j]/(j?3:5):r.wards>1?.92:0;
    o.visible=!!fraction;
    o.position.y=.65+(j?.31:.423)*(.68+.33*fraction);
   });
  }
  incense.visible=r.bell&&k!==1;
  if(incense.visible){
   incense.position.copy(b);
   for(let i=0;i<52;i++){
    const u=(i/52+t*.33)%1;
    particles[3*i]=.27+.11*Math.sin(6*u+t)*u+.034*Math.sin(i);
    particles[3*i+1]=1.14+u;particles[3*i+2]=-.2+u*.136*Math.cos(t+u*4);
   }
   smokeGeometry.attributes.position.needsUpdate=true;
  }
  return stage>=0?b:null;
 };
}
