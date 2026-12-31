// Le choix des questions et des mots à revoir.
//
// On retient mieux en revoyant plusieurs fois, à des jours différents, et en
// mélangeant les sujets. Une erreur revient donc tout de suite ; une réussite
// revient après 1, 3, 7 puis 21 jours. Rien ne quitte l'appareil (memoire.js).

const DELAIS = [1, 3, 7, 21];
const JOUR = 24 * 3600 * 1000;

/** Tirage sans biais (Fisher-Yates) : sort(() => Math.random() - .5) ne mélange
 *  pas uniformément. */
export function melanger(t) {
  const a = t.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Apostrophes et espaces insécables, pour les textes affichés par un script (typographie-fr.cjs ne voit que le HTML). */
export const typo = t => String(t).replace(/([A-Za-zÀ-ÿ])'/g, '$1’').replace(/ ([;:!?%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Une empreinte courte du texte : elle suit la question même si l'ordre change. */
export function empreinte(texte) {
  let h = 5381;
  for (const c of texte) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
}

function priorite(essai) {
  if (!essai) return 2;
  const [n, quand] = essai;
  if (n === 0) return 4;
  const attendu = DELAIS[Math.min(n, DELAIS.length) - 1] * JOUR;
  return Date.now() - quand >= attendu ? 2.5 : 0;
}

/** Tire `nb` éléments ({ cle, s }) : les erreurs d'abord, puis ce qui est à revoir ou
 *  nouveau, en répartissant entre les séquences. */
export function tirer(liste, essais, nb) {
  const range = melanger(liste).map(x => ({ x, p: priorite(essais[x.cle]) + Math.random() }))
    .sort((a, b) => b.p - a.p).map(y => y.x);
  const sequences = new Set(liste.map(x => x.s)).size;
  const max = Math.ceil(nb / sequences) + 1;
  const compte = {}, pris = [], reste = [];
  for (const x of range) {
    if (pris.length < nb && (compte[x.s] ?? 0) < max) { compte[x.s] = (compte[x.s] ?? 0) + 1; pris.push(x); }
    else reste.push(x);
  }
  return melanger([...pris, ...reste.slice(0, nb - pris.length)]);
}

/** Acquis : réussi à deux moments différents, sans erreur depuis. */
export const acquis = (liste, essais) => liste.filter(x => (essais[x.cle]?.[0] ?? 0) >= 2).length;
