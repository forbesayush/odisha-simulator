const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const toward=(from,to,delta)=>from+clamp(to-from,-delta,delta);
const damp=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt));
const ratios=[3.58,2.14,1.48,1.12,.88,.73];
export const vehicleSpec={mass:1370,wheelRadius:.38,wheelbase:2.65,finalDrive:3.55,torque:290,drag:.36,forward:56,offRoad:20,reverse:7,lock:.79,steeringRate:13,steeringSpeed:20};
export const scooterSpec={mass:186,wheelRadius:.27,wheelbase:1.26,finalDrive:5.8,torque:22,drag:.24,forward:29,offRoad:15,reverse:3,lock:.84,steeringRate:16,steeringSpeed:15};
export const bikeSpec={mass:225,wheelRadius:.34,wheelbase:1.45,finalDrive:4.8,torque:46,drag:.27,forward:42,offRoad:17,reverse:3,lock:.72,steeringRate:15,steeringSpeed:17};
export const vehicleSpecs={car:vehicleSpec,scooter:scooterSpec,bike:bikeSpec};
export function carState(x,z,yaw){
 return {x,z,yaw,speed:0,lateral:0,steer:0,gear:0,rpm:850,ax:0,wheel:0,slip:0,throttle:0,braking:0,grip:1,shift:0,turnRate:0};
}
export function drive(car,input,dt,onRoad,blocked,spec=vehicleSpec){
 const {mass,wheelRadius,wheelbase,finalDrive}=spec;
 const sign=Math.sign(car.speed);
 const abs=Math.abs(car.speed);
 car.grip=damp(car.grip,onRoad?1:.54,4,dt);
 const service=1-clamp(car.damage||0,0,100)*.0045;
 const surface=(input.sand?.74:1)*car.grip*(1-.26*clamp(input.rain||0,0,1));
 car.impact=0;
 const steerAngle=spec.lock/(1+Math.pow(abs/spec.steeringSpeed,1.38));
 const steerResponse=spec.steeringRate*(input.steer?1:1.6)/(1+abs*.012);
 car.steer=damp(car.steer,input.steer*steerAngle,steerResponse,dt);
 const direction=Number(input.up)-Number(input.down);
 const pedalBrake=direction!==0&&sign!==0&&direction!==sign&&abs>.28;
 const throttle=!pedalBrake&&!input.brake&&direction!==0;
 const reverse=direction<0&&(!pedalBrake||car.gear<0);
 car.throttle=damp(car.throttle,throttle?1:0,throttle?7:15,dt);
 car.braking=damp(car.braking,input.brake?1:pedalBrake?.85:0,input.brake?20:11,dt);
 let gear=car.gear>0?car.gear:1;
 const previousGear=gear;
 car.shift=Math.max(0,car.shift-dt);
 let rpm=abs/wheelRadius*ratios[gear-1]*finalDrive*60/(2*Math.PI);
 if(car.shift===0){
  if(rpm>5800&&gear<6)gear+=1;
  else if(rpm<2150&&gear>1)gear-=1;
  if(gear!==previousGear)car.shift=.22;
 }
 car.gear=reverse?-1:(abs<.16&&!throttle?0:gear);
 const ratio=reverse?3.2:ratios[gear-1];
 rpm=abs/wheelRadius*ratio*finalDrive*60/(2*Math.PI);
 car.rpm=damp(car.rpm,clamp(Math.max(throttle?1350:850,rpm),850,6600),10,dt);
 const torque=spec.torque*service*(.62+.38*Math.max(0,1-((car.rpm-3425)/3825)**2));
 const traction=surface*7.7*mass;
 const shiftEngagement=1-.48*car.shift/.22;
 const driveForce=pedalBrake||input.brake?0:(direction||sign)*Math.min(traction,torque*ratio*finalDrive*.88/wheelRadius)*car.throttle*shiftEngagement;
 const rolling=(onRoad?155:590)*sign*mass/vehicleSpec.mass;
 const drag=spec.drag*car.speed*abs;
 const brake=11800*car.braking*surface*mass/vehicleSpec.mass;
 const oldSpeed=car.speed;
 car.speed=toward(car.speed+(driveForce-drag)*dt/mass,0,(brake+Math.abs(rolling))*dt/mass);
 if(throttle&&Math.abs(car.speed)<.24&&Math.sign(car.speed)!==direction)car.speed=0;
 const topSpeed=service*(spec.offRoad+(spec.forward-spec.offRoad)*(car.grip-.54)/.46);
 car.speed=toward(car.speed,clamp(car.speed,-spec.reverse,topSpeed),dt*10);
 car.ax=damp(car.ax,(car.speed-oldSpeed)/dt,10,dt);
 const yawRate=car.speed*Math.tan(car.steer)/wheelbase;
 const lateralAcceleration=yawRate*car.speed;
 const maxLat=surface*(input.brake?9:12.75);
 const drift=clamp(lateralAcceleration,-maxLat,maxLat);
 const rotate=abs>.15?drift/car.speed:0;
 const pivot=input.brake&&abs>2?car.steer*.72*sign:0;
 car.turnRate=damp(car.turnRate,clamp(rotate+pivot,-2.35,2.35),abs<1?27:14,dt);
 car.yaw+=car.turnRate*dt;
 car.slip=lateralAcceleration-drift;
 car.lateral=toward(car.lateral,-clamp(car.slip*.24,-3,3),dt*(input.brake?2.5:5.8));
 const dx=(Math.sin(car.yaw)*car.speed+Math.cos(car.yaw)*car.lateral)*dt;
 const dz=(Math.cos(car.yaw)*car.speed-Math.sin(car.yaw)*car.lateral)*dt;
 if(blocked(car.x+dx,car.z+dz)){
  const glideX=car.x+dx,glideZ=car.z+dz;
  if(Math.abs(dx)>=Math.abs(dz)&&!blocked(glideX,car.z))car.x=glideX;
  else if(!blocked(car.x,glideZ))car.z=glideZ;
  else if(!blocked(glideX,car.z))car.x=glideX;
  car.impact=Math.abs(car.speed);car.turnRate=0;
  car.speed*=.34;car.lateral=0;
 }else{car.x+=dx;car.z+=dz;}
 car.wheel=(car.wheel+car.speed*dt/wheelRadius)%(2*Math.PI);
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

