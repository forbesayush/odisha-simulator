"""Original low-draw-call Kalinga courtyards, haat carts and articulated animals."""
import math
import bpy
from mathutils import Vector

pi = math.pi


class Surface:
    """Loft closed contours. Points use game axes (right, height, forward)."""
    def __init__(self):
        self.v, self.f, self.tags, self.palette = [], [], [], []

    def loft(self, rings, paint, smooth=False):
        base, n = len(self.v), len(rings[0])
        if paint not in self.palette:
            self.palette.append(paint)
        tag = self.palette.index(paint)
        def face(f):
            self.f.append(tuple(f))
            self.tags.append((tag, smooth))
        for ring in rings:
            self.v.extend((x, -z, y) for x, y, z in ring)
        face(range(base, base+n))
        for k in range(len(rings)-1):
            for i in range(n):
                a = base + k*n+i
                b = base + k*n+(i+1)%n
                face([a,a+n,b+n,b])
        last = base+(len(rings)-1)*n
        face(reversed(range(last,last+n)))

    def block(self, x,y,z,w,h,d,m):
        self.loft([[(x+a*w/2,b,z+c*d/2) for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                   for b in (y-h/2,y+h/2)],m)

    def oval(self,x,y,z,w,h,d,m,n=12):
        rings=[]
        for k in range(9):
            t=(k-4)*.194
            rings.append([(x+w*math.cos(t)*math.cos(a*2*pi/n), y+h*math.sin(t),
                           z+d*math.cos(t)*math.sin(a*2*pi/n)) for a in range(n)])
        self.loft(rings,m,True)

    def rod(self,start,end,r,s,m,n=10):
        a,b=Vector(start),Vector(end)
        axis=(b-a).normalized()
        u=axis.orthogonal().normalized()
        v=u.cross(axis)
        self.loft([[p+radius*(math.cos(i*2*pi/n)*u+math.sin(i*2*pi/n)*v)
                    for i in range(n)] for p,radius in ((a,r),(b,s))],m,True)

    def finish(self,parent,name,offset=(0,0,0)):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.v,[],self.f)
        mesh.update()
        for paint in self.palette:
            mesh.materials.append(paint)
        for p,(tag,smooth) in zip(mesh.polygons,self.tags):
            p.material_index=tag
            p.use_smooth=smooth
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent=parent
        x,y,z=offset
        obj.location=(x,-z,y)
        return obj


def districts(root, material):
    gold=material("Brass leaf",(.9,.49,.08),.29,.65)
    dark=material("Recess",(.044,.021,.013))
    cream=material("Lime plaster",(.89,.75,.53))
    red=material("Sindoor",(.74,.045,.016))
    leaf=material("Palm leaf",(.18,.33,.055))
    blue=material("Ikat",(.018,.165,.197))
    wood=material("Sal",(.28,.102,.035))
    out={}
    for idx,name in enumerate(("mukteswar","rajarani","lingaraj")):
        stone=material(name+" stone",[(.61,.31,.17),(.8,.51,.24),(.44,.285,.19)][idx])
        edge=material(name+" courses",[(.39,.143,.066),(.52,.245,.099),(.28,.164,.086)][idx])
        parent=out[name]=root(name)
        m=Surface()
        def tower(x,z,r,h):
            for k in range(5):
                w=r*(2.35-.066*k)
                m.block(x,.49+k*.23,z,w,.24,w,[stone,edge][k%2])
            # Projecting ribs on each face narrow towards the amalaka.
            section=[]
            for side in range(4):
                for a,b in [(-1,1),(-.76,1),(-.76,1.076),(-.47,1.076),(-.47,1.145),
                            (-.26,1.145),(-.26,1.24),(.26,1.24),(.26,1.145),
                            (.47,1.145),(.47,1.076),(.76,1.076),(.76,1)]:
                    for _ in range(side):
                        a,b=b,-a
                    section.append((a,b))
            def layer(t,mul):
                radius=r*(1-.54*t**3.4)*mul
                return [(x+a*radius,1.52+h*t,z+b*radius) for a,b in reversed(section)]
            for k in range(24):
                m.loft([layer(k/24,1),layer((k+.23)/24,1.032),layer((k+1)/24,1)],edge if k%5==0 else stone)
            y=1.52+h
            m.oval(x,y+.23,z,.69*r,.39,.69*r,edge,24)
            for j in range(22):
                a=j*2*pi/22
                m.oval(x+.58*r*math.sin(a),y+.25,z+.58*r*math.cos(a),r*.132,.36,r*.132,stone,6)
            m.oval(x,y+.88,z,.34*r,.57,.34*r,stone)
            m.rod((x,y+1,z),(x,y+2.36,z),.225,.025,gold)
        for k in range(3):
            m.block(0,.118+k*.149,3,14-k*.42,.17,17-k*.42,edge if k==1 else stone)
        height=[12,16,21][idx]
        tower(0,0,3.48,height)
        if idx:
            for side in [-1,1]:
                for d in (-2.7,2.7):
                    tower(side*3.74,d,1.17,5+idx*1.52)
        m.block(0,2.72,6.3,7.7,4.7,6.6,stone)
        for k in range(9):
            m.block(0,5.07+k*.41,6.3,8.96-k*.7,.42,7.68-k*.59,[edge,stone,stone][k%3])
        m.oval(0,8.72,6.3,1.28,.42,1.28,edge)
        m.rod((0,8.86,6.3),(0,10.34,6.3),.42,.016,gold)
        m.block(0,2,9.64,2.66,3.44,.15,dark)
        for side in (-1,1):
            for j in range(3):
                x=side*(1.59+j*.96)
                m.rod((x,.51,9.72),(x,4.89,9.72),.236,.199,edge)
                for y in (.86,1.23,3.85,4.43):
                    m.block(x,y,9.72,.61,.19,.61,stone)
            for k in range(5):
                m.rod((side*5.86,.44,k*2),(side*5.86,1.4,k*2),.14,.12,edge)
                m.oval(side*5.86,1.46,k*2,.28,.115,.28,gold)
                m.oval(side*5.86,1.69,k*2,.073,.181,.073,red)
        if idx==0:
            for j in range(21):
                a=j*pi/20
                m.oval(math.cos(a)*2.84,3.9+math.sin(a)*2.13,11.14,.36,.36,.31,edge if j%2 else stone)
            for side in (-1,1):
                m.rod((side*2.84,.35,11.14),(side*2.84,4,11.14),.28,.22,stone)
        for k in range(4):
            m.block(0,.38-.089*k,10.08+k*.57,4.08,.17,.61,stone)
        m.rod((0,height+2.6,0),(0,height+5.47,0),.059,.045,gold)
        m.loft([[(0,height+4.18,0),(.06,height+4.18,0),(.11,height+4.18,.08)],
                [(0,height+5.4,0),(.055,height+5.4,0),(2.65,height+5.18,.32)]],red)
        m.finish(parent,name+" courtyard")
    for j,name in enumerate(("pitha","coconuts","flowers")):
        parent=out[name]=root(name)
        m=Surface()
        dye=[red,blue,leaf][j]
        m.block(0,.48,.54,3.44,.91,.98,wood)
        m.block(0,.933,.54,3.59,.08,1.17,dye)
        for x in (-1.68,1.68):
            for z in (-.83,1):
                m.rod((x,0,z),(x,2.58,z),.065,.054,wood)
        for k in range(15):
            x=(k-7)*.28
            c=dye if k%2 else cream
            m.block(x,2.61,0,.281,.09,2.89,c)
            m.oval(x,2.51,1.39,.14,.186,.048,c)
        for x in (-1.16,0,1.16):
            m.rod((x,.97,.61),(x,1.11,.61),.28,.42,wood)
            for k in range(9):
                a=k*pi/4
                m.oval(x+math.cos(a)*.247,1.14+.086*(k//8),.61+math.sin(a)*.247,.112,[.06,.14,.1][j],.113,
                       [cream,leaf,red if k%2 else gold][j],8)
        m.finish(parent,name+" canopy")
    return out


def wildlife(root,material):
    dark=material("Hoof",(.033,.019,.013))
    ivory=material("Dapple",(.91,.8,.58))
    ember=material("Collar",(.69,.055,.019))
    horn=material("Antlers",(.31,.178,.075))
    out={}
    for idx,name in enumerate(("cow","deer","dog")):
        cow,deer,dog=name=="cow",name=="deer",name=="dog"
        fur=material(name+" fur",[(.64,.48,.29),(.48,.177,.054),(.49,.245,.098)][idx])
        parent=out[name]=root(name)
        m=Surface()
        height=[1.01,.926,.483][idx]
        length=[.62,.472,.287][idx]
        width=[.32,.226,.117][idx]
        pivot=height*.9
        for z,r,h in [(-.76,.99,1),(.015,.95,.91),(.68,1,1.03)]:
            m.oval(0,height,z*length,width*r,width*h,length*.77,fur)
        m.oval(0,height-width*.38,0,width*.92,width*.72,length*1.04,ivory)
        if cow:
            m.oval(0,1.283,.344,.238,.22,.251,fur)
            m.oval(0,.883,.719,.109,.29,.177,ivory)
        for side in (-1,1):
            if deer:
                for k in range(13):
                    y=.05+.062*(k%2)
                    m.oval(side*(.203-y*.24),height+y,(k-6)*.067,.026,.03,.034,ivory,6)
            if cow:
                m.oval(.277*side,1.07,-.43,.055,.164,.229,ivory)
        m.finish(parent,name+" flank")
        # Coordinates below are relative to each joint so clips can be driven by distance.
        for side in (-1,1):
            for front in (-1,1):
                m=Surface()
                s=width*.34
                k=(-.07 if front==1 else .127)*pivot
                foot=(-.032 if front==1 else -.067)*pivot
                m.oval(0,-pivot*.096,.018,s,s*2.21,s*1.25,fur)
                m.rod((0,0,0),(0,-pivot*.49,k),s*.85,s*.49,fur)
                m.oval(0,-pivot*.49,k,s*.59,s*.78,s*.66,fur)
                m.rod((0,-pivot*.49,k),(0,-pivot*.92,foot),s*.47,s*.36,ivory)
                m.oval(0,-pivot+s*.49,foot+.024,s*.65,s*.55,s*.97,ivory if dog else dark)
                m.finish(parent,name+"Leg"+str((side+1)+(front+1)//2),(side*width*.627,pivot,front*length*.78))
        m=Surface()
        h=[.34,.456,.198][idx]
        r=[.182,.132,.083][idx]
        d=length*.65
        m.rod((0,0,0),(0,h,d),1.1*r,.76*r,fur)
        m.oval(0,h,d,r,1.08*r,1.17*r,fur)
        m.oval(0,h-r*.43,d+r*.94,r*.73,r*.65,r,ivory)
        m.oval(0,h-r*.44,d+1.81*r,r*.57,r*.32,r*.27,dark)
        if dog:
            m.rod((0,h*.41,d*.41),(0,h*.57,d*.57),1.05*r,r,ember)
        for side in (-1,1):
            m.oval(side*r*.745,h+.17*r,d+.73*r,.16*r,.182*r,.16*r,dark)
            m.oval(side*r*.808,h+.219*r,d+.817*r,.055*r,.057*r,.052*r,ivory,6)
            m.rod((side*r*.56,h+.58*r,d),(side*r*(1.05 if dog else 1.91),h+r*(1.98 if dog else .93),d-r*.44),.421*r,.05*r,fur)
            if not dog:
                a=(side*r*.57,h+.71*r,d)
                b=(side*r*1.08,h+1.74*r,d-.055)
                m.rod(a,b,.031,.021,horn)
                m.rod(b,(side*r*(.9 if cow else 1.66),h+r*(2.21 if cow else 3.35),d-.107),.022,.003,horn)
                if deer:
                    m.rod(b,(side*r*.91,h+2.72*r,d+.071),.018,.004,horn)
        m.finish(parent,name+"Neck",(0,height+.04,length*.76))
        m=Surface()
        end=(0,-.57 if cow else .17 if dog else -.154,-.096 if cow else -.198)
        m.rod((0,0,0),end,.044,.021,fur)
        m.oval(*end,.036,.119 if cow else .059,.041,dark if cow else ivory)
        m.finish(parent,name+"Tail",(0,height+.068,-length*1.39))
    return out
