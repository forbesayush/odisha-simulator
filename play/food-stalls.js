import * as T from 'three';
import {placeFreeProp} from './free-props.js';
import {tr} from './stories.js';

const STALL_SPECS = [
 {
  id: 'dahibara', at: .993, offset: 12.2, color: 0xc84b2e,
  title: tr('Cuttack Dahibara Cart', 'कटक दहीबरा ठेला', 'କଟକ ଦହିବରା ଠେଲା'),
  items: [
   { name: tr('Dahibara Aloodum', 'दहीबरा आलूदम', 'ଦହିବରା ଆଳୁଦମ୍'), cost: 25, food: 38, water: 12, stamina: 24 },
   { name: tr('Cool Buttermilk', 'ठंडा मट्ठा', 'ଥଣ୍ଡା ଦହିପାଣି'), cost: 10, food: 6, water: 36, stamina: 16 },
  ],
 },
 {
  id: 'chai', at: .135, offset: 12.6, color: 0x2e756d,
  title: tr('Spiced Chai Tapri', 'मसाला चाय टपरी', 'ମସଲା ଚା ଟାପ୍ରି'),
  items: [
   { name: tr('Kulhad Masala Chai', 'कुल्हड़ मसाला चाय', 'କୁଲହଡ଼ ମସଲା ଚା'), cost: 10, food: 8, water: 18, stamina: 40 },
   { name: tr('Hot Samosa & Chutney', 'गरम समोसा', 'ଗରମ ସିଙ୍ଗଡ଼ା'), cost: 15, food: 26, water: 0, stamina: 14 },
  ],
 },
 {
  id: 'chhenapoda', at: .295, offset: -12.6, color: 0xb8762c,
  title: tr('Pahala Chhena Poda', 'पहला छेना पोड़ा', 'ପାହାଳ ଛେନା ପୋଡ଼'),
  items: [
   { name: tr('Chhena Poda Slice', 'छेना पोड़ा', 'ଛେନା ପୋଡ଼'), cost: 30, food: 44, water: 0, stamina: 32 },
   { name: tr('Rasagola Cup (2 pcs)', 'रसगुल्ला कप', 'ରସଗୋଲା କପ୍'), cost: 20, food: 28, water: 10, stamina: 26 },
  ],
 },
 {
  id: 'coconut', at: .425, offset: 12.4, color: 0x458044,
  title: tr('Daba Coconut Cart', 'डब नारियल ठेला', 'ପଇଡ଼ ଠେଲା'),
  items: [
   { name: tr('Fresh Tender Coconut', 'ताज़ा नारियल पानी', 'ତାଜା ପଇଡ଼'), cost: 15, food: 12, water: 52, stamina: 28 },
   { name: tr('Lime Soda', 'नींबू सोडा', 'ଲେମ୍ବୁ ସୋଡ଼ା'), cost: 12, food: 4, water: 38, stamina: 20 },
  ],
 },
 {
  id: 'bhelpuri', at: .56, offset: -12.6, color: 0x9b4b6a,
  title: tr('Bhelpuri & Gupchup', 'भेलपूरी और गुपचुप', 'ଭେଲପୁରୀ ଓ ଗୁପଚୁପ୍'),
  items: [
   { name: tr('Spicy Gupchup Plate', 'तीखा गुपचुप', 'ରାଗ ଗୁପଚୁପ୍'), cost: 15, food: 20, water: 8, stamina: 22 },
   { name: tr('Masala Bhelpuri', 'मसाला भेलपूरी', 'ମସଲା ଭେଲପୁରୀ'), cost: 20, food: 34, water: 4, stamina: 20 },
  ],
 },
 {
  id: 'pakhala', at: .725, offset: 12.6, color: 0x705136,
  title: tr('Odisha Pakhala Kitchen', 'ओडिशा पखाल रसोई', 'ଓଡ଼ିଶା ପଖାଳ ରୋଷେଇ'),
  items: [
   { name: tr('Pakhala Bhata Thali', 'पखाल भात थाली', 'ପଖାଳ ଭାତ ଥାଳି'), cost: 40, food: 65, water: 42, stamina: 45 },
   { name: tr('Dalma & Rice', 'दालमा चावल', 'ଡାଲମା ଭାତ'), cost: 35, food: 58, water: 15, stamina: 35 },
  ],
 },
];

export function makeFoodStalls(scene, { point, yawAt, account, survival, label, save, note, soundFx }) {
 const stalls = [];
 const boxGeo = new T.BoxGeometry();
 const cylGeo = new T.CylinderGeometry(.06, .06, 2.7, 8);
 const wood = new T.MeshStandardMaterial({ color: 0x5c3c24, roughness: .9 });
 const topMat = new T.MeshStandardMaterial({ color: 0xeedcc0, roughness: .82 });

 let dialog = document.getElementById('foodStallDialog');
 if (!dialog && typeof document !== 'undefined') {
  dialog = document.createElement('dialog');
  dialog.id = 'foodStallDialog';
  dialog.style.cssText = 'max-width:420px;width:90vw;padding:20px 22px;border:1px solid #d79c4c88;border-radius:14px;background:#141a18f7;color:#f3ead9;box-shadow:0 24px 60px #000c;font-family:inherit';
  dialog.innerHTML = `
   <form method="dialog" style="float:right"><button style="background:#26312e;color:#f3ead9;border:1px solid #ffffff26;border-radius:8px;padding:5px 10px;cursor:pointer">Close</button></form>
   <p id="fsCash" style="margin:0 0 4px;font-size:.78rem;color:#8cccb5;letter-spacing:.06em;text-transform:uppercase"></p>
   <h2 id="fsTitle" style="margin:0 0 8px;color:#ffd585;font-size:1.25rem"></h2>
   <p id="fsStatus" style="margin:0 0 12px;font-size:.86rem;color:#c9bca5"></p>
   <div id="fsMenu" style="display:grid;gap:8px"></div>
  `;
  document.body.append(dialog);
 }

 for (const spec of STALL_SPECS) {
  const pos = point(spec.at, spec.offset);
  const yaw = yawAt(spec.at) + (spec.offset > 0 ? Math.PI : 0);
  const group = new T.Group();
  group.position.set(pos.x, 0, pos.z);
  group.rotation.y = yaw;
  scene.add(group);

  const counter = new T.Mesh(boxGeo, new T.MeshStandardMaterial({ color: spec.color, roughness: .78 }));
  counter.scale.set(3.4, 1.02, 1.1);
  counter.position.set(0, .51, 0);
  const slab = new T.Mesh(boxGeo, topMat);
  slab.scale.set(3.6, .09, 1.32);
  slab.position.set(0, 1.05, 0);
  const roof = new T.Mesh(boxGeo, new T.MeshStandardMaterial({ color: spec.color, roughness: .85 }));
  roof.scale.set(4.1, .16, 2.35);
  roof.position.set(0, 2.75, .25);
  group.add(counter, slab, roof);
  for (const px of [-1.75, 1.75]) {
   const p = new T.Mesh(cylGeo, wood);
   p.position.set(px, 1.35, .95);
   const p2 = p.clone();
   p2.position.set(px, 1.35, -.45);
   group.add(p, p2);
  }
  // Glowing warm bulb under canopy for night visibility (emissive avoids per-pixel light loop cost).
  const bulb = new T.Mesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: 0xffd585 }));
  bulb.position.set(0, 2.55, .6);
  group.add(bulb);

  // Real CC0 food & shop props + 3D citizen vendor.
  placeFreeProp(group, 'detail_parasol_a.glb', { x: 2.35, y: 0, z: .5, height: 2.65, rotY: .2 });
  placeFreeProp(group, 'cash_register.glb', { x: -1.1, y: 1.1, z: 0, height: .36, rotY: 0 });
  placeFreeProp(group, 'candle_triple.glb', { x: 1.25, y: 1.1, z: .05, height: .38, rotY: .3 });
  placeFreeProp(group, 'CoffeeCart_01.glb', { x: -2.4, y: 0, z: -.15, height: 1.95, rotY: 0 });
  placeFreeProp(group, 'outdoor_table_chair_set_01.glb', { x: .15, y: 0, z: 2.05, height: .78, rotY: 0 });
  placeFreeProp(group, 'male_standing.glb', { x: 0, y: 0, z: -1.05, height: 1.72, rotY: 0 });
  if (spec.id === 'dahibara' || spec.id === 'bhelpuri') {
   placeFreeProp(group, 'dishrack_plates.glb', { x: .35, y: 1.1, z: -.1, height: .34, rotY: 0 });
   placeFreeProp(group, 'crate_onions.glb', { x: -1.9, y: 0, z: .85, height: .44, rotY: .2 });
  } else if (spec.id === 'coconut') {
   placeFreeProp(group, 'crate_tomatoes.glb', { x: 1.9, y: 0, z: .75, height: .46, rotY: -.3 });
   placeFreeProp(group, 'bucket.glb', { x: -1.65, y: 0, z: .85, height: .38, rotY: .2 });
  } else {
   placeFreeProp(group, 'crate_potatoes.glb', { x: -1.9, y: 0, z: .85, height: .44, rotY: .3 });
   placeFreeProp(group, 'shopping_basket.glb', { x: 1.7, y: 0, z: .85, height: .32, rotY: .5 });
  }

  stalls.push({ ...spec, x: pos.x, z: pos.z, group });
 }

 function nearby(x, z, radius = 5.4) {
  for (const s of stalls) {
   if (Math.hypot(x - s.x, z - s.z) <= radius) return s;
  }
  return null;
 }

 function open(stall) {
  if (!dialog) return;
  const render = (msg) => {
   dialog.querySelector('#fsTitle').textContent = label(stall.title);
   dialog.querySelector('#fsCash').textContent = `₹${account.cash} · Food ${Math.round(survival.food)}% · Water ${Math.round(survival.water)}% · Stamina ${Math.round(survival.stamina)}%`;
   dialog.querySelector('#fsStatus').textContent = msg || 'Freshly prepared! Pick a dish to eat right here.';
   const menu = dialog.querySelector('#fsMenu');
   menu.replaceChildren();
   for (const item of stall.items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = account.cash < item.cost;
    btn.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;border:1px solid #d79c4c55;background:#1f2b28;color:#f3ead9;cursor:pointer;font-size:.9rem;font-weight:600';
    btn.innerHTML = `<span>${label(item.name)} <small style="color:#8cccb5;font-weight:400">+${item.food}F +${item.water}W +${item.stamina}S</small></span><span style="color:#ffd585">₹${item.cost}</span>`;
    btn.onclick = () => {
     if (account.cash < item.cost) return;
     account.cash -= item.cost;
     survival.food = Math.min(100, survival.food + item.food);
     survival.water = Math.min(100, survival.water + item.water);
     survival.stamina = Math.min(100, survival.stamina + item.stamina);
     save();
     soundFx?.();
     const eaten = `Yum! Ate ${label(item.name)} (−₹${item.cost})`;
     note(eaten);
     render(eaten);
    };
    menu.append(btn);
   }
  };
  render();
  if (!dialog.open) dialog.showModal();
 }

 return { stalls, nearby, open };
}
