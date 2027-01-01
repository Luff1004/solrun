// 특별한 구간만 따로 시험한다. node tools/acts.js [길 번호]   맞은 횟수 / 넘긴 횟수 / 걸린 시간
const S=require('../js/sim.js');
function play(m,lv,who,seed){const R=new S.Run(seed,{map:m}),n=S.MAPS[m].n,z=lv?n-1:1,r=S.rng(seed+3);R.x=z*S.ZLEN+(n===3&&lv?425:25);R.zone=z;R.t.grow(R.x+600);R.y=R.t.h(R.x);R.rails=[];R.thorns=[];
 let hold=false,want=false,at=0,t0=0,A=null;
 while(R.time<120){R.sun=30;const w=who==='none'?false:who==='hold'?true:who==='mash'?Math.floor(R.time*3)%2===0:R.act?!!R.act.d.bot(R.act,R,0):false;
  if(who==='pro'||who==='none'||who==='hold'||who==='mash')hold=w;else{if(w!==want){want=w;at=R.time+.02+r()*.1}if(R.time>=at)hold=want}
  R.step(1/120,hold);if(R.act)A=R.act;R.ev.length=0;if(A&&!R.act)break}
 return A?[A.hits,A.n,R.time]:[99,0,0]}
const only=+process.argv[2];
for(let m=only||2;m<(only?only+1:16);m++)for(const lv of [0,1]){let o=String(m).padStart(2)+' '+S.MAPS[m].w.act.padEnd(7)+lv;for(const w of ['pro','human','none','hold','mash']){let a=[0,0,0];const N=14;for(let i=0;i<N;i++)play(m,lv,w,100+i*37).forEach((v,k)=>a[k]+=v/N);o+=' | '+w+' '+a.map(v=>v.toFixed(1)).join('/')}console.log(o)}
