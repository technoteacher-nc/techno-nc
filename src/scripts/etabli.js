// Quelle activité poser sur l'établi ? Dans l'ordre :
//   1. la dernière ouverte sur cet appareil, si elle l'a été dans les sept derniers jours ;
//   2. celle de la semaine de classe, d'après le calendrier ;
//   3. la dernière ouverte, même ancienne ;
//   4. la première de l'année.
// La phrase au-dessus dit toujours laquelle des quatre : sur un poste partagé, l'élève doit
// comprendre que « dernière ouverte » n'est pas forcément la sienne.
import { semaineDeClasse } from './calendrier.js';

const SEPT_JOURS = 7 * 86400000;

/** @returns {{ act: any, dit: string, autre: any, autreDit: string }} */
export function choisir(liste, vues, cal, maintenant = Date.now(), auj = undefined) {
  const derniere = liste.filter(x => vues[x.i]).sort((x, y) => vues[y.i] - vues[x.i])[0];
  const r = semaineDeClasse(cal, auj);
  const semaine = r?.semaine ?? r?.reprise?.semaine;
  const datees = semaine ? liste.filter(x => x.w && x.w <= semaine) : [];
  const enClasse = datees.length ? datees.reduce((m, x) => (x.w > m.w ? x : m)) : null;
  const enClasseDit = r?.reprise ? 'À la reprise' : 'En ce moment en classe';

  let act, dit;
  if (derniere && maintenant - vues[derniere.i] < SEPT_JOURS) [act, dit] = [derniere, 'Dernière activité ouverte ici'];
  else if (enClasse) [act, dit] = [enClasse, enClasseDit];
  else if (derniere) [act, dit] = [derniere, 'Dernière activité ouverte ici'];
  else [act, dit] = [liste[0], 'Pour commencer l’année'];

  const premier = !derniere && !enClasse;
  if (enClasse && enClasse !== act) return { act, dit, premier, autre: enClasse, autreDit: enClasseDit };
  return { act, dit, premier, autre: liste[liste.indexOf(act) + 1] ?? null, autreDit: 'Ensuite' };
}

/** Remplit l'établi déjà écrit dans la page : on change des textes et des adresses, rien d'autre. */
export function poser(bloc, choix, racine) {
  const { act, dit, autre, autreDit, premier } = choix;
  const q = s => bloc.querySelector(s);
  bloc.dataset.couleur = act.s;
  q('[data-e-dit]').textContent = dit;
  q('[data-e-num]').textContent = `Séquence ${act.s}, activité ${Number(act.a)}`;
  q('[data-e-titre]').textContent = act.t;
  q('[data-e-suite]').textContent = act.t2;
  q('[data-e-suite]').hidden = !act.t2;
  q('[data-e-ouvrir]').href = act.u;
  const img = q('[data-e-photo]');
  img.hidden = !act.p;
  if (act.p && !img.src.endsWith(`/${act.p}.webp`)) img.src = `${racine}/photos/${act.p}.webp`;
  // Sans photo, l'objet dessiné prend sa place.
  bloc.querySelectorAll('[data-e-objet]').forEach(x => { x.hidden = !!act.p || x.dataset.eObjet !== act.o; });
  bloc.querySelectorAll('[data-outil]').forEach(a => {
    const o = act[a.dataset.outil];
    // La page Méthode ne sort que s'il reste une place : quatre outils au plus.
    a.hidden = !o || (a.dataset.outil === 'g' && !!act.l && !!act.m);
    if (o) { a.href = o[0]; a.querySelector('[data-outil-dit]').textContent = o[1]; }
  });
  q('[data-e-defi]').href = `${racine}/reviser/defi/${act.i.split('-').pop()}`;
  // Rien à revoir tant que rien n'a été vu.
  q('.etabli-defi').hidden = premier;
  const p = q('[data-e-autre]');
  p.hidden = !autre;
  if (autre) {
    p.querySelector('span').textContent = autreDit;
    const a = p.querySelector('a');
    a.href = autre.u; a.textContent = autre.t;
  }
}
