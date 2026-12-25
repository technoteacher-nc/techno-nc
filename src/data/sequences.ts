// CE QU'UN ÉLÈVE VOIT D'UNE SÉQUENCE : une couleur, un objet, un nom qu'il comprend.
//
// Le numéro et la couleur sont ceux de la fiche papier (tools/activites-2027/rond.cjs).
// Le titre officiel (« MEI », « USAGES ») s'adresse au professeur : il reste dans
// le contenu, dans la progression et sur la fiche. Le site, lui, dit de quoi ça parle.
// Une séquence absente d'ici fait échouer la construction, comme un thème inconnu.
import { OBJETS } from './objets';
import ordre from './ordre-sequences.json';

type Vue = { nom: string; objet: keyof typeof OBJETS; photo?: string; frise: string };
const VUES: Record<string, Vue> = {
  'seq01-5eme': { nom: 'L’ordinateur', objet: 'ordinateur', photo: 'ordinateur', frise: 'ordinateur' },
  'seq01-4eme': { nom: 'L’ordinateur', objet: 'ordinateur', photo: 'ordinateur', frise: 'ordinateur' },
  'seq02-5eme': { nom: 'Les objets qu’on utilise', objet: 'stylo', photo: 'stylo', frise: 'ecrire' },
  'seq02-4eme': { nom: 'Les objets qu’on utilise', objet: 'montre', photo: 'montre', frise: 'montre' },
  'seq02-3eme': { nom: 'Comment marche un drone', objet: 'drone', photo: 'drone', frise: 'drone' },
  'seq03-5eme': { nom: 'Les réseaux', objet: 'routeur', photo: 'reseau', frise: 'reseau' },
  'seq03-4eme': { nom: 'Les réseaux', objet: 'routeur', photo: 'reseau', frise: 'reseau' },
  'seq04-5eme': { nom: 'La cybersécurité', objet: 'cadenas', photo: 'cadenas', frise: 'cyber' },
  'seq04-4eme': { nom: 'La cybersécurité', objet: 'cadenas', photo: 'cadenas', frise: 'cyber' },
  'seq05-5eme': { nom: 'Concevoir sa maison', objet: 'plan', photo: 'plan', frise: 'dessiner' },
  'seq05-4eme': { nom: 'Concevoir un support', objet: 'telephone', photo: 'telephone', frise: 'telephone' },
  'seq06-5eme': { nom: 'Programmer avec Scratch', objet: 'blocs', photo: 'code', frise: 'coder' },
  'seq06-4eme': { nom: 'Programmer un robot', objet: 'robot', photo: 'robot', frise: 'robot' },
  'seq01-3eme': { nom: 'Choisir le bon objet', objet: 'telephone', photo: 'usb', frise: 'telephone' },
  'seq03-3eme': { nom: 'Les réseaux', objet: 'routeur', photo: 'reseau', frise: 'reseau' },
  'seq04-3eme': { nom: 'Programmer un robot', objet: 'robot', photo: 'aspirateur', frise: 'robot' },
  'seq05-3eme': { nom: 'Réparer', objet: 'ampoule', photo: 'souris', frise: 'eclairer' },
  'seq06-3eme': { nom: 'L’afficheur de bruit', objet: 'afficheur', photo: 'microbit', frise: 'coder' },
  'seq07-3eme': { nom: 'Ce qui change tout', objet: 'montre', photo: 'navette', frise: 'inventions' },
};
export const NIVEAUX = [
  { id: '5eme', label: '5ème', objet: 'plan', photo: 'plan' },
  { id: '4eme', label: '4ème', objet: 'robot', photo: 'robot' },
  { id: '3eme', label: '3ème', objet: 'drone', photo: 'drone' },
];
// Un quiz ou une activité de projet n'a pas de numéro de séquence : elle prend
// l'objet du projet et le vert de la conception.
export const OBJET_PROJET: Record<string, string> = {
  'pont-a4': 'pont', 'abat-jour': 'lampe',
  '5eme': 'pont', '4eme': 'lampe',
};
// Le résumé de projets.json parle au professeur ; celui-ci parle à l'élève.
export const DEFI_PROJET: Record<string, string> = {
  'pont-a4': 'Une feuille A4, 30 cm de ruban adhésif, un vide à franchir. Trouve la forme qui porte le plus lourd.',
  'abat-jour': 'La lampe de la classe s’allume, mais personne ne sait ce qu’elle veut dire. Fabrique un abat-jour qui affiche un message lisible à 2 m.',
};
// L'activité qui porte sur un objet précis montre le sien.
const PROPRE: Record<string, string> = { 's2-a02-4eme': 'ampoule', 's2-a03-4eme': 'montre', 's5-a02-4eme': 'telephone' };

// L'ORDRE DE L'ANNÉE n'est pas toujours celui des numéros : en 3ème, la séquence 07 se fait avant
// le projet (06), à cause du brevet. Écrit par tools/activites-2027/gen-demarche-2027.cjs.
// Une séquence absente de la liste (un projet de 5ème ou de 4ème) passe après, par ordre de nom.
const ORDRE = ordre as Record<string, string[]>;
export const parOrdre = (niveau: string) => (a: string, b: string) => {
  const rang = (s: string) => { const i = (ORDRE[niveau] ?? []).indexOf(s); return i < 0 ? 99 : i; };
  return rang(a) - rang(b) || a.localeCompare(b);
};

export function vueSequence(seq: string, niveau: string) {
  if (seq === 'projets') return { numero: null, couleur: '5', nom: 'Projet de fabrication', objet: OBJET_PROJET[niveau] };
  const v = VUES[`${seq}-${niveau}`];
  if (!v) throw new Error(`sequences.ts : « ${seq}-${niveau} » n'a ni nom ni objet — l'ajouter à VUES`);
  const n = String(Number(seq.replace(/\D/g, '')));
  return { ...v, numero: n, couleur: n };
}
// La photo montre l'objet de la situation, comme la fiche papier. Jamais la réponse : la bougie
// illustre le choix d'une lampe, le ventilateur sur pied celui d'un ventilateur, et la maquette
// remplace la machine que l'élève doit choisir. Sans ligne ici, la photo est celle de la séquence.
// Les activités du mBot montrent le mBot dessiné, pas le robot de Mars de l'ouverture.
const PHOTO_PROPRE: Record<string, string> = {
  's1-a01-5eme': 'clavier', 's1-a03-5eme': 'ecran', 's1-a04-5eme': 'appel-video', 's1-a05-5eme': 'bougie', 's1-a06-5eme': 'pupitre',
  's2-a01-5eme': 'telephone', 's2-a03-5eme': 'porte-magasin', 's2-a04-5eme': 'batterie-telephone', 's2-a05-5eme': 'baladeur', 's2-a06-5eme': 'distributeur',
  's2-a07-5eme': 'gourdes', 's2-a08-5eme': 'souris-seule', 's2-a09-5eme': 'ventilateur-table',
  's3-a02-5eme': 'fibre', 's3-a03-5eme': 'telephone', 's4-a02-5eme': 'appareil-photo', 's4-a03-5eme': 'telephone',
  's5-a01-5eme': 'maquette', 's5-a04-5eme': 'terrasse', 's5-a05-5eme': 'maquette', 's5-a06-5eme': 'maquette',
  's6-a01-5eme': 'aspirateur', 's6-a03-5eme': 'aspirateur', 's6-a04-5eme': 'aspirateur',
  's1-a01-4eme': 'clavier', 's1-a03-4eme': 'tour', 's1-a04-4eme': 'micro', 's1-a05-4eme': 'citerne', 's1-a06-4eme': 'casque',
  's2-a01-4eme': 'congelateur', 's2-a02-4eme': 'ampoule', 's2-a04-4eme': 'telephone', 's2-a05-4eme': 'filament', 's2-a06-4eme': 'navire', 's2-a07-4eme': 'tour', 's2-a08-4eme': 'souris-seule',
  's3-a04-4eme': 'telephone', 's4-a01-4eme': 'clavier', 's5-a04-4eme': 'imprimante',
  's1-a01-3eme': 'cle-usb', 's1-a02-3eme': 'nettoyeur', 's1-a03-3eme': 'ilot', 's1-a04-3eme': 'ventilateur-pied',
  's2-a02-3eme': 'drone-lumieres', 's2-a04-3eme': 'drone-lumieres', 's2-a06-3eme': 'navire',
  's3-a01-3eme': 'fibre', 's3-a03-3eme': 'telephone', 's3-a04-3eme': 'bouee', 's3-a05-3eme': 'radiographie',
  's4-a05-3eme': 'webcam', 's5-a01-3eme': 'torche', 's5-a02-3eme': 'ventilateur-table', 's5-a03-3eme': 'piles', 's5-a04-3eme': 'grille-pain',
  's6-a01-3eme': 'bruit-parc', 's6-a02-3eme': 'bruit-feu', 's6-a03-3eme': 'imprimante', 's6-a06-3eme': 'imprimante',
  's7-a01-3eme': 'phonographe', 's7-a02-3eme': 'ventilateur-table',
};
export const photoActivite = (id: string, seq: string, niveau: string) => seq === 'seq06' && niveau === '4eme' ? undefined : PHOTO_PROPRE[id] ?? (vueSequence(seq, niveau) as Partial<Vue>).photo;
export const objetActivite = (id: string, seq: string, niveau: string) => PROPRE[id] ?? vueSequence(seq, niveau).objet;

// LES TITRES EN MAJUSCULES viennent des fiches de 2026. À l'écran, un titre tout
// en capitales se lit moins vite et cache les accents : on le remet en minuscules.
const GARDE: [RegExp, string][] = [
  [/nouvelle-calédonie/g, 'Nouvelle-Calédonie'], [/nouméa/g, 'Nouméa'], [/paris/g, 'Paris'], [/\bip\b/g, 'IP'], [/\bdns\b/g, 'DNS'],
  [/filius/g, 'Filius'], [/gafam/g, 'GAFAM'], [/\burl\b/g, 'URL'], [/rgpd/g, 'RGPD'], [/mbot/g, 'mBot'], [/mblock/g, 'mBlock'],
  [/scratch/g, 'Scratch'], [/des maisons/g, 'des Maisons'], [/\bnc\b/g, 'NC'], [/\bcdc\b/g, 'CDC'],
];
export function casse(t: string) {
  const lettres = t.replace(/[^\p{L}]/gu, '');
  if (lettres.replace(/\p{Lu}/gu, '').length > 1) return t;
  let r = t.toLowerCase();
  for (const [de, vers] of GARDE) r = r.replace(de, vers);
  return r.replace(/(^|\? )(?!mB)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
}
// « La page de garde — prendre en main l'ordinateur » : un titre, puis sa précision.
export function deuxTemps(t: string): [string, string] {
  const i = t.indexOf(' — ');
  if (i < 0) return [t, ''];
  const s = t.slice(i + 3);
  return [t.slice(0, i), s[0].toUpperCase() + s.slice(1)];
}
