"""Build editable Odisha game art and export GLB assets with Blender."""
import argparse
import math
import sys
from pathlib import Path

import bpy
sys.path.insert(0, str(Path(__file__).resolve().parent))
from human_rig import create_human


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


def scooty():
    vehicle = root("Odisha Scooty")
    piece(vehicle, "Step-through deck", (0, 0, .39), (.28, .76, .095), teal, "round")
    piece(vehicle, "Rear cowling", (0, .48, .59), (.35, .47, .28), teal, "round")
    piece(vehicle, "Seat", (0, .27, .87), (.25, .48, .092), dark, "round")
    piece(vehicle, "Front fairing", (0, -.53, .84), (.28, .147, .34), teal, "round", (.20, 0, 0))
    piece(vehicle, "Headlamp", (0, -.67, 1.05), (.13, .08, .076), brass, "round")
    piece(vehicle, "Tail lamp", (0, .899, .683), (.145, .039, .038), tail_light, "round")
    piece(vehicle, "Handlebar", (0, -.56, 1.22), (.37, .035, .036), dark)
    for side in (-1, 1):
        piece(vehicle, "Mirror stalk", (side*.316, -.55, 1.315), (.014, .014, .11), brass, "tube", (0, side*.36, 0))
        piece(vehicle, "Mirror glass", (side*.36, -.54, 1.418), (.078, .025, .039), mirror, "round")
    for y in (-.70, .70):
        for name, surface, dims in (("Tire", dark, (.25, .25, .068)), ("Hub", brass, (.115, .115, .079))):
            piece(vehicle, name, (0, y, .255), dims, surface, "tube", (0, math.pi/2, 0))
    return vehicle


def quadruped(name, coat, stature, horns=False):
    animal = root(name)
    piece(animal, "Body", (0, 0, .84*stature), (.31, .63, .31*stature), coat, "round")
    piece(animal, "Neck", (0, -.43, 1.06*stature), (.15, .21, .25*stature), coat, "round")
    piece(animal, "Head", (0, -.62, 1.18*stature), (.16, .25, .15*stature), coat, "round")
    piece(animal, "Tail", (0, .64, .84*stature), (.055, .07, .24), coat, "round", (.51, 0, 0))
    for side in (-1, 1):
        for y in (-.36, .36):
            piece(animal, "Leg", (.19*side, y, .39*stature), (.073, .079, .38*stature), coat, "round")
            piece(animal, "Hoof", (.19*side, y, .068), (.075, .084, .067), dark, "round")
        piece(animal, "Ear", (.16*side, -.57, 1.30*stature), (.125, .051, .045), coat, "round")
        piece(animal, "Eye", (.117*side, -.748, 1.20*stature), (.024, .024, .024), dark, "round")
        if horns:
            piece(animal, "Horn", (.11*side, -.55, 1.42*stature), (.049, .049, .17), brass, "cone", (0, .22*side, 0))
    return animal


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
dark = material("Charcoal", (.045, .036, .031))
skin = material("Warm skin", (.49, .24, .13))
teal = material("Coastal teal", (.045, .32, .30), .36, .2)
brass = material("Warm brass", (.71, .46, .18), .32, .37)
turmeric = material("Turmeric cotton", (.79, .35, .10))
berry = material("Berry cotton", (.49, .13, .34))
indigo = material("Indigo trousers", (.047, .077, .113))
tail_light = material("Red light cover", (.58, .029, .015), .24)
mirror = material("Mirror steel", (.52, .58, .62), .22, .78)
hide = material("Fawn", (.56, .31, .14))
cream = material("Cream", (.69, .56, .41))
objects = {
    "mousa": create_human("Mousa", turmeric, indigo, skin, dark, brass, False),
    "mousi": create_human("Mousi", berry, indigo, skin, dark, brass, True),
    "scooty": scooty(),
    "cow": quadruped("Cow", cream, 1.18, True),
    "deer": quadruped("Spotted Deer", hide, 1.04, True),
    "dog": quadruped("Village Dog", hide, .58),
    "wayfinding-sign": sign(),
}
for index, (key, obj) in enumerate(objects.items()):
    export_object(obj, output / f"{key}.glb")
    obj.location.x = index * 3.2
bpy.ops.wm.save_as_mainfile(filepath=str(output / "odisha-asset-library.blend"))
