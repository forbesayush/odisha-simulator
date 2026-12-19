import {tr} from './stories.js';
const $=id=>document.getElementById(id);
const icons={
 clear:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m10.8 10.8L19 19M5 19l1.6-1.6M17.4 6.6 19 5 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 mist:'M3 6h12m3 0h3M6 10h15M3 14h5m3 0h9M5 18h13',
 rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 0 1 18 14H6m2 3-1 3m6-3-1 4m6-4-1 3',
 thunder:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 0 1 18 14h-1m-5-4-4 6h6l-4 6',
 auto:'M21 5v5h-5M3 19v-5h5M4 9a8.4 8.4 0 0 1 16-1l1 2M3 14l1 2a8.4 8.4 0 0 0 16-1',
 honk:'M3 10h5l9-5v14l-9-5H3zM8 14v5H5v-5M20 9q3 3 0 6',
 snap:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 focusView:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M9 12h6'
};
const skyKeys={auto:'cycleSky',clear:'blueSky',mist:'fogSky',rain:'rainSky',thunder:'stormSky'};
function icon(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',icons[key]);svg.append(path);return svg;
}
export const interfaceCopy={
 mixer:tr('Sound mixer','साउंड मिक्सर','ଶବ୍ଦ ନିୟନ୍ତ୍ରଣ'),
 mixMaster:tr('Master','मुख्य आवाज़','ମୁଖ୍ୟ ଶବ୍ଦ'),mixMusic:tr('Music','संगीत','ସଙ୍ଗୀତ'),
 mixTraffic:tr('Traffic','ट्रैफ़िक','ଯାନବାହନ'),mixAmbience:tr('Nature & crowds','प्रकृति और भीड़','ପ୍ରକୃତି ଓ ଭିଡ଼'),
 mixEffects:tr('Driving & effects','ड्राइविंग और प्रभाव','ଚାଳନା ଓ ପ୍ରଭାବ'),mixDialogue:tr('Dialogue','संवाद','ସଂଳାପ'),
 testMix:tr('Test sound','आवाज़ जाँचें','ଶବ୍ଦ ପରୀକ୍ଷା'),resetMix:tr('Reset mix','रीसेट करें','ପୁଣି ସଜାନ୍ତୁ'),
 playTheme:tr('Free roam theme','यात्रा का संगीत','ଭ୍ରମଣ ସଙ୍ଗୀତ'),
 trips:tr('Trips','यात्राएँ','ଯାତ୍ରା'),destinations:tr('Places','जगहें','ସ୍ଥାନ'),bindings:tr('Controls','कंट्रोल','ନିୟନ୍ତ୍ରଣ'),
 radio:tr('Audio','ऑडियो','ଅଡିଓ'),setTime:tr('Time of day','दिन का समय','ସମୟ'),
 previewHelp:tr('The sky changes here. Close to resume the clock and hear weather with sound on.','आसमान अभी बदलेगा। समय और आवाज़ फिर शुरू करने के लिए बंद करें।','ଏଠି ଆକାଶ ବଦଳିବ। ସମୟ ଓ ଶବ୍ଦ ପାଇଁ ମେନୁ ବନ୍ଦ କରନ୍ତୁ।'),
 nextSky:tr('Next','अगला','ପରେ'),lockedSky:tr('Manual','मैनुअल','ନିଜ ପସନ୍ଦ'),
 cycloneSky:tr('Cyclone chapter','चक्रवात अध्याय','ବାତ୍ୟା ଅଧ୍ୟାୟ'),
 focusMode:tr('Minimal HUD','कम जानकारी','କମ୍ ତଥ୍ୟ'),fullscreen:tr('Full screen','पूरी स्क्रीन','ପୂରା ପରଦା'),
 resetKeys:tr('Reset keys','रीसेट करें','ପୁଣି ସଜାନ୍ତୁ'),
 bindHint:tr('Select a key, then press a letter to swap. Arrow keys always work.','बदलने के लिए कुंजी चुनें और अक्षर दबाएँ। तीर भी काम करेंगे।','ଚାବି ବାଛି ଅକ୍ଷର ଦବାନ୍ତୁ। ତୀର ମଧ୍ୟ କାମ କରେ।'),
 bindWait:tr('Press a listed letter or Esc to cancel','दिखाया अक्षर दबाएँ या Esc से वापस जाएँ','ଅକ୍ଷର ଦବାନ୍ତୁ କିମ୍ବା Esc'),
 honk:tr('Horn','हॉर्न','ହର୍ଣ୍ଣ'),snap:tr('Photo','फ़ोटो','ଫଟୋ'),
 lights:tr('High beam','हाई बीम','ହାଇ ବିମ୍'),signalLeft:tr('Left signal','बायाँ संकेत','ବାମ ସଙ୍କେତ'),signalRight:tr('Right signal','दायाँ संकेत','ଡାହାଣ ସଙ୍କେତ'),
 orbitKeys:tr('Move free camera','कैमरा चलाएँ','କ୍ୟାମେରା ଚଳାନ୍ତୁ'),heightKeys:tr('Camera height','कैमरे की ऊँचाई','କ୍ୟାମେରା ଉଚ୍ଚତା')
};
const actions={W:'forward',S:'back',A:'steerLeft',D:'steerRight',E:'interact',V:'transport',C:'camera',H:'switchCharacter',R:'recover',F:'collect',B:'honk',G:'lights',P:'snap',Z:'signalLeft',X:'signalRight',Q:'focusMode',M:'journal',T:'forecast'};
const letters=Object.keys(actions);
const fixed={Y:['cruise'],N:['hazards'],'[':['behind'],']':['sideCam'],Shift:['gentle'],Space:['brake','sprint'],'1–4':['transport'],'I J K L':['orbitKeys'],'U O':['heightKeys']};
export function interfacePanel({label,ui,loaded,save,open,climate,story,ride,changeRide,clock,setHour}){
 const journal=$('journal'),tabs=Array.from($('sections').children);
 const text=k=>label(ui[k]);
 let focus=!!loaded.minimal,pending=null,last='';
 let keys={};
 function reset(){keys=Object.fromEntries(letters.map(k=>[k,k]));}
 reset();
 if(letters.every(k=>letters.includes(loaded.bindings?.[k]))&&new Set(letters.map(k=>loaded.bindings[k])).size===letters.length){
  for(const k of letters)keys[k]=loaded.bindings[k];
 }
 const mapCode=code=>{
  const action=letters.find(k=>'Key'+keys[k]===code);
  return action?'Key'+action:code;
 };
 function showFocus(){
  document.body.classList.toggle('minimal',focus);
  for(const id of ['focusView','toggleFocus'])$(id).setAttribute('aria-pressed',focus);
 }
 function toggleFocus(){focus=!focus;showFocus();save();$('focusView').blur();}
 function bindGrid(){
  pending=null;$('bindHelp').textContent=text('bindHint');
  const grid=$('controlGrid');grid.replaceChildren();
  for(const [code,action] of Object.entries(actions)){
   const row=document.createElement('label'),button=document.createElement('button');
   row.textContent=text(action)+(code==='S'?' / '+text('reverse'):code==='W'?' / '+text('accelerate'):'');button.textContent=keys[code];button.dataset.bind=code;button.setAttribute('aria-label',row.textContent+' · '+keys[code]);
   button.onclick=()=>{
    bindGrid();pending=code;$('bindHelp').textContent=text('bindWait');
    const el=grid.querySelector('[data-bind='+code+']');el.textContent='…';el.setAttribute('aria-pressed',true);el.focus();
   };
   row.append(button);grid.append(row);
  }
  for(const [key,items] of Object.entries(fixed)){
   const row=document.createElement('div'),keycap=document.createElement('kbd');
   row.textContent=items.map(text).join(' / ');keycap.textContent=key;
   row.append(keycap);grid.append(row);
  }
  for(const [id,key] of Object.entries({travel:'V',switchCharacter:'H',journalToggle:'M',skyButton:'T',focusView:'Q',gather:'F',cameraMode:'C',snap:'P',honk:'B'})){
   $(id).setAttribute('aria-keyshortcuts',keys[key]+(key==='M'?' Escape':''));
   $(id).title=text(actions[key])+'  ['+keys[key]+']';
  }
  // Only substitute standalone key names, leaving the localized prose intact.
  document.querySelector('[data-t=lookHelp]').textContent=text('lookHelp').replace(/\b[A-Z]\b/g,k=>keys[k]||k);
  $('touchInteract').textContent=keys.E;$('touchCam').textContent=keys.C;$('touchRecover').textContent=keys.R;
  document.querySelector('.keys').textContent=[keys.W+keys.A+keys.S+keys.D,keys.E+' '+text('interact'),keys.V+' '+text('transport'),keys.M+' '+text('journal'),keys.T+' '+text('forecast')].join('   ·   ');
 }
 function captureKey(e){
  if(!pending||!journal.open)return false;
  if(e.code==='Tab'){bindGrid();return false;}
  if(e.repeat)return true;
  e.preventDefault();
  if(e.code==='Escape'){bindGrid();return true;}
  const other=mapCode(e.code).slice(3);
  if(!e.code.startsWith('Key')||!letters.includes(other)){
   $('bindHelp').textContent=letters.join('  ');return true;
  }
  const current=pending;
  [keys[current],keys[other]]=[keys[other],keys[current]];
  bindGrid();save();document.querySelector('[data-bind='+current+']').focus();
  return true;
 }
 function page(id){
  const tab=tabs.find(item=>item.dataset.page===id)||tabs[0];
  journal.dataset.page=tab.dataset.page;
  for(const item of tabs){
   const selected=item===tab;
   item.setAttribute('aria-pressed',selected);$(item.dataset.page).hidden=!selected;
  }
  $('pageTitle').textContent=tab.textContent;
  $('sections').dataset.active=String(tabs.indexOf(tab));
  $('pages').scrollTop=0;
  if(journal.open)tab.scrollIntoView({block:'nearest',inline:'nearest'});
  if(pending)bindGrid();
  for(const b of document.querySelectorAll('[data-ride]')){
   b.disabled=!ride();b.setAttribute('aria-pressed',ride()===b.dataset.ride);
  }
  last='';syncSky();
 }
 function syncSky(){
  const auto=climate.mode==='auto',cyclone=auto&&story()==='shelter';
  const hour=clock(),period=hour<5||hour>=20?'22':hour<8?'6.5':hour<17?'12':'17.8';
  const signature=[climate.sky,climate.mode,climate.seconds,cyclone,period].join('/');
  if(last===signature)return;last=signature;
  const sky=climate.sky;
  document.documentElement.dataset.sky=sky;
  $('currentSky').textContent=$('nowSky').textContent=text(skyKeys[sky]);
  $('nextSky').textContent=cyclone?text('cycloneSky'):!auto?text('lockedSky'):text('nextSky')+' · '+text(skyKeys[climate.next])+' · '+climate.seconds+' s';
  for(const target of document.querySelectorAll('.weatherIcon'))if(target.dataset.kind!==sky){
   target.replaceChildren(icon(sky));target.dataset.kind=sky;
  }
  for(const b of $('presets').children)b.setAttribute('aria-pressed',b.dataset.sky===climate.mode);
  for(const b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',period===b.dataset.hour);
 }
 function localize(){
  $('presets').replaceChildren();
  for(const [key,name] of Object.entries(skyKeys)){
   const b=document.createElement('button');b.dataset.sky=key;b.append(icon(key),text(name));
   b.onclick=()=>{$('forecast').value=key;$('forecast').dispatchEvent(new Event('change'));};
   $('presets').append(b);
  }
  for(const id of ['honk','snap','focusView']){
   $(id).replaceChildren(icon(id));$(id).setAttribute('aria-label',text(id==='focusView'?'focusMode':id));
  }
  bindGrid();page(journal.dataset.page||'trips');showFocus();
 }
 tabs.forEach(t=>t.onclick=()=>page(t.dataset.page));
 $('skyButton').onclick=()=>open('conditions');
 $('resetKeys').onclick=()=>{reset();bindGrid();save();};
 $('toggleFocus').onclick=$('focusView').onclick=toggleFocus;
 $('fullscreen').hidden=!document.fullscreenEnabled;
 $('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{$('fullscreen').disabled=true;}
 };
 document.addEventListener('fullscreenchange',()=>$('fullscreen').setAttribute('aria-pressed',!!document.fullscreenElement));
 for(const b of document.querySelectorAll('[data-ride]'))b.onclick=()=>{journal.close();changeRide(b.dataset.ride);};
 for(const b of document.querySelectorAll('[data-hour]'))b.onclick=()=>{setHour(Number(b.dataset.hour));syncSky();save();};
 journal.addEventListener('close',()=>{if(pending)bindGrid();});
 return {localize,syncSky,page,mapCode,captureKey,toggleFocus,key:k=>keys[k],settings:()=>({minimal:focus,bindings:keys})};
}
