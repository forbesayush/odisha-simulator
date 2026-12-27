import * as T from 'three';

// Always bind a complete sampler. TextureLoader replaces the canvas on success.
// Neutral normals and roughness keep materials usable during a partial download.
const tiles=new Map();
function tile(hex,grain){
 const key=hex+':'+grain;
 if(tiles.has(key))return tiles.get(key);
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=grain?128:1;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(canvas.width,canvas.height);
 let seed=1023;
 for(let j=0;j<im.data.length;j+=4){
  const x=j/4%128,y=j>>9;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const d=grain*(seed/4294967296-.5+.19*Math.sin(.098*y+.7*Math.sin(.098*x)));
  for(let k=0;k<3;k++)im.data[j+k]=((hex>>(16-k*8))&255)+d;
  im.data[j+3]=255;
 }
 ctx.putImageData(im,0,0);tiles.set(key,canvas);return canvas;
}
let stone;
export function sandstone(){
 if(!stone){
  stone=new T.CanvasTexture(tile(0xece9e3,42));
  stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.anisotropy=2;
 }
 return stone;
}
export function surfacePack(name){
 const base={asphalt_02:0x555657,aerial_grass_rock:0xe2dfbc,coast_sand_05:0xe8d6af,terlenka:0xfafafa}[name];
 const compact=matchMedia('(pointer:coarse)').matches||innerWidth<700;
 const loader=new T.TextureLoader();
 return ['diff','nor_gl','rough'].map((type,i)=>{
  const url='./assets/surfaces/'+name+'_'+type+'_1k.jpg';
  const texture=loader.load(url,t=>{
   if(!compact||t.image.width<=512)return;
   const half=document.createElement('canvas');half.width=half.height=512;
   half.getContext('2d').drawImage(t.image,0,0,512,512);t.image=half;t.needsUpdate=true;
  },undefined,()=>console.warn('Using local material for',url));
  texture.image=tile([base,0x8080ff,0xffffff][i],i?0:28);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=compact?2:4;
  if(!i)texture.colorSpace=T.SRGBColorSpace;
  texture.needsUpdate=true;
  return texture;
 });
}
