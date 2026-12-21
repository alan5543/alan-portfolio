"""The things on the hero table. Two layers each: the object (with the blue bounce of the table) and its shadow alone.

python hero.py <out dir> <names, comma separated> <pixels per cm> <samples> [table colour]
"""
import sys, time
from objects import *
from light import rig
out, names, ppc, spp = sys.argv[1], sys.argv[2].split(','), float(sys.argv[3]), int(sys.argv[4])
TABLE = sys.argv[5] if len(sys.argv) > 5 else '#2f5bff'
H = 110
#         span  rot
SET = dict(book=(30, 9), phone=(22, -11), device=(20, 13), robot=(27, 11), parcel=(30, -8), glasses=(21, 7), coffee=(24, 0), stamp=(18, 38), bell=(18, 0))
for n in names:
    span, rot = SET[n]
    for layer in ('o', 's'):
        t = time.time(); reset(samples=spp if layer == 'o' else max(24, spp // 2)); rig('sun')
        g = robot(pupils=False) if n == 'robot' else ALL[n](); g.rotation_euler.z = math.radians(rot)
        if n == 'glasses': g.location.z = 2.5
        if layer == 'o':
            gr = ground(TABLE, catcher=False); gr = gr or bpy.context.scene.collection.objects[-1]
            for o in bpy.context.scene.objects:
                if o.name.startswith('ground'): o.visible_camera = False
        else:
            ground(TABLE, catcher=True)
            for o in bpy.context.scene.objects:
                if o.type in ('MESH', 'CURVE') and not o.name.startswith('ground'): o.visible_camera = False
        px = round(span * (ppc if layer == 'o' else ppc / 2))
        camera((0, 0, H), lens=36 * H / span); render(f'{out}/{layer}_{n}.png', px, px)
        print('TIME', n, layer, px, round(time.time() - t, 1), flush=True)
