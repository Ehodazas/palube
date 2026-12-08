# Iš EXR sluoksnių paruošia studijos tekstūras: .tools/out/pack/*.png. Toliau – pack.mjs (WebP).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
PK = os.path.join(OUT, 'pack'); os.makedirs(PK, exist_ok=True)
WM, Z0, HM = 6.8, -.2, 3.1
DAY = dict(win=(1.05, 1.03, 1), fill=(1.05, 1.03, 1), sun=(1.1, 1.05, 1)); DUSK = dict(win=(.10, .125, .17), fill=(.08, .098, .13))
MAXD, MAXK = 4.0, .5
g = lambda x, m: np.clip(x / m, 0, 1) ** (1 / 2.2)
def layers(kind):
    L = {k: load(f'pl_{kind}_{k}') for k in ('win', 'fill', 'sun')}
    alb = np.clip(load(f'pl_{kind}_alb')[..., :3], 0, 1); pos = load(f'pl_{kind}_pos')[..., :3]; nor = load(f'pl_{kind}_nor')[..., :3]
    gb = np.dstack([np.clip((pos[..., 1] + 1) / 3, 0, 1), nor[..., 0] * .5 + .5, nor[..., 2] * .5 + .5])
    return g(mix(L, **DAY), MAXD), g(mix(L, **DUSK), MAXK), alb ** (1 / 2.2), gb
d, k, a, gb = layers('be'); h, w = d.shape[:2]
save(np.vstack([d, k, a]), PK + '/kambarys.png'); save(gb[::2, ::2], PK + '/kambarys-g.png')
d, k, a, gb = layers('su'); m = load('pl_kauke_alpha')[..., :1].repeat(3, 2)
# stalo langas: x ±1,6 m, z nuo −0,2 iki 1,2 m
px = w / WM; x0, x1 = round((WM / 2 - 1.6) * px), round((WM / 2 + 1.6) * px); y0 = h - round(1.4 * px)
c = lambda t: t[y0:, x0:x1]
# Stalo ir kėdžių aplinkos šešėlis ant grindų ir sienos: suglodintas santykis „su stalu / be stalo“ (be saulės, be baldų kontūrų)
def blur(x, r):
    for ax in (0, 1):
        q = np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(x.ndim)], 'edge').cumsum(ax, dtype=np.float64); n = x.shape[ax]
        x = (np.take(q, range(2 * r + 1, n + 2 * r + 1), ax) - np.take(q, range(0, n), ax)) / (2 * r + 1)
    return x
nB, pB = load('pl_be_nor')[..., :3], load('pl_be_pos')[..., :3]; flat = ((nB[..., 2] > .95) & (pB[..., 2] < .03)) | ((nB[..., 1] < -.95) & (pB[..., 1] > 1.70))
wt = (flat & (m[..., 0] < .02)).astype(float)[..., None]; amb = lambda q: sum(load(f'pl_{q}_{e}')[..., :3] for e in ('win', 'fill')).mean(-1, keepdims=True); A, Bb = amb('su'), amb('be')
ratio = np.clip((A + .004) / (Bb + .004), .2, 1.1); num, den = 0, 1e-6
for rad, we in ((2, 1), (5, .05), (14, .002), (40, 1e-4)): num = num + we * blur(blur(ratio * wt, rad), rad); den = den + we * blur(blur(wt, rad), rad)
ratio = np.clip(num / den, .2, 1.1).repeat(3, 2) / 1.1
save(np.vstack([c(d), c(k), c(a), c(m), c(ratio)]), PK + '/stalas.png'); save(c(gb), PK + '/stalas-g.png')
print('STALAS', x0, x1, y0, w, h)
for f in sorted(os.listdir(OUT)):
    if f.startswith('zn_') and f.endswith('_lamp_0001.exr'):
        tag = f[:-len('_lamp_0001.exr')]; L = {q: load(f'{tag}_{q}') for q in ('win', 'fill', 'lamp')}; al = load(tag + '_alpha')[..., :1].repeat(3, 2)
        print(tag, al.shape, 'lamp max', L['lamp'][..., :3].max())
        save(np.vstack([g(mix(L, win=DAY['win'], fill=DAY['fill']), 2.0), np.clip(L['lamp'][..., :3] / 8, 0, 1) ** (1 / 3.2), al]), f'{PK}/{tag[3:]}.png')
