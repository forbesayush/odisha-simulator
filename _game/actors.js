import * as T from 'three';
import {asset,label,point,yawAt,busStops,length} from './world.js';
import {busMotion} from './driving.js';
const S=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...extra});
const G={box:new T.BoxGeometry(1,1,1),wheel:new T.CylinderGeometry(1,1,1,20),ball:new T.IcosahedronGeometry(1,1)};
const tire=S(0x222927),steel=S(0xa7a89a,{metalness:.35}),glass=S(0x325254,{metalness:.12,roughness:.2});
const headlight=S(0xffebbd,{emissive:0x80552e}),taillight=S(0xa72c27,{emissive:0x420905});
function mesh(group,geom,material,x,y,z,a,b,c){
 const node=new T.Mesh(geom,material);node.position.set(x,y,z);node.scale.set(a,b,c);group.add(node);return node;
}
const box=(o,m,...p)=>mesh(o,G.box,m,...p);
function shadow(scene,x,z,w,l){
 const c=document.createElement('canvas');c.width=64;c.height=64;const ctx=c.getContext('2d');
 const gradient=ctx.createRadialGradient(32,32,3,32,32,31);
 gradient.addColorStop(0,'rgba(14,22,16,.65)');gradient.addColorStop(1,'rgba(14,22,16,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const mesh=new T.Mesh(new T.PlaneGeometry(w,l),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.07,z);scene.add(mesh);return mesh;
}
function wheel(group,x,z,radius){
 const pivot=new T.Group();pivot.position.set(x,radius,z);group.add(pivot);
 const spin=new T.Group();pivot.add(spin);
 const rubber=mesh(spin,G.wheel,tire,0,0,0,radius,.3,radius);rubber.rotation.z=Math.PI/2;
 const rim=mesh(spin,G.wheel,steel,x<0?-.159:.159,0,0,radius*.62,.025,radius*.62);rim.rotation.z=Math.PI/2;
 for(const i of [-1,1])box(spin,tire,x<0?-.18:.18,0,0,.025,.08,radius*1.1).rotation.x=i*Math.PI/4;
 return {pivot,spin,z};
}
export function makeCar(scene){
 const root=new T.Group(),shell=new T.Group();root.add(shell);scene.add(root);
 const shade=shadow(scene,0,0,3.6,6.4);
 const fallback=new T.Group();shell.add(fallback);
 const body=S(0xba603c,{metalness:.25,roughness:.38});
 box(fallback,body,0,.65,0,1.85,.63,4.3);
 box(fallback,glass,0,1.15,-.31,1.64,.55,2.19);
 box(fallback,body,0,1.46,-.32,1.62,.12,1.89);
 box(fallback,tire,0,.42,2.16,1.75,.23,.21);
 box(fallback,tire,0,.42,-2.16,1.75,.23,.21);
 for(const x of [-.65,.65]){
  box(fallback,headlight,x,.73,2.16,.44,.2,.04);
  box(fallback,taillight,x,.73,-2.16,.44,.18,.045);
 }
 let wheelset=[wheel(fallback,-.91,1.31,.37),wheel(fallback,.91,1.31,.37),wheel(fallback,-.91,-1.31,.37),wheel(fallback,.91,-1.31,.37)];
 asset('car').then(model=>{
  if(!model)return;
  const former=[];
  model.traverse(n=>{if(/^wheel-(front|back)/.test(n.name))former.push(n);});
  if(former.length!==4)return;
  model.scale.set(1.32,1.04,1.68);
  const rig=former.map(node=>{
   const pivot=new T.Group(),parent=node.parent,z=node.position.z;
   pivot.position.copy(node.position);parent.add(pivot);pivot.add(node);node.position.set(0,0,0);
   return {pivot,spin:node,z};
  });
  fallback.visible=false;shell.add(model);wheelset=rig;
 });
 return {
  root,
  update(car,dt){
   root.position.set(car.x,.055,car.z);root.rotation.y=car.yaw;
   shade.position.x=car.x;shade.position.z=car.z;shade.rotation.z=car.yaw;
   shell.rotation.x=T.MathUtils.damp(shell.rotation.x,-T.MathUtils.clamp(car.ax*.011,-.09,.09),5,dt);
   shell.rotation.z=T.MathUtils.damp(shell.rotation.z,T.MathUtils.clamp(car.steer*car.speed*.017,-.12,.12),5,dt);
   for(const {pivot,spin,z} of wheelset){pivot.rotation.y=z>0?car.steer:0;spin.rotation.x=car.wheel;}
  }
 };
}
export function makeBus(scene){
 const root=new T.Group();scene.add(root);
 const gray=S(0xcac9aa),green=S(0x55875d),dark=S(0x294337);
 box(root,green,0,1.32,0,2.95,1.75,9.6);
 box(root,gray,0,3.02,0,3.02,.28,9.63);
 box(root,green,0,2.5,0,2.98,.95,9.58);
 box(root,glass,0,2.4,4.82,2.6,.88,.055);
 box(root,glass,0,2.45,-4.82,2.47,.81,.055);
 for(let i=0;i<6;i++)for(const side of [-1,1]){
  box(root,glass,side*1.51,2.42,-3.62+i*1.4,.07,.78,1.13);
 }
 for(const side of [-1,1]){
  box(root,gray,side*1.49,1.52,0,.065,.2,9.35);
  box(root,headlight,side*1.03,1,4.84,.42,.28,.07);
  box(root,taillight,side*1.03,1,-4.84,.38,.25,.07);
  const mirror=box(root,dark,side*1.66,2.49,4.32,.23,.34,.2);mirror.rotation.y=side*.22;
 }
 const door=new T.Group();door.position.set(1.52,1.89,3.15);root.add(door);
 box(door,dark,0,0,0,.10,2.20,1.27);box(door,glass,.065,.3,0,.045,1.1,1.02);
 const front=label('AMA BUS  •  01',2.54,.47);front.position.set(0,2.98,4.85);root.add(front);
 const back=label('ଆମ ବସ୍',1.5,.44);back.rotation.y=Math.PI;back.position.set(0,1.44,-4.85);root.add(back);
 const wheels=[wheel(root,-1.29,2.94,.57),wheel(root,1.29,2.94,.57),wheel(root,-1.29,-2.96,.57),wheel(root,1.29,-2.96,.57)];
 const shade=shadow(scene,0,0,5.1,12);
 const stops=busStops.map(x=>x*length);
 let bus={distance:length*.073,stopIndex:0,dwell:0,speed:0},spin=0;
 const apply=dt=>{
  const t=bus.distance/length,p=point(t,bus.dwell>0?-5.5:-3.05);
  root.position.copy(p);root.position.y=.058;root.rotation.y=yawAt(t);
  shade.position.x=p.x;shade.position.z=p.z;shade.rotation.z=root.rotation.y;
  door.position.z=T.MathUtils.damp(door.position.z,bus.dwell>0?2.1:3.15,5,dt);
  spin=(spin+bus.speed*dt/.57)%(2*Math.PI);
  wheels.forEach(w=>{w.spin.rotation.x=spin;});
 };
 apply(0);
 return {
  root,get speed(){return bus.speed;},get stopped(){return bus.dwell>0;},
  update(dt,car){
   const ahead=new T.Vector3(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y));
   const delta=new T.Vector3(car.x-root.position.x,0,car.z-root.position.z);
   const axial=delta.dot(ahead),cross=Math.abs(delta.x*ahead.z-delta.z*ahead.x);
   if(!bus.dwell&&axial>0&&axial<13&&cross<2.65){bus.speed=0;}
   else{bus=busMotion(bus.distance,bus.stopIndex,bus.dwell,dt,stops,length);}
   apply(dt);
  }
 };
}
const skin=[S(0xb6815c),S(0x926145),S(0xc99470)];
const cloth=[S(0x4e8285),S(0xbd7b47),S(0x9c626c),S(0xb5a654),S(0x607b53)];
const pants=S(0x454c52),shoes=S(0x332a22),hair=S(0x31291f);
function limb(parent,x,y,z,material,w,h,d){
 const p=new T.Group();p.position.set(x,y,z);parent.add(p);
 box(p,material,0,-h/2,0,w,h,d);return p;
}
export function pedestrians(scene){
 return Array.from({length:18},(_,i)=>{
  const root=new T.Group(),shade=i%2===0?.94:1.06;root.scale.setScalar(shade);scene.add(root);
  const top=cloth[i%cloth.length],face=skin[i%skin.length];
  box(root,top,0,1.02,0,.46,.6,.25);
  mesh(root,G.ball,face,0,1.49,.02,.20,.23,.20);
  mesh(root,G.ball,hair,0,1.59,0,.20,.15,.20);
  const legs=[limb(root,-.115,.79,0,pants,.16,.68,.17),limb(root,.115,.79,0,pants,.16,.68,.17)];
  legs.forEach(p=>box(p,shoes,0,-.69,.054,.17,.13,.26));
  const arms=[limb(root,-.275,1.27,0,top,.14,.43,.16),limb(root,.275,1.27,0,top,.14,.43,.16)];
  arms.forEach(p=>box(p,face,0,-.45,0,.11,.16,.12));
  return {root,update(time){
   const center=[.035,.112,.206,.345,.478,.634][i%6];
   const wave=Math.sin(time*.055+i);
   const t=center+wave*.012;
   const p=point(t,i%2?10.2:-10.3);p.y=.06+Math.abs(Math.sin(time*4.5+i))*.04;
   root.position.copy(p);root.rotation.y=yawAt(t)+(Math.cos(time*.055+i)<0?Math.PI:0);
   const stride=Math.sin(time*4.5+i)*.37;
   legs[0].rotation.x=stride;legs[1].rotation.x=-stride;arms[0].rotation.x=-stride*.67;arms[1].rotation.x=stride*.67;
  }};
 });
}
