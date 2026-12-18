"""Construct a skinned, metre-scale human from smoothly lofted surfaces."""
import math

import bpy
from portrait import add_portrait
from mathutils import Vector


def create_human(name, cloth, trousers, skin, hair, trim, female):
    materials = [cloth, trousers, skin, hair, trim, bpy.data.materials['Ivory eye'], bpy.data.materials['Vermilion dot']]
    vertices, faces, weights, face_materials, face_uvs = [], [], [], [], []
    armature = bpy.data.armatures.new(name + " Skeleton")
    rig = bpy.data.objects.new(name, armature)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')

    def bone(label, head, tail, parent=None):
        joint = armature.edit_bones.new(label)
        joint.head, joint.tail = head, tail
        joint.align_roll(Vector((0, 1, 0)))
        if parent:
            joint.parent = armature.edit_bones[parent]
        return joint

    bone("hips", (0, 0, .86), (0, 0, 1.01))
    bone("spine", (0, 0, 1.01), (0, 0, 1.38), "hips")
    bone("head", (0, 0, 1.38), (0, 0, 1.76), "spine")
    for side, sign in (("L", -1), ("R", 1)):
        bone("thigh_" + side, (sign*.107, 0, .87), (sign*.112, -.018, .48), "hips")
        bone("shin_" + side, (sign*.112, -.018, .48), (sign*.118, .006, .09), "thigh_" + side)
        bone("foot_" + side, (sign*.118, .006, .09), (sign*.118, -.14, .057), "shin_" + side)
        bone("arm_" + side, (sign*.206, .006, 1.355), (sign*.258, .004, 1.112), "spine")
        bone("forearm_" + side, (sign*.258, .004, 1.112), (sign*.284, -.038, .891), "arm_" + side)
    bpy.ops.object.mode_set(mode='OBJECT')

    def loft(rings, material_id, sides=18):
        start = len(vertices)
        centers = [Vector(ring[0]) for ring in rings]
        axis = (centers[-1]-centers[0]).normalized()
        seed = Vector((1, 0, 0)) if abs(axis.x) < .9 else Vector((0, 1, 0))
        u = (seed-axis*axis.dot(seed)).normalized()
        v = axis.cross(u)
        for center, (_, width, depth, influence) in zip(centers, rings):
            for i in range(sides):
                phase = 2*math.pi*i/sides
                vertices.append(center+u*(math.cos(phase)*width)+v*(math.sin(phase)*depth))
                weights.append(influence)
        for row in range(len(rings)-1):
            a, b = start+row*sides, start+(row+1)*sides
            for i in range(sides):
                j = (i+1)%sides
                faces.append((a+i, a+j, b+j, b+i))
                face_materials.append(material_id)
                lower, upper = row/(len(rings)-1), (row+1)/(len(rings)-1)
                left, right = i/sides, (i+1)/sides
                face_uvs.append(((left,lower),(right,lower),(right,upper),(left,upper)))
        last = start+(len(rings)-1)*sides
        faces.extend([tuple(start+i for i in reversed(range(sides))), tuple(last+i for i in range(sides))])
        face_materials.extend((material_id, material_id))
        cap = tuple((.5+.5*math.cos(2*math.pi*i/sides),.5+.5*math.sin(2*math.pi*i/sides)) for i in range(sides))
        face_uvs.extend((cap[::-1],cap))

    def ring(x,y,z,width,depth,joint):
        return ((x,y,z),width,depth,{joint:1} if isinstance(joint,str) else joint)

    # A woven shoulder cloth. Both sides wrap around the shoulder, following
    # the spine down to the waist so the border follows the animated rig.
    def stole(side, half_width, drop, field):
        path = [
            (drop, -.146, .094), (drop+.018, -.147, .094),
            (drop+.034, -.148, .094), (drop+.047, -.149, .094),
            (1.19, -.16, .096), (1.29, -.146, .105),
            (1.385, -.082, .116), (1.418, -.01, .119),
            (1.394, .068, .119), (1.32, .124, .112),
            (1.19, .142, .106), (drop+.047, .143, .10),
            (drop+.034, .144, .10), (drop+.018, .143, .10), (drop, .142, .10)
        ]
        cols = [-1, -.88, -.72, -.36, 0, .36, .72, .88, 1]
        start = len(vertices)
        for row,(z,y,x) in enumerate(path):
            for col,u in enumerate(cols):
                vertices.append(Vector((side*x+u*half_width,y+.004*math.cos(8*u),z-.012*u*side)))
                weights.append({'spine':1})
                if not row or not col:
                    continue
                a=len(vertices)-1-len(cols)-1
                quad=(a,a+1,a+1+len(cols),a+len(cols))
                band=col in (1,8) or row in (1,3,12,14)
                slot=4 if band else (5 if row in (2,13) else field)
                uv=((0,0),(1,0),(1,1),(0,1))
                faces.append(quad)
                face_uvs.append(uv)
                face_materials.append(slot)
        for j in range(1,8):
            x,y,z=vertices[start+j]
            loft([ring(x,y,z-.034-(j%2)*.012,.002,.002,'spine'),
                  ring(x,y,z+.004,.003,.003,'spine')],5,6)

    chest = .188 if female else .207
    loft([
        ring(0,0,.796,.17,.10,"hips"), ring(0,0,.88,.184,.124,"hips"),
        ring(0,0,.98,.155,.111,{"hips":.55,"spine":.45}),
        ring(0,-.006,1.12,.161,.111,"spine"), ring(0,-.008,1.255,chest,.132,"spine"),
        ring(0,.004,1.353,chest,.104,"spine"), ring(0,.01,1.408,.083,.069,"spine"),
    ],0,24)
    loft([ring(0,0,1.36,.058,.055,"spine"),ring(0,0,1.49,.055,.056,"head")],2)
    add_portrait(female,vertices,faces,weights,face_materials,face_uvs,loft,ring)
    if name in ("Mousi","Mousa"):
        # Woven diamonds along the stole borders on both sides of the rig.
        sign=1 if female else -1
        for back in (False,True):
            for row in range(7):
                h=1.067+.036*row
                y=.153 if back else -.166
                x=sign*(.103 if back else .096)
                loft([ring(x,y,h+offset,w,.0025,'spine') for offset,w in
                      [(-.014,.002),(0,.015),(.014,.002)]],5 if row%2 else 4,8)
        if female:
            for j in range(9):
                z=1.302-j*.033
                x=.041+math.sin(j*1.9)*.013
                loft([ring(x,.128+(.045 if j>2 else 0),z+r*.034,w*.024,w*.023,"spine")
                      for r,w in [(-1,.28),(0,1),(1,.31)]],3,12)
            for j in range(11):
                a=j*math.pi/10
                loft([ring(.056+.049*math.cos(a),.131,1.499+.042*math.sin(a)+v,.009,.009,'head')
                      for v in (-.008,.008)],5,8)
        else:
            for j in range(4):
                loft([ring(0,-.151,1.216+j*.029+v,.006,.005,'spine') for v in (-.006,.006)],4,10)
    if name in ('Mousa','Babu','Prakash'):
        stole(-1,.059,1.005 if name=='Mousa' else 1.094,6 if name!='Prakash' else 5)
    if female:
        stole(1,.069,1.002,1 if name in ('Mousi','Rina') else 6)
        # Soft pleated neckline and gold piping.
        for h,slot in [(1.372,1),(1.403,4)]:
            loft([ring(0,0,h,.118,.098,'spine'),
                  ring(0,0,h+(.036 if slot==1 else .008),.101,.086,'spine')],slot,24)
    if name in ('Mousa','Saroj','Babu'):
        for side in [-1,1]:
            loft([ring(side*x,y,z,w,w*.72,'head') for x,y,z,w in [
                  (.001,-.105,1.583,.005),(.014,-.103,1.582,.007),
                  (.025,-.095,1.578,.006),(.034,-.088,1.573,.002)]],3,10)
    # Contrast collar, two woven hem bands and a placket
    for z,w,d,bone_name in [(1.39,.116,.088,"spine"),(.808,.175,.108,"hips"),(.832,.179,.113,"hips")]:
        loft([ring(0,.002,h,w,d,bone_name) for h in (z,z+.011)],4,24)
    loft([ring(0,y,z,.013,.008,"spine") for y,z in [(-.134,1.21),(-.141,1.26),(-.101,1.35),(-.073,1.39)]],4)
    if female:
        loft([ring(.047,.084,1.31,.015,.019,"head"), ring(.068,.10,1.43,.029,.031,"head"),
              ring(.061,.096,1.58,.039,.037,"head"),ring(.046,.076,1.704,.037,.032,"head")],3)
    for side, sign in (("L",-1),("R",1)):
        thigh, shin, foot = ("thigh_"+side,"shin_"+side,"foot_"+side)
        arm, forearm = ("arm_"+side,"forearm_"+side)
        x=sign*.112
        loft([
            ring(x,.009,.082,.044,.047,"shin_"+side), ring(x,.012,.22,.048,.054,shin),
            ring(x,.011,.382,.060,.063,shin), ring(x,-.018,.48,.063,.068,{shin:.45,thigh:.55}),
            ring(x,-.009,.56,.073,.077,thigh), ring(x,.001,.73,.086,.085,thigh),
            ring(sign*.095,.002,.879,.087,.085,{thigh:.8,"hips":.2}),
        ],1)
        loft([
            ring(x,.065,.050,.053,.040,foot),ring(x,-.026,.057,.063,.052,foot),
            ring(x,-.104,.049,.064,.040,foot),ring(x,-.177,.040,.045,.028,foot),
        ],3)
        loft([
            ring(sign*.282,-.022,1.009,.047,.047,forearm),
            ring(sign*.259,.003,1.112,.055,.059,{arm:.48,forearm:.52}),
            ring(sign*.235,.005,1.231,.065,.065,arm),ring(sign*.206,.006,1.343,.071,.076,arm),
            ring(sign*.171,.005,1.377,.064,.068,{"spine":.4,arm:.6}),
        ],0)
        loft([
            ring(sign*.286,-.043,.842,.024,.019,forearm),ring(sign*.287,-.049,.899,.034,.025,forearm),
            ring(sign*.285,-.041,.954,.032,.029,forearm),ring(sign*.283,-.027,1.024,.043,.044,forearm),
        ],2,14)
        loft([ring(sign*.282,-.024,z,.048,.048,forearm) for z in (1.012,1.028)],4)
        for i in range(4):
            dx=sign*(.265+i*.014)
            loft([ring(dx,-.05,.806+.007*abs(i-1),.006,.008,forearm),
                  ring(dx,-.045,.858,.008,.01,forearm)],2,8)

    geometry = bpy.data.meshes.new(name+" Skinned Surface")
    geometry.from_pydata(vertices, [], faces)
    geometry.update()
    model = bpy.data.objects.new(name+" Body", geometry)
    bpy.context.collection.objects.link(model)
    model.parent = rig
    for surface in materials:
        geometry.materials.append(surface)
    for polygon, slot in zip(geometry.polygons,face_materials):
        polygon.material_index = slot
        polygon.use_smooth = True
    uv = geometry.uv_layers.new(name="Surface UV")
    for polygon, coordinates in zip(geometry.polygons,face_uvs):
        for loop, coordinate in zip(polygon.loop_indices, coordinates):
            uv.data[loop].uv = coordinate
    groups = {joint.name:model.vertex_groups.new(name=joint.name) for joint in armature.bones}
    for index,influences in enumerate(weights):
        for joint,weight in influences.items():
            groups[joint].add([index],weight,'REPLACE')
    modifier = model.modifiers.new("Skin Deformation",'ARMATURE')
    modifier.object = rig
    rig.show_in_front = True
    return rig
