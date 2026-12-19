import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {point} from './world.js';

// Centres and walking radii in world metres. Keep the field bunds, village
// facades and main road clear. The first dog follows the market verge.
const atMarket=point(.994,-11.8);
const groups=[
 ['Cow',-361,60,2,2.4,1.1,1.58,.65],
 ['Cow',-361,99,3,9,3,1.58,.69],
 ['Bull',-349,98,1,3,2,1.66,.72],
 ['Deer',-172,208,5,8,4,1.36,.91],
 ['Stag',-168,215,2,5,1.8,1.91,.97],
 ['ShibaInu',-107,-116,2,6,2,.64,.89],
 ['ShibaInu',50,54,2,6,1.4,.62,.81],
 ['ShibaInu',atMarket.x,atMarket.z,1,1.1,.6,.67,.73],
 ['Horse',-338,104,2,5,2,2.12,1.1],
];

// A normal Object3D clone shares bones with its source. Rebind to the
// matching bones inside this animal, leaving mesh buffers/materials shared.
function instance(template){
 const copy=template.clone(),nodes=new Map();
 function pair(a,b){
  nodes.set(a,b);
  a.children.forEach((child,i)=>pair(child,b.children[i]));
 }
 pair(template,copy);
 for(const [src,dst] of nodes){
  if(!src.isSkinnedMesh)continue;
  const skeleton=src.skeleton.clone();
  skeleton.bones=src.skeleton.bones.map(b=>nodes.get(b));
  dst.bind(skeleton,src.bindMatrix);
  dst.frustumCulled=false; // Whole animal culled before its rig ticks.
 }
 return copy;
}

function softShadow(){
 const c=document.createElement('canvas');c.width=c.height=48;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(24,24,1,24,24,24);
 g.addColorStop(0,'#100e06aa');g.addColorStop(.55,'#100e065a');g.addColorStop(1,'#100e0600');
 ctx.fillStyle=g;ctx.fillRect(0,0,48,48);
 return new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
}

export function makeWildlife(scene){
 const herd=[],loader=new GLTFLoader(),shadow=softShadow(),data=document.documentElement.dataset;
 const mobile=matchMedia('(pointer:coarse)').matches;
 let last,loaded=0;
 async function populate(name){
  const model=await loader.loadAsync('./assets/nature/'+name+'.glb');
  const clips=new Map(model.animations.map(c=>[c.name.split('|').pop(),c]));
  const src=model.scene;
  src.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(src,true),height=bounds.max.y-bounds.min.y;
  if(!Number.isFinite(height)||height<=0)throw Error('Empty rig');
  const pos=key=>src.getObjectByName(key).getWorldPosition(new T.Vector3());
  const forward=pos('Head').sub(pos('Tail1'));
  const angle=-Math.atan2(forward.x,forward.z);
  for(const [kind,x,z,count,rx,rz,h,speed] of groups){
   if(kind!==name)continue;
   for(let i=0;i<count;i++){
    const root=new T.Group(),body=instance(src),shade=shadow.clone();
    const phase=i*2*Math.PI/count,scale=h*(.94+.045*(i%3))/height;
    const floor=z===60 ? .021 : z===54 ? .035 : -.079;
    body.scale.multiplyScalar(scale);
    body.position.y=-bounds.min.y*scale;
    body.rotation.y=angle;
    shade.scale.set(h*.98,1,h*1.65);
    shade.position.y=.009;
    root.position.y=floor;
    root.name=kind;root.visible=false;
    root.add(body,shade);scene.add(root);
    const mixer=new T.AnimationMixer(body);
    const actions=Object.fromEntries([...clips].map(([key,clip])=>[key,mixer.clipAction(clip)]));
    const period=14+((i+Math.abs(x))%7);
    herd.push({root,mixer,actions,x,z,rx,rz,h,speed,phase,period,elapsed:0,
     clock:(i*6.7+Math.abs(z)*.31)%period,graze:clips.has('Eating')});
   }
  }
  data.herd=String(herd.length);
  data.herdModels=String(++loaded);
 }
 for(const name of new Set(groups.map(g=>g[0]))){
  populate(name).catch(err=>console.warn('Wildlife unavailable',name,err));
 }
 return {
  update(time,player){
   const dt=last===undefined?0:T.MathUtils.clamp(time-last,0,.2);
   last=time;
   for(const m of herd){
    const {root,mixer,actions,x,z,rx,rz,period}=m;
    m.clock=(m.clock+dt)%period;
    const walking=m.clock<period*.59;
    if(walking){
     // Advance by arc length so a tight turn does not stall the gait.
     const tangent=Math.hypot(rx*Math.cos(m.phase),rz*Math.sin(m.phase));
     m.phase=(m.phase+dt*m.speed/tangent)%(2*Math.PI);
    }
    const s=Math.sin(m.phase),c=Math.cos(m.phase);
    root.position.x=x+rx*s;root.position.z=z+rz*c;
    const distance=Math.hypot(player.x-root.position.x,player.z-root.position.z);
    root.visible=distance<(mobile?90:155);
    if(!root.visible)continue;
    root.rotation.y=Math.atan2(rx*c,-rz*s);
    const key=walking?'Walk':m.graze?'Eating':'Idle';
    if(m.key!==key){
     if(m.key)actions[m.key].fadeOut(.32);
     const next=actions[key].reset();
     next.time=m.phase/(2*Math.PI)*next.getClip().duration;
     if(walking)next.timeScale=T.MathUtils.clamp(m.speed*next.getClip().duration/(m.h*.88),.55,1.55);
     if(m.key)next.fadeIn(.32);
     next.play();m.key=key;
    }
    m.elapsed+=dt;
    if(distance<39||m.elapsed>.095){
     mixer.update(m.elapsed);m.elapsed=0;
    }
   }
  },
 };
}
