"""school.py <out dir>: a tablet, and a graduation cap to hang on its corner. Shapes only; materials are in scene.js."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = sys.argv[-1]
src = open(HERE + '/models.py').read().split('which = sys.argv')[0]   # quad(), finish()
exec(compile(src, HERE + '/models.py', 'exec'))

def tablet(W=24.8, H=17.6, D=.66, R=1.35, bez=.75):
    rim, face, btn, scr, dark, back = M('rim'), M('face'), M('btn'), M('screen'), M('dark'), M('back')
    g = empty('root')
    slab('body', W, H, D, R, .2, rim, z=-D/2, parent=g, bres=8, res=14)
    slab('front', W-.14, H-.14, .05, R-.07, .02, face, z=D/2-.025, parent=g, bres=3, res=14)
    slab('rear', W-.2, H-.2, .05, R-.1, .02, back, z=-D/2-.025, parent=g, bres=3, res=14)
    quad('scr', W-2*bez, H-2*bez, scr, D/2+.031, max(R-bez, .25), g)
    disc('lens', .09, .012, .004, dark, z=D/2+.03, loc=(0, H/2-bez/2), parent=g, res=14)
    for x, l in ((-W/2+3.1, 1.5), (-W/2+5.0, 1.5)): b = slab('b', l, .12, .26, .05, .03, btn, z=-.13, parent=g, res=6); b.location.x = x; b.location.y = H/2+.02
    b = slab('b', .12, 1.6, .26, .05, .03, btn, z=-.13, parent=g, res=6); b.location.x = W/2+.02; b.location.y = H/2-2.4
    disc('eye', .75, .1, .03, dark, z=-D/2-.1, loc=(W/2-1.8, H/2-1.8), parent=g, res=24)
    return g

def grid_mesh(name, fn, nu, nv, m, parent, closed_u=False):
    """a surface from fn(u, v) -> (x, y, z), u and v from 0 to 1"""
    V = [fn(i/nu, j/nv) for i in range(nu + (0 if closed_u else 1)) for j in range(nv+1)]; F = []; n = nv+1; cu = nu if closed_u else nu+1
    for i in range(nu):
        a = i*n; b = ((i+1) % cu)*n
        for j in range(nv): F.append((a+j, b+j, b+j+1, a+j+1))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(m); o = bpy.data.objects.new(name, me); link(o, parent); return o

def cap():
    """z is up; the board lies at z = 0, its corners along x and y"""
    cloth, gold, dark = M('cloth'), M('gold'), M('dark')
    g = empty('root'); S = 11.2
    # the board: a thin square cushion, a little higher in the middle, hanging a little at the corners
    b = slab('board', S, S, .34, .34, .13, cloth, z=-.17, parent=g, bres=5, res=10)
    # the part that sits on the head: deeper at the back, a band around the rim
    RX, RY, HT = 4.05, 4.35, 3.5
    def shell(u, v, k=1.0):
        a = 2*math.pi*u; low = HT*(1 + .1*math.cos(a - math.radians(45)))   # one side comes down further
        r = 1 - .16*(1-v)**2.2                                               # narrower under the board
        return (RX*k*r*math.cos(a), RY*k*r*math.sin(a), -.1 - low*v)
    grid_mesh('crown', lambda u, v: shell(u, v), 72, 14, cloth, g, True)
    grid_mesh('lining', lambda u, v: shell(u, v, .955), 72, 6, dark, g, True)
    def rim(u, v):
        x0, y0, z0 = shell(u, 1); x1, y1, z1 = shell(u, 1, .955); a = math.pi*v
        mx, my = (x0+x1)/2, (y0+y1)/2; hx, hy = (x0-x1)/2, (y0-y1)/2
        return (mx+hx*math.cos(a), my+hy*math.cos(a), z0-.1*math.sin(a))
    grid_mesh('rim', rim, 72, 6, cloth, g, True)
    # the button in the middle
    lathe('button', [(0, .17), (.46, .17), (.5, .24), (.46, .34), (.3, .42), (0, .45)], cloth, seg=36, parent=g)
    # the cord runs to the middle of one side
    E = S/2 + .12
    tube('cord', [(0, 0, .36), (.5, .05, .27), (2.6, .3, .235), (E-.5, .1, .235), (E-.08, .02, .2)], .1, gold, parent=g, res=10)
    # what hangs from the edge is a part of its own, so that it can swing. Its origin is where the cord goes over the edge
    t = empty('tassel', (E, 0, .16)); t.parent = g
    tube('hang', [(-.12, 0, .06), (.04, 0, -.02), (.1, 0, -.3), (.1, 0, -1.6), (.1, 0, -2.5)], .1, gold, parent=t, res=10)
    lathe('knot', [(0, -2.35), (.2, -2.36), (.34, -2.5), (.36, -2.72), (.27, -2.92), (.3, -3.02), (.3, -3.14), (.24, -3.2)][::-1], gold, seg=28, parent=t, loc=(.1, 0, 0))
    n = 26
    import random; random.seed(4)
    for i in range(n):   # threads
        a = 2*math.pi*i/n; r0, r1 = .22, .44+.05*random.random(); l = 2.25+.14*random.random(); w = a+.12*(random.random()-.5)
        tube('th', [(.1+r0*math.cos(a), r0*math.sin(a), -3.12), (.1+(r0+.1)*math.cos(a), (r0+.1)*math.sin(a), -3.5), (.1+r1*math.cos(w), r1*math.sin(w), -3.15-l)], .062, gold, parent=t, res=5)
    lathe('core', [(0, -5.2), (.3, -5.2), (.32, -4.2), (.22, -3.1), (0, -3.1)], gold, seg=20, parent=t, loc=(.1, 0, 0))
    return g, t

reset(1); finish('tablet', tablet())
reset(1); g, t = cap(); finish('cap', g, (t,))
