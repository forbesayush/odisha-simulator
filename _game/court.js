import * as T from 'three';
import {temples} from './exploration.js';
import {stations} from './tales.js';
import {placeFreeProp} from './free-props.js';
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
 // Stepped pidha roof — each temple has a distinct silhouette, crest, and goddess sanctum.
 const tiers = [6, 8, 9][i];
 const stepH = [.35, .42, .44][i];
 const shrink = [.88, .92, .74][i];
 for(let k=0;k<tiers;k++){
  const w=10.3-shrink*k;
  box(k%2?shadow:stone,0,5.25+k*stepH,7.2,w,stepH-.01,w-.5);
  box(edge,0,5.4+k*stepH,7.2,w+.13,.063,w-.37);
 }
 const crestY = 5.25 + tiers * stepH + .35;
 rod(gold,0,crestY,7.2,.45,.65,.45);
 orb(gold,0,crestY+.55,7.2,.38,.48,.38);
 if(i===0){
  // Mukteswar: iconic carved golden Torana archway over the steps.
  for(const s of [-1,1]){
   rod(stone,s*2.65,H+1.7,12.1,.28,3.4,.28);
   box(gold,s*2.65,H+3.45,12.1,.78,.28,.72);
  }
  for(let j=0;j<=10;j++){
   const a=Math.PI*j/10;
   box(j%2?gold:edge,Math.cos(a)*2.65,H+3.55+Math.sin(a)*1.65,12.1,.52,.36,.36,0,0,a-Math.PI/2);
  }
 }else if(i===1){
  // Rajarani: curved vermilion corner turrets + lotus reflection pool.
  for(const sx of [-1,1])for(const sz of [4.2,10.2]){
   for(let t=0;t<4;t++){
    const rw=.62-.1*t;
    rod(t%2?edge:stone,sx*4.15,5.3+t*.55,sz,rw,.52,rw);
   }
   orb(gold,sx*4.15,7.6,sz,.22,.28,.22);
  }
  box(stone,6.7,.1,13.1,3.6,.12,2.8);
  box(0x286f7c,6.7,.15,13.1,3.0,.06,2.2);
 }else{
  // Lingaraj: grand flanking sandstone spires & raised ceremonial pennant mast.
  for(const s of [-1,1]){
   box(shadow,s*4.5,6.1,7.2,1.6,2.2,1.6);
   rod(gold,s*4.5,7.5,7.2,.32,.7,.32);
   orb(gold,s*4.5,8.0,7.2,.24,.32,.24);
  }
  rod(gold,0,crestY+1.4,7.2,.06,2.1,.06);
  box(0xd92e1e,.72,crestY+2.1,7.2,1.4,.52,.05);
 }
 for(let x=-4.5;x<4.6;x+=.45)box(gold,x,5.22,12.13,.19,.19,.09,0,0,.785);
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12;
  orb(j%2?shadow:0xffffce,1.29*Math.sin(a),H+.012,7.24+1.29*Math.cos(a),.116,.009,.39,0,a);
 }
 // Recessed sanctum with sculpted Goddess / Devi idol, lotus pedestal, crown, halo & diya ring.
 box(shadow,0,3.12,3.27,8.58,3.74,.5);
 box(0x2b1a16,0,2.85,3.56,2.85,3.24,.15);
 for(const x of [-1.55,1.55])rod(edge,x,2.95,3.65,.18,3.35,.18);
 rod(shadow,0,H+.22,4.08,.92,.44,.72);
 rod(gold,0,H+.49,4.08,.68,.12,.56);
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  orb(j%2?0xd94b2e:0xffb84d,.58*Math.cos(a),H+.54,4.08+.46*Math.sin(a),.14,.09,.14);
 }
 const saree=[0xd93829,0xc91e4a,0xa81c2e][i];
 const skinCol=[0xe6ad72,0xf0bd84,0xdba066][i];
 const auraCol=[0xffd466,0xff9966,0xffe082][i];
 rod(saree,0,H+.98,4.08,.36,.84,.3);
 rod(gold,0,H+1.28,4.08,.26,.09,.22);
 rod(saree,0,H+1.52,4.08,.23,.48,.19);
 orb(gold,0,H+1.6,4.22,.16,.18,.07);
 for(const s of [-1,1]){
  rod(skinCol,s*.31,H+1.55,4.1,.055,.42,.055,0,0,s*.48);
  rod(skinCol,s*.46,H+1.72,4.14,.048,.34,.048,0,0,-s*.18);
  orb(gold,s*.5,H+1.9,4.15,.08,.08,.08);
 }
 orb(skinCol,0,H+1.96,4.1,.16,.19,.15);
 orb(0xff1e1e,0,H+2.01,4.24,.025,.025,.02);
 rod(gold,0,H+2.24,4.09,.13,.32,.12);
 orb(gold,0,H+2.42,4.09,.06,.09,.06);
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8;
  orb(auraCol,.88*Math.sin(a),H+1.98+.88*Math.cos(a),3.78,.11,.21,.05,0,0,-a);
 }
 if(i===2){
  rod(gold,.72,H+1.6,4.06,.035,1.8,.035);
  for(const s of [-1,1])rod(gold,.72+s*.14,H+2.42,4.06,.025,.36,.025,0,0,-s*.35);
 }
 // Emissive sanctum backdrop glow (avoids per-pixel PointLight overhead on mobile WebGL).
 orb(auraCol,0,H+1.98,3.68,1.02,1.08,.06);
 for(const x of [-2.55,2.55]){
  rod(gold,x,H+.46,4.31,.076,.91,.076);
  for(const h of [.06,.82,.97])rod(gold,x,H+h,4.31,.29,.09,.29);
 }
 // Covered Pilgrim Rest Shelter (Mandapa Pavilion) beside each temple.
 const sx=-9.2,sz=11.4;
 box(shadow,sx,.26,sz,5.2,.52,4.4);
 box(edge,sx,.54,sz,5.5,.1,4.7);
 for(const px of [-2.1,2.1])for(const pz of [-1.7,1.7]){
  rod(stone,sx+px,1.95,sz+pz,.19,2.8,.19);
  box(gold,sx+px,3.25,sz+pz,.55,.16,.55);
 }
 box([0xa85232,0xb83f32,0x5e4a3d][i],sx,3.52,sz,6.1,.34,5.3);
 box(edge,sx,3.78,sz,4.4,.28,3.6);
 orb(gold,sx,4.1,sz,.24,.28,.24);
 // Proper Local Shop Stall beside each temple (opposite side of steps).
 const bx=9.0,bz=11.8;
 box(shadow,bx,.12,bz,5.0,.24,3.4);
 box([0xd9a05b,0x5e9b89,0xc96b4b][i],bx,.68,bz-.65,4.4,1.12,.92);
 box(0xe8d7b8,bx,1.26,bz-.65,4.6,.1,1.08);
 for(const px of [-2.1,2.1]){
  rod(0x5a3a26,bx+px,1.65,bz-1.05,.09,3.1,.09);
  rod(0x5a3a26,bx+px,1.65,bz+.75,.09,3.1,.09);
 }
 box([0xbd4b2b,0x2b7a69,0x8f2d38][i],bx,3.25,bz-.15,5.1,.18,2.9);
 placeFreeProp(group,i===0?'banner_yellow.glb':'banner_red.glb',{x:-4.9,y:0,z:12.4,height:2.8,rotY:0});
 placeFreeProp(group,i===0?'banner_yellow.glb':'banner_red.glb',{x:4.9,y:0,z:12.4,height:2.8,rotY:0});
 placeFreeProp(group,'candle_triple.glb',{x:0,y:H+.56,z:4.45,height:.34,rotY:0});
 placeFreeProp(group,'painted_wooden_bench.glb',{x:sx-1.1,y:.58,z:sz,height:.82,rotY:0});
 placeFreeProp(group,'painted_wooden_bench.glb',{x:sx+1.1,y:.58,z:sz,height:.82,rotY:0});
 placeFreeProp(group,'well.glb',{x:sx-3.8,y:0,z:sz+2.8,height:2.7,rotY:.4});
 placeFreeProp(group,'male_sitting.glb',{x:sx-1.1,y:.58,z:sz+.2,height:1.18,rotY:0});
 placeFreeProp(group,'detail_parasol_a.glb',{x:bx+2.9,y:0,z:bz+.6,height:2.75,rotY:.2});
 placeFreeProp(group,'cash_register.glb',{x:bx-1.2,y:1.31,z:bz-.65,height:.38,rotY:0});
 placeFreeProp(group,'lantern_01.glb',{x:bx+1.6,y:1.31,z:bz-.65,height:.46,rotY:.3});
 placeFreeProp(group,'male_standing.glb',{x:bx,y:.24,z:bz-1.4,height:1.72,rotY:0});
 if(i===0){
  placeFreeProp(group,'dishrack_plates.glb',{x:bx+.4,y:1.31,z:bz-.65,height:.34,rotY:0});
  placeFreeProp(group,'crate_potatoes.glb',{x:bx-1.6,y:.24,z:bz+.75,height:.45,rotY:.2});
  placeFreeProp(group,'shopping_basket.glb',{x:bx+1.4,y:.24,z:bz+.85,height:.32,rotY:.5});
 }else if(i===1){
  placeFreeProp(group,'display_fruit.glb',{x:bx+.5,y:.24,z:bz+.75,height:.95,rotY:-.2});
  placeFreeProp(group,'barrel.glb',{x:bx-1.8,y:.24,z:bz+.65,height:.82,rotY:0});
  placeFreeProp(group,'bucket.glb',{x:bx-.9,y:.24,z:bz+.95,height:.38,rotY:.3});
 }else{
  placeFreeProp(group,'candle_multiple.glb',{x:bx+.2,y:1.31,z:bz-.65,height:.34,rotY:0});
  placeFreeProp(group,'cart.glb',{x:bx-2.8,y:0,z:bz+2.4,height:1.3,rotY:-.6});
  placeFreeProp(group,'chest.glb',{x:bx+1.8,y:.24,z:bz+.7,height:.58,rotY:-.2});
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
