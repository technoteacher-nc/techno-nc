// csp.cjs — pose la politique de sécurité du contenu (CSP) sur le site construit.
//
// La CSP dit au navigateur quels scripts ont le droit de s'exécuter : ceux du
// site, et les scripts écrits dans la page dont l'empreinte est connue. Tout
// autre script, injecté par erreur ou par malveillance, est refusé.
//
// GitHub Pages ne permet pas d'envoyer des en-têtes HTTP : la politique passe
// donc par une balise <meta>. Limite connue : `frame-ancestors`, qui interdit
// l'affichage du site dans le cadre d'un autre, est ignoré sous cette forme.
//
// Tourne EN DERNIER (npm run build) : l'empreinte porte sur le texte exact du
// script, la moindre retouche ultérieure le ferait refuser.
// Les blocs JSON (questions, données) ne s'exécutent pas : pas d'empreinte.
//
// Usage : node scripts/csp.cjs   (réexécutable ; DIST=… pour un autre dossier)

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIST = process.env.DIST || path.join(__dirname, '..', 'dist');
const META = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"\s*\/?>/;

/** Les empreintes des scripts écrits dans la page et réellement exécutés. */
function empreintes(html) {
  const out = new Set();
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc=/i.test(m[1])) continue;
    const type = (m[1].match(/\stype="([^"]*)"/i) || [])[1];
    if (type && !/^(module|text\/javascript)$/i.test(type)) continue;
    // Le navigateur ramène les fins de ligne à LF avant de calculer.
    const texte = m[2].replace(/\r\n?/g, '\n');
    out.add(`'sha256-${crypto.createHash('sha256').update(texte, 'utf8').digest('base64')}'`);
  }
  return [...out];
}

function politique(html) {
  return [
    "default-src 'self'",
    ["script-src 'self'", ...empreintes(html)].join(' '),
    // Les styles écrits dans les pages et les SVG restent permis : ils ne
    // peuvent pas exécuter de code.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
}

function pages(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? pages(p) : p.endsWith('.html') ? [p] : [];
  });
}

module.exports = { META, politique };

if (require.main === module) {
  const liste = pages(DIST);
  for (const f of liste) {
    const html = fs.readFileSync(f, 'utf8').replace(META, '');
    // La politique ne vaut que pour ce qui la suit : elle se pose en tête.
    const apres = html.replace(/<meta charset="utf-8"\s*\/?>/i,
      m => `${m}<meta http-equiv="Content-Security-Policy" content="${politique(html)}">`);
    if (apres === html) { console.error('csp : pas de <meta charset> dans ' + f); process.exit(1); }
    fs.writeFileSync(f, apres);
  }
  console.log(`csp : politique posée sur ${liste.length} pages`);
}
