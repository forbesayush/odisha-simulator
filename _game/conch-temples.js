import * as T from 'three';
import {halls,threshold,hallAt} from './conch.js';
import {sandstone} from './surfaces.js';

const PI=Math.PI,TAU=2*PI,gold=0xf2ae41,light=0xffdf89,bronze=0x964815,
 ivory=0xffefc9,ink=0x211320,rose=0xf45d72,saffron=0xff7320;
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,12),
 bead=new T.SphereGeometry(1,7,5),tube=new T.CylinderGeometry(1,1,1,14),
 hoop=new T.TorusGeometry(1,.037,6,48),ring=new T.TorusGeometry(1,.093,6,20);
const palettes=[
 [0xac4932,0xffbc86,0x62283a,0xbd2147,0x008479],
 [0x99502c,0xf8c585,0x451529,0x960c19,0x592448],
 [0x78989c,0xffecd0,0x223753,0xfff3d5,0x1d6294]
];

// One indexed mesh per stone shell and one per sculpture. Bake all transforms,
// normals and material colours, including the strands of beads and ornament.
function carving(){
 const pos=[],norm=[],colors=[],indices=[],uv=[];
 const m=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),c=new T.Color();
 function add(g,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(v.set(x,y,z),q,new T.Vector3(w,h,d));
  n.getNormalMatrix(m);c.set(color);
  const offset=pos.length/3,a=g.attributes;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
   const X=v.x,Y=v.y,Z=v.z;
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n);norm.push(v.x,v.y,v.z);
   uv.push(Math.abs(v.x)>.7?Z:X,Math.abs(v.y)>.7?Z:Y);
   colors.push(c.r,c.g,c.b);
  }
  if(g.index)for(const i of g.index.array)indices.push(offset+i);
  else for(let i=0;i<a.position.count;i++)indices.push(offset+i);
 }
 function line(color,points,r,segments=16){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  add(new T.TubeGeometry(path,segments,r,7,false),color,0,0,0);
 }
 function finish(name,stone){
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',pos],['normal',norm],['color',colors],['uv',uv]])
   g.setAttribute(key,new T.Float32BufferAttribute(a,key==='uv'?2:3));
  g.setIndex(indices);g.computeBoundingSphere();
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:stone?sandstone():null,roughness:stone?.86:.48,metalness:stone?0:.18});
  if(!stone){
   mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance += diffuseColor.rgb * .26;');};
  }
  const mesh=new T.Mesh(g,mat);mesh.name=name;return mesh;
 }
 return {add,line,finish,box:(...a)=>add(cube,...a),oval:(...a)=>add(orb,...a),
  petal:(...a)=>add(bead,...a),rod:(...a)=>add(tube,...a),
  dot:(color,x,y,z,r)=>add(bead,color,x,y,z,r,r,r)};
}

// Shared meshes for the six collectibles that used to be featureless tiles.
export function keepsakes(){
 const letter=carving(),cell=carving();
 letter.box(ivory,0,0,0,.475,.326,.042);
 for(const d of [-1,1]){
  letter.box(gold,0,0,.024*d,.05,.33,.01);
  for(const s of [-1,1])letter.box(bronze,s*.117,.074,d*.025,.291,.012,.008,0,0,s*.64);
  letter.oval(0xa92127,0,-.016,d*.038,.055,.056,.021);
  letter.dot(light,0,-.016,d*.06,.019);
 }
 cell.rod(0x087a77,0,0,0,.117,.423,.117);
 for(const s of [-1,1]){
  cell.rod(s<0?bronze:gold,0,s*.193,0,.121,.074,.121);
  cell.rod(ivory,0,s*.118,0,.12,.013,.12);
  for(const a of [0,PI/2])cell.box(light,0,.022,s*.118,.118,.025,.012,0,0,a);
 }
 cell.rod(light,0,.254,0,.053,.05,.053);
 return {note:letter.finish('wax-sealed letter'),cell:cell.finish('brass battery')};
}

function goddess(i){
 const b=carving(),{add,box,oval,rod,petal,dot,line}=b;
 const [,,velvet,sari,trim]=palettes[i],skin=[0xd99054,0xd88240,0xe9af7b][i];
 const durga=i===1,veena=i===2;
 // Recessed brocade, brass aureole and double ring of repoussé sun rays.
 box(velvet,0,1.78,-.67,3.48,3.58,.1);
 for(let k=-10;k<=10;k++)box(k%2?velvet:bronze,k*.164,1.8,-.61,.013,3.46,.016);
 for(const d of [-1,1]){
  for(let j=0;j<14;j++)petal(j%2?gold:light,d*1.62,.23+j*.24,-.54,.063,.091,.056,0,0,.56*d);
  rod(gold,d*1.477,1.82,-.54,.026,3.52,.026);
 }
 for(const r of [.78,.9,1.19])add(hoop,r===.9?light:gold,0,2.16,-.39,r,r,r);
 for(let k=0;k<48;k++){
  const a=k*TAU/48,X=Math.sin(a),Y=Math.cos(a);
  petal(k%2?bronze:gold,1.047*X,2.16+1.047*Y,-.42,.055,k%2?.11:.18,.058,0,0,-a);
  dot(k%3?light:trim,.844*X,2.16+.844*Y,-.32,.033);
 }
 // Lotus seat and draped, crossed legs.
 for(const [y,w,c] of [[.06,1.3,bronze],[.14,1.25,gold],[.22,1.18,velvet],[.31,1.13,light]])
  rod(c,0,y,.06,w,.094,.64);
 for(let j=0;j<23;j++){
  const a=TAU*j/23;
  petal(j%2?rose:0xffaf8b,Math.sin(a)*1.025,.42,.06+.56*Math.cos(a),.152,.192,.099,.4,a);
 }
 for(const s of [-1,1]){
  oval(sari,s*.42,.745,.135,.63,.25,.431,0,-s*.09,s*.066);
  for(let j=0;j<5;j++){
   const x=s*(.38+.097*j);
   line(j===4?gold:trim,[[x,.962,.25],[x+.06*s,.85,.521],[x+.095*s,.74,.56],[x+.03*s,.563,.39]],.016,9);
  }
 }
 oval(trim,0,1.35,0,.428,.571,.304);
 oval(sari,0,1.066,.035,.464,.274,.31);
 rod(gold,0,1.118,.056,.451,.072,.321);
 for(let j=-4;j<=4;j++)petal(j%2?light:gold,j*.061,.823,.602,.044,.294,.041,0,0,j*.075);
 rod(skin,0,1.875,0,.153,.39,.148);
 // Sari sash, jewellery and marigold garlands.
 for(let k=-3;k<=3;k++)line(Math.abs(k)===3?gold:sari,[[-.39,1.743,.128+k*.022],[-.236+k*.019,1.54,.276],[.064+k*.027,1.295,.324],[.377,1.105,.303+k*.018]],.022);
 for(let n=0;n<3;n++)for(let k=0;k<=20;k++){
  const a=k*PI/20;
  dot(n===2?(k%4?saffron:ivory):k%2?gold:light,(.235+n*.096)*Math.cos(a),1.743-(.196+n*.227)*Math.sin(a),.322+n*.039,n===2?.056:.024);
 }
 oval(gold,0,1.263,.399,.085,.106,.033);oval(0x008989,0,1.263,.434,.048,.071,.019);
 function lotus(x,y,z){
  line(0x477851,[[x,y-.41,z],[x-.024,y-.22,z],[x,y,z]],.018);
  for(let k=-3;k<=3;k++)petal(k%2?rose:0xffb7ae,x+k*.051,y+.052-Math.abs(k)*.016,z+.015*Math.abs(k),.064,.135,.048,0,0,-k*.327);
 }
 for(const s of [-1,1]){
  // Bent elbows, bracelets, palms and individual fingers.
  const arm=(raised,hand)=>{
   const elbow=[s*(raised?.772:.632),raised?1.51:1.214,raised?-.014:.219];
   line(skin,[[s*.313,1.653,0],elbow,hand],raised?.093:.105);
   oval(trim,s*.443,1.565,.015,.154,.21,.156,0,0,s*.77);
   const [x,y,z]=hand;
   oval(skin,x,y,z,.095,.123,.055);
   for(let n=0;n<4;n++)petal(skin,x+(n-1.5)*.037,y+.108,z,.021,.085-Math.abs(1-n)*.008,.021);
   petal(skin,x-.083*s,y+.041,z,.028,.08,.034,0,0,.48*s);
   for(let n=0;n<2;n++){
    const a=.23+n*.099;
    oval(n?gold:light,x+(elbow[0]-x)*a,y+(elbow[1]-y)*a,z+(elbow[2]-z)*a,.128,.041,.115,0,0,raised?-s*.35:s*.58);
   }
  };
  arm(true,[s*.979,1.957,.018]);
  arm(false,veena?[s*.53,1.31+s*.27,.486]:[s*.743,1.342,.496]);
  if(durga&&s>0){
   // Hold the trident clear of the aureole.
   line(bronze,[[.83,1.19,.125],[.98,2,.125],[1.19,2.94,.125]],.048);
   for(const k of [-1,0,1]){
    const x=1.24+.19*k,y=k?3.14:3.37;
    line(light,[[1.11,2.58,.125],[1.18+.16*k,2.78,.125],[x,y,.125]],.036);
    add(new T.ConeGeometry(.078,.218,10),gold,x,y+.058,.125);
   }
  }else if(durga){
   // Curved sword, dark steel spine and polished cutting edge.
   rod(gold,-.979,1.96,.093,.042,.435,.042);box(gold,-.979,2.131,.093,.346,.066,.09);
   for(const d of [-1,1])line(d<0?0x415074:ivory,[[-.98+d*.031,2.14,.093],[-1.021+d*.039,2.61,.093],[-1.34,3.14,.093]],.046);
  }else if(veena&&s<0){
   for(let j=0;j<3;j++)box(j===1?ivory:gold,-.98,2.14+j*.055,.079,.412,.05,.14);
  }else lotus(.98*s,2.305,.056);
 }
 if(durga){
  // Two extra pairs of arms with a discus and shield, above a lion relief.
  for(const d of [-1,1]){
   for(const j of [0,1]){
    const y=j?1.56:1.04;
    line(skin,[[d*.3,1.61,-.08],[d*.844,y-.12,-.1],[d*1.269,y,.092]],.078);
    oval(gold,d*1.124,y-.06,.018,.049,.102,.117,0,0,d*.3);
    oval(skin,d*1.27,y,.095,.107,.113,.077);
   }
   if(d>0){
    oval(0x572436,1.269,1.01,.187,.265,.265,.075);
    add(ring,gold,1.269,1.01,.209,.258,.258,.24);dot(light,1.269,1.01,.262,.067);
   }else{
    add(ring,gold,-1.269,1.78,.128,.227,.227,.211);
    for(let n=0;n<6;n++)box(light,-1.269,1.78,.125,.437,.019,.018,0,0,n*PI/6);
   }
  }
  for(let n=0;n<16;n++){
   const a=n*PI/8;
   petal(n%2?bronze:gold,.27*Math.sin(a),.303+.217*Math.cos(a),.769,.089,.154,.067,0,0,-a);
  }
  oval(gold,0,.302,.814,.238,.225,.112);
  for(const d of [-1,1]){
   oval(ink,d*.096,.342,.918,.049,.021,.009,0,0,d*.23);
   oval(light,d*.062,.229,.923,.077,.063,.031);
  }
  oval(ink,0,.269,.952,.051,.031,.013);
 }
 if(veena){
  oval(0xb15522,-.716,.947,.628,.326,.301,.166);
  oval(gold,-.716,.956,.768,.257,.212,.038);
  box(bronze,.083,1.352,.623,1.96,.136,.106,0,0,.458);
  for(let k=-1;k<=1;k++)box(light,.095,1.36+k*.036,.692,1.97,.01,.01,0,0,.458);
  for(let k=0;k<9;k++)box(gold,-.28+k*.119,1.18+k*.0589,.703,.017,.157,.012,0,0,.458);
  oval(gold,1.004,1.82,.624,.119,.174,.093);
 }else if(!durga){
  oval(gold,.69,.989,.578,.199,.175,.142);rod(light,.69,1.128,.578,.167,.055,.15);
  for(let n=0;n<8;n++)dot(light,.691+.062*Math.sin(n),.65+.058*n,.728,.035);
 }
 // Sculpted cheeks, lined almond eyes, bindi, hair, earrings and tiered crown.
 oval(ink,0,2.081,-.079,.44,.59,.322);
 oval(skin,0,2.148,.103,.323,.4,.298);
 oval(skin,0,2.004,.15,.261,.233,.224);
 for(const s of [-1,1]){
  oval(skin,s*.316,2.112,.132,.066,.116,.059);
  add(ring,gold,s*.356,1.997,.208,.08,.116,.072);dot(light,s*.356,1.87,.209,.046);
  const x=s*.133;
  oval(ink,x,2.157,.385,.1,.044,.016,0,0,s*.166);
  oval(ivory,x,2.153,.399,.08,.027,.011,0,0,s*.166);
  oval(ink,x,2.153,.411,.024,.029,.01);
  dot(ivory,x-.008,2.162,.42,.007);
  line(ink,[[s*.043,2.227,.4],[x,2.257,.371],[s*.232,2.242,.325]],.012,10);
  for(let j=0;j<7;j++)dot(gold,s*(.035+j*.038),2.367+.034*Math.sin(j*.75),.385-j*.014,.028);
 }
 oval(skin,0,2.078,.392,.032,.092,.05);
 oval(0x9a1a20,0,1.973,.379,.084,.022,.018);
 if(durga){
  oval(ink,0,2.292,.4,.031,.056,.016);oval(ivory,0,2.292,.416,.018,.04,.007);
  dot(0xa00016,0,2.292,.423,.015);
 }else oval(0xf9322c,0,2.292,.4,.033,.047,.019);
 for(let n=0;n<7;n++){
  const w=.413-n*.045;
  rod(n%2?bronze:gold,0,2.446+n*.081,.036,w,.094,w*.899);
  for(let k=-4;k<=4;k++)dot(k%2?light:trim,w*Math.sin(k*.32),2.46+n*.081,.052+w*.899*Math.cos(k*.32),.031);
 }
 oval(light,0,3.032,.03,.085,.15,.085);
 return b.finish(halls[i].id,false);
}

function mandapa(i){
 const {half}=halls[i],b=carving(),{box,rod,petal,dot,add}=b;
 const [stone,edge,base]=palettes[i],w=half*2;
 box(base,0,.25,-8.846,w,.51,9.48);
 for(let k=0;k<6;k++)for(let j=0;j<9;j++)
  box((k+j)%2?edge:stone,(k-2.5)*w/6,.523,-4.63-j*1.05,w/6-.014,.034,1.041);
 for(let n=0;n<5;n++){
  const h=.108*(1+n);
  box(stone,0,h*.5,-2.48-.36*n,3.4,h,.36);
  box(edge,0,h-.023,-2.314-.36*n,3.41,.046,.046);
 }
 const z=-8.85;
 box(base,0,2.89,-13.62,w,4.79,.28);
 box(stone,0,.771,-12.48,3.65,.46,1.97);
 box(gold,0,.99,-12.48,3.73,.075,2.05);
 for(const side of [-1,1]){
  box(stone,side*(half-.125),2.88,z,.25,4.82,9.52);
  box(stone,side*(half+1.66)*.5,2.86,threshold,half-1.66,4.8,.35);
  for(let j=0;j<5;j++){
   const x=side*(1.75+j*.24);
   rod(j%2?base:edge,x,2.64,threshold-.02,.122,4.2,.125);
   for(const y of [.7,1.3,4.19,4.64])rod(gold,x,y,threshold,.149,.082,.152);
  }
  for(const row of [6.45,9.64,12.66]){
   const x=side*(half-1.05);
   rod(stone,x,2.81,-row,.206,4.53,.206);
   for(const y of [.75,1.09,1.29,4.39,4.59,4.884]){
    rod(y===1.29||y===4.39?gold:base,x,y,-row,.325,.137,.325);
   }
   for(let k=0;k<10;k++)rod(edge,x+.21*Math.sin(k*TAU/10),2.86,-row+.21*Math.cos(k*TAU/10),.027,2.97,.027);
  }
  for(let j=0;j<12;j++){
   box(j%3?edge:gold,side*(half-.3),2.55,-4.91-j*.707,.09,3.36,.044);
  }
  for(const y of [.77,1.27,4.48])box(base,side*(half-.29),y,z,.171,.17,9.26);
  box(base,side*1.078,.556,-7.887,.057,.025,7.37);
  for(let k=0;k<26;k++)box(gold,side*.963,.559,-4.34-k*.278,.093,.026,.093,0,.786);
 }
 // Open scalloped entrance, with distinct stone inlay and a crown above each hall.
 box(base,0,4.87,threshold,w,.54,.58);
 for(let n=0;n<=24;n++){
  const a=n*PI/24;
  box(n%2?gold:edge,1.68*Math.cos(a),3.56+1.126*Math.sin(a),threshold+.19,.213,.295,.316,0,0,a);
 }
 for(const [y,c] of [[5,edge],[5.25,base],[5.45,stone]])box(c,0,y,z,w+.19,.23,9.92);
 const count=[5,8,6][i];
 for(let n=0;n<count;n++){
  const size=(1-n/count*.78),h=5.72+n*(i===1?.49:.43);
  if(i===0)rod(n%2?stone:base,0,h,z,3.54*size,.48,4.42*size);
  else box(n%2?stone:base,0,h,z,size*(w+.4),.52,size*9.89,0,i===2&&n%2?.12:0);
  box(edge,0,h-.168,z,size*(w+.517),.076,size*10.04);
 }
 const top=5.89+count*(i===1?.49:.43);
 rod(gold,0,top,z,.283,.684,.283);dot(light,0,top+.43,z,.203);
 if(i===2)for(const s of [-1,1])for(let n=0;n<5;n++)rod(n%2?stone:edge,s*2.46,5.71+.316*n,-5,.55-n*.09,.351,.55-n*.09);
 for(let k=0;k<16;k++){
  const a=k*PI/8;
  petal(k%2?base:gold,.557*Math.sin(a),.571,-8.31+.557*Math.cos(a),.094,.016,.294,0,a);
 }
 // Hang strings high enough to clear the playable camera.
 for(let k=-14;k<=14;k++){
  const x=k*.194,y=4.86-.27*Math.cos(k*.41)**2;
  dot(k%3?gold:ivory,x,y,-3.748,.086);
  if(k%7===0){
   rod(bronze,x,y-.275,-3.748,.014,.51,.014);
   add(new T.CylinderGeometry(.048,.151,.223,12),gold,x,y-.532,-3.748,1,1,1);
   dot(light,x,y-.661,-3.748,.05);
  }
 }
 return b.finish('hall-'+halls[i].id,true);
}

export function sanctuaries(scene){
 const rooms=halls.map((h,i)=>{
  const root=new T.Group();root.position.x=h.x;scene.add(root);
  const figure=goddess(i);figure.position.set(0,1.043,-12.68);
  root.add(mandapa(i),figure);
  const flame=new T.InstancedMesh(bead,new T.MeshBasicMaterial({color:0xffd685}),24);
  const rest=carving();
  const lamps=[];
  for(const d of [-1,1])for(let j=0;j<12;j++){
   const x=d*(j<5?1.474:1.323),y=j<5?[.214,.322,.43,.538,.646][j]:.665;
   const z=j<5?-2.48-j*.36:-4.81-(j-5)*1.03;
   lamps.push([x,y,z]);rest.oval(bronze,x,y-.054,z,.124,.05,.108);
   rest.rod(gold,x,y-.025,z,.126,.031,.115);
  }
  root.add(flame,rest.finish('diya',false));flame.frustumCulled=false;
  const flowers=new T.InstancedMesh(bead,new T.MeshStandardMaterial({color:i===2?ivory:rose}),36);
  flowers.frustumCulled=false;root.add(flowers);
  return {root,figure,lamps,flame,flowers};
 });
 const light=new T.PointLight(0xffce88,0,8,1.5),obj=new T.Object3D();
 scene.add(light);
 return (p,t,calm)=>{
  const hall=hallAt(p.x,p.z);
  light.intensity=hall?11+(calm?0:1.25*Math.sin(7*t)):0;
  if(hall)light.position.set(hall.x+.37,3.35,-10.01);
  for(const {root,figure,lamps,flame,flowers} of rooms){
   const here=hall?.x===root.position.x;
   figure.visible=p.z<15&&(!hall||here||p.z>-5);
   flame.visible=p.z<20;
   if(flame.visible){
    for(const [j,[x,y,z]] of lamps.entries()){
     obj.position.set(x,y+.078,z);obj.rotation.set(0,0,calm?0:.14*Math.sin(6*t+j));
     obj.scale.set(.036,.087+(calm?0:.027*Math.sin(11*t+3*j)),.036);obj.updateMatrix();
     flame.setMatrixAt(j,obj.matrix);
    }
    flame.instanceMatrix.needsUpdate=true;
   }
   flowers.visible=here&&p.offering>0;
   if(flowers.visible){
    for(let j=0;j<36;j++){
     const a=j*2.4,k=calm?1:T.MathUtils.clamp((2.5-p.offering-j*.018)*.69,0,1);
     obj.position.set(1.17*Math.sin(a),1.068+(1-k*k)*(2.2+.51*Math.cos(a)),-11.831+.152*Math.cos(a));
     obj.rotation.set(a*k,a,k<1?k*6:0);obj.scale.set(.064,.025,.083);obj.updateMatrix();
     flowers.setMatrixAt(j,obj.matrix);
    }
    flowers.instanceMatrix.needsUpdate=true;
   }
  }
 };
}
