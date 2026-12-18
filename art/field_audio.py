"""Cache public-domain PDSounds field recordings distributed through Wikimedia Commons."""
from pathlib import Path
from hashlib import md5, sha256
import subprocess
import json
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
    print('FIELD',key,value,len(data),flush=True)
    credits[key]=dict(artist=artist,license='Public domain',source='https://commons.wikimedia.org/wiki/File:'+title,sha256=value)
(directory/'credits.json').write_text(json.dumps(credits,indent=2))
