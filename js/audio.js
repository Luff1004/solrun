// 소리도 전부 그 자리에서 만든다
(function () {
  let ac, out, wet, wind, slide, pad = [], on = true, beat = 0, next = 0, zone = 0, live = false, heat = 0, tempo = 104, bend = 0, lead = 12;
  const SC = [[0,2,4,7,9],[0,3,5,7,10],[0,2,5,7,9],[0,1,5,7,8],[0,2,4,6,9],[0,3,7,8,10],[0,2,3,7,10],[0,1,3,7,8],[0,2,5,7,10],[0,2,4,6,11],[0,3,5,6,10],[0,1,4,7,8]];
  const ROOT = [50, 53, 57, 45, 55, 48, 47, 51, 54, 52, 46, 44], CH = [[0,7,12,16],[0,7,10,15],[0,5,12,14],[0,7,8,13],[0,6,11,16],[0,8,12,15],[0,7,10,15],[0,7,8,15],[0,7,12,14],[0,7,11,16],[0,6,12,15],[0,7,13,16]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ac) { ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.connect(ac.destination);
    out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(lim);
    const cv = ac.createConvolver(), n = ac.sampleRate * 2.6, ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .42; wet.connect(cv); cv.connect(out);
    const nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const noise = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); return { b, g, nb }; };
    wind = noise('bandpass', 400, .7); slide = noise('bandpass', 2400, .6);
    for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o2.detune.value = 9; o.detune.value = -5; f.type = 'lowpass'; f.frequency.value = 480; g.gain.value = .028; o.connect(f); o2.connect(f); f.connect(g); g.connect(out); g.connect(wet); o.start(); o2.start(); pad.push({ o, o2, f, g }); }
    setZone(zone); setInterval(tick, 60);
  }
  function setZone(z, m = 0) { zone = z < 12 ? z : 12 + (z - 12) % 48; if (zone >= 12 && !SC[zone]) { const k = (z * 5 + 3) % 12; SC[zone] = SC[k]; CH[zone] = CH[k]; ROOT[zone] = 44 + (z * 7) % 12; }
    tempo = m === 14 ? 74 : m === 15 ? 88 : 104 + Math.min(26, Math.max(0, m - 1) * 2); bend = m === 14 ? 38 : m === 13 ? 16 : m === 15 ? 14 : 0; lead = m === 15 ? 24 : 12; if (!ac) return; pad.forEach((p, i) => { p.o.detune.setTargetAtTime(-5 - bend * (i % 2 ? 1 : .3), ac.currentTime, .5); p.o2.detune.setTargetAtTime(9 + bend, ac.currentTime, .5); }); pad.forEach((p, i) => { const f = hz(ROOT[zone] + CH[zone][i]); p.o.frequency.setTargetAtTime(f, ac.currentTime, .5); p.o2.frequency.setTargetAtTime(f, ac.currentTime, .5); }); }
  function tone(f, t, d, v, type = 'sine', w = .6, to) {
    if (!ac || f > 12000) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(out); const s = ac.createGain(); s.gain.value = w; g.connect(s); s.connect(wet); o.start(t); o.stop(t + d + .05); }
  const bell = (m, v, d = 1.1, dt = 0) => { if (!ac) return; const t = ac.currentTime + dt, f = hz(m); tone(f, t, d, v); tone(f * 2.756, t, d * .35, v * .28); tone(f * 5.4, t, d * .14, v * .12); };
  const deg = (i, o = 24) => { const s = SC[zone]; return ROOT[zone] + o + s[i % 5] + 12 * Math.floor(i / 5); };
  function thump(v, f = 120) { if (ac) tone(f, ac.currentTime, .34, v, 'sine', .2, 34); }
  function tick() {   // 달릴수록 겹이 늘어나는 박자
    if (!ac || !live) return; const st = 60 / tempo / 2; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    while (next < ac.currentTime + .14) { const b = beat++ % 16, z = ROOT[zone];
      if (b % 8 === 0) tone(hz(z - 12), next, .5, .16, 'triangle', .1); if (b % 8 === 5) tone(hz(z - 12 + CH[zone][1]), next, .3, .1, 'triangle', .1);
      if (heat > .25 && b % 4 === 0) tone(110, next, .16, .2 * Math.min(1, heat + .2), 'sine', .04, 38);
      if (heat > .45 && b % 2 === 1) tone(6800 + 900 * (b % 3), next, .035, .02, 'square', .1);
      if (heat > .1) { const s = [0, 2, 4, 3, 1, 4, 2, 5, 0, 3, 4, 6, 1, 4, 3, 2][b]; if (heat > .6 || b % 2 === 0) tone(hz(deg(s, lead)), next, .26, .032 + .03 * heat, 'triangle', .9); }
      next += st; } }
  // 특별한 구간의 소리
  function act(k, n = 0) {
    if (!ac) return; const t = ac.currentTime, z = ROOT[zone];
    if (k === 'pass') bell(deg(Math.min(n, 12), 24), .05, .5);
    else if (k === 'parry') { thump(.3, 170); bell(deg([0, 2, 4, 5, 4, 7, 5, 9][n % 8], 24), .17, .9); tone(hz(deg([0, 2, 4, 5, 4, 7, 5, 9][n % 8], 12)), t, .25, .07, 'square', .5); }
    else if (k === 'beat') { if (n % 4 === 0) tone(120, t, .2, .3, 'sine', .05, 36); else if (n % 2 === 0) tone(7200, t, .04, .03, 'square', .1); if (n % 8 === 0) tone(hz(z - 12 + CH[zone][(n >> 3) % 4] % 12), t, .9, .14, 'triangle', .2); }
    else if (k === 'whiff') tone(300, t, .08, .03, 'sine', .1, 180);
    else if (k === 'warn') { tone(760, t, .09, .05, 'square', .3); tone(760, t + .12, .09, .05, 'square', .3); }
    else if (k === 'eye') { tone(1480, t, .7, .05, 'sawtooth', .8, 1390); tone(1571, t, .7, .05, 'sawtooth', .8, 1660); tone(62, t, .8, .3, 'sine', .3, 40); }
    else if (k === 'aflip') { tone(240, t, .16, .09, 'triangle', .4, 620); bell(deg(5), .03, .3); }
    else if (k === 'ajump') tone(200, t, .22, .1, 'triangle', .3, 520); else if (k === 'land') thump(.2, 100);
    else if (k === 'agrab') { bell(deg(3 + n % 5, 24), .11, .8); tone(420, t, .12, .05, 'triangle', .4, 300); }
    else if (k === 'atap') { thump(.25, 190); tone(330, t, .1, .06, 'triangle', .3, 660); }
    else if (k === 'full') { bell(deg(7, 24), .09, .35); } else if (k === 'dash') { thump(.6, 190); tone(140, t, .5, .14, 'sawtooth', .7, 900); }
    else if (k === 'smash') { thump(.65, 90); [9, 11, 13, 8, 12].forEach((d, i) => bell(deg(d, 36), .07, .7, i * .028)); tone(2400, t, .2, .05, 'square', .6, 300); }
    else if (k === 'start') { thump(.6, 120); tone(hz(z), t, 1.1, .14, 'sawtooth', .9, hz(z + 12)); [0, 3, 5].forEach((d, i) => bell(deg(d, 12), .12, 1.6, i * .09)); }
  }
  window.SND = { init, act, setZone, setLive: v => live = v, mute(v) { on = !v; if (ac) out.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .05); }, hush: v => { if (ac) v ? ac.suspend() : ac.resume(); },
    frame(sp, ground, h, hold) { if (!ac) return; const t = ac.currentTime, k = Math.min(1, sp / 75); heat = h;
      wind.g.gain.setTargetAtTime(live ? .015 + .13 * k * k * (ground ? .55 : 1) : .012, t, .08); wind.b.frequency.setTargetAtTime(260 + 1100 * k, t, .1);
      slide.g.gain.setTargetAtTime(live && ground ? .02 + .07 * k + (hold ? .035 : 0) : 0, t, .035); slide.b.frequency.setTargetAtTime(1300 + 2600 * k, t, .06);
      pad.forEach(p => p.f.frequency.setTargetAtTime(380 + 1500 * h, t, .4)); },
    shard: (() => { let n = 0, l = 0; return () => { const t = performance.now(); n = t - l < 420 ? n + 1 : 0; l = t; bell(deg(Math.min(n, 11), 24), .055, .5); }; })(),
    perfect(n) { thump(.4); bell(deg(Math.min(n + 1, 12)), .2, 1.4); bell(deg(Math.min(n + 3, 14)), .12, 1.4, .06); },
    land() { thump(.22, 90); }, bad() { thump(.38, 70); if (ac) tone(hz(ROOT[zone] + 1), ac.currentTime, .35, .06, 'sawtooth', .2, hz(ROOT[zone] - 11)); },
    launch() { if (ac) tone(220, ac.currentTime, .5, .05, 'sine', .8, 780); }, lift() { if (ac) { tone(180, ac.currentTime, .7, .12, 'sine', .9, 1100); bell(deg(4), .1, .9, .1); } },
    pop(q) { thump(.18, 150); if (ac) { tone(330, ac.currentTime, .22, .07, 'triangle', .6, 990); bell(deg(5), .06 * q, .5); } },
    rail() { thump(.45, 140); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(i => bell(deg(i, 12), .06, .5, i * .2)); if (ac) tone(90, ac.currentTime, 2.4, .1, 'sawtooth', .5, 360); },
    flare() { [0, 2, 4, 5, 7, 9].forEach((d, i) => bell(deg(d), .14, 1.6, i * .055)); thump(.6, 160); }, zone() { [0, 4, 7, 9].forEach((d, i) => bell(deg(d, 12), .17, 3, i * .13)); thump(.5, 100); },
    beast() { if (!ac) return; const t = ac.currentTime, z = ROOT[zone]; tone(hz(z), t, 2.6, .2, 'sine', 1.4, hz(z + 7)); tone(hz(z + 12), t + .3, 2.4, .1, 'triangle', 1.4, hz(z + 19)); [0, 2, 4, 7, 9, 11].forEach((d, i) => bell(deg(d, 24), .08, 2.6, .5 + i * .16)); },
    over() { [7, 5, 4, 2, 0].forEach((d, i) => bell(deg(d, 12), .13, 2.6, i * .24)); }, thorn() { thump(.55, 60); if (ac) { tone(900, ac.currentTime, .18, .09, 'sawtooth', .3, 140); tone(1700, ac.currentTime, .09, .05, 'square', .2, 300); } }, leap() { bell(deg(6, 24), .05, .6); bell(deg(8, 24), .035, .6, .07); }, mom(o = 24, v = .11) { [4, 2, 5].forEach((d, i) => bell(deg(d, o), v, 2.6, i * .34)); }, ui() { bell(deg(4, 36), .05, .25); }, buy() { [0, 4, 7].forEach((d, i) => bell(deg(d, 36), .1, .9, i * .07)); }, no() { thump(.2, 80); } };
})();
