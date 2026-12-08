# Bendras „Palubės“ scenos aprašas: šviestuvai iš matmenų, kambarys, medžiagos, sluoksniai.
# Vienetai – metrai. x į dešinę, y gilyn nuo kameros, z aukštyn. Stalo centras y = 0.
import bpy, bmesh, math, os, numpy as np
from mathutils import Vector, Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, '.tools', 'assets')
OUT = os.path.join(ROOT, '.tools', 'out')
os.makedirs(OUT, exist_ok=True)

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

COLORS = {'vysnine': '#7A1230', 'sviestine': '#E6CF94', 'grafito': '#33363B'}

# ---------- scena ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .03
    s.cycles.max_bounces = 10
    s.cycles.diffuse_bounces = 5
    s.cycles.glossy_bounces = 4
    s.cycles.transmission_bounces = 6
    s.cycles.sample_clamp_indirect = 6
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = .5
    s.render.use_persistent_data = False
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[1].default_value = 0
    return s

def camera(loc, target, lens=50, shift=(0, 0), fstop=None, focus=None):
    s = bpy.context.scene
    cam = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', cam); s.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = lens; cam.shift_x, cam.shift_y = shift; cam.clip_start = .01
    if fstop:
        cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop
        cam.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    s.camera = o
    return o

# ---------- medžiagos ----------
def mat(name, color=(.8, .8, .8, 1), rough=.5, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m

def nodes(m):
    t = m.node_tree
    return t, t.nodes['Principled BSDF'], lambda kind, **kw: _n(t, kind, **kw)
def _n(t, kind, **kw):
    n = t.nodes.new(kind)
    for k, v in kw.items(): setattr(n, k, v)
    return n

def bump_noise(m, scale, strength, detail=3, dist=.0005):
    t, b, N = nodes(m)
    tc = N('ShaderNodeTexCoord'); nz = N('ShaderNodeTexNoise'); bp = N('ShaderNodeBump')
    nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = detail
    bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist
    t.links.new(tc.outputs['Object'], nz.inputs['Vector']); t.links.new(nz.outputs['Fac'], bp.inputs['Height'])
    t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def pbr(name, asset, size, rot=0, tint=None, tint_fac=0, sat=1, val=1, rough_add=0, nor=1, coat=0):
    """Poly Haven tekstūra, projektuojama „box“ būdu tikru masteliu (size – vienos plytelės plotis, m)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    t, b, N = nodes(m)
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / size,) * 3; mp.inputs['Rotation'].default_value = rot if isinstance(rot, tuple) else (0, 0, rot)
    t.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(key, cs):
        n = N('ShaderNodeTexImage', projection='BOX', projection_blend=.1)
        n.image = bpy.data.images.load(os.path.join(ASSETS, asset, key + '.jpg'), check_existing=True)
        n.image.colorspace_settings.name = cs; t.links.new(mp.outputs['Vector'], n.inputs['Vector']); return n
    d, r, n = img('diff', 'sRGB'), img('rough', 'Non-Color'), img('nor', 'Non-Color')
    hs = N('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val
    t.links.new(d.outputs['Color'], hs.inputs['Color']); col = hs.outputs['Color']
    if tint:
        mx = N('ShaderNodeMix', data_type='RGBA', blend_type='MIX'); mx.inputs[0].default_value = tint_fac
        t.links.new(col, mx.inputs[6]); mx.inputs[7].default_value = tint; col = mx.outputs[2]
    t.links.new(col, b.inputs['Base Color'])
    ma = N('ShaderNodeMath', operation='ADD', use_clamp=True); ma.inputs[1].default_value = rough_add
    t.links.new(r.outputs['Color'], ma.inputs[0]); t.links.new(ma.outputs[0], b.inputs['Roughness'])
    nm = N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nor
    # „Box“ projekcijai tangentinė erdvė netiksli, todėl naudojamas aukščio reljefas iš normalės mėlyno kanalo ir spalvos
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25 * nor; bp.inputs['Distance'].default_value = .0015
    bw = N('ShaderNodeRGBToBW'); t.links.new(d.outputs['Color'], bw.inputs[0]); t.links.new(bw.outputs[0], bp.inputs['Height'])
    t.links.new(bp.outputs['Normal'], b.inputs['Normal']); t.nodes.remove(nm); t.nodes.remove(n)
    b.inputs['Coat Weight'].default_value = coat
    return m

# ---------- geometrija ----------
def link(me, name, m=None, smooth=True, parent=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o

def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); o.location = loc; bpy.context.scene.collection.objects.link(o); return o

def box(name, lo, hi, m, bevel=0, seg=3, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    c = [(a + b) / 2 for a, b in zip(lo, hi)]; s = [b - a for a, b in zip(lo, hi)]
    for v in bm.verts: v.co = Vector([v.co[i] * s[i] for i in range(3)])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(me, name, m, False, parent); o.location = c
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = True
    return o

def lathe(name, pts, m, seg=128, parent=None):
    """Sukinys iš (r, z) profilio."""
    vs, fs = [], []
    for r, z in pts:
        for i in range(seg):
            a = 2 * math.pi * i / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(pts) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            fs.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return link(me, name, m, True, parent)

def rod(name, a, b, r0, r1, m, seg=24, parent=None):
    a, b = Vector(a), Vector(b); L = (b - a).length
    o = lathe(name, [(0, 0), (r0 * .8, 0), (r0, r0 * .2), (r1, L - r1 * .2), (r1 * .8, L), (0, L)], m, seg, parent)
    o.location = a; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); return o

# ---------- šviestuvai ----------
def cord_mat(color='#7A1230'):
    m = mat('laidas', lin(color), .85, Sheen_Weight=.4)
    t, b, N = nodes(m)
    tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); at = N('ShaderNodeMath', operation='ARCTAN2')
    t.links.new(tc.outputs['Object'], sp.inputs[0]); t.links.new(sp.outputs[1], at.inputs[0]); t.links.new(sp.outputs[0], at.inputs[1])
    hs = []
    for sgn in (1, -1):  # dvi priešingos pynės gijos
        z = N('ShaderNodeMath', operation='MULTIPLY'); z.inputs[1].default_value = sgn * 1500
        a = N('ShaderNodeMath', operation='MULTIPLY_ADD'); a.inputs[1].default_value = 6
        s = N('ShaderNodeMath', operation='SINE')
        t.links.new(sp.outputs[2], z.inputs[0]); t.links.new(at.outputs[0], a.inputs[0]); t.links.new(z.outputs[0], a.inputs[2]); t.links.new(a.outputs[0], s.inputs[0]); hs.append(s)
    mx = N('ShaderNodeMath', operation='MAXIMUM'); t.links.new(hs[0].outputs[0], mx.inputs[0]); t.links.new(hs[1].outputs[0], mx.inputs[1])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .0006
    t.links.new(mx.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def paint(color):
    m = mat('dazai_' + color, lin(COLORS.get(color, color)), .38, Coat_Weight=.15, Coat_Roughness=.25)
    return bump_noise(m, 900, .12, 2, .0002)

def emission(name, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial'); e.inputs[1].default_value = strength
    t.links.new(e.outputs[0], o.inputs[0]); return m

def spline(pts, n=10):
    """Catmull-Rom per (r, z) taškus."""
    P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; a, b, c, d = (np.array(P[j], float) for j in (i - 1, i, i + 1, i + 2))
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [pts[-1]]

def dubuo(D=.45, color='vysnine', on=1.0, parent=None):
    """Sukinys iš metalo. Z = 0 – apatinis kraštas; aukštis su kakleliu 0,533 D."""
    root = empty('dubuo'); R = D / 2; H = D * .533; s = D / .45; root.parent = parent
    neck = .034 * s; Hs = H - neck; th = .0013
    e = 2.25
    arc = [(R * math.sin(a) ** (2 / e), Hs * math.cos(a) ** (2 / e)) for a in np.linspace(.085, math.pi / 2, 64)]
    outer = [(r, z) for r, z in arc]
    rim = [(R + .0016, .0004), (R + .0024, -.001), (R + .0018, -.0026), (R + .0002, -.003), (R - .0014, -.0024)]
    inner = [(max(r - th, .001), z - th) for r, z in reversed(arc)]
    P = paint(color)
    lathe('gaubtas', outer + rim[:3], P, 192, root)
    lathe('krastas', rim[2:] + [(R - th, -.0012)], P, 192, root)
    enamel = mat('emale', (.86, .85, .82, 1), .42, Coat_Weight=.1)
    lathe('vidus', [(R - th, -.0012)] + inner, enamel, 192, root)
    r0 = arc[0][0]; z0 = arc[0][1]
    nk = spline([(r0 + .006 * s, z0 - .0035), (r0 + .0045 * s, z0 + .002), (.021 * s, z0 + .005 * s), (.0195 * s, z0 + .02 * s), (.0185 * s, H - .006 * s), (.014 * s, H - .0015 * s), (.0055, H)], 8)
    metal = mat('zalvaris', (.62, .42, .2, 1), .28, Metallic=1)
    lathe('kaklelis', nk, P, 96, root)
    lathe('ziedas', [(.0198 * s, z0 + .0125 * s), (.0212 * s, z0 + .0133 * s), (.0212 * s, z0 + .0157 * s), (.0198 * s, z0 + .0165 * s)], metal, 96, root)
    rod('lizdas', (0, 0, z0 + .002), (0, 0, z0 - .045), .02, .019, mat('lizdas', (.75, .74, .7, 1), .5), 48, root)
    zb = z0 - .045 - .045
    bulb = lathe('lempute', spline([(0.0005, zb - .038), (.02, zb - .0335), (.034, zb - .014), (.0375, zb + .004), (.033, zb + .022), (.02, zb + .039), (.0135, zb + .05)], 8), None, 64, root)
    bulb.data.materials.append(emission('sviesa', 100 * on) if on else mat('lempute_off', (.9, .9, .88, 1), .35))
    if on: bulb.lightgroup = 'lamp'
    return root, H

def burbulas(D=.22, on=1.0, color='vysnine', parent=None):
    """Opalinio stiklo gaubtas. Aukštis su laikikliu 1,09 D."""
    root = empty('burbulas'); root.parent = parent; R = D / 2; s = D / .22; H = D * 1.09
    hb = R * .97; a0 = math.asin(.027 * s / R)
    pts = [(R * math.sin(a), hb * (1 - math.cos(a))) for a in np.linspace(.004, math.pi - a0, 96)]
    ztop = pts[-1][1]
    m = bpy.data.materials.new('opalas'); m.use_nodes = True; t, b, N = nodes(m)
    b.inputs['Base Color'].default_value = (.88, .88, .86, 1); b.inputs['Roughness'].default_value = .16
    b.inputs['Subsurface Weight'].default_value = .85; b.inputs['Subsurface Radius'].default_value = (1, .95, .85); b.inputs['Subsurface Scale'].default_value = .03 * s; b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .03
    if on:  # stiklo paviršius šviečia: ryškiau ties viduriu, tamsiau pakraštyje, kaip per 3 mm opalą
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
        rp = N('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = 0; rp.inputs['From Max'].default_value = 1
        rp.inputs['To Min'].default_value = 7.5 * on / s ** 2; rp.inputs['To Max'].default_value = 4.4 * on / s ** 2
        t.links.new(lw.outputs['Facing'], rp.inputs['Value'])
        b.inputs['Emission Color'].default_value = (1, 1, 1, 1); t.links.new(rp.outputs['Result'], b.inputs['Emission Strength'])
    g = lathe('stiklas', pts, m, 192, root)
    if on: g.lightgroup = 'lamp'
    P = paint(color); metal = mat('zalvaris', (.62, .42, .2, 1), .28, Metallic=1)
    lathe('laikiklis', spline([(.0335 * s, ztop - .004 * s), (.034 * s, ztop + .001), (.0335 * s, ztop + .006 * s), (.029 * s, ztop + .0095 * s), (.0185 * s, ztop + .0115 * s), (.0178 * s, H - .005 * s), (.014 * s, H - .001), (.0055, H)], 8), P, 96, root)
    lathe('ziedas', [(.0342 * s, ztop + .0005), (.0354 * s, ztop + .0012), (.0354 * s, ztop + .0032), (.0342 * s, ztop + .0039)], metal, 96, root)
    return root, H

def hang(kind, x, zbottom, ceiling, D, color, on, y=0, canopy=True):
    root, H = dubuo(D, color, on) if kind == 'dubuo' else burbulas(D, on, color)
    root.location = (x, y, zbottom)
    c = lathe('laidas', [(.0031, 0), (.0031, ceiling - zbottom - H + .004)], cord_mat(), 32); c.location = (x, y, zbottom + H - .004)
    if canopy:
        q = lathe('lubu_gaubtelis', spline([(.0035, -.03), (.012, -.0295), (.05, -.024), (.0555, -.018), (.056, 0)], 8), paint(color), 96); q.location = (x, y, ceiling)
    return root, H

# ---------- apdaila ir sluoksniai ----------
def render_layers(tag, w, h, samples, groups=('win', 'fill', 'sun', 'lamp'), transparent=False, gbuf=False):
    """Renderiuoja, atskirai išvalo kiekvieno šviesos šaltinio sluoksnį ir grąžina {grupė: HxWx4 float32}."""
    s = bpy.context.scene; vl = s.view_layers[0]
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.cycles.samples = samples; s.render.film_transparent = transparent
    s.cycles.use_denoising = False; vl.cycles.denoising_store_passes = True
    if gbuf: vl.use_pass_position = vl.use_pass_normal = vl.use_pass_diffuse_color = True
    for g in groups:
        if g not in [x.name for x in vl.lightgroups]: vl.lightgroups.add(name=g)
    s.use_nodes = True; t = s.node_tree; t.nodes.clear()
    rl = t.nodes.new('CompositorNodeRLayers'); fo = t.nodes.new('CompositorNodeOutputFile')
    fo.base_path = OUT; fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '32'; fo.format.color_mode = 'RGBA'
    fo.file_slots.clear(); names = []
    def slot(name, sock):
        fo.file_slots.new(f'{tag}_{name}_'); t.links.new(sock, fo.inputs[-1]); names.append(name)
    for g in groups:
        dn = t.nodes.new('CompositorNodeDenoise'); dn.use_hdr = True
        t.links.new(rl.outputs['Combined_' + g], dn.inputs['Image'])
        t.links.new(rl.outputs['Denoising Normal'], dn.inputs['Normal']); t.links.new(rl.outputs['Denoising Albedo'], dn.inputs['Albedo'])
        slot(g, dn.outputs[0])
    slot('alpha', rl.outputs['Alpha'])
    if gbuf:
        slot('pos', rl.outputs['Position']); slot('nor', rl.outputs['Normal']); slot('alb', rl.outputs['Denoising Albedo'])
    cp = t.nodes.new('CompositorNodeComposite'); t.links.new(rl.outputs['Image'], cp.inputs[0])
    s.frame_set(1); bpy.ops.render.render()
    return {n: load(f'{tag}_{n}') for n in names}

def load(tag):
    f = os.path.join(OUT, f'{tag}_0001.exr'); im = bpy.data.images.load(f, check_existing=False)
    im.colorspace_settings.name = 'Non-Color'; w, h = im.size
    a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1]

def agx(x, punch=1.12, sat=1.12):
    """AgX (Wrensch artinys). Ta pati kreivė naudojama ir studijos šeideryje."""
    M = np.array([[.842479062253094, .0784335999999992, .0792237451477643], [.0423282422610123, .878468636469772, .0791661274605434], [.0423756549057051, .0784336, .879142973793104]])
    I = np.array([[1.19687900512017, -.0980208811401368, -.0990297440797205], [-.0528968517574562, 1.15190312990417, -.0989611768448433], [-.0529716355144438, -.0980434501171241, 1.15107367264116]])
    v = np.maximum(x, 0) @ M.T
    v = np.clip((np.log2(np.maximum(v, 1e-10)) + 12.47393) / 16.5, 0, 1); v2 = v * v; v4 = v2 * v2
    v = 15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + .4298 * v2 + .1191 * v - .00232
    l = (np.maximum(v, 0) ** punch); lum = l @ np.array([.2126, .7152, .0722]); l = lum[..., None] + sat * (l - lum[..., None])
    return np.clip(l @ I.T, 0, 1)

def save(arr, path):
    h, w = arr.shape[:2]
    if arr.shape[2] == 3: arr = np.dstack([arr, np.ones((h, w))])
    im = bpy.data.images.new('o', w, h, alpha=True); im.colorspace_settings.name = 'Non-Color'
    im.alpha_mode = 'CHANNEL_PACKED'
    im.pixels.foreach_set(arr[::-1].astype(np.float32).ravel()); im.filepath_raw = path; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)

# Šviesos spalvos (tiesinės, normuotos pagal šviesį)
K2700 = np.array([1.42, .93, .40]); K3000 = np.array([1.35, .95, .50]); K4000 = np.array([1.16, .98, .78])
def mix(L, win=(0, 0, 0), fill=(0, 0, 0), sun=(0, 0, 0), lamp=(0, 0, 0), exposure=1):
    o = 0
    for k, c in dict(win=win, fill=fill, sun=sun, lamp=lamp).items():
        if k in L: o = o + L[k][..., :3] * np.array(c)
    return o * exposure
