import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {places,stories} from './stories.js';
import {landmarks} from './exploration.js';
import {makeLandscape} from './landscape.js';
import {createScenery} from './scenery.js';
import {createDistricts} from './districts.js';
import {garlands} from './garlands.js';
import {placeFreeProp} from './free-props.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const wrap=t=>((t%1)+1)%1;
const wide=8.5;
const terrainSize=2450;
export const worldLimit=810;
export const busStops=[.085,.24,.38,.51,.66,.87];
// CRUT route numbers from the published Capital Region timetable.
export const busStopBoards=[
 ['01','BHUBANESWAR','ROUTES 33 / 70'],
 ['02','PIPILI','ROUTE 33'],
 ['03','KONARK','ROUTES 70 / 71 / 75'],
 ['04','PURI','ROUTES 53 / 74 / 75'],
 ['05','CHILIKA','PURI TRANSFER • 74 / 75'],
 ['06','CYCLONE SHELTER','DHAULI TRANSFER • 13E'],
];
export const route=new T.CatmullRomCurve3([
 V(-400,0,-268),V(-178,0,-286),V(23,0,-338),V(299,0,-281),V(467,0,-86),
 V(472,0,147),V(351,0,319),V(94,0,353),V(-176,0,324),V(-420,0,199),V(-510,0,-40)
],true,'centripetal');
route.arcLengthDivisions=1600;
export const length=route.getLength();
export const point=(t,offset=0)=>{
 const u=wrap(t),p=route.getPointAt(u),f=route.getTangentAt(u);
 return p.add(V(-f.z*offset,0,f.x*offset));
};
export const yawAt=t=>{const v=route.getTangentAt(wrap(t));return Math.atan2(v.x,v.z);};
export const zoneAt=t=>{
 let index=0,best=Infinity;
 stories.forEach((s,i)=>{const d=Math.abs(wrap(t-s.at+.5)-.5);if(d<best){best=d;index=i;}});
 return places[index];
};
const samples=Array.from({length:960},(_,i)=>point(i/960));
export const closest=(x,z)=>{
 let best=Infinity,index=0;
 for(let i=0;i<samples.length;i++){
  const p=samples[i],d=(x-p.x)**2+(z-p.z)**2;
  if(d<best){best=d;index=i;}
 }
 return {t:index/960,distance:Math.sqrt(best)};
};
export const isWater=(x,z)=>x>552 || (z>410&&x>-370&&x<552);
let seed=82101;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
const rand=(a,b)=>a+(b-a)*random();
const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.86,...options});
let surfacePacks=null;
const wetRoad={value:0};
function prepareSurfacePacks(){
 if(document.querySelector('meta[name="odisha-surfaces"]')?.content!=='pbr')return;
 const loader=new T.TextureLoader();
 surfacePacks=Object.fromEntries(['asphalt_02','aerial_grass_rock','coast_sand_05'].map(name=>{
  const textures=['diff','nor_gl','rough'].map(type=>{
   const texture=loader.load('./assets/surfaces/'+name+'_'+type+'_1k.jpg',undefined,undefined,error=>console.warn('Surface map unavailable',name,type,error));
   texture.wrapS=texture.wrapT=T.RepeatWrapping;
   texture.anisotropy=4;
   if(type==='diff')texture.colorSpace=T.SRGBColorSpace;
   return texture;
  });
  return [name,textures];
 }));
}
function surfaceMaterial(color,options={},pack){
 const textures=surfacePacks?.[pack];
 const material=textures
  ?mat(0xffffff,{...options,map:textures[0],normalMap:textures[1],roughnessMap:textures[2],roughness:.94})
  :mat(color,options);
 const coast=pack==='aerial_grass_rock'?surfacePacks?.coast_sand_05[0]:null;
 material.onBeforeCompile=shader=>{
  if(pack==='asphalt_02'){
   shader.uniforms.wetRoad=wetRoad;
   shader.fragmentShader=`uniform float wetRoad;
   float asphaltHash(vec2 v){
    vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float asphaltNoise(vec2 p){
    vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(asphaltHash(a),asphaltHash(a+vec2(1,0)),f.x),
               mix(asphaltHash(a+vec2(0,1)),asphaltHash(a+vec2(1)),f.x),f.y);
   }
   `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float coverage=asphaltNoise(groundXZ*.55)*.58+asphaltNoise(groundXZ*1.27)*.27+asphaltNoise(groundXZ*4.15)*.15;
    float dampPatch=smoothstep(.28,.83,coverage);
    roughnessFactor=mix(roughnessFactor,.19,wetRoad*(.6+.4*dampPatch));
    diffuseColor.rgb*=1.-wetRoad*(.2+.29*dampPatch);
    diffuseColor.rgb+=wetRoad*dampPatch*vec3(.019,.037,.054);
    // Grazing angles pick up more skylight across flooded patches.
    float grazing=1.-clamp(abs(cameraPosition.y)/max(length(vViewPosition),.001),0.,1.);
    float shallow=smoothstep(.46,.90,dampPatch)*wetRoad*wetRoad;
    roughnessFactor=mix(roughnessFactor,.115,shallow);
    diffuseColor.rgb+=vec3(.032,.056,.082)*shallow*(.5+grazing);
   `);
  }
  if(coast)shader.uniforms.coastMap={value:coast};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',
   '#include <common>\nvarying vec2 groundXZ;').replace('#include <begin_vertex>',
   '#include <begin_vertex>\ngroundXZ = (modelMatrix * vec4(position,1.)).xz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
   '#include <common>\nvarying vec2 groundXZ;'+(coast?'\nuniform sampler2D coastMap;':'')).replace('#include <color_fragment>',`
   #include <color_fragment>
   ${coast?`
   float shoreNoise=sin(groundXZ.y*.11+sin(groundXZ.x*.17))*4.;
   float coastline=max(smoothstep(492.,518.,groundXZ.x+shoreNoise),
    smoothstep(376.,405.,groundXZ.y+shoreNoise)*smoothstep(-377.,-356.,groundXZ.x));
   vec3 beachSand=texture2D(coastMap,groundXZ/3.).rgb;
   vec3 golden=vec3(.29,.179,.074)+beachSand*vec3(1.21,1.04,.84);
   float field=sin(groundXZ.x*.08+cos(groundXZ.y*.21))*.5+.5;
   diffuseColor.rgb=diffuseColor.rgb*vec3(1.03,1.29,1.02)+mix(vec3(.048,.106,.018),vec3(.113,.17,.025),field);
   diffuseColor.rgb=mix(diffuseColor.rgb,golden,coastline);
   `:''}
   float sandMask = smoothstep(505.,527.,groundXZ.x);
   float swash = smoothstep(543.,552.,groundXZ.x+sin(groundXZ.y*.44)*.6);
   float ripples = sin(groundXZ.x*19.+sin(groundXZ.y*3.)*1.2);
   diffuseColor.rgb *= 1.+.052*ripples*sandMask-.36*swash;
   vec2 uv = groundXZ * 56.0;
   float grain = fract(52.9829189 * fract(dot(floor(uv), vec2(.06711056,.00583715))));
   float fineDetail = 1.0 - smoothstep(.45,1.35,max(length(dFdx(uv)),length(dFdy(uv))));
   float mottled = sin(groundXZ.x*.71)*sin(groundXZ.y*.61) + .5*sin(groundXZ.x*.31+groundXZ.y*.43);
   diffuseColor.rgb *= .98 + mottled*.035 + (grain-.5)*.19*fineDetail;
   `);
 };
 material.customProgramCacheKey=()=>coast?'coastal-surface':pack||'dry-surface';
 return material;
}
const markerMat=new T.MeshBasicMaterial({color:0xffc878,transparent:true,opacity:.87,side:T.DoubleSide,depthWrite:false});
const unit={
 box:new T.BoxGeometry(1,1,1),
 round:new T.CylinderGeometry(1,1,1,12),
 sphere:new T.IcosahedronGeometry(1,1),
 cone:new T.ConeGeometry(1,1,7)
};
const batch=new Map();
const dummy=new T.Object3D();
function solid(geo,x,y,z,a,b,c,color,ry=0,rz=0){
 if(!batch.has(geo))batch.set(geo,[]);
 dummy.position.set(x,y,z);dummy.scale.set(a,b,c);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();
 batch.get(geo).push([dummy.matrix.clone(),new T.Color(color)]);
}
const box=(...args)=>solid(unit.box,...args);
const sphere=(...args)=>solid(unit.sphere,...args);
const pole=(...args)=>solid(unit.round,...args);
function flush(scene){
 for(const [g,items] of batch){
  const mesh=new T.InstancedMesh(g,mat(0xffffff),items.length);
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
  mesh.computeBoundingSphere();scene.add(mesh);
 }
 batch.clear();
}
export function label(text,w=7,h=1.45){
 const c=document.createElement('canvas');c.width=1024;c.height=224;
 const ctx=c.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#153e3c';ctx.fillRect(0,0,512,112);
 ctx.strokeStyle='#e8c486';ctx.lineWidth=7;ctx.strokeRect(7,7,498,98);
 ctx.fillStyle='#fff3d4';ctx.font='bold 47px Odisha,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,57,460);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 if(/[\u0b00-\u0b7f]/.test(text)&&document.fonts)document.fonts.load('bold 47px Odisha',text).then(()=>{
  ctx.fillStyle='#153e3c';ctx.fillRect(14,14,484,84);ctx.fillStyle='#fff3d4';
  ctx.fillText(text,256,57,460);texture.needsUpdate=true;
 }).catch(()=>{});
 const board=new T.Group();
 const geometry=new T.PlaneGeometry(w,h);
 const material=new T.MeshBasicMaterial({map:texture});
 for(const side of [1,-1]){
  const face=new T.Mesh(geometry,material);
  face.position.z=side*.013;
  face.rotation.y=side===1?0:Math.PI;
  board.add(face);
 }
 return board;
}
function sign(scene,text,x,z,y=2.6){
 const mesh=label(text);mesh.position.set(x,y,z);mesh.rotation.y=Math.PI;scene.add(mesh);
 pole(x-3.1,y/2,z+.1,.075,y,.075,0x675347);
 pole(x+3.1,y/2,z+.1,.075,y,.075,0x675347);
}
function ribbon(scene,curve,width,y,color,steps=720,pack){
 const vertices=[],indices=[],uv=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=curve.getPointAt(t),f=curve.getTangentAt(t);
  vertices.push(p.x+f.z*width,y,p.z-f.x*width,p.x-f.z*width,y,p.z+f.x*width);
  uv.push((p.x+f.z*width)/3,(p.z-f.x*width)/3,(p.x-f.z*width)/3,(p.z+f.x*width)/3);
  if(i<steps){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 scene.add(new T.Mesh(g,surfaceMaterial(color,{side:T.DoubleSide},pack)));
}
const connectors=[
 {width:5.4,curve:new T.CatmullRomCurve3([V(-207,0,-131),V(-120,0,-126),V(82,0,-122),V(295,0,-66),point(.385)])},
 {width:4.6,curve:new T.CatmullRomCurve3([point(.178),V(44,0,-196),V(82,0,-122),V(114,0,-8),V(166,0,103),V(81,0,189),V(-72,0,244)])},
 {width:4,curve:new T.CatmullRomCurve3([V(-326,0,-69),V(-341,0,-11),V(-237,0,9),V(-143,0,8),V(-120,0,-126)])},
 {width:5,curve:new T.CatmullRomCurve3([point(.10),V(-207,0,-131),V(-143,0,8),V(-14,0,85),V(166,0,103),V(273,0,172),point(.52)])},
 {width:4,curve:new T.CatmullRomCurve3([point(.975),V(-439,0,-210),V(-373,0,-110),V(-326,0,-69),V(-252,0,-67),V(-156,0,-30)])},
 {width:3.5,curve:new T.CatmullRomCurve3([V(12,0,87),V(5,0,59),V(14,0,54),V(78,0,54),V(91,0,74),V(95,0,99)])},
 {width:3.25,curve:new T.CatmullRomCurve3([V(12,0,87),V(26,0,90),V(66,0,90),V(73,0,101),V(73,0,115),V(63,0,123),V(31,0,123),V(20,0,106),V(19,0,93)])},
 {width:4,curve:new T.CatmullRomCurve3([point(.62),V(18,0,281),V(-72,0,244),V(-180,0,225),V(-279,0,280),point(.755)])},
 {width:3.7,curve:new T.CatmullRomCurve3([V(-279,0,280),V(-291,0,334),V(-293,0,363),V(-254,0,363),V(-222,0,349),point(.725)])},
];
export const surveyPaths=connectors.map(({width,curve})=>({width,samples:curve.getSpacedPoints(Math.ceil(curve.getLength()/3))}));
const gripCellSize=16;
const gripCells=new Map();
for(const {width,samples:points} of [{width:wide,samples},...surveyPaths]){
 for(const {x,z} of points){
  const entry={x,z,radiusSquared:width**2};
  for(let col=Math.floor((x-width)/gripCellSize);col<=Math.floor((x+width)/gripCellSize);col++){
   for(let row=Math.floor((z-width)/gripCellSize);row<=Math.floor((z+width)/gripCellSize);row++){
    const key=col+','+row,bucket=gripCells.get(key);
    if(bucket)bucket.push(entry);
    else gripCells.set(key,[entry]);
   }
  }
 }
}
export const discoveryPoints=landmarks.map(item=>({
 ...item,position:item.at===undefined?V(item.markerX,0,item.markerZ):point(item.at,item.offset)
}));
export function roadGrip(x,z){
 const key=Math.floor(x/gripCellSize)+','+Math.floor(z/gripCellSize);
 return gripCells.get(key)?.some(p=>(x-p.x)**2+(z-p.z)**2<=p.radiusSquared)??false;
}
function road(scene){
 ribbon(scene,route,wide+1.5,.015,0x8a8060);
 ribbon(scene,route,wide,.034,0x464944,720,'asphalt_02');
 ribbon(scene,route,.065,.043,0xddb675);
 for(let i=0;i<310;i++){
  const t=i/310,a=yawAt(t);
  for(const side of [-1,1]){
   const p=point(t,side*7.7);box(p.x,.045,p.z,.09,.016,4.3,0xeee2c9,a);
  }
 }

 connectors.forEach(({width,curve},i)=>{
  const steps=Math.ceil(curve.getLength()/4);
  ribbon(scene,curve,width+1.1,.018+i*.0006,0xa2885e,steps);
  ribbon(scene,curve,width,.026+i*.0006,0x716d59,steps,'coast_sand_05');
 });
 for(let i=0;i<76;i++){
  const t=i/76;
  if(t>.375&&t<.47)continue;
  const p=point(t,10.2);
  pole(p.x,.41,p.z,.14,.82,.14,0xeee0bc);
  box(p.x,.65,p.z,.26,.14,.24,0xad573c,yawAt(t));
 }
}
function ground(scene){
 const g=new T.PlaneGeometry(terrainSize,terrainSize,96,96);g.rotateX(-Math.PI/2);
 const colors=[],uv=g.attributes.uv,c=new T.Color(),base=g.attributes.position;
 for(let i=0;i<base.count;i++){
  const x=base.getX(i),z=base.getZ(i);
  uv.setXY(i,x/3,z/3);
  const grain=Math.sin(x*.028)*Math.cos(z*.031)*.12+rand(-.065,.065);
  const shoreline=(x>510||z>380&&x>-365);
  c.set(shoreline?0xeed29b:0x8fb45a).multiplyScalar(1+grain);colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const ground=new T.Mesh(g,surfaceMaterial(0xffffff,{vertexColors:true},'aerial_grass_rock'));ground.position.y=-.085;scene.add(ground);
 const water=new T.ShaderMaterial({uniforms:{time:{value:0},day:{value:1},weather:{value:0}},vertexShader:`
 varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 uniform float time,day,weather;varying vec3 p;
 void main(){float d=sin(p.x*.067+p.z*.12+time*1.25)+.5*sin(p.z*.21-p.x*.077-time*.8);
 vec3 c=mix(vec3(.085,.27,.29),vec3(.22,.46,.43),smoothstep(-1.2,1.6,d));
 c+=vec3(.15,.22,.18)*smoothstep(1.24,1.5,d);
 float eastFoam=(1.-smoothstep(0.,11.,abs(p.x-552.))) * smoothstep(.48,.75,sin(p.x*.72+p.z*.05-time*1.8));
 float breaker=sin((p.x-552.)*2.5+sin(p.z*.5)+time*1.9);
 c+=vec3(.51,.71,.65)*(eastFoam*.7+(1.-smoothstep(.0,4.,abs(p.x-552.)))*smoothstep(.17,.42,breaker)*.54);
 c+=vec3(.055,.08,.096)*weather*sin(p.x*2.74+time*4.+sin(p.z*.89));
 c*=mix(.16,1.,day)*(1.-weather*.3);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 for(const [x,z,w,h] of [[1030,0,956,2450],[91,812,922,804]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),water);m.rotation.x=-Math.PI/2;m.position.set(x,-.045,z);scene.add(m);
 }
 return water;
}
function sky(scene){
 const uniforms={sunDirection:{value:new T.Vector3(-.49,.23,.84).normalize()},day:{value:1},weather:{value:0},time:{value:0},flash:{value:0}};
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:`
 varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 direction;
 uniform vec3 sunDirection;
 uniform float day,weather,time,flash;
 float hashCloud(vec2 x){return fract(sin(dot(x,vec2(41.31,219.81)))*37124.371);}
 float vapour(vec2 v){
  vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(hashCloud(i),hashCloud(i+vec2(1,0)),f.x),
   mix(hashCloud(i+vec2(0,1)),hashCloud(i+vec2(1)),f.x),f.y);
 }
 void main(){
 vec3 n=normalize(direction);
 float highSun=smoothstep(.03,.62,sunDirection.y);
 vec3 horizon=mix(vec3(.95,.56,.30),vec3(.64,.81,.91),highSun);
 vec3 c=mix(horizon,vec3(.07,.31,.58),smoothstep(-.05,.63,n.y));
 float sun=max(dot(n,sunDirection),0.);
 c+=vec3(.45,.23,.08)*pow(sun,9.)+vec3(1.,.78,.38)*smoothstep(.9989,.9993,sun);
 vec2 uv=n.xz/(.12+max(n.y,0.))*1.78+vec2(time*.014,time*.003);
 float clouds=.51*vapour(uv)+.27*vapour(uv*2.14)+.15*vapour(uv*4.61)+.07*vapour(uv*9.33);
 float cover=smoothstep(.56-weather*.34,.74-weather*.36,clouds)*smoothstep(.0,.23,n.y);
 c=mix(c,mix(vec3(.93,.87,.75),vec3(.12,.17,.218),weather)*(.79+.45*clouds),cover);
 vec3 night=mix(vec3(.09,.12,.20),vec3(.008,.027,.066),smoothstep(-.08,.63,n.y));
 float stars=step(.997,fract(sin(dot(floor(n.xz*720.),vec2(127.1,311.7)))*43758.5453));
 night+=stars*vec3(.52,.61,.8)*smoothstep(.16,.45,n.y);
 c=mix(night,c,day);
 c=mix(c,vec3(.48,.58,.65)*(.16+.84*day),weather*.33);
 c=mix(c,vec3(.14,.19,.247)*(.34+.66*day),weather*.55);
 c+=vec3(.5,.62,.94)*flash*(.24+cover*.7);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(new T.SphereGeometry(1540,32,20),material);scene.add(mesh);return mesh;
}
function building(x,z,w,d,h,color){
 box(x,h/2,z,w,h,d,color);
 box(x,h+.1,z,w+1,.22,d+1,0x705a4a);
 // Rooftop water tanks, sunshades and side-facing windows.
 if(w>8){
  const cx=x+w*.24,cz=z-d*.21;
  pole(cx,h+.94,cz,1.07,1.48,1.07,0x374344);
  for(const dy of [.38,.85,1.35,1.69])pole(cx,h+dy,cz,1.1,.09,1.1,0x222e32);
  pole(cx,h+1.79,cz,.6,.16,.6,0x222e32);
  for(const side of [-1,1]){
   const xx=x+side*w/2;
   for(let y=1.75;y<h-.85;y+=2.8){
    for(const dz of [-.26,0,.26]){
     box(xx,y,z+d*dz,.12,1.28,1.56,0x345255);
     box(xx+side*.26,y+.71,z+d*dz,.66,.12,1.95,0xf0dbb4);
     box(xx+side*.07,y,z+d*dz,.05,1.29,.065,0xdfc192);
    }
   }
  }
 }
 box(x,.23,z,w+.65,.46,d+.36,0xb1946c);
 for(let floor=0;floor<Math.floor(h/2.8);floor++){
  for(let k=0;k<Math.floor(w/2.6);k++){
   const xx=x-w/2+1.35+k*2.6,yy=1.75+floor*2.8;
   for(const side of [-1,1]){
    box(xx,yy,z+side*(d/2+.05),1.1,1.1,.13,0x334b4b);
    box(xx,yy-.58,z+side*(d/2+.13),1.28,.12,.23,0xe4c7a0);
   }
  }
 }
}
function stallFrame(x,z,color){
 box(x,1.1,z,4.3,.2,1.85,0xab7147);
 box(x,.55,z,4,.9,1.5,0x754631);
 box(x,.87,z,4.05,.25,1.54,color);
 for(const dx of [-1.7,-.86,0,.86,1.7])box(x+dx,.53,z,.08,.84,1.55,0xb88558);
 for(const sx of [-2.3,2.3])for(const sz of [-1.25,1.25])pole(x+sx,1.5,z+sz,.07,3,.07,0x6c4d38);
}
function temple(x,z){
 for(let i=0;i<4;i++)box(x,.37+i*.47,z,23-i*1.4,.47,21-i*1.4,0xbd8a5f);
 box(x,4.1,z,16,5,13,0xa87854);
 for(let i=0;i<12;i++){
  const w=16*Math.pow(1-i/14,.66);box(x,6.9+i*.79,z,w,.82,w*.81,i%2?0xb78659:0xc49362);
  box(x,7.2+i*.79,z,w+.48,.12,w*.82+.25,0x8b5c42);
 }
 pole(x,16.5,z,1.72,.65,1.72,0x8a6142);
 pole(x,17.1,z,.15,1.3,.15,0xe3bc75);
 for(let i=-7;i<=7;i+=2){box(x+i,4.15,z-6.54,.33,4.7,.35,0xd8ab75);}
}
function wheel(scene,x,z){
 const group=new T.Group();group.position.set(x,3,z);
 const m=mat(0xc69866);
 for(const r of [2.6,2.25,.6]){
  const hoop=new T.Mesh(new T.TorusGeometry(r,.16,8,48),m);group.add(hoop);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const spoke=new T.Mesh(new T.BoxGeometry(.18,1.95,.27),m);
  spoke.position.set(-Math.sin(a)*1.46,Math.cos(a)*1.46,0);spoke.rotation.z=a;group.add(spoke);
 }
 scene.add(group);
}
function shelters(scene){
 for(const [index,t] of busStops.entries()){
  const {x,z}=point(t,-12),yaw=yawAt(t);
  const stand=new T.Group();
  stand.position.set(x,0,z);
  stand.rotation.y=yaw;
  scene.add(stand);
  // Concrete platform curb + tactile yellow safety strip.
  const make=(w,h,d,col,px,py,pz,extra={})=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col,roughness:.72,...extra}));
   m.position.set(px,py,pz);stand.add(m);return m;
  };
  make(9.2,.3,5.2,0xb5b7a0,0,.15,0);
  make(9.2,.08,.36,0xeeb62b,0,.31,-2.42);
  // Curved modern Ama Bus steel & teal canopy + solar roof strip.
  make(7.8,.2,3.4,0x1d6b66,0,3.22,.1);
  make(7.4,.12,1.1,0x1d354f,0,3.36,.6,{metalness:.45,roughness:.3});
  // Rear glass windbreak + side wing dividers.
  make(6.8,2.25,.1,0x9bc4cc,0,1.98,1.52,{transparent:true,opacity:.48,roughness:.18,metalness:.15});
  make(.12,2.25,2.6,0x9bc4cc,-3.4,1.98,.25,{transparent:true,opacity:.42,roughness:.18});
  make(.12,2.25,2.6,0x9bc4cc,3.4,1.98,.25,{transparent:true,opacity:.42,roughness:.18});
  // Steel vertical columns & glowing night LED tube under roof.
  for(const dx of [-3.4,0,3.4])make(.14,3.1,.14,0x374746,dx,1.65,1.42,{metalness:.55,roughness:.35});
  make(6.4,.08,.18,0xfff2bf,0,3.09,.1,{emissive:0xffd888,emissiveIntensity:1.1});
  const led=new T.PointLight(0xffdfb0,5,11,1.7);led.position.set(0,2.85,0);stand.add(led);
  // Timetable board + route header sign.
  const [number,name,routes]=busStopBoards[index];
  const heading=label('AMA BUS '+number+' • '+name);
  const detail=label(routes,6.3,.83);
  heading.position.set(0,3.95,-.05);
  detail.position.set(0,2.35,1.4);
  detail.rotation.y=Math.PI;
  stand.add(heading,detail);
  // Bundled CC0 bus stop furniture & waiting 3D passengers.
  placeFreeProp(stand,'detail_bench.glb',{x:-1.55,y:.3,z:.8,height:.82,rotY:Math.PI});
  placeFreeProp(stand,'detail_bench.glb',{x:1.55,y:.3,z:.8,height:.82,rotY:Math.PI});
  placeFreeProp(stand,'detail_light_single.glb',{x:-4.1,y:.3,z:-1.6,height:4.2,rotY:0});
  placeFreeProp(stand,'dumpster.glb',{x:4.1,y:.3,z:1.2,height:1.05,rotY:0});
  placeFreeProp(stand,'male_sitting.glb',{x:-1.45,y:.3,z:.62,height:1.18,rotY:Math.PI});
  placeFreeProp(stand,index%2?'female_standing.glb':'male_standing.glb',{x:1.8,y:.3,z:-.55,height:1.68,rotY:Math.PI});
  if(index%2===0)placeFreeProp(stand,'female_standing.glb',{x:-2.3,y:.3,z:-.6,height:1.66,rotY:Math.PI+.2});
 }
}
function beach(scene,floats){
 for(let i=0;i<8;i++){
  const x=527+rand(-2,3),z=110+i*22;
  pole(x,1.7,z,.06,3.4,.06,0x644733);
  solid(unit.cone,x,3.4,z,2.65,1.0,2.65,i%2?0xddab67:0xc45e48);
  box(x,.24,z+.9,1.7,.23,2.6,0xe3d5a3);
 }
 for(const [x,z] of [[24,412],[68,415],[-44,413]]){
  box(x,.03,z,4.5,.32,23,0x906e4a);
  for(const sx of [-1.9,1.9])for(const sz of [-10,-5,0,5,10])pole(x+sx,.22,z+sz,.15,1.7,.15,0x6c583e);
 }
 for(let i=0;i<12;i++){
  const x=-144+i*24,z=441+rand(-8,21);
  floats.push({x,z,yaw:rand(-1,1)});
 }
 sign(scene,'PURI • SEA BEACH',511,181);sign(scene,'CHILIKA',24,397);
}
function zones(scene,obstacles,stall){
 const register=(x,z,r)=>obstacles.push({x,z,r});
 // Residential plots are reserved against roads and shops in districts.js.
 const market=point(.025,-17);
 for(let i=-2;i<=2;i++)stall(market.x+i*5.6,market.z,i%2?0xc07350:0x557d8a);
 sign(scene,'BHUBANESWAR',market.x,market.z-1,4.4);
 const pipili=point(.198,26);
 for(let i=-2;i<=2;i++){
  stall(pipili.x+i*6,pipili.z,[0xba554f,0xe1a853,0x63a2a0,0xc36670,0x5e8576][i+2]);
  sphere(pipili.x+i*6,2.55,pipili.z-1.1,.42,.68,.42,i%2?0xec9b43:0xb7413a);
 }
 sign(scene,'PIPILI • APPLIQUÉ',pipili.x,pipili.z-4,4.75);
 const awnings=[0xad484f,0x3e7775,0xc28a43,0x7b576f];
 for(const [index,x] of [29,38,47,56,65].entries()){
  stall(x,83,awnings[index%4]);register(x,83,2.5);
  stall(x,115,awnings[(index+2)%4]);register(x,115,2.5);
 }
 // Keep the three original courtyard plots clear for the village models.
 for(const x of [32,46,60])register(x,103,4.2);
 sign(scene,'RAGHURAJPUR CRAFT MARKET',23,84,4.6);
 sign(scene,'PATTACHITRA STUDIO',42,84,4.6);
 sign(scene,'PACKING COURTYARD',79,109,4.1);
 sign(scene,'VISITOR GATE',34,129,4.1);
 for(const x of [27,39,51,63]){
  pole(x,1.8,127,.08,3.6,.08,0x6d6453);
  box(x,3.47,130,.15,.15,6,0x766350);
  for(const [i,z] of [128,129,130,131,132].entries())sphere(x,3.26,z,.23,.29,.23,awnings[i%4]);
 }
 const k=point(.338,-38);register(k.x,k.z,11);
 sign(scene,'KONARK',k.x,k.z-17);
 const s=point(.858,-28);building(s.x,s.z,19,14,7,0xdabf94);register(s.x,s.z,8);
 sign(scene,'CYCLONE SHELTER',s.x,s.z-9,3.1);
 for(let i=0;i<6;i++)box(s.x-9+i*3.4,.55,s.z+10,1.8,1.1,1.6,0x718e8d);
 return k;
}
const loader=new GLTFLoader();
const collection=new Set();
let decoder;
export async function imported(key,fallback){
 if(location.protocol!=='file:'){
  try{
   decoder??=import('./vendor/meshopt.js').then(async({MeshoptDecoder})=>{
    await MeshoptDecoder.ready;
    return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
   });
   const {scene}=await (await decoder).loadAsync('./assets/collection/'+key+'.glb');
   scene.userData.edition=key;
   collection.add(key);
   document.documentElement.dataset.collection=String(collection.size);
   return scene;
  }catch(error){console.warn('Model unavailable',key,error);}
 }
 return fallback?blenderAsset(fallback):null;
}
const assets={palm:'./assets/palm.glb',oak:'./assets/oak.glb'};
export async function asset(key){
 try{return (await loader.loadAsync(assets[key])).scene;}
 catch{return null;}
}
export async function blenderAsset(key){
 const compiled=globalThis.document?.querySelector('meta[name="odisha-build"]')?.content==='rust-blender';
 if(globalThis.location?.protocol==='file:'||(!compiled&&new URLSearchParams(globalThis.location?.search).get('models')!=='blender'))return null;
 try{return (await loader.loadAsync('./assets/blender/'+key+'.glb')).scene;}
 catch{return null;}
}
function plantModel(model,items,scene,height){
 model.updateMatrixWorld(true);
 const size=new T.Box3().setFromObject(model),scale=height/Math.max(.01,size.max.y-size.min.y);
 const center=size.getCenter(new T.Vector3());center.y=size.min.y;
 const base=new T.Matrix4().makeScale(scale,scale,scale).multiply(new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
 model.traverse(child=>{
  if(!child.isMesh)return;
  const inst=new T.InstancedMesh(child.geometry,child.material,items.length),local=base.clone().multiply(child.matrixWorld);
  items.forEach(({x,z,s,yaw},i)=>{
   dummy.position.set(x,0,z);dummy.rotation.set(0,yaw,0);dummy.scale.setScalar(s);dummy.updateMatrix();
   inst.setMatrixAt(i,dummy.matrix.clone().multiply(local));
  });
  inst.computeBoundingSphere();scene.add(inst);
 });
}
function nature(scene,obstacles){
 const palms=[],oaks=[];
 for(let i=0;i<3800;i++){
  const x=rand(-810,552),z=rand(-790,410),s=rand(.55,1.48);
  if((x>516&&z>45&&z<325)||isWater(x,z)||closest(x,z).distance<18||roadGrip(x,z)||discoveryPoints.some(o=>Math.hypot(x-o.position.x,z-o.position.z)<20)||obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+5))continue;
  if(i%5===0&&x>395||i%13===0&&z>180){
   palms.push({x,z,s,yaw:rand(0,6.28)});
  }else if(i%6===0){
   oaks.push({x,z,s,yaw:rand(0,6.28)});
  }else if(i%3===0){
   sphere(x,.35*s,z,1.3*s,.55*s,1.1*s,[0x748b47,0x899b54,0x557a45][i%3]);
  }else if(i%31===0){
   sphere(x,.55,z,1.4,.85,.83,0x817d66,rand(0,6.28));
  }
 }
 const spawn=(key,items,height)=>asset(key).then(m=>{
  if(m){plantModel(m,items,scene,height);return;}
  for(const {x,z,s} of items){
   const h=height*s;
   pole(x,h*.33,z,.15*s,h*.66,.15*s,0x775b41);
   sphere(x,h*.7,z,h*.27,h*.32,h*.25,0x4e7548);
  }
  flush(scene);
 });
 if(oaks.length)spawn('oak',oaks,7.2);
 if(palms.length)spawn('palm',palms,10);
 for(let i=0;i<38;i++){
  const x=-780+i*41,z=-605+rand(-70,70),h=rand(12,75);
  sphere(x,h*.23,z,rand(36,100),h,rand(36,86),[0x788b69,0x6f8c76,0x819880][i%3],rand(0,6.28));
 }
}
export function buildWorld(scene,reserved=[]){
 prepareSurfacePacks();
 const back=sky(scene),water=ground(scene),obstacles=reserved;
 seed=82101;
 const stalls=[],floats=[];
 const stall=(x,z,color)=>{stalls.push({x,z,color});stallFrame(x,z,color);};
 road(scene);
 const court=zones(scene,obstacles,stall);
 shelters(scene);beach(scene,floats);
 const landscape=makeLandscape(scene,{box,pole,sphere,sign,stall,obstacles});
 const fallback={
  hall(){temple(court.x,court.z);wheel(scene,court.x-14,court.z-8);flush(scene);},
  roofs(){for(const {x,z,color} of stalls)box(x,3,z,5.2,.25,3.3,color,0,.075);flush(scene);},
  props(){
   for(const {x,z} of stalls)for(let i=0;i<6;i++)sphere(x-1.8+i*.7,1.35,z,.22,.22,.22,i%2?0xeab05d:0xb95039);
   for(const {x,z,yaw} of floats)sphere(x,.02,z,1.4,.38,3.8,0x577a70,yaw);
   flush(scene);
  }
 };
 const scenery=createScenery(scene,{load:blenderAsset,point,yawAt,stalls,floats,temple:court,fallback,obstacles});
 nature(scene,obstacles);
 const districts=createDistricts(scene,{point,yawAt,length,isWater,roadGrip,discoveryPoints,busStops,obstacles,stalls,box,pole});
 flush(scene);
 const objective=new T.Group();const ring=new T.Mesh(new T.RingGeometry(2.5,2.72,48),markerMat);
 ring.rotation.x=-Math.PI/2;objective.add(ring);
 const beacon=new T.Mesh(new T.OctahedronGeometry(.6),markerMat);beacon.position.y=2.8;objective.add(beacon);
 objective.visible=false;scene.add(objective);
 return {water,wetRoad,sky:back,obstacles,objective,beacon,landscape,scenery,districts,garlands:garlands(scene,point,yawAt)};
}
