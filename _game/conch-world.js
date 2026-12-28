import {sanctuaries,keepsakes} from './conch-temples.js';
import {orbit} from './night-camera.js';
import {seatedVisitor} from './traveller.js';
import {prop} from './odisha-models.js';
import {placeFreeProp} from './free-props.js';
import * as T from 'three';
import {decorate} from './lanes.js';
import {rites} from './conch.js';
import {human} from './stride.js';
import {places,blocks,targets,point,goal,heightAt,templeSolid,hallAt} from './conch.js';

export function nightWorld(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.06,185);
 const visitor=seatedVisitor(scene),temples=sanctuaries(scene);
 const tau=2*Math.PI,up=new T.Vector3(0,1,0);
 let seed=75;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const material=(color,lit=false)=>lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.74});
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,14,10);
 const batch=new Map(),temp=new T.Object3D();
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false){
  const id=g.id+'-'+lit;
  if(!batch.has(id))batch.set(id,{g,lit,list:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  batch.get(id).list.push([temp.matrix.clone(),new T.Color(c)]);
 }
 const box=(...a)=>add(cube,...a),rod=(...a)=>add(round,...a),orb=(...a)=>add(ball,...a);
 const glow=(c,x,y,z,w,h=w,d=w)=>orb(c,x,y,z,w,h,d,0,0,0,true);
 const amber=0xffae37,cream=0xffe9a2,brick=0xa7412d,stone=0xeab378,dark=0x233248;
 const sky=new T.Mesh(new T.SphereGeometry(146,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{dawn:{value:0}},
  vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float dawn;
  void main(){vec3 p=normalize(v);float m=length(p-vec3(.302,.28,-.911));
   vec3 col=mix(vec3(.078,.208,.267),vec3(.002,.008,.03),smoothstep(-.02,.47,p.y));
   col+=vec3(.78,.94,1.)*(.92*(1.-smoothstep(.037,.039,m))+.19*exp(-11.*m));
   gl_FragColor=vec4(mix(col,mix(vec3(1.,.48,.16),vec3(.13,.37,.58),smoothstep(.0,.44,p.y)),dawn),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 scene.add(sky);scene.fog=new T.FogExp2(0x183045,.016);
 const hemi=new T.HemisphereLight(0xa1dfff,0xbe7d62,1.02),rim=new T.DirectionalLight(0x92defe,1.8);
 rim.position.set(6,10,-8);scene.add(hemi,rim);
 const beacon=new T.PointLight(0xffba58,195,36,1.55);beacon.position.set(0,6,-5);scene.add(beacon);
 const torch=new T.PointLight(0xffb956,8,9);scene.add(torch);
 const tile=document.createElement('canvas');tile.width=tile.height=512;
 const ctx=tile.getContext('2d');ctx.fillStyle='#243443';ctx.fillRect(0,0,512,512);
 for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
  ctx.fillStyle='hsl(202 19% '+(30+rnd()*10)+'%)';
  ctx.fillRect((i+(j%2)/2)*512/6+1,j*512/12+1,83.3,40.7);
 }
 for(let i=0;i<42000;i++){
  ctx.fillStyle=i%2?'#14192029':'#d3e5e21c';ctx.fillRect(rnd()*512,rnd()*512,1+rnd()*4,1+rnd());
 }
 const tex=new T.CanvasTexture(tile);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,17);tex.colorSpace=T.SRGBColorSpace;
 const lane=new T.Mesh(new T.PlaneGeometry(26,89),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.048,roughness:.46}));
 lane.rotation.x=-Math.PI/2;lane.position.set(0,0,22);scene.add(lane);
 const disc=new T.CircleGeometry(1,32);
 function pool(color,opacity,w,h){
  const mesh=new T.Mesh(disc,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,h,1);mesh.position.y=.025;scene.add(mesh);return mesh;
 }
 // White gateway, concentric roofs, curvilinear tower, wheel and pennant.
 function spire(x,z,k){
  for(let i=0;i<26;i++){
   const r=k*(4.9-2.45*(i/25)**2),y=k*(i*.68+1);
   box(i%4?stone:0xffce83,x,y,z,r*1.72,k*.77,r*1.72);
   for(let j=0;j<12;j++){
    const a=j*tau/12;
    rod(j%3?0xffdea0:0xf6bd65,x+Math.sin(a)*r,y,z+Math.cos(a)*r,k*.6,k*.72,k*.6);
   }
  }
  for(let i=0;i<6;i++)rod(i%2?amber:brick,x,k*(18.7+i*.43),z,(3-i*.37)*k,.46*k,(3-i*.37)*k);
  orb(amber,x,k*21.45,z,.68*k,1.12*k,.68*k);
 }
 spire(0,-22,1.34);
 const wheel=new T.TorusGeometry(1.06,.086,8,32);
 add(wheel,cream,0,31.5,-22,1,1,1,0,0,0,true);
 for(let i=0;i<4;i++)box(cream,0,31.5,-22,2.12,.068,.07,0,0,i*Math.PI/4,true);
 rod(amber,0,31.8,-22,.066,6.6,.066);
 const flag=new T.Mesh(new T.PlaneGeometry(5.4,1.46,16,2),new T.MeshBasicMaterial({color:0xff4121,side:T.DoubleSide}));
 flag.position.set(-2.7,34,-22);scene.add(flag);
 for(const side of [-1,1])prop(scene,'trishul',side*3.2,.025,3.8,0,2.8,true).catch(console.warn);
 // A lit threshold across the lane, clear of the camera and the ritual stations.
 for(const side of [-1,1]){
  rod(stone,side*4.78,3.05,5.64,.229,6.1,.229);
  for(const y of [.21,.68,5.76,6.05])rod(amber,side*4.78,y,5.64,.368,.174,.368);
 }
 for(let k=0;k<=42;k++){
  const a=k*Math.PI/42;
  box(k%3?stone:amber,4.78*Math.cos(a),6.16+1.65*Math.sin(a),5.64,.335,.405,.355,0,0,Math.atan2(-1.65*Math.cos(a),4.78*Math.sin(a)));
 }
 for(const side of [-1,1]){
  placeFreeProp(scene,'pillar_square.glb',{x:side*5.2,y:0,z:4.8,height:2.4,rotY:0});
  placeFreeProp(scene,'candle_multiple.glb',{x:side*4.6,y:0,z:3.6,height:.46,rotY:side*.4});
 }
 placeFreeProp(scene,'cart.glb',{x:-6.8,y:0,z:18.5,height:1.4,rotY:.55});
 placeFreeProp(scene,'box_large.glb',{x:6.7,y:0,z:24.2,height:1.05,rotY:-.35});
 placeFreeProp(scene,'candle_triple.glb',{x:-5.6,y:0,z:12.2,height:.42,rotY:.2});
 placeFreeProp(scene,'lantern_01.glb',{x:5.6,y:0,z:12.2,height:.56,rotY:-.3});
 for(const side of [-1,1]){
  for(let z=-1;z<60;z+=5){
   const x=side*(12.1+rnd()),h=4+rnd()*6;
   box([0x834536,0x677789,0xb98566,0x3f5d6a][Math.floor(rnd()*4)],x,h/2,z,4.8,h,5);
   box(dark,x,h,z,5.1,.32,5.1);
   box(0x233846,x-side*2.41,1.4,z,.12,2.8,3.7);
   for(let j=0;j<15;j++)box(0x455561,x-side*2.49,.23+j*.174,z,.05,.038,3.66);
   for(let j=-2;j<=2;j++)box(j%2?0xbb5733:0xecc482,x-side*2.8,2.96,z+j*.88,1.97,.12,.88,0,0,side*.21);
   for(const dz of [-1.17,1.17]){
    const warm=rnd()>.35;
    box(warm?0xfc9950:0x112233,x-side*2.46,4.31,z+dz,.095,1.47,1.24,0,0,0,warm);
    for(let l=-1;l<=1;l++)box(dark,x-side*2.55,4.31,z+dz+l*.44,.1,1.59,.078);
   }
   if(z%10===9){
    rod(0x272633,side*9,2.3,z,.068,4.6,.068);
    box(dark,side*8.4,4.6,z,1.26,.1,.1);glow(cream,side*7.82,4.43,z,.21,.28,.21);
    pool(amber,.13,2.5,3).position.set(side*7.8,.02,z);
   }
  }
 }
 for(let i=0;i<80;i++){
  const a=i*tau/80;
  glow(i%2?cream:amber,Math.sin(a)*4.5,.13,1+3.66*Math.cos(a),.046,.112,.046);
 }
 for(let z=6;z<61;z+=13)for(let i=-14;i<=14;i++){
  const x=i*.68,y=6.7+.022*x*x;
  box(0x151722,x,y,z,.74,.032,.048,0,0,x*.043);
  if(i%2)glow(i%4===1?cream:amber,x,y-.13,z,.058,.096,.058);
 }
 for(const [x,z,w,h] of blocks){
  box(0x75412e,x,.68,z,2*w,1.32,2*h);box(stone,x,1.38,z,2*w+.07,.14,2*h+.07);
  for(let i=0;i<24;i++)orb(i%2?0xdf6a21:0xb39d23,x+(rnd()-.5)*1.76*w,1.52+rnd()*.13,z+(rnd()-.5)*1.6*h,.135,.14,.14);
 }
 const posts={},items=keepsakes();
 for(const [id,x,z] of places){
  if(id==='gate'||rites.includes(id))continue;
  if(id.startsWith('hide')){
   box(0x0d3e45,x,1,z,1.9,2,.24);box(0x277c73,x,2,z,2.1,.15,1.48);
   for(let i=-2;i<=2;i++)box(0x397867,x+.37*i,1,z+.15,.05,2,.055);
   continue;
  }
  const small=/^(cell|note)/.test(id);
  if(!small){
   rod(brick,x,.47,z,.39,.94,.39);rod(stone,x,.92,z,.54,.12,.54);
   if(id==='radio'){
    box(dark,x,1.27,z,1.36,.58,.44);box(amber,x+.26,1.35,z+.23,.64,.095,.02,0,0,0,true);
    rod(0xbdb9ae,x-.52,1.98,z,.025,.96,.025,0,0,.15);
   }else if(id==='bell'){
    for(const i of [-1,1])rod(stone,x+i*.78,1.32,z,.07,2.64,.07);
    box(amber,x,2.59,z,1.72,.13,.24);
    for(let i=-1;i<=1;i++)add(new T.CylinderGeometry(.09,.23,.39,12),amber,x+i*.5,2.19-i*.08,z,1,1,1);
   }else{rod(amber,x,1.13,z,.37,.22,.37);glow(cream,x,1.4,z,.08,.23,.08);}
  }
  const mesh=small?items[id.slice(0,4)].clone():new T.Mesh(new T.OctahedronGeometry(.25),material(amber,true));
  mesh.position.set(x,small?.75:2.2,z);scene.add(mesh);
  posts[id]={mesh,ring:pool(0xffb049,.23,1.42,1.42)};
  posts[id].ring.position.set(x,.029,z);
 }
 const litMaterials=[];
 for(const {g,lit,list} of batch.values()){
  const m=new T.InstancedMesh(g,material(0xffffff,lit),list.length);
  if(lit)litMaterials.push(m.material);
  list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color);});scene.add(m);
 }
 const dust=new Float32Array(450*3);
 for(let i=0;i<dust.length;i+=3){dust[i]=rnd()*20-10;dust[i+1]=rnd()*8;dust[i+2]=rnd()*65-5;}
 const stars=new T.BufferGeometry();stars.setAttribute('position',new T.BufferAttribute(dust,3));
 const motes=new T.Points(stars,new T.PointsMaterial({color:0xffdd84,size:.043,transparent:true,opacity:.78}));scene.add(motes);
 const shade=new T.Group();scene.add(shade);
 const ink=material(0x030410,true);
 function part(geo,mat,x,y,z,w,h,d){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);shade.add(o);return o;
 }
 part(ball,ink,0,2.55,0,.34,.51,.31);
 part(new T.CylinderGeometry(.34,.77,1.94,14),ink,0,1.35,0,1,1,1);
 const tails=[];
 for(const d of [-1,1]){
  part(ball,material(0xffd39c,true),d*.126,2.56,.287,.048,.023,.038);
  part(ball,ink,d*.62,1.49,0,.14,1.03,.15).rotation.z=d*.23;
 }
 for(let i=0;i<19;i++)tails.push(part(ball,ink,.61*Math.sin(i*2.4),.5,.54*Math.cos(i*2.4),.125,.43+rnd()*.42,.1));
 const cast={};
 for(const name of ['mousa','mousi']){
  const root=new T.Group();scene.add(root);cast[name]={root,feet:pool(0x030816,.56,.46,.31)};
  human(name).then(body=>{if(body){cast[name].body=body;root.add(body.model);}});
 }
 const details=decorate(scene,shade);
 const halo=new T.Mesh(new T.RingGeometry(.965,1,96),material(0xffd56a,true));
 halo.rotation.x=-Math.PI/2;halo.position.set(0,.046,1);scene.add(halo);
 const marker=new T.Mesh(new T.RingGeometry(.69,.78,48),material(cream,true));
 marker.rotation.x=-Math.PI/2;scene.add(marker);
 const ripple=new T.Mesh(new T.RingGeometry(.96,1,64),material(0xa4fbff,true));
 ripple.rotation.x=-Math.PI/2;scene.add(ripple);
 let follower=new T.Vector3(),lastRun;
 function draw(renderer,p,t,hero,view,calm,shot,won,bright){
  const ratio=innerWidth/innerHeight;
  camera.aspect=ratio;camera.fov=view===2?54:ratio<.85?68:57;camera.updateProjectionMatrix();
  const {x,z,r,shadow:s}=p,day=won?Math.min(1,won*.31):0;
  const dip=calm?0:Math.sin(p.blackout/2.8*Math.PI);
  const power=r.radio&&!r.bell?.36+.25*((r.lights&1)+(r.lights>>1)):1;
  for(const mat of litMaterials)mat.color.setScalar(power*(1-.94*dip));
  rim.intensity=1.8*(1-.84*dip);hemi.intensity=(bright?1.7:1.05)*(1-.71*dip)+day*1.4;sky.material.uniforms.dawn.value=day;
  scene.fog.color.set(0x183045).lerp(new T.Color(0xffc681),day);
  scene.fog.density=.014+(!calm?p.chase*.016:0);
  torch.position.set(x+.27,1.22,z-.92);torch.intensity=p.lamp?12:1;
  const flagPos=flag.geometry.attributes.position;
  for(let i=0;i<flagPos.count;i++)flagPos.setZ(i,Math.sin(flagPos.getX(i)*2+t*3)*(.27-.1*flagPos.getX(i)));
  flagPos.needsUpdate=true;
  motes.position.y=Math.sin(t*.43)*.46;
  const active=targets(r);
  const hall=hallAt(x,z),elevation=heightAt(x,z);temples(p,t,calm);
  for(const [id,{mesh,ring}] of Object.entries(posts)){
   const lit=id==='west'&&r.lights&1||id==='east'&&r.lights&2;
   mesh.visible=!p.tour&&!r.items.includes(id)&&(/^(note|cell)/.test(id)||active.includes(id)||id==='rescue'&&r.bell&&!r.rescue);
   mesh.rotation.y=calm?0:/^(note|cell)/.test(id)?.5*Math.sin(t*1.6):t*1.5;ring.visible=mesh.visible||!!lit;
   ring.material.color.set(lit?0x72ffd2:0xffb049);ring.scale.setScalar(lit?3.35:1.36);
  }
  const [,gx,gz]=goal(p);marker.position.set(gx,heightAt(gx,gz)+.06,gz);
  halo.visible=r.wards===3;
  halo.scale.setScalar(4.4+.16*Math.sin(t*2));
  beacon.intensity=T.MathUtils.lerp(31,r.wards===3?176:155,T.MathUtils.smoothstep(z,-5.8,-1.3));
  torch.position.y+=elevation;
  if(hall)torch.intensity=p.lamp?6:1;
  marker.scale.setScalar(1.4+Math.sin(3*t)*.12);marker.visible=!won&&!p.tour&&(!hall||!hall.x);
  ripple.visible=p.stun>2.9;ripple.scale.setScalar((4-p.stun)*7);ripple.position.set(x,.075,z);
  if(lastRun!==p){lastRun=p;follower.set(x+.94,0,z+1);}
  const altar=details(p,t,calm,won);
  const mate=r.rescue&&!p.tour;
  follower.lerp(new T.Vector3(x+(x>7?-1.24:1.24),0,z+(p.ward?-.25:.48)),.16);
  for(const [name,{root,body,feet}] of Object.entries(cast)){
   const main=name===hero;
   root.visible=altar?false:main?!p.hidden:!!mate&&!p.hidden||!mate&&r.bell&&!won;
   if(!main&&(p.tour||z< -2.1))root.visible=false;
   if(main)root.position.set(x,elevation,z);else if(mate)root.position.copy(follower);else root.position.set(-7.2,0,12);
   root.rotation.y=main||mate?p.yaw:0;
   body?.pose(p.phase,main||mate?Math.min(1,p.speed*.52):0,p.running?1:0,false,'',0,0,t);
   feet.visible=root.visible;feet.position.set(root.position.x,root.position.y+.041,root.position.z);
  }
  shade.visible=!p.tour&&!won&&!altar&&((r.radio&&r.difficulty>0&&!p.ward)||shot>0);
  if(shot>0)shade.position.set((shot-2.45)*4,.12,51);
  else if(dip>.01)shade.position.set((p.blackout-1.4)*4,.13,43);
  else shade.position.set(s.x,.1+.1*Math.sin(t*3),s.z);
  shade.rotation.y=shot?0:Math.atan2(x-s.x,z-s.z);
  tails.forEach((o,i)=>o.rotation.z=.26*Math.sin(t*3+i));
  if(altar){
   beacon.intensity=bright?105:43;
   hemi.intensity*=.64;
   torch.intensity=0;
   rim.intensity=.61;
   const portrait=ratio<.93;
   camera.position.set(altar.x+.28,1.67,altar.z+(portrait?2.19:1.77));
   camera.lookAt(altar.x+(portrait?0:-.68),portrait?.24:.93,altar.z);
   marker.visible=false;
  }else if(shot>0&&!calm){
   if(shot<1.85){camera.position.set(6-shot*3,6.5,19+shot*2);camera.lookAt(0,12,-11);}
   else{camera.position.set(-1.32,1.5,59.4);camera.lookAt(0,1.5,52);}
  }else if(won){
   camera.position.set(x*.3,2.2+day*2.8,10+day*8);camera.lookAt(0,5+day*8,-12);
  }else{
   const distance=orbit(camera,x,z,p.lens,view===2?2.36:ratio<.93?4.25:3.62,hall?.69:.4,
    (u,v)=>Math.abs(u)>9.91||templeSolid(u,v,.12),elevation,view===1?Math.PI:0);
   if(distance<.62){cast[hero].root.visible=false;cast[hero].feet.visible=false;}
   if(hall&&view!==1){
    // Lift the view as the player approaches. Keep orbit and look-back controls.
    const a=T.MathUtils.smoothstep(-z,4.18,9.95)*Math.max(0,Math.cos(p.lens.yaw))**4;
    const lift=1.04*a;
    camera.position.y+=lift;
    const s=Math.sin(p.lens.yaw),c=Math.cos(p.lens.yaw);
    camera.lookAt(x-1.32*s+(hall.x-x)*a*.39,1.27+elevation+.74*a-1.32*Math.tan(p.lens.pitch),z-1.32*c);
   }
  }
  visitor(p,t,calm,shot>0||won);
  sky.position.copy(camera.position);renderer.render(scene,camera);
 }
 return draw;
}
