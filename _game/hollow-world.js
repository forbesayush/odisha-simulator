import {lodgeWorld} from './lodge-world.js';
import {orbit} from './night-camera.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {human} from './stride.js';
import {apparition} from './mohini.js';
import {prop} from './odisha-models.js';
import {placeFreeProp,makeHandheldTorch} from './free-props.js';
import {center as X,tunnels,tunnelAt,tasks,logs,barricades,sighting,clamp} from './hollow-route.js';

const tau=Math.PI*2;
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
function strip(a,b,cross,material){
 const v=[],uv=[],idx=[],count=cross.length;
 for(let j=0;j<=b-a;j++){
  for(let k=0;k<count;k++){
   const [x,y,u]=cross[k],i=v.length/3;
   v.push(X(a+j)+x,y,-a-j);uv.push(u,j/5);
   if(j&&k)idx.push(i-count-1,i-count,i,i-count-1,i,i-1);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 return new T.Mesh(g,material);
}
const lampMap=()=>paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,1,64,64,64);
 for(const [t,k] of [[0,1],[.16,.46],[.48,.12],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+k+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
});
export function hollowWorld(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.065,105);
 const bg=new T.Color(0x355268),black=new T.Color(0x0c171d),mist=new T.Color();
 scene.background=mist;scene.fog=new T.FogExp2(bg,.029);
 const hemi=new T.HemisphereLight(0xaeccfa,0x544647,1.05),moon=new T.DirectionalLight(0x8ad5ff,2.1);
 moon.position.set(7,12,-14);scene.add(hemi,moon);
 const fire=new T.PointLight(0xff782f,29,9),torch=new T.SpotLight(0xffdfa7,92,32,.55,.62,1.5);
 const rim=new T.PointLight(0x89c4ff,9,6),haunt=new T.PointLight(0xff2821,22,7);
 scene.add(fire,torch,torch.target,rim,haunt);
 const texture=new T.TextureLoader(),loader=new GLTFLoader(),halo=lampMap();
 function surface(name,color){
  const map=texture.load('./assets/surfaces/'+name+'_diff_1k.jpg');
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({color,map,roughness:.83,side:T.DoubleSide});
 }
 const road=surface('coast_sand_05',0x817368),dirt=surface('aerial_grass_rock',0x668668),paving=surface('asphalt_02',0x847e78);
 const solid=(color,lit=false)=>lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.85});
 const iron=solid(0x252323),rust=solid(0x6e4030),gold=solid(0xff9a47,true),yellow=solid(0xe49a54),chalk=solid(0xffdea0,true),coal=solid(0x170f12);
 const boxGeo=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,7),dummy=new T.Object3D();
 let seed=7953;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const chunks=[],locations=[],batch=new Map();
 function add(parent,geo,mat,x,y,z,w,h,d,rot=0,lean=0){
  const key=geo.id+'-'+mat.id;
  if(!batch.has(key))batch.set(key,{geo,mat,items:[]});
  dummy.position.set(x,y,z);dummy.rotation.set(0,rot,lean);dummy.scale.set(w,h,d);dummy.updateMatrix();batch.get(key).items.push(dummy.matrix.clone());
 }
 function flush(group){
  for(const {geo,mat,items} of batch.values()){
   const m=new T.InstancedMesh(geo,mat,items.length);items.forEach((mx,i)=>m.setMatrixAt(i,mx));group.add(m);
  }batch.clear();
 }
 function glow(parent,x,y,z,size,c=0xff832b){
  const m=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending}));
  m.position.set(x,y,z);m.scale.set(size,size,1);parent.add(m);return m;
 }
 const wallMap=paint(512,512,c=>{
  c.fillStyle='#16171a';c.fillRect(0,0,512,512);
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
   const v=50+rand()*42;c.fillStyle='rgb('+v+','+v+','+(v*.94)+')';
   c.fillRect(j*64+32*(i%2),i*32,62,30);
  }
  for(let i=0;i<36000;i++){c.fillStyle=rand()<.6?'#11141928':'#b4b8a91c';c.fillRect(rand()*512,rand()*512,2,1+rand()*8);}
  for(let i=0;i<90;i++){c.fillStyle='#00131118';c.fillRect(rand()*512,rand()*512,rand()*17,rand()*275);}
 });
 const brick=new T.MeshStandardMaterial({map:wallMap,side:T.DoubleSide});
 const arch=[[-4.6,-.1,0],...Array.from({length:19},(_,i)=>[-4.6*Math.cos(i*Math.PI/18),2.3+3.4*Math.sin(i*Math.PI/18),.46+2.6*i/18]),[4.6,-.1,3.52]];
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(arch.map(([x,y])=>new T.Vector3(x*.97,y-.08,0))),36,.16,6,false);
 const grass=solid(0x40552e),reed=solid(0x516342),stem=solid(0x263923),bark=solid(0x291e1b);
 const blade=new T.ConeGeometry(.09,1,3);
 const water=new T.MeshStandardMaterial({color:0x184351,roughness:.17,metalness:.28,transparent:true,opacity:.72,side:T.DoubleSide});
 const trees=[[],[],[]];
 const teak=solid(0x744837),tar=solid(0x1a2425),enamel=solid(0x186661),red=solid(0xbe3222),bone=solid(0xedc889);
 const ocean=new T.MeshStandardMaterial({color:0x174758,roughness:.23,metalness:.41,side:T.DoubleSide});
 const hull=new T.CylinderGeometry(.56,.32,1,18),ring=new T.TorusGeometry(.45,.07,8,26);
 function board(g,d,place,sub,side){
  const face=paint(768,270,(ctx,w,h)=>{
   ctx.fillStyle='#112622';ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#ceb58d';ctx.lineWidth=6;ctx.strokeRect(10,10,w-20,h-20);
   ctx.font='bold 40px sans-serif';ctx.fillStyle='#ff9c64';ctx.fillText('PURI   /   '+d+' M',40,66);
   ctx.fillStyle='#ffeec7';ctx.font='bold 60px sans-serif';ctx.fillText(place,40,148,w-80);
   ctx.font='32px sans-serif';ctx.fillText(sub,40,218,w-80);
   for(let i=0;i<2250;i++){ctx.fillStyle=i%2?'#00000022':'#dfb0871a';ctx.fillRect(rand()*w,rand()*h,rand()*10,rand()*6);}
  });
  const m=new T.Mesh(new T.PlaneGeometry(3.7,1.3),new T.MeshBasicMaterial({map:face,side:T.DoubleSide}));
  m.position.set(X(d)+side*5.45,1.93,-d);m.rotation.y=-side*.35;g.add(m);
  for(const s of [-1,1])add(g,boxGeo,teak,m.position.x+s*1.18,1.24,-d+side*s*.42-.08,.12,2.5,.12);
 }
 function boat(g,x,d,side){
  const z=-d;
  add(g,hull,tar,x,.2,z,2.7,1.18,6.6);
  add(g,hull,red,x,.74,z,2.74,.16,6.67);
  add(g,hull,teak,x,.83,z,2.36,.06,6.05);
  for(let j=-1;j<=1;j++)add(g,boxGeo,teak,x,1,z+j*1.2,2.68,.15,.31);
  add(g,cyl,bark,x,1.86,z-.72,.079,4.4,.079);
  add(g,boxGeo,red,x+side*.54,3.62,z-.72,1.09,.5,.035);
  add(g,ring,bone,x-side,1.36,z+.11,1,1,1);
  glow(g,x,2.44,z,2.3);
 }
 function tower(g,x,d){
  for(const a of [-1,1])for(const b of [-1,1]){
   add(g,boxGeo,bark,x+1.53*a,4,-d+1.53*b,.22,8,.22);
   add(g,boxGeo,teak,x,3,-d+b*1.53,.15,6.48,.15,0,a*.51);
  }
  add(g,boxGeo,teak,x,6,-d,4.3,.35,4.3);
  add(g,boxGeo,tar,x,7.34,-d,3.12,2.5,3.12);
  for(let i=-1;i<=1;i++)add(g,boxGeo,gold,x+i,7.5,-d+1.57,.85,1.17,.06);
  add(g,boxGeo,enamel,x,8.7,-d,4.9,.28,4.9);
  add(g,cyl,iron,x,9.4,-d,.07,3.6,.07);
  add(g,cyl,gold,x,11.35,-d,.16,.31,.16);
  for(let i=0;i<16;i++)add(g,boxGeo,iron,x,.43+i*.36,-d+2.1,.98,.072,.21);
  for(const a of [-1,1])add(g,boxGeo,iron,x+a*.5,3,-d+2.1,.07,6.3,.1);
  glow(g,x,11.38,-d,5,0xff3121);
 }
 const signs=[[14,'NUANAI','Fishing village   /   East bank',-1],[325,'BALUKHAND','Forest boundary   /   Keep left',1],[648,'TIDAL BRIDGE','Loose planks   /   Walk softly',-1],[1166,'REST HOUSE','Closed after cyclone   /   89.5 FM',1],[1418,'SLUICE  03','High water   /   Keep quiet',-1],[1812,'WATCH POST','No entry after dusk',1],[2160,'TEMPLE ROAD','Sanctuary   /   240 m',-1]];

 for(let a=-50;a<2450;a+=50){
  const g=new T.Group();chunks.push({g,d:a+25});scene.add(g);
  const b=a+50,block=(...args)=>add(g,boxGeo,...args);
  const bridge=a>=650&&a<900;
  if(bridge||a>=0&&a<200)g.add(strip(a,b,[[-52,-.19,0],[52,-.19,10]],ocean));
  if(!bridge&&!(a>=0&&a<200))g.add(strip(a,b,[[-36,-.15,0],[-4,0,6],[-3.4,-.09,6.12],[3.4,-.09,7.42],[4,0,7.54],[36,-.15,14]],dirt));
  if(!bridge)g.add(strip(a,b,[[-3.85,.01,0],[-2.9,.025,.19],[2.9,.025,1.35],[3.85,.01,1.55]],tunnelAt(a+25)>=0?paving:road));
  for(const [d,name,sub,side] of signs)if(d>=a&&d<b)board(g,d,name,sub,side);
  if(a>=0&&a<200)boat(g,X(a+17)+6.65,a+17,1);
  if(a===650||a===800)boat(g,X(a+30)-7.82,a+30,-1);
  if(a===300||a===1950||a===2000)tower(g,X(a+39)+(a===2000?7:-8),a+39);
  if(a>=0&&a<200)g.add(strip(a,b,[[-35,-.03,0],[-4,-.03,5],[4,-.06,7],[4.75,-.3,8]],road));
  for(const [lo,hi] of tunnels){
   const s=Math.max(lo,a),end=Math.min(b,hi);if(end<=s)continue;
   g.add(strip(s,end,arch,brick));
   if(lo===1440)g.add(strip(s,end,[[-4,.13,0],[4,.13,1]],water));
  }
  for(let i=a;i<b;i++){
   const x=X(i),tun=tunnelAt(i),turn=-Math.atan(X(i+1)-x);
   if(bridge){
    for(let j=0;j<3;j++)block(j%2?teak:bark,X(i+j/3),-.073,-i-j/3,7.91,.18,.326);
    for(const s of [-1,1]){
     const edge=x+3.84*s;
     if(i%4===0)block(teak,edge,.29,-i,.23,2.52,.23);
     for(const y of [.62,1.12])block(bone,edge,y,-i,.054,.058,1.09,turn);
     if(i%20===0){block(gold,edge,1.64,-i,.18,.23,.18);glow(g,edge,1.65,-i,2);}
    }
    continue;
   }
   if(tun>=0){
    if(!(i%5))add(g,rib,iron,x,0,-i,1,1,1);
    if(!(i%15)){
     block(iron,x,5.16,-i,.82,.28,.84);block(gold,x,4.98,-i,.63,.1,.65);
     glow(g,x,4.82,-i,3.6,tun?0x9eefff:0xff7138);
    }
    for(const sign of [-1,1]){
     block(rust,x+sign*4.1,1.4,-i,.16,.16,1.15,turn);
    }
    if(i%7===0)block(iron,x,.03,-i,7.65,.025,.12);
   }else{
    for(const sign of [-1,1]){
     if(i>=0&&i<200&&sign>0)continue;
     const jungle=i>200&&i<2240&&!(i>1140&&i<1270)&&!(i>1960&&i<2100);
     if(i%2===0){
      const k=Math.floor(rand()*3),tx=x+sign*(jungle?7.8+rand()*8:11+rand()*11);
      trees[k].push({g,x:tx,z:-i,h:7+rand()*8,angle:rand()*tau});
     }
     if(jungle&&i%3===0){
      const xx=x+sign*(4.8+rand()*2);
      for(let n=0;n<6;n++){
       const h=6+rand()*8;
       add(g,cyl,n%2?reed:stem,xx+rand(),h*.5,-i+rand(),.075,h,.075,0,(rand()-.4)*.28);
      }
     }
     for(let n=0;n<13;n++){
      const h=.28+rand()*.87;
      add(g,blade,n%3?grass:reed,x+sign*(3.8+rand()*2.7),h*.36,-i+rand(),1,h,1,rand()*tau,rand()-.5);
     }
    }
    if(i%(i>200&&i<2200?65:28)===0){
     const px=x+(i%56?-3.89:3.89);
     block(bark,px,1.55,-i,.12,3.1,.12);
     block(iron,px,2.75,-i,.48,.1,.48);block(gold,px,2.46,-i,.24,.44,.24);
     glow(g,px,2.47,-i,2.2);
    }
   }
  }
  for(const {d,side} of barricades)if(d>=a&&d<b){
   const x=X(d)+side*1.85;
   for(const off of [-1.72,1.72])block(iron,x+off,.78,-d,.19,1.56,.42);
   block(rust,x,.81,-d,4.74,1.02,.38);
   for(let j=-4;j<=4;j++)block(j===-side*4?chalk:yellow,x+j*.49,.85,-d+.212,.19,.78,.05,0,side*.42);
   glow(g,x-side*2,1.58,-d,1.1);
  }
  flush(g);
 }
 for(const [k,name] of ['Willow_3','CommonTree_3','PalmTree_1'].entries()){
  loader.load('./assets/nature/'+name+'.glb',({scene:tree})=>{
   tree.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(tree),c=bounds.getCenter(new T.Vector3()),height=bounds.max.y-bounds.min.y;
   tree.traverse(o=>{
    if(!o.isMesh)return;
    for(const {g} of chunks){
     const list=trees[k].filter(v=>v.g===g);if(!list.length)continue;
     const m=new T.InstancedMesh(o.geometry,o.material,list.length);
     list.forEach(({x,z,h,angle},i)=>{
      dummy.position.set(x,-.22,z);dummy.rotation.set(0,angle,0);dummy.scale.setScalar(h/height);dummy.updateMatrix();
      m.setMatrixAt(i,dummy.matrix.clone().multiply(new T.Matrix4().makeTranslation(-c.x,-bounds.min.y,-c.z)).multiply(o.matrixWorld));
     });g.add(m);
    }
   });
  });
 }

 for(const [name,d,side,size] of [['heritage',33,-12,10],['hut',79,-8,7],['hut',158,-8,7],['broken-gate',301,10,8],['village-pump',463,-5,2],['hut',922,8,7],['villa',1209,12,12],['ambassador',1184,-7,4.45],['heritage',1243,-10,10],['broken-gate',1399,10,8],['village-pump',1582,-4.1,1.6],['hut',1740,9,7],['heritage',2080,11,10],['broken-gate',2204,-10,8],['courtyard',2353,-13,13],['mandapa',2421,0,32]]){
  const parent=chunks.find(c=>d>=c.d-25&&d<c.d+25).g;
  prop(parent,name,X(d)+side,0,-d,side?-Math.sign(side)*1.16:0,size).catch(console.warn);
 }
 // Bundled CC0 coastal hamlet, shrine, and watch-post dressing (off the playable road).
 for(const [file,d,side,height,rotY] of [
  ['campfire_pit.glb',24,-5.4,.62,.2],
  ['campfire_fishing_stand.glb',26,-6.2,1.5,.5],
  ['barrel.glb',38,-5.2,.86,.1],
  ['bucket.glb',39.2,-4.8,.4,-.3],
  ['campfire_pit.glb',84,-5.3,.6,.9],
  ['barrel.glb',152,-5.2,.84,1.2],
  ['altar_stone.glb',455,5.3,1.25,-.3],
  ['candle_multiple.glb',455,5.3,.32,0],
  ['bench_damaged.glb',642,-5.1,.78,1.57],
  ['bench_damaged.glb',1175,5.3,.78,-1.57],
  ['barrel.glb',1189,-5.3,.85,.4],
  ['altar_stone.glb',1982,-5.4,1.25,.4],
  ['candle_multiple.glb',1982,-5.4,.32,.2],
  ['candle_multiple.glb',2388,-5.2,.44,0],
  ['candle_multiple.glb',2388,5.2,.44,.8],
  ['chest.glb',35,-5.3,.62,.35],
  ['candle_triple.glb',646,-4.95,.34,.1],
  ['candle_triple.glb',2394,-4.95,.42,-.2],
  ['candle_triple.glb',2394,4.95,.42,.2],
  ['well.glb',48,-6.6,3.1,.3],
  ['water_tower.glb',1158,10.2,9.2,-.2],
  ['arch_round.glb',308,5.8,4.6,.35],
  ['arch_round.glb',2218,-5.8,4.8,-.2],
  ['column_round_short.glb',2382,-5.6,2.8,.1],
  ['column_round_short.glb',2382,5.6,2.8,-.1],
  ['cart.glb',1182,5.7,1.4,-.7],
  ['bricks.glb',304,6.4,.9,.3],
  ['bricks.glb',1402,6.2,.85,1.1],
  ['bricks.glb',2208,-6.3,.9,-.4],
  ['detail_barrier_strong_damaged.glb',654,4.9,1.05,.25],
  ['detail_barrier_strong_damaged.glb',1414,4.9,1.05,-.2],
  ['fence_fortified.glb',1806,-5.8,1.5,.2],
 ]){
  const parent=chunks.find(c=>d>=c.d-25&&d<c.d+25).g;
  const y=file==='candle_multiple.glb'&&d!==2388?1.25:0;
  placeFreeProp(parent,file,{x:X(d)+side,y,z:-d,height,rotY});
 }
 for(const [d,x] of tasks){
  const g=new T.Group();scene.add(g);g.position.set(X(d)+x,.18,-d-.98);
  const post=new T.Mesh(boxGeo,iron);post.scale.set(.65,.83,.65);post.position.y=.37;g.add(post);
  const light=new T.Mesh(new T.SphereGeometry(.047,8,6),chalk);light.position.y=1.83;g.add(light);
  glow(g,0,1.12,0,2.4);locations.push({g,light});
 }
 // Flared brass lip, crown, engraved bands and a suspension ring.
 const brass=new T.MeshStandardMaterial({color:0xe9ab44,metalness:.52,roughness:.34,emissive:0x371603,side:T.DoubleSide});
 const bell=new T.LatheGeometry([[.21,0],[.23,.01],[.23,.03],[.185,.055],[.155,.11],[.12,.24],[.115,.3],[.096,.34],[.034,.36],[0,.36]].map(a=>new T.Vector2(...a)),32);
 for(const i of [1,5,6]){
  for(const sign of i===6?[-1,1]:[0]){
   const m=new T.Mesh(bell,brass);m.position.set(sign*.14,.84,0);m.scale.setScalar(i===6?.58:1.22);
   for(const [r,y] of [[.19,.05],[.124,.234],[.12,.257],[.05,.409]]){
    const ring=new T.Mesh(new T.TorusGeometry(r,.009,7,28),brass);
    if(y<.4)ring.rotation.x=Math.PI/2;
    ring.position.y=y;m.add(ring);
   }
   locations[i].g.add(m);
  }
 }
 for(const [k,name] of ['brass_diya_lantern','thali'].entries()){
  loader.load('./assets/lanes/'+name+'.glb',({scene:m})=>{
   const b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());
   m.position.sub(c);m.position.y+=size.y/2;
   locations.forEach(({g},i)=>{
    if([0,-1,1,-1,-1,-1,-1][i]!==k)return;
    const group=new T.Group();group.add(m.clone());group.scale.setScalar(.61/Math.max(size.x,size.y,size.z));group.position.y=.82;g.add(group);
   });
  });
 }
 const deadfall=new T.Group();scene.add(deadfall);
 const wood=new T.MeshStandardMaterial({color:0x653927,roughness:1});
 const scar=new T.MeshBasicMaterial({color:0xffbf70});
 for(const d of logs){
  const root=new T.Group();deadfall.add(root);root.position.set(X(d),0,-d);
  const trunk=new T.Mesh(new T.CylinderGeometry(.21,.27,8.2,10),wood);
  trunk.position.y=.27;trunk.rotation.z=Math.PI/2;root.add(trunk);
  for(let i=-3;i<=3;i++){
   const strip=new T.Mesh(new T.CylinderGeometry(.273,.273,.074,10),scar);
   strip.position.set(i,.27,0);strip.rotation.z=Math.PI/2;root.add(strip);
   const twig=new T.Mesh(new T.CylinderGeometry(.03,.083,.36,5),wood);
   twig.position.set(i+.22,.48,0);twig.rotation.z=i%2?.88:-.88;root.add(twig);
  }
 }
 // Rusted six-spoke sluice wheel. Each press turns it another third.
 const valve=new T.Group(),valvePaint=new T.MeshStandardMaterial({color:0xa72e15,roughness:.62,metalness:.25});
 locations[4].g.add(valve);valve.position.set(0,1.1,.31);
 valve.add(new T.Mesh(new T.TorusGeometry(.34,.035,10,30),valvePaint));
 for(let i=0;i<3;i++){
  const spoke=new T.Mesh(boxGeo,iron);spoke.scale.set(.04,.68,.04);spoke.rotation.z=i*Math.PI/3;valve.add(spoke);
 }
 const grip=new T.Mesh(boxGeo,brass);grip.scale.set(.07,.07,.23);grip.position.set(.32,0,.1);valve.add(grip);
 const radio=new T.Group();
 locations[3].g.add(radio);radio.position.set(0,1.07,0);
 function part(geo,mat,x,y,z,s){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(...s);radio.add(m);return m;
 }
 part(boxGeo,teak,0,0,0,[.88,.51,.34]);
 part(boxGeo,tar,0,0,.182,[.8,.42,.04]);
 part(boxGeo,gold,.19,.083,.209,[.33,.083,.025]);
 for(let i=0;i<11;i++)part(boxGeo,bone,-.35+i*.031,0,.219,[.011,.32,.02]);
 for(let x of [.10,.28])part(cyl,iron,x,-.09,.239,[.066,.09,.066]).rotation.x=Math.PI/2;
 part(cyl,iron,-.39,.54,0,[.008,.76,.008]).rotation.z=.28;
 const bars=new T.Group();scene.add(bars);
 for(let i=-6;i<=6;i++){
  const rail=new T.Mesh(boxGeo,iron);rail.scale.set(.12,5.7,.16);rail.position.set(i*.66,2.85,0);bars.add(rail);
 }
 const pool=new T.Mesh(new T.PlaneGeometry(2.4,1.5),new T.MeshBasicMaterial({color:0x02020a,map:halo,transparent:true,depthWrite:false,opacity:.91}));pool.rotation.x=-Math.PI/2;scene.add(pool);
 const player=new T.Group();scene.add(player);
 const handheld=makeHandheldTorch();
 handheld.group.position.set(-.34,.96,.24);
 handheld.group.rotation.x=-.26;
 player.add(handheld.group);
 let lodge;
 const cast={},ghosts=[];
 for(const id of ['mousa','mousi'])human(id).then(o=>{if(o){cast[id]=o;player.add(o.model);}});
 // Report readiness only once the rig is attached to this scene.
 for(const [j,name] of ['mohini','vimla'].entries()){
  const state=document.documentElement.dataset;
  state[name]='loading';
  apparition(!!j).then(o=>{
   o.root.visible=false;ghosts[j]=o;scene.add(o.root);
   state[name]='ready';
  }).catch(error=>{state[name]='failed';console.warn(name+' missing',error);});
 }
 const motes=new T.BufferGeometry(),cloud=new Float32Array(1800);
 for(let i=0;i<cloud.length;i++)cloud[i]=(rand()-.5)*26;
 motes.setAttribute('position',new T.BufferAttribute(cloud,3));
 const ash=new T.Points(motes,new T.PointsMaterial({size:.038,color:0xffcc84,transparent:true,opacity:.7}));
 scene.add(ash);
 const estuary=new T.Color(0x426775),rustSky=new T.Color(0x583c32),pine=new T.Color(0x193734);
 const blu=new T.Color(0x264557),amber=new T.Color(0xc47947),eye=new T.Vector3();
 return (renderer,p,hero,mode,quiet)=>{
  if(p.lodge){
   const q=p.lodge;
   for(const [id,o] of Object.entries(cast)){
    o.model.visible=id===hero;
    if(id===hero)o.pose(q.phase,Math.min(1,q.speed/4),q.speed>4?1:0,false,'',0,0,q.t);
   }
   lodge??=lodgeWorld();
   return lodge(renderer,q,p.lens,player,ghosts[0],quiet);
  }
  if(player.parent!==scene)scene.add(player);
  if(ghosts[0]&&ghosts[0].root.parent!==scene)scene.add(ghosts[0].root);
  const {d,x,t,step}=p,c=X(d)+x,menu=mode==='intro',caught=mode==='caught',end=mode==='won',rear=p.look&&mode==='run';
  const inside=tunnelAt(d)>=0;
  const dawn=clamp((d-2240)/160,0,1);
  for(const q of chunks)q.g.visible=Math.abs(q.d-d)<122;
  const night=d>=650&&d<=900?estuary:d>1140&&d<1290?rustSky:d>=1800&&d<2240?pine:bg;
  mist.copy(inside?black:night).lerp(amber,dawn*.82);
  scene.fog.color.copy(mist);scene.fog.density=inside?.047:.034;
  hemi.intensity=inside?.62:1.17+dawn;
  moon.intensity=inside?.18:2.65+dawn;
  const flicker=quiet?1:1+.042*Math.sin(t*18)+.032*Math.cos(t*41);
  torch.position.set(c+.24,1.34,-d+.1);torch.target.position.set(X(d+8)+x*.42,.25,-d-8);torch.intensity=p.lantern?(p.flash>0?245:116)*flicker:0;
  valve.rotation.z+=(-p.action*2.094-valve.rotation.z)*.18;
  rim.position.set(c-.7,2.6,-d+1.6);rim.intensity=p.lantern?8:3;
  const [target,side]=tasks[step];
  for(const [i,o] of locations.entries()){
   o.g.visible=i===step&&Math.abs(d-target)<80;
   o.light.position.y=1.83+(quiet?0:.09*Math.sin(t*2));
  }
  const sign=rear?-1:1;
  deadfall.visible=p.jungle;
  if(p.jungle)deadfall.children.forEach((v,i)=>v.visible=Math.abs(d-logs[i])<70);
  bars.visible=!p.jungle&&(step===2||step===4)&&Math.abs(d-target)<65;
  if(bars.visible)bars.position.set(X(target+3),0,-target-3);
  if(target-d<16)fire.position.set(X(target)+side,1.76,-target+.25);
  else if(inside)fire.position.set(X(d+6),4,-d-6);
  else fire.position.set(c+.7,1.44,-d-.41);
  fire.color.set(step===4&&inside?0x79e4eb:0xff7a2b);
  fire.intensity=flicker*(target-d<16?28:inside?34:p.lantern?4:0);
  player.position.set(c,.045+p.height,-d);player.rotation.y=Math.PI+p.face;
  player.visible=!menu&&!caught;
  handheld.update(t,p.lantern&&!menu&&!caught,p.flash>0?1:0);
  for(const [id,o] of Object.entries(cast)){
   o.model.visible=id===hero;
   if(id===hero)o.pose(p.phase,Math.min(1,p.speed/4),p.speed>5?1:0,false,'',0,0,t);
  }
  pool.visible=player.visible;pool.position.set(c,tunnelAt(d)===1?.14:.061,-d);
  const encounter=mode==='radio'?d+4.3:p.chase>=0?null:sighting(d);
  const visible=menu||caught||p.chase>=0||!!encounter;
  const ghost=ghosts[menu||step%2===0?0:1]||ghosts[0];
  ghosts.forEach(o=>o.root.visible=false);haunt.intensity=0;
  if(ghost&&visible){
   const gd=menu?3:caught?d+1.8:encounter||d-p.gap;
   const gx=menu?X(gd)+1.09:caught?c:encounter?X(gd)+(mode==='radio'?1.35:-.93):X(gd)+p.foeX;
   const r=ghost.root;r.visible=true;r.position.set(gx,.035,-gd);r.rotation.y=menu||caught||encounter?0:Math.PI;
   ghost.pose(t,caught?1:menu?.12:p.stun?0:.8,quiet?0:.24*Math.sin(t*.91),quiet);
   haunt.position.set(gx-.5,1.15,-gd+(rear?-1.1:.88));haunt.intensity=menu?4.6:caught?10:19*flicker;
  }
  camera.aspect=innerWidth/innerHeight;
  const portrait=camera.aspect<1;
  camera.fov=menu?46:caught?52:(portrait?68:59)+(quiet?0:Math.min(6,p.speed*.7));
  if(menu){
   const off=portrait?.95:.18;
   camera.position.set(X(3)+off,1.41,-.75);
   camera.lookAt(X(3)+off,portrait?1.51:1.1,-3);
   torch.intensity=0;fire.intensity=0;rim.position.set(X(3)+1.3,2.6,-2.1);rim.intensity=2.2;
  }else if(mode==='radio'){
   camera.position.set(X(1200)+3,1.51,-1199.48);
   camera.lookAt(X(1200)+1.97,1.41,-1202.64);
   player.visible=false;pool.visible=false;torch.intensity=0;
  }else if(caught){
   camera.position.set(c,1.54,-d-.65);camera.lookAt(c,1.63,-d-1.8);
  }else{
   const back=rear?2.75:Math.min(portrait?3.85:3.36,p.chase<0?4:Math.max(1.95,p.gap-.83));
   const heading=Math.atan2(X(d-2)-X(d+2),4)+(rear?Math.PI:0);
   const boom=orbit(camera,c,-d,p.lens,back,portrait?.27:.5,
    (u,v)=>Math.abs(u-X(-v))>(tunnelAt(-v)>=0?3.89:5.4),quiet?0:p.height*.48,heading);
   if(boom<.74){player.visible=false;pool.visible=false;}
  }
  ash.position.set(c,1+(t*.34)%1,-d-4);
  camera.updateProjectionMatrix();renderer.render(scene,camera);
 };
}
