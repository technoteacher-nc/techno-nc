// Page « à démonter », commune à tous les objets 3D. Tout ce qui change est dans infos.json :
// textes, questions, démontage, fils, marche et pannes. Une pièce touchée n'est jamais nommée.
const $ = id => document.getElementById(id);
const { formes: F, infos: I } = OBJET;
const octets = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;

const T = I.textes, VU = I.vu, Q = I.questions, D = I.demontage, M = I.marche;
const genre = n => n.replace(/_.*/, '');
const pieces = Object.keys(F).map(nom => ({
  nom, genre: genre(nom), couleur: I.pieces[nom].couleur || [1, 1, 1], zones: I.pieces[nom].zones, metal: I.pieces[nom].metal, mate: I.pieces[nom].mat, brillant: I.pieces[nom].brillant, clairToujours: I.pieces[nom].verre, clair: I.pieces[nom].verre, dec: [0, 0, 0],
  pos: Float32Array.from(new Int16Array(octets(F[nom].p)), x => x / (I.finesse || 100)), col: F[nom].c && new Uint8Array(octets(F[nom].c)), nor: Float32Array.from(new Int8Array(octets(F[nom].n)), x => x / 127), ind: new Uint16Array(octets(F[nom].i)),
}));
const P = Object.fromEntries(pieces.map(p => [p.nom, p]));
const vide = () => ({ pos: new Float32Array(9), nor: new Float32Array(9), ind: new Uint16Array(3), dec: [0, 0, 0] });
const fils = I.fils.map((f, i) => ({ ...vide(), nom: 'fil_' + i, genre: 'fil', couleur: f.couleur, f }));
pieces.push(...fils);

const V = Visionneuse($('toile'), pieces, OBJET.etiquettes);
if (!V) {
  $('observe').textContent = 'Cet ordinateur ne sait pas afficher la 3D. Essaie avec un autre navigateur ou un téléphone.';
  document.querySelectorAll('main button, main input').forEach(b => b.disabled = true);
} else {
  let t = 0, marche = false, pousse = false, modele = 0, choix = null, q = 0, avant = 0, repare = [true, false, false], avance = 0, horloge = 0, boucle = 0;
  const doux = x => x * x * (3 - 2 * x);
  const enPanne = () => !repare[modele], panneVue = () => enPanne() ? I.pannes[modele - 1] : {};
  const lent = M.glisse.some(g => g.lent), va = M.va || [];

  // Une pièce peut avoir une pose de panne (retournée, déplacée, absente) et tourner en marche.
  function poser() {
    pieces.forEach(p => { const d = D[p.nom]; p.dec = [0, 0, 0]; p.angle = 0; p.cache = !!(I.pieces[p.nom] || {}).masquee; p.lueur = null;
      if (d) { const k = doux(Math.max(0, Math.min(1, (t - d.de) / (d.a - d.de)))); p.dec = d.vers.map(x => x * k); if (d.disparait && k === 1) p.cache = true; } });
    const ajoute = (p, v) => p.dec = p.dec.map((x, i) => x + v[i]);
    // Mouvements : d'un coup (glisse), lent (glisse + lent, portail) ou de va-et-vient (va, tête d'imprimante).
    const pan = panneVue(), libre = g => !(pan.fige || []).includes(g.piece);
    M.glisse.filter(libre).forEach(g => ajoute(P[g.piece], g.vers.map(x => x * (g.lent ? avance : pousse ? 1 : 0))));
    va.filter(libre).forEach(g => ajoute(P[g.piece], g.vers.map(x => x * Math.min(1, horloge) * Math.sin(2 * Math.PI * (horloge / g.periode + (g.phase || 0))))));
    if (marche) M.allume.forEach(a => P[a.piece].lueur = a.couleur);
    M.tourne.forEach(r => Object.assign(P[r.piece], { axe: r.axe, pivot: r.pivot, angle: r.angle || 0 }));
    const effets = pan.effets || [];
    effets.forEach(e => { const p = P[e.piece]; if (!p) return; if (e.vers) ajoute(p, e.vers); if (e.absente) p.cache = true; if (e.presente) p.cache = false; if (e.tour) Object.assign(p, { axe: e.axe, pivot: e.pivot, angle: e.tour * Math.PI / 180 }); });
    if (pousse) (pan.remplace || M.remplace || []).forEach(c => { P[c.cache].cache = true; P[c.montre].cache = false; }); // ressort comprimé, mine sortie
    fils.forEach((w, n) => {
      const f = w.f, dec = s => P[s] ? P[s].dec : [0, 0, 0], A = dec(f.de), B = dec(f.a), l = f.points.length - 1;
      const pts = f.points.map((p, j) => p.map((x, i) => x + (j === 0 ? A[i] : j === l ? B[i] : (A[i] + B[i]) / 2)));
      effets.forEach(e => { if (e.fil === n) pts[l] = pts[l].map((x, i) => x + e.ecart[i]); });
      V.fil(w, pts, f.rayon);
    });
    const recul = doux(Math.min(1, t * 2.6)), c = I.vue;
    V.cam.rayon = c.rayon[0] + (c.rayon[1] - c.rayon[0]) * recul;
    V.cam.centre = c.centre[0].map((x, i) => x + (c.centre[1][i] - x) * recul);
    V.redessiner();
  }
  function choisir(p) {
    choix = p; pieces.forEach(x => x.choisi = p && (x === p || (x.genre === p.genre && x.genre + '_corps' in P)));
    $('observe').innerHTML = p ? '<p>' + VU[p.genre] + '</p>' : '<p>Aucune pièce choisie.</p>';
    $('valider').disabled = !p; $('retour').textContent = ''; voirPanne(); V.redessiner();
  }
  function tourner(h, n) {
    const pan = panneVue(), sens = marche ? 1 : -1;
    if (n !== boucle || (marche ? (!M.tourne.length && !va.length && !lent) || pan.reste === 'allume' : !avance)) return;
    const s = Math.max(0, Math.min(200, h - avant)) / 1000; avant = h; horloge += s;
    if (lent) { const la = avance; avance = Math.max(0, Math.min(pan.butee || 1, avance + sens * s / M.duree)); if (s && avance === la) return; } // s = 0 : première image, pas encore en butée
    M.tourne.filter(r => !(pan.fige || []).includes(r.piece)).forEach(r => P[r.piece].angle = r.angle = ((r.angle || 0) + sens * s * r.vitesse * 2 * Math.PI) % (2 * Math.PI));
    if (lent || va.length) poser(); else V.redessiner();
    requestAnimationFrame(k => tourner(k, n));
  }
  function allumer(oui) {
    const etait = marche;
    pousse = oui; marche = oui && t < 0.02 && (!enPanne() || !!I.pannes[modele - 1].reste); if (!oui) horloge = 0; if (t >= 0.02) avance = 0; $('marche').textContent = oui ? T.eteindre : T.allumer; poser();
    if (marche !== etait) { avant = performance.now(); const n = ++boucle; requestAnimationFrame(k => tourner(k, n)); }
    if (oui && enPanne()) $('panne').textContent = I.pannes[modele - 1].symptome || T.rien;
  }

  const poserQuestion = () => { $('question').textContent = Q[q][0]; $('retour').textContent = ''; };

  function voirPanne() {
    const p = enPanne() && I.pannes[modele - 1], bon = choix && p && (p.cibles.includes(choix.nom) || p.cibles.includes(choix.genre));
    $('reparer').hidden = !bon;
    if (bon) $('panne').textContent = p.message;
  }
  function charger(k) {
    allumer(false); modele = k; avance = 0; [...$('modeles').children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    choisir(null); poser(); $('panne').textContent = enPanne() ? T.aEssayer : T.enMarche;
  }
  T.modeles.forEach((n, k) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => charger(k); $('modeles').appendChild(b); });

  $('demonter').oninput = e => { t = e.target.value / 100; if (t >= 0.02 && pousse) allumer(false); else poser(); retourner(); };
  const glisser = v => { $('demonter').value = v * 100; t = v; poser(); retourner(); };
  $('marche').onclick = () => { const oui = !pousse; if (oui) glisser(0); allumer(oui); };
  $('clair').onclick = e => { const oui = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', oui); I.clair.forEach(n => P[n].clair = oui || P[n].clairToujours); V.redessiner(); };
  let voyage = 0;
  const versCap = cible => { const a = V.cam.cap, d = performance.now(), n = ++voyage, sans = matchMedia('(prefers-reduced-motion:reduce)').matches;
    (function va(h) { if (n !== voyage) return; const k = sans ? 1 : Math.min(1, Math.max(0, h - d) / 600); V.cam.cap = a + (cible - a) * doux(k); V.redessiner(); if (k < 1) requestAnimationFrame(va); })(d); };
  // vue.dedans : un objet qui s'ouvre par l'arrière se retourne au début du démontage, et revient une fois remonté.
  let dedans = false;
  const retourner = () => { const oui = t >= 0.02; if (I.vue.dedans === undefined || oui === dedans) return; dedans = oui; versCap(oui ? I.vue.dedans : I.vue.cap); };
  $('derriere').onclick = () => versCap(V.cam.cap + Math.PI);
  $('debut').onclick = () => { voyage++; dedans = false; Object.assign(V.cam, { cap: I.vue.cap, haut: I.vue.haut, zoom: 1 }); if ($('clair').getAttribute('aria-pressed') === 'true') $('clair').click(); glisser(0); repare = [true, false, false]; charger(0); };
  const zoom = k => { V.cam.zoom = Math.max(0.6, Math.min(4, V.cam.zoom * k)); V.redessiner(); };
  $('plus').onclick = () => zoom(1.25); $('moins').onclick = () => zoom(0.8);
  $('suivante').onclick = () => { const l = pieces.filter(p => !p.cache); choisir(l[(l.indexOf(choix) + 1) % l.length]); };
  $('valider').onclick = () => { const oui = choix.genre === Q[q][1]; $('retour').textContent = oui ? 'Oui. Quel est son nom ? Cherche dans ta fiche.' : 'Non. Relis la question, puis démonte un peu plus.'; };
  $('autre').onclick = () => { q = (q + 1) % Q.length; poserQuestion(); };
  $('reparer').onclick = () => { repare[modele] = true; avance = 0; choisir(null); poser(); $('panne').textContent = T.repare; $('reparer').hidden = true; };

  const c = $('toile'); let appui = null;
  c.onpointerdown = e => { voyage++; appui = { x: e.clientX, y: e.clientY, n: 0 }; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!appui) return; const x = e.clientX - appui.x, y = e.clientY - appui.y; appui.n += Math.abs(x) + Math.abs(y); appui.x = e.clientX; appui.y = e.clientY;
    if (appui.n < 5) return; V.cam.cap -= x * 0.009; V.cam.haut = Math.max(-1.45, Math.min(1.45, V.cam.haut + y * 0.009)); V.redessiner(); };
  c.onpointerup = e => { if (appui && appui.n < 5) choisir(V.toucher(e.clientX, e.clientY)); appui = null; }; c.onpointercancel = () => appui = null;
  c.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 0.9); } }, { passive: false });
  c.onkeydown = e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (!k) return; e.preventDefault(); V.cam.cap += k[0]; V.cam.haut = Math.max(-1.45, Math.min(1.45, V.cam.haut + k[1])); V.redessiner(); };

  Object.assign(V.cam, { cap: I.vue.cap, haut: I.vue.haut }); if (!I.clair.length) $('clair').hidden = true;
  poserQuestion(); charger(0);
}
