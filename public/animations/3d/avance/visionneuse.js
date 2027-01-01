// Visionneuse 3D maison : WebGL simple, sans bibliothèque. Elle ne redessine que si
// quelque chose change, pour rester légère sur les vieux ordinateurs.
function Visionneuse(toile, pieces, etiquettes) {
  const gl = toile.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const programme = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  // Deux ombres : la lampe (nette) et le ciel (large, elle assombrit les creux et le dessous).
  const pr = programme(`attribute vec3 p;attribute vec3 n;attribute vec4 k;varying vec4 K;uniform mat4 m;uniform mat4 vp;uniform mat4 o0;uniform mat4 o1;uniform float ecart;uniform vec3 vers;varying vec3 N;varying vec3 P;varying vec3 O;varying vec3 S0;varying vec3 S1;
    void main(){O=p;K=k;vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m)*n;vec4 d=vec4(w.xyz+N*(dot(N,vers-w.xyz)<0.?-ecart:ecart),1.);S0=(o0*d).xyz*.5+.5;S1=(o1*d).xyz*.5+.5;gl_Position=vp*w;}`,
  `#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 N;varying vec3 P;varying vec3 O;varying vec4 K;varying vec3 S0;varying vec3 S1;
    uniform vec3 c;uniform vec3 za[2];uniform vec3 zc[2];uniform vec2 zl[2];uniform vec3 oeil;uniform vec3 lampe;uniform vec3 appoint;uniform float a;uniform float choisi;uniform float metal;uniform float lueur;uniform float ombres;uniform float grain;uniform vec4 sol;uniform vec3 brosse;uniform vec3 fil3;uniform float brillant;uniform float colle;uniform vec3 teinte;uniform sampler2D t2;
    uniform sampler2D t0;uniform sampler2D t1;
    float prof(sampler2D t,vec2 u){return dot(texture2D(t,u),vec4(1.,1./255.,1./65025.,0.));}
    float ombre(sampler2D t,vec3 s,float r,float g){
      if(ombres<.5||s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>.999)return 1.;
      float v=0.,q=g*6.283;for(int i=0;i<12;i++){float f=float(i),e=r*sqrt((f+.5)/12.),b=f*2.4+q;v+=step(s.z-.0025,prof(t,s.xy+e*vec2(cos(b),sin(b))));}return v/12.;}
    // Un petit studio photo : plafond clair, sol gris, deux grands panneaux lumineux.
    vec3 studio(vec3 r,float g){float h=r.z;vec3 e=mix(vec3(.2,.21,.23),mix(vec3(.46,.5,.55),vec3(.86,.9,.95),smoothstep(0.,.9,h)),smoothstep(-.12-g*.6,.08+g*.6,h));
      return e+vec3(1.25,1.2,1.1)*smoothstep(.86-g*.45,.95-g*.1,dot(r,lampe))*(1.-g*.6)+vec3(.5,.56,.66)*smoothstep(.8-g*.4,.93-g*.1,dot(r,appoint))*(1.-g*.6);}
    float h3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
    float bruit(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);i+=200.;
      return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
    float hasard(vec2 u){return fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453);}
    void main(){
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(sol.w<0.){vec2 u=P.xy*vec2(.8,1.)-vec2(0.,.12);gl_FragColor=vec4(mix(vec3(.972,.985,.992),vec3(.83,.88,.915),smoothstep(.15,1.5,length(u)))+(g-.5)*.006,1.);return;}
      if(sol.w>0.){float d=length(P.xy-sol.xy)/sol.z,l=1.-.5*(ombre(t0,S0,.013,g)+ombre(t0,S0,.009,fract(g+.37))),b=1.-.5*(ombre(t1,S1,.055,g)+ombre(t1,S1,.035,fract(g+.61)));
        gl_FragColor=vec4(.05,.1,.16,(l*.3+b*.34)*(1.-smoothstep(.55,1.,d))*sol.w);return;}
      vec4 ec=colle>.5?texture2D(t2,K.xy):vec4(1.);if(ec.a<.03)discard;float ka=colle>.5?.25:K.a;vec3 c0=colle>.5?ec.rgb:c*K.rgb;for(int i=0;i<2;i++){float s=dot(O,za[i]);if(s>zl[i].x&&s<=zl[i].y)c0=zc[i];}
      vec3 e0=c0;c0=pow(c0,vec3(2.2));
      float mt=max(metal,step(.9,ka)),mat_=step(ka,.1)*(1.-brillant),pcb=step(.4,ka)*step(ka,.6),bois=step(.7,ka)*step(ka,.85);
      vec3 v=normalize(oeil-P),n=normalize(N);if(dot(n,v)<0.)n=-n;
      // Circuit imprimé : pistes de cuivre plus claires sous le vernis.
      if(pcb>.5){vec2 u=(abs(n.z)>.6?O.xy:abs(n.y)>.6?O.xz:O.yz)*grain;vec2 i=floor(u),f=fract(u);float s=hasard(floor(i/vec2(5.,1.)));float t=hasard(floor(i/vec2(1.,5.))+7.);
        float li=max(step(.62,s)*smoothstep(.14,.06,abs(f.y-.5)),step(.7,t)*smoothstep(.14,.06,abs(f.x-.5)));float pa=step(.965,hasard(i+3.))*smoothstep(.34,.27,length(f-.5));c0=mix(c0,c0*1.9+vec3(.005,.02,.01),li*.55);c0=mix(c0,vec3(.62,.5,.24),pa);}
      // Bois : veines allongées dans le sens de la longueur.
      if(bois>.5){vec3 w=O*grain*fil3;float an=bruit(w*vec3(1.)+bruit(w*.35)*2.6),fi=bruit(w*6.);float bout=step(.6,dot(abs(n),step(fil3,vec3(.1))));vec3 ce=O*(1.-step(fil3,vec3(.1)))*grain*.5;float ann=sin(length(ce+vec3(9.,9.,26.))*5.+bruit(ce)*2.);c0*=mix(mix(.72,1.12,smoothstep(.25,.75,an))*(.9+.2*fi),.74+.1*ann+.12*fi,bout);}
      // Grain des surfaces : fin sur le plastique, plus marqué sur le mat, brossé sur le métal.
      vec3 q=O*grain;float gr=bruit(q*1.1)-.5,gros=bruit(q*.16)-.5;
      vec3 pn=vec3(gr,bruit(q*1.1+31.)-.5,bruit(q*1.1+67.)-.5);n=normalize(n+pn*mix(mix(.035,.13,mat_),.0,max(brillant,max(mt,pcb))));
      float bro=(bruit(q*brosse)-.5)*mt;n=normalize(n+vec3(bro)*.05);c0*=1.+gros*mix(.05,.1,mt)+bro*.11+gr*.12*mat_;
      float rug=mix(mix(mix(.42,.95,mat_),.26,mt),.02,brillant);
      float l=max(dot(n,lampe),0.),ob=l>0.?ombre(t0,S0,.0035,g):0.,ci=mix(1.,ombre(t1,S1,.035,g),max(n.z,0.)*.85);
      vec3 am=mix(vec3(.3,.29,.28),vec3(.6,.63,.67),.5+.5*n.z)*mix(.5,1.,ci)+vec3(.1,.11,.13)*max(dot(n,appoint),0.);
      vec3 li=vec3(.78,.75,.7)*l*ob;
      vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),fr=pow(1.-nv,5.);vec3 st=studio(r,rug)*mix(.45,1.,ci)*mix(.62,1.,ob);
      vec3 ha=normalize(lampe+v);float br=pow(max(dot(n,ha),0.),mix(mix(38.,9.,mat_),70.,mt))*ob;
      vec3 k=mix(c0*(am+li)+st*(.035+.4*fr)*(1.-.85*mat_)*(1.-brillant)+br*mix(.2,.03,mat_),mix(c0,vec3(1.),fr*.6)*(st*.95+am*.16+li*.22)+c0*br*.7,mt);
      k+=brillant*(st*(.02+.5*fr)+br*.5);k=k*1.12/(1.+.36*k); // les blancs gardent leur relief
      k=pow(clamp(k,0.,1.),vec3(1./2.2));
      k=mix(k,e0+brillant*st*(.03+.25*fr),lueur);k=mix(k,teinte*(.42+.35*am.g+.35*l*ob),choisi);
      float bord=1.-nv;gl_FragColor=vec4(k,mix(a,min(1.,a+.5*bord*bord+.5*br),step(a,.99))*ec.a);}`);
  if (!pr) return null;
  const po = programme('attribute vec3 p;uniform mat4 m;uniform mat4 vp;void main(){gl_Position=vp*m*vec4(p,1.);}',
    `precision highp float;void main(){vec3 e=fract(gl_FragCoord.z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}`);
  gl.useProgram(pr);
  const U = {}; ['m', 'vp', 'c', 'oeil', 'a', 'choisi', 'metal', 'lueur', 'za', 'zc', 'zl', 'o0', 'o1', 'ecart', 'lampe', 'appoint', 'ombres', 'grain', 'sol', 'brosse', 'fil3', 'vers', 'brillant', 'colle', 'teinte', 't2', 't0', 't1'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const W = po && { m: gl.getUniformLocation(po, 'm'), vp: gl.getUniformLocation(po, 'vp') };
  const aP = 0, aN = gl.getAttribLocation(pr, 'n'), aK = gl.getAttribLocation(pr, 'k');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aK);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  // Une carte d'ombre : la scène vue depuis la lumière, sa distance rangée dans une image.
  const carte = (i, T) => { const t = gl.createTexture(), f = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, T, T, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, ...x));
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, T, T); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return ok && { f, T }; };
  const cartes = po && [carte(0, 2048), carte(1, 1024)]; let ombres = !!(cartes && cartes[0] && cartes[1]);
  gl.uniform1i(U.t0, 0); gl.uniform1i(U.t1, 1); gl.uniform1i(U.t2, 2);
  // Matière d'après la couleur du dessin : 255 métal, 128 circuit imprimé, 0 mat, 64 plastique.
  const METAL = ['201,206,212', '140,150,161', '216,176,74', '201,116,58'], CIRCUIT = ['30,107,76'], BOIS = ['207,166,112', '176,133,84'], MAT = ['17,22,27', '28,33,39'];
  const carre = { bp: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, carre.bp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW);

  const ROSE = [.93, .13, .52]; // couleur d'une pièce choisie, sauf si la pièce a sa teinte
  const cam = { cap: -0.6, haut: 0.28, zoom: 1, centre: [0, 0, 0], rayon: 100 };
  let attente = 0, leger = false;

  function charger(q) { // q.pos : Float32Array, q.nor : Float32Array, q.ind : Uint16Array
    q.bp = q.bp || gl.createBuffer(); q.bn = q.bn || gl.createBuffer(); q.bi = q.bi || gl.createBuffer(); q.bk = q.bk || gl.createBuffer();
    if (!q.col || q.col.length !== q.pos.length) q.col = new Uint8Array(q.pos.length).fill(255);
    const nb = q.pos.length / 3; if (!q.mat || q.mat.length !== nb * 4) { q.mat = new Uint8Array(nb * 4);
      for (let i = 0; i < nb; i++) { const r = q.col[i * 3], v = q.col[i * 3 + 1], b = q.col[i * 3 + 2], k = r + ',' + v + ',' + b; q.mat.set([r, v, b, METAL.includes(k) ? 255 : CIRCUIT.includes(k) ? 128 : BOIS.includes(k) ? 200 : MAT.includes(k) || q.mate ? 0 : 64], i * 4); } }
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bk); gl.bufferData(gl.ARRAY_BUFFER, q.mat, gl.STATIC_DRAW);
    // Boule qui contient la pièce, pour cadrer les ombres.
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < q.pos.length; i++) { const x = q.pos[i], j = i % 3; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } q.lo = lo; q.hi = hi;
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bp); gl.bufferData(gl.ARRAY_BUFFER, q.pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bn); gl.bufferData(gl.ARRAY_BUFFER, q.nor, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.ind, gl.STATIC_DRAW);
  }
  // Relief qui change à chaque image (matière enlevée ou déposée) : on renvoie seulement les points, leur orientation et leur couleur.
  function rafraichir(q) { [[q.bp, q.pos], [q.bn, q.nor], [q.bk, q.mat]].forEach(([b, d]) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); }); }
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const nor = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  function vue() {
    const L = toile.width / toile.height, f = 1 / Math.tan(0.28);
    const dist = cam.rayon / Math.sin(0.28) / Math.min(1, L) / cam.zoom;
    const d = [Math.sin(cam.cap) * Math.cos(cam.haut), -Math.cos(cam.cap) * Math.cos(cam.haut), Math.sin(cam.haut)];
    const o = cam.centre.map((c, i) => c + d[i] * dist), x = nor(vec([0, 0, 1], d)), y = vec(d, x);
    const V = new Float32Array([x[0], y[0], d[0], 0, x[1], y[1], d[1], 0, x[2], y[2], d[2], 0, -sca(x, o), -sca(y, o), -sca(d, o), 1]);
    const n = Math.max(1, dist - cam.rayon * 2.5), z = dist + cam.rayon * 2.5;
    return { o, d, x, y, f, L, vp: mul(new Float32Array([f / L, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]), V) };
  }
  // Rotation d'angle q.angle autour de q.axe passant par q.pivot, puis décalage q.dec.
  function matrice(q) {
    const t = q.dec || [0, 0, 0], a = q.angle || 0;
    if (!a) return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]);
    const [x, y, z] = q.axe, c = Math.cos(a), s = Math.sin(a), k = 1 - c, p = q.pivot;
    const R = [x * x * k + c, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, y * y * k + c, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, z * z * k + c];
    const e = [0, 1, 2].map(i => p[i] + t[i] - R[i] * p[0] - R[3 + i] * p[1] - R[6 + i] * p[2]);
    return new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, e[0], e[1], e[2], 1]);
  }
  // Vue droite depuis une lumière, cadrée sur la scène (centre C, rayon R).
  function depuis(l, C, R) {
    const x = nor(vec(Math.abs(l[2]) > .95 ? [0, 1, 0] : [0, 0, 1], l)), y = vec(l, x), k = 1 / R;
    return new Float32Array([x[0] * k, y[0] * k, -l[0] * k, 0, x[1] * k, y[1] * k, -l[1] * k, 0, x[2] * k, y[2] * k, -l[2] * k, 0, -sca(x, C) * k, -sca(y, C) * k, sca(l, C) * k, 1]);
  }
  let avant = 0, lentes = 0;
  function dessiner(h) {
    // Ordinateur trop lent : sans ombres, puis en image plus légère.
    if (h && avant && h - avant < 400) { lentes = h - avant > 50 ? lentes + 1 : Math.max(0, lentes - 1); if (lentes > 15) { lentes = 0; if (ombres) ombres = false; else leger = true; } } avant = h || 0;
    attente = 0;
    const dpr = leger ? 1 : Math.min(2, devicePixelRatio || 1), w = Math.round(toile.clientWidth * dpr), hh = Math.round(toile.clientHeight * dpr);
    if (!w || !hh) return;
    if (toile.width !== w || toile.height !== hh) { toile.width = w; toile.height = hh; }
    const v = vue(), mats = new Map(pieces.filter(q => !q.cache).map(q => [q, matrice(q)]));
    // Limites de la scène, pièces déplacées comprises.
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    mats.forEach((m, q) => { for (let i = 0; i < 8; i++) { const p = [i & 1 ? q.hi[0] : q.lo[0], i & 2 ? q.hi[1] : q.lo[1], i & 4 ? q.hi[2] : q.lo[2]]; for (let j = 0; j < 3; j++) { const x = m[j] * p[0] + m[4 + j] * p[1] + m[8 + j] * p[2] + m[12 + j]; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } } });
    const C = lo.map((x, i) => (x + hi[i]) / 2), R = Math.hypot(...hi.map((x, i) => x - lo[i])) / 2 * 1.08;
    // La lampe reste à gauche de la caméra, en hauteur ; elle passe dessous quand on regarde dessous.
    const dir = (az, el) => [Math.sin(cam.cap + az) * Math.cos(el), -Math.cos(cam.cap + az) * Math.cos(el), Math.sin(el)], bas = Math.min(0, cam.haut);
    const lampe = dir(-.75, .92 + bas * 1.5), appoint = dir(1.25, .35 + bas), ciel = [0, 0, bas < -.2 ? -1 : 1], L = [depuis(lampe, C, R), depuis(ciel, C, R)];
    const lier = q => { gl.bindBuffer(gl.ARRAY_BUFFER, q.bp); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0); };
    if (ombres) {
      gl.useProgram(po); gl.disableVertexAttribArray(aN); gl.disableVertexAttribArray(aK); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(1, 1, 1, 1);
      cartes.forEach((k, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, k.f); gl.viewport(0, 0, k.T, k.T); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(W.vp, false, L[i]);
        mats.forEach((m, q) => { if (q.clair) return; gl.uniformMatrix4fv(W.m, false, m); lier(q); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.bi); gl.drawElements(gl.TRIANGLES, q.ind.length, gl.UNSIGNED_SHORT, 0); }); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(pr); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aK);
    }
    gl.viewport(0, 0, w, hh); gl.clearColor(...(pieces.fond || [0.929, 0.957, 0.973]), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.vp, false, v.vp); gl.uniform3fv(U.oeil, v.o); gl.uniform3fv(U.vers, v.o); gl.uniformMatrix4fv(U.o0, false, L[0]); gl.uniformMatrix4fv(U.o1, false, L[1]);
    gl.uniform1f(U.ecart, R * .006); gl.uniform3fv(U.lampe, lampe); gl.uniform3fv(U.appoint, appoint); gl.uniform1f(U.ombres, ombres ? 1 : 0); gl.uniform1f(U.grain, 46 / cam.rayon); gl.uniform4f(U.sol, 0, 0, 0, 0);
    // Fond de studio, plus clair au centre.
    const droit = () => { lier(carre); gl.disableVertexAttribArray(aN); gl.disableVertexAttribArray(aK); gl.vertexAttrib3f(aN, 0, 0, 1); gl.vertexAttrib4f(aK, 1, 1, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aK); gl.uniform4f(U.sol, 0, 0, 0, 0); };
    const un = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    gl.disable(gl.BLEND); gl.depthMask(false); gl.uniformMatrix4fv(U.vp, false, un); gl.uniformMatrix4fv(U.m, false, un); gl.uniform4f(U.sol, 0, 0, 0, -1); droit(); gl.uniformMatrix4fv(U.vp, false, v.vp);
    const trace = q => {
      gl.uniformMatrix4fv(U.m, false, mats.get(q)); gl.uniform3fv(U.c, q.lueur || q.couleur); gl.uniform1f(U.lueur, q.lueur ? 1 : 0); gl.uniform1f(U.a, q.clair ? q.alpha || 0.16 : 1);
      gl.uniform1f(U.choisi, q.choisi ? 1 : 0); gl.uniform3fv(U.teinte, q.teinte || ROSE); gl.uniform1f(U.metal, q.metal ? 1 : 0); gl.uniform1f(U.brillant, q.brillant ? 1 : 0);
      // Bandes de couleur : deux au plus par pièce, entre deux cotes le long d'un axe.
      const Z = [0, 1].map(i => q.lueur ? null : (q.zones || [])[i]);
      gl.uniform3fv(U.za, Z.flatMap(z => [0, 1, 2].map(i => z && z.axe === i ? 1 : 0))); gl.uniform3fv(U.zc, Z.flatMap(z => z ? z.couleur : [0, 0, 0])); gl.uniform2fv(U.zl, Z.flatMap(z => z ? [z.de, z.a] : [1e4, 1e4]));
      const e = q.hi.map((x, i) => x - q.lo[i]), g = e.indexOf(Math.max(...e)); gl.uniform3fv(U.brosse, [0, 1, 2].map(i => i === g ? 2.4 : .12)); gl.uniform3fv(U.fil3, [0, 1, 2].map(i => i === g ? .05 : .75)); // traits de brossage, en travers de la longueur
      lier(q);
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bn); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bk); gl.vertexAttribPointer(aK, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.bi); gl.drawElements(gl.TRIANGLES, q.ind.length, gl.UNSIGNED_SHORT, 0);
    };
    gl.disable(gl.BLEND); gl.depthMask(true); pieces.forEach(q => { if (!q.cache && !q.clair) trace(q); });
    gl.enable(gl.BLEND); gl.depthMask(false);
    if (colles.length) {
      gl.uniform1f(U.colle, 1); gl.uniform1f(U.lueur, 0); gl.uniform1f(U.a, 1); gl.uniform1f(U.metal, 0); gl.uniform1f(U.brillant, 0); gl.uniform2fv(U.zl, [1e4, 1e4, 1e4, 1e4]); gl.activeTexture(gl.TEXTURE2);
      colles.forEach(e => { if (!mats.has(e.q) || e.q.clair) return; gl.bindTexture(gl.TEXTURE_2D, e.t); gl.uniformMatrix4fv(U.m, false, mats.get(e.q)); gl.uniform1f(U.choisi, e.q.choisi ? 1 : 0); gl.uniform3fv(U.teinte, e.q.teinte || ROSE); lier(e);
        gl.bindBuffer(gl.ARRAY_BUFFER, e.bn); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, e.bu); gl.vertexAttribPointer(aK, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.bi); gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_SHORT, 0); });
      gl.uniform1f(U.colle, 0); gl.uniform1f(U.choisi, 0);
    }
    // Le sol ne montre que les ombres, et seulement vu de dessus.
    if (ombres && cam.haut > .03) {
      const S = R * 1.9; gl.uniformMatrix4fv(U.m, false, new Float32Array([S, 0, 0, 0, 0, S, 0, 0, 0, 0, 1, 0, C[0], C[1], lo[2] - R * .004, 1])); gl.uniform4f(U.sol, C[0], C[1], S, Math.min(1, (cam.haut - .03) * 8));
      droit();
    }
    pieces.forEach(q => { if (!q.cache && q.clair) trace(q); }); gl.depthMask(true);
    if (pieces.apres) pieces.apres(v); // noms posés sur l'image (vue éclatée)
  }
  function redessiner() { if (!attente) attente = requestAnimationFrame(dessiner); }
  // La pièce sous le doigt. Une pièce transparente ne compte que s'il n'y a rien derrière.
  function toucher(px, py) {
    const v = vue(), r = toile.getBoundingClientRect(), X = ((px - r.left) / r.width * 2 - 1) * v.L / v.f, Y = (1 - (py - r.top) / r.height * 2) / v.f;
    const D = nor([0, 1, 2].map(i => v.x[i] * X + v.y[i] * Y - v.d[i]));
    let mieux = null, dmin = 1e9;
    pieces.forEach(q => {
      if (q.cache) return;
      const m = matrice(q), inv = w => [0, 1, 2].map(i => m[i * 4] * w[0] + m[i * 4 + 1] * w[1] + m[i * 4 + 2] * w[2]);
      const o = inv(v.o.map((k, i) => k - m[12 + i])), d = inv(D), P = q.pos, I = q.ind;
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
        const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
        const h = vec(d, e2), det = sca(e1, h); if (Math.abs(det) < 1e-9) continue;
        const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = sca(s, h) / det; if (u < 0 || u > 1) continue;
        const g = vec(s, e1), w = sca(d, g) / det; if (w < 0 || u + w > 1) continue;
        const t = sca(e2, g) / det + (q.clair ? 1e6 : 0); if (t > 0 && t < dmin) { dmin = t; mieux = q; }
      }
    });
    // Un fil est trop fin pour un doigt : on accepte de le toucher à 12 pixels près, s'il n'est pas caché.
    { let pres = 12; pieces.forEach(q => (q.milieux || []).forEach(m => {
      const e = m.map((k, i) => k - v.o[i]), z = -sca(e, v.d); if (z <= 0 || Math.hypot(...e) > dmin + 4) return;
      const dx = (sca(e, v.x) * v.f / v.L / z + 1) / 2 * r.width + r.left - px, dy = (1 - sca(e, v.y) * v.f / z) / 2 * r.height + r.top - py, g = Math.hypot(dx, dy);
      if (g < pres) { pres = g; mieux = q; } })); }
    return mieux;
  }
  pieces.forEach(charger);
  // Étiquettes et marquages : dessinés dans une image, puis collés sur leur pièce. Largeur 100, hauteur selon le format.
  const DESSIN = {
    fond: (c, H, k) => { c.fillStyle = k; c.fillRect(0, 0, 100, H); }, rect: (c, H, x, y, l, h, k) => { c.fillStyle = k; c.fillRect(x, y, l, h); },
    cadre: (c, H, x, y, l, h, k, e = .8) => { c.strokeStyle = k; c.lineWidth = e; c.strokeRect(x, y, l, h); }, rond: (c, H, x, y, r, k, e) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (e) { c.lineWidth = e; c.strokeStyle = k; c.stroke(); } else { c.fillStyle = k; c.fill(); } },
    trait: (c, H, k, e, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = e; c.strokeStyle = k; c.stroke(); }, plein: (c, H, k, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fillStyle = k; c.fill(); },
    texte: (c, H, x, y, t, s, k, a = 'left', g = '') => { c.font = g + ' ' + s + 'px Arial, Helvetica, sans-serif'; c.textAlign = a; c.fillStyle = k; c.fillText(s && t, x, y); },
    barres: (c, H, x, y, l, h, k) => { c.fillStyle = k; for (let i = 0, p = x; p < x + l; i++) { const e = [.5, .9, .5, 1.4, .6, .5, 1][i * 5 % 7]; c.fillRect(p, y, e, h); p += e + [.6, .5, 1.1, .7, .5][i * 3 % 5]; } },
    tri: (c, H, x, y, s, k) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = k; c.lineWidth = .1; c.strokeRect(-.32, -.35, .64, .1); c.beginPath(); c.moveTo(-.27, -.25); c.lineTo(-.2, .4); c.lineTo(.2, .4); c.lineTo(.27, -.25); c.moveTo(-.5, -.5); c.lineTo(.5, .5); c.moveTo(.5, -.5); c.lineTo(-.5, .5); c.stroke(); c.restore(); },
  };
  const parNom = Object.fromEntries(pieces.map(q => [q.nom, q])), aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const colles = (etiquettes || []).map(e => {
    const H = 100 * e.ratio, im = document.createElement('canvas'); im.width = 1024; im.height = Math.max(32, Math.min(1024, 2 ** Math.round(Math.log2(1024 * e.ratio)))); const c = im.getContext('2d'); c.scale(im.width / 100, im.height / H);
    e.dessin.forEach(([o, ...a]) => DESSIN[o](c, H, ...a));
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const tampon = (d, g = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(g, b); gl.bufferData(g, d, gl.STATIC_DRAW); return b; };
    return { q: parNom[e.piece], t, n: e.ind.length, bp: tampon(new Float32Array(e.pos)), bn: tampon(new Float32Array(e.nor)), bu: tampon(new Float32Array(e.uv)), bi: tampon(new Uint16Array(e.ind), gl.ELEMENT_ARRAY_BUFFER) };
  });
  new ResizeObserver(redessiner).observe(toile);
  toile.addEventListener('webglcontextrestored', () => location.reload());

  // Un tuyau fin entre des points, pour les fils.
  function fil(q, pts, rayon) {
    const N = 40, C = 7, p = [], n = [], ind = [], k = pts.length - 1;
    const au = t => { const s = Math.min(k - 1, Math.floor(t * k)), u = t * k - s, g = i => pts[Math.max(0, Math.min(k, i))], [a, b, c, d] = [g(s - 1), g(s), g(s + 1), g(s + 2)];
      return [0, 1, 2].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u)); };
    for (let i = 0; i <= N; i++) {
      const c = au(i / N); (i ? q.milieux : q.milieux = []).push(c); const a = au(Math.max(0, i / N - 0.01)), b = au(Math.min(1, i / N + 0.01)), t = nor(b.map((x, j) => x - a[j]));
      const x = nor(vec(t, Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1])), y = vec(t, x);
      for (let j = 0; j < C; j++) { const g = j / C * 2 * Math.PI, m = [0, 1, 2].map(h => x[h] * Math.cos(g) + y[h] * Math.sin(g)); m.forEach((v, h) => { p.push(c[h] + v * rayon); n.push(v); }); }
      if (i) for (let j = 0; j < C; j++) { const A = (i - 1) * C + j, B = (i - 1) * C + (j + 1) % C; ind.push(A, B, A + C, B, B + C, A + C); }
    }
    q.pos = new Float32Array(p); q.nor = new Float32Array(n); q.ind = new Uint16Array(ind); charger(q);
  }
  return { cam, redessiner, dessiner, toucher, fil, charger, rafraichir };
}
