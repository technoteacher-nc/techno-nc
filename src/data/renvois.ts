// Où renvoyer l'élève quand il a raté une question. Le lien est résolu à la
// construction : l'année et la séquence sont connues du site, le navigateur n'a pas à
// les deviner.
import projets from './projets.json';
import { getActivites } from './activites';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export async function questionsAvecRenvoi(quiz: any) {
  const parSlug = new Map((await getActivites()).map((a: any) => [a.id, a]));
  const projet = projets.projets.find((p: any) => p.niveau === quiz.niveau);
  const renvoi = (act: string) => {
    const a: any = parSlug.get(act);
    if (a) return { lien: `${base}/${a.data.annee}/${a.data.seq}/${a.id}`, titre: a.data.titre };
    // Les projets n'ont pas de page par séance : on renvoie au projet entier.
    if (quiz.seq === 'projets' && projet) return { lien: `${base}/projets/${projet.slug}`, titre: projet.titre };
    return null;
  };
  return quiz.questions.map((q: any) => ({ ...q, renvoi: renvoi(q.act) }));
}
