// Les citations du site.
//
// POURQUOI ELLES EXISTENT. Les fiches en portent une depuis le début, en bas de
// page, et c'est ce que le user en retient : une phrase courte qui dit pourquoi
// on a fait tout ça. Elles étaient jusqu'ici invisibles sur le site — la fiche
// papier et la page « remplir en ligne » les montraient, la page d'activité non.
// Ce fichier les étend à toutes les pages de repère : chaque endroit du site où
// un élève arrive a maintenant une phrase qui lui dit ce qu'il vient y chercher.
//
// DEUX RÈGLES DE RÉDACTION, à tenir pour toute citation ajoutée ici :
//
//  1. **Aucune attribution inventée.** Les pages de repère portent des maximes de
//     la maison, sans auteur. Les pages d'activité portent une phrase historique
//     par séquence (ci-dessous, en fin de fichier) : auteur, œuvre et année,
//     toujours, et chacune relue dans le texte d'origine ou dans une référence
//     qui le cite (24/12/2026). Une traduction se signale. Non retrouvées, donc
//     absentes : Aristote, Vitruve. Fausses, donc interdites : les classiques
//     d'internet attribués à Einstein, Edison, Ford ou Galilée.
//  2. **Une phrase, concrète, qui tient sur deux lignes.** Elle doit parler d'un
//     geste que l'élève a fait ou va faire — mesurer, se tromper, refermer sa
//     fiche —, pas d'une abstraction sur « le savoir ». Les citations des fiches
//     donnent le ton : « L'ingénieur n'a pas d'avis : il a des mesures. »

export type Citation = { texte: string; auteur?: string; source?: string };

/** La citation principale : celle de l'accueil. Elle vise la fierté plutôt que
 *  la performance — un élève de 5ème doit se reconnaître dans le métier avant
 *  de se demander s'il est bon dans la matière. */
export const citationPrincipale: Citation = {
  texte: "Tout ce qui t'entoure a été imaginé par quelqu'un. Un jour, ce sera toi.",
};

/** Une citation par page de repère, indexée par la clé passée au composant. */
export const citations: Record<string, Citation> = {
  accueil: citationPrincipale,

  '5eme': {
    texte: "Une séquence, ce n'est pas six fiches : c'est une seule question qu'on creuse six fois.",
  },
  '4eme': {
    texte: "Comprendre un objet, c'est pouvoir le réparer, l'améliorer, ou décider de ne pas l'acheter.",
  },

  // La première version — « on le charge jusqu'à ce qu'il cède » — ne décrivait
  // que le pont A4 : on ne charge pas un abat-jour jusqu'à la
  // rupture. Celle-ci vaut pour tous, et dit ce qu'un projet apporte
  // de plus qu'une séquence : la fabrication fait apparaître ce que le dessin
  // laissait passer.
  projets: {
    texte: "Concevoir, c'est facile. Fabriquer, c'est là qu'on découvre ce qu'on avait oublié.",
  },
  // Une par projet : c'est la page où l'élève arrive en scannant le QR de sa
  // fiche, et chaque projet a sa propre leçon.
  'pont-a4': {
    texte: "À quantité de matière égale, ce n'est pas la feuille qui porte : c'est la forme qu'on lui a donnée.",
  },
  'abat-jour': {
    texte: "Quand deux exigences se contredisent, on ne choisit pas un camp : on cherche l'endroit où l'on perd le moins des deux côtés.",
  },

  ressources: {
    texte: "Ce que tu ne sais pas encore n'est pas un mur : c'est une page que tu n'as pas encore ouverte.",
  },
  lexique: {
    texte: "Mettre le mot juste sur une chose, c'est déjà la moitié du travail de l'ingénieur.",
  },
  syntheses: {
    texte: "Réviser, ce n'est pas relire : c'est refermer la fiche et regarder ce qui reste.",
  },
  animations: {
    texte: "Ce qu'on manipule, on s'en souvient. Ce qu'on regarde passer, on l'oublie.",
  },

  reviser: {
    texte: "Se tromper ici ne coûte rien. C'est exactement pour cela qu'il faut se tromper ici.",
  },

  'mode-demploi': {
    texte: "Un outil qu'on ne sait pas utiliser n'est pas un outil : c'est un objet posé là.",
  },

  demarche: {
    texte: "Savoir où l'on va ne dispense pas de marcher, mais évite de tourner en rond.",
  },
};

// LES PHRASES HISTORIQUES, une par séquence : inventeurs, scientifiques, ingénieurs,
// et deux auteurs qui parlent de méthode. Elles ne donnent la réponse d'aucune fiche.
const LOVELACE: Citation = { texte: "[La machine] peut faire tout ce que nous savons lui ordonner de faire.", auteur: 'Ada Lovelace, mathématicienne', source: 'notes sur la machine de Babbage, 1843. Traduit de l’anglais.' };
const JOBS: Citation = { texte: "Le design, c'est la façon dont ça marche.", auteur: 'Steve Jobs, cofondateur d’Apple', source: 'The New York Times, 2003. Traduit de l’anglais.' };
const WEB: Citation = { texte: "C'est pour tout le monde.", auteur: 'Tim Berners-Lee, inventeur du Web', source: 'message envoyé en direct aux Jeux de Londres, 2012. Traduit de l’anglais.' };
const KERCKHOFFS: Citation = { texte: "[Il faut que le système] puisse sans inconvénient tomber entre les mains de l'ennemi.", auteur: 'Auguste Kerckhoffs, cryptologue', source: 'La Cryptographie militaire, 1883.' };
const EIFFEL: Citation = { texte: "Parce que nous sommes des ingénieurs, croit-on donc que la beauté ne nous préoccupe pas dans nos constructions ?", auteur: 'Gustave Eiffel, ingénieur', source: 'réponse aux artistes opposés à sa tour, Le Temps, 1887.' };

const parSequence: Record<string, Citation> = {
  'seq01-5eme': LOVELACE, 'seq01-4eme': LOVELACE,
  'seq01-3eme': { texte: "Quand on peut mesurer ce dont on parle et l'exprimer par des nombres, on en sait quelque chose.", auteur: 'William Thomson (lord Kelvin), physicien', source: 'conférence de 1883. Traduit de l’anglais.' },
  'seq02-5eme': JOBS, 'seq02-4eme': JOBS,
  'seq02-3eme': { texte: "Depuis quelques années, je suis atteint de la conviction que l'homme peut voler.", auteur: 'Wilbur Wright, pionnier de l’aviation', source: 'lettre à Octave Chanute, 1900. Traduit de l’anglais.' },
  'seq03-5eme': { texte: "Monsieur Watson, venez ici, je veux vous voir.", auteur: 'Alexander Graham Bell, inventeur', source: 'premiers mots compris au téléphone, notés dans son carnet le 10 mars 1876. Traduit de l’anglais.' },
  'seq03-4eme': WEB, 'seq03-3eme': WEB,
  'seq04-5eme': KERCKHOFFS, 'seq04-4eme': KERCKHOFFS,
  'seq04-3eme': LOVELACE,
  'seq05-5eme': EIFFEL,
  'seq05-4eme': { texte: "Vingt fois sur le métier remettez votre ouvrage.", auteur: 'Nicolas Boileau, écrivain', source: 'L’Art poétique, 1674.' },
  'seq05-3eme': { texte: "Houston, nous avons eu un problème ici.", auteur: 'Jack Swigert, astronaute', source: 'mission Apollo 13, 1970. L’équipage est revenu sain et sauf. Traduit de l’anglais.' },
  'seq06-5eme': { texte: "Diviser chacune des difficultés que j'examinerais en autant de parcelles qu'il se pourrait, et qu'il serait requis pour les mieux résoudre.", auteur: 'René Descartes, philosophe et mathématicien', source: 'Discours de la méthode, 1637.' },
  'seq06-4eme': { texte: "Premier cas réel de bug trouvé.", auteur: 'Carnet du calculateur Harvard Mark II', source: '1947. L’insecte (bug, en anglais) est scotché sur la page. Traduit de l’anglais.' },
  'seq06-3eme': { texte: "Dans les champs de l'observation, le hasard ne favorise que les esprits préparés.", auteur: 'Louis Pasteur, scientifique', source: 'discours à Lille, 1854.' },
  'seq07-3eme': { texte: "Nous ne voyons pas très loin devant nous, mais nous y voyons beaucoup de choses à faire.", auteur: 'Alan Turing, mathématicien', source: 'Les ordinateurs et l’intelligence, 1950. Traduit de l’anglais.' },
  projets: EIFFEL,
};
export const citationSequence = (seq: string, niveau: string): Citation | null =>
  parSequence[`${seq}-${niveau}`] ?? parSequence[seq] ?? null;

export const citationDe = (cle: string): Citation | null => citations[cle] ?? null;
