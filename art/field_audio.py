"""Cache public-domain PDSounds field recordings distributed through Wikimedia Commons."""
from pathlib import Path
from hashlib import md5, sha256
import subprocess
import json
import numpy as np
pins={
  "rain": "31efcbe952a3989a9276774e2d7be61a2dc98fdd785a94d1435fc19cda9a84d1",
  "surf": "4e506141b9a285d03debdb8e0fbc9c1e30aaa29f82f8b2f368f70d5491a636b6",
  "thunder": "5c3b89ab57f640bca4483982b456e317c139aac8be47a5e11402afab55fabf94",
  "crowd": "d0e381f5e798e29a1385a5f53b25cc15a016a47ff6a072bac060a53284bd71d4"
}
import urllib.parse

directory=Path('_game/assets/field')
directory.mkdir(parents=True,exist_ok=True)
tracks={
 'rain':('Rain_(1).ogg','ezwa'),
 'surf':('On_a_pebble_beach.ogg','earthcalling'),
 'thunder':('Storm_thunderbolts.ogg','stephan'),
 'crowd':('Shopping_mall_less_crowded.ogg','natalie'),
}
credits={}
for key,(file,artist) in tracks.items():
    digest=md5(file.encode(),usedforsecurity=False).hexdigest()
    title=urllib.parse.quote(file)
    source=f'https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{title}'
    dest=directory/(key+'.ogg')
    subprocess.run(['curl','-fLsS','--max-filesize','16000000','--retry','3','--max-time','35',
        '-A','OdishaRoadsOfHome/1.0 (https://github.com/forbesayush/odisha-simulator)',source,'-o',str(dest)],check=True)
    data=dest.read_bytes()
    assert data.startswith(b'OggS') and len(data)>24000
    value=sha256(data).hexdigest()
    if pins[key]!=value:
        raise ValueError('Unexpected source recording '+key)
    # Downmix once at build time. Select the strongest transient for the thunder cue.
    sr=24000
    decoded=subprocess.check_output(['ffmpeg','-v','error','-i',str(dest),'-ar',str(sr),'-ac','1','-f','f32le','-'])
    wave=np.frombuffer(decoded,dtype='<f4').copy()
    if key=='thunder':
        peak=int(np.argmax(np.abs(wave)))
        start=max(0,peak-int(.45*sr))
        wave=wave[start:start+sr*9]
        fade=min(len(wave)//3,sr)
        wave[:200]*=np.linspace(0,1,200)
        wave[-fade:]*=np.linspace(1,0,fade)
    else:
        wave=wave[:sr*30]
        fade=min(len(wave)//4,sr*2)
        mix=np.linspace(0,1,fade)
        wave[-fade:]=wave[-fade:]*(1-mix)+wave[:fade]*mix
        wave=wave[fade:]
    assert len(wave)>sr and np.isfinite(wave).all()
    wave*=min(.91/np.max(np.abs(wave)),.14/max(.0001,np.sqrt(np.mean(wave**2))))
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-',
                    '-c:a','libvorbis','-q:a','4',str(dest)],input=wave.tobytes(),check=True)
    print('FIELD',key,value,len(data),flush=True)
    credits[key]=dict(artist=artist,license='Public domain',source='https://commons.wikimedia.org/wiki/File:'+title,sha256=value)
(directory/'credits.json').write_text(json.dumps(credits,indent=2))
