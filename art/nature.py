"""Fetch pinned CC0 Quaternius models. No third-party runtime requests."""
import json
import struct
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = 'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/'
DEST = Path('_game/assets/nature')
LOCK = Path(__file__).with_name('nature.lock')


def prepare(blob, name):
    magic, version, length, size, kind = struct.unpack_from('<4sIII4s', blob)
    assert (magic, version, length, kind) == (b'glTF', 2, len(blob), b'JSON')
    doc = json.loads(blob[20:20+size])
    assert len(doc['buffers']) == 1 and 'uri' not in doc['buffers'][0]
    assert not doc.get('images') and not doc.get('extensionsRequired')
    if not name:
        return blob

    # Repack the binary buffer without the combat and jump animations.
    clips = {clip['name'].split('|')[-1]: clip for clip in doc['animations']}
    rest = 'Idle' if name in ('ShibaInu', 'Stag') else 'Eating'
    doc['animations'] = [clips[k] for k in ('Walk', rest)]
    assert doc['skins'] and {'Head', 'Tail1'} <= {n.get('name') for n in doc['nodes']}
    refs = []
    for mesh in doc['meshes']:
        for part in mesh['primitives']:
            assert not part.get('targets')
            refs.extend((part['attributes'], key) for key in part['attributes'])
            if 'indices' in part:
                refs.append((part, 'indices'))
    refs.extend((skin, 'inverseBindMatrices') for skin in doc['skins'])
    for clip in doc['animations']:
        for sampler in clip['samplers']:
            refs.extend([(sampler, 'input'), (sampler, 'output')])
    used = sorted({item[key] for item, key in refs})
    index = {old: new for new, old in enumerate(used)}
    for item, key in refs:
        item[key] = index[item[key]]
    doc['accessors'] = [doc['accessors'][i] for i in used]
    assert not any('sparse' in a for a in doc['accessors'])
    views, remap = [], {}
    binary = bytearray()
    for a in doc['accessors']:
        i = a['bufferView']
        if i not in remap:
            view = doc['bufferViews'][i]
            pos = 28 + size + view.get('byteOffset', 0)
            view['byteOffset'] = len(binary)
            binary.extend(blob[pos:pos+view['byteLength']])
            binary.extend(bytes(-len(binary) % 4))
            remap[i] = len(views)
            views.append(view)
        a['bufferView'] = remap[i]
    doc['bufferViews'] = views
    doc['buffers'][0]['byteLength'] = len(binary)
    meta = json.dumps(doc, separators=(',', ':')).encode()
    meta += b' ' * (-len(meta) % 4)
    header = struct.pack('<4sIII4s', magic, 2, 28+len(meta)+len(binary), len(meta), kind)
    return header + meta + struct.pack('<I4s', len(binary), b'BIN\0') + binary


def install(line):
    digest, path = line.split()
    with tempfile.TemporaryDirectory() as temp:
        source = Path(temp) / Path(path).name
        subprocess.run(['curl', '-fsSL', '--retry', '3', '--max-time', '40',
                        BASE + path, '-o', str(source)], check=True)
        if subprocess.check_output(['git', 'hash-object', source], text=True).strip() != digest:
            raise ValueError('Wrong source hash for ' + path)
        out = prepare(source.read_bytes(), source.stem if '/animals_pack/' in path else None)
        (DEST / source.name).write_bytes(out)
        print('Verified', source.name, len(out))
        return len(out)


if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        total = sum(pool.map(install, LOCK.read_text().splitlines()))
    print('Nature bytes', total)
    assert total < 3_000_000
