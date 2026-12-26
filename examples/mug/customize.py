"""Insert the Lagoon mug into a fresh ShotFlow Blender project."""
from pathlib import Path
import sys

scene = Path(sys.argv[1]) / "scene_builder.py"
source = scene.read_text(encoding="utf-8")
start = source.index("def build_beat_geometry(")
end = source.index("def setup_camera_rig(", start)
geometry = '''
def build_beat_geometry(beats, frame_scale):
    from math import cos, sin, tau

    glaze = make_material("Lagoon", (0.025, 0.42, 0.43, 1), roughness=0.18)
    cream = make_material("Ivory", (0.98, 0.83, 0.56, 1), roughness=0.25)
    # Revolve the foot, curved wall, rounded lip and inner wall together.
    profile = [(0.01, 0.02), (0.63, 0.02), (0.67, 0.09), (0.78, 0.13),
               (0.88, 0.24), (0.93, 0.45), (0.96, 1.72), (0.96, 1.81),
               (0.94, 1.85), (0.89, 1.85), (0.87, 1.81), (0.84, 0.45),
               (0.78, 0.28), (0.65, 0.2), (0.01, 0.2)]
    n = 96
    verts = [(r*cos(tau*i/n), r*sin(tau*i/n), z) for r, z in profile for i in range(n)]
    faces = []
    for j in range(len(profile)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1)%n
            faces.append((a, b, b+n, a+n))
    mesh = bpy.data.meshes.new("Stoneware")
    mesh.from_pydata(verts, [], faces)
    cup = bpy.data.objects.new("Cup", mesh)
    bpy.context.collection.objects.link(cup)
    mesh.materials.append(glaze)
    mesh.materials.append(cream)
    for face in mesh.polygons:
        face.use_smooth = True
        face.material_index = int(face.index // n >= 7 or face.index // n == 2)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.49, minor_radius=0.11,
        location=(1.04, 0, 1.02), rotation=(tau/4, 0, 0), major_segments=80, minor_segments=24)
    handle = bpy.context.object
    handle.data.materials.append(glaze)
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.88, depth=0.05, location=(0, 0, 1.62))
    bpy.context.object.data.materials.append(make_material("Coffee", (0.065, 0.018, 0.006, 1), roughness=0.14))
    bpy.ops.object.empty_add(location=(0.24, 0, 0.93))
    return [(bpy.context.object, *beat_frames(beats[0], frame_scale))]


'''
scene.write_text(source[:start] + geometry + source[end:], encoding="utf-8")
