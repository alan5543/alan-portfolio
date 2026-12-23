"""Small modelling kit on top of bpy: materials, rounded slabs, lathes, decals, studio, render."""
import bpy, bmesh, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (a,)

def reset(samples=96, exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    if os.environ.get('GPU'):
        p.compute_device_type = 'METAL'; p.get_devices()
        for d in p.devices: d.use = (d.type == 'METAL')
        p.kernel_optimization_level = 'OFF'; p.metalrt = 'OFF'
        s.cycles.device = 'GPU'
    else:
        s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 8; s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.view_settings.exposure = exposure
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.image_settings.color_depth = '8'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    return s

def world(color='#ffffff', strength=.6):
    bg = bpy.context.scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = srgb(color); bg.inputs[1].default_value = strength

def mat(name, color='#ffffff', rough=.5, metal=0., coat=0., coat_rough=.05, trans=0., ior=1.45, emit=None, emit_s=0., sheen=0., sss=0., spec=.5, bump=None, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = coat_rough
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['IOR'].default_value = ior
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit); b.inputs['Emission Strength'].default_value = emit_s
    if bump:  # (scale, strength, detail)
        sc, st, det = bump
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det
        tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = .02
        nt.links.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def img_mat(name, path, rough=.5, emit=0., coat=0., spec=.5, use_alpha=True, coat_rough=.05, metal=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.interpolation = 'Cubic'; t.extension = 'EXTEND'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if use_alpha: nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coat_rough
    b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Metallic'].default_value = metal
    if emit:
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def empty(name='grp', loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e); e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]
    return e

K = 0.5522847
def rrect_pts(w, h, r):
    """8 bezier points (co, hl, hr) for a rounded rectangle, counter-clockwise."""
    x, y = w / 2, h / 2; k = r * K
    P = []
    def add(co, hl, hr): P.append((co, hl, hr))
    add((x - r, -y), (x - r - .01, -y), (x - r + k, -y)); add((x, -y + r), (x, -y + r - k), (x, -y + r + .01))
    add((x, y - r), (x, y - r - .01), (x, y - r + k)); add((x - r, y), (x - r + k, y), (x - r - .01, y))
    add((-x + r, y), (-x + r + .01, y), (-x + r - k, y)); add((-x, y - r), (-x, y - r + k), (-x, y - r - .01))
    add((-x, -y + r), (-x, -y + r + .01), (-x, -y + r - k)); add((-x + r, -y), (-x + r - k, -y), (-x + r + .01, -y))
    return P

def add_spline(cu, pts, off=(0, 0), closed=True):
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, (co, hl, hr) in zip(sp.bezier_points, pts):
        bp.handle_left_type = bp.handle_right_type = 'FREE'
        bp.co = (co[0] + off[0], co[1] + off[1], 0); bp.handle_left = (hl[0] + off[0], hl[1] + off[1], 0); bp.handle_right = (hr[0] + off[0], hr[1] + off[1], 0)
    sp.use_cyclic_u = closed
    return sp

def slab(name, w, h, d, r, bevel=.05, m=None, z=0., parent=None, holes=(), res=20, bres=5):
    """Rounded-rectangle slab sitting on z, thickness d. holes: list of (pts, (x,y))."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.resolution_u = res
    add_spline(cu, rrect_pts(w - 2 * bevel, h - 2 * bevel, max(r - bevel, .001)))
    for pts, off in holes: add_spline(cu, pts, off)
    cu.extrude = max(d / 2 - bevel, .0001); cu.bevel_depth = bevel; cu.bevel_resolution = bres
    o = bpy.data.objects.new(name, cu); link(o, parent); o.location.z = z + d / 2
    if m: cu.materials.append(m)
    return o

def circle_pts(r):
    k = r * K
    return [((r, 0), (r, -k), (r, k)), ((0, r), (k, r), (-k, r)), ((-r, 0), (-r, k), (-r, -k)), ((0, -r), (-k, -r), (k, -r))]

def disc(name, r, d, bevel=.05, m=None, z=0., loc=(0, 0), parent=None, res=48, bres=5, holes=()):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.resolution_u = res
    add_spline(cu, circle_pts(r - bevel))
    for pts, off in holes: add_spline(cu, pts, off)
    cu.extrude = max(d / 2 - bevel, .0001); cu.bevel_depth = bevel; cu.bevel_resolution = bres
    o = bpy.data.objects.new(name, cu); link(o, parent); o.location = (loc[0], loc[1], z + d / 2)
    if m: cu.materials.append(m)
    return o

def decal(name, w, h, m, z, loc=(0, 0), rot=0., parent=None):
    me = bpy.data.meshes.new(name); x, y = w / 2, h / 2
    me.from_pydata([(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); 
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    o = bpy.data.objects.new(name, me); link(o, parent); o.location = (loc[0], loc[1], z); o.rotation_euler.z = math.radians(rot)
    me.materials.append(m); return o

def lathe(name, profile, m=None, seg=128, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), sharp=40):
    """profile: [(radius, z), ...] bottom to top (outside), revolved round z."""
    V, F = [], []; n = len(profile)
    for s in range(seg):
        a = 2 * math.pi * s / seg
        for r, z in profile: V.append((r * math.cos(a), r * math.sin(a), z))
    for s in range(seg):
        t = (s + 1) % seg
        for i in range(n - 1): F.append((s * n + i, t * n + i, t * n + i + 1, s * n + i + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(sharp))
    o = bpy.data.objects.new(name, me); link(o, parent); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if m: me.materials.append(m)
    return o

def smooth_profile(pts, n=8):
    """Catmull-Rom through (r,z) points for a turned-wood look."""
    P = [Vector((p[0], p[1])) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n):
            t = j / n
            q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
            out.append((max(q.x, 0), q.y))
    out.append((pts[-1][0], pts[-1][1])); return out

def tube(name, pts, r, m=None, parent=None, res=24, closed=False, fill=True):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.resolution_u = res; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = fill
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, co in zip(sp.bezier_points, pts):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new(name, cu); link(o, parent)
    if m: cu.materials.append(m)
    return o

def area(name, loc, target=(0, 0, 0), size=(30, 30), energy=20000, color='#ffffff'):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = energy; l.color = srgb(color)[:3]
    o = bpy.data.objects.new(name, l); link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def ground(color='#2f5bff', catcher=True, rough=.9, size=400, z=0):
    me = bpy.data.meshes.new('ground'); s = size / 2
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new('ground', me); link(o); o.location.z = z
    me.materials.append(mat('ground', color, rough=rough, spec=.2)); o.is_shadow_catcher = catcher; return o

def camera(loc, target=(0, 0, 0), lens=50, ortho=None, up='Y'):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); link(o); o.location = loc
    if tuple(loc[:2]) == tuple(target[:2]): o.rotation_euler = (0, 0, 0)
    else: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', up).to_euler()
    c.lens = lens; c.sensor_width = 36; c.clip_end = 5000
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    bpy.context.scene.camera = o; return o

def render(path, w, h, samples=None, border=None):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    if samples: s.cycles.samples = samples
    if border:
        s.render.use_border = True; s.render.use_crop_to_border = True
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = border
    else: s.render.use_border = False
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
