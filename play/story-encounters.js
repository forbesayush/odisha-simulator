import * as T from 'three';
import {tr} from './stories.js';
import {point,yawAt} from './world.js';
import {human} from './stride.js';
import {makeStoryPerson} from './actors.js';
import {craftStops} from './craft-run.js';

export const storyCopy={
 meet:tr('Approach the person and press E.','पास जाएँ और E दबाएँ।','ପାଖକୁ ଯାଇ E ଦବାନ୍ତୁ।'),
 finaleReady:tr('Return to Babu’s stall for the lantern lighting.','दीप जलाने के लिए बाबू की दुकान पर लौटें।','ଦୀପ ଜଳାଇବାକୁ ବାବୁଙ୍କ ଦୋକାନକୁ ଫେରନ୍ତୁ।'),
 finaleTitle:tr('The lantern comes home','दीप की घर वापसी','ଦୀପ ଘରକୁ ଫେରିଲା'),
 finaleDone:tr('Story complete. The roads are open for Free Roam.','कहानी पूरी हुई। अब खुलकर घूम सकते हैं।','କାହାଣୀ ସମାପ୍ତ। ଏବେ ମୁକ୍ତ ଭ୍ରମଣ କରନ୍ତୁ।'),
 lightLantern:tr('Light the lantern','दीप जलाएँ','ଦୀପ ଜଳାନ୍ତୁ'),
};
export const finaleAt=.025;
export const finaleLines=[
 tr('The shelter stood through the storm. This morning Rina reopened the beach and Lata brought news from the lagoon.',
    'आश्रय तूफ़ान में सुरक्षित रहा। रीना ने समुद्र तट फिर खोला और लता झील की ख़बर लाई।',
    'ବାତ୍ୟାରେ ଆଶ୍ରୟ ସୁରକ୍ଷିତ ରହିଲା। ରିନା ସମୁଦ୍ର କୂଳ ଖୋଲିଲେ ଓ ଲତା ଚିଲିକାର ଖବର ଆଣିଲେ।'),
 tr('Mili hung the lantern beside Saroj’s photographs. Come, light it with us.',
    'मिली ने सरोज की तस्वीरों के पास दीप टाँगा है। आओ, हमारे साथ इसे जलाओ।',
    'ମିଲି ସରୋଜଙ୍କ ଫଟୋ ପାଖରେ ଦୀପ ଟାଙ୍ଗିଛନ୍ତି। ଆସ, ଆମ ସହିତ ଏହାକୁ ଜଳାଅ।'),
];
export const lanternLit=tr('There it is. A light for everyone who helped us get home.',
 'दीप जल उठा। यह उन सबके लिए है जिन्होंने हमें घर पहुँचाया।',
 'ଦୀପ ଜଳିଲା। ଆମକୁ ଘରକୁ ଫେରାଇଥିବା ସମସ୍ତଙ୍କ ପାଇଁ ଏହି ଆଲୋକ।');

const casts=['babu','mili','saroj','rina','lata','prakash'];
const shirts=[0xd59a4d,0xae5379,0x366977,0x836bb3,0x52765a,0x315a73];
const props={
 first:['tiffin','tiffin'],cloth:['lantern','lantern'],sun:['camera','camera'],
 shore:['sack','sack','bins'],lagoon:['kit','kit'],shelter:['water','water'],
};
const colors={wood:0x755138,steel:0xb2bfc0,orange:0xe37c36,green:0x49836d,blue:0x408bb5,dark:0x303e41,canvas:0xd2bf84};
const materials=Object.fromEntries(Object.entries(colors).map(([id,color])=>[id,new T.MeshStandardMaterial({color,roughness:.74})]));
const light=new T.MeshStandardMaterial({color:0xffb556,emissive:0xe46d26,emissiveIntensity:.65});
const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,20),bag=new T.SphereGeometry(1,16,10);

export function prop(kind,parent){
 const root=new T.Group();parent.add(root);
 const mesh=(geometry,material,x,y,z,w,h,d)=>{
  const item=new T.Mesh(geometry,material);item.position.set(x,y,z);item.scale.set(w,h,d);root.add(item);return item;
 };
 const box=(color,x,y,z,w,h,d)=>mesh(cube,materials[color],x,y,z,w,h,d);
 const round=(color,x,y,z,r,h)=>mesh(cylinder,materials[color],x,y,z,r,h,r);
 if(kind==='sack'){
  for(const x of [-.27,.28]){mesh(bag,materials.green,x,.27,0,.28,.31,.24);round('canvas',x,.57,0,.053,.11);}
  return root;
 }
 if(kind==='bins'||kind==='water'){
  for(const [i,color] of ['blue','green','orange'].entries()){
   const x=(i-1)*.47;
   box('wood',x,.14,0,.42,.27,.46);
   if(kind==='bins'){box(color,x,.51,0,.35,.53,.39);box('dark',x,.78,0,.39,.055,.43);}
   else{round('blue',x,.40,0,.15,.41);round('steel',x,.63,0,.07,.08);}
  }
  return root;
 }
 box('wood',0,.79,0,1.15,.09,.60);
 box('green',0,.84,0,.45,.014,.61);
 for(const x of [-.19,.19])box('canvas',x,.85,0,.022,.01,.61);
 for(const side of [-1,1]){
  box('green',0,.712,side*.305,.45,.265,.018);
  box('canvas',0,.603,side*.317,.45,.02,.014);
  for(const dx of [-.125,0,.125])box('orange',dx,.735,side*.321,.069,.069,.012).rotation.z=Math.PI/4;
 }
 for(const x of [-.45,.45])for(const z of [-.21,.21])box('wood',x,.39,z,.07,.78,.07);
 if(kind==='lantern'){
  const cover=mesh(new T.CylinderGeometry(.24,.29,.48,6),light,0,1.12,0,1,1,1);
  cover.rotation.y=Math.PI/6;
  cover.name='Silk';
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   const panel=new T.Group();root.add(panel);panel.rotation.y=a;
   const diamond=new T.Mesh(cube,materials.green);
   diamond.scale.set(.15,.15,.014);diamond.position.set(0,1.115,.235);
   diamond.rotation.z=Math.PI/4;diamond.rotation.x=-.10;panel.add(diamond);
   const stud=new T.Mesh(bag,materials.canvas);
   stud.position.set(0,1.115,.25);stud.scale.set(.042,.042,.018);panel.add(stud);
   const rib=round('wood',.134,1.125,.23,.012,.485);
   panel.add(rib);
  }
  const loop=mesh(new T.TorusGeometry(.085,.011,6,24),materials.steel,0,1.465,0,1,1,1);
  loop.scale.y=1.14;
  for(const y of [.89,1.36])round('wood',0,y,0,.28,.042);
  for(const x of [-.17,.17])box('green',x,1.1,.21,.026,.44,.024);
  box('orange',0,1.38,0,.06,.09,.065);
 }else if(kind==='tiffin'){
  for(let i=0;i<3;i++)round('steel',0,.91+i*.095,0,.16,.075);
  const handle=mesh(new T.TorusGeometry(.085,.012,8,20),materials.dark,0,1.20,0,1,1,1);
  handle.scale.y=.68;
 }else if(kind==='camera'){
  box('dark',0,.98,0,.27,.20,.12);
  round('steel',0,1.0,.093,.067,.09).rotation.x=Math.PI/2;
  round('dark',0,1,.14,.048,.019).rotation.x=Math.PI/2;
  box('steel',.085,1.094,0,.06,.034,.046);
  box('canvas',.32,.865,0,.21,.025,.15);
 }else if(kind==='scroll'){
  const scroll=round('canvas',0,.925,0,.06,.46);scroll.rotation.z=Math.PI/2;
  round('orange',.16,.925,0,.064,.048).rotation.z=Math.PI/2;
  round('green',-.16,.925,0,.064,.048).rotation.z=Math.PI/2;
 }else{
  box('dark',0,.96,0,.43,.24,.28);
  box('canvas',0,1.105,0,.37,.041,.22);
 }
 return root;
}

export function createStoryEncounters(scene,stories){
 const exhibits=new Map();
 for(const [index,story] of stories.entries()){
  const root=new T.Group();scene.add(root);
  root.visible=false;
  const isWoman=[1,3,4].includes(index);
  const person=makeStoryPerson(root,shirts[index],isWoman);
  const exhibit={root,person};
  human(casts[index]).then(rig=>{if(rig){person.model.visible=false;root.add(rig.model);exhibit.rig=rig;}});
  const objects=props[story.id].map(kind=>prop(kind,root));
  exhibit.objects=objects;
  exhibits.set(story.id,exhibit);
 }
 const finale=new T.Group();scene.add(finale);
 const lantern=prop('lantern',finale);lantern.position.x=-.9;
 const lanternShade=lantern.children.find(item=>item.material===light);
 lanternShade.material=light.clone();
 const glow=new T.PointLight(0xff963d,0,4.4,2);
 glow.position.set(-.9,1.15,.15);finale.add(glow);
 prop('camera',finale).position.x=1.15;
 finale.visible=false;
 const courier=new T.Group();scene.add(courier);
 const courierPerson=makeStoryPerson(courier,shirts[1],true);
 human('mili').then(rig=>{if(rig){courierPerson.model.visible=false;courier.add(rig.model);}});
 prop('scroll',courier).position.x=-1.0;
 courier.visible=false;
 return {
  update(story,step,epilogue,playing,delivery,time,lit){
   for(const [id,exhibit] of exhibits){
    const {root,objects}=exhibit;
    root.visible=playing&&(story?.id===id||(epilogue&&['first','cloth','shelter'].includes(id)));
    if(!root.visible)continue;
    const at=epilogue?finaleAt:story.stops[step][0];
    exhibit.rig?.gesture(time,false,false,1);
    const spacing=epilogue?(id==='cloth'?-2.3:id==='shelter'?2.3:0):0;
    root.position.copy(point(at+spacing*.00032,-8.7));
    root.rotation.y=yawAt(at)-Math.PI/2;
    for(const [itemIndex,item] of objects.entries()){
     item.visible=!epilogue&&itemIndex===step;
     item.position.x=1.15;
    }
   }
   finale.visible=playing&&epilogue;
   if(finale.visible){
    finale.position.copy(point(finaleAt,-10.35));finale.rotation.y=yawAt(finaleAt)-Math.PI/2;
    lanternShade.material.emissiveIntensity=lit?2.9:.14;
    glow.intensity=lit?16:0;
   }else glow.intensity=0;
   courier.visible=playing&&!!delivery;
   if(courier.visible){
    const third=delivery===craftStops[2];
    courier.position.set(delivery.x+(delivery===craftStops[1]?3:0),0,delivery.z+(third?3:-3));
    courier.rotation.y=third?Math.PI:0;
   }
  },
 };
}
