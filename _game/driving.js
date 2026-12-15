const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const toward=(from,to,delta)=>from+clamp(to-from,-delta,delta);
const ratios=[3.58,2.14,1.48,1.12,.88,.73];
export const vehicleSpec={mass:1370,wheelRadius:.38,wheelbase:2.65,finalDrive:3.55};
export const scooterSpec={mass:186,wheelRadius:.27,wheelbase:1.28,finalDrive:5.8,torque:9,forward:19,offRoad:10,reverse:2.3};
export function carState(x,z,yaw){
 return {x,z,yaw,speed:0,lateral:0,steer:0,gear:0,rpm:850,ax:0,wheel:0,slip:0};
}
export function drive(car,input,dt,onRoad,blocked,spec=vehicleSpec){
 const {mass,wheelRadius,wheelbase,finalDrive}=spec;
 const sign=Math.sign(car.speed);
 const abs=Math.abs(car.speed);
 const surface=onRoad?1:.54;
 const steerAngle=.51/(1+Math.pow(abs/18,1.45));
 car.steer=toward(car.steer,input.steer*steerAngle,dt*2.4);
 const direction=input.up?1:input.down?-1:0;
 const pedalBrake=direction!==0&&sign!==0&&direction!==sign&&abs>.28;
 const throttle=!pedalBrake&&!input.brake&&direction!==0;
 const reverse=direction<0&&(!pedalBrake||car.gear<0);
 let gear=car.gear>0?car.gear:1;
 let rpm=abs/wheelRadius*ratios[gear-1]*finalDrive*60/(2*Math.PI);
 if(rpm>5800&&gear<6)gear+=1;
 if(rpm<2250&&gear>1)gear-=1;
 car.gear=reverse?-1:(abs<.16&&!throttle?0:gear);
 const ratio=reverse?3.2:ratios[gear-1];
 rpm=abs/wheelRadius*ratio*finalDrive*60/(2*Math.PI);
 car.rpm=clamp(Math.max(throttle?1350:850,rpm),850,6600);
 const torque=(spec.torque??202)*(.62+.38*Math.max(0,1-((car.rpm-3425)/3825)**2));
 const traction=surface*7.7*mass;
 const driveForce=throttle?direction*Math.min(traction,torque*ratio*finalDrive*.88/wheelRadius):0;
 const rolling=(onRoad?155:590)*sign*mass/vehicleSpec.mass;
 const drag=(spec===scooterSpec ? .23 : .44)*car.speed*abs;
 const brake=(input.brake?10100:pedalBrake?8600:0)*surface*mass/vehicleSpec.mass;
 const oldSpeed=car.speed;
 car.speed=toward(car.speed+(driveForce-drag)*dt/mass,0,(brake+Math.abs(rolling))*dt/mass);
 if(throttle&&Math.abs(car.speed)<.24&&Math.sign(car.speed)!==direction)car.speed=0;
 car.speed=clamp(car.speed,-(spec.reverse??7),onRoad?(spec.forward??45):(spec.offRoad??16));
 car.ax=(car.speed-oldSpeed)/dt;
 const yawRate=car.speed*Math.tan(car.steer)/wheelbase;
 const lateralAcceleration=yawRate*car.speed;
 const maxLat=surface*(input.brake?3.4:9.0);
 const drift=clamp(lateralAcceleration,-maxLat,maxLat);
 car.yaw+= (Math.abs(car.speed)>.15?drift/car.speed:0)*dt;
 car.slip=lateralAcceleration-drift;
 car.lateral=toward(car.lateral,-clamp(car.slip*.24,-3,3),dt*(input.brake?2.5:5.8));
 const dx=(Math.sin(car.yaw)*car.speed+Math.cos(car.yaw)*car.lateral)*dt;
 const dz=(Math.cos(car.yaw)*car.speed-Math.sin(car.yaw)*car.lateral)*dt;
 if(blocked(car.x+dx,car.z+dz)){
  car.speed*= -.14;car.lateral=0;
 }else{car.x+=dx;car.z+=dz;}
 car.wheel=(car.wheel+car.speed*dt/wheelRadius)%(2*Math.PI);
}
export function busMotion(distance,stopIndex,dwell,dt,stopDistances,total){
 if(dwell>0)return {distance,stopIndex,dwell:Math.max(0,dwell-dt),speed:0};
 const next=stopDistances[stopIndex];
 const delta=(next-distance+total)%total;
 const speed=Math.min(12,Math.sqrt(2*1.9*Math.max(.12,delta)));
 if(delta<=Math.max(.3,speed*dt))return {distance:next,stopIndex:(stopIndex+1)%stopDistances.length,dwell:10,speed:0};
 return {distance:(distance+speed*dt)%total,stopIndex,dwell:0,speed};
}
