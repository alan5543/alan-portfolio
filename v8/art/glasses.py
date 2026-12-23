"""the glasses, with arms that fold: two nodes, armL and armR, turning at the hinge"""
import sys, os
sys.argv = [sys.argv[0]] + ['none', sys.argv[-1]]
from models import *
import objects5 as v5
reset(1); g = empty('root'); K = .012; CX = 3.6
ac = mat('acetate'); hin = mat('hin'); ln = mat('lens')
half = [(0, 1.5), (1.05, 1.86), (2.3, 2.42), (4.0, 2.6), (5.8, 2.6), (7.1, 2.5), (7.52, 2.2), (7.46, 1.6), (6.98, 1.02), (6.78, -.2), (6.2, -1.62), (4.9, -2.5), (3.3, -2.52), (1.85, -1.86), (1.0, -.7), (.62, .34), (.3, .72), (0, .8)]
ring = v5.sample(half + [(-x, y) for x, y in half[-2:0:-1]], 10); inner = v5.sample(v5.LENS, 14); hole = lambda s, k=0: [(s*(p.x + CX), p.y) for p in (v5.grow(inner, lambda q: k) if k else inner)]
v5.wrap_mesh(v5.poly_curve('front', [[(p.x, p.y) for p in ring], hole(1), hole(-1)], .17, .13, ac, g), K)
for s in (1, -1):
    v5.wrap_mesh(v5.poly_curve('lens', [hole(s, .05)], .03, .005, ln, g, z=-.02), K)
    for dx in (0, .3): r = disc('rivet', .075, .06, .02, hin, parent=g); r.location = (s*(6.72 + dx), 1.86, .29 - K*(6.8 + dx)**2)
    tube('pad', [(s*.98, .3, -.12), (s*1.0, -.2, -.42), (s*1.3, -.8, -.34)], .19, ac, parent=g)
zf = -.012 * 49
def cr(a, b, c, d, t): return .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
# Solos arms are thick at the front, where the battery and speakers sit, and slim behind the ear
KEYS = [((7.12, 1.76, zf + .02), 1.2, 1.0), ((7.22, 1.68, -2.6), 1.5, 1.22), ((7.26, 1.56, -6.2), 1.5, 1.2), ((7.16, 1.44, -9.2), 1.2, .95), ((7.02, .95, -11.7), .9, .7), ((6.86, -.35, -13.5), .84, .6), ((6.7, -1.75, -14.6), .8, .52)]
def rr(w, h, r, n=5): return [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for cx, cy, a0 in ((w/2-r, -h/2+r, -90), (w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180)) for i in range(n + 1)]
prof = rr(.44, 1.32, .17); arms = []
for s_, nm in ((1, 'armR'), (-1, 'armL')):
    P_ = [Vector(k[0]) for k in KEYS]; n = len(KEYS); pts = []
    for i in range(n - 1):
        for j in range(9):
            t = j / 9; a, b, c, d = max(i-1, 0), i, i+1, min(i+2, n-1); pts.append((cr(P_[a], P_[b], P_[c], P_[d], t), cr(KEYS[a][1], KEYS[b][1], KEYS[c][1], KEYS[d][1], t), cr(KEYS[a][2], KEYS[b][2], KEYS[c][2], KEYS[d][2], t)))
    pts.append((P_[-1], KEYS[-1][1], KEYS[-1][2])); tip = pts[-1]; dv = (pts[-1][0]-pts[-2][0]).normalized()
    for f, k in ((.18, .9), (.3, .7), (.38, .4)): pts.append((tip[0]+dv*f, tip[1]*k, tip[2]*k))
    m = len(prof); vs, fs = [], []; hinge = Vector((s_*7.06, 0, zf))
    for i, (p, sx, sy) in enumerate(pts):
        a, c = pts[max(i-1, 0)][0], pts[min(i+1, len(pts)-1)][0]; tan = (c-a).normalized(); side = Vector((1, 0, 0)); up = tan.cross(side).normalized(); side = up.cross(tan).normalized()
        if up.y < 0: up = -up
        for u, v in prof: q = p + side*(u*sx) + up*(v*sy); vs.append(Vector((s_*q.x, q.y, q.z)) - hinge)
    for i in range(len(pts)-1): fs += [(i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j) for j in range(m)]
    fs += [tuple(range(m)), tuple(range((len(pts)-1)*m, len(pts)*m))]
    me = bpy.data.meshes.new('arm'); me.from_pydata(vs, [], fs); me.materials.append(ac); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(40)); e = empty(nm, hinge); e.parent = g; o = bpy.data.objects.new('arm', me); link(o, e); arms.append(e)
    # the round speaker vents on the inside of the arm
bpy.context.view_layer.update(); finish('glasses', g, tuple(arms))
