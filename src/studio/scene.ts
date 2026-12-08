// Apšvietimo scena: „Cycles“ kambario sluoksniai + realiu laiku skaičiuojama šviestuvo šviesa. WebGL2, be bibliotekų.
// Vienetai – metrai. Ekranas atitinka stalo plokštumą (y = 0), kamera 6 m priešais, 1,25 m aukštyje.
export interface SceneState {
  L: number; W: number; H: number; g: number; D: number; h: number; n: number; xs: number[];
  mode: 'diena' | 'prieblanda' | 'vakaras'; kelvin: 2700 | 3000 | 4000; model: 'dubuo' | 'burbulas'; color: string;
}
export interface View { scale: number; top: number; w: number; h: number }

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
out vec4 o;
uniform vec4 uView;               // plotis, aukštis (px), px/m, viršus (m)
uniform vec4 uRoom;               // L, W, H, T
uniform vec4 uLamp[3];            // x, apačia z, skersmuo, siūbavimas
uniform vec3 uKind;               // 0 dubuo / 1 burbulas, kryžminis perėjimas, laido plotis px
uniform vec3 uDayK, uDuskK, uLampK, uAmbK; uniform float uExp;
uniform sampler2D tRoom, tRoomG, tTab, tTabG, tSpA, tSpB, tCap;
const float WALL = 1.75; const vec3 CAM = vec3(0, -6, 1.25);
vec3 un(vec3 c, float m){ return pow(c, vec3(2.2)) * m; }
vec3 atlas(sampler2D t, vec2 uv, float k, float n){
  vec2 px = .5 / vec2(textureSize(t, 0)); uv = clamp(uv, vec2(0), vec2(1));
  return texture(t, vec2(clamp(uv.x, px.x, 1. - px.x), clamp((uv.y + k) / n, k / n + px.y, (k + 1.) / n - px.y))).rgb; }
vec2 uvR(vec2 s){ return vec2((s.x + 3.4) / 6.8, (2.9 - s.y) / 3.1); }
vec2 uvT(vec2 s){ return vec2((s.x + 1.6) / 3.2, (1.2 - s.y) / 1.4); }
vec3 P3(vec2 s, float y){ return CAM + (vec3(s.x, 0, s.y) - CAM) * (y + 6.) / 6.; }
void gb(vec3 g, vec2 s, out vec3 P, out vec3 N){ P = P3(s, g.r * 3. - 1.); N = vec3(g.g * 2. - 1., 0, g.b * 2. - 1.); N.xz *= step(.03, abs(N.xz)); N.y = -sqrt(max(0., 1. - dot(N.xz, N.xz))); N = normalize(N); }
float tableVis(vec3 P, vec3 C, float R){ // stalviršio šešėlis su pusšešėliu
  float T = uRoom.w; if (P.z > T - .03) return 1.; float t = (T - P.z) / (C.z - P.z); vec2 q = abs(mix(P.xy, C.xy, t)) - uRoom.xy * .5;
  float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.); float r = max(R * t, .01); return smoothstep(-r, r, sd); }
vec3 lampE(vec3 P, vec3 N){
  vec3 E = vec3(0); float T = uRoom.w;
  for (int i = 0; i < 3; i++) {
    vec4 l = uLamp[i]; float on = smoothstep(uRoom.z + .05, uRoom.z - .35, l.y); if (on <= 0.) continue; float R = l.z * .5;
    vec3 C; float e;
    if (uKind.x < .5) { C = vec3(l.x, 0, l.y); vec3 v = C - P; float d2 = dot(v, v); v /= sqrt(d2); e = PHID * pow(max(v.z, 0.), 1.15) * max(dot(N, v), 0.) / (d2 + R * R * .5); }
    else { C = vec3(l.x, 0, l.y + R); vec3 v = C - P; float d2 = dot(v, v); v /= sqrt(d2); float nl = dot(N, v); float w = R / sqrt(d2); e = PHIB * max((nl + w * .3) / (1. + w * .3), 0.) / max(d2, R * R); }
    e *= tableVis(P, C, R);
    // nuo stalviršio atsispindėjusi šviesa
    vec3 b = vec3(clamp(l.x, -uRoom.x * .5, uRoom.x * .5), 0, T) - P; float b2 = dot(b, b); b /= sqrt(b2);
    float up = max(-b.z, 0.); float e2 = BNC * up * max(dot(N, b), 0.) / (b2 + .12) * (uKind.x < .5 ? 1. : 2.410);
    e2 += (uKind.x < .5 ? GID : GIB);
    E += (vec3(e) + e2 * (uKind.x < .5 ? vec3(1.22, .95, .72) : vec3(1.04, .99, .93))) * on; // atspindys nuo ąžuolo šiltesnis
  }
  return E; }
vec3 gloss(vec3 P, vec3 N){ // lempos atspindys stalviršyje
  if (N.z < .9 || P.z < .6) return vec3(0); vec3 V = normalize(P - CAM), r = reflect(V, N); float f = .04 + .96 * pow(1. - max(dot(-V, N), 0.), 5.); float s = 0.;
  for (int i = 0; i < 3; i++) { vec4 l = uLamp[i]; float zc = l.y + (uKind.x < .5 ? .02 : l.z * .5); vec3 q = P + r * (zc - P.z) / max(r.z, .02); float d = length((q.xy - vec2(l.x, 0)) * vec2(1, .45)); s += exp(-d * d / (l.z * l.z * .35 + .02)) * step(l.y, uRoom.z - .1); }
  return vec3(s * f * GLS); }
vec3 agx(vec3 v){
  const mat3 M = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
  const mat3 I = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  v = M * max(v, 0.); v = clamp((log2(max(v, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 a = v * v, b = a * a;
  v = 15.5 * b * a - 40.14 * b * v + 31.96 * b - 6.868 * a * v + .4298 * a + .1191 * v - .00232;
  v = pow(max(v, 0.), vec3(1.12)); float l = dot(v, vec3(.2126, .7152, .0722)); return clamp(I * (l + 1.12 * (v - l)), 0., 1.); }
vec4 sprite(sampler2D t, vec2 uv, out vec3 e){ if (any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) { e = vec3(0); return vec4(0); }
  e = pow(atlas(t, uv, 1., 3.), vec3(3.2)) * 8.; return vec4(un(atlas(t, uv, 0., 3.), 2.), atlas(t, uv, 2., 3.).r); }
void main(){
  vec2 s = vec2((gl_FragCoord.x - uView.x * .5) / uView.z, uView.w - (uView.y - gl_FragCoord.y) / uView.z); float H = uRoom.z;
  vec3 c; float edge = 1.25 + (H - 1.25) * 6. / (6. + WALL);
  float px = 1. / uView.z;
  // --- kambarys ---
  vec2 ur = uvR(s); vec3 P, N, alb = un(atlas(tRoom, ur, 2., 3.), 1.); gb(texture(tRoomG, clamp(ur, .001, .999)).rgb, s, P, N);
  vec3 day = un(atlas(tRoom, ur, 0., 3.), 4.), dusk = un(atlas(tRoom, ur, 1., 3.), .5);
  float dl = (2.8 - uRoom.x) * .5, bw = clamp(uRoom.x * .5 - .62, .004, .12), k = smoothstep(-bw, bw, s.x);
  float top = smoothstep(1.2, 1.12, s.y), msk = 0.; vec3 cT = vec3(0);
  if (s.y < 1.2) { // stalo grupė: kairė ir dešinė pusės priartinamos iki jūsų stalo ilgio
    vec2 sL = vec2(s.x - dl, s.y), sR = vec2(s.x + dl, s.y), uL = uvT(sL), uR = uvT(sR);
    float inb = smoothstep(1.6, 1.45, abs(k < .5 ? sL.x : sR.x)) * top;
    msk = mix(atlas(tTab, uL, 3., 5.).r, atlas(tTab, uR, 3., 5.).r, k) * step(.001, inb);
    vec3 dT = mix(un(atlas(tTab, uL, 0., 5.), 4.), un(atlas(tTab, uR, 0., 5.), 4.), k), kT = mix(un(atlas(tTab, uL, 1., 5.), .5), un(atlas(tTab, uR, 1., 5.), .5), k), aT = mix(un(atlas(tTab, uL, 2., 5.), 1.), un(atlas(tTab, uR, 2., 5.), 1.), k);
    float rt = mix(1., mix(atlas(tTab, uL, 4., 5.).r, atlas(tTab, uR, 4., 5.).r, k) * 1.1, inb);
    day *= rt; dusk *= rt;
    if (msk > .004) { bool lf = s.x < 0.; vec3 P2, N2; gb(texture(tTabG, lf ? uL : uR).rgb, lf ? sL : sR, P2, N2); P2.x += lf ? dl : -dl; cT = dT * uDayK + kT * uDuskK + (aT * lampE(P2, N2) + gloss(P2, N2)) * uLampK; }
  }
  if (s.y > edge) { // lubos: tikra perspektyva pagal jūsų aukštį
    float y = (H - 1.25) / (s.y - 1.25) * 6. - 6.; P = P3(s, y); N = vec3(0, 0, -1); alb = vec3(.80, .79, .77);
    float w = exp(-length(P.xy - vec2(-4.2, -.6)) * .34); day = vec3(1.476, 1.388, 1.261) * w; dusk = day * vec3(.083, .105, .145);
    float ao = 1. - .22 * exp(-(WALL - y) / .18); day *= ao; dusk *= ao;
  } else if (N.y < -.97 && P.y > WALL - .06) { float ao = 1. - .2 * exp(-(H - P.z) / .16); day *= ao; dusk *= ao; }
  c = day * uDayK + dusk * uDuskK + (alb * lampE(P, N) + gloss(P, N)) * uLampK;
  c = mix(c, cT, msk); c = agx(c * uExp); // briaunos maišomos jau po tonų kreivės, todėl lieka glotnios ir prie ryškios lempos
  // --- šviestuvai ---
  if (s.y < H) for (int i = 0; i < 3; i++) {
    vec4 l = uLamp[i]; float D = l.z; vec2 q = vec2(s.x - l.x - l.w * (H - s.y), s.y - l.y); 
    if (uKind.x > .5) { float r = length(q - vec2(0, D * .485)) - D * .5; c += uLampK * smoothstep(H + .05, H - .35, l.y) * uExp * .012 * smoothstep(-.01, 0., r) * exp(-max(r, 0.) * 11.) * (1. - c); } // švelnus spindesys aplink stiklą
    if (abs(q.x) > D * .6) continue;
    float hh = D * (uKind.x < .5 ? .533 : 1.09);
    float cw = max(.0031, .62 * px), a = smoothstep(cw + px * .5, cw - px * .5, abs(q.x)) * step(hh - .006, q.y) * min(1., .0034 / cw + .25);
    float sh = .55 + .45 * clamp(-q.x / cw, -1., 1.) * .8; c = mix(c, agx((vec3(.20, .010, .030) * sh * uAmbK * 1.5 + vec3(.20, .010, .030) * uLampK * .004) * uExp), a);
    vec2 uv = uKind.x < .5 ? vec2(q.x / (D * 1.08) + .5, 1. - (q.y / D + .0648) / .6696) : vec2(q.x / (D * 1.08) + .5, 1. - (q.y / D + .0548) / 1.2096);
    vec3 eA, eB; vec4 A = sprite(tSpA, uv, eA), B = sprite(tSpB, uv, eB); A = mix(A, B, uKind.y); eA = mix(eA, eB, uKind.y);
    float on = smoothstep(H + .05, H - .35, l.y); vec3 eS = eA * uLampK * on * uExp; if (uKind.x > .5) eS *= 1. / (1. + .10 * dot(eS, vec3(.333))); // stiklo ryškumas suspaudžiamas, kad liktų forma
    if (A.a > .003) c = mix(c, agx(A.rgb / A.a * uAmbK * uExp + eS / A.a), A.a);
    vec3 ec; vec2 uc = vec2((s.x - l.x) / .16 + .5, (H + .02 - s.y) / .08); vec4 C = sprite(tCap, uc, ec); float vis = step(l.y, H - .05); if (C.a > .003) c = mix(c, agx((C.rgb * uAmbK + ec * uLampK) / C.a * uExp), C.a * vis);
  }
  float nz = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); o = vec4(c + (nz - .5) / 255., 1); }`;

// Sukalibruota pagal „Cycles“ etaloną (scripts/render/room.py etalonas).
export const CAL = { PHID: 0.155, PHIB: 0.0568, BNC: 0.0256, GID: 0.0031, GIB: 0.00421, GLS: 0.5 };

const KELVIN = { 2700: [1.42, 0.93, 0.4], 3000: [1.35, 0.95, 0.5], 4000: [1.16, 0.98, 0.78] };
const MODE = {
  diena: { day: [1, 1, 1], dusk: [0, 0, 0], amb: [1, 1, 1], ev: Math.log2(1.35) },
  prieblanda: { day: [0, 0, 0], dusk: [1, 1, 1], amb: [0.083, 0.105, 0.145], ev: Math.log2(2.8) },
  vakaras: { day: [0, 0, 0], dusk: [0.068, 0.08, 0.1], amb: [0.0058, 0.0084, 0.0145], ev: Math.log2(5) },
};

type Spring = { v: number; x: number; t: number };
const spring = (x: number): Spring => ({ x, v: 0, t: x });

export async function createScene(canvas: HTMLCanvasElement, base: string, reduced: () => boolean, onFrame: (v: View, s: Record<string, number>, settled: boolean) => void) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  if (!gl) return null;
  const files = new Map<string, Promise<ImageBitmap>>();
  const blob = (name: string) => { let f = files.get(name); if (!f) files.set(name, (f = fetch(`${base}studija/${name}.webp`).then(async (r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }))); return f; };
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const defs = Object.entries(CAL).map(([k, v]) => `const float ${k} = ${v.toFixed(5)};`).join('\n');
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); const fs = sh(gl.FRAGMENT_SHADER, FRAG.replace('out vec4 o;', 'out vec4 o;\n' + defs)); gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  for (const n of ['kambarys', 'kambarys-g', 'stalas', 'stalas-g', 'gaubtelis_vysnine', 'dubuo_vysnine']) blob(n).catch(() => {}); // siunčiama, kol kompiliuojama
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par) while (!gl.isContextLost() && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 40));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Scena:', gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { view: U('uView'), room: U('uRoom'), lamp: U('uLamp'), kind: U('uKind'), day: U('uDayK'), dusk: U('uDuskK'), lampK: U('uLampK'), amb: U('uAmbK'), exp: U('uExp') };

  const cache = new Map<string, Promise<WebGLTexture>>();
  const tex = (name: string) => {
    let p = cache.get(name);
    if (!p) cache.set(name, (p = (async () => {
      const bmp = await blob(name); files.delete(name);
      const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, bmp); bmp.close();
      const f = gl.LINEAR;
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    })()));
    p.catch(() => { cache.delete(name); files.delete(name); });
    return p;
  };
  const bind = (unit: number, name: string, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(name), unit); };
  const [room, roomG, tab, tabG, cap] = await Promise.all([tex('kambarys'), tex('kambarys-g'), tex('stalas'), tex('stalas-g'), tex('gaubtelis_vysnine')]);
  ([['tRoom', room], ['tRoomG', roomG], ['tTab', tab], ['tTabG', tabG]] as const).forEach(([n, t], i) => bind(i, n, t)); bind(6, 'tCap', cap);

  // --- būsena ir judesys ---
  const sp: Record<string, Spring> = {}; let spA: WebGLTexture | null = null, spB: WebGLTexture | null = null, key = '', kind = 0, fade = 1, sway = 0, swayT = 1e9;
  let cur: SceneState | null = null, raf = 0, last = 0, W = 0, Hh = 0, q = 1, slow = 0, lost = false, calm = false;
  const stats: number[] = [];
  const set = (k: string, t: number, jump: boolean) => { const s = (sp[k] ??= spring(t)); s.t = t; if (jump) { s.x = t; s.v = 0; } };

  async function update(s: SceneState, jump = false) {
    const first = !cur; cur = s; jump ||= first || calm || reduced();
    const id = `${s.model}_${s.color}`;
    if (id !== key) {
      const t = await tex(id); if (cur !== s) return; const other = !key.startsWith(s.model);
      spA = spB ?? t; spB = t; key = id; fade = jump || other ? 1 : 0; if (fade) spA = t;
      kind = s.model === 'burbulas' ? 1 : 0; if (other) { set('D', s.D, true); if (!jump) swayT = 0; }
    }
    set('L', s.L, jump); set('W', s.W, jump); set('H', s.H, jump); set('D', s.D, jump); set('g', s.g, jump);
    for (let i = 0; i < 3; i++) { const on = i < s.n; if (on) set(`x${i}`, s.xs[i], jump); else if (first) set(`x${i}`, 0, true); set(`up${i}`, on ? 0 : 1, jump); }
    const m = MODE[s.mode], k = KELVIN[s.kelvin];
    m.day.forEach((v, i) => set(`day${i}`, v, jump)); m.dusk.forEach((v, i) => set(`dusk${i}`, v, jump)); m.amb.forEach((v, i) => set(`amb${i}`, Math.log(v), jump)); k.forEach((v, i) => set(`k${i}`, v, jump)); set('ev', m.ev, jump);
    kick();
  }
  function view(): View {
    const L = sp.L.x, H = sp.H.x, w = canvas.clientWidth, h = canvas.clientHeight, bottom = -0.14;
    const byH = h / (H + 0.07 - bottom), byW = w / (L + 0.34), scale = Math.max(Math.min(byH, byW), w / 6.8);
    return { scale, w, h, top: scale < byH ? bottom + h / scale : H + 0.07 };
  }
  function draw(now: number) {
    raf = 0; if (!spB || !sp.ev || lost) return; const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    if (last) { stats.push(now - last); if (stats.length > 240) stats.shift(); slow = now - last > 30 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 4) { if (q > 0.5) q -= 0.25; else calm = true; slow = 0; } }
    if (calm) { for (const s of Object.values(sp)) { s.x = s.t; s.v = 0; } fade = 1; swayT = 9; } // per lėtas įrenginys: rodoma tik galutinė būsena, be judesio
    last = now; let moving = false;
    for (const [k, s] of Object.entries(sp)) { // kritiškai slopinama spyruoklė, žingsniai po ≤ 8 ms
      const w = k === 'g' ? 26 : /^(day|dusk|amb|ev|k)/.test(k) ? 9 : 13; let t = dt;
      while (t > 0) { const d = Math.min(t, 0.008); s.v += (w * w * (s.t - s.x) - 2 * w * s.v) * d; s.x += s.v * d; t -= d; }
      if (Math.abs(s.t - s.x) > 4e-4 || Math.abs(s.v) > 4e-3) moving = true; else { s.x = s.t; s.v = 0; }
    }
    if (fade < 1) { fade = Math.min(1, fade + dt / 0.18); moving = true; }
    if (swayT < 1.1) { swayT += dt; sway = 0.026 * Math.exp(-swayT * 3.6) * Math.sin(swayT * 7.5); moving = true; } else sway = 0;
    render(moving || calm ? q : 1); onFrame(view(), Object.fromEntries(Object.entries(sp).map(([k, s]) => [k, s.x])), !moving);
    if (moving) raf = requestAnimationFrame(draw); else last = 0;
  }
  function render(quality: number) {
    const v = view(), dpr = Math.min(devicePixelRatio || 1, 2) * quality, pw = Math.round(v.w * dpr), ph = Math.round(v.h * dpr);
    if (pw !== W || ph !== Hh) { canvas.width = W = pw; canvas.height = Hh = ph; gl!.viewport(0, 0, pw, ph); }
    const g = (k: string) => sp[k].x, H = g('H'), g3 = (k: string, f = (x: number) => x) => [0, 1, 2].map((i) => f(g(k + i)));
    gl!.uniform4f(u.view, pw, ph, v.scale * dpr, v.top); gl!.uniform4f(u.room, g('L'), g('W'), H, 0.75);
    const lamps: number[] = []; for (let i = 0; i < 3; i++) lamps.push(g(`x${i}`), 0.75 + g('g') + g(`up${i}`) * (H - 0.55 - g('g')), g('D'), sway);
    gl!.uniform4fv(u.lamp, lamps); gl!.uniform3f(u.kind, kind, fade, 0);
    gl!.uniform3fv(u.day, g3('day')); gl!.uniform3fv(u.dusk, g3('dusk')); gl!.uniform3fv(u.amb, g3('amb', Math.exp)); gl!.uniform3fv(u.lampK, g3('k', (x) => x * 1.4)); gl!.uniform1f(u.exp, 2 ** g('ev'));
    bind(4, 'tSpA', spA!); bind(5, 'tSpB', spB!); gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new ResizeObserver(kick).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.dispatchEvent(new Event('scena-dingo')); });
  return { update, kick, warm: (id: string) => { tex(id).catch(() => {}); }, stats: () => ({ frames: stats.length, median: [...stats].sort((a, b) => a - b)[stats.length >> 1] ?? 0, p95: [...stats].sort((a, b) => a - b)[Math.floor(stats.length * 0.95)] ?? 0, quality: q, calm }) };
}
