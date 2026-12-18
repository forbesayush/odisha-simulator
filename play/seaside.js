import * as T from 'three';

export const gates=[77,106,136,166,199,230,264,297].map((z,i)=>new T.Vector3([540,544,540,543,539,543,540,544][i],0,z));
export const onSand=(x,z)=>x>505&&x<=552||z>385&&z<=410&&x>-365;
export function seaside(scene){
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
  for(const x of [521,524])for(const d of [-1,1])add(new T.BoxGeometry(.15,3,.15),0x75462c,x,1.5,z+d*1.12);
  add(new T.BoxGeometry(3.65,.2,2.8),0xfaf0d4,522.5,3,z);
  add(new T.BoxGeometry(3,1.04,2.27),0xb63825,522.5,3.59,z);
  add(new T.BoxGeometry(3.74,.15,2.82),0xffd073,522.5,5.42,z);
  for(const d of [-1,1])for(const x of [521.12,523.88])add(new T.BoxGeometry(.08,1.4,.08),0xffe6ba,x,4.76,z+d*1.04);
  add(new T.TorusGeometry(.44,.097,10,32),0xfafafa,522.5,3.57,z-1.16);
  towers.push(add(new T.PlaneGeometry(1.42,.68),0xe7401b,522.5,5.95,z));
  add(new T.CylinderGeometry(.04,.04,1.5,8),0x604120,521.81,5.81,z);
 }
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
  if(!sand){last.copy(p);return;}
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
    grains[i*3+2]=-(mode==='car'?1.32:.65)-u*1.7;
   }
   spray.geometry.attributes.position.needsUpdate=true;
  }
 };
}
