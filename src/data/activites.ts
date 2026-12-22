// LES ACTIVITÉS, telles que les pages doivent les lire.
//
// Une activité refaite au format 2027 garde son adresse (le QR imprimé doit
// rester juste) mais change de titre, de situation, de problème, d'étapes et de
// fiches. Ces champs vivent dans activites-2027.json, écrit par
// tools/activites-2027/publier.cjs, et passent ici par-dessus le contenu de 2026.
// Toute page lit getActivites(), jamais getCollection('activites').
import { getCollection } from 'astro:content';
import refaites from './activites-2027.json';
import { casse } from './sequences';

const R = refaites as Record<string, any>;
export const estRefaite = (id: string) => id in R;

export async function getActivites() {
  return (await getCollection('activites')).map(a => {
    const data = estRefaite(a.id) ? { ...a.data, ...R[a.id] } : a.data;
    return { ...a, data: { ...data, titre: casse(data.titre) } };
  });
}
