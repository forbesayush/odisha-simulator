import * as T from 'three';
import {landmarks} from './exploration.js';
import {placeFreeProp} from './free-props.js';

export function makeLandscape(scene, {box, pole, sphere, sign, stall, obstacles}) {
 const ivory = 0xefdfba, stone = 0xba9e73, red = 0xaf5a41, dark = 0x403c33;
 const reserve = (x, z, r) => obstacles.push({x, z, r});
 const [dhauli, village, hide] = landmarks;
 const {x, z} = dhauli;
 // Keep the steps and forecourt open so the monument can be approached on foot.
 for (let i = 0; i < 7; i++) box(x, .12 + i * .22, z + 12 - i * .85, 8.8, .24, 3, stone);
 box(x, .65, z, 29, 1.3, 23, stone);
 pole(x, 2.2, z, 9.1, 1.8, 9.1, ivory);
 pole(x, 3.35, z, 8.1, .65, 8.1, 0xdcc99e);
 const dome = new T.Mesh(
  new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
  new T.MeshStandardMaterial({color: ivory, roughness: .89}),
 );
 dome.scale.set(7.8, 6.3, 7.8);
 dome.position.set(x, 3.5, z);
 scene.add(dome);
 for (let i = 0; i < 5; i++) pole(x, 10 + i * .45, z, 2.2 - i * .38, .25, 2.2 - i * .38, 0xce9e52);
 pole(x, 11.15, z, .12, 3.2, .12, red);
 for (const dx of [-13, 13]) {
  for (const dz of [-9, 9]) {
   pole(x + dx, 3.2, z + dz, .36, 5, .36, ivory);
   sphere(x + dx, 5.85, z + dz, .65, .8, .65, red);
  }
 }
 reserve(x, z, 10);
 sign(scene, 'DHAULI', x, z + 16, 3.2);
 // Bundled CC0 sandstone ruins, carved pillars, and viewing benches around Dhauli steps.
 placeFreeProp(scene, 'arch_round.glb', {x, y: 0, z: z + 19.5, height: 5.4, rotY: 0});
 placeFreeProp(scene, 'column_round_short.glb', {x: x - 6.8, y: 0, z: z + 14.5, height: 2.8, rotY: .2});
 placeFreeProp(scene, 'column_round_short.glb', {x: x + 6.8, y: 0, z: z + 14.5, height: 2.8, rotY: -.3});
 placeFreeProp(scene, 'pillar_square.glb', {x: x - 11.5, y: 0, z: z + 13.5, height: 2.2, rotY: 0});
 placeFreeProp(scene, 'pillar_square.glb', {x: x + 11.5, y: 0, z: z + 13.5, height: 2.2, rotY: 0});
 placeFreeProp(scene, 'bench.glb', {x: x - 9.2, y: 0, z: z + 16.2, height: .82, rotY: .25});
 placeFreeProp(scene, 'bench.glb', {x: x + 9.2, y: 0, z: z + 16.2, height: .82, rotY: -.25});

 const paints = [0xe2af64, 0xc87a5c, 0x6fac9a, 0xd6ac91, 0xbcc19a];
 for (const side of [-1, 1]) {
  for (let i = 0; i < 7; i++) {
   const px = village.x + (i - 3) * 10.7, pz = village.z + side * 11;
   box(px, 1.9, pz, 8.9, 3.8, 6.8, paints[(i + Number(side > 0)) % paints.length]);
   box(px, 4, pz - .95, 9.6, .27, 4.3, red);
   box(px, 4, pz + 2, 9.6, .28, 2.65, 0x974431);
   for (let k = -4; k <= 4; k++) box(px + k, 4.17, pz, .15, .13, 6.8, 0xd07552);
   const wall = pz - side * 3.44;
   box(px, 1.19, wall, 1.55, 2.4, .13, dark);
   for (const dx of [-2.9, 2.9]) {
    box(px + dx, 1.95, wall, 1.55, 1.38, .13, ivory);
    box(px + dx, 1.95, wall - side * .08, .88, .88, .06, red, 0, Math.PI / 4);
    sphere(px + dx, 1.95, wall - side * .15, .24, .24, .10, 0xe4bc70);
   }
   reserve(px, pz, 4.1);
  }
 }
 box(village.x, -.023, village.z, 82, .06, 12, 0xae7750);
 for (let i = -3; i <= 3; i++) stall(village.x + i * 6, village.z + 5.8, paints[(i + 3) % paints.length]);
 sign(scene, 'RAGHURAJPUR', village.x, village.z + 17, 3.4);
 // Bundled CC0 village well, water tower, handcart, and stone rubble in Raghurajpur.
 placeFreeProp(scene, 'well.glb', {x: village.x - 16.5, y: 0, z: village.z + 15.5, height: 3.1, rotY: .4});
 placeFreeProp(scene, 'water_tower.glb', {x: village.x + 28, y: 0, z: village.z - 22, height: 9.5, rotY: -.3});
 placeFreeProp(scene, 'cart.glb', {x: village.x + 15.5, y: 0, z: village.z + 14.2, height: 1.4, rotY: -.8});
 placeFreeProp(scene, 'bricks.glb', {x: village.x - 24, y: 0, z: village.z + 15.2, height: .85, rotY: .5});
 placeFreeProp(scene, 'normal_car2.glb', {x: village.x + 24, y: 0, z: village.z + 15.5, length: 4.15, rotY: -Math.PI / 2});
 // Real varied houses & shop buildings framing Raghurajpur and the village approach.
 placeFreeProp(scene, 'house1.glb', {x: village.x - 36, y: 0, z: village.z - 21, height: 7.4, rotY: .2});
 placeFreeProp(scene, 'house2.glb', {x: village.x - 21, y: 0, z: village.z - 24, height: 6.9, rotY: -.15});
 placeFreeProp(scene, 'building_b.glb', {x: village.x + 36, y: 0, z: village.z + 19, height: 8.2, rotY: Math.PI});
 placeFreeProp(scene, 'building_g.glb', {x: village.x + 42, y: 0, z: village.z - 16, height: 11.4, rotY: -Math.PI / 2});
 placeFreeProp(scene, 'male_sitting.glb', {x: village.x - 14.5, y: 0, z: village.z + 15.8, height: 1.2, rotY: .5});
 placeFreeProp(scene, 'female_standing.glb', {x: village.x + 12.2, y: 0, z: village.z + 13.8, height: 1.66, rotY: -.4});

 const hx = hide.x, hz = hide.z;
 for (const dx of [-5.5, 5.5]) {
  for (const dz of [-3.8, 3.8]) pole(hx + dx, 1.2, hz + dz, .22, 2.4, .22, 0x664d38);
  box(hx + dx, 2.95, hz, .16, 1.03, 8.2, 0x987455);
 }
 box(hx, 2.25, hz, 12, .28, 8.8, 0x977059);
 box(hx, 4.95, hz, 13.1, .38, 10.1, 0x526c4a);
 for (const dx of [-5.5, 5.5]) for (const dz of [-3.8, 3.8]) pole(hx + dx, 3.6, hz + dz, .14, 2.6, .14, 0x6f523e);
 for (let i = 0; i < 10; i++) box(hx, .18 + i * .2, hz - 10.3 + i * .68, 3.2, .21, 1.2, stone);
 reserve(hx, hz, 5.8);
 sign(scene, 'CHILIKA WETLANDS', hx, hz - 12, 3.2);
 // Bundled CC0 boardwalk fence, supply crate, and birdwatching bench at Chilika.
 placeFreeProp(scene, 'fence_fortified.glb', {x: hx - 8.5, y: 0, z: hz - 10.5, height: 1.45, rotY: .2});
 placeFreeProp(scene, 'fence_fortified.glb', {x: hx + 8.5, y: 0, z: hz - 10.5, height: 1.45, rotY: -.2});
 placeFreeProp(scene, 'box_large.glb', {x: hx + 7.2, y: 0, z: hz - 6.8, height: 1.05, rotY: .4});
 placeFreeProp(scene, 'detail_bench.glb', {x: hx - 6.6, y: 0, z: hz - 11.2, height: .85, rotY: 0});
 for (let i = 0; i < 90; i++) {
  const px = hx + Math.sin(i * 1.72) * (12 + i * .53), pz = hz + 14 + Math.cos(i * 2.22) * 11;
  const h = 1.0 + (i % 7) * .24;
  pole(px, h * .5, pz, .055, h, .055, 0x8c8848, 0, .12 * Math.cos(i));
  sphere(px, h, pz, .08, .17, .08, 0xa67f55);
 }

 // Raised bunds, irrigation channels and planted rows give the interior a different silhouette.
 for (let field = 0; field < 8; field++) {
  const px = -387 + (field % 4) * 43, pz = 35 + Math.floor(field / 4) * 38;
  box(px, -.035, pz, 38, .10, 31, field % 2 ? 0x626d45 : 0x596549);
  box(px, .05, pz - 16, 41, .17, 1.3, 0x9b855a);
  box(px - 19.5, .05, pz, 1.3, .17, 32, 0xa68b60);
  for (let row = 0; row < 10; row++) box(px - 16 + row * 3.5, .055, pz, .56, .14, 28, row % 2 ? 0x9fa853 : 0x8a9947);
 }

 // Threshed straw stacks, a tile-roofed field shelter and a shallow feeder canal.
 for(const [x,z] of [[-361,58],[-357,59],[-361,62],[-319,39],[-312,42]]){
  reserve(x,z,1.64);
  pole(x,1.65,z,.13,3.65,.13,0x78522d);
  for(let i=0;i<12;i++){
   const w=3.43-.009*i*i-.05*i;
   sphere(x,.33+i*.23,z,w,.68,w,[0xdbb25f,0xc69a44,0xcd9f56][i%3]);
  }
  for(let j=0;j<15;j++){
   const a=j*2*Math.PI/15;
   pole(x+1.52*Math.cos(a),1.03,z+1.52*Math.sin(a),.039,1.85,.039,0x87632d);
  }
 }
 for(const x of [-353,-348])for(const z of [64,70]){
  pole(x,1.43,z,.21,3,.21,dark);reserve(x,z,.22);
 }
 for(const d of [-1,1]){
  box(-350.5+1.72*d,3.52,67,4.02,.16,7.86,0x88422c,0,-d*.419);
  for(let k=0;k<31;k++)box(-350.5+1.72*d,3.63,63.2+.25*k,4.02,.13,.145,k%3?0xb15834:0xcf7241,0,-d*.419);
 }
 box(-350.5,4.42,67,.41,.28,8,0x803728);
 box(-350.5,.52,69.3,4.7,.14,.91,0x73452a);
 box(-322,.021,52.53,170,.038,1.14,0x6b9884);
 for(let j=0;j<8;j++)box(-368+j*.32,.13,52.53,.28,.09,2.04,0x885f3a,0);
 const birds = [];
 const wing = new T.BufferGeometry();
 wing.setAttribute('position', new T.Float32BufferAttribute([0,0,-.25, .94,0,.07, .64,0,.23, 0,0,.14], 3));
 wing.setIndex([0,1,2,0,2,3]);
 const plume = new T.MeshBasicMaterial({color: 0xffe9c7, side: T.DoubleSide});
 for (let i = 0; i < 10; i++) {
  const body = new T.Group(), left = new T.Mesh(wing, plume), right = new T.Mesh(wing, plume);
  right.scale.x = -1;
  body.add(left, right);
  scene.add(body);
  birds.push({body,left,right});
 }
 return {
  update(time) {
   birds.forEach(({body,left,right}, i) => {
    const a = time * .22 + i * .1;
    body.position.set(hx + 95 * Math.cos(a), 10 + i * 1.1 + 2 * Math.sin(a * 3), hz + 48 + 49 * Math.sin(a));
    body.rotation.y = Math.atan2(-95 * Math.sin(a), 49 * Math.cos(a));
    left.rotation.z = Math.sin(time * 4.4 + i * .4) * .58;
    right.rotation.z = -left.rotation.z;
   });
  },
 };
}

