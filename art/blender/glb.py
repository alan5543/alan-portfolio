"""The glasses with their temples open, for the live 3D view.

python glb.py <out file.glb>
"""
import sys
from objects import *
reset(samples=1); g = glasses(folded=False, k=.012)
for o in list(bpy.context.scene.objects):
    if o.name.startswith('temple') or o.name.startswith('prof'): bpy.data.objects.remove(o)
ac = bpy.data.materials['acetate']; zf = -.012 * 49
def cr(a, b, c, d, t): return .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
KEYS = [((7.06, 1.62, zf + .05), 1.0, 1.0), ((7.2, 1.62, -2.6), 1.0, 1.0), ((7.26, 1.6, -6.2), .92, .9), ((7.16, 1.5, -9.4), .84, .78), ((7.02, .95, -11.7), .8, .66), ((6.86, -.35, -13.5), .8, .58), ((6.7, -1.75, -14.6), .78, .5)]
def rr(w, h, r, n=5):
    out = []
    for cx, cy, a0 in ((w / 2 - r, -h / 2 + r, -90), (w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out
prof = rr(.44, 1.32, .19)
for s_ in (1, -1):
    vs, fs, rows = [], [], []
    n = len(KEYS); steps = 9
    P = [Vector(k[0]) for k in KEYS]
    pts = []
    for i in range(n - 1):
        for j in range(steps):
            t = j / steps; a, b, c, d = (max(i - 1, 0), i, i + 1, min(i + 2, n - 1))
            pts.append((cr(P[a], P[b], P[c], P[d], t), cr(KEYS[a][1], KEYS[b][1], KEYS[c][1], KEYS[d][1], t), cr(KEYS[a][2], KEYS[b][2], KEYS[c][2], KEYS[d][2], t)))
    pts.append((P[-1], KEYS[-1][1], KEYS[-1][2]))
    # round the tip off
    tip = pts[-1]; dirv = (pts[-1][0] - pts[-2][0]).normalized()
    for f, k in ((.18, .9), (.3, .7), (.38, .4)): pts.append((tip[0] + dirv * f, tip[1] * k, tip[2] * k))
    m = len(prof)
    for i, (p, sx, sy) in enumerate(pts):
        a = pts[max(i - 1, 0)][0]; c = pts[min(i + 1, len(pts) - 1)][0]; tan = (c - a).normalized(); side = Vector((1, 0, 0)); up = tan.cross(side).normalized(); side = up.cross(tan).normalized()
        if up.y < 0: up = -up
        for (u, v) in prof: q = p + side * (u * sx) + up * (v * sy); vs.append((s_ * q.x, q.y, q.z))
    for i in range(len(pts) - 1):
        for j in range(m):
            f = (i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j); fs.append(f if s_ < 0 else f[::-1])
    e = (len(pts) - 1) * m; fs.append(tuple(range(e, e + m)) if s_ < 0 else tuple(range(e, e + m))[::-1])
    me = bpy.data.meshes.new('arm'); me.from_pydata(vs, [], fs); me.materials.append(ac); o = bpy.data.objects.new('arm', me); link(o, g)
    for pl in me.polygons: pl.use_smooth = True
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(40))
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if o.type in ('MESH', 'CURVE') and not o.hide_render: o.select_set(True)
bpy.context.view_layer.objects.active = [o for o in bpy.context.selected_objects if o.type == 'MESH'][0]
bpy.ops.object.convert(target='MESH')
for o in list(bpy.context.selected_objects):
    k = o.data.materials[0].name.split('.')[0]; lim = dict(acetate=2600, lens=420, hin=110).get(k, 900)
    if o.name.startswith('arm') or len(o.data.polygons) <= lim: continue
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = lim / len(o.data.polygons)
    with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='d')
by = {}
for o in bpy.context.selected_objects: by.setdefault(o.data.materials[0].name.split('.')[0], []).append(o)
n = 0
for m, objs in by.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = m
    n += len(o.data.polygons); print('MAT', m, len(o.data.polygons), len(o.data.vertices))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False, export_animations=False, export_cameras=False, export_lights=False)
