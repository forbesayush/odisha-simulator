"""Convert two fixed CMU ZYX BVH takes to small, in-place leg and arm cycles."""
from pathlib import Path
import math
import json
import numpy as np

def sample(path):
    header, motion = path.read_text().split('MOTION')
    joints, stack, offsets = [], [], {}
    for line in header.splitlines():
        words = line.split()
        if not words:
            continue
        if words[0] in ('ROOT','JOINT','End'):
            name = words[1] if words[0]!='End' else None
            stack.append(name)
        elif words[0]=='OFFSET' and stack[-1]:
            offsets[stack[-1]]=np.array(list(map(float,words[1:])))
        elif words[0]=='CHANNELS':
            assert words[-3:]==['Zrotation','Yrotation','Xrotation']
            joints.append((stack[-1],stack[-2] if len(stack)>1 else None))
        elif words[0]=='}':
            stack.pop()
    frames=[]
    # First sample is the calibration stance.
    for line in motion.strip().splitlines()[3:]:
        values=np.radians([float(n) for n in line.split()[3:]]).reshape(-1,3)
        assert len(values)==len(joints)
        matrices={}
        for (name,parent),(z,y,x) in zip(joints,values):
            a,b,c=np.cos([z,y,x])
            d,e,f=np.sin([z,y,x])
            rot=np.array([[a*b,a*e*f-d*c,a*e*c+d*f],[d*b,d*e*f+a*c,d*e*c-a*f],[-e,b*f,b*c]])
            matrices[name]=matrices[parent]@rot if parent else rot
        forward=matrices['Hips'][:,2].copy()
        forward[1]=0
        forward/=np.linalg.norm(forward)
        row=[]
        for side in ('Left','Right'):
            def pitch(joint,tip):
                v=matrices[side+joint]@offsets[side+tip]
                return -math.atan2(float(v@forward),-v[1])
            thigh=pitch('UpLeg','Leg')
            arm=pitch('Arm','ForeArm')
            row.extend([thigh, pitch('Leg','Foot')-thigh,arm,pitch('ForeArm','Hand')-arm])
        frames.append(row)
    data=np.array(frames)
    data=np.clip(data,[-1.3,0,-1.25,-1.75]*2,[1.1,2.25,1.25,0]*2)
    # Match joint angles across the seam of one full stride at 120 Hz.
    span=range(98,156) if path.stem=='walk' else range(65,110)
    def error(pair):
        i,n=pair
        return np.mean((data[i-4:i+4]-data[i+n-4:i+n+4])**2)
    start,period=min(((i,n) for n in span for i in range(5,len(data)-n-5)),key=error)
    clip=data[start:start+period]
    assert np.ptp(clip[:,0])>.38 and np.isfinite(clip).all()
    print(path.stem,'CMU stride',start,period,'frames')
    return np.round(clip[np.arange(48)*period//48],4).tolist()

def export_gaits(output):
    folder=Path(__file__).parent/'cache'
    clips={name:sample(folder/(name+'.bvh')) for name in ['walk','run']}
    (output/'stride.json').write_text(json.dumps(clips,separators=(',',':')))
