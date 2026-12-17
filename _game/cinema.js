import * as T from 'three';
import {tr,stories} from './stories.js';
import {point,yawAt} from './world.js';
import {finaleAt,finaleLines,lanternLit,prop,storyCopy} from './story-encounters.js';
import {human} from './stride.js';
import {makeStoryPerson} from './actors.js';

export const cinemaText={
 auto:tr('Auto','स्वतः','ଆପେ'),
 pause:tr('Pause','रोकें','ରୋକନ୍ତୁ'),
 depart:tr('Set out','चलें','ଚାଲନ୍ତୁ'),
 returnRoad:tr('Back to the road','सड़क पर लौटें','ରାସ୍ତାକୁ ଫେରନ୍ତୁ'),
 replayFinale:tr('Replay the lantern scene','दीप का दृश्य दोहराएँ','ଦୀପ ଦୃଶ୍ୟ ପୁଣି ଦେଖନ୍ତୁ'),
 nextChapter:tr('Continue','आगे','ଆଗକୁ')
};
const roles=['babu','mili','saroj','rina','lata','prakash'];
const items=['tiffin','lantern','camera','sack','kit','water'];
const replies=[
 tr('I’ll take the breakfast straight to the stop. Which bus is she waiting for?','मैं नाश्ता सीधे स्टॉप पर ले जाऊँगा। कौन सी बस है?','ଜଳଖିଆ ସିଧା ଷ୍ଟପ୍‌କୁ ନେବି। କେଉଁ ବସ୍ ପାଇଁ ଅପେକ୍ଷା କରିଛନ୍ତି?'),
 tr('Look at that border. Did she stitch those little suns by hand?','किनारा देखो। ये छोटे सूरज हाथ से बनाए हैं?','ଧାରଟା ଦେଖ। ଏଇ ଛୋଟ ସୂର୍ଯ୍ୟ ହାତରେ ସିଲେଇ କରିଛନ୍ତି?'),
 tr('I’ll start with the wheel and step back for the second picture.','पहले पहिए की तस्वीर, फिर दूर से पूरे मंदिर की।','ଆଗେ ଚକର ଫଟୋ, ତାପରେ ଦୂରରୁ ପୂରା ମନ୍ଦିରର।'),
 tr('I’ll take the north end first. Keep a bag for the bottles.','पहले उत्तर की ओर चलते हैं। बोतलों के लिए एक थैला रखना।','ଆଗେ ଉତ୍ତର ପଟକୁ ଯିବି। ବୋତଲ ପାଇଁ ଗୋଟେ ବ୍ୟାଗ ରଖ।'),
 tr('Let’s get the binoculars. We might see the flock before it takes off.','दूरबीन ले चलें। शायद उड़ने से पहले झुंड दिख जाए।','ଦୂରବୀକ୍ଷଣ ନେବା। ଉଡ଼ିବା ଆଗରୁ ହୁଏତ ଦଳଟା ଦିଶିବ।'),
 tr('I’ll bring the water. Leave the porch light on for us.','पानी लेकर आते हैं। बरामदे की बत्ती जलाए रखना।','ପାଣି ନେଇ ଆସିବି। ବାରଣ୍ଡା ଆଲୁଅ ଜାଳି ରଖ।')
];
const handoffs=[
 tr('The green Ama Bus. The chutney is in the top tin. Don’t tip it!','हरी आमा बस। ऊपर वाले डिब्बे में चटनी है। ध्यान से!','ସବୁଜ ଆମ ବସ୍। ଉପର ଡବାରେ ଚଟଣି ଅଛି। ସାବଧାନ!'),
 tr('Every last one. Carry it by the loop so the cloth keeps its shape.','सभी हाथ से। फंदे से पकड़ना ताकि कपड़ा न मुड़े।','ସବୁ ହାତରେ। କପଡ଼ା ନ ମୋଡ଼ିବା ପାଇଁ ଫାଶ ଧରି ନିଅ।'),
 tr('The spokes came out beautifully. Now take the wide shot.','तीली साफ़ दिख रही है। अब पूरे मंदिर की तस्वीर लो।','ଅର ଗୁଡ଼ିକ ସ୍ପଷ୍ଟ ଦିଶୁଛି। ଏବେ ପୂରା ମନ୍ଦିରର ଫଟୋ ନିଅ।'),
 tr('That’s one bag full. The next patch is south of here.','एक थैला भर गया। अगली जगह दक्षिण में है।','ଗୋଟେ ବ୍ୟାଗ ଭରିଗଲା। ଆଉ ଟିକେ ଦକ୍ଷିଣକୁ ଯାଅ।'),
 tr('Kit packed. Keep it below 30 km/h near the lookout.','सामान तैयार है। चौकी के पास 30 किमी/घं से कम चलना।','ସାମଗ୍ରୀ ପ୍ରସ୍ତୁତ। ଚୌକି ପାଖରେ ୩୦ କିମି/ଘଣ୍ଟା ତଳେ ଯିବ।'),
 tr('That’s the last crate. Everyone is waiting at the shelter.','यह आखिरी पेटी है। सब आश्रय में इंतज़ार कर रहे हैं।','ଏହା ଶେଷ ପେଟି। ସମସ୍ତେ ଆଶ୍ରୟସ୍ଥଳରେ ଅପେକ୍ଷା କରିଛନ୍ତି।')
];
const lastBag=tr('Both bags are full. Let’s sort them at the bins.','दोनों थैले भर गए। अब कचरा अलग करते हैं।','ଦୁଇଟି ବ୍ୟାଗ ଭରିଗଲା। ଏବେ ଅଳିଆ ଅଲଗା କରିବା।');

export function sceneFor(s,kind,stop=0,line=0){
 const i=stories.indexOf(s),finale=kind==='finale';
 const lines=finale?[...finaleLines,lanternLit]:kind==='open'?[s.open,replies[i]]:
  kind==='handoff'?[stop===1?lastBag:handoffs[i]]:[s.end];
 const target=finale?finaleAt:s.stops[stop][0];
 // Establishing shots use the actual stalls, seafront, hall and lagoon.
 const at=kind==='open'?[.025,.198,.338,.462,.603,.858][i]:target;
 return {s,kind,stop,at,lines,line:Number.isInteger(line)?T.MathUtils.clamp(line,0,lines.length-1):0,
  time:0,elapsed:0,actor:roles[i],item:finale?'lantern':s.id==='shore'&&kind==='end'?'bins':items[i],
  title:finale?storyCopy.finaleTitle:s.title};
}
export function resumeScene(data,story,step,completed,canFinish){
 if(!data)return null;
 const s=stories.find(item=>item.id===data.id);
 if(!s)return null;
 if(data.kind==='finale'&&canFinish)return sceneFor(stories[0],'finale',0,data.line);
 if(data.kind==='end'&&!story&&completed.has(s.id))return sceneFor(s,'end',s.stops.length-1);
 if(story!==s)return null;
 if(data.kind==='open'&&step===0)return sceneFor(s,'open',0,data.line);
 if(data.kind==='handoff'&&step>0)return sceneFor(s,'handoff',step-1);
 return null;
}
export const lightingPrompt=cut=>cut.kind==='finale'&&cut.line===1;

const v=(x,y,z)=>new T.Vector3(x,y,z);
function shade(root){
 const geometry=new T.CircleGeometry(.48,24);
 const disc=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x251510,transparent:true,opacity:.32,depthWrite:false}));
 disc.rotation.x=-Math.PI/2;disc.scale.y=.68;disc.position.y=.011;root.add(disc);
}
export function director(scene){
 const stage=new T.Group();stage.visible=false;scene.add(stage);
 const cast={},objects={};
 for(const id of [...roles,'mousa','mousi']){
  const group=new T.Group();stage.add(group);shade(group);
  const woman=['mili','rina','lata','mousi'].includes(id);
  const temp=makeStoryPerson(group,woman?0xb53b5c:0x216475,woman);
  cast[id]={group};
  human(id).then(figure=>{
   if(!figure)return;
   temp.model.visible=false;group.add(figure.model);
   cast[id].figure=figure;
  });
 }
 for(const kind of new Set([...items,'bins'])){
  objects[kind]=prop(kind,stage);shade(objects[kind]);
 }
 const lantern=objects.lantern;
 const cover=lantern.getObjectByName('Silk');
 cover.material=cover.material.clone();
 const key=new T.PointLight(0xffe2b7,7,7,2);key.position.set(-.4,2.86,2.15);stage.add(key);
 const fire=new T.PointLight(0xff932f,0,5,2);fire.position.set(0,1.32,.36);stage.add(fire);
 const particles=new Float32Array(36*3);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(particles,3));
 const sparks=new T.Points(geometry,new T.PointsMaterial({color:0xffc05c,size:.018,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 sparks.frustumCulled=false;stage.add(sparks);
 const actor=(id,x,z,yaw,speaking,t,still)=>{
  const {group,figure}=cast[id];group.visible=true;
  group.position.set(x,0,z);group.rotation.y=yaw;
  figure?.gesture(t,speaking,still,x>0?1:-1);
 };
 function update(cut,hero,camera,still){
  stage.visible=!!cut;
  if(!cut)return;
  const {at,kind,line,time:t,elapsed}=cut;
  const finale=kind==='finale',reply=kind==='open'&&line===1;
  const lit=finale&&line===2;
  const k=still?0:1-Math.exp(-elapsed*.54);
  stage.position.copy(point(at,-8.46));stage.position.y=.065;
  stage.rotation.y=yawAt(at)-Math.PI/2;
  for(const {group} of Object.values(cast))group.visible=false;
  for(const [name,node] of Object.entries(objects))node.visible=name===cut.item;
  actor(cut.actor,-.86,-.10,.61,!reply,t,still);
  actor(hero,.88,.04,-.72,reply,t,still);
  if(finale){
   actor('mili',-.30,-.89,.18,false,t+.7,still);
   actor('prakash',.42,-1.02,-.28,false,t+1.2,still);
  }
  stage.updateMatrixWorld(true);
  const flame=lit?(still?1:Math.min(1,elapsed*2.35)) : 0;
  cover.material.emissiveIntensity=finale?.015+flame*3.4:.76;
  fire.intensity=flame*(still?8:8+.55*Math.sin(t*8));
  sparks.visible=lit&&!still;
  if(sparks.visible){
   for(let i=0;i<36;i++){
    const u=(i*.618+elapsed*.43)%1;
    particles.set([.19*Math.sin(i*2.4)+u*.23*Math.cos(i+t),1.23+u*1.36,.22*Math.cos(i)+.08],i*3);
   }
   geometry.attributes.position.needsUpdate=true;
  }
  // Both camera positions are on the street side of the axis of conversation.
  const sign=reply?-1:1,focus=finale&&line>0,wide=finale||kind==='open'&&!reply;
  const aspect=camera.aspect,portrait=aspect<1.02;
  const fov=portrait?47:39;
  const halfSpan=wide?1.50:1.60;
  const minZ=halfSpan/(aspect*Math.tan(fov*Math.PI/360));
  const x=focus?0:wide?-.045:-sign*.22;
  const aimY=focus?1.28:wide?1.34:1.39;
  const eye=v(sign*(focus?.23:wide?.49:.72)*(1-.25*k),focus?1.47:1.62,
   Math.max(minZ,focus?2.97:wide?3.42:2.96)+.31*(1-k));
  const aim=v(x,aimY,0);
  // Reserve a measured part of the viewport below the actors for subtitles.
  const offset=Math.min(.41,document.getElementById('cutPanel').offsetHeight/innerHeight);
  aim.y-=Math.min(eye.z,4)*Math.tan(fov*Math.PI/360)*offset*.77;
  camera.fov=fov;camera.updateProjectionMatrix();
  camera.position.copy(stage.localToWorld(eye));camera.lookAt(stage.localToWorld(aim));
  camera.updateMatrixWorld();
  cut.ready=!!(cast[cut.actor].figure&&cast[hero].figure);
 }
 return {update};
}
