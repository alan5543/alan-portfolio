"""The things on Alan's table. 1 unit = 1 cm. Every object faces up (+z) and is centred on the origin."""
from kit import *
import random
T = HERE + '/../textures/'

def auto_spline(cu, pts, closed=True):
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, co in zip(sp.bezier_points, pts):
        bp.co = (co[0], co[1], 0); bp.handle_left_type = bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed; return sp

def screen_mat(path, e=.9):
    m = img_mat('scr', path, rough=.12, emit=e, spec=.35); b = m.node_tree.nodes.get('Principled BSDF')
    for l in list(b.inputs['Base Color'].links): m.node_tree.links.remove(l)
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); return m

def to_mesh(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n = bpy.data.objects.new(o.name + '_m', me)
    link(n, o.parent); n.matrix_local = o.matrix_local.copy(); bpy.data.objects.remove(o); return n

# ---------------------------------------------------------------- phone (Stamplx wallet, real UI)
def phone(tex='wallet-r.png', parent=None):
    g = empty('phone') if parent is None else parent
    ti = mat('ti', '#3a3b3e', rough=.28, metal=.95); blk = mat('blk', '#050607', rough=.18, spec=.4)
    slab('band', 7.16, 14.96, .82, 1.2, .16, ti, parent=g, bres=8)
    slab('bezel', 6.98, 14.78, .05, 1.11, .02, blk, z=.80, parent=g)
    if tex: decal('screen', 6.62, 14.42, screen_mat(T + tex, .9), .856, parent=g)
    key = mat('key', '#2b2c2e', rough=.3, metal=.95)
    for y, h, s in ((3.9, .62, -1), (2.6, 1.0, -1), (1.3, 1.0, -1), (2.4, 1.55, 1)):
        k = slab('key', .16, h, .3, .07, .04, key, z=.26, parent=g); k.location.x = s * 3.6; k.location.y = y
    return g

# ---------------------------------------------------------------- pocket voice device (illustration)
def device(pressed=False, parent=None, screen=True):
    g = empty('device') if parent is None else parent
    shell = mat('shell', '#f3f1ec', rough=.42, coat=.15, coat_rough=.35); seam = mat('seam', '#c9c5bc', rough=.6)
    cor = mat('coral', '#ff5a36', rough=.38, coat=.35, coat_rough=.2); dark = mat('dark', '#15171b', rough=.35)
    slab('back', 6.5, 9.4, .9, 1.35, .28, shell, z=0, parent=g, bres=10)
    slab('seam', 6.34, 9.24, .06, 1.3, .01, seam, z=.88, parent=g)
    # speaker grille: real holes in the top shell
    holes = []
    for i in range(7):
        for j in range(3): holes.append((circle_pts(.13)[::-1], (-1.62 + i * .54, 3.92 - j * .5)))
    slab('front', 6.5, 9.4, .9, 1.35, .26, shell, z=.92, parent=g, holes=holes, bres=10)
    slab('under', 5.0, 2.0, .1, .2, .02, dark, z=1.2, parent=g).location.y = 3.4
    s = slab('scrframe', 4.9, 3.0, .08, .52, .03, dark, z=1.79, parent=g); s.location.y = .92
    if screen: decal('scr', 4.62, 2.72 * 1.12, screen_mat(T + 'screen.png', 1.0), 1.885, (0, .92), parent=g)
    disc('well', 1.52, .1, .04, seam, z=1.74, loc=(0, -2.55), parent=g)
    z = 1.62 if pressed else 1.82
    disc('btn', 1.36, .62, .2, cor, z=z, loc=(0, -2.55), parent=g, bres=10)
    # little mic mark on the button
    w = mat('w', '#fff6f0', rough=.5); zz = z + .625
    slab('mic', .42, .78, .02, .21, .004, w, z=zz, parent=g).location.y = -2.36
    t = tube('micarc', [(-.42, -2.42, zz + .01), (-.28, -2.76, zz + .01), (0, -2.9, zz + .01), (.28, -2.76, zz + .01), (.42, -2.42, zz + .01)], .045, w, parent=g)
    tube('micst', [(0, -2.9, zz + .01), (0, -3.12, zz + .01)], .045, w, parent=g)
    # strap loop
    tube('strap', [(2.4, 4.4, .9), (3.4, 5.6, .5), (4.9, 6.4, .12), (6.2, 5.6, .12), (5.9, 4.2, .12), (4.4, 4.5, .3), (2.55, 4.25, .9)], .11, cor, parent=g)
    return g

# ---------------------------------------------------------------- toy robot pretending to be human
def robot(parent=None, color='#ffc21f', pupils=True, tag='name.png'):
    g = empty('robot') if parent is None else parent
    y = mat('y', color, rough=.36, coat=.4, coat_rough=.15); st = mat('steel', '#c9ced6', rough=.25, metal=1); dk = mat('dk', '#1d1f24', rough=.4)
    red = mat('red', '#e23a2e', rough=.4, coat=.3); wht = mat('wht', '#ffffff', rough=.35, coat=.4)
    glass = mat('gl', '#0c0e12', rough=.06, coat=1)
    slab('head', 6.2, 4.5, 3.6, 1.25, .5, y, z=.5, parent=g, bres=10).location.y = 5.0
    slab('face', 4.9, 2.9, .3, .9, .12, dk, z=3.98, parent=g, bres=6).location.y = 5.05
    for x in (-1.15, 1.15):
        disc('eye', .78, .3, .12, wht, z=4.2, loc=(x, 5.3), parent=g, bres=8)
        if pupils:
            disc('pup', .4, .16, .07, glass, z=4.46, loc=(x + .14, 5.22), parent=g, bres=8)
            disc('glint', .12, .05, .02, wht, z=4.6, loc=(x + .26, 5.38), parent=g)
    slab('mouth', 1.7, .3, .12, .15, .05, st, z=4.24, parent=g).location.y = 4.12
    for x in (-1, 1):
        e = disc('ear', .85, .7, .18, st, parent=g); e.rotation_euler.y = math.radians(90); e.location = (x * 3.35, 5.0, 2.3)
        e = disc('ear2', .5, .9, .12, red, parent=g); e.rotation_euler.y = math.radians(90); e.location = (x * 3.6, 5.0, 2.3)
    tube('ant', [(0, 7.1, 2.3), (0, 8.5, 2.3)], .12, st, parent=g); lathe('ball', [(math.sin(a / 24 * math.pi) * .5, -math.cos(a / 24 * math.pi) * .5) for a in range(25)], red, 48, g, (0, 8.75, 2.3))
    disc('neck', 1.0, .9, .1, st, parent=g).rotation_euler.x = math.radians(90); bpy.data.objects['neck'].location = (0, 2.55, 2.2)
    slab('body', 6.6, 6.4, 3.6, 1.1, .45, y, z=.4, parent=g, bres=10).location.y = -.9
    decal('tag', 4.9, 3.38, img_mat('tag', T + tag, rough=.55, coat=.12), 4.012, (-.12, -.65), 4, parent=g)
    for x in (-1, 1):
        disc('sh', .95, .8, .2, st, parent=g).rotation_euler.y = math.radians(90); o = bpy.context.scene.collection.objects[-1]; o.location = (x * 3.55, 1.1, 2.2)
        # flexible arms: rings along a path
        path = [(x * 4.0, 1.1, 2.2), (x * 4.9, .6, 1.9), (x * 5.3, -.7, 1.5), (x * 5.1, -2.0, 1.25)] if x < 0 else [(x * 4.0, 1.1, 2.2), (x * 5.0, 1.5, 1.9), (x * 5.7, 2.9, 1.5), (x * 5.9, 4.4, 1.25)]
        tube('arm', path, .42, st, parent=g)
        hx, hy = path[-1][0], path[-1][1]; d = -1 if x < 0 else 1
        disc('cuff', .72, .7, .14, y, parent=g).rotation_euler.x = math.radians(90); o = bpy.context.scene.collection.objects[-1]; o.location = (hx, hy + d * .2, 1.25)
        tube('claw', [(hx - .55, hy + d * 1.75, 1.25), (hx - .78, hy + d * 1.1, 1.25), (hx, hy + d * .55, 1.25), (hx + .78, hy + d * 1.1, 1.25), (hx + .55, hy + d * 1.75, 1.25)], .24, red, parent=g)
        tube('leg', [(x * 1.6, -4.0, 2.0), (x * 1.6, -5.4, 2.0)], .55, st, parent=g)
        slab('foot', 2.5, 1.9, 3.4, .6, .3, red, z=.3, parent=g, bres=8).location = (x * 1.65, -6.2, 2.0)
    for i, c in enumerate(('#e23a2e', '#2f5bff', '#ffffff')):
        disc('b%d' % i, .3, .2, .08, mat('bb%d' % i, c, rough=.35, coat=.4), z=3.95, loc=(-1.0 + i * 1.0, -3.2), parent=g)
    return g

# ---------------------------------------------------------------- parcel
def parcel(parent=None):
    g = empty('parcel') if parent is None else parent
    kraft = mat('kraft', '#c6935c', rough=.82, spec=.15, bump=(9, .12, 6)); tape = mat('tape', '#d9b27c', rough=.28, coat=.35, alpha=.94); edge = mat('edge', '#a87a48', rough=.9)
    W, H, D = 17.0, 13.0, 6.2
    slab('box', W, H, D, .28, .12, kraft, parent=g)
    slab('gap', W - .1, .07, .02, .01, .002, edge, z=D - .012, parent=g)
    slab('tape', W + .02, 2.5, .02, .02, .004, tape, z=D + .004, parent=g)
    for x in (-1, 1): slab('tapeside', .02, 2.5, 2.6, .01, .003, tape, z=D - 2.6, parent=g).location.x = x * (W / 2 + .012)
    decal('label', 10.0, 6.59, img_mat('label', T + 'label.png', rough=.6), D + .04, (-2.2, -1.9), -2.5, parent=g)
    decal('same', 4.4, 1.85, img_mat('same', T + 'same.png', rough=.45, coat=.2), D + .035, (5.6, 4.4), 7, parent=g)
    return g

# ---------------------------------------------------------------- smart glasses
LENS = [(-2.42, 1.28), (-1.2, 1.86), (.5, 2.02), (2.0, 1.94), (2.66, 1.38), (2.62, .1), (2.05, -1.3), (.75, -2.02), (-.75, -1.98), (-1.95, -1.2), (-2.5, .1)]
def sample(pts, n=14):
    """closed Catmull-Rom"""
    P = [Vector(p) for p in pts]; m = len(P); out = []
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for j in range(n):
            t = j / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out
def grow(pts, f):
    n = len(pts); out = []
    for i, p in enumerate(pts):
        t = (pts[(i + 1) % n] - pts[i - 1]).normalized(); q = Vector((t.y, -t.x))
        if q.dot(p) < 0: q = -q
        out.append(p + q * f(p))
    return out
def poly_curve(name, loops, ext, bev, m, parent, z=0.):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for lp in loops:
        sp = cu.splines.new('POLY'); sp.points.add(len(lp) - 1)
        for q, p in zip(sp.points, lp): q.co = (p[0], p[1], 0, 1)
        sp.use_cyclic_u = True
    cu.extrude = ext; cu.bevel_depth = bev; cu.bevel_resolution = 6; cu.materials.append(m)
    o = bpy.data.objects.new(name, cu); link(o, parent); o.location.z = z; return o
def wrap_mesh(o, k):
    o = to_mesh(o); me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=[p for p in bm.faces if len(p.verts) > 4])
    for _ in range(3):
        L = [e for e in bm.edges if e.calc_length() > .7]
        if L: bmesh.ops.subdivide_edges(bm, edges=L, cuts=1); bmesh.ops.triangulate(bm, faces=[p for p in bm.faces if len(p.verts) > 4])
    for v in bm.verts: v.co.z -= k * (v.co.x + o.location.x) ** 2
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(38)); return o
def glasses(parent=None, folded=True, lens_tint='#1b2029', lens_alpha=.62, k=.012):
    g = empty('glasses') if parent is None else parent
    ac = mat('acetate', '#101115', rough=.2, coat=1, coat_rough=.05, spec=.5); hin = mat('hin', '#c3c8d0', rough=.22, metal=1)
    ln = mat('lens', lens_tint, rough=.02, coat=1, coat_rough=.02, alpha=lens_alpha, spec=.7)
    CX = 3.52; inner = sample(LENS); outer = grow(inner, lambda p: .40 + .20 * max(0, p.y / 2) + (.16 if p.x > 1.4 and p.y > .4 else 0))
    for s in (1, -1):
        mir = lambda L: [(s * (p.x + CX), p.y) for p in L]
        wrap_mesh(poly_curve('rim', [mir(outer), mir(inner)], .19, .1, ac, g), k)
        wrap_mesh(poly_curve('lens', [mir(grow(inner, lambda p: .05))], .03, .005, ln, g, z=-.02), k)
        # end piece that carries the hinge
        ep = [(6.15, 2.36), (6.9, 2.3), (7.3, 2.02), (7.34, 1.5), (7.12, 1.12), (6.5, .95), (6.0, 1.3)]
        wrap_mesh(poly_curve('end', [[(s * p.x, p.y) for p in sample([(x, y) for x, y in ep], 8)]], .2, .1, ac, g), k)
        # rivets
        for dx in (0, .34):
            r = disc('rivet', .085, .06, .02, hin, parent=g); r.location = (s * (6.62 + dx), 1.66, .29 - k * (6.7 + dx) ** 2)
    br = [(-1.35, 1.62), (-.6, 1.98), (0, 2.04), (.6, 1.98), (1.35, 1.62), (1.3, 1.0), (.72, 1.12), (0, 1.3), (-.72, 1.12), (-1.3, 1.0)]
    wrap_mesh(poly_curve('bridge', [[(p.x, p.y) for p in sample(br, 8)]], .2, .1, ac, g), k)
    for s in (1, -1):   # nose pads
        t = tube('pad', [(s * 1.06, .75, -.1), (s * 1.0, .1, -.42), (s * 1.24, -.55, -.38)], .2, ac, parent=g)
    zf = -k * 49
    if folded:
        for s in (1, -1):
            z0 = zf - .62 - (.8 if s < 0 else 0)
            L = [(s * 7.05, 1.62), (s * 4.2, 1.52), (s * 1.0, 1.36), (s * -2.2, 1.12), (s * -4.4, .66), (s * -5.6, -.25), (s * -6.0, -1.25)]
            W = [.62, .72, .7, .55, .44, .4, .34]; top, bot = [], []
            for i, (x, y) in enumerate(L):
                a0 = L[max(i - 1, 0)]; c0 = L[min(i + 1, len(L) - 1)]; dx, dy = c0[0] - a0[0], c0[1] - a0[1]; q = math.hypot(dx, dy); nx, ny = -dy / q, dx / q
                top.append((x + nx * W[i], y + ny * W[i])); bot.append((x - nx * W[i], y - ny * W[i]))
            poly_curve('temple', [[(p.x, p.y) for p in sample(top + bot[::-1], 8)]], .2, .1, ac, g, z=z0)
    else:
        for s in (1, -1):   # open temples going back (-z), used for the live 3D model
            pts = [(s * 7.12, 1.62, zf - .1), (s * 7.22, 1.62, -4.0), (s * 7.16, 1.55, -9.0), (s * 6.95, .9, -11.9), (s * 6.8, -.6, -14.0)]
            cu = bpy.data.curves.new('temple', 'CURVE'); cu.dimensions = '3D'; cu.resolution_u = 14
            pr = bpy.data.curves.new('prof', 'CURVE'); pr.dimensions = '2D'; pr.resolution_u = 6; add_spline(pr, rrect_pts(.42, 1.35, .18)); po = bpy.data.objects.new('prof', pr); link(po); po.hide_render = True; po.location = (0, 0, 900)
            cu.bevel_mode = 'OBJECT'; cu.bevel_object = po; cu.use_fill_caps = True
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
            for bp, co, r in zip(sp.bezier_points, pts, (.95, 1.0, .92, .7, .5)):
                bp.co = co; bp.radius = r; bp.handle_left_type = bp.handle_right_type = 'AUTO'
            cu.twist_mode = 'Z_UP'; cu.materials.append(ac); o = bpy.data.objects.new('temple', cu); link(o, g)
    return g

# ---------------------------------------------------------------- the wiki, as a book
def book(parent=None):
    g = empty('book') if parent is None else parent
    cloth = mat('cloth', '#0f4650', rough=.88, spec=.2, sheen=.3, bump=(160, .25, 2)); page = mat('page', '#f4eedd', rough=.9, spec=.1)
    slab('bcover', 14, 19.5, .22, .25, .07, cloth, parent=g)
    p = slab('pages', 13.3, 18.9, 1.7, .08, .02, page, z=.22, parent=g); p.location.x = -.1
    for i in range(14):
        l = slab('pl%d' % i, 13.34, 18.94, .012, .08, .002, mat('pl', '#d8cfb8', rough=.9), z=.3 + i * .115, parent=g); l.location.x = -.1
    slab('cover', 14, 19.5, .22, .25, .07, cloth, z=1.92, parent=g)
    sp = slab('spine', .5, 19.5, 2.14, .22, .1, cloth, parent=g, bres=6); sp.location.x = -6.95
    m = img_mat('foil', T + 'cover.png', rough=.34, metal=.55, spec=.6); decal('foil', 13.2, 18.4, m, 2.148, (.15, 0), parent=g)
    tabs = [('#ff6a3d', 6.6, 1.3), ('#ffc93c', 4.3, 1.55), ('#8fd8ff', 2.2, 1.2), ('#ff9ebb', -.6, 1.45), ('#ffc93c', -3.4, 1.25), ('#7fe0b0', -5.9, 1.5)]
    random.seed(4)
    for i, (c, y, w) in enumerate(tabs):
        t = slab('tab%d' % i, 3.2, 1.25, .025, .14, .006, mat('tab%d' % i, c, rough=.6), z=.5 + (i * 5 % 6) * .24, parent=g); t.location.x = 6.55 - 1.6 + w; t.location.y = y; t.rotation_euler.z = math.radians(random.uniform(-2, 2))
    return g

def openbook(parent=None):
    """Lying open, 2 x 14.4 cm pages. Page area for the DOM: x 0.9..14.0, y -9.6..9.6 on each side."""
    g = empty('openbook') if parent is None else parent
    cloth = mat('cloth', '#0f4650', rough=.88, spec=.2, sheen=.3, bump=(160, .25, 2)); page = mat('page', '#f0ece2', rough=.95, spec=.08); page2 = mat('page2', '#efe9da', rough=.95, spec=.08)
    for s in (1, -1):
        b = slab('board', 15.0, 21.6, .22, .3, .08, cloth, parent=g); b.location.x = s * 7.75
        def prof(x, W, T):   # height of the page block across the spread
            u = x / W; rise = 1 - math.exp(-u * 9); return .24 + T * (.32 + .68 * rise) * (1 - .22 * u ** 2)
        for i in range(9):
            W = 14.55 - (8 - i) * -.035; W = 14.35 + (8 - i) * .045; TT = 1.55 * (i + 1) / 9; n = 60; vs, fs = [], []
            for j in range(n + 1):
                x = W * (j / n) ** 1.6; z = prof(x, W, TT)
                vs += [(s * (x + .03), -10.4, z), (s * (x + .03), 10.4, z)]
            m0 = len(vs); vs += [(s * (W + .03), -10.4, .22), (s * (W + .03), 10.4, .22)]
            for j in range(n): fs.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) if s > 0 else (2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
            fs.append((2 * n, m0, m0 + 1, 2 * n + 1) if s > 0 else (2 * n, 2 * n + 1, m0 + 1, m0))
            me = bpy.data.meshes.new('pg'); me.from_pydata(vs, [], fs); me.materials.append(page if i == 8 else (page2 if i % 2 else page)); o = bpy.data.objects.new('pg', me); link(o, g)
            for p in me.polygons: p.use_smooth = True
            me.set_sharp_from_angle(angle=math.radians(30))
    slab('spine', 1.2, 21.6, .2, .1, .06, cloth, parent=g)
    return g

# ---------------------------------------------------------------- coffee
def coffee(parent=None):
    g = empty('coffee') if parent is None else parent
    cer = mat('cer', '#fbf9f4', rough=.22, coat=.6, coat_rough=.08)
    lathe('saucer', smooth_profile([(0, .22), (2.6, .2), (3.0, 0.02), (3.4, .05), (4.6, .5), (6.6, 1.18), (7.2, 1.42), (7.28, 1.56), (7.1, 1.6), (6.2, 1.28), (4.6, .8), (3.4, .52), (2.6, .5), (0, .5)], 6), cer, 160, g)
    lathe('cup', smooth_profile([(0, .62), (2.1, .6), (2.5, .5), (2.7, .72), (3.6, 1.9), (4.35, 3.6), (4.75, 5.6), (4.85, 6.5), (4.78, 6.68), (4.62, 6.62), (4.5, 5.9), (4.1, 3.8), (3.3, 2.2), (2.2, 1.3), (0, 1.1)], 7), cer, 160, g)
    m = bpy.data.materials.new('cof'); m.use_nodes = True
    decal('coffee', 9.24, 9.24, img_mat('latte', T + 'latte.png', rough=.3, coat=.5, coat_rough=.12), 6.0, parent=g)
    h = tube('handle', [(4.3, 0, 5.4), (5.6, 0, 5.9), (7.0, 0, 5.2), (7.0, 0, 3.7), (5.6, 0, 2.6), (3.9, 0, 2.7)], .48, cer, parent=g); h.rotation_euler.z = math.radians(-35)
    return g

# ---------------------------------------------------------------- rubber stamp
def stamp(parent=None, lying=False):
    g = empty('stamp') if parent is None else parent
    wood = mat('wood', '#b9783c', rough=.4, coat=.35, coat_rough=.22)
    nt = wood.node_tree; b = nt.nodes.get('Principled BSDF'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.2, 3.2, .35)
    wv = nt.nodes.new('ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 2.2; wv.inputs['Detail'].default_value = 6; cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = srgb('#8e5526'); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[1].color = srgb('#d79a58'); cr.color_ramp.elements[1].position = .72
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], wv.inputs['Vector']); nt.links.new(wv.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    brass = mat('brass', '#d8ae5e', rough=.22, metal=1); rub = mat('rub', '#c22a20', rough=.6)
    h = empty('st_in'); h.parent = g
    lathe('handle', smooth_profile([(1.7, 2.05), (1.62, 2.5), (1.05, 3.1), (.74, 4.0), (.78, 5.0), (1.2, 6.0), (1.55, 6.9), (1.5, 7.7), (1.0, 8.3), (.4, 8.5), (0, 8.52)], 9), wood, 96, h)
    lathe('ring', [(0, 1.7), (1.78, 1.7), (1.86, 1.76), (1.86, 2.06), (1.78, 2.12), (0, 2.12)], brass, 96, h)
    disc('base', 2.15, 1.3, .14, wood, z=.42, parent=h, bres=8); disc('rubber', 2.0, .42, .06, rub, z=0, parent=h)
    if lying: h.rotation_euler = (math.radians(-90 + 6), 0, 0); h.location = (0, -4.0, 2.12)
    return g

# ---------------------------------------------------------------- counter bell
def bell(parent=None, down=False):
    g = empty('bell') if parent is None else parent
    br = mat('chrome', '#e9c06a', rough=.13, metal=1); blk = mat('bblk', '#15171b', rough=.4, coat=.3); st = mat('bst', '#dfe3e8', rough=.15, metal=1)
    lathe('bbase', smooth_profile([(0, 0), (5.2, 0), (5.35, .18), (5.2, .5), (4.6, .72), (0, .74)], 6), blk, 128, g)
    lathe('dome', smooth_profile([(4.62, 1.0), (4.7, 1.12), (4.62, 1.3), (4.3, 1.75), (3.9, 2.7), (3.1, 3.7), (1.9, 4.4), (.7, 4.68), (0, 4.7)], 9), br, 160, g)
    z = -.18 if down else 0
    lathe('post', [(0, 4.6), (.42, 4.6), (.42, 5.0), (0, 5.0)], st, 48, g); lathe('knob', smooth_profile([(0, 4.98), (.5, 5.0), (.92, 5.16), (1.0, 5.4), (.82, 5.62), (.4, 5.72), (0, 5.74)], 7), st, 64, g, (0, 0, z))
    return g

ALL = dict(bell=bell, openbook=openbook, phone=phone, device=device, robot=robot, parcel=parcel, glasses=glasses, book=book, coffee=coffee, stamp=lambda: stamp(lying=True))
