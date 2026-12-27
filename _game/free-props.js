import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt.js';

const cache = new Map();
let loader;

function getLoader() {
 if (!loader) loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 return loader;
}

function loadFree(file) {
 if (!cache.has(file)) {
  cache.set(file, getLoader().loadAsync('./assets/free/models/' + file).then(gltf => {
   const src = gltf.scene;
   src.updateMatrixWorld(true);
   let box = new T.Box3().setFromObject(src, true);
   if (box.isEmpty()) box = new T.Box3().setFromObject(src);
   const size = box.getSize(new T.Vector3());
   const center = box.getCenter(new T.Vector3());
   if (box.isEmpty() || !Number.isFinite(size.length()) || size.y <= 0) return null;
   const pivot = new T.Group();
   src.position.set(-center.x, -box.min.y, -center.z);
   pivot.add(src);
   return { template: pivot, size };
  }).catch(err => { console.warn('Free prop unavailable:', file, err?.message || err); return null; }));
 }
 return cache.get(file);
}

export function loadFreeRaw(file, targetHeight = 1.68) {
 if (typeof document === 'undefined') return Promise.resolve(null);
 return loadFree(file).then(asset => {
  if (!asset) return null;
  const obj = asset.template.clone(true);
  obj.scale.setScalar(targetHeight / asset.size.y);
  return obj;
 });
}

/**
 * Builds a realistic handheld torch with sculpted CC0 handle + layered flickering flames.
 */
export function makeHandheldTorch() {
 const group = new T.Group();
 const shaft = new T.Mesh(new T.CylinderGeometry(.024, .019, .54, 10), new T.MeshStandardMaterial({color: 0x5c3822, roughness: .9}));
 shaft.position.y = .12;
 const collar = new T.Mesh(new T.CylinderGeometry(.042, .03, .08, 10), new T.MeshStandardMaterial({color: 0xc9933b, metalness: .65, roughness: .35}));
 collar.position.y = .39;
 const wrap = new T.Mesh(new T.CylinderGeometry(.048, .036, .1, 10), new T.MeshStandardMaterial({color: 0x261a14, roughness: .95}));
 wrap.position.y = .45;
 const outerFlame = new T.Mesh(new T.ConeGeometry(.062, .22, 10), new T.MeshBasicMaterial({color: 0xff6a14, transparent: true, opacity: .88}));
 outerFlame.position.y = .59;
 const innerFlame = new T.Mesh(new T.ConeGeometry(.032, .14, 8), new T.MeshBasicMaterial({color: 0xfff099}));
 innerFlame.position.y = .56;
 const emberGlow = new T.PointLight(0xff9c42, 4.5, 8, 1.8);
 emberGlow.position.y = .6;
 group.add(shaft, collar, wrap, outerFlame, innerFlame, emberGlow);
 loadFree('torch.glb').then(asset => {
  if (!asset) return;
  const model = asset.template.clone(true);
  model.scale.setScalar(.56 / asset.size.y);
  model.position.y = -.13;
  shaft.visible = collar.visible = wrap.visible = false;
  group.add(model);
 });
 return {
  group,
  update(t, on = true, boost = 0) {
   group.visible = on;
   if (!on) return;
   const flick = 1 + .16 * Math.sin(t * 21) + .09 * Math.cos(t * 37);
   outerFlame.scale.set(flick * (1 + boost * .45), flick * (1.1 + boost * .5), flick * (1 + boost * .45));
   innerFlame.scale.set(.95 + .1 * Math.sin(t * 29), flick * (1 + boost * .4), .95 + .1 * Math.sin(t * 29));
   outerFlame.rotation.z = .08 * Math.sin(t * 17);
   emberGlow.intensity = (4.5 + boost * 16) * flick;
  },
 };
}

/**
 * Places a build-time-bundled CC0 GLB prop from ./assets/free/models/.
 * Grounded to its bottom face (or hung from its top face when hang=true).
 * Fails silently when optional assets are absent (e.g. offline/minimal builds).
 */
export async function placeFreeProp(parent, file, { x = 0, y = 0, z = 0, height = 1, length = 0, rotY = 0, hang = false } = {}) {
 if (typeof document === 'undefined' || !parent) return null;
 const asset = await loadFree(file);
 if (!asset) return null;
 const obj = asset.template.clone(true);
 const horiz = Math.max(asset.size.x, asset.size.z) || 1;
 const scale = length > 0 ? length / horiz : height / asset.size.y;
 obj.scale.setScalar(scale);
 obj.position.set(x, hang ? y - asset.size.y * scale : y, z);
 obj.rotation.y = rotY;
 parent.add(obj);
 return obj;
}

/**
 * Loads a standalone normalized CC0 GLB vehicle aligned so its long axis faces +Z
 * and wheels rest flush on y=0.
 */
export async function loadFreeVehicle(file, targetLength = 4.35, rotOffset = 0) {
 if (typeof document === 'undefined') return null;
 const asset = await loadFree(file);
 if (!asset) return null;
 const wrap = new T.Group();
 const inner = asset.template.clone(true);
 const longest = Math.max(asset.size.x, asset.size.z) || 1;
 inner.scale.setScalar(targetLength / longest);
 // Align X-long models onto Z-forward automatically.
 inner.rotation.y = (asset.size.x > asset.size.z ? Math.PI / 2 : 0) + rotOffset;
 wrap.add(inner);
 return wrap;
}
