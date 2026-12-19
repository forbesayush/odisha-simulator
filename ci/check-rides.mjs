import assert from 'node:assert/strict';
import {carState,drive,olaSpec,urbanSpec,bikeSpec,vehicleSpec,wheelPose,finitePose} from '../_game/driving.js';
const road=()=>false;
for(const spec of [olaSpec,urbanSpec,bikeSpec,vehicleSpec]){
 const c=carState(0,0,0),advance=(input,n=1,blocked=road)=>{
  for(let i=0;i<n;i++)drive(c,input,1/90,true,blocked,spec);
 };
 const axle=(x,z)=>wheelPose(c,x,z,spec.wheelRadius,spec.wheelbase);
 advance({up:true},270);
 assert.ok(c.speed>4&&finitePose(c));
 assert.ok(Math.abs(axle(0,-1).roll*spec.wheelRadius-c.z)<1e-7,'straight path');
 assert.ok(axle(0,-1).roll>Math.PI*4,'multi turn continuity');
 assert.equal(axle(0,-1).angle,0);
 if(spec.motor)assert.equal(c.gear,1);
 let before=c.rearTravel;
 advance({up:true,steer:1},90);
 assert.ok(c.frontTravel>c.rearTravel&&c.rearTravel>before);
 assert.ok(axle(.65,1).angle>axle(-.65,1).angle);
 assert.ok(axle(.65,-1).roll<axle(-.65,-1).roll);
 if(spec.leanLimit)assert.ok(c.bank>0);
 advance({down:true},450);assert.equal(c.speed,0,'brake must hold at rest');
 assert.equal(c.bank,0);assert.equal(c.turnRate,0);
 before=c.rearTravel;advance({},18);advance({down:true},90);
 assert.ok(c.rearTravel<before&&c.speed<0&&c.gear===-1);
 advance({brake:true},180);assert.equal(c.speed,0);
 advance({up:true,cap:30/3.6},600);assert.ok(c.speed<=30/3.6+.001&&c.speed>7);
 const yaw=c.yaw,old=c.rearTravel;
 advance({up:true,steer:1},1,()=>true);
 assert.equal(c.yaw,yaw);assert.equal(c.rearTravel,old);assert.equal(c.speed,0);
 assert.equal(c.pitch,0);
 for(const k of ['frontTravel','rearTravel','yawTravel','steer','pitch','ax','rpm','braking','throttle']){
  assert.ok(!finitePose({...c,[k]:NaN}),k);
 }
 const samples=[30,60,120].map(rate=>{
  const car=carState(0,0,0);
  for(let i=0;i<rate*2;i++)drive(car,{up:true,steer:.34},1/rate,true,road,spec);
  return car;
 });
 assert.ok(Math.max(...samples.map(v=>v.rearTravel))-Math.min(...samples.map(v=>v.rearTravel))<.45);
 console.log('Passed axle, steering, reverse, cap, recovery and timestep tests',spec.motor||spec.mass);
}
