import * as T from 'three';
import {traveller} from './conch.js';

// The portrait has transparent padding below the crossed feet. Anchor that
// edge to the floor so switching between the three cameras keeps it seated.
let portrait;
export function seatedVisitor(scene){
 const root=new T.Group();scene.add(root);
 if(!portrait){
  portrait=new T.TextureLoader().load('./assets/lanes/villager.webp',()=>{
   document.documentElement.dataset.villager='ready';
  },undefined,()=>{document.documentElement.dataset.villager='error';});
  portrait.colorSpace=T.SRGBColorSpace;
 }
 const sitter=new T.Sprite(new T.SpriteMaterial({map:portrait,color:0xe3d4c7,transparent:true,depthWrite:false,alphaTest:.045}));
 sitter.scale.set(1.78,1.78,1);sitter.center.set(.5,.076);
 const shade=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x020815,transparent:true,opacity:.68,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.scale.set(.74,.42,1);
 sitter.renderOrder=2;
 root.add(shade,sitter);
 const lamp=new T.PointLight(0xff9c52,3.5,3.8);lamp.position.set(-.35,.83,.27);root.add(lamp);
 return (p,t,calm,close)=>{
  const seat=traveller(p);
  root.visible=!!seat&&!close&&!!portrait.image;
  if(!root.visible)return;
  root.position.set(seat.x,.05,seat.z);
  lamp.intensity=calm?3.5:3.5+Math.sin(t*3)*.22+Math.sin(t*6.7)*.14;
 };
}
