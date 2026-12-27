import {tr} from './stories.js';

export const copy = {
 walk: tr('On foot', 'पैदल', 'ପାଦରେ'),
 scooter: tr('Scooty', 'स्कूटी', 'ସ୍କୁଟି'),
 bike: tr('Motorbike', 'मोटरसाइकिल', 'ମୋଟରସାଇକେଲ୍'),
 character: tr('Character', 'पात्र', 'ଚରିତ୍ର'),
 switchCharacter: tr('Switch character', 'पात्र बदलें', 'ଚରିତ୍ର ବଦଳାନ୍ତୁ'),
 mousa: tr('Mousa', 'मौसा', 'ମଉସା'),
 mousi: tr('Mousi', 'मौसी', 'ମାଉସୀ'),
 transport: tr('Travel', 'यात्रा', 'ଯାତ୍ରା'),
 travel: tr('Travel mode', 'यात्रा का साधन', 'ଯାତ୍ରାର ମାଧ୍ୟମ'),
 moving: tr('Stop to change travel mode.', 'साधन बदलने के लिए रुकें।', 'ଯାତ୍ରା ମାଧ୍ୟମ ବଦଳାଇବା ପାଇଁ ରୁହନ୍ତୁ।'),
 free: tr('Free roam', 'खुली सैर', 'ମୁକ୍ତ ଭ୍ରମଣ'),
 freeGoal: tr('Follow the map, discover landmarks, or choose a story from the journal.', 'नक्शे से जगहें खोजें या डायरी से कोई कहानी चुनें।', 'ମାନଚିତ୍ର ଦେଖି ସ୍ଥାନ ଖୋଜନ୍ତୁ କିମ୍ବା ଡାଏରୀରୁ କାହାଣୀ ବାଛନ୍ତୁ।'),
 keys: tr('WASD move · Space brake/run · E interact · V travel · C camera · R recover', 'WASD चलें · Space ब्रेक/दौड़ें · E बातचीत · V साधन · C कैमरा · R सड़क', 'WASD ଚାଲନ୍ତୁ · Space ବ୍ରେକ୍/ଦୌଡ଼ନ୍ତୁ · E କଥାବାର୍ତ୍ତା · V ଯାତ୍ରା · C କ୍ୟାମେରା · R ରାସ୍ତା'),
 landmarks: tr('Landmarks', 'दर्शनीय स्थल', 'ଦର୍ଶନୀୟ ସ୍ଥାନ'),
 undiscovered: tr('Undiscovered', 'अभी नहीं देखा', 'ଏଯାଏଁ ଦେଖିନାହାନ୍ତି'),
 examine: tr('E · Discover landmark', 'E · स्थल खोजें', 'E · ସ୍ଥାନ ଆବିଷ୍କାର କରନ୍ତୁ'),
 track: tr('Track', 'रास्ता देखें', 'ମାର୍ଗ ଦେଖନ୍ତୁ'),
 untrack: tr('Stop tracking', 'रास्ता हटाएँ', 'ମାର୍ଗ ହଟାନ୍ତୁ'),
 keepExploring: tr('Keep exploring', 'सैर जारी रखें', 'ଭ୍ରମଣ ଜାରି ରଖନ୍ତୁ'),
 discovered: tr('Landmark discovered', 'स्थल मिल गया', 'ସ୍ଥାନ ଆବିଷ୍କୃତ'),
 visit: tr('Visit this landmark and interact to record it.', 'यहाँ पहुँचें और स्थल दर्ज करें।', 'ଏହି ସ୍ଥାନକୁ ଯାଇ ଡାଏରୀରେ ଲେଖନ୍ତୁ।'),
 stories: tr('Stories', 'कहानियाँ', 'କାହାଣୀ'),
 sprint: tr('Run', 'दौड़ें', 'ଦୌଡ଼ନ୍ତୁ'),
 forward: tr('Move forward', 'आगे चलें', 'ଆଗକୁ ଚାଲନ୍ତୁ'),
 back: tr('Walk backward', 'पीछे चलें', 'ପଛକୁ ଚାଲନ୍ତୁ'),
 dawn: tr('Dawn', 'भोर', 'ଭୋର'),
 day: tr('Day', 'दिन', 'ଦିନ'),
 dusk: tr('Dusk', 'साँझ', 'ସନ୍ଧ୍ୟା'),
 night: tr('Night', 'रात', 'ରାତି'),
};

export const temples=[
 {id:'mukteswar',x:-120,z:-150,host:'Mina',rig:'rina',shop:'pitha',price:20,stock:'meals',
  name:tr('Mukteswar','मुक्तेश्वर','ମୁକ୍ତେଶ୍ୱର'),item:tr('Kakara pitha','काकरा पीठा','କାକରା ପିଠା'),
  note:tr('Follow the stone arch to Mina’s pitha stand.','मेहराब से मीना की पीठा दुकान तक जाएँ।','ତୋରଣ ପାଖରେ ମୀନାଙ୍କ ପିଠା ଦୋକାନ ଅଛି।')},
 {id:'rajarani',x:82,z:-146,host:'Hari',rig:'babu',shop:'coconuts',price:15,stock:'bottles',
  name:tr('Rajarani','राजारानी','ରାଜାରାଣୀ'),item:tr('Coconut water','नारियल पानी','ପଇଡ଼ ପାଣି'),
  note:tr('Hari sells green coconuts by the sandstone towers.','मंदिर के पास हरि से नारियल लें।','ମନ୍ଦିର ପାଖରେ ହରି ପଇଡ଼ ବିକନ୍ତି।')},
 {id:'lingaraj',x:295,z:-90,host:'Jaya',rig:'mili',shop:'flowers',price:12,
  name:tr('Lingaraj','लिंगराज','ଲିଙ୍ଗରାଜ'),item:tr('Marigold garland','गेंदे की माला','ଗେଣ୍ଡୁ ମାଳ'),
  note:tr('Look for Jaya’s garlands near the tall spire.','ऊँचे शिखर के पास जया की मालाएँ देखें।','ଉଚ୍ଚ ଶିଖର ପାଖରେ ଜୟାଙ୍କ ମାଳ ଦେଖନ୍ତୁ।')},
 {id:'bluehill',x:-80,z:218,name:tr('Blue Hill · Jagannath','नील पहाड़ी · जगन्नाथ','ନୀଳ ପାହାଡ଼ · ଜଗନ୍ନାଥ'),
  note:tr('Look for three painted faces below a red pennant.','लाल ध्वज के नीचे तीन रंगे हुए मुख देखें।','ନାଲି ପତାକା ତଳେ ତିନି ଠାକୁରଙ୍କୁ ଦେଖନ୍ତୁ।')},
 {id:'kadamba',x:236,z:119,name:tr('Kadamba · Ganesha','कदंब · गणेश','କଦମ୍ବ · ଗଣେଶ'),
  note:tr('Eight corners catch the light above the hall of Ganesha.','गणेश मंडप के आठ कोने रोशनी में चमकते हैं।','ଗଣେଶ ମଣ୍ଡପର ଆଠ କୋଣ ଆଲୋକରେ ଝଲସୁଛି।')}
].map(t=>({...t,markerX:t.x,markerZ:t.z+18}));

export const landmarks = [
 {
  id: 'dhauli', x: -281, z: -85, markerX: -281, markerZ: -67, kind: 'stupa',
  name: tr('Dhauli Peace Pagoda', 'धौली शांति स्तूप', 'ଧଉଳି ଶାନ୍ତି ସ୍ତୂପ'),
  note: tr('A white stupa overlooks the fields of the Daya valley.', 'सफ़ेद स्तूप दया घाटी के खेतों के ऊपर दिखाई देता है।', 'ଧଳା ଶାନ୍ତି ସ୍ତୂପରୁ ଦୟା ଉପତ୍ୟକାର କ୍ଷେତ ଦେଖାଯାଏ।'),
 },
 {
  id: 'raghurajpur', x: 45, z: 54, markerX: 45, markerZ: 69, kind: 'craft',
  name: tr('Raghurajpur Craft Lane', 'रघुराजपुर शिल्प गली', 'ରଘୁରାଜପୁର କଳା ଗଳି'),
  note: tr('Painted facades and scrolls line this lane inspired by Odisha’s Pattachitra village.', 'ओडिशा के पट्टचित्र गाँव से प्रेरित इस गली में चित्रित दीवारें और पट्ट हैं।', 'ଓଡ଼ିଶାର ପଟ୍ଟଚିତ୍ର ଗାଁରୁ ପ୍ରେରିତ ଏହି ଗଳିରେ ଚିତ୍ରିତ କାନ୍ଥ ଓ ପଟ ରହିଛି।'),
 },
 {
  id: 'wetlands', x: -260, z: 380, markerX: -260, markerZ: 364, kind: 'hide',
  name: tr('Chilika Bird Hide', 'चिलिका पक्षी चौकी', 'ଚିଲିକା ପକ୍ଷୀ ଦର୍ଶନ ଘର'),
  note: tr('Pause above the reeds and watch the lagoon’s birds sweep past.', 'सरकंडों के ऊपर रुकें और झील के पक्षियों को उड़ते देखें।', 'ନଳବଣ ପାଖରେ ରହି ଚିଲିକାର ପକ୍ଷୀମାନଙ୍କ ଉଡ଼ାଣ ଦେଖନ୍ତୁ।'),
 },
 {
  id: 'konark', at: .338, offset: -23,
  name: tr('Konark Sun Temple', 'कोणार्क सूर्य मंदिर', 'କୋଣାର୍କ ସୂର୍ଯ୍ୟ ମନ୍ଦିର'),
  note: tr('Konark’s stone chariot inspires this sandstone tower and carved wheel.', 'कोणार्क के पत्थर के रथ से यह बलुआ पत्थर का शिखर और तराशा पहिया प्रेरित हैं।', 'କୋଣାର୍କର ପଥର ରଥରୁ ଏହି ବାଲୁକାପଥର ଶିଖର ଓ ଖୋଦିତ ଚକ ପ୍ରେରିତ।'),
 },
 {
  id: 'golden', x: 528, z: 181, markerX: 524, markerZ: 184,
  name: tr('Puri Seafront', 'पुरी समुद्र तट', 'ପୁରୀ ସମୁଦ୍ର ତଟ'),
  note: tr('The Bay of Bengal meets the open sands of Puri.', 'बंगाल की खाड़ी पुरी की खुली रेत से मिलती है।', 'ପୁରୀର ବାଲୁକା ତଟରେ ବଙ୍ଗୋପସାଗରର ଢେଉ ଲାଗେ।'),
 },
 ...temples,
];

export const travelModes = ['car', 'scooter', 'bike', 'walk'];
export const walkSpeed=5.1;
export const runSpeed=9.35;
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));

export function walk(state, input, dt, blocked) {
 if(!(dt>0))return;
 const across=-(input.steer||0),along=Number(!!input.down)-Number(!!input.up);
 const directional=input.relative&&!!(across||along);
 const turn=1-Math.exp(-(input.steer?16:28)*dt);
 state.turnRate+=((input.steer||0)*(Math.abs(state.speed)>walkSpeed?2.62:3.52)-state.turnRate)*turn;
 if(input.relative){
  state.turnRate=0;
  if(directional){
   const delta=Math.atan2(across,along)-state.yaw;
   state.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*17));
  }
 }else state.yaw+=state.turnRate*dt;
 const travel=input.stairs?1.86:input.hall?2.45:input.precise?1.85:input.brake?runSpeed:walkSpeed;
 const requested = input.relative?(directional?travel:0):(Number(!!input.up)-Number(!!input.down))*(input.down&&!input.up?Math.min(travel,walkSpeed*.6):travel);
 state.speed+=clamp(requested-state.speed,(input.stairs||input.hall?36:requested*state.speed<0?40:requested?19:31)*dt);
 const oldX=state.x,oldZ=state.z;
 const angle=directional?Math.atan2(across,along):state.yaw;
 const x = state.x + Math.sin(angle) * state.speed * dt;
 const z = state.z + Math.cos(angle) * state.speed * dt;
 if (!blocked(x, state.z)) state.x = x;
 if (!blocked(state.x, z)) state.z = z;
 const distance=Math.hypot(state.x-oldX,state.z-oldZ);
 const speed=distance/dt;
 if(speed<.0001)state.speed=0;
 state.gaitSpeed=(state.gaitSpeed||0)+(speed-(state.gaitSpeed||0))*(1-Math.exp(-dt*18));
 state.turnLean=(state.turnLean||0)+((state.turnRate*.023*Math.min(1,speed/3))-(state.turnLean||0))*(1-Math.exp(-dt*9));
 state.climbing=(state.climbing||0)+((input.stairs&&speed>.1?1:0)-(state.climbing||0))*(1-Math.exp(-dt*13));
 const stride=input.stairs?1.2:1.39+Math.min(2.9,speed*.316);
 state.wheel=(state.wheel+Math.sign(state.speed)*distance*2*Math.PI/stride)%(2*Math.PI);
}

export function sprint(state,requested,stamina){
 if(stamina<=4)state.wind=true;
 if(stamina>=25)state.wind=false;
 return requested&&!state.wind;
}
