// Onglet « Anatomie » (#/anatomie/<muscle>) : schéma face avant / face arrière, on touche un muscle pour savoir où il est,
// à quoi il sert et quels exercices du site le font travailler (demande de Gabin 16/12/2026). Données : js/data/muscles.js.
import { MUSCLES, ZONES_M, SILHOUETTE, TETE, COU } from './data/muscles.js';
import { EXERCICES } from './data/exercices.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const base = m => m.replace(/\s*\(.*\)\s*$/, '');
const MIROIR = 'matrix(-1 0 0 1 200 0)';

/** Muscle du schéma qui correspond à un nom du champ « muscles » d'un exercice (ou undefined). */
export function muscleDe(nom) {
  const b = base(nom);
  return MUSCLES.find(m => m.nom === b || (m.alias || []).includes(b));
}

/** Exercices où le muscle est ciblé (1er de la liste en renforcement) et ceux où il travaille aussi. */
function exercicesDe(m) {
  const cible = [], aussi = [];
  for (const e of EXERCICES) {
    const i = e.muscles.findIndex(x => muscleDe(x) === m);
    if (i < 0) continue;
    (i === 0 && e.axe === 'renfo' ? cible : aussi).push(e);
  }
  return { cible, aussi };
}

function vue(face) {
  const paire = (d, c = '') => `<path${c} d="${d}"/><path${c} d="${d}" transform="${MIROIR}"/>`;
  const formes = m => (m[face] || []).map(d => paire(d)).join('') + (m.traits?.[face] || []).map(d => paire(d, ' class="trait"')).join('');
  const couche = profond => MUSCLES.filter(m => !!m.profond === profond && m[face])
    .map(m => `<g class="mu" data-m="${m.id}" tabindex="0" role="button" aria-label="${esc(m.nom)}"><title>${esc(m.nom)}</title>${formes(m)}</g>`).join('');
  return `<figure class="ana-vue">
    <svg viewBox="0 0 200 452" aria-label="Schéma du corps, ${face === 'avant' ? 'face avant' : 'face arrière'}">
      <g class="peau"><path d="${SILHOUETTE}"/><path d="${SILHOUETTE}" transform="${MIROIR}"/><path d="${COU}"/><path d="${TETE}"/></g>
      ${face === 'arriere' ? '<path class="ligne" d="M100 60 L100 226"/>' : '<path class="ligne" d="M84 80 C90 78 96 79 100 80 C104 79 110 78 116 80"/>'}
      <g class="surface">${couche(false)}</g>
      <g class="profonds">${couche(true)}</g>
    </svg>
    <figcaption>${face === 'avant' ? 'Face avant' : 'Face arrière'}</figcaption>
  </figure>`;
}

const lienEx = e => `<a class="ana-ex" href="#/exercice/${e.id}">${esc(e.nom)} ›</a>`;

function fiche(m) {
  if (!m) return `<div class="ana-fiche vide"><h2>Touche un muscle</h2><p class="muted">Sur le schéma ou dans la liste en dessous : il s’allume (des deux côtés du corps, et sur les deux faces quand on le voit devant et derrière) et sa fiche s’affiche ici.</p><p class="muted">Les muscles <b>profonds</b> sont cachés sous d’autres : touche « Muscles profonds » pour les voir.</p></div>`;
  const { cible, aussi } = exercicesDe(m);
  const faces = [m.avant && 'face avant', m.arriere && 'face arrière'].filter(Boolean).join(' et ');
  return `<div class="ana-fiche">
    <p class="ana-tags"><span>${esc(ZONES_M.find(z => z.id === m.zone).nom)}</span><span>${esc(faces)}</span>${m.profond ? '<span class="prof">Muscle profond</span>' : ''}</p>
    <h2>${esc(m.nom)}</h2>
    <h3>📍 Où est-il ?</h3><p>${esc(m.ou)}</p>
    <h3>💪 À quoi sert-il ?</h3><p>${esc(m.role)}</p>
    ${cible.length ? `<h3>🎯 Exercices qui le ciblent</h3><div class="ana-exs">${cible.map(lienEx).join('')}</div>` : ''}
    ${aussi.length ? `<h3>Il travaille aussi dans</h3><div class="ana-exs">${aussi.map(lienEx).join('')}</div>` : ''}
    ${!cible.length && !aussi.length ? '<p class="muted">Aucun exercice du site ne le cite pour l’instant.</p>' : ''}
  </div>`;
}

export function pageAnatomie(app, setAccent, selId) {
  setAccent('#f43f5e');
  let sel = MUSCLES.find(m => m.id === selId) || null;
  let profonds = !!sel?.profond;
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Anatomie</span></nav>
    <div class="page-head page-enter"><div><h1>Anatomie : <em>où sont mes muscles ?</em></h1><p>Touche un muscle sur le schéma pour savoir où il se trouve, à quoi il sert et avec quels exercices le travailler.</p></div></div>
    <div class="ana page-enter">
      <div class="ana-schema">
        <button type="button" class="chip ana-prof" aria-pressed="false">◌ Muscles profonds</button>
        <div class="ana-vues">${vue('avant')}${vue('arriere')}</div>
      </div>
      <div class="ana-panneau" aria-live="polite"></div>
    </div>
    <div class="ana-liste page-enter">${ZONES_M.map(z => `<div class="filters" role="group" aria-label="${esc(z.nom)}"><span class="filt-lab">${esc(z.nom)}</span>
      ${MUSCLES.filter(m => m.zone === z.id).map(m => `<button type="button" class="chip" data-m="${m.id}">${m.profond ? '◌ ' : ''}${esc(m.nom)}</button>`).join('')}</div>`).join('')}
      <p class="muted ana-note">◌ = muscle profond, caché sous d’autres muscles (dessiné en pointillés).</p>
    </div>`;
  const root = app.querySelector('.ana');
  const panneau = app.querySelector('.ana-panneau');
  const btnProf = app.querySelector('.ana-prof');
  const maj = (defile) => {
    root.classList.toggle('voir-profonds', profonds);
    btnProf.setAttribute('aria-pressed', profonds);
    btnProf.classList.toggle('on', profonds);
    const allumes = sel ? [sel.id, ...(sel.inclut || [])] : [];
    app.querySelectorAll('.ana [data-m], .ana-liste [data-m]').forEach(g => g.classList.toggle('on', allumes.includes(g.dataset.m)));
    app.querySelectorAll('.ana-liste [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === sel?.id));
    panneau.innerHTML = fiche(sel);
    if (defile && panneau.getBoundingClientRect().top > innerHeight - 120) panneau.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const choisir = (id, defile) => {
    sel = sel?.id === id ? null : MUSCLES.find(m => m.id === id);
    if (sel?.profond) profonds = true;
    history.replaceState(null, '', '#/anatomie' + (sel ? '/' + sel.id : ''));
    maj(defile);
  };
  app.querySelectorAll('[data-m]').forEach(g => {
    g.addEventListener('click', () => choisir(g.dataset.m, true));
    if (g.tagName === 'g') g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choisir(g.dataset.m, true); } });
  });
  btnProf.onclick = () => { profonds = !profonds; if (!profonds && sel?.profond) sel = null; maj(false); };
  maj(false);
}
