"""Render short original bilingual street calls using local synthesis at build time."""
import json
import subprocess
import wave
from pathlib import Path

directory=Path('_game/assets/voices')
directory.mkdir(parents=True,exist_ok=True)
calls={
 'market':('ଆସନ୍ତୁ ଆସନ୍ତୁ, ଗରମ ଗରମ ବରା।','चाय भी तैयार है।'),
 'bus':('ଆମ ବସ୍ ଆସିଲା।','पुरी जाने वाले इधर आइए।'),
 'coast':('ନଡ଼ିଆ ପାଣି ନିଅନ୍ତୁ।','ठंडा नारियल पानी।'),
 'crossing':('ଟିକେ ରୁହନ୍ତୁ।','लाल बत्ती है, रुक जाइए।'),
 'green':('ଏବେ ଯାଆନ୍ତୁ।','रास्ता साफ है।'),
 'garage':('ନମସ୍କାର ଭାଇ।','गाड़ी ठीक कर दूँ?'),
 'kitchen':('ଭାତ ଡାଲମା ଖାଇବେ?','टिफिन भी तैयार है।'),
 'house':('ଘରକୁ ସ୍ୱାଗତ।','थोड़ा आराम कर लो।'),
 'cloth':('ପିପିଲିର ଚାନ୍ଦୁଆ ଦେଖନ୍ତୁ।','हाथ का काम है।'),
 'lake':('ଚିଲିକାରେ ଡଙ୍ଗା ବୁଲିବେ?','नाव तैयार है।'),
 'temple':('କୋଣାର୍କକୁ ସ୍ୱାଗତ।','पहिया इस तरफ है।'),
 'craft':('ଏଇଠି ପଟ୍ଟଚିତ୍ର ମିଳେ।','ज़रा देखिए।')
}
def render(name,lines,female):
    with wave.open(str(directory/(name+'.wav')),'wb') as out:
        out.setparams((1,2,22050,0,'NONE','not compressed'))
        for language,text in lines:
            subprocess.run(['espeak-ng','-v',language+('+f3' if female else '+m3'),'-s','147','-p','54' if female else '42','-w','line.wav',text],check=True)
            with wave.open('line.wav','rb') as audio:
                assert audio.getframerate()==22050 and audio.getnframes()>3000
                out.writeframes(audio.readframes(audio.getnframes()))
(directory/'lines.json').write_text(json.dumps(calls,ensure_ascii=False),encoding='utf-8')
for i,(key,lines) in enumerate(calls.items()):
    render(key,zip(('or','hi'),lines),i in [0,6,7,8,11])
source="""
import {lines} from './_game/conch-lines.js';
import {tales} from './_game/tales.js';
import {stories} from './_game/stories.js';
import {replies,handoffs,lastBag,finaleLines,lanternLit} from './_game/dialogue.js';
const clips={};
for(const [i,s] of stories.entries()){
  const female=[1,3,4].includes(i);
  clips[s.id+'-open']=[s.open,female];
  clips[s.id+'-end']=[s.end,female];
  clips[s.id+'-handoff']=[handoffs[i],female];
  clips[s.id+'-reply-mousa']=[replies[i],false];
  clips[s.id+'-reply-mousi']=[replies[i],true];
}
clips['shore-last']=[lastBag,true];
[...finaleLines,lanternLit].forEach((line,i)=>clips['finale-'+i]=[line,false]);
for(const tale of tales)tale.lines.forEach((line,i)=>clips['court-'+tale.id+'-'+i]=[line,tale.id!=='echo']);
for(const [key,line] of Object.entries(lines))clips['conch-'+key]=[line,['arrival','showing','rollcall','ticketHome','signal','rescue','safe','home','petals','water','flame'].includes(key)];
console.log(JSON.stringify(clips));
"""
clips=json.loads(subprocess.check_output(['node','--input-type=module'],input=source.encode()))
for key,(line,female) in clips.items():
    for lang in ['hi','or','en']:
        render(key+'-'+lang,[(lang,line[lang])],female)
assert len(clips)==84
Path('line.wav').unlink()
print('Rendered',len(list(directory.glob('*.wav'))),'voice tracks')
