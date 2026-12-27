// Locally bundled, attributed GLBs. See assets/fleet/CREDITS.md.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache=new Map();
const paintNames={
 creta:'carpaint.004',city:'Body',wagonr:'Car_Paint.005',nano:'carpaint.002',
 scorpio:'body_mat',mclaren:'Paint',bmw_m3:'bodyColor',motorbike:'Body_Paint'
};
export const cars={
 'touring-car':'wagonr','coastal-suv':'creta','sports-gt':'mclaren',
 'odisha-taxi':'city','police-cruiser':'scorpio','delivery-van':'minivan','pickup-truck':'hilux'
};
// Re-parent existing wheel assemblies once. Keep each wheel's bind transform
// below a clean, chassis-space X-roll / Y-steering pivot.
function prepare(key,src){
 const model=new T.Group();
 model.name=key;model.userData.fleet=key;
 if(key==='mclaren')src.rotation.y=-Math.PI/2;
 model.add(src);model.updateMatrixWorld(true);
 const wheels=[];
 src.traverse(n=>{
  if(/^(Axle\d+|wheel_(FL|FR|RL|RR)|wheel-(front|rear)(-left|-right)?)$/i.test(n.name))wheels.push(n);
  if(!n.isMesh)return;
  const m=n.material;
  if(m.name===paintNames[key]){
   m.name='FleetPaint';m.metalness=.28;m.roughness=.28;
   if(key==='motorbike')m.color.setHex(0xc52621);
  }
  if(key==='minivan'||key==='hilux')m.metalness=Math.min(.22,m.metalness);
  if(key==='motorbike'&&/Engine|Rim|Exhaust|Hub/.test(m.name)){
   m.color.setHex(m.name==='Rim'?0x666b72:0x92979b);m.metalness=.4;m.roughness=.36;
  }
 });
 const expected=key==='auto'?3:['motorbike','royal-enfield-bullet'].includes(key)?2:4;
 if(wheels.length!==expected)throw Error('Invalid axle count: '+key);
 for(const [i,node] of wheels.entries()){
  const pivot=new T.Group();
  node.getWorldPosition(pivot.position);
  node.name='Assembly'+i;pivot.name='Axle'+i;
  if(key==='royal-enfield-bullet'&&pivot.position.z<0)pivot.position.y=.334;
  model.add(pivot);pivot.attach(node);
  if(key==='royal-enfield-bullet'&&pivot.position.z<0)node.position.y=0;
 }
 return model;
}
export async function fleetModel(key){
 if(typeof window==='undefined')return null;
 if(!cache.has(key))cache.set(key,loader.loadAsync('./assets/fleet/'+key+'.glb')
  .then(g=>prepare(key,g.scene)).catch(e=>{console.warn('Vehicle unavailable',key,e);return null;}));
 const src=await cache.get(key);
 return src?.clone(true)||null;
}
export async function park(parent,key,{x,y=0,z,rotY=0}){
 const model=await fleetModel(key);
 if(!model)return;
 model.position.set(x,y,z);model.rotation.y=rotY;parent.add(model);
}
export function colourBody(model,colour){
 model.traverse(o=>{
  if(!o.isMesh||o.material.name!=='FleetPaint')return;
  o.material=o.material.clone();o.material.color.setHex(colour);
 });
}
// Surface samples in metres for the rear lamps, front indicators and roof.
const fittings={
 city:[.64,.85,.71,1.456],scorpio:[.84,1.14,.96,1.98],
 creta:[.72,.92,.86],mclaren:[.75,.67,.52],minivan:[.75,.75,.74],
 hilux:[.66,.88,.76],wagonr:[.64,.84,.76]
};
export function equip(model,label){
 const key=model.userData.fleet,[x,y,frontY,roof]=fittings[key];
 const ray=new T.Raycaster(),surfaces=[];
 model.updateMatrixWorld(true);
 model.traverse(o=>{if(o.isMesh)surfaces.push(o);});
 function depth(x,y,end){
  ray.set(new T.Vector3(x,y,end*4),new T.Vector3(0,0,-end));
  return ray.intersectObjects(surfaces,false)[0]?.point.z;
 }
 function trim(x,y,z,w,h,d,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color,toneMapped:false}));
  m.position.set(x,y,z);model.add(m);return m;
 }
 const brakes=[],signals=[];
 for(const side of [-1,1]){
  const sx=x*side;
  for(const end of [-1,1]){
   const sy=end===1?frontY:y,z=depth(sx,sy,end);
   if(z===undefined)continue;
   if(end<0)brakes.push(trim(sx,sy,z-.01,.145,.036,.026,0x9f1b1d));
   const bulb=trim(sx,sy+.045,z+.023*end,.09,.031,.04,0xffad23);
   bulb.visible=false;signals.push({side,bulb});
  }
 }
 const plateY={city:.57,creta:.45,mclaren:.42,wagonr:.58,scorpio:.72,hilux:.41,minivan:.61}[key];
 const plateZ=depth(0,plateY,-1);
 if(plateZ!==undefined){
  const plate=label('OD 02 AC 1086',.48,.106);
  plate.position.set(0,plateY,plateZ-.014);plate.rotation.y=Math.PI;
  model.add(plate);
 }
 const taxi=key==='city',patrol=key==='scorpio';
 if(taxi||patrol){
  ray.set(new T.Vector3(0,4,0),new T.Vector3(0,-1,0));
  const base=ray.intersectObjects(surfaces,false)[0]?.point.y??roof;
  trim(0,base+.016,0,taxi?.44:1.02,.045,.16,0x22252a);
  if(patrol){
   for(const side of [-1,1])trim(side*.32,base+.081,0,.37,.085,.16,side<0?0x184de1:0xeb2728);
  }else trim(0,base+.105,0,.41,.139,.14,0xffba29);
  for(const end of [-1,1]){
   const sign=label(taxi?'TAXI':'POLICE',taxi?.34:.31,taxi?.11:.083);
   sign.position.set(0,base+(taxi?.104:.081),.086*end);
   if(end<0)sign.rotation.y=Math.PI;
   model.add(sign);
  }
 }
 return state=>{
  for(const b of brakes)b.material.color.setHex(state.braking>.15?0xff3024:0x9f1b1d);
  for(const {side,bulb} of signals)bulb.visible=state.blink===-side||state.blink===2;
 };
}
