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
// La règle, le poids et la flèche changent avec les curseurs de la page. Tailles vraies, descente exagérée comme sur le dessin à plat.
const MAT = { 210000: ['#C3C9CF', 255], 70000: ['#E3E7EA', 255], 10000: ['#D2A96F', 200], 3000: ['#2F9E8F', 64] };
const regle = forme('regle', {}), poids = forme('poids', {}), repos = forme('repos', { couleur: teinte('#48607A').map(x => x / 255), mate: true }), fl = forme('fl', { couleur: teinte('#B0452B').map(x => x / 255) });
const V = ouvrir(), H0 = 140, val = i => +$(i).value;
let vu = null, voulu = 0, court = 0;
function tracer(desc) {
  const L = val('L'), b = val('b'), h = val('h'), m = val('m'), D = L / 2, [k, A] = MAT[$('mat').value], c0 = teinte(k), noir = c0.map(x => Math.round(x * .32)), deb = 25;
  // Ligne déformée de la barre sur deux appuis : flèche et pente ; droite au-delà des appuis.
  const ligne = x => { const a = Math.abs(x), g = Math.sign(x), u = Math.min(1, a / D), p = desc * (3 * u - 1.5 * u * u) / D; return a > D ? [desc * 1.5 / D * (a - D), g * desc * 1.5 / D] : [-desc * (1 - 1.5 * u * u + .5 * u ** 3), g * p]; };
  const X = []; for (let x = -Math.ceil((D + deb) / 10) * 10; x <= D + deb; x += 10) for (const e of [-.6, .6, 5]) { const v = x + e; if (v >= -D - deb && v <= D + deb) X.push([v, e < 0]); } X.unshift([-D - deb, false]); X.push([D + deb, false]);
  const t = chantier(), P = (x, y, z) => { const [w, p] = ligne(x), l = Math.hypot(1, p); return [x - z * p / l, y, H0 + w + z / l]; }, y0 = -b / 2, y1 = b / 2, trait = y0 + Math.min(9, b * .3);
  X.slice(1).forEach(([x], i) => { const [a, n] = X[i], q = (y, z, Y, Z, col) => y === Y ? t.quad(...(y < 0 ? [P(a, y, 0), P(x, y, 0), P(x, y, h), P(a, y, h)] : [P(x, y, 0), P(a, y, 0), P(a, y, h), P(x, y, h)]), col, A) : t.quad(...(z ? [P(a, y, h), P(x, y, h), P(x, Y, h), P(a, Y, h)] : [P(a, Y, 0), P(x, Y, 0), P(x, y, 0), P(a, y, 0)]), col, A);
    q(y0, 1, trait, 1, n ? noir : c0); q(trait, 1, y1, 1, c0); q(y0, 0, y1, 0, c0); q(y0, 0, y0, h, c0); q(y1, 0, y1, h, c0); });
  const E = D + deb, g = P(-E, y0, 0), d = P(E, y0, 0); t.quad(P(-E, y1, 0), g, P(-E, y0, h), P(-E, y1, h), c0, A).quad(d, P(E, y1, 0), P(E, y1, h), P(E, y0, h), c0, A).poser(V, regle);
  // Poids en acier : volume vrai (7,85 g/cm³), une fois et demie plus haut que son rayon.
  const r = Math.cbrt(m / 7.85e-3 / (1.5 * PI0)), z = H0 - desc + h; chantier().rond('z', [0, 0, z], [[0, 0], [r - .8, 0], [r, .8], [r, 1.5 * r - .8], [r - .8, 1.5 * r], [r * .3, 1.5 * r], [r * .26, 1.5 * r - 1], [0, 1.5 * r - 1]], teinte('#8C96A1'), 255, 44).poser(V, poids);
  P3.appui_g.dec = [-D, 0, 0]; P3.appui_d.dec = [D, 0, 0];
  const ep = .9 + L / 500, av = -Math.max(b / 2, 0) - 4; V.fil(repos, [[-D, av, H0], [0, av, H0], [D, av, H0]], ep * .6); fleche(V, fl, [0, av - 3, H0], [0, av - 3, H0 - desc], ep * 1.4);
  V.cam.rayon = 70 + L * .42; V.cam.centre = [0, 0, H0 - L * .06]; V.redessiner();
}
const PI0 = Math.PI, P3 = P;
function viser() {
  const E = +$('mat').value, L = val('L'), f = (val('m') / 1000 * 9.81) * L ** 3 / (48 * E * val('b') * val('h') ** 3 / 12); voulu = L * .2 * Math.min(110, 34 * Math.log10(1 + f * 3)) / 110;
  if (vu === null || calme) { vu = voulu; tracer(vu); return; } const n = ++court; requestAnimationFrame(function pas() { if (n !== court) return; vu += (voulu - vu) * .3; if (Math.abs(voulu - vu) < .05) vu = voulu; tracer(vu); if (vu !== voulu) requestAnimationFrame(pas); });
}
if (V) { window.vue3d = V; document.querySelectorAll('main input, main select').forEach(e => e.addEventListener('input', viser)); viser(); }
})();
