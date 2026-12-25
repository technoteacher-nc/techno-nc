// CE QUE L'ÉTABLI POSE DEVANT L'ÉLÈVE : une activité et ses outils.
//
// Une seule liste, écrite à la construction, lue par l'établi (accueil et pages de classe)
// et par « Retrouve ta fiche ». Les clés sont courtes : elle part avec la page, en 3G.
import { statSync } from 'node:fs';
import path from 'node:path';
import { getActivites } from './activites';
import { parOrdre, vueSequence, photoActivite, objetActivite, deuxTemps } from './sequences';
import { simulateursDe } from './ressources';
import tutos from './tutos.json';
import methodes from './methodes-2027.json';
import donneesQuiz from './quiz.json';
import calendrier from './calendrier.json';

const poids = (rel?: string) => {
  try { return rel ? Math.max(1, Math.round(statSync(path.join(process.cwd(), 'public', rel)).size / 1024)) + ' Ko' : ''; } catch { return ''; }
};

export async function activitesEtabli(niveau: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const quiz = new Set(donneesQuiz.quiz.map(q => q.id));
  return (await getActivites()).filter(a => a.data.niveau === niveau).map(a => {
    const d = a.data as any;
    const [t, t2] = deuxTemps(d.titre);
    const tuto = tutos.tutos.find(x => x.lienActivites?.includes(a.id));
    const anim = simulateursDe(a.id).find(s => s.source === 'Notre animation');
    const cle = `${d.seq}-${niveau}`;
    const methode = (methodes as Record<string, any>)[cle];
    const kilo = poids(d.fichePdf);
    return {
      i: a.id, t, t2,
      s: vueSequence(d.seq, niveau).numero as string,
      a: d.code.split('-A')[1] as string,
      u: `${base}/${d.annee}/${d.seq}/${a.id}`,
      // La semaine de classe, seulement si l'activité est datée dans l'année du calendrier.
      w: (d.anneeClasse ?? d.annee) === calendrier.annee ? Number(String(d.semaine).replace(/^S/, '')) || 0 : 0,
      p: photoActivite(a.id, d.seq, niveau) ?? '',
      o: objetActivite(a.id, d.seq, niveau) as string,
      // Les outils : [adresse, ce qui est écrit dessous].
      f: kilo ? [base + d.fichePdf, `PDF, ${kilo}`] : null,
      l: tuto ? [`${base}/ressources/tutos/${tuto.slug}`, `${tuto.logiciel}, pas à pas`] : null,
      m: anim ? [anim.url, anim.nom] : null,
      g: methode ? [base + methode.pdf, methode.titre] : null,
      q: quiz.has(cle) ? [`${base}/reviser/${cle}`, `Quiz de la séquence ${Number(d.seq.replace(/\D/g, ''))}`] : [`${base}/reviser/defi/${niveau}`, 'Dix questions mélangées'],
    };
  }).sort((x, y) => parOrdre(niveau)('seq' + x.s, 'seq' + y.s) || x.a.localeCompare(y.a));
}
export type ActiviteEtabli = Awaited<ReturnType<typeof activitesEtabli>>[number];
