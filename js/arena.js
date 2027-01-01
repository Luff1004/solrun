// 둘이서 달릴 때만 쓰는 맵 6개와 가오리 5종. 혼자 달리는 길과는 섞이지 않는다
(function (root) {
  // 색 차례는 worlds.js 와 같다: 하늘 위, 지평선, 밝은 땅, 그늘, 천체 빛, 빛 조각, 소품, 빛나는 비탈
  const Z = (name, ko, L, A, c, o = {}) => { const k = c.split(' '), pal = {}; ['top', 'hor', 'lit', 'shade', 'sun', 'glow', 'prop', 'path'].forEach((q, i) => pal[q] = k[i]);
    Object.assign(pal, { hz: .6, mat: [0, 0, 0, 0], mat2: [0, 0, 0, 0], rip: .8, star: 0, amb: [1.5, .3, .3, 1], fog: 1 }, o.pal || {});
    return { id: name.toLowerCase(), name, ko, L, A, g: o.g || 1, slick: o.slick, lift: o.lift, b: o.b || 1, pal }; };
  const maps = [
    { id: 'neon', name: 'NEON', d: '굽이가 많은 밤의 도시', br: .24, css: 'repeating-linear-gradient(#0000 0 5px,#1a0a44 5px 7px) 0 24px/100% 100% no-repeat,linear-gradient(#ffe27a,#ff4fa0 75%)', zones: [
      Z('NEON', '', [58, 88], [14, 20], '#12063a #ff5fa8 #6a48c4 #190b44 #ffe0f4 #3df0ff #2a1860 #ff8ad8', { b: 1.3, pal: { mat2: [0, 0, 0, .4], star: .7, rip: .3, hz: .9 } }),
      Z('OVERDRIVE', '', [54, 84], [14, 21], '#04101f #22c0c8 #2478a8 #071a38 #e8ffff #ff5ad0 #123252 #8ffcff', { b: 1.35, pal: { mat2: [0, 0, 0, .4], star: .8, rip: .3, hz: .8 } }) ] },
    { id: 'candy', name: 'CANDY', d: '탄산이 몸을 밀어 올린다', br: .2, css: 'conic-gradient(#fff 0 30deg,#ff7ab4 30deg 90deg,#fff 90deg 120deg,#ff7ab4 120deg 180deg,#fff 180deg 210deg,#ff7ab4 210deg 270deg,#fff 270deg 300deg,#ff7ab4 300deg)', zones: [
      Z('CANDY', '', [56, 84], [14, 20], '#6fc7f2 #ffe6ef #ff9ec6 #b04a8c #fffaf0 #fff07a #fff2f6 #fffdf0', { lift: 'vent', pal: { rip: 1, hz: .4, amb: [.6, .8, .3, 1.5] } }),
      Z('CHOCO', '', [58, 88], [15, 21], '#f2a67c #fff0d8 #b87448 #522a1c #fff6e6 #ff9ec6 #fff0e0 #ffe6b8', { lift: 'vent', slick: .75, pal: { rip: 1, hz: .6 } }) ] },
    { id: 'reef', name: 'REEF', d: '물속이라 오래 떠 있는다', br: .2, css: 'radial-gradient(circle at 50% 40%,#f4fff8 18%,#8ff0e4 40%,#1c8fb4 75%)', zones: [
      Z('REEF', '', [70, 108], [16, 23], '#0a5a8a #86e8e0 #e6d8a0 #227080 #f4fffa #b0fff0 #2f8f92 #ffffff', { g: .8, pal: { rip: 1, fog: .8, hz: .5, amb: [.3, 1.8, .3, 1.5] } }),
      Z('TRENCH', '', [70, 112], [17, 25], '#02122e #1c74a4 #3478a8 #071e42 #d0fbff #5affd8 #1c5272 #a0fff0', { g: .8, pal: { rip: .8, fog: .75, hz: .7, amb: [.3, 1.8, .3, 1.4] } }) ] },
    { id: 'toybox', name: 'TOYBOX', d: '짧고 잦은 언덕', br: .2, css: 'conic-gradient(#ff5a4a 0 60deg,#fff 60deg 120deg,#3a9af0 120deg 180deg,#fff 180deg 240deg,#ffcf3a 240deg 300deg,#fff 300deg)', zones: [
      Z('TOYBOX', '', [46, 68], [12, 17], '#5ab4f4 #fff2c8 #ffcc52 #cf6a30 #fffef0 #ff6a5a #f4f0e8 #ffffff', { pal: { rip: 1, hz: .4 } }),
      Z('BEDTIME', '', [46, 70], [12, 18], '#1c1a4a #8a78d0 #747ce0 #28235f #fff6d8 #ffe27a #d8d0f4 #ffe9a0', { pal: { rip: .8, hz: .6, star: .9 } }) ] },
    { id: 'blossom', name: 'BLOSSOM', d: '바람이 꽃잎과 함께 솟는다', br: .21, css: 'radial-gradient(circle at 50% 50%,#ffe27a 14%,#ff8fb8 16% 24%,#ffd0e2 48%,#ffb0d0)', zones: [
      Z('BLOSSOM', '', [60, 94], [14, 21], '#7a9ae0 #ffdfe8 #a8d47c #3f6e50 #fffaf4 #ffb8d4 #ffa8ca #fff2f6', { lift: 'wind', pal: { rip: .9, hz: .4, amb: [2.5, -1.2, .8, 1.7] } }),
      Z('LANTERNS', '', [60, 96], [15, 22], '#0c1030 #7a5494 #566894 #161b40 #fff0dc #ffb35a #b8648e #ffd8a0', { lift: 'wind', pal: { rip: .8, hz: .7, star: .8, amb: [1.5, -1, .5, 1.5] } }) ] },
    { id: 'colosseum', name: 'COLOSSEUM', d: '가장 높은 언덕의 결투장', br: .2, css: 'radial-gradient(circle,#140810 44%,#fff0c0 48%,#ff9a3a 60%,#5a1c1c)', zones: [
      Z('COLOSSEUM', '', [84, 124], [21, 29], '#3a1c30 #ffab5e #dfa664 #6e3428 #fff0d0 #ffd27a #d8b48a #fff0c0', { lift: 'ring', pal: { rip: 1, hz: .9 } }),
      Z('ECLIPSE', '', [80, 122], [22, 30], '#0c0710 #c8402e #96503c #28121c #ffe0c0 #ff8a4a #7a564e #ffc890', { lift: 'ring', pal: { rip: .8, hz: 1, star: .6 } }) ] }
  ];
  maps.forEach(m => { m.dr = 1; m.th = .5; m.pq = .03; });
  const rays = [
    { id: 'volt',    n: 'VOLT',    d: '세 번만 이어도 FLARE', c: ['#171a38', '#ffd21f', '#fff27a'], p: 18, k: { flare: 1, weight: .8 } },
    { id: 'frost',   n: 'FROST',   d: '더 오래 난다',         c: ['#e2f7ff', '#4fa8ee', '#a8ecff'], p: 19, k: { wing: 4.5, weight: .4 } },
    { id: 'blaze',   n: 'BLAZE',   d: '더 세게 내리꽂힌다',   c: ['#420b14', '#ff5a1f', '#ff9a4a'], p: 20, k: { weight: 1.3 } },
    { id: 'titan',   n: 'TITAN',   d: '장애물을 세 번 튕겨 낸다', c: ['#a4afbf', '#465060', '#7dffb0'], p: 21, k: { guard: 3, weight: .7 } },
    { id: 'phantom', n: 'PHANTOM', d: '뒤처지면 더 빨리 쫓는다', c: ['#2a1450', '#9a5cf0', '#d3a6ff'], p: 22, k: { slip: 1.35 } }
  ];
  const A = { maps, rays }; if (typeof module !== 'undefined') module.exports = A; else root.ARENA = A;
})(this);
