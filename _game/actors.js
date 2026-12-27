import {ambassador} from './odisha-models.js';
import {loadFreeVehicle,loadFreeRaw} from './free-props.js';
import * as T from 'three';
import {human} from './stride.js';
import {blenderAsset,imported,label,point,yawAt,busStops,length} from './world.js';
import {busMotion,wheelPose} from './driving.js';
import {walkSpeed,runSpeed} from './exploration.js';
const S=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...extra});
const G={box:new T.BoxGeometry(1,1,1),wheel:new T.CylinderGeometry(1,1,1,20),ball:new T.IcosahedronGeometry(1,1)};
const tire=S(0x222927),steel=S(0xa7a89a,{metalness:.35}),glass=S(0x325254,{metalness:.12,roughness:.2});
const headlight=S(0xffebbd,{emissive:0x80552e}),taillight=S(0xa72c27,{emissive:0x420905});
let fabricMaps=null;
function applyFabric(model){
 if(document.querySelector('meta[name="odisha-surfaces"]')?.content!=='pbr')return;
 if(!fabricMaps){
  const loader=new T.TextureLoader();
  fabricMaps=['diff','nor_gl','rough'].map(type=>{
   const texture=loader.load('./assets/surfaces/terlenka_'+type+'_1k.jpg');
   texture.wrapS=texture.wrapT=T.RepeatWrapping;
   texture.repeat.set(3,3);
   texture.anisotropy=4;
   if(type==='diff')texture.colorSpace=T.SRGBColorSpace;
   return texture;
  });
 }
 model.traverse(node=>{
  if(!node.isMesh||!node.geometry.attributes.uv)return;
  const materials=Array.isArray(node.material)?node.material:[node.material];
  for(const material of materials){
   if(!/cotton|trousers/i.test(material.name))continue;
   [material.map,material.normalMap,material.roughnessMap]=fabricMaps;
   material.normalScale.set(.55,.55);
   material.needsUpdate=true;
  }
 });
}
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
 const rubber=new T.Mesh(new T.TorusGeometry(radius*.765,radius*.235,10,36),tire);
 rubber.rotation.y=Math.PI/2;rubber.scale.z=1.42;spin.add(rubber);
 const outward=x===0?[-1,1]:[Math.sign(x)];
 const rim=mesh(spin,G.wheel,steel,0,0,0,radius*.61,.157,radius*.61);rim.rotation.z=Math.PI/2;
 for(const side of outward){
  const disc=mesh(spin,G.wheel,tire,side*.088,0,0,radius*.52,.015,radius*.52);disc.rotation.z=Math.PI/2;
  for(let j=0;j<6;j++){
   const t=j*Math.PI/3;
   box(spin,steel,side*.102,radius*.3*Math.cos(t),radius*.3*Math.sin(t),.02,radius*.52,radius*.092).rotation.x=t+.16;
  }
  mesh(spin,G.ball,steel,side*.116,0,0,.024,radius*.15,radius*.15);
 }
 return {pivot,spin,z};
}
function indicators(parent,x,y,front,rear,w){
 const lights=[];
 for(const side of [-1,1]){
  const lamp=new T.MeshBasicMaterial({color:0xffad22,toneMapped:false});
  for(const z of [front,rear]){
   const bulb=box(parent,lamp,-side*x,y,z,w,w*.42,.034);
   bulb.visible=false;lights.push({bulb,side});
  }
 }
 return signal=>{for(const {bulb,side} of lights)bulb.visible=signal===side||signal===2;};
}
// Keep steering in chassis space and roll around each wheel's local X axis.
// An asymmetric pair of reflective rim strips makes rotation visible even
// on untextured black tyres. They turn with the imported GLB axle.
function axles(model){
 const wheels=[],name=model.userData.edition;
 const widths={'road-bike':.089,ola:.056,urban:.109};
 const accent=new T.MeshStandardMaterial({color:0xffbc48,roughness:.38,metalness:.42,emissive:0x422700});
 for(let i=0;i<4;i++){
  const part=model.getObjectByName('Axle'+i);
  if(!part)continue;
  const {x,y:radius,z}=part.position;
  wheels.push({part,x,z,radius});
  if(widths[name]){
   const mesh=new T.RingGeometry(radius*.66,radius*.72,16,1,.3,.96);
   for(const sign of [-1,1]){
    const strip=new T.Mesh(mesh,accent);
    strip.rotation.y=sign*Math.PI/2;strip.position.x=sign*widths[name];part.add(strip);
   }
   // A second marker crosses the tread, visible from the chase camera.
   const band=new T.Mesh(new T.CylinderGeometry(radius+.001,radius+.001,widths[name]*.72,5,1,true,.65,.115),accent);
   band.rotation.z=Math.PI/2;part.add(band);
  }
 }
 if(!wheels.length)return null;
 const base=Math.max(...wheels.map(w=>w.z))-Math.min(...wheels.map(w=>w.z));
 const frame=model.getObjectByName('Frame');
 return state=>{
  for(const {part,x,z,radius} of wheels){
   const {roll,angle}=wheelPose(state,x,z,radius,base);
   part.rotation.set(roll,angle,0,'YXZ');
  }
  if(frame&&widths[name]){
   frame.rotation.x=state.pitch||0;
   frame.position.y=-Math.abs(state.pitch||0)*.36;
  }
 };
}
// Re-pivot CC0 GLB wheel nodes around their true geometric bounding-box center in chassis space
// so both single wheels and combined axle meshes spin cleanly without orbiting.
function attachFreeWheels(wrap,isBicycle=false){
 if(!wrap)return null;
 wrap.updateMatrixWorld(true);
 const matched=[];
 wrap.traverse(o=>{
  const n=o.name||'';
  if(/Front(Left|Right)?Wheel|wheel-front/i.test(n))matched.push({o,kind:'front'});
  else if(/BackWheels?|wheel-back/i.test(n))matched.push({o,kind:'back'});
  else if(isBicycle&&/^Handle/i.test(n))matched.push({o,kind:'handle'});
 });
 if(!matched.length)return null;
 const rigs=[];
 let minZ=Infinity,maxZ=-Infinity;
 for(const {o,kind} of matched){
  const box=new T.Box3().setFromObject(o);
  if(box.isEmpty())continue;
  const center=box.getCenter(new T.Vector3());
  const size=box.getSize(new T.Vector3());
  wrap.worldToLocal(center);
  const steerPivot=new T.Group();
  steerPivot.position.copy(center);
  wrap.add(steerPivot);
  const spinPivot=new T.Group();
  steerPivot.add(spinPivot);
  spinPivot.attach(o);
  const radius=Math.max(.12,Math.max(size.y,size.z)*.5);
  if(kind!=='handle'){minZ=Math.min(minZ,center.z);maxZ=Math.max(maxZ,center.z);}
  rigs.push({steerPivot,spinPivot,x:center.x,z:center.z,radius,kind});
 }
 if(!rigs.length)return null;
 const base=Math.max(1.1,maxZ-minZ);
 return state=>{
  for(const {steerPivot,spinPivot,x,z,radius,kind} of rigs){
   if(kind==='handle'){steerPivot.rotation.y=(state.steer||0)*.7;continue;}
   const {roll,angle}=wheelPose(state,x,z,radius,base);
   steerPivot.rotation.y=kind==='front'?angle:0;
   spinPivot.rotation.x=roll;
  }
 };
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

 const plate=label('OD 02 AC 1086',.73,.185);
 plate.position.set(0,.59,-2.248);plate.rotation.y=Math.PI; shell.add(plate);
 const blink=indicators(shell,.749,.706,2.202,-2.218,.117);
 const brakes=[],brakeMeshes=[];
 for(const sign of [-1,1]){
  const brake=taillight.clone();
  brakeMeshes.push(box(shell,brake,sign*.60,.66,-2.201,.38,.067,.06));
  brakes.push(brake);
  box(fallback,steel,sign*.794,1.155,-.09,.042,.55,.083);
  box(fallback,tire,sign*.934,.575,0,.036,.041,1.74);
 }
 const dents=new T.Group();shell.add(dents);
 for(let i=0;i<9;i++){
  const line=box(dents,i%2?tire:steel,(i-4)*.093,.55+.033*Math.sin(i),2.199,.018,.105+.028*(i%4),.026);
  line.rotation.z=.54;
 }
 
 const wheelset=[wheel(fallback,-.91,1.31,.37),wheel(fallback,.91,1.31,.37),wheel(fallback,-.91,-1.31,.37),wheel(fallback,.91,-1.31,.37)];
 let cabWheels,roadWheels,selected='touring-car',colour=0xc44028;
 const customBodies=new Set(['sports-gt','coastal-suv','odisha-taxi','police-cruiser','delivery-van','pickup-truck']);
 const customWheelRigs=new Map();
 const bodies=new Map(),enamels=[];
 function repaint(style,paint){
  selected=style;colour=paint;
  const active=bodies.has(selected)?selected:bodies.has('ghats-suv')?'ghats-suv':bodies.keys().next().value;
  const thar=!!roadWheels&&active==='ghats-suv';
  const classic=active==='ambassador';
  const custom=customBodies.has(active);
  wheelset.forEach(w=>w.pivot.visible=!thar&&!classic&&!custom);
  plate.visible=!custom;
  plate.position.set(0,thar?.44:.59,thar?-2.04:-2.248);
  for(const light of brakeMeshes){light.visible=!custom;light.position.z=thar?-1.95:-2.201;}
  for(const [id,model] of bodies)model.visible=id===active;
  for(const enamel of enamels)enamel.color.setHex(colour);
 }
 const receive=(id,model)=>{
  if(!model)return;
  fallback.children.forEach(part=>{if(!wheelset.some(w=>w.pivot===part))part.visible=false;});
  model.traverse(o=>{
   if(!o.isMesh||!/Touring|Carpaint/.test(o.material.name))return;
   o.material=o.material.clone();
   o.material.roughness=.25;o.material.metalness=.28;
   // Keep the chrome, lamps and interior in their original colours.
   if(id==='ambassador'&&o.material.map){
    o.material.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 finish=texture2D(map,vMapUv);
      bool body=(finish.g>finish.r*1.4 && finish.g>finish.b*1.4) || max(max(finish.r,finish.g),finish.b)<.002;
      if(!body)diffuseColor.rgb=finish.rgb;
     `);
    };
   }
   enamels.push(o.material);
  });
  bodies.set(id,model);shell.add(model);repaint(selected,colour);
  if(bodies.has('ghats-suv')&&bodies.has('touring-car'))document.documentElement.dataset.fleet='ready';
 };
 imported('thar','ghats-suv').then(model=>{
  if(model?.userData.edition)roadWheels=axles(model);
  receive('ghats-suv',model);
 });
 blenderAsset('touring-car').then(model=>receive('touring-car',model));
 ambassador().then(src=>{
  const model=src.clone();
  cabWheels=axles(model);receive('ambassador',model);
  document.documentElement.dataset.ambassador='ready';
 }).catch(e=>console.warn('Classic car unavailable',e));
 for(const [id,file,len] of [
  ['sports-gt','sports_car.glb',4.45],
  ['coastal-suv','suv.glb',4.55],
  ['odisha-taxi','taxi.glb',4.35],
  ['police-cruiser','cop.glb',4.5],
  ['delivery-van','van.glb',4.75],
  ['pickup-truck','truck.glb',4.85],
 ]){
  loadFreeVehicle(file,len,0).then(model=>{
   if(!model)return;
   const rig=attachFreeWheels(model,false);
   if(rig)customWheelRigs.set(id,rig);
   receive(id,model);
  });
 }
 return {
  root,
  repaint,
  update(car,dt,visible=true){
   shade.visible=visible;
   if(!visible)return;
   blink(car.blink);
   dents.visible=car.damage>12;
   for(const light of brakes)light.emissiveIntensity=car.braking>.2?5:.54;
   shell.scale.z=1-(car.damage||0)*.00085;
   root.position.set(car.x,.055,car.z);root.rotation.y=car.yaw;
   shade.position.x=car.x;shade.position.z=car.z;shade.rotation.z=car.yaw;
   shell.rotation.x=T.MathUtils.damp(shell.rotation.x,-T.MathUtils.clamp(car.ax*.011,-.09,.09),5,dt);
   shell.rotation.z=T.MathUtils.damp(shell.rotation.z,T.MathUtils.clamp(car.cornering*.008,-.12,.12),5,dt);
   if(cabWheels&&bodies.get('ambassador')?.visible)cabWheels(car);
   if(roadWheels&&bodies.get('ghats-suv')?.visible)roadWheels(car);
   for(const [id,rig] of customWheelRigs){if(bodies.get(id)?.visible)rig(car);}
   for(const {pivot,spin,z} of wheelset){
     const p=wheelPose(car,pivot.position.x,z,.37,2.62);
     pivot.rotation.y=p.angle;spin.rotation.x=p.roll;
    }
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
 const coachFallback=root.children.slice();
 let busWheels,entry,closed;
 const badges=[];
 imported('city-bus').then(body=>{
  if(!body)return;
  if(body.userData.edition){
   body.scale.set(1.29,1,1);
   busWheels=axles(body);entry=body.getObjectByName('Entry');closed=entry?.position.z;
   wheels.forEach(w=>w.pivot.visible=false);door.visible=false;
   front.position.set(0,2.64,4.81);front.scale.set(.84,.74,1);
   back.position.set(0,1.01,-4.80);
   for(const badge of badges){
    badge.scale.set(.65,.79,1);
    badge.position.set(Math.sign(badge.position.x)*1.35,.84,1.6);
   }
  }
  root.add(body);coachFallback.forEach(item=>item.visible=false);
  document.documentElement.dataset.coach='ready';
 });
 const door=new T.Group();door.position.set(1.52,1.89,3.15);root.add(door);
 box(door,dark,0,0,0,.10,2.20,1.27);box(door,glass,.065,.3,0,.045,1.1,1.02);
 const front=label('AMA BUS  •  PURI',2.54,.47);front.position.set(0,2.98,4.85);root.add(front);
 const back=label('ଆମ ବସ୍',1.5,.44);back.rotation.y=Math.PI;back.position.set(0,1.44,-4.85);root.add(back);
 const wheels=[wheel(root,-1.29,2.94,.57),wheel(root,1.29,2.94,.57),wheel(root,-1.29,-2.96,.57),wheel(root,1.29,-2.96,.57)];
 for(const w of wheels)w.pivot.position.x=Math.sign(w.pivot.position.x)*1.39;
 for(const side of [-1,1]){
  const badge=label('ଆମ ବସ୍  •  AMA BUS',2.86,.52);
  badge.position.set(1.49*side,1.042,0);badge.rotation.y=side*Math.PI/2;root.add(badge);badges.push(badge);
 }
 const shade=shadow(scene,0,0,5.1,12);
 let lane=-3.05;
 const stops=busStops.map(x=>x*length);
 let bus={distance:length*.073,stopIndex:0,dwell:0,speed:0},spin=0;
 const busState={steer:0,frontTravel:0,rearTravel:0,yawTravel:0};
 const apply=dt=>{
  const t=bus.distance/length;
  const remaining=(stops[bus.stopIndex]-bus.distance+length)%length;
  const pullIn=bus.dwell>0?1:1-T.MathUtils.smoothstep(remaining,2,21);
  lane=T.MathUtils.damp(lane,-3.05-2.45*pullIn,bus.dwell?4:1.18,dt);
  const p=point(t,lane);
  root.position.copy(p);root.position.y=.058;root.rotation.y=yawAt(t);
  shade.position.x=p.x;shade.position.z=p.z;shade.rotation.z=root.rotation.y;
  door.position.z=T.MathUtils.damp(door.position.z,bus.dwell>.7?1.75:3.15,5,dt);
  if(entry)entry.position.z=T.MathUtils.damp(entry.position.z,closed-(bus.dwell>.7?.88:0),5,dt);
  const delta=yawAt(t+4/length)-yawAt(t);
  const curve=Math.atan2(Math.sin(delta),Math.cos(delta))/4;
  const ds=bus.speed*dt;
  busState.steer=Math.atan(curve*5.7);
  busState.yawTravel+=ds*curve;busState.rearTravel+=ds;
  busState.frontTravel+=ds*Math.hypot(1,curve*5.7);
  spin=(spin+ds/.57)%(2*Math.PI);
  busWheels?.(busState);
  wheels.forEach(w=>{w.spin.rotation.x=spin;});
 };
 apply(0);
 return {
  root,shade,get progress(){return bus.distance/length;},get speed(){return bus.speed;},get stopped(){return bus.dwell>.7;},
  update(dt,car,queued=false){
   const ahead=new T.Vector3(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y));
   const delta=new T.Vector3(car.x-root.position.x,0,car.z-root.position.z);
   const axial=delta.dot(ahead),cross=Math.abs(delta.x*ahead.z-delta.z*ahead.x);
   const traffic=queued||(axial>0&&axial<29&&cross<2.65);
   bus=busMotion(bus.distance,bus.stopIndex,bus.dwell,dt,stops,length,bus.speed,traffic);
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
 const villageRoutes=[[-299,-67,-274,-67],[18,54,74,54],[-290,362,-267,362],[506,163,535,163],
  [30,86,68,86],[29,126,67,126]];
 return Array.from({length:36},(_,i)=>{
  const root=new T.Group(),shade=i%2===0?.94:1.06;root.scale.setScalar(shade);scene.add(root);
  const top=cloth[i%cloth.length],face=skin[i%skin.length];
  box(root,top,0,1.02,0,.46,.6,.25);
  mesh(root,G.ball,face,0,1.49,.02,.20,.23,.20);
  mesh(root,G.ball,hair,0,1.59,0,.20,.15,.20);
  const legs=[limb(root,-.115,.79,0,pants,.16,.68,.17),limb(root,.115,.79,0,pants,.16,.68,.17)];
  legs.forEach(p=>box(p,shoes,0,-.69,.054,.17,.13,.26));
  const arms=[limb(root,-.275,1.27,0,top,.14,.43,.16),limb(root,.275,1.27,0,top,.14,.43,.16)];
  arms.forEach(p=>box(p,face,0,-.45,0,.11,.16,.12));
  const simple=root.children.slice();
  let rig,freeMesh;
  human(['babu','mili','saroj','rina','lata','prakash'][i%6]).then(figure=>{
   if(!figure)return;
   simple.forEach(part=>part.visible=false);
   if(freeMesh){freeMesh.visible=false;root.remove(freeMesh);freeMesh=null;}
   rig=figure;applyFabric(rig.model);root.add(rig.model);
  }).catch(()=>{});
  // Replace primitive shape fallback humans with real 3D CC0 sculpted humans while/if Blender rigs load.
  loadFreeRaw(i%2===0?'female_walking.glb':'male_walking.glb',1.68).then(mesh3d=>{
   if(!mesh3d||rig)return;
   simple.forEach(part=>part.visible=false);
   freeMesh=mesh3d;root.add(mesh3d);
  });
  return {root,update(time,eye){
   const local=i>=18?villageRoutes[(i-18)%villageRoutes.length]:null;
   const center=[.035,.112,.206,.345,.478,.634][i%6];
   const wave=Math.sin(time*.055+i);
   const span=local?(local[2]-local[0])*.5:length*.012;
   const pace=Math.abs(Math.cos(time*.055+i))*.055*span;
   const phase=wave*span*2*Math.PI/(1.64*shade)+i;
   const t=center+wave*.012;
   const p=local
    ?new T.Vector3(T.MathUtils.lerp(local[0],local[2],(wave+1)*.5),0,local[1]+(Math.floor((i-18)/6)-1)*1.26)
    :point(t,i%2?10.2:-10.3);
   p.y=rig?.041:.041+Math.abs(Math.sin(phase))*.032;
   root.position.copy(p);const yaw=(local?Math.PI*.5:yawAt(t))+(Math.cos(time*.055+i)<0?Math.PI:0);
   const dt=Math.max(0,time-(root.userData.last??time-1));root.userData.last=time;
   const turn=yaw-root.rotation.y;
   root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
   const cullSq=matchMedia('(pointer:coarse)').matches?72*72:110*110;
   root.visible=!eye||eye.distanceToSquared(p)<cullSq;
   if(!root.visible)return;
   if(rig){
    rig.pose(Math.cos(time*.055+i)<0?-phase:phase,Math.min(1,pace/1.24));
    return;
   }
   const stride=Math.sin(phase)*.37;
   legs[0].rotation.x=stride;legs[1].rotation.x=-stride;arms[0].rotation.x=-stride*.67;arms[1].rotation.x=stride*.67;
  }};
 });
}

function traveler(root,seated,character){
 const mousi=character==='mousi';
 const model=new T.Group(),shirt=S(mousi?0x955a91:0xd68d51),pants=S(mousi?0x233b50:0x34484c);
 const skin=S(mousi?0xb47b56:0x9f694b),helmet=S(mousi?0xeedabb:0x202a2d),hair=S(0x28201b);
 root.add(model);
 model.position.set(0,seated?1.01:.92,seated?-.25:0);
 box(model,shirt,0,.25,0,.44,.53,.27);
 mesh(model,G.ball,seated?helmet:skin,0,.66,.035,.17,.22,.17);
 if(seated)box(model,glass,0,.65,.167,.26,.10,.058);
 else{
  mesh(model,G.ball,hair,0,.775,-.016,.17,.115,.17);
  if(mousi)mesh(model,G.ball,hair,0,.58,-.12,.08,.22,.072);
  for(const x of [-.05,.05])mesh(model,G.ball,hair,x,.685,.179,.014,.017,.012);
 }
 if(mousi)box(model,pants,.13,.25,.149,.095,.48,.027).rotation.z=-.42;
 const legs=[],arms=[];
 for(const side of [-1,1]){
  const leg=new T.Group(),arm=new T.Group();
  leg.position.set(side*.125,0,0);arm.position.set(side*.275,.43,0);
  model.add(leg,arm);legs.push(leg);arms.push(arm);
  box(leg,pants,0,-.218,0,.17,.43,.18);
  const shin=new T.Group();shin.position.set(0,-.4,0);leg.add(shin);
  box(shin,pants,0,-.195,0,.15,.4,.16);box(shin,tire,0,-.42,.06,.18,.13,.28);
  box(arm,shirt,0,-.11,0,.125,.25,.14);
  const elbow=new T.Group();elbow.position.set(0,-.21,0);arm.add(elbow);
  box(elbow,skin,0,-.11,0,.095,.25,.095);
  if(seated){leg.rotation.x=-1.24;shin.rotation.x=1.56;arm.rotation.x=-.82;elbow.rotation.x=-.78;}
 }
 return {model,legs,arms};
}

export function makeStoryPerson(parent,color,isWoman){
 const figure=traveler(parent,false,isWoman?'mousi':'mousa');
 const shirt=figure.model.children[0].material;
 shirt.color.setHex(color);
 return figure;
}

export function makeTraveler(scene){
 const root=new T.Group();scene.add(root);
 const scooter=new T.Group();root.add(scooter);
 const paint=S(0x538b88,{metalness:.25,roughness:.38});
 box(scooter,paint,0,.42,0,.60,.22,1.58);
 mesh(scooter,G.ball,paint,0,.62,-.44,.38,.31,.66);
 box(scooter,tire,0,.91,-.27,.44,.135,.72);
 box(scooter,paint,0,.80,.60,.51,.69,.22).rotation.x=-.23;
 box(scooter,steel,0,1.22,.66,.76,.062,.071);
 box(scooter,headlight,0,1.09,.765,.25,.14,.10);
 box(scooter,taillight,0,.69,-.97,.26,.104,.096);
 const scooterBody=scooter.children.slice();
 const versions={},rollers={};
 let active,plateScooter;
 function selectScooter(key){
  if(!versions[key]||key===active)return;
  active=key;
  for(const [id,model] of Object.entries(versions))model.visible=id===active;
  for(const w of [front,back])w.pivot.visible=active!=='bicycle'&&!rollers[active];
  plateScooter.visible=active!=='bicycle';
  plateScooter.position.set(0,key==='ola'?.388:.513,key==='ola'?-1.014:-.992);
  document.documentElement.dataset.scooty=key;
 }
 const front=wheel(scooter,0,.63,.256),back=wheel(scooter,0,-.63,.245);
 for(const item of [front,back])item.spin.scale.x=.53;
 plateScooter=label('OD 02 CP 2136',.23,.065);plateScooter.rotation.y=Math.PI;plateScooter.visible=false;scooter.add(plateScooter);
 for(const [key,promise] of [['ola',imported('ola')],['urban',imported('urban')],['bicycle',loadFreeVehicle('bicycle.glb',1.82,0)]]){
  promise.then(model=>{
   if(!model)return;
   scooterBody.forEach(part=>part.visible=false);
   versions[key]=model;model.visible=false;scooter.add(model);
   rollers[key]=key==='bicycle'?attachFreeWheels(model,true):axles(model);
   plateScooter.visible=key!=='bicycle';
   if(!active||key==='ola')selectScooter(key);
  });
 }
 const bike=new T.Group();root.add(bike);
 const bikePaint=S(0xb04d33,{metalness:.35,roughness:.32});
 box(bike,steel,0,.54,-.06,.28,.19,1.21);
 mesh(bike,G.ball,bikePaint,0,.91,.10,.29,.21,.46);
 box(bike,tire,0,1.0,-.45,.32,.11,.64);
 box(bike,steel,0,.99,.67,.62,.05,.06);
 mesh(bike,G.ball,headlight,0,.92,.82,.13,.12,.095);
 box(bike,taillight,0,.80,-.88,.21,.10,.06);
 const bikeBody=bike.children.slice();
 const bikeFront=wheel(bike,0,.75,.34),bikeBack=wheel(bike,0,-.75,.34);
 for(const item of [bikeFront,bikeBack])item.spin.scale.x=.48;
 let bikeWheels;
 const bikeEnamels=[];
 imported('road-bike').then(model=>{
  if(!model)return;
  bikeBody.forEach(part=>{part.visible=false;});
  model.traverse(o=>{
   if(!o.isMesh)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   for(const mat of mats){
    if(/paint|body|tank|fairing|metal/i.test(mat.name||'')){
     const cloned=mat.clone();bikeEnamels.push({mat:cloned,base:cloned.color.getHex()});
     if(Array.isArray(o.material))o.material[o.material.indexOf(mat)]=cloned;else o.material=cloned;
    }
   }
  });
  if(model.userData.edition){
   bikeWheels=axles(model);
   bikeFront.pivot.visible=bikeBack.pivot.visible=!bikeWheels;
  }
  const plate=label('OD 13  7024',.247,.07);
  plate.position.set(0,.657,-1.063);plate.rotation.y=Math.PI;
  bike.add(model,plate);
 });
 const bikeLamps=indicators(bike,.134,.84,.837,-.882,.073);
 const scooterLamps=indicators(scooter,.132,.64,.695,-.905,.066);
 const rearStop=new T.MeshBasicMaterial({color:0xff3825,toneMapped:false});
 const bikeStop=box(bike,rearStop,0,.879,-.964,.21,.049,.018);
 const scooterStop=box(scooter,rearStop,0,.646,-.905,.18,.047,.015);
 const riderRig=new T.Group();root.add(riderRig);
 const riders={mousa:traveler(riderRig,true,'mousa'),mousi:traveler(riderRig,true,'mousi')};
 const walker=new T.Group();root.add(walker);
 const strand=new T.Group();walker.add(strand);
 const marigold=new T.IcosahedronGeometry(.044,1);
 const colors=[S(0xf9bc26),S(0xff6a09),S(0xc33515)];
 for(let i=0;i<21;i++){
  const a=i*Math.PI/20;
  const flower=new T.Mesh(marigold,colors[i%3]);
  flower.position.set(.174*Math.cos(a),1.39-.34*Math.sin(a),.092+.103*Math.sin(a));
  strand.add(flower);
 }
 const walkers={mousa:traveler(walker,false,'mousa'),mousi:traveler(walker,false,'mousi')};
 walker.name='Walking avatars';
 for(const [id,figure] of Object.entries(walkers))figure.model.userData.character=id;
 const names={};
 for(const id of Object.keys(walkers)){
  const c=document.createElement('canvas');c.width=256;c.height=64;
  const dc=c.getContext('2d');
  dc.fillStyle='#131e1c';dc.fillRect(12,5,232,50);
  dc.font='bold 30px system-ui';dc.fillStyle='#fff4d9';dc.textAlign='center';
  dc.fillText(id==='mousa'?'Mousa':'Mousi',128,39);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true}));
  tag.scale.set(.85,.213,1);walker.add(tag);names[id]=tag;
 }
 const blenderWalkers={};
 for(const id of Object.keys(walkers))human(id).then(figure=>{
  if(!figure)return;
  const {model}=figure;
  applyFabric(model);
  model.visible=false;model.userData.character=id;
  walker.add(model);blenderWalkers[id]=figure;
 });
 const shade=shadow(scene,0,0,2.2,3.4);
 return {
  root,
  update(state,mode,visible,dt,character,showName,flowers=false,scooterStyle='ola',bikeStyle='road-bike'){
   selectScooter(scooterStyle);
   bikePaint.color.setHex(bikeStyle==='sport-bike'?0xd91c2b:0xb04d33);
   bikePaint.metalness=bikeStyle==='sport-bike'?.58:.35;
   bike.scale.set(bikeStyle==='sport-bike'?1.06:1,bikeStyle==='sport-bike'?.96:1,bikeStyle==='sport-bike'?1.07:1);
   for(const e of bikeEnamels)e.mat.color.setHex(bikeStyle==='sport-bike'?0xd91c2b:e.base);
   strand.visible=flowers;
   root.visible=shade.visible=visible;
   shade.scale.set(mode==='walk'?.57:1,mode==='walk'?.39:1,1);
   if(!visible)return;
   const walking=mode==='walk';
   const floor=walking?(state.elevation||0):0;
   root.position.set(state.x,.055+floor,state.z);root.rotation.y=state.yaw;
   shade.position.y=.07+floor;
   shade.position.x=state.x;shade.position.z=state.z;shade.rotation.z=state.yaw;
   walker.visible=walking;scooter.visible=mode==='scooter';bike.visible=mode==='bike';
   riderRig.visible=!walking;
   for(const id of Object.keys(walkers)){
    const visual=blenderWalkers[id];
    const shown=id===character;
    walkers[id].model.visible=shown&&!visual;
    if(visual){
     const group=walking?walker:riderRig;
     if(visual.model.parent!==group)group.add(visual.model);
     visual.model.visible=shown;
     if(shown)visual.pose(state.wheel,T.MathUtils.smoothstep(state.gaitSpeed||0,.02,2.25),
      T.MathUtils.smoothstep(state.gaitSpeed||0,walkSpeed,runSpeed),!walking,mode==='bike'?'bike':active,state.climbing||0,state.turnLean||0,state.clock||0);
    }
    names[id].position.set(0,2.05,0);names[id].visible=walking&&shown&&showName;
    riders[id].model.visible=shown&&!visual;
    if(walking&&shown){
     const person=walkers[id];
     const strength=Math.min(1,(state.gaitSpeed??0)/walkSpeed);
     const sway=Math.sin(state.wheel)*.66*strength;
     person.legs[0].rotation.x=sway;person.legs[1].rotation.x=-sway;
     person.arms[0].rotation.x=-sway*.62;person.arms[1].rotation.x=sway*.62;
     person.model.position.y=.92+Math.abs(sway)*.068;

    }
   }
   if(!walking){
    const ridingBike=mode==='bike';
    bikeStop.visible=scooterStop.visible=state.braking>.15;
    const chassis=ridingBike?bike:scooter;
    (ridingBike?bikeLamps:scooterLamps)(state.blink);
    const steerWheel=ridingBike?bikeFront:front;
    const rearWheel=ridingBike?bikeBack:back;
    // Both meshes bank around the contact patch with the simulated lean.
    chassis.rotation.z=-state.bank;
    riderRig.rotation.z=chassis.rotation.z;
    const seat=ridingBike?(bikeWheels?-.138:.08):active==='urban'?-.122:-.086;
    const rig=ridingBike?bikeWheels:rollers[active];
    rig?.(state);
    // Lower the rider with suspension compression, preserving seat offset.
    riderRig.rotation.x=state.pitch||0;
    riderRig.rotation.y=state.steer*.085;
    const sink=Math.abs(state.pitch||0)*.36;
    const radius=ridingBike?.33:active==='urban'?.25725:.2162;
    chassis.position.y=riderRig.position.y=0;
    const lift=radius*(1-Math.cos(state.bank))*.25;
    chassis.position.y=lift;
    riderRig.position.set(seat*Math.sin(state.bank),seat*Math.cos(state.bank)-sink+lift,ridingBike?.012:.045);
    steerWheel.pivot.rotation.y=state.steer;
    steerWheel.spin.rotation.x=state.frontTravel/(ridingBike?.34:.256);
    rearWheel.spin.rotation.x=state.rearTravel/(ridingBike?.34:.245);
   }
  },
 };
}

