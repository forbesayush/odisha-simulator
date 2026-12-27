"""Bundle photorealistic CC0 Poly Haven street/market props as self-contained 1K GLBs.

No runtime third-party requests; SHA-256 pinned for reproducible CI builds.
Replaces stylized low-poly props at bus stands, food stalls, and temple shelters.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from struct import pack
import subprocess

OUT = Path('_game/assets/free/models')
OUT.mkdir(parents=True, exist_ok=True)
PREFIX = 'https://dl.polyhaven.org/file/ph-assets/Models/'
ASSETS = ['street_lamp_01', 'painted_wooden_bench', 'CoffeeCart_01', 'outdoor_table_chair_set_01']
PINNED = {
    'painted_wooden_bench': '01366dba8fbdea38c2945ba6eaf91486f268785d6e849913d1df579651df05ef',
    'outdoor_table_chair_set_01': '593b19dc6aaa9b1f9f49b7f763f10269a3ee5b86aa0eec5db78188946c2026bf',
    'street_lamp_01': '72e98a03b083a384d843d0126565a2b35bf7fc964fb9822222b83b8c3b50b2db',
    'CoffeeCart_01': 'aa06cbe3625f5478d22c377e8c353d5bf9ea2cee6f2f147698ea6c2ae0ea7bc8',
}


def fetch(url):
    assert url.startswith(PREFIX), f'Refusing unexpected URL: {url}'
    return subprocess.check_output([
        'curl', '--proto', '=https', '-fsSL', '--retry', '3', '--max-time', '60',
        '--max-filesize', '24000000',
        '-A', 'Odisha-Roads-of-Home/1.0 (https://github.com/forbesayush/odisha-simulator)',
        url,
    ])


def bundle(name):
    def model(res, file):
        return f'{PREFIX}gltf/{res}/{name}/{file}'

    scene = json.loads(fetch(model('1k', f'{name}_1k.gltf')))
    buf, = scene['buffers']
    file = buf.pop('uri')
    assert Path(file).name == file
    blob = bytearray(fetch(model('1k', file)))
    assert len(blob) == buf['byteLength']

    def image(img):
        rel = Path(img['uri'])
        assert rel.parent == Path('textures') and rel.suffix.lower() in ('.jpg', '.png')
        ext = 'jpg' if rel.suffix.lower() == '.jpg' else 'png'
        data = fetch(f'{PREFIX}{ext}/1k/{name}/{rel.name}')
        assert data.startswith((b'\xff\xd8', b'\x89PNG'))
        return data

    if scene.get('images'):
        with ThreadPoolExecutor(4) as pool:
            for item, data in zip(scene['images'], pool.map(image, scene['images'])):
                blob.extend(bytes(-len(blob) % 4))
                item['mimeType'] = 'image/jpeg' if item.pop('uri').lower().endswith('jpg') else 'image/png'
                item['bufferView'] = len(scene['bufferViews'])
                scene['bufferViews'].append({
                    'buffer': 0,
                    'byteOffset': len(blob),
                    'byteLength': len(data),
                })
                blob.extend(data)

    blob.extend(bytes(-len(blob) % 4))
    buf['byteLength'] = len(blob)
    header = json.dumps(scene, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    data = pack('<4sIIII', b'glTF', 2, len(header) + len(blob) + 28, len(header), 0x4E4F534A)
    data += header + pack('<I4s', len(blob), b'BIN\x00') + blob
    digest = hashlib.sha256(data).hexdigest()
    print('REALISM_ASSET', name, len(data), digest, flush=True)
    if name in PINNED and digest != PINNED[name]:
        raise ValueError(f'Source changed for {name}: expected {PINNED[name]}, got {digest}')
    (OUT / f'{name}.glb').write_bytes(data)


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(bundle, ASSETS))
