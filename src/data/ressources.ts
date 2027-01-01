// ⚠ LE LEXIQUE N'EST PLUS ÉCRIT ICI. Il vit dans src/data/lexique.json, lu
// aussi par gen_lexique.js pour produire le document imprimable. Tant que le
// fichier portait sa propre copie des termes, les deux ont divergé sans que
// rien ne le signale : 82 mots en ligne, 18 dans le PDF que les élèves
// impriment. Modifier un terme se fait donc dans le JSON.
import donneesLexique from './lexique.json';
import activites2027 from './activites-2027.json';
import vignettes from './vignettes.json';

// Les animations maison vivent dans public/animations/ : adresse avec la base du site.
const ICI = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/animations`;

// Données des ressources, partagées entre les pages qui les affichent.
//
// Elles vivaient toutes dans une seule page `/ressources` qui avait fini à
// 1052 mots et 30 liens — quatre fois plus que n'importe quelle autre page du
// site. Un élève qui cherchait une définition traversait 20 liens de
// simulateurs pour l'atteindre. D'où la séparation : une intention, une page.
//
// Le champ `activites` de chaque simulateur est ce qui permet de proposer la
// bonne animation SUR la page de l'activité concernée, au moment où l'élève en
// a besoin, plutôt que de le laisser fouiller un index.

export type Simulateur = {
  nom: string;
  source: string;
  navigateur: boolean;
  desc: string;
  url: string;
  activites?: string[];   // slugs des activités où proposer ce lien
  // Une activité refaite en 2027 garde son adresse mais change parfois de sujet :
  // quand elle est publiée en 2027, cette liste remplace la précédente.
  activites2027?: string[];
};

export type GroupeSimulateurs = {
  seq: string | null;
  titre: string;
  repere: string;
  items: Simulateur[];
};

export const syntheses = [
  {
    titre: "Les deux chaînes d'un objet", objet: 'robot', couleur: '2',
    description:
      "Comment un aspirateur robot décide, puis agit : la chaîne d'information et la chaîne d'énergie.",
    pdf: '/ressources/SYNTHESE_ChainesEnergieInformation_Cycle4.pdf',
    docx: '/ressources/SYNTHESE_ChainesEnergieInformation_Cycle4.docx',
  },
  {
    titre: "Le cycle de vie d'un objet", objet: 'telephone', couleur: '1',
    description:
      "Ce qui se passe avant le magasin et après la poubelle, et pourquoi garder un objet longtemps.",
    pdf: '/ressources/SYNTHESE_CycleDeVie_Cycle4.pdf',
    docx: '/ressources/SYNTHESE_CycleDeVie_Cycle4.docx',
  },
  {
    titre: 'Les matériaux', objet: 'plan', couleur: '5',
    description:
      'Quatre familles, les propriétés qui guident le choix, et ce que fait le sel sur les métaux.',
    pdf: '/ressources/SYNTHESE_Materiaux_Cycle4.pdf',
    docx: '/ressources/SYNTHESE_Materiaux_Cycle4.docx',
  },
  {
    titre: 'Trouver et réparer une panne', objet: 'ampoule', couleur: '2',
    description:
      "La démarche du technicien en cinq étapes, et où chercher la cause.",
    pdf: '/ressources/SYNTHESE_PannesDiagnostic_Cycle4.pdf',
    docx: '/ressources/SYNTHESE_PannesDiagnostic_Cycle4.docx',
  },
];

// ---------------------------------------------------------------------------
// LES SYNTHÈSES À TROUS, une par séquence et par niveau.
//
// Ce ne sont pas les mêmes documents que `syntheses` ci-dessus : celles-là
// traitent une NOTION du cycle 4 et se lisent, celles-ci font la trace écrite
// d'UNE séquence et se complètent, avec les mots du lexique rattachés à ses
// activités. Les deux familles cohabitent sur /ressources/syntheses.
//
// ⚠ La liste n'est PAS écrite ici : elle est produite par
// `node tools/activites-2027/gen-syntheses.cjs --site`, en même temps que les documents. Une
// synthèse ajoutée ou retirée suit toute seule — c'est le contraire de ce qui
// était arrivé au lexique, dont la copie en ligne et la copie imprimable
// avaient divergé sans que rien ne le signale.
import donneesSynthesesSeq from './syntheses-seq.json';

export type SyntheseSequence = {
  nom: string; cle: string; niveau: string; niveauLabel: string; seq: string;
  titre: string; detail: string; projet: boolean;
  mots: number; sections: number;
  pdf: string; docx: string; pdfEbep: string; docxEbep: string;
};

export const synthesesSequence: SyntheseSequence[] = donneesSynthesesSeq.syntheses;

// La synthèse qui correspond à une activité, s'il y en a une. Le slug d'une
// activité de séquence est « s3-a02-4eme », celui d'une activité de projet
// « pont-a4-a01 » : dans les deux cas, la clé de synthèse s'en déduit.
export const syntheseDe = (slug: string): SyntheseSequence | undefined => {
  const m = slug.match(/^(s\d+)-a\d+-(\w+)$/);
  const cle = m ? `${m[1]}-${m[2]}` : 'projet-' + slug.replace(/-a\d+$/, '');
  return synthesesSequence.find(s => s.cle === cle);
};

export const lexiquePdf = '/ressources/LEXIQUE_Technologie_Cycle4.pdf';
export const lexiqueDocx = '/ressources/LEXIQUE_Technologie_Cycle4.docx';

export const lexique = donneesLexique.themes.map(t => ({
  titre: t.titre,
  repere: t.repere,
  // La forme historique — [mot, définition, activités] — est conservée : c'est
  // celle que lit la page du lexique et celle que lit `motsDe`. Seule la
  // SOURCE change.
  termes: t.termes.map(x => [x.mot, x.def, x.activites] as [string, string, string[]]),
  // Les mots proches : une phrase « À ne pas confondre », dans le même ordre que `termes`.
  // Lue par la seule page du lexique, car sur une activité elle donnerait parfois la réponse.
  nuances: t.termes.map(x => (x as { nuance?: string }).nuance),
}));

// Chaque lien a été vérifié (réponse 200) au moment de la mise en ligne.
// `navigateur: true` = rien à installer : c'est l'information décisive pour un
// élève qui travaille à la maison sur le téléphone familial.
export const simulateurs: GroupeSimulateurs[] = [
  {
    seq: 'seq01', titre: "L'ordinateur", repere: 'SÉQUENCE 01',
    items: [
      { nom: "Dans un texte ou dans un tableau ?", source: 'Notre animation', navigateur: true,
        desc: "Cherche les mêmes informations dans un texte, puis dans un tableau, et compare tes temps.",
        url: `${ICI}/texte-ou-tableau.html`,
        activites: ['s1-a02-5eme', 's1-a02-4eme'] },
      { nom: "À quoi sert-il vraiment ?", source: 'Notre animation', navigateur: true,
        desc: "Sépare la fonction principale, les services en plus et les contraintes, puis trouve ce qui agit avec l'objet.",
        url: `${ICI}/a-quoi-sert-il.html`,
        activites: ['s1-a05-5eme', 's2-a01-5eme'] },
      { nom: "Le fichier perdu", source: 'Notre animation', navigateur: true,
        desc: "Retrouve un fichier dans un ordinateur en désordre, puis dans un ordinateur bien rangé, et compare le temps passé.",
        url: `${ICI}/fichier-perdu.html`,
        activites: ['s1-a01-5eme', 's1-a01-4eme'] },
      { nom: "L'unité centrale", source: 'Techno-Flash', navigateur: true,
        desc: "Ce qu'il y a dans le boîtier, pièce par pièce, avec les unités de mesure de chacune.",
        url: 'https://techno-flash.com/animations/unicenligne/unite_centrale.html',
        // Rattachée à S1-A03, où la notion se CONSTRUIT — elle était jusqu'ici
        // accrochée à S2-A07 seulement, qui ne fait que la réutiliser pour
        // comparer deux ordinateurs. S2-A07 la garde à ce titre.
        activites: ['s1-a03-5eme', 's1-a03-4eme', 's2-a07-5eme', 's2-a07-4eme'],
        activites2027: ['s1-a03-5eme', 's1-a03-4eme'] },
      { nom: "L'ordinateur à démonter", source: 'Notre animation', navigateur: true,
        desc: "Ouvre une unité centrale en 3D, retire ses pièces, puis répare les deux qui ne marchent pas.",
        url: `${ICI}/ordinateur-a-demonter.html`,
        activites: ['s1-a03-5eme', 's1-a03-4eme'] },
      { nom: 'Les périphériques', source: 'Techno-Flash', navigateur: true,
        desc: "Entrée, sortie, entrée-sortie : le sens dans lequel l'information circule.",
        url: 'https://techno-flash.com/animations/les_peripheriques/les_peripheriques.html',
        activites: ['s1-a04-5eme', 's1-a04-4eme'] },
      { nom: 'Le cahier des charges fonctionnel', source: 'Techno-Flash', navigateur: true,
        desc: 'Besoin, fonction principale, contraintes : la démarche pas à pas.',
        url: 'https://techno-flash.com/animations/cahier_des_charges/cahier_des_charges_fonctionnel.html',
        activites: ['s1-a06-5eme', 's1-a06-4eme'] },
    ],
  },
  {
    seq: 'seq02', titre: 'Usages des objets techniques', repere: 'SÉQUENCE 02',
    items: [
      { nom: "Les trois flux d'un lave-linge", source: 'Notre animation', navigateur: true,
        desc: "Classe la matière, l'énergie et l'information, coupe un flux et regarde ce qui s'arrête.",
        url: `${ICI}/les-trois-flux.html`,
        activites: ['s1-a05-4eme', 's2-a01-4eme'] },
      { nom: "La montre connectée à démonter", source: 'Notre animation', navigateur: true,
        desc: "Ouvre une montre en 3D, pièce par pièce, puis répare les deux qui marchent mal.",
        url: `${ICI}/montre-a-demonter.html`,
        activites: ['s2-a03-4eme'] },
      { nom: "Il s'allume tout seul", source: 'Notre animation', navigateur: true,
        desc: "Suis l'information du capteur à la lampe, puis cherche l'élément en panne.",
        url: `${ICI}/il-agit-tout-seul.html`,
        activites: ['s2-a03-5eme'] },
      { nom: "Garder ou changer ?", source: 'Notre animation', navigateur: true,
        desc: "Suis la vie d'un tee-shirt, puis compare le CO₂ d'un objet gardé et d'un objet neuf.",
        url: `${ICI}/la-vie-d-un-objet.html`,
        activites: ['s2-a04-4eme'] },
      { nom: "Le smartphone à démonter", source: 'Notre animation', navigateur: true,
        desc: "Sépare les pièces d'un smartphone en 3D, sans danger, puis trouve deux pannes.",
        url: `${ICI}/smartphone-a-demonter.html`,
        activites: ['s2-a04-5eme', 's2-a04-4eme'] },
      { nom: "Et si le client change ?", source: 'Notre animation', navigateur: true,
        desc: "Quatre clients, quatre sacs à dos : compare chaque sac à chaque besoin.",
        url: `${ICI}/si-le-client-change.html`,
        activites: ['s2-a07-5eme'] },
      { nom: "Une idée, un test", source: 'Notre animation', navigateur: true,
        desc: "Une enceinte reste muette : vérifie une idée à la fois et prouve la panne.",
        url: `${ICI}/une-idee-un-test.html`,
        activites: ['s2-a08-5eme', 's2-a08-4eme'] },
      { nom: "La souris à démonter", source: 'Notre animation', navigateur: true,
        desc: "Ouvre une souris en 3D avant d'ouvrir la vraie, puis trouve deux pannes.",
        url: `${ICI}/souris-a-demonter.html`,
        activites: ['s2-a08-5eme', 's2-a08-4eme'] },
      { nom: "Le drone à démonter", source: 'Notre animation', navigateur: true,
        desc: "Démonte un drone en 3D, suis ses fils, puis trouve deux pannes.",
        url: `${ICI}/drone-a-demonter.html`,
        activites: ['s2-a01-3eme'] },
      { nom: "La trottinette électrique à démonter", source: 'Notre animation', navigateur: true,
        desc: "Démonte une trottinette électrique en 3D et trouve pourquoi deux autres ne roulent pas.",
        url: `${ICI}/trottinette-a-demonter.html`,
        activites: ['s2-a02-3eme'] },
      { nom: "Le petit moteur électrique à démonter", source: 'Notre animation', navigateur: true,
        desc: "Regarde à travers un moteur qui tourne, démonte-le, puis trouve deux pannes.",
        url: `${ICI}/moteur-a-demonter.html`,
        activites: ['s2-a01-3eme', 's5-a02-3eme'] },
      { nom: "Le portail automatique à démonter", source: 'Notre animation', navigateur: true,
        desc: "Passe le badge, suis l'ordre et l'énergie jusqu'au portail, puis trouve deux pannes.",
        url: `${ICI}/portail-a-demonter.html`,
        activites: ['s2-a05-3eme', 's2-a02-4eme'] },
      { nom: "Les deux chaînes d'un sèche-mains", source: 'Notre animation', navigateur: true,
        desc: "Branche l'ordre au bon endroit : l'information commande l'énergie.",
        url: `${ICI}/les-deux-chaines.html`,
        activites: ['s2-a03-3eme', 's2-a05-3eme', 's2-a06-3eme'] },
      { nom: "Oui, non ou combien ?", source: 'Notre animation', navigateur: true,
        desc: "Compare un capteur logique et un capteur analogique, puis règle un seuil.",
        url: `${ICI}/oui-non-ou-combien.html`,
        activites: ['s2-a04-3eme'] },
      { nom: "Le bouton trop petit", source: 'Notre animation', navigateur: true,
        desc: "Teste deux écrans, mesure tes temps et tes erreurs, puis construis un écran plus facile à utiliser.",
        url: `${ICI}/bouton-trop-petit.html`,
        activites: ['s2-a06-5eme', 's2-a06-4eme'] },
      { nom: "Où est la panne ?", source: 'Notre animation', navigateur: true,
        desc: "Teste une lampe et une guirlande au multimètre, trouve la pièce en panne et prouve-le.",
        url: `${ICI}/ou-est-la-panne.html`,
        activites: ['s2-a09-5eme', 's5-a01-3eme', 's5-a02-3eme', 's5-a04-3eme'] },
      { nom: "Le mini-ventilateur à démonter", source: 'Notre animation', navigateur: true,
        desc: "Un ventilateur en 3D : tourne-le, démonte-le, puis répare les deux qui ne marchent pas.",
        url: `${ICI}/ventilateur-a-demonter.html`,
        activites: ['s2-a09-5eme'] },
      { nom: "Dans le réservoir", source: 'Notre animation', navigateur: true,
        desc: "Fais marcher une chasse d'eau, abîme une pièce, puis trouve la panne.",
        url: `${ICI}/dans-le-reservoir.html`,
        activites: ['s2-a02-5eme', 's2-a09-5eme'] },
      { nom: "Le stylo quatre couleurs à démonter", source: 'Notre animation', navigateur: true,
        desc: "Sors une mine et regarde ce qui se passe à l'intérieur, puis trouve deux pannes.",
        url: `${ICI}/stylo-a-demonter.html`,
        activites: ['s2-a02-5eme', 's2-a09-5eme'] },
      { nom: 'La chaîne d’énergie à monter', source: 'Notre animation', navigateur: true,
        desc: 'Alimenter, distribuer, convertir, transmettre : place chaque constituant d’un ventilateur, d’un vélo électrique ou d’un portail.',
        url: `${ICI}/chaine-energie.html`,
        activites: ['s6-a01-4eme', 's2-a01-3eme', 's2-a02-3eme'] },
      { nom: 'Evolutech', source: 'Techno-Flash', navigateur: true,
        desc: "L'évolution des objets techniques dans le temps : même besoin, solutions successives.",
        url: 'https://techno-flash.com/animations/Evoulutech-dgka75bx/Evolutech.html',
        activites: ['s2-a05-5eme', 's2-a05-4eme'] },
      { nom: "La chaîne d'information", source: 'Techno-Flash', navigateur: true,
        desc: 'Acquérir, traiter, communiquer : la chaîne des systèmes automatisés.',
        url: 'https://techno-flash.com/animations/chaine_information/chaine_information.html',
        activites: ['s2-a02-4eme', 's2-a03-4eme'] },
    ],
  },
  {
    seq: 'seq03', titre: 'Réseaux et données', repere: 'SÉQUENCE 03',
    items: [
      { nom: "Système, navigateur, moteur", source: 'Notre animation', navigateur: true,
        desc: "Retire une couche de logiciels, classe-les, puis trouve ce qui ne marche pas.",
        url: `${ICI}/systeme-navigateur-moteur.html`,
        activites: ['s3-a03-5eme'] },
      { nom: "La route des messages", source: 'Notre animation', navigateur: true,
        desc: "Suis un message de routeur en routeur, provoque une panne et corrige les tables.",
        url: `${ICI}/la-route-des-messages.html`,
        activites: ['s3-a02-3eme', 's3-a05-3eme'] },
      { nom: 'Le paquet qui voyage', source: 'Notre animation', navigateur: true,
        desc: 'De Nouméa à Paris : coupe un câble sous-marin et regarde par où passent les paquets.',
        url: `${ICI}/paquet-qui-voyage.html`,
        activites: ['s3-a02-5eme', 's3-a01-3eme'] },
      { nom: 'Le réseau du collège', source: 'Techno-Flash', navigateur: true,
        desc: "L'animation reprend exactement le schéma de la fiche : poste, switch, serveur.",
        url: 'https://techno-flash.com/animations/reseau_college/reseau_college.html',
        activites: ['s3-a01-5eme'] },
      { nom: 'Fonctionnement des réseaux', source: 'Techno-Flash', navigateur: true,
        desc: 'Adresse IP, paquets, routage : le voyage du message pas à pas.',
        url: 'https://techno-flash.com/animations/FRju49qz/Fonctionnement_reseaux.html',
        activites: ['s3-a01-4eme', 's3-a02-5eme', 's3-a03-4eme'] },
      { nom: 'Filius', source: 'Logiciel libre', navigateur: false,
        desc: 'Le simulateur de réseau utilisé en classe. Gratuit, à installer.',
        url: 'https://www.lernsoftware-filius.de/',
        activites: ['s3-a02-4eme', 's3-a03-4eme', 's3-a04-5eme', 's3-a04-3eme'] },
    ],
  },
  {
    seq: 'seq04', titre: 'Sécurité et citoyenneté numérique', repere: 'SÉQUENCE 04',
    items: [
      { nom: "Ce que l'appli sait de toi", source: 'Notre animation', navigateur: true,
        desc: "Lis une adresse web, trie les accès demandés et trouve d'où vient une publicité.",
        url: `${ICI}/ce-que-l-appli-sait.html`,
        activites: ['s3-a04-4eme'] },
      { nom: "Le message chiffré", source: 'Notre animation', navigateur: true,
        desc: "Chiffre un mot, casse une clé trop simple, repère un message modifié.",
        url: `${ICI}/le-message-chiffre.html`,
        activites: ['s3-a03-3eme', 's3-a05-3eme'] },
      { nom: 'Message piégé ou non ?', source: 'Notre animation', navigateur: true,
        desc: 'Six messages inventés : décide, puis touche les indices qui trahissent le piège.',
        url: `${ICI}/message-piege.html`,
        activites: ['s4-a01-4eme', 's4-a01-5eme'] },
      { nom: 'Cybertech', source: 'Techno-Flash', navigateur: true,
        desc: 'Mots de passe, hameçonnage, traces : le jeu-parcours de la cybersécurité.',
        url: 'https://techno-flash.com/animations/Cybertech-45ejsu78f/cybertech.html',
        activites: ['s4-a01-4eme', 's4-a01-5eme', 's4-a02-4eme'] },
      { nom: 'Internet Sans Crainte', source: 'Programme national', navigateur: true,
        desc: 'Cyberharcèlement, données personnelles : ressources pour les 11-15 ans.',
        url: 'https://www.internetsanscrainte.fr/',
        activites: ['s4-a02-5eme', 's4-a03-5eme'] },
      { nom: 'Cybermalveillance.gouv.fr', source: 'Service public', navigateur: true,
        desc: "Que faire en cas de piratage ou d'arnaque : la référence officielle.",
        url: 'https://www.cybermalveillance.gouv.fr/',
        activites: ['s4-a01-4eme'] },
      { nom: 'Pix', source: 'Service public', navigateur: true,
        desc: 'Teste et certifie tes compétences numériques (utilisé au collège et au lycée).',
        url: 'https://pix.fr/' },
    ],
  },
  {
    seq: 'seq05', titre: 'Concevoir, représenter, modéliser', repere: 'SÉQUENCE 05',
    items: [
      { nom: "Le même essai pour tous", source: 'Notre animation', navigateur: true,
        desc: "Teste deux sacs en papier et trouve comment les comparer sans te tromper.",
        url: `${ICI}/le-meme-essai.html`,
        activites: ['s5-a05-4eme'] },
      { nom: "Ajouter ou enlever de la matière", source: 'Notre animation', navigateur: true,
        desc: "Fabrique la même pièce de deux façons, compare les chutes et les temps.",
        url: `${ICI}/ajouter-ou-enlever.html`,
        activites: ['s5-a06-5eme'] },
      { nom: "L'imprimante 3D à démonter", source: 'Notre animation', navigateur: true,
        desc: "Regarde travailler une imprimante 3D sans danger, démonte-la, puis trouve deux pannes.",
        url: `${ICI}/imprimante-a-demonter.html`,
        activites: ['s5-a06-5eme'] },
      { nom: "Tirer, pousser, plier, tordre, couper", source: 'Notre animation', navigateur: true,
        desc: "Traction, compression, flexion, torsion, cisaillement : déforme une barre de mousse et regarde ce que devient la matière.",
        url: `${ICI}/cinq-efforts.html`,
        activites: ['s6-a07-3eme', 'pont-a4-a05', 'pont-a4-a06'] },
      { nom: "Le pont en papier", source: 'Notre animation', navigateur: true,
        desc: "Après ton essai en classe : plie une feuille A4, charge-la et regarde pourquoi elle cède.",
        url: `${ICI}/pont-en-papier.html`,
        activites: ['pont-a4-a05', 'pont-a4-a06'] },
      { nom: "Combien d'essais faut-il ?", source: 'Notre animation', navigateur: true,
        desc: "Dix essais ou mille : regarde le hasard s'effacer, puis compare deux objets.",
        url: `${ICI}/combien-d-essais.html`,
        activites: ['s1-a01-3eme'] },
      { nom: "Facile à réparer ?", source: 'Notre animation', navigateur: true,
        desc: "Ouvre deux lampes torches, compare les outils et le temps, puis calcule un indice.",
        url: `${ICI}/facile-a-reparer.html`,
        activites: ['s1-a02-3eme'] },
      { nom: "Éliminer, comparer, justifier", source: 'Notre animation', navigateur: true,
        desc: "Choisis une gourde en trois temps : exigences, critères, arguments.",
        url: `${ICI}/choisir-un-objet.html`,
        activites: ['s1-a04-3eme', 's6-a03-3eme', 's2-a07-4eme'] },
      { nom: "Le planning du projet", source: 'Notre animation', navigateur: true,
        desc: "Place six tâches dans le bon ordre, puis regarde ce que provoque un retard.",
        url: `${ICI}/le-planning-du-projet.html`,
        activites: ['s6-a01-3eme', 's5-a05-5eme'] },
      { nom: "Une invention, des effets", source: 'Notre animation', navigateur: true,
        desc: "Remets quatre objets dans l'ordre du temps, puis distingue découverte, innovation et effet.",
        url: `${ICI}/une-invention-des-effets.html`,
        activites: ['s7-a01-3eme'] },
      { nom: 'Choisir avec des critères', source: 'Notre animation', navigateur: true,
        desc: 'Change les coefficients et regarde si le meilleur choix change.',
        url: `${ICI}/choisir-avec-des-criteres.html`,
        activites: ['s1-a03-3eme'],
        activites2027: ['s5-a02-4eme', 's1-a03-3eme'] },
      { nom: "Lire un pied à coulisse", source: 'Notre animation', navigateur: true,
        desc: "Lis des mesures au dixième de millimètre, avec une loupe et une aide si tu bloques.",
        url: `${ICI}/pied-a-coulisse.html`,
        activites: ['s5-a03-3eme', 's6-a06-3eme'] },
      { nom: 'La règle qui plie', source: 'Notre animation', navigateur: true,
        desc: 'Matériau, épaisseur, portée, masse : prédis la flèche, puis vérifie.',
        url: `${ICI}/regle-qui-plie.html`,
        activites: ['s6-a07-3eme'],
        activites2027: ['s5-a04-5eme', 's5-a06-4eme', 's6-a07-3eme'] },
      { nom: 'Le cahier des charges fonctionnel', source: 'Techno-Flash', navigateur: true,
        desc: 'Besoin, fonctions, contraintes : exactement la démarche de la fiche.',
        url: 'https://techno-flash.com/animations/cahier_des_charges/cahier_des_charges_fonctionnel.html',
        activites: ['s5-a01-4eme', 's5-a01-5eme'] },
      { nom: 'Le dessin technique', source: 'Techno-Flash', navigateur: true,
        desc: 'Échelles, vues, codes de représentation.',
        url: 'https://techno-flash.com/animations/dessin_technique/dessin_technique.html',
        activites: ['s5-a02-4eme', 's5-a02-5eme'] },
      { nom: 'Sweet Home 3D', source: 'Logiciel libre', navigateur: false,
        desc: 'La maquette numérique de la maison. Gratuit, version en ligne possible.',
        url: 'https://www.sweethome3d.com/fr/',
        activites: ['s5-a03-5eme', 's5-a04-5eme'],
        activites2027: ['s5-a03-5eme'] },
      { nom: 'Tinkercad', source: 'Autodesk', navigateur: true,
        desc: 'Modélisation 3D directement dans le navigateur (compte gratuit).',
        url: 'https://www.tinkercad.com/',
        activites: ['s5-a03-4eme', 's6-a06-3eme'] },
      { nom: 'SketchUp', source: 'Trimble', navigateur: true,
        desc: 'La modélisation 3D utilisée en 4ème, version web gratuite.',
        url: 'https://www.sketchup.com/fr',
        activites: ['s5-a03-4eme', 's5-a04-4eme'] },
    ],
  },
  {
    seq: 'seq06', titre: 'Programmer et piloter', repere: 'SÉQUENCE 06',
    items: [
      { nom: "Trois jours sans soleil", source: 'Notre animation', navigateur: true,
        desc: "Choisis un panneau et une batterie pour qu'une station météo tienne toute la semaine.",
        url: `${ICI}/trois-jours-sans-soleil.html`,
        activites: ['s6-a05-4eme'] },
      { nom: "Trier, puis calculer", source: 'Notre animation', navigateur: true,
        desc: "Range des mesures, choisis les bonnes lignes et écris une formule de tableur.",
        url: `${ICI}/trier-et-calculer.html`,
        activites: ['s6-a06-4eme'] },
      { nom: "Mesurer, décider, agir", source: 'Notre animation', navigateur: true,
        desc: "Complète le programme d'une barrière de parking et trouve le bon seuil.",
        url: `${ICI}/mesurer-decider-agir.html`,
        activites: ['s4-a06-3eme'] },
      { nom: "Entraîner un trieur de feuilles", source: 'Notre animation', navigateur: true,
        desc: "Montre des exemples à un programme et cherche d'où viennent ses erreurs.",
        url: `${ICI}/entrainer-un-trieur.html`,
        activites: ['s4-a05-3eme', 's4-a06-3eme', 's7-a03-3eme'] },
      { nom: "Une demande précise à une IA", source: 'Notre animation', navigateur: true,
        desc: "Ajoute un rôle, une tâche, un contexte et un format, puis choisis ce qu'il faut vérifier.",
        url: `${ICI}/la-demande-precise.html`,
        activites: ['s7-a02-3eme'] },
      { nom: 'Le programme pas à pas', source: 'Notre animation', navigateur: true,
        desc: 'Écris les ordres d’un robot, prédis son arrivée, puis exécute instruction par instruction.',
        url: `${ICI}/programme-pas-a-pas.html`,
        activites: ['s6-a01-5eme', 's6-a02-5eme'] },
      { nom: "L'afficheur de bruit", source: 'Notre animation', navigateur: true,
        desc: "Règle deux seuils, lis le programme et empêche le dessin de sauter.",
        url: `${ICI}/afficheur-de-bruit.html`,
        activites: ['s6-a02-3eme', 's6-a05-3eme'] },
      { nom: "Combien de temps tient la batterie ?", source: 'Notre animation', navigateur: true,
        desc: "Change la capacité, l'usure et la consommation : à quelle heure l'appareil s'éteint-il ?",
        url: `${ICI}/combien-de-temps.html`,
        activites: ['s2-a04-5eme', 's6-a04-3eme', 's6-a08-3eme'] },
      { nom: 'MakeCode (micro:bit)', source: 'Microsoft', navigateur: true,
        desc: 'Programmer en blocs et voir le même programme en Python, avec un simulateur.',
        url: 'https://makecode.microbit.org/',
        activites: ['s4-a01-3eme', 's4-a02-3eme', 's4-a03-3eme', 's4-a04-3eme', 's6-a05-3eme'] },
      { nom: 'Teachable Machine', source: 'Google', navigateur: true,
        desc: 'Entraîner un petit modèle qui reconnaît des images, et découvrir ses erreurs.',
        url: 'https://teachablemachine.withgoogle.com/',
        activites: ['s4-a05-3eme'] },
      { nom: "Chaîne d'énergie · Chaîne d'information", source: 'Techno-Flash', navigateur: true,
        desc: 'Les deux chaînes en animation, à revoir avant la synthèse.',
        url: 'https://techno-flash.com/animations/chaine_information/chaine_information.html',
        activites: ['s6-a01-4eme'] },
      { nom: 'Capteurs, actionneurs, interface', source: 'Techno-Flash', navigateur: true,
        desc: 'Qui capte, qui décide, qui agit : à voir avant de programmer le mBot.',
        url: 'https://techno-flash.com/animations/CAIkf46es/capteurs_actionneurs_interface.html',
        activites: ['s6-a01-4eme', 's6-a03-4eme'] },
      { nom: 'Scratch', source: 'MIT', navigateur: true,
        desc: 'La programmation par blocs, directement en ligne.',
        url: 'https://scratch.mit.edu/',
        activites: ['s6-a01-5eme', 's6-a02-5eme', 's6-a03-5eme', 's6-a04-5eme'] },
      { nom: 'mBlock', source: 'Makeblock', navigateur: true,
        desc: 'Programmer le robot mBot par blocs, version en ligne.',
        url: 'https://ide.mblock.cc/',
        activites: ['s6-a02-4eme', 's6-a03-4eme', 's6-a04-4eme'] },
    ],
  },
  {
    seq: null, titre: 'Matériaux, énergie, cycle de vie', repere: 'POUR LES SYNTHÈSES',
    items: [
      { nom: 'Les familles de matériaux', source: 'Techno-Flash', navigateur: true,
        desc: 'Métalliques, organiques, minéraux, composites. À croiser avec la synthèse.',
        url: 'https://techno-flash.com/animations/familles_materiaux2/familles_materiaux.html',
        activites2027: ['s5-a04-5eme'] },
      { nom: 'La résistance des matériaux', source: 'Techno-Flash', navigateur: true,
        desc: 'Flexion, traction, compression : pourquoi une feuille pliée devient rigide.',
        url: 'https://techno-flash.com/animations/resistance_materiaux/resistance_materiaux.html',
        activites2027: ['s5-a04-5eme', 's5-a06-4eme'] },
    ],
  },
];

// Les animations qui existent en 3D ont une vignette (tools/objets-3d/vignettes.cjs, dépôt local).
// `url3d` : la version avancée, quand la page ouverte d'abord est la version légère.
const SANS_LEGERE: Record<string, string> = { 'pont-en-papier': '', 'cinq-efforts': '', 'ajouter-ou-enlever': 'trois-machines' };
export const en3D = (s: Simulateur) => {
  const page = s.url.startsWith(ICI) ? s.url.slice(ICI.length + 1).replace('.html', '') : '';
  if (!vignettes.includes(page)) return null;
  const avance = SANS_LEGERE[page] ?? `${page}-avance`;
  return { image: `${ICI}/vignettes/${page}.webp`, url3d: avance && `${ICI}/${avance}.html` };
};

// Vues éclatées (tools/objets-3d/eclater.cjs, dépôt local) : les pièces y portent leur nom et les deux chaînes sont
// remplies. Elles donnent des réponses de fiches : elles restent sur la page Animations, jamais sur une page d'activité.
export const vuesEclatees = simulateurs.flatMap(g => g.items).flatMap(s => {
  const objet = s.url.startsWith(ICI) ? s.url.slice(ICI.length + 1).replace('-a-demonter.html', '') : '';
  const page = `${objet}-vue-eclatee`;
  return vignettes.includes(page) ? [{ objet: s, url: `${ICI}/${page}.html`, image: `${ICI}/vignettes/${page}.webp` }] : [];
});

/** Les simulateurs à proposer sur la page d'une activité donnée. */
export const simulateursDe = (slug: string): Simulateur[] =>
  simulateurs.flatMap(g => g.items).filter(s =>
    (slug in activites2027 ? s.activites2027 ?? s.activites : s.activites)?.includes(slug));

// L'ancre de chaque mot sur la page du lexique, rangée comme `lexique`. Un mot présent dans
// deux thèmes (« protocole ») reçoit un numéro la seconde fois.
export function ancresLexique(): string[][] {
  const vues = new Map<string, number>();
  return lexique.map(s => s.termes.map(([mot]) => {
    const a = 'mot-' + mot.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const n = (vues.get(a) ?? 0) + 1;
    vues.set(a, n);
    return n > 1 ? `${a}-${n}` : a;
  }));
}

export const nbSimulateurs = simulateurs.reduce((n, g) => n + g.items.length, 0);
export const nbTermes = lexique.reduce((n, s) => n + s.termes.length, 0);

// Les mots du lexique employés dans une activité donnée. Le troisième élément
// d'un terme liste les activités où il est réellement mobilisé : c'est ce qui
// permet d'afficher le vocabulaire utile SUR la fiche, plutôt que de renvoyer
// l'élève à une liste de 18 définitions dont 2 le concernent.
export const motsDe = (slug: string) =>
  lexique.flatMap(s =>
    s.termes
      .filter(t => (t[2] as string[] | undefined)?.includes(slug))
      .map(t => ({ mot: t[0] as string, def: t[1] as string, theme: s.repere })));

// Les niveaux où une ressource est proposée, d'après ses activités en vigueur.
// Les numéros de séquence ne se correspondent plus d'un niveau à l'autre : la
// page des animations se trie donc par niveau, pas par séquence.
// Les séances d'un projet (pont-a4-a05) ne portent pas le niveau dans leur nom : tous les projets sont en 3ème.
export const niveauxDe = (s: Simulateur) => ['5eme', '4eme', '3eme'].filter(n =>
  [...new Set([...(s.activites ?? []), ...(s.activites2027 ?? [])])].some(slug => (slug.endsWith(n) || (n === '3eme' && !slug.endsWith('eme')))
    && (slug in activites2027 ? s.activites2027 ?? s.activites : s.activites)?.includes(slug)));
