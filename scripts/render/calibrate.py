# Suderina šeiderio šviesos modelį (src/studio/scene.ts, CAL) su „Cycles“ etalonu mažiausių kvadratų būdu.
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
CAM = np.array([0, -6, 1.25]); T = .75; Lx, Wy = 1.8, .9; H = 2.6; WALL = 1.75
pos, nor, alb = load('pl_be_pos')[::2, ::2, :3], load('pl_be_nor')[::2, ::2, :3], load('pl_be_alb')[::2, ::2, :3]
aT = load('pl_su_alb')[::2, ::2, :3]; h, w = pos.shape[:2]
X, Z = np.meshgrid((np.arange(w) + .5) / w * 6.8 - 3.4, 2.9 - (np.arange(h) + .5) / h * 3.1)
def ray(zp): y = (zp - 1.25) / (Z - 1.25 - 1e-9) * 6 - 6; k = ((y + 6) / 6)[..., None]; return CAM + (np.dstack([X, 0 * X, Z]) - CAM) * k, y
Ptab, yt = ray(T); tab = (Z < 1.2) & (abs(yt) < Wy / 2 - .04) & (abs(Ptab[..., 0]) < .28)   # stalviršio vidurys be daiktų
Pc, yc = ray(H); ceil = (Z > 1.25 + (H - 1.25) * 6 / 7.75 + .03) & (Z < H - .06) & (abs(yc) < 1.6) & (abs(X) < 2.6)
wall = (nor[..., 1] < -.97) & (pos[..., 1] > WALL - .05) & (Z < 2.25) & (Z > 1.25) & (abs(X) < 1.0) & ~((abs(abs(X) - .45) < .27) & (Z > 1.38))
floor = (nor[..., 2] > .97) & (pos[..., 2] < .03) & (Z < .1) & (abs(X) > 1.7) & (abs(X) < 3)
P, N, A = pos.copy(), nor.copy(), alb.copy()
tc = aT[(Z > .80) & (Z < .86) & (abs(X) < .25)].mean(0); P[tab], N[tab], A[tab] = Ptab[tab], (0, 0, 1), tc; P[ceil], N[ceil], A[ceil] = Pc[ceil], (0, 0, -1), (.80, .79, .77)
EXP = float(os.environ.get('EXP', 1.15))
def model(kind, D, zb=1.45):
    R = D / 2; e = np.zeros((h, w)); b = np.zeros((h, w))
    for x in (-.45, .45):
        C = np.array([x, 0, zb if kind == 'dubuo' else zb + R]); v = C - P; d2 = (v ** 2).sum(-1); v = v / np.sqrt(d2)[..., None]; nl = (N * v).sum(-1)
        if kind == 'dubuo': ei = np.maximum(v[..., 2], 0) ** EXP * np.maximum(nl, 0) / (d2 + R * R * .5)
        else: k = R / np.sqrt(d2) * .3; ei = np.maximum((nl + k) / (1 + k), 0) / np.maximum(d2, R * R)
        t = (T - P[..., 2]) / (C[2] - P[..., 2]); q = abs(P[..., :2] + (C[:2] - P[..., :2]) * t[..., None]) - np.array([Lx, Wy]) / 2
        sd = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0); r = np.maximum(R * t, .01); s = np.clip((sd + r) / (2 * r), 0, 1); s = s * s * (3 - 2 * s)
        e += ei * np.where(P[..., 2] > T - .03, 1, s)
        c = np.array([x, 0, T]) - P; c2 = (c ** 2).sum(-1); c = c / np.sqrt(c2)[..., None]; b += np.maximum(-c[..., 2], 0) * np.maximum((N * c).sum(-1), 0) / (c2 + .12)
    return e, b
for kind, D in (('dubuo', .45), ('burbulas', .30)):
    try: lamp = load(f'et_{kind}_lamp')[..., :3]
    except Exception as x: print(kind, 'dar nera'); continue
    lamp = np.pad(lamp, ((0, h - lamp.shape[0]), (0, 0), (0, 0)), 'edge')
    E = lamp.mean(-1) / np.maximum(A.mean(-1), .02); e, b = model(kind, D); rows, ys = [], []
    for m in (tab, wall, floor, ceil):
        sc = 1 / (m.sum() ** .5 * E[m].mean()); rows.append(np.stack([e[m], b[m], np.full(m.sum(), 2.)], 1) * sc); ys.append(E[m] * sc)
    M, y = np.vstack(rows), np.hstack(ys); c = np.linalg.lstsq(M, y, rcond=None)[0]; print('REZ', kind, 'PHI %.4f BNC %.4f GI %.5f' % tuple(c))
    for n, m in (('stalas', tab), ('siena', wall), ('grindys', floor), ('lubos', ceil)): f = c[0] * e[m] + c[1] * b[m] + 2 * c[2]; print('  ', n, m.sum(), 'etalonas %.4f modelis %.4f, skirtumas %.0f %%' % (E[m].mean(), f.mean(), 100 * abs(f - E[m]).mean() / E[m].mean()))
d = sum(load(f'et_dubuo_{k}')[..., :3] * np.array(c) for k, c in dict(win=(1.05, 1.03, 1), fill=(1.05, 1.03, 1), sun=(1.1, 1.05, 1)).items())
d = np.pad(d, ((0, h - d.shape[0]), (0, 0), (0, 0)), 'edge'); g = np.exp(-np.hypot(Pc[..., 0] + 4.2, Pc[..., 1] + .6) * .34)[ceil]; q = d[ceil]; cc = np.linalg.lstsq(np.stack([np.ones_like(g), g], 1), q, rcond=None)[0]; print('LUBOS CLA', cc[0].round(3), 'CLB', cc[1].round(3), 'vid', q.mean(0).round(3))
