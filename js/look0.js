// SUN 길은 처음 모습 그대로 그린다. 예전 셰이더를 따로 둔 것
window.LOOK0 = (ORB, EAT) => {
  const mk = o => [o.vertexShader, o.fragmentShader], T = THREE, u = v => v, c = v => v;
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
      if(uMoon<1.5)c=mix(c,mix(uSunC,mix(uGlow,uHor,.45),smoothstep(.03,-.09,r.y-uSun.y)*.7),disc*day);
      if(uMoon>.5&&uMoon<1.5){vec2 m=vec2(a-atan(uSun.z,uSun.x),r.y-uSun.y)/.09;float k=ns(m*1.5+4.)*.65+ns(m*4.+9.)*.35;float cr=smoothstep(.5,.72,k)*.3+smoothstep(.25,1.15,length(m-vec2(-.45,.35)))*.38;c=mix(c,mix(uSunC,uTop+uHor*.35,cr),disc*day);}
      c+=uSunC*(uHz*.7+.3)*(exp(-sd*7.)*.36+exp(-max(sd-uBr,0.)*20.)*.2*(1.-disc))*day*(1.-disc*.75);
      if(uMoon>1.5&&sd<uBr*2.9){vec3 sr=normalize(vec3(-uSun.z,0.,uSun.x)),su=cross(sr,uSun);vec4 o=orb(vec2(dot(r,sr),dot(r,su))/uBr,uMoon);c=mix(c,mix(o.rgb,uHor,.06),o.a*day);}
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
      if(uMat2.x>.01){float k=ns(vec2(p.x*.018+ns(p*.045)*1.6-uTime*.1,p.y*.075));float k2=ns(vec2(p.x*.05-uTime*.2,p.y*.24)+k*3.);c=mix(c,mix(mix(uShade,uLit,.35+.3*li),mix(uLit,vec3(1.),.35)*(.55+.5*li),smoothstep(.25,.75,k*.7+k2*.3)),uMat2.x*.75*exp(-d*.003));}
      if(uMat2.y>.01)c*=1.+uMat2.y*cra(p*.082)*.42*exp(-d*.007)+uMat2.y*cra(p*.3+5.)*.2*near;
      if(uMat2.z>.01){float g=ns(p*vec2(1.6,4.2))*.6+ns(p*vec2(4.,9.))*.4;float wv=ns(vec2(p.x*.05-uTime*.55,p.y*.04));c*=1.+uMat2.z*((g-.5)*.55*near+(wv-.5)*.3);vec2 q=p*.8,i=floor(q);float h=hs(i);float fl=step(.9,h)*smoothstep(.2,.1,length(fract(q)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.5))*near;c=mix(c,h>.95?vec3(1.):uGlow,fl*uMat2.z);}
      if(uMat2.w>.01){vec2 q=vec2(w.x/6.5,l/6.5),f=abs(fract(q)-.5);float ln=smoothstep(.47,.5,max(f.x,f.y));c+=uMat2.w*uGlow*ln*.38*exp(-d*.006);vec2 i=floor(q*2.);float h=hs(mod(i,vec2(400.)));c+=uMat2.w*mix(uGlow,vec3(1.),h*.4)*step(.86,h)*smoothstep(.3,.1,length(fract(q*2.)-.5))*(.55+.45*sin(uTime*1.4+h*80.))*exp(-d*.006)*smoothstep(5.,9.,abs(l));}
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
    vertexShader: EAT + `attribute float aE;varying vec3 w;varying float e,y;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;e=aE;y=position.y;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;varying float e,y;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));vec3 rel=w-cameraPosition;if(dot(N,rel)>0.)N=-N;
      float li=smoothstep(-.3,.9,dot(N,L));vec3 c=mix(mix(uShade,uProp,.35),mix(uProp,uLit,.35),li);
      c*=.9+.16*ns(w.xy*.7);c=mix(mix(uShade,uLit,.35),c,smoothstep(-3.,5.,y));
      vec3 sf=normalize(vec3(uSun.x,.1,uSun.z));c+=uSunC*pow(max(dot(N,sf),0.),2.)*.35*(1.-uNight);
      c=mix(c,uGlow*1.15,e);c=mix(c,c*vec3(.3,.36,.6),uNight*.7*(1.-e));gl_FragColor=vec4(fog(c,rel),1.);}` });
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
        vec3 c=b*mix(uShade*.5+.22,vec3(1.08),li);c=mix(c*.72+uC2*.12,c,top);
        vec3 h2=normalize(L+V);c+=.32*pow(max(dot(N,h2),0.),34.);
        c+=(uSunC*.5+uC3*.4)*pow(1.-abs(dot(N,V)),2.6)*(.85+uFl);
        c=mix(c,uC3*1.15,clamp(g,0.,1.)*(.8+.2*uFl));c=mix(c,vec3(1.),uHit*.6);
        c=mix(c,c*vec3(.45,.5,.75),uNight*.6);gl_FragColor=vec4(c,1.);}` });
  const shard = () => mk({ vertexShader: `varying vec3 w;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));float l=.5+.5*dot(N,normalize(vec3(-.4,.7,.6)));gl_FragColor=vec4(mix(uGlow*.72,vec3(1.),l*l),1.);}` });
  return { sky: sky(), land: land(), prop: prop(), ray: ray(), shard: shard() };
};
