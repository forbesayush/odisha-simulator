import * as T from 'three';

const dayFog=new T.Color(0xb6ccd0),nightFog=new T.Color(0x29354e),rainFog=new T.Color(0x768c9c);
const direction=new T.Vector3(),warm=new T.Color(0xffbd85),white=new T.Color(0xffecd3);
const nightAmbient=new T.Color(0x799dc5);
const density=.0015;

export function makeAtmosphere(scene,count){
 const points=new Float32Array(count*6);
 const seeds=new Float32Array(count*3);
 let seed=3407;
 for(let i=0;i<seeds.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  seeds[i]=seed/4294967296;
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 const material=new T.LineBasicMaterial({color:0xc2d6da,transparent:true,opacity:0,depthWrite:false});
 const rain=new T.LineSegments(geometry,material);
 rain.frustumCulled=false;
 const splash=new T.InstancedMesh(new T.RingGeometry(.74,1,10),new T.MeshBasicMaterial({color:0xcde3ee,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide}),Math.floor(count/4));
 splash.frustumCulled=false;scene.add(splash);
 const ring=new T.Object3D(),haze=new T.Color(0xc0d9ff);ring.rotation.x=-Math.PI/2;
 scene.add(rain);
 const beam=new T.SpotLight(0xffe3ad,0,49,.39,.58,1.05);
 scene.add(beam,beam.target);
 return function update({world,sun,hemi,camera,time,hour,storm,climate,indoor,position,forward,headlights,highBeam}){
  const orbit=(hour-6)/24*2*Math.PI, altitude=Math.sin(orbit);
  const day=T.MathUtils.smoothstep(altitude,-.18,.34);
  const strength=T.MathUtils.smoothstep(altitude,-.03,.77);
  direction.set(Math.cos(orbit)*.76,altitude,.51).normalize();
  sun.position.copy(direction).multiplyScalar(130);
  sun.color.copy(warm).lerp(white,strength);
  sun.intensity=(.04+2.3*strength)*(1-storm*.64-climate.mist*.21);
  hemi.color.copy(nightAmbient).lerp(white,day);
  hemi.intensity=(.38+1.26*day)*(1-storm*.24);
  scene.fog.color.copy(nightFog).lerp(dayFog,day).lerp(rainFog,storm*.85).lerp(haze,climate.mist*.34);
  scene.fog.density=density+storm*.002+(1-day)*.00057+climate.mist*.0105;
  hemi.intensity+=climate.flash*1.85;
  scene.fog.color.lerp(haze,climate.flash*.37);
  const sky=world.sky.material.uniforms;
  sky.time.value=time;sky.sunDirection.value.copy(direction);sky.day.value=day;sky.weather.value=climate.cloud;sky.flash.value=climate.flash;
  const water=world.water.uniforms;
  water.time.value=time;water.day.value=day;water.weather.value=storm;

  beam.intensity=headlights?(highBeam?105:48*(1-strength)*Math.max(0,1-day*.55)):0;
  beam.visible=beam.intensity>.1;
  if(beam.visible){
   beam.position.copy(position).addScaledVector(forward,1.0);beam.position.y=1.15;
   beam.target.position.copy(position).addScaledVector(forward,17);beam.target.position.y=.1;
  }
  splash.visible=rain.visible=storm>.06&&!indoor;
  if(!rain.visible)return;
  material.opacity=.16+storm*.54;
  splash.count=Math.floor(count*.24*storm);
  for(let j=0;j<splash.count;j++){
   const u=(time*2.16+seeds[j*3])%1;
   const x=Math.floor(position.x/6)*6+(seeds[j*3+1]-.5)*36,z=Math.floor(position.z/6)*6+(seeds[j*3+2]-.5)*36;
   ring.position.set(x,.066,z);ring.scale.setScalar(.015+.118*u);
   ring.updateMatrix();splash.setMatrixAt(j,ring.matrix);
  }
  splash.instanceMatrix.needsUpdate=true;
  rain.position.set(camera.position.x,camera.position.y,camera.position.z);
  for(let i=0,j=0;i<points.length;i+=6,j+=3){
   const phase=((seeds[j+1]*24-time*(16+seeds[j]*5))%24+24)%24;
   // A close layer stays legible through a windscreen and on small screens.
   const span=j%9===0?25:52;
   const x=(seeds[j]-.5)*span+(phase-8)*(.04+climate.wind*.27),z=(seeds[j+2]-.5)*span,y=phase-8;
   points[i]=x;points[i+1]=y;points[i+2]=z;
   points[i+3]=x+.045+climate.wind*.27;points[i+4]=y+.55+.4*storm;points[i+5]=z+.07;
  }
  geometry.attributes.position.needsUpdate=true;
 };
}

