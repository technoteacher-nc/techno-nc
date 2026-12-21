// LES QUATRE THÈMES DU PROGRAMME, ET LEUR COULEUR.
//
// La couleur d'une page d'activité dit à quel thème du programme (BO n°9 du
// 29/02/2024) elle appartient, comme le bandeau de chapitre d'un manuel : un
// élève qui passe d'une séquence à l'autre voit qu'il change de thème avant
// d'avoir lu un mot. Elle ne porte jamais seule l'information : le nom du
// thème est écrit dans le bandeau (règle du double codage, DESIGN.md).
//
// Les teintes vivent dans global.css (`[data-theme]`), calculées en OKLCH :
// le blanc passe à 7,9:1 au moins sur chaque teinte forte. Un libellé inconnu
// fait échouer la construction plutôt que de tomber dans une couleur par
// défaut qui mentirait.

export type CleTheme = 'comprendre' | 'usages' | 'numerique' | 'concevoir';

export const THEMES: Record<CleTheme, { court: string; libelle: string }> = {
  comprendre: {
    court: 'Comprendre les objets',
    libelle: 'Structure, fonctionnement, comportement : des objets et des systèmes techniques à comprendre',
  },
  usages: {
    court: 'Usages et interactions',
    libelle: 'Les objets et les systèmes techniques : leurs usages et leurs interactions à découvrir et à analyser',
  },
  numerique: {
    court: 'Le numérique et la société',
    libelle: 'Usages et impacts sociétaux du numérique',
  },
  concevoir: {
    court: 'Concevoir et fabriquer',
    libelle: 'Concevoir, créer, réaliser : des objets et des systèmes techniques à imaginer et à produire',
  },
};

export function cleTheme(libelle: string | undefined): CleTheme | null {
  if (!libelle) return null;
  const trouve = (Object.keys(THEMES) as CleTheme[]).find(k => THEMES[k].libelle === libelle);
  if (!trouve) throw new Error(`themes.ts : thème inconnu « ${libelle} » — l'ajouter à THEMES`);
  return trouve;
}

// Le thème d'une activité : demarche.json pour 2026, le frontmatter pour la
// 3ème 2027, qui vit hors des outils de 2026.
export function themeDe(demarche: any, slug: string, themeFrontmatter?: string): CleTheme | null {
  const sq = demarche.parcours.flatMap((p: any) => p.sequences)
    .find((s: any) => s.activites.some((x: any) => x.slug === slug));
  return cleTheme(sq ? sq.theme : themeFrontmatter);
}
