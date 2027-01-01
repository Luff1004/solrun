// 색과 셰이더
(function () {
  const T = THREE, c = h => new T.Color(h);
  // 구역마다 색 한 벌. mat = 얼음, 용암, 타일, 별밤
  const PAL = [
    { top:'#2f6f9f', hor:'#ffd69a', lit:'#f7b35a', shade:'#8f3d3c', sun:'#fff1c9', glow:'#ffe07a', prop:'#b4603f', path:'#fffbe0', hz:0.9, mat:[0,0,0,0], rip:1,  star:0,  amb:[2.2,.1,0,.5] },
    { top:'#7b4d9c', hor:'#ffc0b4', lit:'#f98f9d', shade:'#702c62', sun:'#ffeadb', glow:'#fff2b8', prop:'#c4476f', path:'#fff3b0', hz:0.75, mat:[0,0,0,0], rip:.7, star:0,  amb:[3,-.9,1.4,1.1] },
    { top:'#0f4f8c', hor:'#c4eef2', lit:'#e2f7ff', shade:'#2c71ab', sun:'#ffffff', glow:'#58f0ff', prop:'#8fd4ee', path:'#ffae2b', hz:0.32, mat:[1,0,0,0], rip:.25,star:.15,amb:[1,-2.4,.6,.9] },
    { top:'#150a12', hor:'#c2411f', lit:'#5a4347', shade:'#150d14', sun:'#ff9a52', glow:'#ff6a24', prop:'#33262c', path:'#ffd9a0', hz:1, mat:[0,1,0,0], rip:.4, star:.1, amb:[1,2.6,0,1] },
    { top:'#69b4f4', hor:'#ffd9ee', lit:'#fff0f7', shade:'#9c9cea', sun:'#fffce2', glow:'#ffe94a', prop:'#ffffff', path:'#ffab1f', hz:0.3, mat:[0,0,1,0], rip:0,  star:0,  amb:[.3,.8,0,1.5] },
    { top:'#04040f', hor:'#33247a', lit:'#5a55b4', shade:'#0c0a26', sun:'#e6dcff', glow:'#7df3ff', prop:'#241f58', path:'#9ff8ff', hz:1, mat:[0,0,0,1], rip:0,  star:1,  amb:[.2,.3,0,.8] },
    { top:'#05152e', hor:'#2f8ea2', lit:'#3d86a0', shade:'#0a2244', sun:'#eef8ff', glow:'#5dffe0', prop:'#1c5a72', path:'#c4fff3', hz:.6, mat:[.7,0,0,0], rip:.5, star:.8, amb:[1.5,.5,.3,1] },
    { top:'#160a2c', hor:'#a0508f', lit:'#7d4590', shade:'#210d33', sun:'#ffeaf6', glow:'#eab0ff', prop:'#4a1f5a', path:'#ffe0fb', hz:.6, mat:[0,0,0,0], rip:.8, star:.6, amb:[.8,-.7,.5,1.1] },
    { top:'#1a2442', hor:'#9aabcf', lit:'#8b98c2', shade:'#2a3156', sun:'#f6f9ff', glow:'#cfe6ff', prop:'#4d5a88', path:'#ffe9a8', hz:.5, mat:[0,0,0,0], rip:1, star:.35, amb:[7,-.8,1.6,.8] },
    { top:'#0a0f33', hor:'#7479dc', lit:'#b3bcff', shade:'#272c78', sun:'#ffffff', glow:'#b99bff', prop:'#8088e0', path:'#ffc95e', hz:.4, mat:[1,0,0,0], rip:.15, star:.7, amb:[.6,-1.6,.4,.9] },
    { top:'#0b1216', hor:'#7f9a8e', lit:'#d2d8c4', shade:'#37463f', sun:'#fbffe6', glow:'#9dffb5', prop:'#d6d8c4', path:'#7dffab', hz:.5, mat:[0,0,0,0], rip:.6, star:.6, amb:[1.2,.6,.2,1] },
    { top:'#030108', hor:'#5b2a86', lit:'#41305a', shade:'#0a0614', sun:'#ffe7c2', glow:'#ffb13d', prop:'#221436', path:'#ffe6ae', hz:.9, mat:[0,.8,0,0], rip:.3, star:1, amb:[.5,1.6,0,1] }
  ].concat(...WORLDS.concat(ARENA.maps).map(w => w.zones.map(z => z.pal))).map(p => { p.fog = p.fog || 1; p.mat2 = p.mat2 || [0, 0, 0, 0]; for (const k of ['top','hor','lit','shade','sun','glow','prop','path']) p[k] = c(p[k]); return p; });

  const u = v => ({ value: v }), col = () => u(new T.Color());
  const U = { uTime:u(0), uSun:u(new T.Vector3()), uTop:col(), uHor:col(), uLit:col(), uShade:col(), uSunC:col(), uGlow:col(), uProp:col(), uPc:col(), uHz:u(1),
    uMat:u(new T.Vector4()), uRip:u(1), uStar:u(0), uNight:u(0), uP:u(new T.Vector4()), uLand:u(new T.Vector4()), uScroll:u(0), uPath:u(1), uFl:u(0), uMoon:u(0), uBr:u(.09), uFog:u(1), uMat2:u(new T.Vector4()), uO:u(new T.Vector3()), uEat:u(new T.Vector4()) }; Object.assign(U, GFX.U);
  // 블랙홀이 땅을 뜯어 삼키는 모양: uEat = 뜯기기 시작하는 x, 구멍의 x와 y, 켜짐
  const EAT = `uniform vec4 uEat;vec3 eat(vec3 p){if(uEat.w<.5)return p;float k=clamp((uEat.x-p.x)/250.,0.,1.);vec2 i=floor(p.xz/vec2(9.,11.));float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453);float l=smoothstep(.0,.3,k);p.y+=l*(1.-k)*h*46.;p.x+=l*(h-.5)*14.;return mix(p,vec3(uEat.y,uEat.z,0.),k*k*(3.-2.*k));}`;

  const COM = GFX.COM + `
  uniform float uTime,uRip,uStar,uNight,uScroll,uPath,uFl,uMoon,uBr,uFog; uniform vec4 uMat2; uniform vec3 uSun,uTop,uHor,uLit,uShade,uSunC,uGlow,uProp,uPc; uniform float uHz; uniform vec4 uMat,uP,uLand;
  float hs(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  vec3 fogc(vec3 d){vec2 s=normalize(uSun.xz),q=normalize(d.xz);return uHor+uSunC*pow(max(dot(s,q),0.),24.)*.34*uHz*(1.-uNight);}
  vec3 fog(vec3 c,vec3 rel){float d=length(rel);return mix(c,fogc(rel/d),1.-exp(-pow(d/(300.*uFog),1.7)));}
  const vec3 L=vec3(.34,.62,-.71);
  float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.7+3.)*.15;}
  float cra(vec2 p){vec2 i=floor(p),f=fract(p);float o=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 q=vec2(float(x),float(y));float h=hs(i+q);vec2 c=q+.5+(vec2(hs(i+q+3.),hs(i+q+7.))-.5)*.5;float k=length(f-c)/(.1+.42*h*h);o+=smoothstep(1.35,1.,k)*smoothstep(.72,1.,k)-.75*smoothstep(1.,.55,k);}return o;}
  `;
  const mk = o => new T.ShaderMaterial(Object.assign(o, { uniforms: Object.assign({}, U, o.uniforms || {}), fragmentShader: COM + o.fragmentShader }));

  // 하늘의 천체. m 은 중심에서 잰 자리(반지름 1), 돌려주는 값은 색과 덮는 정도
  const ORB = `
  vec4 orb(vec2 m,float id){
    float R=length(m),t=uTime,a=atan(m.y,m.x);vec3 n=vec3(m,sqrt(max(0.,1.-R*R)));
    float li=smoothstep(-.35,.85,dot(n,normalize(vec3(-.6,.45,.65)))),al=smoothstep(1.008,.988,R),rim=pow(1.-n.z,3.);
    vec2 s=vec2(atan(n.x,n.z+.001)+t*.012,asin(clamp(m.y,-.999,.999)));vec3 c=uSunC;
    if(id<2.5){float k=fb(s*2.4);c=mix(vec3(.36,.29,.27),vec3(.86,.74,.62),k);c*=1.+cra(s*2.6)*.38+cra(s*6.+4.)*.22;c=mix(c,vec3(1.,.93,.8),smoothstep(.62,.8,fb(s*vec2(9.,1.4)+3.))*.25);c*=.16+1.05*li;}
    else if(id<3.5){vec2 q=vec2(s.x*1.1+s.y*s.y*1.6+t*.02,s.y*4.);float k=fb(q+fb(q*1.3+t*.02)*1.8);c=mix(vec3(.8,.5,.2),vec3(1.,.95,.74),smoothstep(.22,.7,k));c*=.24+.9*li;c+=vec3(1.,.75,.35)*rim*.55;}
    else if(id<4.5){float k=fb(s*1.7+vec2(3.1,8.2))+(ns(s*8.)-.5)*.13+(ns(s*19.)-.5)*.07,h=smoothstep(.5,.53,k);vec3 sea=mix(vec3(.02,.12,.38),vec3(.08,.42,.75),smoothstep(.2,.52,k)),ld=mix(vec3(.13,.42,.17),vec3(.62,.52,.3),smoothstep(.55,.72,k));c=mix(sea,ld,h);c=mix(c,vec3(.95),smoothstep(1.12,1.25,abs(s.y)+k*.2));
      float w=fb(s*vec2(2.6,4.2)+vec2(t*.02,fb(s*3.)*1.6));c=mix(c,vec3(1.),smoothstep(.5,.72,w)*.9);float ng=1.-smoothstep(0.,.35,li);c*=.05+1.05*li;c+=vec3(1.,.75,.35)*step(.93,hs(floor(s*26.)))*h*ng*.9;c+=vec3(.3,.65,1.)*rim*.9*(.3+li);}
    else if(id<5.5){float k=fb(s*2.1+5.);c=mix(vec3(.42,.15,.08),vec3(.93,.5,.27),smoothstep(.28,.66,k));c*=1.+cra(s*3.2+9.)*.16;float v=abs(s.y+.12+.09*sin(s.x*3.)+.05*(fb(s*9.)-.5));c*=1.-.55*smoothstep(.055,.01,v)*smoothstep(.95,.5,abs(s.x-t*.012));c=mix(c,vec3(1.,.95,.92),smoothstep(1.02,1.1,s.y+k*.16));c=mix(c,vec3(1.),smoothstep(1.2,1.26,-s.y+k*.12));c*=.12+1.05*li;c+=vec3(1.,.6,.4)*rim*.4;}
    else if(id<6.5){float y=s.y*7.+(fb(vec2(s.x*3.+t*.05,s.y*9.))-.5)*1.3;float k=ns(vec2(1.,y))*.6+ns(vec2(4.,y*2.7))*.4;c=mix(vec3(.55,.25,.14),vec3(1.,.9,.74),smoothstep(.24,.7,k));c=mix(c,vec3(.85,.5,.3),smoothstep(.6,.8,ns(vec2(s.x*5.+t*.09,y*2.)))*.35);
      vec2 g=vec2((s.x-t*.012-.32)*1.05,s.y+.36);float q=length(g*vec2(1.,1.75));float w=fb(vec2(atan(g.y,g.x)*1.4+q*16.-t*.5,q*9.));c=mix(c,mix(vec3(.72,.16,.08),vec3(.98,.55,.32),w),smoothstep(.36,.29,q));c=mix(c,vec3(1.,.93,.8),smoothstep(.05,.0,abs(q-.37))*.6);c*=.14+1.*li;c+=vec3(1.,.7,.45)*rim*.3;}
    else if(id<7.5){float y=s.y*6.5+(fb(vec2(s.x*2.+t*.03,s.y*6.))-.5)*.4;c=mix(vec3(.66,.46,.27),vec3(1.,.92,.7),smoothstep(.2,.75,ns(vec2(2.,y))*.7+ns(vec2(7.,y*2.4))*.3));c*=.16+1.*li;
      vec2 q=mat2(.95,.31,-.31,.95)*m;float e=length(q*vec2(1.,3.9)),f=smoothstep(1.28,1.34,e)*smoothstep(2.42,2.36,e);float g=.35+.65*ns(vec2(e*13.,1.));g*=1.-.93*smoothstep(.05,.02,abs(e-1.98));g*=.7+.3*ns(vec2(e*60.,5.));
      float back=q.y>0.?1.-al:1.;c*=1.-.5*al*smoothstep(.12,.0,abs(q.y-.16+q.x*q.x*.05));float sh=q.y>0.&&q.x>.1&&abs(q.y*3.9)<1.5?.45:1.;vec3 rc=mix(vec3(.72,.55,.38),vec3(1.,.93,.76),ns(vec2(e*8.,9.)))*sh;float ra=f*g*back;c=mix(c*al,rc,ra);al=max(al,ra);return vec4(c/max(al,.001)*mix(1.,al,0.),al);}
    else if(id<8.5){c=mix(vec3(.42,.8,.84),vec3(.86,1.,.98),smoothstep(-1.1,1.,s.y*.6+s.x*.5-t*.006+(fb(s*vec2(1.5,3.))-.5)*.35));c*=.2+.9*li;c+=vec3(.6,1.,1.)*rim*.5;
      vec2 q=mat2(.2,.98,-.98,.2)*m;float e=length(q*vec2(1.,4.6));float f=smoothstep(.018,.0,abs(e-1.62))+smoothstep(.01,.0,abs(e-1.5))*.6+smoothstep(.01,.0,abs(e-1.78))*.5;f=clamp(f,0.,1.)*(q.y>0.?1.-al:1.);c=mix(c*al,vec3(.9,1.,1.),f*.85);al=max(al,f*.85);return vec4(c/max(al,.001),al);}
    else if(id<9.5){vec2 q=vec2(s.x*1.6+t*.05,s.y*6.);float k=fb(q+fb(q)*.9);c=mix(vec3(.04,.12,.5),vec3(.25,.52,1.),smoothstep(.25,.75,k));c=mix(c,vec3(.95,.98,1.),smoothstep(.62,.78,fb(vec2(s.x*2.2+t*.07,s.y*17.)))*.7);vec2 g=vec2(s.x-t*.012+.2,s.y+.3);c=mix(c,vec3(.02,.05,.24),smoothstep(.3,.18,length(g*vec2(1.,2.1)))*.9);c*=.14+1.05*li;c+=vec3(.35,.6,1.)*rim*.8;}
    else if(id<10.5){vec2 q=mat2(.86,.5,-.5,.86)*m;q.y*=2.5;float r=length(q),b=atan(q.y,q.x);float ar=.5+.5*cos(2.*b-log(r+.06)*5.2-t*.05);float d=fb(q*3.5+vec2(t*.01,0.));float g=exp(-r*1.35)*(.25+1.5*pow(ar,1.6)*(.35+d))+exp(-r*r*16.)*2.2;g*=1.-.6*smoothstep(.56,.75,fb(q*6.+4.))*smoothstep(.2,.5,r)*(1.-ar);
      c=mix(vec3(.42,.3,1.),vec3(1.,.55,.9),smoothstep(1.5,.4,r));c=mix(c,vec3(1.,.94,.82),exp(-r*r*7.));c+=vec3(.9,.9,1.)*step(.965,hs(floor(m*42.)))*smoothstep(.42,.05,length(fract(m*42.)-.5))*smoothstep(2.,.3,r)*(.6+.4*sin(t*3.+m.x*60.));g=clamp(g,0.,1.6)*smoothstep(2.35,1.4,r);return vec4(c*max(1.,g),clamp(g,0.,1.));}
    else if(id<11.5){vec2 q=mat2(.985,.17,-.17,.985)*m;float r=length(q),b=atan(q.y,q.x);float hole=smoothstep(.62,.605,r);float w=fb(vec2(b*2.2-t*.5+4./(r+.2),r*9.));float halo=smoothstep(.62,.68,r)*exp(-(r-.66)*4.8)*(.55+.9*w);float ph=smoothstep(.028,.0,abs(r-.645));
      float e=length(q*vec2(1.,8.5));float dk=smoothstep(.62,.95,e)*smoothstep(2.6,1.,e)*(.45+.95*fb(vec2(e*6.-t*.6,b*1.5+q.x)));dk*=q.y<.03?1.:1.-hole;float dop=1.+.65*smoothstep(1.4,-1.4,q.x)-.2;float g=(halo*(1.-hole)+ph*1.3+dk*1.25)*dop;c=mix(vec3(1.,.42,.1),vec3(1.,.93,.75),clamp(g*.85,0.,1.));float o=clamp(g,0.,1.);float A=max(hole,o);return vec4(c*o*max(1.,g*.9)/max(A,.001),A);}
    else if(id<12.5){float w=fb(vec2(a*1.9+log(R+.05)*2.6+t*.25,log(R+.05)*3.-t*.55));float g=exp(-R*1.05)*(.2+1.7*smoothstep(.35,.8,w));float co=smoothstep(.62,.5,R);c=mix(vec3(.45,.55,1.),vec3(1.),clamp(g+co,0.,1.));float rg=smoothstep(.05,.0,abs(R-.72))*.8+smoothstep(.03,.0,abs(R-1.05))*.4;return vec4(c,clamp(g*smoothstep(2.6,1.4,R)+co+rg,0.,1.));}
    else if(id<13.5){float an=fract(a/6.28318+.5);float tk=abs(fract(an*12.+.5)-.5),tm2=abs(fract(an*60.+.5)-.5);c=mix(vec3(.05,.2,.22),vec3(.13,.36,.36),fb(m*3.))+.05*sin(R*70.);vec3 go=mix(vec3(.72,.46,.18),vec3(1.,.87,.55),li);float o=smoothstep(.86,.875,R)*al;o=max(o,smoothstep(.055,.04,tk)*smoothstep(.62,.64,R)*smoothstep(.82,.8,R));o=max(o,smoothstep(.16,.1,tm2)*smoothstep(.76,.77,R)*smoothstep(.82,.81,R));o=max(o,smoothstep(.012,.005,abs(R-.58)));
      float gs=smoothstep(.02,.0,abs(R-.3-.022*sign(sin(a*14.+t*.4))));o=max(o,gs*.7);for(int i=0;i<3;i++){float f=float(i),h=-t*(.1+f*f*.55)+1.;vec2 u=vec2(sin(h),cos(h));float l=dot(m,u),k=abs(dot(m,vec2(u.y,-u.x)));o=max(o,smoothstep(.045-f*.013,.03-f*.012,k)*step(-.12,l)*step(l,.44+f*.15));}o=max(o,smoothstep(.07,.055,R));
      float te=smoothstep(1.1,1.085,R)*step(0.,sin(a*24.-t*.3))*smoothstep(.98,1.,R);c=mix(c,go,o);c=mix(c,go*.8,te*(1.-al));return vec4(c,max(al,te));}
    else if(id<14.5){float gl=step(.93,hs(vec2(floor(t*7.),3.)));m.x+=gl*(hs(vec2(floor(m.y*14.),floor(t*20.)))-.5)*.5;R=length(m);al=smoothstep(1.02,.9,R);float k=.5+.5*fb(m*2.2+3.);c=vec3(.8,.86,.8)*k*(.72+.28*n.z);vec2 w=m+(vec2(fb(m*2.6+1.),fb(m*2.6+8.))-.5)*.16;w.y+=.012*sin(t*.5);vec2 e1=(w-vec2(-.33,.19))*vec2(1.1,.74),e2=(w-vec2(.3,.15))*vec2(1.,.66),q=(w-vec2(.03,-.47))*vec2(.62,1.25+.25*sin(t*.31));
      float so=exp(-dot(e1,e1)*19.)+exp(-dot(e2,e2)*17.),co=smoothstep(.17,.05,length(e1))+smoothstep(.18,.05,length(e2)),mo=exp(-dot(q,q)*22.)*.7+smoothstep(.17,.06,length(q)),no=exp(-pow((w.x-.02)*8.,2.)-pow((w.y+.13)*4.2,2.))*.38;
      float vis=.45+.55*smoothstep(.3,.7,ns(vec2(t*.3,1.)));c*=mix(vec3(1.),vec3(1.02,.98,.9),.5);c*=1.-clamp(so*.55+co*.6+mo*.85+no,0.,.985)*vis;c*=1.-.3*smoothstep(.45,1.,abs(m.x))*smoothstep(.6,-.4,m.y);c+=vec3(.95,1.,.9)*(smoothstep(.028,.008,length(e1-vec2(.02,.01)))+smoothstep(.028,.008,length(e2-vec2(.02,.01))))*vis*step(.6,ns(vec2(t*.21,5.)));c*=.82+.18*sin(gl_FragCoord.y*1.7)+(hs(gl_FragCoord.xy*.37+t)-.5)*.2;return vec4(c,al);}
    else if(id>15.5){
      if(id<16.5){float y=m.y*.5+.5;c=mix(vec3(1.,.22,.62),vec3(1.,.9,.42),smoothstep(.05,.95,y));float k=fract(m.y*5.5+t*.12),w=smoothstep(.35,-1.05,m.y)*.62;float cut=m.y<.35?smoothstep(w-.03,w+.03,k):1.;al=smoothstep(1.01,.985,R);float ha=exp(-max(0.,R-1.)*2.6)*.38*smoothstep(2.6,1.3,R);return vec4(mix(vec3(1.,.3,.7),c*1.12,al*cut),max(al*cut,ha*(1.-al)));}
      else if(id<17.5){float q=fract(a/6.28318*4.+R*1.25-t*.03);float k=smoothstep(.0,.03,q)*smoothstep(.53,.5,q);c=mix(vec3(1.,.97,.95),vec3(1.,.4,.66),k);c*=.72+.34*li;c=mix(c,vec3(1.),smoothstep(.16,.05,length((m-vec2(-.42,.5))*vec2(.7,1.3)))*.85);c=mix(c,vec3(1.,.85,.5),smoothstep(.06,.02,abs(R-.965)));}
      else if(id<18.5){float w=fb(vec2(a*3.+t*.3,R*3.-t*.4)),e=R+(w-.5)*.22;float co=smoothstep(1.,.72,e);float ry=pow(ns(vec2(a*7.+t*.15,t*.1)),2.)*smoothstep(2.7,.7,R)*.75;c=mix(vec3(.55,1.,.95),vec3(1.),co);return vec4(c,clamp(co+ry*(1.-co)+exp(-R*1.6)*.35*smoothstep(2.7,1.5,R),0.,1.));}
      else if(id<19.5){vec2 p=mat2(.88,.47,-.47,.88)*m;float z=n.z;float b=atan(p.x,z*.9+p.y*.42)+t*.05;float yy=p.y*.9-z*.42;float pr=acos(clamp(yy,-1.,1.));float se=mod(floor((b/6.28318+1.)*6.),6.);c=se<1.?vec3(1.,.3,.24):se<2.?vec3(1.):se<3.?vec3(.2,.58,.95):se<4.?vec3(1.):se<5.?vec3(1.,.8,.18):vec3(1.);c=mix(c,vec3(1.),smoothstep(.27,.25,min(pr,3.14159-pr)));c*=.42+.68*li;c+=.5*smoothstep(.2,.05,length(m-vec2(-.42,.48)));}
      else if(id<20.5){float b=a+t*.03,k=abs(cos(b*2.5));float ed=.5+.47*pow(k,.55)-.13*smoothstep(.16,.0,abs(fract(b*.79577+.0)-.5)*.0+abs(sin(b*2.5))*.5)*step(.0,1.);float o=smoothstep(ed+.015,ed-.015,R);c=mix(vec3(1.,.5,.7),vec3(1.,.9,.95),smoothstep(.1,.75,R));c*=.9+.12*ns(vec2(b*26.,R*3.));c*=1.-.28*smoothstep(.16,.0,k)*smoothstep(.15,.6,R);float st=0.;for(int i=0;i<10;i++){float f=float(i)*.62832+.3+t*.03;vec2 u=vec2(cos(f),sin(f));float l=dot(m,u);st=max(st,smoothstep(.016,.006,abs(dot(m,vec2(-u.y,u.x))))*step(0.,l)*step(l,.34));st=max(st,smoothstep(.045,.03,length(m-u*.35)));}c=mix(c,vec3(1.,.84,.35),st);c=mix(c,vec3(.95,.62,.25),smoothstep(.1,.08,R));return vec4(c*(.85+.2*li),max(o,exp(-R*2.)*.0));}
      else{float w=fb(vec2(a*3.2,R*1.6-t*.22)),f=pow(ns(vec2(a*5.5+2.,t*.07)),1.6);float ho=smoothstep(.985,.965,R);float co=exp(-max(0.,R-.97)*(3.4-2.2*f))*(.55+.75*w)*smoothstep(2.8,1.5,R);float rg=smoothstep(.07,.0,abs(R-.985));c=mix(vec3(1.,.42,.12),vec3(1.,.95,.78),clamp(co*.9+rg,0.,1.));c=mix(c,vec3(.035,.015,.03),ho*(1.-rg*.6));float di=smoothstep(.16,.02,length(m-vec2(.7,.69)));c+=vec3(1.,.95,.85)*di*1.6;return vec4(c,clamp(ho+co+rg+di,0.,1.));}}
    else{vec2 g=vec2(sin(t*.37)*.16,sin(t*.23)*.08);float bl=smoothstep(.985,1.,sin(t*.7))*1.;float lid=(1.-bl)*(.78-.42*m.x*m.x);float r=length(m-g),b=atan(m.y-g.y,m.x-g.x);vec3 ir=mix(vec3(.2,.55,1.),vec3(1.,.62,.9),smoothstep(.2,.52,r));ir*=.75+.5*ns(vec2(b*9.,r*4.));c=vec3(1.,.98,1.)-.22*vec3(.5,.7,.3)*R;c=mix(c,ir,smoothstep(.53,.5,r));c=mix(c,vec3(.05,.03,.13),smoothstep(.25,.22,r)+smoothstep(.035,.0,abs(r-.515))*.7);c=mix(c,vec3(1.),smoothstep(.09,.06,length(m-g-vec2(-.13,.15)))+smoothstep(.04,.02,length(m-g-vec2(.12,-.1))));
      vec3 sk=mix(vec3(1.,.72,.88),vec3(.72,.82,1.),smoothstep(-1.,1.,m.y+m.x*.3))*(.72+.3*li);float in_=smoothstep(lid+.012,lid-.012,abs(m.y));c=mix(sk,c,in_);c=mix(c,vec3(.35,.12,.4),smoothstep(.05,.0,abs(abs(m.y)-lid))*step(R,.96));c+=.25*rim;}
    return vec4(c,al);}`;
  const sky = () => mk({ side: T.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: ORB + `varying vec3 d;
    float ridge(float a,float k,float s){a=a*k+uScroll*s;return ns(vec2(a,3.))*.62+ns(vec2(a*2.3,9.))*.27+ns(vec2(a*6.1,5.))*.11;}
    void main(){vec3 r=normalize(d);float e=r.y,a=atan(r.z,r.x);vec3 hc=fogc(r);
      vec3 c=mix(hc,uTop,smoothstep(0.,1.,pow(clamp(e*1.75,0.,1.),.62)));
      float sd=acos(clamp(dot(r,uSun),-1.,1.));
      float st=max(uStar,uNight);
      if(st>.01){vec2 g=vec2(a*60.,e*60.);vec2 i=floor(g);float h=hs(i);vec2 o=fract(g)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.7;
        c+=vec3(.85,.9,1.)*step(.86,h)*smoothstep(.13*h,.0,length(o))*st*smoothstep(.02,.25,e)*(.6+.4*sin(uTime*2.+h*90.));}
      if(uMat.w>.01){float n=ns(vec2(a*5.,e*7.+1.))*.6+ns(vec2(a*13.,e*17.))*.4;
        c+=uMat.w*(vec3(.42,.12,.6)*smoothstep(.45,.95,n)+vec3(.05,.35,.5)*smoothstep(.5,1.,ns(vec2(a*4.+9.,e*9.))))*.7;
        vec2 q=vec2(a+.52,e-.27)*mat2(.94,.34,-.34,.94);float R=length(q);
        float ring=length(q*vec2(1.,4.6));float ok=step(uMoon,1.5),body=smoothstep(.075,.073,R)*ok;
        vec3 pc=mix(vec3(.13,.09,.36),vec3(1.,.72,.86),smoothstep(-.06,.09,q.x+q.y*.7))*(.85+.15*sin(q.y*190.));
        float rg=ok*smoothstep(.1,.104,ring)*smoothstep(.17,.165,ring)*(.45+.55*ns(vec2(ring*160.,1.)));
        c=mix(c,vec3(.9,.8,1.),rg*.7*uMat.w*(q.y>0.?1.-body:1.));c=mix(c,pc,body*uMat.w*(q.y<0.?1.-rg*.8:1.));}
      float cl=ns(vec2(a*4.+uTime*.006,e*24.))*.6+ns(vec2(a*11.-uTime*.01,e*52.))*.4;
      cl=smoothstep(.5,.85,cl)*smoothstep(.015,.09,e)*smoothstep(.5,.16,e);
      c=mix(c,mix(uHor,uSunC,.55*exp(-sd*2.)),cl*.6*(1.-uMat.w*.8)*(1.-uNight*.7));
      float day=1.-uNight;
      float disc=smoothstep(uBr+.002,uBr-.0005,sd);if(uMoon>9.5&&uMoon<12.5)disc=0.;
      if(uMoon<1.5)c=mix(c,mix(uSunC,mix(uGlow,uHor,.45),smoothstep(.03,-.09,r.y-uSun.y)*.7)*(uMoon<.5?vec3(1.35,1.2,.95):vec3(1.)),disc*day);
      if(uMoon>.5&&uMoon<1.5){vec2 m=vec2(a-atan(uSun.z,uSun.x),r.y-uSun.y)/.09;float k=ns(m*1.5+4.)*.65+ns(m*4.+9.)*.35;float cr=smoothstep(.5,.72,k)*.3+smoothstep(.25,1.15,length(m-vec2(-.45,.35)))*.38;c=mix(c,mix(uSunC,uTop+uHor*.35,cr),disc*day);}
      c+=uSunC*(uHz*.7+.3)*(exp(-sd*7.)*.24+exp(-max(sd-uBr,0.)*20.)*.2*(1.-disc))*day*(1.-disc*.75);
      if(uMoon<.5&&sd<uBr*1.6){vec3 sr=normalize(vec3(-uSun.z,0.,uSun.x)),su=cross(sr,uSun);vec2 m=vec2(dot(r,sr),dot(r,su))/sin(uBr);float rr=dot(m,m);if(rr<1.){float z=sqrt(1.-rr);vec3 s=vec3(m,z);vec3 wp=(N3(s*.35+uTime*.008).rgb-.5);float a=N3(s*.8+wp*.5+vec3(0.,uTime*.015,0.)).r,b=N3(s*2.6+wp+uTime*.02).g,e=N3(s*7.-uTime*.03).b;float f=(1.-abs(a*2.-1.))*.45+b*.35+e*.25;vec3 k=mix(vec3(.95,.2,.02),vec3(1.7,.72,.12),smoothstep(.34,.72,f));k=mix(k,vec3(2.3,1.6,.65),smoothstep(.7,.95,f));k*=.55+.6*z;k=mix(k,uSunC*vec3(.5,.14,.04),smoothstep(.2,.12,N3(s*1.3+.4).a)*.7);c=mix(c,k,smoothstep(1.,.985,rr)*day*smoothstep(.1,.2,uBr));}else{float an=atan(m.y,m.x),q=sqrt(rr)-1.;float fl=N3(vec3(cos(an)*.8,sin(an)*.8,q*.6-uTime*.05)).r*.6+N3(vec3(cos(an)*2.4,sin(an)*2.4,q*1.2-uTime*.09)).g*.4;c+=uSunC*vec3(1.,.55,.25)*smoothstep(.55*fl,.0,q)*fl*1.1*day*smoothstep(.1,.2,uBr);}}
      if(uMoon>1.5&&sd<uBr*2.9){vec3 sr=normalize(vec3(-uSun.z,0.,uSun.x)),su=cross(sr,uSun);vec4 o=orb(vec2(dot(r,sr),dot(r,su))/uBr,uMoon);c=mix(c,mix(o.rgb*(uMoon>11.5&&uMoon<12.5?1.7:1.),uHor,.06),o.a*day);}
      float m1=ridge(a,7.,.00022)*.085-.012,m2=ridge(a+4.,11.,.0005)*.06-.02;
      c=mix(c,mix(hc,mix(uTop,uShade,.35),.34),smoothstep(0.,.0022,m1-e));
      c=mix(c,mix(hc,mix(uTop,uShade,.6),.55),smoothstep(0.,.0022,m2-e));
      c=mix(c,hc,smoothstep(.03,-.025,e));
      gl_FragColor=vec4(c,1.);}` });

  const land = () => mk({ side: T.DoubleSide,
    vertexShader: EAT + `attribute float aS,aL;varying vec3 w,n;varying float s,l;void main(){l=aL;vec4 q=modelMatrix*vec4(position,1.);q.xyz=eat(q.xyz);w=q.xyz;n=normal;s=aS;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w,n;varying float s,l;
    void main(){vec3 rel=w-cameraPosition;float d=length(rel);vec3 V=-rel/d;vec3 N=normalize(n);vec2 p=vec2(mod(w.x,2600.),w.z);
      float near=exp(-d*.011),w1=ns(p*.11);
      float rp=sin((p.x*.95+p.y*.42+w1*7.)*2.1);float R=max(uRip,.9)*(1.-.75*max(uMat.z,uMat2.w));N=normalize(N+vec3(rp*.13,0.,rp*.05)*R*near);
      float sw=shd(w),dif=dot(N,L),li=smoothstep(-.12,.86,dif)*mix(.3,1.,sw);
      vec3 c=mix(uShade,uLit*1.06,li)*(1.+rp*.045*R*near);c+=mix(uLit,uGlow,.5)*.055*smoothstep(.1,1.,rp)*R*near*smoothstep(.3,.05,dot(c,vec3(.333)));
      c=mix(c,c*c*1.15,.22*(1.-ns(p*.035)));
      c+=(hs(floor(p*9.))-.5)*.045*near*uRip;
      vec3 sf=normalize(vec3(uSun.x,.12,uSun.z));
      float fr=pow(1.-max(dot(N,V),0.),3.2);
      c+=uSunC*uHz*fr*(.2+.5*pow(max(dot(-V,sf),0.),4.))*(1.-uNight*.8);
      float sp=pow(max(dot(reflect(-sf,N),V),0.),mix(14.,60.,uMat.x));
      c+=uSunC*sp*sw*(.16+uMat.x*.7)*(uHz*.6+.4)*(1.-uNight);
      float gl=step(.992,hs(floor(p*3.2)))*smoothstep(.3,.05,length(fract(p*3.2)-.5))*near;c+=uSunC*gl*.7*(.5+.5*sin(uTime*3.+p.x*4.+p.y*7.))*(uRip+uMat.x+uMat.w);
      if(uMat.x>.01){float k=abs(ns(p*.09)-.5)+abs(ns(p*.23+4.)-.5)*.4;c+=uMat.x*vec3(.55,.9,1.)*smoothstep(.035,.0,k)*.35;c=mix(c,uGlow*.55+uShade*.35,uMat.x*.25*(1.-li));}
      if(uMat.y>.01){vec2 g=p*.13,ig=floor(g),fg=fract(g);float a1=9.,a2=9.;
        for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y));vec2 h=vec2(hs(ig+o),hs(ig+o+17.));float q=length(o+h-fg);if(q<a1){a2=a1;a1=q;}else if(q<a2)a2=q;}
        float cr=a2-a1,hot=ns(p*.05+uTime*.12);c*=1.-uMat.y*.45*smoothstep(.22,.05,cr);c+=uMat.y*uGlow*(smoothstep(.06,.0,cr)*2.6+smoothstep(.3,.0,cr)*.28)*smoothstep(.3,.75,hot);}
      if(uMat.z>.01){vec2 g=p/5.2;vec2 f=abs(fract(g)-.5);float ch=mod(floor(g.x)+floor(g.y),2.);c=mix(c,mix(vec3(1.,.62,.8),vec3(.62,.86,1.),.5+.5*sin(p.x*.02))*(.62+.42*li),uMat.z*ch*.62*exp(-d*.004));
        c+=uMat.z*.18*smoothstep(.47,.5,max(f.x,f.y))*near;}
      if(uMat.w>.01){float q=abs(fract(w.y*.42)-.5);c+=uMat.w*uGlow*smoothstep(.055,.0,q)*.42*exp(-d*.008);
        vec2 g=p*.55;vec2 i=floor(g);c+=uMat.w*step(.93,hs(i))*smoothstep(.13,.0,length(fract(g)-.5))*(.5+.5*sin(uTime*2.+hs(i+2.)*40.));}
      if(uMat2.x>.01){float k=ns(vec2(p.x*.018+ns(p*.045)*1.6-uTime*.1,p.y*.075));float k2=ns(vec2(p.x*.05-uTime*.2,p.y*.24)+k*3.);c=mix(c,mix(mix(uShade,uLit,.35+.3*li),mix(uLit,vec3(1.),.35)*(.55+.5*li),smoothstep(.25,.75,k*.7+k2*.3)),uMat2.x*.3*exp(-d*.003));}
      if(uMat2.y>.01)c*=1.+uMat2.y*cra(p*.082)*.26*exp(-d*.007)+uMat2.y*cra(p*.3+5.)*.06*near;
      if(uMat2.z>.01){float g=ns(p*vec2(1.6,4.2))*.6+ns(p*vec2(4.,9.))*.4;float wv=ns(vec2(p.x*.05-uTime*.55,p.y*.04));c*=1.+uMat2.z*((g-.5)*.2*near+(wv-.5)*.14);vec2 q=p*.8,i=floor(q);float h=hs(i);float fl=step(.9,h)*smoothstep(.2,.1,length(fract(q)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.5))*near;c=mix(c,h>.95?vec3(1.):uGlow,fl*uMat2.z);}
      if(uMat2.w>.01){vec2 q=vec2(w.x/6.5,l/6.5),f=abs(fract(q)-.5);float ln=smoothstep(.47,.5,max(f.x,f.y));c+=uMat2.w*uGlow*ln*.38*exp(-d*.006);vec2 i=floor(q*2.);float h=hs(mod(i,vec2(400.)));c+=uMat2.w*mix(uGlow,vec3(1.),h*.4)*step(.86,h)*smoothstep(.3,.1,length(fract(q*2.)-.5))*(.55+.45*sin(uTime*1.4+h*80.))*exp(-d*.006)*smoothstep(5.,9.,abs(l));}
      c+=(uLit*.75+.12)*plit(w,N);
      float az=abs(l),dn=smoothstep(.1,.38,-s);
      float ed=smoothstep(3.1,1.6,az),cv=fract(w.x*.11+az*.13-uTime*1.5);
      float pt=ed*dn*(.5+.5*smoothstep(.35,.85,cv)*smoothstep(1.,.86,cv))*uPath*exp(-d*.0035);
      c=mix(c,uPc*1.25,clamp(pt,0.,.95));
      c=mix(c,c*.72,smoothstep(.5,0.,abs(az-2.9))*(1.-dn*.6)*.8*uPath*exp(-d*.006));
      vec2 q=(w.xz-uP.xy);float hgt=uP.z;float sh=smoothstep(1.,.15,length(q/vec2(3.+hgt*.05,3.8+hgt*.05)));
      c=mix(c,c*.32,sh*.75/(1.+hgt*.03));
      vec2 lq=w.xz-uLand.xy;float lr=length(lq);
      c=mix(c,mix(vec3(1.),uGlow,.4),uLand.z*(smoothstep(.55,.2,abs(lr-3.4))+smoothstep(1.2,.6,lr)*uLand.w));
      c=mix(c,c*vec3(.3,.36,.6),uNight*.7);
      gl_FragColor=vec4(fog(c,rel),1.);}` });

  const prop = () => mk({ side: T.DoubleSide,
    vertexShader: EAT + `attribute float aE;varying vec3 w,nn;varying float e,y;void main(){nn=mat3(modelMatrix)*normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;e=aE;y=position.y;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w,nn;varying float e,y;void main(){vec3 N=normalize(nn),F=normalize(cross(dFdx(w),dFdy(w)));if(dot(F,F)<.5||dot(N,N)<.5)N=F;vec3 rel=w-cameraPosition;if(dot(N,rel)>0.)N=-N;
      vec4 t1=N3(w*.11),t2=N3(w*.43);N=normalize(N+(t1.rgb-.5)*.7+(t2.gba-.5)*.5);vec3 V=-normalize(rel);
      float li=smoothstep(-.2,.9,dot(N,L))*mix(.35,1.,shd(w));vec3 c=mix(mix(uShade*.8,uProp,.3),mix(uProp,uLit,.35)*1.1,li);
      c*=.72+.5*mix(t1.a,t2.r,.4);c+=(uSunC*.5+.1)*pow(max(dot(N,normalize(L+V)),0.),38.)*li*.7;c+=uHor*pow(1.-max(dot(N,V),0.),4.)*.35;c+=(uProp+.15)*plit(w,N);c=mix(mix(uShade,uLit,.35),c,smoothstep(-3.,5.,y));
      vec3 sf=normalize(vec3(uSun.x,.1,uSun.z));c+=uSunC*pow(max(dot(N,sf),0.),2.)*.35*(1.-uNight);
      float g=max(e,0.);if(e<-.5){vec3 h=e<-2.5?vec3(.34,.2,.16):.56+.44*cos(6.2832*(-e-1.+vec3(0.,.33,.67)));c=mix(h*mix(uShade,vec3(.5),.4),h*mix(uLit,vec3(1.),.7),li)*(.85+.3*t1.a)+uSunC*.25*pow(max(dot(N,normalize(L+V)),0.),24.)*li+h*plit(w,N);}c=mix(c,uGlow*1.5,g);c=mix(c,c*vec3(.3,.36,.6),uNight*.7*(1.-g));gl_FragColor=vec4(fog(c,rel),1.);}` });

  const spirit = () => mk({ side: T.DoubleSide, transparent: true, uniforms: { uAx: u(new T.Vector3(0,1,0)), uF: u(1.6), uK: u(4), uAmp: u(2), uSil: u(0), uBel: u(0), uA: u(1), uC1: u(c('#1b2a5e')), uC2: u(c('#ffffff')) },
    vertexShader: `attribute vec2 a;uniform vec3 uAx;uniform float uF,uK,uAmp,uTime;varying vec3 w,o,n,m;varying float t;
      void main(){m=normal;vec3 p=position+uAx*sin(uTime*uF-a.y*uK)*a.x*uAmp;o=position;t=a.y;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `uniform vec3 uC1,uC2;uniform float uSil,uA,uBel;varying vec3 w,o,n,m;varying float t;
      void main(){vec3 rel=w-cameraPosition,V=-normalize(rel),N=normalize(n);float nv=abs(dot(N,V)),fr=pow(1.-nv,2.);if(dot(N,V)<0.)N=-N;
        float li=smoothstep(-.5,1.,dot(N,L));vec3 c=mix(uC1*.55,mix(uC1,uC2,.42),li);
        c+=uC2*fr*.95;
        vec2 g=vec2(o.x*1.5+o.z*.7,o.y*1.5+o.z*1.1);vec2 i=floor(g);float h=hs(i+40.);
        c+=uC2*step(.8,h)*smoothstep(.24,.02,length(fract(g)-.5))*(.5+.5*sin(uTime*2.4+h*60.))*1.2;
        float be=uBel*smoothstep(-.35,-.6,m.y)*step(-6.,o.x);c=mix(c,uC2*(.5+.3*li)*(.72+.28*smoothstep(-.3,.3,sin(o.z*9.))),be*.8);c+=uC2*(.25-uBel*.17)*smoothstep(.93,1.,sin(o.x*1.7-uTime*1.8));
        if(t>5.)c=uC2*1.05;
        vec3 sc=mix(uTop*.35,uHor,.12)+uHor*fr*.35;c=mix(c,sc,uSil);
        gl_FragColor=vec4(mix(c,fog(c,rel),.45),uA*mix(.9+.1*fr,1.,uSil));}` });

  const ray = () => mk({ side: T.DoubleSide, uniforms: { uFold: u(0), uFlap: u(0), uC1: u(c('#fff')), uC2: u(c('#fff')), uC3: u(c('#fff')), uPt: u(0), uHit: u(0) },
    vertexShader: `attribute vec2 a;uniform float uFold,uFlap,uTime;varying vec3 w,o,n;varying float k;
      void main(){vec3 p=position;float s=clamp(abs(p.z)/3.4,0.,1.),sg=sign(p.z);k=a.x;o=p;
        float fl=sin(uTime*9.-s*2.2)*uFlap;float lift=(1.-uFold)*s*s*.95+fl*s*s*.8-uFold*s*s*1.25;
        p.z*=mix(1.,.5,uFold*s);p.x-=uFold*s*1.15;p.y+=lift;
        if(p.x<-1.3&&a.x<.5){float q=(-1.3-p.x);p.z+=sin(uTime*5.-q*1.3)*q*.1;p.y+=sin(uTime*3.6-q)*q*.07;}
        vec3 nn=normal;nn.z-=sg*(1.9*s*(1.-uFold)-2.4*s*uFold)*step(.05,s)*.6*sign(nn.y);
        vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;n=mat3(modelMatrix)*nn;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `uniform vec3 uC1,uC2,uC3;uniform float uPt,uHit;varying vec3 w,o,n;varying float k;
      void main(){vec3 rel=w-cameraPosition,V=-normalize(rel),N=normalize(n);if(dot(N,V)<0.)N=-N;
        vec4 tt=N3(o*.35);N=normalize(N+(tt.rgb-.5)*.35);float s=abs(o.z)/3.4,top=step(0.,n.y);float li=smoothstep(-.35,.9,dot(N,L));vec3 b=uC1;float g=0.;
        if(uPt<.5){float r=length(vec2(o.x+.15,o.z*.8));b=mix(uC1,uC2,smoothstep(.55,.62,s)*.9);g=smoothstep(.07,.03,abs(r-.72))+smoothstep(.2,.16,length(vec2(o.x+.15,o.z)));}
        else if(uPt<1.5){float q=ns(vec2(o.x*2.2+uTime*.8,o.z*2.2));b=mix(uC1,uC2,smoothstep(.3,.75,q*.5+s*.6));g=smoothstep(.06,.0,abs(q-.52))*.9;}
        else if(uPt<2.5){vec2 h=fract(vec2(o.x*1.7,abs(o.z)*1.7))-.5;b=mix(uC1,uC2,step(.5,s));g=smoothstep(.06,.02,abs(length(h)-.27));}
        else if(uPt<3.5){b=mix(uC1,uC2,smoothstep(.2,1.,s));g=smoothstep(.9,1.,sin(o.x*7.+abs(o.z)*5.-uTime*4.))*.5;}
        else if(uPt<4.5){b=mix(uC1,uC2,smoothstep(.1,.9,s+ns(o.xz*3.)*.3));vec2 h=o.xz*4.5;g=step(.84,hs(floor(h)))*smoothstep(.3,.08,length(fract(h)-.5))*(.6+.4*sin(uTime*6.+o.x*9.));}
        else if(uPt>17.5){float r=length(vec2(o.x+.15,o.z));
          if(uPt<18.5){float y=abs(fract(s*2.6)-.5)*1.5-.75,d=abs(o.x+.25-y);b=mix(uC1,uC2,smoothstep(.34,.3,d)+smoothstep(.86,.9,s));g=smoothstep(.1,.03,d)*(.75+.25*sin(uTime*13.+s*9.));}
          else if(uPt<19.5){vec2 q=vec2(o.x+abs(o.z)*.7,o.x-abs(o.z)*.7)*1.7;vec2 f=abs(fract(q)-.5);b=mix(uC1,uC2,hs(floor(q)+3.)*.75*smoothstep(.1,.5,s)+s*.35);g=smoothstep(.455,.495,max(f.x,f.y))*.55+step(.94,hs(floor(o.xz*7.)))*smoothstep(.35,.1,length(fract(o.xz*7.)-.5))*(.5+.5*sin(uTime*4.+o.x*20.));}
          else if(uPt<20.5){float n1=ns(vec2(o.x*2.2+uTime*1.7,abs(o.z)*2.6))*.65+ns(vec2(o.x*5.+uTime*3.,abs(o.z)*5.))*.35;float h=s*.75+n1*.7-o.x*.16-.1;b=mix(uC1,uC2,smoothstep(.4,.62,h));g=smoothstep(.78,.98,h);}
          else if(uPt<21.5){vec2 q=vec2(o.x*1.35+.2,abs(o.z)*1.15);vec2 f=abs(fract(q)-.5);float l=smoothstep(.43,.48,max(f.x,f.y));b=mix(uC1,uC2,hs(floor(q)+9.)*.5)*(1.-.6*l);b*=1.-.4*smoothstep(.08,.04,length(f-.36));g=smoothstep(.1,.04,abs(r-.5))+smoothstep(.17,.1,r)+smoothstep(.05,.0,abs(s-.8))*.6;}
          else{float w=sin(s*10.-uTime*1.4+ns(o.xz*1.8)*4.)*.5+.5;b=mix(uC1,uC2,w*.75);vec2 e=vec2(o.x+.1,abs(o.z)-1.45);g=smoothstep(.5,.44,length(e))*smoothstep(.36,.42,length(e-vec2(.16,-.1)))+smoothstep(.06,.0,abs(r-.55))*.5+smoothstep(.95,1.,s);}}
        else if(uPt>16.5){vec2 q=floor(o.xz*2.3+9.);float r=length(vec2(o.x+.15,o.z));b=mix(uC1,uC2,mod(q.x+q.y,2.)*.8);b=mix(b,mix(uC2,uC1,.5+.5*sin(uTime+s*4.)),smoothstep(.6,1.,s));b=mix(b,vec3(1.),smoothstep(.62,.59,r));b=mix(b,uC2*.8,smoothstep(.4,.37,r));b=mix(b,vec3(.06,.03,.14),smoothstep(.2,.17,r));g=smoothstep(.05,.0,abs(r-.64))*.9;}
        else if(uPt>15.5){float q=hs(floor(vec2(o.x*9.,o.z*22.))+floor(uTime*11.));float ln=.5+.5*sin(o.x*26.+uTime*3.);b=mix(uC1,uC2,.35+.5*step(.55,q)*ln);float e=length(vec2(o.x-.1,abs(o.z)-1.15)*vec2(1.,.8));b=mix(b,vec3(.01),smoothstep(.36,.26,e));g=smoothstep(.07,.03,e)+step(.985,q)*.6;}
        else if(uPt>14.5){float r=length(vec2(o.x+.15,o.z*.9)),q=atan(o.z,o.x+.15);b=mix(uC1,uC2,smoothstep(.72,.8,s));float tk=smoothstep(.12,.04,abs(fract(q*1.9099)-.5))*smoothstep(.72,.75,r)*smoothstep(.95,.92,r);float h1=uTime*.8,h2=uTime*.1;vec2 p=vec2(o.x+.15,o.z);float ha=smoothstep(.05,.02,abs(dot(p,vec2(-sin(h1),cos(h1)))))*step(0.,dot(p,vec2(cos(h1),sin(h1))))*step(r,.7)+smoothstep(.06,.03,abs(dot(p,vec2(-sin(h2),cos(h2)))))*step(0.,dot(p,vec2(cos(h2),sin(h2))))*step(r,.45);b=mix(b,uC2,smoothstep(.06,.02,abs(r-1.02)));g=clamp(tk+ha,0.,1.)+smoothstep(.05,.0,abs(fract(s*3.)-.5))*.35;}
        else if(uPt>13.5){float r=length(vec2(o.x+.15,o.z*.85));float w=ns(vec2(atan(o.z,o.x+.15)*2.+uTime*.9+3./(r+.2),r*5.));b=mix(uC1,uC2,smoothstep(.6,1.6,r)*.7);b=mix(vec3(step(.5,uC1.r)*1.25),b,smoothstep(.5,.6,r));g=smoothstep(.16,.0,abs(r-.66))*1.1+smoothstep(1.9,.7,r)*step(.66,r)*smoothstep(.45,.8,w)*.75;}
        else if(uPt>12.5){vec2 p=vec2(o.x+.15,o.z);float r=length(p),q=.5+.5*cos(2.*atan(p.y,p.x)-log(r+.1)*4.6+uTime*.5);b=mix(uC1,uC2,pow(q,2.)*smoothstep(3.4,.3,r));vec2 h=o.xz*5.;g=exp(-r*r*9.)+step(.88,hs(floor(h)))*smoothstep(.3,.05,length(fract(h)-.5))*(.5+.5*sin(uTime*4.+o.x*20.));}
        else if(uPt>11.5){float q=fract(s*3.2+.1);b=mix(uC1,uC2,smoothstep(.45,.5,q)*(.6+.4*ns(vec2(s*30.,o.x*2.))));float r=length(vec2(o.x+.15,o.z*.42));g=smoothstep(.05,.0,abs(r-.62))+smoothstep(.03,.0,abs(r-.74))*.7;}
        else if(uPt>10.5){float q=ns(o.xz*1.5+vec2(5.,2.))*.65+ns(o.xz*4.)*.35;b=mix(uC1*(.7+.5*q),uC2,smoothstep(.5,.54,q));float w=ns(o.xz*vec2(2.,3.6)+vec2(uTime*.15,8.));b=mix(b,vec3(1.),smoothstep(.62,.76,w)*.85);g=smoothstep(.93,1.,s)*.5;}
        else if(uPt>9.5){float y=o.x*2.6+ns(vec2(o.z*1.6+uTime*.25,o.x*2.))*1.5;b=mix(uC1,uC2,smoothstep(.3,.7,.5+.5*sin(y*3.)));float r=length(vec2(o.x+.35,(abs(o.z)-1.3)*.7));b=mix(b,uC3,smoothstep(.3,.24,r)*.8);g=smoothstep(.05,.0,abs(r-.32))*.6;}
        else if(uPt>8.5){b=mix(uC1,uC2,ns(o.xz*2.2)*.7+s*.3);b*=1.+cra(o.xz*1.7+3.)*.5;g=smoothstep(.93,1.,s)*.7+smoothstep(.72,.8,ns(o.xz*6.))*.25;}
        else if(uPt>7.5){float r=length(vec2(o.x+.15,o.z)),r2=length(vec2(o.x-.12,o.z-.22));float q=ns(o.xz*2.4+2.);b=mix(uC1,uC2,smoothstep(.55,.62,q)*.55+smoothstep(.75,1.,s)*.5);g=smoothstep(.72,.68,r)*smoothstep(.56,.6,r2);}
        else if(uPt>6.5){float q=abs(fract(s*4.5-.2)-.5),z=fract(o.x*2.6+floor(s*4.5-.2)*.37);b=mix(uC1,uC2,s);g=smoothstep(.2,.06,length(vec2(q*1.1,(z-.5)*.8)))*(.35+.65*smoothstep(.2,1.,sin(uTime*3.-s*6.)*.5+.5))*step(.1,s)+smoothstep(.06,.0,abs(o.z))*.4;}
        else if(uPt>5.5){b=mix(uC1,uC2,smoothstep(.5,.54,ns(o.xz*1.25+vec2(3.,7.))));b=mix(b,vec3(.07,.06,.1),smoothstep(.63,.66,ns(o.xz*1.8+11.)));}
        else{b=uC1;float r=length(vec2(o.x+.15,o.z));g=smoothstep(.12,.0,abs(r-.7))*1.2+smoothstep(.93,1.,s)*.6;b*=smoothstep(.3,.7,r)*.8+.2;}
        if(k>.5){b=k>1.5?vec3(1.):uC2;g=k>1.5?1.:0.;}
        b*=mix(1.,.62,smoothstep(.35,.95,dot(b,vec3(.333))));float sh0=mix(.55,1.,shd(w+N*.25));li*=sh0;vec3 c=b*mix(uShade*.5+.16,vec3(1.04),li)*(.88+.24*tt.a);c=mix(c*.72+uC2*.12,c,top);
        vec3 h2=normalize(L+V);c+=.5*pow(max(dot(N,h2),0.),60.)+.14*pow(max(dot(N,h2),0.),9.);{vec3 rr=reflect(-V,N);c+=mix(uHor,uTop,smoothstep(0.,.7,rr.y))*.3*(.15+pow(1.-abs(dot(N,V)),3.))*step(-.05,rr.y);}c+=(b+.1)*plit(w,N);
        c+=(uSunC*.5+uC3*.4)*pow(1.-abs(dot(N,V)),2.6)*(.85+uFl);
        c=mix(c,uC3*(1.5+uFl),clamp(g,0.,1.)*(.8+.2*uFl));c=mix(c,vec3(1.),uHit*.6);
        c=mix(c,c*vec3(.45,.5,.75),uNight*.6);gl_FragColor=vec4(c,1.);}` });

  const blend = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  // 빛기둥, 바람, 고리
  const beam = () => mk(Object.assign({ side: T.DoubleSide, uniforms: { uKd: u(0), uA: u(1) },
    vertexShader: `varying vec2 v;varying vec3 w,n;void main(){v=uv;n=mat3(modelMatrix)*normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `uniform float uKd,uA;varying vec2 v;varying vec3 w,n;void main(){float nv=abs(dot(normalize(n),normalize(cameraPosition-w)));float a;vec3 c=uGlow;
      if(uKd<.5)a=pow(nv,1.5)*(1.-v.y)*.5;
      else if(uKd<1.5){float q=fract(v.x*3.+v.y*1.6-uTime*.9);a=(smoothstep(.0,.1,q)*smoothstep(.34,.1,q))*.75*smoothstep(0.,.12,v.y)*(1.-v.y)*(.35+nv*.65);c=mix(uGlow,vec3(1.),.5);}
      else a=.95;
      float d=length(w-cameraPosition);a*=uA*exp(-pow(d/420.,2.));gl_FragColor=vec4(mix(c,vec3(1.),uKd>1.5?.35:0.)*a,a*(uKd>1.5?.8:.25));}` }, blend));

  const pts = () => mk(Object.assign({ uniforms: { uPx: u(1) },
    vertexShader: `attribute vec4 c;attribute vec2 z;uniform float uPx;varying vec4 k;varying float ad;void main(){k=c;ad=z.y;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(z.x*uPx/-q.z,uPx*.2);}`,
    fragmentShader: `varying vec4 k;varying float ad;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,ad>.5?.0:.45,r);a=(ad>.5?a*a:a)*k.a;gl_FragColor=vec4(k.rgb*a,a*(1.-ad));}` }, blend));

  const amb = () => mk(Object.assign({ uniforms: { uPx: u(1), uD: u(new T.Vector4()) },
    vertexShader: `uniform float uPx,uTime;uniform vec4 uD;uniform vec3 uO;varying float a;varying float h;void main(){vec3 B=vec3(110.,46.,80.);vec3 s=position*B;h=position.x;
      s+=uO*(.6+.8*position.y)+vec3(sin(uTime+position.x*40.),cos(uTime*.8+position.y*50.),sin(uTime*.7+position.z*30.))*1.2;
      vec3 q=mod(s-cameraPosition,B)-B*.5+vec3(cameraPosition.x+40.,cameraPosition.y,cameraPosition.z-22.);
      vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(3.,14.,-m.z)*smoothstep(95.,50.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=uD.w*uPx*(.16+.2*position.z)/-m.z;}`,
    fragmentShader: `varying float a,h;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.1,r)*a*.75;vec3 c=mix(uSunC,uGlow,step(.5,fract(h*7.)));gl_FragColor=vec4(c*k,k*.35);}` }, blend));

  const rib = () => mk(Object.assign({ side: T.DoubleSide, uniforms: { uC: u(c('#fff')) },
    vertexShader: `attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uC;varying float a;void main(){gl_FragColor=vec4(uC*a,a*.3);}` }, blend));

  const shard = () => mk({ vertexShader: `varying vec3 w;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));float l=.5+.5*dot(N,normalize(vec3(-.4,.7,.6)));gl_FragColor=vec4(mix(uGlow*.8,vec3(1.),l*l)*1.45,1.);}` });

  /* 진짜 재질: 색, 거칠기, 금속, 스스로 내는 빛을 꼭짓점마다 갖는다. 하늘이 비치고 그림자와 점 조명을 받는다 */
  const real = (o = {}) => mk({ side: T.DoubleSide, transparent: !!o.glass, uniforms: { uBump: u(o.bump === undefined ? .5 : o.bump), uSc: u(o.sc || .4), uTint: u(c(o.tint || '#ffffff')), uEm: u(1), uAl: u(1) },
    vertexShader: EAT + `attribute vec3 aC,aM;varying vec3 w,n,o,co,ma;void main(){o=position;co=aC;ma=aM;vec4 p=vec4(position,1.);vec3 m=normal;
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;m=mat3(instanceMatrix)*m;o+=instanceMatrix[3].xyz*.37;
      #endif
      p=modelMatrix*p;w=p.xyz;n=mat3(modelMatrix)*m;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform float uBump,uSc,uEm,uAl;uniform vec3 uTint;varying vec3 w,n,o,co,ma;
    vec3 env(vec3 r,float ro){float e=r.y,s=.04+ro*.5;vec3 k=mix(uHor,uTop,smoothstep(0.,.75,e));k=mix(uShade*.55+uHor*.06,k,smoothstep(-s,s,e));vec3 S=normalize(uSun+vec3(0.,.12,0.));float q=max(dot(r,S),0.),z=max(dot(r,L),0.);k+=uSunC*(pow(q,mix(260.,5.,ro))*mix(3.,.35,ro)+pow(z,mix(420.,7.,ro))*mix(3.2,.3,ro));k+=uSunC*.35*smoothstep(.1+s,.0,abs(e-.42))*(1.-ro);return k;}
    void main(){vec3 rel=w-cameraPosition,V=-normalize(rel),N=normalize(n);if(dot(N,V)<0.)N=-N;vec4 t1=N3(o*uSc*.25),t2=N3(o*uSc+.37);float ro=clamp(ma.x+(t2.a-.5)*.35,.04,1.);
      N=normalize(N+((t1.rgb-.5)*.8+(t2.gbr-.5)*.7)*uBump*ma.x);
      vec3 al=co*uTint*(.68+.62*mix(t1.a,t2.r,.45));al=mix(al,al*.45,smoothstep(.62,.8,t1.g)*ma.x*.7);float sw=shd(w),nl=max(dot(N,L),0.),nv=max(dot(N,V),0.);vec3 H=normalize(L+V);
      vec3 am=mix(uShade*.6,uHor*.5+uTop*.28,N.y*.5+.5);vec3 F=mix(vec3(.045),al,ma.y)+(1.-mix(.045,.7,ma.y))*pow(1.-nv,5.)*(1.-ro*.8);
      vec3 cc=al*(1.-ma.y*.88)*(nl*sw*(uSunC*.95+.25)+am+plit(w,N))+env(reflect(-V,N),ro)*F*mix(.55,1.,sw);cc+=F*plit(w,normalize(N+V))*1.6;
      cc+=(uSunC+.2)*sw*nl*pow(max(dot(N,H),0.),mix(300.,10.,ro))*mix(2.4,.12,ro)*F*6.;
      cc=mix(cc,co*uTint*(1.4+ma.z*2.2),min(1.,ma.z)*uEm);cc=mix(cc,cc*vec3(.3,.36,.6),uNight*.7);gl_FragColor=vec4(fog(cc,rel),${o.glass ? 'clamp(.3+.7*pow(1.-nv,2.)+ma.z,0.,1.)*uAl' : '1.'});}` });

  // 부피가 있는 불과 연기. 상자(한 변 2)를 늘려 쓰고, 눈길이 상자를 지나는 동안 조금씩 나아가며 쌓는다. uK: 0 불의 벽, 1 불기둥, 2 연기
  const fireV = k => mk({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uI: u(1), uF: u(.1) },
    vertexShader: `varying vec3 w,ctr,hf;void main(){ctr=modelMatrix[3].xyz;hf=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform float uI,uF;varying vec3 w,ctr,hf;
    float dens(vec3 p,out float h){vec3 q=(p-ctr)/hf;h=q.y*.5+.5;vec3 s=p*uF;
      ${k === 3 ? `float e=1.-(q.x*.5+.5);vec4 a=N3(s*.45+vec3(uTime*.9,0.,0.)),b=N3(s*1.5+a.rgb*.4+vec3(uTime*1.7,0.,0.));vec2 m=vec2(q.y-(-.82+1.1*pow(e,.6)),q.z);float R=.13+.56*pow(e,.7);return clamp((a.r*.6+b.g*.55-.3+.4*(1.-e)-dot(m,m)/(R*R)*.5)*2.6,0.,1.)*smoothstep(1.,.6,e);` : k === 2 ? `vec4 a=N3(s*.5+vec3(uTime*.05,-uTime*.12,0.)),b=N3(s*1.7+a.rgb*.35-vec3(0.,uTime*.25,0.));float r=length(q*vec3(1.,1.,1.));return clamp((a.r*.62+b.g*.5-.3-r*r*.55)*3.5,0.,1.);` : `
      vec3 d=(N3(s*vec3(.55,.4,.55)+vec3(0.,-uTime*.34,0.)).rgb-.5);s+=d*vec3(.62,.3,.62)*(.3+h);
      float a=N3(s*vec3(1.,.5,1.)+vec3(0.,-uTime*.62,0.)).r,b=N3(s*vec3(2.7,1.25,2.7)+vec3(.3,-uTime*1.25,.1)).g,e=N3(s*vec3(6.5,2.9,6.5)+vec3(.1,-uTime*2.2,.6)).b;
      float f=(1.-abs(a*2.-1.))*.5+(1.-abs(b*2.-1.))*.34+(1.-abs(e*2.-1.))*.16;
      ${k === 1 ? 'float ed=length(q.xz)*(1.05+.35*h);return clamp((f*1.12-.3-h*.62-ed*ed*.8)*4.2,0.,1.);' : 'float ed=abs(q.x);float gp=N3(vec3(p.z*.013,.2,uTime*.05)).r;return clamp((f*1.35-.47-h*(1.05-gp*.8)-ed*ed*.45-smoothstep(.86,1.,abs(q.z)))*4.,0.,1.)*smoothstep(.0,.06,h);'}`}}
    void main(){vec3 ro=cameraPosition,rd=normalize(w-ro),iv=1./rd,a=(ctr-hf-ro)*iv,b=(ctr+hf-ro)*iv,mn=min(a,b),mx=max(a,b);float t0=max(0.,max(mn.x,max(mn.y,mn.z))),t1=min(mx.x,min(mx.y,mx.z));if(t1<=t0)discard;
      int n=int(mix(${k > 1 ? '14.,30.' : '11.,24.'},uQ)*mix(1.,.5,smoothstep(40.,170.,t0)));float dt=(t1-t0)/float(n),t=t0+dt*${k > 1 ? '.6' : '1.'}*fract(hs(gl_FragCoord.xy*.731)+uTime*7.);vec3 col=vec3(0.);float al=0.,h;
      float th=${k > 1 ? '.10' : '.13'}*(10.*uF);for(int i=0;i<30;i++){if(i>=n||al>.97)break;vec3 p=ro+rd*t;float d=dens(p,h);if(d>.004){float o=1.-exp(-d*dt*th*${k === 3 ? '5.' : k === 2 ? '1.6' : '2.6'});
        ${k > 1 ? `float l=clamp(d-dens(p+L*2.2,h),-1.,1.)*.5+.5;vec3 e=mix(uShade*.5,mix(uHor,uSunC,.5),l)*.8+plit(p,vec3(0.,1.,0.))*.9;` : `float T=d*(1.05-h*.55);vec3 e=mix(vec3(.22,.012,.0),vec3(1.05,.17,.012),smoothstep(.05,.5,T));e=mix(e,vec3(1.55,.55,.06),smoothstep(.45,.85,T));e=mix(e,vec3(2.1,1.35,.42),smoothstep(.85,1.2,T));`}
        col+=e*o*(1.-al);al+=o*(1.-al);}t+=dt;}
      ${k > 1 ? 'gl_FragColor=vec4(col,al)*uI;' : 'float ha=exp(-pow(distance(ro,ctr)/420.,2.));gl_FragColor=vec4(col*ha,al*.92*ha)*uI;'}}` });

  // 번개 줄기: 안쪽은 하얗게 타고 바깥은 번진다
  const bolt = (hex = '#8fb4ff') => mk({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uK: u(c(hex)), uI: u(1) },
    vertexShader: `attribute float aW;varying vec3 w,n;varying float k;void main(){k=aW;n=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform vec3 uK;uniform float uI;varying vec3 w,n;varying float k;void main(){float q=abs(dot(normalize(n),normalize(cameraPosition-w)));if(k<.5)gl_FragColor=vec4(mix(uK,vec3(1.),.6)*2.2*uI,1.);else gl_FragColor=vec4(uK*pow(q,3.2)*.5*uI,1.);}` });

  // 예전 모습(SUN 길)과 새 모습을 오간다. 재질은 그대로 두고 셰이더 글만 바꾼다
  const two = [], O = LOOK0(ORB, EAT); let was = false;
  const pair = (k, f) => () => { const m = f(), n = { v: [m.vertexShader, O[k][0]], f: [m.fragmentShader, COM + O[k][1]], m }; two.push(n); if (was) put(n); return m; };
  const put = n => { n.m.vertexShader = n.v[+was]; n.m.fragmentShader = n.f[+was]; n.m.needsUpdate = true; };
  const classic = on => { if (on !== was) { was = on; two.forEach(put); } };
  window.LOOK = { classic, real, fireV, bolt, mk, ORB, PAL, U, sky: pair('sky', sky), land: pair('land', land), prop: pair('prop', prop), spirit, ray: pair('ray', ray), beam, pts, amb, rib, shard: pair('shard', shard) };
})();
