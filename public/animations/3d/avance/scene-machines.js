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
// Trois machines fabriquent le même porte-clés. La matière est un relief : une grille de hauteurs que l'outil creuse ou remplit.
const LX = 120, LY = 80, PAS = .4, NX = Math.round(LX / PAS) + 1, NY = Math.round(LY / PAS) + 1, VIDE = -.6, PI = Math.PI; // sous Z = 0, le point est caché dans le plateau
const PIECE = { x: 50, y: 30, r: 13 }, TROU = [-39, 18, 3.2];
const MACHINES = {
  fraiseuse: { nom: 'Fraiseuse', ep: 8, dens: .6, vues: ['martyr', 'brides', 'broche', 'fraise'], brut: [207, 166, 112, 200], coupe: [226, 192, 142, 200], texte: 'Au collège, on l\'appelle souvent « Charlyrobot », du nom d\'une marque. Un outil coupant, la fraise, tourne très vite. Il creuse le bois et le transforme en copeaux. Il passe plusieurs fois, un peu plus bas à chaque fois.' },
  laser: { nom: 'Découpeuse laser', ep: 3, dens: .6, vues: ['nid', 'laser'], brut: [214, 178, 126, 200], coupe: [66, 40, 24, 0], texte: 'Un faisceau de lumière très concentré brûle le bois. Peu puissant, il marque la surface. Plus puissant et plus lent, il traverse la plaque.' },
  imprimante: { nom: 'Imprimante 3D', ep: 4.2, dens: 1.24, vues: ['chauffant', 'tete'], brut: [242, 104, 78, 64], coupe: [242, 104, 78, 64], texte: 'La buse fond un fil de plastique, à environ 200 °C, et le dépose sur le plateau. Regarde comment la pièce grandit.' },
};
const H = new Float32Array(NX * NY), relief = forme('relief', {}), copeaux = forme('copeaux', { mate: true }), point = forme('point', { lueur: [1, .86, .5], cache: true }), rayon = forme('rayon', { clair: true, alpha: .6, couleur: [1, .25, .2], cache: true }), halo = forme('halo', { clair: true, alpha: .35, couleur: [1, .55, .15], cache: true }), cable = forme('cable', { couleur: [.11, .13, .15] });
const V = ouvrir();

// Dessin du porte-clés, lu dans une petite image : 1 pixel par point de la grille.
const [gC, gM] = (() => {
  const c = document.createElement('canvas'); c.width = NX; c.height = NY; const x = c.getContext('2d', { willReadFrequently: true }), lire = f => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, NX, NY); x.setTransform(1 / PAS, 0, 0, -1 / PAS, (NX - 1) / 2 + .5, (NY - 1) / 2 + .5); x.fillStyle = '#fff'; f(); const d = x.getImageData(0, 0, NX, NY).data, m = new Uint8Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) m[j * NX + i] = d[((NY - 1 - j) * NX + i) * 4]; return m; };
  const { x: a, y: b, r } = PIECE;
  return [lire(() => { x.beginPath(); x.moveTo(-a + r, -b); x.arcTo(a, -b, a, b, r); x.arcTo(a, b, -a, b, r); x.arcTo(-a, b, -a, -b, r); x.arcTo(-a, -b, a, -b, r); x.arc(TROU[0], TROU[1], TROU[2], 0, 2 * PI, true); x.fill('evenodd'); }),
    lire(() => { x.beginPath(); const n = 10; for (let i = 0; i < n; i++) for (const [d, R] of [[-.3, 13], [-.17, 17.5], [.17, 17.5], [.3, 13]]) { const g = (i + d) / n * 2 * PI; x.lineTo(20 + R * Math.cos(g), 6 + R * Math.sin(g)); } x.closePath(); x.moveTo(26, 6); x.arc(20, 6, 6, 0, 2 * PI, true); x.fill('evenodd');
      x.scale(1, -1); x.font = '800 15px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.fillText('TECHNO', 0, 24, 82); x.font = '800 24px Arial, Helvetica, sans-serif'; x.fillText('3D', -16, 0); })];
})();
const CONTOUR = gC.map(x => x > 127 ? 1 : 0), MOTIF = gM.map(x => x > 127 ? 1 : 0); // gC, gM : bords adoucis, de 0 à 255
const ix = (x, y) => Math.round((y + LY / 2) / PAS) * NX + Math.round((x + LX / 2) / PAS);
const rogner = (m, r) => { const n = Math.ceil(r / PAS), o = new Uint8Array(m.length); for (let j = n; j < NY - n; j++) for (let i = n; i < NX - n; i++) { let k = 1; for (let b = -n; b <= n && k; b++) for (let a = -n; a <= n; a++) if (Math.hypot(a, b) * PAS <= r && !m[(j + b) * NX + i + a]) { k = 0; break; } o[j * NX + i] = k; } return o; };
// Lignes de va-et-vient à l'intérieur d'un dessin.
function hachures(m, ecart, z, v, colonnes) {
  const t = [], n = Math.round(ecart / PAS), A = colonnes ? NX : NY, B = colonnes ? NY : NX, at = (l, k) => colonnes ? m[k * NX + l] : m[l * NX + k], co = (l, k) => colonnes ? [l * PAS - LX / 2, k * PAS - LY / 2] : [k * PAS - LX / 2, l * PAS - LY / 2]; let sens = 1;
  for (let l = 0; l < A; l += n) { const s = []; let d = -1; for (let k = 0; k <= B; k++) { const o = k < B && at(l, k); if (o && d < 0) d = k; if (!o && d >= 0) { s.push([d, k - 1]); d = -1; } } if (!s.length) continue; if (sens < 0) s.reverse(); s.forEach(([a, b]) => { const p = sens > 0 ? a : b, q = sens > 0 ? b : a; t.push({ p: co(l, p), z, v, saut: 1 }, { p: co(l, q), z, v }); }); sens = -sens; }
  return t;
}
const tourPiece = (d, z, v) => { const { x: a, y: b, r } = PIECE, t = [], n = 14; [[a - r, b - r, 0], [-a + r, b - r, 1], [-a + r, -b + r, 2], [a - r, -b + r, 3]].forEach(([x, y, k]) => { for (let i = 0; i <= n; i++) { const g = (k + i / n) * PI / 2; t.push([x + (r + d) * Math.cos(g), y + (r + d) * Math.sin(g)]); } }); t.push(t[0]); return t.map((p, i) => ({ p, z, v, saut: !i })); };
const cercle = ([x, y], r, z, v) => Array.from({ length: 25 }, (_, i) => ({ p: [x + r * Math.cos(i / 12 * PI), y + r * Math.sin(i / 12 * PI)], z, v, saut: !i }));
function chemin(k) {
  if (k === 'fraiseuse') return [...hachures(rogner(MOTIF, .4), 1.2, 5.6, 30).map(o => ({ ...o, grave: 1 })), ...[5, 2, -.5].flatMap(z => cercle(TROU, TROU[2] - 1.2, z, 20)), ...[5.2, 2.4, -.5].flatMap(z => tourPiece(1.3, z, 34))];
  if (k === 'laser') return [...hachures(MOTIF, .8, 2.7, 190).map(o => ({ ...o, grave: 1 })), ...cercle(TROU, TROU[2], -.5, 14), ...tourPiece(.3, -.5, 24)];
  const dedans = rogner(CONTOUR, 1.4), haut = rogner(CONTOUR.map((x, i) => x && !MOTIF[i]), .7), t = [];
  for (let c = 1; c <= 6; c++) { const z = c * .7; t.push(...tourPiece(-1, z, 170), ...cercle(TROU, TROU[2] + 1, z, 90), ...hachures(c > 4 ? haut : dedans, 1.6, z, 260, c % 2).map(o => ({ ...o, haut: c > 4 }))); } return t;
}
// Relief : positions fixes en X et Y, hauteur et orientation refaites là où l'outil vient de passer.
{ const n = NX * NY, ind = []; relief.pos = new Float32Array(n * 3); relief.nor = new Float32Array(n * 3); relief.mat = new Uint8Array(n * 4); relief.col = new Uint8Array(n * 3);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i; relief.pos[q * 3] = i * PAS - LX / 2; relief.pos[q * 3 + 1] = j * PAS - LY / 2; if (i && j) ind.push(q - NX - 1, q - NX, q, q - NX - 1, q, q - 1); } relief.ind = relief.tout = new Uint16Array(ind); }
let sale = null;
const salir = (a, b, c, d) => sale = sale ? [Math.min(sale[0], a), Math.min(sale[1], b), Math.max(sale[2], c), Math.max(sale[3], d)] : [a, b, c, d];
function lisser() {
  if (!sale) return; const [a, b, c, d] = sale; sale = null; const p = relief.pos, N = relief.nor;
  for (let j = Math.max(0, b - 1); j <= Math.min(NY - 1, d + 1); j++) for (let i = Math.max(0, a - 1); i <= Math.min(NX - 1, c + 1); i++) { const q = j * NX + i, u = (H[j * NX + Math.max(0, i - 1)] - H[j * NX + Math.min(NX - 1, i + 1)]) / (2 * PAS), v = (H[Math.max(0, j - 1) * NX + i] - H[Math.min(NY - 1, j + 1) * NX + i]) / (2 * PAS), l = Math.hypot(u, v, 1); p[q * 3 + 2] = H[q]; N[q * 3] = u / l; N[q * 3 + 1] = v / l; N[q * 3 + 2] = 1 / l; }
  if (V) V.rafraichir(relief);
}
let machine = 'fraiseuse', M = MACHINES.fraiseuse, route = [], total = 0, etape = 0, ici = [0, 0, 30], fait = 0, marche = false, fini = false, suivre = false, sortie = 0, boucle = 0, agit = false, tourF = 0, bilan = {}, grains = [], grainN = 0;

function empreinte(x, y, z, o) {
  const r = machine === 'laser' ? (o.grave ? .6 : .8) : 1.6, n = Math.ceil(r / PAS), ci = Math.round((x + LX / 2) / PAS), cj = Math.round((y + LY / 2) / PAS); let ote = 0;
  for (let j = Math.max(1, cj - n); j <= Math.min(NY - 2, cj + n); j++) for (let i = Math.max(1, ci - n); i <= Math.min(NX - 2, ci + n); i++) {
    const d = Math.hypot(i * PAS - LX / 2 - x, j * PAS - LY / 2 - y); if (d > r) continue; const q = j * NX + i, k = q * 4, c = gC[q] / 255, m = gM[q] / 255;
    if (machine === 'imprimante') { const cv = c * (o.haut ? 1 - m : 1), h = VIDE + (z - VIDE) * cv - .16 * Math.min(1, d / 1.25) ** 2; if (h > H[q]) { H[q] = h; const t = .93 + .07 * (1 - d / r); for (let c = 0; c < 3; c++) relief.mat[k + c] = M.brut[c] * t; } continue; }
    // Bord net : la profondeur suit le dessin adouci, pas les points de la grille.
    const part = o.grave ? m : 1 - c, but = M.ep + (z - M.ep) * part; if (part < .04 || H[q] <= but + .01) continue;
    ote += H[q] - but; H[q] = but; const t = .96 + .08 * Math.random(), f = Math.min(1, part * 1.3); for (let c = 0; c < 3; c++) relief.mat[k + c] = Math.min(255, (M.brut[c] + (M.coupe[c] - M.brut[c]) * f) * t); relief.mat[k + 3] = f > .5 ? M.coupe[3] : M.brut[3];
  }
  salir(ci - n, cj - n, ci + n, cj + n); return ote;
}
// Copeaux : petits éclats projetés par la fraise, qui retombent sur la machine.
const NC = 420; { const n = NC * 3; copeaux.pos = new Float32Array(n * 3).fill(-30); copeaux.nor = new Float32Array(n * 3); copeaux.ind = Uint16Array.from({ length: n }, (_, i) => i); copeaux.col = new Uint8Array(n * 3); for (let i = 0; i < n; i++) copeaux.col.set([230, 200, 152], i * 3); }
function bougerCopeaux(s) {
  if (!grains.length) return;
  grains.forEach(g => { if (g.pose) return; g.v[2] -= 420 * s; for (let k = 0; k < 3; k++) g.p[k] += g.v[k] * s; g.a += s * g.w; const surPlaque = Math.abs(g.p[0]) < 59 && Math.abs(g.p[1]) < 39, sol = surPlaque ? H[ix(g.p[0], g.p[1])] + .3 : Math.abs(g.p[0]) < 74 && Math.abs(g.p[1]) < 54 ? -.2 : -7.6; if (g.v[2] < 0 && g.p[2] < sol) { g.p[2] = sol; g.pose = true; }
    for (let k = 0; k < 3; k++) { const b = g.a + k * 2.1, o = (g.n * 3 + k) * 3; copeaux.pos[o] = g.p[0] + g.t * Math.cos(b); copeaux.pos[o + 1] = g.p[1] + g.t * .6 * Math.sin(b); copeaux.pos[o + 2] = g.p[2] + (k ? 0 : g.t * .5); copeaux.nor[o] = .3 * Math.cos(b); copeaux.nor[o + 1] = .3 * Math.sin(b); copeaux.nor[o + 2] = .95; } });
  grains = grains.filter(g => !g.pose); V.charger(copeaux);
}
const semer = (x, y, z) => { const a = Math.random() * 2 * PI, v = 30 + Math.random() * 75; grains.push({ n: grainN = (grainN + 1) % NC, p: [x, y, z + 1], v: [Math.cos(a) * v, Math.sin(a) * v, 40 + Math.random() * 75], a, w: 12 * (Math.random() - .5), t: .5 + Math.random() * .8 }); };

function masses() { let p = 0, d = 0; for (let q = 0; q < H.length; q++) { const h = Math.max(0, H[q]); if (CONTOUR[q]) p += h; else d += h; } const f = PAS * PAS / 1000 * M.dens, brut = machine === 'imprimante' ? 0 : LX * LY * M.ep / 1000 * M.dens; p *= f; return [p, machine === 'imprimante' ? 0 : brut - p]; }
const g1 = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' g';
function afficher() {
  const [x, y, zt] = ici;
  P.portique.dec = [0, y, 0]; P.chariot.dec = [x, y, 0]; ['broche', 'fraise', 'laser', 'tete'].forEach(n => P[n].dec = [x, y, n === 'laser' ? M.ep - 6 : zt]);
  Object.assign(P.fraise, { axe: [0, 0, 1], pivot: [0, 0, 0], angle: tourF });
  const actif = marche && agit && machine === 'laser', s = [x, y, M.ep]; [point, rayon, halo].forEach(q => { q.cache = !actif; q.dec = s; });
  V.fil(cable, [machine === 'imprimante' ? [x, y, zt + 72] : [x, y + 34, 140], ...(machine === 'imprimante' ? [[x + 4, y + 6, zt + 120]] : []), [x * .8 + 20, y + 62, 172], [x * .3 + 60, y * .5 + 92, 120], [96, 126, 20], [96, 128, -30]], 2.6);
  $('fait').textContent = Math.floor(fait / total * 100) + ' %';
  if (suivre && !sortie) { V.cam.centre = [x * .8, y * .8, 10]; V.cam.rayon = 52; } else Object.assign(V.cam, { centre: I.vue.centre, rayon: I.vue.rayon });
  // Pièce sortie : elle monte et se présente, la machine disparaît.
  if (sortie) { const k = doux(sortie); relief.dec = [0, 0, 26 * k]; relief.axe = [1, 0, 0]; relief.pivot = [0, 0, 0]; relief.angle = .5 * k; V.cam.centre = [0, 8 * (1 - k), 26]; V.cam.rayon = I.vue.rayon + (72 - I.vue.rayon) * k; } else { relief.dec = [0, 0, 0]; relief.angle = 0; }
  const machineVue = sortie < .5; ['bati', 'portique', 'chariot', 'cable', 'copeaux'].forEach(n => P[n].cache = !machineVue || (n === 'copeaux' && machine !== 'fraiseuse')); ['martyr', 'nid', 'chauffant', 'brides', 'broche', 'fraise', 'laser', 'tete'].forEach(n => P[n].cache = !machineVue || !M.vues.includes(n));
  V.redessiner();
}
function compter() { const [p, d] = masses(); $('mp').textContent = fini || machine === 'imprimante' ? g1(p) : '…'; $('md').textContent = g1(d < .5 ? 0 : fini ? d : volOte * M.dens / 1000); }
let volOte = 0;
function charger(k) {
  relief.ind = relief.tout; machine = k; M = MACHINES[k]; boucle++; marche = fini = agit = false; etape = fait = sortie = volOte = 0; grains = []; copeaux.pos.fill(-30); V.charger(copeaux); route = chemin(k);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i, bord = !i || !j || i === NX - 1 || j === NY - 1; H[q] = k === 'imprimante' || bord ? VIDE : M.ep; relief.mat.set(M.brut, q * 4); }
  ici = [route[0].p[0], route[0].p[1], M.ep + 14]; total = 0; let av = route[0].p; route.forEach(o => { total += Math.hypot(o.p[0] - av[0], o.p[1] - av[1]); av = o.p; });
  salir(0, 0, NX - 1, NY - 1); V.charger(relief); lisser(); [...$('machines').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k));
  $('texte').textContent = M.texte; $('lancer').textContent = 'Lancer'; $('lancer').disabled = false; $('sortir').disabled = true; $('sortir').textContent = 'Sortir la pièce'; $('etat').textContent = 'Lance la machine et observe son outil.'; compter(); afficher();
}
function avancer(s) {
  // Avance le long du chemin, par petits pas, en creusant ou en déposant. Entre deux tracés, l'outil se relève.
  let reste = s * +$('vit').value;
  while (reste > 0 && etape < route.length) {
    const o = route[etape], dx = o.p[0] - ici[0], dy = o.p[1] - ici[1], d = Math.hypot(dx, dy), leve = o.saut && d > .3;
    agit = !o.saut; const v = o.saut ? Math.max(o.v * 1.6, 110) : o.v, pas = Math.min(d, v * reste, o.saut ? 4 : .4);
    if (d < 1e-6) { etape++; continue; }
    ici[0] += dx / d * pas; ici[1] += dy / d * pas; fait += pas; reste -= Math.max(pas / v, 1e-5);
    ici[2] = leve ? (machine === 'imprimante' ? o.z + .5 : M.ep + 3) : o.z;
    if (!o.saut) { const ote = empreinte(ici[0], ici[1], o.z, o); volOte += ote * PAS * PAS; if (machine === 'fraiseuse' && ote > .4 && Math.random() < .3) semer(ici[0], ici[1], M.ep); }
    if (pas >= d - 1e-6) etape++;
  }
  if (etape >= route.length) { marche = false; fini = true; agit = false; ici = [-40, 62, M.ep + 24]; fait = total; $('lancer').disabled = true; $('sortir').disabled = false; $('etat').textContent = 'La pièce est finie. Sors-la de la machine.'; const [p, d] = masses(); bilan[machine] = [p, d]; ecrireBilan(); }
}
function tourner() {
  const n = ++boucle; let avant = performance.now(), c = 0;
  requestAnimationFrame(function pas(t) { if (n !== boucle) return; const s = borne(t - avant, 0, 60) / 1000; avant = t; if (marche) { avancer(s); tourF = (tourF + s * 47) % (2 * PI); lisser(); if (++c % 12 === 0 || fini) compter(); } bougerCopeaux(s);
    if (sortie && sortie < 1) sortie = calme ? 1 : Math.min(1, sortie + s * .9); afficher(); if (marche || grains.length || (sortie && sortie < 1)) requestAnimationFrame(pas); });
}
function ecrireBilan() { $('bilan').innerHTML = Object.keys(MACHINES).map(k => `<tr><td>${MACHINES[k].nom}</td><td>${bilan[k] ? g1(bilan[k][0]) : 'à faire'}</td><td>${bilan[k] ? g1(bilan[k][1]) : 'à faire'}</td></tr>`).join(''); }
const Q = [
  ['Tu veux un porte-clés en bois massif, avec un creux de 2 mm. Quelle machine choisis-tu ?', ['fraiseuse', 'découpeuse laser', 'imprimante 3D'], 0, 'La fraise descend à la profondeur voulue. Le laser marque la surface, et l\'imprimante dépose du plastique.'],
  ['Pourquoi la fraiseuse fait-elle trois fois le tour de la pièce ?', ['pour polir le bord', 'pour enlever un peu d\'épaisseur à chaque tour', 'pour refroidir le bois'], 1, 'Couper toute l\'épaisseur d\'un coup casserait l\'outil. On descend par passes.'],
  ['La plaque est tenue par des brides sur la fraiseuse, pas sur la découpeuse laser. Pourquoi ?', ['le laser ne pousse pas la plaque', 'la plaque est plus lourde', 'le laser travaille plus vite'], 0, 'La fraise appuie sur le bois et pourrait le faire bouger. La lumière ne pousse pas.'],
  ['Il faut un porte-clés deux fois plus épais. Pour quelle machine le temps double-t-il à peu près ?', ['découpeuse laser', 'aucune', 'imprimante 3D'], 2, 'Deux fois plus de matière à déposer, donc à peu près deux fois plus de temps.'],
]; let q0 = 0;
function poser() { const [t, c, bon, p] = Q[q0]; $('question').textContent = t; $('retour').textContent = ''; $('choix').textContent = ''; c.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x; b.onclick = () => { [...$('choix').children].forEach(y => y.setAttribute('aria-pressed', y === b)); $('retour').textContent = i === bon ? 'Oui. ' + p : 'Non. Observe encore la machine, puis réessaie.'; }; $('choix').appendChild(b); }); }
if (V) {
  const disque = (q, r, z) => { const p = [0, 0, z], n = [0, 0, 1], ind = []; for (let i = 0; i <= 20; i++) { const a = i / 10 * PI; p.push(r * Math.cos(a), r * Math.sin(a), z); n.push(0, 0, 1); if (i) ind.push(0, i, i + 1); } Object.assign(q, { pos: new Float32Array(p), nor: new Float32Array(n), ind: new Uint16Array(ind), col: null, mat: null }); V.charger(q); };
  disque(point, .8, .3); disque(halo, 3.4, .25); V.fil(rayon, [[0, 0, 0], [0, 0, 4], [0, 0, 8]], .35);
  Object.keys(MACHINES).forEach(k => { const b = document.createElement('button'); b.textContent = MACHINES[k].nom; b.dataset.m = k; b.onclick = () => charger(k); $('machines').appendChild(b); });
  $('lancer').onclick = () => { marche = !marche; $('lancer').textContent = marche ? 'Pause' : 'Reprendre'; if (marche) $('etat').textContent = { fraiseuse: 'La fraise creuse d\'abord le dessin, puis elle découpe le contour.', laser: 'Le laser grave le dessin ligne par ligne, puis il suit le contour.', imprimante: 'La buse dépose le contour, puis elle remplit l\'intérieur.' }[machine]; tourner(); };
  $('refaire').onclick = () => charger(machine); $('suivre').onclick = e => { suivre = !suivre; e.target.setAttribute('aria-pressed', suivre); afficher(); };
  $('sortir').onclick = () => { if (sortie) { sortie = 0; $('sortir').textContent = 'Sortir la pièce'; afficher(); return; } sortie = .01; $('sortir').textContent = 'Revoir la machine';
    for (let q = 0; q < H.length; q++) if (gC[q] < 20) H[q] = VIDE; salir(0, 0, NX - 1, NY - 1); relief.ind = relief.tout.filter((_, i, t) => { const a = i - i % 3; return H[t[a]] > 0 || H[t[a + 1]] > 0 || H[t[a + 2]] > 0; }); V.charger(relief); lisser(); $('etat').textContent = 'Compare le bord et le dessin avec ceux des deux autres machines.'; tourner(); };
  $('vit').oninput = e => $('vv').textContent = e.target.value; $('vv').textContent = $('vit').value; $('autre').onclick = () => { q0 = (q0 + 1) % Q.length; poser(); };
  poser(); ecrireBilan(); charger('fraiseuse');
}
