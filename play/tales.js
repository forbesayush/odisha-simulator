import {tr} from './stories.js';
export const shrineCopy={
 shrines:tr('Temple stories','मंदिर की कहानियाँ','ମନ୍ଦିର କାହାଣୀ'),
 chapters:tr('Chapters','अध्याय','ଅଧ୍ୟାୟ'),
 outingsTab:tr('Explore','घूमना','ଭ୍ରମଣ'),
 climb:tr('Walk up the seven steps. Follow the gold light.','सात सीढ़ियाँ चढ़ें और सुनहरी रोशनी तक जाएँ।','ସାତଟି ପାହାଚ ଚଢ଼ି ସୁନେଲି ଆଲୋକ ପାଖକୁ ଯାଆନ୍ତୁ।'),
 hallInfo:tr('Walk into each hall and follow the light. Earn ₹150 on your first visit through each story.','मंडप में रोशनी का पीछा करें। हर कहानी पहली बार पूरी करने पर ₹150 मिलेंगे।','ମଣ୍ଡପରେ ଆଲୋକକୁ ଅନୁସରଣ କରନ୍ତୁ। ପ୍ରଥମ ଥର ପ୍ରତି କାହାଣୀ ପାଇଁ ₹୧୫୦ ପାଇବେ।'),
 enterHall:tr('Visit steps','सीढ़ियों पर जाएँ','ପାହାଚକୁ ଯାଆନ୍ତୁ'),
 hindiTrack:tr('Hindi narration','हिंदी में सुनें','ହିନ୍ଦୀରେ ଶୁଣନ୍ତୁ'),
 progressText:tr('Finished','पूरी हुईं','ସମ୍ପୂର୍ଣ୍ଣ'),
 keepGoing:tr('Continue','आगे बढ़ें','ଆଗକୁ'),
 stepOut:tr('Use the steps to exit','सीढ़ियों से बाहर जाएँ','ପାହାଚ ଦେଇ ବାହାରନ୍ତୁ'),
 playTale:tr('Play story','कहानी शुरू करें','କାହାଣୀ ଆରମ୍ଭ'),
};
export const tales=[
 {id:'wick',order:[0,1,2],title:tr('The last wick','आखिरी बाती','ଶେଷ ବଳିତା'),
 action:tr('Light the lamp','दीया जलाएँ','ଦୀପ ଜଳାନ୍ତୁ'),lines:[
 tr('Mina kept one wick dry through the rain. Can you light the lamps for her mother?','बारिश में मीना ने एक बाती बचा ली। क्या तुम उसकी माँ के लिए तीनों दीये जला दोगे?','ବର୍ଷାରେ ମୀନା ଗୋଟିଏ ବଳିତା ବଞ୍ଚାଇଛି। ତା ମାଆଙ୍କ ପାଇଁ ତିନି ଦୀପ ଜଳାଇବ କି?'),
 tr('The flame holds. Carry it to the left lamp.','लौ जल उठी। अब बाईं तरफ़ का दीया जलाओ।','ଦୀପ ଜଳିଲା। ଏବେ ବାମ ପଟର ଦୀପ ଜଳାଅ।'),
 tr('One lamp left, across the hall.','बस एक और दीया। मंडप के उस पार।','ଆଉ ଗୋଟିଏ ଦୀପ ମଣ୍ଡପ ଆର ପଟେ।'),
 tr('Three flames. From the market, Mina’s mother can see the way home.','तीनों दीये जल गए। अब बाज़ार से माँ को घर की राह दिख जाएगी।','ତିନି ଦୀପ ଜଳିଲା। ଏବେ ବଜାରରୁ ମାଆ ଘର ବାଟ ଦେଖିବେ।')]},
 {id:'echo',order:[1,2,0],title:tr('Hari’s three notes','हरि के तीन सुर','ହରିର ତିନି ସୁର'),
 action:tr('Ring the bell','घंटी बजाएँ','ଘଣ୍ଟି ବଜାନ୍ତୁ'),lines:[
 tr('Hari remembers the tune his father played before opening the stall. Start with the bell on the left.','दुकान खोलने से पहले बाबा एक धुन बजाते थे। हरि को आज भी याद है। बाईं घंटी से शुरू करो।','ଦୋକାନ ଖୋଲିବା ଆଗରୁ ବାପାଙ୍କ ଧୁନ୍ ହରିର ମନେ ଅଛି। ପ୍ରଥମେ ବାମ ଘଣ୍ଟି ବଜାଅ।'),
 tr('That low note is right. Now try the far bell.','हाँ, यही था पहला सुर। अब सामने वाली घंटी बजाओ।','ପ୍ରଥମ ସୁର ଠିକ୍। ଏବେ ଆର ପଟର ଘଣ୍ଟି ବଜାଅ।'),
 tr('Finish at the bell beside the steps.','आखिरी सुर सीढ़ियों के पास है।','ଶେଷ ସୁର ପାହାଚ ପାଖରେ।'),
 tr('Hari hums along. Tomorrow he’ll teach the tune to his daughter.','हरि भी गुनगुनाने लगा। कल वो ये धुन अपनी बेटी को सिखाएगा।','ହରି ଗୁଣୁଗୁଣୁ କରୁଛି। କାଲି ସେ ଝିଅକୁ ଏହି ଧୁନ୍ ଶିଖାଇବ।')]},
 {id:'thread',order:[2,0,1],title:tr('A garland for Jaya','जया की माला','ଜୟାର ମାଳା'),
 action:tr('Thread flowers','फूल पिरोएँ','ଫୁଲ ଗୁନ୍ଥନ୍ତୁ'),lines:[
 tr('Jaya has made garlands for everyone else. Let’s make one for her. Find the marigolds on the right.','जया सबको माला देती है। आज उसके लिए बनाते हैं। दाईं तरफ़ गेंदे के फूल हैं।','ଜୟା ସମସ୍ତଙ୍କ ପାଇଁ ମାଳା ବନାଏ। ଆଜି ତା ପାଇଁ ଡାହାଣ ପଟୁ ଗେଣ୍ଡୁ ଫୁଲ ନିଅ।'),
 tr('Add the white flowers by the entrance.','दरवाज़े के पास से सफ़ेद फूल भी पिरो लो।','ଦୁଆର ପାଖରୁ ଧଳା ଫୁଲ ଗୁନ୍ଥ।'),
 tr('Tie the red thread at the left pillar.','बाएँ खंभे के पास लाल धागा बाँध दो।','ବାମ ଖୁଣ୍ଟ ପାଖରେ ନାଲି ସୂତା ବାନ୍ଧ।'),
 tr('Jaya puts on the garland and saves a flower for you.','जया ने माला पहन ली। देखो, एक फूल उसने तुम्हारे लिए रखा है।','ଜୟା ମାଳା ପିନ୍ଧି ତୁମ ପାଇଁ ଫୁଲଟିଏ ରଖିଛି।')]}
];
export const stations=[[0,9.55],[-2.55,5.65],[2.55,5.65]];
export const reward=150;
export function progress(data){
 const done=tales.filter(t=>data?.done?.includes?.(t.id)&&Array.isArray(data.done)).map(t=>t.id);
 const active=tales.findIndex(t=>t.id===data?.id);
 return {done,id:tales[active]?.id??null,stage:active>=0&&[0,1,2].includes(data?.stage)?data.stage:0,hindi:data?.hindi===true};
}
export function finishStep(state,account){
 const t=tales.find(t=>t.id===state.id);
 if(!t||++state.stage<3)return 0;
 const bonus=state.done.includes(t.id)?0:reward;
 if(bonus)state.done.push(t.id);
 account.cash+=bonus;state.stage=0;state.id=null;
 return bonus;
}
