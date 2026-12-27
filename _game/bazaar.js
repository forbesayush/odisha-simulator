import {prop} from './odisha-models.js';
import {placeFreeProp} from './free-props.js';
import * as T from 'three';
import {point,yawAt,blenderAsset,label} from './world.js';
import {human} from './stride.js';
import {tr} from './stories.js';

const sites=[
 ['provisions',.996,'lata','Lata',tr('Lata’s Kitchen','लता की रसोई','ଲତାଙ୍କ ରୋଷେଇଘର'),
 tr('The dalma is still hot. Have you eaten? I’m packing lunch for the garage, too.','दालमा गरम है। खाना खाया? गैरेज का टिफिन भी तैयार है।','ଡାଲମା ଗରମ ଅଛି। ଖାଇଛ? ଗ୍ୟାରେଜ ପାଇଁ ବି ଟିଫିନ୍ ତିଆରି।')],
 ['homestead',.001,'rina','Rina',tr('Rina’s House','रीना का घर','ରିନାଙ୍କ ଘର'),
 tr('Come in. The room is yours until dawn. Need a way to earn some money?','आओ। सुबह तक यहाँ आराम करो। कुछ पैसे कमाने हैं?','ଆସ। ସକାଳ ଯାଏ ଏଠି ବିଶ୍ରାମ କର। କିଛି ଟଙ୍କା ରୋଜଗାର କରିବ?')],
 ['workshop',.006,'saroj','Saroj',tr('Coast Garage','कोस्ट गैरेज','କୋଷ୍ଟ ଗ୍ୟାରେଜ'),
 tr('Namaskar! I can fix your ride here. Which one needs work?','नमस्कार! किस गाड़ी की मरम्मत करूँ?','ନମସ୍କାର! କେଉଁ ଗାଡ଼ି ସଜାଡ଼ିବି?')]
];
export const words={
 money:tr('Wallet','बटुआ','ବଟୁଆ'), condition:tr('Condition','स्थिति','ଅବସ୍ଥା'),
 district:tr('Bhubaneswar · Market Lane','भुवनेश्वर · बाज़ार गली','ଭୁବନେଶ୍ୱର · ବଜାର ଗଳି'),
 visit:tr('Visit','जाएँ','ଯାଆନ୍ତୁ'), talk:tr('E · Talk to','E · बात करें','E · କଥା ହୁଅନ୍ତୁ'),
 drop:tr('Deliver lunch to Saroj at Coast Garage','कोस्ट गैरेज में सरोज का टिफिन पहुँचाएँ','କୋଷ୍ଟ ଗ୍ୟାରେଜରେ ସରୋଜଙ୍କ ଟିଫିନ୍ ଦିଅନ୍ତୁ'),
 rain:tr('Monsoon shower · Wet roads','बारिश · गीली सड़क','ବର୍ଷା · ଓଦା ରାସ୍ତା'),
 crash:tr('Impact · Visit Coast Garage for repairs','टक्कर · कोस्ट गैरेज में मरम्मत कराएँ','ଧକ୍କା · କୋଷ୍ଟ ଗ୍ୟାରେଜରେ ସଜାଡ଼ନ୍ତୁ'),
 walkIn:tr('Stop and walk inside','रुककर पैदल अंदर जाएँ','ଅଟକି ଚାଲିକି ଭିତରକୁ ଯାଆନ୍ତୁ')
};
const types=['car','bike','scooter'];
const integer=(value,fallback,cap)=>Number.isSafeInteger(value)?Math.max(0,Math.min(value,cap)):fallback;
export function wallet(data){
 return {cash:integer(data?.cash,250,999999),parcel:data?.parcel===true,
  damage:Object.fromEntries(types.map(k=>[k,integer(data?.damage?.[k],0,100)]))};
}
export function buy(account,stock,key,cost){
 if(account.cash<cost||stock[key]>=9)return false;
 account.cash-=cost;stock[key]++;return true;
}
export function repair(account,key){
 const price=2*account.damage[key];
 if(!price||account.cash<price)return false;
 account.cash-=price;account.damage[key]=0;return true;
}
export function makeBazaar(scene,{account,stock,translate:t,ui,visit,save,rest,obstacles}){
 const dialog=document.getElementById('trade'),roof=blenderAsset('tiled-roof');
 const addresses=document.getElementById('addresses');
 const buildings=sites.map(([key,at,person,name,title,greeting],i)=>{
  const root=new T.Group(),angle=yawAt(at)-Math.PI/2;
  root.position.copy(point(at,-17.7));root.rotation.y=angle;scene.add(root);
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const world=(x,z)=>new T.Vector3(root.position.x+cos*x+sin*z,0,root.position.z+cos*z-sin*x);
  const local=(x,z)=>{
   const a=x-root.position.x,b=z-root.position.z;
   return {x:a*cos-b*sin,z:a*sin+b*cos};
  };
  // Reserve the footprint for foliage generation. The walkable doorway
  // and the individual walls have their own collision test below.
  obstacles.push({...root.position,r:5.8,interior:true});
  const sign=label(title.en.toUpperCase(),5.8,.59);
  sign.position.set(0,3.64,4.29);root.add(sign);
  let cap,exterior,interior;
  if(key==='homestead')prop(root,'villa',0,-.04,0,0,9.5).then(o=>{exterior=o;}).catch(console.warn);
  blenderAsset(key).then(m=>{
   if(m){interior=m;root.add(m);root.userData.loaded=true;return;}
   for(const [x,z,w,d] of [[0,-4,9,.22],[4.5,0,.2,8],[-4.5,0,.2,8],[3.1,4,2.8,.2],[-3.1,4,2.8,.2]]){
    const part=new T.Mesh(new T.BoxGeometry(w,3.6,d),new T.MeshStandardMaterial({color:0xd39660}));
    part.position.set(x,1.8,z);root.add(part);
   }
  });
  roof.then(m=>{if(m){cap=m.clone();root.add(cap);}});
  human(person).then(figure=>{
   if(!figure)return;
   const host=new T.Group();host.position.set(0,.066,i===1?-2.4:-2.63);
   host.add(figure.model);figure.pose(.35,.2);root.add(host);
   root.userData.host=true;
  });
  // Bundled CC0 props from Kenney, KayKit & Poly Haven (build-time fetch, silent fallback if absent).
  if(i===0){
   placeFreeProp(root,'cash_register.glb',{x:1.45,y:.92,z:-1.15,height:.42,rotY:0});
   placeFreeProp(root,'dishrack_plates.glb',{x:-1.5,y:.92,z:-1.2,height:.38,rotY:.15});
   placeFreeProp(root,'display_fruit.glb',{x:2.55,y:0,z:4.65,height:1.05,rotY:-.35});
   placeFreeProp(root,'shopping_basket.glb',{x:1.85,y:0,z:4.95,height:.34,rotY:.5});
   placeFreeProp(root,'crate_onions.glb',{x:-2.75,y:0,z:4.75,height:.46,rotY:.2});
   placeFreeProp(root,'crate_tomatoes.glb',{x:-3.45,y:0,z:4.85,height:.46,rotY:-.15});
   placeFreeProp(root,'crate_potatoes.glb',{x:-3.1,y:0,z:5.45,height:.44,rotY:.4});
   placeFreeProp(root,'chair_stool.glb',{x:2.25,y:0,z:5.55,height:.54,rotY:0});
   placeFreeProp(root,'chair_stool.glb',{x:2.95,y:0,z:5.55,height:.54,rotY:.4});
   placeFreeProp(root,'lantern_01.glb',{x:-2.05,y:0,z:4.45,height:.52,rotY:.2});
   placeFreeProp(root,'detail_awning_wide.glb',{x:0,y:2.85,z:4.58,height:.75,rotY:0});
   placeFreeProp(root,'street_lamp_01.glb',{x:-4.6,y:0,z:4.7,height:3.8,rotY:0});
   placeFreeProp(root,'painted_wooden_bench.glb',{x:3.85,y:0,z:5.3,height:.84,rotY:0});
   placeFreeProp(root,'building_b.glb',{x:-13.2,y:0,z:-8.5,height:9.2,rotY:0});
   placeFreeProp(root,'building_g.glb',{x:13.8,y:0,z:-9.2,height:11.6,rotY:-Math.PI/2});
   placeFreeProp(root,'detail_parasol_a.glb',{x:-4.2,y:0,z:5.8,height:2.7,rotY:.2});
   placeFreeProp(root,'female_standing.glb',{x:2.6,y:0,z:6.1,height:1.66,rotY:-.3});
  }else if(i===1){
   placeFreeProp(root,'cabinet_medium.glb',{x:3.3,y:0,z:-2.8,height:1.35,rotY:-Math.PI/2});
   placeFreeProp(root,'book_set.glb',{x:3.3,y:1.35,z:-2.8,height:.22,rotY:.25});
   placeFreeProp(root,'bookcase_open.glb',{x:-3.55,y:0,z:-2.65,height:1.75,rotY:Math.PI/2});
   placeFreeProp(root,'chair.glb',{x:1.85,y:0,z:-1.65,height:.88,rotY:-.4});
   placeFreeProp(root,'vintage_oil_lamp.glb',{x:-2.4,y:.9,z:-2.6,height:.38,rotY:.5});
   placeFreeProp(root,'street_lamp_01.glb',{x:4.6,y:0,z:4.7,height:3.8,rotY:0});
   placeFreeProp(root,'painted_wooden_bench.glb',{x:-3.2,y:0,z:5.15,height:.82,rotY:0});
   placeFreeProp(root,'house1.glb',{x:-13.4,y:0,z:-8.2,height:7.6,rotY:.15});
   placeFreeProp(root,'house2.glb',{x:13.6,y:0,z:-8.6,height:7.1,rotY:-.2});
   placeFreeProp(root,'male_sitting.glb',{x:-3.1,y:0,z:5.0,height:1.18,rotY:0});
  }else{
   placeFreeProp(root,'lantern_01.glb',{x:2.6,y:0,z:4.5,height:.52,rotY:-.2});
   placeFreeProp(root,'chest.glb',{x:-2.85,y:0,z:-2.5,height:.62,rotY:.1});
   placeFreeProp(root,'chair_stool.glb',{x:2.1,y:0,z:-1.8,height:.54,rotY:.3});
   placeFreeProp(root,'box_large.glb',{x:-3.6,y:0,z:4.95,height:1.0,rotY:.25});
   placeFreeProp(root,'cart.glb',{x:3.85,y:0,z:5.15,height:1.35,rotY:-.6});
   placeFreeProp(root,'firehydrant.glb',{x:4.8,y:0,z:4.65,height:.82,rotY:0});
   placeFreeProp(root,'dumpster.glb',{x:-4.95,y:0,z:4.25,height:1.15,rotY:Math.PI/2});
   placeFreeProp(root,'normal_car1.glb',{x:6.8,y:0,z:6.6,length:4.25,rotY:Math.PI/2});
   placeFreeProp(root,'normal_car2.glb',{x:-6.8,y:0,z:6.6,length:4.1,rotY:-Math.PI/2});
   // Real multi-story Odisha commercial buildings & citizens adding skyline variety behind Market Lane.
   placeFreeProp(root,'building1_large.glb',{x:-13.5,y:0,z:-9.5,height:14.5,rotY:0});
   placeFreeProp(root,'building2_large.glb',{x:13.8,y:0,z:-8.5,height:11.8,rotY:Math.PI/2});
   placeFreeProp(root,'building3_big.glb',{x:-15.2,y:0,z:2.5,height:9.6,rotY:0});
   placeFreeProp(root,'building_e.glb',{x:14.5,y:0,z:3.5,height:10.5,rotY:-Math.PI/2});
   placeFreeProp(root,'detail_parasol_a.glb',{x:-3.8,y:0,z:6.1,height:2.75,rotY:.3});
   placeFreeProp(root,'male_standing.glb',{x:3.3,y:0,z:5.9,height:1.72,rotY:-.4});
   placeFreeProp(root,'female_standing.glb',{x:-3.4,y:0,z:5.4,height:1.66,rotY:.5});
  }
  return {root,world,local,person,name,title,greeting,angle,i,facade:world(0,5.6),
   cover(visible,atDoor){
    const outside=!!exterior&&!!interior&&visible&&!atDoor;
    if(exterior)exterior.visible=outside;
    if(interior)interior.visible=!outside;
    if(cap)cap.visible=visible&&!outside;
   }};
 });
 function directory(){
  addresses.replaceChildren(...buildings.map(site=>{
   const row=document.createElement('article'),text=document.createElement('strong'),button=document.createElement('button');
   row.className='story';text.textContent=t(site.title);
   button.textContent=t(words.visit);button.onclick=()=>visit(site);
   row.append(text,button);return row;
  }));
 }
 function nearby(player){
  for(const site of buildings){
   const {x,z}=site.local(player.x,player.z);
   if(Math.abs(x)<4.4&&Math.abs(z)<4.05)return site;
  }
 }
 function blocked(x,z,pad,walk){
  for(const site of buildings){
   if(Math.abs(x-site.root.position.x)>9||Math.abs(z-site.root.position.z)>9)continue;
   const p=site.local(x,z),a=Math.abs(p.x);
   if(a>4.63+pad||Math.abs(p.z)>4.14+pad)continue;
   if(!walk||a>4.37-pad||p.z< -3.86+pad||(p.z>3.83-pad&&a>1.54-pad))return true;
   if(site.i!==1&&(p.z<-.93+pad||a>3.44-pad&&site.i===2&&Math.abs(p.z-1.2)<.42+pad))return true;
   if(site.i===1&&((p.x<-1.5+pad&&Math.abs(p.z-.25)<1.7+pad)||p.z< -1.97+pad))return true;
  }
  return false;
 }
 function open(site,message){
  const body=document.getElementById('tradeChoices');
  document.getElementById('tradeTitle').textContent=t(site.title);
  document.getElementById('tradeCash').textContent=site.name+'  ·  ₹'+account.cash;
  document.getElementById('tradeLine').textContent=t(message||site.greeting);
  body.replaceChildren();
  function choice(text,action,disabled=false,id=''){
   const button=document.createElement('button');
   button.textContent=text;button.disabled=disabled;button.dataset.choice=id;
   button.onclick=()=>{
    if(disabled||!button.isConnected)return;
    const next=action();
    save();open(site,next);
   };
   body.append(button);
  }
  const more=tr('Anything else?','और कुछ?','ଆଉ କିଛି?');
  if(site.i===0){
   for(const [key,name,cost] of [['meals',tr('Rice & dalma','चावल और दालमा','ଭାତ ଓ ଡାଲମା'),35],['bottles',tr('Water','पानी','ପାଣି'),10]]){
    choice(t(name)+' · ₹'+cost+'  ('+stock[key]+'/9)',()=>{buy(account,stock,key,cost);return more;},stock[key]>=9||account.cash<cost,key);
   }
   choice(t(account.parcel?words.drop:tr('Take lunch to Saroj · +₹80','सरोज का टिफिन ले जाएँ · +₹80','ସରୋଜଙ୍କୁ ଟିଫିନ୍ ଦିଅନ୍ତୁ · +₹80')),
    ()=>{account.parcel=true;return words.drop;},account.parcel,'parcel');
  }else if(site.i===1){
   choice(t(tr('Rest until dawn','सुबह तक आराम','ସକାଳ ଯାଏ ବିଶ୍ରାମ')),()=>{rest();return tr('Tea is ready. Good morning!','चाय तैयार है। सुप्रभात!','ଚା ତିଆରି। ସୁପ୍ରଭାତ!');},false,'sleep');
   choice(t(tr('Where can I find work?','काम कहाँ मिलेगा?','କାମ କେଉଁଠି ମିଳିବ?')),()=>tr('Ask Lata about her tiffin delivery, or try Craft Courier.','लता से टिफिन का काम लो या शिल्प कूरियर खेलो।','ଲତାଙ୍କଠୁ ଟିଫିନ୍ ନିଅ ବା ଶିଳ୍ପ କୁରିଅର ଖେଳ।'));
  }else{
   if(account.parcel)choice(t(tr('Give Saroj lunch · +₹80','टिफिन दें · +₹80','ଟିଫିନ୍ ଦିଅନ୍ତୁ · +₹80')),()=>{
    account.parcel=false;account.cash+=80;return tr('Just in time! Here’s ₹80.','सही समय पर! ये लो ₹80।','ଠିକ୍ ସମୟରେ! ଏଇ ନିଅ ₹80।');
   },false,'deliver');
   for(const key of types){
    const price=account.damage[key]*2;
    choice(t(ui[key])+' · '+(100-account.damage[key])+'%'+(price?' · ₹'+price:''),()=>{
     repair(account,key);return tr('All fixed. Take care on the curves.','गाड़ी ठीक है। मोड़ पर संभलकर।','ଗାଡ଼ି ସଜଡ଼ା ହେଲା। ବୁଲାଣିରେ ଧୀରେ ଯାଅ।');
    },!price||account.cash<price,key);
   }
  }
  if(!dialog.open)dialog.showModal();
 }
 function update(eye,inside,time,player){
  for(const site of buildings){
   site.root.visible=site.root.position.distanceToSquared(eye)<245**2;
   const p=player&&site.local(player.x,player.z);
   site.cover(site!==inside,p&&Math.abs(p.x)<3.25&&p.z>3.4&&p.z<6.7);
  }
  if(buildings.every(b=>b.root.userData.loaded&&b.root.userData.host))document.documentElement.dataset.market='ready';
 }
 return {buildings,directory,nearby,blocked,open,update};
}
