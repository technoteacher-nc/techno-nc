// La recherche : sans accents, sans majuscules, au début des mots, singulier ou pluriel.
// Tous les mots tapés doivent être présents. Un titre compte plus qu'une phrase.
const VIDES = new Set('a au aux ce ces d de des du en et est l la le les ma mes mon ne on ou par pas pour qu que qui s sa se ses son sur un une'.split(' '));

export const simplifier = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/œ/g, 'oe').replace(/[^a-z0-9+]+/g, ' ').trim();

const racine = m => (m.length > 3 ? m.replace(/(aux|s|x)$/, f => (f === 'aux' ? 'a' : '')) : m);

// Nombre de lettres à changer pour passer d'un mot à l'autre ; s'arrête au-delà de max.
function ecart(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let avant = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...ligne) > max) return max + 1;
    avant = ligne;
  }
  return avant[b.length];
}

/** Rien trouvé : cherche avec les mots du site les plus proches (« ordinnateur » donne « ordinateur »). */
export function chercherProche(liste, demande) {
  const connus = new Set(liste.flatMap(x => (x.i ? x.i.t + x.i.k + x.i.d : '').split(' ')).filter(m => m.length > 3));
  const mots = simplifier(demande).split(' ').map(m => {
    if (m.length < 5 || connus.has(m)) return m;
    const max = m.length > 7 ? 2 : 1;
    return [...connus].map(c => [ecart(m, c, max), c]).filter(([n]) => n <= max).sort((a, b) => a[0] - b[0])[0]?.[1] ?? m;
  }).join(' ');
  return mots === simplifier(demande) ? null : { mots, r: chercher(liste, mots) ?? [] };
}

/** Renvoie les éléments trouvés, les meilleurs d'abord ; null si rien à chercher. */
export function chercher(liste, demande) {
  const tous = simplifier(demande).split(' ').filter(Boolean);
  const utiles = tous.filter(m => !VIDES.has(m) && m.length > 1);
  const mots = (utiles.length ? utiles : tous.filter(m => m.length > 1)).map(racine);
  if (!mots.length) return null;
  const entier = simplifier(demande);
  const res = [];
  for (const x of liste) {
    x.i ??= { t: ' ' + simplifier(x.t), k: ' ' + simplifier(x.k ?? ''), d: ' ' + simplifier(x.d ?? '') + ' ' + simplifier(x.p ?? '') };
    let note = 0;
    for (const m of mots) {
      // Un mot très court doit être entier : « mot » ne trouve pas « moteur ».
      const dans = t => (m.length > 3 ? t.includes(' ' + m) : (t + ' ').includes(` ${m} `) || (t + ' ').includes(` ${m}s `));
      const n = dans(x.i.t) ? 5 : dans(x.i.k) || dans(x.i.d) ? 2 : 0;
      if (!n) { note = 0; break; }
      note += n;
    }
    if (!note) continue;
    if (x.i.t.trim() === entier) note += 10; else if (x.i.t.startsWith(' ' + entier)) note += 3;
    res.push({ x, note });
  }
  return res.sort((a, b) => b.note - a.note).map(r => r.x);
}
