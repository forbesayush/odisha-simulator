import {tr} from './stories.js';
import {streetSites} from './districts.js';
const pump=tr('Fill a water bottle','पानी की बोतल भरो','ପାଣି ବୋତଲ ଭରନ୍ତୁ');
const taps={
 bhelpuri:tr('Buy bhelpuri · ₹20','भेलपुरी लो · ₹20','ଭେଲପୁରି କିଣନ୍ତୁ · ₹20'),
 kirana:tr('Pack a meal · ₹30','खाना लो · ₹30','ଖାଇବା ନିଅନ୍ତୁ · ₹30'),
 pump,'village-pump':pump,
 mandapa:tr('Rest in the courtyard','आँगन में आराम करो','ଅଗଣାରେ ବିଶ୍ରାମ କରନ୍ତୁ'),
 railway:tr('Open The Last Conch','अंतिम शंख खोलो','ଶେଷ ଶଙ୍ଖ ଖୋଲନ୍ତୁ'),
 washroom:tr('Freshen up','तरोताज़ा हो जाओ','ସତେଜ ହୁଅନ୍ତୁ'),
 ricksha:tr('Ride to the next stand','अगले स्टैंड तक चलो','ପରବର୍ତ୍ତୀ ଷ୍ଟାଣ୍ଡକୁ ଯାଆନ୍ତୁ')
};
const names={
 bhelpuri:tr('Bhelpuri cart','भेलपुरी वाला','ଭେଲପୁରି ଠେଲା'),
 ricksha:tr('Cycle rickshaw','साइकिल रिक्शा','ସାଇକେଲ ରିକ୍ସା'),
 'village-pump':tr('Village handpump','गाँव का चापाकल','ଗାଁ ନଳକୂପ'),
 mandapa:tr('Temple courtyard','मंदिर का आँगन','ମନ୍ଦିର ଅଗଣା'),
 kirana:tr('Kirana shop','किराना दुकान','କିରାନା ଦୋକାନ'),
 pump:tr('Handpump','हैंडपंप','ନଳକୂପ'),
 railway:tr('Puri station','पुरी स्टेशन','ପୁରୀ ଷ୍ଟେସନ'),
 washroom:tr('Community facilities','सामुदायिक परिसर','ଗୋଷ୍ଠୀ ସୁବିଧା କେନ୍ଦ୍ର'),
 villa:tr('Tiled veranda','खपरैल का बरामदा','ଖପର ଘର'),
 heritage:tr('Old homestead','पुराना घर','ପୁରୁଣା ଘର'),
 terrace:tr('Stone cottage','पत्थर का घर','ପଥର ଘର'),
 hut:tr('Thatched hut','फूस की झोपड़ी','ଚାଳ ଘର'),
 courtyard:tr('Town houses','शहरी घर','ସହର ଘର'),
 rooftop:tr('Rooftop water tank','छत की पानी टंकी','ଛାତ ଉପର ଟାଙ୍କି'),
 construction:tr('Brick construction site','निर्माण स्थल','ନିର୍ମାଣ ସ୍ଥଳ')
};
export function streetMenu(label,visit,locked){
 const el=document.getElementById('streetsList');if(!el)return;
 const heading=document.createElement('h3');
 heading.textContent=label(tr('Around Odisha','ओडिशा की सैर','ଓଡ଼ିଶା ଭ୍ରମଣ'));
 el.replaceChildren(heading);
 if(locked){
  const p=document.createElement('p');
  p.textContent=label(tr('Available during free roam.','फ्री रोम में उपलब्ध।','ମୁକ୍ତ ଭ୍ରମଣରେ ଉପଲବ୍ଧ।'));el.append(p);
 }
 for(const [id,title] of Object.entries(names)){
  const site=streetSites.find(o=>o.name===id);
  if(!site)continue;
  const row=document.createElement('article'),description=document.createElement('div'),h=document.createElement('strong'),go=document.createElement('button');
  row.className='story';h.textContent=label(title);description.append(h);
  if(taps[id]){const small=document.createElement('small');small.textContent=label(taps[id]);description.append(small);}
  go.textContent=label(tr('Visit','जाएँ','ଯାଆନ୍ତୁ'));go.dataset.street=id;go.disabled=locked;
  go.onclick=()=>visit(site);
  row.append(description,go);el.append(row);
 }
}
export function approach(site,blocked){
 const {x,z,w,d,yaw,sin,cos}=site;
 const sideView=['ricksha','village-pump','pump','bhelpuri'].includes(site.name);
 for(const extra of [2.9,2.35,1.65,1]){
  for(const fraction of sideView?[-1,1,-.6,.6,0]:[0,.42,-.42,.75,-.75]){
   const u=x+sin*(d+extra)+cos*w*fraction,v=z+cos*(d+extra)-sin*w*fraction;
   if(!blocked(u,v))return {facade:{x:u,z:v},angle:yaw,title:names[site.name]};
  }
 }
}
export function serviceAt(p){
 for(const o of streetSites){
  if(!taps[o.name])continue;
  const a=p.x-o.x,b=p.z-o.z,front=a*o.sin+b*o.cos-o.d;
  if(front>-.35&&front<3.3&&Math.abs(a*o.cos-b*o.sin)<o.w+.95)return o;
 }
}
export const servicePrompt=o=>taps[o.name];
export function useService(site,wallet,stock,{visit,night}){
 const k=site.name;
 if(k==='ricksha'){
  const stops=streetSites.filter(s=>s.name===k);
  if(stops.length>1)visit(stops[(stops.indexOf(site)+1)%stops.length]);return;
 }
 if(k==='railway'){night();return;}
 if(k==='pump'||k==='village-pump'){
  stock.water=100;stock.bottles=Math.min(9,stock.bottles+1);
  return tr('Fresh water · 100%','पानी · 100%','ପାଣି · 100%');
 }
 if(k==='washroom'||k==='mandapa'){
  stock.stamina=100;
  return tr('Stamina restored','ताकत वापस मिली','ଶକ୍ତି ଫେରିଲା');
 }
 if(k!=='bhelpuri'&&k!=='kirana')return;
 const eat=k==='bhelpuri',cost=eat?20:30;
 if(wallet.cash<cost)return tr('Not enough cash','पैसे कम हैं','ଟଙ୍କା ଯଥେଷ୍ଟ ନାହିଁ');
 if(eat&&stock.food>=99)return tr('Already full','पेट भरा है','ପେଟ ଭରିଛି');
 if(!eat&&stock.meals>=9)return tr('Bag full','बैग भरा है','ବ୍ୟାଗ ଭରିଛି');
 wallet.cash-=cost;
 if(eat)stock.food=Math.min(100,stock.food+38);else stock.meals++;
 return eat?tr('Bhelpuri · −₹20','भेलपुरी · −₹20','ଭେଲପୁରି · −₹20'):tr('Meal packed · −₹30','खाना मिला · −₹30','ଖାଦ୍ୟ ମିଳିଲା · −₹30');
}
