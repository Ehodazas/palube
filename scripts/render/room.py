# Valgomasis. Naudojimas: blender -b -P room.py -- <užduotis> [parametrai]
#   scena <modelis> <spalva> <skersmuo> <kiekis> <plotis> <imtys>   – redakcinis kadras (diena, prieblanda, vakaras)
#   plokste <su|be|kauke> <plotis> <imtys>                          – studijos kambarys su stalu, be jo ir stalo kaukė
#   zenklas <modelis|gaubtelis> <spalva> <plotis> <imtys>           – šviestuvas permatomame fone, apšviestas to paties kambario
#   etalonas <modelis> <skersmuo> <plotis> <imtys>                  – pilnas renderis studijos kameroje, palyginti su šeideriu
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *

WALL_Y = 1.75
def imp(asset, loc, rot=0, scale=1, parent=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASSETS, asset, asset + '.gltf'))
    new = [o for o in bpy.data.objects if o not in before]; root = empty(asset)
    for o in new:
        if o.parent is None: o.parent = root
    root.location = loc; root.rotation_euler = (0, 0, rot); root.scale = (scale,) * 3
    if parent: root.parent = parent
    return root

def area(name, loc, target, size, power, grp, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.lightgroup = grp; return o

def curtain(x0, x1, y, z0, z1, m, folds, amp, seed=1):
    rng = np.random.default_rng(seed); nx, nz = 400, 24; ph = rng.uniform(0, 6.28, 5); vs = []; fs = []
    for j in range(nz + 1):
        t = j / nz
        for i in range(nx + 1):
            u = i / nx; a = amp * (.65 + .5 * t)
            w = math.sin(u * folds * 6.283 + ph[0] + .35 * math.sin(u * 9 + ph[1] + t * .8)) + .35 * math.sin(u * folds * 2.3 * 6.283 + ph[2] + t * 1.4)
            vs.append((x0 + (x1 - x0) * u + .012 * math.sin(u * folds * 12.6 + ph[3]), y + a * w, z1 + (z0 - z1) * t))
    for j in range(nz):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('uzuolaida'); me.from_pydata(vs, [], fs); return link(me, 'uzuolaida', m)

def chair(loc, rot, parent=None):
    """Ąžuolinė kėdė: kūginės kojos, lenkta nugarėlė, lininė sėdynė."""
    c = empty('kede', loc); c.rotation_euler = (0, 0, rot); c.parent = parent   # nugarėlė +y pusėje
    for sx in (-1, 1):
        rod('koja_p', (sx * .205, -.2, 0), (sx * .185, -.175, .44), .012, .017, OAK_L, 20, c)
        rod('koja_g', (sx * .2, .235, 0), (sx * .185, .19, .45), .012, .017, OAK_L, 20, c)
        rod('koja_v', (sx * .185, .19, .44), (sx * .2, .262, .76), .017, .0125, OAK_L, 20, c)
        rod('skersinis', (sx * .186, -.17, .405), (sx * .186, .19, .405), .011, .011, OAK_L, 16, c)
    rod('skersinis_p', (-.185, -.175, .41), (.185, -.175, .41), .011, .011, OAK_L, 16, c); rod('skersinis_g', (-.185, .19, .41), (.185, .19, .41), .011, .011, OAK_L, 16, c)
    # sėdynė: suapvalinta, centre vos įdubusi
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=28, y_segments=28, size=1); vs = {}
    me = bpy.data.meshes.new('sedyne')
    for v in bm.verts:
        x, y = v.co.x, v.co.y; q = (abs(x) ** 5 + abs(y) ** 5) ** .2; m = max(abs(x), abs(y)) or 1; k = m / (q or 1)
        v.co = Vector((x * k * .232, y * k * .228 * (1 - .0 * y), .018 * (1 - max(0, (q if q < 1 else 1)) ** 6) - .006 * math.exp(-((x * x + y * y) * 3))))
    bm.to_mesh(me); bm.free(); o = link(me, 'sedyne', LINEN, True, c); o.location = (0, .0, .462)
    so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .045; so.offset = -1; b = o.modifiers.new('b', 'BEVEL'); b.width = .014; b.segments = 4; b.limit_method = 'ANGLE'
    o.modifiers.new('ss', 'SUBSURF').render_levels = 1
    # nugarėlė: lenkta lentelė
    n = 32; vs, fs = [], []
    for i in range(n + 1):
        u = i / n * 2 - 1; x = u * .232; y = .245 + .03 * (1 - u * u) + .012; hh = .058 * (1 - .28 * abs(u) ** 3)
        for yy, zz in ((0, hh), (0, -hh), (-.016, -hh), (-.016, hh)): vs.append((x, y + yy + (.012 if zz > 0 else 0), .735 + zz))
    for i in range(n):
        for k in range(4): a = i * 4 + k; b_ = i * 4 + (k + 1) % 4; fs.append((a, b_, b_ + 4, a + 4))
    fs += [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)]
    me = bpy.data.meshes.new('nugara'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = link(me, 'nugara', OAK_L, True, c); b = o.modifiers.new('b', 'BEVEL'); b.width = .006; b.segments = 3; b.limit_method = 'ANGLE'
    return c

def table(L, W=.9, T=.75, parent=None):
    g = empty('stalas'); g.parent = parent; r = .05; n = 10; pts = []
    for cx, cy, a0 in ((L / 2 - r, W / 2 - r, 0), (-L / 2 + r, W / 2 - r, 90), (-L / 2 + r, -W / 2 + r, 180), (L / 2 - r, -W / 2 + r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, T)) for x, y in pts]); ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, -.028)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('stalvirsis'); bm.to_mesh(me); bm.free(); o = link(me, 'stalvirsis', OAK, True, g)
    b = o.modifiers.new('b', 'BEVEL'); b.width = .005; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = 1.0; o.modifiers.new('n', 'WEIGHTED_NORMAL')
    ix, iy = L / 2 - .13, W / 2 - .12
    box('ryselis_p', (-ix, -iy - .01, T - .095), (ix, -iy + .012, T - .028), OAK, .002, parent=g); box('ryselis_g', (-ix, iy - .012, T - .095), (ix, iy + .01, T - .028), OAK, .002, parent=g)
    for sx in (-1, 1):
        box('ryselis_s', (sx * ix - .011, -iy, T - .095), (sx * ix + .011, iy, T - .028), OAK, .002, parent=g)
        for sy in (-1, 1): rod('koja', (sx * (ix + .03), sy * (iy + .02), 0), (sx * ix, sy * iy, T - .028), .019, .032, OAK_L, 32, g)
    return g

def still(x, y, z, kind, parent):
    if kind == 'dubenelis':
        glaze = bump_noise(mat('glazura', lin('#E9E6DF'), .22, Coat_Weight=.4), 60, .1)
        b = lathe('dubenelis', spline([(.001, .006), (.05, .006), (.052, .0), (.06, .0), (.062, .008), (.1, .035), (.128, .072), (.131, .076), (.127, .0765), (.097, .041), (.05, .013), (.001, .012)], 8), glaze, 96, parent); b.location = (x, y, z)
        imp('food_pears_asian_01', (x, y, z + .042), 0, 1.35, parent)
    else:
        imp('ceramic_vase_04', (x, y, z), 2.4, .62, parent)
        st = bump_noise(mat('akmens_mase', lin('#7C8699'), .5), 120, .2)
        for dx, dy in ((-.16, -.12), (-.27, .02)):
            c = lathe('puodelis', spline([(.001, .004), (.026, .003), (.031, .006), (.036, .03), (.0375, .07), (.0362, .0715), (.0345, .069), (.0325, .03), (.026, .01), (.001, .009)], 8), st, 64, parent); c.location = (x + dx, y + dy, z)

def build(H=2.6, L=1.8, with_table=True, with_room=True):
    global OAK, OAK_L, LINEN
    s = reset()
    OAK = pbr('azuolas', 'oak_veneer_01', 1.1, rot=(0, 0, math.pi / 2), sat=.8, val=1.12, rough_add=.02)
    OAK_L = pbr('azuolas_kojos', 'oak_veneer_01', .8, sat=.8, val=1.08, rough_add=.02)
    LINEN = pbr('linas', 'rough_linen', .22, tint=lin('#8F97A8'), tint_fac=.8, sat=.2, nor=1.4, rough_add=.2); LINEN.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = .25
    X0, X1, Y0 = -4.4, 4.5, -6.6
    if with_room:
        wall = pbr('siena', 'painted_plaster_wall', 2.2, tint=lin('#93A6CB'), tint_fac=.9, nor=.45, rough_add=.15)
        white = pbr('lubos', 'painted_plaster_wall', 2.2, tint=lin('#EEEDEA'), tint_fac=.94, nor=.3, rough_add=.2)
        floor = pbr('grindys', 'laminate_floor_02', 1.9, rot=0, sat=.72, val=1.18, rough_add=.03); trim = mat('apvadas', lin('#EDEBE6'), .4)
        wx0, wx1, wz0, wz1 = -3.75, -2.35, .0, 2.2
        for lo, hi in (((X0, WALL_Y, 0), (wx0, WALL_Y + .3, H)), ((wx1, WALL_Y, 0), (X1, WALL_Y + .3, H)), ((wx0, WALL_Y, wz1), (wx1, WALL_Y + .3, H))): box('siena', lo, hi, wall)
        # šoninis langas kairėje (už kadro): saulė ir dangaus šviesa
        sy0, sy1, sz0, sz1 = -2.75, -1.05, .5, 2.35
        for lo, hi in (((X0 - .3, Y0, 0), (X0, sy0, H)), ((X0 - .3, sy1, 0), (X0, WALL_Y + .3, H)), ((X0 - .3, sy0, 0), (X0, sy1, sz0)), ((X0 - .3, sy0, sz1), (X0, sy1, H))): box('siena_k', lo, hi, wall)
        for y in (sy0, -1.925, sy1 - .05): box('remas', (X0 - .16, y, sz0), (X0 - .1, y + .05, sz1), trim)
        box('remas', (X0 - .16, sy0, 1.75), (X0 - .1, sy1, 1.8), trim)
        box('siena_d', (X1, Y0, 0), (X1 + .2, WALL_Y, H), wall); box('siena_u', (X0, Y0 - .2, 0), (X1, Y0, H), white)
        box('grindys', (X0 - .3, Y0, -.1), (X1, WALL_Y + .3, 0), floor); box('lubos', (X0 - .3, Y0, H), (X1, WALL_Y + .3, H + .1), white)
        box('grindjuoste', (wx1, WALL_Y - .014, 0), (X1, WALL_Y, .085), trim, .003); box('grindjuoste', (X0, WALL_Y - .014, 0), (wx0, WALL_Y, .085), trim, .003)
        # langas galinėje sienoje ir lininės užuolaidos
        for x in (wx0, (wx0 + wx1) / 2 - .03, wx1 - .06): box('remas', (x, WALL_Y + .16, wz0), (x + .06, WALL_Y + .22, wz1), trim, .004)
        for z in (wz0, wz1 - .06): box('remas', (wx0, WALL_Y + .16, z), (wx1, WALL_Y + .22, z + .06), trim, .004)
        sheer = bpy.data.materials.new('tiulis'); sheer.use_nodes = True; t, b, N = nodes(sheer)
        out = t.nodes['Material Output']; tr = N('ShaderNodeBsdfTranslucent'); tp = N('ShaderNodeBsdfTransparent'); df = N('ShaderNodeBsdfDiffuse'); m1 = N('ShaderNodeMixShader'); m2 = N('ShaderNodeMixShader')
        tr.inputs[0].default_value = df.inputs[0].default_value = (.83, .81, .77, 1); m1.inputs[0].default_value = .5; m2.inputs[0].default_value = .16
        t.links.new(df.outputs[0], m1.inputs[1]); t.links.new(tr.outputs[0], m1.inputs[2]); t.links.new(m1.outputs[0], m2.inputs[1]); t.links.new(tp.outputs[0], m2.inputs[2]); t.links.new(m2.outputs[0], out.inputs[0])
        curtain(wx0 - .14, wx0 + .62, WALL_Y - .09, .012, 2.29, sheer, 8, .03, 3); curtain(wx1 - .5, wx1 + .16, WALL_Y - .09, .012, 2.29, sheer, 7, .03, 8)
        rod('karnizas', (wx0 - .25, WALL_Y - .09, 2.305), (wx1 + .25, WALL_Y - .09, 2.305), .011, .011, mat('karnizas', lin('#2A2B30'), .4), 20)
        # vaizdas už lango: ryškus dangus ir išblukusi sodo žaluma
        ex = bpy.data.materials.new('laukas'); ex.use_nodes = True; t = ex.node_tree; t.nodes.clear(); N2 = lambda k, **kw: _nn(t, k, **kw)
        tc = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); nz = t.nodes.new('ShaderNodeTexNoise'); ad = t.nodes.new('ShaderNodeMath'); rp = t.nodes.new('ShaderNodeValToRGB'); em = t.nodes.new('ShaderNodeEmission'); o2 = t.nodes.new('ShaderNodeOutputMaterial')
        nz.inputs['Scale'].default_value = 1.1; nz.inputs['Detail'].default_value = 1.5; ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .75
        t.links.new(tc.outputs['Object'], sp.inputs[0]); t.links.new(tc.outputs['Object'], nz.inputs['Vector']); t.links.new(nz.outputs['Fac'], ad.inputs[0]); t.links.new(sp.outputs[2], ad.inputs[2])
        mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1.6; mr.inputs['From Max'].default_value = 1.8; t.links.new(ad.outputs[0], mr.inputs[0]); t.links.new(mr.outputs[0], rp.inputs[0])
        e = rp.color_ramp.elements; e[0].position = .18; e[0].color = (.2, .26, .16, 1); e[1].position = .75; e[1].color = (.88, .95, 1, 1); k = e.new(.45); k.color = (.38, .46, .32, 1); k = e.new(.58); k.color = (.75, .83, .86, 1)
        em.inputs[1].default_value = 3.2; t.links.new(rp.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], o2.inputs[0])
        bx = box('laukas', (-7, 4.2, -2.2), (1.5, 4.25, 4.4), ex); bx.lightgroup = 'win'
        area('galinis_langas', ((wx0 + wx1) / 2, WALL_Y + .35, 1.2), ((wx0 + wx1) / 2, 0, 1.0), (1.3, 2.1), 60, 'win', (.96, .98, 1))
        area('soninis_langas', (X0 - .35, -1.9, 1.45), (0, -1.5, 1.2), (1.7, 1.9), 215, 'fill', (.97, .985, 1))
        area('uz_kameros', (.8, Y0 + .1, 1.6), (.6, 0, 1.2), (3.2, 2), 62, 'fill', (1, .99, .97))
        sl = bpy.data.lights.new('saule', 'SUN'); sl.energy = 9; sl.angle = .012; sl.color = (1, .9, .76); so = bpy.data.objects.new('saule', sl); s.collection.objects.link(so); so.lightgroup = 'sun'
        so.rotation_euler = Vector((1.0, .62, -.17)).to_track_quat('-Z', 'Y').to_euler()
        # komoda su keliais daiktais
        imp('modern_wooden_cabinet', (2.32, WALL_Y - .3, 0), 0, .92)
        tz = .68 * .92
        imp('ceramic_vase_02', (1.62, WALL_Y - .3, tz), .4, 1); imp('ceramic_vase_01', (1.94, WALL_Y - .27, tz), 1.2, .72)
        for i, (c, w) in enumerate((('#7A1230', .25), ('#D9D4C8', .235), ('#3E4B6B', .22))): box('knyga', (2.75 - w / 2 + .01 * i, WALL_Y - .42 + .012 * i, tz + .028 * i), (2.75 + w / 2 + .01 * i, WALL_Y - .42 + .17 + .006 * i, tz + .028 * (i + 1) - .002), mat('knyga', lin(c), .7), .002)
    if with_room:  # paveikslas virš komodos: savas abstraktas – horizontas, stalas, šviesos apskritimas
        px0, px1, pz0, pz1 = 1.5, 2.2, 1.12, 2.02; y = WALL_Y
        box('remas_p', (px0, y - .032, pz0), (px1, y, pz1), OAK_L, .003)
        box('pasportas', (px0 + .022, y - .034, pz0 + .022), (px1 - .022, y - .02, pz1 - .022), bump_noise(mat('popierius', lin('#EFECE4'), .9), 700, .15))
        box('spaudas1', (px0 + .12, y - .0345, pz0 + .14), (px1 - .12, y - .03, pz0 + .40), mat('sp1', lin('#7A1230'), .9)); box('spaudas2', (px0 + .12, y - .0345, pz0 + .41), (px1 - .12, y - .03, pz1 - .14), mat('sp2', lin('#C3CBDD'), .9))
        d = lathe('spaudas3', [(0, 0), (.115, 0)], mat('sp3', lin('#E9C46E'), .9), 96); d.location = ((px0 + px1) / 2 + .04, y - .0352, pz0 + .60); d.rotation_euler = (math.pi / 2, 0, 0)
    grp = empty('GRUPE')
    if with_table:
        table(L, parent=grp); T = .75
        chair((-L / 2 + .37, .56, 0), .06, grp); chair((L / 2 - .37, .60, 0), -.12, grp)
        still(-L / 2 + .40, -.04, T, 'dubenelis', grp); still(L / 2 - .24, .06, T, 'vaza', grp)
    return s

MODES = {  # tos pačios scenos skirtingas šviesos mišinys: lempa visur ta pati, keičiasi tik dangus ir ekspozicija
    'diena': dict(win=(1.05, 1.03, 1), fill=(1.05, 1.03, 1), sun=(1.1, 1.05, 1), lamp=K2700 * 1.4, exposure=1.35),
    'prieblanda': dict(win=(.10, .125, .17), fill=(.08, .098, .13), lamp=K2700 * 1.4, exposure=2.8),
    'vakaras': dict(win=(.006, .009, .016), fill=(.007, .009, .014), lamp=K2700 * 1.4, exposure=5.0),
}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    if a[0] == 'scena':
        model, color, D, n, W, S = a[1], a[2], float(a[3]), int(a[4]), int(a[5]), int(a[6]); L = 1.8; H = 2.6
        build(H, L); g = .70
        for i in range(n): hang(model, L * ((i + .5) / n - .5), .75 + g, H, D, color, 1.0)
        camera((1.35, -4.75, 1.3), (-.12, 0, 1.3), 36, shift=(0, -.012))
        Lr = render_layers(f's_{model}{int(D*100)}_{color}', W, int(W * 2 / 3), S)
        for k, v in MODES.items(): save(agx(mix(Lr, **v)), os.path.join(OUT, f'scena_{model}{int(D*100)}_{color}_{k}.png'))

    # Studijos kamera: tiesiai priešais, 6 m atstumu; stalo plokštumoje (y = 0) mastelis pastovus.
    def ortho(wm, zc, xc=0): c = camera((0, -6, 1.25), (0, 0, 1.25), 36 * 6 / wm, shift=(xc / wm, (zc - 1.25) / wm)); c.data.sensor_fit = 'HORIZONTAL'
    if a[0] == 'plokste':
        kind, W, S = a[1], int(a[2]), int(a[3]); WM, ZC, HM = 6.8, 1.35, 3.1
        build(3.4, 2.8, with_table=kind != 'be', with_room=kind != 'kauke'); ortho(WM, ZC)
        render_layers('pl_' + kind, W, round(W * HM / WM), S, () if kind == 'kauke' else ('win', 'fill', 'sun'), transparent=kind == 'kauke', gbuf=kind != 'kauke')
    if a[0] == 'zenklas':
        model, color, W, S = a[1], a[2], int(a[3]), int(a[4]); build(2.6, 1.8)
        for o in bpy.data.objects: o.visible_camera = False
        before = set(bpy.data.objects); D = .45 if model != 'burbulas' else .22
        hang('dubuo' if model == 'gaubtelis' else model, 0, 1.45, 2.6, D, color, 1.0)
        for o in set(bpy.data.objects) - before: o.visible_camera = (o.name.startswith('lubu') if model == 'gaubtelis' else not o.name.startswith(('lubu', 'laidas')))
        if model == 'gaubtelis': ortho(.16, 2.58); asp = .5
        else: ortho(D * 1.08, 1.45 + D * (.27 if model == 'dubuo' else .55)); asp = .62 if model == 'dubuo' else 1.12
        render_layers(f'zn_{model}_{color}', W, round(W * asp), S, ('win', 'fill', 'lamp'), transparent=True)
    if a[0] == 'etalonas':
        model, D, W, S = a[1], float(a[2]), int(a[3]), int(a[4]); build(2.6, 1.8)
        for x in (-.45, .45): hang(model, x, 1.45, 2.6, D, 'vysnine', 1.0)
        ortho(6.8, 1.35); L = render_layers('et_' + model, W, round(W * 3.1 / 6.8), S)
        for k, v in MODES.items(): save(agx(mix(L, **v)), os.path.join(OUT, f'etalonas_{model}_{k}.png'))
