// Only the pointer that started a look gesture can move the camera.
// Movement and action fingers keep their independent captures.
export function nightCamera(){
 let pointer,x,y,yaw=0,pitch=0,zoom=1;
 const held=new Set();
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 function turn(dx,dy){
  yaw+=dx;pitch=clamp(pitch+dy,-.22,.77);
 }
 function release(){pointer=undefined;held.clear();}
 function reset(){release();yaw=pitch=0;zoom=1;}
 function down(e){
  if(document.pointerLockElement||pointer!==undefined||e.button!==0||e.target.closest('button,input,select,#ncStick'))return;
  pointer=e.pointerId;x=e.clientX;y=e.clientY;
  e.target.setPointerCapture(pointer);e.preventDefault();
 }
 function move(e){
  if(document.pointerLockElement&&document.pointerLockElement.contains(e.target)){
   turn(-e.movementX*.0037,e.movementY*.0029);return;
  }
  if(pointer!==e.pointerId)return;
  turn((x-e.clientX)*Math.PI*2/Math.max(285,innerWidth*.72),(e.clientY-y)*2/innerHeight);
  x=e.clientX;y=e.clientY;e.preventDefault();
 }
 function key(e){
  if(!['KeyJ','KeyL','KeyI','KeyK','KeyX'].includes(e.code))return false;
  if(e.type==='keyup')held.delete(e.code);
  else if(e.code==='KeyX')reset();
  else held.add(e.code);
  e.preventDefault();e.stopImmediatePropagation();return true;
 }
 function update(dt){
  turn((held.has('KeyJ')-held.has('KeyL'))*dt*2.65,(held.has('KeyI')-held.has('KeyK'))*dt);
  return {yaw,pitch,zoom};
 }
 return {down,move,key,release,reset,update,
  up(e){if(pointer===e.pointerId)pointer=undefined;},
  wheel(e){e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*.09,.53,1.24);}
 };
}

// Sweep both sides of the boom to prevent the shoulder crossing solid walls.
export function orbit(camera,x,z,view,extent,offset,blocked,elevation=0,heading=0){
 const a=view.yaw+heading,s=Math.sin(a),c=Math.cos(a);
 const reach=extent*view.zoom*Math.cos(view.pitch);
 let distance=0;
 for(let i=.05;i<=reach;i+=.05){
  const u=x+s*i,v=z+c*i,r=Math.min(offset,i*.24);
  if(blocked(u-.12*c,v+.12*s)||blocked(u+(r+.12)*c,v-(r+.12)*s))break;
  distance=i;
 }
 const side=Math.min(offset,distance*.24);
 const y=1.36+elevation;
 const rise=distance*Math.tan(view.pitch+.15);
 camera.position.set(x+s*distance+side*c,Math.max(.66,Math.min(3.5,y+rise+.13)),z+c*distance-side*s);
 camera.lookAt(x-s*1.32,y-.09-1.32*Math.tan(view.pitch),z-c*1.32);
 return distance;
}
export function relative(x,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return {x:x*c+z*s,z:z*c-x*s};
}
