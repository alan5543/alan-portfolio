"""The larger object of each project section, lit on that section's own colour.

python scenes.py <out dir> <names> [scale] [samples]
"""
import sys, time
from objects import *
from light import rig
out = sys.argv[1]; only = sys.argv[2].split(','); k = float(sys.argv[3]) if len(sys.argv) > 3 else 1; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 64
H = 110
JOBS = dict(
  openbook=(lambda: openbook(), 35, 66, '#ffb52b', 0), phoneblank=(lambda: phone(tex=None), 20, 90, '#124324', 0),
  deviceup=(lambda: device(screen=False), 20, 90, '#c9baff', 0), devicedown=(lambda: device(pressed=True, screen=False), 20, 90, '#c9baff', 0),
  robothuman=(lambda: robot(pupils=False), 27, 66, '#8ed8ff', 0), robotphi=(lambda: robot(pupils=False, tag='name2.png'), 27, 66, '#8ed8ff', 0),
  parcelor=(lambda: parcel(), 30, 66, '#ff6a1f', 0))
for n in only:
    f, span, ppc, col, rot = JOBS[n]
    for layer in ('o', 's'):
        t = time.time(); reset(samples=spp if layer == 'o' else 32); rig('sun'); g = f(); g.rotation_euler.z = math.radians(rot)
        ground(col, catcher=(layer == 's'))
        for o in bpy.context.scene.objects:
            isg = o.name.startswith('ground')
            if layer == 'o' and isg: o.visible_camera = False
            if layer == 's' and not isg and o.type in ('MESH', 'CURVE'): o.visible_camera = False
        px = round(span * ppc * k * (1 if layer == 'o' else .5)); camera((0, 0, H), lens=36 * H / span); render(f'{out}/{layer}_{n}.png', px, px)
        print('TIME', n, layer, px, round(time.time() - t, 1), flush=True)
