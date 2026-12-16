import * as T from 'three';
import {tr} from './stories.js';

export const survivalCopy={
 food:tr('Food','भोजन','ଖାଦ୍ୟ'),
 water:tr('Water','पानी','ପାଣି'),
 stamina:tr('Stamina','सहनशक्ति','ସହନଶକ୍ତି'),
 collect:tr('Gather / Rest','इकट्ठा करें / आराम','ସଂଗ୍ରହ / ବିଶ୍ରାମ'),
 eat:tr('Eat','खाएँ','ଖାଆନ୍ତୁ'),
 drink:tr('Drink','पीएँ','ପିଅନ୍ତୁ'),
 camp:tr('F · Rest at shelter','F · आश्रय में आराम करें','F · ଆଶ୍ରୟସ୍ଥଳରେ ବିଶ୍ରାମ'),
 cache:tr('F · Collect supplies','F · सामान लें','F · ସାମଗ୍ରୀ ନିଅନ୍ତୁ'),
 noSupplies:tr('Find a supply marker or the cyclone shelter.','सामान का निशान या चक्रवात आश्रय खोजें।','ସାମଗ୍ରୀ ଚିହ୍ନ ବା ବାତ୍ୟା ଆଶ୍ରୟସ୍ଥଳ ଖୋଜନ୍ତୁ।'),
 empty:tr('You have none left.','आपके पास कुछ नहीं बचा।','ଆଉ କିଛି ବାକି ନାହିଁ।'),
 recovered:tr('You rested at the shelter.','आपने आश्रय में आराम किया।','ଆପଣ ଆଶ୍ରୟସ୍ଥଳରେ ବିଶ୍ରାମ କଲେ।'),
 exhausted:tr('You ran out of supplies and returned to the shelter.','सामान खत्म हुआ और आप आश्रय लौट आए।','ସାମଗ୍ରୀ ସରିଗଲା ଏବଂ ଆପଣ ଆଶ୍ରୟସ୍ଥଳକୁ ଫେରିଲେ।'),
};

export async function loadRustMeter(){
 const url=new URL('./survival_core.wasm',import.meta.url);
 const response=await fetch(url);
 if(!response.ok)throw new Error('Survival WebAssembly module is unavailable.');
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
 if(typeof instance.exports.survival_meter!=='function')throw new Error('Incompatible survival module.');
 return instance.exports.survival_meter;
}
export const supplyTypes=[
 {id:'market',at:.025,offset:-11,kind:'food'},
 {id:'dhauli',x:-278,z:-64,kind:'water'},
 {id:'village',x:53,z:56,kind:'food'},
 {id:'beach',x:514,z:184,kind:'water'},
 {id:'lagoon',x:-269,z:360,kind:'food'},
 {id:'shelter',at:.858,offset:-12,kind:'camp'},
];

export function createSupplies(scene,point){
 const geometry=new T.CylinderGeometry(.54,.63,.86,8);
 const strap=new T.TorusGeometry(.52,.065,5,14);
 const colors={food:0xdfa24c,water:0x5ac7db,camp:0xabd279};
 return supplyTypes.map(item=>{
  const p=item.at===undefined?new T.Vector3(item.x,0,item.z):point(item.at,item.offset);
  const color=colors[item.kind];
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.13}));
  mesh.position.set(p.x,.44,p.z);
  const rim=new T.Mesh(strap,new T.MeshBasicMaterial({color:0xf9e5bc}));rim.rotation.x=Math.PI/2;rim.position.y=.40;mesh.add(rim);
  scene.add(mesh);
  return {...item,p,mesh,readyAt:0};
 });
}
