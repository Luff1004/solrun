// 길마다 하나씩 있는 특별한 구간. 활강이 아니라 저마다 다른 놀이다 (버튼은 여전히 하나).
// 여기는 규칙만 있고, 시점과 그림은 stage.js 에 있다.
(function (root) {
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const ad = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };   // 각도 차이
  const sg = r => r() < .5 ? -1 : 1;

  // o.at = 가오리와 만나는 거리, o.w = 그 앞뒤 폭. touch 가 참이면 부딪힌 것
  class Act {
    constructor(R, id, lv, x0, x1) {
      Object.assign(this, { R, id, lv, x0, x1, d: DEFS[id], r: R.r, t: 0, obs: [], inv: 1.2, hits: 0, n: 0, streak: 0, prev: false, next: R.x + 125, v: DEFS[id].v, meter: -1, l: 0, y: 0, last: null });
      this.f1 = R.r() * 9; this.f2 = R.r() * 9; if (this.d.init) this.d.init(this, R);
      while (!this.d.own && this.next < R.x + 300) this.spawn();
    }
    get p() { return cl((this.R.x - this.x0) / (this.x1 - this.x0), 0, 1); }
    add(o) { o.s = this.r(); o.w = o.w || 1; this.obs.push(o); this.last = o; return o; }
    spawn() { const p = cl((this.next - this.x0) / (this.x1 - this.x0), 0, 1), q = cl(p * .75 + this.lv * .35, 0, 1.1); this.next += (this.next > this.x1 - 50 ? 999 : this.d.spawn(this, q, this.next)); }
    hit(o, d = 3) {
      if (this.inv > 0) return false; const R = this.R; if (o) o.hit = 1; this.streak = 0;
      if (R.guard > 0) { R.guard--; this.inv = .7; R.emit('shield'); return true; }
      this.hits++; this.inv = 1; R.sun -= d * .85 * (this.mul || 1); R.stat.ouch++; R.combo = 0; R.flare = false; R.emit('ahit', { o }); return true;
    }
    ok(o, sun = .45) { if (o) o.done = 1; this.n++; this.streak++; const R = this.R; R.stat.dodges++; R.light += 1 + Math.min(4, this.streak >> 2); R.sun = Math.min(R.sunMax, R.sun + sun); R.emit('apass', { n: this.streak, o }); }
    step(dt, hold) {
      const R = this.R, d = this.d, pr = hold && !this.prev, rl = !hold && this.prev; this.t += dt; this.inv -= dt;
      d.step(this, R, dt, hold, pr, rl); this.prev = hold; if (!d.own) R.x += this.v * dt; R.vx = this.v; R.vy = 0;
      if (!d.own) {
        for (const o of this.obs) if (!o.done) { if (R.x > o.at + o.w) { if (d.pass) d.pass(this, o, R); else this.ok(o); o.done = 1; } else if (R.x > o.at - o.w && d.touch(this, o, R) && (this.hit(o, o.dmg) || this.inv > 0)) { o.done = 1; if (d.after) d.after(this, o); } }
        while (this.next < R.x + 300) this.spawn();
      }
      if (this.obs.length && this.obs[0].at < R.x - 90) this.obs.shift();
    }
    ahead() { const x = this.R.x; return this.obs.find(o => !o.done && o.at + o.w > x); }
  }

  const DEFS = {
    /* 수성: 불의 파도가 오면 땅속으로 숨는다 */
    burrow: { ko: '불의 파도가 오면 눌러서 땅속으로', v: 46,
      init(A) { A.dig = 0; A.air = 1; A.gasp = 0; A.meter = 1; },
      step(A, R, dt, hold) { A.v = 46 + 9 * A.p + A.lv * 4; A.gasp -= dt; const u = hold && A.gasp <= 0; A.dig = cl(A.dig + (u ? 7 : -7) * dt, 0, 1); A.air = cl(A.air + (u ? -dt / 1.7 : dt / .8), 0, 1); if (A.air <= 0) A.gasp = .55; A.meter = A.air; },
      touch: (A, o) => o.k === 'wave' ? A.dig < .55 : A.dig > .5,
      spawn(A, q, x) { const g = A.v * mix(1.02, .74, q), k = A.r() < .62 || A.same > 1 && A.last.k === 'root' ? 'wave' : 'root'; A.same = A.last && A.last.k === k ? (A.same || 1) + 1 : 1;
        if (q > .5 && A.r() < .3) { A.add({ k: 'wave', at: x, w: 1.6 }); A.add({ k: 'root', at: x + A.v * .46, w: 2 }); A.add({ k: 'wave', at: x + A.v * .92, w: 1.6 }); return A.v * .92 + g; }
        A.add({ k, at: x, w: k === 'wave' ? 1.6 : 3.2 }); return g; },
      bot(A, R, e) { const o = A.ahead(); return !!o && o.k === 'wave' && o.at - R.x < A.v * (.27 + e) && A.air > .05; } },

    /* 금성: 산성 구름과 산성 바다 사이를 난다 */
    cave: { ko: '누르면 오르고 떼면 내려간다', v: 36,
      c: (A, x) => (6 * Math.sin(x / 43 + A.f1) + 3 * Math.sin(x / 21 + A.f2)) * cl((x - A.x0) / 70, 0, 1),
      g: (A, x) => mix(10.5, 7.2, cl((x - A.x0) / (A.x1 - A.x0), 0, 1)) - A.lv * .7 + 9 * cl(1 - (x - A.x0) / 60, 0, 1),
      init(A, R) { A.vy = 4; A.y = 0; },
      step(A, R, dt, hold) { A.v = 36 + 9 * A.p + A.lv * 3; A.vy = cl(A.vy + (hold ? 50 : -44) * dt, -20, 20); A.y += A.vy * dt; const c = this.c(A, R.x), g = this.g(A, R.x) - 1, d = A.y - c; if (Math.abs(d) > g) { A.y = c + Math.sign(d) * g; A.vy = -Math.sign(d) * 11; A.hit(null, 2.6); } },
      touch: (A, o) => { const y = o.y + Math.sin(A.t * 1.7 + o.s * 9) * (o.k === 'bub' ? 1.2 : 0); return o.k === 'bub' ? Math.abs(A.y - y) < 2.5 : o.up ? A.y > o.y - .8 : A.y < o.y + .8; },
      spawn(A, q, x) { const c = this.c(A, x), g = this.g(A, x); if (q > .3 && A.r() < .45) { const up = A.r() < .5; A.add({ k: 'col', at: x, w: 1.5, up, y: c + (up ? 1 : -1) * g * .08 }); } else A.add({ k: 'bub', at: x, w: 1.6, y: c + sg(A.r) * g * (.25 + .3 * A.r()) }); return A.v * mix(1.15, .85, q); },
      bot(A, R, e) { const o = A.ahead(), x = R.x + A.v * .2, c = this.c(A, x), g = this.g(A, x); let y = c; if (o && o.at - R.x < A.v * .75) y = o.k === 'bub' ? o.y + (o.y > c ? -1 : 1) * 5 : o.y + (o.up ? -1 : 1) * 3.4; return A.y + A.vy * (.2 + e * .6) < cl(y, c - g + 2.5, c + g - 2.5); } },

    /* 지구: 태풍의 벽을 타고 돈다 */
    tube: { ko: '누르면 오른쪽, 떼면 왼쪽으로 돈다', v: 46,
      init(A) { A.a = 0; A.w = 0; A.g = 0; },
      step(A, R, dt, hold) { A.v = 44 + 10 * A.p + A.lv * 4; A.w += ((hold ? 2.9 : -2.9) - A.w) * Math.min(1, dt * 10); A.a += A.w * dt; },
      ang: (A, o, x) => o.g + (o.sp || 0) * (o.at - x) / A.v,
      touch: (A, o) => { const d = Math.abs(ad(A.a, o.g)); return o.k === 'gate' ? d > o.h : d < o.h; },
      spawn(A, q, x) { if (q > .22 && A.r() < .35) { A.add({ k: 'junk', at: x, w: 1.3, g: A.g + sg(A.r) * .3, h: .5 }); return A.v * mix(.85, .66, q); }
        A.g += sg(A.r) * (.5 + 1.3 * A.r()); A.add({ k: 'gate', at: x, w: .8, g: A.g, h: mix(1.15, .7, q), sp: q > .6 && A.r() < .6 ? sg(A.r) * 1.3 : 0 }); return A.v * mix(1.4, 1.0, q); },
      bot(A, R, e) { const o = A.ahead(); if (!o) return ad(A.a, 0) < 0; let g = o.g; if (o.k === 'junk') { const s = ad(A.a, o.g); g = o.g + (s > 0 ? 1 : -1) * 1.05; } return ad(A.a + A.w * (.1 + e), g) < 0; } },

    /* 화성: 모래벌레를 피해 달린다 */
    jump: { ko: '누르면 뛴다. 벌레 밑으로는 뛰지 말 것', v: 43,
      init(A) { A.y = 0; A.vy = 0; A.buf = 0; A.gr = true; },
      step(A, R, dt, hold, pr) { A.v = 43 + 9 * A.p + A.lv * 4; A.buf = pr ? .14 : A.buf - dt; if (A.gr && A.buf > 0) { A.vy = 20; A.gr = false; A.buf = 0; R.emit('ajump'); } if (!A.gr) { A.vy -= (hold && A.vy > 0 ? 38 : 70) * dt; A.y += A.vy * dt; if (A.y <= 0) { A.y = 0; A.vy = 0; A.gr = true; R.emit('aland'); } } },
      touch: (A, o) => o.k === 'worm' ? A.y > 2.2 : o.k === 'pit' ? A.y < .35 : A.y < 2.1,
      spawn(A, q, x) { const u = A.r(), k = q > .18 && u < .32 ? 'worm' : u < .62 ? 'rock' : q > .55 && u > .84 ? 'ball' : 'pit'; A.add({ k, at: x, w: k === 'pit' ? mix(5, 8.5, q) : k === 'worm' ? 2.4 : 1.4 }); return A.v * mix(1.25, .93, q) + (k === 'pit' ? 6 : 0); },
      bot(A, R, e) { const o = A.ahead(); if (!o || o.k === 'worm') return false; const d = o.at - o.w - R.x; return A.gr ? d < A.v * (.19 + e) && d > 0 && !A.prev : o.k === 'pit'; } },

    /* 목성: 위아래가 뒤집힌다 */
    flip: { ko: '누를 때마다 위아래가 뒤집힌다', v: 46, H: 16,
      init(A) { A.y = 0; A.vy = 0; A.dir = -1; },
      step(A, R, dt, hold, pr) { A.v = 45 + 9 * A.p + A.lv * 4; if (pr) { A.dir *= -1; R.emit('aflip'); } A.vy = cl(A.vy + A.dir * 130 * dt, -42, 42); A.y += A.vy * dt; if (A.y < 0) { A.y = 0; A.vy = 0; } if (A.y > 16) { A.y = 16; A.vy = 0; } },
      touch: (A, o) => o.k === 'mid' ? Math.abs(A.y - 8) < 4.2 : o.up ? A.y > 8 : A.y < 8,
      spawn(A, q, x) { if (q > .3 && A.r() < .26) { A.add({ k: 'mid', at: x, w: 1.8 }); return A.v * mix(.9, .68, q); } const long = q > .5 && A.r() < .3; A.side = A.r() < .68 ? !A.side : A.side; A.add({ k: long ? 'coil' : 'bolt', at: x + (long ? 9 : 0), w: long ? 10 : 1.4, up: !!A.side }); return A.v * mix(1.02, .74, q) + (long ? 18 : 0); },
      bot(A, R, e) { const o = A.obs.find(o => !o.done && o.k !== 'mid' && o.at + o.w > R.x), m = A.obs.find(o => !o.done && o.k === 'mid' && o.at + o.w > R.x), tm = m ? (m.at - R.x) / A.v : 9; if (!o || A.prev) return false; const want = o.up ? -1 : 1, t = (o.at - o.w - R.x) / A.v; return A.dir !== want && t < .62 - e && !(tm > -.1 && tm < .42 && t > .42); } },

    /* 토성: 고리를 돌다가 방향을 바꾼다 */
    orbit: { ko: '누를 때마다 반대로 돈다. 표시된 자리를 피할 것', v: 46,
      init(A) { A.a = -1.57; A.w = 1.75; A.dir = 1; A.gem = []; },
      step(A, R, dt, hold, pr) { A.v = 46; const sp = 1.75 + .45 * A.p + A.lv * .2; if (pr) { A.dir *= -1; R.emit('aflip'); } A.w += (A.dir * sp - A.w) * Math.min(1, dt * 14); A.a += A.w * dt;
        if (A.gem.length < 2) A.gem.push({ a: A.a + Math.PI + (A.r() - .5) * 2.4, s: A.r() }); for (const g of A.gem) if (Math.abs(ad(A.a, g.a)) < .2) { g.got = 1; R.light += 4; R.stat.shards++; R.sun = Math.min(R.sunMax, R.sun + .5); R.emit('shard'); } A.gem = A.gem.filter(g => !g.got);
        for (const o of A.obs) if (o.g === undefined && o.at - R.x < A.v * o.lead) { o.g = A.a + A.dir * sp * o.lead * o.aim + o.j; R.emit('awarn'); } },
      touch: (A, o) => o.g !== undefined && Math.abs(ad(A.a, o.g)) < (o.k === 'big' ? .46 : .3),
      spawn(A, q, x) { const L = mix(1.35, 1.05, q), n = q > .35 && A.r() < .4 ? 2 : 1; for (let i = 0; i < n; i++) A.add({ k: q > .6 && A.r() < .25 ? 'big' : 'comet', at: x + i * 2, w: 1.2, lead: L, aim: i ? -.5 - .5 * A.r() : A.r() < .62 ? 1 : 0, j: (A.r() - .5) * .3 }); return A.v * mix(1.1, .72, q); },
      bot(A, R, e) { if (A.prev) return false; const sp = Math.abs(A.w), bad = d => A.obs.some(o => { if (o.done || o.g === undefined) return false; const t = (o.at - R.x) / A.v; return t > -.05 && Math.abs(ad(A.a + d * sp * t, o.g)) < .46 + (o.k === 'big' ? .16 : 0); }); return bad(A.dir) && !bad(-A.dir) && A.obs.some(o => o.g !== undefined && !o.done && (o.at - R.x) / A.v < .85 - e); } },

    /* 천왕성: 결정 틈으로 떨어진다 */
    fall: { ko: '누르면 오른쪽, 떼면 왼쪽으로 떨어진다', v: 38,
      c: (A, x) => (4.6 * Math.sin(x / 35 + A.f1) + 2.2 * Math.sin(x / 18 + A.f2)) * cl((x - A.x0) / 70, 0, 1),
      g: (A, x) => mix(7.6, 5.1, cl((x - A.x0) / (A.x1 - A.x0), 0, 1)) - A.lv * .4 + 5 * cl(1 - (x - A.x0) / 60, 0, 1),
      init(A) { A.vl = 0; },
      step(A, R, dt, hold) { A.v = 38 + 9 * A.p + A.lv * 3; A.vl += ((hold ? 19 : -19) - A.vl) * Math.min(1, dt * 15); A.l += A.vl * dt; const c = this.c(A, R.x), g = this.g(A, R.x) - 1.1, d = A.l - c; if (Math.abs(d) > g) { A.l = c + Math.sign(d) * (g - .3); A.vl = -Math.sign(d) * 19; A.hit(null, 2.4); } },
      touch: (A, o, R) => Math.hypot(A.l - DEFS.fall.ox(A, o), R.x - o.at) < 2.5,
      ox: (A, o) => o.l + (o.k === 'move' ? Math.sin(A.t * 2.1 + o.s * 9) * 2.4 : 0),
      spawn(A, q, x) { A.add({ k: q > .55 && A.r() < .4 ? 'move' : 'gem', at: x, w: 2.4, l: this.c(A, x) + sg(A.r) * this.g(A, x) * (.35 + .3 * A.r()) }); return A.v * mix(1.2, .8, q); },
      bot(A, R, e) { const o = A.ahead(), x = R.x + A.v * .16; let y = this.c(A, x); if (o && o.at - R.x < A.v * .55) { const ox = this.ox(A, o); y = ox + (ox > this.c(A, o.at) ? -1 : 1) * 3.9; } return A.l + A.vl * (.06 + e) < y; } },

    /* 해왕성: 모았다가 터뜨려 벽을 뚫는다 */
    sonic: { ko: '꾹 눌러 모으고, 벽 바로 앞에서 떼면 뚫는다', v: 58,
      init(A) { A.ch = 0; A.dash = 0; A.meter = 0; },
      step(A, R, dt, hold, pr, rl) { A.v = 56 + 10 * A.p + A.lv * 5 + (A.dash > 0 ? 26 : 0); A.dash -= dt; if (hold) { const c = A.ch; A.ch = Math.min(1, A.ch + dt / .4); if (c < 1 && A.ch >= 1) R.emit('afull'); } if (rl) { if (A.ch >= 1) { A.dash = .4; R.emit('adash'); } A.ch = 0; } A.meter = A.ch; },
      touch: (A, o) => o.k === 'red' ? A.dash > 0 : A.dash <= 0,
      pass(A, o, R) { if (o.k !== 'red') R.emit('asmash', { o }); A.ok(o, .55); },
      spawn(A, q, x) { const V = 56 + 10 * q; if (q > .28 && A.r() < .32) { A.add({ k: 'red', at: x, w: .6 }); return V * mix(1.1, .9, q); } A.add({ k: 'ice', at: x, w: .6 }); if (q > .55 && A.r() < .35) { A.add({ k: 'ice', at: x + V * .28, w: .6 }); return V * 1.45; } return V * mix(1.5, 1.12, q); },
      bot(A, R, e) { const o = A.ahead(); return !(o && o.k === 'ice' && o.at - R.x < A.v * (.19 + e * .6) && A.ch >= 1) && A.dash <= 0; } },

    /* 안드로메다: 별에 매달려 위로 오른다 */
    swing: { ko: '누르면 별에 매달리고, 떼면 날아간다', v: 46, own: 1, K: 2.3,
      init(A, R) { A.h = A.top = 0; A.vl = 0; A.vh = 36; A.on = null; A.stars = []; A.mines = []; A.sy = 20; A.sx = R.r() < .5 ? 1 : -1; },
      step(A, R, dt, hold, pr) {
        while (A.sy < A.top + 110) { const q = cl(A.sy * 2.3 / (A.x1 - A.x0), 0, 1); A.sx *= -1; A.stars.push({ l: A.sx * (3 + 5.5 * A.r()), h: A.sy, s: A.r(), dead: q > .35 && A.r() < .3 + A.lv * .2, n: 0 }); if (q > .2 - A.lv * .2 && A.r() < .55) A.mines.push({ l: A.sx * (10 + 2 * A.r()), h: A.sy + 9, s: A.r() }); A.sy += mix(16, 21, q); }
        if (pr || hold && !A.on && A.seek > 0) { let b = null, bd = 18.5; for (const s of A.stars) { if (s.out) continue; const d = Math.hypot(s.l - A.l, s.h - A.h), k = d - (s.h > A.h ? 5 : 0); if (s.h > A.h - 7 && k < bd) { bd = k; b = s; } }
          if (b) { const dl = A.l - b.l, dh = A.h - b.h; A.on = b; A.rad = Math.max(3, Math.hypot(dl, dh)); A.an = Math.atan2(dh, dl); A.sgn = dl * A.vh - dh * A.vl >= 0 ? 1 : -1; A.held = 0; R.emit('agrab'); A.seek = 0; } else A.seek = .4; } A.seek -= dt;
        if (A.on && !hold) { const s = A.on; s.n++; A.on = null; A.vh += 5; R.emit('afling'); if (s.h > (A.best || 0)) { A.best = s.h; A.ok(null, .9); } }
        if (A.on) { const s = A.on; A.held += dt; A.rad += (7 - A.rad) * Math.min(1, dt * 3.2); const w = A.sgn * 37 / A.rad; A.an += w * dt; A.l = s.l + Math.cos(A.an) * A.rad; A.h = s.h + Math.sin(A.an) * A.rad; A.vl = -Math.sin(A.an) * 37 * A.sgn; A.vh = Math.cos(A.an) * 37 * A.sgn; if (s.dead && A.held > 1.25) { s.out = 1; A.on = null; A.vh = 30; A.hit(null, 2.5); } }
        else { A.vh -= 30 * dt; A.l += A.vl * dt; A.h += A.vh * dt; }
        if (Math.abs(A.l) > 13) { A.l = Math.sign(A.l) * 13; A.vl *= -.9; if (A.on) { A.sgn *= -1; A.an = Math.atan2(A.h - A.on.h, A.l - A.on.l); } }
        for (const m of A.mines) if (!m.hit && Math.hypot(m.l - A.l, m.h - A.h) < 2.6 && A.hit(m, 2.6)) m.hit = 1;
        if (A.h > A.top) { R.x += (A.h - A.top) * 2.3; A.top = A.h; }
        if (A.h < A.top - 30) { A.on = null; A.hit(null, 4); A.h = A.top - 8; A.l = 0; A.vl = 0; A.vh = 42; }
        A.stars = A.stars.filter(s => s.h > A.top - 70); A.mines = A.mines.filter(s => s.h > A.top - 70); A.v = 46; },
      bot(A, R, e) { if (A.on) { const up = A.vh / 37, out = Math.abs(A.l + A.vl * .35) < 11; return !(up > .8 - e && out && A.held > .1); } return A.vh < 14 && A.stars.some(s => !s.out && s.h > A.h - 3 && Math.hypot(s.l - A.l, s.h - A.h) < 21); } },

    /* 블랙홀: 뒤에서 다 빨려 들어간다 */
    flee: { ko: '누르면 오른쪽, 떼면 왼쪽. 날아오는 것을 피할 것', v: 50,
      init(A) { A.gap = 1; A.taps = 0; A.l = 0; A.pull = null; A.meter = 1; },
      step(A, R, dt, hold, pr) { A.v = 50 + 8 * A.p + A.lv * 5; A.l += ((hold ? 1 : -1) - A.l) * Math.min(1, dt * 13); A.gap = cl(A.gap - dt * (.012 + .012 * A.lv), 0, 1); A.pull = A.obs.find(o => o.k === 'pull' && !o.done && R.x > o.at - o.w) || null; if (A.pull) { A.gap = Math.max(.12, A.gap - dt * .2); if (pr) { A.pull.n++; A.gap = Math.min(1, A.gap + .05); R.emit('atap'); } } A.meter = A.gap; if (A.gap <= .02) { A.hit(null, 6); A.gap = .5; } },
      touch: (A, o) => o.k !== 'pull' && Math.abs(A.l - o.l) < (o.k === 'train' ? 1.1 : 1),
      pass(A, o, R) { if (o.k === 'pull') { if (o.n < o.need) { A.inv = 0; A.hit(o, 4); A.gap = Math.max(.1, A.gap - .3); } else A.ok(o, 2); } else { A.gap = Math.min(1, A.gap + .03); A.ok(o); } },
      after(A) { A.gap = Math.max(.08, A.gap - .28); },
      spawn(A, q, x) { const V = A.v; if (q > .25 && !(A.lp && x - A.lp < V * 9)) { A.lp = x; const w = V * .95; A.add({ k: 'pull', at: x + w + V * .3, w, n: 0, need: 5 + Math.round(q * 3) }); return w * 2 + V * 1.1; }
        const u = A.r(); A.side = A.r() < .7 ? -(A.side || 1) : A.side || 1; if (q > .35 && u < .25) { A.add({ k: 'train', at: x + 17, w: 17, l: A.side }); return 34 + V * mix(.85, .62, q); } A.add({ k: u > .6 ? 'moon' : 'rock', at: x, w: 2.4, l: A.side }); return V * mix(.95, .6, q); },
      bot(A, R, e) { if (A.pull) return Math.floor(A.t * 15) % 2 === 0; const o = A.ahead(); return !!o && o.k !== 'pull' && o.l < 0 && o.at - o.w - R.x < A.v * (.5 - e); } },

    /* 화이트홀: 쏟아져 나오는 것을 박자에 맞춰 받아친다 */
    parry: { ko: '고리가 겹치는 순간 눌러서 받아친다', v: 46,
      init(A, R) { A.lock = 0; A.beat = 0; A.next = R.x + 138; A.fl = 0; A.marks = []; },
      step(A, R, dt, hold, pr) { A.v = 46; while (A.marks.length && A.marks[0][0] <= R.x) R.emit('abeat', { n: A.marks.shift()[1] }); A.lock -= dt; A.fl -= dt; if (!pr || A.lock > 0) return; let b = null, bd = .2; for (const o of A.obs) if (!o.done) { const t = Math.abs(o.at - R.x) / 46; if (t < bd) { bd = t; b = o; } }
        if (!b) { A.lock = .1; R.emit('awhiff'); return; } if (b.k === 'red') { b.done = 1; A.hit(b, 3); return; } b.par = A.t; A.fl = .25; A.ok(b, bd < .07 ? .7 : .45); R.emit('aparry', { n: A.streak, good: bd < .07, o: b }); },
      touch: () => false,
      pass(A, o) { if (o.k === 'red') A.ok(o, .2); else { o.done = 1; A.hit(o, 2.4); } },
      pats: [[1, 0, 0, 0, 1, 0, 0, 0], [1, 0, 1, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 0, 1, 0], [1, 0, 1, 1, 0, 0, 1, 0], [1, 1, 0, 0, 1, 1, 0, 0], [1, 0, 1, 1, 0, 1, 1, 0]],
      spawn(A, q, x) { const st = 46 * 60 / mix(104, 138, q) / 2, P = this.pats[Math.min(6, Math.floor(A.r() * (2.2 + q * 5)))]; P.forEach((n, i) => { A.marks.push([x + i * st, A.beat + i]); if (n) A.add({ k: q > .3 && A.r() < .2 ? 'red' : 'white', at: x + i * st, w: 9.2, i: A.beat + i }); }); A.beat += 8; return st * 8; },
      bot(A, R, e) { if (A.prev) return false; const o = A.obs.find(o => !o.done && R.x < o.at + 9); if (!o || o.k === 'red') return false; return R.x - o.at > 46 * (-.03 + e * 1.3); } },

    /* 시간선: 누르는 동안 시간이 멈춘다 */
    clock: { ko: '누르는 동안 시간이 멈춘다', v: 40,
      init(A) { A.w = 0; A.e = 1; A.out = 0; A.fz = 0; A.meter = 1; },
      step(A, R, dt, hold) { A.v = 40 + 8 * A.p + A.lv * 4; A.out -= dt; const f = hold && A.out <= 0; A.fz = f ? 1 : 0; A.e = cl(A.e + (f ? -dt / 1.5 : dt / 1.3), 0, 1); if (A.e <= 0) A.out = .5; if (!f) A.w += dt; A.meter = A.e; },
      pos: (A, o) => Math.sin(A.w * o.om + o.ph),
      touch: (A, o) => { const s = DEFS.clock.pos(A, o); return o.k === 'door' ? s < -.05 : Math.abs(s * 8) < 3.5; },
      spawn(A, q, x) { const om = mix(2.1, 3.3, q); if (q > .3 && A.r() < .35) A.add({ k: 'door', at: x, w: .9, om: om * .8, ph: A.r() * 6.3 }); else { const o = A.add({ k: 'pend', at: x, w: 1.2, om, ph: A.r() * 6.3 }); if (q > .6 && A.r() < .4) A.add({ k: 'pend', at: x + 11, w: 1.2, om, ph: o.ph + .5 }); } return A.v * mix(1.35, 1.0, q); },
      bot(A, R, e) { const o = A.ahead(); if (!o) return false; const T = Math.max(0, (o.at - R.x) / A.v), safe = w => { const s = Math.sin(w * o.om + o.ph); return o.k === 'door' ? s > .12 : Math.abs(s * 8) > 4.3; }; if (safe(A.w + T)) return false; return safe(A.w) && T < A.e * 1.4 - e || T < .02; } },

    /* 아날로그: 눈을 뜨면 멈춘다 */
    still: { ko: '눈을 뜨면 꾹 눌러서 멈출 것', v: 56,
      init(A) { A.ph = 0; A.tm = 2; A.sp = 1; A.eye = 0; A.fake = false; A.got = 0; },
      step(A, R, dt, hold) { const q = cl(A.p * .75 + A.lv * .35, 0, 1); A.sp += ((hold ? 0 : 1) - A.sp) * Math.min(1, dt * 16); A.v = (56 + 10 * q) * A.sp; A.tm -= dt;
        if (A.ph === 2) { A.seen += dt; if (A.seen > .1 && A.sp > .12 && !A.got) { A.got = 1; A.inv = 0; A.hit(null, 4); A.tm = Math.min(A.tm, .45); } }
        if (A.tm <= 0) { if (A.ph === 0) { A.ph = 1; A.tm = mix(.62, .42, q); A.fake = q > .35 && A.r() < .28; R.emit('awarn'); } else if (A.ph === 1) { if (A.fake) { A.ph = 0; A.tm = .35 + .5 * A.r(); } else { A.ph = 2; A.seen = 0; A.got = 0; A.tm = .7 + .9 * A.r(); R.emit('aeye'); } } else { if (!A.got) A.ok(null, 1); A.ph = 0; A.tm = mix(1, .6, q) + 1.1 * A.r(); } }
        A.eye += ((A.ph === 2 ? 1 : A.ph === 1 ? .22 : 0) - A.eye) * Math.min(1, dt * (A.ph === 2 ? 26 : 9)); },
      touch: () => false, spawn: () => 999,
      bot(A, R, e) { return A.ph === 2 || A.ph === 1 && A.tm < .22 - e * 2; } },

    /* 드림코어: 꿈속 타일 길을 꺾어 간다 */
    zig: { ko: '누를 때마다 길을 꺾는다', v: 46, own: 1,
      init(A) { A.px = A.pz = 0; A.dir = 0; A.seg = [{ x: -14, z: 0, d: 0, n: 66, w: 9, i: 0 }]; A.cur = 0; A.grace = 1; A.cnt = 0; },
      grow(A, q) { const s = A.seg[A.seg.length - 1], x = s.x + (s.d ? 0 : s.n), z = s.z + (s.d ? s.n : 0); A.seg.push({ x, z, d: 1 - s.d, n: mix(13, 10, q) + A.r() * mix(15, 11, q), w: mix(8, 5, q), i: s.i + 1, s: A.r(), white: A.r() < .22, seen: 0 }); },
      on(s, x, z) { const u = s.d ? z - s.z : x - s.x, v = s.d ? x - s.x : z - s.z, w = s.w / 2 + .35; return u > -w && u < s.n + w && Math.abs(v) < w; },
      step(A, R, dt, hold, pr) { const q = cl(A.p * .75 + A.lv * .35, 0, 1), sp = 21 + 8 * q; A.q = q; while (A.seg[A.seg.length - 1].i < A.cur + 9) this.grow(A, q); if (pr) { A.dir = 1 - A.dir; R.emit('aflip'); } A.grace -= dt;
        A.px += A.dir ? 0 : sp * dt; A.pz += A.dir ? sp * dt : 0; R.x += sp * 2 * dt; A.v = 46;
        let c = null; for (const s of A.seg) if (this.on(s, A.px, A.pz)) c = s; if (c) { if (c.i > A.cur) { A.cur = c.i; A.ok(null, .4); } for (const s of A.seg) if (s.i < A.cur - 5) s.del = 1; A.seg = A.seg.filter(s => !s.del); const u = c.d ? A.pz - c.z : A.px - c.x; if (c.white && !c.took && c.i === A.cur && u > c.n * .5) { c.took = 1; R.sun = Math.min(R.sunMax, R.sun + 1.2); R.light += 3; R.emit('adoor'); } }
        else if (A.grace <= 0) { A.inv = 0; A.hit(null, 3); const s = A.seg.find(s => s.i === A.cur), n = A.seg.find(s => s.i === A.cur + 1), u = s.d ? A.pz - s.z : A.px - s.x, t = u > s.n * .5 && n ? n : s; A.px = t.x; A.pz = t.z; A.cur = t.i; A.dir = t.d; A.grace = .6; R.emit('afall'); } },
      bot(A, R, e) { if (A.prev) return false; const s = A.seg.find(s => s.i === A.cur); if (!s) return false; if (A.dir !== s.d) return true; return s.n - (s.d ? A.pz - s.z : A.px - s.x) < .4 + e * 24; } }
  };
  const api = { DEFS, Act, ad };
  if (typeof module !== 'undefined') module.exports = api; else root.ACTS = api;
})(this);
