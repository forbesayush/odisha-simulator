import {model as localModel,worldGeometry,prop} from './odisha-models.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const streetSites=[];
const shade=['tree_detailed','tree_detailed_dark','tree_oak','tree_oak_dark','tree_plateau','tree_tall'];
const palms=['tree_palm_detailed_short','tree_palm_detailed_tall','tree_palm_bend'];
// Retain the light Kenney meshes as fallbacks, sharing their placement plan.
const canopy=new Map([...shade.slice(0,5),...palms,'tree_palm_fan'].map((key,i)=>[key,[
 'CommonTree_1','CommonTree_3','CommonTree_5','Willow_3','Willow_4',
 'PalmTree_4','PalmTree_1','PalmTree_2','PalmTree_3'
][i]]));
const low=['plant_bush_detailed','plant_bush_small','plant_flat_tall','flower_purple_b','flower_red_b','grass_large','rock_small_a'];
const blocks=['courtyard','rooftop','courtyard','construction','courtyard'];
const homes=['hut','terrace','villa','terrace','heritage'];
const substitute={rooftop:'courtyard',kirana:'terrace'};
const sides=[-1,1];
const tau=2*Math.PI;
const up=new T.Vector3(0,1,0);

// Make one shaded, vertex-coloured geometry per botanical model. Bake the
// hierarchy before measuring height so leaves and stems share the same pivot.
function vegetation(model){
 const xyz=[],normals=[],colors=[];
 model.traverse(child=>{
  if(!child.isMesh)return;
  const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
  g.applyMatrix4(child.matrixWorld);
  if(!g.attributes.normal)g.computeVertexNormals();
  const c=child.material.color.clone();
  // Bring Kenney's cool palette closer to the ochre ground and sunlit grass.
  if(/green/i.test(child.material.name))c.set(/dark/i.test(child.material.name)?0x456536:0x749544);
  else if(/leaf|grass/i.test(child.material.name)){
   c.set(/dark/i.test(child.material.name)?0x365a30:/grass/i.test(child.material.name)?0x829d44:0x628638);
  }else if(/woodBark/i.test(child.material.name))c.set(0x705039);
  const {position,normal}=g.attributes;
  for(let i=0;i<position.count;i++){
   xyz.push(position.getX(i),position.getY(i),position.getZ(i));
   normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
   const light=.84+.16*normal.getY(i);
   colors.push(c.r*light,c.g*light,c.b*light);
  }
  g.dispose();
 });
 const g=new T.BufferGeometry();
 for(const [name,data] of [['position',xyz],['normal',normals],['color',colors]]){
  g.setAttribute(name,new T.Float32BufferAttribute(data,3));
 }
 return g;
}

function canopyMaterial(clock,wind){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{leafTime:clock,wind});
  shader.vertexShader='uniform float leafTime,wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 origin=instanceMatrix[3].xyz;
   float sway=sin(leafTime*1.9+dot(origin.xz,vec2(.32,.14)))+.4*sin(leafTime*3.7+origin.z);
   transformed.x+=wind*sway*pow(max(position.y,0.),2.);
  `);
 };
 return m;
}

function makeShade(){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#151d12');g.addColorStop(.55,'#151d12a0');g.addColorStop(1,'#151d1200');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
}

export function createDistricts(scene,{point,yawAt,length,isWater,roadGrip,discoveryPoints,busStops,obstacles,stalls,box,pole}){
 streetSites.length=0;
 let seed=72131;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pick=list=>list[Math.floor(rand()*list.length)];
 const plans=new Map(),reserved=obstacles.slice(),data=document.documentElement.dataset;
 const add=(key,p,size,yaw=rand()*tau,y=-.09)=>{
  if(!plans.has(key))plans.set(key,[]);
  plans.get(key).push({x:p.x,z:p.z,size,yaw,y});
 };
 for(const {x,z} of stalls)reserved.push({x,z,r:4});
 for(const {position:{x,z}} of discoveryPoints)reserved.push({x,z,r:9});
 for(const at of busStops)reserved.push({...point(at,-12),r:7});
 for(const at of [.003,.128,.212,.317,.409,.476,.571,.674])reserved.push({...point(at,11.9),r:6});
 function clear({x,z},radius){
  if(x+radius>515&&z>40&&z<330)return false;
  if(reserved.some(o=>(x-o.x)**2+(z-o.z)**2<(radius+o.r)**2))return false;
  if(roadGrip(x,z)||isWater(x,z))return false;
  for(let i=0;i<8;i++){
   const a=i*tau/8,u=x+Math.cos(a)*radius,v=z+Math.sin(a)*radius;
   if(roadGrip(u,v)||isWater(u,v))return false;
  }
  return true;
 }
 // These plots already have collision circles in the craft market.
 for(const [x,name] of [[32,'villa'],[46,'kirana'],[60,'heritage']]){
  add('building_'+name,{x,z:103},7.2,Math.PI,-.04);
 }
 function frontage(name,at,side,size,off){
  const radius=size*.74;
  for(const delta of [0,.002,-.002,.004,-.004,.006,-.006,.009,-.009,.012,-.012]){
   const t=at+delta,site=point(t,side*off);
   if(!clear(site,radius))continue;
   reserved.push({...site,r:radius});
   add('building_'+name,site,size,yawAt(t)+side*Math.PI/2,-.04);
   return true;
  }
  return false;
 }
 // Stalls face the pavement, civic buildings face the Puri approach.
 frontage('bhelpuri',.022,1,2.18,14.5);
 frontage('bhelpuri',.202,-1,2.18,15.7);
 frontage('bhelpuri',.488,-1,2.18,14.5);
 frontage('pump',.191,1,.88,15.2);
 frontage('pump',.846,-1,.88,15.2);
 frontage('railway',.476,1,28,37)||frontage('railway',.503,1,26,45);
 frontage('washroom',.491,1,10,22);
 frontage('construction',.058,1,10,25);
 frontage('rooftop',.074,1,10,24);
 frontage('hut',.177,-1,6.2,20);
 frontage('terrace',.217,1,8,23);
 frontage('village-pump',.189,-1,2.7,15.4);
 frontage('ricksha',.018,1,2.78,15);
 frontage('ricksha',.201,1,2.78,16);
 frontage('ricksha',.472,-1,2.78,15);
 frontage('mandapa',.323,1,22,36)||frontage('mandapa',.359,1,22,38);
 // Space out town centres along the road. Radius includes the rear corners.
 for(const [start,end,small] of [[.936,1.046,false],[.048,.098,false],[.118,.145,true],[.178,.22,true],[.492,.548,false],[.836,.851,true]]){
  for(const side of sides){
   for(let t=start+rand()*.004;t<end;t+=19/length){
    const size=small?9+rand()*3:11+rand()*4;
    const pos=point(t,side*(22+rand()*9));
    if(!clear(pos,size*.74))continue;
    reserved.push({...pos,r:size*.72});
    const name=pick(small?homes:blocks);
    add('building_'+name,pos,name==='hut'?6.3:name==='rooftop'?9.8:Math.min(11.9,size),yawAt(t)+side*Math.PI/2,-.04);
   }
  }
 }

 // Short painted kerbs stop at junctions. Wires follow the bend between
 // successive poles and break across wide gaps instead of crossing streets.
 const wires=[];
 for(const [start,end] of [[.967,1.081],[.184,.21],[.494,.535]]){
  for(const side of sides){
   let prev=null;
   for(let i=0,startT=start;startT<end;i++,startT+=2/length){
    const a=yawAt(startT),p=point(startT,side*9.91);
    if(!roadGrip(p.x,p.z)&&!isWater(p.x,p.z)){
     box(p.x,.087,p.z,.29,.18,1.99,i%2?0xdacaaa:0x3a4141,a);
    }
    if(i%14||side===-1)continue;
    const site=point(startT,side*11.45);
    if(!clear(site,1.5)){prev=null;continue;}
    const {x,z}=site;
    reserved.push({x,z,r:.3});
    pole(x,3.72,z,.155,7.65,.155,0x83786b);
    box(x,7.18,z,2.12,.14,.15,0x564e40,a);
    const tips=[];
    for(const dx of [-.83,.83]){
     const u=x+Math.cos(a)*dx,v=z-Math.sin(a)*dx;
     pole(u,7.36,v,.105,.26,.105,0x3a4540);
     const tip=new T.Vector3(u,7.48,v);
     if(prev){
      const last=prev[tips.length];let from=last;
      for(let n=1;n<=9;n++){
       const f=n/9,to=last.clone().lerp(tip,f);to.y-=3.8*f*(1-f);
       wires.push(from,to);from=to;
      }
     }
     tips.push(tip);
    }
    prev=tips;
   }
  }
 }
 if(wires.length)scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(wires),new T.LineBasicMaterial({color:0x443e38,transparent:true,opacity:.69})));

 function plant(pos,coast){
  if(!clear(pos,3.4))return;
  const key=pick(coast?palms:shade),h=coast?7+rand()*5:6.6+rand()*4.6;
  add(key,pos,h);
  reserved.push({...pos,r:2.4});
 }
 for(const side of sides){
  for(let s=0;s<length;s+=10+rand()*7){
   const t=s/length,coast=t>.34&&t<.575;
   plant(point(t,side*(13.7+rand()*3.4)),coast||rand()<.13);
   if(rand()<.65)plant(point(t,side*(23+rand()*17)),coast||rand()<.18);
   const patch=point(t,side*(11.6+rand()*1.25));
   if(!clear(patch,1.45))continue;
   const key=pick(low),flower=key.startsWith('flower');
   for(let i=0;i<4;i++){
    const p=point(t+(i-1.5)*.76/length,side*(11.45+rand()*.9));
    if(!clear(p,.72))continue;
    add(i===3?'grass_large':key,p,(flower ? .32:.42)+rand()*(flower ? .25:.54));
   }
  }
 }
 // A shaded approach to the main market, leaving a gap for the welcome sign.
 for(const [at,offset] of [[.992,14],[.996,14],[.999,14],[.012,-14],[.017,14],[.031,14]]){
  const site=point(at,offset);
  if(!clear(site,3.1))continue;
  add('tree_detailed_dark',site,9.2);
  reserved.push({...site,r:2.4});
 }
 // Tie crop rows to the raised plots in landscape.js.
 for(let plot=0;plot<8;plot++){
  const x=-387+43*(plot%4),z=35+38*Math.floor(plot/4);
  for(let row=0;row<10;row++)for(let i=0;i<12;i++){
   const p={x:x-16+row*3.5,z:z-12.7+i*2.3};
   if(clear(p,.65))add('crops_wheat_stage_b',p,.54+rand()*.26,rand()*.3,.1);
  }
 }

 // Woodland fringes leave the centre of each grazing area open.
 for(const [cx,cz,rx,rz,count] of [[-172,209,16,13,19],[-349,102,26,13,16],[-260,372,23,16,12]]){
  for(let i=0;i<count;i++){
   const a=i*tau/count,site={x:cx+Math.sin(a)*rx,z:cz+Math.cos(a)*rz};
   if(!clear(site,2.7)||Math.abs(site.x-cx)<6&&site.z<cz)continue;
   add(pick(shade.slice(0,5)),site,7+rand()*5);
   reserved.push({...site,r:2.1});
  }
 }
 // A staggered palm line landward of the Puri beach sprint and fishing boats.
 for(let i=0;i<24;i++){
  const site={x:505+rand()*6,z:48+i*11.3};
  if(!clear(site,3.3))continue;
  add('tree_palm_fan',site,8+rand()*5);
  reserved.push({...site,r:2.4});
 }
 const clock={value:0},wind={value:0},foliage=canopyMaterial(clock,wind),shadeMaterial=makeShade();
 const batches=[],shadows=[],loader=new GLTFLoader(),small=matchMedia('(pointer:coarse)').matches;
 const anchor=new T.Vector3(Infinity,0,0);
 let ready=0,imports=0,trees=0,houses=0,understory=0;
 function batch(geometry,material,items,range){
  const mesh=new T.InstancedMesh(geometry,material,items.length);
  mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);batches.push({mesh,items,limit:range*range});
  anchor.x=Infinity;
 }
 const transform=(x,y,z,a,s)=>new T.Matrix4().compose(
  new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(up,a),new T.Vector3(s,s,s));
 async function install([key,items]){
  let model,actual;
  const house=key.startsWith('building_'),name=key.slice(9);
  if(house){
   actual=name;model=await localModel(name);
   if(!model&&substitute[name]){actual=substitute[name];model=await localModel(actual);}
   if(!model)return;
  }
  if(canopy.has(key)){
   try{
    model=(await loader.loadAsync('./assets/nature/'+canopy.get(key)+'.glb')).scene;
    data.canopyModels=String(++imports);
   }catch(error){console.warn('Using backup tree',key,error);}
  }
  if(!model)model=(await loader.loadAsync('./assets/districts/'+(key==='tree_palm_fan'?palms[0]:key)+'.glb')).scene;
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model,house),center=bounds.getCenter(new T.Vector3()),span=bounds.getSize(new T.Vector3());
  const tree=key.startsWith('tree'),palm=key.startsWith('tree_palm');
  const unit=house?Math.max(span.x,span.z):span.y;
  if(!Number.isFinite(unit)||unit<=0)throw Error('Invalid bounds');
  // Align the root of each trunk with the collision circle, even on a leaning palm.
  if(tree){
   const foot=new T.Box3(),p=new T.Vector3();
   model.traverse(m=>{
    if(!m.isMesh)return;
    const a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
     p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);
     if(p.y<bounds.min.y+unit*.035)foot.expandByPoint(p);
    }
   });
   if(!foot.isEmpty())foot.getCenter(center);
  }
  const normalize=new T.Matrix4().makeScale(1/unit,1/unit,1/unit)
   .multiply(new T.Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z));
  for(const item of items){
   const {x,y,z,yaw,size}=item;
   item.matrix=transform(x,y,z,yaw,size);
  }
  if(house){
   model.traverse(child=>{
    if(!child.isMesh)return;
    const geometry=worldGeometry(child,normalize.clone().multiply(child.matrixWorld));
    batch(geometry,child.material,items,small?135:205);
   });
   if(['villa','hut','heritage','construction','courtyard','rooftop','terrace'].includes(name))houses+=items.length;
  }else{
   const geometry=vegetation(model).applyMatrix4(normalize);
   batch(geometry,key==='rock_small_a'?new T.MeshStandardMaterial({vertexColors:true}):foliage,items,tree?(small?146:218):(small?52:82));
   if(tree)trees+=items.length;else understory+=items.length;
  }
  if(house||tree)for(const {x,z,size,yaw} of items){
   if(house){
    const w=size*span.x/(2*unit),d=size*span.z/(2*unit);
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    streetSites.push({name:actual,x,z,w,d,sin,cos,yaw});
    if(actual==='bhelpuri'){
     const vx=x+cos*(w+.48),vz=z-sin*(w+.48);
     prop(scene,'vendor',vx,-.035,vz,yaw-.38,1.72,true).catch(console.warn);
     obstacles.push({x:vx,z:vz,r:.31});
    }
    if(z!==103||![32,46,60].includes(x)){
     obstacles.push({x,z,r:Math.hypot(w,d),footprint:{w,d,sin:Math.sin(yaw),cos:Math.cos(yaw)}});
    }
   }else obstacles.push({x,z,r:palm ? .22:.36});
   shadows.push({x,z,matrix:transform(x,-.063,z,0,size*(house?1.52:palm ? .54:.86))});
  }
  Object.assign(data,{districts:++ready,trees,houses,understory});
 }
 const queue=[...plans];
 async function worker(){
  while(queue.length){
   const entry=queue.shift();
   try{await install(entry);}
   catch(error){console.warn('District model skipped',entry[0],error);}
  }
 }
 Promise.all(Array.from({length:4},worker)).then(()=>{
  data.sceneryComplete="true";
  document.dispatchEvent(new Event("streetsready"));
  if(shadows.length)batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shadeMaterial,shadows,small?135:196);
 });
 return (time,camera,day,rain,reduceMotion)=>{
  clock.value=time;wind.value=reduceMotion?0:.014+.045*rain;
  shadeMaterial.opacity=.29+.31*day-.13*rain;
  if(anchor.distanceToSquared(camera)<49)return;
  anchor.copy(camera);
  for(const {mesh,items,limit} of batches){
   mesh.count=0;
   for(const item of items){
    if((item.x-camera.x)**2+(item.z-camera.z)**2<limit)mesh.setMatrixAt(mesh.count++,item.matrix);
   }
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
  }
 };
}
