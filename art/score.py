"""Original sound design for Roads of Home. Render once in CI, never on a phone."""
from pathlib import Path
import json
import subprocess
import numpy as np

dest=Path('_game/assets/sound')
dest.mkdir(parents=True,exist_ok=True)
rate=24000
tau=2*np.pi
rng=np.random.default_rng(61217)
manifest={}
def clock(seconds):
    return np.arange(round(rate*seconds))/rate

def band(t,low,high):
    spectrum=np.fft.rfft(rng.normal(size=t.size))
    freq=np.fft.rfftfreq(t.size,1/rate)
    spectrum*=np.minimum(1,freq/low)**2/(1+(freq/high)**5)
    y=np.fft.irfft(spectrum,n=t.size)
    return y/(y.std()+1e-8)

def write(key,y,loop=False,level=.135):
    y=y-y.mean(axis=0)
    if not loop:
        y[:48]*=np.linspace(0,1,48)
        y[-960:]*=np.linspace(1,0,960)
    y*=min(.91/np.max(np.abs(y)),level/np.sqrt(np.mean(y*y)))
    assert np.isfinite(y).all() and np.max(np.abs(y))>.05
    channels=1 if y.ndim==1 else 2
    target=dest/(key+'.ogg')
    subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac',str(channels),
                    '-i','pipe:0','-c:a','libvorbis','-q:a','4',str(target)],input=y.astype('<f4').tobytes(),check=True)
    manifest[key]=dict(seconds=round(len(y)/rate,3),channels=channels,loop=loop,bytes=target.stat().st_size)

def put(track,event,at,volume,pan=0):
    index=(int(at*rate)+np.arange(event.size))%len(track)
    if track.ndim==1:
        track[index]+=event*volume
    else:
        track[index]+=event[:,None]*volume*np.sqrt([.5-pan*.5,.5+pan*.5])

def pluck(f,d=2.9):
    t=clock(d)
    partials=[np.sin(tau*f*n*(1+.00032*n*n)*t+.13*n)*np.exp(-t*(1.3+.54*n))/n**1.2 for n in range(1,10)]
    return (sum(partials)+.07*band(t,1250,4050)*np.exp(-95*t))*(1-np.exp(-580*t))

def flute(f,d):
    t=clock(d)
    phase=tau*f*(t+.000125*np.sin(32*t)+.0017*np.exp(-33*t))
    breath=band(t,1200,4400)
    return (np.sin(phase)+.21*np.sin(phase*2)+.085*np.sin(phase*3)+.041*breath)*(1-np.exp(-22*t))*np.minimum(1,(d-t)/.19)**1.4

def drum(f):
    t=clock(.49)
    return (np.sin(tau*f*t-3.7*np.exp(-42*t))+.36*np.sin(2.07*tau*f*t)+.38*band(t,850,3200)*np.exp(-57*t))*np.exp(-11*t)*(1-np.exp(-650*t))

# The melody changes with each chapter. Each phrase spans eight beats.
themes={
 'home':(82,146.83,[0,2,4,7,9,7,4,2]),
 'first':(94,164.81,[4,7,9,12,9,7,2,4]),
 'cloth':(103,146.83,[9,7,4,2,4,7,12,9]),
 'sun':(72,130.81,[0,7,12,11,7,5,4,2]),
 'shore':(90,174.61,[7,4,2,0,2,4,9,7]),
 'lagoon':(68,146.83,[12,9,7,4,2,0,4,7]),
 'shelter':(88,130.81,[0,3,2,0,7,5,3,2]),
 'finale':(78,146.83,[0,4,7,9,12,9,7,12]),
}
for key,(bpm,root,notes) in themes.items():
    beat=60/bpm
    mix=np.zeros((round(rate*beat*64),2))
    for phrase in range(8):
        base=8*phrase*beat
        order=notes if phrase%3!=1 else notes[4:]+notes[:4]
        for i,pitch in enumerate(order):
            start=base+(i+[0,.15,0,-.06,0,0,.21,0][i])*beat
            if i in (0,3,4,6) or phrase%2==0:
                put(mix,pluck(root*2**(pitch/12)),start,rng.uniform(.27,.41),(-1)**i*.35)
            if i in (0,4):
                put(mix,pluck(root*(.5 if i==0 else .75),4),start,.48,-.08)
            if phrase in (1,3,4,6) and i in (0,2,5):
                put(mix,flute(2*root*2**(pitch/12),beat*(1.28 if i==2 else 1.78)),start+.08,.135,.28)
            if phrase not in (0,7) and i in (0,3,4,6,7):
                if key=='lagoon' and i%2: continue
                put(mix,drum(93 if i in (0,4) else root*1.5),start,.31 if i!=7 else .12,-.17)
    for delay,gain in [(.053,.17),(.103,.13),(.27,.115),(.41,.08),(.61,.044)]:
        mix+=gain*np.roll(mix[:,::-1],int(rate*delay),axis=0)
    write(key,mix,True,.11)

# Integer-cycle combustion pulses, exhaust resonances and tyre noise.
t=clock(4)
for key,f,rough in [('car',57,.19),('auto',29,.45),('bike',43,.35),('bus',38,.39),('scooter',34,.28)]:
    phase=tau*f*t+.29*np.sin(tau*2*t)+.17*np.sin(tau*.75*t)+.012*band(t,24,72)
    pulse=sum(np.sin(n*phase+.2*n)*np.exp(-n/5)/(1+((n*f-160)/230)**2) for n in range(1,19))
    engine=pulse*(1+.23*np.sin(phase*.5))+rough*band(t,95,620)*(.7+.28*np.cos(phase))
    write(key,engine,True,.17)
write('electric',.24*np.sin(tau*184*t+.35*np.sin(2*tau*t))+.09*np.sin(tau*552*t)+band(t,180,740)*.8,True)
write('road',band(t,180,1180)*(.85+.1*np.sin(15*tau*t))+.16*band(t,1800,4700),True)
write('gravel',band(t,230,2300)*(.6+.38*np.cos(12*tau*t))+.24*band(t,3000,5600),True)
write('spray',band(t,1600,4900)*(.72+.14*np.sin(5*tau*t)),True)
for key,f in [('horn',392),('toot',520),('coach',276)]:
    t=clock(.52)
    y=sum(np.sin(tau*n*(x*t+.24*np.exp(-19*t)))/n**.91 for n in range(1,8) for x in [f,f*1.243])
    write(key,y*(1-np.exp(-110*t))*np.exp(-15*np.maximum(0,t-.24)))
t=clock(1.35)
write('air',band(t,650,3200)*(1-np.exp(-92*t))*np.exp(-3.7*t))
write('impact',band(t,65,510)*np.exp(-9*t)+.33*band(t,1400,4200)*np.exp(-29*t)+.43*np.sin(83*tau*t)*np.exp(-7*t))
for key,hz in [('step',600),('sand',2250),('splash',3500)]:
    t=clock(.42)
    env=np.exp(-22*t)+.47*np.exp(-23*np.abs(t-.102))
    write(key,(band(t,180,hz)*env+.74*np.sin(tau*103*t)*np.exp(-26*t))*(1-np.exp(-490*t)))
for key,pitches in [('pick',[587,880]),('arrive',[294,440,587,740]),('menu',[622]),('lantern',[370,440,554,740,880])]:
    y=clock(3.8)*0
    for i,hz in enumerate(pitches):put(y,pluck(hz),i*.114,.72)
    write(key,y)
t=clock(6)
bell=sum(np.sin(tau*435*n*t)*np.exp(-t*(.45+n*.18))/n for n in [1,1.016,2.43,3.21,4.35,6.51])
write('bell',bell)
for key in ['birds','night']:
    t=clock(18)
    y=band(t,190,980)*.014
    if key=='birds':
        for i in range(9):
            start=rng.uniform(0,18);pitch=rng.uniform(1280,2480)
            for k in range(int(rng.integers(2,5))):
                u=clock(.186)
                call=np.sin(tau*pitch*(u+(.51-k*.26)*u*u-.0014*np.sin(u*48)))
                put(y,call*np.sin(np.pi*u/.186)**2,start+k*.238,.15/(1+k*.26))
    else:
        for f in [3060,3720,4050]:
            y+=np.sin(tau*f*t)*np.maximum(0,np.sin(tau*(f//205)*t))**3*(.5+.44*np.sin(tau*t*(f//500)/18))**2*.12
    write(key,y,True,.061)
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2))
print('Original music, ambience and effects:',len(manifest),'tracks,',sum(m['bytes'] for m in manifest.values()),'bytes')
