# Produktų kadrai. Naudojimas: blender -b -P product.py -- <modelis> <kadras> <spalva> <plotis> <imtys>
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
model, view, color, W, S = sys.argv[sys.argv.index('--') + 1:][:5]; W, S = int(W), int(S)
s = reset()
D = .45 if model == 'dubuo' else .22
# fonas: lenkta siena, tos pačios mėlynos kaip parduotuvės siena
bg = pbr('fonas', 'painted_plaster_wall', 1.6, tint=lin('#9AACD0'), tint_fac=.93, nor=.5)
me = bpy.data.meshes.new('fonas'); v = [(-4, 1.3, -3), (4, 1.3, -3), (4, 1.3, 3), (-4, 1.3, 3)]; me.from_pydata(v, [], [(0, 1, 2, 3)]); link(me, 'fonas', bg, False)
root, H = hang(model, 0, 0, 1.6, D, color, 1.0, canopy=False)
def area(name, loc, target, size, power, grp, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col
    o = bpy.data.objects.new(name, l); s.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.lightgroup = grp; return o
area('langas', (-1.9, -1.1, .9), (0, 0, .1), (1.1, 1.6), 42, 'win', (1, .98, .95))
area('uzpildas', (2.4, -1.6, .2), (0, 0, .1), (2, 2), 7, 'fill', (.9, .95, 1))
c = H / 2
if view == 'priekis': camera((0, -3.2, c - .02), (0, 0, c + D * .16), 118 if model == 'dubuo' else 232); asp = 1.25
elif view == 'trys-ketvirciai':  # „Dubuo“ iš žemiau, kad matytųsi gaubto gylis ir lemputė
    if model == 'dubuo': camera((1.15, -2.0, -1.0), (0, 0, c + .03), 104)
    else: camera((1.25 * D / .45, -2.2 * D / .45, -.42 * D / .45), (0, 0, c + D * .12), 108)
    asp = 1.25
else:
    if model == 'dubuo': camera((.16, -.5, H + .1), (.004, 0, H - .035), 85, fstop=5.6, focus=.5)
    else: camera((.13, -.42, H + .045), (.004, 0, H - .03), 85, fstop=6.3, focus=.41)
    asp = 1
L = render_layers(f'p_{model}_{view}_{color}', W, int(W * asp), S, ('win', 'fill', 'lamp'))
on = .16 if view != 'detale' else .05
save(agx(mix(L, win=(1, 1, 1), fill=(1, 1, 1), lamp=K2700 * on * (1.5 if model == 'burbulas' else 1), exposure=2.3)), os.path.join(OUT, f'prod_{model}_{view}_{color}.png'))
save(agx(mix(L, win=(1, 1, 1), fill=(1, 1, 1), exposure=2.3)), os.path.join(OUT, f'prod_{model}_{view}_{color}_isj.png'))
