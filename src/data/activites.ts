// LES ACTIVITÉS, telles que les pages doivent les lire.
//
// Une activité refaite au format 2027 garde son adresse (le QR imprimé doit
// rester juste) mais change de titre, de situation, de problème, d'étapes et de
// fiches. Ces champs vivent dans activites-2027.json, écrit par
// tools/activites-2027/publier.cjs, et passent ici par-dessus le contenu de 2026.
// Toute page lit getActivites(), jamais getCollection('activites').
import { getCollection } from 'astro:content';
import refaites from './activites-2027.json';
import retirees from './retirees.json';
import { casse } from './sequences';

const R = refaites as Record<string, any>;
export const estRefaite = (id: string) => id in R;

// LES ACTIVITÉS RETIRÉES DE L'ANNÉE (retirees.json, écrit par la progression) : le site ne les
// propose plus nulle part. Leur page reste à son adresse, parce que des QR codes imprimés y
// mènent ; elle le dit, et les moteurs de recherche ne la gardent pas.
export const estRetiree = (id: string) => (retirees as string[]).includes(id);

export const getActivites = async () => (await getToutes()).filter(a => !estRetiree(a.id));

export async function getToutes() {
  return (await getCollection('activites')).map(a => {
    const data = estRefaite(a.id) ? { ...a.data, ...R[a.id] } : a.data;
    return { ...a, data: { ...data, titre: casse(data.titre) } };
  });
}
