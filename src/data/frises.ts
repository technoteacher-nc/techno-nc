// AU COURS DU TEMPS : cinq dates par séquence, comme en ouverture de chapitre
// d'un manuel. Dates contrôlées le 23/12/2026 (recherche
// et Wikipédia) ; « l'un des premiers » quand les historiens en discutent. Avant d'en ajouter une,
// s'assurer qu'aucune fiche ne demande de la trouver : la page donnerait la réponse.
export const FRISES: Record<string, { titre: string; dates: [string, string][] }> = {
  ordinateur: { titre: 'De la salle entière à la poche', dates: [
    ['1946', 'L’ENIAC, un ordinateur qui remplit une salle entière'],
    ['1971', 'Intel vend le premier microprocesseur, le 4004'],
    ['1981', 'L’IBM PC s’installe sur les bureaux'],
    ['1984', 'Le Macintosh se pilote à la souris'],
    ['2007', 'L’iPhone met un ordinateur tactile dans la poche'],
  ] },
  ecrire: { titre: 'Les outils pour écrire', dates: [
    ['Antiquité', 'Le calame, un roseau taillé, marque l’argile'],
    ['1827', 'Petrache Poenaru brevette le stylo-plume à Paris'],
    ['1938', 'László Bíró brevette le stylo à bille'],
    ['1950', 'Le Bic Cristal : un stylo à bille bon marché'],
    ['1970', 'Le Bic 4 couleurs : quatre encres dans un seul corps'],
  ] },
  montre: { titre: 'La montre', dates: [
    ['1675', 'Huygens présente le ressort spiral : la montre devient précise'],
    ['1904', 'Cartier crée une montre-bracelet pour un aviateur'],
    ['1969', 'Seiko vend la première montre-bracelet à quartz'],
    ['1972', 'La Pulsar affiche l’heure en chiffres lumineux'],
    ['2015', 'L’Apple Watch mesure le rythme du cœur'],
  ] },
  drone: { titre: 'Voler sans pilote à bord', dates: [
    ['1898', 'Tesla pilote un petit bateau par radio'],
    ['1907', 'Le gyroplane Breguet, à quatre rotors, se soulève du sol'],
    ['1924', 'Étienne Oehmichen boucle un kilomètre en hélicoptère'],
    ['2010', 'L’AR.Drone de Parrot se pilote en Wi-Fi'],
    ['2021', 'Ingenuity vole dans l’atmosphère de Mars'],
  ] },
  reseau: { titre: 'Internet', dates: [
    ['1969', 'ARPANET relie quatre ordinateurs aux États-Unis'],
    ['1983', 'TCP/IP : la même langue pour toutes les machines'],
    ['1989', 'Tim Berners-Lee imagine le Web au CERN'],
    ['1997', 'Première norme du Wi-Fi'],
    ['2008', 'Le câble sous-marin Gondwana-1 relie la Nouvelle-Calédonie à l’Australie'],
  ] },
  cyber: { titre: 'Attaquer et protéger', dates: [
    ['1961', 'Au MIT, un ordinateur partagé demande un mot de passe'],
    ['1971', 'Creeper, un programme qui se recopie de machine en machine'],
    ['1988', 'Le ver Morris bloque des milliers d’ordinateurs'],
    ['2017', 'WannaCry bloque des ordinateurs dans 150 pays'],
    ['2018', 'En Europe, le RGPD protège les données personnelles'],
  ] },
  dessiner: { titre: 'Dessiner avant de construire', dates: [
    ['1795', 'La France adopte le mètre'],
    ['1799', 'Gaspard Monge publie sa méthode pour dessiner un volume à plat'],
    ['1963', 'Sketchpad : on dessine directement sur un écran'],
    ['1982', 'AutoCAD arrive sur les ordinateurs de bureau'],
    ['2000', 'SketchUp : dessiner en 3D devient facile'],
  ] },
  telephone: { titre: 'Le téléphone', dates: [
    ['1876', 'Alexander Graham Bell brevette le téléphone'],
    ['1973', 'Premier appel avec un téléphone portable, à New York'],
    ['1992', 'Premier SMS : « Merry Christmas »'],
    ['1994', 'L’IBM Simon, un téléphone avec un écran tactile'],
    ['2007', 'L’iPhone remplace les touches par un grand écran'],
  ] },
  coder: { titre: 'Programmer', dates: [
    ['1843', 'Ada Lovelace publie un programme pour une machine jamais construite'],
    ['1952', 'Grace Hopper crée l’un des premiers compilateurs'],
    ['1967', 'Logo, un langage conçu pour les enfants'],
    ['2007', 'Scratch : on assemble des blocs'],
    ['2016', 'La carte micro:bit entre dans les classes'],
  ] },
  robot: { titre: 'Les robots', dates: [
    ['Vers 1948', 'Les « tortues » de Grey Walter roulent vers la lumière'],
    ['1961', 'Unimate, premier robot d’usine, chez General Motors'],
    ['1997', 'Sojourner roule sur Mars'],
    ['2002', 'Roomba aspire la poussière tout seul'],
    ['2021', 'Perseverance explore Mars avec un hélicoptère'],
  ] },
};
