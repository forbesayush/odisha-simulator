import * as T from 'three';

// Soft grounding and pools of lamplight share two draws, independent of the
// number of stalls. They never require additional passes for point lights.
function poolLayer(scene,items,lit){
 const plane=new T.PlaneGeometry(2,2);
 plane.rotateX(-Math.PI/2);
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  blending:lit?T.AdditiveBlending:T.NormalBlending,
  uniforms:{amount:{value:lit?0:.59},tint:{value:new T.Color(lit?0xffad53:0x211916)}},
  vertexShader:`varying vec2 p;
   void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p; uniform float amount; uniform vec3 tint;
   void main(){float falloff=1.-smoothstep(.05,1.,dot(p,p));
    gl_FragColor=vec4(tint,falloff*amount);
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.InstancedMesh(plane,material,items.length);
 const transform=new T.Matrix4();
 items.forEach(([x,z,w,d],i)=>mesh.setMatrixAt(i,transform.makeScale(w,1,d).setPosition(x,.058,z)));
 mesh.computeBoundingSphere();
 scene.add(mesh);
 return mesh;
}

// One instance buffer per mesh and neighbourhood. Large props can stay visible
// across the water without sending every market's produce to the GPU.
export function createScenery(scene, {load, point, yawAt, stalls, floats, temple, fallback, obstacles}){
 const districts=new Map(), rocking=[], matrix=new T.Object3D();
 const landmark=new T.Group();
 landmark.name='Konark courtyard';
 landmark.position.set(temple.x,0,temple.z);
 scene.add(landmark);
 function place(area,key,x,y,z,size,yaw=0){
  if(!districts.has(area))districts.set(area,new Map());
  const models=districts.get(area);
  if(!models.has(key))models.set(key,[]);
  models.get(key).push({x,y,z,size,yaw});
 }
 const produce=['tomato','pineapple','orange','cabbage','banana','apple','coconut'];
 for(const [i,{x,z}] of stalls.entries()){
  const area='market'+Math.floor((x+50)/155);
  const tea=i%5===2;
  for(let row=0;row<2;row++)for(let col=0;col<7;col++){
   let key=produce[(i+Math.floor(col/3)+row*2)%produce.length];
   if(tea)key=col===3?'pot_stew':'cup_tea';
   if(tea&&col===3&&row===1)continue;
   const span=key==='pot_stew'?.74:key==='cup_tea'?.24:key==='banana'?.49:.31+(col%3)*.036;
   place(area,key,x+(col-3)*.56,1.204,z+(key==='pot_stew'?0:(row-.5)*.78),span,(col*1.7+row*.42));
  }
  for(const side of [-1,1]){
   place(area,'lantern',x+side*2.1,2.09,z-1.3,.91);
   place(area,'stall_stool',x+side*1.56,0,z-1.54,.54,i*.37);
  }
  if(i%2===0){
   place(area,'pot_large',x-2,.01,z+1.72,.78);
   place(area,'flower_yellow_b',x-2,.22,z+1.72,.67);
  }
 }
 for(const [x,z,a] of [[24,107,-.25],[66,105,.4],[80,115,-.91],[7,45,1.2],[520,166,.5]]){
  place('carts','cart',x,0,z,2.5,a);
  obstacles.push({x,z,r:1.1});
 }
 for(let i=0;i<18;i++){
  const t=.977+i*.0073, p=point(t,i%2?11.85:-11.85);
  if(Math.abs(t-1.085)<.006||Math.abs(t-1.1)<.006)continue;
  place('city','light_curved_double',p.x,-.08,p.z,7.2,yawAt(t)+Math.PI/2);
 }
 // Plant each storefront separately, preserving the center of the doorway.
 for(const t of [.996,.001,.006]){
  const center=point(t,-17.7),yaw=yawAt(t)-Math.PI/2;
  for(const side of [-1,1]){
   const x=center.x+side*3.82*Math.cos(yaw)+4.95*Math.sin(yaw);
   const z=center.z-side*3.82*Math.sin(yaw)+4.95*Math.cos(yaw);
   place('marketLane','pot_large',x,-.05,z,1.05,yaw);
   place('marketLane','plant_bush_detailed',x,.2,z,1.04,side);
   for(let n=0;n<4;n++)place('marketLane','flower_yellow_b',x+.27*Math.cos(n*1.57),.54,z+.27*Math.sin(n*1.57),.32,n);
   const palm=point(t+side*.00192,-16.8);
   place('marketLane',side>0?'tree_palm_bend':'tree_palm_detailed_tall',palm.x,-.14,palm.z,7.5+side,yaw);
  }
 }
 for(let i=0;i<42;i++){
  const x=522+Math.sin(i*3.4)*4,z=83+i*5.1;
  if(i%3===0)place('dunes',i%2?'tree_palm_bend':'tree_palm_detailed_tall',x,-.13,z,7+i%6,i*2.13);
  place('dunes','grass_leafs_large',x+3,-.09,z,1.1+i%4*.33,i);
  place('dunes',i%2?'rock_large_a':'rock_large_c',551+Math.sin(i)*1.5,-.24,z,1.9+i%4*.65,i*.32);
 }
 for(let i=0;i<32;i++){
  const x=-260+Math.cos(i*1.5)*(16+i%8*3),z=389+Math.sin(i*1.5)*12;
  place('wetland','crops_bamboo_stage_b',x,-.12,z,2.1+i%5*.52,i);
  place('wetland','plant_bush_detailed',x+1.4,-.1,z,2.3+i%3,i*.91);
 }
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const x=temple.x-18+i*3.7,z=temple.z+side*15;
  place('garden','plant_bush_detailed',x,-.1,z,2.2+i%2,i);
  place('garden','flower_yellow_b',x-.9,-.06,z-side*1.4,.91,i);
 }
 for(const [i,{x,z,yaw}] of floats.entries()){
  place('lagoon',i%3?'boat_row_large':'boat_fishing_small',x,-.29,z,i%3?5.3:8.4,yaw);
 }
 for(let i=0;i<8;i++){
  place('bay',i%2?'boat_sail_a':'boat_fishing_small',584+(i%3)*28,-.36,54+i*32,10+i%4,i*1.77);
  place('bay','buoy_flag',564,-.35,69+i*32,2.2,.3);
 }
 for(const [x,z] of [[24,412],[68,415],[-44,413]]){
  place('dock','boat_row_large',x+5,-.19,z+5,4.65,.05);
  for(let j=0;j<4;j++)place('dock','fish',x-1+j*.65,.197,z+2,.64,.21*j);
 }
 function instances(parent,source,items,span,animated=false){
  source.updateWorldMatrix(true,true);
  const relative=source.matrixWorld.clone().invert();
  const extent=new T.Box3().setFromObject(source).getSize(new T.Vector3());
  const scale=span?1/Math.max(extent.x,extent.y,extent.z):1;
  source.traverse(child=>{
   if(!child.isMesh)return;
   const local=relative.clone().multiply(child.matrixWorld);
   const mesh=new T.InstancedMesh(child.geometry,child.material,items.length);
   mesh.name=source.name;
   for(const [i,p] of items.entries()){
    matrix.position.set(p.x,p.y,p.z);
    matrix.rotation.set(0,p.yaw,0);
    matrix.scale.setScalar(p.size*scale);
    matrix.updateMatrix();
    mesh.setMatrixAt(i,matrix.matrix.clone().multiply(local));
   }
   mesh.computeBoundingSphere();
   parent.add(mesh);
   if(animated)rocking.push(mesh);
  });
 }
 const nearby=[];
 const shadows=stalls.map(({x,z})=>[x,z,3.48,2.27]);
 shadows.push([temple.x,temple.z,16,14]);
 poolLayer(scene,shadows,false);
 const lamps=districts.get('city').get('light_curved_double').map(({x,z})=>[x,z,6.4,6.4]);
 for(const {x,z} of stalls)lamps.push([x,z-1.5,3.9,3.1]);
 const glow=poolLayer(scene,lamps,true);
 async function populate(){
  const [library,hall,red,teal]=await Promise.all(['coastal-scenery','sun-hall','pipili-red','pipili-teal'].map(load));
  if(hall)landmark.add(hall);
  else fallback.hall();
  if(red&&teal){
   for(const [i,source] of [red,teal].entries()){
    source.name=i?'Teal applique':'Red applique';
    instances(scene,source,stalls.filter((_,n)=>n%2===i).map(({x,z})=>({x,y:3,z,yaw:0,size:1})),false);
   }
  }else fallback.roofs();
  if(!library){fallback.props();return;}
  const used=new Set();
  for(const [area,models] of districts){
   const group=new T.Group();
   group.name=area;
   for(const [key,items] of models){
    const source=library.getObjectByName('cc0_'+key);
    if(!source)throw new Error('Missing scenery mesh '+key);
    instances(group,source,items,true,key.startsWith('boat_')||key==='buoy_flag');
    used.add(key);
   }
   scene.add(group);
   if(area.startsWith('market')||area==='garden'||area==='wetland'){
    const bounds=new T.Box3().setFromObject(group).getBoundingSphere(new T.Sphere());
    nearby.push({group,bounds});
   }
  }
  if(hall&&red&&teal)document.documentElement.dataset.scenery=String(used.size);
 }
 populate().catch(error=>console.warn('Scenery loading failed',error));
 return (time,eye,day)=>{
  glow.visible=day<.96;
  glow.material.uniforms.amount=.4*(1-day);
  for(const {group,bounds} of nearby){
   group.visible=bounds.center.distanceToSquared(eye)<(bounds.radius+115)**2;
  }
  for(let i=0;i<rocking.length;i++){
   // Submeshes of one hull must bob in phase.
   rocking[i].position.y=.075*Math.sin(time*1.4+rocking[i].name.length);
  }
 };
}
