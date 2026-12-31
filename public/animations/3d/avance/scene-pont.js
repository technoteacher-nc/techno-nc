// Commun aux simulations 3D : lecture des formes, caméra au doigt, à la souris et au clavier.
const $ = id => document.getElementById(id);
const { formes: F, infos: I } = OBJET;
const octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const pieces = Object.keys(F).map(nom => ({ nom, couleur: [1, 1, 1], dec: [0, 0, 0], ...(I.pieces[nom] || {}),
  pos: Float32Array.from(new Int16Array(octets(F[nom].p)), x => x / (I.finesse || 100)), col: new Uint8Array(octets(F[nom].c)), nor: Float32Array.from(new Int8Array(octets(F[nom].n)), x => x / 127), ind: new Uint16Array(octets(F[nom].i)) }));
const P = Object.fromEntries(pieces.map(p => [p.nom, p]));
const forme = (nom, plus) => { const q = { nom, couleur: [1, 1, 1], dec: [0, 0, 0], pos: new Float32Array(9), nor: new Float32Array(9), ind: new Uint16Array(3), ...plus }; pieces.push(q); return P[nom] = q; };
const teinte = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const borne = (x, a, b) => Math.max(a, Math.min(b, x)), doux = x => { x = borne(x, 0, 1); return x * x * (3 - 2 * x); };
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
function ouvrir() {
  const V = Visionneuse($('toile'), pieces, OBJET.etiquettes);
  if (!V) { ($('etat3d') || $('etat')).textContent = 'Cet ordinateur ne sait pas afficher la 3D. Essaie avec un autre navigateur ou un téléphone.'; if (!$('etat3d')) document.querySelectorAll('main button, main input').forEach(b => b.disabled = true); return null; }
  Object.assign(V.cam, { cap: I.vue.cap, haut: I.vue.haut, centre: I.vue.centre, rayon: I.vue.rayon });
  const c = $('toile'); let appui = null; const mini = I.vue.mini === undefined ? .02 : I.vue.mini;
  const tourner = (x, y) => { V.cam.cap += x; V.cam.haut = borne(V.cam.haut + y, mini, 1.45); V.redessiner(); }, zoom = k => { V.cam.zoom = borne(V.cam.zoom * k, .6, 5); V.redessiner(); };
  c.onpointerdown = e => { appui = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!appui) return; tourner((appui[0] - e.clientX) * .009, (e.clientY - appui[1]) * .009); appui = [e.clientX, e.clientY]; };
  c.onpointerup = c.onpointercancel = () => appui = null;
  c.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : .9); } }, { passive: false });
  c.onkeydown = e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (k) { e.preventDefault(); tourner(...k); } };
  $('plus').onclick = () => zoom(1.25); $('moins').onclick = () => zoom(.8);
  return V;
}
// Flèche de force, du point a au point b. Trop courte, elle disparaît.
function fleche(V, q, a, b, r = 3) {
  const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d); q.cache = l < r * 2; if (q.cache) return;
  const w = d.map(x => x / l), u0 = Math.abs(w[2]) < .9 ? [0, 0, 1] : [1, 0, 0], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = v => { const k = Math.hypot(...v); return v.map(x => x / k); };
  const u = N(X(w, u0)), v = X(w, u), t = Math.min(l * .6, r * 4.2), n = 20, pos = [], nor = [], ind = [], pente = 2.3 * r / t;
  // Fût, dessous de la pointe, pointe.
  [[0, r, 0], [l - t, r, 0], [l - t, r, -1], [l - t, r * 2.3, -1], [l - t, r * 2.3, 2], [l, .01, 2], [0, 0, -1], [0, r, -1]].forEach(([h, R, g]) => { for (let i = 0; i <= n; i++) { const c = Math.cos(i / n * 2 * Math.PI), s = Math.sin(i / n * 2 * Math.PI), rad = u.map((x, k) => x * c + v[k] * s); a.forEach((x, k) => pos.push(x + w[k] * h + rad[k] * R)); nor.push(...(g === 0 ? rad : g === -1 ? w.map(x => -x) : N(rad.map((x, k) => x + w[k] * pente)))); } });
  [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([A, B]) => { for (let i = 0; i < n; i++) { const p = A * (n + 1) + i, z = B * (n + 1) + i; ind.push(p, p + 1, z + 1, p, z + 1, z); } });
  Object.assign(q, { pos: new Float32Array(pos), nor: new Float32Array(nor), ind: new Uint16Array(ind), col: null, mat: null }); V.charger(q);
}
// Flèche qui tourne autour de l'axe X, au rayon R, de l'angle g0 à l'angle g1.
function flecheRonde(V, q, x, z, R, g0, g1, r = 3) {
  q.cache = Math.abs(g1 - g0) < .25; if (q.cache) return; const s = Math.sign(g1 - g0), fin = g1 - s * Math.min(Math.abs(g1 - g0) * .6, 4.2 * r / R), pos = [], nor = [], ind = [], n = 14, m = 24, P = (g, d, h) => [x + h, (R + d) * Math.cos(g), z + (R + d) * Math.sin(g)];
  const anneaux = [...Array.from({ length: m + 1 }, (_, i) => [g0 + (fin - g0) * i / m, r]), [fin, 2.3 * r], [g1, .01]];
  anneaux.forEach(([g, k]) => { for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, c = Math.cos(a), h = Math.sin(a); pos.push(...P(g, k * c, k * h)); nor.push(h, c * Math.cos(g), c * Math.sin(g)); } });
  for (let j = 0; j < anneaux.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ind.push(a, a + 1, b + 1, a, b + 1, b); }
  Object.assign(q, { pos: new Float32Array(pos), nor: new Float32Array(nor), ind: new Uint16Array(ind), col: null, mat: null }); V.charger(q);
}
const NUIT = [.086, .196, .29], melanger = (a, b, k) => a.map((x, i) => x + (b[i] - x) * borne(k, 0, 1));

// Fabrique une forme qui change souvent : on pose des quadrilatères, des boîtes et des ronds, puis on charge. A : code de matière (255 métal, 200 bois, 64 plastique, 0 mat).
function chantier() {
  const p = [], n = [], m = [], ind = [], N = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const c = { quad(a, b, d, e, k, A = 64, nn) { const u = b.map((x, i) => x - a[i]), v = e.map((x, i) => x - a[i]), f = N([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), o = p.length / 3; [a, b, d, e].forEach((x, i) => { p.push(...x); n.push(...(nn ? nn[i] : f)); m.push(...k, A); }); ind.push(o, o + 1, o + 2, o, o + 2, o + 3); return c; },
    boite([x0, y0, z0], [x1, y1, z1], k, A) { const q = c.quad; q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k, A); q([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], k, A); q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], k, A); q([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], k, A); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k, A); q([x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0], k, A); return c; },
    // Rond : profil [[rayon, hauteur], …] autour de l'axe 'y' ou 'z', à partir du point o.
    rond(axe, o, profil, k, A, t = 36) { const P = (r, h, i) => { const g = i / t * 2 * Math.PI, u = r * Math.cos(g), v = r * Math.sin(g); return axe === 'z' ? [o[0] + u, o[1] + v, o[2] + h] : [o[0] + v, o[1] + h, o[2] + u]; };
      for (let j = 1; j < profil.length; j++) { const [r0, h0] = profil[j - 1], [r1, h1] = profil[j], L = Math.hypot(r1 - r0, h1 - h0), nr = (h1 - h0) / L, nh = -(r1 - r0) / L, S = i => { const g = i / t * 2 * Math.PI, u = nr * Math.cos(g), v = nr * Math.sin(g); return axe === 'z' ? [u, v, nh] : [v, nh, u]; }; for (let i = 0; i < t; i++) c.quad(P(r0, h0, i), P(r0, h0, i + 1), P(r1, h1, i + 1), P(r1, h1, i), k, A, [S(i), S(i + 1), S(i + 1), S(i)]); } return c; },
    // uni : la pièce garde sa propre couleur (eau, verre).
    poser(V, q, uni) { Object.assign(q, { pos: new Float32Array(p), nor: new Float32Array(n), mat: uni ? null : new Uint8Array(m), col: uni ? null : new Uint8Array(p.length), ind: new Uint16Array(ind) }); V.charger(q); } };
  return c;
}
// Le pont en papier. Feuille A4 : 297 × 210 mm, 0,1 mm d'épaisseur, 80 g/m² (5 g).
const LONG = 297, DEV = 210, EP = .1, E = 3000, SY = 12, HAUT = 120, PI = Math.PI; // E et SY en MPa : valeurs courantes pour du papier de bureau
const FORMES = {
  plat: { nom: 'À plat' },
  u: { nom: 'En U', h: [10, 60, 5, 30], dim: 'Hauteur des bords' },
  plis: { nom: 'En accordéon', h: [5, 40, 1, 14], dim: 'Hauteur des plis' },
  carre: { nom: 'En tube carré', h: [20, 45, 5, 45], dim: 'Côté du carré' },
  tubes: { nom: 'En plusieurs tubes', h: [2, 6, 1, 4], dim: 'Nombre de tubes', unite: ' tubes' },
  carton: { nom: 'Comme du carton', h: [4, 16, 1, 8], dim: "Hauteur de l'accordéon" },
};
let charge = 'poids', forces = false, pose1 = 0, forme0 = 'plis', h = 14, L = 200, masse = 0, cible = 0, continu = false, rupture = 0, chute = 0, efforts = false, trace = [], anciennes = [], horloge = 0, boucle = 0, note = false, plisFixes = 0; // plisFixes : pour filmer le pliage

// Tubes : la feuille est coupée en h bandes, chacune roulée et collée sur 8 mm. Carton : deux bandes plates de 60 mm, l'accordéon dans les 90 mm qui restent.
const diametre = () => (DEV / h - 8) / PI, CARTON = 60, onde1 = () => { const n = Math.max(2, Math.round(90 * .745 / h)); return { n, pas: CARTON / n, l: Math.hypot(CARTON / n, h) }; };
// Section : segments [y0, z0, y1, z1], pli marqué entre deux segments. Les tubes sont lisses.
function section() {
  if (forme0 === 'plat') return { seg: [[-105, 0, 105, 0]], pose: 0 };
  if (forme0 === 'u') { const b = DEV / 2 - h; return { seg: [[-b - 3, h, -b, 0], [-b, 0, b, 0], [b, 0, b + 3, h]], pose: 0 }; }
  if (forme0 === 'plis') { const n = plisFixes || 2 * Math.max(1, Math.round(DEV / h / 2 / 1.03)), l = DEV / n, z = Math.min(h, l * .97), d = Math.sqrt(l * l - z * z), s = []; for (let i = 0; i < n; i++) s.push([(i - n / 2) * d, i % 2 ? z : 0, (i + 1 - n / 2) * d, i % 2 ? 0 : z]); return { seg: s, pose: z }; }
  if (forme0 === 'carre') { const s = []; let reste = DEV, i = 0; while (reste > .5) { const l = Math.min(h, reste), d = .3 * Math.floor(i / 4), q = h / 2 - d, c = [[-q, d], [q, d], [q, h - d], [-q, h - d]], a = c[i % 4], b = c[(i + 1) % 4], u = l / h; s.push([a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); reste -= l; i++; } return { seg: s, pose: h }; }
  if (forme0 === 'carton') { const { n, pas } = onde1(), s = [[-CARTON / 2, 0, CARTON / 2, 0], [-CARTON / 2, h, CARTON / 2, h]]; for (let i = 0; i < n; i++) s.push([-CARTON / 2 + i * pas, i % 2 ? h - .2 : .2, -CARTON / 2 + (i + 1) * pas, i % 2 ? .2 : h - .2]); return { seg: s, pose: h }; }
  const D = diametre(), n = 20, s = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const p = k => { const a = -PI / 2 + k / n * 2 * PI; return [(j - (h - 1) / 2) * D + D / 2 * Math.cos(a), D / 2 + D / 2 * Math.sin(a)]; }; s.push([...p(i), ...p(i + 1)]); }
  return { seg: s, pose: D, lisse: true };
}
// Inertie, hauteur utile et charge de rupture (en newtons), à partir de la section.
function calcul() {
  const S = section(); let A = 0, m = 0;
  S.seg.forEach(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b) * EP; A += l; m += l * (b + d) / 2; });
  const zg = m / A; let I0 = A * EP * EP / 12, zmax = EP / 2, zmin = -EP / 2;
  S.seg.forEach(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b) * EP, u = b - zg, v = d - zg; I0 += l * (u * u + u * v + v * v) / 3; zmax = Math.max(zmax, u, v); zmin = Math.min(zmin, u, v); });
  const parN = L / 4 * zmax / I0; // contrainte de compression pour 1 N au milieu
  // Voilement du papier comprimé, puis résistance réduite (von Kármán) ; pour les tubes, écrasement local sous la charge.
  let F = 0;
  if (forme0 === 'u') F = Math.sqrt(.9 * .57 * E * (EP / h) ** 2 * SY) / parN;
  if (forme0 === 'plis') F = Math.min(SY, Math.sqrt(.9 * 24 * E * (EP / h) ** 2 * SY)) / parN;
  if (forme0 === 'carre') { const t = EP * DEV / (4 * h); F = Math.min(SY, Math.sqrt(.9 * 4 * E * (t / h) ** 2 * SY)) / parN; }
  if (forme0 === 'carton') { const { pas } = onde1(); F = Math.min(SY, Math.sqrt(.9 * 4 * E * (EP / (2 * pas)) ** 2 * SY), Math.sqrt(.9 * 24 * E * (EP / h) ** 2 * SY)) / parN; } // la bande du dessus gondole entre deux lignes de colle
  if (forme0 === 'tubes') { const R = diametre() / 2; F = Math.min(Math.min(SY, Math.sqrt(.3 * E * EP / R * SY)) / parN, h * 2 * SY * EP * EP * Math.sqrt(R / EP)); }
  return { S, zg, I0, zmax, zmin, Fr: F, g: F / 9.81 * 1000 };
}
let C = calcul();
const descente = m => { const f = m / 1000 * 9.81, r = C.Fr ? f / C.Fr : 1; return forme0 === 'plat' ? 34 : f * L ** 3 / (48 * E * C.I0) * (1 + 1.5 * r ** 4); };

const papier = forme('papier', { mate: true }), eau = forme('eau', { clair: true, alpha: .55, couleur: [.36, .66, .85] }), filet = forme('filet', { clair: true, alpha: .5, couleur: [.55, .78, .92], cache: true });
const poids = forme('poids', {}), carton = forme('carton', {}), F1 = forme('f1', { couleur: NUIT, cache: true }), F2 = forme('f2', { couleur: NUIT, cache: true }), F3 = forme('f3', { couleur: NUIT, cache: true });
const V = ouvrir();

function cylindre(q, r0, r1, z0, z1, n = 32) {
  const p = [], N = [], ind = [];
  for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, c = Math.cos(a), s = Math.sin(a); p.push(r0 * c, r0 * s, z0, r1 * c, r1 * s, z1, r1 * c, r1 * s, z1); N.push(c, s, 0, c, s, 0, 0, 0, 1); if (i) { const k = i * 3; ind.push(k - 3, k, k + 1, k - 3, k + 1, k - 2, k - 1, k + 2, 3 * n + 3); } }
  p.push(0, 0, z1); N.push(0, 0, 1); q.pos = new Float32Array(p); q.nor = new Float32Array(N); q.ind = new Uint16Array(ind); q.col = null; q.mat = null; V.charger(q);
}
const BLANC = teinte('#F3F0E7'), BLEU = teinte('#2F62C9'), ROUGE = teinte('#D9532C');
// La feuille : on suit la ligne du pont, tranche par tranche, et on y pose la section.
function dessinerPapier() {
  const { seg, lisse, pose } = C.S, r = C.Fr ? Math.min(1, masse / 1000 * 9.81 / C.Fr) : 0, w = rupture ? descente(rupture) : descente(masse), k = doux(chute), M = L / 2;
  const bas = HAUT - w - k * (HAUT - w - 3), demi = LONG / 2, arc = Math.hypot(M, HAUT - bas);
  const NX = 60, xs = Array.from({ length: NX + 1 }, (_, i) => { const u = i / NX * 2 - 1; return Math.sign(u) * Math.pow(Math.abs(u), 1.25) * demi; });
  // Position et direction de la ligne à la distance s du milieu.
  const ligne = s => { const a = Math.abs(s), g = Math.sign(s) || 1; let x, z;
    const flex = a <= M ? HAUT - w * (1 - 3 * (a / M) ** 2 / 2 + (a / M) ** 3 / 2) : HAUT + (a - M) * w * 1.5 / M;
    let dx = M, dz = HAUT - bas; if (arc > demi) { dx = Math.min(M, demi); dz = Math.sqrt(Math.max(0, demi * demi - dx * dx)); }
    const l = Math.hypot(dx, dz), droit = [a * dx / l, bas + a * dz / l], q = doux(k * 5); x = a + (droit[0] - a) * q; z = flex + (droit[1] - flex) * q; return [g * x, z]; };
  const pos = [], nor = [], col = [], ind = [], tr = xs.map(s => { const p = ligne(s), a = ligne(s - .5), b = ligne(s + .5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { s, p, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
  seg.forEach(([y0, z0, y1, z1], j) => {
    const n = lisse ? 1 : Math.max(2, Math.round(Math.hypot(y1 - y0, z1 - z0) / 7)), l = Math.hypot(y1 - y0, z1 - z0), ny = -(z1 - z0) / l, nz = (y1 - y0) / l, base = pos.length / 3;
    tr.forEach(({ s, p, t }, i) => { for (let v = 0; v <= n; v++) {
      const u = v / n; let y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u; const haut = C.zmax > .1 ? (z - C.zg) / Math.max(C.zmax, -C.zmin) : 0, pres = Math.exp(-((s / 26) ** 2));
      // Le papier comprimé ondule avant de céder, puis s'écrase au milieu.
      const onde = r ** 3 * (1 - k) * 1.5 * Math.max(0, haut) * Math.exp(-((s / 55) ** 2)) * Math.sin(s / 6 + j * 2.1); y += ny * onde; z += nz * onde;
      const ecr = k * pres; z *= 1 - .82 * ecr; y *= 1 + (forme0 === 'carre' ? .5 : .16) * ecr; y += k * pres * 3 * Math.sin(j * 1.7 + v);
      pos.push(p[0] - t[1] * z, y, p[1] + t[0] * z); nor.push(-t[1] * nz, ny, t[0] * nz);
      const f = efforts && !chute ? borne(haut * (1 - Math.min(1, Math.abs(s) / M)) * r * 1.5, -1, 1) : 0, c = f > 0 ? BLEU : ROUGE; for (let q = 0; q < 3; q++) col.push(BLANC[q] + (c[q] - BLANC[q]) * Math.min(1, Math.abs(f)));
      if (i && v) { const a = base + i * (n + 1) + v, b = a - n - 1; ind.push(b - 1, a - 1, a, b - 1, a, b); } } });
  });
  Object.assign(papier, { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Uint8Array(col), ind: new Uint16Array(ind), mat: null }); V.charger(papier);
  // Le gobelet suit le milieu du pont.
  const pz = bas + pose * (1 - .82 * k) + .3 + k * 12, inc = k * .16;
  [P.gobelet, eau, poids, carton].forEach(q => { q.dec = [0, 0, pz]; q.axe = [.3, .954, 0]; q.pivot = [0, 0, 0]; q.angle = inc; });
  const vol = masse; let hz = 0; if (vol > 0) { let v = 0; while (v < vol && hz < 146) { const R = 31.4 + hz * .078; v += PI * R * R / 1000; hz += 1; } }
  const enPoids = charge === 'poids'; P.gobelet.cache = enPoids; poids.cache = !enPoids || !vol; carton.cache = !enPoids; if (enPoids) empiler(Math.ceil(vol / 50 - 1e-6), rupture ? 0 : pose1);
  // Forces : le poids de la charge vers le bas ; chaque appui en repousse la moitié vers le haut.
  const lf = forces && vol && !rupture ? 16 + Math.min(80, vol * .16) : 0, zt = pz + (enPoids ? 12 + 17 * Math.ceil(Math.ceil(vol / 50) / 4) : 158);
  if (lf) { fleche(V, F1, [0, 0, zt + lf], [0, 0, zt], 3.4); [[F2, -1], [F3, 1]].forEach(([q, s]) => fleche(V, q, [s * (M + 5), -132, HAUT - 4 - lf / 2], [s * (M + 5), -132, HAUT - 4], 3.4)); } else F1.cache = F2.cache = F3.cache = true;
  eau.cache = enPoids || !vol; if (!eau.cache) cylindre(eau, 31.2, 31.2 + hz * .078, 3, 3 + hz);
  filet.cache = enPoids || !(coule && !rupture); if (!filet.cache) { cylindre(filet, 3, 2.4, pz + 3 + hz, pz + 330, 12); }
}
// Poids de 50 g en acier (22 mm de diamètre, 17 mm de haut), empilés sur un carton de 60 × 60 mm. Le dernier descend.
function empiler(n, chute1) {
  const pos = [], nor = [], ind = [], col = [], N = 26, prof = [[0, 0, -1], [10.2, 0, -1], [11, .8, 0], [11, 15.4, 0], [10.2, 16.2, 1], [3.4, 16.2, 1], [3, 15.4, 1], [0, 15.4, 1]];
  for (let j = 0; j < n; j++) { const c = [[-12.5, -12.5], [12.5, 12.5], [12.5, -12.5], [-12.5, 12.5]][j % 4], z = 1.6 + Math.floor(j / 4) * 16.4 + (j === n - 1 ? chute1 : 0), b = pos.length / 3;
    prof.forEach(([r, h, g]) => { for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI; pos.push(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z + h); nor.push(g ? 0 : Math.cos(a), g ? 0 : Math.sin(a), g); col.push(201, 206, 212); } });
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < N; i++) { const p = b + k * (N + 1) + i, q = p + N + 1; ind.push(p, p + 1, q + 1, p, q + 1, q); } }
  if (n) { Object.assign(poids, { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Uint8Array(col), ind: new Uint16Array(ind), mat: null }); V.charger(poids); }
}
function preparerCarton() { const p = [], n = [], ind = [], q = (a, b, c, d, m) => { const k = p.length / 3; p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) n.push(...m); ind.push(k, k + 1, k + 2, k, k + 2, k + 3); }, r = 30, h = 1.5;
  q([-r, -r, h], [r, -r, h], [r, r, h], [-r, r, h], [0, 0, 1]); q([-r, -r, 0], [r, -r, 0], [r, -r, h], [-r, -r, h], [0, -1, 0]); q([r, -r, 0], [r, r, 0], [r, r, h], [r, -r, h], [1, 0, 0]); q([r, r, 0], [-r, r, 0], [-r, r, h], [r, r, h], [0, 1, 0]); q([-r, r, 0], [-r, -r, 0], [-r, -r, h], [-r, r, h], [-1, 0, 0]);
  Object.assign(carton, { couleur: [.72, .56, .38], mate: true, pos: new Float32Array(p), nor: new Float32Array(n), ind: new Uint16Array(ind) }); V.charger(carton); }
let coule = false;
const nb = (x, d = 0) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });
function afficher() {
  P.appui_g.dec = [-L / 2, 0, 0]; P.appui_d.dec = [L / 2, 0, 0]; dessinerPapier();
  $('masse').textContent = nb(masse) + ' g'; $('fleche').textContent = rupture ? 'cédé' : nb(descente(masse), descente(masse) < 10 ? 1 : 0) + ' mm';
  const tout = [...anciennes, trace], mx = Math.max(200, ...tout.flat().map(p => p[0])) * 1.05, my = Math.max(4, ...tout.flat().map(p => p[1])) * 1.1, ch = t => t.map(([a, b], i) => (i ? 'L' : 'M') + (44 + a / mx * 348).toFixed(1) + ' ' + (156 - b / my * 140).toFixed(1)).join('');
  coupes(); $('courbe').setAttribute('d', ch(trace)); $('anciennes').setAttribute('d', anciennes.map(ch).join(''));
  const px = [50, 100, 200, 500].find(p => mx / p < 6) || 1000, py = [1, 2, 5, 10, 20].find(p => my / p < 6) || 50; let g = '';
  for (let x = 0; x <= mx; x += px) g += `<text x="${44 + x / mx * 348}" y="171" text-anchor="middle">${x}</text>`; for (let y = py; y <= my; y += py) g += `<text x="38" y="${160 - y / my * 140}" text-anchor="end">${y}</text><path d="M44 ${156 - y / my * 140}H392" stroke="#E3EBF0"/>`; $('grille').innerHTML = g;
  V.redessiner();
}
// La coupe du pont au milieu : bleu = comprimé, rouge = tendu. r : part de la charge de rupture.
const dessinCoupe = (c, r, x, y, e) => c.S.seg.map(([a, b, d, f]) => { const n = Math.max(1, Math.round(Math.hypot(d - a, f - b) * e / 6)); let s = ''; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, z = b + (f - b) * (u + v) / 2, t = (z - c.zg) / Math.max(c.zmax, -c.zmin, .1) * Math.min(1, r), k = melanger([150, 160, 170], t > 0 ? BLEU : ROUGE, Math.abs(t) * 1.6); s += `<path d="M${(x + (a + (d - a) * u) * e).toFixed(1)} ${(y - (b + (f - b) * u) * e).toFixed(1)}L${(x + (a + (d - a) * v) * e).toFixed(1)} ${(y - (b + (f - b) * v) * e).toFixed(1)}" stroke="rgb(${k.map(Math.round)})"/>`; } return s; }).join('');
let coupesFaites = 0;
function coupes() {
  if (coupesFaites === L) return; coupesFaites = L; const g = [forme0, h]; let s = '';
  ['u', 'plis', 'carre', 'tubes', 'carton'].forEach((f, i) => { forme0 = f; h = FORMES[f].h[3]; const c = calcul(), x = [70, 200, 330, 120, 280][i], y = [62, 62, 62, 142, 142][i]; s += `<g fill="none" stroke-width="2.6" stroke-linecap="round">${dessinCoupe(c, .98 / c.Fr, x, y, f === 'u' ? .62 : f === 'plis' ? .85 : 1)}</g><text x="${x}" y="${y + 18}" text-anchor="middle">${FORMES[f].nom.replace('En ', '').replace('Comme', 'comme')}</text>`; });
  [forme0, h] = g; $('coupes').innerHTML = s;
}
function neuf(garder) {
  if (trace.length > 1) anciennes = [...anciennes, trace].slice(-4); if (!garder) anciennes = [];
  masse = cible = rupture = chute = pose1 = 0; continu = coule = note = false; boucle++; C = calcul(); trace = [[0, forme0 === 'plat' ? 0 : 0]]; ['verser', 'filer'].forEach(k => $(k).disabled = false); boutons();
  $('etat').textContent = forme0 === 'plat' ? 'La feuille pend déjà sous son propre poids. Charge-la un peu.' : 'Charge le pont et surveille la descente.'; afficher();
}
function noter(cede) {
  if (note) return; note = true; const t = $('essais'); if (t.querySelector('[colspan]')) t.textContent = '';
  const l = document.createElement('tr'), f = FORMES[forme0]; [f.nom, f.h ? h + (f.unite || ' mm') : '', L + ' mm', cede ? nb(charge === 'poids' ? tenue : rupture) + ' g' : '1 000 g'].forEach(x => { const c = document.createElement('td'); c.textContent = x; l.appendChild(c); }); t.prepend(l); while (t.children.length > 8) t.lastChild.remove();
  const d = DEFIS[n0], ok = d.test(cede ? (charge === 'poids' ? tenue : rupture) : 1000, descente(masse)); if (ok !== null) $('defi').textContent = ok ? 'Réussi.' : d.non;
}
function avancer() {
  const n = ++boucle; let avant = performance.now();
  requestAnimationFrame(function pas(t) {
    if (n !== boucle) return; const s = borne(t - avant, 0, 60) / 1000; avant = t; horloge += s;
    if (rupture) { chute = calme ? 1 : Math.min(1, chute + s * (.35 + chute * 3.2)); afficher(); if (chute < 1) requestAnimationFrame(pas); return; }
    if (charge === 'poids') { coule = masse < cible || pose1 > 0; if (pose1 > 0) pose1 = Math.max(0, pose1 - s * 130); else if (masse < cible) { masse += 50; pose1 = calme ? 0 : 46; } if (pose1 > 0) { afficher(); requestAnimationFrame(pas); return; } }
    else { coule = masse < cible; if (coule) masse = Math.min(cible, masse + s * (continu ? 70 : 60)); } trace.push([masse, descente(masse)]);
    if (forme0 === 'plat' ? masse > 8 : masse >= C.g) { rupture = Math.round(masse); if (charge === 'poids') tenue = rupture - 50; coule = continu = false; cible = masse; ['verser', 'filer'].forEach(k => $(k).disabled = true); boutons(); $('etat').textContent = CEDE[forme0]; noter(true); }
    else if (masse >= 1000) { coule = continu = false; ['verser', 'filer'].forEach(k => $(k).disabled = true); $('etat').textContent = '1 000 g sont posés et le pont tient encore. Augmente la portée ou change la forme.'; noter(false); }
    else if (masse > C.g * .72) $('etat').textContent = 'Le papier ondule au milieu : la rupture est proche.';
    afficher(); if (coule || rupture) requestAnimationFrame(pas); });
}
const CEDE = { plat: 'La feuille plie tout de suite : elle n\'a aucune hauteur.', u: 'Les bords du U se sont voilés, puis le pont s\'est plié au milieu.', plis: 'Le haut des plis s\'est écrasé, puis le pont s\'est plié au milieu.', carre: 'Le dessus du tube s\'est creusé, puis le pont s\'est plié.', tubes: 'Les tubes se sont aplatis sous la charge, puis le pont s\'est plié.', carton: 'La bande du dessus a gondolé entre deux lignes de colle, puis le pont s\'est plié.' };
let tenue = 0;
const boutons = () => { const p = charge === 'poids'; $('verser').textContent = p ? 'Poser 50 g' : "Verser 50 g d'eau"; $('filer').textContent = continu ? "S'arrêter" : p ? 'Charger jusqu\'à la rupture' : "Verser sans s'arrêter"; ['poids', 'eau'].forEach(c => $('c-' + c).setAttribute('aria-pressed', c === charge)); };
const DEFIS = [
  { t: 'Règle la portée sur 200 mm. Trouve un accordéon qui tient 600 g et qui descend de moins de 3 mm.', test: (g, d) => forme0 === 'plis' && L === 200 ? g >= 600 && d < 3 : null, non: 'Pas encore. Change la hauteur des plis et recommence.' },
  { t: 'Garde le même accordéon. Fais un essai à 270 mm, puis un essai à 150 mm. Compare les deux masses dans ton tableau.', test: () => null },
  { t: 'Fais un pont avec plusieurs tubes et une portée de 200 mm. Trouve le nombre de tubes qui tient au moins 850 g.', test: g => forme0 === 'tubes' && L === 200 ? g >= 850 : null, non: 'Pas encore. Change le nombre de tubes et recommence.' },
  { t: 'Appuie sur « Voir où le papier travaille », puis charge. Quelle partie du pont est comprimée : le haut ou le bas ?', test: () => null },
]; let n0 = 0;
const defi = () => { $('consigne').textContent = DEFIS[n0].t; $('defi').textContent = ''; };
const INFO = { tubes: "La feuille est coupée en bandes. Chaque bande est roulée et collée, puis les tubes sont posés côte à côte.", carton: "La feuille est coupée en trois bandes : un accordéon, collé entre deux bandes plates. Un vrai carton contient plus de papier, il est donc plus solide." };
const dimension = () => { $('vh').textContent = forme0 === 'tubes' ? h + ' (' + nb(diametre()) + ' mm de diamètre)' : h + ' mm'; $('info-h').hidden = !INFO[forme0]; $('info-h').textContent = INFO[forme0] || ''; };
function choisir(f) {
  forme0 = f; const d = FORMES[f]; [...$('formes').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); $('bloc-h').hidden = !d.h;
  if (d.h) { const i = $('h'); [i.min, i.max, i.step] = d.h; i.value = h = d.h[3]; $('nom-h').textContent = d.dim; dimension(); } neuf(true);
}
if (V) {
  Object.keys(FORMES).forEach(f => { const b = document.createElement('button'); b.textContent = FORMES[f].nom; b.dataset.f = f; b.onclick = () => choisir(f); $('formes').appendChild(b); });
  $('h').oninput = e => { h = +e.target.value; dimension(); neuf(true); }; $('L').oninput = e => { L = +e.target.value; $('vL').textContent = L; neuf(true); }; $('vL').textContent = L;
  $('verser').onclick = () => { continu = false; cible = Math.min(1000, Math.round((Math.max(cible, masse) + 50) / 50) * 50); avancer(); };
  $('filer').onclick = () => { continu = !continu; cible = continu ? 1000 : masse; boutons(); avancer(); };
  $('vider').onclick = () => neuf(true); ['poids', 'eau'].forEach(c => $('c-' + c).onclick = () => { charge = c; neuf(true); }); $('forces').onclick = e => { forces = !forces; e.target.setAttribute('aria-pressed', forces); $('legende-f').hidden = !forces; afficher(); }; $('efforts').onclick = e => { efforts = !efforts; e.target.setAttribute('aria-pressed', efforts); $('legende').hidden = !efforts; afficher(); };
  $('autre').onclick = () => { n0 = (n0 + 1) % DEFIS.length; defi(); }; defi(); preparerCarton(); choisir('plis');
}
