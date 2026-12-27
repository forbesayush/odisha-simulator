const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const toward=(from,to,delta)=>from+clamp(to-from,-delta,delta);
const damp=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt));
const ratios=[3.58,2.14,1.48,1.12,.88,.73];
export const vehicleSpec={corner:12.4,decel:10.3,mass:1370,wheelRadius:.38,wheelbase:2.65,finalDrive:3.55,torque:290,drag:.36,forward:56,offRoad:20,reverse:7,lock:.79,steeringRate:13,steeringSpeed:20};
export const scooterSpec={corner:9.8,decel:8.9,leanLimit:.73,bankRate:12,mass:186,wheelRadius:.27,wheelbase:1.26,finalDrive:5.8,torque:22,drag:.24,forward:29,offRoad:15,reverse:3,lock:.84,steeringRate:16,steeringSpeed:15};
export const bikeSpec={corner:13.1,decel:10.6,leanLimit:.91,bankRate:10,mass:225,wheelRadius:.33,wheelbase:1.45,finalDrive:4.8,torque:46,drag:.27,forward:42,offRoad:17,reverse:3,lock:.72,steeringRate:15,steeringSpeed:17};
export const olaSpec={...scooterSpec,wheelRadius:.2162,wheelbase:1.487,motor:'electric',torque:31,finalDrive:8.2,forward:31};
export const urbanSpec={...scooterSpec,wheelRadius:.25725,wheelbase:1.397,motor:'cvt',torque:24,forward:28};
export const cycleSpec={...scooterSpec,corner:10.4,decel:9.2,leanLimit:.62,bankRate:13,mass:85,wheelRadius:.34,wheelbase:1.12,motor:'electric',torque:16,finalDrive:5.5,drag:.18,forward:13,offRoad:10,reverse:2.5,lock:.92,steeringRate:18,steeringSpeed:11};
export const superbikeSpec={...bikeSpec,corner:15.2,decel:12.6,leanLimit:1.02,bankRate:12,mass:198,wheelRadius:.32,wheelbase:1.41,torque:64,drag:.23,forward:54,offRoad:18,steeringRate:17,steeringSpeed:20};
export const carSpecs={
 'touring-car':vehicleSpec,
 'ghats-suv':{...vehicleSpec,mass:1620,torque:330,forward:53,offRoad:29,corner:11.6,decel:10.1},
 'ambassador':{...vehicleSpec,mass:1480,torque:250,forward:46,offRoad:22,corner:10.9,decel:9.4},
 'sports-gt':{...vehicleSpec,mass:1180,torque:385,forward:72,offRoad:19,corner:15.2,decel:12.4,drag:.31,steeringSpeed:24},
 'coastal-suv':{...vehicleSpec,mass:1680,torque:345,forward:55,offRoad:30,corner:11.8,decel:10.4},
 'odisha-taxi':{...vehicleSpec,mass:1390,torque:280,forward:52,offRoad:21,corner:12.1,decel:10.2},
 'police-cruiser':{...vehicleSpec,mass:1490,torque:360,forward:64,offRoad:23,corner:14.1,decel:12.2},
 'delivery-van':{...vehicleSpec,mass:1950,torque:330,forward:44,offRoad:19,corner:9.9,decel:9.1},
 'pickup-truck':{...vehicleSpec,mass:1820,torque:365,forward:49,offRoad:28,corner:10.8,decel:9.8},
};
export const twoWheelerSpecs={
 ola:olaSpec,
 urban:urbanSpec,
 bicycle:cycleSpec,
 'road-bike':bikeSpec,
 'sport-bike':superbikeSpec,
};
export const vehicleSpecs={car:vehicleSpec,scooter:scooterSpec,bike:bikeSpec};
export function carState(x,z,yaw){
 return {x,z,yaw,speed:0,lateral:0,steer:0,gear:0,rpm:850,ax:0,wheel:0,pitch:0,rearTravel:0,frontTravel:0,yawTravel:0,slip:0,throttle:0,braking:0,grip:1,shift:0,turnRate:0,bank:0,cornering:0,distance:0};
}
// Stop invalid physics samples before they can reach traffic, camera or saves.
export function finitePose(c){
 return Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.yaw)&&
  Number.isFinite(c.speed)&&Number.isFinite(c.turnRate)&&Number.isFinite(c.lateral)&&
  Number.isFinite(c.wheel)&&Number.isFinite(c.bank)&&[c.steer,c.rpm,c.braking,c.throttle,c.ax,c.pitch,c.rearTravel,c.frontTravel,c.yawTravel,c.grip,c.shift,c.slip,c.distance,c.cornering].every(Number.isFinite);
}
export function drive(car,input,dt,onRoad,blocked,spec=vehicleSpec){
 if(!(dt>0)||!Number.isFinite(dt))return;
 // Split long frames before contact testing and limit runaway catch-up.
 if(dt>1/45){
  const span=Math.min(.25,dt),n=Math.ceil(span*90);
  let peak=0,travel=0;
  for(let i=0;i<n;i++){drive(car,input,span/n,onRoad,blocked,spec);peak=Math.max(peak,car.impact);travel+=car.distance;}
  car.impact=peak;car.distance=travel;return;
 }
 const {mass,wheelRadius,wheelbase,finalDrive}=spec;
 const sign=Math.sign(car.speed);
 const abs=Math.abs(car.speed);
 car.grip=damp(car.grip,onRoad?1:.54,4,dt);
 const service=1-clamp(car.damage||0,0,100)*.0045;
 const surface=(input.sand?.74:1)*car.grip*(1-.26*clamp(input.rain||0,0,1));
 car.impact=0;
 // At speed the full key press asks for a corner, not a parking manoeuvre.
 const lock=spec.lock/(1+Math.pow(abs/spec.steeringSpeed,1.38));
 const assist=input.assist!==false;
 const steerAngle=Math.min(lock,Math.atan2(wheelbase*spec.corner*1.27*(assist?Math.sqrt(surface):1),abs*abs));
 const steering=clamp(input.steer||0,-1,1);
 const steerResponse=spec.steeringRate*(steering*car.steer<=0?2.1:1.34)/(1+abs*.009);
 car.steer=damp(car.steer,steering*steerAngle,steerResponse*(input.response||1),dt);
 const direction=Number(!!input.up)-Number(!!input.down);
 // An S press made at road speed is a brake until released. A fresh
 // press from rest selects reverse, even if the brake pressure is decaying.
 if(!input.down)car.reverseLock=false;
 else if(car.speed>.02||input.up||input.brake)car.reverseLock=true;
 const hardBrake=input.brake||(input.up&&input.down)||car.reverseLock;
 const target=Math.min(input.cap||Infinity,input.cruise||Infinity);
 const overspeed=Math.max(0,car.speed-target);
 const pedalBrake=direction!==0&&sign!==0&&direction!==sign&&abs>.28;
 const throttle=!pedalBrake&&!hardBrake&&direction!==0&&(direction<0||car.speed<target);
 const reverse=abs>.28?sign<0:throttle&&direction<0;
 car.throttle=damp(car.throttle,throttle?(input.power??1)*clamp((target-car.speed)*.8,.15,1):0,throttle?11:24,dt);
 car.braking=damp(car.braking,hardBrake?1:pedalBrake?.96:Math.min(.48,overspeed*.23),hardBrake?28:21,dt);
 let gear=Number.isInteger(car.gear)&&car.gear>0&&car.gear<=6?car.gear:1;
 const previousGear=gear;
 car.shift=Math.max(0,car.shift-dt);
 let rpm=abs/wheelRadius*ratios[gear-1]*finalDrive*60/(2*Math.PI);
 if(!spec.motor&&!reverse&&car.shift===0){
  if(rpm>5800&&gear<6)gear+=1;
  else if(rpm<2150&&gear>1)gear-=1;
  if(gear!==previousGear)car.shift=.22;
 }
 car.gear=reverse?-1:(abs<.16&&!throttle?0:gear);
 if(spec.motor){gear=1;car.shift=0;if(car.gear>0)car.gear=1;}
 const ratio=spec.motor==='electric'?1:spec.motor==='cvt'?clamp(18/(abs+2),1.05,3.7):reverse?3.2:ratios[gear-1];
 rpm=abs/wheelRadius*ratio*finalDrive*60/(2*Math.PI);
 car.rpm=damp(car.rpm,spec.motor==='electric'?Math.min(9900,rpm):clamp(Math.max(throttle?1350:850,rpm),850,6600),10,dt);
 const torque=spec.torque*service*(.62+.38*Math.max(0,1-((car.rpm-3425)/3825)**2));
 const traction=surface*7.7*mass;
 const shiftEngagement=1-.48*car.shift/.22;
 const driveForce=!throttle?0:direction*Math.min(traction,torque*ratio*finalDrive*.88/wheelRadius)*car.throttle*shiftEngagement;
 const rolling=((onRoad?155:590)/vehicleSpec.mass+(!throttle?.81:0))*sign*mass;
 const drag=spec.drag*car.speed*abs;
 const brake=spec.decel*car.braking*surface*mass;
 const oldSpeed=car.speed;
 const yaw0=car.yaw;
 car.speed=toward(car.speed+(driveForce-drag)*dt/mass,0,(brake+Math.abs(rolling))*dt/mass);
 if(throttle&&Math.abs(car.speed)<.24&&Math.sign(car.speed)!==direction)car.speed=0;
 const topSpeed=service*(spec.offRoad+(spec.forward-spec.offRoad)*(car.grip-.54)/.46);
 car.speed=toward(car.speed,clamp(car.speed,-spec.reverse,topSpeed),dt*10);
 if(oldSpeed<=target&&car.speed>target)car.speed=target;
 if(throttle&&direction>0&&oldSpeed>=0&&oldSpeed<=topSpeed)car.speed=Math.min(car.speed,topSpeed);
 car.ax=damp(car.ax,(car.speed-oldSpeed)/dt,10,dt);
 car.pitch=damp(car.pitch,spec.leanLimit?clamp(-car.ax*.004,-.03,.042):0,9,dt);
 // Acceleration and braking use some of the available tyre grip.
 const load=clamp(Math.abs(car.ax)/(Math.max(.18,surface)*spec.decel),0,1);
 const maxLat=surface*spec.corner*Math.sqrt(1-.44*load*load);
 const v=Math.abs(car.speed);
 const request=car.speed**2*Math.tan(car.steer)/wheelbase;
 let corner=clamp(request,-maxLat,maxLat);
 if(spec.leanLimit){
  // Direct steering at walking pace, coordinated lean at road speed.
  const blend=clamp((v-2.5)/6,0,1);
  const target=clamp(Math.atan2(corner,9.81),-spec.leanLimit,spec.leanLimit);
  car.bank=damp(car.bank,target,spec.bankRate*(steering?1:1.6),dt);
  const fromLean=clamp(9.81*Math.tan(car.bank),-maxLat,maxLat);
  corner+=(fromLean-corner)*blend;
 }
 // Use the current speed for BOTH the low-speed guard and the divisor.
 // Braking or changing direction may already have taken us through zero.
 const rotate=v>.15?corner/car.speed:0;
 const pivot=!spec.leanLimit&&input.brake&&v>2&&Math.abs(steering)>.05?car.steer*.56*sign:0;
 car.turnRate=damp(car.turnRate,clamp(rotate+pivot,-2.35,2.35),v<1?32:20,dt);
 if(v<.02&&!throttle){car.speed=0;car.gear=0;}
 if(v<.15){car.turnRate=car.lateral=0;car.bank=0;}
 car.yaw+=car.turnRate*dt;
 car.cornering=car.turnRate*car.speed;
 car.slip=request-clamp(request,-maxLat,maxLat);
 const slide=spec.leanLimit?.038:.128;
 car.lateral=toward(car.lateral,-clamp(car.slip*slide,-1.8,1.8),dt*(input.brake?6:11));
 const mid=(yaw0+car.yaw)*.5;
 const sideSpeed=car.lateral+car.turnRate*wheelbase*.5;
 const dx=(Math.sin(mid)*car.speed+Math.cos(mid)*sideSpeed)*dt;
 const dz=(Math.cos(mid)*car.speed-Math.sin(mid)*sideSpeed)*dt;
 const x0=car.x,z0=car.z;
 if(blocked(car.x+dx,car.z+dz)){
  const glideX=car.x+dx,glideZ=car.z+dz;
  if(Math.abs(dx)>=Math.abs(dz)&&!blocked(glideX,car.z))car.x=glideX;
  else if(!blocked(car.x,glideZ))car.z=glideZ;
  else if(!blocked(glideX,car.z))car.x=glideX;
  const lost=Math.hypot(car.x-x0-dx,car.z-z0-dz)/dt;
  car.impact=lost;car.turnRate=car.cornering=car.bank=0;
  if(car.x===x0&&car.z===z0){car.speed=0;car.gear=0;car.yaw=yaw0;car.ax=0;car.pitch=0;car.slip=0;}
  else car.speed*=Math.max(0,1-lost/Math.max(.001,Math.hypot(car.speed,car.lateral)));
  car.lateral=0;
 }else{car.x+=dx;car.z+=dz;}
 car.distance=Math.hypot(car.x-x0,car.z-z0);
 // Keep unwrapped distances. Reducing an angle modulo 2π *before* scaling
 // it for different tyre sizes used to make the animation jump every turn.
 const ds=(car.x-x0)*Math.sin(mid)+(car.z-z0)*Math.cos(mid);
 const dyaw=car.yaw-yaw0;
 car.rearTravel+=ds;
 car.frontTravel+=Math.sign(ds)*Math.hypot(ds,dyaw*wheelbase);
 car.yawTravel+=dyaw;
 car.wheel=car.rearTravel/wheelRadius;
 if(car.speed===0&&!throttle){car.slip=0;car.ax=0;}
}
export function wheelPose(state,x,z,radius,base){
 const front=z>0;
 const k=Math.tan(state.steer)/base;
 const angle=front?Math.atan2(k*base,1-k*x):0;
 const path=front?state.frontTravel:state.rearTravel;
 return {angle,roll:(path-x*state.yawTravel)/radius};
}
export function busMotion(distance,stopIndex,dwell,dt,stopDistances,total,previousSpeed=0,traffic=false){
 if(dwell>0)return {distance,stopIndex,dwell:Math.max(0,dwell-dt),speed:0};
 const next=stopDistances[stopIndex];
 const delta=(next-distance+total)%total;
 const desired=traffic?0:Math.min(12,Math.sqrt(2*1.65*Math.max(.12,delta)));
 const speed=toward(previousSpeed,desired,dt*(desired>previousSpeed?1.75:3.4));
 if(delta<=Math.max(.3,speed*dt))return {distance:next,stopIndex:(stopIndex+1)%stopDistances.length,dwell:10,speed:0};
 return {distance:(distance+speed*dt)%total,stopIndex,dwell:0,speed};
}

