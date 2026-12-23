// Dessine les étapes des protocoles Scratch, Sweet Home 3D et tableur.
// Usage : node scripts/gen-tutos-blocs-plan-tableur.cjs
// Dessins refaits ici. Couleurs et noms des blocs : Scratch 3 en français (24/12/2026).
// Sortie : src/visuels/tuto-<nom>/etape-NN.svg
const fs = require('fs'), path = require('path');
const ENCRE = '#0F2436', MINE = '#48607A', FOND = '#EDF4F8', VIF = '#A8336B', BLEU = '#0B5FA8';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 14}" font-weight="${o.g ?? 600}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'start'}" font-family="${o.f || 'system-ui, sans-serif'}">${esc(s)}</text>`;
const boite = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 4}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.e || 1.5}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
const ligne = (a, b, c, d, s = ENCRE, e = 2, tirets) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${e}"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
function ecrire(nom, dessins) {
  const dir = path.join(__dirname, '..', 'src', 'visuels', nom); fs.mkdirSync(dir, { recursive: true });
  dessins.forEach(([titre, h, corps, l = 300], i) => fs.writeFileSync(path.join(dir, `etape-${String(i + 1).padStart(2, '0')}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" role="img" aria-label="${esc(titre).replace(/"/g, '&quot;')}" class="visuel-svg">\n${corps}\n</svg>\n`));
  console.log('✓', nom, dessins.length, 'dessins');
}

// ---------- Scratch ----------
const C = { mvt: '#4C97FF', app: '#9966FF', evt: '#FFBF00', ctl: '#FFAB19', ope: '#59C059', vrb: '#FF8C1A', sty: '#0FBD8C' };
const H = 28;
const larg = s => [...s].reduce((n, c) => n + ('il.,:’\' '.includes(c) ? 3.9 : 'mwM'.includes(c) ? 11.4 : 7.5), 0);
// Le texte d'un bloc : ( ) valeur, [ ] liste ou texte, < > condition, ⚑ drapeau.
function contenu(x, y, s, fam) {
  let r = '';
  for (const m of s.split(/(\([^)]*\)|\[[^\]]*\]|<[^>]*>|⚑)/).filter(Boolean)) {
    if (m === '⚑') { r += `<path d="M${x + 2} ${y + 7}v15" stroke="${ENCRE}" stroke-width="2"/><path d="M${x + 3} ${y + 8}c4-3 7 2 12 0v8c-5 2-8-3-12 0z" fill="#2E8B45"/>`; x += 20; }
    else if ('([<'.includes(m[0])) {
      const c = m.slice(1, -1), w = Math.max(24, larg(c) + 16);
      if (m[0] === '(') r += boite(x, y + 4, w, 20, '#fff', { r: 10 }); else if (m[0] === '[') r += boite(x, y + 4, w, 20, '#fff', { r: 3 });
      else r += `<path d="M${x} ${y + 14}l9 -10h${w - 18}l9 10l-9 10h${18 - w}z" fill="${C.ope}" stroke="#fff"/>`;
      r += txt(x + w / 2, y + 19, c, { a: 'middle', t: 13.5 }); x += w + 6;
    } else { r += txt(x, y + 19, m.trim(), { c: fam === 'app' ? '#fff' : ENCRE }); x += larg(m.trim()) + 7; }
  }
  return [r, x];
}
const forme = (x, y, w, h, f) => boite(x, y, w, h, f, { r: 4 }) + `<path d="M${x + 12} ${y + h - 1}l3 5h10l3 -5z" fill="${f}"/>`;
// prog : [famille, texte, blocs à l'intérieur]. neuf : les blocs ajoutés à l'étape sont cerclés.
function pile(prog, x, y) {
  let r = '', droite = 0;
  for (const [f, s, dedans, neuf] of prog) {
    const [t, fin] = contenu(x + 9, y, s, f), w = Math.max(fin - x + 5, 74);
    if (f === 'evt') r += `<path d="M${x} ${y + 6}q32 -14 64 0" fill="${C.evt}"/>`;
    const y0 = y; let bord = x + w, corps = forme(x, y, w, H, C[f]) + t; y += H;
    if (dedans) { const [d, yy, dd] = pile(dedans, x + 13, y); bord = Math.max(bord, dd); corps = boite(x, y - 4, 13, yy - y + 8, C[f], { r: 0 }) + corps + forme(x, yy, w, 16, C[f]) + d; y = yy + 16; }
    r += corps + (neuf ? boite(x - 3, y0 - 3, bord - x + 6, y - y0 + 6, 'none', { s: VIF, e: 2.5, r: 6, d: '6 4' }) : '');
    droite = Math.max(droite, bord); y += 1.5;
  }
  return [r, y, droite];
}
const prog = p => { const [r, y, d] = pile(p, 8, 14); return [Math.ceil(y + 10), r, Math.max(210, Math.ceil(d + 8))]; };   // cadré au plus juste : les blocs restent lisibles
const N = true, _ = undefined;
const drap = ['evt', 'quand ⚑ est cliqué'], eff = n => ['sty', 'effacer tout', _, n], aller = n => ['mvt', 'aller à x: (-200) y: (0)', _, n],
  bas = n => ['sty', 'stylo en position d’écriture', _, n], av = n => ['mvt', 'avancer de (20) pas', _, n], haut = n => ['sty', 'relever le stylo', _, n],
  zero = n => ['vrb', 'mettre [traits] à (0)', _, n], plus = n => ['vrb', 'ajouter (1) à [traits]', _, n];
const cats = ['mvt', 'app', 'evt', 'ctl', 'ope', 'vrb'].map((c, i) => `<circle cx="26" cy="${20 + i * 22}" r="8" fill="${C[c]}"/>`).join('');
ecrire('tuto-scratch', [
  ['Le bouton Ajouter une extension est tout en bas à gauche, sous les catégories de blocs', 200, boite(4, 4, 292, 192, FOND, { s: '#9DB0C0' }) + cats + boite(8, 154, 36, 34, '#4C97FF', { r: 4 }) + ligne(26, 162, 26, 180, '#fff', 3) + ligne(17, 171, 35, 171, '#fff', 3) + `<path d="M112 171H54m9 -7l-9 7l9 7" fill="none" stroke="${VIF}" stroke-width="3"/>` + txt(120, 176, 'Ajouter une extension')],
  ['Le bloc quand le drapeau est cliqué', ...prog([['evt', 'quand ⚑ est cliqué', _, N]])],
  ['Effacer tout, puis aller à x moins 200, y zéro', ...prog([drap, eff(N), aller(N)])],
  ['Stylo en position d’écriture, puis avancer de 20 pas', ...prog([drap, eff(), aller(), bas(N), av(N)])],
  ['Relever le stylo, puis avancer de 20 pas', ...prog([drap, eff(), aller(), bas(), av(), haut(N), av(N)])],
  ['Les quatre blocs sont dans une boucle répéter 10 fois', ...prog([drap, eff(), aller(), ['ctl', 'répéter (10) fois', [bas(), av(), haut(), av()], N]])],
  ['La variable traits affichée sur la scène', 130, boite(4, 4, 292, 122, '#fff', { s: '#9DB0C0' }) + boite(12, 12, 104, 28, '#E6EDF3', { s: '#B5C3CF' }) + txt(20, 31, 'traits') + boite(72, 16, 36, 20, C.vrb, { r: 4 }) + txt(90, 31, '0', { a: 'middle' }) + Array.from({ length: 10 }, (z, i) => ligne(24 + i * 25, 84, 37 + i * 25, 84, '#2856C5', 3)).join('')],
  ['Mettre traits à 0 avant la boucle, ajouter 1 à traits à la fin de la boucle', ...prog([drap, eff(), aller(), zero(N), ['ctl', 'répéter (10) fois', [bas(), av(), haut(), av(), plus(N)]]])],
  ['À la fin de la boucle : si traits égale 5 alors dire la moitié', ...prog([['ctl', 'répéter (10) fois', [bas(), av(), haut(), av(), plus(), ['ctl', 'si <traits = 5> alors', [['app', 'dire [La moitié !]']], N]]]])],
  ['Le menu Fichier, ligne Sauvegarder sur votre ordinateur', 130, boite(4, 4, 292, 30, '#855CD6', { r: 4 }) + boite(12, 8, 66, 22, '#6B48B5') + txt(45, 24, 'Fichier', { a: 'middle', c: '#fff' }) + boite(12, 34, 272, 88, '#fff', { s: '#855CD6' }) + txt(24, 58, 'Nouveau') + boite(14, 70, 268, 30, '#E9E1FA', { r: 2 }) + txt(24, 90, 'Sauvegarder sur votre ordinateur')],
]);

// ---------- Sweet Home 3D : la chambre à l'échelle, 1 cm = 0,55 unité ----------
const k = .55, X = v => 42 + v * k, Y = v => 34 + v * k;
const murs = `<path d="M${X(-10)} ${Y(-10)}H${X(410)}V${Y(310)}H${X(-10)}Z M${X(0)} ${Y(0)}V${Y(300)}H${X(400)}V${Y(0)}Z" fill="${ENCRE}" fill-rule="evenodd"/>`;
const sol = boite(X(0), Y(0), 400 * k, 300 * k, '#F3EBDC', { r: 0 });
const cotes = txt(X(200), 18, '400', { a: 'middle' }) + ligne(X(0), 24, X(400), 24, MINE, 1.2) + txt(288, Y(150), '300', { a: 'end' }).replace('x="288"', 'x="299"');
const meuble = (x, y, w, h, nom, o = {}) => boite(X(x), Y(y), w * k, h * k, o.f || '#fff', { r: 1, s: o.neuf ? VIF : ENCRE, e: o.neuf ? 3 : 1.5 }) + (o.dedans || '') + txt(X(x + w / 2), Y(y + h / 2) + 5, nom, { a: 'middle', t: 13 });
const porte = n => boite(X(40), Y(300), 80 * k, 10 * k, '#fff', { r: 0 }) + `<path d="M${X(40)} ${Y(300)}V${Y(220)}A${80 * k} ${80 * k} 0 0 1 ${X(120)} ${Y(300)}" fill="none" stroke="${n ? VIF : ENCRE}" stroke-width="${n ? 3 : 1.5}"/>`;
const fen = n => boite(X(150), Y(-10), 100 * k, 10 * k, '#BFE3F5', { r: 0, s: n ? VIF : ENCRE, e: n ? 3 : 1.5 });
const lit = o => meuble(310, 0, 90, 190, 'lit', o), debout = (x, y, nom) => `<g transform="rotate(-90 ${X(x)} ${Y(y)})">${txt(X(x), Y(y) + 5, nom, { a: 'middle', t: 13 })}</g>`,
  arm = o => meuble(0, 20, 60, 120, '', o) + debout(30, 80, 'armoire'), bur = o => meuble(250, 230, 150, 70, 'bureau', o);
const plan = (...m) => [214, sol + murs + cotes + m.join('')];
const cote = (x1, x2, y, v) => ligne(X(x1), Y(y), X(x2), Y(y), VIF, 2.5) + ligne(X(x1), Y(y) - 6, X(x1), Y(y) + 6, VIF, 2.5) + ligne(X(x2), Y(y) - 6, X(x2), Y(y) + 6, VIF, 2.5) + txt(X((x1 + x2) / 2), Y(y) - 6, v, { a: 'middle', c: VIF, t: 15 });
const perso = `<path d="M8 128L70 92H230L292 128V6L230 34H70L8 6Z" fill="#E4E9ED" stroke="${ENCRE}"/><rect x="70" y="34" width="160" height="58" fill="#F7F9FB" stroke="${ENCRE}"/><path d="M8 128L70 92H230L292 128Z" fill="#E8D9BE" stroke="${ENCRE}"/>` + boite(122, 44, 56, 26, '#BFE3F5', { s: ENCRE, r: 0 }) + `<path d="M196 100V80H236L276 108V124H222Z" fill="#fff" stroke="${ENCRE}"/>` + txt(236, 110, 'lit', { a: 'middle' });
ecrire('tuto-sweet-home', [
  ['La chambre vide : 400 en largeur, 300 en profondeur', ...plan()],
  ['La porte est accrochée au mur du bas, avec son arc d’ouverture', ...plan(porte(N))],
  ['La fenêtre est dans le mur du haut', ...plan(porte(), fen(N))],
  ['Le lit est contre le mur de droite', ...plan(porte(), fen(), lit({ neuf: N }))],
  ['L’armoire à gauche et le bureau en bas à droite', ...plan(porte(), fen(), lit(), arm({ neuf: N }), bur({ neuf: N }))],
  ['Un meuble en long, puis le même après un quart de tour', 130, meuble(-40, 40, 120, 60, 'bureau').replace(/fill="#fff"/, 'fill="#fff"') + `<path d="M150 80q30 -34 60 0m-2 -13l2 13l-13 -2" fill="none" stroke="${VIF}" stroke-width="3"/>` + txt(180, 52, '90°', { a: 'middle', c: VIF, t: 16 }) + boite(236, 24, 40, 88, '#fff', { r: 1, s: VIF, e: 3 }) + `<g transform="rotate(90 256 68)">${txt(256, 73, 'bureau', { a: 'middle', t: 13 })}</g>`],
  ['Une cote entre l’armoire et le lit', ...plan(porte(), fen(), lit(), arm(), bur(), cote(60, 310, 170, '250'))],
  ['L’armoire a été déplacée et la cote refaite', ...plan(porte(), fen(), lit(), meuble(90, 20, 60, 120, '', { neuf: N }) + debout(120, 80, 'armoire'), bur(), cote(150, 310, 170, '160'))],
  ['La chambre vue de l’intérieur, à hauteur d’yeux', 134, perso],
  ['La case du nom de fichier', 90, boite(4, 4, 292, 82, FOND, { s: '#9DB0C0' }) + txt(14, 30, 'Nom du fichier') + boite(14, 42, 176, 30, '#fff', { s: VIF, e: 2.5 }) + txt(24, 62, 'NOM_chambre') + boite(202, 42, 84, 30, BLEU) + txt(244, 62, 'Enregistrer', { a: 'middle', c: '#fff', t: 13 })],
]);

// ---------- Tableur ----------
const D = [['Balle', 'Sol', 'Rebond (cm)'], ['tennis', 'bois', 54], ['tennis', 'herbe', 31], ['basket', 'bois', 71], ['basket', 'herbe', 46], ['mousse', 'bois', 22], ['mousse', 'herbe', 12]];
const W = [26, 80, 80, 112], XC = [0, 26, 106, 186];
function grille(lignes, o = {}) {
  let r = boite(0, 0, 298, 24, '#E3E9EE', { r: 0 }) + ['A', 'B', 'C'].map((c, i) => txt(XC[i + 1] + W[i + 1] / 2, 17, c, { a: 'middle', c: MINE })).join('');
  lignes.forEach(([n, vals], j) => {
    const y = 24 + j * 24; r += boite(0, y, 26, 24, '#E3E9EE', { r: 0 }) + txt(13, y + 17, n, { a: 'middle', c: MINE });
    [0, 1, 2].forEach(i => { const v = vals[i] ?? '', num = typeof v === 'number' || /^[\d,]+$/.test(v), e = o.vif && o.vif(n, i);
      r += boite(XC[i + 1], y, W[i + 1], 24, e ? '#FBE9F1' : '#fff', { r: 0, s: '#C3CFD9', e: 1 }) + txt(num ? XC[i + 1] + W[i + 1] - 6 : XC[i + 1] + 6, y + 17, v, { a: num ? 'end' : 'start', g: n === 1 || e ? 700 : 500, t: 13.5 });
      if (o.fleches && n === 1) r += boite(XC[i + 1] + W[i + 1] - 20, y + 4, 16, 16, '#fff', { s: MINE, e: 1, r: 1 }) + `<path d="M${XC[i + 1] + W[i + 1] - 16} ${y + 9}h8l-4 6z" fill="${ENCRE}"/>`; });
  });
  const h = 24 + lignes.length * 24;
  if (o.cadre) r += boite(27, 25, 270, o.cadre * 24 - 2, 'none', { s: VIF, e: 3, r: 0 });
  return [h + 2, r];
}
const L = D.map((v, i) => [i + 1, v]), M = [8, ['', '', '39,3333']], tri = [D[0], ...D.slice(1).sort((a, b) => a[2] - b[2])].map((v, i) => [i + 1, v]);
ecrire('tuto-tableur', [
  ['Les trois titres en A1, B1 et C1', ...grille([L[0], [2, []], [3, []]], { vif: n => n === 1 })],
  ['Les six mesures : tennis bois 54, tennis herbe 31, basket bois 71, basket herbe 46, mousse bois 22, mousse herbe 12', ...grille(L, { vif: n => n > 1 })],
  ['La moyenne, 39,33, est en C8', ...grille([...L.slice(4), M], { vif: (n, i) => n === 8 && i === 2 })],
  ['Le plus grand rebond, 71, est en C9', ...grille([...L.slice(4), M, [9, ['', '', 71]]], { vif: (n, i) => n === 9 && i === 2 })],
  ['Un cadre entoure les cellules A1 à C7, sans les formules', ...grille([...L, M], { cadre: 7 })],
  ['Après le tri, les rebonds vont de 12 à 71', ...grille(tri, { vif: (n, i) => n > 1 && i === 2 })],
  ['Une flèche à droite de chaque titre', ...grille(tri.slice(0, 4), { fleches: true })],
  ['Il reste les trois lignes où le sol est en bois', ...grille([tri[0], ...tri.slice(1).filter(l => l[1][1] === 'bois')], { fleches: true, vif: (n, i) => n > 1 && i === 1 })],
  ['La case du nom de fichier', 90, boite(4, 4, 292, 82, FOND, { s: '#9DB0C0' }) + txt(14, 30, 'Nom du fichier') + boite(14, 42, 176, 30, '#fff', { s: VIF, e: 2.5 }) + txt(24, 62, 'rebonds') + boite(202, 42, 84, 30, '#1E7145') + txt(244, 62, 'Enregistrer', { a: 'middle', c: '#fff', t: 13 })],
]);
