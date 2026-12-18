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
];

export const travelModes = ['car', 'scooter', 'bike', 'walk'];
export const walkSpeed=4.6;
export const runSpeed=7.8;
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));

export function walk(state, input, dt, blocked) {
 const turn=1-Math.exp(-11*dt);
 state.turnRate+=(input.steer*2.7-state.turnRate)*turn;
 state.yaw+=state.turnRate*dt;
 const requested = (Number(input.up)-Number(input.down))*(input.down&&!input.up?walkSpeed*.6:input.brake?runSpeed:walkSpeed);
 state.speed+=clamp(requested-state.speed,14*dt);
 const oldX=state.x,oldZ=state.z;
 const x = state.x + Math.sin(state.yaw) * state.speed * dt;
 const z = state.z + Math.cos(state.yaw) * state.speed * dt;
 if (!blocked(x, state.z)) state.x = x;
 if (!blocked(state.x, z)) state.z = z;
 const distance=Math.hypot(state.x-oldX,state.z-oldZ);
 state.gaitSpeed=distance/dt;
 state.wheel=(state.wheel+Math.sign(state.speed)*distance*3.4)%(2*Math.PI);
}

