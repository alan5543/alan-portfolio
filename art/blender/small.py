"""The objects of the "Smaller things" section.

python small.py <out dir> <names> <scale> <samples>
"""
import sys, time
from objects import *
from light import rig
def bent(name, w, h, m, f, seg=60, parent=None):
    """A sheet of paper, w x h, lifted by f(u, v) -> z with u, v in -1..1."""
    vs, fs = [], []; nx, ny = seg // 3, seg
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx * 2 - 1, j / ny * 2 - 1; vs.append((u * w / 2, v * h / 2, f(u, v)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: co = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (co.x / w + .5, co.y / h + .5)
    o = bpy.data.objects.new(name, me); link(o, parent); me.materials.append(m); return o
def clapper():
    g = empty('clapper'); blk = mat('slate', '#1c1f25', rough=.55, coat=.15); wh = mat('strip', '#fbfaf6', rough=.5); st = mat('steel', '#c9ced6', rough=.25, metal=1)
    slab('body', 17.4, 11.6, .7, .3, .08, blk, parent=g).location.y = -2.4
    decal('txt', 17, 11, img_mat('slate', T + 'slate.png', rough=.5), .712, (0, -2.4), parent=g)
    def bar(y, rot, z, mir):
        b = empty('bar'); b.parent = g; b.location = (-8.2, y, z); b.rotation_euler.z = math.radians(rot)
        s = slab('bar', 17.4, 1.9, .62, .12, .06, blk, parent=b); s.location.x = 8.2
        for i in range(6):
            x = -.1 + i * 2.95; k = .8 * mir; pts = [(x - k, -.88), (x + 1.45 - k, -.88), (x + 1.45 + k, .88), (x + k, .88)]
            pts = [(max(-.42, min(16.82, px)), py) for px, py in pts]
            p = poly_curve('wh', [pts], .004, .0, wh, b, z=.628)
    bar(4.5, 0, .02, 1); bar(6.5, 13, .06, -1)
    for y in (4.5, 5.6): disc('scr', .34, .2, .05, st, z=.66, loc=(-7.75, y), parent=g)
    return g
def boarding():
    g = empty('pass'); m = img_mat('pass', T + 'pass.png', rough=.55, spec=.3)
    bent('pass', 8.4, 18.6, m, lambda u, v: .12 + .9 * max(0, v - .25) ** 2 + .35 * max(0, -v - .55) ** 2, parent=g); return g
def receipt():
    g = empty('receipt'); m = img_mat('rec', T + 'rec.png', rough=.7, spec=.2)
    bent('rec', 7.6, 19.4, m, lambda u, v: .06 + 2.0 * max(0, v - .62) ** 1.7 + 3.4 * max(0, -v - .5) ** 1.8 + .1 * (1 - u * u) * (1 + math.sin(v * 5)), parent=g); return g
def pencils():
    g = empty('pencils'); wood = mat('pwood', '#e4b982', rough=.6); lead = mat('lead', '#2a2c33', rough=.35); fer = mat('fer', '#cfd3da', rough=.24, metal=1); er = mat('er', '#f08a8f', rough=.75)
    for x, L, col, tex, y in ((-1.75, 18.6, '#d92f23', 'pena', 0), (0, 15.4, '#1c1f25', 'penb', -1.6), (1.75, 17.4, '#ffc21f', 'penc', -.6)):
        p = empty('pen'); p.parent = g; p.location = (x, y, .56); p.rotation_euler = (math.radians(-90), 0, 0)
        c = mat('pc' + tex, col, rough=.28, coat=.7, coat_rough=.1); r = .6; b = L - 3.1
        def ring(rad, z, hexa): return [(rad * math.cos(math.radians(60 * i + 30)), rad * math.sin(math.radians(60 * i + 30)), z) for i in range(6)]
        me = bpy.data.meshes.new('hex'); vs = ring(r, -L / 2 + 1.2, 1) + ring(r, -L / 2 + b, 1); fs = [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [tuple(range(5, -1, -1)), tuple(range(6, 12))]
        me.from_pydata(vs, [], fs); me.materials.append(c); o = bpy.data.objects.new('hex', me); link(o, p); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .07; bv.segments = 4
        top = -L / 2 + b
        lathe('cone', [(r * .93, top - .02), (.17, top + 1.55)], wood, 48, p); lathe('tip', [(.175, top + 1.53), (.03, top + 2.0), (0, top + 2.02)], lead, 32, p)
        lathe('fer', [(.6, -L / 2 + .55), (.62, -L / 2 + .6), (.58, -L / 2 + .75), (.62, -L / 2 + .9), (.58, -L / 2 + 1.05), (.62, -L / 2 + 1.2), (.6, -L / 2 + 1.3)], fer, 48, p)
        lathe('er', smooth_profile([(0, -L / 2 - .1), (.35, -L / 2 - .08), (.54, -L / 2 + .1), (.56, -L / 2 + .6)], 5), er, 48, p)
        d = decal('t', 9.0, .44, img_mat(tex, T + tex + '.png', rough=.4), .56 + .53, (x + .02, y - .2), 90, parent=g)
    return g
def fork():
    g = empty('fork'); st = mat('fst', '#d5d9e0', rough=.16, metal=1); tag = mat('tagm', '#fff3c9', rough=.7); s = mat('string', '#e0401f', rough=.8)
    f = empty('ff'); f.parent = g; f.location.z = .55
    pts = [(-1.25, 9.6, 0), (-1.25, 4.0, 0), (-1.25, .6, 0), (-.95, -.9, 0), (0, -1.6, 0), (.95, -.9, 0), (1.25, .6, 0), (1.25, 4.0, 0), (1.25, 9.6, 0)]
    tube('u', pts, .46, st, parent=f, res=30)
    tube('stem', [(0, -1.5, 0), (0, -4, 0), (0, -7.4, 0)], .36, st, parent=f); lathe('ball', smooth_profile([(0, -.75), (.5, -.55), (.74, 0), (.5, .55), (0, .75)], 8), st, 64, f, (0, -7.9, 0), (90, 0, 0))
    tube('str', [(0, -2.6, .5), (.9, -3.0, .35), (1.9, -3.6, -.3), (2.9, -4.4, -.38)], .07, s, parent=f); tube('str2', [(-.4, -2.5, 0), (0, -2.55, .44), (.4, -2.6, 0)], .07, s, parent=f)
    t = empty('tg'); t.parent = g; t.location = (4.0, -5.4, .06); t.rotation_euler.z = math.radians(-24)
    slab('tag', 4.4, 2.5, .07, .24, .02, tag, parent=t); decal('tagt', 4.2, 2.38, img_mat('ptag', T + 'ptag.png', rough=.7), .076, (.12, 0), parent=t); disc('eye', .2, .03, .01, s, z=.07, loc=(-1.85, .8), parent=t)
    return g
def sky(lo='#2c3446', hi='#ffffff', st=1.0):
    nt = bpy.context.scene.world.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = srgb(lo); cr.color_ramp.elements[0].position = .12; cr.color_ramp.elements[1].color = srgb(hi); cr.color_ramp.elements[1].position = .9
    e = cr.color_ramp.elements.new(.5); e.color = srgb('#8d9ab5')
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = st
def silver(down):
    g = bell(down=down); m = bpy.data.materials['chrome'].node_tree.nodes['Principled BSDF']; m.inputs['Base Color'].default_value = srgb('#e6eaf0'); m.inputs['Roughness'].default_value = .09; sky(); return g
JOBS = dict(clapper=clapper, boarding=boarding, receipt=receipt, pencils=pencils, fork=fork, bell=lambda: silver(False), belldown=lambda: silver(True))
COL = dict(bell='#ffc21f', belldown='#ffc21f')
if __name__ == '__main__':
    out = sys.argv[1]; k = float(sys.argv[3]); spp = int(sys.argv[4]); H = 110; span = 24
    for n in sys.argv[2].split(','):
        for layer in ('o', 's'):
            t = time.time(); reset(samples=spp if layer == 'o' else 32); rig('sun'); g = JOBS[n]()
            ground(COL.get(n, '#fdfdfb'), catcher=(layer == 's'))
            for o in bpy.context.scene.objects:
                isg = o.name.startswith('ground')
                if layer == 'o' and isg: o.visible_camera = False
                if layer == 's' and not isg and o.type in ('MESH', 'CURVE'): o.visible_camera = False
            px = round(span * 48 * k * (1 if layer == 'o' else .5)); camera((0, 0, H), lens=36 * H / span); render(f'{out}/{layer}_{n}.png', px, px)
            print('TIME', n, layer, px, round(time.time() - t, 1), flush=True)
