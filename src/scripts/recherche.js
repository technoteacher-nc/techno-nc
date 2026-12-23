// La recherche : sans accents, sans majuscules, au début des mots, singulier ou pluriel.
// Tous les mots tapés doivent être présents. Un titre compte plus qu'une phrase.
const VIDES = new Set('a au aux ce ces d de des du en et est l la le les ma mes mon ne on ou par pas pour qu que qui s sa se ses son sur un une'.split(' '));

export const simplifier = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/œ/g, 'oe').replace(/[^a-z0-9+]+/g, ' ').trim();

const racine = m => (m.length > 3 ? m.replace(/(aux|s|x)$/, f => (f === 'aux' ? 'a' : '')) : m);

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
