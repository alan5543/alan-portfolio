"""models.py <out dir>: every product as geometry only (GLB). Materials are named here and made in the page."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import obj
from obj import *
OUT = sys.argv[-1]
M = lambda n: mat(n)
class P: pass
def quad(name, w, h, m, z, r=0., parent=None, n=14):
    """a flat picture with round corners and upright uv"""
    me = bpy.data.meshes.new(name); pts = []
    if r: 
        for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
            for i in range(n+1): a = math.radians(a0+90*i/n); pts.append((cx+r*math.cos(a), cy+r*math.sin(a), 0))
    else: pts = [(-w/2, -h/2, 0), (w/2, -h/2, 0), (w/2, h/2, 0), (-w/2, h/2, 0)]
    me.from_pydata(pts, [], [list(range(len(pts)))]); uv = me.uv_layers.new()
    for l in me.loops: c = pts[l.vertex_index]; uv.data[l.index].uv = (c[0]/w+.5, c[1]/h+.5)
    me.materials.append(m); o = bpy.data.objects.new(name, me); link(o, parent); o.location.z = z; return o

def phone2(W, H, D, R, bez, isle):
    rim, face, btn, scr, dark, back = M('rim'), M('face'), M('btn'), M('screen'), M('dark'), M('back')
    g = empty('root'); slab('body', W, H, D, R, .2, rim, z=-D/2, parent=g, bres=8, res=14); slab('front', W-.14, H-.14, .05, R-.07, .02, face, z=D/2-.025, parent=g, bres=3, res=14); slab('rear', W-.2, H-.2, .05, R-.1, .02, back, z=-D/2-.025, parent=g, bres=3, res=14)
    w, h = W-2*bez, H-2*bez; quad('scr', w, h, scr, D/2+.031, max(R-bez, .2), g)
    if isle == 'pill': slab('isle', 2.0, .58, .012, .28, .004, dark, z=D/2+.034, parent=g).location.y = h/2-.62
    else: disc('hole', .17, .012, .004, dark, z=D/2+.034, loc=(0, h/2-.42), parent=g, res=16)
    for y, l, s in ((3.4, 1.0, -1), (1.9, 1.0, -1), (2.7, 1.7, 1)): b = slab('b', .12, l, .3, .05, .03, btn, z=-.15, parent=g, res=6); b.location.x = s*(W/2+.02); b.location.y = y
    # cameras behind
    c = slab('plate', 3.2, 3.2, .16, .8, .06, back, z=-D/2-.2, parent=g); c.location.x = 1.6-.0; c.location.y = H/2-2.3
    for x, y in ((.85, .75), (.85, -.75), (2.35, 0)): disc('eye', .56, .1, .03, dark, z=-D/2-.27, loc=(x, H/2-2.3+y), parent=g, res=20)
    return g

def ai60():
    body, dark, holes, white, line = M('purple'), M('face'), M('hole'), M('letter'), M('outline')
    L, W, D = 13.6, 5.0, 1.75; g = empty('root')
    slab('lower', L, W, D*.62, .62, .24, body, z=-D/2, parent=g, bres=8); slab('upper', L, W, D*.40, .62, .22, body, z=-D/2+D*.61, parent=g, bres=8); slab('seam', L-.12, W-.12, .1, .56, .02, holes, z=-D/2+D*.61-.05, parent=g)
    top = D/2+.018
    s = slab('bezel', 4.9, 4.36, .1, .22, .03, dark, z=top-.06, parent=g); s.location.x = -L/2+2.78
    q = quad('scr', 4.2, 3.6, M('screen'), top+.05, .1, g); q.location.x = -L/2+2.78
    for i in range(4):
        for j in range(5): d = disc('h', .105, .02, .004, holes, z=top-.012, loc=(-L/2+5.75+i*.36, .72-j*.36), parent=g, res=8, bres=1)
    f = bpy.data.fonts.load('/System/Library/Fonts/Avenir Next.ttc') if os.path.exists('/System/Library/Fonts/Avenir Next.ttc') else None
    for off, z, h, m in ((.085, top-.02, .05, line), (.0, top+.0, .15, white)):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = '60AI'; cu.font = f or cu.font; cu.size = 2.75; cu.align_x = 'LEFT'; cu.align_y = 'CENTER'; cu.offset = off; cu.extrude = h/2; cu.bevel_depth = .025; cu.bevel_resolution = 2; cu.resolution_u = 8; cu.space_character = 1.02
        o = bpy.data.objects.new('t', cu); link(o, g); o.location = (.55, .02, z+h/2); cu.materials.append(m)
    for x in (-5.6, 5.4):   # screw holes on the long sides
        for s_ in (-1, 1): d = disc('sc', .17, .03, .006, holes, z=-.015, parent=g, res=10, bres=1); d.rotation_euler.x = math.radians(90); d.location = (x, s_*(W/2+.0), -.1)
    for y in (-1.3, 1.3): d = disc('sc', .15, .03, .006, holes, z=-.015, parent=g, res=10, bres=1); d.rotation_euler.y = math.radians(90); d.location = (-L/2, y, -.1)
    return g

def poster():
    W, H, D, k, n = 14.2, 14.2*1862/1310, .13, .0045, 28; g = empty('root')
    def sheet(z, m, flip):
        V, F, U = [], [], []
        for i in range(n+1): x = -W/2+W*i/n; V += [(x, -H/2, z-k*x*x), (x, H/2, z-k*x*x)]; U += [(i/n, 0), (i/n, 1)]
        for i in range(n): f = (2*i, 2*i+2, 2*i+3, 2*i+1); F.append(f[::-1] if flip else f)
        me = bpy.data.meshes.new('s'); me.from_pydata(V, [], F); uv = me.uv_layers.new()
        for l in me.loops: uv.data[l.index].uv = U[l.vertex_index]
        for p in me.polygons: p.use_smooth = True
        me.materials.append(m); link(bpy.data.objects.new('s', me), g); return V
    a, b = sheet(D/2, M('screen'), False), sheet(-D/2, M('paper'), True); V, F = [], []; e = M('edge')
    loop = lambda S: [S[2*i] for i in range(n+1)]+[S[2*i+1] for i in range(n, -1, -1)]
    A, B = loop(a), loop(b); m = len(A); V = A+B; F = [(i, i+m, (i+1) % m+m, (i+1) % m) for i in range(m)]
    me = bpy.data.meshes.new('e'); me.from_pydata(V, [], F); me.materials.append(e); link(bpy.data.objects.new('e', me), g); return g

def finish(name, root, keep=()):
    """curves to meshes, joined per node and material"""
    bpy.context.view_layer.update(); S = bpy.context.scene
    for o in list(S.objects):
        if o.hide_render or o.name.startswith('prof'): bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); L = [o for o in S.objects if o.type in ('MESH', 'CURVE', 'FONT')]
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = next(o for o in L if o.type == 'MESH') if any(o.type == 'MESH' for o in L) else L[0]; bpy.ops.object.convert(target='MESH')
    def node(o):
        while o.parent and o not in keep: o = o.parent
        return o
    by = {}
    for o in [o for o in S.objects if o.type == 'MESH']: by.setdefault((node(o).name, o.data.materials[0].name.split('.')[0]), []).append(o)
    n = 0
    for (nd, m), os_ in by.items():
        top = bpy.data.objects[nd]
        for o in os_: w = o.matrix_world.copy(); o.data = o.data.copy(); o.data.transform(top.matrix_world.inverted() @ w); o.parent = top; o.matrix_parent_inverse = Matrix.Identity(4); o.matrix_basis = Matrix.Identity(4)
        bpy.ops.object.select_all(action='DESELECT')
        for o in os_: o.select_set(True)
        bpy.context.view_layer.objects.active = os_[0]
        if len(os_) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = m; o.data.materials[0].name = m; n += sum(len(p.vertices)-2 for p in o.data.polygons)
    live = set(keep) | {root}
    for k in keep:   # lift the kept nodes to the top, where they stand
        w = k.matrix_world.copy(); k.parent = root; k.matrix_parent_inverse = Matrix.Identity(4); k.matrix_basis = root.matrix_world.inverted() @ w
    for o in list(S.objects):
        if o.type == 'EMPTY' and o not in live: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_animations=False, export_cameras=False, export_lights=False, export_materials='EXPORT', export_image_format='NONE')
    print('GLB', name, n, 'triangles', os.path.getsize(f'{OUT}/{name}.glb')//1024, 'KB', flush=True)

which = sys.argv[1:-1]
if 'laptop' in which:
    reset(1); g, lid = laptop(); g.name = 'root'; lid.name = 'lid'
    for k, v in (('alu', 'alu'), ('edge', 'edge'), ('well', 'well'), ('key', 'key'), ('pad', 'pad'), ('glass', 'face'), ('foot', 'foot'), ('atlas', 'screen')):
        if k in bpy.data.materials and k != v: bpy.data.materials[k].name = v
    finish('laptop', g, (lid,))
if 'phone' in which: reset(1); finish('phone', phone2(7.16, 15.0, .82, 1.12, .25, 'pill'))
if 'droid' in which: reset(1); finish('droid', phone2(7.6, 7.6-.5+ (7.6-.5)*(1018/581)-(7.6-.5)+.5, .84, .95, .25, 'hole'))
if 'ai60' in which: reset(1); finish('ai60', ai60())
if 'poster' in which: reset(1); finish('poster', poster())
