import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt.js';

// Optional files stay on this browser's origin. Only known self-contained GLBs
// are accepted. Nothing selected in this panel is sent to a server.
const inventory={
 "cee9e00b83170ca651e240866b48dcac300935ccdc2e589ac74b044c64be2183": "rooftop",
 "6e8aac62c2f38e842ac25fd9e4464b6dd4d2d5844aa759550395cd178128d7b4": "trishul",
 "e1f38fa2f3d2bf3781d429d9c1ab570f05b59a33270ca76c6624604d7a256c5c": "pump",
 "fba45ab8cef538b4c2bdab57a306640d512998004dc0218172b1e7ad37278b26": "kirana",
 "132bfd19ed7e13afc4635eca2fef6846b87fd76ea4cbf13f62bfc13100878632": "railway",
 "b5816cb2df06f288d4449316851aef03f2f82bdc175a7d7a63ab46db9e617043": "washroom"
};
const personal=Object.values(inventory);
const cache=new Map(),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function transaction(write,op){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('roads-personal-scenery',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('models');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('models',write?'readwrite':'readonly');
   const res=op(tx.objectStore('models'));
   tx.oncomplete=()=>{db.close();resolve(res?.result);};
   tx.onabort=()=>{db.close();reject(tx.error);};
  };
 });
}
const keys=transaction(false,s=>s.getAllKeys()).catch(()=>[]);
export async function owns(name){return (await keys).includes(name);}
async function importFiles(files){
 const accepted=[];
 for(const file of files){
  if(file.size>20000000||!file.name.toLowerCase().endsWith('.glb'))continue;
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
  const id=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(inventory[id])accepted.push([inventory[id],file]);
 }
 if(accepted.length)await transaction(true,s=>{for(const [k,file] of accepted)s.put(file.slice(0,file.size),k);});
 return accepted.length;
}
function panel(){
 const input=document.getElementById('localGlb');if(!input)return;
 const info=document.getElementById('localCount'),refresh=document.getElementById('localRefresh'),clear=document.getElementById('localClear');
 const language=()=>document.getElementById('language')?.value||'en';
 const msg=(en,hi,or)=>({en,hi,or})[language()]||en;
 async function status(){
  const names=await transaction(false,s=>s.getAllKeys()).catch(()=>[]);
  info.textContent=names.length+' / 6   '+names.join(' · ');clear.disabled=!names.length;
 }
 input.onchange=async()=>{
  try{
   input.disabled=true;
   const count=await importFiles(input.files);
   if(count){await status();refresh.hidden=false;}
   else info.textContent=msg('Select the original six GLB files.','मूल छह GLB फ़ाइलें चुनें।','ମୂଳ ଛଅଟି GLB ଫାଇଲ ବାଛନ୍ତୁ।');
  }catch{info.textContent=msg('Browser storage unavailable.','ब्राउज़र स्टोरेज उपलब्ध नहीं है।','ବ୍ରାଉଜର ଷ୍ଟୋରେଜ ମିଳୁନାହିଁ।');}
  finally{input.value='';input.disabled=false;}
 };
 clear.onclick=async()=>{await transaction(true,s=>s.clear());await status();refresh.hidden=false;};
 refresh.onclick=()=>location.reload();
 status();
}
if(globalThis.document?.getElementById)panel();

export async function model(name){
 if(!cache.has(name))cache.set(name,(async()=>{
  let gltf;
  if(personal.includes(name)){
   if(!await owns(name))return null;
   const file=await transaction(false,s=>s.get(name));
   if(!file)return null;
   gltf=await loader.parseAsync(await file.arrayBuffer(),'');
  }else gltf=await loader.loadAsync('./assets/odisha/'+name+'.glb');
  const src=gltf.scene;src.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(src,true),extent=box.getSize(new T.Vector3());
  if(box.isEmpty()||!Number.isFinite(extent.length()))throw Error(name+' bounds');
  // Source files face different compass directions. All instances face +Z.
  const root=new T.Group(),pivot=new T.Group();
  const angle=({ambassador:-1,villa:-1,terrace:-1,hut:2,construction:2,rooftop:2})[name]||0;
  pivot.rotation.y=angle*Math.PI/2;
  pivot.add(src);src.position.sub(box.getCenter(new T.Vector3()));src.position.y+=extent.y/2;
  root.add(pivot);root.updateMatrixWorld(true);
  if(name==='pump')src.traverse(c=>{if(c.isMesh){c.material.color.setHex(0x648779);c.material.metalness=.19;}});
  const d=document.documentElement.dataset;
  d.odishaModels=[...new Set([...(d.odishaModels||'').split(',').filter(Boolean),name])].sort().join(',');
  return root;
 })());
 return cache.get(name);
}
export async function prop(parent,name,x,y,z,yaw,size,byHeight=false){
 const src=await model(name);if(!src)return;
 const o=src.clone(),s=new T.Box3().setFromObject(o,true).getSize(new T.Vector3());
 o.name=name;o.scale.setScalar(size/(byHeight?s.y:Math.max(s.x,s.z)));
 o.position.set(x,y,z);o.rotation.y=yaw;parent.add(o);return o;
}
export function worldGeometry(mesh,matrix){
 const g=mesh.geometry.clone();
 // gltfpack stores integer vertices. Expand them before applying world transforms.
 for(const k of ['position','normal']){
  const a=g.getAttribute(k);if(!a)continue;
  const out=new T.BufferAttribute(new Float32Array(a.count*3),3);
  for(let j=0;j<a.count;j++)out.setXYZ(j,a.getX(j),a.getY(j),a.getZ(j));
  g.setAttribute(k,out);
 }
 g.applyMatrix4(matrix);
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}

// Apply the source transforms once, then re-parent each wheel to its own axle.
let cab;
export function ambassador(){
 return cab??=model('ambassador').then(src=>{
  const result=new T.Group(),s=new T.Box3().setFromObject(src,true).getSize(new T.Vector3());
  const scale=new T.Matrix4().makeScale(...Array(3).fill(4.45/s.z));
  let n=0;
  src.traverse(part=>{
   if(!part.isMesh)return;
   const g=worldGeometry(part,scale.clone().multiply(part.matrixWorld));
   const mesh=new T.Mesh(g,part.material.clone());
   const centre=g.boundingBox.getCenter(new T.Vector3()),extent=g.boundingBox.getSize(new T.Vector3());
   if(extent.x<.46&&extent.y>.5&&centre.y<.5){
    const axle=new T.Group();axle.name='Axle'+n++;
    axle.position.copy(centre);g.translate(-centre.x,-centre.y,-centre.z);
    axle.add(mesh);result.add(axle);
   }else{
    if(centre.y<1.15){
     mesh.material.name='Carpaint';mesh.material.roughness=.37;
    }
    result.add(mesh);
   }
  });
  if(n!==4)throw Error('Expected four Ambassador wheels');
  result.userData.edition='ambassador';
  return result;
 });
}
