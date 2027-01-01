// 길마다 끝까지 가는 비율을 잰다. node tools/tune.js [길 번호] [판 수] [dr] / tune: node tools/tune.js 번호 fit 목표
const S=require('../js/sim.js'),W=require('../js/worlds.js');
const up={wing:8,weight:8,sun:8,magnet:8};
function run(seed,m,ray,lag){const R=new S.Run(seed,Object.assign({map:m,ray},up)),r=S.rng(seed+9),goal=S.MAPS[m].n*S.ZLEN;let hold=false,want=false,at=0;
 while(!R.over&&R.x<goal&&R.time<400){let w;const s=R.t.d(R.x);
  if(R.act)w=!!R.act.d.bot(R.act,R,0);else if(R.ground)w=s<-.03;
  else{const a=R.predict(false),b=R.predict(true),bad=p=>p&&R.thorns.some(o=>!o.hit&&!o.y&&!o.over&&Math.abs(o.x-p.x)<o.w+1),sc=p=>!p?-1:(p.s<-.06?1:0)-p.q-(bad(p)?1.5:0);
   w=b&&sc(b)>.45&&sc(b)>=sc(a)-.12}
  if(w!==want){want=w;at=R.time+lag*(R.act?.5:1)*(.4+1.2*r())} if(R.time>=at)hold=want; R.step(1/120,hold);R.ev.length=0}
 return R}
function rate(m,N,lag=.05,ray='sol'){let k=0,a=[],o=0;const g=S.MAPS[m].n*S.ZLEN;for(let i=0;i<N;i++){const R=run(500+i*61,m,ray,lag);if(R.x>=g)k++;a.push(R.x);o+=R.stat.ouch}a.sort((p,q)=>p-q);return[k/N,a[N>>1]/g,o/N]}
module.exports={rate,W};
if(require.main===module){const m=+process.argv[2],w=W[m-2];
 if(process.argv[3]==='fit'){const t=+process.argv[4];let lo=.8,hi=5;for(let i=0;i<7;i++){w.dr=(lo+hi)/2;rate(m,40)[0]>t?lo=w.dr:hi=w.dr}w.dr=+((lo+hi)/2).toFixed(2);}
 else if(process.argv[4])w.dr=+process.argv[4];
 const N=+process.argv[3]||60,f=q=>q.map(v=>v.toFixed(2)).join(' ');console.log(String(m).padStart(2),w.name.padEnd(11),'dr',w.dr,'| 고수',f(rate(m,N)),'| 보통',f(rate(m,N,.16)))}
