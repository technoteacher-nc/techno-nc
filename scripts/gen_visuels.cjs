// Visuels de marque : favicon, icônes d'application, image de partage.
// Les fichiers produits sont versionnés : ce script ne tourne pas en CI.
//   node scripts/gen_visuels.cjs     (sharp est installé avec astro)
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const PUB = path.join(__dirname, '..', 'public');
const ENCRE = '#16324A', NUIT = '#0F2538', SOLEIL = '#FFC83D';

// La marque : un T dont la barre est un réglet gradué. `marge` protège le dessin
// du masque rond qu'Android pose sur les icônes d'application.
const marque = (marge = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-marge} ${-marge} ${40 + 2 * marge} ${40 + 2 * marge}" width="512" height="512">` +
  `<rect x="${-marge}" y="${-marge}" width="${40 + 2 * marge}" height="${40 + 2 * marge}" rx="${marge ? 0 : 5}" fill="${SOLEIL}"/>` +
  `<path d="M8 9h24v7h-8v16h-8V16H8z" fill="${ENCRE}"/><path d="M12 9v3M16 9v4M20 9v3M24 9v4M28 9v3" stroke="${SOLEIL}" stroke-width="1.6"/></svg>`;

(async () => {
  const { OBJETS } = await import('../src/data/objets.ts');
  const objet = (nom, x, y, l) => `<svg x="${x}" y="${y}" width="${l}" height="${l * 112 / 132}" viewBox="-6 -6 132 112">${OBJETS[nom].svg}</svg>`;
  const T = (x, y, c, t) => `<text x="${x}" y="${y}" font-family="Bahnschrift" font-weight="700" font-size="${c}" fill="#fff">${t}</text>`;
  const grad = Array.from({ length: 81 }, (_, i) => `<path d="M${i * 15} 590v${i % 10 ? 15 : 30}" stroke="${NUIT}" stroke-width="${i % 10 ? 3 : 5}"/>`).join('');
  const partage = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${ENCRE}"/><rect y="590" width="1200" height="40" fill="${SOLEIL}"/>` +
    T(70, 130, 78, 'Académie Technologique') + T(72, 195, 36, 'La Technologie au collège : fiches, quiz, projets') +
    ['plan', 'robot', 'drone'].map((o, i) => `<rect x="${70 + i * 360}" y="250" width="340" height="290" rx="8" fill="#fff"/>` + objet(o, 115 + i * 360, 290, 250)).join('') + grad + '</svg>';
  fs.writeFileSync(path.join(PUB, 'favicon.svg'), marque() + '\n');
  const png = (svg, l, f) => sharp(Buffer.from(svg)).resize(l, l).png().toFile(path.join(PUB, f));
  await png(marque(), 32, 'favicon-32.png');
  await png(marque(4), 180, 'apple-touch-icon.png');
  await png(marque(5), 192, 'icon-192.png');
  await png(marque(5), 512, 'icon-512.png');
  await sharp(Buffer.from(partage)).png({ palette: true }).toFile(path.join(PUB, 'og-cover.png'));
  console.log('visuels ok');
})();
