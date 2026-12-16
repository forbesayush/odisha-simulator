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


def motorbike():
    model = root("Coastal Motorbike")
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
    return model


def touring_car():
    vehicle = root("Odisha Touring Car")

    def panels(name, sections, surface):
        coords, faces = [], []
        for y, lower, upper, width in sections:
            height = upper-lower
            for across, rise in [(-.74,0),(-.99,.24),(-1,.54),(-.85,.84),(-.52,1),
                                 (.52,1),(.85,.84),(1,.54),(.99,.24),(.74,0)]:
                coords.append((across*width,y,lower+rise*height))
        perimeter=10
        faces.append(tuple(range(perimeter-1,-1,-1)))
        for level in range(len(sections)-1):
            first=level*perimeter
            for n in range(perimeter):
                j=(n+1)%perimeter
                faces.append((first+n,first+j,first+perimeter+j,first+perimeter+n))
        start=(len(sections)-1)*perimeter
        faces.append(tuple(range(start,start+perimeter)))
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(coords,[],faces)
        mesh.update()
        shell=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(shell)
        shell.parent=vehicle
        mesh.materials.append(surface)
        for face in mesh.polygons:
            face.use_smooth=True
        bevel=shell.modifiers.new("Rounded body edges",'BEVEL')
        bevel.width=.032
        bevel.segments=3

    panels("Metallic body",[
        (-2.18,.39,.68,.75),(-2.01,.31,.78,.91),(-1.63,.30,.90,.95),
        (-.93,.27,.93,.93),(.57,.29,.91,.92),(1.66,.32,.87,.95),(2.12,.36,.80,.86),(2.23,.42,.71,.73),
    ], car_paint)
    panels("Acoustic glazing",[
        (-1.04,.79,.91,.79),(-.58,.83,1.40,.79),(-.25,.83,1.52,.78),
        (.56,.81,1.49,.77),(1.04,.78,.92,.77),
    ], window_glass)
    panels("Roof", [(-.61,1.35,1.42,.60),(-.27,1.43,1.55,.70),
        (.45,1.42,1.53,.69),(.64,1.33,1.41,.59)],car_paint)
    for side in (-1,1):
        for y in (-1.31,1.31):
            piece(vehicle,"Wheel arch", (side*.84,y,.61),(.17,.49,.085),car_paint,"round")
        piece(vehicle,"Headlight lens", (side*.61,-2.158,.64),(.225,.061,.084),lamp,"round")
        piece(vehicle,"Tail light lens", (side*.63,2.157,.66),(.22,.055,.071),tail_light,"round")
        piece(vehicle,"Door mirror", (side*.95,-.51,1.04),(.135,.12,.063),car_paint,"round")
        piece(vehicle,"Door handle", (side*.908,.18,.835),(.022,.088,.02),mirror,"round")
    piece(vehicle,"Lower grille",(0,-2.206,.537),(.43,.041,.103),dark,"round")
    piece(vehicle,"Rear bumper trim",(0,2.19,.48),(.67,.055,.068),dark,"round")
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
    "scooty": scooty(),
    "motorbike": motorbike(),
    "touring-car": touring_car(),
    "cow": quadruped("Cow", cream, 1.18, True),
    "deer": quadruped("Spotted Deer", hide, 1.04, True),
    "dog": quadruped("Village Dog", hide, .58),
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
objects.update(architecture(material))
for index, (key, obj) in enumerate(objects.items()):
    export_object(obj, output / f"{key}.glb")
    if key == "sun-hall":
        obj.location = (0, -22, 0)
    elif key in ("provisions", "homestead", "workshop", "tiled-roof"):
        obj.location = (index*12, -15, 0)
    else:
        obj.location.x = index * 6
build_collection(output, root, export_object)
bpy.ops.wm.save_as_mainfile(filepath=str(output / "odisha-asset-library.blend"))
