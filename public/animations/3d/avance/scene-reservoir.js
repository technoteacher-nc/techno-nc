(() => {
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
// Le niveau d'eau (niv), la panne (pan) et l'ouverture du clapet (ouvert) sont calculés par la page à plat.
const EAU = [.33, .66, .84], eau = forme('eau', { clair: true, alpha: .42, couleur: EAU, brillant: true }), jet = forme('jet', { clair: true, alpha: .6, couleur: EAU, cache: true }), filet = forme('filet', { clair: true, alpha: .6, couleur: EAU, cache: true }), deb = forme('deb', { clair: true, alpha: .7, couleur: EAU, cache: true }), bras = forme('bras', { couleur: teinte('#39424C').map(x => x / 255) });
const V = ouvrir(), blanc = [255, 255, 255];
let z = 230, lev = 0, enf = 0, tz = 230, cle = '';
const haut = n => 6 + n * 272; // niveau → hauteur d'eau, en mm
function image() {
  requestAnimationFrame(image); if (document.hidden) return;
  const but = haut(niv); z += (but - z) * .35; if (Math.abs(but - z) < .1) z = but; lev += ((ouvert ? 26 : 0) - lev) * .3; enf += ((ouvert ? 9 : 0) - enf) * .3; const fz = pan === 3 ? 44 : z; tz += (Math.min(fz, 226) - tz) * .35;
  const fuit = pan === 2 && niv > .3, vient = pan !== 4 && (pan === 3 || niv < .82), deborde = niv >= .9, c = [z.toFixed(1), lev.toFixed(1), tz.toFixed(1), ouvert, fuit, vient, deborde].join(); if (c === cle) return; cle = c;
  const t = chantier(); if (z > 1) t.boite([-164.5, -74.5, .5], [164.5, 74.5, z], blanc, 64); t.poser(V, eau, true);
  P.clapet.dec = [0, 0, lev]; P.bouton.dec = [0, 0, -enf]; P.flotteur.dec = [0, 0, tz];
  V.fil(bras, [[-124, 0, 250], [-110, 0, 250 + (tz - 226) * .25], [-90, 0, tz + 18]], 3.4);
  jet.cache = !(ouvert || fuit); if (!jet.cache) { const r = ouvert ? 23 : 5; chantier().rond('z', [ouvert ? 0 : 14, 0, -112], [[0, 0], [r * .9, 0], [r, 60], [r, 112]], blanc, 64, 28).poser(V, jet, true); }
  filet.cache = !vient; if (vient) { chantier().rond('z', [-143, 0, .5], [[0, 0], [9, 0], [7, 6], [0, 6]], blanc, 64, 20).poser(V, filet, true); }
  deb.cache = !deborde; if (deborde) { chantier().rond('z', [78, 0, 0], [[0, 0], [11, 0], [11, 266], [0, 266]], blanc, 64, 24).poser(V, deb, true); }
  V.redessiner();
}
if (V) { window.vue3d = V; image(); }
})();
