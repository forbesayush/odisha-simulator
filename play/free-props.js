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
   const box = new T.Box3().setFromObject(src, true);
   const size = box.getSize(new T.Vector3());
   const center = box.getCenter(new T.Vector3());
   if (box.isEmpty() || !Number.isFinite(size.length()) || size.y <= 0) return null;
   const pivot = new T.Group();
   src.position.set(-center.x, -box.min.y, -center.z);
   pivot.add(src);
   return { template: pivot, size };
  }).catch(() => null));
 }
 return cache.get(file);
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
