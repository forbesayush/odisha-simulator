"""Original meshes for The Last Conch. Run with Blender in background mode."""
from math import pi, sin, cos, exp
from random import Random
from pathlib import Path
import bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path('_game/assets/lanes').resolve()
out.mkdir(parents=True, exist_ok=True)
rng=Random(206)
def mat(name,rgb,metal=0,rough=.65,light=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=(*rgb,1)
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    if light:
        key='Emission Color' if 'Emission Color' in n.inputs else 'Emission'
        n.inputs[key].default_value=(*rgb,1)
        n.inputs['Emission Strength'].default_value=light
    return m
ivory=mat('Flaking shell',(.68,.53,.36))
ash=mat('Ash inlay',(.16,.096,.072))
ink=mat('Ink',(.003,.0015,.004))
hair=mat('Indigo fibres',(.018,.012,.029),.08,.42)
red=mat('Lacquer',(.44,.021,.008),.13)
robe=mat('Woven wine',(.18,.008,.013))
silk=mat('Dark pleats',(.049,.006,.014))
brass=mat('Hammered brass',(.79,.33,.045),.65,.3)
gold=mat('Gold stitching',(.99,.56,.09),.4,.34)
eye=mat('Embers',(1,.24,.025),light=4)
orange=mat('Marigold',(.97,.23,.012))
leaf=mat('Mango leaves',(.06,.24,.042))
def emit(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    for m in palette:mesh.materials.append(m)
    for p,i in zip(mesh.polygons,ids):
        p.material_index=i
        p.use_smooth=True
    mesh.update()
    print('MIDNIGHT',name,len(vertices),len(faces))
    vertices.clear();faces.clear();palette.clear();ids.clear()
    return obj
vertices=[];faces=[];palette=[];ids=[]
def surface(m,rows):
    if m not in palette:palette.append(m)
    start=len(vertices)
    w=len(rows[0])
    for j,row in enumerate(rows):
        for x,y,z in row:vertices.append((x,-z,y))
        if not j:continue
        for i in range(w):
            a=start+(j-1)*w+i;b=start+(j-1)*w+(i+1)%w
            faces.append((a,b,b+w,a+w));ids.append(palette.index(m))
def ring(n):return [2*pi*i/n for i in range(n)]
def loft(m,levels,n=20,ripple=0):
    rows=[]
    for x,y,z,w,d in levels:
        rows.append([(x+sin(a)*w*(1+ripple*sin(a*14+y)),y,z+cos(a)*d*(1+ripple*sin(a*14+y))) for a in ring(n)])
    surface(m,rows)
def oval(m,x,y,z,w,h,d,n=12):
    loft(m,[(x,y-h*cos(a),z,max(.0001,w*sin(a)),max(.0001,d*sin(a))) for a in [i*pi/8 for i in range(9)]],n)
def strand(m,points,width,sides=6):
    pts=[Vector(p) for p in points];rows=[]
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        n=t.cross(Vector((0,0,1)) if abs(t.z)<.94 else Vector((1,0,0))).normalized()
        b=t.cross(n)
        r=width[i] if isinstance(width,list) else width
        rows.append([p+r*(cos(a)*n+sin(a)*b) for a in ring(sides)])
    surface(m,rows)
def band(m,x,y,z,w,d,r):
    strand(m,[(x+w*sin(a),y,z+d*cos(a)) for a in ring(32)+[0]],r)
def export(name,objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True)
# The ferry collector wears a cracked shell mask and a cloak of unravelled borders.
loft(robe,[(0,.12,-.12,.62,.42),(0,.4,-.08,.55,.37),(0,1,0,.41,.32),
           (0,1.47,0,.28,.24),(0,1.92,0,.41,.26),(0,2.03,0,.36,.25),(0,2.14,0,.17,.16)],84,.065)
for j in range(22):
    a=2*pi*j/22
    strand(silk if j%4 else brass,[(sin(a)*w,y,cos(a)*d-.12*(1-y/2)) for w,y,d in [(.39,1.92,.28),(.31,1.45,.28),(.46,.81,.37),(.65,rng.uniform(.02,.33),.51)]],[.027,.042,.048,.003])
for j in range(4):
    strand(gold if j in [0,3] else red,[(-.32+i*.062,2.02-i*.053-j*.035,.13+.165*sin(i*pi/10)) for i in range(11)],.014)
for a in ring(28):
    oval(brass,.32*sin(a),1.39+.024*cos(3*a),.28*cos(a),.022,.048,.022,7)
for side in [-1,1]:
    arm=[(side*.32,1.94,0),(side*.55,1.86,.07),(side*.72,1.42,.13),(side*.61,1.11,.44)]
    strand(silk,arm,[.18,.15,.12,.082],14)
    x=side*.61
    for j in range(4):band(gold if j%2 else red,x,1.11+j*.026,.44-j*.021,.09,.087,.012)
    oval(ash,x,1.015,.49,.094,.125,.055)
    for i in range(5):
        dx=(i-2)*.045
        strand(ivory,[(x+dx,.99,.49),(x+dx*1.2,.86+abs(dx),.54),(x+dx*1.35,.82+abs(dx),.61)],[.019,.013,.002])
    for j in range(9):
        strand(robe,[(side*(.52+.022*j),1.72,.04),(side*(.57+.039*j),1.14,-.08),(side*(.6+j*.036),rng.uniform(.31,.86),-.21)],[.056,.039,.002])
body=emit('Mantle')
oval(ink,0,2.33,0,.297,.368,.265,24)
loft(ivory,[(0,2.005,.21,.025,.06),(0,2.07,.205,.13,.112),(0,2.29,.166,.244,.147),
            (0,2.48,.154,.237,.135),(0,2.615,.143,.17,.098),(0,2.646,.128,.067,.07)],32)
for side in [-1,1]:
    x=side*.103
    oval(ink,x,2.36,.293,.097,.052,.027)
    oval(eye,x,2.354,.319,.015,.028,.01)
    strand(ink,[(side*.028,2.424,.305),(side*.13,2.46,.284),(side*.22,2.433,.224)],[.018,.021,.004])
    for j in range(3):
        strand(ash,[(side*(.07+j*.027),2.328,.309-.009*j),(side*(.065+j*.028),2.246,.32-.012*j),(side*(.051+j*.031),2.117+.03*j,.31-.009*j)],[.012,.006,.001])
    oval(brass,side*.249,2.199,.17,.045,.093,.025)
    for i in range(3):oval(gold,side*(.222+.026*i),2.102,.17,.012,.024,.012)
oval(ash,0,2.264,.304,.035,.064,.036)
oval(ink,0,2.127,.317,.065,.071,.021)
strand(red,[(-.04,2.596,.249),(.012,2.49,.302),(-.006,2.431,.314)],[.033,.02,.001])
for j in range(39):
    a=.83+(2*pi-1.66)*j/38
    length=rng.uniform(.85,1.77)
    strand(hair if j%3 else ink,[(sin(a)*(.15+.21*sin(t*pi/2)+.18*t)+.05*sin(8*t+a),2.66-length*t,cos(a)*.302-.18*t+.08*sin(t*6)) for t in [i/10 for i in range(11)]],
           [.049,.052,.05,.044,.042,.039,.038,.034,.029,.018,.001])
for side in [-1,1]:
    for i in range(6):
        strand(ink,[(side*(.06+.032*i),2.617,.226),(side*(.14+.021*i),2.51,.294),(side*(.175+.016*i),2.21,.283),(side*(.16+.028*i),1.8+.05*i,.33)],[.017,.02,.015,.001])
head=emit('Mask')
# Pivot about the base of the neck in Blender space.
for vert in head.data.vertices:vert.co.z-=2.07
head.location.z=2.07
export('collector',[body,head])
# A flower plate with a clay lamp, cotton wick, leaves and incense.
loft(brass,[(0,.008,0,.016,.016),(0,.014,0,.28,.28),(0,.037,0,.35,.35),(0,.054,0,.352,.352),(0,.063,0,.34,.34),(0,.032,0,.28,.28),(0,.031,0,.001,.001)],48)
band(gold,0,.06,0,.35,.35,.007)
loft(red,[(0,.033,0,.048,.048),(0,.062,0,.089,.089),(0,.104,0,.113,.113),(0,.11,0,.095,.095),(0,.08,0,.002,.002)],24)
oval(ivory,0,.107,0,.011,.033,.011)
for j,a in enumerate(ring(17)):
    x,z=.24*sin(a),.24*cos(a)
    oval(leaf,x,.06,z,.059,.025,.087,8)
    for b in ring(7):
        oval(orange if j%3 else gold,x+.027*sin(b),.084,z+.027*cos(b),.021,.025,.021,6)
    oval(gold,x,.1,z,.022,.02,.022,6)
for i in range(3):
    strand(ink,[(.13,.04,-.1),(.17+i*.04,.39,-.16)],.0038)
    oval(eye,.17+i*.04,.39,-.16,.005,.006,.005,6)
plate=emit('Flower_plate')
export('thali',[plate])
plate.location.x=1.6
bpy.ops.wm.save_as_mainfile(filepath=str(Path('night-market.blend').resolve()))
