import * as T from 'three';
import {roadGrip,isWater} from './world.js';
import {onSand} from './seaside.js';

// Stream deterministic meadow patches near the camera, even in free look.
export function grass(scene,obstacles,small){
 const clock={value:0},gust={value:0};
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{meadowTime:clock,meadowGust:gust});
  shader.vertexShader='uniform float meadowTime,meadowGust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
   float sway=sin(dot(center.xz,vec2(.47,.31))+meadowTime*2.4);
   transformed.x+=position.y*position.y*(.12+.29*meadowGust)*sway;
   transformed.y*=1.-smoothstep(${small?'26.,39.':'34.,51.'},distance(center.xz,cameraPosition.xz));
  `);
 };
 const geometry=new T.BufferGeometry(),points=[],colors=[];
 for(let i=0;i<7;i++){
  const a=i*2.399,x=Math.cos(a),z=Math.sin(a),w=.042+i*.003,h=.64+(i%3)*.18;
  points.push(x*.21-z*w,0,z*.21+x*w,x*.21+z*w,0,z*.21-x*w,x*.52,h,z*.52);
  colors.push(.24,.34,.19,.34,.49,.25,1,1,.83);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const cells=new Map(),tile=18,ring=small?2:3,n=small?78:238,transform=new T.Object3D(),tint=new T.Color();
 const populate=(mesh,ix,iz)=>{
  let seed=(Math.imul(ix,73856093)^Math.imul(iz,19349663)^12345)>>>0;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const ox=ix*tile,oz=iz*tile;
  const close=obstacles.filter(o=>Math.abs(o.x-ox-9)<o.r+12&&Math.abs(o.z-oz-9)<o.r+12);
  mesh.position.set(ox,-.087,oz);
  let count=0;
  for(let j=0;j<n;j++){
   const a=random()*tile,b=random()*tile,x=ox+a,z=oz+b;
   if(x>500||onSand(x,z)||isWater(x,z)||roadGrip(x,z)||roadGrip(x+.68,z)||roadGrip(x-.68,z)||roadGrip(x,z+.68)||roadGrip(x,z-.68)||close.some(o=>(x-o.x)**2+(z-o.z)**2<(o.r+1)**2))continue;
   const crop=x>-409&&x<-235&&z>18&&z<91;
   const thick=.5+.25*Math.cos(.49*x+Math.sin(.27*z))+.25*Math.sin(.65*z);
   const h=crop?.62:random()*.29+.11+.26*thick;
   transform.position.set(a,crop?.085:0,b);transform.rotation.y=random()*6.28;
   transform.scale.set(.46+random()*.52,h,.7);transform.updateMatrix();
   tint.setHSL(crop?.196:.184+.081*thick,.43+.19*random(),.29+random()*.142);
   mesh.setMatrixAt(count,transform.matrix);mesh.setColorAt(count++,tint);
  }
  mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.frustumCulled=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(9,.35,9),14);
 };
 const pool=[];let oldX,oldZ;
 return (eye,time,wind,day,cloud)=>{
  material.color.setScalar((.095+.86*day)*(1-.36*cloud));
  clock.value=time;gust.value=wind;
  const X=Math.floor(eye.x/tile),Z=Math.floor(eye.z/tile);
  if(X===oldX&&Z===oldZ)return;
  oldX=X;oldZ=Z;
  for(const [id,m] of cells)if(Math.abs(m.position.x/tile-X)>ring||Math.abs(m.position.z/tile-Z)>ring){pool.push(m);cells.delete(id);}
  let blades=0;
  for(let x=X-ring;x<=X+ring;x++)for(let z=Z-ring;z<=Z+ring;z++){
   const id=x+','+z;
   if(!cells.has(id)){
    const m=pool.pop()||new T.InstancedMesh(geometry,material,n);
    if(!m.parent)scene.add(m);
    populate(m,x,z);cells.set(id,m);
   }
   blades+=cells.get(id).count*7;
  }
  document.documentElement.dataset.blades=String(blades);
 };
}
