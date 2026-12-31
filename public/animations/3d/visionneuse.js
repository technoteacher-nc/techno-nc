// Visionneuse 3D maison : WebGL simple, sans bibliothèque. Elle ne redessine que si
// quelque chose change, pour rester légère sur les vieux ordinateurs.
function Visionneuse(toile, pieces) {
  const gl = toile.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p;attribute vec3 n;attribute vec3 k;varying vec3 K;uniform mat4 m;uniform mat4 vp;varying vec3 N;varying vec3 P;varying vec3 O;
    void main(){O=p;K=k;vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m)*n;gl_Position=vp*w;}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 N;varying vec3 P;varying vec3 O;varying vec3 K;uniform vec3 c;uniform vec3 za[2];uniform vec3 zc[2];uniform vec2 zl[2];uniform vec3 oeil;uniform float a;uniform float choisi;uniform float metal;uniform float lueur;
    void main(){vec3 c0=c*K;for(int i=0;i<2;i++){float s=dot(O,za[i]);if(s>zl[i].x&&s<=zl[i].y)c0=zc[i];}
    vec3 v=normalize(oeil-P);vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;
    vec3 l=normalize(v+vec3(.25,0.,.75));float d=max(dot(n,l),0.);float h=.5+.5*n.z;
    vec3 k=c0*(.34+.2*h+.56*d)+pow(max(dot(n,normalize(l+v)),0.),mix(22.,48.,metal))*mix(.12,.38,metal);
    k=mix(k,c0,lueur);k=mix(k,vec3(.93,.13,.52)*(.5+.6*d),choisi);
    float bord=1.-abs(dot(n,v));gl_FragColor=vec4(k,mix(a,min(1.,a+.45*bord*bord),step(a,.99)));}`));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const U = {}; ['m', 'vp', 'c', 'oeil', 'a', 'choisi', 'metal', 'lueur', 'za', 'zc', 'zl'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const aP = gl.getAttribLocation(pr, 'p'), aN = gl.getAttribLocation(pr, 'n'), aK = gl.getAttribLocation(pr, 'k');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aK);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const cam = { cap: -0.6, haut: 0.28, zoom: 1, centre: [0, 0, 0], rayon: 100 };
  let attente = 0;

  function charger(q) { // q.pos : Float32Array, q.nor : Float32Array, q.ind : Uint16Array
    q.bp = q.bp || gl.createBuffer(); q.bn = q.bn || gl.createBuffer(); q.bi = q.bi || gl.createBuffer(); q.bk = q.bk || gl.createBuffer();
    if (!q.col || q.col.length !== q.pos.length) q.col = new Uint8Array(q.pos.length).fill(255);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bk); gl.bufferData(gl.ARRAY_BUFFER, q.col, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bp); gl.bufferData(gl.ARRAY_BUFFER, q.pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.bn); gl.bufferData(gl.ARRAY_BUFFER, q.nor, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.ind, gl.STATIC_DRAW);
  }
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
  function dessiner() {
    attente = 0;
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(toile.clientWidth * dpr), h = Math.round(toile.clientHeight * dpr);
    if (!w || !h) return;
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(...(pieces.fond || [0.929, 0.957, 0.973]), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const v = vue(); gl.uniformMatrix4fv(U.vp, false, v.vp); gl.uniform3fv(U.oeil, v.o);
    const trace = q => {
      gl.uniformMatrix4fv(U.m, false, matrice(q)); gl.uniform3fv(U.c, q.lueur || q.couleur); gl.uniform1f(U.lueur, q.lueur ? 1 : 0); gl.uniform1f(U.a, q.clair ? 0.16 : 1);
      gl.uniform1f(U.choisi, q.choisi ? 1 : 0); gl.uniform1f(U.metal, q.metal ? 1 : 0);
      // Bandes de couleur : deux au plus par pièce, entre deux cotes le long d'un axe.
      const Z = [0, 1].map(i => q.lueur ? null : (q.zones || [])[i]);
      gl.uniform3fv(U.za, Z.flatMap(z => [0, 1, 2].map(i => z && z.axe === i ? 1 : 0))); gl.uniform3fv(U.zc, Z.flatMap(z => z ? z.couleur : [0, 0, 0])); gl.uniform2fv(U.zl, Z.flatMap(z => z ? [z.de, z.a] : [1e4, 1e4]));
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bp); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bn); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bk); gl.vertexAttribPointer(aK, 3, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.bi); gl.drawElements(gl.TRIANGLES, q.ind.length, gl.UNSIGNED_SHORT, 0);
    };
    gl.disable(gl.BLEND); gl.depthMask(true); pieces.forEach(q => { if (!q.cache && !q.clair) trace(q); });
    gl.enable(gl.BLEND); gl.depthMask(false); pieces.forEach(q => { if (!q.cache && q.clair) trace(q); }); gl.depthMask(true);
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
  return { cam, redessiner, dessiner, toucher, fil };
}
