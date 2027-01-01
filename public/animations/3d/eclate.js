// Page « vue éclatée », commune à tous les objets 3D : chaque pièce porte son nom, les chaînes la montrent.
// Les formes viennent de 3d/avance/<objet>.js (OBJET), les noms et les chaînes de la page (ECLATE).
const $ = id => document.getElementById(id), octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const { formes: F, infos: I } = OBJET, E = ECLATE, D = { ...I.demontage, ...E.place }, NS = 'http://www.w3.org/2000/svg';
const BLEU = [.02, .6, 1], VERT = [.2, .85, .25]; // teintes vives : elles doivent ressortir sur un objet déjà bleu ou vert
// Espaces insécables : « 0 à 36 V », les guillemets et la ponctuation double ne se coupent pas en bout de ligne.
const insecable = s => s.replace(/(\d) (à|V)(?= |$)/g, '$1\u00a0$2').replace(/à (?=\d)/g, 'à\u00a0').replace(/ (?=[:;?!»×])/g, '\u00a0').replace(/« /g, '«\u00a0');
const el = (t, a, p, x) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (x) e.textContent = insecable(x); if (p) p.appendChild(e); return e; };

const pieces = Object.keys(F).filter(n => !I.pieces[n].masquee && !(E.enlever || []).includes(n)).map(nom => { const i = I.pieces[nom];
  return { nom, genre: nom.replace(/_.*/, ''), couleur: i.couleur || [1, 1, 1], zones: i.zones, metal: i.metal, mate: i.mat, brillant: i.brillant, clair: i.verre, dec: [0, 0, 0],
    pos: Float32Array.from(new Int16Array(octets(F[nom].p)), x => x / (I.finesse || 100)), col: F[nom].c && new Uint8Array(octets(F[nom].c)), nor: Float32Array.from(new Int8Array(octets(F[nom].n)), x => x / 127), ind: new Uint16Array(octets(F[nom].i)) }; });
const P = Object.fromEntries(pieces.map(p => [p.nom, p])), vraies = [...pieces];
const vide = () => ({ pos: new Float32Array(9), nor: new Float32Array(9), ind: new Uint16Array(3), dec: [0, 0, 0] });
const fils = I.fils.map((f, i) => ({ ...vide(), nom: 'fil_' + i, genre: 'fil', couleur: f.couleur, f }));
// Un trait fin va de la place de la pièce à sa position écartée, comme sur une notice de montage.
const axes = vraies.filter(p => D[p.nom]).map(p => ({ ...vide(), nom: 'axe_' + p.nom, genre: 'axe', couleur: [.45, .55, .64], p }));
pieces.push(...fils, ...axes);

// Une famille par nom : quatre moteurs portent un seul nom.
const familles = Object.entries(E.noms).map(([cle, nom], i) => ({ cle, nom, n: i + 1, pieces: vraies.filter(p => p.nom === cle || (p.genre === cle && !(p.nom in E.noms))) }));
const familleDe = p => familles.find(f => f.pieces.includes(p));
const minuscule = t => t.replace(/^(?!LED|USB)./, c => c.toLowerCase());

const V = Visionneuse($('toile'), pieces, OBJET.etiquettes), toile = $('toile');
let t = 1, choix = [], ton = BLEU, muet = false, vus = new Set(), pause = 0, suite = 0, attente = 0;
const doux = x => x * x * (3 - 2 * x), sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nomDe = f => muet && !vus.has(f) ? '…' : f.nom, css = c => c === BLEU ? 'var(--info)' : 'var(--ener)';

// ---- Les noms autour de l'objet
const boutons = familles.map(f => { const b = el('button', { type: 'button' }, $('noms')); b.onclick = () => montrer(f); return b; });
const traits = familles.map(() => ['halo', ''].map(c => { const l = document.createElementNS(NS, 'line'); l.setAttribute('class', c); return l; }).concat(document.createElementNS(NS, 'circle')));
[0, 1, 2].forEach(k => traits.forEach(x => $('traits').appendChild(x[k]))); traits.forEach(x => x[2].setAttribute('r', 3.5));

const projeter = (v, p) => { const e = p.map((k, i) => k - v.o[i]), z = -sca(e, v.d), L = toile.clientWidth, H = toile.clientHeight; return [(sca(e, v.x) * v.f / v.L / z + 1) / 2 * L, (1 - sca(e, v.y) * v.f / z) / 2 * H]; };
const ou = (p, c) => c.map((x, i) => x + p.dec[i]);
// Points où un trait peut toucher la pièce : le milieu de ses plus grandes faces.
function preparer(p) {
  const l = []; for (let i = 0; i < p.ind.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => { const j = p.ind[i + k] * 3; return [p.pos[j], p.pos[j + 1], p.pos[j + 2]]; }), u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = Math.hypot(...n); if (s) l.push({ c: a.map((x, k) => (x + b[k] + c[k]) / 3), n: n.map(x => x / s), s }); }
  l.sort((a, b) => b.s - a.s); const pas = Math.max(1, Math.floor(l.length / 150)); p.points = [...l.slice(0, 60), ...l.slice(60).filter((x, i) => i % pas === 0)]; p.milieu = p.lo.map((x, i) => (x + p.hi[i]) / 2);
}
let derniere = null;
// Quand la vue s'arrête : pour chaque nom, un point de la pièce qui se voit vraiment.
function viser() {
  const v = derniere, r = toile.getBoundingClientRect(); if (!v || !r.width) return;
  familles.forEach(f => { let trouve = null, secours = null;
    for (const p of f.pieces) { const m = projeter(v, ou(p, p.milieu)), l = p.points.filter(q => { const w = ou(p, q.c); return sca(q.n, w.map((x, i) => v.o[i] - x)) > 0; }).map(q => { const s = projeter(v, ou(p, q.c)); return { q, s, e: Math.hypot(s[0] - m[0], s[1] - m[1]) }; }).filter(x => x.s[0] > 4 && x.s[1] > 4 && x.s[0] < r.width - 4 && x.s[1] < r.height - 4).sort((a, b) => a.e - b.e);
      if (!secours && l[0]) secours = { p, c: l[0].q.c }; const pas = Math.max(1, Math.floor(l.length / 7));
      for (let i = 0; i < l.length && !trouve; i += pas) { const x = l[i]; if (V.toucher(x.s[0] + r.left, x.s[1] + r.top) === p) trouve = { p, c: x.q.c }; } if (trouve) break; }
    f.point = trouve || secours || { p: f.pieces[0], c: f.pieces[0].milieu }; f.visible = !!trouve; });
  const s = familles.map(f => ({ f, x: projeter(v, ou(f.point.p, f.point.c))[0] })).sort((a, b) => a.x - b.x), H = toile.clientHeight, gauche = Math.floor((H - 8) / haut()), droite = Math.floor((H - 64) / haut()), n = s.length; // à droite, les boutons − et + prennent le bas
  let g = s.filter(x => x.x < toile.clientWidth / 2).length; g = Math.max(Math.floor(n * .35), Math.min(Math.ceil(n * .65), g)); g = Math.max(n - droite, Math.min(gauche, g));
  s.forEach((x, i) => x.f.gauche = i < g); etiqueter(v);
}
const court = () => toile.clientWidth < 700, haut = () => court() ? 34 : 31;
function etiqueter(v) {
  derniere = v; const L = toile.clientWidth, H = toile.clientHeight; if (!familles[0].point) return;
  $('noms').classList.toggle('court', court()); $('traits').setAttribute('viewBox', `0 0 ${L} ${H}`);
  let x0 = L, x1 = 0; vraies.forEach(p => { for (let i = 0; i < 8; i++) { const s = projeter(v, ou(p, [i & 1 ? p.hi[0] : p.lo[0], i & 2 ? p.hi[1] : p.lo[1], i & 4 ? p.hi[2] : p.lo[2]]))[0]; if (s < x0) x0 = s; if (s > x1) x1 = s; } });
  [true, false].forEach(g => {
    const l = familles.filter(f => f.gauche === g).map(f => { const [x, y] = projeter(v, ou(f.point.p, f.point.c)); return { f, x, y, h: y }; }).sort((a, b) => a.y - b.y), pas = haut(), bas = H - 4 - (g ? 0 : 56);
    l.forEach((o, i) => o.h = Math.max(o.y - pas / 2, i ? l[i - 1].h + pas : 4)); for (let i = l.length - 1; i >= 0; i--) o = l[i], o.h = Math.min(o.h, i === l.length - 1 ? bas - pas : l[i + 1].h - pas);
    l.forEach(o => { const i = o.f.n - 1, b = boutons[i], w = b.offsetWidth, k = court() ? 4 : 10, bx = g ? Math.max(k, x0 - 34 - w) : Math.min(L - k - w, x1 + 34), by = o.h + pas / 2, [halo, trait, rond] = traits[i], on = choix.includes(o.f);
      b.style.transform = `translate(${Math.round(bx)}px,${Math.round(o.h)}px)`;
      [halo, trait].forEach(q => { q.setAttribute('x1', g ? bx + w : bx); q.setAttribute('y1', by); q.setAttribute('x2', o.x); q.setAttribute('y2', o.y); }); rond.setAttribute('cx', o.x); rond.setAttribute('cy', o.y); const cl = (on ? 'on' : '') + (o.f.visible ? '' : ' cachee'); trait.setAttribute('class', cl); rond.setAttribute('class', cl); });
  });
}
let o; // rangement des noms, du bas vers le haut
pieces.apres = v => { etiqueter(v); clearTimeout(attente); attente = setTimeout(viser, 120); };

// Cadrage : l'objet écarté remplit l'image, avec la place des noms de chaque côté.
const cadre = { rayon: I.vue.rayon[1], centre: I.vue.centre[1] };
function cadrer() {
  Object.assign(cadre, { rayon: I.vue.rayon[1], centre: I.vue.centre[1] }); const L = toile.clientWidth, H = toile.clientHeight, libre = L - 2 * (court() ? 42 : 215);
  for (let i = 0; i < 4; i++) { poser(); V.dessiner(); const v = derniere, s = vraies.flatMap(p => [0, 1, 2, 3, 4, 5, 6, 7].map(i => projeter(v, ou(p, [i & 1 ? p.hi[0] : p.lo[0], i & 2 ? p.hi[1] : p.lo[1], i & 4 ? p.hi[2] : p.lo[2]])))), X = s.map(q => q[0]), Y = s.map(q => q[1]), [a, b, c, d] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
    const px = 2 * Math.hypot(...v.o.map((x, j) => x - cadre.centre[j])) / v.f / H, dx = ((a + b) / 2 - L / 2) * px, dy = ((c + d) / 2 - H / 2) * px;
    cadre.centre = cadre.centre.map((x, j) => x + v.x[j] * dx - v.y[j] * dy); cadre.rayon *= Math.max((d - c) / (H * .93), (b - a) / libre); }
  poser();
}
// ---- Écarter, choisir
function poser() {
  vraies.forEach(p => { const d = D[p.nom]; p.dec = d ? d.vers.map(x => x * doux(Math.max(0, Math.min(1, (t - d.de) / (d.a - d.de))))) : [0, 0, 0]; });
  const r = I.vue.rayon[1] * .0022;
  axes.forEach(a => { const d = Math.hypot(...a.p.dec); a.cache = d < I.vue.rayon[1] * .03; if (!a.cache) { V.fil(a, [a.p.milieu, ou(a.p, a.p.milieu)], r); a.milieux = []; } });
  fils.forEach(w => { const f = w.f, dec = s => P[s] ? P[s].dec : [0, 0, 0], A = dec(f.de), B = dec(f.a), l = f.points.length - 1;
    V.fil(w, f.points.map((p, j) => p.map((x, i) => x + (j === 0 ? A[i] : j === l ? B[i] : (A[i] + B[i]) / 2))), f.rayon); w.milieux = []; });
  const k = doux(Math.min(1, t * 2.6)), c = I.vue; V.cam.rayon = c.rayon[0] + (cadre.rayon - c.rayon[0]) * k; V.cam.centre = c.centre[0].map((x, i) => x + (cadre.centre[i] - x) * k);
  V.redessiner();
}
function marquer(l, couleur, blocs = []) {
  choix = l; ton = couleur; document.documentElement.style.setProperty('--ton', css(ton));
  pieces.forEach(p => { p.choisi = l.some(f => f.pieces.includes(p)); p.teinte = ton; });
  familles.forEach((f, i) => { const on = l.includes(f); boutons[i].classList.toggle('on', on); f.ligne.classList.toggle('on', on); f.ligne.setAttribute('aria-pressed', on); boutons[i].setAttribute('aria-pressed', on); });
  lesBlocs.forEach(b => { b.bouton.classList.toggle('on', blocs.includes(b)); b.bouton.setAttribute('aria-pressed', blocs.includes(b)); }); V.redessiner();
}
const arreter = () => { suite++; clearTimeout(pause); document.querySelectorAll('.tete button').forEach(b => { b.textContent = b.dataset.t; b.setAttribute('aria-pressed', false); }); };
const phrase = b => b.chaine === 'info' ? "chaîne d'information" : "chaîne d'énergie";
function montrer(f) {
  arreter(); if (muet) { vus.add(f); ecrire(); }
  const mes = lesBlocs.filter(b => b.familles.includes(f)), roles = ['info', 'ener'].map(c => mes.filter(b => b.chaine === c)).filter(l => l.length).map(l => `${minuscule(l.map(b => b.fonction).join(' et '))} (${phrase(l[0])})`);
  marquer([f], mes.length && mes.every(b => b.chaine === 'ener') ? VERT : BLEU, mes);
  const z = $('observe'); z.textContent = ''; el('strong', {}, z, `${f.n}. ${f.nom}${f.pieces.length > 1 ? ' (× ' + f.pieces.length + ')' : ''}. `); z.append(insecable(I.vu[f.pieces[0].genre] + (roles.length ? ` Sa fonction : ${roles.join(', puis ')}.` : '')));
}
function montrerBloc(b) {
  if (muet) { b.familles.forEach(f => vus.add(f)); b.su = true; ecrire(); }
  marquer(b.familles, b.chaine === 'info' ? BLEU : VERT, [b]); const z = $('observe'); z.textContent = ''; el('strong', {}, z, b.fonction + '. '); z.append(b.qui + '. ' + SENS[b.fonction]);
}
// Mêmes définitions que le lexique du site.
const SENS = { 'Acquérir': 'Prendre une information.', 'Traiter': 'Comparer, calculer, décider avec les informations reçues.', 'Communiquer': 'Envoyer le résultat.', 'Alimenter': "Fournir l'énergie à l'objet.", 'Distribuer': "Laisser passer l'énergie, la couper ou la doser.", 'Convertir': 'Changer une énergie en une autre.', 'Transmettre': "Amener l'énergie là où elle est utile." };

// ---- Les deux chaînes
const lesBlocs = [];
function chaine(c, cle, titre) {
  const s = el('section', { class: 'chaine ' + cle }, $('chaines')), tete = el('div', { class: 'tete' }, s), h = el('h2', {}, tete, titre + ' '); el('small', {}, h, c.but);
  const mes = [], suivre = el('button', { type: 'button', 'aria-pressed': false, 'data-t': cle === 'info' ? "Suivre l'information" : "Suivre l'énergie" }, tete); suivre.textContent = suivre.dataset.t;
  const ul = el('ol', { class: 'blocs' }, s);
  c.blocs.forEach(([fonction, qui, l], i) => { const li = el('li', { class: (i === 3 ? 'fin ' : '') + (c.fleches[i] ? '' : 'bout') }, ul), bouton = el('button', { type: 'button', class: 'bloc' }, li, fonction), b = { chaine: cle, fonction, qui, bouton, familles: familles.filter(f => l.includes(f.cle)) };
    if (qui) { b.texte = el('p', { class: 'qui' }, li); bouton.onclick = () => { arreter(); montrerBloc(b); }; lesBlocs.push(b); mes.push(b); } else { bouton.disabled = true; el('p', { class: 'qui' }, li, 'aucune pièce'); }
    if (c.fleches[i]) el('span', {}, el('div', { class: 'fl' }, li), c.fleches[i]); });
  suivre.onclick = () => { const deja = suivre.getAttribute('aria-pressed') === 'true'; arreter(); if (deja) return; suivre.setAttribute('aria-pressed', true); suivre.textContent = 'Arrêter'; const n = suite; let i = 0;
    (function pas() { if (n !== suite) return; if (i === mes.length) { arreter(); if (c.effet) { const z = $('observe'); z.textContent = ''; el('strong', {}, z, 'Résultat. '); z.append(c.effet + '.'); } return; } montrerBloc(mes[i++]); pause = setTimeout(pas, 2200); })(); };
  if (c.note) el('p', { class: 'rien' }, s, c.note);
}
function ecrire() {
  familles.forEach((f, i) => { const n = nomDe(f); boutons[i].innerHTML = `<b>${f.n}</b><span>${n}</span>`; boutons[i].setAttribute('aria-label', `${f.n}, ${n === '…' ? 'nom caché' : n}`);
    f.ligne.textContent = ''; el('b', {}, f.ligne, String(f.n)); el('span', {}, f.ligne, n + (f.pieces.length > 1 && n !== '…' ? ' × ' + f.pieces.length : '')); });
  lesBlocs.forEach(b => b.texte.textContent = muet && !b.su ? '…' : insecable(b.qui)); if (derniere) etiqueter(derniere);
}
familles.forEach(f => { f.ligne = el('button', { type: 'button' }, el('li', {}, $('nomen'))); f.ligne.onclick = () => montrer(f); });
if (E.info) { chaine(E.info, 'info', "Chaîne d'information"); const z = el('p', {}, el('div', { class: 'ordre' }, $('chaines'))), s = el('span', {}, z); el('span', { class: 'tel' }, s, 'De « traiter » à « distribuer », un ordre passe : '); s.append(insecable(E.info.ordre)); }
else { const s = el('section', { class: 'chaine info' }, $('chaines')); el('p', { class: 'rien' }, s, E.sansInfo); }
chaine(E.energie, 'ener', "Chaîne d'énergie"); ecrire();

if (!V) { $('observe').textContent = "Cet ordinateur ne sait pas afficher la 3D. Les chaînes et la liste des pièces restent lisibles plus bas."; document.querySelector('.scene').hidden = true; document.querySelectorAll('main button, main input').forEach(b => b.disabled = true); }
else {
  vraies.forEach(preparer);
  const vue = { cap: I.vue.dedans ?? I.vue.cap, haut: I.vue.haut, zoom: 1, ...E.vue }, zoom = k => { V.cam.zoom = Math.max(.6, Math.min(4, V.cam.zoom * k)); V.redessiner(); }, accueil = () => $('observe').textContent = 'Touche une pièce, un nom ou un bloc. Fais tourner l\'objet avec le doigt ou la souris. Un trait pointillé montre une pièce cachée derrière une autre.';
  let voyage = 0;
  const tourner = (dc, dh) => { V.cam.cap += dc; V.cam.haut = Math.max(-1.45, Math.min(1.45, V.cam.haut + dh)); V.redessiner(); };
  $('eclater').oninput = e => { t = e.target.value / 100; poser(); };
  $('cacher').onclick = () => { muet = !muet; vus = new Set(); lesBlocs.forEach(b => b.su = false); arreter(); marquer([], BLEU); ecrire(); $('cacher').textContent = muet ? 'Montrer les noms' : 'Cacher les noms'; if (muet) $('observe').textContent = 'Dis le nom d\'une pièce, puis touche-la pour vérifier.'; else accueil(); };
  $('derriere').onclick = () => { const a = V.cam.cap, d = performance.now(), n = ++voyage, sans = matchMedia('(prefers-reduced-motion:reduce)').matches; (function va(h) { if (n !== voyage) return; const k = sans ? 1 : Math.min(1, Math.max(0, h - d) / 600); V.cam.cap = a + Math.PI * doux(k); V.redessiner(); if (k < 1) requestAnimationFrame(va); })(d); };
  $('debut').onclick = () => { voyage++; Object.assign(V.cam, vue); $('eclater').value = 100; t = 1; if (muet) $('cacher').click(); arreter(); marquer([], BLEU); cadrer(); accueil(); };
  $('plus').onclick = () => zoom(1.25); $('moins').onclick = () => zoom(.8);
  let appui = null;
  toile.onpointerdown = e => { voyage++; appui = { x: e.clientX, y: e.clientY, n: 0 }; toile.setPointerCapture(e.pointerId); };
  toile.onpointermove = e => { if (!appui) return; const x = e.clientX - appui.x, y = e.clientY - appui.y; appui.n += Math.abs(x) + Math.abs(y); appui.x = e.clientX; appui.y = e.clientY; if (appui.n >= 5) tourner(-x * .009, y * .009); };
  toile.onpointerup = e => { if (appui && appui.n < 5) { const p = V.toucher(e.clientX, e.clientY), f = p && familleDe(p); if (f) montrer(f); else { arreter(); marquer([], BLEU); accueil(); } } appui = null; }; toile.onpointercancel = () => appui = null;
  toile.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : .9); } }, { passive: false });
  toile.onkeydown = e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (k) { e.preventDefault(); tourner(...k); } };
  Object.assign(V.cam, vue); marquer([], BLEU); cadrer(); accueil(); let large = innerWidth; addEventListener('resize', () => { if (innerWidth !== large) { large = innerWidth; cadrer(); } });
}
