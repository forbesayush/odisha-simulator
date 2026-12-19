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
hide = material("Fawn", (.56, .31, .14))
cream = material("Cream", (.69, .56, .41))
objects = {
    "mousa": create_human("Mousa", turmeric, indigo, skin, dark, brass, False),
    "mousi": create_human("Mousi", berry, indigo, skin, dark, brass, True),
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
