import {sanctuaries,keepsakes,shikhara} from './conch-temples.js';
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
 const tex=new T.CanvasTexture(tile);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(8,17);tex.colorSpace=T.SRGBColorSpace;
 const lane=new T.Mesh(new T.PlaneGeometry(43,89),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.048,roughness:.46}));
 lane.rotation.x=-Math.PI/2;lane.position.set(-3,0,22);scene.add(lane);
 const disc=new T.CircleGeometry(1,32);
 function pool(color,opacity,w,h){
  const mesh=new T.Mesh(disc,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,h,1);mesh.position.y=.025;scene.add(mesh);return mesh;
 }
 const flag=shikhara(scene);
 for(const side of [-1,1])prop(scene,'trishul',side*3.2,.025,3.8,0,2.8,true).catch(console.warn);
 // West terrace parapet and return to the market.
 for(const [y,h,d,c] of [[.83,1.66,.36,0x483732],[1.69,.14,.48,0x846343],[.28,.32,.47,0x392e2f]]){
  box(c,-13.71,y,5.52,9.38,h,d);
  box(c,-18.23,y,1.4,d,h,8.31);
 }
 for(let n=0;n<14;n++){
  const x=-17.97+n*.653;
  rod(0x9f622b,x,1.82,5.52,.097,.088,.097);
  glow(cream,x,1.94,5.52,.036,.081,.036);
 }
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
   const x=side*((side<0&&z<8?20.7:13.17)+rnd()),h=4+rnd()*6;
   box([0x714837,0x5f6665,0x926442,0x354448][Math.floor(rnd()*4)],x,h/2,z,4.8,h,5);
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
 const bellBody=new T.LatheGeometry([[.005,.239],[.062,.237],[.113,.196],[.135,.14],[.152,.009],[.175,-.064],[.208,-.114],[.209,-.14],[.187,-.142],[.131,.01],[.081,.17],[.004,.181]].map(p=>new T.Vector2(...p)),28);
 const posts={},items=keepsakes();
 for(const [id,x,z] of places){
  if(id==='gate'||rites.includes(id))continue;
  if(id.startsWith('hide')){
   for(const d of [-1,1]){
    box(0x433328,x+d*.91,1,z,.095,2,.25);
    box(0x583c2a,x+d*.91,2.066,z,.122,.145,1.48);
   }
   for(let j=-5;j<=5;j++)box(j%3?0x1b494a:0x215356,x+j*.158,.98,z,.15,1.96,.114);
   for(const y of [.174,1.74])box(0x3e322a,x,y,z+.083,1.88,.093,.045);
   for(let j=-7;j<=7;j++)box(j%2?0x457673:0x355f5c,x+j*.14,2.194,z,.143,.076,1.49,.155);
   continue;
  }
  const small=/^(cell|note)/.test(id);
  if(!small){
   for(const [c,y,w,h] of [[0x372b25,.08,.56,.16],[0x755240,.192,.478,.08],[0x49332b,.545,.39,.664],[0x94693e,.838,.431,.056],[0x4c392c,.927,.547,.137]])
    rod(c,x,y,z,w,h,w);
   if(id==='radio'){
    // Wood cabinet, woven speaker grille, illuminated dial and brass tuning knobs.
    box(0x45271b,x,1.283,z,1.328,.568,.445);
    box(0x241e19,x,1.287,z+.229,1.25,.485,.016);
    for(let j=0;j<16;j++)box(0x9b7150,x-.575+j*.032,1.291,z+.246,.013,.408,.016);
    box(0x56382b,x+.24,1.38,z+.244,.639,.155,.04);
    box(0xe29846,x+.24,1.38,z+.267,.6,.112,.017,0,0,0,true);
    for(let j=0;j<20;j++)box(dark,x-.035+j*.029,1.405,z+.28,.006,j%4?.032:.068,.01);
    box(0x901611,x+.174,1.379,z+.288,.014,.106,.009);
    for(const d of [-1,1]){
     rod(0xb58f55,x+.239+d*.199,1.168,z+.276,.083,.073,.083,Math.PI/2);
     rod(dark,x+.239+d*.199,1.168,z+.319,.064,.015,.064,Math.PI/2);
     box(0x31231a,x+d*.321,1.645,z,.037,.19,.063);
    }
    box(0x322219,x,1.733,z,.684,.047,.063);
    rod(0xbdb9ae,x-.52,1.98,z,.013,.96,.013,0,0,.15);
    orb(0xbdb9ae,x-.591,2.453,z,.031,.031,.031);
   }else if(id==='bell'){
    for(const i of [-1,1]){
     rod(0x4d291c,x+i*.78,1.32,z,.074,2.64,.074);
     for(const y of [.18,1.01,2.46])rod(0xb18441,x+i*.78,y,z,.111,.136,.111);
    }
    box(0x69422a,x,2.59,z,1.89,.159,.27);
    for(let i=-1;i<=1;i++){
     const xx=x+i*.49,y=2.107-i*.078,k=1+.131*i;
     rod(0x69431e,xx,2.355,z,.026,.325,.026);
     add(bellBody,0xb6863a,xx,y,z,k,k,k);
     rod(amber,xx,y-.112*k,z,.21*k,.012,.21*k);
     rod(0x8a6236,xx,y-.063,z,.021,.373,.021);
     orb(0x6f4821,xx,y-.192*k,z,.049,.062,.049);
    }
   }else{
    rod(0x8a5a28,x,1.102,z,.142,.226,.142);
    add(bellBody,0xb4813b,x,1.257,z,1.65,.94,1.65,Math.PI);
    glow(cream,x,1.532,z,.061,.165,.056);
   }
  }
  const mesh=small?items[id.slice(0,4)].clone():null;
  if(mesh){mesh.position.set(x,.75,z);scene.add(mesh);}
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
  for(let i=0;i<flagPos.count;i++){
   const u=2.9-flagPos.getX(i);
   flagPos.setZ(i,Math.sin(u*2.12-(calm?0:t*3.6)+flagPos.getY(i)*.42)*u*.111);
  }
  flagPos.needsUpdate=true;
  motes.position.y=Math.sin(t*.43)*.46;
  const active=targets(r);
  const hall=hallAt(x,z),elevation=heightAt(x,z);temples(p,t,calm,shot>0||!!won);
  for(const [id,{mesh,ring}] of Object.entries(posts)){
   const lit=id==='west'&&r.lights&1||id==='east'&&r.lights&2;
   const show=!p.tour&&!r.items.includes(id)&&(mesh||active.includes(id)||id==='rescue'&&r.bell&&!r.rescue);
   if(mesh){mesh.visible=!!show;mesh.rotation.y=calm?0:.5*Math.sin(t*1.6);}
   ring.visible=!!show||!!lit&&!p.tour;
   ring.material.color.set(lit?0x72ffd2:0xffb049);ring.scale.setScalar(lit?3.35:1.36);
  }
  const [,gx,gz]=goal(p);marker.position.set(gx,heightAt(gx,gz)+.06,gz);
  halo.visible=r.wards===3;
  halo.scale.setScalar(4.4+.16*Math.sin(t*2));
  beacon.intensity=T.MathUtils.lerp(31,r.wards===3?176:155,T.MathUtils.smoothstep(z,-5.8,-1.3));
  torch.position.y+=elevation;
  if(hall)torch.intensity=p.lamp?3.7:.85;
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
   if(shot<1.85){camera.position.set(6-shot*3,8,22+shot*2);camera.lookAt(0,14,-11);}
   else{camera.position.set(-1.32,1.5,59.4);camera.lookAt(0,1.5,52);}
  }else if(won){
   camera.position.set(x*.3,2.2+day*2.8,10+day*8);camera.lookAt(0,5+day*8,-12);
  }else{
   const wide=hall?.id==='jagannath'&&ratio<.85;
   if(wide){
    camera.fov=Math.max(camera.fov,Math.min(86,2*Math.atan(.35/ratio)*180/Math.PI));
    camera.updateProjectionMatrix();
   }
   const distance=orbit(camera,x,z,p.lens,view===2?2.36:wide?6.4:ratio<.93?4.25:3.62,hall?.69:.4,
    (u,v)=>templeSolid(u,v,.12),elevation,view===1?Math.PI:0);
   if(distance<.62){cast[hero].root.visible=false;cast[hero].feet.visible=false;}
   if(hall&&view!==1){
    // Lift the view as the player approaches. Keep orbit and look-back controls.
    const a=T.MathUtils.smoothstep(-z,4.18,9.95)*Math.max(0,Math.cos(p.lens.yaw))**4;
    const lift=(wide?.77:1.04)*a;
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
