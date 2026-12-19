import * as T from 'three';

// Right-hand-drive binnacle. Draw at display resolution independently of WebGL.
export function instruments(canvas){
 const g=canvas.getContext('2d');
 const gold='#ffc064',paper='#edf8f6',mint='#78e2d3';
 let last=-1;
 function panel(x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
 }
 function stroke(x,y,X,Y,w,c){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke();
 }
 function arc(x,y,r,a,b,w,c){
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke();
 }
 function text(s,x,y,size,c=paper){
  g.textAlign='center';g.fillStyle=c;g.font='bold '+size+'px system-ui';g.fillText(s,x,y);
 }
 function dial(x,value,max,unit,div){
  const start=.77*Math.PI,span=Math.PI*1.46;
  const y=136,r=77,angle=start+span*T.MathUtils.clamp(value/max,0,1);
  arc(x,y,r+4,0,Math.PI*2,6,'#46535c');
  arc(x,y,r,start,start+span,4,'#33444b');arc(x,y,r,start,angle,4,mint);
  arc(x,y,r,start+span*.85,start+span,4,'#e36143');
  for(let i=0;i<=div*4;i++){
   const a=start+span*i/(div*4),c=Math.cos(a),s=Math.sin(a),t=i%4?68:62;
   stroke(x+c*t,y+s*t,x+c*72,y+s*72,i%4?1:2,paper);
   if(!(i%4))text(Math.round(i*max/(div*4)),x+c*51,y+s*51+4,11);
  }
  stroke(x,y,x+Math.cos(angle)*63,y+Math.sin(angle)*63,3,gold);
  arc(x,y,6,0,Math.PI*2,9,'#64747c');text(unit,x,y+39,10,mint);
 }
 return function draw(active,s,time,hour,mode,km,indicator,signal,light){
  canvas.hidden=!active;
  document.body.classList.toggle('cockpit',active);
  if(!active||time-last<.032)return;
  last=time;
  const width=canvas.clientWidth,height=canvas.clientHeight;
  const r=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.round(width*r)||canvas.height!==Math.round(height*r)){
   canvas.width=Math.round(width*r);canvas.height=Math.round(height*r);
  }
  const scale=Math.min(canvas.height/280,canvas.width/590);
  g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
  const base=g.createLinearGradient(0,0,0,canvas.height);
  base.addColorStop(0,'#425058');base.addColorStop(.45,'#222b30');base.addColorStop(1,'#10151a');
  if(mode==='car'){
   panel(-2,canvas.height*.5,canvas.width+4,canvas.height,26,base);
   stroke(0,canvas.height*.6,canvas.width,canvas.height*.6,4,'#bf945b');
   for(let i=0;i<6;i++)panel(canvas.width*.045,canvas.height*(.68+i*.04),canvas.width*.16,canvas.height*.02,4,'#070c11');
  }
  g.translate(Math.max(295*scale,Math.min(canvas.width-295*scale,canvas.width*(mode==='car'?.62:.5))),canvas.height-274*scale);
  g.scale(scale,scale);
  panel(-288,29,576,305,100,'#313d43');panel(-275,41,550,250,90,'#090e13');
  dial(-159,Math.abs(s.speed)*3.6,mode==='car'?220:mode==='bike'?160:120,'km/h',mode==='car'?11:8);
  dial(159,s.rpm/1000,8,'× 1000',8);
  const speed=Math.round(Math.abs(s.speed)*3.6);
  text(speed,0,134,50);text('km/h',0,152,11,mint);
  text(s.gear<0?'R':s.gear?mode==='scooter'?'D':'D'+s.gear:'N',0,86,21,gold);
  text(String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0'),-42,183,13);
  text((km/1000).toFixed(1)+' km',37,183,13);
  const health=100-(s.damage||0);
  panel(-60,195,120,5,2,'#394448');if(health>0)panel(-60,195,health*1.2,5,2,health<38?'#e16147':mint);
  text('CONDITION  '+health+'%',0,216,10);
  if(light)text('☀',-60,85,18,'#79c9ff');
  if(signal>=0)arc(58,78,5,0,Math.PI*2,5,[mint,gold,'#ff5b47'][signal]);
  for(const sign of [-1,1])text(sign<0?'◀':'▶',sign*85,62,19,(indicator===sign||indicator===2)&&time%1<.5?mint:'#45525a');
  if(mode==='car'){
   g.translate(0,408);g.rotate(-s.steer*3.3);
   arc(0,0,406,0,Math.PI*2,31,'#0b1013');arc(0,0,418,0,Math.PI*2,2,'#485158');
   stroke(0,-420,0,-391,9,gold);
   for(const sign of [-1,1])stroke(sign*92,-68,sign*356,-196,48,'#1c232a');
   panel(-128,-166,256,207,56,'#313940');text('◈',0,-133,29,'#caa064');
  }
 };
}

export function freeLook(canvas,enabled,activate){
 const pointers=new Map(),clamp=T.MathUtils.clamp;
 let az=0,el=.29,radius=8,lastSpan=0,offset=new T.Vector3();
 const f=new T.Vector3(),side=new T.Vector3();
 function reset(){az=0;el=.29;radius=8;offset.set(0,0,0);pointers.clear();lastSpan=0;}
 window.addEventListener('blur',()=>{pointers.clear();lastSpan=0;});
 canvas.addEventListener('pointerdown',e=>{
  if(!enabled()||e.button>0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);lastSpan=0;
 });
 canvas.addEventListener('pointermove',e=>{
  const prev=pointers.get(e.pointerId);if(!prev||!enabled())return;
  const x=e.clientX,y=e.clientY,dx=x-prev[0],dy=y-prev[1];pointers.set(e.pointerId,[x,y]);
  if(Math.abs(dx)+Math.abs(dy)<1)return;
  activate();
  if(pointers.size===2){
   const [a,b]=pointers.values(),span=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(lastSpan&&span>1)radius=clamp(radius*lastSpan/span,1.45,45);
   lastSpan=span;
  }else{az+=dx*.006;el=clamp(el+dy*.006,-.07,1.48);}
 });
 for(const type of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{pointers.delete(e.pointerId);lastSpan=0;});
 canvas.addEventListener('wheel',e=>{
  if(!enabled())return;
  e.preventDefault();activate();radius=clamp(radius*Math.exp(e.deltaY*.0013),1.45,45);
 },{passive:false});
 return {reset,position(eye,aim,where,yaw,keys,dt){
  const angle=yaw+az;
  f.set(Math.sin(angle),0,Math.cos(angle));side.set(-f.z,0,f.x);
  const axis=(plus,minus)=>Number(keys.has(plus))-Number(keys.has(minus));
  offset.addScaledVector(f,axis('KeyI','KeyK')*dt*12).addScaledVector(side,axis('KeyL','KeyJ')*dt*12);
  offset.y=clamp(offset.y+axis('KeyU','KeyO')*dt*8,0,26);
  offset.clampLength(0,60);
  aim.copy(where).add(offset);aim.y+=1.21;
  eye.copy(aim).addScaledVector(f,-Math.cos(el)*radius);
  eye.y=Math.max(.42,aim.y+radius*Math.sin(el));
 }};
}
