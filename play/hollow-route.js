// Distance along the fictional Puri coastal trail, in metres.
export const sections=[
 [0,300,'Nuanai fishing hamlet','नुआनई बस्ती','ନୂଆନଈ ବସ୍ତି'],
 [300,650,'Balukhand forest','बालुखंड वन','ବାଲୁଖଣ୍ଡ ବଣ'],
 [650,1020,'Tidal crossing','ज्वारीय पुल','ଜୁଆର ପୋଲ'],
 [1020,1390,'Forest rest house','वन विश्राम गृह','ବନ ବିଶ୍ରାମ ଗୃହ'],
 [1390,1720,'Flood channel','बाढ़ नाला','ବନ୍ୟା ନାଳ'],
 [1720,2130,'The watchtower','निगरानी मीनार','ଜଗୁଆଳି ମଞ୍ଚ'],
 [2130,2400,'Temple approach','मंदिर मार्ग','ମନ୍ଦିର ବାଟ']
];
export const tasks=[
 [160,-2.4,'Take the lantern by the boats','नाव के पास से लालटेन लो','ଡଙ୍ଗା ପାଖରୁ ଲଣ୍ଠନ ନିଅନ୍ତୁ'],
 [480,2.2,'Recover the forest bell','जंगल में पहली घंटी लो','ବଣରୁ ପ୍ରଥମ ଘଣ୍ଟି ନିଅନ୍ତୁ'],
 [840,-2.3,'Repeat the ferryman’s signal','नाविक का संकेत दोहराओ','ନାଉରିଆର ସଙ୍କେତ ଦୋହରାନ୍ତୁ'],
 [1200,2.5,'Inspect the rest house radio','विश्राम गृह का रेडियो देखो','ବିଶ୍ରାମ ଗୃହର ରେଡିଓ ଦେଖନ୍ତୁ'],
 [1580,-2.3,'Restore the sluice pump','पंप चालू करो','ପମ୍ପ ଚାଲୁ କରନ୍ତୁ'],
 [2040,2.1,'Take the watchtower bell','मीनार की घंटी लो','ମଞ୍ଚରୁ ଘଣ୍ଟି ନିଅନ୍ତୁ'],
 [2400,0,'Ring both bells at the temple gate','मंदिर पर दोनों घंटियाँ बजाओ','ମନ୍ଦିରରେ ଦୁଇ ଘଣ୍ଟି ବଜାନ୍ତୁ']
];
export const logs=[81,236,396,573,743,937,1085,1295,1455,1666,1814,1976,2119,2270,2351];
export const listening=[[654,715],[1478,1530],[1835,1898]];
export const hush=d=>listening.some(([a,b])=>d>=a&&d<b);
export function jump(p){
 if(!p.jungle||p.air>0)return false;
 p.air=.88;return true;
}
export const tunnels=[[1050,1145],[1440,1620]];
export const tunnelAt=d=>tunnels.findIndex(([a,b])=>d>=a&&d<=b);
export const zone=d=>sections.findIndex(a=>d<a[1]||a[1]===2400);
export const center=d=>6*Math.sin(d*.024)+3.3*Math.sin(d*.045)+9*Math.sin(d*.009);
export const barricades=[211,332,429,532,615,710,787,903,987,1119,1258,1344,1422,1521,1632,1703,1772,1863,1941,2090,2175,2231,2321,2376].map((d,i)=>({d,side:[1,-1,1,1,-1,-1][i%6]}));
export const hunts=[[269,449],[527,635],[898,1100],[1301,1468],[1626,1730],[1920,2008],[2110,2240],[2275,2360]];
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function start(step=0){
 const d=step?tasks[step-1][0]:0;
 return {d,step,walk:false,noise:0,alert:false,answered:false,air:0,height:0,jungle:false,x:0,t:0,phase:0,speed:0,face:0,breath:100,charges:step?2:1,stun:0,chase:-1,finished:-1,gap:32,trail:[],foeX:0,focus:false,action:0,bump:0,exhausted:false,look:false,lantern:true};
}
export const sighting=d=>[53,202,467,702,825,1155,1240,1536,1796,1907,2061,2259].find(v=>v>d+3&&v-d<24);
export const near=p=>{if(p.jungle||p.step===6){
 const [target,side]=tasks[p.step];
 return p.d>=target&&Math.abs(p.x-side)<1.35;
}const [d,x]=tasks[p.step];return Math.hypot(p.d-d,p.x-x)<2.65};
export function savePoint(p){
 p.step++;p.charges=2;p.breath=100;p.exhausted=false;p.chase=-1;p.stun=0;p.action=0;
}
export function flare(p){
 if(!p.charges||p.stun>0||p.chase<0)return false;
 p.stun=3.8;p.charges--;p.breath=Math.min(100,p.breath+32);return true;
}
export function advance(p,dt,x,z,run,easy){
 p.t+=dt;p.stun=Math.max(0,p.stun-dt);p.bump=Math.max(0,p.bump-dt);
 const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;
 if(p.breath>28)p.exhausted=false;
 const sprint=run&&!p.walk&&!p.exhausted&&(x||z);
 const pace=p.walk?2.55:p.jungle?(sprint?9.8:5.3):(sprint?8.7:4.6);
 p.air=Math.max(0,p.air-dt);p.height=4.6*(p.air/.88)*(1-p.air/.88);
 const first=p.step?tasks[p.step-1][0]-2.7:0;
 const max=tasks[p.step][0],nx=clamp(p.x+x*pace*dt,-3.34,3.34),nd=clamp(p.d+z*pace*dt,first,max);
 const obstacle=(a,b)=>barricades.some(o=>Math.abs(o.d-b)<.98&&a*o.side>-.55);
 const prior=p.d,px=p.x;
 if(!obstacle(nx,p.d))p.x=nx;
 const hitLog=p.jungle&&p.height<.49&&logs.some(y=>Math.abs(y-nd)<.53&&Math.abs(y-nd)<Math.abs(y-p.d));
 if(!hitLog&&!obstacle(p.x,nd))p.d=nd;
 else p.bump=.5;
 const dist=Math.hypot(p.d-prior,p.x-px);
 if(dist>.0001)p.face=Math.atan2(-(p.x-px),p.d-prior);
 p.speed+=(dist/dt-p.speed)*(1-Math.exp(-16*dt));p.phase+=dist*(sprint?1.78:2.6);
 p.breath=clamp(p.breath+dt*(sprint&&dist?-7.5:12),0,100);
 if(!p.breath)p.exhausted=true;
 const listeningNow=hush(p.d);
 p.noise=clamp(p.noise+dt*(listeningNow&&dist>0&&!p.walk?(sprint?1.1:.48):-.65),0,1);
 if(!listeningNow)p.alert=false;
 else if(p.noise>=1)p.alert=true;
 const id=p.alert?8:hunts.findIndex(([a,b])=>p.d>=a&&p.d<b);
 if(id<0){p.chase=-1;p.gap=32;return;}
 if(p.chase!==id){p.chase=id;p.gap=17;p.foeX=0;p.stun=0;}
 const gait=easy?3.9:(p.jungle?6.75:5.75)+id*.15+(p.lantern?.38:0)+(p.answered?.37:0);
 p.gap=clamp(p.gap+p.d-prior-(p.stun?-1.2:gait)*dt,0,31);
 p.foeX+=(p.x-p.foeX)*(1-Math.exp(-dt*2));
 if(p.gap<1.35&&!p.stun)return 'caught';
}
