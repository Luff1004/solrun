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
  ].map(p => { for (const k of ['top','hor','lit','shade','sun','glow','prop','path']) p[k] = c(p[k]); return p; });

  const u = v => ({ value: v }), col = () => u(new T.Color());
  const U = { uTime:u(0), uSun:u(new T.Vector3()), uTop:col(), uHor:col(), uLit:col(), uShade:col(), uSunC:col(), uGlow:col(), uProp:col(), uPc:col(), uHz:u(1),
    uMat:u(new T.Vector4()), uRip:u(1), uStar:u(0), uNight:u(0), uP:u(new T.Vector4()), uLand:u(new T.Vector4()), uScroll:u(0), uPath:u(1), uFl:u(0), uMoon:u(0) };

  const COM = `
  uniform float uTime,uRip,uStar,uNight,uScroll,uPath,uFl,uMoon; uniform vec3 uSun,uTop,uHor,uLit,uShade,uSunC,uGlow,uProp,uPc; uniform float uHz; uniform vec4 uMat,uP,uLand;
  float hs(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  vec3 fogc(vec3 d){vec2 s=normalize(uSun.xz),q=normalize(d.xz);return uHor+uSunC*pow(max(dot(s,q),0.),24.)*.34*uHz*(1.-uNight);}
  vec3 fog(vec3 c,vec3 rel){float d=length(rel);return mix(c,fogc(rel/d),1.-exp(-pow(d/300.,1.7)));}
  const vec3 L=vec3(.34,.62,-.71);
  `;
  const mk = o => new T.ShaderMaterial(Object.assign(o, { uniforms: Object.assign({}, U, o.uniforms || {}), fragmentShader: COM + o.fragmentShader }));

  const sky = () => mk({ side: T.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 d;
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
        float ring=length(q*vec2(1.,4.6));float body=smoothstep(.075,.073,R);
        vec3 pc=mix(vec3(.13,.09,.36),vec3(1.,.72,.86),smoothstep(-.06,.09,q.x+q.y*.7))*(.85+.15*sin(q.y*190.));
        float rg=smoothstep(.1,.104,ring)*smoothstep(.17,.165,ring)*(.45+.55*ns(vec2(ring*160.,1.)));
        c=mix(c,vec3(.9,.8,1.),rg*.7*uMat.w*(q.y>0.?1.-body:1.));c=mix(c,pc,body*uMat.w*(q.y<0.?1.-rg*.8:1.));}
      float cl=ns(vec2(a*4.+uTime*.006,e*24.))*.6+ns(vec2(a*11.-uTime*.01,e*52.))*.4;
      cl=smoothstep(.5,.85,cl)*smoothstep(.015,.09,e)*smoothstep(.5,.16,e);
      c=mix(c,mix(uHor,uSunC,.55*exp(-sd*2.)),cl*.6*(1.-uMat.w*.8)*(1.-uNight*.7));
      float day=1.-uNight;
      float disc=smoothstep(.092,.0895,sd);
      c=mix(c,mix(uSunC,mix(uGlow,uHor,.45),smoothstep(.03,-.09,r.y-uSun.y)*.7),disc*day);
      if(uMoon>.5){vec2 m=vec2(a-atan(uSun.z,uSun.x),r.y-uSun.y)/.09;float k=ns(m*1.5+4.)*.65+ns(m*4.+9.)*.35;float cr=smoothstep(.5,.72,k)*.3+smoothstep(.25,1.15,length(m-vec2(-.45,.35)))*.38;c=mix(c,mix(uSunC,uTop+uHor*.35,cr),disc*day);}
      c+=uSunC*(uHz*.7+.3)*(exp(-sd*7.)*.36+exp(-max(sd-.09,0.)*20.)*.2*(1.-disc))*day*(1.-disc*.75);
      float m1=ridge(a,7.,.00022)*.085-.012,m2=ridge(a+4.,11.,.0005)*.06-.02;
      c=mix(c,mix(hc,mix(uTop,uShade,.35),.34),smoothstep(0.,.0022,m1-e));
      c=mix(c,mix(hc,mix(uTop,uShade,.6),.55),smoothstep(0.,.0022,m2-e));
      c=mix(c,hc,smoothstep(.03,-.025,e));
      gl_FragColor=vec4(c,1.);}` });

  const land = () => mk({ side: T.DoubleSide,
    vertexShader: `attribute float aS,aL;varying vec3 w,n;varying float s,l;void main(){l=aL;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normal;s=aS;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w,n;varying float s,l;
    void main(){vec3 rel=w-cameraPosition;float d=length(rel);vec3 V=-rel/d;vec3 N=normalize(n);vec2 p=vec2(mod(w.x,2600.),w.z);
      float near=exp(-d*.011),w1=ns(p*.11);
      float rp=sin((p.x*.95+p.y*.42+w1*7.)*2.1);N=normalize(N+vec3(rp*.13,0.,rp*.05)*uRip*near);
      float dif=dot(N,L),li=smoothstep(-.12,.86,dif);
      vec3 c=mix(uShade,uLit,li);
      c=mix(c,c*c*1.15,.22*(1.-ns(p*.035)));
      c+=(hs(floor(p*9.))-.5)*.045*near*uRip;
      vec3 sf=normalize(vec3(uSun.x,.12,uSun.z));
      float fr=pow(1.-max(dot(N,V),0.),3.2);
      c+=uSunC*uHz*fr*(.2+.5*pow(max(dot(-V,sf),0.),4.))*(1.-uNight*.8);
      float sp=pow(max(dot(reflect(-sf,N),V),0.),mix(14.,60.,uMat.x));
      c+=uSunC*sp*(.10+uMat.x*.3)*(uHz*.6+.4)*(1.-uNight);
      float gl=step(.9965,hs(floor(p*3.2)))*near;c+=uSunC*gl*.7*(.5+.5*sin(uTime*3.+p.x*4.+p.y*7.))*(uRip+uMat.x+uMat.w);
      if(uMat.x>.01){float k=abs(ns(p*.09)-.5)+abs(ns(p*.23+4.)-.5)*.4;c+=uMat.x*vec3(.55,.9,1.)*smoothstep(.035,.0,k)*.35;c=mix(c,uGlow*.55+uShade*.35,uMat.x*.25*(1.-li));}
      if(uMat.y>.01){vec2 g=p*.13,ig=floor(g),fg=fract(g);float a1=9.,a2=9.;
        for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y));vec2 h=vec2(hs(ig+o),hs(ig+o+17.));float q=length(o+h-fg);if(q<a1){a2=a1;a1=q;}else if(q<a2)a2=q;}
        float cr=a2-a1,hot=ns(p*.05+uTime*.12);c+=uMat.y*uGlow*(smoothstep(.07,.0,cr)*1.1+smoothstep(.3,.0,cr)*.28)*smoothstep(.3,.75,hot);}
      if(uMat.z>.01){vec2 g=p/5.2;vec2 f=abs(fract(g)-.5);float ch=mod(floor(g.x)+floor(g.y),2.);c=mix(c,mix(vec3(1.,.62,.8),vec3(.62,.86,1.),.5+.5*sin(p.x*.02))*(.62+.42*li),uMat.z*ch*.62*exp(-d*.004));
        c+=uMat.z*.18*smoothstep(.47,.5,max(f.x,f.y))*near;}
      if(uMat.w>.01){float q=abs(fract(w.y*.42)-.5);c+=uMat.w*uGlow*smoothstep(.055,.0,q)*.42*exp(-d*.008);
        vec2 g=p*.55;vec2 i=floor(g);c+=uMat.w*step(.93,hs(i))*smoothstep(.13,.0,length(fract(g)-.5))*(.5+.5*sin(uTime*2.+hs(i+2.)*40.));}
      float az=abs(l),dn=smoothstep(.1,.38,-s);
      float ed=smoothstep(3.1,1.6,az),cv=fract(w.x*.11+az*.13-uTime*1.5);
      float pt=ed*dn*(.5+.5*smoothstep(.35,.85,cv)*smoothstep(1.,.86,cv))*uPath*exp(-d*.0035);
      c=mix(c,uPc,clamp(pt,0.,.95));
      c=mix(c,c*.72,smoothstep(.5,0.,abs(az-2.9))*(1.-dn*.6)*.8*uPath*exp(-d*.006));
      vec2 q=(w.xz-uP.xy);float hgt=uP.z;float sh=smoothstep(1.,.15,length(q/vec2(3.+hgt*.05,3.8+hgt*.05)));
      c=mix(c,c*.32,sh*.75/(1.+hgt*.03));
      vec2 lq=w.xz-uLand.xy;float lr=length(lq);
      c=mix(c,mix(vec3(1.),uGlow,.4),uLand.z*(smoothstep(.55,.2,abs(lr-3.4))+smoothstep(1.2,.6,lr)*uLand.w));
      c=mix(c,c*vec3(.3,.36,.6),uNight*.7);
      gl_FragColor=vec4(fog(c,rel),1.);}` });

  const prop = () => mk({ side: T.DoubleSide,
    vertexShader: `attribute float aE;varying vec3 w;varying float e,y;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;e=aE;y=position.y;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;varying float e,y;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));vec3 rel=w-cameraPosition;if(dot(N,rel)>0.)N=-N;
      float li=smoothstep(-.3,.9,dot(N,L));vec3 c=mix(mix(uShade,uProp,.35),mix(uProp,uLit,.35),li);
      c*=.9+.16*ns(w.xy*.7);c=mix(mix(uShade,uLit,.35),c,smoothstep(-3.,5.,y));
      vec3 sf=normalize(vec3(uSun.x,.1,uSun.z));c+=uSunC*pow(max(dot(N,sf),0.),2.)*.35*(1.-uNight);
      c=mix(c,uGlow*1.15,e);c=mix(c,c*vec3(.3,.36,.6),uNight*.7*(1.-e));gl_FragColor=vec4(fog(c,rel),1.);}` });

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
        float s=abs(o.z)/3.4,top=step(0.,n.y);float li=smoothstep(-.35,.9,dot(N,L));vec3 b=uC1;float g=0.;
        if(uPt<.5){float r=length(vec2(o.x+.15,o.z*.8));b=mix(uC1,uC2,smoothstep(.55,.62,s)*.9);g=smoothstep(.07,.03,abs(r-.72))+smoothstep(.2,.16,length(vec2(o.x+.15,o.z)));}
        else if(uPt<1.5){float q=ns(vec2(o.x*2.2+uTime*.8,o.z*2.2));b=mix(uC1,uC2,smoothstep(.3,.75,q*.5+s*.6));g=smoothstep(.06,.0,abs(q-.52))*.9;}
        else if(uPt<2.5){vec2 h=fract(vec2(o.x*1.7,abs(o.z)*1.7))-.5;b=mix(uC1,uC2,step(.5,s));g=smoothstep(.06,.02,abs(length(h)-.27));}
        else if(uPt<3.5){b=mix(uC1,uC2,smoothstep(.2,1.,s));g=smoothstep(.9,1.,sin(o.x*7.+abs(o.z)*5.-uTime*4.))*.5;}
        else if(uPt<4.5){b=mix(uC1,uC2,smoothstep(.1,.9,s+ns(o.xz*3.)*.3));vec2 h=o.xz*4.5;g=step(.84,hs(floor(h)))*smoothstep(.3,.08,length(fract(h)-.5))*(.6+.4*sin(uTime*6.+o.x*9.));}
        else if(uPt>7.5){float r=length(vec2(o.x+.15,o.z)),r2=length(vec2(o.x-.12,o.z-.22));float q=ns(o.xz*2.4+2.);b=mix(uC1,uC2,smoothstep(.55,.62,q)*.55+smoothstep(.75,1.,s)*.5);g=smoothstep(.72,.68,r)*smoothstep(.56,.6,r2);}
        else if(uPt>6.5){float q=abs(fract(s*4.5-.2)-.5),z=fract(o.x*2.6+floor(s*4.5-.2)*.37);b=mix(uC1,uC2,s);g=smoothstep(.2,.06,length(vec2(q*1.1,(z-.5)*.8)))*(.35+.65*smoothstep(.2,1.,sin(uTime*3.-s*6.)*.5+.5))*step(.1,s)+smoothstep(.06,.0,abs(o.z))*.4;}
        else if(uPt>5.5){b=mix(uC1,uC2,smoothstep(.5,.54,ns(o.xz*1.25+vec2(3.,7.))));b=mix(b,vec3(.07,.06,.1),smoothstep(.63,.66,ns(o.xz*1.8+11.)));}
        else{b=uC1;float r=length(vec2(o.x+.15,o.z));g=smoothstep(.12,.0,abs(r-.7))*1.2+smoothstep(.93,1.,s)*.6;b*=smoothstep(.3,.7,r)*.8+.2;}
        if(k>.5){b=k>1.5?vec3(1.):uC2;g=k>1.5?1.:0.;}
        vec3 c=b*mix(uShade*.5+.22,vec3(1.08),li);c=mix(c*.72+uC2*.12,c,top);
        vec3 h2=normalize(L+V);c+=.32*pow(max(dot(N,h2),0.),34.);
        c+=(uSunC*.5+uC3*.4)*pow(1.-abs(dot(N,V)),2.6)*(.85+uFl);
        c=mix(c,uC3*1.15,clamp(g,0.,1.)*(.8+.2*uFl));c=mix(c,vec3(1.),uHit*.6);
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
    vertexShader: `uniform float uPx,uTime;uniform vec4 uD;varying float a;varying float h;void main(){vec3 B=vec3(110.,46.,80.);vec3 s=position*B;h=position.x;
      s+=vec3(-uD.x*2.,uD.y*2.,uD.z)*uTime*(.6+.8*position.y)+vec3(sin(uTime+position.x*40.),cos(uTime*.8+position.y*50.),sin(uTime*.7+position.z*30.))*1.2;
      vec3 q=mod(s-cameraPosition,B)-B*.5+vec3(cameraPosition.x+40.,cameraPosition.y,cameraPosition.z-22.);
      vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(3.,14.,-m.z)*smoothstep(95.,50.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=uD.w*uPx*(.16+.2*position.z)/-m.z;}`,
    fragmentShader: `varying float a,h;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.1,r)*a*.75;vec3 c=mix(uSunC,uGlow,step(.5,fract(h*7.)));gl_FragColor=vec4(c*k,k*.35);}` }, blend));

  const rib = () => mk(Object.assign({ side: T.DoubleSide, uniforms: { uC: u(c('#fff')) },
    vertexShader: `attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uC;varying float a;void main(){gl_FragColor=vec4(uC*a,a*.3);}` }, blend));

  const shard = () => mk({ vertexShader: `varying vec3 w;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));float l=.5+.5*dot(N,normalize(vec3(-.4,.7,.6)));gl_FragColor=vec4(mix(uGlow*.72,vec3(1.),l*l),1.);}` });

  window.LOOK = { PAL, U, sky, land, prop, spirit, ray, beam, pts, amb, rib, shard };
})();
