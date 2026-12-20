// Longitudinal coordinates are metres travelled towards the temple.
export const sections=[
 [0,180,'The deserted village','सूना गाँव','ଶୂନ୍ୟ ଗାଁ'],
 [180,465,'Bamboo thicket','बाँस का जंगल','ବାଉଁଶ ବଣ'],
 [465,570,'The rail tunnel','रेल सुरंग','ରେଳ ସୁଡ଼ଙ୍ଗ'],
 [570,1010,'The silent grove','खामोश उपवन','ନିରବ ଉପବନ'],
 [1010,1110,'Flooded passage','डूबी हुई सुरंग','ଜଳମଗ୍ନ ସୁଡ଼ଙ୍ଗ'],
 [1110,1380,'The hunting ground','शिकार का जंगल','ଶିକାର ବଣ'],
 [1380,1500,'First light','पहली किरण','ପ୍ରଥମ କିରଣ']
];
export const tasks=[
 [92,-2.4,'Take the lantern beside the hut','झोपड़ी से लालटेन लो','କୁଡ଼ିଆ ପାଖରୁ ଲଣ୍ଠନ ନିଅନ୍ତୁ'],
 [305,2.2,'Recover the first bell from the bamboo','बाँस से पहली घंटी लो','ବାଉଁଶ ପାଖରୁ ପ୍ରଥମ ଘଣ୍ଟି ନିଅନ୍ତୁ'],
 [535,-2.3,'Repeat the rail signal to open the grille','जाली खोलने के लिए संकेत दोहराओ','ଫାଟକ ଖୋଲିବାକୁ ସଙ୍କେତ ଦୋହରାନ୍ତୁ'],
 [765,2.5,'Light the sanctuary flame at the ruins','खंडहर में दीप जलाओ','ଭଗ୍ନ ଦ୍ୱାର ପାଖରେ ଦୀପ ଜାଳନ୍ତୁ'],
 [1065,-2.3,'Restore the pump power in the tunnel','सुरंग में पंप की बिजली चालू करो','ସୁଡ଼ଙ୍ଗରେ ପମ୍ପକୁ ବିଦ୍ୟୁତ ଦିଅନ୍ତୁ'],
 [1310,2.1,'Find the second bell by the old house','पुराने घर से दूसरी घंटी लो','ପୁରୁଣା ଘରୁ ଦ୍ୱିତୀୟ ଘଣ୍ଟି ନିଅନ୍ତୁ'],
 [1500,0,'Ring both bells at the temple gate','मंदिर के द्वार पर दोनों घंटियाँ बजाओ','ମନ୍ଦିର ଦ୍ୱାରରେ ଦୁଇ ଘଣ୍ଟି ବଜାନ୍ତୁ']
];
export const logs=[54,168,241,312,374,448,617,713,807,899,952,1090,1158,1227,1280,1338,1391,1448];
export function jump(p){
 if(!p.jungle||p.air>0)return false;
 p.air=.88;return true;
}
export const tunnels=[[465,570],[1010,1110]];
export const tunnelAt=d=>tunnels.findIndex(([a,b])=>d>=a&&d<=b);
export const zone=d=>sections.findIndex(a=>d<a[1]||a[1]===1500);
export const center=d=>5*Math.sin(d*.023)+2.8*Math.sin(d*.047);
export const barricades=[128,220,263,338,423,477,574,602,695,834,927,977,1023,1115,1201,1256,1356,1423,1466].map((d,i)=>({d,side:[1,-1,1,1,-1,-1][i%6]}));
export const hunts=[[192,286],[398,518],[665,743],[914,1045],[1186,1292],[1325,1482]];
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function start(step=0){
 const d=step?tasks[step-1][0]:0;
 return {d,step,air:0,height:0,jungle:false,x:0,t:0,phase:0,speed:0,face:0,breath:100,charges:step?2:1,stun:0,chase:-1,finished:-1,gap:32,trail:[],foeX:0,focus:false,action:0,bump:0,exhausted:false,look:false,lantern:true};
}
export const sighting=d=>[66,157,362,646,861,1151,1376].find(v=>v>d+3&&v-d<24);
export const near=p=>{if(p.step===6&&p.d<1500)return false;const [d,x]=tasks[p.step];return Math.hypot(p.d-d,p.x-x)<2.65};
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
 const sprint=run&&!p.exhausted&&(x||z);
 const pace=p.jungle?(sprint?10.5:6.25):(sprint?8.7:4.6);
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
 const id=hunts.findIndex(([a,b])=>p.d>=a&&p.d<b);
 if(id<0){p.chase=-1;p.gap=32;return;}
 if(p.chase!==id){p.chase=id;p.gap=17;p.foeX=0;p.stun=0;}
 const gait=easy?4.35:(p.jungle?7.42:6.05)+id*.23+(p.lantern?.38:0);
 p.gap=clamp(p.gap+p.d-prior-(p.stun?-1.2:gait)*dt,0,31);
 p.foeX+=(p.x-p.foeX)*(1-Math.exp(-dt*2));
 if(p.gap<1.35&&!p.stun)return 'caught';
}
