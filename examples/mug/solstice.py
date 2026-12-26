def build_studio_stage(scene):
    """A sunlit arch, lacquered plinth and a wheel-thrown coffee set."""
    from math import sin, cos, tau, pi
    import random

    def mat(name, rgb, rough=.28, metal=0, glow=0):
        return make_material(name, (*rgb, 1), roughness=rough, metallic=metal, emission=glow)

    clay = mat("Persimmon", (.86, .095, .023), .19)
    milk = mat("Porcelain", (.98, .77, .51), .24)
    gold = mat("Gilt", (1, .58, .19), .2, .83)
    blue = mat("Petrol", (.009, .12, .16), .38)
    wall = mat("Mineral", (.018, .27, .33), .72)
    sky = mat("Apricot", (1, .36, .13), .9, glow=.8)
    sun = mat("Sun", (1, .68, .31), glow=3)
    espresso = mat("Crema", (.135, .034, .009), .32)
    foam = mat("Microfoam", (1, .87, .65), .45)
    scene.world = bpy.data.worlds.new("Sunrise")
    scene.world.color = (.28, .22, .19)
    scene.view_settings.look = 'AgX - Medium High Contrast'

    def mesh(name, vertices, faces, material):
        data = bpy.data.meshes.new(name)
        data.from_pydata(vertices, [], faces)
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        data.materials.append(material)
        return obj

    def turn(name, rings, material, ribs=0):
        n = 384 if ribs else 144
        vertices, faces = [], []
        for j, (radius, z, *depth) in enumerate(rings):
            for i in range(n):
                t = tau*i/n
                r = radius + (depth[0]*(.5+.5*cos(ribs*t))**.52 if depth else 0)
                vertices.append((r*cos(t), r*sin(t), z))
                if j:
                    a, b = (j-1)*n+i, (j-1)*n+(i+1)%n
                    faces.append((a,b,b+n,a+n))
        obj = mesh(name, vertices, faces, material)
        for face in obj.data.polygons:
            face.use_smooth = True
        return obj

    def line(name, pts, radius, material):
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = radius
        curve.bevel_resolution = 5
        spline = curve.splines.new('POLY')
        spline.points.add(len(pts)-1)
        for pt, xyz in zip(spline.points, pts):
            pt.co = (*xyz[:3], 1)
            if len(xyz)>3:
                pt.radius = xyz[3]
        obj = bpy.data.objects.new(name, curve)
        bpy.context.collection.objects.link(obj)
        curve.materials.append(material)
        return obj

    def ring(r,z,w,m):
        line("Pinstripe", [(r*cos(i*tau/180), r*sin(i*tau/180), z) for i in range(181)], w, m)

    turn("Plinth", [(2.72,-3),(2.72,-.14),(2.7,-.08),(2.65,-.05),(0,-.05)],blue)
    ring(2.72,-.18,.018,gold)
    turn("Saucer", [(.01,-.05),(1.03,-.05),(1.3,.005),(1.72,.15),(1.77,.21),
                    (1.77,.245),(1.73,.265),(1.64,.245),(1.3,.13),(1,.08),(.01,.08)],milk)
    ring(1.755,.26,.012,gold)
    ring(1.61,.237,.018,clay)
    turn("Foot", [(.55,.08),(.61,.08),(.63,.16),(.56,.2)],clay)
    turn("Fluted bowl", [(.5,.15),(.64,.17,.01),(.76,.24,.034),(.87,.37,.052),
         (.94,.55,.062),(.98,.8,.066),(1.005,1.13,.055),(1.031,1.24,.024),
         (1.053,1.27), (1.052,1.34),(1.038,1.37),(.99,1.38)],clay,40)
    turn("Inside", [(1.025,1.38),(.99,1.38),(.965,1.35),(.945,1.18),(.8,.4),(.01,.26)],milk)
    ring(1.031,1.373,.012,gold)
    ring(1.052,1.283,.009,gold)
    ring(.625,.136,.012,gold)
    line("Loop", [(1.245+.453*cos(a),0,.81+.407*sin(a)) for a in
                  [-2.22+4.23*i/100 for i in range(101)]], .098, clay)
    turn("Espresso", [(.964,1.224),(.95,1.214),(.01,1.214)],espresso)
    caramel = mat("Caramel",(.39,.145,.035),.4)
    turn("Crema",[(.95,1.23),(.92,1.218),(.83,1.216)],caramel)
    # A nested stack of curved leaves, pulled through the centre with a fine stem.
    for j in range(9):
        z = 1.217 + j*.00025
        y = -.53+j*.119
        width = .63*(1-(j/10)**1.45)
        for side in (-1,1):
            verts = []
            for i in range(65):
                u = i/64
                x = side*width*sin(u*pi*.61)
                mid = y + (.56-.043*j)*u*u - .085*sin(u*pi)
                thick = (.034+.021*(1-j/9))*(sin(pi*u)**.55 + .32*(1-u))
                verts.extend([(x,mid-thick,z),(x,mid+thick,z)])
            mesh("Fern",verts,[(i,i+1,i+3,i+2) for i in range(0,128,2)],foam)
    mesh("Stem", [(-.003,-.72,1.22),(.003,-.72,1.22),(.033,.53,1.22),(-.033,.53,1.22)], [(0,1,2,3)], foam)
    rng = random.Random(21)
    for i in range(90):
        a, r = rng.random()*tau, rng.uniform(.835,.936)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rng.uniform(.002,.013),
            location=(r*cos(a),r*sin(a),1.217))
        bpy.context.object.data.materials.append(espresso if i%3 else foam)

    # Real aperture in a wall, with a glowing disk well behind it for parallax.
    def box(x,y,z,w,d,h,m):
        bpy.ops.mesh.primitive_cube_add(location=(x,y,z))
        obj = bpy.context.object
        obj.scale = (w/2,d/2,h/2)
        obj.data.materials.append(m)
        return obj

    box(0,0,-1.4,60,60,.2,sky)
    box(0,10,4,60,.1,20,sky)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.48,location=(-1.18,9,1.46))
    bpy.context.object.data.materials.append(sun)
    for x in [-12.85,11.15]:
        box(x,4,2,18,.4,14,wall)
    arc = [(-.85+3*cos(i*pi/96),4,1+3*sin(i*pi/96)) for i in range(97)]
    arch = mesh("Arch", [v for x,y,z in arc for v in [(x,y,z),(x,y,10)]],
                [(i,i+1,i+3,i+2) for i in range(0,192,2)],wall)
    arch.modifiers.new("Depth",'SOLIDIFY').thickness=.4
    line("Arch trim", [(-.85+3.08*cos(i*pi/96),3.78,1+3.08*sin(i*pi/96))
                       for i in range(97)],.022,gold)
    for x in (-3.93, 2.23):
        line("Trim", [(x,3.78,-1.3),(x,3.78,1)], .022, gold)
    from mathutils import Vector
    for pos, power, size, color in [
        ((-4,-3,6),770,3.1,(1,.82,.65)), ((3,-4,2),255,3,(.62,.85,1)),
        ((1.5,3,4),960,2,(1,.64,.34))]:
        bpy.ops.object.light_add(type='AREA', location=pos)
        light = bpy.context.object
        light.data.energy, light.data.size, light.data.color = power,size,color
        light.rotation_euler = (Vector((0,0,.6))-light.location).to_track_quat('-Z','Y').to_euler()


def build_beat_geometry(beats, frame_scale):
    return [beat_frames(beat, frame_scale) for beat in beats]


def setup_camera_rig(scene, markers):
    from math import sin, cos, radians
    from mathutils import Vector
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.data.lens = 57
    cam.data.dof.use_dof = True
    cam.data.dof.aperture_fstop = 1.6
    for index,(first,last) in enumerate(markers):
        for frame in range(first,last+1):
            p = (frame-first)/(last-first)
            if index == 0:
                angle, height, radius = -30+44*p, 1.64+.33*p, 3.6+.58*p
                target = (.34+.28*p, -.54, .76+.14*p)
            elif index == 1:
                angle, height, radius = -54+63*p, 6.5+2.45*p, .55+.85*p
                target = (.04,0,1.2)
            else:
                angle, height, radius = 19-34*p, 3.85-2.12*p, 6.24+1.46*p
                target = (.12,0,.78)
            a = radians(angle)
            cam.location = (radius*sin(a),-radius*cos(a),height)
            view = Vector(target)-cam.location
            cam.rotation_euler = view.to_track_quat('-Z','Y').to_euler()
            cam.data.dof.focus_distance = view.length
            cam.keyframe_insert(data_path="location", frame=frame)
            cam.keyframe_insert(data_path="rotation_euler", frame=frame)
            cam.data.dof.keyframe_insert(data_path="focus_distance", frame=frame)
