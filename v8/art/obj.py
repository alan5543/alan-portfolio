"""The trial's two objects, in centimetres: a laptop and a phone, each seen from its edge and then turned to face you."""
import bpy, math, sys, os
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
T = os.path.dirname(os.path.abspath(__file__)) + '/tex/'

def ease(x): x = max(0., min(1., x)); return x * x * x * (x * (6 * x - 15) + 10)
def glow(name, path, e=1.0):
    """a lit display: the picture as light, under a very thin gloss"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.interpolation = 'Cubic'; t.extension = 'EXTEND'
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = .12; b.inputs['Specular IOR Level'].default_value = .07
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = e
    return m

def laptop():
    W, D, B, L = 31.2, 22.1, 1.02, .46
    alu = mat('alu', '#3a3b3e', rough=.42, metal=.9); edge = mat('edge', '#2a2b2d', rough=.35, metal=.9); well = mat('well', '#0c0c0d', rough=.7); key = mat('key', '#141415', rough=.55); pad = mat('pad', '#38393c', rough=.3, metal=.8); glass = mat('glass', '#010101', rough=.1, spec=.1); foot = mat('foot', '#080808', rough=.9)
    g = empty('laptop')
    slab('base', W, D, B, 1.15, .16, alu, z=.12, parent=g, bres=6)
    for x in (-12.6, 12.6):
        for y in (-8.6, 8.6): disc('foot', .9, .14, .04, foot, z=0, loc=(x, y), parent=g)
    slab('scoop', 5.2, .5, .12, .24, .05, well, z=B + .03, parent=g).location.y = -D / 2 + .26
    slab('well', 27.9, 10.9, .02, .5, .008, well, z=B + .115, parent=g).location.y = 3.6
    rows = [(.86, [1.] * 14), (1.62, [1.] * 13 + [1.55]), (1.62, [1.55] + [1.] * 13), (1.62, [1.85] + [1.] * 11 + [1.75]), (1.62, [2.4] + [1.] * 10 + [2.3]), (1.62, [1., 1., 1., 1.25, 5.6, 1.25, 1., 1., 1., 1.])]
    y = 3.6 + 10.9 / 2 - .22
    for h, ws in rows:
        gap = .23; k = (27.5 - gap * (len(ws) - 1)) / sum(ws); x = -27.5 / 2
        for w in ws:
            o = slab('key', w * k, h, .13, .2, .045, key, z=B + .125, parent=g, res=4, bres=2); o.location.x = x + w * k / 2; o.location.y = y - h / 2; x += w * k + gap
        y -= h + .2
    slab('pad', 13.2, 7.9, .02, .5, .008, pad, z=B + .118, parent=g).location.y = -6.35
    hinge = empty('hinge', (0, D / 2 - .35, B + .12)); hinge.parent = g
    slab('bar', 26.5, .7, .5, .22, .1, edge, z=-.28, parent=hinge)
    lid = empty('lid'); lid.parent = hinge
    s = slab('back', W, D, L, 1.15, .13, alu, z=.03, parent=lid, bres=6); s.location.y = -D / 2 + .35
    f = slab('face', W - .34, D - .34, .03, 1.0, .01, glass, z=.005, parent=lid); f.location.y = -D / 2 + .35
    scr = decal('scr', 29.9, 29.9 / 1.6, glow('atlas', T + 'atlas.png', 1.0), 0, parent=lid); scr.location = (0, -D / 2 + .35 + .28, .002); scr.rotation_euler = (math.pi, 0, 0); scr.scale.y = 1
    # the lid's inner face looks down when shut: turning it 180 degrees about x puts the picture upright once open
    return g, lid

def phone():
    W, H, D = 7.16, 15.0, .82
    rim = mat('rim', '#4b4b4d', rough=.3, metal=.95); face = mat('face', '#010101', rough=.06, spec=.12); btn = mat('btn', '#3c3c3e', rough=.3, metal=.95); isle = mat('isle', '#000000', rough=.3, spec=.02)
    g = empty('phone')
    slab('body', W, H, D, 1.12, .2, rim, z=-D / 2, parent=g, bres=8); slab('front', W - .16, H - .16, .06, 1.04, .02, face, z=D / 2 - .03, parent=g, bres=4)
    m = glow('stamplx', T + 'stamplx.png', 1.0); w, h, r = W - .5, H - .5, .9
    me = bpy.data.meshes.new('scr'); P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(17): a = math.radians(a0 + 90 * i / 16); P.append((cx + r * math.cos(a), cy + r * math.sin(a), 0))
    me.from_pydata(P, [], [list(range(len(P)))]); uv = me.uv_layers.new()
    for l in me.loops: c = P[l.vertex_index]; uv.data[l.index].uv = (c[0] / w + .5, c[1] / h + .5)
    me.materials.append(m); o = bpy.data.objects.new('scr', me); link(o, g); o.location.z = D / 2 + .034
    i = slab('isle', 2.0, .58, .02, .28, .005, isle, z=D / 2 + .036, parent=g); i.location.y = h / 2 - .62
    for y, l in ((3.4, 1.0), (1.7, 1.0), (5.2, .5)): b = slab('b', .1, l, .3, .04, .03, btn, z=-.15, parent=g); b.location.x = -W / 2 - .02; b.location.y = y
    b = slab('b', .1, 1.7, .3, .04, .03, btn, z=-.15, parent=g); b.location.x = W / 2 + .02; b.location.y = 2.6
    return g

def studio(floor=True):
    world('#ffffff', .95)
    def area(loc, to, sx, sy, p, name='a'):
        l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = p; o = bpy.data.objects.new(name, l); link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
    area((-46, -18, 58), (0, 0, 4), 46, 46, 26000); area((52, 10, 34), (0, 0, 6), 14, 60, 9000)
    if floor:
        me = bpy.data.meshes.new('floor'); me.from_pydata([(-400, -400, 0), (400, -400, 0), (400, 400, 0), (-400, 400, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('floor', me); link(o); me.materials.append(mat('floor', '#ffffff', rough=1., spec=0.)); o.is_shadow_catcher = True

def camera(lens=85):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_width = 36; c.clip_end = 2000; o = bpy.data.objects.new('c', c); link(o); bpy.context.scene.camera = o; return o
def aim(cam, target, dist, elev, yaw=0., shift=(0, 0)):
    e, y = math.radians(elev), math.radians(yaw); t = Vector(target); d = Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e))); cam.location = t + d * dist; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cam.data.shift_x, cam.data.shift_y = shift

def pose_laptop(t, lid, cam):
    a = ease((t - .04) / .96); lid.rotation_euler.x = -math.radians(108 * a)
    k = ease(t); aim(cam, (0, 0, .72 + 8.4 * k), 150 - 20 * k, 0 + 12 * k, 0 - 14 * k)
def pose_phone(t, g, cam):
    k = ease(t); A = Matrix(((0, 1, 0), (-1, 0, 0), (0, 0, 1))).transposed().to_quaternion()  # lying flat, its long side across the picture
    A = Quaternion((0, 0, 1), -math.pi / 2); B = Quaternion((0, 0, 1), math.radians(20)) @ Quaternion((1, 0, 0), math.radians(90 - 6))
    if A.dot(B) < 0: B.negate()
    g.rotation_mode = 'QUATERNION'; q = A.slerp(B, k); g.rotation_quaternion = q; low = min((q @ Vector((x * 3.6, y * 7.5, z * .43))).z for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)); g.location = (0, 0, -low + 1.25 * k)
    aim(cam, (0, 0, .43 + 8.0 * k), 92 - 10 * k, 0 + 7 * k, 0)
