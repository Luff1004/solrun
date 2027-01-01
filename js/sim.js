// 물리와 규칙만 담은 파일. 화면이 없어도 돌아간다 (tools/bot.js 가 그대로 불러 쓴다).
(function (root) {
  const W = typeof module !== 'undefined' ? require('./worlds.js') : root.WORLDS, AC = typeof module !== 'undefined' ? require('./acts.js') : root.ACTS, AR = typeof module !== 'undefined' ? require('./arena.js') : root.ARENA;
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
  const TRAPS = [['thorn', 1], ['twin', 3], ['fire', 2], ['ball', 5], ['bolt', 6], ['orbit', 8], ['hunt', 11]];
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
  AR.maps.forEach(w => { MAPS.push({ off: ZONES.length, n: w.zones.length, w }); w.zones.forEach(z => ZONES.push(z)); });   // 16번부터는 둘이서 달리는 맵
  const zoneDef = (i, m) => ZONES[MAPS[m].off + i % MAPS[m].n];
  // 특별한 구간이 놓이는 자리. 어느 길이든 한 판에 한 번, 둘째 구역에서만. 나머지는 모두 활강이다
  function span(x, m) { return m > 1 && !api.plain && x >= ZLEN && x < 2 * ZLEN ? { x0: ZLEN + 20, x1: ZLEN + 1260, lv: 0 } : null; }
  const near = (x, m, a, b) => { for (const q of [x - b, x, x + a]) { const s = span(q, m); if (s && x > s.x0 - a && x < s.x1 + b) return true; } return false; };   // 앞으로 a, 뒤로 b 만큼 여유를 둔 자리

  const coast = d => d > 40 ? Math.min(1, (d - 40) / 38) : 0;   // 40도를 넘으면 점점 롤러코스터가 된다. 78도에서 1
  class Terrain {
    constructor(seed, map, deg) {   // deg: 비탈에서 가장 가파른 곳의 각도. 둘이서 달릴 때만 정한다
      this.map = map || 0; this.tan = deg === undefined ? 0 : Math.max(.002, Math.tan(deg * Math.PI / 180)); const S = coast(deg); this.top = 26 + 74 * S; this.long = 1 + .35 * S; this.r = rng(seed);
      this.p = [{ x: -400, y: 0 }, { x: -34 - 30 * S, y: 0 }, { x: 0, y: this.tan ? Math.min(15 + 85 * S, this.tan * 21) : 15 }];   // 꼭대기에서 출발
      this.up = false; this.f1 = seed % 97; this.f2 = seed % 61;
      this.hint = 0;
    }
    grow(x) {
      while (this.p[this.p.length - 1].x < x + 10) {
        const q = this.p[this.p.length - 1], z = zoneDef(zoneAt(q.x), this.map), r = this.r;
        if (near(q.x, this.map, 70, 0)) { const e = span(q.x + 70, this.map) || span(q.x, this.map); this.p.push({ x: q.x < e.x0 - 5 ? e.x0 : Math.min(q.x + 60, Math.max(q.x + 20, e.x1)), y: 0 }); this.up = true; continue; }
        let half = (z.L[0] + (z.L[1] - z.L[0]) * r()) / 2 * (this.tan ? this.long : 1); const amp = z.A[0] + (z.A[1] - z.A[0]) * r();
        if (this.tan) {   // 가파를수록 높고 길게. 그래도 각도가 모자라면 가운데를 더 세운다
          if (!this.up) half = Math.max(half, Math.min(70, q.y * Math.PI / 2 / this.tan));
          const y = this.up ? q.y + Math.min(this.tan * half * 2 / Math.PI, this.top) * (.82 + .18 * r()) : 0, n = Math.abs(y - q.y) * Math.PI / 2 / half;
          this.p.push({ x: q.x + half, y, k: Math.max(1, (this.tan / n - .4) / .6) }); this.up = !this.up; continue; }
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
      return sm(40, 300, x) * k * this.calm(x) * (24 * Math.sin(x / 66 + this.f1) * (.62 + .38 * Math.sin(x / 390 + this.f2)) + 20 * Math.sin(x / 150 + this.f2));
    }
    calm(x) { if (this.map < 2) return 1; const i = zoneAt(x); let k = 1; for (const q of [i * ZLEN + 600, i * ZLEN + 1310]) { const s = span(q, this.map); if (s) k = Math.min(k, 1 - sm(s.x0 - 160, s.x0 - 10, x) * (1 - sm(s.x1 + 10, s.x1 + 160, x))); } const b = span(i * ZLEN - 60, this.map) || span(i * ZLEN - 120, this.map); if (b) k = Math.min(k, sm(b.x1 + 10, b.x1 + 160, x)); return k; }   // 특별한 구간에서는 길이 곧다
    c1(x) { return (this.c(x + 1) - this.c(x - 1)) / 2; }
    bank(x) { const b = (this.c(x + 5) - 2 * this.c(x) + this.c(x - 5)) / 25 * 215; return .98 * Math.tanh(b / .98); }   // + 면 오른쪽으로 눕는다
    h(x) { const i = this.seg(x), a = this.p[i], b = this.p[i + 1], t = Math.max(0, (x - a.x) / (b.x - a.x));
      if (b.k > 1) { const u = Math.max(0, Math.min(1, .5 + (t - .5) * b.k)); return a.y + (b.y - a.y) * (.4 * (1 - Math.cos(Math.PI * t)) + .6 * (1 - Math.cos(Math.PI * u))) / 2; }
      return a.y + (b.y - a.y) * (1 - Math.cos(Math.PI * t)) / 2; }
    d(x) { const i = this.seg(x), a = this.p[i], b = this.p[i + 1], w = b.x - a.x, t = Math.max(0, (x - a.x) / w);
      if (b.k > 1) { const u = Math.max(0, Math.min(1, .5 + (t - .5) * b.k)); return (b.y - a.y) * Math.PI * (.4 * Math.sin(Math.PI * t) + .6 * b.k * Math.sin(Math.PI * u)) / 2 / w; }
      return (b.y - a.y) * Math.PI * Math.sin(Math.PI * t) / 2 / w; }
  }

  // cfg: wing, weight, sun, magnet (0~8), ray(id), pal(짐승 id), known(만난 짐승 목록)
  class Run {
    constructor(seed, cfg) {
      this.cfg = cfg = Object.assign({ wing: 0, weight: 0, sun: 0, magnet: 0, ray: 'sol', pal: '', known: [], map: 0 }, cfg);
      this.map = cfg.map || 0; this.w = MAPS[this.map].w; const rk = this.rk = cfg.k || (W.find(w => w.ray.id === cfg.ray) || { ray: { k: {} } }).ray.k;
      this.thorns = []; this.act = null; this.guard = cfg.ray === 'koi' ? 3 : rk.guard || 0; this.t = new Terrain(seed, this.map, cfg.deg); this.flat = cfg.deg < 20 ? 1 - cfg.deg / 20 : 0; this.fast = coast(cfg.deg); this.heavy = 1 + .9 * this.fast; this.wall = cfg.deg > 40 ? Math.min(1, (cfg.deg - 40) / 15) : 0; this.landT = -9; this.r = rng(seed ^ 0x51ab);
      // flat: 평지에 가까울수록 1. 비탈 대신 깡충 뛰며 달린다. wall: 가파를수록 1. 벽을 타고 오른다
      this.x = 0; this.y = this.t.h(0); this.vx = 27; this.vy = 0; this.time = 0;
      this.ground = true; this.air = 0; this.apex = 0; this.seed = seed;
      this.sunMax = 36 + cfg.sun * 1.5 + (rk.sun || 0); this.sun = this.sunMax;
      this.combo = 0; this.flare = false; this.light = 0; this.zone = 0;
      this.stat = { perfect: 0, bestCombo: 0, flares: 0, height: 0, shards: 0, pops: 0, rails: 0, top: 0, beasts: 0, leaps: 0, ouch: 0, dodges: 0, acts: 0 };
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
      const T = this.t, r = () => this.r(), duel = this.cfg.duel;   // 둘이 달릴 때는 속도가 달라도 같은 자리에 같은 것이 놓이게 자리마다 주사위를 새로 잡는다
      T.grow(this.x + 520);
      for (; this.made < T.p.length - 3 && T.p[this.made + 1].x < this.x + 520; this.made++) {   // 여기서 T.h를 부르면 땅이 더 자라므로, 거리로도 막아야 끝없이 불어나지 않는다
        const a = T.p[this.made], b = T.p[this.made + 1]; if (duel) this.r = rng(this.seed + this.made * 9973);
        if (a.x < 40 || this.map > 1 && (near(a.x, this.map, 60, 30) || near(b.x, this.map, 60, 30))) continue;
        const w = b.x - a.x, down = b.y < a.y, zi = zoneAt(a.x), z = zoneDef(zi, this.map);
        if (this.map && !down && a.x > 240 && r() < (duel ? [0, .55, .95][this.cfg.obs] : this.w ? Math.min(.88, this.w.th + zi * .05) : Math.min(.8, .42 + zi * .07)) && !this.rails.some(o => b.x > o.x0 - 14 && b.x < o.x1 + 20)) { if (!this.lastTh || b.x - this.lastTh > (duel ? [0, 200, 90][this.cfg.obs] : 175) - Math.min(duel ? 0 : 75, zi * 14 + (this.w ? 6 + this.map * 2.6 : 0))) { this.lastTh = b.x; this.trap(b, zi, a); } }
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
        const k = ++this.zmade; if (duel) this.r = rng(this.seed ^ k * 7919 + 77); const bz = (this.w ? k + this.map : k) % 6, id = ZONES[bz].id, cr = this.crest(k * ZLEN + ZLEN * (.45 + .25 * r()));
        const met = this.cfg.known.includes(id);
        if (!(this.map > 1 && near(cr.x + 14, this.map, 120, 60)) && !duel && r() < (met ? .4 : .85)) this.beasts.push({ zone: bz, x: cr.x + 14, y: cr.y + 13.5 + 3.5 * r() });
        this.addRail(k * ZLEN + (k ? 180 + 160 * r() : 330)); if (k > 1) this.addRail(k * ZLEN + 860 + 160 * r());
        if (this.cfg.pal === 'door') { const c = this.crest(k * ZLEN + 330 + 200 * r()); if (!(this.map > 1 && near(c.x, this.map, 30, 30))) this.doors.push({ x: c.x + 10, y: c.y + 9 }); }
      }
      const back = this.x - 60, keep = o => o.x > back;
      if (this.items.length && this.items[0].x < back - 60) this.items = this.items.filter(keep);
      this.lifts = this.lifts.filter(keep); this.beasts = this.beasts.filter(o => o.x > this.x - 160); this.doors = this.doors.filter(keep); this.thorns = this.thorns.filter(keep); this.rails = this.rails.filter(o => o.x1 > this.x - 90);
    }
    // 비틀림 레일: 꼭대기에서 올라타 축을 감아 돈다
    addRail(x) {
      if (this.fast > .3) return;   // 길 자체가 롤러코스터라 건너뛰는 레일은 두지 않는다
      const T = this.t, a = this.crest(x), turns = zoneAt(x) > 1 && this.r() < .6 ? 2 : 1, len = turns > 1 ? 280 : 190, x0 = a.x, x1 = x0 + len; if (this.map > 1) for (let q = x0 - 30; q < x1 + 90; q += 30) if (near(q, this.map, 0, 20)) return; T.grow(x1 + 200);
      const o = { x0, x1, y0: a.y, y1: T.h(x1) + 17, lift: 14, turn: (this.r() < .5 ? -1 : 1) * turns };
      for (let n = 0; n < 20; n++) { let ok = true; for (let t = .2; t < 1; t += .04) if (this.railY(o, x0 + len * t) - T.h(x0 + len * t) < 17) ok = false; if (ok) break; o.lift += 2.5; }
      this.rails.push(o); this.thorns = this.thorns.filter(q => q.x < x0 - 14 || q.x > x1 + 20); this.lifts = this.lifts.filter(l => l.x < x0 - 12 || l.x > x1); this.items = this.items.filter(q => q.x < x0 || q.x > x1 + 5);
      for (let i = 0; i < 14 * turns; i++) { const q = x0 + len * (.12 + i * .81 / 14 / turns); this.items.push({ x: q, rail: o }); }
    }
    railY(o, x) { const t = (x - o.x0) / (o.x1 - o.x0); return o.y0 + (o.y1 - o.y0) * sm(0, 1, t) + o.lift * Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, t)), .75)); }
    railA(o, x) { return o.turn * 2 * Math.PI * sm(.1, .92, (x - o.x0) / (o.x1 - o.x0)); }
    railR(o, x) { const t = (x - o.x0) / (o.x1 - o.x0); return 6.5 * sm(0, .16, t) * sm(1, .9, t); }
    pq() { return .31 - Math.min(.1, this.zone * .013) - (this.w ? this.w.pq : this.map * .035); }      // 완벽한 착지로 치는 폭. 멀리 갈수록 좁다
    crest(x) { this.t.grow(x + 400); const p = this.t.p; let i = p.findIndex(q => q.x > x); if (p[i].y < p[i + 1].y) i++; return p[i]; }

    // 꼭대기의 장애물. 멀리 있는 길일수록 새로운 것이 섞이고 수도 는다
    //  thorn 가시, twin 겹가시, fire 불기둥(더 높이 뛰기), ball 굴러오는 바위, bolt 높이 날면 맞는 번개, orbit 맴도는 결정, hunt 높이를 따라오는 눈
    trap(b, zi, a) {
      const r = this.r, m = this.map, T = this.t, base = { x: b.x + 4, w: 3.6 + Math.min(1.8, zi * .3), s: r() };
      if (m < 2) { this.thorns.push(base); return; } const top = this.cfg.obs === 1 ? 5 : m;   // 둘이서 달릴 때 '보통'이면 쉬운 것 넷만
      const ks = TRAPS.filter(t => top >= t[1]), fresh = ks.filter(t => m - t[1] < 2), u = r(), k = u < .34 && fresh.length ? fresh[Math.floor(r() * fresh.length)][0] : ks[Math.floor(r() * ks.length)][0];
      const o = k === 'thorn' ? base : Object.assign(base, { k });
      if (k === 'fire') Object.assign(o, { w: 2.2, h: 4.2 }); else if (k === 'ball') Object.assign(o, { w: 2.4, h: 3.4 });
      else if (k === 'bolt') Object.assign(o, { x: b.x + 26, w: 2, over: 12 }); else if (k === 'orbit') Object.assign(o, { x: b.x + 24, w: 7, y: b.y + 7 }); else if (k === 'hunt') Object.assign(o, { x: b.x + 30, w: 2.6, y: b.y + 8 });
      this.thorns.push(o); if (k === 'twin') this.thorns.push({ x: b.x + 17, w: 3, s: r(), k: 'twin' });
      if (m > 4 && zi && r() < Math.min(.5, .12 + m * .025)) this.thorns.push({ x: b.x + 4, w: 3, s: r() });   // 겹치기
    }
    touch(o) {
      const y = this.y, g = y - this.t.h(this.x);
      if (o.k === 'bolt') return g > o.over;
      if (o.k === 'orbit') return [0, Math.PI].some(q => Math.hypot(o.x + Math.cos(this.time * 2.4 + o.s * 6 + q) * 5.2 - this.x, o.y + Math.sin(this.time * 2.4 + o.s * 6 + q) * 5.2 - y - .6) < 2.3);
      if (o.k === 'hunt') return Math.abs(o.y - y - .6) < 2.6;
      return g < (o.h || .7);
    }
    step(dt, hold) {
      if (this.over) return;
      const T = this.t, c = this.cfg, zi = zoneAt(this.x), z = zoneDef(zi, this.map);
      this.time += dt;
      if (!this.act && this.map > 1 && !this.rail && this.carry <= 0) { const s = span(this.x, this.map); if (s && this.x >= s.x0 && this.x < s.x1 - 120) { this.combo = 0; this.flare = false; this.act = new AC.Act(this, this.w.act, s.lv, this.x, s.x1); this.ground = false; this.air = 0; this.vy = 0; this.emit('actstart', { id: this.w.act, lv: s.lv }); } }
      if (this.act) { const A = this.act; A.step(dt, hold); this.y = T.h(this.x) + 1; this.held = 0;
        if (this.x >= A.x1) { this.act = null; this.stat.acts++; this.ground = false; this.air = .3; this.apex = 0; this.y = T.h(this.x) + 6; this.vx = 50; this.vy = 7; if (!A.hits) { this.light += 25; this.sun = Math.min(this.sunMax, this.sun + 4); } this.emit('actend', { clean: !A.hits, id: A.id }); }
        this.drain(dt, z); this.populate(); return; }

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
          if (this.flat && this.ground) { const q = Math.max(0, 1 - (this.time - this.landT) / .3); this.vy += 11 * this.flat; this.vx += 6 * q * this.flat; this.y += .15; if (q > .55) this.emit('pop', { q }); }   // 내려앉자마자 다시 뛰면 빨라진다
          this.held = 0;
        }
        const g = (hold ? this.gp : this.g0) * z.g * (hold && this.ground ? 1 : this.heavy);
        this.vy -= g * dt;
        const v = Math.hypot(this.vx, this.vy);
        const cd = (this.ground ? .0030 * (z.slick || 1) : .0012) * (this.flare ? .6 : 1) * (1 - .6 * this.fast);
        const f = 1 - Math.min(.2, (cd * v + (this.ground ? .012 : 0)) * dt);
        this.vx *= f; this.vy *= f;
        if (this.vx < 15 + 21 * this.flat) this.vx += 34 * dt;
        this.x += this.vx * dt; this.y += this.vy * dt;
        const h = T.h(this.x); if (this.fast && hold && this.ground && this.y > h) { const s = T.d(this.x), n = Math.hypot(1, s), v = Math.hypot(this.vx, this.vy); this.y = h; this.vx = v / n; this.vy = v * s / n; }   // 누르고 있으면 레일처럼 길에 붙는다
        const gap = this.y - h;
        if (gap <= 0) {
          const s = T.d(this.x), n = Math.hypot(1, s), nx = -s / n, ny = 1 / n, vn = this.vx * nx + this.vy * ny, sp = Math.hypot(this.vx, this.vy);
          this.y = h; if (!this.ground && this.air > .22) this.landT = this.time;
          this.sp0 = sp; if (vn < 0) { this.vx -= vn * nx; this.vy -= vn * ny; }
          if (this.wall) { const v = Math.hypot(this.vx, this.vy), w = Math.max(v, sp * this.wall * (this.ground ? 1 : .6), s > 0 ? Math.min(v + 260 * dt, 46 * this.wall + 22 * this.fast) : 0); this.vx = w / n; this.vy = w * s / n; }   // 절벽은 벽을 타고 오른다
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
        if (o.k === 'hunt' && o.x - this.x < 120 && o.x - this.x > 16) o.y += (this.y + .6 - o.y) * Math.min(1, dt * 1.5);
        if (this.x > o.x + o.w) { o.hit = 2; if (!this.rail && this.carry <= 0) { this.stat.leaps++; this.light += 2; this.sun = Math.min(this.sunMax, this.sun + .5); this.emit('leap'); } }
        else if (this.x > o.x - o.w && !this.rail && this.carry <= 0 && this.touch(o)) { o.hit = 1;
          if (this.guard > 0) { this.guard--; this.vy = Math.max(this.vy, 9); this.y += .2; this.ground = false; this.emit('shield'); }
          else { this.stat.ouch++; this.vx *= .74; this.vy = o.y || o.over ? -4 : 8; this.y += .2; this.ground = false; this.air = 0; this.sun -= 2.5; this.combo = 0; if (this.flare) this.emit('flareoff'); this.flare = false; this.emit('thorn'); } } }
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

      const nz = zoneAt(this.x);
      if (nz > this.zone) { this.zone = nz; this.shield = 1; this.sun = Math.min(this.sunMax, this.sun + (this.w ? Math.max(6, 13 - nz * 1.5) : Math.max(7, 19 - this.map * 2 - nz * 1.5))); this.emit('zone', { i: nz }); }

      this.drain(dt, z); this.populate();
    }
    drain(dt) {
      const c = this.cfg, nz = this.zone; let k = this.w ? this.w.dr + Math.min(2.8, .1 * nz) : this.map ? 1.04 + Math.min(2.8, .145 * nz) : 1 + Math.min(2.6, .13 * nz);
      if (this.flare) k *= .5; if (this.carry > 0 || this.rail) k = 0; if (this.act) k = k * .5 + .3; if (c.ray === 'eclipse') k *= 1.25;
      this.sun -= k * dt;
      if (this.sun <= 0) {
        if (this.saved) { this.saved = false; this.sun = this.sunMax * .5; this.emit('sunrise'); }
        else { this.sun = 0; this.over = true; this.emit('over'); }
      }
    }
    land(q, s, n) {
      const long = this.air > .5;
      if (long && q < this.pq() && s < -.06) {
        this.combo++; this.stat.perfect++; this.stat.bestCombo = Math.max(this.stat.bestCombo, this.combo);
        const v = Math.min(92 + 30 * this.fast, this.sp0 + 2.5 + Math.min(this.combo, 6) * .6); this.vx = v / n; this.vy = v * s / n;   // 부딪힌 만큼의 속도도 돌려준다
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
      const T = this.t, g = (hold ? this.gp : this.g0) * zoneDef(this.zone, this.map).g * this.heavy, dt = 1 / 40; let x = this.x, y = this.y, vx = this.vx, vy = this.vy;
      for (let i = 0; i < 180; i++) {
        vy -= g * dt; x += vx * dt; y += vy * dt;
        if (y <= T.h(x)) { const s = T.d(x), n = Math.hypot(1, s); return { x, q: Math.max(0, -(-s * vx + vy) / n) / Math.hypot(vx, vy), s, t: i * dt }; }
      }
      return null;
    }
  }
  const api = { ZONES, MAPS, ZLEN, Terrain, Run, zoneAt, zoneDef, rng, span, TRAPS, plain: false };   // plain: 특별한 구간 없이 활강만
  if (typeof module !== 'undefined') module.exports = api; else root.SIM = api;
})(this);
