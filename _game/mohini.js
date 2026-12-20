import {model,worldGeometry} from './odisha-models.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Mohini by unalien.gaming, CC BY 4.0. Preserve the source GLB, build a
// separate skeleton for the head, arms and drape in the game's coordinates.
export async function apparition(vimla=false){
 const src=vimla?await model("vimla"):(await new GLTFLoader().loadAsync('./assets/lanes/mohini.glb')).scene;
 const box=new T.Box3().setFromObject(src,true),c=box.getCenter(new T.Vector3());
 const root=new T.Group(),bones=[];
 const joint=(name,x,y,z,parent)=>{
  const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b;
 };
 const pelvis=joint('root',0,0,0,root),chest=joint('chest',0,1.12,0,pelvis),head=joint('head',0,.56,0,chest);
 const arms=[-1,1].map((d,i)=>{
  const shoulder=joint('arm'+i,d*.19,.49,0,chest);
  const elbow=joint('elbow'+i,d*(vimla?.36:.19),vimla?0:-.26,0,shoulder);
  return {shoulder,elbow};
 });
 const hem=joint('hem',0,.95,0,pelvis);
 root.updateMatrixWorld(true);
 const rig=new T.Skeleton(bones),identity=new T.Matrix4();
 const smooth=T.MathUtils.smoothstep;
 src.traverse(o=>{
  if(!o.isMesh)return;
  const geo=worldGeometry(o,o.matrixWorld);
  geo.translate(-c.x,-box.min.y,-c.z);geo.scale(...Array(3).fill(2/(box.max.y-box.min.y)));
  const pos=geo.attributes.position,indices=[],weights=[];
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),w=Math.abs(x),side=x<0?3:5;
   let a=0,b=1,f=smooth(y,1.02,1.49);
   if(vimla&&w>.185&&y>1.38&&y<1.81){
    a=1;b=side;f=smooth(w,.185,.29);
    if(w>.49){a=side;b=side+1;f=smooth(w,.49,.61);}
   }else if(y>1.64&&w<.26){a=1;b=2;f=smooth(y,1.67,1.78);}
   else if(!vimla&&w>.18&&y>.93&&y<1.7&&!/Saree|Pallo/.test(o.name)){
    a=1;b=side;f=smooth(w,.18,.29);
    if(w>.33){a=side;b=side+1;f=smooth(w,.33,.423);}
   }else if(y<1.02){a=0;b=7;f=1-smooth(y,.26,1.02);}
   indices.push(a,b,0,0);weights.push(1-f,f,0,0);
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const material=o.material.clone();
  if(/Saree|Pallo/.test(o.name)){material.color.set(0xa60e23);material.roughness=.6;}
  const mesh=new T.SkinnedMesh(geo,material);mesh.name=o.name;mesh.frustumCulled=false;
  mesh.bind(rig,identity);root.add(mesh);
 });
 if(root.children.length<2||!vimla&&root.children.length!==5)throw Error('Mohini mesh incomplete');
 function pose(t,reach,turn,calm){
  const wave=Math.sin(t*1.8),lurch=calm?0:reach;
  pelvis.position.y=.035+.03*wave;
  chest.rotation.x=.075+.14*lurch+.026*wave;
  head.rotation.order='YXZ';
  head.rotation.y=turn+.075*Math.sin(t*1.4);
  head.rotation.x=-.055+.13*Math.cos(t*.93)-.13*lurch;
  head.rotation.z=.14*Math.sin(.8*t)+.29*lurch;
  arms.forEach(({shoulder,elbow},i)=>{
   const d=i?1:-1;
   shoulder.rotation.order='XZY';
   shoulder.rotation.z=-d*((vimla?1.39:.49)-.17*reach);
   shoulder.rotation.x=-.05-(i?1.22:.78)*reach+.11*d*wave;
   elbow.rotation.y=vimla?-d*(.12+.42*reach):0;
   elbow.rotation.x=-.14-.38*reach+.12*Math.sin(t*1.4+d);
  });
  hem.rotation.z=.044*wave;hem.rotation.x=.045+.11*reach;
 }
 return {root,pose};
}
