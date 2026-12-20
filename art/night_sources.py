"""Bundle the CC0 meshes and their PBR maps locally. No in-game third party requests."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from struct import pack
import subprocess


out=Path('_game/assets/lanes')
out.mkdir(parents=True,exist_ok=True)
prefix='https://dl.polyhaven.org/file/ph-assets/Models/'
pinned={
    "brass_pot_01": "777eb58acac7aad23ac3aceec7734a3e452ec04b5e9b36f901482eb329005600",
    "dry_branches_medium_01": "b97d49317522b3ca0ecbdbe7ecc028117cfe7b719db5a25a31e42cf3da34cf2e",
    "brass_diya_lantern": "60887855aa45bf2ab47320d6970163f91be710a5b17802a143a7c786b9597076"
}
def fetch(url):
    assert url.startswith(prefix)
    return subprocess.check_output(['curl','--proto','=https','-fsSL','--retry','2','--max-time','45',
        '--max-filesize','24000000','-A','Odisha-Roads-of-Home/1.0 (github.com/forbesayush/odisha-simulator)',url])
def bundle(name):
    def model(res,file):return prefix+'gltf/'+res+'/'+name+'/'+file
    scene=json.loads(fetch(model('1k',name+'_1k.gltf')))
    buf,=scene['buffers']
    file=buf.pop('uri')
    assert Path(file).name==file
    try:blob=bytearray(fetch(model('8k',file)))
    except subprocess.CalledProcessError:blob=bytearray(fetch(model('1k',file)))
    assert len(blob)==buf['byteLength']
    def image(image):
        path=Path(image['uri'])
        assert path.parent==Path('textures') and path.suffix in ['.jpg','.png']
        data=fetch(prefix+path.suffix[1:]+'/1k/'+name+'/'+path.name)
        assert data.startswith((b'\xff\xd8',b'\x89PNG'))
        return data
    with ThreadPoolExecutor(4) as pool:
        for item,data in zip(scene['images'],pool.map(image,scene['images'])):
            blob.extend(bytes(-len(blob)%4))
            item['mimeType']='image/jpeg' if item.pop('uri').endswith('jpg') else 'image/png'
            item['bufferView']=len(scene['bufferViews'])
            scene['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=len(data)))
            blob.extend(data)
    blob.extend(bytes(-len(blob)%4));buf['byteLength']=len(blob)
    header=json.dumps(scene,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    data=pack('<4sIIII',b'glTF',2,len(header)+len(blob)+28,len(header),0x4e4f534a)+header+pack('<I4s',len(blob),b'BIN\x00')+blob
    digest=hashlib.sha256(data).hexdigest()
    print('NIGHT_ASSET',name,len(data),digest,flush=True)
    if digest!=pinned[name]:raise ValueError('Source changed for '+name)
    (out/(name+'.glb')).write_bytes(data)
with ThreadPoolExecutor(3) as pool:
    list(pool.map(bundle,['brass_diya_lantern','brass_pot_01','dry_branches_medium_01']))
