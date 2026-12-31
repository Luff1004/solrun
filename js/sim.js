// 물리와 규칙만 담은 파일. 화면이 없어도 돌아간다 (tools/bot.js 가 그대로 불러 쓴다).
(function (root) {
  const W = typeof module !== 'undefined' ? require('./worlds.js') : root.WORLDS;
  const ZONES = [
    { id: 'amber',    name: 'AMBER',    ko: '호박색 사막',   L: [66, 92],  A: [12, 17], g: 1 },
    { id: 'rose',     name: 'ROSE',     ko: '바람이 솟는 곳', L: [60, 96],  A: [12, 19], g: 1,    lift: 'wind' },
    { id: 'glacier',  name: 'GLACIER',  ko: '미끄러운 빙하',  L: [86, 124], A: [17, 24], g: 1,    slick: .62 },
    { id: 'obsidian', name: 'OBSIDIAN', ko: '숨 쉬는 화산',   L: [54, 82],  A: [13, 19], g: 1,    lift: 'vent' },
    { id: 'dream',    name: 'DREAM',    ko: '가벼운 꿈',      L: [84, 130], A: [15, 23], g: .72 },
    { id: 'void',     name: 'VOID',     ko: '별 사이',        L: [52, 128], A: [10, 26], g: .9,   lift: 'ring' },
    // 두 번째 길: 달 쪽. 언덕이 짧고 높고, 꼭대기에 가시가 돋는다
    { id: 'tide',   name: 'TIDE',   ko: '빛나는 밤바다',   L: [64, 96],  A: [14, 20], g: 1,    slick: .8 },
    { id: 'briar',  name: 'BRIAR',  ko: '가시덤불',        L: [54, 82],  A: [14, 20], g: 1,    lift: 'vent' },
    { id: 'gale',   name: 'GALE',   ko: '잠들지 않는 바람', L: [58, 104], A: [15, 23], g: 1.04, lift: 'wind' },
    { id: 'mirror', name: 'MIRROR', ko: '거울 얼음',       L: [78, 120], A: [18, 27], g: 1,    slick: .5 },
    { id: 'bone',   name: 'BONE',   ko: '거인이 누운 곳',   L: [50, 80],  A: [14, 21], g: 1.05, lift: 'ring' },
    { id: 'umbra',  name: 'UMBRA',  ko: '달의 뒷면',       L: [50, 126], A: [13, 28], g: .95,  lift: 'vent' }
  ];
  const ZLEN = 1300, G = 28, PRESS = 3.1, FLARE_AT = 5;

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const BEND = [.62, .8, .85, 1, .95, 1.1, .8, .92, 1, 1, 1.1, 1.2];   // 구역마다 휘는 정도
  const zoneAt = x => Math.max(0, Math.floor(x / ZLEN));
  ZONES.forEach((z, i) => z.b = BEND[i]);
  // 길마다 구역 수와 시작 번호. 0 = SUN, 1 = MOON, 그 뒤로는 worlds.js
  const MAPS = [{ off: 0, n: 6 }, { off: 6, n: 6 }]; W.forEach(w => { MAPS.push({ off: ZONES.length, n: w.zones.length, w }); w.zones.forEach(z => ZONES.push(z)); });
  const zoneDef = (i, m) => ZONES[MAPS[m].off + i % MAPS[m].n];

  class Terrain {
    constructor(seed, map) {
      this.map = map || 0; this.r = rng(seed);
      this.p = [{ x: -400, y: 0 }, { x: -34, y: 0 }, { x: 0, y: 15 }];   // 꼭대기에서 출발
      this.up = false; this.f1 = seed % 97; this.f2 = seed % 61;
      this.hint = 0;
    }
    grow(x) {
      while (this.p[this.p.length - 1].x < x + 10) {
        const q = this.p[this.p.length - 1], z = zoneDef(zoneAt(q.x), this.map), r = this.r;
        const half = (z.L[0] + (z.L[1] - z.L[0]) * r()) / 2, amp = z.A[0] + (z.A[1] - z.A[0]) * r();
        const k = Math.min(1, half * 2 / 74);   // 짧은 언덕이 너무 가팔라지지 않게
        this.p.push({ x: q.x + half, y: this.up ? q.y + amp * k : Math.min(q.y - 7, -1.5 + 3 * r()) });
        this.up = !this.up;
      }
    }
    seg(x) {
      this.grow(x);
      const p = this.p; let i = this.hint;
      if (!(p[i].x <= x && x < p[i + 1].x)) {
        if (p[i + 1].x <= x && i + 2 < p.length && x < p[i + 2].x) i++;
        else { let a = 0, b = p.length - 1; while (b - a > 1) { const m = a + b >> 1; if (p[m].x <= x) a = m; else b = m; } i = a; }
        this.hint = i;
      }
      return i;
    }
    // 길의 좌우 위치. 해가 있는 +x 쪽으로 가면서 롤러코스터처럼 휜다
    c(x) {
      if (x < 40) return 0;
      const z = x / ZLEN, i = Math.floor(z), b0 = zoneDef(i, this.map).b, k = b0 + (zoneDef(i + 1, this.map).b - b0) * sm(.8, 1, z - i);
      return sm(40, 300, x) * k * (24 * Math.sin(x / 66 + this.f1) * (.62 + .38 * Math.sin(x / 390 + this.f2)) + 20 * Math.sin(x / 150 + this.f2));
    }
    c1(x) { return (this.c(x + 1) - this.c(x - 1)) / 2; }
    bank(x) { const b = (this.c(x + 5) - 2 * this.c(x) + this.c(x - 5)) / 25 * 215; return .98 * Math.tanh(b / .98); }   // + 면 오른쪽으로 눕는다
    h(x) { const i = this.seg(x), a = this.p[i], b = this.p[i + 1], t = Math.max(0, (x - a.x) / (b.x - a.x));
      return a.y + (b.y - a.y) * (1 - Math.cos(Math.PI * t)) / 2; }
    d(x) { const i = this.seg(x), a = this.p[i], b = this.p[i + 1], w = b.x - a.x, t = Math.max(0, (x - a.x) / w);
      return (b.y - a.y) * Math.PI * Math.sin(Math.PI * t) / 2 / w; }
  }

  // cfg: wing, weight, sun, magnet (0~8), ray(id), pal(짐승 id), known(만난 짐승 목록)
  class Run {
    constructor(seed, cfg) {
      this.cfg = cfg = Object.assign({ wing: 0, weight: 0, sun: 0, magnet: 0, ray: 'sol', pal: '', known: [], map: 0 }, cfg);
      this.map = cfg.map || 0; this.w = MAPS[this.map].w; const rk = this.rk = (W.find(w => w.ray.id === cfg.ray) || { ray: { k: {} } }).ray.k;
      this.thorns = []; this.gates = []; this.guard = cfg.ray === 'koi' ? 3 : rk.guard || 0; this.haz = 0; this.gk = this.tk = 1; this.burn = 0; this.dark = -160; this.sp = ''; this.t = new Terrain(seed, this.map); this.r = rng(seed ^ 0x51ab);
      this.x = 0; this.y = this.t.h(0); this.vx = 27; this.vy = 0; this.time = 0;
      this.ground = true; this.air = 0; this.apex = 0;
      this.sunMax = 36 + cfg.sun * 1.5 + (rk.sun || 0); this.sun = this.sunMax;
      this.combo = 0; this.flare = false; this.light = 0; this.zone = 0;
      this.stat = { perfect: 0, bestCombo: 0, flares: 0, height: 0, shards: 0, pops: 0, rails: 0, top: 0, beasts: 0, leaps: 0, ouch: 0 };
      this.items = []; this.lifts = []; this.beasts = []; this.doors = []; this.rails = []; this.rail = null; this.held = 0; this.popAt = -99; this.made = 0; this.zmade = -1;
      this.ev = []; this.over = false; this.saved = cfg.pal === 'medusa'; this.shield = 1; this.nextEye = 0;
      this.carry = cfg.pal === 'cetus' ? 800 : 0;
      this.magnet = 3.4 + cfg.magnet * .75 + (cfg.ray === 'lode' ? 9 : 0) + (rk.mag || 0);
      this.g0 = G * (1 - (cfg.wing + (rk.wing || 0)) * .022) * (cfg.pal === 'avis' ? .84 : 1);
      this.gp = G * PRESS * (1 + (cfg.weight + (rk.weight || 0)) * .035);
      this.flareAt = cfg.ray === 'nova' || rk.flare ? 3 : FLARE_AT;
      this.populate();
    }
    emit(k, d) { this.ev.push(Object.assign({ k }, d)); }
    populate() {
      const T = this.t, r = this.r;
      T.grow(this.x + 520);
      for (; this.made < T.p.length - 3; this.made++) {
        const a = T.p[this.made], b = T.p[this.made + 1];
        if (a.x < 40) continue;
        const w = b.x - a.x, down = b.y < a.y, zi = zoneAt(a.x), z = zoneDef(zi, this.map);
        if (this.map && !down && a.x > 240 && r() < (this.w ? Math.min(.86, this.w.th + zi * .05 + (z.sp === 'rings' || z.sp === 'dust' ? .12 : 0)) : Math.min(.8, .42 + zi * .07)) && !this.rails.some(o => b.x > o.x0 - 14 && b.x < o.x1 + 20)) { if (!this.lastTh || b.x - this.lastTh > 175 - Math.min(75, zi * 14 + (this.w ? 6 + this.map * 2.6 : 0))) { this.lastTh = b.x; this.thorns.push({ x: b.x + 4, w: 3.6 + Math.min(1.8, zi * .3), s: r() }); } }
        if (z.sp === 'mine' && !down && a.x > 240 && r() < .62) this.thorns.push({ x: b.x + 22 + 26 * r(), w: 2.6, s: r(), y: b.y + 3.5 + 8 * r() });
        if (z.sp === 'warp' && !down && r() < .6) this.gates.push({ k: 'gate', x: b.x + 12, y: b.y + 8 + 7 * r() });
        if (z.sp === 'doors' && !down && a.x > 200 && a.x - (this.lastD || 0) > 210) { this.lastD = a.x; const hi = r() < .5; for (const up of [0, 1]) this.gates.push({ k: (up === 1) === hi ? 'white' : 'black', x: b.x + 12, y: b.y + (up ? 21 : 3) }); }
        if (down && r() < .34) for (let i = 0; i < 6; i++) { const x = a.x + w * (.22 + i * .1); this.items.push({ x, y: T.h(x) + 1.5 }); }
        if (!down && r() < .5) {            // 날아오르는 길을 따라 놓인 빛
          const x0 = a.x + w * .55, s = T.d(x0), n = Math.hypot(1, s), v = 43 + 12 * r(), g = this.g0 * z.g;
          for (let i = 1; i < 11; i++) { const t = i * .15, x = x0 + v / n * t, y = T.h(x0) + 1 + v * s / n * t - g * t * t / 2;
            if (y < T.h(x) + 2) break; this.items.push({ x, y }); }
        }
        if (z.lift && r() < .3 && a.x > 60) {
          if (z.lift === 'vent' && !down) this.lifts.push({ k: 'vent', x: a.x + w * .62, y: T.h(a.x + w * .62) });
          if (z.lift === 'wind' && down) this.lifts.push({ k: 'wind', x: a.x + w * .3, y: T.h(a.x + w * .3) });
          if (z.lift === 'ring' && !down) this.lifts.push({ k: 'ring', x: b.x + 4, y: b.y + 11 + 5 * r() });
        }
      }
      const zi = zoneAt(this.x + 500);
      while (this.zmade < zi) {
        const k = ++this.zmade, bz = (this.w ? k + this.map : k) % 6, id = ZONES[bz].id, cr = this.crest(k * ZLEN + ZLEN * (.45 + .25 * r()));
        const met = this.cfg.known.includes(id);
        if (r() < (met ? .4 : .85)) this.beasts.push({ zone: bz, x: cr.x + 14, y: cr.y + 13.5 + 3.5 * r() });
        if (zoneDef(k, this.map).sp === 'rings') { for (let q = 150; q < 1000;) { this.addRail(k * ZLEN + q); q = this.rails[this.rails.length - 1].x1 - k * ZLEN + 90; } }
        else this.addRail(k * ZLEN + (k ? 180 + 160 * r() : 330)); if (k > 1 && zoneDef(k, this.map).sp !== 'rings') this.addRail(k * ZLEN + 860 + 160 * r());
        if (this.cfg.pal === 'door') { const c = this.crest(k * ZLEN + 330 + 200 * r()); this.doors.push({ x: c.x + 10, y: c.y + 9 }); }
      }
      const back = this.x - 60, keep = o => o.x > back;
      if (this.items.length && this.items[0].x < back - 60) this.items = this.items.filter(keep);
      this.lifts = this.lifts.filter(keep); this.beasts = this.beasts.filter(o => o.x > this.x - 160); this.doors = this.doors.filter(keep); this.thorns = this.thorns.filter(keep); this.gates = this.gates.filter(keep); this.rails = this.rails.filter(o => o.x1 > this.x - 90);
    }
    // 비틀림 레일: 꼭대기에서 올라타 축을 감아 돈다
    addRail(x) {
      const T = this.t, a = this.crest(x), turns = zoneAt(x) > 1 && this.r() < .6 ? 2 : 1, len = turns > 1 ? 280 : 190, x0 = a.x, x1 = x0 + len; T.grow(x1 + 200);
      const o = { x0, x1, y0: a.y, y1: T.h(x1) + 17, lift: 14, turn: (this.r() < .5 ? -1 : 1) * turns };
      for (let n = 0; n < 20; n++) { let ok = true; for (let t = .2; t < 1; t += .04) if (this.railY(o, x0 + len * t) - T.h(x0 + len * t) < 17) ok = false; if (ok) break; o.lift += 2.5; }
      this.rails.push(o); this.thorns = this.thorns.filter(q => q.x < x0 - 14 || q.x > x1 + 20); this.lifts = this.lifts.filter(l => l.x < x0 - 12 || l.x > x1); this.gates = this.gates.filter(l => l.x < x0 - 12 || l.x > x1); this.items = this.items.filter(q => q.x < x0 || q.x > x1 + 5);
      for (let i = 0; i < 14 * turns; i++) { const q = x0 + len * (.12 + i * .81 / 14 / turns); this.items.push({ x: q, rail: o }); }
    }
    railY(o, x) { const t = (x - o.x0) / (o.x1 - o.x0); return o.y0 + (o.y1 - o.y0) * sm(0, 1, t) + o.lift * Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, t)), .75)); }
    railA(o, x) { return o.turn * 2 * Math.PI * sm(.1, .92, (x - o.x0) / (o.x1 - o.x0)); }
    railR(o, x) { const t = (x - o.x0) / (o.x1 - o.x0); return 6.5 * sm(0, .16, t) * sm(1, .9, t); }
    pq() { return .31 - Math.min(.1, this.zone * .013) - (this.w ? this.w.pq : this.map * .035); }      // 완벽한 착지로 치는 폭. 멀리 갈수록 좁다
    crest(x) { this.t.grow(x + 400); const p = this.t.p; let i = p.findIndex(q => q.x > x); if (p[i].y < p[i + 1].y) i++; return p[i]; }

    // 구역마다 하나씩 있는 규칙. haz 는 지금 얼마나 위험한지(0~1), 화면이 이 값을 그린다
    rule(dt, hold, z, nz) {
      const p = z.sp, gap = this.y - this.t.h(this.x), free = !this.rail && this.carry <= 0, last = nz > 1; let h = 0; this.gk = this.tk = 1; this.leak = 0;
      if (p !== this.sp) { this.sp = p; this.phase = 0; this.burn = 0; this.dark = this.x - 190; } this.phase += dt; const t = this.phase;
      if (p === 'hot') { this.burn = Math.max(0, Math.min(1.7, this.burn + (this.ground && free ? dt : -dt * 2.2))); h = Math.min(1, this.burn / 1.1); if (this.burn > 1.1) this.leak = 2.4; }
      else if (p === 'acid') { h = free ? Math.max(0, Math.min(1, (gap - 12) / 10)) : 0; if (h >= 1) this.leak = 2.2; }
      else if (p === 'gust') { const u = t % 6; this.wind = u < 2.6 ? 1 : u < 3.2 ? 0 : u < 5.2 ? -1 : 0; this.gk = this.wind > 0 ? .6 : this.wind < 0 ? 1.55 : 1; h = this.wind < 0 ? 1 : 0; }
      else if (p === 'crush') { const u = Math.max(0, Math.sin(t * 1.15)); this.gk = 1 + .75 * u * u; h = u * u; }
      else if (p === 'head') { h = free ? Math.max(0, Math.min(1, (gap - 11) / 9)) : 0; if (h >= 1) this.vx -= 15 * dt; }
      else if (p === 'warp') this.leak = last ? .75 : .55;
      else if (p === 'chase') { const v = (last ? 39 : 35) + Math.min(5, t * .12); this.dark = Math.max(this.dark + v * dt, this.x - 230); if (!free) this.dark = Math.min(this.dark, this.x - 60); h = Math.max(0, Math.min(1, 1 - (this.x - this.dark - 6) / 130)); if (this.x < this.dark) { this.dark = this.x; this.leak = 5; h = 1; } }
      else if (p === 'push') { if (free && !hold && gap < 7) this.vy += (last ? 92 : 78) * (1 - gap / 7) * dt; }
      else if (p === 'time') { this.tk = 1 + (last ? .5 : .38) * Math.sin(t * 1.25); h = (this.tk - 1) * 2; }
      else if (p === 'dark') { const L = last ? 6.2 : 6.6, off = last ? 2.3 : 1.6, u = t % L; h = sm(L - off - .3, L - off, u) * (1 - sm(L - .3, L, u)); }
      this.haz = h;
    }
    step(dt, hold) {
      if (this.over) return;
      const T = this.t, c = this.cfg, zi = zoneAt(this.x), z = zoneDef(zi, this.map);
      this.time += dt; const rdt = dt; if (this.w) { this.rule(dt, hold, z, zi % MAPS[this.map].n); dt *= this.tk; }

      if (this.carry > 0) {               // 고래가 태워 주는 구간
        this.vx = 78; const ty = T.h(this.x + 20) + 15; this.vy = (ty - this.y) * 2.2;
        this.x += this.vx * dt; this.y += this.vy * dt; this.ground = false; this.air = 1; this.carry = 800 - this.x;
        if (this.carry <= 0) { this.vx = 52; this.vy = 6; this.emit('drop'); }
      } else if (this.rail) {
        const o = this.rail, want = Math.max(hold ? 82 : 64, this.railV);
        this.vx += (want - this.vx) * Math.min(1, 2.6 * dt); this.x += this.vx * dt; this.off *= Math.exp(-7 * dt);
        const y = this.railY(o, this.x) + this.off; this.vy = (y - this.y) / dt; this.y = y; this.ground = false; this.air = .6;
        if (this.x >= o.x1) { this.rail = null; this.vy = 13; this.vx = Math.min(this.vx, 74); this.emit('railoff'); }
      } else {
        // 떼는 순간의 맛: 골짜기를 막 지나 떼면 튕겨 오른다
        if (hold) { if (!this.held && !this.ground && this.vy > -30) this.vy -= 5; this.held += dt; }
        else if (this.held) {
          const s = T.d(this.x), i = T.seg(this.x), u = (this.x - T.p[i].x) / (T.p[i + 1].x - T.p[i].x);
          if (this.held > .16 && this.ground && s > .1 && this.popAt !== i) { const q = Math.max(0, 1 - Math.abs(u - .17) / .2); this.popAt = i; this.vy += 3 + 7 * q; this.vx += 2 * q; this.y += .15; if (q > .55) { this.stat.pops++; this.emit('pop', { q }); } }
          this.held = 0;
        }
        const g = (hold ? this.gp : this.g0) * z.g * this.gk;
        this.vy -= g * dt;
        const v = Math.hypot(this.vx, this.vy);
        const cd = (this.ground ? .0030 * (z.slick || 1) : .0012) * (this.flare ? .6 : 1);
        const f = 1 - Math.min(.2, (cd * v + (this.ground ? .012 : 0)) * dt);
        this.vx *= f; this.vy *= f;
        if (this.vx < 15) this.vx += 34 * dt;
        this.x += this.vx * dt; this.y += this.vy * dt;
        const h = T.h(this.x), gap = this.y - h;
        if (gap <= 0) {
          const s = T.d(this.x), n = Math.hypot(1, s), nx = -s / n, ny = 1 / n, vn = this.vx * nx + this.vy * ny, sp = Math.hypot(this.vx, this.vy);
          this.y = h;
          this.sp0 = sp; if (vn < 0) { this.vx -= vn * nx; this.vy -= vn * ny; }
          if (this.air > .22) this.land(Math.abs(vn) / sp, s, n);
          this.ground = true; this.air = 0; this.apex = 0;
        } else {
          if (gap > .12) { if (this.ground && this.vy > 9) this.emit('launch', { v: this.vy }); this.ground = false; }
          if (!this.ground) this.air += dt;
          this.apex = Math.max(this.apex, gap); this.stat.height = Math.max(this.stat.height, gap);
        }
      }
      this.stat.top = Math.max(this.stat.top, this.rail ? this.vx : Math.hypot(this.vx, this.vy));

      if (!this.rail && this.carry <= 0) for (const o of this.rails) if (!o.on && this.x >= o.x0 && this.x < o.x0 + 26) {
        o.on = 1; const d = this.y - this.railY(o, this.x); if (d < 17) { this.rail = o; this.off = d; this.railV = Math.hypot(this.vx, this.vy); this.stat.rails++; if (c.ray === 'abyss' || this.rk.rail) this.sun = Math.min(this.sunMax, this.sun + 5); this.emit('rail', { o }); } }
      for (const o of this.thorns) if (!o.hit) {
        if (this.x > o.x + o.w) { o.hit = 2; if (!this.rail && this.carry <= 0) { this.stat.leaps++; this.light += 2; this.sun = Math.min(this.sunMax, this.sun + .5); this.emit('leap'); } }
        else if (this.x > o.x - o.w && !this.rail && this.carry <= 0 && (o.y ? Math.abs(this.y + .6 - o.y) < 2.5 : this.y - T.h(this.x) < .7)) { o.hit = 1;
          if (this.guard > 0) { this.guard--; this.vy = Math.max(this.vy, 9); this.y += .2; this.ground = false; this.emit('shield'); }
          else { this.stat.ouch++; this.vx *= .74; this.vy = o.y ? -4 : 8; this.y += .2; this.ground = false; this.air = 0; this.sun -= 2.5; this.combo = 0; if (this.flare) this.emit('flareoff'); this.flare = false; this.emit('thorn'); } } }
      const mag = this.magnet, m2 = mag * mag;
      for (const o of this.items) {
        if (o.got || o.x > this.x + mag + 2) continue;
        const dx = o.x - this.x, dy = o.rail ? (this.rail === o.rail ? 0 : 99) : o.y - this.y - .6;
        if (dx * dx + dy * dy < m2) { o.got = this.time; this.stat.shards++;
          this.light += this.flare ? (c.pal === 'serpens' ? 4 : 2) : 1; if (c.ray === 'eclipse') this.light++; this.sun = Math.min(this.sunMax, this.sun + .07); this.emit('shard'); }
      }
      for (const l of this.lifts) {
        const dx = l.x - this.x;
        if (l.k === 'wind') { if (Math.abs(dx) < 9 && !hold && this.y < l.y + 34) { this.vy += 85 * dt; if (!l.on) { l.on = 1; this.emit('lift', l); } } }
        else if (l.k === 'vent') { if (!l.on && Math.abs(dx) < 3 && this.y - l.y < 5) { l.on = 1; this.vy += 17; this.y += .3; this.ground = false; this.emit('lift', l); } }
        else if (!l.on && Math.hypot(dx, l.y - this.y) < 6) { l.on = 1; const v = Math.hypot(this.vx, this.vy), k = (v + 15) / v; this.vx *= k; this.vy *= k; this.emit('lift', l); }
      }
      for (const b of this.beasts) if (!b.met && Math.hypot(b.x - this.x, (b.y - this.y) * .85) < 13.5) {
        b.met = this.time; this.stat.beasts++; this.light += 60; this.sun = Math.min(this.sunMax, this.sun + 12); this.emit('beast', { zone: b.zone, b }); }
      if (!this.rail) for (const d of this.doors) if (!d.on && Math.hypot(d.x - this.x, d.y - this.y) < 8.5) {
        d.on = 1; const y = this.y - T.h(this.x); this.x = Math.floor(this.x) + 500; this.t.grow(this.x + 520); this.y = T.h(this.x) + Math.max(8, y); this.emit('door'); break; }

      if (!this.rail && this.carry <= 0) for (const d of this.gates) if (!d.on && Math.abs(d.x - this.x) < 2.5 && Math.abs(d.y - this.y - .5) < (d.k === 'gate' ? 8 : 7.5)) {
        d.on = 1; if (d.k === 'gate') { this.sun = Math.min(this.sunMax, this.sun + 2.6); this.light += 2; const v = Math.hypot(this.vx, this.vy), k = (v + 6) / v; this.vx *= k; this.vy *= k; this.emit('gate', d); continue; }
        const y = this.y - T.h(this.x), j = d.k === 'white' ? 170 : -130; for (const e of this.gates) if (e.x === d.x) e.on = 1; this.x = Math.max(zoneAt(this.x) * ZLEN + 5, this.x + j); T.grow(this.x + 520); this.y = T.h(this.x) + Math.max(6, y); this.ground = false; this.apex = 0; this.populate(); this.emit(d.k); break; }

      const nz = zoneAt(this.x);
      if (nz > this.zone) { this.zone = nz; this.shield = 1; this.sun = Math.min(this.sunMax, this.sun + (this.w ? Math.max(6, 13 - nz * 1.5) : Math.max(7, 19 - this.map * 2 - nz * 1.5))); this.emit('zone', { i: nz }); }

      let drain = this.w ? this.w.dr + Math.min(2.8, .1 * nz) : this.map ? 1.04 + Math.min(2.8, .145 * nz) : 1 + Math.min(2.6, .13 * nz); if (this.flare) drain *= .5; if (this.carry > 0 || this.rail) drain = z.sp === 'rings' ? drain * .55 : 0; drain += this.leak || 0;
      if (c.ray === 'eclipse') drain *= 1.25;
      this.sun -= drain * rdt;
      if (this.sun <= 0) {
        if (this.saved) { this.saved = false; this.sun = this.sunMax * .5; this.emit('sunrise'); }
        else { this.sun = 0; this.over = true; this.emit('over'); }
      }
      this.populate();
    }
    land(q, s, n) {
      const long = this.air > .5;
      if (long && q < this.pq() && s < -.06) {
        this.combo++; this.stat.perfect++; this.stat.bestCombo = Math.max(this.stat.bestCombo, this.combo);
        const v = Math.min(92, this.sp0 + 2.5 + Math.min(this.combo, 6) * .6); this.vx = v / n; this.vy = v * s / n;   // 부딪힌 만큼의 속도도 돌려준다
        this.sun = Math.min(this.sunMax, this.sun + (this.cfg.ray === 'ember' ? 2 : .8));
        this.light += Math.min(this.combo, 8) + (this.cfg.ray === 'luna' ? 5 : 0);
        this.emit('perfect', { n: this.combo });
        if (!this.flare && this.combo >= this.flareAt) { this.flare = true; this.stat.flares++; this.emit('flare'); }
      } else if (long && q > .46) {
        if (this.cfg.ray === 'wraith' && this.shield) { this.shield = 0; this.emit('shield'); return; }
        if (this.cfg.pal === 'oculus' && this.time > this.nextEye && this.combo) { this.nextEye = this.time + 10; this.emit('shield'); return; }
        if (this.flare) this.emit('flareoff');
        this.combo = 0; this.flare = false; this.emit('bad', { q });
      } else if (long) { if (s < 0) this.sun = Math.min(this.sunMax, this.sun + .25); this.emit('land', { q, good: s < 0 }); }
    }
    // 지금 이대로 떨어지면 어디에 어떻게 닿는가
    predict(hold) {
      const T = this.t, g = (hold ? this.gp : this.g0) * zoneDef(this.zone, this.map).g * this.gk, dt = 1 / 40, push = this.sp === 'push' && !hold; let x = this.x, y = this.y, vx = this.vx, vy = this.vy;
      for (let i = 0; i < 180; i++) {
        vy -= g * dt; if (push) { const q = y - T.h(x); if (q < 7) vy += 80 * (1 - q / 7) * dt; } x += vx * dt; y += vy * dt;
        if (y <= T.h(x)) { const s = T.d(x), n = Math.hypot(1, s); return { x, q: Math.max(0, -(-s * vx + vy) / n) / Math.hypot(vx, vy), s, t: i * dt }; }
      }
      return null;
    }
  }
  const api = { ZONES, MAPS, ZLEN, Terrain, Run, zoneAt, zoneDef, rng };
  if (typeof module !== 'undefined') module.exports = api; else root.SIM = api;
})(this);
