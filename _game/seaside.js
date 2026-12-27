import * as T from 'three';
import {placeFreeProp} from './free-props.js';

export const gates=[77,106,136,166,199,230,264,297].map((z,i)=>new T.Vector3([540,544,540,543,539,543,540,544][i],0,z));
export const onSand=(x,z)=>x>505&&x<=552||z>385&&z<=410&&x>-365;
export function seaside(scene,obstacles=[]){
 const coast=new T.Group();scene.add(coast);
 const dummy=new T.Object3D();
 function scatter(geometry,colors,count,transform){
  const inst=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.98}),count);
  for(let i=0;i<count;i++){
   dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
   transform(dummy,i);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   inst.setColorAt(i,new T.Color(colors[i%colors.length]));
  }
  coast.add(inst);return inst;
 }
 let seed=617;
 function random(){seed=seed*16807%2147483647;return seed/2147483647;}
 scatter(new T.SphereGeometry(1,18,10),[0xd9b477,0xe5c28c,0xdab782],24,(o,i)=>{
  o.position.set(509+random()*3,-.88,24+14*i);o.scale.set(3+random()*4,1.15+random()*.49,6+random()*6);
 });
 scatter(new T.ConeGeometry(1,1,4),[0xc5aa53,0x8b943d,0x828538],600,(o,i)=>{
  o.position.set(516+random()*4,.16,12+Math.floor(i/15)*9+random()*2);o.scale.set(.05,.35+random()*.49,.04);o.rotation.z=random()-.5;
 });
 scatter(new T.IcosahedronGeometry(1,1),[0xffeed3,0xffdcc4,0xc48865,0xfdf6d1],360,o=>{
  o.position.set(548+random()*3.9,-.062,15+random()*330);o.scale.set(.075,.045,.121);o.rotation.y=random()*6;
 });
 const towers=[];
 const add=(geo,col,x,y,z,rx=0)=>{
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col}));m.position.set(x,y,z);m.rotation.x=rx;coast.add(m);return m;
 };
 for(const z of [83,187,305]){
  for(const x of [521,524])for(const d of [-1,1])obstacles.push({x,z:z+d*1.12,r:.18});
  for(const x of [521,524])for(const d of [-1,1])add(new T.BoxGeometry(.15,3,.15),0x75462c,x,1.5,z+d*1.12);
  add(new T.BoxGeometry(3.65,.2,2.8),0xfaf0d4,522.5,3,z);
  add(new T.BoxGeometry(3,1.04,2.27),0xb63825,522.5,3.59,z);
  add(new T.BoxGeometry(3.74,.15,2.82),0xffd073,522.5,5.42,z);
  for(const d of [-1,1])for(const x of [521.12,523.88])add(new T.BoxGeometry(.08,1.4,.08),0xffe6ba,x,4.76,z+d*1.04);
  add(new T.TorusGeometry(.44,.097,10,32),0xfafafa,522.5,3.57,z-1.16);
  towers.push(add(new T.PlaneGeometry(1.42,.68),0xe7401b,522.5,5.95,z));
  add(new T.CylinderGeometry(.04,.04,1.5,8),0x604120,521.81,5.81,z);
 }
 // Fishing boats with painted strakes and nets on the high sand.
 for(const [i,z] of [106,150,218,271,333].entries()){
  const x=532-(i%2)*1.55;
  const boat=new T.Group();boat.position.set(x,.02,z);boat.rotation.y=.28*(i%3-1);coast.add(boat);
  for(let d=-2;d<=2;d++)obstacles.push({x:x+d*Math.sin(boat.rotation.y),z:z+d*Math.cos(boat.rotation.y),r:.86});
  const plank=(g,c,x,y,z)=>{
   const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));o.position.set(x,y,z);boat.add(o);return o;
  };
  for(const d of [-1,1])for(let r=0;r<4;r++){
   const vertices=[],indices=[];
   for(let k=0;k<=20;k++){
    const t=k/10-1;
    for(let h of [r,r+1])vertices.push(d*(.29+.136*h)*(1-t*t*.963),h*.206+Math.pow(t,4)*.51,t*2.82);
    if(k)indices.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
   plank(g,[0x482819,i%2?0x187d88:0xc84627,0xffbd49,0x164143][r],0,0,0);
  }
  for(const d of [-1,0,1])plank(new T.BoxGeometry(1.32,.09,.33),0x977047,0,.67,d*1.12);
  const keel=plank(new T.SphereGeometry(1,18,8),0x422e23,0,.08,0);keel.scale.set(.36,.15,2.67);
  const paddle=plank(new T.CylinderGeometry(.036,.034,3.58,10),0xb68147,.29,.78,0);
  paddle.rotation.set(1.51,0,.275);
  const net=plank(new T.SphereGeometry(.45,13,9),0x497e69,.09,.79,-1.13);
  net.scale.y=.52;net.material.wireframe=true;
  for(let k=0;k<3;k++)plank(new T.TorusGeometry(.24,.032,6,22),0xdcb46b,0,.765+.055*k,.04).rotation.x=-Math.PI/2;
  // Bundled CC0 coastal camp props beside the high-sand boats (clear of sprint gates).
  if(i===0||i===2){
   placeFreeProp(coast,'campfire_pit.glb',{x:x-3.3,y:0,z:z+1.4,height:.55,rotY:i});
   placeFreeProp(coast,'campfire_fishing_stand.glb',{x:x-2.4,y:0,z:z-1.9,height:1.45,rotY:.35});
  }
  if(i===0||i===3){
   placeFreeProp(coast,'chest.glb',{x:x-2.55,y:0,z:z+.65,height:.58,rotY:.4});
   placeFreeProp(coast,'box_large.glb',{x:x-3.55,y:0,z:z-1.2,height:.95,rotY:-.3});
  }
  placeFreeProp(coast,'barrel.glb',{x:x-1.95,y:0,z:z+2.2,height:.82,rotY:i*.7});
  placeFreeProp(coast,'bucket.glb',{x:x-1.15,y:0,z:z+2.55,height:.38,rotY:-.4});
 }
 // Coastal dune fence and viewing benches facing the Bay of Bengal (clear of sprint gates).
 for(const z of [92,176,288]){
  placeFreeProp(coast,'fence_fortified.glb',{x:519.5,y:0,z,height:1.4,rotY:Math.PI/2});
  placeFreeProp(coast,'bench.glb',{x:521.2,y:0,z:z+3.2,height:.82,rotY:Math.PI/2});
 }
 // Traditional wooden sailboat anchored just offshore on the Bay of Bengal side.
 placeFreeProp(coast,'boat_w_sail.glb',{x:566,y:-.12,z:124,height:4.4,rotY:1.15});
 placeFreeProp(coast,'boat_w_sail.glb',{x:572,y:-.12,z:254,height:4.1,rotY:2.2});
 // Varied parked coastal vehicles (clear of the sand sprint gates).
 placeFreeProp(coast,'sports_car2.glb',{x:516.5,y:0,z:146,length:4.35,rotY:.15});
 placeFreeProp(coast,'normal_car1.glb',{x:516.2,y:0,z:226,length:4.2,rotY:-.1});
 const flags=gates.map((p,i)=>{
  const group=new T.Group();group.position.copy(p);coast.add(group);
  const material=new T.MeshBasicMaterial({color:0x52d5c0});
  for(const d of [-1,1]){
   const pole=new T.Mesh(new T.CylinderGeometry(.052,.065,3.35,8),material);
   pole.position.set(d*4.8,1.62,0);group.add(pole);
   const flag=new T.Mesh(new T.BoxGeometry(.77,1.4,.09),material);
   flag.position.set(d*5.19,2.43,0);group.add(flag);
  }
  return {group,material};
 });
 const tracks=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x704523,transparent:true,opacity:.34,depthWrite:false}),300);
 tracks.frustumCulled=false;tracks.count=0;scene.add(tracks);
 const last=new T.Vector3();let start=0;
 const spray=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xfad5a2,size:.106,transparent:true,opacity:.51,depthWrite:false}));
 const grains=new Float32Array(180);
 spray.geometry.setAttribute('position',new T.BufferAttribute(grains,3));spray.frustumCulled=false;scene.add(spray);
 return function update(p,yaw,mode,speed,trial,t,eye){
  coast.visible=eye.x>305&&eye.z>-215;
  flags.forEach(({group,material},i)=>{
   group.visible=!!trial&&i>=trial.index;
   material.color.setHex(i===trial?.index?0xff9324:0x64dfdb);
  });
  towers.forEach((flag,i)=>{flag.material.side=T.DoubleSide;flag.rotation.y=.45*Math.sin(4*t+i);});
  const sand=mode&&onSand(p.x,p.z),walking=mode==='walk';
  spray.visible=!!sand&&!walking&&Math.abs(speed)>3;
  if(!sand||Math.abs(speed)<.08){last.copy(p);return;}
  const dist=last.distanceTo(p);
  if(dist>(walking?.47:.23)){
   if(dist<5){
    for(const sign of (mode==='car'?[-1,1]:[walking?start%2*2-1:0])){
     const side=sign*(walking?.1:.86),back=mode==='car'?1.22:walking?0:.6;
     dummy.position.set(p.x+side*Math.cos(yaw)-back*Math.sin(yaw),-.069,p.z-side*Math.sin(yaw)-back*Math.cos(yaw));
     dummy.rotation.set(-Math.PI/2,yaw,0,'YXZ');dummy.scale.set(walking?.11:.172,walking?.25:dist+.06,1);
     dummy.updateMatrix();tracks.setMatrixAt(start,dummy.matrix);start=(start+1)%300;tracks.count=Math.min(300,tracks.count+1);
    }
    tracks.instanceMatrix.needsUpdate=true;
   }
   last.copy(p);
  }
  if(spray.visible){
   spray.position.copy(p);spray.rotation.y=yaw;
   for(let i=0;i<60;i++){
    const u=(i*.38197+t*1.78)%1;
    grains[i*3]=(mode==='car'?(i%2?-.86:.86):0)+Math.sin(i*8)*u*.56;
    grains[i*3+1]=u*(1-u)*(1+Math.cos(i)*.6);
    grains[i*3+2]=-Math.sign(speed)*((mode==='car'?1.32:.65)+u*1.7);
   }
   spray.geometry.attributes.position.needsUpdate=true;
  }
 };
}
