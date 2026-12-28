import * as T from 'three';
import {halls,threshold,hallAt} from './conch.js';
import {sandstone} from './surfaces.js';

const PI=Math.PI,TAU=2*PI,gold=0xf2ae41,light=0xffdf89,bronze=0x964815,
 ivory=0xffefc9,ink=0x211320,rose=0xf45d72,saffron=0xff7320;
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,12),
 bead=new T.SphereGeometry(1,7,5),tube=new T.CylinderGeometry(1,1,1,14),
 hoop=new T.TorusGeometry(1,.037,6,48),ring=new T.TorusGeometry(1,.093,6,20);
const palettes=[
 [0x80543c,0xb08359,0x35211c,0x651d24,0x18433b],
 [0x644132,0xa8714d,0x311819,0x691517,0x392029],
 [0x676e6f,0xad9b81,0x1f272d,0xc7b796,0x223c4e],
 [0x78644d,0xbd9c6e,0x35261e]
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
  const patina=['durga','saraswati','lakshmi'].includes(name);
  const map=sandstone();
  const mat=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:stone?.038:.004,
   roughness:stone?.83:patina?.47:.58,metalness:stone?.025:patina?.53:.14});
  if(name.startsWith('hall-')){
   // Soft contact darkening where floor, wall, beams and column bases meet.
   const half=halls.find(h=>name==='hall-'+h.id).half;
   const color=g.attributes.color;
   for(let i=0;i<pos.length;i+=3){
    const x=Math.abs(pos[i]),y=pos[i+1],z=pos[i+2];
    const seam=Math.min(Math.abs(half-.25-x),Math.abs(4.86-y),Math.abs(z+13.48));
    const floor=Math.abs(y-.54)<.045;
    const under=floor?Math.hypot(x-half+1.05,Math.min(Math.abs(z+6.45),Math.abs(z+9.64),Math.abs(z+12.66))):Math.abs(y-.54);
    const ao=(1-.42*Math.exp(-seam*2.4))*(1-.51*Math.exp(-under*2.3))*(y>4.25&&z< -4.15?.57:1);
    color.setXYZ(i/3,colors[i]*ao,colors[i+1]*ao,colors[i+2]*ao);
   }
  }
  if(!stone){
   mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance += diffuseColor.rgb * .055;');};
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

// Original painted-wood shrine. The three rounded timber forms have their
// own profile, paint, headdress and garlands on a common stepped platform.
function triad(){
 const b=carving(),{add,box,dot,rod,oval,petal,line}=b;
 const red=0x9b1519,white=0xfff7df,black=0x110e11,lapis=0x143c40,ochre=0xc38a37;
 box(0x27181a,0,1.8,-.72,5.51,3.69,.19);
 for(let j=-29;j<=29;j++){
  const x=j*.091;
  rod(j%2?0x501922:0x38121b,x,1.86,-.623,.061,3.58,.065);
 }
 for(let i=0;i<5;i++)box([0x40251b,ochre,0x522722,bronze,gold][i],0,.036+i*.063,.01,4.97-i*.084,.067,1.3-i*.036);
 for(let k=-24;k<=24;k++)petal(k%2?gold:red,k*.097,.149,.664,.038,.046,.021,0,0,k*.42);
 for(const side of [-1,1]){
  const x=side*2.55;
  rod(bronze,x,1.88,-.27,.146,3.67,.141);
  for(let i=0;i<15;i++)rod(i%4?ochre:light,x,.42+.223*i,-.27,i%4?.168:.192,.043,.173);
  for(let j=0;j<3;j++){
   const y=.61+j*.42;
   rod(gold,side*2.21,y,.29,.18-j*.026,.05,.182-j*.026);
   rod(bronze,side*2.21,y-.21,.29,.038,.42,.038);
   oval(light,side*2.21,y+.087,.29,.037,.093,.037);
  }
 }
 for(let j=-20;j<=20;j++){
  const y=3.58-.26*Math.abs(Math.cos(j*.23));
  dot(j%3?saffron:white,j*.124,y,-.26,.078);
  dot(j%2?red:ochre,j*.124,y-.117,-.275,.064);
 }
 for(let n=0;n<3;n++){
  const x=(n-1)*1.48,middle=n===1,jag=n===2;
  const paint=[0xf1e7cf,0xeaaa29,black][n],silk=[0x133b44,0x7c1619,0x6b121a][n];
  const y=middle?1.71:1.96,R=middle?.494:.627,H=middle?.507:.605;
  const backing=middle?.636:.79;
  // Broad beaten-metal crest with pierced floral edging.
  for(let k=-11;k<=11;k++){
   const a=k*.142,r=backing+.21*Math.cos(a)**2;
   const xx=x+r*Math.sin(a),yy=y+r*Math.cos(a);
   petal(k%2?bronze:gold,xx,yy,-.146,.12,.29,.067,0,0,-a);
   petal(k%2?lapis:red,xx,yy,-.063,.071,.142,.044,0,0,-a);
   dot(light,xx+.186*Math.sin(a),yy+.186*Math.cos(a),-.03,.036);
  }
  for(const r of [backing,backing*.91])add(hoop,gold,x,y,-.074,r,r,r);
  // Fluted cloth over a tapering wood core.
  const cloth=new T.CylinderGeometry(.36,middle?.505:.645,y-.421,80,10);
  const a=cloth.attributes.position;
  for(let j=0;j<a.count;j++){
   const u=a.getX(j),v=a.getZ(j),h=a.getY(j),angle=Math.atan2(u,v);
   const radius=1+.065*Math.cos(18*angle+.7*h)+.026*Math.cos(36*angle);
   a.setXYZ(j,u*radius,h,.72*v*radius);
  }
  cloth.computeVertexNormals();add(cloth,silk,x,(y+.28)/2,0);
  for(let j=-5;j<=5;j++){
   const d=j*.096*(middle?.8:1);
   line(j%2?ochre:gold,[[x+d,.33,.486-d*d*.58],[x+d*.84,.64,.415-d*d*.52],[x+d*.6,1.31,.302-d*d*.29]],j%2?.012:.022,8);
  }
  if(!middle)for(const d of [-1,1]){
   line(paint,[[x+d*.29,1.306,.038],[x+d*.518,1.29,.22],[x+d*.668,1.345,.445]],.115);
   oval(gold,x+d*.594,1.329,.347,.134,.134,.043,0,d*.56);
   oval(red,x+d*.683,1.346,.523,.085,.086,.042);
  }
  for(let k=0;k<3;k++)for(let j=-12;j<=12;j++){
   const u=j/12,xx=x+u*(R-.057*k),yy=y-.658-(.723-.135*k)*(1-u*u);
   dot(k===2?gold:j%5===0?red:k?ivory:saffron,xx,yy,.523+k*.04,k===2?.031:.055);
  }
  // Broad painted face, flat across the front with bevelled edges.
  const profile=[[.01,-.44],[.82,-.41],[.98,-.255],[1,.148],[.964,.264],[.9,.302],[.01,.31]];
  const face=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),56);
  add(face,paint,x,y,.125,R,1,H,PI/2);
  const z=.444;
  for(const d of [-1,1]){
   const xx=x+d*R*.461,ey=y+.035;
   const er=R*(jag?.359:.316),eh=jag?er:er*.79;
   for(const [scale,c,off] of [[1.11,jag?red:black,0],[1,white,.012],[.481,black,.024]])
    oval(c,xx,ey,z+off,scale*er,scale*eh,.011);
   if(!jag)line(black,[[xx-d*er,ey+.047,z+.022],[xx,ey+eh+.021,z+.022],[xx+d*er*1.31,ey+.112,z+.022]],.017,10);
   line(jag?white:red,[[x+d*.014,y+.214,z],[x+d*.073,y+.252,z],[x+d*.096,y+H*.81,z]],.018,9);
   dot(gold,x+d*R*.81,y-.195,z,.038);
   for(let k=0;k<5;k++)dot(jag?ivory:red,x+d*(.176+.055*k),y+.278+.053*Math.sin(k*.83),z,.013);
  }
  line(jag?red:bronze,[[x,y+.237,z+.015],[x,y+.304,z+.015],[x,y+H*.78,z+.015]],.021);
  const w=R*.579;
  for(const [off,c,r] of [[0,red,.052],[.018,white,.017]]){
   const h=y-H*.475;
   line(c,[[x-w,h+.067,z+off],[x-w*.57,h-.018,z+off],[x,h-.045,z+off],[x+w*.57,h-.018,z+off],[x+w,h+.067,z+off]],r,22);
  }
  oval(gold,x,y-.127,z+.021,.046,.066,.043);
  for(let k=-9;k<=9;k++){
   const a=k*.142;
   dot(k%3?ochre:red,x+R*Math.sin(a),y+H*Math.cos(a),.389,.057);
  }
  oval(gold,x,y+H+.071,.4,.109,.148,.041);
  oval(lapis,x,y+H+.071,.448,.067,.095,.022);
 }
 return b.finish('Balabhadra · Subhadra · Jagannath');
}

function goddess(i){
 const b=carving(),{add,box,oval,rod,petal,dot,line}=b;
 const [,,velvet,sari,trim]=palettes[i],skin=[0xb48046,0x94613a,0xc39765][i];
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
  petal(j%2?bronze:0xbc7340,Math.sin(a)*1.025,.42,.06+.56*Math.cos(a),.152,.192,.099,.4,a);
 }
 for(const s of [-1,1]){
  oval(sari,s*.42,.745,.135,.63,.25,.431,0,-s*.09,s*.066);
  for(let j=0;j<5;j++){
   const x=s*(.38+.097*j);
   line(j===4?gold:trim,[[x,.962,.25],[x+.06*s,.85,.521],[x+.095*s,.74,.56],[x+.03*s,.563,.39]],.016,9);
  }
 }
 const torso=new T.LatheGeometry([[.34,.94],[.387,1.09],[.32,1.23],[.314,1.32],[.418,1.54],[.454,1.657],[.363,1.726],[.121,1.82]].map(v=>new T.Vector2(...v)),32);
 add(torso,trim,0,0,0,1,1,.755);
 oval(sari,0,1.066,.035,.464,.274,.31);
 rod(gold,0,1.118,.056,.451,.072,.321);
 for(let j=-4;j<=4;j++)petal(j%2?light:gold,j*.061,.823,.602,.044,.294,.041,0,0,j*.075);
 rod(skin,0,1.875,0,.118,.39,.131);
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
   line(skin,[[s*.313,1.653,0],elbow,hand],raised?.078:.088);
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
 // Continuous cast-bronze jaw, cheekbones, brow and nose bridge.
 const face=new T.SphereGeometry(1,52,36),coords=face.attributes.position;
 const relief=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
 for(let n=0;n<coords.count;n++){
  const h=coords.getY(n),x=coords.getX(n)*(.225+.041*Math.min(0,h)),y=h*.307;
  let z=coords.getZ(n)*.213;
  if(z>0){
   const a=Math.abs(x);
   z+=.057*relief(x,y+.055,.028,.087)+.029*relief(x,y+.075,.042,.029)
    +.019*relief(a-.115,y+.058,.061,.051)-.017*relief(a-.088,y-.021,.061,.033)
    +.018*relief(a-.089,y-.061,.081,.031)+.017*relief(x,y+.14,.093,.054)
    +.025*relief(x,y+.229,.082,.061);
  }
  coords.setXYZ(n,x,2.098+y,.073+z);
 }
 face.computeVertexNormals();add(face,skin,0,0,0);
 oval(0x241911,0,2.079,-.092,.287,.41,.264);
 for(const d of [-1,1]){
  oval(skin,d*.213,2.079,.084,.042,.084,.044);
  add(ring,gold,d*.236,1.977,.124,.058,.086,.065);
  dot(light,d*.235,1.881,.133,.038);
  line(0x362118,[[d*.031,2.148,.301],[d*.095,2.176,.289],[d*.166,2.152,.222]],.008,10);
  line(0x301c12,[[d*.039,2.105,.285],[d*.084,2.098,.268],[d*.148,2.126,.239]],.008,12);
  line(0xe5ae69,[[d*.042,2.11,.283],[d*.091,2.118,.269],[d*.15,2.13,.231]],.011,10);
  line(bronze,[[0,1.963,.288],[d*.028,1.968,.283],[d*.062,1.968,.26]],.01,8);
  line(0x3a2016,[[0,1.953,.288],[d*.035,1.956,.282],[d*.065,1.968,.257]],.004,8);
  for(let j=0;j<6;j++)dot(gold,d*(.021+.036*j),2.263+.04*Math.sin(j*.58),.263-.012*j,.019);
 }
 oval(gold,0,1.944,.275,.041,.011,.01);
 oval(durga?gold:0x921d12,0,2.193,.302,.017,durga?.037:.023,.012);
 for(let n=0;n<9;n++){
  const w=.301-.025*n;
  rod(n%2?bronze:gold,0,2.339+n*.076,-.018,w,.093,w*.93);
  for(let k=-5;k<=5;k++)petal(k%2?light:trim,w*Math.sin(k*.273),2.35+n*.076,-.011+w*.93*Math.cos(k*.273),.023,.041,.022);
 }
 oval(gold,0,3.023,-.018,.061,.132,.071);
 return b.finish(halls[i].id,false);
}

function mandapa(i){
 const {half}=halls[i],b=carving(),{box,rod,petal,dot,add}=b;
 const [stone,edge,base]=palettes[i],w=half*2;
 box(base,0,.25,-8.846,w,.51,9.48);
 for(let k=0;k<6;k++)for(let j=0;j<9;j++)
  box(new T.Color(stone).multiplyScalar((.49+.18*Math.sin(k*56+j*17))*(k===0||k===5?.53:1)),(k-2.5)*w/6,.523,-4.63-j*1.05,w/6-.014,.034,1.041);
 for(let n=0;n<5;n++){
  const h=.108*(1+n);
  box(stone,0,h*.5,-2.48-.36*n,3.4,h,.36);
  box(edge,0,h-.023,-2.314-.36*n,3.41,.046,.046);
 }
 const z=-8.85;
 box(base,0,2.89,-13.62,w,4.79,.28);
 const altarWidth=i===3?5.04:3.65;
 box(base,0,.771,-12.48,altarWidth,.46,1.97);
 for(const h of [.605,.869])box(edge,0,h,-12.48,altarWidth+.032,.058,2.01);
 box(gold,0,.99,-12.48,altarWidth+.08,.075,2.05);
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
 // Recessed carved doors, rows of stone niches, coffered beams and corner
 // mouldings. Geometry shares the existing wall batch.
 for(const d of [-1,1]){
  for(let k=0;k<3;k++){
   const x=d*(1.72+k*.179);
   box(k%2?base:edge,x,2.442,-3.833,.143,3.78,.212);
   for(let j=0;j<15;j++)petal(j%4?stone:edge,x,.747+j*.236,-3.701,.066,.111,.072,0,0,j%2?.32:-.32);
  }
  const x=d*(half+2.21)*.5;
  const span=half-2.36;
  box(base,x,2.601,-3.87,span,3.53,.19);
  for(let j=0;j<4;j++){
   const y=1.314+j*.86;
   box(stone,x,y,-3.737,span*.91,.785,.118);
   box(base,x,y,-3.671,span*.8,.69,.043);
   for(let n=0;n<12;n++){
    const a=n*PI/6;
    petal(n%2?edge:stone,x+.2*Math.sin(a),y+.2*Math.cos(a),-3.596,.054,.131,.072,0,0,-a);
   }
   dot(edge,x,y,-3.562,.091);
  }
  for(let n=0;n<3;n++){
   box(n===1?base:stone,d*(half+1.71)*.5,.178+n*.186,-3.807,half-1.71,.18,.722-n*.128);
  }
  // Side walls are articulated with panels and latticed openings.
  for(let j=0;j<3;j++){
   const z=-5.892-j*2.954;
   box(base,d*(half-.339),2.78,z,.1,2.51,1.638);
   for(const s of [-1,1]){
    box(edge,d*(half-.395),2.78,z+s*.84,.088,2.63,.067);
    box(edge,d*(half-.395),2.78+s*1.296,z,.088,.074,1.762);
   }
   for(let n=-4;n<=4;n++)for(const s of [-1,1]){
    const l=Math.min(1.95,(5-Math.abs(n))*.49);
    box(stone,d*(half-.422),2.78+.219*n,z+s*n*.124,.066,l,.058,-s*.7);
   }
  }
  for(let j=0;j<3;j++)box(j===1?edge:base,d*(half-1.05),4.566+j*.149,-8.86,.622+.13*j,.152,9.27);
 }
 for(let j=0;j<5;j++){
  const z=-4.452-j*2.182;
  box(base,0,4.69,z,w-.43,.39,.41);
  box(edge,0,4.512,z,w-.51,.072,.51);
  box(stone,0,4.431,z,w-.51,.12,.36);
 }
 for(let j=0;j<6;j++)box(j%2?edge:base,0,4.8+j*.107,-3.91,w+.18+j*.098,.115,.743+j*.124);
 for(let k=-11;k<=11;k++){
  const x=k*w/24;
  box(stone,x,5.013,-4.017,w/26,.281,1.164);
  dot(edge,x,5.013,-3.42,.061);
 }

 // Open scalloped entrance, with distinct stone inlay and a crown above each hall.
 box(base,0,4.87,threshold,w,.54,.58);
 for(let n=0;n<=24;n++){
  const a=n*PI/24;
  box(n%2?gold:edge,1.68*Math.cos(a),3.56+1.126*Math.sin(a),threshold+.19,.213,.295,.316,0,0,a);
 }
 for(const [y,c] of [[5,edge],[5.25,base],[5.45,stone]])box(c,0,y,z,w+.19,.23,9.92);
 const count=[5,8,6,12][i];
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

// Fluted, tapering sanctuary tower. Relief and cornices share the same mesh.
export function shikhara(scene){
 const b=carving(),{rod,add,box,oval,petal}=b,z=-19.8;
 const stone=0xb4916b,rim=0xd4b588,shade=0x66503e;
 const pos=[],idx=[],sides=160,levels=48;
 const radius=t=>5.36*(1-.097*t-.545*t*t*t);
 for(let j=0;j<=levels;j++){
  const t=j/levels;
  for(let k=0;k<sides;k++){
   const a=k*TAU/sides,x=Math.sin(a),y=Math.cos(a);
   const flute=1+.044*Math.cos(20*a)+.023*Math.cos(40*a)+.035*Math.cos(4*a);
   const r=radius(t)*flute/Math.pow(x**6+y**6,1/6);
   pos.push(x*r,2.7+t*22,z+y*r);
   if(j){
    const u=j*sides+k,v=j*sides+(k+1)%sides;
    idx.push(u-sides,v-sides,u,u,v-sides,v);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 add(g,stone,0,0,0);
 for(let j=0;j<52;j++){
  const t=j/52,r=radius(t);
  const h=2.71+22*t;
  for(let k=0;k<4;k++){
   const a=k*PI/2,x=Math.sin(a),y=Math.cos(a);
   box(j%6?stone:rim,x*r*1.071,h,z+y*r*1.071,r*.43,.248,r*.111,0,a);
   for(const s of [-1,1]){
    const f=.838*r*s;
    box(j%6?stone:rim,x*r*.94+f*y,h,z+y*r*.94-f*x,r*.153,.279,r*.112,0,a);
   }
  }
 }
 for(let j=0;j<7;j++)rod(j%2?shade:rim,0,24.71+.218*j,z,2.319-j*.117,.259,2.319-j*.117);
 for(let k=0;k<42;k++){
  const a=k*TAU/42;
  oval(rim,2.27*Math.sin(a),26.418,z+2.27*Math.cos(a),.203,.605,.617,0,a);
 }
 for(const [y,r,h,c] of [[26.41,2.36,1,stone],[27.05,2.43,.24,rim],[27.32,1.43,.33,shade],[27.7,1.21,.53,rim],[28.18,.61,.64,gold]])rod(c,0,y,z,r,h,r);
 oval(gold,0,28.808,z,.693,.879,.693);
 rod(bronze,0,31.6,z,.078,6.57,.078);
 for(const r of [1.067,1.309])add(hoop,0x5f8d91,0,31.25,z,r,r,r);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  box(0x52767b,.659*Math.sin(a),31.25+.659*Math.cos(a),z,.11,1.317,.113,0,0,-a);
  petal(0x648484,1.397*Math.sin(a),31.25+1.397*Math.cos(a),z,.08,.162,.09,0,0,-a);
 }
 scene.add(b.finish('Shikhara and Nilachakra',true));
 const cloth=new T.PlaneGeometry(5.8,1.53,32,5),a=cloth.attributes.position;
 for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)*(.54+a.getX(i)*.155));
 const flag=new T.Mesh(cloth,new T.MeshStandardMaterial({color:0xb4260e,emissive:0x680b00,side:T.DoubleSide}));
 flag.position.set(-2.9,33.9,z);scene.add(flag);
 return flag;
}

export function sanctuaries(scene){
 const rooms=halls.map((h,i)=>{
  const root=new T.Group();root.position.x=h.x;scene.add(root);
  const figure=i===3?triad():goddess(i);figure.position.set(0,1.043,-12.68);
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
 return (p,t,calm,cinematic)=>{
  const hall=hallAt(p.x,p.z);
  light.intensity=hall?14+(calm?0:.71*Math.sin(7*t)):0;
  if(hall)light.position.set(hall.x-1.03,3.89,-10.26);
  for(const {root,figure,lamps,flame,flowers} of rooms){
   const here=hall?.x===root.position.x;
   figure.visible=cinematic?root.position.x===0:p.z<16&&Math.abs(p.x-root.position.x)<7.1&&(!hall||here||p.z>-5);
   root.visible=cinematic||!hall||here||p.z>-7.4;
   flame.visible=p.z<20&&(!hall||here||p.z>-5);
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
