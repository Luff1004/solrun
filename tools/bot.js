const S=require('../js/sim.js');
function play(seed,cfg,skill){const R=new S.Run(seed,cfg),r=S.rng(seed+9);let hold=false,want=false,at=0;let maxT=900;
 while(!R.over&&R.time<maxT){
  let w; const s=R.t.d(R.x+R.vx*skill.look);
  if(skill.k==='none')w=false; else if(skill.k==='mash')w=Math.floor(R.time*1.4)%2==0;
  else if(R.ground)w=s<-.03;
  else if(skill.k==='nov')w=s<-.08;
  else {const a=R.predict(false),b=R.predict(true);w=!!(b&&b.s<-.12&&b.q<.4&&!(a&&a.s<-.15&&a.q<R.pq()-.03))||(b&&b.s<-.12&&R.y-R.t.h(R.x)<4)}
  if(w!==want){want=w;at=R.time+skill.lag*(.4+1.2*r())}
  if(R.time>=at)hold=want;
  R.step(1/120,hold);R.ev.length=0}
 return R}
const M=+process.argv[2]||0;
const max={wing:8,weight:8,sun:8,magnet:8};
for(const [n,cfg,sk] of [['none',{}, {k:'none',look:0,lag:0}],['mash',{}, {k:'mash',look:0,lag:0}],['novice',{}, {k:'nov',look:0,lag:.35}],['mid',{}, {k:'nov',look:.05,lag:.15}],['good',{}, {k:'x',look:.03,lag:.16}],['expert',{}, {k:'x',look:0,lag:.03}],['mid max',max,{k:'nov',look:.05,lag:.15}],['good max',max,{k:'x',look:.03,lag:.16}]]){
 const a=[];for(let i=0;i<24;i++)a.push(play(1000+i*77,Object.assign({map:M},cfg),sk));a.sort((p,q)=>p.x-q.x);
 const m=f=>(a.reduce((s,q)=>s+f(q),0)/a.length).toFixed(1);
 console.log(n.padEnd(9),'dist',[2,12,21].map(i=>a[i].x|0).join('/'),'time',m(q=>q.time),'spd',m(q=>q.x/q.time),'perf',m(q=>q.stat.perfect),'cmb',m(q=>q.stat.bestCombo),'hgt',m(q=>q.stat.height),'light',m(q=>q.light),'beast',m(q=>q.stat.beasts),'leap',m(q=>q.stat.leaps),'ouch',m(q=>q.stat.ouch))}
