import * as T from 'three';

/**
 * Gaming-grade juice & feedback FX:
 *  - Collision spark bursts
 *  - Persistent engine damage smoke puffs (>40% damage)
 *  - Decaying camera trauma shake
 *  - Nitro / boost flame trail sparks
 */
export function makeVehicleFX(scene) {
 const SPARKS = 48;
 const sparkPos = new Float32Array(SPARKS * 3);
 const sparkVel = Array.from({length: SPARKS}, () => new T.Vector3());
 const sparkLife = new Float32Array(SPARKS);
 const sparkGeo = new T.BufferGeometry();
 sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPos, 3));
 const sparkMat = new T.PointsMaterial({color: 0xffb84d, size: .26, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending});
 const sparkPoints = new T.Points(sparkGeo, sparkMat);
 sparkPoints.frustumCulled = false;
 scene.add(sparkPoints);

 const SMOKE = 26;
 const smokeGeo = new T.SphereGeometry(.32, 7, 5);
 const smokeMat = new T.MeshBasicMaterial({color: 0x3b3835, transparent: true, opacity: .45, depthWrite: false});
 const smokePuffs = Array.from({length: SMOKE}, () => {
  const m = new T.Mesh(smokeGeo, smokeMat.clone());
  m.visible = false;
  scene.add(m);
  return {mesh: m, life: 0, maxLife: 1, vel: new T.Vector3()};
 });

 let shake = 0;
 let smokeTimer = 0;
 let sparkIdx = 0;
 let smokeIdx = 0;

 function emitSparks(x, y, z, count = 18, speed = 7) {
  for (let i = 0; i < count; i++) {
   const k = sparkIdx++ % SPARKS;
   sparkPos[k * 3] = x + (Math.random() - .5) * .6;
   sparkPos[k * 3 + 1] = y + Math.random() * .4;
   sparkPos[k * 3 + 2] = z + (Math.random() - .5) * .6;
   const a = Math.random() * Math.PI * 2;
   sparkVel[k].set(Math.cos(a) * (1.8 + Math.random() * speed), 2.5 + Math.random() * 5.2, Math.sin(a) * (1.8 + Math.random() * speed));
   sparkLife[k] = .32 + Math.random() * .4;
  }
  sparkGeo.attributes.position.needsUpdate = true;
 }

 function emitSmoke(x, y, z, dark = false) {
  const p = smokePuffs[smokeIdx++ % SMOKE];
  p.mesh.visible = true;
  p.mesh.position.set(x + (Math.random() - .5) * .35, y, z + (Math.random() - .5) * .35);
  p.mesh.scale.setScalar(.55);
  p.mesh.material.color.setHex(dark ? 0x1d1b19 : 0x5c5752);
  p.mesh.material.opacity = dark ? .62 : .38;
  p.maxLife = 1.0 + Math.random() * .6;
  p.life = p.maxLife;
  p.vel.set((Math.random() - .5) * .8, 1.8 + Math.random() * 1.1, (Math.random() - .5) * .8);
 }

 return {
  impact(x, z, strength = 1) {
   const s = Math.min(2.2, Math.max(.35, strength));
   emitSparks(x, .85, z, Math.round(14 + s * 12), 4 + s * 4);
   emitSmoke(x, 1.05, z, s > 1.2);
   shake = Math.min(1.0, shake + s * .42);
  },
  boost(x, z, yaw) {
   emitSparks(x - Math.sin(yaw) * 2.1, .45, z - Math.cos(yaw) * 2.1, 4, 3.2);
  },
  update(dt, camera, {x, z, yaw, damage = 0, driving = false, reduceMotion = false}) {
   // Sparks physics.
   let anySpark = false;
   for (let i = 0; i < SPARKS; i++) {
    if (sparkLife[i] <= 0) {
     sparkPos[i * 3 + 1] = -999;
     continue;
    }
    anySpark = true;
    sparkLife[i] -= dt;
    sparkVel[i].y -= 13.5 * dt;
    sparkPos[i * 3] += sparkVel[i].x * dt;
    sparkPos[i * 3 + 1] += sparkVel[i].y * dt;
    sparkPos[i * 3 + 2] += sparkVel[i].z * dt;
   }
   if (anySpark || sparkGeo.attributes.position.needsUpdate) {
    sparkGeo.attributes.position.needsUpdate = true;
   }

   // Persistent engine damage smoke when vehicle condition < 60%.
   smokeTimer += dt;
   if (driving && damage >= 40 && smokeTimer >= (damage >= 75 ? .09 : .19)) {
    smokeTimer = 0;
    const hoodX = x + Math.sin(yaw) * 1.35;
    const hoodZ = z + Math.cos(yaw) * 1.35;
    emitSmoke(hoodX, 1.15, hoodZ, damage >= 75);
   }
   for (const p of smokePuffs) {
    if (p.life <= 0) { p.mesh.visible = false; continue; }
    p.life -= dt;
    const t = 1 - p.life / p.maxLife;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.scale.setScalar(.55 + t * 1.85);
    p.mesh.material.opacity = (1 - t) * .48;
   }

   // Decaying impact camera shake.
   if (shake > .004 && !reduceMotion && camera) {
    const mag = shake * shake * .42;
    camera.position.x += (Math.random() - .5) * mag;
    camera.position.y += (Math.random() - .5) * mag * .7;
    shake = Math.max(0, shake - dt * 2.4);
   } else {
    shake = Math.max(0, shake - dt * 2.4);
   }
  },
 };
}
