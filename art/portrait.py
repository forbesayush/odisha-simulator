"""Fit just the CC0 HM08 facial surface and scalp to a clothed game rig."""
from pathlib import Path
from functools import lru_cache
from mathutils import Vector

@lru_cache(maxsize=2)
def portrait(female):
    folder=Path(__file__).parent/'cache'
    coords,faces=[],[]
    for line in (folder/'hm08.obj').read_text().splitlines():
        if line.startswith('v '):
            coords.append(Vector(tuple(map(float,line.split()[1:4]))))
        elif line.startswith('f '):
            face=tuple(int(v.split('/')[0])-1 for v in line.split()[1:])
            # HM08 has 13,380 body vertices followed by rig and garment helpers.
            if max(face)<13380:
                faces.append(face)
    target=folder/('female.target' if female else 'male.target')
    for line in target.read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        idx,*delta=line.split()
        coords[int(idx)]+=Vector(tuple(map(float,delta)))*.8
    ids=(folder/'eyes.mhclo').read_text().split('verts 0')[-1].splitlines()
    eyes=[coords[int(s)] for s in ids if s.strip().isdigit()]
    eye=[v for v in eyes if v.x>0]
    assert len(eye)>10
    center=Vector([(min(v[i] for v in eye)+max(v[i] for v in eye))*.5 for i in range(3)])
    scale=.132/(max(v.y for v in coords[:13380])-center.y)
    points=[Vector((v.x*scale,-.077-(v.z-center.z)*scale,1.625+(v.y-center.y)*scale)) for v in coords[:13380]]
    mask=[face for face in faces if all(points[i].z>1.452 and abs(points[i].x)<.15 for i in face)]
    assert len(mask)>500
    print('Portrait',female,'faces',len(mask),'eye offset',center.x*scale)
    return points,mask,center.x*scale

def add_portrait(female,vertices,faces,weights,slots,uvs,loft,ring):
    points,mask,eye=portrait(female)
    lookup={}
    def push(i,hair):
        key=(i,hair)
        if key not in lookup:
            p=points[i].copy()
            if hair:
                p.x*=1.075
                p.y=.01+(p.y-.01)*1.095
                p.z+=.012
            lookup[key]=len(vertices)
            vertices.append(p)
            weights.append({'head':1})
        return lookup[key]
    for face in mask:
        p=sum((points[i] for i in face),Vector())/len(face)
        for hair in [False,True]:
            if hair and p.z<1.635-.72*p.y+(.008 if female else .004):
                continue
            faces.append(tuple(push(i,hair) for i in face))
            slots.append(3 if hair else 2)
            uvs.append(tuple((points[i].x*3+.5,points[i].z-1.35) for i in face))
    for sign in [-1,1]:
        x=eye*sign
        for slot,y,radius in [(5,-.077,.0157),(3,-.091,.006)]:
            loft([ring(x,y,1.625+z*radius,radius*r,radius*r,'head')
                  for z,r in [(-.98,.2),(-.68,.74),(0,1),(.68,.74),(.98,.2)]],slot,16)
        loft([ring(x+sign*u,y,z,.0028,.003,'head')
              for u,y,z in [(-.017,-.095,1.641),(0,-.093,1.646),(.019,-.085,1.642)]],3,10)
        if female:
            loft([ring(sign*.081,.013,1.566,.004,.004,'head'),
                  ring(sign*.081,.013,1.578,.008,.007,'head'),
                  ring(sign*.081,.013,1.59,.003,.003,'head')],4)
    if female:
        loft([ring(0,-.098,1.646,.002,.002,'head'),ring(0,-.098,1.653,.003,.003,'head')],6,10)
