import * as T from 'three';
import {temples} from './exploration.js';
import {stations} from './tales.js';
const H=1.26,front=11.5,bottom=15.7;
export function footing(x,z){
 for(let i=0;i<temples.length;i++){
  const t=temples[i],u=x-t.x,v=z-t.z;
  if(Math.abs(u)>4.65||v<3||v>bottom+.6)continue;
  if(v<=front)return {i,u,v,y:H,stairs:false};
  if(Math.abs(u)<2.06)return {i,u,v,y:T.MathUtils.clamp((bottom+.28-v)*.3,0,H),stairs:true};
 }
 return null;
}
export function templeWall(x,z,pad){
 for(const t of temples){
  const u=Math.abs(x-t.x),v=z-t.z;
  if(u<7+pad&&v> -10.6-pad&&v<3.46+pad)return true;
  if(v<3||v>bottom+pad)continue;
  if(pad>.3&&u<5+pad)return true;
  if(v<front+pad&&u>3.97-pad&&u<4.73+pad)return true;
  if(v>front-pad&&v<front+pad&&u>1.98-pad&&u<4.73+pad)return true;
  if(v>=front&&u>1.98-pad&&u<2.36+pad)return true;
  if(v<front&&u>3.25-pad&&u<4.4+pad)return true;
 }
 return false;
}
// Bake the stone tracery and foliage once. Repeated ornaments share one draw call.
function batch(group){
 const vs=[],ns=[],cs=[],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),normal=new T.Matrix3(),c=new T.Color();
 const cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 function add(g,tint,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(v.set(x,y,z),q,new T.Vector3(w,h,d));normal.getNormalMatrix(m);
  c.set(tint);
  const {position,normal:n}=g.attributes;
  for(let j=0;j<(g.index?.count??position.count);j++){
   const i=g.index?g.index.getX(j):j;
   v.fromBufferAttribute(position,i).applyMatrix4(m);vs.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal);ns.push(v.x,v.y,v.z);
   cs.push(c.r,c.g,c.b);
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,array] of [['position',vs],['normal',ns],['color',cs]])g.setAttribute(key,new T.Float32BufferAttribute(array,3));
  const obj=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));
  group.add(obj);return obj;
 }
 return {box:(...a)=>add(cube,...a),orb:(...a)=>add(round,...a),rod:(...a)=>add(cyl,...a),finish,add};
}
export function hall(group,i){
 const {box,rod,orb,finish}=batch(group);
 const [stone,edge,shadow]=[[0xbb7852,0xf2bd75,0x78432e],[0xbf6141,0xf8b169,0x733424],[0x976f55,0xe3b681,0x5a4134]][i],gold=0xe6a238;
 box(shadow,0,.6,7.25,9.42,1.2,8.5);
 for(let x=-4;x<=4;x++)for(let z=0;z<8;z++)box((x+z)%2?edge:0xdba978,x*1.04,H-.04,3.54+z*1.06,1.035,.08,1.055);
 for(let k=0;k<7;k++){
  const z=bottom-.3-.6*k,y=.18*(k+1);
  box(stone,0,y*.5,z,4.22,y,.6);box(edge,0,y-.025,z+.25,4.25,.05,.12);
  for(const d of [-1,1]){
   box(shadow,d*2.175,y*.5+.14,z,.34,y+.28,.6);
   box(edge,d*2.175,y+.28,z,.39,.09,.61);
  }
 }
 for(const side of [-1,1]){
  box(stone,side*4.24,H+.35,7.1,.34,.7,8.6);
  for(const z of [4.12,7.3,10.94]){
   const x=side*3.78;
   rod(stone,x,H+1.92,z,.31,3.84,.31);
   for(const [h,w] of [[.22,.88],[3.62,.92]])box(shadow,x,H+h,z,w,.44,w);
   for(const h of [.06,.44,.56,1.02,2.95,3.14,3.47,3.8])rod(h===1.02||h===2.95?gold:edge,x,H+h,z,.43,.09,.43);
   for(let k=0;k<8;k++)rod(edge,x+.3*Math.cos(k*.785),H+2,z+.3*Math.sin(k*.785),.032,1.75,.032);
  }
 }
 // Stepped pidha roof and a carved lotus lintel.
 for(let k=0;k<6;k++){
  const w=10.3-.88*k;
  box(k%2?shadow:stone,0,5.25+k*.35,7.2,w,.34,w-.5);
  box(edge,0,5.4+k*.35,7.2,w+.13,.063,w-.37);
 }
 for(let x=-4.5;x<4.6;x+=.45)box(gold,x,5.22,12.13,.19,.19,.09,0,0,.785);
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12;
  orb(j%2?shadow:0xffffce,1.29*Math.sin(a),H+.012,7.24+1.29*Math.cos(a),.116,.009,.39,0,a);
 }
 // Recessed shrine with border, brass wheel, niches and lamps.
 box(shadow,0,3.12,3.27,8.58,3.74,.5);
 box(0x392521,0,2.85,3.56,2.65,3.18,.13);
 for(const x of [-1.5,1.5])rod(edge,x,2.95,3.65,.17,3.3,.17);
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8;
  orb(gold,.87*Math.sin(a),3+.87*Math.cos(a),3.66,.12,.24,.047,0,0,-a);
  box(edge,0,3,3.64,.04,1.45,.04,0,0,a);
 }
 orb(gold,0,3,3.74,.195,.195,.11);
 for(const x of [-2.55,2.55]){
  rod(gold,x,H+.46,4.31,.076,.91,.076);
  for(const h of [.06,.82,.97])rod(gold,x,H+h,4.31,.29,.09,.29);
 }
 const items=[];
 for(const [x,z] of stations){
  const a=x?Math.sign(x)*3.12:-1.55,b=x?z:10.23;
  rod(shadow,a,H+.2,b,.23,.4,.23);rod(gold,a,H+.43,b,.31,.08,.31);
  if(i===1){
   rod(gold,a,H+2.5,b,.024,2.65,.024);
   orb(gold,a,H+1.16,b,.23,.29,.23);rod(gold,a,H+.986,b,.25,.06,.25);
   orb(shadow,a,H+.91,b,.06,.079,.06);
  }
  if(i===2)for(let k=0;k<12;k++)orb(k%3?0xef6417:0xffd743,a+Math.sin(k)*.17,H+.53,b+Math.cos(k)*.17,.081,.075,.085);
  const light=new T.Mesh(new T.SphereGeometry(.073,8,6),new T.MeshBasicMaterial({color:0xffda63}));
  light.position.set(a,H+.59,b);group.add(light);items.push(light);
 }
 finish();
 const ring=new T.Mesh(new T.RingGeometry(.57,.64,48),new T.MeshBasicMaterial({color:0xffc448,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI/2;group.add(ring);
 const pebble=new T.Mesh(new T.OctahedronGeometry(.145),ring.material);group.add(pebble);
 return (time,target,lit)=>{
  ring.visible=pebble.visible=!!target;
  if(target){
   ring.position.set(target[0],H+.04,target[1]);
   pebble.position.set(target[0],H+.83+.1*Math.sin(3*time),target[1]);pebble.rotation.y=time*2;
  }
  items.forEach((item,k)=>{item.visible=lit.includes(k);item.scale.y=1.53+.23*Math.sin(11*time+k);});
 };
}
// A near-field banyan with tapering limbs, hanging aerial roots and individual leaf sprays.
export function grove(scene,obstacles){
 const tree=new T.Group(),{add,orb,finish}=batch(tree);
 let seed=31;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const bark=new T.CylinderGeometry(.65,1,1,8),up=new T.Vector3(0,1,0);
 const p=(x,y,z)=>new T.Vector3(x,y,z);
 function branch(a,b,r,tint=0x675340){
  const dir=b.clone().sub(a),span=dir.length(),v=a.clone().lerp(b,.5);
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  add(bark,tint,v.x,v.y,v.z,r,span+.06,r,e.x,e.y,e.z);
 }
 for(let i=0;i<12;i++){
  const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
  const base=p(.4*x,0,.4*z),fork=p(.33*x,2.55+random(),.33*z);
  branch(p(1.64*x,-.09,1.64*z),p(.42*x,.57,.42*z),.22);
  branch(base,fork,.24);const end=p(x*2.74,4+random()*1.2,z*2.74);
  branch(fork,end,.196);
  for(let j=0;j<4;j++){
   const root=end.clone().lerp(fork,random()*.88);branch(root,p(root.x+.06,random()*2.38,root.z),.018+random()*.024,0x866445);
   const tip=end.clone().add(p((random()-.5)*3.55,.95+random()*1.8,(random()-.5)*3.55));
   if(j===0)tip.set(.9*x,7.6+random(),.9*z);
   branch(end,tip,.071);
   const color=[0x5d863b,0x567932,0x729446,0x3d682e,0x789e38][Math.floor(random()*5)];
   orb(color,tip.x,tip.y,tip.z,1.46,.91,1.4,.12,a);
   for(let k=0;k<35;k++){
    const t=random()*6.28,h=random()*2-1,d=Math.sqrt(1-h*h);
    orb(k%3?color:0x95af4c,tip.x+1.38*d*Math.sin(t),tip.y+.82*h,tip.z+1.38*d*Math.cos(t),.122,.046,.29,h*.93,t,random());
   }
  }
 }
 const mesh=finish(),forest=[];
 for(const [i,t] of temples.entries())for(const d of [-1,1]){
  const o=mesh.clone();o.position.set(t.x+d*10,0,t.z+(d>0?7:12));
  o.scale.setScalar(.91+.17*random());o.rotation.y=i*2+d;scene.add(o);forest.push(o);
  obstacles.push({x:o.position.x,z:o.position.z,r:1.13});
 }
 return eye=>{for(const o of forest)o.visible=eye.distanceToSquared(o.position)<145**2;};
}
