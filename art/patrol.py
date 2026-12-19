"""Fit original traffic uniform meshes to the licensed Indian Man rig in the collection.
The uniform uses bone-local metres, preserving the original meshopt skin and facial textures.
"""
import json
import math
import struct
from pathlib import Path

folder=Path('_game/assets/collection')
source=(folder/'mousa.glb').read_bytes()
size=struct.unpack_from('<I',source,12)[0]
doc=json.loads(source[20:20+size])
binary=bytearray(source[28+size:])
doc['asset']['copyright']='Indian Man by Pixel_Monster, CC BY 4.0. Uniform adaptation for Roads of Home. See CREDITS.md'
parts=doc['meshes'][0]['primitives']
names=[m['name'] for m in doc['materials']]
parts[:]=[p for p in parts if names[p['material']]!='outfit_top']
for key,colour in [('outfit_bottom',[.14,.18,.25,1]),('outfit_shoes',[.09,.075,.068,1])]:
    doc['materials'][names.index(key)]['pbrMetallicRoughness']['baseColorFactor']=colour
colours={'cotton':(.92,.91,.80),'belt':(.022,.029,.041),'brass':(.92,.55,.15),
        'vest':(.60,.77,.036),'tape':(.94,.985,.99),'navy':(.027,.059,.132),
        'red':(.88,.049,.018),'skin':(.37,.16,.092)}
mats={}
for key,colour in colours.items():
    mats[key]=len(doc['materials'])
    mat={'name':'Patrol '+key,'doubleSided':True,'pbrMetallicRoughness':{
        'baseColorFactor':[*colour,1],'metallicFactor':.68 if key=='brass' else 0,'roughnessFactor':.57}}
    if key in ('vest','tape'):mat['emissiveFactor']=[v*.16 for v in colour]
    doc['materials'].append(mat)

# Build elliptical fabric sections along each joint. Batch by bone and fabric.
groups={}
def lathe(bone,cloth,rows,sides=20):
    points,indices=groups.setdefault((bone,cloth),([],[]))
    at=len(points)
    for j,(y,w,d,x,z) in enumerate(rows):
        for i in range(sides):
            a=i*math.tau/sides
            points.append((x+w*math.sin(a),y,z+d*math.cos(a)))
            if j:
                a0=at+(j-1)*sides+i
                a1=at+(j-1)*sides+(i+1)%sides
                indices.extend([a0,a1,a0+sides,a1,a1+sides,a0+sides])
    last=at+(len(rows)-1)*sides
    for i in range(1,sides-1):
        indices.extend([at,at+i+1,at+i,last,last+i,last+i+1])
def band(bone,cloth,y,w,d,h,x=0,z=0):
    lathe(bone,cloth,[(y-h/2,w,d,x,z),(y+h/2,w,d,x,z)])

lathe('spine','cotton',[(-.085,.172,.122,0,0),(.19,.185,.14,0,.01),(.36,.21,.144,0,.006),(.437,.213,.106,0,0),(.482,.086,.084,0,0)])
band('spine','skin',.513,.069,.068,.128)
band('spine','cotton',.48,.093,.09,.058)
lathe('spine','vest',[(.01,.196,.14,0,0),(.27,.212,.159,0,.012),(.38,.217,.146,0,.012),(.429,.203,.113,0,0)])
for y in [.096,.168]:
    band('spine','tape',y,.213,.164,.039,0,.006)
for s in [-1,1]:
    lathe('spine','tape',[(.189,.026,.013,s*.108,.153),(.316,.026,.013,s*.111,.154),(.413,.026,.023,s*.113,.115)])
    band('spine','navy',.448,.062,.065,.018,s*.153)
    band('spine','brass',.46,.011,.011,.009,s*.14)
band('spine','navy',.309,.052,.012,.055,.068,.169)
band('spine','brass',.314,.039,.012,.009,.068,.174)
band('spine','navy',.236,.008,.008,.379,0,.173)
band('pelvis','belt',.037,.193,.145,.068)
band('pelvis','brass',.037,.037,.012,.046,0,.15)
band('pelvis','belt',.01,.044,.074,.128,-.191)
for side,s in [('L',1),('R',-1)]:
    lathe('arm_'+side,'cotton',[(-.294,.055,.054,s*.055,0),(-.147,.069,.071,s*.042,0),(-.033,.081,.09,s*.014,0),(.038,.062,.065,0,0)])
    band('arm_'+side,'navy',-.134,.073,.075,.057,s*.038)
    band('arm_'+side,'brass',-.133,.074,.076,.008,s*.038)
    lathe('forearm_'+side,'cotton',[(-.213,.046,.044,s*.039,.026),(-.044,.058,.063,s*.01,.003),(.022,.054,.054,0,0)])
    band('forearm_'+side,'navy',-.194,.048,.048,.019,s*.036,.024)
    lathe('wrist_'+side,'tape',[(-.114,.026,.024,s*.022,.014),(-.076,.04,.03,s*.013,.005),(.02,.038,.035,0,0)])
lathe('head','cotton',[(.188,.116,.137,0,-.003),(.26,.155,.169,0,.006),(.295,.124,.145,0,.019),(.311,.071,.089,0,.022)])
band('head','navy',.21,.129,.149,.052,0,-.003)
band('head','brass',.188,.131,.15,.008)
band('head','belt',.176,.112,.083,.014,0,.132)
band('head','brass',.228,.022,.011,.045,0,.146)
band('head','red',.235,.01,.008,.021,0,.156)

def accessor(values,kind):
    offset=len(binary)
    vec=kind=='VEC3'
    for v in values:binary.extend(struct.pack('<fff',*v) if vec else struct.pack('<H',v))
    doc['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(binary)-offset,'target':34962 if vec else 34963})
    while len(binary)%4:binary.append(0)
    a={'bufferView':len(doc['bufferViews'])-1,'componentType':5126 if vec else 5123,'count':len(values),'type':kind}
    if vec:a.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
    doc['accessors'].append(a)
    return len(doc['accessors'])-1
by_bone={}
for (bone,cloth),(pts,idx) in groups.items():
    by_bone.setdefault(bone,[]).append({'attributes':{'POSITION':accessor(pts,'VEC3')},'indices':accessor(idx,'SCALAR'),'material':mats[cloth]})
for bone,primitives in by_bone.items():
    joint=next(n for n in doc['nodes'] if n.get('name')==bone)
    joint.setdefault('children',[]).append(len(doc['nodes']))
    doc['nodes'].append({'name':'Patrol_'+bone,'mesh':len(doc['meshes'])})
    doc['meshes'].append({'name':'Uniform_'+bone,'primitives':primitives})
doc['buffers'][0]['byteLength']=len(binary)
header=json.dumps(doc,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
(folder/'traffic-officer.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
