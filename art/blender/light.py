"""One light for the whole table, so every shadow falls the same way."""
from objects import *
def rig(kind):
    if kind == 'soft':
        world('#ffffff', .42); area('key', (-46, 40, 52), size=(30, 30), energy=34000, color='#fff3e4'); area('fill', (50, -30, 60), size=(60, 60), energy=6000, color='#e4ecff')
    if kind == 'sun':
        world('#dfe8ff', .55)
        L = bpy.data.lights.new('sun', 'SUN'); L.energy = 3.3; L.angle = math.radians(1.6); L.color = srgb('#fff1dc')[:3]
        o = bpy.data.objects.new('sun', L); link(o); o.rotation_euler = (math.radians(0), math.radians(-46), math.radians(-38))
        # a window for glossy things to reflect; it adds almost no diffuse light
        w = area('win', (-30, 34, 46), size=(20, 34), energy=2600, color='#ffffff'); w = w or bpy.context.scene.collection.objects[-1]; w.data.diffuse_factor = .15 if hasattr(w.data, 'diffuse_factor') else 1
        w = area('win2', (44, 20, 40), size=(8, 40), energy=900, color='#ffffff')
    if kind == 'mid':
        world('#e6edff', .5)
        L = bpy.data.lights.new('sun', 'SUN'); L.energy = 3.1; L.angle = math.radians(7); L.color = srgb('#fff1dc')[:3]
        o = bpy.data.objects.new('sun', L); link(o); o.rotation_euler = (math.radians(0), math.radians(-44), math.radians(-38))
        area('win', (-40, 46, 40), size=(26, 40), energy=4200, color='#ffffff')
