"""The counter bell of the Ask section, seen from the front: up and pressed.

python bellside.py <out dir> [pixels] [samples]
"""
import sys, time
from small import *
for n, down in (('bellup', False), ('bellpress', True)):
    t = time.time(); reset(samples=int(sys.argv[3]) if len(sys.argv) > 3 else 96); rig('sun'); g = silver(down); sky('#ffc21f', '#ffffff', .95)
    area('strip', (-26, -34, 22), size=(8, 34), energy=5200); area('strip2', (30, -26, 12), size=(5, 26), energy=2200)
    camera((0, -110, 13), (0, 0, 2.62), lens=36 * 110 / 12.4); px = int(sys.argv[2]) if len(sys.argv) > 2 else 900; render(sys.argv[1] + f'/o_{n}.png', px, px); print('TIME', n, round(time.time() - t, 1), flush=True)
