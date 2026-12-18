"""Build editable Odisha game art and export GLB assets with Blender."""
import argparse
import math
import sys
from pathlib import Path

import bpy
sys.path.insert(0, str(Path(__file__).resolve().parent))
from human_rig import create_human
from scenery import build_collection
from sun_hall import sun_hall, applique
from gait import export_gaits
from roads import architecture
from fleet import fleet
from heritage import districts, wildlife


def material(name, color, roughness=0.78, metallic=0.0):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    return result


def piece(parent, name, location, scale, surface, shape="cube", rotation=(0, 0, 0)):
    if shape == "round":
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
    elif shape == "tube":
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1, depth=2)
    elif shape == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=1, depth=2)
    else:
        bpy.ops.mesh.primitive_cube_add(size=2)
    node = bpy.context.object
    node.name = name
    node.parent = parent
    node.location = location
    node.rotation_euler = rotation
    node.scale = scale
    node.data.materials.append(surface)
    if shape == "round":
        for polygon in node.data.polygons:
            polygon.use_smooth = True
    return node


def root(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


def motorbike():
    model = root("Coastal touring motorcycle")
    # Sculpted tank surrounds, touring windscreen, twin panniers and radiator.
    smoke=material("Tinted deflector",(.038,.072,.102),.17,.35)
    fuel=material("Petrol blue",(.017,.136,.216),.21,.26)
    piece(model,"Tank cover",(0,-.14,1.01),(.269,.394,.167),fuel,"round",(.115,0,0))
    piece(model,"Filler",(0,-.173,1.172),(.061,.061,.011),mirror,"tube")
    piece(model,"Wind deflector",(0,-.689,1.207),(.195,.033,.194),smoke,"round",(-.41,0,0))
    piece(model,"Radiator",(0,-.352,.627),(.188,.059,.161),dark,"cube",(-.225,0,0))
    for j in range(6):
        piece(model,"Louvre",(0,-.382-j*.007,.513+j*.042),(.16,.008,.007),mirror)
    for side in (-1,1):
        piece(model,"Shroud",(side*.199,-.26,.871),(.073,.281,.173),fuel,"round",(.35,0,0))
        piece(model,"Crash bar",(side*.27,-.256,.66),(.022,.023,.229),mirror,"tube",(-.45,0,0))
        piece(model,"Pannier",(side*.244,.589,.646),(.107,.216,.162),dark,"round")
        piece(model,"Lid",(side*.245,.592,.741),(.111,.227,.101),fuel,"round")
        piece(model,"Reflector",(side*.244,.801,.703),(.073,.019,.027),tail_light,"round")
        piece(model,"Auxiliary",(side*.184,-.744,.915),(.052,.044,.052),lamp,"round")
    piece(model, "Fuel tank", (0,-.12,.95), (.255,.43,.19), car_paint, "round", (.13,0,0))
    piece(model, "Tail cowl", (0,.60,.87), (.168,.34,.106), car_paint, "round")
    piece(model, "Split seat", (0,.37,1.01), (.192,.41,.074), dark, "round")
    piece(model, "Engine case", (0,.045,.55), (.207,.27,.205), mirror, "round")
    piece(model, "Engine cylinder", (0,-.11,.71), (.15,.16,.173), dark, "round")
    for height in (.63,.69,.75,.81):
        piece(model, "Cooling fin", (0,-.08,height), (.179,.158,.013), mirror, "round")
    for side in (-1,1):
        piece(model, "Fork", (.11*side,-.655,.61), (.030,.030,.324), mirror, "tube", (-.34,0,0))
        piece(model, "Frame", (.125*side,.145,.73), (.024,.029,.41), dark, "tube", (1.01,0,0))
        piece(model, "Passenger peg", (.21*side,.34,.48), (.088,.020,.026), mirror, "round")
        piece(model, "Grip", (.29*side,-.58,1.16), (.105,.031,.031), dark, "round")
    piece(model, "Handlebar", (0,-.55,1.16), (.36,.026,.028), mirror, "round")
    piece(model, "Headlamp housing", (0,-.75,1.00), (.151,.093,.129), dark, "round")
    piece(model, "Headlamp lens", (0,-.812,1.00), (.126,.033,.105), lamp, "round")
    piece(model, "Front fender", (0,-.73,.67), (.108,.286,.043), car_paint, "round")
    piece(model, "Tail light", (0,.92,.874), (.115,.041,.057), tail_light, "round")
    piece(model, "Exhaust", (.203,.46,.42), (.060,.064,.42), mirror, "tube", (math.pi/2,0,0))
    for side in (-1,1):
        piece(model,"Mirror stem",(side*.296,-.582,1.271),(.011,.011,.134),mirror,"tube",(0,side*.32,0))
        piece(model,"Mirror pod",(side*.335,-.583,1.399),(.082,.048,.053),dark,"round")
        piece(model,"Mirror glass",(side*.335,-.556,1.4),(.077,.031,.042),mirror,"round")
        piece(model,"Swing arm",(side*.121,.444,.401),(.024,.35,.031),dark,"cube",(-.18,0,0))
        piece(model,"Rear shock",(side*.143,.63,.619),(.034,.034,.257),mirror,"tube",(.33,0,0))
    piece(model,"Chain guard",(-.16,.412,.431),(.027,.362,.048),dark,"round")
    piece(model,"Rear fender",(0,.739,.68),(.111,.293,.062),dark,"round")
    piece(model,"Exhaust outlet",(.203,.879,.42),(.048,.048,.009),dark,"tube",(math.pi/2,0,0))
    # Joining static components avoids one WebGL draw for every bolt.
    bpy.ops.object.select_all(action='DESELECT')
    for obj in model.children:
        obj.select_set(True)
    bpy.context.view_layer.objects.active=model.children[0]
    bpy.ops.object.join()
    return model


def sign():
    board = root("Road Sign")
    piece(board, "Board", (0, 0, 2.9), (2.2, .065, .47), teal)
    for side in (-1, 1):
        piece(board, "Post", (side*1.8, .03, 1.4), (.063, .063, 1.4), brass, "tube")
        piece(board, "Face", (0, side*.071, 2.9), (2.04, .014, .36), dark)
    return board


def export_object(obj, path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    for child in obj.children_recursive:
        child.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True, export_animations=False)


parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, default=Path("art/generated"))
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
output = args.output.resolve()
output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
export_gaits(output)
material("Ivory eye", (.82,.74,.64))
material("Vermilion dot", (.52,.016,.007))
dark = material("Charcoal", (.045, .036, .031))
skin = material("Warm skin", (.49, .24, .13))
teal = material("Coastal teal", (.045, .32, .30), .36, .2)
brass = material("Warm brass", (.71, .46, .18), .32, .37)
turmeric = material("Turmeric cotton", (.79, .35, .10))
berry = material("Berry cotton", (.49, .13, .34))
indigo = material("Indigo trousers", (.047, .077, .113))
tail_light = material("Red light cover", (.58, .029, .015), .24)
mirror = material("Mirror steel", (.52, .58, .62), .22, .78)
car_paint = material("Touring clearcoat", (.42,.055,.028), .27, .48)
car_paint.node_tree.nodes.get("Principled BSDF").inputs["Coat Weight"].default_value=.57
window_glass = material("Smoked glass", (.047,.088,.089), .16, .32)
lamp = material("Headlight glass", (.83,.92,1), .20, .12)
hide = material("Fawn", (.56, .31, .14))
cream = material("Cream", (.69, .56, .41))
objects = {
    "mousa": create_human("Mousa", turmeric, indigo, skin, dark, brass, False),
    "mousi": create_human("Mousi", berry, indigo, skin, dark, brass, True),
    "motorbike": motorbike(),
    "wayfinding-sign": sign(),
    "sun-hall": sun_hall(material),
    "pipili-red": applique(material, False),
    "pipili-teal": applique(material, True),
}
cast = [
    ("babu", "Babu", (.52,.32,.095), False),
    ("mili", "Mili", (.52,.11,.29), True),
    ("saroj", "Saroj", (.06,.22,.29), False),
    ("rina", "Rina", (.26,.14,.43), True),
    ("lata", "Lata", (.13,.30,.13), True),
    ("prakash", "Prakash", (.07,.16,.29), False),
]
for key, name, color, female in cast:
    shirt = material(name + " cotton", color)
    objects[key] = create_human(name, shirt, indigo, skin, dark, brass, female)
objects.update(districts(root,material))
objects.update(wildlife(root,material))
objects.update(fleet(root,piece,material))
objects["officer"]=create_human("Officer",material("Crossing uniform",(.9,.885,.79)),indigo,skin,dark,brass,False)
objects.update(architecture(material))
for index, (key, obj) in enumerate(objects.items()):
    export_object(obj, output / f"{key}.glb")
    if key in ("mukteswar","lingaraj","rajarani"):
        obj.location=(("mukteswar","lingaraj","rajarani").index(key)*22,30,0)
    elif key == "sun-hall":
        obj.location = (0, -22, 0)
    elif key in ("provisions", "homestead", "workshop", "tiled-roof"):
        obj.location = (index*12, -15, 0)
    else:
        obj.location.x = index * 6
build_collection(output, root, export_object)
bpy.ops.wm.save_as_mainfile(filepath=str(output / "odisha-asset-library.blend"))
