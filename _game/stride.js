import * as T from 'three';
import {blenderAsset,imported} from './world.js';

const bodies=new Map();
let clips;
if(document.querySelector('meta[name="odisha-build"]')||location.search.includes('models=blender')){
 fetch('./assets/blender/stride.json').then(r=>r.json()).then(data=>{
  if(data.walk.length===48&&data.run.length===48){
   clips=data;
   document.documentElement.dataset.stride='captured';
  }
 }).catch(()=>{});
}

// Bind each copy to a separate skeleton while sharing geometry and textures.
export async function human(id){
 if(!bodies.has(id))bodies.set(id,id==='traffic-officer'?imported(id):['mousa','mousi'].includes(id)?imported(id,id):blenderAsset(id));
 const source=await bodies.get(id);
 if(!source)return null;
 const fitted=source.userData.edition;
 const model=source.clone(),links=new Map();
 function pair(a,b){
  links.set(a,b);
  a.children.forEach((child,i)=>pair(child,b.children[i]));
 }
 pair(source,model);
 const joints={};
 for(const [original,copy] of links){
  if(original.isSkinnedMesh){
   const rig=original.skeleton.clone();
   rig.bones=original.skeleton.bones.map(b=>links.get(b));
   copy.bind(rig,original.bindMatrix);
   copy.frustumCulled=false;
  }
  if(copy.isBone)joints[copy.name]={bone:copy,rest:copy.quaternion.clone()};
 }
 const q=new T.Quaternion(),axis=new T.Vector3(1,0,0);
 function bend(key,pitch,roll=0){
  const part=joints[key];if(!part)return;
  part.bone.quaternion.copy(part.rest).multiply(q.setFromAxisAngle(axis,pitch));
  if(roll)part.bone.rotateZ(roll);
 }
 function pose(phase,amount,run=0,seated=false,ride='',climb=0,lean=0,clock=0){ 
  const t=((phase/(2*Math.PI))%1+1)%1*48;
  const a=Math.floor(t)%48,b=(a+1)%48,f=t%1;
  const value=(k,fallback)=>{
   if(!clips)return fallback;
   const at=clip=>{
    const p=clip[(a+47)%48][k],u=clip[a][k],v=clip[b][k],n=clip[(b+1)%48][k];
    return u+.5*f*((v-p)+f*((2*p-5*u+4*v-n)+f*(3*(u-v)+n-p)));
   };
   return (at(clips.walk)*(1-run)+at(clips.run)*run)*amount;
  };
  const sway=Math.sin(phase)*amount,breath=Math.sin(clock*2.18)*(1-amount);
  bend('spine',seated?.19:(.05+.13*run+.095*climb)*amount+.012*breath,seated?0:.046*sway-lean);
  if(!seated)joints.spine?.bone.rotateY(-.095*sway);
  bend('head',seated?-.17:-.08*(run+climb)*amount-.009*breath,seated?0:-.026*sway+lean*.45);
  if(!seated)joints.head?.bone.rotateY(.07*sway);
  for(const [i,side] of ['L','R'].entries()){
   const swing=Math.sin(phase+i*Math.PI)*amount,offset=i*4;
   const lift=Math.max(0,Math.cos(phase+i*Math.PI))*amount;
   const thigh=value(offset,.54*swing)*(fitted==='mousi'?.83:1);
   bend('thigh_'+side,seated?-1.37:thigh*(1-.38*climb)-.53*lift*climb,seated?(i?-.18:.18):0);
   bend('shin_'+side,seated?1.5:Math.max(0,value(offset+1,.8*lift))+.55*lift*climb);
   bend('foot_'+side,seated?-.12:-.17*swing-.2*lift*climb);
   bend('arm_'+side,seated?-.83:value(offset+2,-.39*swing),seated&&fitted?(i?.18:-.18):0);
   bend('forearm_'+side,seated?(ride==='urban'?-.65:ride==='bike'?-.91:-.85):value(offset+3,-.27*amount));
   const wrist=joints['wrist_'+side];
   if(wrist)wrist.bone.rotation.set(seated?.12:0,seated?(i?1.4:-1.4):0,0);
   bend('grip_'+side,0,seated?(i?1.44:-1.44):0);
  }
  model.position.y=seated?(fitted?(id==='mousi'?.08:.033):.057):(.5-.5*Math.cos(phase*2))*(.028+.026*run)*amount+.003*breath;
  model.position.x=seated?0:.027*sway;
  model.rotation.z=seated?0:-lean;
  model.position.z=seated?-.25:0;
 }
 function gesture(time,speaking,still,side){
  const wave=still?0:Math.sin(time*2.6),breath=still?0:Math.sin(time*1.95);
  const emphasis=speaking?.5+.35*wave:.08;
  bend('spine',.025+.014*breath,side*.025);
  bend('head',.06+(speaking?.047:.019)*wave,-side*.045);
  model.position.y=breath*.005;
  for(const hand of ['L','R']){
   const active=(hand==='L')===(side>0);
   bend('arm_'+hand,active?-.19-.56*emphasis:-.08,(hand==='L'?1:-1)*.08);
   bend('forearm_'+hand,active?-.31-.92*emphasis:-.2);
  }
 }
 function direct(time,stop){
  bend('head',.012,Math.sin(time*.78)*.036);
  joints.head?.bone.rotateY(Math.sin(time*.87)*.26);
  bend('spine',.028+.016*Math.sin(time*2.2));
  bend('arm_R',-.12,-.08);bend('forearm_R',-.23);
  bend('arm_L',stop?-1.31:-.52,.17);
  bend('forearm_L',stop?-1.35:-.87+.58*Math.sin(4*time));
 }
 return {model,pose,gesture,direct};
}
