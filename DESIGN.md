---
name: Académie Technologique
description: Le site des fiches de Technologie, dans le même style que les fiches 2027.
colors:
  encre: "#16324A"
  nuit: "#0F2538"
  soleil: "#FFC83D"
  bleu: "#0B5FA8"
  papier: "#FFFFFF"
  calque: "#EDF4F8"
  trait: "#C6D5E0"
  mine: "#48607A"
  sequence-1: "#00728A"
  sequence-2: "#B0452B"
  sequence-3: "#3F5BB5"
  sequence-4: "#7A4AA8"
  sequence-5: "#2F7D32"
  sequence-6: "#A8336B"
typography:
  display: "'Rajdhani', 'Bahnschrift', 'Segoe UI', system-ui, sans-serif"
  body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
---

# Design : Académie Technologique

Refonte du 22/12/2026. Elle remplace le « carnet de plans » (quadrillage, losanges,
Space Grotesk, libellés en police « code ») : le user a reconnu ce style dans
d'autres productions faites par IA. **Ne pas y revenir.**

Une première refonte, toute ronde et toute jaune (Fredoka, coins de 22 px, maison
enfantine), a été jugée « pour les petits » : **les élèves ont 11 à 14 ans.** On garde la
couleur et les objets, avec des titres droits et des dessins techniques.

## L'idée

La page a l'air de la fiche que l'élève tient dans la main : même couleur, même
numéro dans un carré. Un élève cherche une fiche en quelques
secondes, souvent sur un téléphone et en 3G.

## Les quatre signes

1. **Une couleur par séquence**, celle de la fiche papier (`tools/activites-2027/rond.cjs`).
   Attribut `data-couleur="1…6"` : `--th` (forte), `--th-pale`, `--th-moyen`. Le blanc y
   passe à 5:1 au moins. Les projets prennent le vert (5). La couleur ne porte jamais
   seule l'information : le numéro est écrit à côté.
2. **Un objet dessiné par séquence** (`src/data/objets.ts`, composant `Objet.astro`) :
   un objet que l'élève sait nommer, en aplats, sans contour. Jamais de forme abstraite,
   de mascotte, d'objet à visage ni de décor local gratuit. Un plan est coté, un robot montre
   ses capteurs : le dessin doit être juste techniquement. Le choix se fait dans `src/data/sequences.ts`,
   avec le nom que lit l'élève (« Programmer un robot », et non « MEI »).
3. **Le mètre ruban** : la bande jaune graduée sous la tête bleu nuit des pages. En Technologie, on mesure.
   Il ne sert qu'à la tête et au pied, pas de fond répété ailleurs.
4. **Le numéro dans un carré**, comme sur la fiche.

## Règles

- Une seule police chargée (Rajdhani, 16 Ko, titres et boutons) ; texte en police système.
- La police à chasse fixe ne sert qu'à ce qui se tape au clavier.
- Coins de 4 à 6 px. Le jaune souligne, il ne remplit pas.
- Aucune ombre, aucun dégradé, aucun trait de couleur sur le côté d'un bloc.
- Pas de majuscules espacées ; les titres de fiches en capitales passent par `casse()`.
- Pas de texte en dessous de 12,5 px, contraste de 4,5:1 (3:1 pour les gros titres).
- Le poids d'un fichier s'affiche avant de le télécharger.
- L'accueil commence par « Tu es en quelle classe ? » : trois cartes, puis « Retrouve ta
  fiche » (classe, séquence, activité). Sans JavaScript, ce formulaire reste caché.
- **L'établi** (24/12/2026, choix du user) : dès que l'appareil connaît la classe, l'accueil et la page
  de classe montrent UNE activité, quatre outils au plus, puis « Me tester ». Une seule action en jaune.
  Ne rien y ajouter : ce qui n'aide pas l'activité en cours va plus bas.
- Ce qui parle au professeur (démarche, compétences, fiche Word) est replié en bas de page.
- `src/visuels/*.svg` : l'accent des dessins de situation suit `--th`.

Icônes et image de partage : `node scripts/gen_visuels.cjs`.

## L'ouverture de séquence et la frise (23/12/2026)

Demande du user : la forme « qui fait grand » des ouvertures de chapitre d'un manuel. On
en prend l'idée, jamais les textes, les images ni la composition exacte.

- **Ouverture** (`[niveau].astro`) : grand numéro jaune, titre, vraie photo coupée en biais.
  Sans photo, l'objet dessiné prend la place.
- **Photos** : `node ../tools/gen-photos-site.cjs` les recadre depuis `tools/images-libres/`
  (registre obligatoire) et écrit `src/data/photos.json`. Moins de 95 Ko chacune, crédit sur
  la photo et dans les mentions légales.
- **Frise « Au cours du temps »** (`src/data/frises.ts`) : cinq dates vérifiées. Espacées
  régulièrement, donc jamais graduées. Une date qu'une fiche fait chercher n'y va pas.
- **Fil des activités** : les carrés numérotés sont reliés, comme sur une frise verticale.
- **Encadrés à onglet** : « Situation » et « Ton objectif ».

## Navigation (24/12/2026)

- Une page de classe montre une séquence à la fois : sur téléphone, l'élève ne fait pas défiler l'année.
- La tuile choisie porte un trait jaune en bas, comme l'onglet actif de l'en-tête.
- L'en-tête tient sur deux lignes à 360 px : « Chercher » y est réduit à la loupe, son nom reste lu à voix haute.
- Le pied de page est le plan du site, rangé par ce que l'élève veut faire.

## La 3D (31/12/2026)

Elle montre un objet, un mécanisme ou un phénomène qu'un dessin à plat explique mal. Elle ne décore pas.

- **Où** : dans une page de `public/animations/`, jamais dans une page du site. L'accueil et l'établi
  n'en portent pas. Ailleurs, le site montre une **vignette** (image fixe) qui ouvre l'animation :
  la 3D ne se charge que si l'élève appuie.
- **Poids** : 300 Ko compressés au plus pour une animation, 15 Ko pour une vignette.
- **Exception de style** : ombres, reflets et dégradés sont permis **dans l'image 3D et sa vignette**,
  jamais autour. Titres, boutons et couleurs restent ceux du site.
- **Matières** : bois, métal, plastique, verre, papier, reconnaissables au premier regard. Pas de décor.
- **Couleurs de calcul** : bleu = comprimé, rouge = tendu, violet = cisaillé. Toujours avec une
  légende écrite. Une flèche de force est bleu nuit.
- **Honnêteté** : une déformation exagérée ou un calcul simplifié se dit dans la page.
- **Deux versions** : une légère, qui marche partout, et une avancée. La page légère reste celle
  qu'on ouvre d'abord, tant que les essais au collège n'ont pas dit le contraire.
- **Accès** : la vue tourne au doigt, à la souris et avec les flèches du clavier ; tout réglage a son
  étiquette ; sans 3D, la page le dit et le reste marche.
- **Pas de marque** ni de logo sur un objet. Une forme courante peut être reprise, jamais un nom.
