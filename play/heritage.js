import {sandstone} from './surfaces.js';
import {hall,grove,templeWall} from './court.js';
import {stations,tales} from './tales.js';
import * as T from 'three';
import {label,blenderAsset,imported} from './world.js';
import {human} from './stride.js';
import {tr} from './stories.js';
import {temples} from './exploration.js';
import {buy} from './bazaar.js';

export const trailWords={
 trail:tr('Temple trail','मंदिर यात्रा','ମନ୍ଦିର ଯାତ୍ରା'),
 trailInfo:tr('Walk up to a stall and press E. Carry the silk between three sellers for ₹225.','दुकान पर पैदल जाकर E दबाएँ। तीन दुकानों तक रेशम पहुँचाएँ और ₹225 पाएँ।','ଦୋକାନ ପାଖକୁ ଚାଲି ଯାଇ E ଦବାନ୍ତୁ। ତିନି ଦୋକାନକୁ ରେଶମ ନେଇ ₹225 ପାଆନ୍ତୁ।'),
 errands:tr('Silk delivery','रेशम डिलीवरी','ରେଶମ ବିତରଣ'),
 take:tr('Collect the silk','रेशम लें','ରେଶମ ନିଅନ୍ତୁ'),
 pass:tr('Hand over the silk','रेशम सौंपें','ରେଶମ ଦିଅନ୍ତୁ'),
 finish:tr('Finish delivery · +₹225','डिलीवरी पूरी करें · +₹225','ବିତରଣ ସାରନ୍ତୁ · +₹225'),
 foot:tr('Stop and switch to walking','रुकें और पैदल चलें','ଅଟକି ପାଦରେ ଯାଆନ୍ତୁ'),
 garland:tr('Garland equipped','माला पहनी','ମାଳ ପିନ୍ଧିଲେ'),
 cancelTrip:tr('Leave activity','गतिविधि छोड़ें','କାର୍ଯ୍ୟ ଛାଡ଼ନ୍ତୁ')
};
export const stalls=temples.filter(t=>t.shop).map(t=>({...t,x:t.x+9,z:t.z+17}));
export function setupCourts(scene,reserved){
 const compact=matchMedia('(pointer:coarse)').matches||innerWidth<700;
 const groups=[],trees=grove(scene,reserved);
 let count=0;
 for(const [i,t] of temples.entries()){
  const s=stalls.find(s=>s.id===t.id),group=new T.Group();
  group.position.set(t.x,.02,t.z);scene.add(group);
  reserved.push({x:t.x,z:t.z+6,r:17,interior:true});
  if(s)reserved.push({x:s.x,z:s.z,r:2.3,interior:true});
  const floats=[];
  const update=hall(group,i);
  const plate=label(t.name.or+' · '+t.name.en,6.8,1.13);
  plate.position.set(0,4.49,i>=3?12.16:11.57);group.add(plate);
  groups.push({group,floats,update,plate,altar:group.getObjectByName('sanctum')});
  const rail=new T.MeshStandardMaterial({color:0x543622});
  for(const x of [-3.8,3.8]){
   const post=new T.Mesh(new T.CylinderGeometry(.075,.09,3.8,8),rail);
   post.position.set(x,1.9,10.61);group.add(post);
  }
  if(s){
   const tag=label(s.host+' · '+s.item.or,3.76,.64);
   tag.position.set(9,2.64,18.44);group.add(tag);
   const stage=(name,x,z)=>(x?blenderAsset(name):imported('shrine'+({mukteswar:0,lingaraj:1,rajarani:2}[name]??i),name)).then(model=>{
    if(!model){
     const big=!x;
     model=new T.Mesh(big?new T.CylinderGeometry(2,6,14,8):new T.BoxGeometry(3.4,1,.87),
      new T.MeshStandardMaterial({color:big?0xac6846:0x257475}));
     model.position.y=big?7:.5;
    }else document.documentElement.dataset.courts=String(++count);
    model.position.x=x;model.position.z=x?z:-3.72;group.add(model);
   });
   stage(t.id,0,0);stage(s.shop,9,17);
   human(t.rig).then(rig=>{
    if(!rig)return;
    rig.model.position.set(9,0,16.88);group.add(rig.model);floats.push(rig);
   });
  }
  const paving=new T.PlaneGeometry(26,28);
  const uv=paving.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*14,uv.getY(k)*15);
  const floor=new T.Mesh(paving,new T.MeshStandardMaterial({color:0xb18d66,roughness:.86,map:sandstone()}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,-.007,6);group.add(floor);
 }
 return (p,time,open,journey)=>{
  trees(p);
  for(const [i,{group,floats,update,plate,altar}] of groups.entries()){
   const d=group.position.distanceToSquared(p);
   group.visible=d<(compact?205:360)**2;
   if(!group.visible)continue;
   altar.visible=d<(compact?65:115)**2;
   plate.visible=p.z-group.position.z>16.8||Math.abs(p.x-group.position.x)>8;
   if(d<95**2){
    const t=tales[i],active=journey?.id===t.id;
    update(time,active?stations[t.order[journey.stage]]:null,active?t.order.slice(0,journey.stage):journey?.done.includes(t.id)?t.order:[]);
   }
   if(d<90**2)for(const rig of floats)rig.gesture(time,open,false,1);
  }
 };
}
export function courtBlocked(x,z,pad){
 if(templeWall(x,z,pad))return true;
 for(const t of temples){
  if(!t.shop)continue;
  const dz=z-t.z;
  if(Math.abs(x-t.x-9)<2.11+pad&&Math.abs(dz-17)<1.45+pad)return true;
 }
 return false;
}
export const sellerAt=p=>stalls.find(s=>Math.hypot(p.x-s.x,p.z-s.z)<4.8);
export function transact(site,account,stock,trail){
 if(site.stock)return buy(account,stock,site.stock,site.price);
 if(trail.flowers||account.cash<site.price)return false;
 account.cash-=site.price;trail.flowers=true;return true;
}
export function silk(site,account,trail){
 if(stalls[trail.index]!==site||!site)return false;
 trail.index++;
 if(trail.index===stalls.length){trail.index=-1;account.cash+=225;trail.finished=true;}
 return true;
}
export function restoreTrail(saved){
 const index=saved?.index;
 return {index:Number.isInteger(index)&&stalls[index]?index:-1,flowers:saved?.flowers===true,finished:saved?.finished===true};
}
