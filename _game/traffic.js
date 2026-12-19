import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {point,yawAt,length,blenderAsset} from './world.js';

export const crossings=[.011,.1,.198,.338,.472,.62,.755,.975];
const files=['taxi','suv','van','hatchback_sports'];
export const phaseAt=(time,i)=>((time+i*6)%32)<19?0:((time+i*6)%32)<22?1:2;
export function makeTraffic(scene){
 const loader=new GLTFLoader(),lights=[],cars=[];
 const geo=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0x263536});
 const bulb=new T.SphereGeometry(.165,10,8);
 const dim=new T.MeshBasicMaterial({color:0x354141});
 const glow=[0x56f6a3,0xffbd37,0xff3c27].map(color=>new T.MeshBasicMaterial({color}));
 function block(root,mat,x,y,z,w,h,d){
  const part=new T.Mesh(geo,mat);
  part.position.set(x,y,z);part.scale.set(w,h,d);root.add(part);
 }
 const white=new T.MeshStandardMaterial({color:0xeee8c3});
 for(const [i,t] of crossings.entries()){
  const mark=new T.Group();mark.position.copy(point(t));mark.rotation.y=yawAt(t);
  for(let x=-7;x<=7;x+=1)block(mark,white,x,.053,0,.53,.012,3);
  scene.add(mark);
  for(const dir of [-1,1]){
   const pole=new T.Group();pole.position.copy(point(t,-dir*9.2));pole.rotation.y=yawAt(t)+(dir===1?0:Math.PI);
   block(pole,steel,0,2,0,.14,4,.14);block(pole,steel,0,4.8,0,.54,1.61,.44);
   const lamps=glow.map((color,k)=>{
    const lamp=new T.Mesh(bulb,color);lamp.position.set(0,4.31+k*.48,-.235);pole.add(lamp);
    return lamp;
   });
   lights.push({pole,lamps,i});scene.add(pole);
  }
 }
 const compiled=document.querySelector('meta[name="odisha-build"]');
 const models=['metro-taxi','ghats-suv','coast-mpv','touring-car'].map(async(name,i)=>{
  const body=await blenderAsset(name);
  if(body){body.userData.coachbuilt=true;return body;}
  if(!compiled)return null;
  return loader.loadAsync('./assets/traffic/'+files[i]+'.glb').then(g=>g.scene).catch(()=>null);
 });
 const auto=blenderAsset('auto-rickshaw').then(m=>{if(m)m.userData.isAuto=true;return m;});
 const tyre=new T.TorusGeometry(.188,.069,8,20),hub=new T.CylinderGeometry(.146,.146,.16,14);
 const wheelRubber=new T.MeshStandardMaterial({color:0x15181b});
 const rim=new T.MeshStandardMaterial({color:0xc8c6b8,metalness:.48});
 const fleetSize=30;
 for(let i=0;i<fleetSize;i++){
  const dir=i%2?1:-1;
  const root=new T.Group();scene.add(root);
  const paint=new T.MeshStandardMaterial({color:[0xf5b729,0xad3925,0xe0d6b9,0x328394][i%4]});
  block(root,paint,0,.7,0,1.81,.76,4.2);block(root,steel,0,1.28,-.1,1.56,.56,2.17);
  const simple=root.children.slice();
  const threeWheeler=i%5===2;
  const limit=threeWheeler?9:11+i%5;
  const car={root,dir,t:(.998+i/fleetSize)%1,speed:Math.min(9+i%4,limit),limit,wheels:[]};
  (threeWheeler?auto.then(body=>body||models[i%4]):models[i%4]).then(original=>{
   if(!original)return;
   const model=original.clone(),bounds=new T.Box3().setFromObject(model);
   const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   const isAuto=!!original.userData.isAuto;
   const full=!!original.userData.coachbuilt;
   if(full){
    car.coachbuilt=true;
    const hue=[0xf2c53d,0x1e4564,0xf4ede3,0x993629,0xcedadb,0x37484a,0xd7c1b1,0x26839a][i%8];
    model.traverse(node=>{
     if(node.isMesh&&node.material.name.includes('Touring')){
      node.material=node.material.clone();node.material.color.setHex(hue);
     }
    });
   }
   if(isAuto||full){
    car.auto=isAuto;
    const axles=isAuto?[[ -.584,-.794],[.584,-.794],[0,1.117]]:[[-.91,1.31],[.91,1.31],[-.91,-1.31],[.91,-1.31]];
    for(const [x,z] of axles){
     const spin=new T.Group();spin.position.set(x,isAuto?.255:.37,z);if(full)spin.scale.set(1.15,1.44,1.44);root.add(spin);
     const tire=new T.Mesh(tyre,wheelRubber);tire.rotation.y=Math.PI/2;
     const ax=new T.Mesh(hub,rim);ax.rotation.z=Math.PI/2;
     spin.add(tire,ax);car.wheels.push(spin);
    }
   }
   const scale=isAuto||full?1:4.3/size.z;
   model.scale.multiplyScalar(scale);
   if(!isAuto&&!full)model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   model.traverse(o=>{if(/^wheel[_-](front|back)/i.test(o.name))car.wheels.push(o);});
   simple.forEach(m=>m.visible=false);root.add(model);
   car.ready=true;
   if(cars.every(c=>c.ready)){
    document.documentElement.dataset.coachbuilt=String(cars.filter(c=>c.coachbuilt).length);
    document.documentElement.dataset.traffic=String(cars.length);
    document.documentElement.dataset.autos=String(cars.filter(c=>c.auto).length);
   }
  });
  cars.push(car);
 }
 let elapsed=0;
 function gap(p,yaw,other){
  const dx=other.x-p.x,dz=other.z-p.z;
  if(dx*dx+dz*dz>55*55)return Infinity;
  const along=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  return along>0&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<2.2?along:Infinity;
 }
 function redDistance(t,dir){
  let nearest=Infinity;
  for(let i=0;i<crossings.length;i++){
   const distance=((crossings[i]-t)*dir+1)%1*length;
   if(distance>3&&distance<55&&phaseAt(elapsed,i)===2)nearest=Math.min(nearest,distance);
  }
  return nearest;
 }
 function position(c){
  c.root.position.copy(point(c.t,-3.45*c.dir));c.root.position.y=.05;
  c.root.rotation.y=yawAt(c.t)+(c.dir===1?0:Math.PI);
 }
 cars.forEach(position);
 return {
  cars,
  phase:i=>phaseAt(elapsed,i),
  update(dt,player,bus,riding){
   elapsed+=dt;
   for(const {i,lamps,pole} of lights){
    pole.visible=pole.position.distanceToSquared(riding?bus.root.position:player)<215**2;
    const state=phaseAt(elapsed,i);
    if(pole.userData.state!==state){
     pole.userData.state=state;
     lamps.forEach((lamp,n)=>lamp.material=n===state?glow[n]:dim);
    }
   }
   let busHalt=redDistance(bus.progress,1)<10+bus.speed*bus.speed/6.3;
   for(const c of cars){
    const p=c.root.position,yaw=c.root.rotation.y;
    let room=Math.min(redDistance(c.t,c.dir)-5,riding?Infinity:gap(p,yaw,player)-6,gap(p,yaw,bus.root.position)-10);
    if(c.dir===1&&gap(bus.root.position,bus.root.rotation.y,p)<11+bus.speed*bus.speed/6.3)busHalt=true;
    for(const other of cars)if(other!==c&&c.dir===other.dir)room=Math.min(room,gap(p,yaw,other.root.position)-6.2);
    const target=Math.min(c.limit,Math.sqrt(8*Math.max(0,room)));
    c.speed+=T.MathUtils.clamp(target-c.speed,-6*dt,2.5*dt);
    const ds=Math.min(c.speed*dt,Math.max(0,room));
    c.t=(1+c.t+c.dir*ds/length)%1;
    position(c);
    c.root.visible=c.root.position.distanceToSquared(player)<190**2;
    if(c.root.visible)for(const wheel of c.wheels)wheel.rotateX(ds/(c.auto?.255:c.coachbuilt?.37:.34));
   }
   return busHalt;
  },
  blocked(x,z,pad){
   for(const c of cars){
    const dx=x-c.root.position.x,dz=z-c.root.position.z;
    if(dx*dx+dz*dz>(2.2+pad)**2+(1+pad)**2)continue;
    const yaw=c.root.rotation.y;
    if(Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))<(c.auto?1.37:2.12)+pad&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<(c.auto?.693:.94)+pad)return true;
   }
   return false;
  }
 };
}
