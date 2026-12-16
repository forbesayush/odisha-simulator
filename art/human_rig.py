"""Construct a skinned, metre-scale human from smoothly lofted surfaces."""
import math

import bpy
from mathutils import Vector


def create_human(name, cloth, trousers, skin, hair, trim, female):
    materials = [cloth, trousers, skin, hair, trim]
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

    chest = .188 if female else .207
    loft([
        ring(0,0,.796,.17,.10,"hips"), ring(0,0,.88,.184,.124,"hips"),
        ring(0,0,.98,.155,.111,{"hips":.55,"spine":.45}),
        ring(0,-.006,1.12,.161,.111,"spine"), ring(0,-.008,1.255,chest,.132,"spine"),
        ring(0,.004,1.353,chest,.104,"spine"), ring(0,.01,1.408,.083,.069,"spine"),
    ],0,24)
    loft([
        ring(0,0,1.361,.056,.056,{"spine":.4,"head":.6}), ring(0,-.005,1.49,.058,.058,"head"),
        ring(0,-.028,1.507,.076,.069,"head"), ring(0,-.021,1.564,.101,.083,"head"),
        ring(0,-.012,1.647,.105,.091,"head"), ring(0,.006,1.735,.083,.075,"head"),
        ring(0,.01,1.771,.032,.035,"head"),
    ],2,24)
    loft([
        ring(0,.022,1.641,.110,.081,"head"), ring(0,.017,1.724,.105,.094,"head"),
        ring(0,.012,1.766,.075,.075,"head"), ring(0,.012,1.796,.024,.032,"head"),
    ],3,24)
    loft([
        ring(0,-.095,1.573,.015,.018,"head"),ring(0,-.103,1.595,.023,.027,"head"),
        ring(0,-.089,1.635,.017,.014,"head"),
    ],2,12)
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
        loft([ring(sign*.038,-.087,1.628,.017,.007,"head"),ring(sign*.038,-.092,1.638,.015,.007,"head"),
              ring(sign*.038,-.086,1.642,.010,.005,"head")],3,12)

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
