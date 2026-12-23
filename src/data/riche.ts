// Le texte des protocoles, avec de vrais boutons.
//   [[Fichier]]                      → un bouton ou un menu du logiciel
//   [[Créer les cotes|sh3d-cotes]]   → le même, avec son image (public/images/logiciels/)
//   {{mouvement:avancer de (20) pas}} → un bloc de programmation, à la couleur du logiciel
//     ( ) une valeur, [ ] une liste ou un texte, < > une condition, ⚑ le drapeau vert
// Les noms se relèvent dans le logiciel en français, jamais de mémoire.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const DRAPEAU = '<svg class="bloc-drapeau" viewBox="0 0 16 16" role="img" aria-label="le drapeau vert"><path d="M3 1v14" stroke="currentColor" stroke-width="2"/><path d="M4 2c3-2 5 2 9 0v7c-4 2-6-2-9 0z" fill="#2E8B45"/></svg>';
const bloc = (s: string) => esc(s)
  .replace(/\(([^()]*)\)/g, '<span class="bloc-val">$1</span>')
  .replace(/\[([^\[\]]*)\]/g, '<span class="bloc-liste">$1</span>')
  .replace(/&lt; ?&gt;/g, '<span class="bloc-cond"></span>')
  .replace('⚑', DRAPEAU);

// Le signe qui suit un bouton reste collé à lui : jamais un point seul en début de ligne.
const colle = (html: string, suite = '') => (/^[.,;:)]/.test(suite) ? `<span class="bt-colle">${html}${suite[0]}</span>` : html);

export function riche(texte: string, base = ''): string {
  return texte.split(/(\[\[.+?\]\]|\{\{.+?\}\})/).map((m, i, tout) => {
    if (m.startsWith('[[')) {
      const [nom, image] = m.slice(2, -2).split('|');
      return colle(`<b class="bt">${image ? `<img src="${base}/images/logiciels/${image}.png" alt="" />` : ''}${esc(nom)}</b>`, tout[i + 1]);
    }
    if (m.startsWith('{{')) {
      const [, famille, corps] = m.slice(2, -2).match(/^([a-z-]+):(.*)$/s)!;
      return colle(`<span class="bloc" data-f="${famille}">${bloc(corps)}</span>`, tout[i + 1]);
    }
    return esc(i && /^[.,;:)]/.test(m) ? m.slice(1) : m);
  }).join('');
}
