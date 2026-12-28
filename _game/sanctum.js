import * as T from 'three';

const sphere=new T.SphereGeometry(1,16,10),ring=new T.TorusGeometry(1,.047,6,40);
const gold=0xfec665,ivory=0xfff1ce,red=0xd63828,ink=0x181423,orange=0xff941a;
const turn=Math.PI*2;

// Build a single, softly lit sculpture per hall. Small ornaments use the
// low-poly bead mesh, curved faces use smooth normals, all facing the steps.
export function shrine(b,i){
 const {box,rod,orb,add}=b;
 const oval=(...args)=>add(sphere,...args);
 const arch=(color,x,y,z,r,h=r)=>add(ring,color,x,y,z,r,h,r);
 const bead=(x,y,z,r,c)=>orb(c,x,y,z,r,r,r);
 const cloth=[0x175053,0x6b2334,0x322546,0x143566,0x184542][i];
 const width=i===3?2.25:1.45;
 box(0x25181a,0,3.13,3.57,6.55,3.72,.12);
 box(cloth,0,3.13,3.66,width*2+.56,3.62,.08);
 // Pleated backdrop, woven border and suspended brass lamps.
 const folds=18+i*2;
 const pleat=(width*2+.56)/folds;
 const shade=new T.Color(cloth).multiplyScalar(.52).getHex();
 for(let k=0;k<folds;k++){
  const x=(k-(folds-1)*.5)*pleat;
  box(shade,x,3.13,3.704,pleat*.28,3.58,.012);
  for(const y of [2.03,4.70]){
   box(gold,x,y,3.726,.073,.073,.025,0,0,Math.PI/4);
  }
 }
 for(const y of [1.94,2.12,4.61,4.79])box(gold,0,y,3.72,width*2+.56,.022,.022);
 for(const side of [-1,1]){
  const x=side*(width+.29);
  const hang=side*(i===3?2.91:2.45);
  rod(gold,hang,4.49,3.99,.015,.91,.015);
  for(let k=0;k<5;k++)bead(hang,4.12+k*.16,3.99,.042,gold);
  oval(0xa65a26,hang,4.01,3.99,.205,.095,.155);
  rod(gold,hang,4.058,3.99,.226,.046,.17);
  oval(0xffdf86,hang,4.16,4.12,.039,.107,.032);
  rod(gold,x,3.09,3.76,.09,3.6,.09);
  for(let n=0;n<13;n++)bead(x,1.6+n*.25,3.86,.065,n%3?orange:ivory);
  rod(gold,side*2.95,1.96,4.22,.047,1.4,.047);
  for(const h of [1.38,2.27,2.67]){
   rod(gold,side*2.95,h,4.22,.21,.075,.21);
   if(h>2)oval(0xffdf86,side*2.95,h+.12,4.22,.052,.13,.05);
  }
 }
 for(let k=0;k<5;k++)box([0x46232b,gold,cloth,red,gold][k],0,1.34+k*.123,4.16,2*width-k*.07,.13,1.31-k*.05);
 for(let n=-12;n<=12;n++)bead(width*n/13,1.69+.085*Math.cos(n*.76),4.82,.085,n%4?orange:ivory);
 const halo=(x,y,r)=>{
  oval(0xad5621,x,y,3.79,r,r,.06);arch(gold,x,y,3.87,r);
  for(let k=0;k<24;k++){
   const a=k*turn/24;
   orb(k%2?gold:ivory,x+r*Math.cos(a),y+r*Math.sin(a),3.91,r*.106,r*.043,.046,0,0,a);
  }
 };
 const garland=(x,y,z,w,h)=>{
  for(let k=0;k<=18;k++){
   const a=k*Math.PI/18;
   bead(x+w*Math.cos(a),y-h*Math.sin(a),z,.056,k%4?orange:ivory);
  }
 };
 if(i===0){
  halo(0,3.27,1.09);
  for(let n=0;n<3;n++)rod(n===1?gold:ink,0,1.97+.13*n,4.2,.83+n*.07,.13,.49);
  box(ink,.82,2.25,4.2,1.02,.16,.25);
  rod(ink,0,2.78,4.19,.476,1.05,.4);oval(ink,0,3.29,4.19,.479,.44,.402);
  for(let n=-1;n<=1;n++)oval(ivory,0,3.17+n*.11,4.572,.324,.033,.04);
  oval(red,0,3.17,4.63,.059,.127,.029);
  garland(0,2.93,4.63,.48,.53);
  for(let k=-1;k<=1;k++)oval(0x61a24d,k*.13,3.77,4.24,.105,.19,.05,0,0,-k*.58);
 }else if(i===1){
  // An unoccupied niche with a carved lotus medallion.
  halo(0,3.28,1.25);
  for(let j=0;j<3;j++)for(let n=0;n<16;n++){
   const a=(n+j*.5)*turn/16,r=.84-j*.266;
   oval([0xe59856,0x9e382c,0xffc56e][j],r*Math.cos(a),3.28+r*Math.sin(a),4+j*.12,.41-j*.065,.13-j*.016,.1,0,0,a);
  }
  oval(gold,0,3.28,4.42,.238,.238,.132);
 }else if(i===3){
  // Painted sibling figures, each with a separate headdress and floral collar.
  for(const d of [-1,0,1]){
   const x=d*1.33,y=d?3.35:3.07,r=d?.608:.495,skin=d<0?ivory:d?ink:0xffbd24;
   halo(x,y+.15,r*1.23);
   box(d<0?0x177856:d?0xa92832:0xe37220,x,2.36,4.16,r*1.56,1,.48);
   for(const side of [-1,1])for(let j=0;j<6;j++){
    const a=side*(.44+j*.14);
    bead(x+r*.98*Math.sin(a),y+r*.98*Math.cos(a),4.39,.05,j%2?gold:ivory);
   }
   for(let j=-4;j<=4;j++)bead(x+j*r*.11,y-r*.90-.135*(1-j*j/16),4.492,.037,gold);
   oval(0x169886,x,y-r*.90-.206,4.5,.051,.068,.028);
   for(const h of [1.93,2.015])box(gold,x,h,4.414,r*1.56,.033,.024);
   for(let n=-3;n<=3;n++){
    box(n%2?gold:ivory,x+n*.105,2.136,4.418,.044,.044,.023,0,0,.785);
    box(gold,x+n*.104,y+r+.02,4.502,.048,.045,.024,0,0,.785);
   }
   if(d)for(const s of [-1,1])box(skin,x+s*.49,2.76,4.18,.31,.202,.25,0,0,s*.29);
   oval(skin,x,y,4.23,r,r,.31);
   arch(gold,x,y,4.24,r);
   for(const s of [-1,1]){
    const ex=x+s*r*.421,ey=y+.017;
    for(const [c,size,z] of [[red,.342,4.508],[0xfffcf0,.292,4.53],[ink,.146,4.57]])oval(c,ex,ey,z,r*size,r*size,.036);
   }
   for(let k=-5;k<=5;k++)oval(red,x+k*r*.078,y-r*(.49-.005*k*k),4.532,.046,.021,.02);
   oval(gold,x,y+r*.54,4.514,.046,.15,.026);
   for(let j=0;j<3;j++)rod(j===1?red:gold,x,y+r-.026+j*.12,4.22,r*(.75-.18*j),.136,.27);
   oval(gold,x,y+r+.36,4.22,.109,.14,.1);
   garland(x,y-r*.91,4.5,r*.76,y-2.013-r*.91);
  }
 }else{
  const elephant=i===4,skin=elephant?0xe79b68:0x82aec6;
  halo(0,3.49,1.046);
  for(const s of [-1,1]){
   oval(red,s*.42,2.11,4.22,.58,.251,.3,0,0,s*.13);
   oval(skin,s*.55,2.81,4.19,.134,.46,.136,0,0,s*.54);
   oval(skin,s*.79,2.88,4.24,.108,.41,.122,0,0,-s*.15);
   oval(gold,s*.84,3.26,4.24,.144,.145,.122);
   rod(gold,s*.816,3.063,4.24,.136,.056,.145);
   if(s<0||elephant)for(let k=-2;k<=2;k++)oval(k%2?0xff7663:0xffc5b0,s*.84+k*.062,3.462,4.23,.052,.136,.072,0,0,-k*.35);
   if(elephant)oval(skin,s*.45,3.42,4.12,.314,.415,.11,0,0,-s*.33);
  }
  oval(skin,0,2.598,4.2,elephant?.57:.42,.619,.397);
  garland(0,3.047,4.58,.411,.726);
  oval(skin,0,3.453,4.21,elephant?.442:.31,.425,.302);
  for(const s of [-1,1]){
   oval(ink,s*.164,3.5,4.49,.077,.033,.019,0,0,s*.15);
   oval(gold,s*.321,3.254,4.4,.044,.097,.036);
   if(elephant)oval(ivory,s*.227,3.07,4.48,.049,.18,.054,0,0,s*.36);
  }
  if(elephant)for(let n=0;n<14;n++){
   const a=n/13;
   oval(skin,.326*a*a,3.39-.623*Math.sin(a*1.93),4.53+a*.21,.15-.07*a,.14-.062*a,.127);
  }else{
   oval(red,0,3.275,4.5,.091,.022,.028);
   rod(gold,1.029,3.071,4.07,.03,2.264,.03);
   for(const n of [-1,0,1])rod(gold,1.029+n*.13,4.148,4.07,.029,.43,.029,0,0,-n*.43);
  }
  for(let n=0;n<5;n++)rod(n%2?orange:gold,0,3.829+n*.126,4.204,.411-n*.073,.14,.326-.054*n);
  oval(red,0,3.72,4.527,.052,.09,.026);
  for(let j=-3;j<=3;j++)bead(j*.082,3.832,4.548,.044,j%2?ivory:0x2c938f);
  for(let n=-6;n<=6;n++)bead(n*.044,2.71+.006*n*n,4.618,.032,gold);
  oval(0x17867a,0,2.639,4.637,.057,.08,.034);
 }
 const mesh=b.finish();mesh.material.emissive.setHex(0xffffff);mesh.material.emissiveIntensity=.32;
 // Tint ambient fill by each vertex colour, retaining the black carved details.
 mesh.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= diffuseColor.rgb;');};
 return mesh;
}

export function tower(b,i,stone,edge,shadow){
 const {box,rod,orb}=b;
 const z=-3.72;
 if(i===3){
  for(let n=0;n<24;n++){
   const r=5.72-3.14*(n/24)**3,y=.38+n*.76;
   rod(n%4?stone:edge,0,y,z,r,.79,r);
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    box(j%3?stone:edge,r*Math.sin(a),y,z+r*Math.cos(a),r*.275,.756,.625,0,a);
   }
  }
  for(let n=0;n<5;n++)rod(n%2?shadow:edge,0,18.4+n*.35,z,3.22-.34*n,.367,3.22-.34*n);
  orb(gold,0,20.5,z,.89,.99,.89);rod(gold,0,22,z,.062,3,.062);
  box(red,1.17,23.1,z,2.34,.62,.06,0,0,-.17);
 }else{
  for(let n=0;n<10;n++){
   const r=10.35-n*.844,y=.74+n*1.44;
   for(const a of [0,Math.PI/4]){
    box(stone,0,y,z,r,1.46,r,0,a);
    box(edge,0,y+.62,z,r+.42,.224,r+.42,0,a);
   }
  }
  orb(gold,0,15.32,z,.866,1.24,.866);
 }
}
