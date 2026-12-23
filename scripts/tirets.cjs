// tirets.cjs — plus de tiret cadratin dans le texte affiché (demande du user, 23/12/2026).
//
// Un manuel de collège écrit « : », une virgule ou une parenthèse. Les textes neufs
// s'écrivent sans tiret ; cette passe rattrape ce qui vient des fiches et des
// données de 2026, dont les sources gardent le leur (du code s'en sert pour découper
// les libellés). Appelée par typographie-fr.cjs sur les nœuds de texte et les
// titres de page.
const LIEN = /^(et|mais|ou|donc|puis|parce|car|sans|avec|pas|jamais|pour|même|qui|que|dont|où|en|à|au|sinon|quand|si)\b/i;

function tirets(t) {
  if (!/[—–] | [—–]/.test(t)) return t;
  // phrase par phrase : une ponctuation forte ferme l'incise
  return t.split(/(?<=[.!?…]\s)/).map((s, n) => {
    if (n && /^\s*—\s/.test(s)) s = s.replace(/^\s*—\s*/, '');          // « Où vont mes fichiers ? — le réseau » : le ? suffit
    if ((s.match(/\s—\s/g) || []).length > 2) return s.replace(/\s+—\s+/g, ' · ');   // une liste, pas une incise
    s = s.replace(/(\S)\s+—\s+([^—.!?;:]{3,120}?)\s+—(?=\s+[a-zà-ÿ]|,)/g, '$1 ($2)');   // incise fermée
    return s.replace(/(\S?)\s*—\s*/g, (m, avant, pos) => {
      if (!/\s—|—\s/.test(m)) return m;                      // mot—mot : on ne sait pas
      const suite = s.slice(pos + m.length), debut = s.slice(0, pos + 1);
      if (!avant) return /\S/.test(debut) || !pos ? (LIEN.test(suite) ? ', ' : ' : ') : m;
      if (/[,;:]/.test(avant)) return avant + ' ';
      return avant + (LIEN.test(suite) || / : /.test(debut) ? ', ' : ' : ');
    });
  }).join('');
}
module.exports = { tirets };
