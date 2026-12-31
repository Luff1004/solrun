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

  function ray() {
    const b = new B(), Z = 3.4;
    const lead = s => 1.75 - 2.5 * Math.pow(s, 1.35) + .28 * Math.exp(-Math.pow((s - .15) / .07, 2)), trail = s => -1.45 + .7 * Math.pow(s, .75) - .0 * s;
    for (const sg of [1, -1]) b.surf(44, 12, (u, v) => {
      const e = u * 2 - 1, z = Math.sign(e) * Math.pow(Math.abs(e), 1.15), s = Math.abs(z), l = lead(s), t = Math.min(l, trail(s)), x = l + (t - l) * v;
      const th = (.5 * Math.pow(1 - s, 1.6) + .1 * (1 - s)) * Math.pow(S(P * Math.pow(v, .62)), .8);
      return [x, sg * th * (sg > 0 ? 1 : .55), z * Z];
    });
    b.tube(16, 6, u => [-1.3 - 4.6 * u, .08, 0], u => .13 * (1 - u) + .015);
    for (const k of [1, -1]) {
      b.surf(8, 6, (u, v) => { const r = .17 * (1 - u * .8), a = v * 2 * P; return [1.7 + u * .75, C(a) * r * .55 - u * .22, k * (.5 - u * .12) + S(a) * r, 1]; });
      b.add(new T.SphereGeometry(.12, 10, 8), M(1.28, .24, k * .62), 2);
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
  window.MODELS = { B, ray, BEASTS, props, props2, thorn };
})();
