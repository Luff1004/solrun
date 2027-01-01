(function () {
const T = THREE, { PAL, U } = LOOK, $ = i => document.getElementById(i), cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const ease = (r, dt) => 1 - Math.exp(-r * dt), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---------- 저장과 내용 ---------- */
const RAYS = [
  { id: 'sol',     n: 'SOL',     d: '해를 따라 태어난 첫 번째 가오리', cost: 0,    c: ['#f7ead2', '#e4572e', '#ffd34d'] },
  { id: 'ember',   n: 'EMBER',   d: '완벽한 착지마다 해가 더 높이 떠오른다', cost: 400,  c: ['#5d1220', '#ff5a2a', '#ffc24a'] },
  { id: 'lode',    n: 'LODE',    d: '멀리 있는 빛까지 끌어당긴다', cost: 800,  c: ['#0d4f58', '#12a08c', '#c8ffe2'] },
  { id: 'wraith',  n: 'WRAITH',  d: '구역마다 한 번, 망친 착지를 없던 일로 한다', cost: 1300, c: ['#dfe4f5', '#8f97c9', '#ffffff'] },
  { id: 'nova',    n: 'NOVA',    d: '세 번만 이어도 FLARE가 터진다', cost: 2000, c: ['#2b1160', '#d1338f', '#ffd9f5'] },
  { id: 'eclipse', n: 'ECLIPSE', d: '해는 빨리 지고 빛은 두 배로 들어온다', cost: -1,   c: ['#0a0a12', '#191926', '#ffb13d'] },
  { id: 'koi',     n: 'KOI',     d: '가시를 세 번까지 튕겨 낸다', cost: 1800, c: ['#fbf6ee', '#e8402a', '#ffb98a'] },
  { id: 'abyss',   n: 'ABYSS',   d: '레일을 탈 때마다 해와 달이 차오른다', cost: 2600, c: ['#071529', '#0c4163', '#4dffd8'] },
  { id: 'luna',    n: 'LUNA',    d: '완벽한 착지마다 빛이 다섯 개 더 들어온다', cost: -2,  c: ['#e4eaff', '#8fa2e8', '#ffffff'] }
].concat(WORLDS.map((w, i) => ({ id: w.ray.id, n: w.name, d: w.ray.d, cost: -3, c: w.ray.c, p: w.ray.p, m: i + 2 })));
// 길 목록. 앞의 것을 끝내야 다음이 열린다
const ROADS = [{ name: 'SUN', group: 0, css: 'radial-gradient(circle at 40% 35%,#fffbe0,#ffc84a 45%,#e4572e)', set: '해가 졌다' }, { name: 'MOON', group: 0, css: 'radial-gradient(circle at 35% 30%,#fff,#c3cbe6 50%,#5a6494)', set: '달이 졌다' }].concat(WORLDS);
const GROUPS = ['해와 달', '태양계', '심우주', '외부 구역'];
const PALS = [
  { id: 'cetus',   n: 'CETUS',   z: 'amber',    d: '첫 800m를 고래가 태워다 준다' },
  { id: 'avis',    n: 'AVIS',    z: 'rose',     d: '더 가볍게, 더 오래 난다' },
  { id: 'medusa',  n: 'MEDUSA',  z: 'glacier',  d: '해가 져도 한 번은 다시 뜬다' },
  { id: 'serpens', n: 'SERPENS', z: 'obsidian', d: 'FLARE 동안 빛이 네 배가 된다' },
  { id: 'door',    n: 'DOOR',    z: 'dream',    d: '길 위에 문이 선다. 지나면 500m 앞이다' },
  { id: 'oculus',  n: 'OCULUS',  z: 'void',     d: '10초에 한 번, 끊길 연속을 지켜 준다' }
];
const UPS = [
  { id: 'wing',   n: '날개',   d: '떼고 있을 때 더 멀리 난다',   i: '<path d="M3 15C8 6 16 4 29 6 25 9 24 12 25 15 20 14 18 17 18 21 14 17 9 16 3 15Z"/><path d="M8 24c5-1 9 0 13 3" fill="none"/>' },
  { id: 'weight', n: '무게',   d: '누를 때 더 세게 내리꽂힌다', i: '<path d="M16 3v14"/><path d="M9 12l7 8 7-8"/><path d="M4 27c4-5 8-5 12 0 4-5 8-5 12 0" fill="none"/>' },
  { id: 'sun',    n: '노을',   d: '해가 더 늦게 진다',         i: '<path d="M7 21a9 9 0 0 1 18 0Z"/><path d="M3 25h26M9 29h14M16 4v4M5 10l3 3M27 10l-3 3" fill="none"/>' },
  { id: 'magnet', n: '끌림',   d: '빛이 더 멀리서 따라온다',   i: '<path d="M6 5h6v12a4 4 0 0 0 8 0V5h6v12a10 10 0 0 1-20 0Z"/><path d="M6 10h6M20 10h6" fill="none"/>' }
];
const upCost = l => Math.round(50 * Math.pow(1.5, l) / 10) * 10;
// [설명, 무엇을, 얼마나, 보상]  무엇: 한 판 기록
const QUEST = [
  ['한 판에 완벽한 착지 2번', 'perfect', 2, 40], ['1,300m를 넘어 ROSE에 닿기', 'dist', 1300, 60], ['한 판에 빛 40개 모으기', 'shards', 40, 50],
  ['지면에서 25m 넘게 날기', 'height', 25, 60], ['완벽한 착지 3번 연속', 'bestCombo', 3, 80], ['하늘 짐승을 하나 만나기', 'beasts', 1, 100],
  ['2,600m를 넘어 GLACIER에 닿기', 'dist', 2600, 120], ['FLARE 터뜨리기', 'flares', 1, 140], ['한 판에 빛 100개 모으기', 'shards', 100, 120],
  ['시속 250km 넘기기', 'kmh', 250, 130], ['한 판에 완벽한 착지 12번', 'perfect', 12, 160], ['3,900m를 넘어 OBSIDIAN에 닿기', 'dist', 3900, 200],
  ['지면에서 50m 넘게 날기', 'height', 50, 180], ['완벽한 착지 8번 연속', 'bestCombo', 8, 240], ['한 판에 레일 다섯 번 타기', 'rails', 5, 260],
  ['5,200m를 넘어 DREAM에 닿기', 'dist', 5200, 300], ['한 판에 FLARE 3번', 'flares', 3, 300], ['한 판에 빛 250개 모으기', 'shards', 250, 300],
  ['6,500m를 넘어 VOID에 닿기', 'dist', 6500, 400], ['완벽한 착지 15번 연속', 'bestCombo', 15, 500], ['7,800m, 다시 AMBER로', 'dist', 7800, 600],
  ['한 판에 완벽한 착지 50번', 'perfect', 50, 600], ['10,000m 달리기', 'dist', 10000, 800], ['15,000m 달리기', 'dist', 15000, 1500],
  ['MOON에서 1,300m 넘기', 'moon', 1300, 400], ['한 판에 가시 8번 뛰어넘기', 'leaps', 8, 500], ['MOON에서 3,900m 넘기', 'moon', 3900, 900], ['MOON 끝 7,800m에 닿기', 'moon', 7800, 2000],
  ['MERCURY 끝까지 가기', 'ends', 3, 800], ['MARS 끝까지 가기', 'ends', 6, 1500], ['NEPTUNE 끝까지 가기', 'ends', 10, 3000], ['BLACK HOLE 끝까지 가기', 'ends', 12, 4000], ['TIMELINE 끝까지 가기', 'ends', 14, 6000], ['모든 길의 끝에 닿기', 'ends', 16, 10000]
];
const KEY = 'solrun.v1';
const S = Object.assign({ light: 0, best: 0, runs: 0, up: { wing: 0, weight: 0, sun: 0, magnet: 0 }, rays: ['sol'], ray: 'sol', known: [], pal: '', q: [0, 1, 2], mute: false, top: 0, cam: 0, intro: 0, mem: 0, end: 0, map: 0, best2: 0, runs2: 0, intro2: 0, mem2: 0, end2: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const KM = (k, m) => k + (m ? m + 1 : ''), K = k => KM(k, S.map), zi = i => SIM.MAPS[MP()].off + i % SIM.MAPS[MP()].n, zones = m => SIM.MAPS[m === undefined ? S.map : m].n;
let duel = null;   // 둘이 달리는 중이면 그 상태
const MP = () => duel ? 16 + S.duel.m : S.map, road = () => duel ? ARENA.maps[S.duel.m] : ROADS[S.map];   // 지금 화면에 깔린 길. 둘이서 달리는 맵은 16번부터
ROADS.forEach((_, m) => { for (const k of ['best', 'runs', 'intro', 'mem', 'end']) if (!S[KM(k, m)]) S[KM(k, m)] = 0; }); if (!S.seen) S.seen = {}; if (!ROADS[S.map]) S.map = 0;
S.duel = Object.assign({ m: 0, r: [0, 2], len: 1, obs: 1, deg: 36 }, S.duel); delete S.duel.steep;
const opened = m => maker || !m || S[KM('end', m - 1)] === 1, ends = () => ROADS.filter((_, m) => S[KM('end', m)]).length;   // 길마다 따로 남는 기록과 구역 번호
const fmt = n => Math.floor(n).toLocaleString('en-US');
let maker = false;

/* ---------- 무대 ---------- */
const cv = $('cv'); let gl;
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { $('fail').hidden = false; return; }
const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .5, 1600);
const DP = window.devicePixelRatio || 1; let dpr = Math.min(DP, 1.7), W = 1, H = 1;
const pxs = []; GFX.init(gl, scene); 
function size() { W = innerWidth; H = innerHeight; const split = duel && duel.s !== 'setup', dp = split ? dpr * .86 : dpr; gl.setPixelRatio(dp); gl.setSize(W, H, false);   // 둘이 달리면 두 번 그리므로 조금 가볍게
  const side = W > H, w = split && side ? W / 2 : W, h = split && !side ? H / 2 : H; if (!split) { GFX.port = null; gl.setViewport(0, 0, W, H); } GFX.size(w * dp, h * dp); cam.aspect = w / h; pxs.forEach(m => m.uniforms.uPx.value = h * dp * 1.1); if (duel) duelFit(); }
addEventListener('resize', size);
const mesh = (g, m, o) => { const q = new T.Mesh(g, m); q.frustumCulled = false; if (o !== undefined) q.renderOrder = o; scene.add(q); return q; };
const sky = mesh(new T.SphereGeometry(1000, 40, 24), LOOK.sky(), -10);
const mLand = LOOK.land(), mProp = LOOK.prop(), PROPS = MODELS.props().concat(MODELS.props2(), MODELS.props3(), MODELS.props3(true));

/* 땅: 64m 조각을 앞에서 만들고 뒤에서 되쓴다 */
const CX = 64, NX = 40, ZS = []; for (let i = 0; i <= 58; i++) { const t = i / 58 * 2 - 1, a = Math.abs(t); ZS.push(Math.sign(t) * (Math.pow(a, 2.3) * 300 + a * 24)); }
const NZ = ZS.length, chunks = new Map(), free = [];
const nh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mix(mix(nh(i, j), nh(i + 1, j), a), mix(nh(i, j + 1), nh(i + 1, j + 1), a), b); };
let R;
// l = 길 한가운데에서 옆으로 떨어진 거리(+가 오른쪽). 길 둘레는 기울어진 트랙처럼 눕는다
function hgt(x, l, bk) { const a = Math.abs(l), k = ss(12, 66, a), b = R.t.h(Math.max(-390, x + l * .3 * ss(9, 44, a))); if (bk === undefined) bk = R.t.bank(x);
  return b * mix(1, .62, k) - Math.tan(bk) * 13 * Math.tanh(l / 13) * Math.exp(-Math.pow(a / 62, 2)) + k * ((vn(x * .017 + 50, l * .024) - .5) * 26 + (vn(x * .05, l * .06 + 9) - .5) * 6) + Math.pow(a / 300, 1.4) * 34; }
const HB = new Float32Array((NX + 3) * NZ);
function build(ci) {
  let c = free.pop();
  if (!c) { const g = new T.BufferGeometry(), n = (NX + 1) * NZ, ix = [];
    for (const [k, s] of [['position', 3], ['normal', 3], ['aS', 1], ['aL', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s));
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ - 1; j++) { const k = i * NZ + j; ix.push(k, k + 1, k + NZ, k + 1, k + NZ + 1, k + NZ); } g.setIndex(ix);
    c = { m: mesh(g, mLand), pr: [] }; }
  const x0 = ci * CX, dx = CX / NX, g = c.m.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, s = g.attributes.aS.array, L = g.attributes.aL.array;
  for (let i = 0; i < NX + 3; i++) { const bk = R.t.bank(x0 + (i - 1) * dx); for (let j = 0; j < NZ; j++) HB[i * NZ + j] = hgt(x0 + (i - 1) * dx, ZS[j], bk); }
  for (let i = 0; i <= NX; i++) { const sl = R.t.d(x0 + i * dx), cc = R.t.c(x0 + i * dx), c1 = R.t.c1(x0 + i * dx); for (let j = 0; j < NZ; j++) { const k = i * NZ + j, q = (i + 1) * NZ + j, a = Math.max(0, j - 1), b = Math.min(NZ - 1, j + 1);
    p[k * 3] = i * dx; p[k * 3 + 1] = HB[q]; p[k * 3 + 2] = ZS[j] + cc; L[k] = ZS[j];
    const gx = (HB[q + NZ] - HB[q - NZ]) / 2 / dx, gz = (HB[(i + 1) * NZ + b] - HB[(i + 1) * NZ + a]) / (ZS[b] - ZS[a]), nx = gz * c1 - gx, l = 1 / Math.hypot(nx, 1, gz);
    n[k * 3] = nx * l; n[k * 3 + 1] = l; n[k * 3 + 2] = -gz * l; s[k] = sl; } }
  for (const k of ['position', 'normal', 'aS', 'aL']) g.attributes[k].needsUpdate = true;
  c.m.position.x = x0; c.m.visible = true;
  const r = SIM.rng(ci * 7919 + 13), set = PROPS[zi(SIM.zoneAt(x0 + 32))], cnt = r() < .8 ? 1 + (r() < .5) : 0;
  for (let i = 0; i < cnt; i++) { const x = x0 + r() * CX, z = (r() < .5 && x0 > 260 ? 1 : -1) * ((x0 > -200 && x0 < 260 ? 110 : 42) + Math.pow(r(), 1.5) * 150), g0 = set[Math.floor(r() * set.length)], q = GFX.cast(mesh(typeof g0 === 'function' ? g0() : g0, mProp)), sc = .8 + r() * .7 + Math.abs(z) * .003;
    q.position.set(x, hgt(x, z) - 1, z + R.t.c(x)); q.rotation.y = r() * 1.6 - .8; q.scale.setScalar(sc); c.pr.push(q); }
  chunks.set(ci, c);
}
const drop = (k, c) => { c.m.visible = false; c.pr.forEach(q => scene.remove(q)); c.pr.length = 0; free.push(c); chunks.delete(k); };
function terrain(x, all, bk = 70, fw = 12) { const a = Math.floor((x - bk) / CX), b = Math.floor((x - 70) / CX) + fw; for (const [k, c] of chunks) if (k < a || k > b) drop(k, c);
  let n = 0; for (let i = a; i <= b; i++) if (!chunks.has(i)) { build(i); if (++n >= (all ? 99 : 2)) break; } }

/* 가오리 */
const newRay = g => { const m = GFX.cast(mesh(g, LOOK.ray(), 2)); m.scale.setScalar(1.12); m.rotation.order = 'YZX'; return m; };
let ray = newRay(MODELS.ray());
function dress(id) { const r = RAYS.find(q => q.id === id), u = ray.material.uniforms; u.uC1.value.set(r.c[0]); u.uC2.value.set(r.c[1]); u.uC3.value.set(r.c[2]); u.uPt.value = r.p || RAYS.indexOf(r); ribs.forEach(b => b.m.material.uniforms.uC.value.set(r.c[2])); }

/* 꼬리빛 */
class Rib { constructor(n) { this.n = n; this.q = []; const g = new T.BufferGeometry(), ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('al', new T.BufferAttribute(new Float32Array(n * 2), 1));
    for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); this.m = mesh(g, LOOK.rib(), 3); }
  push(x, y, z, w, a) { this.q.unshift([x, y, z, w, a]); if (this.q.length > this.n) this.q.pop(); }
  draw() { const p = this.m.geometry.attributes.position, l = this.m.geometry.attributes.al, q = this.q; if (!q.length) { this.m.visible = false; return; } this.m.visible = true;
    for (let i = 0; i < this.n; i++) { const k = q[Math.min(i, q.length - 1)], f = 1 - i / this.n, w = k[3] * f; p.setXYZ(i * 2, k[0], k[1] - w * .4, k[2] - w); p.setXYZ(i * 2 + 1, k[0], k[1] + w * .4, k[2] + w); l.array[i * 2] = l.array[i * 2 + 1] = i < q.length - 1 ? k[4] * f * f : 0; }
    p.needsUpdate = l.needsUpdate = true; } }
const newRibs = () => [new Rib(46), new Rib(46), new Rib(60)]; let ribs = newRibs();

/* 알갱이 */
const PN = 520, pt = [], pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(PN * 3), 3)); pg.setAttribute('c', new T.BufferAttribute(new Float32Array(PN * 4), 4)); pg.setAttribute('z', new T.BufferAttribute(new Float32Array(PN * 2), 2));
const pm = LOOK.pts(), pp = new T.Points(pg, pm); pp.frustumCulled = false; pp.renderOrder = 5; scene.add(pp); pxs.push(pm);
const dust = (n, v, c, add) => { for (let i = 0; i < n; i++) puff(R.x + rnd(1.5), R.y + .5, rnd(2.5), R.vx * .7 + rnd(v), rnd(v) + 3, rnd(v) + R.vx * .7 * R.t.c1(R.x), .9, c, .5, add, 8); };
const puff = (x, y, l, vx, vy, vz, s, c, life, add = 0, g = 14, al = 1) => { if (pt.length >= PN) pt.shift(); const z = l + (R ? R.t.c(x) : 0); pt.push({ x, y, z, vx, vy, vz, s, r: c.r, g: c.g, b: c.b, life, t: 0, add, gr: g, al }); };
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
function parts(dt) { const p = pg.attributes.position.array, c = pg.attributes.c.array, z = pg.attributes.z.array; let n = 0;
  for (let i = pt.length - 1; i >= 0; i--) { const q = pt[i]; q.t += dt; if (q.t > q.life) { pt.splice(i, 1); continue; } q.vy -= q.gr * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
  for (const q of pt) { const f = 1 - q.t / q.life; p[n * 3] = q.x; p[n * 3 + 1] = q.y; p[n * 3 + 2] = q.z; c[n * 4] = q.r; c[n * 4 + 1] = q.g; c[n * 4 + 2] = q.b; c[n * 4 + 3] = f * q.al; z[n * 2] = q.s * (q.add ? 1 : 1.6 - f * .6); z[n * 2 + 1] = q.add; n++; }
  pg.setDrawRange(0, n); for (const k of ['position', 'c', 'z']) pg.attributes[k].needsUpdate = true; }
const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.BufferAttribute(new Float32Array(260 * 3).map(Math.random), 3)); const am = LOOK.amb(), ap = new T.Points(ag, am); ap.frustumCulled = false; ap.renderOrder = 4; scene.add(ap); pxs.push(am);

/* 빛 조각, 바람, 고리, 문 */
const IN = 150, sh = new T.InstancedMesh(new T.OctahedronGeometry(.72), LOOK.shard(), IN); sh.frustumCulled = false; scene.add(sh);
const bm = k => { const m = LOOK.beam(); m.uniforms.uKd.value = k; return m; };
const cyl = (r, h) => { const g = new T.CylinderGeometry(r, r, h, 28, 1, true); g.translate(0, h / 2, 0); return g; };
const pool = (n, f) => Array.from({ length: n }, () => { const o = f(); o.visible = false; return o; });
const winds = pool(3, () => mesh(cyl(8, 36), bm(1), 4)), vents = pool(3, () => mesh(cyl(3.4, 15), bm(1), 4)), rings = pool(3, () => { const m = mesh(new T.TorusGeometry(5.4, .28, 8, 48), bm(2), 4); m.rotation.y = Math.PI / 2; return m; });
const pillars = pool(2, () => mesh(cyl(4.5, 120), bm(0), 4)), bestP = mesh(cyl(.7, 200), bm(0), 4); bestP.visible = false;
const gates = pool(2, () => { const g = new T.Group(), a = new T.Mesh(new T.TorusGeometry(24, .55, 8, 90), bm(2)), b = new T.Mesh(new T.TorusGeometry(27.5, .16, 6, 90), bm(2)), c = new T.Mesh(new T.TorusGeometry(21, .12, 6, 90), bm(2));
  [a, b, c].forEach(m => { m.frustumCulled = false; m.renderOrder = 4; m.rotation.y = Math.PI / 2; g.add(m); }); scene.add(g); return g; });
const beast = {}; PALS.forEach((p, i) => { const d = MODELS.BEASTS[p.id](), m = mesh(d.g, LOOK.spirit(), 6), u = m.material.uniforms; m.visible = false; u.uC1.value.set(d.c1); u.uC2.value.set(d.c2); u.uF.value = d.f; u.uK.value = d.k; u.uAmp.value = d.amp; u.uBel.value = d.bel || 0; if (d.ax) u.uAx.value.set(...d.ax); beast[i] = m; });
const mThorn = LOOK.prop(); mThorn.uniforms.uGlow = { value: new T.Color('#ff3a4e') }; mThorn.uniforms.uProp = { value: new T.Color('#1a0710') };
const thornG = FORGE.X.thorns(), mSpk = LOOK.real(), thornM = pool(8, () => { const m = GFX.cast(mesh(thornG, mSpk)); m.rotation.order = 'YXZ'; return m; });
const doorM = pool(2, () => { const m = mesh(beast[4].geometry, beast[4].material, 6); m.scale.setScalar(1.05); return m; });
/* 갈수록 늘어나는 장애물과 특별한 구간 */
const mineG = FORGE.X.mine(), mReal = LOOK.real(), mineM = pool(10, () => GFX.cast(mesh(mineG, mReal))), stage = STAGE.make({ scene, ray, puff });
const fireM = pool(5, () => { const g = new T.Group(), f = new T.Mesh(new T.BoxGeometry(2, 2, 2), LOOK.fireV(1)); f.material.uniforms.uF.value = .24; f.scale.set(3.4, 5, 3.4); f.position.y = 4.6; f.frustumCulled = false; f.renderOrder = 6; g.add(f); const b = new T.Mesh(FORGE.X.roots(), LOOK.real()); b.scale.setScalar(.62); b.frustumCulled = false; g.add(GFX.cast(b)); scene.add(g); return g; });
const boltM = (() => { const L = FORGE.bolts(60, .3, 5), mt = LOOK.bolt('#ff5068'); return pool(4, () => { const m = mesh(L[0], mt, 5); m.L = L; return m; }); })();
const TRAP = { twin: '가시가 두 겹', fire: '불기둥은 더 높이 뛰기', ball: '굴러오는 바위', bolt: '번개 밑으로 낮게', orbit: '맴도는 결정 사이로', hunt: '따라오는 결정은 마지막에 피하기' };
const mtr = $('meter'); let fxOn = '', view = null;
function drawFx() { const f = view && view.fx; if (f && f[0] !== fxOn) fxE.className = fxOn = f[0]; fxE.style.opacity = f ? f[1].toFixed(3) : 0; const A = mode === 'play' && R.act, q = A ? A.meter : -1; mtr.classList.toggle('on', q >= 0); if (q >= 0) { mtr.firstChild.style.transform = `scaleX(${cl(q, 0, 1)})`; mtr.classList.toggle('bad', A.id !== 'sonic' && q < .3); } }
const fxE = $('fx');

// 비틀림 레일의 한 점: 축을 감아 도는 자리와 그 자리의 기울기
function railAt(o, x) { const A = R.railA(o, x), r = R.railR(o, x), y = R.railY(o, x); return { A, y: y - Math.cos(A) * r, z: R.t.c(x) - Math.sin(A) * r }; }
const railM = new Map(), mRail = bm(2), mTie = LOOK.prop();
function rails() {
  const all = duel ? duel.p[0].R.rails.concat(duel.p[1].R.rails) : R.rails;
  for (const [o, g] of railM) if (!all.some(q => q.x0 === o)) { scene.remove(g); g.children.forEach(m => m.geometry.dispose()); railM.delete(o); }
  for (const o of all) if (!railM.has(o.x0) && o.x0 < R.x + 560) {
    const g = new T.Group(), b = new MODELS.B(), t = new MODELS.B(), L = o.x1 - o.x0, at = (x, sd, dn = 0) => { const q = railAt(o, x), c = Math.cos(q.A), n = Math.sin(q.A); return [x, q.y - n * sd - c * (.35 + dn), q.z + c * sd - n * (.35 + dn)]; };
    for (const k of [-1, 1]) b.tube(150, 5, u => at(o.x0 + L * u, k * 2.3), () => .2);
    t.tube(110, 6, u => at(o.x0 + L * u, 0, 1.1), () => .42);
    for (let x = o.x0 + 3; x < o.x1 - 1; x += 5.2) for (const k of [-1, 1]) t.tube(1, 4, u => { const a = at(x, 0, 1.1), e = at(x, k * 2.3); return [mix(a[0], e[0], u) + u * .01, mix(a[1], e[1], u), mix(a[2], e[2], u)]; }, () => .17);
    const gb = b.geo(); g.add(new T.Mesh(gb, mRail), new T.Mesh(t.geo('aE', 1), mTie)); g.children.forEach(m => m.frustumCulled = false); g.children[0].renderOrder = 4; scene.add(g); railM.set(o.x0, g); }
}
/* ---------- 색 ---------- */
const cur = { top: new T.Color(), hor: new T.Color(), lit: new T.Color(), shade: new T.Color(), sun: new T.Color(), glow: new T.Color(), prop: new T.Color(), path: new T.Color(), hz: 1, mat: [0, 0, 0, 0], rip: 1, star: 0, amb: [0, 0, 0, 1], mat2: [0, 0, 0, 0], fog: 1 };
let night = 0, sunF = 1, sunA = -.23;
const mulc = (o, c, a, k) => o.setRGB(c.r * mix(1, a[0], k), c.g * mix(1, a[1], k), c.b * mix(1, a[2], k));
function paint(z, k, nightTo, dt) {
  const p = PAL[z]; for (const n of ['top', 'hor', 'lit', 'shade', 'sun', 'glow', 'prop', 'path']) cur[n].lerp(p[n], k);
  for (let i = 0; i < 4; i++) { cur.mat[i] = mix(cur.mat[i], p.mat[i], k); cur.amb[i] = mix(cur.amb[i], p.amb[i], k); } for (let i = 0; i < 4; i++) cur.mat2[i] = mix(cur.mat2[i], p.mat2[i], k); cur.fog = mix(cur.fog, p.fog, k); U.uMat2.value.set(...cur.mat2); U.uFog.value = cur.fog; cur.hz = mix(cur.hz, p.hz, k); cur.rip = mix(cur.rip, p.rip, k); cur.star = mix(cur.star, p.star, k);
  night = mix(night, nightTo, ease(1.6, dt));
  const d = 1 - ss(0, .55, sunF), n = night;
  const f = (u, c, a, b) => { mulc(u.value, c, a, d); mulc(u.value, u.value, b, n); };
  f(U.uTop, cur.top, [.5, .3, .55], [.12, .16, .3]); f(U.uHor, cur.hor, [1, .56, .46], [.12, .18, .42]); f(U.uLit, cur.lit, [.92, .6, .62], [.7, .7, .9]); f(U.uShade, cur.shade, [.62, .5, .72], [.6, .6, .8]);
  f(U.uSunC, cur.sun, [1, .62, .36], [.4, .45, .7]); f(U.uGlow, cur.glow, [1, .94, .9], [.8, .85, 1]); f(U.uProp, cur.prop, [.85, .6, .7], [.6, .6, .9]);
  f(U.uPc, cur.path, [1, .92, .8], [.6, .6, .8]); U.uHz.value = cur.hz; U.uMat.value.set(...cur.mat); U.uRip.value = cur.rip; U.uStar.value = Math.max(cur.star, d * .35); U.uNight.value = n;
  am.uniforms.uD.value.set(...cur.amb); if (dt < 1) { const o = U.uO.value, up = cur.amb[1]; o.x -= cur.amb[0] * 2 * dt; o.y += up * 2 * dt; o.z += cur.amb[2] * dt; }
  const el = mix(-.085, .235, Math.pow(cl(sunF, 0, 1), .85)) - n * .12 + (U.uBr.value - .09) * .6 * cl(sunF, 0, 1), az = sunA; U.uSun.value.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
}

/* ---------- 이야기: 해를 잡으러 간 어미 ---------- */
const TALE = [['Mom went to catch the sun.', 'She forgot me.'], ['Mom took the sun.', 'I got the moon.']], FIN = [['There you are.', 'Too heavy for one.', 'Race you.'], ["You're tiny.", 'Too heavy for one.', 'Race you.']],
  MEM = [['', 'She was here.', 'Still warm.', 'She got tired.', 'Almost.', 'Mom?'], ['', 'No mom this time.', 'Ouch.', 'So quiet.', 'Someone is up there.', 'Hey!']]; WORLDS.forEach(w => { TALE.push([w.say]); FIN.push(w.fin); MEM.push(['', w.mem]); });
const friend = m => m === 0 || m === 13 || m === 15 ? 'mom' : m === 1 ? 'luna' : ROADS[m].ray.id, INTRO = () => S.map > 1 ? 5.4 : 8.6;   // 그 길의 끝에서 만나는 이
const mom = mesh(ray.geometry, LOOK.ray(), 2), momR = new Rib(60), mu = mom.material.uniforms; mom.rotation.order = 'YZX';
let who = ''; function cast(b) { if (who === b) return; who = b; const q = b === 'mom' ? { c: ['#fffaf0', '#ff9d3a', '#ffe48a'], p: 0 } : RAYS.find(r => r.id === b), c = q.c; mu.uC1.value.set(c[0]); mu.uC2.value.set(c[1]); mu.uC3.value.set(c[2]); mu.uPt.value = q.p !== undefined ? q.p : RAYS.indexOf(q); momR.m.material.uniforms.uC.value.set(b === 'luna' ? '#cfdcff' : c[2]); }
let tale = 0, ghost = 9, sayT = [], sayOn = ''; const mp = new T.Vector3(), mv = new T.Vector3();
function say(t) { if (t === sayOn) return; sayOn = t; const e = $('say'); if (t) e.textContent = t; e.classList.toggle('on', !!t); }
const line = (t, a, b, s) => tale > a && tale < b ? s : '';
const toSun = (o, da, de, d) => { const s = U.uSun.value, az = Math.atan2(s.z, s.x) + da, el = Math.asin(s.y) + de; return o.set(cp.x + Math.cos(el) * Math.cos(az) * d, cp.y + Math.sin(el) * d, cp.z + Math.cos(el) * Math.sin(az) * d); };
function intro() { tale = 0; ui('intro'); SND.init(); SND.mom(12); }
function introEnd() { if (mode !== 'intro') return; say(''); S[K('intro')] = 1; save(); momR.q.length = 0; ui('home'); start(); }
function finale() { tale = 0; ui('finale'); hold = false; R.rail = null; const far = R.x + 520; R.rails = R.rails.filter(o => o.x0 > far); R.items = R.items.filter(o => o.rail ? o.rail.x0 > far : o.x > R.x + 330); R.lifts = R.lifts.filter(o => o.x > R.x + 330); R.thorns = R.thorns.filter(o => o.x > R.x + 420); mp.set(0, 0, 0); SND.mom(12); }
function finaleEnd() { say(''); S[K('end')] = 1; const m = S.map, gift = m === 1 ? 'luna' : m > 1 ? ROADS[m].ray.id : '', nx = ROADS[m + 1], news = () => nx ? toast('새로운 길', nx.name + '. 첫 화면에서 고를 수 있다') : toast('모든 길의 끝', '여기까지 온 가오리는 너뿐이다'); if (nx) fresh.push([nx.name + ' 길이 열렸다', 0]); if (gift && !S.rays.includes(gift)) { const g = RAYS.find(r => r.id === gift); S.rays.push(gift); fresh.push([g.n + ' 가오리가 함께 간다', 0]); toast('새 가오리', g.n + ', 이제 함께 간다'); setTimeout(news, 3000); } else news(); save(); R.sun = R.sunMax; R.vx = 52; R.vy = 5; R.air = 1; R.ground = false; R.apex = 0; acc = 0; ui('play'); zoneCard(R.zone); }
function story(dt) {
  tale += dt;
  if (mode === 'intro') { say(S.map > 1 ? line(0, 1.5, 4.7, TALE[S.map][0]) : line(0, 2.3, 5, TALE[S.map][0]) || line(0, 5.6, 8, TALE[S.map][1])); if (tale > INTRO()) introEnd(); return; }
  say(line(0, .8, 3.6, FIN[S.map][0]) || line(0, 4.4, 7.4, FIN[S.map][1]) || line(0, 9, 11.2, FIN[S.map][2]));
  if (tale - dt < 7.6 && tale >= 7.6) { SND.flare(); flash(); buzz([20, 30, 60]); } if (tale - dt < 4.2 && tale >= 4.2) SND.mom(24);
  R.vx = mix(R.vx, 27, ease(2, dt)); R.x += R.vx * dt; const g = R.t.h(R.x), y = mix(R.y, Math.max(g + 5, (g + R.t.h(R.x + 40)) / 2 + 12), ease(1.6, dt)); R.vy = mix(R.vy, (y - R.y) / dt * .5, ease(3, dt)); R.y = y; R.ground = false; R.air = 1; R.populate();
  if (tale > 11.4) finaleEnd();
}
// 어미가 있을 자리. 카메라가 정해진 뒤에 부른다
function drawMom(dt) {
  const x = R.x, home = mode === 'home', side = S[K('end')] && (mode === 'play' || mode === 'end' || mode === 'over'); if (R.act && !home) { mom.visible = false; momR.q.length = 0; momR.draw(); return; } let on = true, fl = .5, tr = 0, sc = 1.5, roll = Math.sin(tm * .8) * .08; ghost += dt; cast(mode === 'intro' || !S[K('intro')] ? S.map > 1 ? friend(S.map - 1) : 'mom' : friend(S.map));
  if (home || mode === 'intro') { on = !S[K('intro')] || S[K('end')] || mode === 'intro'; mp.set(x + 10, R.y + 5.6 + Math.sin(tm * .9) * .4, -6.4); mv.set(1, .1 + Math.sin(tm * .8) * .05, -.1); sc = 1.35;
    if (mode === 'intro' && tale > 1.6) { const q = tale - 1.6, d = 3 * q + 11 * q * q, s = S.map ? { x: .35, y: .5, z: -.8 } : U.uSun.value; mp.x += s.x * d; mp.y += Math.max(0, s.y + .03) * d + 2.2 * q; mp.z += s.z * d * 1.15; mv.set(1, .16, s.z); fl = 1; tr = 1; } }
  else if (mode === 'finale') { const near = ss(0, 4.2, tale), out = ss(10, 11.4, tale), wob = (1 - ss(7.2, 8.2, tale)) * Math.sin(tm * 9) * .05;
    toSun(mp, -.115 * near, -.12 + wob * .1, mix(170, 44, near)); mv.set(1, .3 - .15 * ss(7.4, 9, tale), 0); roll = wob * 3; fl = 1; tr = tale > 7.4 ? 1 : 0; sideAt(a3); mp.lerp(a3, out);
    toSun(b3, .1, -.125, 36); ray.position.lerp(b3, ss(3.6, 6, tale) * (1 - out)); ray.rotation.x = mix(ray.rotation.x, roll, .5); sc = 1.45; }
  else if (side) { sideAt(a3); if (jump || mp.distanceTo(a3) > 60) mp.copy(a3); mv.set(1, cl((a3.y - mp.y) * .12, -.6, .6), R.t.c1(x)); mp.x = a3.x; mp.y = mix(mp.y, a3.y, ease(5, dt)); mp.z = mix(mp.z, a3.z, ease(5, dt)); roll = R.t.bank(x) * .6; fl = .3; tr = mode === 'play' ? .6 : 0; sc = 1.2; }
  else if (mode === 'play' && ghost > 0 && ghost < 4.6) { const d = 40 + 16 * ghost + 13 * ghost * ghost; mp.set(x + d, camY + 9 + d * .07, mix(R.t.c(x), R.t.c(x + 40), .4) - 7 + ghost * 2); mv.set(1, .12, -.05); fl = .8; tr = 1; sc = 1.7; }
  else on = false;
  mom.visible = on; if (!on || !tr) momR.q.length = 0;
  if (on) { mom.position.copy(mp); mom.rotation.set(roll, -Math.atan2(mv.z, mv.x), Math.atan2(mv.y, mv.x)); mom.scale.setScalar(sc * (who === 'mom' ? 1 : .62)); mu.uFlap.value = mix(mu.uFlap.value, fl, ease(4, dt)); mu.uFold.value = 0;
    if (tr && dt > 0) { momR.push(mp.x - 2, mp.y, mp.z, .9 * sc * tr, .7 * tr); if (!side) puff(mp.x + rnd(2), mp.y + rnd(1), mp.z - R.t.c(mp.x) + rnd(3), rnd(2), rnd(1) - .5, rnd(2), 1.3, U.uGlow.value, 1.3, 1, 0); } }
  momR.draw();
}
function sideAt(o) { const q = R.x + 15; return o.set(q, Math.max(R.y + 4.5, R.t.h(q) + 5), R.t.c(q) - 6.5); }

/* ---------- 상태 ---------- */
let mode = 'home', hold = false, paused = false, slow = 1, slowTo = 1, tm = 0, acc = 0, shake = 0, hit = 0, fold = 0, flap = 0, pit = 0, zoom = 1, show = 0, dexI = 0, rayI = 0, cineT = 0, cineB = null, endT = 0, overV = 0, heat = 0, camY = 0, newBest = false, startLight = 0, fresh = [];
let cp = new T.Vector3(), ct = new T.Vector3(); const a3 = new T.Vector3(), b3 = new T.Vector3(), m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), v1 = new T.Vector3(1, 1, 1);
let jump = true, ridT = 0, camRoll = 0, rayRoll = 0, spin = 0, spinD = 1, stop = 0, kick = 0, yaw = 0, railK = 0, lastRail = null; const vA = new T.Vector3(), vB = new T.Vector3();
let seed = 1;
function fresh_run() {
  stage.hide(); view = null;
  seed = (Math.random() * 1e9) | 0; R = new SIM.Run(seed, duel ? duelCfg() : Object.assign({}, S.up, { ray: S.ray, pal: S.pal, known: S.known.slice(), map: S.map }));
  for (const [k, c] of [...chunks]) drop(k, c); terrain(0, 1); ribs.forEach(r => r.q.length = 0); pt.length = 0; night = 0; sunF = 1; jump = true; pit = 0; zoom = 1; railK = camRoll = rayRoll = spin = stop = kick = 0; U.uFl.value = 0; heat = 0; SND.setZone(zi(0), MP()); U.uMoon.value = MP(); dressRoad(); Object.values(beast).forEach(m => m.visible = false); camY = R.y;
}
// 이 길에서 쓸 물체를 달리기 전에 조금씩 준비한다
const warmed = new Set(); let warmQ = null, warmN = 0;
function prep() { if (!warmQ) return; if (warmN < 3) { warmN++; return; } const id = road().act;
  if (!warmQ.length) { if (id && acts0 !== id) { for (const g of stage.make(id).pre) if (!warmed.has(g.uuid)) { warmed.add(g.uuid); warmQ.push(new T.Mesh(g, mReal)); } acts0 = id; } scene.traverse(o => { if (!o.geometry || !o.material) return; const k = o.geometry.uuid + o.material.uuid + (o.isInstancedMesh ? 1 : 0); if (warmed.has(k)) return; warmed.add(k); warmQ.push(o); }); if (!warmQ.length) warmQ = null; return; }
  const t = performance.now(); while (warmQ.length && performance.now() - t < 5) GFX.warm(warmQ.pop(), cam); if (!warmQ.length) warmQ = null; }
let acts0 = '';
function dressRoad() { warmQ = []; warmN = 0; const w = road(); U.uBr.value = w.br || .09; document.body.classList.toggle('moon', MP() === 1); document.body.dataset.over = w.over || ''; const p = PAL[zi(0)]; $('sunb').style.background = S.map > 1 ? `linear-gradient(90deg,${p.prop.getStyle()},${p.glow.getStyle()} 55%,#fff)` : ''; }
function ui(m) { mode = m; document.body.dataset.mode = m; }
function home() { fresh_run(); ui('home'); rayI = Math.max(0, RAYS.findIndex(r => r.id === S.ray)); SND.setLive(false); drawHome(); jumpPaint(0); }
function jumpPaint(z) { paint(zi(z), 1, 0, 10); }
function start() {
  if (!S.rays.includes(RAYS[rayI].id)) { rayI = RAYS.findIndex(r => r.id === S.ray); drawHome(); }
  if (!S[K('intro')]) { intro(); return; }
  if (mode === 'over') { fresh_run(); jumpPaint(0); flash(); } else same_run();
  closeSheet(); ui('play'); hold = false; ghost = 9; say(''); clearTimeout(sayT); slow = slowTo = 1; newBest = false; startLight = S.light; fresh = []; endT = 0; SND.init(); SND.setLive(true); acc = 0;
  zoneCard(0); $('best').textContent = S[K('best')] ? '최고 ' + fmt(S[K('best')]) : '';
}
function same_run() { R = new SIM.Run(seed, Object.assign({}, S.up, { ray: S.ray, pal: S.pal, known: S.known.slice(), map: S.map })); blendT = 1.1; camY = R.y; }
function flash() { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
const hurt = () => { const e = $('hurt'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };
function zoneCard(i, nm, ko) { const z = SIM.ZONES[zi(i)], e = $('zone'); $('zn').textContent = nm || z.name; $('zk').textContent = ko ? ko : i >= zones() ? z.ko + ', ' + (Math.floor(i / zones()) + 1) + '바퀴째' : z.ko; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function pop(t, s, c) { if (duel) { duelPop(t, c); return; } const e = $('pop'); $('pt').textContent = t; $('ps').textContent = s || ''; e.className = c || ''; void e.offsetWidth; e.classList.add('go'); }
let toastT; function toast(t, s) { const e = $('toast'); e.querySelector('b').textContent = t; e.querySelector('span').textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
const buzz = v => { try { navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive) && navigator.vibrate(v); } catch (e) {} };

const val = k => k === 'dist' ? (S.map ? 0 : R.x) : k === 'moon' ? (S.map === 1 ? R.x : 0) : k === 'ends' ? ends() : k === 'kmh' ? R.stat.top * 3.6 : R.stat[k];
function quests() { let ch = false; S.q.forEach((q, i) => { const d = QUEST[q]; if (d && val(d[1]) >= d[2]) { S.light += d[3]; fresh.push([d[0], d[3]]); toast('의뢰 완료', d[0] + '  +' + d[3]); SND.buy(); S.q[i] = Math.max(...S.q, 2) + 1; ch = true; } }); if (ch) save(); }

function events() {
  for (const e of R.ev) switch (e.k) {
    case 'shard': SND.shard(); break;
    case 'perfect': { SND.perfect(e.n); buzz(12); shake = Math.min(.8, .3 + e.n * .04); hit = 1; stop = .055; kick = 1; pop(e.n > 1 ? 'PERFECT ' + e.n : 'PERFECT', '', R.flare ? 'fl' : '');
      const g = U.uGlow.value, l = U.uLit.value; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; puff(R.x, R.y + .5, 0, R.vx * .75 + Math.cos(a) * 15, 5 + Math.random() * 8, Math.sin(a) * 15 + R.vx * .75 * R.t.c1(R.x), 1.1, g, .7, 1, 12); } for (let i = 0; i < 14; i++) puff(R.x + rnd(2), R.y, rnd(3), R.vx * .5 + rnd(8), 5 + Math.random() * 8, rnd(12), 1.3, l, .6, 0, 26, .5); break; }
    case 'land': SND.land(); shake = Math.max(shake, .2); if (e.good) pop('GOOD', '', 'sm'); break;
    case 'pop': SND.pop(e.q); buzz(8); hit = Math.max(hit, .5); kick = 1; dust(12, 7, U.uGlow.value, 1); break;
    case 'rail': SND.rail(); buzz([15, 25, 15]); shake = .4; kick = 1; if (S.known.length + S.runs < 40) pop('TWIST', '', 'big'); break;
    case 'railoff': SND.launch(); buzz(20); kick = 1; camRoll -= Math.round(camRoll / 6.28319) * 6.28319; dust(16, 9, U.uGlow.value, 1); break;
    case 'bad': SND.bad(); shake = .55; buzz(25); for (let i = 0; i < 22; i++) puff(R.x + rnd(2), R.y, rnd(2), R.vx * .5 + rnd(10), 5 + Math.random() * 10, rnd(12), 1.8, U.uLit.value, .8, 0, 24, .6); break;
    case 'flare': SND.flare(); buzz([20, 30, 40]); flash(); setTimeout(() => mode === 'play' && pop('FLARE', '빛이 두 배, 시간은 천천히', 'fl big'), 260); break;
    case 'shield': pop('지켜 냈다', '연속이 이어진다'); SND.lift(); break;
    case 'launch': SND.launch(); if (e.v > 21) { spin = 1; spinD = Math.sin(R.t.bank(R.x)) >= 0 ? 1 : -1; } break;
    case 'lift': SND.lift(); shake = .3; for (let i = 0; i < 16; i++) puff(R.x + rnd(3), R.y + rnd(1), rnd(3), R.vx * .6 + rnd(6), 14 + Math.random() * 16, rnd(6), 1, U.uGlow.value, .8, 1, 6); break;
    case 'thorn': SND.thorn(); buzz([30, 20, 50]); shake = .7; pop('OUCH', '', 'sm'); for (let i = 0; i < 22; i++) puff(R.x + rnd(2), R.y + 1, rnd(3), R.vx * .7 + rnd(12), 6 + Math.random() * 10, rnd(12), 1.1, mThorn.uniforms.uGlow.value, .7, 1, 20); break;
    case 'leap': SND.leap(); break;
    case 'actstart': stage.begin(e.id); S.seen['a_' + e.id] = (S.seen['a_' + e.id] || 0) + 1; R.act.mul = S.seen['a_' + e.id] < 4 ? .5 : 1; flash(); ribs.forEach(r => r.q.length = 0); pt.length = 0; if (e.id === 'flee') terrain(R.x, true, 330, 3); SND.act('start'); if (e.id === 'parry') SND.setLive(false); { const z = SIM.ZONES[SIM.MAPS[S.map].off + (e.lv && zones() === 4 ? 3 : 1)]; zoneCard(0, z.name, R.act.d.ko); } break;
    case 'actend': stage.hide(); view = null; flash(); terrain(R.x, true); jump = true; zoom = 1; camY = R.y; camRoll = rayRoll = spin = 0; ribs.forEach(r => r.q.length = 0); pt.length = 0; SND.setLive(true); SND.zone(); buzz([20, 30, 40]); pop(e.clean ? 'CLEAN' : 'ESCAPED', e.clean ? '한 번도 안 맞았다. 빛 +25' : '', 'big'); break;
    case 'ahit': SND.thorn(); buzz([30, 20, 50]); hit = 1; pop('OUCH', '', 'sm'); hurt(); { const p = ray.position, k = mThorn.uniforms.uGlow.value; for (let i = 0; i < 24; i++) puff(p.x + rnd(2), p.y + rnd(1), p.z + rnd(2), rnd(16) + (view && view.land ? R.vx * .6 : 0), rnd(16), rnd(16), 1.2, k, .7, 1, 6); } break;
    case 'apass': SND.act('pass', e.n); if (e.n && e.n % 10 === 0) pop(e.n + ' 연속', '', 'sm'); break;
    case 'aparry': SND.act('parry', e.n); buzz(e.good ? 14 : 8); hit = 1; if (e.good && e.n % 4 === 0) pop('PERFECT', '', 'sm'); { const p = ray.position, g = U.uGlow.value; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; puff(p.x + 2, p.y, p.z, 50, Math.sin(a) * 22, Math.cos(a) * 22, 1.1, g, .45, 1, 0); } } break;
    case 'abeat': SND.act('beat', e.n); break; case 'awhiff': SND.act('whiff'); break; case 'awarn': SND.act('warn'); break; case 'aeye': SND.act('eye'); buzz(40); break;
    case 'aflip': case 'ajump': case 'agrab': case 'atap': SND.act(e.k); hit = Math.max(hit, .35); break; case 'afling': SND.launch(); break; case 'aland': SND.act('land'); dust(6, 5, U.uLit.value, 0); break;
    case 'afull': SND.act('full'); buzz(6); break; case 'adash': SND.act('dash'); buzz(25); break; case 'asmash': SND.act('smash'); buzz([20, 10, 40]); stage.shatter(R.x + 4, R.t.h(R.x) + 6, 0); { const g = U.uGlow.value; for (let i = 0; i < 40; i++) puff(R.x + 8, R.t.h(R.x) + 6 + rnd(9), rnd(16), 50 + rnd(30), rnd(24), rnd(30), 1.6, g, .7, 1, 10); } break;
    case 'adoor': SND.lift(); pop('앞으로', '', 'sm'); break; case 'afall': flash(); break;
    case 'zone': SND.setZone(zi(e.i), S.map); if (e.i >= zones() && !S[K('end')]) { finale(); break; } SND.zone(); zoneCard(e.i); flash(); if (!S[K('end')]) { ghost = -1.5; SND.mom(24, .07); }
      if (e.i > S[K('mem')] && MEM[S.map][e.i]) { S[K('mem')] = e.i; save(); clearTimeout(sayT); sayT = setTimeout(() => { if (mode !== 'play') return; say(MEM[S.map][e.i]); sayT = setTimeout(() => say(''), 3000); }, 1500); } break;
    case 'sunrise': pop('MEDUSA', '해가 다시 떠오른다', 'big'); SND.flare(); flash(); break;
    case 'door': flash(); SND.lift(); terrain(R.x, true); jump = true; ribs.forEach(r => r.q.length = 0); pop('DOOR', '500m 앞'); break;
    case 'drop': SND.launch(); break;
    case 'beast': meet(e); break;
    case 'over': S.runs++; if (S.map) S[K('runs')]++; endT = 0; overV = Math.hypot(R.vx, R.vy); ui('end'); SND.over(); SND.setLive(false); pop('NOT YET', ROADS[S.map].set, 'big'); say(''); clearTimeout(sayT); break;
  }
  R.ev.length = 0;
}
function meet(e) {
  const p = PALS[e.zone], first = !S.known.includes(p.z); SND.beast(); buzz(60);
  cineB = e.b; cineT = first ? 3.4 : 1; slowTo = first ? .03 : .3; slow = slowTo;
  if (first) { S.known.push(p.z); if (!S.pal) S.pal = p.id; if (S.known.length === 6 && !S.rays.includes('eclipse')) { S.rays.push('eclipse'); fresh.push(['여섯 짐승을 모두 만나 ECLIPSE가 깨어났다', 0]); }
    $('bn').textContent = p.n; $('bd').textContent = p.d; document.body.classList.add('cine'); save(); fresh.push([p.n + ' 발견', 60]); }
  else pop(p.n, '빛 +60, 해가 다시 높이 뜬다');
}
function finish() {
  const d = Math.floor(R.x); newBest = d > S[K('best')]; S.light += R.light; if (newBest) S[K('best')] = d; save(); ui('over');
  const next = SIM.ZLEN * (R.zone + 1), nz = SIM.ZONES[zi(R.zone + 1)];
  $('oD').textContent = fmt(d); $('oB').textContent = newBest ? '최고 기록' : '최고 ' + fmt(S[K('best')]);
  $('oB').className = newBest ? 'new' : '';
  $('oN').textContent = (!S[K('end')] && R.zone + 1 === zones() ? ROADS[S.map].name + ' 끝' : nz.name) + '까지 ' + fmt(next - d) + 'm'; $('oBar').style.width = (100 * (d - SIM.ZLEN * R.zone) / SIM.ZLEN) + '%';
  $('oL').textContent = '+' + fmt(R.light); $('oS').textContent = '완벽한 착지 ' + R.stat.perfect + '번, 최고 연속 ' + R.stat.bestCombo;
  const li = $('oQ'); li.textContent = '';
  fresh.slice(-3).forEach(([t, v]) => row(li, t, v ? '+' + v : '', 1)); if (fresh.length > 3) row(li, '그 밖에 ' + (fresh.length - 3) + '개 더', '+' + fresh.slice(0, -3).reduce((a, f) => a + f[1], 0), 1); S.q.filter(q => QUEST[q]).slice(0, Math.max(1, 3 - fresh.length)).forEach(q => { const k = QUEST[q]; row(li, k[0], '+' + k[3], 0, cl(val(k[1]) / k[2], 0, 1)); });
  const c = UPS.filter(u => S.up[u.id] < 8 && upCost(S.up[u.id]) <= S.light).length; $('oUp').querySelector('i').hidden = !c;
  $('oUp').querySelector('span').textContent = '강화';
}
function row(ul, t, v, done, f) { const l = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = t; b.textContent = v; l.append(a, b); if (done) l.className = 'done'; else if (f !== undefined) { const m = document.createElement('i'); m.style.width = f * 100 + '%'; l.append(m); } ul.append(l); }

/* ---------- 첫 화면과 창 ---------- */
const shown = r => !r.m || S.rays.includes(r.id) || opened(r.m);   // 아직 못 가는 길의 가오리는 숨겨 둔다
function drawHome() {
  const r = RAYS[rayI], own = S.rays.includes(r.id); dress(r.id); $('hL').textContent = fmt(S.light);
  $('rn').textContent = r.n; $('rd').textContent = r.d; $('hB').textContent = S[K('best')] ? '최고 ' + fmt(S[K('best')]) + 'm' : ''; { const w = ROADS[S.map], n = ROADS.findIndex((_, m) => opened(m) && !S[KM('end', m)]); $('mapb').querySelector('i').style.background = w.css; $('mapb').querySelector('b').textContent = w.name; $('mapb').classList.toggle('new', n > S.map && !S[KM('runs', n)]); }
  const b = $('buy'); b.hidden = own; if (!own) { b.textContent = r.cost === -2 ? 'MOON 끝에서 만난다' : r.cost === -3 ? r.n + ' 끝에서 만난다' : r.cost < 0 ? '하늘 짐승 ' + S.known.length + ' / 6' : '빛 ' + fmt(r.cost) + '으로 깨우기'; b.classList.toggle('no', r.cost < 0 || r.cost > S.light && !maker); }
  $('go').hidden = !own; $('dots').innerHTML = RAYS.map((r, i) => shown(r) ? `<i class="${i === rayI ? 'on' : ''}"></i>` : '').join('');
  $('bUp').querySelector('i').hidden = !UPS.some(u => S.up[u.id] < 8 && upCost(S.up[u.id]) <= S.light);
  $('snd').classList.toggle('off', S.mute); ray.material.uniforms.uHit.value = 0;
}
function turn(d) { if (mode === 'home') { do rayI = (rayI + d + RAYS.length) % RAYS.length; while (!shown(RAYS[rayI])); const r = RAYS[rayI]; if (S.rays.includes(r.id)) { S.ray = r.id; save(); } show = 1; drawHome(); } else if (mode === 'dex') { dexI = (dexI + d + 6) % 6; show = 1; drawDex(); } SND.init(); SND.ui(); }
function drawDex() { const p = PALS[dexI], k = S.known.includes(p.z) || maker; $('dn').textContent = k ? p.n : '???'; $('dz').textContent = SIM.ZONES[dexI].name + '의 하늘';
  $('dd').textContent = k ? p.d : '빛기둥 위 높은 곳에 있다. 날아가서 닿으면 만난다.'; const b = $('eq'); b.hidden = !k; b.textContent = S.pal === p.id ? '함께하는 중' : '데려가기'; b.classList.toggle('on', S.pal === p.id);
  $('ddots').innerHTML = PALS.map((_, i) => `<i class="${i === dexI ? 'on' : ''}"></i>`).join(''); $('dc').textContent = S.known.length + ' / 6'; }
let back = 'home';
function sheet(k) { back = mode; SND.init(); SND.ui(); if (k === 'dex') { if (mode === 'over') { home(); } ui('dex'); jump = true; const i = PALS.findIndex(p => p.id === S.pal); dexI = i < 0 ? 0 : i; drawDex(); return; }
  document.body.dataset.sheet = k; k === 'up' ? drawUp() : k === 'map' ? drawMap() : drawQ(); }
function drawMap() { $('mn').textContent = ends() + ' / ' + ROADS.length; $('ml').innerHTML = GROUPS.map((g, gi) => { const ms = ROADS.map((w, m) => m).filter(m => ROADS[m].group === gi), any = ms.some(opened); return `<h3>${gi === 3 && !any ? '???' : g}</h3><div>` + ms.map(m => { const w = ROADS[m], o = opened(m), e = S[KM('end', m)], b = S[KM('best', m)], hid = !o && gi === 3; return `<button data-m="${m}" class="${o ? '' : 'lock'}${m === S.map ? ' on' : ''}${e ? ' done' : ''}${w.ring ? ' ring' : ''}"><i style="background:${hid ? '#1a0a18' : w.css}"></i><b>${hid ? '???' : w.name}</b><span>${e ? '완주' : o ? b ? Math.min(99, Math.floor(b / zones(m) / 13)) + '%' : '새 길' : '잠김'}</span></button>`; }).join('') + '</div>'; }).join(''); }
function closeSheet() { delete document.body.dataset.sheet; if (mode === 'home') drawHome(); }
function drawUp() { $('uL').textContent = fmt(S.light); $('ups').innerHTML = UPS.map(u => { const l = S.up[u.id], c = upCost(l), mx = l >= 8, no = c > S.light && !maker;
  return `<button data-u="${u.id}" class="${mx ? 'max' : no ? 'no' : ''}"><svg viewBox="0 0 32 32">${u.i}</svg><div><b>${u.n}</b><span>${u.d}</span><p>${Array.from({ length: 8 }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</p></div><em>${mx ? '끝까지' : fmt(c)}</em></button>`; }).join(''); }
function drawQ() { const ul = $('ql'); ul.textContent = ''; const o = S.q.filter(q => QUEST[q]); o.forEach(q => row(ul, QUEST[q][0], '+' + QUEST[q][3], 0)); if (!o.length) row(ul, '모든 의뢰를 끝냈다', '', 1);
  $('qn').textContent = (Math.max(...S.q, 2) + 1 - 3 >= 0 ? Math.min(QUEST.length, Math.max(...S.q) - 2) : 0) + ' / ' + QUEST.length; $('qr').textContent = S.runs ? fmt(S.runs) + '번 달렸고, 가장 멀리 간 거리는 ' + fmt(S[K('best')]) + 'm' : '아직 달린 적이 없다'; $('tl').textContent = [...(S[K('intro')] ? TALE[S.map] : []), ...MEM[S.map].slice(1, S[K('mem')] + 1), ...(S[K('end')] ? FIN[S.map] : ['. . .'])].join('\n'); }
$('ups').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.u, c = upCost(S.up[k]); if (S.up[k] >= 8) return; if (c > S.light && !maker) { SND.no(); b.classList.remove('sh'); void b.offsetWidth; b.classList.add('sh'); return; } if (!maker) S.light -= c; S.up[k]++; save(); SND.buy(); drawUp(); $('ups').querySelector(`[data-u=${k}]`).classList.add('hit'); };
$('buy').onclick = e => { const r = RAYS[rayI]; if (r.cost > S.light && !maker || r.cost < 0 && !maker) { SND.no(); return; } if (!maker) S.light -= r.cost; S.rays.push(r.id); S.ray = r.id; save(); SND.flare(); flash(); show = 1; drawHome(); };
$('eq').onclick = () => { S.pal = S.pal === PALS[dexI].id ? '' : PALS[dexI].id; save(); SND.buy(); drawDex(); };
$('bUp').onclick = $('oUp').onclick = () => sheet('up'); $('bQ').onclick = () => sheet('q'); $('bDex').onclick = $('oDex').onclick = () => sheet('dex');
document.querySelectorAll('.x').forEach(b => b.onclick = () => { SND.ui(); if (mode === 'dex') home(); else { closeSheet(); if (mode === 'over') $('oUp').querySelector('i').hidden = !UPS.some(u => S.up[u.id] < 8 && upCost(S.up[u.id]) <= S.light); } });
document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => turn(+b.dataset.t));
$('go').onclick = () => start(); $('again').onclick = () => start(); $('oHome').onclick = () => { SND.ui(); home(); };
$('snd').onclick = () => { S.mute = !S.mute; save(); SND.init(); SND.mute(S.mute); $('snd').classList.toggle('off', S.mute); };
const pause = v => { if (mode !== 'play') return; if (duel && v && duel.s !== 'run' && duel.s !== 'count') { duelBack(); return; } $('quit').textContent = duel ? '그만두고 다시 고르기' : '그만두고 처음으로'; paused = v; hold = false; if (duel) duel.p.forEach(q => q.hold = false); document.body.classList.toggle('paused', v); SND.hush(v); };
const camB = () => $('camb').textContent = S.cam ? '화면: 같이 돌기' : '화면: 안 어지럽게';
$('camb').onclick = () => { S.cam = S.cam ? 0 : 1; save(); camB(); SND.ui(); }; camB();
$('re').onclick = () => { closeSheet(); if (mode !== 'home') home(); S[K('intro')] = 0; intro(); };
$('mapb').onclick = () => sheet('map');
$('ml').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = +b.dataset.m; if (!opened(m)) { SND.no(); b.classList.remove('sh'); void b.offsetWidth; b.classList.add('sh'); toast(opened(m - 1) || ROADS[m].group < 3 ? ROADS[m].name : '???', ROADS[m - 1].name + ' 끝 ' + fmt(zones(m - 1) * SIM.ZLEN) + 'm에 닿으면 열린다'); return; } closeSheet(); SND.ui(); if (m === S.map) return; S.map = m; save(); flash(); home(); };
$('pz').onclick = () => pause(true); $('res').onclick = () => pause(false); $('quit').onclick = () => { pause(false); if (duel) { duelSetup(); return; } document.body.classList.remove('cine'); S.light += R.light; if (R.x > S[K('best')]) S[K('best')] = Math.floor(R.x); save(); home(); };
let taps = 0, tapT; $('logo').onclick = () => { clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 900); if (++taps >= 7) { taps = 0; maker = !maker; toast('제작자 모드', maker ? '켜짐: 전부 공짜, 짐승 모두 보기' : '꺼짐'); drawHome(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(true); else SND.hush(true); } else if (!paused) SND.hush(false); });

/* 누르기: 화면 어디든 */
let sx = null; const down = e => { if (e.button) return; if (duel) { e.preventDefault(); duelDown(e.pointerId, duelSide(e.clientX, e.clientY)); return; } sx = e.clientX; if (mode === 'intro') { sx = null; return; } if (mode === 'play') { hold = true; e.preventDefault(); } };
const up = e => { if (duel) { duelUp(e.pointerId); return; } if (mode !== 'play' && sx !== null && e.type === 'pointerup' && !document.body.dataset.sheet) { const d = e.clientX - sx; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); else if (e.target === cv && mode === 'home' && S.rays.includes(RAYS[rayI].id)) start(); } hold = false; sx = null; };
cv.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', () => { hold = false; if (duel) { duel.p.forEach(q => q.hold = false); duel.ids.clear(); } }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; } const sh = document.body.dataset.sheet; if (duel && !(e.code === 'Escape' || e.code === 'KeyP')) { const i = ['KeyA', 'KeyL'].indexOf(e.code); if (i >= 0 && !paused) duelDown(e.code, i); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (sh) closeSheet(); else if (mode === 'dex') home(); else pause(!paused); }
  if (e.code === 'ArrowLeft') turn(-1); if (e.code === 'ArrowRight') turn(1);
  if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (sh) return; if (mode === 'intro') return; if (paused) pause(false); else if (mode === 'play') hold = true; else if (mode === 'home' && S.rays.includes(RAYS[rayI].id) || mode === 'over') start(); } });
addEventListener('keyup', e => { if (duel) { duelUp(e.code); return; } if (e.code === 'Space' || e.code === 'ArrowDown') hold = false; });

/* ---------- 매 장면 ---------- */
let hudD = -1, hudL = -1, hint = '';
let tapeS = -1; function tape() { const t = Math.floor(R.time); if (t === tapeS) return; tapeS = t; $('tape').textContent = 'PLAY  SP  0:' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
function hud() {
  const d = Math.floor(R.x), l = R.light; if (d !== hudD) $('dist').textContent = fmt(hudD = d); if (l !== hudL) $('lt').textContent = fmt(hudL = l);
  $('sunb').style.transform = `scaleX(${cl(R.sun / R.sunMax, 0, 1)})`; document.body.classList.toggle('low', R.sun < 9);
  let h = '', th; if (S.map > 1) tape(); const A = R.act;
  if (A) { const n = S.seen['a_' + A.id] || 0; h = A.pull ? '연타!' : A.t < (n < 4 ? 8 : 3) ? A.d.ko : ''; }
  else if (S.map > 1 && !R.rail && (th = R.thorns.find(o => !o.hit && o.x > R.x - 4)) && th.x - R.x < 110 && th.k && (S.seen['t_' + th.k] || 0) < 4) { h = TRAP[th.k]; if (!th.sn) { th.sn = 1; S.seen['t_' + th.k] = (S.seen['t_' + th.k] || 0) + 1; } }
  else if (S.map && S[K('runs')] < 3 && !R.rail && (th = R.thorns.find(o => !o.hit && !o.k && o.x > R.x - 4)) && th.x - R.x < 95) h = '붉은 가시는 뛰어넘기'; else if (R.rail) h = S.runs < 4 ? '누르고 있으면 더 빨라진다' : ''; else if (S.runs < 2 && R.x < 1200 && !(R.carry > 0)) { const s = R.t.d(R.x), p = R.predict(true); if (R.ground) h = s < -.06 ? '빛나는 비탈에서 꾹 누르기' : '오르막에서는 떼기'; else h = R.air > .25 && p && p.s < -.12 ? '빛나는 비탈 쪽으로 누르며 내려앉기' : '떼고 있으면 멀리 난다'; }
  if (h !== hint) { hint = h; $('hint').textContent = h; $('hint').className = h ? 'on' + (/누르|연타/.test(h) ? ' pr' : '') : ''; }
}
let qT = 0, passed = false;
function draw(dt, rdt) {
  const two = duel && duel.i === 1; style(); if (!two) tm += dt; GFX.reset(); U.uTime.value = tm % 1000; const x = R.x, y = R.y, sp = Math.hypot(R.vx, R.vy), gy = R.t.h(x), alt = Math.max(0, y - gy), play = mode === 'play', idle = mode === 'home' || mode === 'dex' || mode === 'intro', fin = mode === 'finale';
  const act = !idle && !fin && R.act; view = act ? stage.draw(act, R, dt, rdt, tm, W / H, cam) : null; stage.frags(dt); if (!duel) terrain(x, false, view ? view.back : 70, view && view.back > 99 ? 3 : 12);
  { const on = !view || view.land; for (const [k, c] of chunks) { const s = on && (!duel || k * CX > x - 130 && k * CX < x + 700); c.m.visible = s; for (const q of c.pr) q.visible = s && (!duel || q.position.x > x - 30); } const e = U.uEat.value; if (view && view.eat) { e.set(view.eat[0], view.eat[1], view.eat[2], 1); } else e.w = 0; }
  if (!two) { sunA = mix(sunA, idle ? -.23 : -.03, ease(1.5, rdt)); sunF = idle ? .4 : fin ? mix(sunF, tale > 7.6 ? 1 : .4, ease(tale > 7.6 ? 1.5 : 2.5, rdt)) : mix(sunF, R.sun / R.sunMax, ease(play ? 3 : 1, dt || .001));
  U.uMoon.value = mode === 'dex' ? 0 : MP(); paint(mode === 'dex' ? dexI : zi(duel ? Math.max(duel.p[0].R.zone, duel.p[1].R.zone) : R.zone), ease(idle ? 5 : 2.2, rdt), mode === 'end' || mode === 'over' ? 1 : 0, rdt); }
  if (view) { const q = view.sun; if (q) { U.uSun.value.set(Math.cos(q.el) * Math.cos(q.az), Math.sin(q.el), Math.cos(q.el) * Math.sin(q.az)); U.uBr.value = q.br; U.uMoon.value = q.moon; } if (view.fogf) U.uFog.value = cur.fog * view.fogf; } else U.uBr.value = road().br || .09;
  if (!two) { heat = mix(heat, play ? R.act ? .55 + Math.min(R.act.streak, 12) * .035 : cl((sp - 24) / 50, 0, 1) * .6 + Math.min(R.combo, 5) * .08 : 0, ease(2, rdt)); SND.frame(R.act ? R.act.v : sp, R.ground && play, heat, hold); }

  /* 가오리 자세 */
  const u = ray.material.uniforms; fold = mix(fold, play && hold ? 1 : 0, ease(16, rdt)); flap = mix(flap, idle ? .55 : play && !hold && !R.ground ? .3 : .04, ease(5, rdt)); u.uFold.value = fold; u.uFlap.value = flap; hit = Math.max(0, hit - rdt * 3); u.uHit.value = Math.max(hit, show * .8); show = Math.max(0, show - rdt * 2.5);
  U.uFl.value = mix(U.uFl.value, R.flare ? 1 : 0, ease(4, rdt));
  const cx = R.t.c(x), c1 = R.t.c1(x), bk = R.t.bank(x), rl = R.rail, ra = rl ? railAt(rl, x) : null, tp = idle ? .1 + Math.sin(tm * .9) * .05 : ra ? Math.atan2(railAt(rl, x + 1).y - ra.y, 1) : Math.atan2(R.vy, R.vx); pit = mix(pit, tp, ease(R.ground ? 26 : 12, dt));
  rails();
  spin = Math.max(0, spin - dt * 1.25); const hop = R.ground ? 0 : 1; rayRoll = ra ? ra.A : mix(rayRoll - Math.round(rayRoll / 6.28319) * 6.28319, idle ? 0 : bk * (hop ? .55 : 1), ease(hop ? 5 : 14, dt));
  if (ra) ray.position.set(x, ra.y + (y - R.railY(rl, x)) + Math.cos(ra.A) * .7, ra.z + Math.sin(ra.A) * .7); else ray.position.set(x, y + (idle ? 3.3 + Math.sin(tm * 1.1) * .35 : .62), cx);
  if (duel) { const l = duel.i ? 3.1 : -3.1; if (ra) { ray.position.z += Math.cos(ra.A) * l * .8; ray.position.y -= Math.sin(ra.A) * l * .8; } else { ray.position.z += l; ray.position.y += (hgt(x, l, bk) - hgt(x, 0, bk)) * ss(14, 0, alt); } }
  yaw = idle ? -.12 : -Math.atan(ra ? railAt(rl, x + 1).z - ra.z : c1); ray.rotation.set(idle ? Math.sin(tm * .7) * .12 : rayRoll + Math.sin(tm * 1.7) * .06 * hop + (ra ? 0 : spinD * 6.28319 * ss(0, 1, 1 - spin) * (spin > 0 ? 1 : 0)), yaw, pit);
  ray.scale.setScalar(idle ? .92 : 1.05);

  ray.visible = mode !== 'dex'; if (view) { const q = view.ray; ray.visible = q.vis; ray.position.copy(q.p); ray.quaternion.copy(q.q); ray.scale.setScalar(q.s * 1.05); u.uFlap.value = flap = view.flap * .28; if (act.id !== 'burrow' && act.id !== 'sonic' && act.id !== 'still') u.uFold.value = fold * .25; }

  /* 꼬리빛과 흙먼지 */
  if (!idle && !fin && dt > 0) { ray.updateMatrixWorld(); const f = 1 - fold * .5, br = R.flare ? 1 : .55;
    for (const k of [0, 1]) { a3.set(-.95 - fold, .8 * (1 - fold) - fold, (k ? 1 : -1) * 3.3 * f).applyMatrix4(ray.matrixWorld); ribs[k].push(a3.x, a3.y, a3.z, R.flare ? .34 : .13, br * cl(sp / 45, 0, 1)); }
    ribs[2].push(ray.position.x - 1.4, ray.position.y - .15, ray.position.z - 1.4 * c1, R.flare ? 1.7 : .5, (R.flare ? .85 : .22) * cl((sp - 20) / 40, 0, 1));
    if (R.ground && sp > 20) { const n = hold ? 3 : 1; for (let i = 0; i < n; i++) puff(x - 1 + rnd(1), y + .1, rnd(2), sp * .42 + rnd(5), 2 + Math.random() * (hold ? 8 : 4), rnd(hold ? 8 : 4) + sp * .42 * c1, .5 + Math.random() * .6, U.uLit.value, .5, 0, 18, .42); }
    if (R.flare) puff(x + rnd(2), y + rnd(1), rnd(3), sp * .6, rnd(5), rnd(4) + sp * .6 * c1, .9, U.uGlow.value, .7, 1, 0); }
  ribs.forEach(r => { if (idle || fin || view && !ray.visible) r.q.length = 0; r.draw(); }); parts(two ? 0 : dt);

  /* 길 위의 것들 */
  let n = 0; for (const o of R.items) { if (n >= IN) break; let s = 1, px = o.x, py = o.y, pz; if (o.rail) { const q = railAt(o.rail, o.x); py = q.y + Math.cos(q.A) * 1.3; pz = q.z + Math.sin(q.A) * 1.3; } else pz = R.t.c(o.x); if (o.got) { const k = (R.time - o.got) / .16; if (k >= 1) continue; s = 1 - k * .6; px = mix(o.x, x, k); py = mix(py, ray.position.y, k); pz = mix(pz, ray.position.z, k); } if (px < x - 30) continue;
    eu.set(0, tm * 2.4 + o.x, 0); qt.setFromEuler(eu); m4.compose(a3.set(px, py + Math.sin(tm * 3 + o.x * .3) * .18, pz), qt, b3.set(s * .85, s * 1.25, s * .85)); sh.setMatrixAt(n++, m4); } sh.count = n; sh.visible = !idle && n > 0; sh.instanceMatrix.needsUpdate = true;
  const place = (ms, list, f) => ms.forEach((m, i) => { const o = !idle && list[i]; m.visible = !!o; if (o) f(m, o); });
  place(winds, R.lifts.filter(l => l.k === 'wind'), (m, l) => m.position.set(l.x, l.y - 2, R.t.c(l.x))); place(vents, R.lifts.filter(l => l.k === 'vent'), (m, l) => { m.position.set(l.x, l.y - .5, R.t.c(l.x)); m.scale.y = l.on ? 2 : .8 + .3 * Math.sin(tm * 5); });
  place(rings, R.lifts.filter(l => l.k === 'ring'), (m, l) => { m.position.set(l.x, l.y, R.t.c(l.x)); m.rotation.y = Math.PI / 2 - Math.atan(R.t.c1(l.x)); m.scale.setScalar(l.on ? m.scale.x + rdt * 5 : 1 + .05 * Math.sin(tm * 4)); m.material.uniforms.uA.value = l.on ? cl(2.4 - m.scale.x, 0, 1) : 1; });
  const tk = k => R.thorns.filter(o => o.k === k && o.x > x - 30);
  place(thornM, R.thorns.filter(o => !o.k || o.k === 'twin'), (m, o) => { m.position.set(o.x, R.t.h(o.x) - .3, R.t.c(o.x)); m.rotation.set(R.t.bank(o.x), -Math.atan(R.t.c1(o.x)) + (o.s > .5 ? Math.PI : 0), 0); if (o.s > .5) m.rotation.x *= -1; m.scale.set(o.w / 5, o.hit === 1 ? .35 : 1, 1); });
  place(fireM, tk('fire'), (m, o) => { m.position.set(o.x, R.t.h(o.x) - .2, R.t.c(o.x)); m.scale.y = o.hit === 1 ? .3 : 1; GFX.light(o.x, m.position.y + 4, m.position.z, 30, [1.8, .6, .14], 1.2); });
  place(boltM, tk('bolt'), (m, o) => { m.position.set(o.x, R.t.h(o.x) + o.over, R.t.c(o.x)); m.geometry = m.L[Math.floor(tm * 17 + o.x) % 7]; GFX.light(o.x, m.position.y + 4, m.position.z, 34, [1.7, .35, .45], .8 + Math.random() * .7); });
  { const L = []; for (const o of tk('ball')) { const q = o.x + Math.max(-1, o.x - x) * .55; L.push([q, R.t.h(q) + 1.7, 1.15, 5, o]); } for (const o of tk('orbit')) for (const q of [0, Math.PI]) { const a = R.time * 2.4 + o.s * 6 + q; L.push([o.x + Math.cos(a) * 5.2, o.y + Math.sin(a) * 5.2, 1, 1, o]); } for (const o of tk('hunt')) L.push([o.x, o.y, 1.35 + .15 * Math.sin(tm * 9), 3, o]); place(mineM, L.filter(q => q[4].hit !== 1), (m, q) => { m.geometry = q[4].k === 'ball' ? FORGE.X.rock(4, 1.9, 1.2) : mineG; m.position.set(q[0], q[1], R.t.c(q[0])); m.rotation.set(tm * .7, 0, tm * q[3]); m.scale.setScalar(q[2]); }); }
  place(doorM, R.doors, (m, o) => { m.position.set(o.x, o.y, R.t.c(o.x)); m.rotation.y = -Math.atan(R.t.c1(o.x)); });
  place(gates, view ? [] : [R.zone, R.zone + 1].map(i => i * SIM.ZLEN).filter(q => q > 0), (g, q) => { g.position.set(q, R.t.h(q) + 9, R.t.c(q)); g.rotation.y = -Math.atan(R.t.c1(q)); g.children[1].rotation.x = tm * .6; g.children[2].rotation.x = -tm * .8; g.children[1].rotation.y = Math.PI / 2 + Math.sin(tm * .5) * .3; g.children[2].rotation.y = Math.PI / 2 + Math.cos(tm * .6) * .3; });
  const bst = S[K('best')]; bestP.visible = play && !duel && !view && bst > 300 && Math.abs(bst - x) < 420; if (bestP.visible) bestP.position.set(bst, R.t.h(bst) - 4, R.t.c(bst));
  Object.values(beast).forEach(m => m.visible = false); pillars.forEach(m => m.visible = false);
  if (mode === 'dex') { const m = beast[dexI], known = S.known.includes(PALS[dexI].z) || maker; m.visible = true; m.material.uniforms.uSil.value = known ? 0 : 1; const s = [1.02, .88, 1, .95, 1.12, .86][dexI] * (1 - show * .12); m.position.set(x + 46, y + 9 + Math.sin(tm * .8) * .8 + (dexI === 2 ? 4 : 0), -16); m.rotation.set(0, [-.62, -.6, 0, -.9, .12, .1][dexI] + Math.sin(tm * .4) * .16, [.2, .1, 0, 0, 0, 0][dexI]); m.scale.setScalar(s); }
  else if (!idle && !view) R.beasts.slice(0, 2).forEach((b, i) => { const m = beast[b.zone]; m.visible = true; m.material.uniforms.uSil.value = 0; const t = b.met ? R.time - b.met : 0; m.position.set(b.x + t * 26, b.y + Math.sin(tm * .9 + b.x) * .8 + t * t * 9, R.t.c(b.x) - t * 14); m.rotation.set(0, t * .1, b.met ? Math.min(.5, t * .5) : 0); m.scale.setScalar(.82); if (!b.met) { pillars[i].visible = true; pillars[i].position.set(b.x, R.t.h(b.x) - 2, R.t.c(b.x)); } });

  if (duel) { const o = pillars[0]; const L = duel.len; o.visible = x < L - 30; o.position.set(L, R.t.h(L) - 2, R.t.c(L)); }
  if (play && !duel && R.time < 14 && S.pal === 'cetus' && !beast[0].visible && (R.carry > 0 || ridT > 0)) { ridT = R.carry > 0 ? 1.6 : ridT - dt; const m = beast[0], o = 1.6 - ridT; m.visible = true; m.material.uniforms.uSil.value = 0; m.position.set(x + 3 + o * 24, y - 4.4 + o * o * 10, cx + 3 * c1 - o * 12); m.rotation.set(rayRoll, yaw, pit * .6 + o * .3); m.scale.setScalar(.95); }

  /* 그림자와 떨어질 자리 */
  if (view) U.uP.value.set(ray.position.x, ray.position.z, view.land ? view.alt : 99, 0); else U.uP.value.set(x, cx, idle ? 3 : alt, 0); let land = 0;
  if (play && !view && !rl && !R.ground && R.air > .28 && !(R.carry > 0)) { const p = R.predict(hold); if (p && p.t > .12) { const ok = p.q < R.pq() && p.s < -.06 && !R.thorns.some(o => !o.hit && !o.y && !o.over && Math.abs(o.x - p.x) < o.w); land = 1; U.uLand.value.set(p.x, R.t.c(p.x), ok ? .95 : .4, ok ? 1 : 0); } } if (!land) U.uLand.value.z *= duel ? 0 : .7;
  U.uPath.value = idle ? .5 : 1; U.uScroll.value = x;

  /* 카메라 */
  const wide = cl((cam.aspect - .6) / 1.1, 0, 1); let fov = 62;
  if (cineB && cineT > 0) { const o = beast[cineB.zone].position; a3.set(x - 27, y + 1 + (3.4 - cineT) * 1.2, cx + 26 - (3.4 - cineT) * 2.5); a3.y = Math.max(a3.y, hgt(a3.x, a3.z - R.t.c(a3.x)) + 3); b3.set(mix(x, o.x, .72), mix(y, o.y, .8) - 1, mix(cx, o.z, .72)); fov = 56; }
  else if (idle) { const w = Math.sin(tm * .23) * .8; if (mode === 'dex') { a3.set(x - 7, y + 5.5, 8 + w); b3.set(x + 46, y + 7.5 - (1 - wide) * 1.5, -14); fov = 54; } else { a3.set(x - 12.6, y + 7.4, 5.4 + w); b3.set(x + 12, y + 4.9, -4.6); fov = 58; } }
  else { const tz = 1 + cl(alt / 46, 0, 1.5) * .75 + cl((sp - 30) / 60, 0, 1) * .3; zoom = mix(zoom, tz, ease(2.4, dt)); camY = mix(camY, y - 14 * (1 - Math.exp(-alt * .03)), ease(S.cam ? 9 : 6, dt));
    kick = Math.max(0, kick - rdt * 2.2);
    if (rl) lastRail = rl; railK = cl(railK + (rl ? dt : -dt) / (S.cam ? .5 : 1), 0, 1); const rk = railK * railK * (3 - 2 * railK);
    // 평소 카메라
    const bx = x - 20.5 * zoom, sd = 4.6, u = 10.6 * zoom, A = camRoll; a3.set(bx, camY + Math.cos(A) * u - Math.sin(A) * sd, (S.cam ? R.t.c(bx) : mix(R.t.c(bx), cx, .55)) + Math.cos(A) * sd * zoom + Math.sin(A) * u * .8);
    const g = hgt(bx, a3.z - R.t.c(bx)) + 3.6; if (a3.y < g) a3.y = g; b3.set(x + 26, camY + 1.5 - 1.5 * zoom, mix(cx, R.t.c(x + 30), S.cam ? .8 : .35) - 1.2 * (1 - wide));
    if (!S.cam && rk > 0) { const o = lastRail, ay = R.railY(o, x); vA.set(x - 30, ay - 2.5, mix(R.t.c(x - 31), cx, .7)); vB.set(x + 24, ay - 1, mix(cx, R.t.c(x + 24), .35)); a3.lerp(vA, rk); b3.lerp(vB, rk); a3.y = Math.max(a3.y, hgt(a3.x, a3.z - R.t.c(a3.x)) + 2.6); }
    if (fin) { toSun(vA, 0, 0, 46); vA.y = b3.y; b3.lerp(vA, ss(0, 2.4, tale) * (1 - ss(10, 11.4, tale))); }
    // 레일 카메라. 타고 내릴 때 0.5초에 걸쳐 섞는다
    if (S.cam && rk > 0) { const o = lastRail, qx = x - 19, off = y - R.railY(o, x); vA.set(qx, R.railY(o, qx) + off * .9 + Math.cos(A) * 8.5, R.t.c(qx) + Math.sin(A) * 8.5); vB.set(x + 24, R.railY(o, x + 24) + off * .9 - Math.cos(A) * 3, R.t.c(x + 24) - Math.sin(A) * 3); a3.lerp(vA, rk); b3.lerp(vB, rk); }
    fov = 60 + cl((sp - 30) / 50, 0, 1) * (S.cam ? 12 : 4) + (S.cam ? U.uFl.value * 3 + kick * 5 + rk * 8 : 0); }
  if (duel) { const p2 = duel.p[duel.i], l = duel.i ? 3.1 : -3.1; a3.z += l; b3.z += l; if (!rl) { const top = Math.max(camY, y) + 15 * zoom; let q = 1, qx = a3.x; const hid = () => { const g = hgt(qx, l); if (g + 5 > top) return true; const cy = Math.max(a3.y + 2.5, g + 7.5); for (let k = .25; k < .95; k += .15) if (hgt(mix(qx, x, k), l) + .4 > mix(cy, y + 1.2, k)) return true; return false; }; while (q > .15 && hid()) { q -= .1; qx = x - 20.5 * zoom * q; } p2.near = mix(p2.near || 1, q, ease(q < (p2.near || 1) ? 14 : 3, rdt)); a3.x = x - 20.5 * zoom * p2.near; a3.y = Math.max(a3.y + 2.5, hgt(a3.x, a3.z - R.t.c(a3.x)) + 7.5); b3.y -= (1 - p2.near) * 26; }
    if (R.fast && !rl) {   // 가파른 길에서는 비탈을 따라 숙이고 든다. 옆으로는 눕지 않는다
      const z = Math.min(zoom, 1.3), w = Math.min(1, R.fast * 1.8); const o = p2.pa || 0, an = Math.atan2(R.vy, R.vx), to = an < 0 ? an * .62 : an * .4; p2.pv = mix(p2.pv || 0, cl((to - o) * 3.2, -1.15, 1.15), ease(7, rdt)); p2.pa = o + p2.pv * rdt; const C = Math.cos(p2.pa), N = Math.sin(p2.pa), D = 20 * z, U = 9 * z, qx = x - C * D - N * U;
      vA.set(qx, y + 1 - N * D + C * U, mix(R.t.c(qx), cx, .55) + l); { let up = 0; for (let k = 0; k < .9; k += .15) up = Math.max(up, (hgt(mix(qx, x, k), l) + 4 * (1 - k) - mix(vA.y, y + 1.2, k)) / (1 - k)); p2.up = mix(p2.up || 0, up, ease(up > (p2.up || 0) ? 9 : 2.5, rdt)); vA.y = Math.max(vA.y + p2.up, hgt(qx, vA.z - R.t.c(qx)) + 2.5); }   // 언덕에 가리면 그만큼 부드럽게 올라간다
      vB.set(x + C * 26 - N * 2, y + N * 26 - C * 2 + p2.up * .3, mix(cx, R.t.c(x + 26 * C), .35) + l); a3.lerp(vA, w); b3.lerp(vB, w); } }   // 저마다 제 가오리가 가운데 오고, 화면이 납작하니 조금 더 위에서 본다
  if (view) { a3.copy(view.p); b3.copy(view.t); fov = view.fov; jump = true; camRoll = 0; if (view.cut) cam.fov = fov; }
  // 기울기: 땅에서는 길을 따라 눕고, 레일에서는 끝까지 함께 돈다
  const cinema = cineB && cineT > 0, look = R.t.bank(x + 8); if (rl) camRoll = mix(camRoll, S.cam ? ra.A : 0, ease(9, dt)); else { camRoll -= Math.round(camRoll / 6.28319) * 6.28319; camRoll = mix(camRoll, idle || cinema ? 0 : look * (S.cam ? .72 : .07) * (hop ? .75 : 1), ease(hop ? 3 : 5, rdt)); }
  if (view) camRoll = 0; const k = jump ? 1 : cineB && cineT > 0 ? ease(3.2, rdt) : idle ? ease(4, rdt) : 1; 
  if (!idle && !jump && !(cineB && cineT > 0) && blendT > 0) { blendT = Math.max(0, blendT - rdt); const e = ease(5 / (blendT * 3 + .15), rdt); cp.lerp(a3, e); ct.lerp(b3, e); } else { cp.lerp(a3, k); ct.lerp(b3, k); } jump = false;
  shake = Math.max(0, shake - rdt * 2.6); const q = shake * shake * (S.cam ? 1.1 : .12); cam.position.set(cp.x + rnd(q), cp.y + rnd(q), cp.z + rnd(q)); cam.fov = mix(cam.fov, fov, ease(4, rdt)); cam.updateProjectionMatrix(); { const f = duel && duel.flip && two ? -1 : 1; cam.up.set(0, Math.cos(camRoll) * f, Math.sin(camRoll) * f); } cam.lookAt(ct); sky.position.copy(cam.position);
  if (duel) { duelShow(); return; }
  drawMom(rdt); GFX.render(cam, tm, view ? view.sh : [ray.position.x + 34, ray.position.y, ray.position.z], view && view.bloom, view && view.ex); drawFx();
}
let blendT = 0, last = 0, frames = 0, sumMs = 0, nMs = 0, tryMs = 0, keepD = 1, tuned = false, flat = false, tune0 = [Math.min(DP, 2), false];
// SUN 길은 예전 화면 그대로, 나머지 길은 새 화면. 화질 조절도 따로 기억한다
function style() { const f = MP() === 0; if (f === flat) return; flat = f; if (tryMs) { dpr = keepD; tryMs = 0; } const t = [dpr, tuned]; [dpr, tuned] = tune0; tune0 = t; frames = sumMs = nMs = 0; GFX.flat = f; LOOK.classic(f); size(); }
function glide(rdt) { const s = R.t.d(R.x), c = 1 / Math.hypot(1, s); R.x += overV * c * rdt; const g = R.t.h(R.x); if (R.y > g + .05) { R.vy -= 30 * rdt; R.y = Math.max(g, R.y + R.vy * rdt); R.vx = overV; } else { R.y = g; R.ground = true; R.vx = overV * c; R.vy = overV * s * c; } }
function step(rdt) {
  if (duel) { duelStep(rdt); return; }
  if (cineT > 0) { cineT -= rdt; if (cineT <= 0) { slowTo = 1; blendT = .7; cineB = null; document.body.classList.remove('cine'); } }
  slow = mix(slow, slowTo, ease(slowTo < slow ? 20 : 2.4, rdt)); stop = Math.max(0, stop - rdt); const dt = rdt * (mode === 'play' ? slow * (stop > 0 ? .12 : 1) : 1);
  if (mode === 'play') { acc += dt; const h = 1 / 120; while (acc >= h && mode === 'play') { acc -= h; R.step(h, hold); if (R.ev.length) events(); }
    if ((qT += rdt) > .5) { qT = 0; quests(); if (!passed && S[K('best')] > 300 && R.x > S[K('best')]) { passed = true; toast('최고 기록 돌파', fmt(S[K('best')]) + 'm를 넘었다'); SND.buy(); } if (R.x < 100) passed = false; } hud(); }
  else if (mode === 'end') { if (!S[K('end')] && endT < .8 && endT + rdt >= .8) { SND.mom(36, .06); toSun(b3, -.05, .1, 190); for (const s of [26, 9]) puff(b3.x, b3.y, b3.z - R.t.c(b3.x), 0, 0, 0, s, U.uGlow.value, 1.5, 1, 0); } endT += rdt; if (R.act) { if (endT > 1.5) finish(); draw(dt, rdt); return; } R.rail = null; overV *= 1 - ease(1.5, rdt); glide(rdt); if (endT > 1.5) finish(); }
  else if (mode === 'intro' || mode === 'finale') story(rdt);
  draw(dt, rdt);
}
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last; last = t; if (paused || document.hidden) return; const rdt = Math.min(.05, ms / 1000 || .016);
  // 느린 폰이면 해상도를 낮추되, 낮춰도 빨라지지 않으면(화면 자체가 30fps) 되돌린다
  if (!tuned && ms < 200 && ++frames > 40) { sumMs += ms; if (++nMs === 45) { const av = sumMs / 45; sumMs = nMs = 0; if (tryMs) { if (av > tryMs * .88) { dpr = keepD; tuned = true; size(); tryMs = 0; } else tryMs = 0; } else if (!flat && av > 21 && GFX.U.uQ.value > .6) { GFX.U.uQ.value = .5; } else if (av > 21 && dpr > .8) { tryMs = av; keepD = dpr; dpr = Math.max(.8, dpr * .78); size(); } } }
  step(rdt); prep();
}
/* ---------- 둘이서: 같은 길을 나란히 달려 먼저 결승선에 닿기 ---------- */
// 한 세계에 가오리 둘. 한 사람의 화면 상태를 통째로 바꿔 끼우며 draw()를 두 번 부른다
const DT = .75, dE = $('duel'), dH = [...dE.querySelectorAll('.half')], dI = [...$('dtr').children], coarse = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
const duelCfg = i => ({ wing: 2, weight: 2, duel: 1, map: MP(), obs: S.duel.obs, deg: duel && duel.s === 'setup' ? Math.min(20, S.duel.deg) : S.duel.deg, k: ARENA.rays[S.duel.r[i || 0]].k });
const grab = p => Object.assign(p, { R, hold, ray, ribs, cp, ct, hit, fold, flap, pit, zoom, camY, camRoll, rayRoll, spin, spinD, kick, yaw, railK, lastRail, jump, blendT, shake, fov: cam.fov, fl: U.uFl.value });
function put(p) { ({ R, hold, ray, ribs, cp, ct, hit, fold, flap, pit, zoom, camY, camRoll, rayRoll, spin, spinD, kick, yaw, railK, lastRail, jump, blendT, shake } = p); cam.fov = p.fov; U.uFl.value = p.fl; }
const mark = mesh(new T.ConeGeometry(.62, .95, 4), new T.MeshBasicMaterial(), 3); mark.visible = false; mark.rotation.x = Math.PI;   // 내 가오리 위의 작은 표시
let dB = null;   // 둘째 가오리는 처음 쓸 때 한 번만 만든다
function duelStart() {
  SND.init(); SND.ui(); closeSheet(); say(''); clearTimeout(sayT); slow = slowTo = 1; cineT = 0; cineB = null; fresh = [];
  if (!dB) { dB = { ray: newRay(ray.geometry), ribs: newRibs(), cp: new T.Vector3(), ct: new T.Vector3() }; warmQ = null; }
  duel = { p: [{}, {}], i: 0, s: 'setup', len: 2600, t: 0, n: -1, win: [0, 0], ids: new Map(), flip: false }; mom.visible = false; momR.q.length = 0; momR.draw();
  const home = { ray, ribs, cp, ct }; duel.geo = ray.geometry; grab(duel.p[0]); ({ ray, ribs, cp, ct } = dB); grab(duel.p[1]); ({ ray, ribs, cp, ct } = home); duel.home = home;
  duel.q = GFX.U.uQ.value; GFX.U.uQ.value = .5; ui('play'); duelSetup();
}
// 고르는 화면. 맵, 가오리 둘, 길이, 장애물, 경사
function duelSetup() { duel.s = 'setup'; document.body.dataset.duel = 'setup'; duelDress(); duelNew(); size(); flash(); duelDraw(); }
function duelBack() { SND.ui(); if (duel.s === 'setup') duelEnd(); else duelSetup(); }
function duelGo() { SND.init(); SND.ui(); cam.clearViewOffset(); duelSet('ready'); size(); duelNew(); flash(); }
const dG = {};
function duelDress() {
  duel.len = [1300, 2600, 3900][S.duel.len]; duel.c = S.duel.r.map(i => ARENA.rays[i].c[2]);
  S.duel.r.forEach((q, i) => { const r = ARENA.rays[q], m = duel.p[i].ray, u = m.material.uniforms; m.geometry = dG[r.id] || (dG[r.id] = MODELS.ray(r.id)); u.uC1.value.set(r.c[0]); u.uC2.value.set(r.c[1]); u.uC3.value.set(r.c[2]); u.uPt.value = r.p; u.uHit.value = 0; duel.p[i].ribs.forEach(b => b.m.material.uniforms.uC.value.set(r.c[2]));
    dI[i].style.background = r.c[1]; dI[i].style.borderColor = r.c[2]; dH[i].style.setProperty('--c', r.c[2]); });
}
const SETS = [['len', '길이', ['짧게', '보통', '길게']], ['obs', '장애물', ['없음', '보통', '많이']]], dSet = $('dset');
dSet.querySelector('#dmaps').innerHTML = ARENA.maps.map((m, i) => `<button data-k="m" data-v="${i}"><i style="background:${m.css}"></i><b>${m.name}</b></button>`).join('');
dSet.querySelector('#drays').innerHTML = [0, 1].map(p => `<div><p><b>${p + 1}P</b><span></span></p><div>` + ARENA.rays.map((r, i) => `<button data-k="r${p}" data-v="${i}" aria-label="${p + 1}P ${r.n}"><svg viewBox="-3.7 -2.6 7.4 6.2"><path d="M0 1v2.5" stroke="${r.c[1]}" stroke-width=".22"/><polygon points="${MODELS.outline(r.id)}" fill="${r.c[0]}" stroke="${r.c[1]}" stroke-width=".5" stroke-linejoin="round"/><circle cy="-.1" r=".5" fill="${r.c[2]}"/></svg></button>`).join('') + '</div></div>').join('');
dSet.querySelector('#dopts').innerHTML = SETS.map(([k, n, v]) => `<div><b>${n}</b>` + v.map((t, i) => `<button data-k="${k}" data-v="${i}">${t}</button>`).join('') + '</div>').join('') + '<div class="sl"><b>경사</b><button data-d="-1" aria-label="경사 낮추기">-</button><input id="deg" type="range" min="0" max="78" step="1" aria-label="경사 각도"><button data-d="1" aria-label="경사 높이기">+</button><output id="dgn"></output></div>';
const setDeg = v => { S.duel.deg = cl(Math.round(v) || 0, 0, 78); save(); duelDraw(); }; $('deg').oninput = e => setDeg(+e.target.value);
function duelDraw() {
  const d = S.duel; $('deg').value = d.deg; $('deg').style.setProperty('--f', d.deg / 78 * 100 + '%'); $('dgn').textContent = d.deg; dSet.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, on = (k[0] === 'r' ? d.r[+k[1]] : d[k]) === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('dmd').textContent = d.deg < 12 ? '평지에서는 눌렀다 떼면 뛴다' : d.deg > 55 ? '누르면 붙어 내리꽂히고 떼면 날아오른다' : ARENA.maps[d.m].d; dSet.querySelectorAll('#drays p').forEach((p, i) => { const r = ARENA.rays[d.r[i]]; p.lastChild.textContent = r.n + '  ' + r.d; p.parentNode.style.setProperty('--c', r.c[2]); });
}
dSet.onclick = e => { const s = e.target.closest('[data-d]'); if (s) { SND.init(); SND.ui(); setDeg(S.duel.deg + +s.dataset.d); return; } const b = e.target.closest('[data-k]'); if (!b || !duel) return; const k = b.dataset.k, v = +b.dataset.v, d = S.duel; SND.init(); SND.ui();
  if (k[0] === 'r') { const p = +k[1]; if (d.r[1 - p] === v) d.r[1 - p] = d.r[p]; d.r[p] = v; } else { if (d[k] === v) return; d[k] = v; }   // 상대가 쓰는 가오리를 고르면 서로 바꾼다
  save(); duelDress(); if (k === 'm' || k === 'obs') duelNew(); if (k === 'm') flash(); duelDraw(); };
$('dgo').onclick = duelGo; $('dx').onclick = () => duelBack();
function duelNew() {
  SIM.plain = true; put(duel.p[0]); fresh_run(); cam.fov = 60; grab(duel.p[0]); const sd = seed;
  put(duel.p[1]); R = new SIM.Run(sd, duelCfg(1)); ribs.forEach(r => r.q.length = 0); jump = true; zoom = 1; pit = railK = camRoll = rayRoll = spin = kick = shake = hit = 0; camY = R.y; cam.fov = 60; U.uFl.value = 0; grab(duel.p[1]);
  duel.p.forEach(p => { p.hold = false; p.ok = false; }); duel.ids.clear(); jumpPaint(0); acc = 0; SND.setLive(false);
}
function duelEnd() {
  const h = duel.home; GFX.U.uQ.value = duel.q; put(duel.p[0]); cam.clearViewOffset(); ray.geometry = duel.geo; duel = null; ({ ray, ribs, cp, ct } = h); dB.ray.visible = false; dB.ribs.forEach(r => { r.q.length = 0; r.draw(); }); SIM.plain = false; delete document.body.dataset.duel; cam.fov = 60; size(); flash(); home();
}
// 세로면 위아래(마주 앉기, 위쪽은 뒤집는다), 가로면 양옆
function duelFit() { const side = W > H, full = duel.s === 'setup'; duel.flip = !full && !side && coarse; document.body.classList.toggle('dl', side); document.body.classList.toggle('df', duel.flip); duel.port = full ? [0, [0, 0, W, H]] : side ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]] : [[0, 0, W, H / 2], [0, H / 2, W, H / 2]]; }
const duelSide = (x, y) => W > H ? +(x > W / 2) : +(y < H / 2);
function duelText(i, b, s, c) { const [e, t, u] = dH[i].children; t.textContent = b; u.textContent = s || ''; dH[i].className = 'half ' + (c || ''); e.textContent = ''; }
function duelPop(t, c) { const e = dH[duel.i].firstElementChild; e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'go ' + (c || ''); }
function duelSet(s) {
  duel.s = s; document.body.dataset.duel = s; const key = i => coarse ? '' : ['A', 'L'][i] + ' 키. ';
  if (s === 'ready') for (const i of [0, 1]) duelText(i, '눌러서 준비', key(i) + '먼저 결승선에 닿으면 이긴다');
  if (s === 'count') { duel.t = DT * 3; duel.n = -1; }
  if (s === 'run') { for (const i of [0, 1]) duelText(i, '출발', '', 'out'); SND.zone(); SND.setLive(true); acc = 0; }
  if (s === 'end') { duel.t = 0; const [a, b] = duel.p.map(p => p.R.x), w = a === b ? -1 : +(b > a); if (w >= 0) duel.win[w]++; duel.w = w; SND.flare(); SND.setLive(false); buzz([20, 30, 60]);
    for (const i of [0, 1]) { const p = duel.p[i]; p.hold = p.ok = false; p.v = Math.hypot(p.R.vx, p.R.vy); duelText(i, w < 0 ? '비겼다' : i === w ? '이겼다' : '졌다', duel.win[i] + ' : ' + duel.win[1 - i], i === w ? 'won' : 'end'); } duel.ids.clear(); }
}
function duelDown(id, i) {
  if (paused) return; const p = duel.p[i];
  if (duel.s === 'ready' || duel.s === 'end' && duel.t > 1.3) { if (!p.ok) { p.ok = true; SND.init(); SND.ui(); buzz(10); duelText(i, '준비 됐다', '상대를 기다리는 중', 'ok'); } if (duel.p.every(q => q.ok)) { if (duel.s === 'end') { duelNew(); flash(); } duelSet('count'); } }
  if (duel.s === 'run' || duel.s === 'count') { duel.ids.set(id, i); p.hold = true; }
}
function duelUp(id) { const i = duel.ids.get(id); if (i === undefined) return; duel.ids.delete(id); if (![...duel.ids.values()].includes(i)) duel.p[i].hold = false; }
function duelStep(rdt) {
  const P = duel.p, h = 1 / 120;
  if (duel.s === 'count') { duel.t -= rdt; const n = Math.ceil(duel.t / DT); if (duel.t <= 0) duelSet('run'); else if (n !== duel.n) { duel.n = n; SND.ui(); for (const i of [0, 1]) duelText(i, n, '', 'num'); } }
  else if (duel.s === 'run') { acc += rdt;
    while (acc >= h && duel.s === 'run') { acc -= h;
      P.forEach((p, i) => { const r = p.R, gap = P[1 - i].R.x - r.x, sl = r.rk.slip || 1; r.step(h, p.hold); r.sun = r.sunMax; if (gap > 8 && !r.rail) r.vx += Math.min(9, (gap - 8) * .12) * sl * h;   // 뒤처지면 앞사람의 바람을 탄다
        if (r.ev.length) duelEvents(p, i); });
      if (P.some(p => p.R.x >= duel.len)) duelSet('end'); } }
  else if (duel.s === 'end') { const was = duel.t; duel.t += rdt; if (was < 1.3 && duel.t >= 1.3) for (const i of [0, 1]) dH[i].children[2].textContent += coarse ? '\n눌러서 한 번 더' : '\n' + ['A', 'L'][i] + ' 키로 한 번 더';
    for (const p of P) { put(p); R.rail = null; overV = p.v *= 1 - ease(1.5, rdt); glide(rdt); R.zone = Math.min(R.zone, duel.len / SIM.ZLEN); grab(p); } }
  const a = Math.min(P[0].R.x, P[1].R.x), g = Math.abs(P[0].R.x - P[1].R.x); put(P[0]); terrain(a, false, 70, 12 + Math.ceil(g / CX));
  for (const i of [0, 1]) { duel.i = i; put(P[i]); draw(rdt, rdt); grab(P[i]); }
  P.forEach((p, i) => dI[i].style.setProperty('--p', cl(p.R.x / duel.len, 0, 1)));
}
function duelEvents(p, i) {
  duel.i = i; put(p); R.ev = R.ev.filter(e => { if (e.k === 'flare') { SND.flare(); duelPop('FLARE', 'fl'); return false; } if (e.k === 'zone') { if (e.i > duel.p[1 - i].R.zone || duel.p[1 - i].R.x < R.x) { SND.setZone(zi(e.i), MP()); SND.zone(); } return false; } return e.k !== 'over' && e.k !== 'beast'; }); events(); grab(p);
}
// 한 사람의 화면을 내보낸다. 상대 가오리는 지난 장면의 자리에서 지금 자리로 옮겨 그린다
function duelShow() {
  const i = duel.i, o = duel.p[1 - i], q = o.R, r = o.ray, dx = q.x - R.x, on = dx > -9; mom.visible = false; ray.updateMatrixWorld();
  if (o.at) { r.position.x += q.x - o.at[0]; r.position.y += q.y - o.at[1]; r.position.z += R.t.c(q.x) - R.t.c(o.at[0]); } duel.p[i].at = [R.x, R.y]; o.at = [q.x, q.y];
  if (duel.s === 'setup') { if (!i) return; r.visible = ray.visible = true; const side = W > H, w = Math.sin(tm * .3) * .6;   // 고르는 화면 뒤로 맵과 두 가오리를 함께 보인다
    a3.set(side ? -24 : -17.5, R.y + (side ? 9 : 5.6), w); a3.y = Math.max(a3.y, hgt(a3.x, a3.z) + 5); cam.position.copy(a3); cam.up.set(0, 1, 0); cam.fov = side ? 50 : 82; cam.lookAt(b3.set(20, a3.y + (side ? -4 : 0), 0)); side ? cam.setViewOffset(W, H, W * .2, 0, W, H) : cam.setViewOffset(W, H, 0, H * .4, W, H); cam.updateProjectionMatrix(); sky.position.copy(a3); GFX.port = duel.port[1]; GFX.render(cam, tm, [20, R.y, 0], 0, 0); drawFx(); return; }
  mark.visible = true; mark.position.set(ray.position.x, ray.position.y + 3.9 + Math.sin(tm * 5) * .2, ray.position.z); mark.rotation.y = tm * 2; mark.material.color.set(duel.c[i]);
  r.visible = on; o.ribs.forEach(b => b.m.visible = on && b.q.length > 1);
  const near = Math.abs(dx) < 45; GFX.port = duel.port[i]; GFX.render(cam, tm, near && i ? 1 : [(near ? (q.x + R.x) / 2 : R.x) + 34, ray.position.y, ray.position.z, !near], 0, 0); if (i) drawFx();
  ray.visible = true; mark.visible = false;
}
$('b2').onclick = duelStart; $('dbt').onclick = () => { if (duel.s === 'run' || duel.s === 'count') pause(true); else duelBack(); };
size(); SND.mute(S.mute); home(); document.body.classList.add('ready'); requestAnimationFrame(loop);
if (/^(localhost|127\.)/.test(location.hostname)) window.DBG = { S, prep() { let n = 0, mx = 0; while (warmQ && n++ < 999) { const t = performance.now(); prep(); mx = Math.max(mx, performance.now() - t); } return [n, mx | 0]; }, eye() { const v = ray.position.clone().project(cam); return [v.x, v.y, camRoll, Math.atan2(ct.z - cp.z, ct.x - cp.x), Math.atan2(ct.y - cp.y, 40), cam.position.y - hgt(cam.position.x, cam.position.z - R.t.c(cam.position.x))]; }, get R() { return R; }, get duel() { return duel; }, duelStart, duelDown, duelStep, GFX, get tale() { return [mode, tale, sunF, mom.position.clone().project(cam).toArray().map(v => +v.toFixed(2)), mom.visible]; }, finale, start, home, step, sheet, save, bot(sec, warp) { // 스스로 달려 보는 시험용
  for (let i = 0; i < sec * 60; i++) { if (mode !== 'play') break; const a = R.predict(false), b = R.predict(true), s = R.t.d(R.x); hold = R.act ? !!R.act.d.bot(R.act, R, 0) : R.ground ? s < -.03 : !!((b && b.s < -.12 && b.q < .4 && !(a && a.s < -.15 && a.q < .25))); if (warp) { R.sun = R.sunMax; } acc = 0; for (let j = 0; j < 2; j++) { if (R.act) hold = !!R.act.d.bot(R.act, R, 0); R.step(1 / 120, hold); if (R.ev.length) events(); } if (cineT > 0 && warp !== 2) { cineT = 0; cineB = null; slow = slowTo = 1; document.body.classList.remove('cine'); } else if (cineT > 0) return 'cine'; if (i % 6 === 0) draw(.1, .1); } hud(); draw(.016, .016); return [R.x | 0, R.stat]; }, warp(i) { R.x = i * SIM.ZLEN + 40; R.y = R.t.h(R.x) + 1; R.vx = 45; R.zone = i; R.sun = R.sunMax; terrain(R.x, true); jump = true; paint(zi(i), 1, 0, 10); }, set hold(v) { hold = v; }, set paused(v) { paused = v; }, road(m) { S.map = m; home(); }, act(m, lv, sec) { S.map = m; S[K('intro')] = 1; home(); start(); const n = zones(); R.x = (lv ? n - 1 : 1) * SIM.ZLEN + (lv && n === 3 ? 425 : 25); R.zone = Math.floor(R.x / SIM.ZLEN); R.y = R.t.h(R.x) + 1; R.sun = R.sunMax; paint(zi(R.zone), 1, 0, 10); R.step(1 / 120, false); events(); return this.bot(sec || 4, 1); }, get view() { return view; }, SIM, PROPS, ROADS, cur, setDex(i) { dexI = i; drawDex(); }, set maker(v) { maker = v; } };
})();
