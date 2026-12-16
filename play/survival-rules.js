const cap=(n,min,max)=>Math.max(min,Math.min(max,n));
const readValue=(value,fallback,max)=>Number.isFinite(value)?cap(value,0,max):fallback;

export function restoreSurvival(data={}){
 return {
  food:readValue(data?.food,100,100),water:readValue(data?.water,100,100),
  stamina:readValue(data?.stamina,100,100),
  meals:Math.floor(readValue(data?.meals,2,9)),bottles:Math.floor(readValue(data?.bottles,2,9)),
 };
}

export function survivalMeter(value,movement,running,storm,dt,meter){
 const rate=meter===0?-(.09+.055*movement):meter===1?-(.13+.08*movement+.08*storm):running? -10:8;
 return cap(value+rate*dt,0,100);
}
