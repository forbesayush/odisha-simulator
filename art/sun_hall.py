"""An original Odisha-inspired stepped hall and embroidered fabric canopies.
All dimensions in metres. The entrance faces west, towards the title camera.
"""
from math import cos, sin, pi
import bpy


class Relief:
    def __init__(self):
        self.vertices, self.faces, self.slots = [], [], []

    def face(self, coords, slot):
        first = len(self.vertices)
        self.vertices.extend(coords)
        self.faces.append(tuple(range(first, len(self.vertices))))
        self.slots.append(slot)

    def block(self, x, y, z, w, d, h, slot):
        pts = [(x+i*w/2, y+j*d/2, z+k*h/2) for k in (-1,1)
               for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
        for indices in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
            self.face([pts[i] for i in indices], slot)

    def mesh(self, title, palette):
        mesh = bpy.data.meshes.new(title)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        for surface in palette:
            mesh.materials.append(surface)
        for poly, slot in zip(mesh.polygons, self.slots):
            poly.material_index = slot
        obj = bpy.data.objects.new(title, mesh)
        bpy.context.collection.objects.link(obj)
        return obj


def sun_hall(material):
    r = Relief()
    palette = [material("Laterite " + str(i), rgb) for i, rgb in enumerate([
        (.35,.14,.066), (.51,.25,.112), (.65,.355,.17),
        (.16,.055,.025), (.058,.022,.014), (.86,.5,.19)])]
    for i in range(4):
        r.block(0,0,.265+i*.53,23-i*.64,21-i*.64,.54,i%2)
    for i in range(9):
        r.block(-14.6+i*.56,0,.12+i*.235,.6,5,.24,1)
    # Recessed entrance, column flutes, projecting cornices.
    r.block(0,0,4.6,17.4,16,5.2,0)
    for side in (-1,1):
        r.block(0,side*8.04,4.57,17.6,.15,4.9,3)
        for x in range(-8,9,2):
            r.block(x,side*8.23,4.62,1.65,.42,4.85,1)
            for j in (-1,0,1):
                r.block(x+j*.52,side*8.52,5.95,.23,.22,1.75,2)
        for x in (-8.85,8.85):
            for y in (2.5,4.55,6.6):
                r.block(x,side*y,4.62,1.07,1.42,5.1,1)
                for j in (-1,0,1):
                    r.block(x+(-.58 if x<0 else .58),side*y+j*.4,4.7,.23,.22,4.7,2)
                for z in (2.6,3,6.3,6.67):
                    r.block(x,side*y,z,1.52,1.63,.19,0)
        r.block(-9.52,side*1.81,4.38,2.3,.58,4.7,2)
        r.block(-10.85,side*1.81,4.38,.46,.4,4.7,1)
    r.block(-8.79,0,4.33,.16,3.9,4.58,4)
    r.block(-9.8,0,6.78,3.3,5.25,.42,2)
    for i in range(17):
        width = 20.8 - i*.96
        z = 7.23 + i*.56
        r.block(0,0,z,width,width*.91,.19,2 if i%5==0 else 1)
        r.block(0,0,z+.3,width-.93,(width-.93)*.91,.43,3 if i%5 else 0)
        for side in (-1,1):
            for k in range(-2,3):
                r.block(k*width*.14,side*(width*.455-.29),z+.29,.32,.48,.38,1)
                r.block(side*(width*.5-.29),k*width*.14,z+.29,.48,.32,.38,1)
    # Eight main spokes and eight slender spokes on each relief wheel.
    for side in (-1,1):
        for x in (-6,-2,2,6):
            def arc(a, radius, depth):
                return (x+cos(a)*radius,side*(8.65+depth),3.84+sin(a)*radius)
            def band(a, b, inner, outer, depth, slot):
                p = [arc(a,inner,depth),arc(a,outer,depth),arc(b,outer,depth),arc(b,inner,depth)]
                r.face(p if side<0 else p[::-1],slot)
            for n in range(64):
                a,b = n*pi/32,(n+1)*pi/32
                band(a,b,.01,1.83,.01,3)
                for lo,hi in ((.01,.34),(1.39,1.48),(1.55,1.82)):
                    band(a,b,lo,hi,.06,2 if n%2 else 1)
                if n%4==0:
                    half = .072 if n%8==0 else .029
                    band(a-half,a+half,.26,1.59,.09,2)
                    band(a-.09,a+.09,.79,1.01,.11,5)
    for i, width in enumerate((4.1,3.1,2.8,2.42,1.48,.89,.47)):
        r.block(0,0,16.85+.31*i,width,width,.33,2 if i<4 else 5)
    return r.mesh("Sun Hall", palette)


def applique(material, blue):
    r = Relief()
    palette = [material("Peacock" if blue else "Vermilion", (.012,.23,.25) if blue else (.65,.038,.024)),
               material("Saffron", (.98,.46,.04)),material("Rice", (.98,.83,.5)),
               material("Indigo border", (.02,.045,.12))]
    # Pitched roof and a scalloped valance with radial flower motifs.
    for side in (-1,1):
        for i in range(12):
            x = (i-6)*.44
            points = [(x,0,.5),(x+.44,0,.5),(x+.44,1.7*side,0),(x,1.7*side,0)]
            r.face(points if side>0 else points[::-1],0 if i%3 else 1)
            def front(coords, slot, depth=0):
                verts = [(x+u,(1.7+depth)*side,z) for u,z in coords]
                r.face(verts if side>0 else verts[::-1],slot)
            front([(0,0),(.44,0),(.44,-.31),(.22,-.47),(0,-.31)],0)
            front([(0,-.035),(.44,-.035),(.44,-.075),(0,-.075)],3,.004)
            for j in range(8):
                a=j*pi/4
                def petal(t,d):
                    return (.22+cos(t)*d,-.237+sin(t)*d)
                front([petal(a,0),petal(a+.32,.078),petal(a,.15),petal(a-.32,.078)],1+j%2,.009)
    return r.mesh("Pipili canopy",palette)
