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
// Une barre de mousse carrée (200 × 40 × 40 mm) soumise à cinq efforts. x va de -100 à 100, y et z de -20 à 20.
const AX = 62, D = 100, B0 = 20, PI = Math.PI, SAINE = teinte('#F4E3A1'), TRAIT = teinte('#2B3A2A'), BLEU = teinte('#2456C6'), ROUGE = teinte('#D8362A'), VIOLET = teinte('#7A35B0');
let mode = 'traction', k = 0, coupe = false, boucle = 0;
const pleine = (x, m) => 1 - Math.pow(Math.min(1, Math.abs(x) / D), m); // 1 au milieu, 0 au bout tenu par le mandrin
const APPUI = 82; // appuis de la flexion, à ± 82 mm
const E = {
  traction: { nom: 'Traction', verbe: 'On tire sur les deux bouts.', suite: 'La barre s\'allonge et s\'amincit. Les carreaux deviennent des rectangles couchés.', dedans: 'Toute la matière est tendue, de la même façon en haut et en bas.',
    forme: (x, y, z) => { const c = 1 - .17 * k * pleine(x, 6); return [x * (1 + .3 * k), y * c, z * c]; }, n: () => 1, t: () => 0 },
  compression: { nom: 'Compression', verbe: 'On pousse sur les deux bouts.', suite: 'La barre raccourcit et gonfle. Les carreaux s\'écrasent.', dedans: 'Toute la matière est comprimée, de la même façon en haut et en bas.',
    forme: (x, y, z) => { const c = 1 + .24 * k * pleine(x, 6); return [x * (1 - .3 * k), y * c, z * c]; }, n: () => -1, t: () => 0 },
  flexion: { nom: 'Flexion', verbe: 'La barre est posée sur deux appuis. On appuie au milieu.', suite: 'Elle plie. En haut les carreaux se serrent, en bas ils s\'écartent.', dedans: 'Le haut est comprimé, le bas est tendu. Au milieu de l\'épaisseur, presque rien : c\'est la fibre neutre.',
    forme: (x, y, z) => { const [w, p] = plie(x), l = Math.hypot(1, p); return [x - z * p / l, y, -w + z / l]; }, n: (x, y, z) => -z / B0 * Math.max(0, 1 - Math.abs(x) / APPUI), t: () => 0 },
  torsion: { nom: 'Torsion', verbe: 'Un bout est tenu. On fait tourner l\'autre.', suite: 'La barre se tord. Les lignes droites deviennent des spirales.', dedans: 'Le centre travaille peu. La matière est cisaillée surtout au milieu de chaque face, et presque pas aux coins.',
    forme: (x, y, z) => { const a = k * 1.5 * (x + D) / (2 * D), c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; }, n: () => 0, t: (x, y, z) => { const u = y / B0, v = z / B0; return Math.hypot(v * (1 - u * u), u * (1 - v * v)); } },
  cisaillement: { nom: 'Cisaillement', verbe: 'Une moitié est tenue. On pousse l\'autre vers le bas.', suite: 'Les deux moitiés glissent l\'une contre l\'autre. Seule la bande du milieu se déforme.', dedans: 'La matière est cisaillée seulement entre les deux colliers.',
    forme: (x, y, z) => [x, y, z - 13 * k * doux((x + 6) / 12)], n: () => 0, t: x => Math.max(0, 1 - Math.abs(x / 7) ** 3) },
};
// Flèche et pente d'une barre sur deux appuis, chargée au milieu.
function plie(x) { const F = 25 * k, a = Math.abs(x), g = Math.sign(x), u = Math.min(1, a / APPUI), w = F * (1 - 1.5 * u * u + .5 * u ** 3), p = F * (-3 * u + 1.5 * u * u) / APPUI; return [a > APPUI ? F * -1.5 / APPUI * (a - APPUI) : w, -g * (a > APPUI ? F * -1.5 / APPUI : p)]; }

const barre = forme('barre', {}), F1 = forme('f1', { couleur: NUIT }), F2 = forme('f2', { couleur: NUIT }), F3 = forme('f3', { couleur: NUIT });
const V = ouvrir();
// Découpe d'un côté : traits fins et carreaux. Rend [début, fin, est-ce un trait].
const bandes = (a, b, pas, e, n) => { const s = []; for (let q = a; q <= b + 1e-6; q += pas) { const u = Math.max(a, q - e), v = Math.min(b, q + e); s.push([u, v, 1]); if (q < b - 1e-6) for (let i = 0; i < n; i++) { const d = q + e, l = (pas - 2 * e) / n; s.push([d + l * i, d + l * (i + 1), 0]); } } return s; };
let morceaux = null;
function decouper() {
  const X = bandes(-D, D, 20, .55, 4), Z = bandes(-B0, B0, 10, .45, 2), Y = coupe ? bandes(0, B0, 10, .45, 2) : Z, y0 = coupe ? 0 : -B0, faces = [];
  // Chaque face : (u, v) → point de la barre au repos, dans le sens qui met la normale dehors.
  const f = (U, W, P) => U.forEach(([a, b, t]) => W.forEach(([c, d, s]) => faces.push([[a, c], [b, c], [b, d], [a, d]].map(q => P(...q)).concat(t || s))));
  f(X, Z, (x, z) => [x, y0, z]); f(Z, X, (z, x) => [x, B0, z]); f(X, Y, (x, y) => [x, y, B0]); f(Y, X, (y, x) => [x, y, -B0]); f(Y, Z, (y, z) => [D, y, z]); f(Z, Y, (z, y) => [-D, y, z]);
  morceaux = faces; const n = faces.length, ind = []; for (let i = 0; i < n; i++) ind.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  Object.assign(barre, { pos: new Float32Array(n * 12), nor: new Float32Array(n * 12), mat: new Uint8Array(n * 16), col: new Uint8Array(n * 12), ind: new Uint16Array(ind) });
}
function couleur(m, x, y, z, trait) {
  const s = m.n(x, y, z) * k, t = m.t(x, y, z) * k, b = trait ? TRAIT : SAINE; let c = b;
  if (s) c = melanger(b, s > 0 ? ROUGE : BLEU, Math.abs(s) * (trait ? .3 : .9)); if (t) c = melanger(b, VIOLET, t * (trait ? .3 : .9)); return c;
}
function deformer() {
  const m = E[mode], P = barre.pos, N = barre.nor, M = barre.mat; let a = 0, q = 0;
  morceaux.forEach(f => {
    const p = [0, 1, 2, 3].map(i => m.forme(...f[i]));
    for (let i = 0; i < 4; i++) { const g = p[(i + 3) % 4], d = p[(i + 1) % 4], u = d.map((x, j) => x - p[i][j]), v = g.map((x, j) => x - p[i][j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, c = couleur(m, ...f[i], f[4]);
      for (let j = 0; j < 3; j++) { P[a] = p[i][j] + (j === 2 ? AX : 0); N[a++] = n[j] / l; M[q++] = c[j]; } M[q++] = 0; }
  });
  V.charger(barre);
}
function afficher() {
  const m = E[mode], pres = { traction: ['mandrin_g', 'mandrin_d', 'pied_g', 'pied_d'], compression: ['mandrin_g', 'mandrin_d', 'pied_g', 'pied_d'], torsion: ['mandrin_g', 'mandrin_d', 'pied_g', 'pied_d'], flexion: ['appui_g', 'appui_d', 'poincon'], cisaillement: ['collier_g', 'collier_d'] }[mode];
  ['mandrin_g', 'mandrin_d', 'pied_g', 'pied_d', 'appui_g', 'appui_d', 'poincon', 'collier_g', 'collier_d'].forEach(n => { P[n].cache = !pres.includes(n); P[n].dec = [0, 0, 0]; P[n].angle = 0; P[n].clair = n.startsWith('collier') && coupe; P[n].alpha = .3; });
  deformer(); const L = m.forme(D, 0, 0)[0], g = 14 + 34 * k; F3.cache = true;
  if (pres.includes('mandrin_g')) { [['g', -1], ['d', 1]].forEach(([n, s]) => { P['mandrin_' + n].dec = P['pied_' + n].dec = [s * (L - 6), 0, 0]; }); }
  const bout = L + 36;
  if (mode === 'traction') { fleche(V, F1, [-bout, 0, AX], [-bout - g, 0, AX]); fleche(V, F2, [bout, 0, AX], [bout + g, 0, AX]); }
  if (mode === 'compression') { fleche(V, F1, [-bout - g, 0, AX], [-bout, 0, AX]); fleche(V, F2, [bout + g, 0, AX], [bout, 0, AX]); }
  if (mode === 'torsion') { Object.assign(P.mandrin_d, { axe: [1, 0, 0], pivot: [0, 0, AX], angle: k * 1.5 }); flecheRonde(V, F2, L + 8, AX, 48, .62 * PI, .62 * PI + .5 + 1.6 * k); flecheRonde(V, F1, -L - 8, AX, 48, 1.38 * PI, 1.38 * PI - .5 - 1.6 * k); }
  if (mode === 'flexion') { const w = plie(0)[0]; P.appui_g.dec = [-APPUI, 0, 0]; P.appui_d.dec = [APPUI, 0, 0]; P.poincon.dec = [0, 0, -w]; const h = AX + 42 - w; fleche(V, F1, [0, 0, h + g], [0, 0, h]); fleche(V, F2, [-APPUI, -36, AX - 24 - g * .6], [-APPUI, -36, AX - 22]); fleche(V, F3, [APPUI, -36, AX - 24 - g * .6], [APPUI, -36, AX - 22]); }
  if (mode === 'cisaillement') { const w = 13 * k; P.collier_d.dec = [0, 0, -w]; fleche(V, F1, [37, 0, AX + 34 - w + g], [37, 0, AX + 34 - w]); fleche(V, F2, [-37, -42, AX - 30 - g * .5], [-37, -42, AX - 30 + g * .5]); }
  graphe(); $('vf').textContent = ['aucune', 'faible', 'moyenne', 'forte'][k === 0 ? 0 : k < .34 ? 1 : k < .67 ? 2 : 3]; V.redessiner();
}
// Ce qui se passe dans l'épaisseur, au milieu de la barre : des flèches de longueur proportionnelle.
function graphe() {
  const m = E[mode], cis = mode === 'torsion' || mode === 'cisaillement', g = [], X = 210, H = z => 92 - z * 3.4; let s = '';
  s += `<rect x="${X - 4}" y="${H(20)}" width="8" height="136" fill="#F4E3A1" stroke="#48607A"/><text x="${X}" y="16" text-anchor="middle">haut de la barre</text><text x="${X}" y="182" text-anchor="middle">bas de la barre</text>`;
  for (let i = -4; i <= 4; i++) { const z = i * 4.6, v = cis ? m.t(0, 0, z) * k : m.n(0, 0, z) * k, l = Math.abs(v) * 130, y = H(z), c = cis ? '#7A35B0' : v > 0 ? '#D8362A' : '#2456C6'; if (l < 7) continue;
    if (cis) { const d = mode === 'torsion' ? Math.sign(z) : 1; s += `<path d="M${X + d * 8} ${y}H${X + d * (l + 2)}m${-d * 7} -4l${d * 7} 4l${-d * 7} 4" fill="none" stroke="${c}" stroke-width="3"/>`; }
    else if (v > 0) s += `<path d="M${X + 8} ${y}H${X + 8 + l}m-7 -4l7 4l-7 4" fill="none" stroke="${c}" stroke-width="3"/>`;
    else s += `<path d="M${X - 8 - l} ${y}H${X - 8}m-7 -4l7 4l-7 4" fill="none" stroke="${c}" stroke-width="3"/>`; }
  s += cis ? '<text x="396" y="100" text-anchor="end">cisaillé</text>' : '<text x="8" y="100">comprimé</text><text x="392" y="100" text-anchor="end">tendu</text>'; $('graphe').innerHTML = s;
}
const LEG = { n: [['#2456C6', 'comprimé'], ['#D8362A', 'tendu']], t: [['#7A35B0', 'cisaillé']] };
function choisir(f) {
  mode = f; [...$('efforts').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); const m = E[f]; $('etat').textContent = m.verbe + ' ' + m.suite; $('lecture').textContent = m.dedans;
  $('legende').innerHTML = LEG[f === 'torsion' || f === 'cisaillement' ? 't' : 'n'].map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('') + '<span><i style="background:#16324A"></i>force appliquée</span>';
}
function aller(but) { const n = ++boucle; if (calme) { k = but; $('force').value = k * 100; afficher(); return; } let av = performance.now(); requestAnimationFrame(function pas(t) { if (n !== boucle) return; const s = borne(t - av, 0, 60) / 1000; av = t; k = but > k ? Math.min(but, k + s * .8) : Math.max(but, k - s * 1.6); $('force').value = Math.round(k * 100); afficher(); etiquette(); if (k !== but) requestAnimationFrame(pas); }); }
const etiquette = () => $('jouer').textContent = k > .5 ? 'Relâcher' : 'Appliquer la force';
const SIT = [['La corde d\'un ascenseur', 'traction'], ['Les pieds d\'une chaise quand tu t\'assois', 'compression'], ['Une étagère chargée de livres', 'flexion'], ['Une serviette mouillée qu\'on essore', 'torsion'], ['Une feuille coupée par des ciseaux', 'cisaillement'], ['Un élastique qu\'on étire', 'traction'], ['Un plongeoir sous les pieds du nageur', 'flexion'], ['Une clé qui tourne dans une serrure dure', 'torsion'], ['Le mur en bas d\'un immeuble', 'compression'], ['Le papier sous une perforatrice', 'cisaillement']];
let s0 = Math.floor(Math.random() * SIT.length);
function poser() { $('question').textContent = SIT[s0][0]; $('retour').textContent = ''; $('choix').textContent = ''; Object.keys(E).forEach(f => { const b = document.createElement('button'); b.textContent = E[f].nom; b.onclick = () => { const bon = f === SIT[s0][1]; [...$('choix').children].forEach(x => x.setAttribute('aria-pressed', x === b)); choisir(f); k = 0; aller(1); $('retour').textContent = bon ? 'Oui. Regarde la barre : ' + E[f].verbe.toLowerCase() : 'Non. Regarde la barre : est-ce que ta situation se déforme comme elle ?'; }; $('choix').appendChild(b); }); }
if (V) {
  Object.keys(E).forEach(f => { const b = document.createElement('button'); b.textContent = E[f].nom; b.dataset.f = f; b.onclick = () => { choisir(f); k = 0; aller(1); }; $('efforts').appendChild(b); });
  $('force').oninput = e => { boucle++; k = e.target.value / 100; afficher(); etiquette(); }; $('jouer').onclick = () => aller(k > .5 ? 0 : 1);
  $('coupe').onclick = e => { coupe = !coupe; e.target.setAttribute('aria-pressed', coupe); e.target.textContent = coupe ? 'Remettre la barre entière' : 'Couper la barre en deux'; decouper(); afficher(); };
  $('autre').onclick = () => { s0 = (s0 + 1) % SIT.length; poser(); }; decouper(); choisir('traction'); poser(); afficher(); aller(1);
}
