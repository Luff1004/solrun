// 달 다음의 길 14개. 구역 이름 옆 글은 그 구역의 규칙을 겸한다
(function (root) {
  // 색: 하늘 위, 지평선, 밝은 땅, 그늘, 천체 빛, 빛 조각, 소품, 빛나는 비탈
  const Z = (name, ko, L, A, c, o = {}) => {
    const k = c.split(' '), n = ['top', 'hor', 'lit', 'shade', 'sun', 'glow', 'prop', 'path'], pal = {}; n.forEach((q, i) => pal[q] = k[i]);
    Object.assign(pal, { hz: .6, mat: [0, 0, 0, 0], mat2: [0, 0, 0, 0], rip: .5, star: 0, amb: [1.5, .3, .3, 1], fog: 1 }, o.pal || {});
    return { id: name.toLowerCase(), name, ko, L, A, g: o.g || 1, slick: o.slick, lift: o.lift, sp: o.sp, b: o.b || 1, pal };
  };
  const W = [
    { id: 'mercury', name: 'MERCURY', group: 1, body: 2, br: .17, set: '수성이 졌다', css: 'radial-gradient(circle at 35% 30%,#e8d6bf,#8d7767 55%,#2c2226)',
      say: 'Too close to the sun.', mem: 'Hot hot hot.', fin: ['You live here?', 'You need shade.', 'Race you.'],
      ray: { id: 'mercury', c: ['#b9a792', '#5b4a44', '#ffc46b'], p: 9, d: '해와 달이 조금 더 오래 떠 있는다', k: { sun: 4 } },
      zones: [
        Z('MERCURY', '햇볕에 갈라진 땅', [58, 88], [14, 20], '#0b0a14 #d0935c #bfa28a #3a2c32 #fff2d6 #ffc46b #6d5a52 #fff2c8', { g: .92, pal: { mat2: [0, 1, 0, 0], rip: .3, star: .9, hz: .8 } }),
        Z('SOLAR FLARE', '땅이 뜨겁다. 오래 붙어 있지 말 것', [54, 84], [15, 21], '#2a0805 #ff7a2a #dd6a30 #46110c #fff6d0 #ffd04a #5a1c10 #fffbe0', { g: .92, sp: 'hot', b: 1.05, pal: { mat: [0, .9, 0, 0], mat2: [0, .5, 0, 0], hz: 1, amb: [1, 4, 0, 1.3] } }),
        Z('TWILIGHT', '낮과 밤의 경계', [56, 96], [15, 23], '#04050e #7a5f8e #9a92b0 #1b182c #ffe9d0 #ffb27a #4a4358 #ffe2b8', { g: .92, lift: 'vent', pal: { mat2: [0, 1, 0, 0], star: 1, rip: .3 } }) ] },
    { id: 'venus', name: 'VENUS', group: 1, body: 3, br: .19, set: '금성이 졌다', css: 'radial-gradient(circle at 35% 30%,#fff4cf,#e0a550 55%,#6a3413)',
      say: 'Smells like eggs.', mem: 'Stay low.', fin: ['Found you.', 'Hold my tail.', 'Race you.'],
      ray: { id: 'venus', c: ['#ffe3a1', '#cf7a2c', '#fff7cf'], p: 10, d: '빛이 더 멀리서 따라온다', k: { mag: 3.5 } },
      zones: [
        Z('VENUS', '노란 구름 아래', [56, 86], [14, 21], '#8a5a22 #f3cf7e #e0a54c #74391c #fff3c4 #ffe08a #9a5a2a #fffbe6', { pal: { fog: .72, mat2: [.25, 0, 0, 0], hz: .8, amb: [2, .2, .5, 1.6] } }),
        Z('ACID SKY', '구름 위로 오르면 탄다. 낮게 날 것', [50, 76], [13, 18], '#5c6a18 #dcd860 #bfae3a #4d4716 #fdffd0 #e9ff5a #6f6420 #ffffff', { sp: 'acid', b: 1.05, pal: { fog: .8, amb: [.6, -5, .3, 1], hz: .7 } }),
        Z('MAXWELL', '구름을 뚫은 산', [64, 98], [19, 27], '#5a1f1a #f09a5a #c9603c #45151e #ffe8c8 #ffc070 #7a2f24 #fff0d0', { lift: 'vent', pal: { fog: .75, mat: [0, .45, 0, 0], rip: .7, hz: .9 } }) ] },
    { id: 'earth', name: 'EARTH', group: 1, body: 4, br: .2, set: '지구가 졌다', css: 'radial-gradient(circle at 35% 30%,#d8f3ff,#2f7fd0 45%,#1d6a48 62%,#081a3a)',
      say: 'Pretty.', mem: 'Up. Down. Up.', fin: ['Hello, blue one.', 'Everyone lives here?', 'Race you.'],
      ray: { id: 'earth', c: ['#2f7fd6', '#4fae5c', '#ffffff'], p: 11, d: '떼고 있을 때 더 멀리 난다', k: { wing: 3 } },
      zones: [
        Z('EARTH', '파란 별의 언덕', [58, 92], [15, 22], '#1f66b8 #cfe9ff #84c95c #1e5a3c #fff8e0 #fff3a0 #3c8a4a #fffbd0', { pal: { mat2: [0, 0, 1, 0], rip: .1, hz: .5, amb: [2, .4, .6, .9] } }),
        Z('TYPHOON', '바람이 띄우고, 곧 누른다', [54, 92], [15, 22], '#16242f #8aa3b0 #5a8c80 #18303a #f2fbff #c8f4ff #2f5054 #ffe9a0', { sp: 'gust', slick: .8, b: 1.1, pal: { mat: [.45, 0, 0, 0], mat2: [0, 0, .4, 0], fog: .7, hz: .3 } }),
        Z('CITY LIGHTS', '잠들지 않는 도시', [52, 80], [15, 22], '#060a20 #474a98 #45548a #0d112e #ffe9b8 #ffcf5a #1c2350 #ffe08a', { b: 1.1, pal: { mat2: [0, 0, 0, .8], star: .7, rip: 0, hz: .8 } }) ] },
    { id: 'mars', name: 'MARS', group: 1, body: 5, br: .18, set: '화성이 졌다', css: 'radial-gradient(circle at 35% 30%,#ffc79c,#c4552a 55%,#4a160c)',
      say: 'Anyone home?', mem: "Can't see.", fin: ['There you are.', 'Follow my light.', 'Race you.'],
      ray: { id: 'mars', c: ['#e88a55', '#8a2d14', '#ffe3c4'], p: 9, d: '가시를 한 번 튕겨 내고, 해와 달이 더 오래 떠 있는다', k: { guard: 1, sun: 3 } },
      zones: [
        Z('MARS', '붉은 사막', [56, 88], [15, 22], '#5a2f2a #f0b088 #dd7540 #652116 #fff0e0 #ffd2a0 #a04a28 #fff2d8', { g: .95, pal: { mat2: [0, .5, 0, 0], rip: 1, hz: .8, amb: [3, .2, .5, 1] } }),
        Z('DUST STORM', '앞이 안 보인다. 가시를 조심할 것', [58, 90], [15, 22], '#8a4a2a #dc9058 #c56c34 #6a2a18 #ffe6c8 #ffd9a0 #8a4224 #ffffff', { g: .95, sp: 'dust', b: .9, pal: { fog: .3, rip: 1, hz: .5, amb: [16, -.4, 2, 2.4] } }),
        Z('OLYMPUS', '태양계에서 제일 높은 언덕', [92, 134], [24, 34], '#2a1734 #e58d74 #c9604a #40142a #ffe9dc #ffb890 #742c30 #ffeccc', { g: .95, lift: 'vent', pal: { mat2: [0, .4, 0, 0], star: .5, rip: .7, hz: .9 } }) ] },
    { id: 'jupiter', name: 'JUPITER', group: 1, body: 6, br: .27, set: '목성이 졌다', css: 'linear-gradient(172deg,#f6e3c4 12%,#b8754a 20%,#f3d6ae 32%,#a8603c 44%,#f6e3c4 55%,#c98a5c 68%,#8a4a2e 82%)',
      say: "I'm so heavy.", mem: 'It breathes.', fin: ["You're huge.", 'Too heavy for two.', 'Race you.'],
      ray: { id: 'jupiter', c: ['#f3dcb8', '#a8603c', '#ffb48a'], p: 10, d: '누를 때 훨씬 세게 내리꽂힌다', k: { weight: 3, sun: 2 } },
      zones: [
        Z('JUPITER', '무거운 구름 바다', [58, 92], [16, 23], '#5a3a34 #f2d2a8 #e8b384 #74402e #fff4e0 #ffe3b0 #b0714a #fffdf0', { g: 1.2, pal: { mat2: [1, 0, 0, 0], rip: 0, hz: .7, amb: [4, .1, .4, 1.4] } }),
        Z('RED SPOT', '무게가 파도처럼 밀려온다', [58, 96], [16, 24], '#340c10 #e8795a #cf4c34 #471018 #ffe8d0 #ffc080 #8a2a20 #fff0d8', { g: 1.15, sp: 'crush', b: 1.15, pal: { mat2: [1, 0, 0, 0], rip: 0, fog: .8, hz: .9, amb: [7, -1, 2, 1.4] } }),
        Z('THUNDERHEAD', '번개가 사는 구름', [54, 88], [17, 25], '#12122c #7f7dc0 #706eaa #1a183a #f4f0ff #ffe97a #34326a #fff6b8', { g: 1.2, lift: 'vent', b: 1.1, pal: { mat2: [.8, 0, 0, 0], rip: 0, star: .3, hz: .6 } }) ] },
    { id: 'saturn', name: 'SATURN', group: 1, body: 7, br: .15, set: '토성이 졌다', css: 'linear-gradient(170deg,#fff0c8,#e2bd80 40%,#c79a62 60%,#7a5638)', ring: 1,
      say: 'Nice hat.', mem: "Don't fall.", fin: ['May I have a ring?', 'Thank you.', 'Race you.'],
      ray: { id: 'saturn', c: ['#f6deae', '#b98a58', '#fff3d0'], p: 12, d: '레일을 탈 때마다 해와 달이 차오른다', k: { rail: 5, sun: 2 } },
      zones: [
        Z('SATURN', '금빛 구름', [56, 90], [16, 23], '#3e3350 #f5dfae #ecce92 #725040 #fff8e4 #ffe9a8 #a8845a #ffffff', { g: 1.08, pal: { mat2: [.75, 0, 0, 0], rip: 0, hz: .6, star: .2 } }),
        Z('THE RINGS', '고리가 길이다. 내려오면 가시밭', [52, 78], [14, 19], '#07060f #8f7f9f #c2b298 #28223a #fff4d8 #ffe0a0 #6a5c6c #fff0c4', { g: 1.05, sp: 'rings', b: 1.05, pal: { mat2: [.4, .5, 0, 0], star: 1, rip: .2, hz: .7 } }),
        Z('TITAN', '주황 안개의 달', [58, 96], [17, 25], '#5e3210 #f0a850 #cf8230 #4e2410 #fff0c8 #ffd070 #7a4418 #fff6d8', { g: .9, slick: .7, lift: 'wind', b: 1.1, pal: { fog: .5, mat: [.5, 0, 0, 0], hz: .7 } }) ] },
    { id: 'uranus', name: 'URANUS', group: 1, body: 8, br: .18, set: '천왕성이 졌다', css: 'radial-gradient(circle at 35% 30%,#f0ffff,#8fe0e2 55%,#1f6478)',
      say: 'Are you lying down?', mem: 'Shiny. Sharp.', fin: ['Wake up.', 'Five more minutes?', 'Race you.'],
      ray: { id: 'uranus', c: ['#b8f2f0', '#4fb0bc', '#ffffff'], p: 12, d: '떠 있는 결정과 가시를 두 번 튕겨 낸다', k: { guard: 2, wing: 1 } },
      zones: [
        Z('URANUS', '옆으로 누운 별', [66, 104], [18, 26], '#1a6a80 #c8f6f4 #9be6e4 #1c6076 #ffffff #eaffff #4aa8b4 #ffca6a', { slick: .6, pal: { mat: [.7, 0, 0, 0], rip: .1, hz: .35, amb: [1, -1.4, .4, .9] } }),
        Z('DIAMOND RAIN', '떠 있는 붉은 결정을 피할 것', [58, 96], [17, 25], '#0a2648 #7ad0e8 #5cb0d8 #10345a #f4feff #b8f6ff #2a6a94 #ffe08a', { sp: 'mine', slick: .7, b: 1.1, pal: { mat: [.8, 0, 0, 0], rip: .1, star: .4, amb: [.5, -7, .3, 1.5] } }),
        Z('MIRANDA', '조각난 달', [50, 80], [17, 25], '#070b14 #8fa8b8 #b4c4cc #232f3c #f4fbff #9fe8ff #5a6a78 #ffe6a8', { g: .9, lift: 'ring', b: 1.15, pal: { mat2: [0, 1, 0, 0], star: 1, rip: .3 } }) ] },
    { id: 'neptune', name: 'NEPTUNE', group: 1, body: 9, br: .2, set: '해왕성이 졌다', css: 'radial-gradient(circle at 35% 30%,#a8d4ff,#2f5fe0 50%,#0a1450)',
      say: 'So far away.', mem: 'Fly under it.', fin: ['The last one.', 'All lights on.', 'What is out there?'],
      ray: { id: 'neptune', c: ['#3c6cf0', '#0f2480', '#9fe0ff'], p: 10, d: '더 멀리 날고, 해와 달이 더 오래 떠 있는다', k: { wing: 2, sun: 5 } },
      zones: [
        Z('NEPTUNE', '가장 먼 바다', [60, 98], [18, 26], '#061a5a #5a9af0 #4376e2 #0a1c62 #eaf6ff #8fe0ff #1c3a9a #ffe39a', { g: 1.08, slick: .7, pal: { mat: [.5, 0, 0, 0], mat2: [.5, 0, 0, 0], rip: .3, star: .4 } }),
        Z('SUPERSONIC', '높이 날면 맞바람에 밀린다', [54, 88], [17, 24], '#030f38 #4ac0f0 #2f82dc #07184e #f0fcff #a8f4ff #14509a #fff0a0', { g: 1.08, sp: 'head', slick: .7, b: 1.15, pal: { mat: [.4, 0, 0, 0], mat2: [.8, 0, 0, 0], fog: .75, rip: 0, star: .3, amb: [24, .2, 1, 1.4] } }),
        Z('TRITON', '얼음 화산', [52, 92], [19, 28], '#0a0a20 #c0a8d8 #d8c8ea #37305f #ffffff #ffb8e8 #8a78b0 #ffd070', { g: .95, slick: .5, lift: 'vent', b: 1.15, pal: { mat: [1, 0, 0, 0], star: 1, rip: .1, amb: [.4, 2.4, .2, 1] } }) ] },

    { id: 'andromeda', name: 'ANDROMEDA', group: 2, body: 10, br: .2, set: '별이 꺼졌다', css: 'radial-gradient(ellipse at center,#fff 4%,#ffd0f4 14%,#8a5ae0 38%,#1c0a46 70%)',
      say: 'More stars. More.', mem: 'Through the ring.', fin: ['So many of you.', 'One of you is lost.', 'Race you.'],
      ray: { id: 'andromeda', c: ['#1d0d52', '#a24be0', '#ffd6fb'], p: 13, d: '빛이 아주 멀리서도 따라온다', k: { mag: 7 } },
      zones: [
        Z('ANDROMEDA', '별의 강', [70, 116], [17, 26], '#0a0424 #5f3cb4 #6250b8 #140934 #ffe8ff #ff9af0 #2c1a6a #c8f0ff', { g: .8, lift: 'ring', b: 1.1, pal: { mat: [0, 0, 0, 1], star: 1, rip: 0, hz: .8 } }),
        Z('STARGATE', '고리를 지나야 빛이 버틴다', [58, 92], [17, 25], '#12022a #c04ad0 #7a3aa8 #1e0a3c #fff0ff #7df9ff #4a1a70 #fff0a8', { g: .85, sp: 'warp', b: 1.1, pal: { mat: [0, 0, 0, 1], star: 1, rip: 0, amb: [9, .2, .5, 1] } }),
        Z('NURSERY', '별이 태어나는 곳', [56, 96], [18, 27], '#2a0a3a #ff8ab0 #cf669e #3c0f40 #fff4e8 #ffe08a #7a2a5e #fff8d8', { lift: 'vent', b: 1.15, pal: { mat: [0, .4, 0, .4], star: .8, hz: .9, amb: [.6, 1.6, .3, 1.6] } }),
        Z('LAST GATE', '더 촘촘한 고리', [50, 84], [18, 26], '#02041c #3a6ae0 #3a4aa8 #080a30 #f0f6ff #ffe27a #1c2470 #ffc8f4', { g: .9, sp: 'warp', b: 1.2, pal: { mat: [0, 0, 0, 1], star: 1, rip: 0, amb: [12, .2, .5, 1] } }) ] },
    { id: 'blackhole', name: 'BLACK HOLE', group: 2, body: 11, br: .2, set: '삼켜졌다', css: 'radial-gradient(circle at center,#000 36%,#fff0c8 40%,#ff9a3c 48%,#5a1a04 64%,#0a0204 74%)',
      say: 'Something ate the light.', mem: 'RUN.', fin: ['...', 'It is warm inside.', 'Now give it back.'],
      ray: { id: 'blackhole', c: ['#050308', '#120a10', '#ff9a3c'], p: 14, d: '빛을 끌어당기고, 가시를 두 번 삼킨다', k: { mag: 4, guard: 2 } },
      zones: [
        Z('BLACK HOLE', '빛이 휘는 곳', [58, 98], [18, 26], '#020103 #74300f #4c3630 #0b0608 #ffcf90 #ff9a3c #1c1010 #ffe0b0', { g: 1.05, b: 1.1, pal: { star: 1, rip: .6, hz: 1, amb: [6, 0, .3, 1] } }),
        Z('EVENT HORIZON', '어둠이 뒤쫓아 온다. 느려지지 말 것', [56, 90], [16, 23], '#000000 #a03c08 #38211a #050203 #ffd8a0 #ffb04a #140806 #fff0c8', { sp: 'chase', b: 1.05, pal: { star: .8, rip: .3, hz: 1, mat: [0, .5, 0, 0], amb: [14, 0, .3, 1] } }),
        Z('SPAGHETTI', '모든 것이 길게 늘어난다', [104, 160], [28, 40], '#08020c #b0502a #5a3040 #0e0410 #ffe2b8 #ffa860 #2a1018 #ffe8c0', { g: 1.1, lift: 'ring', b: 1.2, pal: { star: 1, rip: 1, hz: 1 } }),
        Z('SINGULARITY', '이번엔 더 빨리 쫓아온다', [52, 86], [18, 26], '#000000 #d8d0ff #3a3450 #040308 #ffffff #c8c0ff #0c0814 #ffffff', { g: 1.05, sp: 'chase', b: 1.15, pal: { star: 1, rip: 0, hz: .8, amb: [20, 0, .3, 1] } }) ] },
    { id: 'whitehole', name: 'WHITE HOLE', group: 2, body: 12, br: .2, set: '하얗게 지워졌다', css: 'radial-gradient(circle at center,#fff 34%,#c9d4ff 46%,#6a7ce0 62%,#2a2f6a 76%)',
      say: 'Everything comes back.', mem: 'The ground says no.', fin: ['So this is where it went.', 'All the light.', 'Take it home.'],
      ray: { id: 'whitehole', c: ['#ffffff', '#c8d2ff', '#5a7aff'], p: 14, d: '더 멀리 날고, 연속이 빨리 FLARE가 된다', k: { wing: 3, flare: 1 } },
      zones: [
        Z('WHITE HOLE', '모든 것이 나오는 곳', [58, 98], [18, 26], '#6a78b4 #e6ebff #dde3fb #666fa4 #ffffff #6f8bff #aab4dc #2f44ff', { b: 1.1, pal: { rip: .2, hz: .3, amb: [-6, .4, .3, 1] } }),
        Z('REPULSION', '땅이 밀어낸다. 누르고 있어야 붙는다', [60, 96], [17, 24], '#7a5cb0 #ffe4ff #f0d6fa #70509a #ffffff #ff8af0 #b48ad0 #7a1ad8', { sp: 'push', b: 1.1, pal: { rip: 0, hz: .4, mat: [.3, 0, 0, 0], amb: [0, 5, .3, 1.2] } }),
        Z('FIRST LIGHT', '태초의 빛', [54, 90], [19, 27], '#c07a2a #fff2c8 #ffe2a0 #9a5a30 #ffffff #fff08a #d8a860 #d83a1a', { lift: 'vent', b: 1.15, pal: { rip: .4, hz: .6 } }),
        Z('INVERSION', '더 세게 밀어낸다', [56, 90], [19, 27], '#0c0c16 #f4f4ff #f8f8ff #14141f #ffffff #ff4a6a #2a2a38 #ff2a5a', { sp: 'push', b: 1.2, pal: { rip: 0, hz: .3, star: 1, amb: [0, 7, .3, 1] } }) ] },
    { id: 'timeline', name: 'TIMELINE', group: 2, body: 13, br: .2, set: '시간이 다 됐다', css: 'conic-gradient(from 20deg,#ffe3a0,#c08a3c 25%,#3a7a74 50%,#0c2a30 75%,#ffe3a0)',
      say: 'When am I?', mem: 'Slooow. Fast.', fin: ['Mom, before the sun.', 'She looked back.', 'She did not forget me.'],
      ray: { id: 'timeline', c: ['#0f3a40', '#c08a3c', '#ffe6a8'], p: 15, d: '해와 달이 훨씬 오래 떠 있는다', k: { sun: 9 } },
      zones: [
        Z('TIMELINE', '시간 위를 달린다', [56, 94], [18, 26], '#07161c #3f978c #35787a #061820 #fff0c8 #ffd06a #164048 #ffe6a0', { b: 1.15, pal: { mat2: [0, 0, 0, 1], rip: 0, star: .8, hz: .7 } }),
        Z('TIME SLIP', '시간이 늘어졌다가 빨라진다', [54, 88], [18, 25], '#1c0e26 #c0864e #8a5a5c #1c0c20 #fff2d8 #ffc870 #4a2836 #fff0b8', { sp: 'time', b: 1.15, pal: { mat2: [0, 0, 0, 1], rip: 0, star: .6, hz: .9, amb: [0, 0, 0, 1.4] } }),
        Z('YESTERDAY', '이미 지나온 길', [54, 90], [19, 27], '#5a4a34 #ecdab0 #cbad7c #523a28 #fff8e0 #fff0b0 #8a6a48 #fffdf0', { lift: 'wind', b: 1.15, pal: { rip: 1, hz: .7, fog: .8 } }),
        Z('TOMORROW', '더 심하게 흔들리는 시간', [50, 84], [19, 27], '#020a1c #2ad0e0 #2a88b0 #04102c #f0ffff #6affea #0c3a5c #ff9af0', { sp: 'time', b: 1.2, pal: { mat2: [0, 0, 0, 1], mat: [.4, 0, 0, 0], rip: 0, star: 1, amb: [0, 0, 0, 1] } }) ] },

    { id: 'analog', name: 'CHANNEL 3', group: 3, body: 14, br: .14, set: 'TAPE ENDED', css: 'repeating-linear-gradient(0deg,#0a0f0c 0 2px,#2c3a33 2px 4px)', over: 'vhs',
      say: 'This is not our sky.', mem: 'Remember the road.', fin: ['Do not wave back.', 'It is not her.', 'Keep running.'],
      ray: { id: 'analog', c: ['#c9d4cb', '#1a211d', '#d8ffe0'], p: 16, d: '가시를 네 번까지 튕겨 낸다', k: { guard: 4 } },
      zones: [
        Z('CHANNEL 3', '방송이 끝난 뒤', [54, 90], [18, 26], '#050806 #35463e #46564d #0a100d #dfe8dc #b8d8c0 #161f1a #dcf4dc', { b: 1, pal: { fog: .55, rip: .6, hz: .5, star: .2, amb: [.6, -.6, .1, .8] } }),
        Z('NO SIGNAL', '불이 꺼졌다 켜진다. 길을 외울 것', [54, 86], [17, 24], '#080504 #44302a #4c3f38 #0c0807 #e8dccb #f0c890 #1a1210 #ffe2b0', { sp: 'dark', b: 1, pal: { fog: .5, rip: .5, hz: .5, amb: [.3, -.4, .1, .8] } }),
        Z('DO NOT LOOK UP', '위를 보지 말 것', [52, 86], [19, 27], '#1c0305 #7a1c1c #5a2a2a #120406 #ffd8d0 #ff8a78 #240a0c #ffe0d8', { lift: 'wind', b: 1.05, pal: { fog: .5, rip: .4, hz: .9, amb: [.4, 1.2, .1, .8] } }),
        Z('PLEASE STAND BY', '더 오래 꺼진다', [50, 84], [19, 26], '#020405 #28404c #35454c #05090c #d8ecf4 #a0e0f4 #0c1518 #d0f4ff', { sp: 'dark', b: 1.05, pal: { fog: .42, rip: .2, hz: .5, star: .3, amb: [.2, -.4, .1, .7] } }) ] },
    { id: 'dreamcore', name: 'DREAMCORE', group: 3, body: 15, br: .19, set: '꿈에서 깼다', css: 'radial-gradient(circle at 50% 46%,#1a1a2a 9%,#6ab8ff 10% 22%,#fff 23% 38%,#ffc8ec 60%,#8ad0ff)', over: 'haze',
      say: 'I have been here before.', mem: 'White door. White door.', fin: ['Mom?', 'You were asleep.', 'Race you home.'],
      ray: { id: 'dreamcore', c: ['#ffd3ee', '#8ad4ff', '#fff27a'], p: 17, d: '가장 멀리 날고, 가장 오래 버틴다', k: { wing: 3, sun: 6, guard: 1 } },
      zones: [
        Z('DREAMCORE', '어디서 본 언덕', [60, 104], [19, 28], '#3f92ee #e8f6ff #84e05e #2a8648 #fffef0 #fff07a #f4f0ff #ffffff', { g: .85, b: 1.1, pal: { mat2: [0, 0, 1, 0], rip: 0, hz: .3, amb: [.3, .7, 0, 1.5] } }),
        Z('DOORS', '흰 문은 앞으로, 검은 문은 뒤로', [58, 92], [17, 25], '#b47aea #ffd8f0 #ffc4e4 #8a5cc0 #fffff0 #fff07a #ffffff #ffffff', { g: .9, sp: 'doors', b: 1.1, pal: { mat: [0, 0, 1, 0], rip: 0, hz: .3, amb: [.2, 1, 0, 1.6] } }),
        Z('POOLROOMS', '물 냄새가 나는 방', [54, 90], [19, 27], '#3aa8b0 #e0fff4 #bff0e6 #3a8c96 #ffffff #fffbb0 #e8fff8 #ff9a4a', { slick: .5, lift: 'ring', b: 1.15, pal: { mat: [.8, 0, .6, 0], rip: 0, hz: .3, amb: [.1, .3, 0, 1] } }),
        Z('WAKE UP', '이제 깰 시간', [50, 84], [19, 28], '#1a1050 #ff9ac8 #c880d8 #2a1464 #fff4ff #fff07a #ff8ac0 #fff8c0', { g: .95, sp: 'doors', b: 1.2, pal: { mat: [0, 0, .7, .6], star: 1, rip: 0, hz: .7, amb: [.3, 2, 0, 1.6] } }) ] }
  ];
  // 난이도: dr 기본 소모, th 가시 확률, pq 완벽 판정 줄임. dr은 tools/tune.js 로 맞춘 값
  const DR = [.82, 1.08, 1.57, 1.64, 1.98, 1.85, 1.93, 1.66, 1.45, 1.86, 1.98, 1.93, 1.88, 1.58];
  W.forEach((w, i) => { w.dr = DR[i]; w.th = .42 + i * .022; w.pq = .035 + i * .0045; });
  if (typeof module !== 'undefined') module.exports = W; else root.WORLDS = W;
})(this);
