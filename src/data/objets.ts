// LES OBJETS DU SITE — un dessin par séquence, par projet, par ressource.
//
// Règle du user : un picto montre un objet que l'élève sait nommer. Pas de forme
// abstraite, pas de trait fin gris, pas de mascotte, pas de cliché local.
// Tous les dessins partagent la même construction : vus de face, aplats sans
// contour, une ombre plus foncée du même ton, la même encre, fenêtre 120 × 100.
// Dessinés à la main ici : aucune image à charger, quelques centaines d'octets.

const E = '#16324A';   // encre
const B = '#FFFFFF', G = '#DCE7EF', O = '#B7C8D6';
const S = '#FFC83D', SO = '#E9A91C';      // soleil
const C = '#F2684E', CO = '#CF4A33';      // corail
const T = '#27AFC0', TO = '#178898';      // turquoise
const V = '#57B45E', VO = '#3C9145';      // vert
const M = '#8C6BD1', MO = '#6C4CB3';      // violet
const r = (x: number, y: number, w: number, h: number, f: string, q = 0, plus = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"${plus}/>`;
const c = (x: number, y: number, q: number, f: string) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
const l = (d: string, f: string, w: number) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const OBJETS: Record<string, { nom: string; svg: string }> = {
  ordinateur: { nom: 'un ordinateur', svg:
    p('M44 62h24l4 16H40z', O) + r(34, 76, 44, 5, G, 2.5) + r(12, 8, 88, 56, E, 7) + r(18, 14, 76, 44, '#A9E4EB', 3) +
    r(28, 20, 30, 38, B, 2) + r(33, 27, 20, 4, C, 2) + r(33, 36, 20, 3, O, 1.5) + r(33, 43, 20, 3, O, 1.5) + r(33, 50, 13, 3, O, 1.5) +
    r(66, 24, 20, 14, S, 3) + p('M66 27a3 3 0 0 1 3-3h5l3 3z', SO) +
    r(14, 85, 72, 11, G, 4) + [20, 29, 38, 47, 56, 65, 74].map(x => r(x, 88, 6, 5, B, 1.5)).join('') + r(93, 82, 14, 16, E, 7) + r(99, 85, 2, 5, S, 1) },
  stylo: { nom: 'un stylo quatre couleurs', svg:
    `<g transform="rotate(38 60 50)">` + r(47, 0, 5, 16, '#2F62C9', 2) + r(53.5, -4, 5, 16, C, 2) + r(60.5, 2, 5, 16, V, 2) + r(67, 0, 5, 16, E, 2) +
    r(45, 9, 29, 47, B, 5) + p('M66 9h3a5 5 0 0 1 5 5v42h-8z', G) + r(74, 14, 5, 30, O, 2.5) + r(45, 54, 29, 28, T, 0) + r(66, 54, 8, 28, TO) +
    [60, 66, 72].map(y => r(45, y, 29, 2, TO)).join('') + p('M45 82h29l-9 18H54z', O) + p('M55 100h9l-3 9h-3z', E) + `</g>` },
  montre: { nom: 'une montre connectée', svg:
    p('M44 0h32l4 24H40z', TO) + p('M40 76h40l-4 24H44z', TO) + r(56, 4, 8, 3, E, 1.5) + r(56, 90, 8, 3, E, 1.5) + r(88, 42, 6, 14, O, 3) +
    r(30, 18, 60, 64, E, 15) + r(36, 24, 48, 52, '#0C2235', 10) +
    `<text x="60" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="17" fill="${B}">8:15</text>` +
    l('M42 62h8l4-8 6 14 5-10 3 4h10', C, 3.2) },
  routeur: { nom: 'une box internet', svg:
    r(25, 28, 6, 40, E, 3) + r(89, 28, 6, 40, E, 3) + c(28, 27, 5, C) + c(92, 27, 5, C) +
    l('M47 38a18 18 0 0 1 26 0', S, 5) + l('M38 27a31 31 0 0 1 44 0', S, 5) + c(60, 48, 4.5, S) +
    r(10, 60, 100, 28, B, 9) + p('M10 76h100v3a9 9 0 0 1-9 9H19a9 9 0 0 1-9-9z', G) + c(26, 70, 4, V) + c(39, 70, 4, V) + c(52, 70, 4, S) + r(72, 67, 26, 6, O, 3) +
    r(20, 88, 14, 5, E, 2) + r(86, 88, 14, 5, E, 2) },
  cadenas: { nom: 'un cadenas', svg:
    l('M41 46V31a19 19 0 0 1 38 0v15', G, 10) + l('M79 31v15', O, 10) +
    r(27, 42, 66, 52, S, 10) + p('M81 42h2a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10h-2z', SO) + c(59, 63, 8, E) + p('M55.500 66h7l3 16h-13z', E) },
  ampoule: { nom: 'une ampoule connectée', svg:
    p('M60 6a28 28 0 0 0-17 50c4 4 6 8 6 14h22c0-6 2-10 6-14A28 28 0 0 0 60 6z', S) + p('M66 7a28 28 0 0 1 11 49c-4 4-6 8-6 14h-8c0-20 14-30 3-63z', SO) + l('M52 66V46l8 6 8-6v20', B, 2.6) +
    r(48, 73, 24, 6, O, 2) + r(48, 81, 24, 6, O, 2) + p('M52 89h16l-4 7h-8z', E) + l('M22 20a30 30 0 0 0 0 32M11 12a46 46 0 0 0 0 48M98 20a30 30 0 0 1 0 32M109 12a46 46 0 0 1 0 48', T, 5) },
  cabane: { nom: 'une cabane modélisée en 3D', svg:
    p('M4 78l54 22 58-26-50-20z', O) + p('M20 48l38 18v28L20 76z', '#C98B4E') + p('M58 94V66l22-28 22 10v26z', '#E3B57E') + p('M14 50l44 21 24-35-42-20z', C) + p('M58 71l24-35 26 13-5 3-21-10-20 29z', CO) + p('M74 87V66l13-6v21z', E) + p('M30 60l14 7v10l-14-7z', '#A9E4EB') +
    l('M20 48l38 18M58 66v28', '#8A5727', 1.2) },
  plan: { nom: 'un plan de maison coté', svg:
    r(4, 0, 112, 100, B, 1.5) + p('M26 12h44v30H26z', '#DDF1F4') + p('M26 42h44v28H26z', '#FFF0BF') + p('M70 12h36v58H70z', '#E9F5E9') +
    `<path d="M26 12h80v58H26zM70 12v58M26 42h44" fill="none" stroke="${E}" stroke-width="4.500"/>` +
    r(38, 9, 18, 6, B) + l('M38 12h18', T, 1.8) + r(80, 9, 18, 6, B) + l('M80 12h18', T, 1.8) + r(23, 49, 6, 14, B) + l('M26 49v14', T, 1.8) +
    r(67, 24, 6, 13, B) + `<path d="M70 37h-13a13 13 0 0 1 13-13z" fill="none" stroke="${E}" stroke-width="1.300"/>` + r(67, 47, 6, 13, B) + `<path d="M70 47h-13a13 13 0 0 0 13 13z" fill="none" stroke="${E}" stroke-width="1.300"/>` +
    r(82, 67, 14, 6, B) + `<path d="M82 70v-14a14 14 0 0 1 14 14z" fill="none" stroke="${E}" stroke-width="1.300"/>` +
    r(31, 17, 12, 17, B, 1.5) + r(33, 18.500, 8, 4, O, 1) + r(93, 20, 8, 22, B, 1.5) + c(97, 26, 2, O) + c(97, 35, 2, O) +
    `<path d="M26 74v11M106 74v11M22 12H10M22 70H10" stroke="${C}" stroke-width="1" fill="none"/>` + `<path d="M26 82h80M13 12v58" stroke="${C}" stroke-width="1.600"/>` + l('M23.500 84.500l5-5M103.500 84.500l5-5M10.500 14.500l5-5M10.500 72.500l5-5', C, 1.6) +
    r(54, 77, 24, 10, B) + `<text x="66" y="86" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="${CO}">8 m</text>` + r(8, 32, 10, 20, B) + `<text transform="translate(17 42) rotate(-90)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="${CO}">6 m</text>` },
  telephone: { nom: 'un téléphone sur son support', svg:
    p('M22 92 46 52h28l24 40z', SO) + `<g transform="rotate(-7 60 45)">` + r(37, 2, 46, 80, E, 8) + r(41, 8, 38, 68, '#A9E4EB', 3) + c(60, 5, 1.3, O) +
    r(46, 15, 28, 18, B, 3) + p('M57 19l8 5-8 5z', C) + r(46, 39, 28, 4, B, 2) + r(46, 47, 20, 4, B, 2) + `</g>` + p('M18 82h84l8 14H10z', S) + r(18, 76, 84, 8, SO, 3) },
  blocs: { nom: 'des blocs de programme', svg:
    p('M14 14a26 12 0 0 1 44-2h38a5 5 0 0 1 5 5v11a4 4 0 0 1-4 4H46l-4 4H32l-4-4H14z', S) + r(22, 18, 22, 6, B, 3) + r(50, 18, 32, 6, SO, 3) +
    p('M14 35h14l4 4h10l4-4h60a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H58l-4 4H44l-4-4H30v20h10l4 4h10l4-4h36a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z', C) + r(22, 42, 30, 6, B, 3) + r(58, 41, 17, 8, B, 4) +
    p('M32 57h8l4 4h10l4-4h42a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H58l-4 3.500H44L40 74h-8z', T) + r(62, 63, 26, 6, B, 3) },
  robot: { nom: 'un robot à deux roues, avec ses capteurs', svg:
    `<g transform="translate(-13 -10) scale(1.2)">` + `<ellipse cx="27" cy="66" rx="9" ry="17" fill="${E}"/>` + `<ellipse cx="24" cy="66" rx="5" ry="11" fill="${SO}"/>` +
    p('M24 58l42 12 34-12v6L66 77 24 64z', E) + p('M28 38l38 11v23L28 60z', T) + p('M66 49l34-11v22L66 72z', TO) + p('M28 38l34-10 38 10-34 11z', '#5CC6D3') +
    p('M37 35l26-8 28 8-26 8.500z', VO) + p('M37 32l26-8 28 8-26 8.500z', V) + p('M46 31.500l8-2.500 8 2.300-8 2.600z', E) + p('M66 28.500l5-1.600 5 1.500-5 1.600z', B) + p('M66 35.500l6-1.900 6 1.700-6 2z', G) + c(61, 27, 1.5, C) + c(80, 32, 1.5, S) +
    l('M46 34C30 40 18 44 34 52', C, 2.6) + p('M30 47l34 10v13L30 60z', '#2F62C9') +
    [[39, 56.5], [55, 61]].map(([x, y]) => `<ellipse cx="${x + 2}" cy="${y - .6}" rx="6" ry="6.600" fill="${G}"/><ellipse cx="${x}" cy="${y}" rx="6" ry="6.600" fill="${O}"/><ellipse cx="${x}" cy="${y}" rx="4.300" ry="4.900" fill="${E}"/>` + l(`M${x - 3} ${y - 1.2}h6M${x - 3} ${y + 1.2}h6M${x - 1.2} ${y - 3}v6M${x + 1.2} ${y - 3}v6`, O, .5)).join('') +
    p('M40 70l16 4.500v5L40 75z', E) + c(45, 74.500, 1.3, C) + c(51, 76.200, 1.3, C) + c(54, 83, 4.5, O) +
    `<ellipse cx="90" cy="70" rx="15" ry="20" fill="${E}"/><ellipse cx="86" cy="70" rx="15" ry="20" fill="#29475F"/><ellipse cx="86" cy="70" rx="10.500" ry="14.500" fill="${S}"/><ellipse cx="86" cy="70" rx="3" ry="4" fill="${E}"/>` +
    l('M86 59v5M86 76v5M78.500 65l4 2.500M89.500 72.500l4 2.500M93.500 65l-4 2.500M82.500 72.500l-4 2.500', SO, 2.6) + `</g>` },
  drone: { nom: 'un drone', svg:
    r(2, 25, 46, 5, O, 2.5) + r(72, 25, 46, 5, O, 2.5) + r(21, 27, 8, 17, E, 2) + r(91, 27, 8, 17, E, 2) + l('M25 43 44 50M95 43 76 50', E, 7) +
    p('M36 46a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v8a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12z', S) + p('M74 34a12 12 0 0 1 10 12v8a12 12 0 0 1-10 12z', SO) + r(46, 40, 20, 5, B, 2.5) +
    r(50, 64, 20, 6, O) + r(47, 68, 26, 20, E, 8) + c(60, 78, 7, '#A9E4EB') + c(60, 78, 3, E) + l('M42 62l-10 27M78 62l10 27M24 90h16M80 90h16', O, 4.5) },
  pont: { nom: 'un pont en papier', svg:
    r(2, 56, 24, 40, E, 3) + r(94, 56, 24, 40, E, 3) + r(2, 56, 24, 6, O, 2) + r(94, 56, 24, 6, O, 2) +
    p('M14 56l9-13h74l9 13z', B) + p('M14 56l9-13 9 13 9-13 9 13 10-13 10 13 9-13 9 13 9-13 9 13z', G) + r(12, 54, 96, 4, O, 1) + r(18, 40, 84, 4, B, 1) +
    r(46, 16, 28, 24, S, 4) + p('M66 16h4a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4h-4z', SO) + l('M53 16v-3a7 7 0 0 1 14 0v3', SO, 4) + r(52, 25, 11, 5, E, 2) + l('M60 64v16M54 75l6 6 6-6', C, 4) },
  lampe: { nom: 'une lampe et son abat-jour qui affiche STOP', svg:
    r(12, 78, 96, 16, G, 4) + r(12, 78, 96, 5, B, 4) + r(22, 70, 76, 8, E, 2) + r(28, 6, 64, 64, '#FFF0BF', 3) + p('M78 6h11a3 3 0 0 1 3 3v61H78z', '#FFDF8A') + r(28, 6, 64, 6, S, 3) +
    r(36, 26, 48, 22, B, 2) + `<text x="60" y="43" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="16.500" fill="${E}">STOP</text>` + r(80, 58, 12, 12, E, 1) + r(88, 61, 9, 6, O, 1) },
  afficheur: { nom: 'un afficheur de bruit, avec son visage de lumière', svg:
    r(14, 12, 74, 74, '#C98B4E', 8) + r(14, 78, 74, 8, '#A66D36', 4) + r(24, 22, 54, 50, E, 6) +
    [[36, 34], [66, 34], [30, 52], [72, 52], [39, 60], [51, 62], [63, 60]].map(([x, y]) => r(x - 3.5, y - 3.5, 7, 7, C, 2)).join('') +
    [[48, 34], [54, 48], [42, 46]].map(([x, y]) => r(x - 2, y - 2, 4, 4, '#2C4A63', 1)).join('') +
    l('M96 38a18 18 0 0 1 0 24M104 29a32 32 0 0 1 0 42', S, 5) },
  livre: { nom: 'un dictionnaire', svg:
    p('M60 22C46 10 26 10 8 15v68c18-5 38-5 52 7 14-12 34-12 52-7V15c-18-5-38-5-52 7z', E) + p('M60 26C47 16 30 15 14 18v58c16-3 33-2 46 7z', B) + p('M60 26c13-10 30-11 46-8v58c-16-3-33-2-46 7z', G) +
    `<text x="24" y="44" font-family="Arial,sans-serif" font-weight="700" font-size="20" fill="${C}">Aa</text>` + l('M24 54c8-1 18 0 26 4M24 64c8-1 18 0 26 4M70 38c8-4 18-5 26-4M70 48c8-4 18-5 26-4M70 58c8-4 18-5 26-4', O, 3) },
  quiz: { nom: 'une carte de quiz', svg:
    `<g transform="rotate(-9 50 52)">` + r(16, 14, 60, 76, O, 8) + `</g>` + `<g transform="rotate(5 66 50)">` + r(34, 8, 64, 82, B, 8) + r(34, 8, 64, 30, C, 8) + r(34, 28, 64, 12, C) +
    `<text x="66" y="33" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="27" fill="${B}">?</text>` + r(42, 47, 48, 10, G, 5) + r(42, 61, 48, 10, V, 5) + r(42, 75, 48, 10, G, 5) + l('M80 66l2.500 2.500 4-5', B, 2.4) + `</g>` },
  synthese: { nom: 'une feuille à compléter', svg:
    r(22, 4, 64, 92, B, 6) + p('M70 4h10a6 6 0 0 1 6 6v10H76a6 6 0 0 1-6-6z', O) + r(31, 16, 30, 6, C, 3) + r(31, 32, 20, 4, O, 2) + r(55, 29, 22, 9, '#FFF0BF', 2) + r(31, 48, 46, 4, O, 2) + r(31, 61, 24, 9, '#FFF0BF', 2) + r(59, 64, 18, 4, O, 2) + r(31, 80, 34, 4, O, 2) +
    `<g transform="rotate(35 88 62)">` + r(83, 26, 11, 52, S, 2) + r(91, 26, 3, 52, SO) + r(83, 22, 11, 7, C, 2) + p('M83 78h11l-5.500 13z', '#F3D9B5') + p('M86.500 86h4l-2 5z', E) + `</g>` },
  animation: { nom: 'une animation à l’écran', svg:
    r(8, 10, 104, 70, E, 8) + r(14, 16, 92, 58, '#A9E4EB', 3) + c(44, 45, 15, B) + p('M39 37l14 8-14 8z', C) + r(68, 30, 30, 5, B, 2.5) + r(68, 42, 30, 5, B, 2.5) + r(68, 54, 18, 5, B, 2.5) + c(80, 32.500, 5, S) + c(90, 44.500, 5, S) + c(74, 56.500, 5, S) +
    r(36, 86, 48, 6, O, 3) + r(54, 80, 12, 7, O) },
};
