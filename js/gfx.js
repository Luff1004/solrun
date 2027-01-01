// 화면을 만드는 바탕: 입체 잡음, 점 조명, 그림자, 빛 번짐
(function () {
  const T = THREE, u = v => ({ value: v });

  /* 입체 잡음. 불, 연기, 바위 결이 모두 여기서 나온다 */
  const hh = (x, y, z, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ s * 7919) | 0; h = Math.imul(h ^ h >>> 13, 1274126177 + s * 2); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  function vn(x, y, z, per, s) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = sm(x - i), b = sm(y - j), c = sm(z - k), m = per ? q => ((q % per) + per) % per : q => q; let o = 0;
    for (let n = 0; n < 8; n++) { const p = n & 1, q = n >> 1 & 1, r = n >> 2; o += hh(m(i + p), m(j + q), m(k + r), s) * (p ? a : 1 - a) * (q ? b : 1 - b) * (r ? c : 1 - c); } return o; }
  const fbm = (x, y, z, s = 1) => vn(x, y, z, 0, s) * .55 + vn(x * 2.1, y * 2.1, z * 2.1, 0, s + 1) * .3 + vn(x * 4.3, y * 4.3, z * 4.3, 0, s + 2) * .15;
  function noiseTex() { const N = 32, d = new Uint8Array(N * N * N * 4), B = [4, 8, 16].map((f, o) => [0, 1, 2, 3].map(c => { const a = new Float32Array(f * f * f); for (let i = 0; i < a.length; i++) a[i] = hh(i % f, (i / f | 0) % f, i / f / f | 0, c * 7 + o * 3 + 1); return a; }));
    let n = 0; const W = [.56, .3, .14];
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = [0, 0, 0, 0];
      [4, 8, 16].forEach((f, o) => { const k = f / N, X = x * k, Y = y * k, Z = z * k, i = X | 0, j = Y | 0, l = Z | 0, a = sm(X - i), b = sm(Y - j), c = sm(Z - l), i1 = (i + 1) % f, j1 = (j + 1) % f, l1 = (l + 1) % f;
        for (let q = 0; q < 4; q++) { const A = B[o][q], g = (p, r, s) => A[p + r * f + s * f * f]; v[q] += W[o] * (((g(i, j, l) * (1 - a) + g(i1, j, l) * a) * (1 - b) + (g(i, j1, l) * (1 - a) + g(i1, j1, l) * a) * b) * (1 - c) + ((g(i, j, l1) * (1 - a) + g(i1, j, l1) * a) * (1 - b) + (g(i, j1, l1) * (1 - a) + g(i1, j1, l1) * a) * b) * c); } });
      for (let q = 0; q < 4; q++) d[n++] = Math.max(0, Math.min(255, (v[q] - .5) * 1.55 * 255 + 127)); }
    const t = new T.DataTexture3D(d, N, N, N); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }

  const LN = 4, lp = Array.from({ length: LN }, () => new T.Vector4(0, -9999, 0, 1)), lc = Array.from({ length: LN }, () => new T.Vector3());
  const sun = new T.Vector3(.34, .62, -.71).normalize();
  const UN = { uN3: u(noiseTex()), uLp: u(lp), uLc: u(lc), uSh: u(null), uShM: u(new T.Matrix4()), uShOn: u(0), uQ: u(1) };
  // 모든 셰이더가 함께 쓰는 부분. N3 = 입체 잡음, plit = 점 조명, shd = 그림자
  const COM = `
  precision highp sampler3D;
  uniform sampler3D uN3;uniform vec4 uLp[4];uniform vec3 uLc[4];uniform sampler2D uSh;uniform mat4 uShM;uniform float uShOn,uQ;
  #define N3(p) texture(uN3,p)
  vec3 plit(vec3 p,vec3 N){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 d=uLp[i].xyz-p;float q=length(d),a=max(0.,1.-q/uLp[i].w);s+=uLc[i]*a*a*(.25+.75*max(dot(N,d/max(q,.01)),0.));}return s;}
  float upk(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,0.));}
  float shd(vec3 p){if(uShOn<.5)return 1.;vec3 q=(uShM*vec4(p,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)>.495||q.z>1.)return 1.;float s=0.,z=q.z-.0028;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=(vec2(float(x),float(y))-.5)*1.7/1024.;vec2 g=(q.xy+o)*1024.-.5,f=fract(g),b=(floor(g)+.5)/1024.;vec2 k=vec2(1./1024.,0.);s+=mix(mix(step(z,upk(texture(uSh,b))),step(z,upk(texture(uSh,b+k.xy))),f.x),mix(step(z,upk(texture(uSh,b+k.yx))),step(z,upk(texture(uSh,b+k.xx))),f.x),f.y);}return mix(1.,s*.25,smoothstep(.495,.42,max(e.x,e.y)));}
  `;

  let fr = 0, flat = false, wasFlat = false, gl, scene, main, sh, shCam, shMat, quad, qs, qc, bl = [], W = 1, H = 1, hdr = true, ln = 0;
  const pass = (f, un) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: un, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const P = {
    hi: pass('uniform sampler2D a;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=min(texture2D(a,v+(vec2(float(x),float(y))-.5)*p*2.).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*clamp((l-1.02)/.5,0.,1.)/(1.+l*.25);}gl_FragColor=vec4(s*.25,1.);}', { a: u(null), p: u(new T.Vector2()) }),
    dn: pass('uniform sampler2D a;uniform vec2 p;void main(){vec3 s=texture2D(a,v).rgb*4.;s+=texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v-vec2(p.x,-p.y)).rgb;gl_FragColor=vec4(s/8.,1.);}', { a: u(null), p: u(new T.Vector2()) }),
    up: pass('uniform sampler2D a,b;uniform vec2 p;void main(){vec3 s=vec3(0.);s+=texture2D(a,v+vec2(p.x*2.,0.)).rgb+texture2D(a,v-vec2(p.x*2.,0.)).rgb+texture2D(a,v+vec2(0.,p.y*2.)).rgb+texture2D(a,v-vec2(0.,p.y*2.)).rgb;s+=2.*(texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v-vec2(p.x,-p.y)).rgb);gl_FragColor=vec4(s/12.*.92+texture2D(b,v).rgb,1.);}', { a: u(null), b: u(null), p: u(new T.Vector2()) }),
    out: pass('uniform sampler2D a,b;uniform float k,t,g,ex;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=(texture2D(a,v).rgb+texture2D(b,v).rgb*k);c*=mix(ex,1.,smoothstep(.95,1.6,max(c.r,max(c.g,c.b))));vec3 q=max(c-.7,0.);c=min(c,.7)+.3*(1.-exp(-q/.42));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);vec2 d=v-.5;c*=1.-dot(d,d)*.42;c+=(h(v*917.+fract(t))-.5)*.014;gl_FragColor=vec4(c,1.);}', { a: u(null), b: u(null), k: u(.85), t: u(0), g: u(0), ex: u(1) })
  };
  P.copy = pass('uniform sampler2D a;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,1.);}', { a: u(null) });
  const MS = 2;
  const rt = (w, h, ms) => { const o = { type: hdr && !flat ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !!ms, stencilBuffer: false }; const r = ms ? new T.WebGLMultisampleRenderTarget(w, h, o) : new T.WebGLRenderTarget(w, h, o); if (ms) r.samples = flat ? 4 : MS; return r; };
  const ok = r => { gl.setRenderTarget(r); const c = gl.getContext(), s = c.checkFramebufferStatus(c.FRAMEBUFFER) === c.FRAMEBUFFER_COMPLETE; gl.setRenderTarget(null); return s; };
  function init(g, s) { gl = g; scene = s; const c = gl.getContext(); c.getExtension('EXT_color_buffer_float') || c.getExtension('EXT_color_buffer_half_float'); c.getExtension('OES_texture_float_linear');
    qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), P.out); quad.frustumCulled = false; qs.add(quad);
    const t = rt(8, 8); if (!ok(t)) hdr = false; t.dispose();
    sh = new T.WebGLRenderTarget(1024, 1024, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, stencilBuffer: false }); UN.uSh.value = sh.texture; shCam = new T.OrthographicCamera(-62, 62, 62, -62, 1, 260); shCam.layers.set(1);
    shMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float z;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;z=gl_Position.z*.5+.5;}', fragmentShader: 'varying float z;void main(){vec3 e=fract(z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}' }); }
  function size(w, h) { w = Math.max(2, Math.floor(w)); h = Math.max(2, Math.floor(h)); if (w === W && h === H && flat === wasFlat) return; wasFlat = flat; W = w; H = h; if (main) main.dispose(); bl.forEach(b => b.forEach(r => r.dispose())); main = rt(w, h, true); bl = []; if (flat) return; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); bl.push([rt(a, b), rt(a, b)]); } }
  const go = (m, t) => { quad.material = m; gl.setRenderTarget(t); gl.render(qs, qc); };
  // port가 있으면 화면의 그 자리에만 내보낸다 (둘이 달릴 때)
  let port = null; const out = m => { if (port) { gl.setViewport(...port); gl.setScissor(...port); gl.setScissorTest(true); } go(m, null); if (port) gl.setScissorTest(false); };
  const c0 = new T.Color();
  function shadow(x, y, z) { shCam.position.set(x, y, z).addScaledVector(sun, 120); shCam.up.set(1, 0, 0); shCam.lookAt(x, y, z); shCam.updateMatrixWorld(); // 그림자가 떨지 않게 격자에 맞춘다
    shCam.updateProjectionMatrix(); UN.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse); const e = UN.uShM.value.elements, s = 512; e[12] = Math.round(e[12] * s) / s; e[13] = Math.round(e[13] * s) / s;
    gl.getClearColor(c0); const al = gl.getClearAlpha(); gl.setClearColor(0xffffff, 1); scene.overrideMaterial = shMat; UN.uShOn.value = 0; gl.setRenderTarget(sh); gl.clear(); gl.render(scene, shCam); scene.overrideMaterial = null; gl.setClearColor(c0, al); UN.uShOn.value = 1; }
  function render(cam, tm, at, k, ex) {
    if (flat) { UN.uShOn.value = 0; gl.setRenderTarget(main); gl.render(scene, cam); P.copy.uniforms.a.value = main.texture; out(P.copy); return; }
    if (!at) UN.uShOn.value = 0; else if (at === 1) ; else if (!UN.uShOn.value || at[3] || fr++ & 1) shadow(at[0], at[1], at[2]);
    gl.setRenderTarget(main); gl.render(scene, cam);
    const N = UN.uQ.value > .6 ? 5 : 4; P.hi.uniforms.a.value = main.texture; P.hi.uniforms.p.value.set(1 / W, 1 / H); go(P.hi, bl[0][0]);
    for (let i = 1; i < N; i++) { P.dn.uniforms.a.value = bl[i - 1][0].texture; P.dn.uniforms.p.value.set(1 / bl[i - 1][0].width, 1 / bl[i - 1][0].height); go(P.dn, bl[i][0]); }
    let a = bl[N - 1][0]; for (let i = N - 2; i >= 0; i--) { const q = P.up.uniforms; q.a.value = a.texture; q.b.value = bl[i][0].texture; q.p.value.set(.5 / a.width, .5 / a.height); go(P.up, bl[i][1]); a = bl[i][1]; }
    const o = P.out.uniforms; o.a.value = main.texture; o.b.value = a.texture; o.t.value = tm % 1; o.ex.value = ex || 1; o.k.value = k || .36; out(P.out);
  }
  // 처음 보일 때 멈칫하지 않게 물체 하나를 아주 작은 화면에 미리 그려 둔다
  let tiny = null;
  function warm(o, cam) { if (!tiny) tiny = rt(4, 4); const v = o.visible, f = o.frustumCulled, kids = o.children, t = gl.getRenderTarget(); o.visible = true; o.frustumCulled = false; o.children = []; gl.setRenderTarget(tiny); gl.render(o, cam); gl.setRenderTarget(t); o.visible = v; o.frustumCulled = f; o.children = kids; }
  window.GFX = { warm, set flat(v) { flat = v; }, set port(v) { port = v; }, U: UN, COM, init, size, render, sun, fbm, vn, get hdr() { return hdr; },
    reset() { ln = 0; for (let i = 0; i < LN; i++) { lc[i].set(0, 0, 0); lp[i].set(0, -9999, 0, 1); } },
    // 점 조명 하나. 한 장면에 넷까지, 먼저 부른 것이 남는다
    light(x, y, z, r, c, k = 1) { if (ln >= LN) return; lp[ln].set(x, y, z, r); lc[ln++].set(c[0] * k, c[1] * k, c[2] * k); },
    cast(o) { o.traverse(m => m.layers.enable(1)); return o; } };
})();
