import * as T from 'three';

// Pennants and festival lamps share a single geometry buffer per material.
// Each span hangs between two bamboo posts with a parabolic sag.
export function garlands(scene,point,yawAt){
 const vertices=[],colors=[],wire=[],posts=[],lamps=[],hues=[0xd44132,0xfaa839,0x0a918c,0x923359,0xffdea1];
 const transform=new T.Matrix4();
 function span(x,z,yaw,width,high,sag){
  const c=Math.cos(yaw),s=Math.sin(yaw),n=Math.ceil(width/.52);
  function p(u,down=0,flutter=0){
   const local=(u-.5)*width;
   return [x+local*c+flutter*s,high-4*sag*u*(1-u)-down,z-local*s+flutter*c];
  }
  for(const u of [0,1]){
   const a=p(u);
   posts.push([a[0],high*.5,a[2],high]);
  }
  for(let i=0;i<n;i++){
   wire.push(...p(i/n),...p((i+1)/n));
   const a=p((i+.14)/n),b=p((i+.86)/n),tip=p((i+.56)/n,.38,.07*Math.cos(i));
   const shade=new T.Color(hues[i%hues.length]);
   vertices.push(...a,...b,...tip);
   for(let k=0;k<3;k++)colors.push(shade.r,shade.g,shade.b);
   lamps.push(p(i/n,.085));
  }
 }
 for(const [t,width,offset] of [[.025,24,-12.1],[.18,14,-11.4],[.198,23,20],[.242,16,-14.8],[.462,12,-13.8]]){
  const center=point(t,offset);
  span(center.x,center.z,yawAt(t)-Math.PI/2,width,3.52,.52);
 }
 for(const x of [26,44,62])span(x,90,Math.PI/2,12,5.3,.77);
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 shape.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81});
 const pennants=new T.Mesh(shape,material);
 const cord=new T.BufferGeometry();cord.setAttribute('position',new T.Float32BufferAttribute(wire,3));
 const postMesh=new T.InstancedMesh(new T.CylinderGeometry(.045,.065,1,8),new T.MeshStandardMaterial({color:0x986733}),posts.length);
 for(const [i,[x,y,z,height]] of posts.entries())postMesh.setMatrixAt(i,transform.makeScale(1,height,1).setPosition(x,y,z));
 const bulbMaterial=new T.MeshStandardMaterial({color:0xffedb6,emissive:0xff9937});
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(.055,7,5),bulbMaterial,lamps.length);
 for(const [i,p] of lamps.entries())bulbs.setMatrixAt(i,transform.makeTranslation(...p));
 scene.add(pennants,postMesh,bulbs,new T.LineSegments(cord,new T.LineBasicMaterial({color:0x544332})));
 const base=shape.attributes.position,raw=base.array.slice();
 let last=-1;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 return (time,day,rain)=>{
  bulbMaterial.emissiveIntensity=.08+2.6*(1-day);
  if(reduced||time-last<.055)return;
  last=time;
  for(let i=6;i<raw.length;i+=9){
   const breeze=(.061+rain*.095)*Math.sin(raw[i]*1.3+raw[i+2]*.5+time*(3+rain));
   base.array[i]=raw[i]+breeze*.48;
   base.array[i+1]=raw[i+1]+breeze*breeze;
   base.array[i+2]=raw[i+2]+breeze;
  }
  base.needsUpdate=true;
 };
}
