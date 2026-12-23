// La mémoire du site — entièrement locale.
//
// POURQUOI. Le site donnait ce qu'on venait chercher, puis oubliait qui était
// passé : aucune trace des activités ouvertes, aucun score de quiz, aucune
// reprise là où l'on s'était arrêté. Un élève n'avait aucune raison de revenir
// autrement que pour re-télécharger un PDF.
//
// CE QUE ÇA NE FAIT PAS, et c'est le point important. Le pied de page promet
// « aucun compte, aucun cookie, aucun traceur », et la promesse tient :
//
//   - `localStorage` n'est pas un cookie : il n'est JAMAIS envoyé au serveur,
//     ni à personne d'autre. Le site est un site statique — il n'a pas de
//     serveur qui pourrait le recevoir ;
//   - rien n'identifie l'élève : ni nom, ni identifiant, ni empreinte. On
//     stocke des adresses de pages et des nombres ;
//   - tout est effaçable en un clic depuis le mode d'emploi, et disparaît de
//     toute façon si l'élève vide les données de son navigateur.
//
// Un téléphone partagé entre frères et sœurs mélangera donc les deux mémoires.
// C'est assumé : l'alternative serait un compte, c'est-à-dire exactement ce
// qu'on ne veut pas.

const CLE = 'techno-nc:v1';

// Toute lecture peut échouer : navigation privée sur iOS, stockage plein,
// réglage d'entreprise. Dans ce cas le site fonctionne comme avant, sans
// mémoire — jamais avec une erreur à l'écran.
//
// rep  : les questions de quiz déjà jouées, mots : les cartes de vocabulaire,
//        { empreinte: [réussites à des jours différents, date du dernier essai] } ;
// seqs : les séquences que l'élève a cochées comme déjà vues, par niveau ;
// classe : la dernière page de classe ouverte (« 5eme »), pour l'établi de l'accueil.
function lire() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(CLE)); } catch { /* mémoire vide */ }
  const objet = k => (o && o[k] && typeof o[k] === 'object' ? o[k] : {});
  return {
    vues: objet('vues'), quiz: objet('quiz'), rep: objet('rep'), mots: objet('mots'), seqs: objet('seqs'),
    dernier: o && o.dernier ? o.dernier : null,
    classe: o && /^[543]eme$/.test(o.classe) ? o.classe : null,
  };
}

function ecrire(etat) {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* tant pis */ }
}

/** Note qu'une activité a été ouverte, et retient où reprendre.
 *
 *  Les deux enregistrements sont indépendants, et c'est voulu : la VISITE se
 *  note dès qu'on connaît le slug (elle ne sert qu'à la pastille « déjà
 *  ouverte »), mais le point de REPRISE ne s'écrit que s'il est complet.
 *  Un `dernier` sans titre produisait sur l'accueil un bouton vide — noir,
 *  cliquable, muet — et `JSON.stringify` supprimant les `undefined`, le défaut
 *  survivait ensuite à toutes les visites suivantes.
 */
export function noterVisite(slug, titre, lien) {
  if (!slug) return;
  const e = lire();
  e.vues[slug] = Date.now();
  if (titre && lien) e.dernier = { slug, titre, lien };
  const n = (slug.match(/-([543]eme)$/) || [])[1];
  if (n) e.classe = n;
  ecrire(e);
}

/** Les identifiants d'activités déjà ouvertes. */
export function activitesVues() {
  return lire().vues;
}

/** Retient le MEILLEUR score d'un quiz, jamais le dernier : rejouer et rater
 *  ne doit pas effacer une réussite. */
export function noterQuiz(id, justes, total) {
  if (!id) return;
  const e = lire();
  const ancien = e.quiz[id];
  if (!ancien || justes > ancien.justes) e.quiz[id] = { justes, total };
  ecrire(e);
}

export function scoresQuiz() {
  return lire().quiz;
}

const DEMI_JOUR = 12 * 3600 * 1000;

/** Retient si une question (`rep`) ou un mot (`mots`) a été réussi. Une erreur
 *  remet à zéro ; deux réussites dans la même demi-journée n'en font qu'une :
 *  rejouer aussitôt ne prouve pas qu'on a retenu. */
export function noterEssai(genre, cle, juste) {
  const e = lire();
  const [n, quand] = e[genre][cle] ?? [0, 0];
  const maintenant = Date.now();
  if (!juste) e[genre][cle] = [0, maintenant];
  else if (n === 0 || maintenant - quand > DEMI_JOUR) e[genre][cle] = [n + 1, maintenant];
  ecrire(e);
}

export function essais(genre) { return lire()[genre]; }

/** Les séquences cochées par l'élève ; à défaut, celles dont il a ouvert une activité. */
export function sequencesVues(niveau) {
  const e = lire();
  if (Array.isArray(e.seqs[niveau]) && e.seqs[niveau].length) return e.seqs[niveau];
  const vues = Object.keys(e.vues).filter(s => s.endsWith('-' + niveau)).map(s => (s.match(/^s(\d)-/) || [])[1]).filter(Boolean);
  return vues.length ? [...new Set(vues)] : ['1'];
}

export function noterSequences(niveau, liste) {
  const e = lire();
  e.seqs[niveau] = liste;
  ecrire(e);
}

/** La dernière activité ouverte, pour le bouton « reprendre ». */
export function dernierePage() {
  return lire().dernier;
}

/** La classe de l'élève : la dernière page de classe ou d'activité ouverte. Rien de plus n'est retenu.
 *  L'accueil la lit aussi avant l'affichage (script en tête d'index.astro) : garder la même règle. */
export const niveauConnu = () => { const e = lire(); return e.classe ?? (String(e.dernier?.slug ?? '').match(/-([543]eme)$/) || [])[1] ?? null; };

export function noterClasse(niveau) {
  const e = lire();
  e.classe = niveau;
  ecrire(e);
}

/** Efface TOUT ce que le site a écrit sur l'appareil : le suivi, mais aussi les
 *  réponses, le nom et les mots de correction laissés par les fiches en ligne
 *  de 2026. Le préfixe épargne les autres sites de la même adresse github.io. */
export function toutEffacer() {
  try {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith('techno-nc:')) localStorage.removeItem(k);
    }
    return true;
  } catch { return false; }
}

/** Y a-t-il quelque chose en mémoire ? Sert à n'afficher les blocs de reprise
 *  que lorsqu'ils ont un sens. */
export function memoireNonVide() {
  const e = lire();
  return ['vues', 'quiz', 'rep', 'mots'].some(k => Object.keys(e[k]).length > 0);
}
