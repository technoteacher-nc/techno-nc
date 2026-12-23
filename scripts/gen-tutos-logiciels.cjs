// gen-tutos-logiciels.cjs : dessine les étapes des tutos MakeCode et Filius.
// Usage : node scripts/gen-tutos-logiciels.cjs
//
// Ce sont des dessins simplifiés, refaits ici, et non des captures d'écran. Les noms de blocs
// et de boutons sont ceux des logiciels en français, relevés le 23/12/2026 (MakeCode en ligne,
// fichiers de langue de Filius 2.7.1). Sortie : src/visuels/tuto-<nom>/etape-NN.svg
const fs = require('fs'), path = require('path');
const ENCRE = '#16324A', MINE = '#48607A', FOND = '#EDF4F8';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 16}" font-weight="${o.g ?? 600}" fill="${o.c || '#fff'}" text-anchor="${o.a || 'start'}" font-family="${o.f || 'system-ui, sans-serif'}"${o.h ? ' stroke="#fff" stroke-width="6" paint-order="stroke"' : ''}>${esc(s)}</text>`;
const boite = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 5}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.e || 1.5}"` : ''}/>`;
function ecrire(nom, dessins) {
  const dir = path.join(__dirname, '..', 'src', 'visuels', nom); fs.mkdirSync(dir, { recursive: true });
  dessins.forEach(([titre, h, corps], i) => fs.writeFileSync(path.join(dir, `etape-${String(i + 1).padStart(2, '0')}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 ${h}" role="img" aria-label="${esc(titre).replace(/"/g, '&quot;')}" class="visuel-svg">\n${corps}\n</svg>\n`));
  console.log('✓', nom, dessins.length, 'dessins');
}

// ---------- MakeCode ----------
const BLEU = '#1767B5', SARC = '#0B7373', MAG = '#A31AA3';
const ICONES = { fort: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], attention: ['.....', '##.##', '.....', '.###.', '.....'], calme: ['.....', '.#.#.', '.....', '#...#', '.###.'] };
const leds = (n, x, y, p, on, off) => ICONES[n].map((l, j) => [...l].map((c, i) => `<rect x="${x + i * p}" y="${y + j * p}" width="${p - 1.5}" height="${p - 1.5}" fill="${c === '#' ? on : off}"/>`).join('')).join('');
const pastille = (x, y, w, s) => boite(x, y, w, 24, '#fff', { r: 12 }) + txt(x + w / 2, y + 17, s, { c: ENCRE, a: 'middle', t: 15 });
const sonore = (x, y) => boite(x, y, 104, 24, MAG, { r: 12 }) + txt(x + 52, y + 17, 'niveau sonore', { a: 'middle', t: 14 });
const nombre = plein => boite(24, 40, plein ? 248 : 180, 36, BLEU, { s: '#0F4C88' }) + txt(34, 63, 'montrer nombre') + (plein ? sonore(160, 46) : pastille(158, 46, 36, '0'));
const toujours = (h, dedans) => boite(8, 6, 284, h, BLEU, { r: 7 }) + txt(20, 28, 'toujours') + boite(20, 38, 272, h - 48, FOND, { r: 3 }) + dedans;
// cond : contenu des deux conditions ; ic : les icônes sont-elles posées ?
function si({ trois, conds = ['vrai', ''], ic }) {
  let y = 38, s = '';
  const tete = (t, c) => { let r = boite(20, y, 270, 36, SARC, { r: 3 }) + txt(28, y + 23, t);
    if (c !== undefined) { const x = t === 'si' ? 52 : 90; r += boite(x, y + 4, 150, 28, '#075353', { r: 13 });
      if (c === 'vrai') r += txt(x + 75, y + 23, 'vrai', { a: 'middle', t: 15 });
      else if (c === 'cmp') r += pastille(x + 14, y + 6, 30, '0') + txt(x + 75, y + 24, '≥', { a: 'middle', t: 18 }) + pastille(x + 106, y + 6, 30, '0');
      else if (c) r += boite(x + 4, y + 6, 78, 24, MAG, { r: 12 }) + txt(x + 43, y + 22, 'niv. sonore', { a: 'middle', t: 13 }) + txt(x + 94, y + 24, '≥', { a: 'middle', t: 17 }) + pastille(x + 104, y + 6, 40, c);
      r += txt(x + 156, y + 23, 'alors', { t: 14 }); }
    y += 38; return r; };
  const place = n => { const r = boite(20, y - 2, 12, 36, SARC, { r: 0 }) + (ic ? boite(32, y, 176, 32, BLEU, { r: 4 }) + txt(40, y + 21, 'montrer l\'icône', { t: 15 }) + leds(n, 174, y + 3, 5.2, '#fff', '#0F4C88') : boite(32, y, 176, 30, FOND, { r: 3 })); y += 34; return r; };
  s += tete('si', conds[0]) + place('fort'); if (trois) s += tete('sinon si', conds[1]) + place('attention'); s += tete('sinon') + place('calme');
  s += boite(20, y - 2, 270, 24, SARC, { r: 3 }) + `<circle cx="38" cy="${y + 10}" r="8" fill="none" stroke="#fff" stroke-width="2"/>` + txt(38, y + 16, '+', { a: 'middle', t: 17 });
  return [y + 34, toujours(y + 26, s)];
}
const carte = (x, y, k, ic, niv) => boite(x, y, 118 * k, 96 * k, '#111', { r: 9 }) + leds(ic, x + 20 * k, y + 20 * k, 11 * k, '#ff4b55', '#3a1518') + boite(x + 92 * k, y + 18 * k, 10 * k, 58 * k, '#333', { r: 3 }) + boite(x + 92 * k, y + (76 - 58 * niv / 255) * k, 10 * k, 58 * k * niv / 255, '#f0817f', { r: 3 });
const S = o => si(o);
ecrire('tuto-makecode', [
  ['Le bouton Nouveau projet, puis le nom du projet', 150, boite(20, 14, 118, 104, '#5B34B8', { r: 4 }) + `<circle cx="79" cy="54" r="24" fill="#fff"/>` + txt(79, 65, '+', { a: 'middle', t: 34, c: '#5B34B8' }) + txt(79, 104, 'Nouveau projet', { a: 'middle', t: 14 }) + txt(152, 68, '→', { c: ENCRE, t: 24 }) + boite(182, 44, 106, 40, '#fff', { s: ENCRE }) + txt(192, 69, 'afficheur', { c: ENCRE })],
  ['Le bloc montrer nombre dans le bloc toujours', 104, toujours(90, nombre(false))],
  ['Le bloc niveau sonore a pris la place du zéro', 104, toujours(90, nombre(true))],
  ['Le bloc si, alors, sinon dans le bloc toujours', ...S({})],
  ['Une ligne sinon si est apparue au milieu', ...S({ trois: true })],
  ['Une comparaison supérieur ou égal dans chaque condition', ...S({ trois: true, conds: ['cmp', 'cmp'] })],
  ['Première condition : niveau sonore supérieur ou égal à 140', ...S({ trois: true, conds: ['140', 'cmp'] })],
  ['Deuxième condition : niveau sonore supérieur ou égal à 80', ...S({ trois: true, conds: ['140', '80'] })],
  ['Un dessin dans chacun des trois cas', ...S({ trois: true, conds: ['140', '80'], ic: true })],
  ['Le simulateur, avec un curseur bas, moyen puis haut', 128, [['calme', 40, 4], ['attention', 110, 103], ['fort', 200, 202]].map(([i, n, x]) => carte(x, 8, .8, i, n) + txt(x + 47, 110, n, { a: 'middle', c: ENCRE, t: 18 })).join('')],
  ['La carte reliée à l\'ordinateur par un câble USB, et le bouton Télécharger', 150, boite(16, 12, 120, 78, ENCRE, { r: 6 }) + boite(24, 20, 104, 62, '#fff', { r: 2 }) + boite(6, 92, 140, 10, MINE, { r: 3 }) + `<path d="M146 97 H176 V60 H196" fill="none" stroke="${ENCRE}" stroke-width="4"/>` + carte(196, 20, .85, 'calme', 40) + boite(32, 40, 88, 24, '#5B34B8', { r: 3 }) + txt(76, 57, 'Télécharger', { a: 'middle', t: 14 }) + txt(161, 126, 'câble USB', { a: 'middle', c: ENCRE, t: 15 })],
]);

// ---------- Filius ----------
const VERT = '#2F9E5B';
const pc = (x, y, ip, o = {}) => boite(x - 24, y - 30, 48, 32, ENCRE, { r: 3 }) + boite(x - 20, y - 26, 40, 24, o.fond || '#fff', { r: 1 }) + `<path d="M${x - 32} ${y + 10} L${x - 24} ${y + 3} H${x + 24} L${x + 32} ${y + 10} Z" fill="${MINE}"/>` + (ip ? txt(x, y + 30, ip, { a: 'middle', c: ENCRE, t: 15, h: 1 }) : '');
const cable = (a, b, c, d, v) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${v ? VERT : ENCRE}" stroke-width="${v ? 5 : 3}"/>`;
const sw = (x, y) => boite(x - 36, y - 12, 72, 24, '#0B5FA8', { r: 4 }) + [0, 1, 2, 3].map(i => boite(x - 28 + i * 15, y - 5, 10, 10, '#fff', { r: 1 })).join('') + txt(x, y + 30, 'Switch', { a: 'middle', c: ENCRE, t: 15 });
const champ = (y, n, v, on) => txt(12, y + 18, n, { c: ENCRE, t: 15 }) + boite(112, y, 176, 26, '#fff', { s: on ? '#A8336B' : '#9DB0C0', e: on ? 3 : 1.5, r: 3 }) + txt(122, y + 18, v, { c: ENCRE, t: 16 });
const reglage = ip => boite(0, 0, 300, 112, FOND) + champ(10, 'Nom', 'Portable') + champ(43, 'Adresse IP', ip, true) + champ(76, 'Masque', '255.255.255.0');
const bouton = (x, on, signe) => boite(x, 10, 62, 62, on ? '#D5F0DF' : FOND, { s: on ? VERT : '#9DB0C0', e: on ? 3 : 1.5 }) + signe;
const marteau = x => `<g transform="rotate(35 ${x + 31} 41)"><rect x="${x + 28}" y="32" width="7" height="34" fill="#D9A23B"/><rect x="${x + 16}" y="20" width="31" height="13" rx="3" fill="#444"/></g>`;
const fleche = x => `<path d="M${x + 20} 24 L${x + 46} 41 L${x + 20} 58 Z" fill="${VERT}"/>`;
const term = L => boite(0, 0, 300, 22 + L.length * 22, '#111', { r: 6 }) + L.map(([s, c], i) => txt(12, 28 + i * 22, s, { f: 'Consolas, monospace', t: 15, g: 400, c: c || '#fff' })).join('');
const A = '192.168.5.21', B = '192.168.5.22', C = '192.168.5.23';
const etoile = v => cable(58, 48, 150, 92, v) + cable(242, 48, 150, 92, false) + cable(150, 92, 150, 160, v) + pc(58, 44, A) + pc(242, 44, B) + sw(150, 92).replace('Switch', '') + txt(196, 97, 'Switch', { c: ENCRE, t: 15 }) + pc(150, 174, C);
ecrire('tuto-filius', [
  ['Deux portables posés sur la feuille', 90, pc(70, 44, '') + pc(230, 44, '')],
  ['Un câble relie les deux portables', 90, cable(94, 32, 206, 32) + pc(70, 44, '') + pc(230, 44, '')],
  ['Les réglages du premier portable, avec son adresse IP', 112, reglage(A)],
  ['Les réglages du second portable, avec une autre adresse IP', 112, reglage(B)],
  ['Le marteau et la flèche verte ; la flèche est choisie', 108, bouton(70, false, marteau(70)) + bouton(168, true, fleche(168)) + txt(101, 94, 'conception', { a: 'middle', c: ENCRE, t: 15 }) + txt(199, 94, 'simulation', { a: 'middle', c: ENCRE, t: 15 })],
  ['La ligne de commande passe de la liste Disponibles à la liste Installés', 156, boite(0, 0, 300, 156, FOND) + txt(10, 22, 'Installés :', { c: ENCRE, t: 15 }) + txt(172, 22, 'Disponibles :', { c: ENCRE, t: 15 }) + boite(8, 30, 122, 74, '#fff', { s: '#9DB0C0' }) + boite(170, 30, 122, 74, '#fff', { s: '#9DB0C0' }) + boite(12, 36, 114, 24, '#FFE08A', { r: 2 }) + txt(16, 53, 'Ligne de comm.', { c: ENCRE, t: 14 }) + txt(176, 53, 'Serveur web', { c: MINE, t: 14 }) + txt(176, 75, 'Navigateur web', { c: MINE, t: 14 }) + boite(136, 52, 28, 28, '#fff', { s: ENCRE }) + txt(150, 72, '←', { a: 'middle', c: ENCRE, t: 18 }) + boite(42, 114, 216, 32, '#fff', { s: ENCRE }) + txt(150, 135, 'Appliquer les modifications', { a: 'middle', c: ENCRE, t: 15 })],
  ['Le ping affiche quatre paquets transmis, quatre reçus', 110, term([['> ping ' + B, '#FFC83D'], ['4 paquets transmis,'], ['4 paquets reçus,'], ['0% paquets perdus']])],
  ['Un switch au centre, relié aux deux portables', 124, cable(58, 48, 150, 92) + cable(242, 48, 150, 92) + pc(58, 44, A) + pc(242, 44, B) + sw(150, 90)],
  ['Un troisième portable est relié au switch', 206, etoile(false)],
  ['Pendant le ping, le câble devient vert', 206, etoile(true)],
]);
