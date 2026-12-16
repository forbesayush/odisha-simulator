"""Consolidate the locked CC0 source models into a single Blender collection."""
from pathlib import Path
import bpy
from mathutils import Vector

def build_collection(output, root, export_object):
    directory = Path(__file__).resolve().parent
    library = root("Coastal scenery")
    for index, line in enumerate((directory / "kenney.lock").read_text().splitlines()):
        _, pack, name = line.split()
        path = directory / "cache" / (name + ".glb")
        if not path.exists():
            raise RuntimeError("Run bash art/fetch-scenery.sh before building scenery")
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(path), import_pack_images=True)
        imported = set(bpy.data.objects) - before
        bpy.context.view_layer.update()
        meshes = [obj for obj in imported if obj.type == 'MESH']
        if not meshes:
            raise RuntimeError("Missing geometry for " + name)
        # Preserve authored transforms, including separate sails and flag meshes.
        transforms = [(obj, obj.matrix_world.copy()) for obj in meshes]
        corners = [world @ Vector(v) for obj, world in transforms for v in obj.bound_box]
        low = Vector([min(v[i] for v in corners) for i in range(3)])
        high = Vector([max(v[i] for v in corners) for i in range(3)])
        center = (low + high) * .5
        center.z = low.z
        group = root("cc0_" + name)
        group.parent = library
        for component, (obj, world) in enumerate(transforms):
            obj.name = f"{name}_part_{component}"
            obj.parent = group
            world.translation -= center
            obj.matrix_world = world
        for obj in imported - set(meshes):
            bpy.data.objects.remove(obj, do_unlink=True)
        print(f"Scenery {pack}/{name} bounds {tuple(round(n, 3) for n in high-low)}")
        group.location = (index % 6 * 6, index // 6 * 6, 0)
    bpy.context.view_layer.update()
    export_object(library, output / "coastal-scenery.glb")
    library.location.y = 12
