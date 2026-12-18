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
 if(!bodies.has(id))bodies.set(id,['mousa','mousi'].includes(id)?imported(id,id):blenderAsset(id));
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
 function pose(phase,amount,run=0,seated=false,ride=''){ 
  const t=((phase/(2*Math.PI))%1+1)%1*48;
  const a=Math.floor(t)%48,b=(a+1)%48,f=t%1;
  const value=(k,fallback)=>{
   if(!clips)return fallback;
   const at=clip=>clip[a][k]*(1-f)+clip[b][k]*f;
   return (at(clips.walk)*(1-run)+at(clips.run)*run)*amount;
  };
  bend('spine',seated?.19:.13*run*amount,.045*Math.sin(phase)*amount);
  bend('head',seated?-.17:-.085*run*amount);
  for(const [i,side] of ['L','R'].entries()){
   const swing=Math.sin(phase+i*Math.PI)*amount,offset=i*4;
   bend('thigh_'+side,seated?-1.37:value(offset,.54*swing)*(fitted==='mousi'?.78:1),seated?(i?-.18:.18):0);
   bend('shin_'+side,seated?1.5:value(offset+1,Math.max(0,swing)*.73));
   bend('foot_'+side,seated?-.12:-.18*swing);
   bend('arm_'+side,seated?-.83:value(offset+2,-.39*swing),seated&&fitted?(i?.18:-.18):0);
   bend('forearm_'+side,seated?(ride==='urban'?-.65:ride==='bike'?-.91:-.85):value(offset+3,-.27*amount));
   const wrist=joints['wrist_'+side];
   if(wrist)wrist.bone.rotation.set(seated?.12:0,seated?(i?1.4:-1.4):0,0);
   bend('grip_'+side,0,seated?(i?1.44:-1.44):0);
  }
  model.position.y=seated?(fitted?(id==='mousi'?.08:.033):.057):Math.abs(Math.sin(phase))*(.032+.026*run)*amount;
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
 return {model,pose,gesture};
}
