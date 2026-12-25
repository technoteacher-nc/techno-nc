// Où renvoyer l'élève quand il a raté une question. Le lien est résolu à la
// construction : l'année et la séquence sont connues du site, le navigateur n'a pas à
// les deviner.
import projets from './projets.json';
import { getActivites } from './activites';
import { parOrdre } from './sequences';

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

// Les trois questions d'une page d'activité : deux sur l'activité, une sur une activité
// plus ancienne du même niveau, pour revoir en espaçant. Une activité sans question à elle
// en prend trois plus anciennes. Une question dont la réponse est un mot masqué de la fiche
// est écartée. Le choix est fixe : il ne change pas d'une construction à l'autre.
import donnees from './quiz.json';

export async function troisQuestions(slug: string, niveau: string, masques: string[]) {
  // L'ordre de l'année : une question « plus ancienne » porte sur une activité déjà faite.
  const seqDe = (id: string) => 'seq0' + id[1];
  const compare = (x: string, y: string) => parOrdre(niveau)(seqDe(x), seqDe(y)) || x.localeCompare(y);
  const ordre = (await getActivites()).filter((a: any) => a.data.niveau === niveau)
    .map((a: any) => a.id as string).sort(compare);
  // Le rang qu'aurait l'activité : une activité retirée de l'année n'est plus dans la liste.
  const rang = ordre.filter(x => compare(x, slug) < 0).length;
  const quizNiveau = (donnees.quiz as any[]).filter(q => q.niveau === niveau && q.seq !== 'projets');
  const interdits = masques.map(m => m.toLowerCase().split(' (')[0]);
  const toutes = (await Promise.all(quizNiveau.map(questionsAvecRenvoi))).flat()
    .filter((q: any) => !interdits.some(m => `${q.r[q.bonne - 1]}`.toLowerCase().includes(m)));
  const siennes = toutes.filter((q: any) => q.act === slug);
  // On recule d'au moins trois activités : le temps d'oublier un peu.
  const anciennes = toutes.map((q: any) => ({ q, r: ordre.indexOf(q.act) }))
    .filter(x => x.r >= 0 && x.r < rang).sort((a, b) => b.r - a.r).map(x => ({ ...x, loin: rang - x.r >= 3 }));
  const vivier = [...anciennes.filter(x => x.loin), ...anciennes.filter(x => !x.loin)];
  // Une question par activité ancienne, pour varier.
  const vues = new Set<string>(); const choix: any[] = [];
  for (const x of vivier) if (!vues.has(x.q.act)) { vues.add(x.q.act); choix.push(x.q); }
  const propres = siennes.slice(0, choix.length ? 2 : 3);
  const revues = choix.slice(0, 3 - propres.length);
  const note = !revues.length ? '' : !propres.length ? 'Elles portent sur des activités plus anciennes.'
    : revues.length > 1 ? 'Elles mélangent cette activité et des plus anciennes.' : 'L\'une d\'elles porte sur une activité plus ancienne.';
  const quiz = quizNiveau.find(q => q.seq === 'seq0' + slug[1]);
  return { questions: [...propres, ...revues], note, quiz: quiz?.id ?? null };
}
