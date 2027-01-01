// 모든 모양은 여기서 코드로 빚는다
(function () {
  const T = THREE, P = Math.PI, S = Math.sin, C = Math.cos;
  class B {
    constructor() { this.p = []; this.a = []; this.i = []; }
    surf(nu, nv, f) {
      const o = this.p.length / 3;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); this.p.push(q[0], q[1], q[2]); this.a.push(q[3] || 0, q[4] || 0); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = o + i * (nv + 1) + j; this.i.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); }
      return this;
    }
    tube(n, m, path, rad, w) {
      return this.surf(n, m, (u, v) => { const c = path(u), d = path(Math.min(1, u + .01)), e = path(Math.max(0, u - .01));
        const t = new T.Vector3(d[0] - e[0], d[1] - e[1], d[2] - e[2]).normalize(), s = new T.Vector3(0, 1, .01).cross(t).normalize(), b = t.clone().cross(s), r = rad(u), x = C(v * 2 * P) * r, y = S(v * 2 * P) * r;
        const k = w ? w(u) : [0, 0]; return [c[0] + s.x * x + b.x * y, c[1] + s.y * x + b.y * y, c[2] + s.z * x + b.z * y, k[0], k[1]]; });
    }
    add(g, m, w = 0, t = 0) {
      const o = this.p.length / 3, q = g.attributes.position, v = new T.Vector3();
      for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.a.push(w, t); }
      if (g.index) for (const k of g.index.array) this.i.push(o + k); else for (let i = 0; i < q.count; i++) this.i.push(o + i);
      return this;
    }
    geo(name = 'a', n = 2) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute(name, new T.Float32BufferAttribute(n === 2 ? this.a : this.a.filter((_, i) => i % 2 === 0), n));
      g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingSphere.radius += 6; return g;
    }
  }
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  const box = (x, y, z) => new T.BoxGeometry(x, y, z);

  // 둘이서 달리는 가오리의 몸매: 앞선, 뒷선, 두께, 꼬리 수
  const zig = (s, n) => Math.abs((s * n) % 1 - .5) * 2, SHAPE = {
    volt: [s => 2 - 2.9 * Math.pow(s, 1.1) + .3 * zig(s, 3), s => -1.1 - 1.15 * s - .75 * zig(s, 3.5) * (1 - s * .5), 1, 2],
    frost: [s => 2.2 - 2.9 * Math.pow(s, .9), s => -1.5 + .5 * s - .3 * zig(s, 4), 1.1, 1],
    blaze: [s => 1.7 - 2.9 * Math.pow(s, 1.7), s => -1.4 - 1.9 * Math.pow(s, 1.3) - .55 * Math.pow(zig(s, 2.5), 2), .9, 1],
    titan: [s => 1.9 - 1.5 * Math.pow(s, 3.2), s => -1.7 + .55 * s * s, 1.75, 1],
    phantom: [s => 1.5 - 1.7 * Math.pow(s, 1.5) + .45 * Math.exp(-Math.pow((s - .2) / .08, 2)), s => -1.5 - .8 * Math.pow(S(s * P * 3.5), 2) * (.5 + s), .9, 3] };
  // 고르는 화면의 그림에 쓰는 윤곽
  const outline = id => { const [l, t] = SHAPE[id], a = [], c = []; for (let i = -30; i <= 30; i++) { const s = Math.abs(i / 30), x = l(s); a.push([i / 30 * 3.4, -x]); c.unshift([i / 30 * 3.4, -Math.min(x, t(s))]); } return a.concat(c).map(p => p.map(v => v.toFixed(2)).join()).join(' '); };
  function ray(id) {
    const b = new B(), Z = 3.4, sh = SHAPE[id], fat = sh ? sh[2] : 1;
    const lead = sh ? sh[0] : s => 1.75 - 2.5 * Math.pow(s, 1.35) + .28 * Math.exp(-Math.pow((s - .15) / .07, 2)), trail = sh ? sh[1] : s => -1.45 + .7 * Math.pow(s, .75) - .0 * s;
    for (const sg of [1, -1]) b.surf(sh ? 72 : 44, 12, (u, v) => {
      const e = u * 2 - 1, z = Math.sign(e) * Math.pow(Math.abs(e), 1.15), s = Math.abs(z), l = lead(s), t = Math.min(l, trail(s)), x = l + (t - l) * v;
      const th = (.5 * Math.pow(1 - s, 1.6) + .1 * (1 - s)) * Math.pow(S(P * Math.pow(v, .62)), .8) * fat;
      return [x, sg * th * (sg > 0 ? 1 : .55), z * Z];
    });
    const tails = sh ? sh[3] : 1; for (let i = 0; i < tails; i++) { const z = (i - (tails - 1) / 2) * .8; b.tube(16, 6, u => [-1.3 - (4.6 - Math.abs(z) * 1.2) * u, .08, z * (1 + u * .8)], u => .13 * (1 - u) + .015); }
    if (id === 'volt') for (const k of [1, -1]) b.add(new T.ConeGeometry(.2, 1.1, 4), M(.3, .62, k * .55, 0, 0, .9), 1);
    if (id === 'frost') for (const [x, z, h] of [[.9, 0, .8], [.1, 0, 1.25], [-.7, 0, .9], [.1, .9, .75], [.1, -.9, .75], [-.3, 1.7, .5], [-.3, -1.7, .5]]) b.add(new T.ConeGeometry(.24, h, 5), M(x, .3 + h * .38 - Math.abs(z) * .1, z, z * .22, 0, .35), 1);
    if (id === 'blaze') for (let i = 0; i < 5; i++) b.add(new T.ConeGeometry(.2 - i * .02, 1.1 - i * .12, 4), M(.9 - i * .55, .58 - i * .05, 0, 0, 0, 1.05), 1);
    if (id === 'titan') { for (const k of [1, -1]) { b.add(new T.BoxGeometry(1.5, .2, .8), M(.1, .62, k * 1.05, k * .28), 1); b.add(new T.ConeGeometry(.22, 1.2, 6), M(2.1, .1, k * .95, 0, 0, -1.57), 1); } b.add(new T.BoxGeometry(2.1, .24, .5), M(0, .86, 0), 1); }
    for (const k of [1, -1]) {
      b.surf(8, 6, (u, v) => { const r = .17 * (1 - u * .8), a = v * 2 * P; return [1.7 + u * .75, C(a) * r * .55 - u * .22, k * (.5 - u * .12) + S(a) * r, 1]; });
      b.add(new T.SphereGeometry(.12, 10, 8), M(1.28, .24 + (fat - 1) * .3, k * .62), 2);
    }
    return b.geo();
  }

  const lathe = (b, n, m, x, r, y, w, sq = 1) => b.surf(n, m, (u, v) => { const R = r(u), a = v * 2 * P; return [x(u), y(u) + C(a) * R * sq, S(a) * R, w(u), u]; });
  const wing = (b, k, o, len, ch, sweep, w, lift = 0, t0 = 0) => b.surf(18, 6, (s, v) => { const cc = ch * Math.pow(1 - s, .6); return [o[0] + (.5 - v) * cc - sweep * s * s, o[1] + lift * s + S(v * P) * .18 * (1 - s), k * (o[2] + len * s), w * s * s, t0 + s * .3]; });

  const BEASTS = {
    cetus() { const b = new B();
      const rise = u => 3.6 * u * u * u - .9 * S(P * u);
      b.surf(48, 26, (u, v) => { const a = v * 2 * P, up = C(a), R = 3.7 * Math.pow(Math.max(0, S(P * Math.pow(u, .46))), .62) * Math.pow(1 - u, .42) * 1.18 + .02;
        const jaw = up < 0 ? 1 + .3 * Math.exp(-Math.pow((u - .2) / .17, 2)) * -up : 1 - .16 * Math.exp(-Math.pow((u - .08) / .12, 2));
        return [11.5 - 21 * u, rise(u) + up * R * .84 * jaw, S(a) * R * (1 - .1 * Math.max(0, up)), u * u * .7, u]; });
      for (const k of [1, -1]) {
        b.surf(18, 6, (q, v) => { const c = 3.6 * Math.pow(1 - q, .55) * (1 - .25 * q); return [-9.2 + (.5 - v) * c - 2.6 * q * q + 1.5 * q, rise(.98) + .1 + 1.1 * q, k * 5.8 * q, .7 + .35 * q, 1]; });
        b.surf(20, 6, (q, v) => { const c = 2.7 * Math.pow(1 - q, .5) * (1 + .3 * S(q * P)); return [4.6 + (.5 - v) * c - 4.6 * q * q, -1.9 - 2.6 * q + S(v * P) * .25, k * (2.7 + 7 * q), .9 * q * q, .3]; });
        b.add(new T.SphereGeometry(.23, 10, 8), M(6.3, -1.1, k * 3.42), .03, 9); }
      b.surf(8, 4, (q, v) => [-3.4 - 1.5 * q + (.5 - v) * 1.9 * (1 - q * .8), rise(.71) + 1.6 + 1.3 * q, 0, .35, .7]);
      return { g: b.geo(), f: 1.5, k: 3, amp: 1.7, bel: 1, c1: '#17326b', c2: '#ffdf9a' }; },
    avis() { const b = new B();
      lathe(b, 26, 12, u => 3.4 - 7.4 * u, u => 1.15 * Math.pow(S(P * Math.pow(u, .7)) + .001, .8), u => .3 * u, () => 0);
      b.tube(22, 8, u => [2.6 + 5.4 * u, .1 + 1.5 * S(u * P * .9) + .8 * u, 0], u => .62 - .34 * u); b.add(new T.SphereGeometry(.5, 12, 10), M(8.1, 1.3, 0));
      b.add(new T.ConeGeometry(.16, 2, 8), M(9.3, 1.2, 0, 0, 0, -P / 2), 0, 9);
      for (const k of [1, -1]) { for (let i = 0; i < 6; i++) wing(b, k, [1.4 - i * .62, .5 + i * .03, .5], 10.5 - i * 1.15, 3, 2.4 + i * .8, 2.2, 1.4 + i * .05);
        b.tube(10, 4, u => [-3.4 - 4.6 * u, -.1 - .3 * u, k * .3], () => .07); }
      for (let i = -2; i < 3; i++) b.surf(8, 2, (u, v) => [-3.4 - 3.6 * u, .3 + .3 * u, i * .32 * (1 + u) + (v - .5) * .7, .3 * u, u]);
      return { g: b.geo(), f: 2.4, k: 2, amp: 1.7, c1: '#a5234f', c2: '#fff0d2' }; },
    medusa() { const b = new B();
      b.surf(24, 36, (u, v) => { const a = v * 2 * P, r = 5.4 * Math.pow(S(u * P * .56), .85) * (1 + .05 * S(a * 9) * u); return [C(a) * r, 5.2 * C(u * P * .56) + .3 * S(a * 9) * u, S(a) * r, 0, 0]; });
      b.surf(14, 24, (u, v) => { const a = v * 2 * P, r = 2.7 * S(u * P * .6); return [C(a) * r, 3.4 * C(u * P * .6) - .4, S(a) * r, 0, 9]; });
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * P, r = i % 2 ? 4.7 : 2, L = i % 2 ? 11 + 3 * S(i * 7) : 14; b.tube(26, 5, u => [C(a) * r * (1 - .35 * u) + S(u * 6 + i) * .8 * u, -.6 - L * u, S(a) * r * (1 - .35 * u)], u => (i % 2 ? .13 : .36) * (1 - u) + .03, u => [u * .9, u + i * .13]); }
      return { g: b.geo(), f: 1.8, k: 5, amp: 1.3, ax: [1, 0, .5], c1: '#0d4b86', c2: '#a8fbff' }; },
    serpens() { const b = new B(), path = u => [12 - 25 * u, S(u * 11) * 2.7 * Math.min(1, u * 5) + 1.2 * (1 - u), C(u * 8) * 2.4 * Math.min(1, u * 3)];
      b.tube(110, 14, path, u => (u < .05 ? .5 + 1.3 * Math.sqrt(u / .05) : 1.8 * Math.pow(1 - u, .55) * (1 - .32 * S(P * Math.min(1, u * 7)))) + .02, u => [u * .8 + .15, u]);
      for (let i = 5; i < 44; i++) { const u = i / 46, q = path(u), h = 1.7 * (1 - u) + .5; b.surf(1, 2, (s, v) => [q[0] + (v - .5) * 1 - s * .9, q[1] + 1.4 * Math.pow(1 - u, .55) + s * h, q[2], u * .8 + .15, u]); }
      const q = path(.03); for (const k of [1, -1]) { b.tube(14, 6, u => [q[0] - .4 - 3.6 * u, q[1] + 1.2 + 2 * u - 1.2 * u * u, q[2] + k * (.7 + 1.1 * u)], u => .26 * (1 - u) + .02, () => [.17, .03]); b.add(new T.SphereGeometry(.26, 8, 8), M(q[0] + .3, q[1] + .62, q[2] + k * 1.02), .17, 9);
        b.tube(16, 4, u => [q[0] + 1 + 1.5 * S(u * 2), q[1] - .3 - 2.4 * u, q[2] + k * (.5 + 2.2 * u)], u => .08 * (1 - u) + .02, u => [.17 + u * .3, .03 + u * .3]); }
      return { g: b.geo(), f: 2, k: 9, amp: 1.2, c1: '#3a0d12', c2: '#ff8a3c' }; },
    door() { const b = new B(), fr = (x, y, sx, sy, sz = 1.3) => b.add(box(sz, sy, sx), M(0, y, x));
      fr(-3.1, 0, .8, 12.4); fr(3.1, 0, .8, 12.4); fr(0, 6.3, 7.8, .8, 1.6); fr(0, 7, 6.2, .5, 1.3); fr(0, -6.3, 7.8, .5, 2);
      b.add(box(.12, 11.8, 5.5), M(.3, 0, 0), 0, 9);
      const D = (m) => new T.Matrix4().multiplyMatrices(M(-.6, 0, 2.7, 0, -1.02, 0), m);
      b.add(box(.36, 11.8, 5.5), D(M(0, 0, -2.75))); for (const y of [-2.9, 2.9]) for (const z of [-1.55, -3.95]) b.add(box(.6, 4.3, 1.8), D(M(0, y, z)));
      b.add(new T.SphereGeometry(.34, 12, 10), D(M(-.5, 0, -5)), 0, 9);
      for (let i = 0; i < 5; i++) b.add(box(1.9, .5, 7.6 - i * .7), M(-1.9 - i * 1.7, -7 - i * .95, 0));
      return { g: b.geo(), f: 0, k: 0, amp: 0, c1: '#5a6fd0', c2: '#fff4b0' }; },
    oculus() { const b = new B(), face = new T.Matrix4().makeRotationY(-.42);   // 카메라 쪽(-x, +z)을 본다
      const F = m => new T.Matrix4().multiplyMatrices(face, m);
      b.add(new T.SphereGeometry(3.3, 32, 24));
      b.add(new T.TorusGeometry(1.7, .16, 8, 40), F(M(-2.85, 0, 0, 0, P / 2, 0)), 0, 9); b.add(new T.SphereGeometry(.85, 20, 14), F(M(-2.9, 0, 0, 0, 0, 0, .45, 1, 1)), 0, 9);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * P; b.add(box(.1, .62, .07), F(M(-3 + .1, C(a) * 1.28, S(a) * 1.28, a, 0, 0)), 0, 9); }
      b.add(new T.TorusGeometry(5.2, .2, 8, 80), M(0, 0, 0, 1.2, .3, 0)); b.add(new T.TorusGeometry(6.7, .14, 8, 90), M(0, 0, 0, .4, 1, 0)); b.add(new T.TorusGeometry(8.2, .24, 8, 100), M(0, 0, 0, 1.45, -.35, 0));
      for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * P; b.add(new T.OctahedronGeometry(i % 3 ? .32 : .62), new T.Matrix4().multiplyMatrices(M(0, 0, 0, 1.45, -.35, 0), M(C(a) * 8.2, S(a) * 8.2, 0)), 0, i % 3 ? 0 : 9); }
      for (const k of [1, -1]) for (let i = 0; i < 4; i++) wing(b, k, [-.4 * i, 1.4 - i * 1.1, 2.9], 7.4 - i * 1.3, 1.5, 1.6, 1, 3.2 - i * 1.9);
      return { g: b.geo(), f: 1.6, k: 3, amp: 1.1, c1: '#1d1464', c2: '#bdf6ff' }; }
  };

  // 길가의 것들. 구역마다 셋씩
  function props() {
    const r = SIM.rng(77), R = (a, b) => a + (b - a) * r(), G = f => { const b = new B(); f(b); const g = b.geo('aE', 1); return g; };
    const stone = (b, x, z, h, w) => { for (let y = 0; y < h; y += 2.6) b.add(box(w * R(.86, 1.06), 2.7, w * R(.86, 1.06)), M(x + R(-.15, .15), y, z + R(-.15, .15), 0, R(-.12, .12), 0)); };
    return [
      [ G(b => { b.add(new T.TorusGeometry(13, 2.5, 6, 18, P * .86), M(0, -1, 0, 0, .5, .12)); b.add(box(5, 7, 5), M(-9, 0, 5, .3, .4, .2)); }),
        G(b => { stone(b, 0, 0, 24, 4); stone(b, 9, -3, 13, 4); stone(b, -8, 2, 7, 4); b.add(box(15, 2, 4.4), M(4.5, 14.5, -1.5, 0, .3, -.72)); }),
        G(b => { b.add(new T.ConeGeometry(11, 17, 4), M(0, 6, 0, 0, .5, 0)); b.add(new T.ConeGeometry(5, 8, 4), M(12, 2, 4, 0, .2, 0)); }) ],
      [ ...[0, 1, 2].map(k => G(b => { for (let i = 0; i < 3 + k; i++) { const x = R(-12, 12), z = R(-8, 8), h = R(13, 27), l = R(-3, 3); b.tube(8, 6, u => [x + l * u * u, h * u - 3, z], u => .8 - .45 * u);
          for (let j = 0; j < 3; j++) { const q = h * (.72 + j * .14), s = (6.4 - j * 1.5); b.add(new T.SphereGeometry(1, 9, 5, 0, 2 * P, 0, P / 2), M(x + l * .8, q - 3, z, 0, j, 0, s, s * .34, s)); } } })) ],
      [ ...[0, 1, 2].map(k => G(b => { for (let i = 0; i < 6 + k * 2; i++) { const h = R(8, 30) * (i ? .7 : 1.1); b.add(new T.ConeGeometry(R(1.7, 3.2), h, 5), M(R(-10, 10) * (i ? 1 : 0), h * .36, R(-7, 7) * (i ? 1 : 0), R(-.36, .36), R(0, 3), R(-.36, .36))); } })) ],
      [ ...[0, 1, 2].map(k => G(b => { for (let i = -3; i < 4; i++) for (let j = -2; j < 3; j++) { const d = Math.hypot(i, j), h = Math.max(1, (24 - k * 5) - d * 5.5 + R(-3, 3)); b.add(new T.CylinderGeometry(2.1, 2.1, h, 6), M(i * 3.7 + (j & 1) * 1.85, h / 2 - 2, j * 3.2)); if (r() < .16) b.add(new T.CylinderGeometry(1.4, 1.4, .2, 6), M(i * 3.7 + (j & 1) * 1.85, h - 1.9, j * 3.2), 1); } })) ],
      [ G(b => { for (const s of [1, -1]) b.add(box(1.6, 22, 1.6), M(0, 9, s * 5)); b.add(box(1.6, 1.6, 11.6), M(0, 20.4, 0)); b.add(box(.3, 20, 8.6), M(.2, 9.6, 0), .9); b.add(box(.7, 20, 8.4), M(-3.6, 9.6, 2.7, 0, -.95, 0)); }),
        G(b => { for (let i = 0; i < 13; i++) b.add(box(3, 1.5, 9), M(i * 2.4 - 14, i * 1.9, 0)); b.add(new T.SphereGeometry(3.6, 20, 14), M(-22, 3, 4)); }),
        G(b => { for (let i = 0; i < 4; i++) b.add(new T.TorusGeometry(4 + i * 3.4, 1.1, 8, 30, P), M(0, -1, 0, 0, .4, 0), i % 2 ? .0 : .35); }) ],
      [ G(b => { b.add(box(4, 34, 10), M(0, 20, 0, 0, .5, .06)); b.add(box(.4, 30, .5), M(-2.2, 20, 1, 0, .5, .06), 1); }),
        G(b => { b.add(new T.TorusGeometry(11, .8, 6, 40), M(0, 22, 0, .5, .7, 0)); b.add(new T.IcosahedronGeometry(4.4), M(0, 22, 0)); b.add(new T.TorusGeometry(15, .25, 6, 50), M(0, 22, 0, 1.2, .2, 0), 1); }),
        G(b => { for (let i = 0; i < 9; i++) b.add(new T.OctahedronGeometry(R(1, 4)), M(R(-16, 16), R(8, 38), R(-10, 10), r() * 3, r() * 3, 0, 1, 1.8, 1)); }) ]
    ];
  }
  // 두 번째 길의 것들
  function props2() {
    const r = SIM.rng(191), R = (a, b) => a + (b - a) * r(), G = f => { const b = new B(); f(b); return b.geo('aE', 1); };
    const curl = (b, x, z, h, k, w) => b.tube(26, 6, u => [x + S(u * 5 + k) * h * .24 * u + h * .3 * u * u, h * S(u * 2.3) - 2, z + C(u * 4 + k) * h * .2 * u], u => w * (1 - u) + .06);
    return [
      [ ...[0, 1, 2].map(k => G(b => { for (let i = 0; i < 5 + k * 2; i++) { const x = R(-9, 9), z = R(-6, 6), h = R(9, 24); b.tube(10, 6, u => [x + S(u * 3 + i) * 2.6 * u, h * u - 2, z + C(u * 2 + i) * 2.4 * u], u => 1.1 - .7 * u, u => [Math.pow(u, 6) * .9, 0]); b.add(new T.SphereGeometry(R(.8, 1.6), 10, 8), M(x + S(3 + i) * 2.6, h - 2, z + C(2 + i) * 2.4), .95); } })) ],
      [ ...[0, 1, 2].map(k => G(b => { for (let i = 0; i < 4 + k; i++) { const x = R(-8, 8), z = R(-6, 6), h = R(14, 27), a = R(0, 6), at = u => [x + S(u * 5 + a) * h * .24 * u + h * .3 * u * u, h * S(u * 2.3) - 2, z + C(u * 4 + a) * h * .2 * u]; curl(b, x, z, h, a, 1.5);
          for (let j = 1; j < 12; j++) { const q = at(j / 13); b.add(new T.ConeGeometry(.42, 2.8, 4), M(q[0], q[1] + .8, q[2], R(-1.4, 1.4), 0, R(-1.4, 1.4))); } } })) ],
      [ ...[0, 1].map(k => G(b => { for (let i = 0; i < 4; i++) { const x = i * 7 - 10, h = R(15, 30) - k * 4; b.surf(10, 8, (u, v) => { const a = v * 2 * P, w = (2.6 - 1.9 * u) * (1 + .2 * S(u * 9 + i)); return [x + u * u * 11 + C(a) * w, h * u - 3, S(a) * w * .7 + i % 2 * 5]; }); } })),
        G(b => { for (let i = 0; i < 7; i++) b.add(new T.IcosahedronGeometry(R(1.6, 4.4)), M(R(-13, 13), R(9, 27), R(-8, 8), r() * 3, r() * 3, 0, 1.6, .7, 1)); }) ],
      [ ...[0, 1, 2].map(k => G(b => { for (let i = 0; i < 3 + k; i++) { const x = R(-11, 11), z = R(-6, 6), h = R(15, 30), t = R(-.2, .2), y = R(-1, 1); b.add(box(.7, h, h * .36), M(x, h * .4, z, t, y, t)); b.add(box(.3, h * .93, h * .3), M(x - .42 * C(y), h * .4, z + .42 * S(y), t, y, t), .32); } })) ],
      [ G(b => { for (let i = 0; i < 7; i++) for (const s of [1, -1]) { const h = 17 - Math.abs(i - 3) * 2.2; b.tube(14, 6, u => [i * 5 - 15, h * S(u * 2.5) - 2, s * (h * .62 * S(u * 3.05) + .4)], u => 1.15 - .8 * u); } b.tube(20, 7, u => [38 * u - 19, 10.5 + 4.5 * S(u * P), 0], () => 1.1); }),
        G(b => { for (const s of [1, -1]) b.tube(18, 8, u => [s * (5 + 9 * S(u * 2.7)), 27 * u - 3, 6 * u * u], u => 2.1 * (1 - u) + .12); }),
        G(b => { for (let i = 0; i < 6; i++) { b.add(new T.CylinderGeometry(2.6 - i * .22, 2.9 - i * .22, 2.7, 9), M(S(i * 1.3) * .8, i * 3.2, 0, .1 * S(i), 0, .14 * C(i * 2))); } b.add(new T.SphereGeometry(3.4, 12, 9), M(9, 1, 3, 0, 0, 0, 1.3, 1, 1)); }) ],
      [ G(b => { b.add(new T.CylinderGeometry(.6, 4.4, 36, 4), M(0, 14, 0, 0, .5, .05)); for (let i = 0; i < 5; i++) b.add(box(.5, 1.2, 2.6 - i * .35), M(-3.1 + i * .42, 5 + i * 4.6, .6, 0, .5, 0), 1); }),
        G(b => { b.add(new T.TorusGeometry(12, 1.5, 7, 44, P * 1.55), M(0, 14, 0, 0, .5, -.6)); b.add(new T.TorusGeometry(12, .3, 6, 44, P * 1.55), M(-1.6, 14, 0, 0, .5, -.6), 1); }),
        G(b => { for (let i = 0; i < 8; i++) { const h = R(7, 25); b.add(new T.CylinderGeometry(.2, R(1.4, 2.4), h, 4), M(R(-12, 12), h * .4, R(-8, 8), R(-.22, .22), r(), R(-.22, .22))); } }) ]
    ];
  }
  // 꼭대기에 돋는 가시. 길을 가로막고, 끝이 붉게 달아 있다
  function thorn() {
    const r = SIM.rng(5), b = new B(), R = (a, c) => a + (c - a) * r();
    for (let i = 0; i < 46; i++) { const x = R(-1, 1), z = (i / 45 * 2 - 1) * 15 + R(-.5, .5), h = R(2.2, 4.3) * (1 - .25 * Math.abs(x)), lx = R(-1.3, 1.3), lz = R(-1.2, 1.2);
      b.tube(6, 5, u => [x * 5.6 + lx * u * u, h * u - .9, z + lz * u * u], u => .55 * (1 - u) + .015, u => [Math.pow(u, 1.7), 0]); }
    return b.geo('aE', 1);
  }
  // 달 다음의 길. 길마다 한 벌, 특별한 구역은 따로 한 벌. 돌려주는 차례는 worlds.js 의 구역 차례와 같다
  function props3(duel) {
    const r = SIM.rng(911), R = (a, b) => a + (b - a) * r(), G = f => { let g; return () => { if (!g) { const b = new B(); f(b); g = b.geo('aE', 1); } return g; }; }, N = (n, f) => Array.from({ length: n }, (_, k) => G(b => f(b, k)));
    const ico = (b, x, y, z, s, w = 0, sy = 1) => b.add(new T.IcosahedronGeometry(s, s > 5 ? 1 : 0), M(x, y, z, r() * 3, r() * 3, 0, 1, sy, 1), w), cyl = (b, x, y, z, a, c, h, n = 10, w = 0, rz = 0) => b.add(new T.CylinderGeometry(a, c, h, n), M(x, y, z, 0, 0, rz), w);
    const bx = (b, x, y, z, a, c, d, w = 0, ry = 0, rz = 0) => b.add(box(a, c, d), M(x, y, z, 0, ry, rz), w), ball = (b, x, y, z, s, w = 0, sy = 1) => b.add(new T.SphereGeometry(s, 18, 12), M(x, y, z, 0, 0, 0, 1, sy, 1), w);
    const tor = (b, x, y, z, a, c, w = 0, rx = 0, ry = 0, arc = P * 2) => b.add(new T.TorusGeometry(a, c, 8, 44, arc), M(x, y, z, rx, ry, 0), w);
    const tree = (b, x, z, h) => { cyl(b, x, h * .25, z, .35, .6, h * .6, 6); for (let j = 0; j < 4; j++) b.add(new T.ConeGeometry(h * (.3 - j * .055), h * .36, 8), M(x, h * (.42 + j * .17), z)); };
    const tower = (b, x, z, w, h, lit) => { bx(b, x, h / 2 - 2, z, w, h, w); for (let y = 2; y < h - 4; y += 2.3) for (const k of [-1, 0, 1]) if (r() < lit) bx(b, x - w / 2 - .06, y, z + k * w * .29, .12, 1.1, w * .17, 1); for (let y = 2; y < h - 4; y += 2.3) for (const k of [-1, 0, 1]) if (r() < lit) bx(b, x + k * w * .29, y, z + w / 2 + .06, w * .17, 1.1, .12, 1); if (r() < .5) { cyl(b, x, h + 2, z, .1, .3, 8, 5); ball(b, x, h + 6, z, .4, 1); } };
    const crystal = (b, x, z, h, w, e = 0, t = .3) => { const q = M(x, h * .38, z, R(-t, t), R(0, 3), R(-t, t)); b.add(new T.CylinderGeometry(w * .75, w, h, 6), q, e); b.add(new T.ConeGeometry(w * .75, w * 1.7, 6), q.clone().multiply(M(0, h / 2 + w * .85, 0)), e); };
    const plume = (b, h, w) => { b.surf(14, 12, (u, v) => { const a = v * 2 * P, q = w * (1.5 - 1.15 * Math.pow(u, .5)) * (1 + .1 * S(a * 5 + u * 4)); return [C(a) * q, h * u - 3, S(a) * q]; }); for (let i = 0; i < 9; i++) ball(b, R(-1, 1) * (1 + i * .3), h + i * 2.4 - 2, R(-1, 1) * (1 + i * .3), 1 + i * .42, i < 3 ? .8 : .15); };
    const sats = {
      // 둘이서 달리는 맵의 것들. e 가 -1 아래면 색색의 물건(-1 - 색), -3 은 나무
      neon: [G(b => { for (let i = 0; i < 4; i++) { const h = R(20, 46), w = R(5, 7), x = i * 8.5 - 13, z = R(-5, 5); tower(b, x, z, w, h, .85); for (const k of [.45, .8]) bx(b, x, h * k, z, w + .5, .35, w + .5, 1); } }), G(b => { for (const s of [1, -1]) { bx(b, 0, 9, s * 11, 2.4, 24, 2.4); bx(b, -1.3, 9, s * 11, .25, 22, .5, 1); } bx(b, 0, 21, 0, 2.6, 4, 25); bx(b, -1.5, 21, 0, .3, 1, 22, 1); for (let i = -2; i < 3; i++) b.tube(2, 5, u => [-1.8, 15 + 3 * (1 - Math.abs(u * 2 - 1)), i * 4 + (u - .5) * 3], () => .22, () => [1, 0]); }), G(b => { cyl(b, 0, 8, 0, .5, .9, 22, 8); tor(b, 0, 24, 0, 7, .55, 1, 0, P / 2); tor(b, 0, 24, 0, 5, .3, 1, 0, P / 2); b.add(new T.OctahedronGeometry(2.4), M(0, 24, 0, 0, 0, 0, 1, 1.5, 1), .7); for (const k of [-1, 1]) { cyl(b, k * 9, 5, 4, .4, .6, 14, 6); bx(b, k * 9, 13, 4, .5, 4, 6, .9); } })],
      candy: [G(b => { for (let i = 0; i < 4; i++) { const x = i * 8 - 12, z = R(-5, 5), h = R(13, 24), s = R(3.6, 5.6), k = R(0, 1); cyl(b, x, h * .45, z, .35, .35, h, 8); for (let j = 0; j < 4; j++) tor(b, x, h, z, s * (.14 + j * .25), s * .15, j % 2 ? 0 : -1 - k, 0, P / 2 + .5); } }), G(b => { for (let i = 0; i < 4; i++) { const x = i * 8 - 12, z = R(-5, 5), h = R(13, 22), k = i % 2 ? 0 : .33; const at = u => u < .7 ? [x, h * u / .7 - 2, z] : [x + 2.6 * (1 - C((u - .7) / .3 * P)), h - 2 + 2.6 * S((u - .7) / .3 * P), z]; for (let j = 0; j < 14; j++) b.tube(2, 9, u => at((j + u) / 14), () => .95, () => [j % 2 ? 0 : -1 - k, 0]); } }), G(b => { for (const [x, y, z, s, k] of [[-9, 3, 2, 5, .08], [3, 7, -3, 7.5, .15], [13, 2, 4, 4, .5]]) { const q = M(x, y, z, 1.1, .3, .2); b.add(new T.TorusGeometry(s, s * .42, 12, 34), q); b.add(new T.TorusGeometry(s, s * .43, 12, 34), q.clone().multiply(M(0, 0, s * .06)), -1 - k); for (let i = 0; i < 16; i++) { const a = i * 2.4, e = s * R(.8, 1.2); b.add(box(.25, .9, .25), q.clone().multiply(M(C(a) * e, S(a) * e, s * .47, 0, 0, a * 3)), i % 3 ? -1 - r() : 1); } } })],
      reef: [...N(2, (b, k) => { for (let i = 0; i < 4; i++) { const hue = -1 - [.02, .15, .85, .1][(i + k) % 4], grow = (x, y, z, l, a, w, d) => { const nx = x + S(a) * l, ny = y + l * R(.8, 1), nz = z + R(-.45, .45) * l; b.tube(4, 6, u => [x + (nx - x) * u, y + (ny - y) * u, z + (nz - z) * u], u => w * (1 - .3 * u), () => [hue, 0]); if (d) for (const s of [-.55, .5]) grow(nx, ny, nz, l * .74, a + s + R(-.2, .2), w * .68, d - 1); else ball(b, nx, ny, nz, w * .95, hue); }; grow(i * 8 - 12, -2, R(-5, 5), R(5, 8), 0, 1.1, 3); } }), G(b => { for (let i = 0; i < 7; i++) { const x = R(-11, 11), z = R(-7, 7), h = R(16, 34), a = R(0, 6); b.surf(20, 2, (u, v) => [x + S(u * 6 + a) * 2 * u + (v - .5) * 2.2 * S(u * P * .96 + .1), h * u - 2, z + C(u * 5 + a) * 1.6 * u + Math.abs(v - .5) * .8]); } for (let i = 0; i < 2; i++) { const x = i * 15 - 8; b.surf(14, 16, (u, v) => { const a = (v - .5) * 2.6, q = 5.5 * u * (1 + .05 * S(v * 60)); return [x + S(a) * q, C(a) * q - 1, 6 + 2.4 * S(u * P) - u, -1 - .1]; }); ball(b, x, .6, 7, 1.1, .9); } })],
      toybox: [G(b => { for (let i = 0; i < 8; i++) { const lv = i < 4 ? 0 : i < 7 ? 1 : 2, x = [(i * 6.6 - 10), (i - 4) * 6.6 - 6.5, -1][lv], s = 5.6, q = M(x, 1.6 + lv * 5.7, R(-.8, .8), 0, R(-.25, .25), 0), h = -1 - [0, .33, .85, .67, .15, .5, .02, .3][i]; b.add(box(s, s, s), q, h); for (const k of [-1, 1]) b.add(box(s * .6, s * .6, .2), q.clone().multiply(M(0, 0, k * s / 2)), 0); b.add(box(.2, s * .6, s * .6), q.clone().multiply(M(-s / 2, 0, 0)), 0); } }), G(b => { cyl(b, 0, 8, 0, .8, .8, 22, 10); [0, .85, .67, .5, .33, .15].forEach((k, i) => b.add(new T.TorusGeometry(6.4 - i * .85, 1.6, 10, 30), M(0, i * 3 - .2, 0, P / 2), -1 - k)); ball(b, 0, 19.5, 0, 2, -1); ball(b, 14, 2.6, 5, 4, -1 - .33); tor(b, 14, 2.6, 5, 4, .35, 0, P / 2); }), G(b => { [.85, 0, .33, .67].forEach((k, i) => { const x = i * 6 - 9, h = 15 + (i * 7) % 11, z = (i % 2) * 4 - 2, t = (i - 1.5) * .05; const q = M(x, h / 2 - 2, z, 0, .4, t); b.add(new T.CylinderGeometry(1.7, 1.7, h, 6), q, -1 - k); b.add(new T.ConeGeometry(1.7, 3.6, 6), q.clone().multiply(M(0, h / 2 + 1.8, 0)), 0); b.add(new T.ConeGeometry(.6, 1.3, 6), q.clone().multiply(M(0, h / 2 + 3.1, 0)), -1 - k); b.add(new T.CylinderGeometry(1.8, 1.8, 1, 6), q.clone().multiply(M(0, -h / 2 + 3.4, 0)), 0); }); })],
      blossom: [...N(2, (b, k) => { for (let i = 0; i < 2 + k; i++) { const x = i * 14 - 8 - k * 4, z = R(-4, 4), h = R(11, 16), tip = []; for (const [a, c] of [[-.9, .4], [.15, -.8], [1, .5]]) { const e = [x + a * h * .5, h * R(.85, 1.05), z + c * h * .36]; tip.push(e); b.tube(8, 6, u => [x + (e[0] - x) * u * u + S(u * 4) * .5, e[1] * u - 2, z + (e[2] - z) * u * u], u => 1.35 - 1 * u, () => [-3, 0]); } for (const e of tip) for (let j = 0; j < 5; j++) ball(b, e[0] + R(-3.4, 3.4), e[1] + R(-1, 3), e[2] + R(-3, 3), R(2.4, 4.2), j === 2 ? .3 : 0, .78); } }), G(b => { for (const s of [1, -1]) { b.tube(4, 10, u => [0, 24 * u - 3, s * (8 - 1 * u)], () => 1.15, () => [-1, 0]); cyl(b, 0, -1, s * 8.1, 1.7, 1.7, 2.4, 12, -3); } bx(b, 0, 16.4, 0, 1.5, 1.7, 18, -1); b.tube(14, 4, u => [0, 21.6 + 2.2 * Math.pow(u * 2 - 1, 2), (u - .5) * 25], () => 1.5, () => [-1, 0]); b.tube(14, 4, u => [0, 23 + 2.2 * Math.pow(u * 2 - 1, 2), (u - .5) * 27], () => 1, () => [-3, 0]); for (let i = 0; i < 5; i++) { const z = i * 3.4 - 6.8; b.add(new T.SphereGeometry(1.1, 12, 9), M(0, 13.6 - .9 * C(i - 2), z, 0, 0, 0, 1, 1.25, 1), .85); } })],
      arena: [G(b => { for (let lv = 0; lv < 2; lv++) for (let i = 0; i < 5; i++) { if (lv && i > 2) continue; const a = (i - 2) * .36, x = S(a) * 30, z = C(a) * 30 - 30, q = M(x, lv * 13, z, 0, a, 0); for (const s of [-1, 1]) b.add(box(2, 9, 3.4), q.clone().multiply(M(s * 4.2, 2, 0))); b.add(new T.TorusGeometry(4, 1.15, 6, 16, P), q.clone().multiply(M(0, 6, 0, 0, 0, 0, 1, 1, 1.5))); b.add(box(11, 2.2, 4), q.clone().multiply(M(0, 11.6, 0))); } }), G(b => { for (let i = 0; i < 5; i++) { const x = i * 7 - 14, h = [20, 13, 21, 7, 17][i]; for (let y = 0; y < h; y += 3.1) b.add(new T.CylinderGeometry(1.45, 1.55, 3, 14), M(x + R(-.12, .12), y, 0)); bx(b, x, -1.6, 0, 4.4, 1.6, 4.4); if (h > 16) { bx(b, x, h + 1.4, 0, 4.2, 1.2, 4.2); } } cyl(b, -5, 1, 7, 1.5, 1.5, 11, 14, 0, P / 2 - .1); }), G(b => { for (let i = 0; i < 4; i++) { const x = i * 8 - 12, z = R(-4, 4), h = R(19, 26); cyl(b, x, h / 2 - 2, z, .3, .4, h, 7, -3); b.add(new T.ConeGeometry(.9, 3, 5), M(x, h - .6, z), .5); cyl(b, x, h - 4, z, .2, .2, 5.4, 6, -3); b.surf(12, 4, (u, v) => [x + .3 + .8 * S(u * 5 + i) * u, h - 4 - 12 * u * (1 - .18 * Math.abs(v - .5) * 2 * u), z + (v - .5) * 5, -1 - (i % 2 ? .33 : 0)]); b.add(new T.CylinderGeometry(1.1, 1.1, .3, 14), M(x + .2, h - 9, z, 0, 0, P / 2), .8); } })],
      mercury: [G(b => { for (let i = 0; i < 9; i++) { const a = i / 9 * P * 2; ico(b, C(a) * 12, 1 + 2 * r(), S(a) * 9, R(2.4, 4.6)); } }), G(b => { for (let i = 0; i < 5; i++) ico(b, i * 5 - 10, R(1, 4), R(-4, 4), R(2, 5.5), 0, 1.5); }), G(b => { b.surf(20, 5, (u, v) => { const x = 34 * u - 17, h = (13 + 5 * S(u * 9) + 3 * S(u * 23)) * S(u * P); return [x + v * 2, v < .5 ? h * v * 2 - 2 : h - 2, v * 7]; }); })],
      flare: [G(b => { for (let i = 0; i < 3; i++) tor(b, i * 3 - 3, -1, i * 4 - 4, 9 + i * 4, .7 - i * .12, 1, 0, .5, P); }), ...N(2, b => { for (let i = 0; i < 7; i++) { const h = R(8, 24), x = R(-9, 9), z = R(-6, 6), a = R(0, 6); b.tube(12, 5, u => [x + S(u * 5 + a) * 2.4 * u, h * u - 2, z + C(u * 4 + a) * 2 * u], u => 1.5 * (1 - u) + .05, u => [u, 0]); } })],
      venus: [...N(2, b => { for (let i = 0; i < 4; i++) { const x = R(-13, 13), z = R(-7, 7), w = R(4, 8); for (let j = 0; j < 4; j++) cyl(b, x, j * 1.5 - .5, z, w * (1 - j * .2), w * (1.06 - j * .2), 1.6, 16); } }), G(b => { plume(b, 15, 4.5); })],
      acid: N(3, (b, k) => { for (let i = 0; i < 4 + k; i++) { const x = R(-10, 10), z = R(-7, 7), h = R(8, 21); b.surf(12, 9, (u, v) => { const a = v * 2 * P, q = 1.4 + 1.6 * Math.pow(Math.abs(u - .5) * 2, 3) + .3 * S(a * 3 + u * 6); return [x + C(a) * q, h * u - 2, z + S(a) * q]; }); ball(b, x, h - 1, z, R(1.6, 3.2), .55, .5); } }),
      earth: [...N(2, (b, k) => { for (let i = 0; i < 6 + k * 3; i++) tree(b, R(-13, 13), R(-8, 8), R(9, 18)); }), G(b => { cyl(b, 0, 13, 0, .5, 1.1, 30, 10); ball(b, 0, 28, 0, 1.1); for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * P + .4; b.surf(10, 3, (u, v) => [-1.2, 28 + C(a) * 15 * u + S(a) * (v - .5) * 2 * (1 - u * .75), S(a) * 15 * u - C(a) * (v - .5) * 2 * (1 - u * .75)]); } })],
      typhoon: [G(b => { cyl(b, 0, 11, 0, 2.2, 3.6, 26, 14); for (let i = 0; i < 3; i++) cyl(b, 0, 4 + i * 7, 0, 3.4 - i * .4, 3.5 - i * .4, 1.2, 14); cyl(b, 0, 26, 0, 2, 2, 3.4, 12, 1); b.add(new T.ConeGeometry(2.8, 3, 12), M(0, 29, 0)); }), ...N(2, b => { for (let i = 0; i < 5; i++) { const x = R(-12, 12), z = R(-6, 6), h = R(11, 19); b.tube(12, 6, u => [x - h * .5 * u * u, h * (u - .22 * u * u) - 2, z], u => .75 - .45 * u); for (let j = 0; j < 7; j++) { const a = R(-.9, .9); b.surf(8, 2, (u, v) => [x - h * .5 - 6.5 * u, h * .78 - 2 + 1.2 * S(u * 2.4) - 2.2 * u * u + a, z + a * 4 * u + (v - .5) * 1.1 * (1 - u)]); } } })],
      city: N(4, (b, k) => { for (let i = 0; i < 4 + k; i++) tower(b, i * 7.6 - 13, R(-6, 6), R(4.4, 6.6), R(16, 44), .62); }),
      mars: [G(b => { cyl(b, 0, 7, 0, 6.5, 10, 17, 9); cyl(b, 0, 16.5, 0, 7.3, 6.8, 2.6, 9); cyl(b, 13, 3, 4, 3, 5, 9, 8); }), G(b => { for (const k of [-1, 1]) { tor(b, k * 7, 4, 0, 5.6, .7, 0, 0, 0, P); ball(b, k * 7, .5, 0, 5.6, 0, .85); bx(b, k * 7 - 5.2, 1.6, 0, .5, 1.5, 2.4, 1); } cyl(b, 0, .8, 0, 1.6, 1.6, 9, 10, 0, P / 2); cyl(b, 14, 8, -2, .2, .3, 19, 6); b.add(new T.SphereGeometry(3.4, 16, 8, 0, 2 * P, 0, P / 2.6), M(14, 17, -2, 0, 0, 2.1)); ball(b, 14, 18, -2, .4, 1); }), G(b => { for (let i = 0; i < 6; i++) ico(b, R(-12, 12), R(0, 3), R(-7, 7), R(2, 5)); bx(b, -5, 4.6, 0, 6, 1, 4); bx(b, -5, 6.4, 0, 3, .3, 5, .3); for (const x of [-8, -5, -2]) for (const z of [-2.3, 2.3]) b.add(new T.CylinderGeometry(1.2, 1.2, .8, 12), M(x, 3.4, z, P / 2, 0, 0)); cyl(b, -3, 8, 0, .15, .15, 5, 5); bx(b, -3.3, 10.4, 0, .8, .9, 1.5, .8); })],
      gas: N(3, (b, k) => { for (let i = 0; i < 2 + (k > 0); i++) { const x = i * 15 - 11, z = R(-6, 6), h = R(19, 32), w = R(3, 4.4), a0 = R(0, 6); b.surf(34, 22, (u, v) => { const a = v * 2 * P, q = (w * (1.25 - .55 * u) + w * 2.6 * Math.pow(u, 7)) * (u > .985 ? 0 : 1) * (1 + .13 * S(a * 4 + u * 17 + a0) + .09 * S(a * 7 - u * 25)) + .5 * S(u * 26); return [x + C(a) * q + S(u * 3 + a0) * 2.4, h * Math.min(1, u * 1.02) - 3, z + S(a) * q]; }); tor(b, x + S(1.8 + a0) * 2.4, h * .6 - 3, z, w * 1.5, .22, .6, P / 2 + .12); } }),
      spot: [G(b => { b.surf(60, 7, (u, v) => { const a = u * 22, q = 2.5 + 11 * Math.pow(u, 1.5), e = v * 2 * P; return [C(a) * (q + C(e) * .8), 34 * u - 3 + S(e) * 1.1, S(a) * (q + C(e) * .8), u * .35]; }); }), G(b => { for (let i = 0; i < 6; i++) tor(b, S(i) * 2, i * 4.4, C(i) * 2, 4 + i * 1.9, 1 + i * .12, i % 2 ? .25 : 0, P / 2 + .1 * S(i * 2), 0); })],
      storm: N(3, (b, k) => { for (let j = 0; j < 9; j++) ball(b, R(-11, 11), 26 + R(-3, 4), R(-6, 6), R(4, 7), 0, .6); for (let q = 0; q < 2 + k; q++) { let x = R(-8, 8), y = 25, z = R(-4, 4); while (y > -1) { const nx = x + R(-4, 4), ny = y - R(3, 5.5), nz = z + R(-2, 2), a = [x, y, z], c = [nx, ny, nz]; b.tube(1, 4, u => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u], () => .34, () => [1, 0]); x = nx; y = ny; z = nz; } } }),
      rings: N(3, (b, k) => { for (let i = 0; i < 16; i++) { const a = i / 16 * P * 2; ico(b, C(a) * (13 + R(-2, 2)), 14 + S(a) * 5 + R(-1.5, 1.5), S(a) * 7, R(.8, 2.6), i % 5 ? 0 : .7); } ico(b, 0, 13 + k * 3, 0, 5.4 - k); }),
      titan: [...N(2, b => { for (let i = 0; i < 5; i++) { const x = R(-12, 12), z = R(-7, 7), h = R(10, 24); b.tube(10, 7, u => [x + S(u * 2 + i) * 3 * u, h * u - 2, z], u => 2.4 - 1.5 * u + .5 * S(u * 14)); } }), G(b => { tor(b, 0, 0, 0, 13, 2.6, 0, 0, .4, P); ball(b, 10, 3, 5, 3); bx(b, -8, 6, 6, 1.6, 1.6, 1.6, .8); for (const k of [-1, 1]) b.tube(6, 4, u => [-8 + k * 5 * u, 6 - 7 * u, 6 + 2 * u], () => .16); })],
      uranus: N(3, (b, k) => { for (let i = 0; i < 6 + k * 2; i++) crystal(b, R(-12, 12), R(-7, 7), R(9, 27), R(1.3, 2.8), i % 3 ? 0 : .3); }),
      diamond: [...N(2, b => { for (let i = 0; i < 12; i++) b.add(new T.OctahedronGeometry(R(.9, 2.5)), M(R(-15, 15), R(4, 36), R(-9, 9), 0, r() * 3, 0, 1, 2.1, 1), i % 3 ? .25 : .85); }), G(b => { crystal(b, 0, 0, 30, 4.4, .1, .1); crystal(b, 8, 3, 17, 3, .4); crystal(b, -7, -2, 13, 2.4, 0); })],
      miranda: N(3, (b, k) => { for (let i = 0; i < 7; i++) { const y = i < 3 ? R(-1, 3) : R(12, 34); bx(b, R(-13, 13), y, R(-8, 8), R(4, 9), R(3, 7), R(4, 8), 0, r() * 3, R(-.5, .5)); } }),
      neptune: N(3, (b, k) => { for (let i = 0; i < 4; i++) { const x = i * 8 - 12, z = R(-5, 5), h = R(12, 24); b.surf(22, 8, (u, v) => { const a = u * 3.9, q = h * .5, e = v * 2 * P, w = (1 - u) * 1.9 + .1; return [x + h * .3 - C(a) * q * (1 - u * .4) + C(e) * w * .5, S(a) * q * (1 - u * .35) + h * .4 * u, z + S(e) * w * 1.6, Math.pow(u, 4) * .7]; }); } }),
      super: N(3, b => { for (let i = 0; i < 9; i++) { const y = R(3, 30), L = R(14, 30), z = R(-9, 9); b.surf(12, 5, (u, v) => { const e = v * 2 * P, w = S(u * P) * R(.5, .52) * 1.5; return [L * (u - .5), y + S(e) * w * .5, z + C(e) * w * 1.7, i % 3 ? 0 : .8 * S(u * P)]; }); } }),
      triton: [G(b => plume(b, 13, 5)), G(b => { plume(b, 9, 3.6); }), G(b => { for (let i = 0; i < 6; i++) crystal(b, R(-11, 11), R(-6, 6), R(6, 15), R(2, 3.6), 0, .5); })],
      andro: [G(b => { for (let i = 0; i < 70; i++) { const u = i / 70, a = u * 9 + (i % 2) * P, q = 2 + 15 * u; b.add(new T.OctahedronGeometry(.95 - .6 * u + (i % 7 ? 0 : .5)), M(C(a) * q, 20 + S(a) * q * .55, S(a) * q * .6), i % 3 ? .9 : .2); } ball(b, 0, 20, 0, 2.6, 1); }), G(b => { const q = []; for (let i = 0; i < 7; i++) { q.push([i * 5.5 - 16, 14 + R(-9, 12), R(-4, 4)]); b.add(new T.OctahedronGeometry(1.4), M(...q[i]), 1); if (i) { const a = q[i - 1], c = q[i]; b.tube(1, 4, u => a.map((v, j) => v + (c[j] - v) * u), () => .13, () => [.6, 0]); } } }), G(b => { for (let i = 0; i < 6; i++) ico(b, R(-13, 13), R(6, 30), R(-8, 8), R(1.6, 4.6), 0); })],
      gate: N(2, (b, k) => { tor(b, 0, 15, 0, 13, 1.6, 0, 0, .6); tor(b, 0, 15, 0, 10.9, .3, 1, 0, .6); const q = M(0, 15, 0, 0, .6, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * P; b.add(box(3, 2.4, 4), q.clone().multiply(M(C(a) * 13, S(a) * 13, 0, 0, 0, a))); b.add(box(.8, 1, 4.3), q.clone().multiply(M(C(a) * 12.4, S(a) * 12.4, 0, 0, 0, a)), 1); } for (const s of [-1, 1]) bx(b, s * 9, 0, s * -6, 5, 6 + k * 3, 5); }),
      nursery: N(3, (b, k) => { for (let i = 0; i < 3; i++) { const x = i * 10 - 10, h = R(20, 38); for (let j = 0; j < 8; j++) ball(b, x + S(j * 1.7 + k) * 2.6, h * j / 8, C(j * 2.1) * 2.4, 4.8 - j * .38, 0, .9); ball(b, x + 1, h + 1, 0, 1.3, 1); } }),
      hole: [...N(2, (b, k) => { for (let i = 0; i < 11; i++) { const u = i / 11; ico(b, 26 * u - 10, 3 + 30 * u * u, R(-4, 4), 4.2 * (1 - u) + .4, i % 4 ? 0 : .8, 1 + u * 1.4); } }), G(b => { for (let i = 0; i < 4; i++) tor(b, i * 3, 17 + i * 2.6, 0, 13 - i * 2.8, .5, i % 2 ? 1 : 0, .3 * i, .8); })],
      spag: N(3, b => { for (let i = 0; i < 9; i++) { const x = R(-12, 12), z = R(-8, 8), h = R(34, 74); b.tube(26, 5, u => [x + S(u * 7 + i) * 1.8 + 14 * u * u, h * u - 3, z + C(u * 5 + i) * 1.6], u => 1.7 * Math.pow(1 - u, 2) + .13, u => [i % 3 ? 0 : u, 0]); } }),
      white: [...N(2, (b, k) => { for (let i = 0; i < 15; i++) { const a = R(-1.2, 1.2), e = R(.25, 1.35), L = R(11, 27); b.tube(4, 5, u => [S(a) * C(e) * L * u, S(e) * L * u - 2, C(a) * C(e) * L * u * (i % 2 ? 1 : -1)], u => .9 * (1 - u) + .05, u => [u * .8, 0]); } }), G(b => { for (let i = 0; i < 12; i++) bx(b, R(-13, 13), R(5, 33), R(-8, 8), 3.2, 3.2, 3.2, i % 4 ? 0 : .9, r() * 3, r() * 3); })],
      time: [G(b => { tor(b, 0, 15, 0, 13, 1.1, 0, 0, .5); const q = M(0, 15, 0, 0, .5, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * P; b.add(box(i % 3 ? .5 : .9, i % 3 ? 1.8 : 3, .7), q.clone().multiply(M(S(a) * 10.4, C(a) * 10.4, 0, 0, 0, -a)), 1); } for (const [a, l, w] of [[.9, 9, .6], [-1.1, 6.4, .9]]) b.add(box(w, l, .5), q.clone().multiply(M(S(a) * l * .45, C(a) * l * .45, .2, 0, 0, -a)), .8); }), G(b => { for (const [x, y, s, n] of [[-7, 9, 8, 14], [7, 15, 6, 11], [6, 3, 4.4, 9]]) { const q = M(x, y, 0, 0, .4, 0); b.add(new T.TorusGeometry(s, s * .17, 6, 34), q); b.add(new T.CylinderGeometry(s * .22, s * .22, 2.4, 12), q.clone().multiply(M(0, 0, 0, P / 2, 0, 0)), .6); for (let i = 0; i < n; i++) { const a = i / n * 2 * P; b.add(box(s * .22, s * .24, 1.9), q.clone().multiply(M(C(a) * s * 1.18, S(a) * s * 1.18, 0, 0, 0, a))); } for (let i = 0; i < 4; i++) { const a = i / 4 * P; b.add(box(s * 2, s * .11, .8), q.clone().multiply(M(0, 0, 0, 0, 0, a))); } } }), G(b => { const q = u => 1 + 6 * Math.pow(Math.abs(u - .5) * 2, 1.3); b.surf(28, 22, (u, v) => { const a = v * 2 * P; return [C(a) * q(u), 24 * u + 1, S(a) * q(u), u < .3 ? .9 : 0]; }); for (const y of [0, 26]) cyl(b, 0, y, 0, 9, 9, 1.6, 20); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * P + .7; cyl(b, C(a) * 8, 13, S(a) * 8, .5, .5, 25, 7); } })],
      yesterday: [G(b => { for (let i = 0; i < 5; i++) { cyl(b, i * 7 - 14, 8 - (i > 2 ? 3 : 0), 0, 1.4, 1.6, 20 - (i > 2 ? 7 : 0), 14); bx(b, i * 7 - 14, -1.5, 0, 4.4, 1.6, 4.4); } bx(b, -7, 19, 0, 19, 2.4, 4.4); }), G(b => { cyl(b, 0, 9, 0, .3, .5, 22, 8); tor(b, -2, 20, 0, 2, .25, 0, 0, 0, P); cyl(b, -4, 18.4, 0, 1.4, .8, 2.2, 6, 1); bx(b, 6, 2, 0, 1, 1, 8); bx(b, 7.2, 4, 0, .5, 2.6, 8); for (const z of [-3, 3]) bx(b, 6, .4, z, 1, 3, .5); }), G(b => { tor(b, 0, 13, 0, 13, 3, 0, 0, .3, P); bx(b, -13, 5, 0, 6, 18, 6); bx(b, 13, 5, 0, 6, 18, 6); })],
      tv: [G(b => { for (let i = 0; i < 5; i++) { const x = R(-8, 8), y = i < 3 ? 1.6 : 5.6, z = R(-5, 5), a = R(-.3, .3), q = M(i < 3 ? i * 6.4 - 6 : i * 6 - 21, y, 0, 0, a, 0); b.add(box(3.4, 4, 5), q); b.add(box(.2, 2.9, 3.4), q.clone().multiply(M(-1.75, .1, -.4)), i === 1 ? .15 : 1); for (const k of [-1, 1]) b.tube(1, 4, u => [q.elements[12] - .5, y + 2 + 3 * u, k * 1.6 * u], () => .07); } }), G(b => { for (const x of [-15, 5]) { cyl(b, x, 11, 0, .4, .55, 27, 7); bx(b, x, 21, 0, .4, .5, 9); bx(b, x, 18.6, 0, .4, .4, 6); } for (const z of [-4, 4]) b.tube(12, 3, u => [-15 + 20 * u, 21.2 - 3 * S(u * P), z], () => .06); }), G(b => { bx(b, 0, 4, 0, 14, 11, 12); b.surf(1, 1, (u, v) => [-8 + 16 * v, 9 + 6 * (1 - u), -7 * u]); b.surf(1, 1, (u, v) => [-8 + 16 * v, 9 + 6 * (1 - u), 7 * u]); bx(b, -7.1, 5.4, 3, .2, 2.6, 2.4, 1); bx(b, -7.1, 1.4, -2, .2, 5, 2.6); bx(b, 2, 5.4, 6.1, 2.4, 2.6, .2, 1); })],
      figure: [G(b => { const h = 21; for (const k of [-1, 1]) { b.tube(8, 6, u => [0, h * .5 * u - 2, k * (.9 - .3 * u)], u => .3 + .16 * u); b.tube(10, 5, u => [-.3 * S(u * 3), h * .9 - 13 * u, k * (1.5 + .5 * S(u * 3))], u => .3 - .14 * u); } b.tube(8, 8, u => [0, h * (.45 + .47 * u) - 2, 0], u => .8 + .6 * S(u * 2.4)); ball(b, 0, h + 1.2, 0, 1.4, 0, 1.45); }), G(b => { for (let i = 0; i < 5; i++) { const x = i * 5 - 10, h = 7 + i % 2 * 2; b.tube(8, 7, u => [x, h * u - 1, i % 3], u => 1 - .35 * u); ball(b, x, h, i % 3, 1.1, 0, 1.3); } }), G(b => { cyl(b, 0, 14, 0, .5, 1.4, 34, 4); for (let i = 0; i < 4; i++) bx(b, 0, 6 + i * 7, 0, .3, .3, 7 - i * 1.4); ball(b, 0, 32, 0, .9, 1); for (const k of [-1, 1]) bx(b, -.8, 25, k * 2.4, 1, 3.4, 2.6); })],
      dream: [G(b => { for (const s of [1, -1]) bx(b, 0, 9, s * 5, 1.4, 21, 1.4); bx(b, 0, 19.6, 0, 1.4, 1.4, 11.4); bx(b, .2, 9, 0, .3, 19.6, 8.6, 1); bx(b, -3.4, 9, 3, .7, 19.6, 8.2, 0, -.9); }), G(b => { for (let i = 0; i < 9; i++) { const y = 14 + R(-4, 10); for (let j = 0; j < 3; j++) ball(b, R(-14, 14), y, R(-7, 7), R(2.6, 5), 0, .62); } }), G(b => { bx(b, -5, 8, 0, 5, .6, 5); for (const x of [-7, -3]) for (const z of [-2, 2]) cyl(b, x, 3.6, z, .25, .25, 10, 6); b.surf(16, 3, (u, v) => [-2.4 + 13 * u, 8 * Math.pow(1 - u, 1.5) + .3, (v - .5) * 3.4, .55]); b.add(new T.ConeGeometry(4.4, 4, 4), M(-5, 15, 0, 0, P / 4, 0)); for (const x of [-7, -3]) for (const z of [-2, 2]) cyl(b, x, 10.6, z, .2, .2, 5, 6); tor(b, 13, 5, 0, 5, .3, 0, 0, P / 2); })],
      doors: N(3, (b, k) => { for (let i = 0; i < 4 + k; i++) { const q = M(R(-14, 14), R(4, 30), R(-8, 8), 0, R(-.8, .8), R(-.35, .35)); for (const s of [1, -1]) b.add(box(.8, 9, .8), q.clone().multiply(M(0, 0, s * 2.4))); b.add(box(.8, .8, 5.6), q.clone().multiply(M(0, 4.8, 0))); b.add(box(.25, 8.6, 4.2), q.clone().multiply(M(.1, 0, 0)), i % 2 ? .95 : 0); } }),
      pool: [G(b => { for (const x of [-12, 0, 12]) { bx(b, x, 9, 0, 3.4, 22, 3.4); } bx(b, 0, 21, 0, 30, 3.4, 5); for (const x of [-6, 6]) tor(b, x, 13, 0, 5, 1, 0, 0, 0, P); }), G(b => { for (let i = 0; i < 8; i++) bx(b, i * 2.8 - 11, i * 1.5 - 1, 0, 2.9, 3, 9); for (const z of [-4.2, 4.2]) b.tube(12, 6, u => [22 * u - 12, 11 * u + 3.5, z], () => .22, () => [.8, 0]); }), G(b => { for (let i = 0; i < 4; i++) { const s = 5.4 - i * .7; tor(b, i * 6 - 9, 4 + i * 5, R(-3, 3), s, 1.3, i % 2 ? .75 : 0, 1.1, i); } ball(b, 10, 4, 5, 3.6, .5); })],
      wake: [G(b => { ball(b, 0, 18, 0, 9); tor(b, -.4, 18, 0, 9.2, .5, 1, 0, P / 2); b.add(new T.SphereGeometry(4.2, 18, 12), M(-6.6, 18, 0, 0, 0, 0, .7, 1, 1), 1); b.add(new T.SphereGeometry(2, 14, 10), M(-9, 18, 0, 0, 0, 0, .6, 1, 1)); }), G(b => { for (let i = 0; i < 16; i++) { const a = i * .5; bx(b, C(a) * 7, i * 2.1 - 1, S(a) * 7, 4.4, .7, 3, i % 4 ? 0 : .7, -a); } }), G(b => { for (let i = 0; i < 6; i++) { const h = R(8, 21), x = R(-11, 11), z = R(-7, 7); b.tube(8, 6, u => [x + S(u * 2) * 1.5, h * u - 2, z], u => .9 - .3 * u); b.add(new T.SphereGeometry(1, 14, 7, 0, 2 * P, 0, P / 2), M(x + 1.4, h - 3, z, 0, 0, 0, 4.4, 3, 4.4), i % 2 ? .4 : 0); } })]
    }, q = sats;
    if (duel) return [q.neon, q.neon, q.candy, q.candy, q.reef, q.reef, q.toybox, q.toybox, q.blossom, q.blossom, q.arena, q.arena];
    return [q.mercury, q.flare, q.mercury, q.venus, q.acid, q.venus, q.earth, q.typhoon, q.city, q.mars, q.mars, q.mars, q.gas, q.spot, q.storm, q.gas, q.rings, q.titan, q.uranus, q.diamond, q.miranda, q.neptune, q.super, q.triton,
      q.andro, q.gate, q.nursery, q.gate, q.hole, q.hole, q.spag, q.hole, q.white, q.white, q.andro, q.white, q.time, q.time, q.yesterday, q.time, q.tv, q.tv, q.figure, q.tv, q.dream, q.doors, q.pool, q.wake];
  }
  // 떠 있는 붉은 결정
  function mine() { const b = new B(), n = new T.IcosahedronGeometry(1, 0).attributes.position, v = new T.Vector3(), up = new T.Vector3(0, 1, 0), seen = {};
    b.add(new T.IcosahedronGeometry(1.25, 0), null, .1); for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).normalize(); const k = v.toArray().map(q => q.toFixed(2)).join(); if (seen[k]) continue; seen[k] = 1; b.add(new T.ConeGeometry(.42, 2.1, 5), new T.Matrix4().compose(v.clone().multiplyScalar(1.7), new T.Quaternion().setFromUnitVectors(up, v), new T.Vector3(1, 1, 1)), .95); } return b.geo('aE', 1); }
  window.MODELS = { B, ray, outline, BEASTS, props, props2, props3, thorn, mine };
})();
