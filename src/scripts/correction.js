// correction.js : ouvre la correction d'une fiche avec le mot donné en classe.
//
// La correction arrive chiffrée dans la page (AES-GCM 256, clé tirée du mot par
// PBKDF2). Sans le mot, il n'y a rien à lire, même dans le code source. Le mot n'est
// pas retenu : l'ordinateur du collège sert à plusieurs élèves.
// Les corrections sont écrites dans tools/corrections-2027/, hors de ce dépôt.

const octets = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

/** « Lagon 12 Corail », « lagon-12-corail » : le même mot. */
export const simplifier = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function dechiffrer(paquet, mot) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(mot), 'PBKDF2', false, ['deriveKey']);
  const cle = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: octets(paquet.sel), iterations: paquet.it, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: octets(paquet.iv) }, cle, octets(paquet.charge));
  return JSON.parse(new TextDecoder().decode(clair));
}

const el = (nom, classe, ...enfants) => {
  const e = document.createElement(nom);
  if (classe) e.className = classe;
  e.append(...enfants);
  return e;
};

/** « L'[[extension]] dit… » : [[ ]] se recopie (rouge), {{ }} dépend de l'élève. */
const riche = t => t.split(/(\[\[.*?\]\]|\{\{.*?\}\})/).filter(Boolean).map(m =>
  m.startsWith('[[') ? el('strong', 'cor-rouge', m.slice(2, -2))
    : m.startsWith('{{') ? el('em', 'cor-libre', m.slice(2, -2)) : m);

const lignes = paires => el('ul', 'cor-lignes', ...paires.map(([quoi, rep]) =>
  el('li', '', ...(quoi ? [el('span', 'cor-quoi', ...riche(quoi)), ' '] : []), el('span', 'cor-rep', ...riche(rep)))));

/** Construit la correction, dans l'ordre de la fiche. */
export function construire(c) {
  const blocs = c.blocs.map(b => {
    if (b.pb !== undefined) return el('section', 'cor-bloc cor-pb', el('h3', '', 'Je réponds au problème'), el('p', '', b.pb && b.pb + ' ', ...riche(b.r)));
    if (b.retiens) return el('section', 'cor-bloc cor-retiens', el('h3', '', 'Je retiens'), ...b.retiens.map(t => el('p', '', ...riche(t))));
    return el('section', 'cor-bloc', el('h3', '', b.t), ...b.q.map(([consigne, rep, pourquoi]) => el('div', 'cor-q',
      el('p', 'cor-consigne', consigne),
      typeof rep === 'string' ? el('p', 'cor-rep', ...riche(rep)) : lignes(rep),
      ...(pourquoi ? [el('p', 'cor-pourquoi', pourquoi)] : []))));
  });
  if (c.adaptee) blocs.push(el('details', 'cor-adaptee', el('summary', '', 'Version adaptée'), lignes(c.adaptee)));
  return blocs;
}

export function brancher() {
  const zone = document.querySelector('[data-corrige]');
  if (!zone) return;
  const paquet = JSON.parse(document.getElementById('fl-corrige-donnees').textContent);
  const [form, saisie, msg, sortie] = ['form', 'input', '[data-message]', '[data-sortie]'].map(s => zone.querySelector(s));
  const bouton = form.querySelector('button');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const mot = simplifier(saisie.value);
    if (!mot) { msg.textContent = 'Écris le mot donné en classe.'; saisie.focus(); return; }
    msg.textContent = 'Ouverture…';
    bouton.disabled = true;
    try {
      sortie.replaceChildren(...construire(await dechiffrer(paquet, mot)));
      msg.textContent = '';
      form.hidden = true;
      sortie.hidden = false;
      sortie.focus();
    } catch {
      msg.textContent = "Ce mot n'ouvre pas cette fiche. Vérifie chaque lettre, et que c'est bien le mot de cette activité.";
      saisie.select();
    }
    bouton.disabled = false;
  });
}
