// CrossFit EPS : navigation (adresses en #/…), pages, recherche, minuteur « Mon circuit ».
// Bibliothèque seulement : pas de découpage par séance (choix de Gabin).
import { AXES, ZONES, CONTRACTIONS, EXERCICES, MOBILES, PARAMETRES_SEANCE, FORMATS, SECURITE, POULS } from './data/exercices.js';
import { animDef as rawDef } from './anims/index.js';
import { Player, thumbnail } from './engine/player.js';
import { pageAnatomie, muscleDe } from './anatomie.js';
import { initCarnet, pageConnexion, pageCarnet, pageAdmin, majMenu } from './carnet.js';

const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const exById = id => EXERCICES.find(e => e.id === id);
const axeById = id => AXES.find(a => a.id === id);
const zoneTag = z => `<span class="ztag" style="--zc:${ZONES[z].couleur}">${esc(ZONES[z].nom)}</span>`;
const NIV_COL = { '−': '#22c55e', '=': '#3b82f6', '+': '#ef4444', 1: '#22c55e', 2: '#f59e0b', 3: '#ef4444', 4: '#a855f7' };
const nivBadge = n => `<i class="niv" style="background:${NIV_COL[n] || '#64748b'}">${n === '=' ? '•' : esc(n)}</i>`;
const ZONE_ORDER = ['cardio', 'haut', 'bas', 'tronc'];
// Renforcement musculaire : rangé par MUSCLE CIBLÉ (le 1er de la liste « muscles », sans la précision entre parenthèses ; demande de Gabin 08/12/2026)
const cible = e => e.muscles[0].replace(/\s*\(.*\)\s*$/, '');
const slugM = m => m.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const MUSCLE_ORDER = ['Quadriceps', 'Ischio-jambiers', 'Grands fessiers', 'Moyens fessiers', 'Adducteurs', 'Mollets', 'Grand droit', 'Obliques', 'Transverse', 'Lombaires', 'Pectoraux', 'Deltoïdes', 'Trapèzes', 'Grand dorsal', 'Biceps', 'Triceps', 'Avant-bras'];
const rangM = m => { const i = MUSCLE_ORDER.indexOf(m); return i < 0 ? 99 : i; };
/** Animation (ou null si elle manque ou plante : la fiche affiche alors « Animation à venir »). */
function animDef(id) { try { return rawDef(id); } catch (err) { console.error('Animation', id, err); return null; } }

let players = [];
let thumbsIO = null;
let timerStop = null;
function cleanup() {
  if (timerStop) { timerStop(); timerStop = null; }
  players.forEach(p => p.destroy());
  players = [];
  if (thumbsIO) thumbsIO.disconnect();
  thumbsIO = null;
}
function setAccent(c) { document.documentElement.style.setProperty('--fc', c || '#f59e0b'); }
function mountPlayer(el, animId, accent, opts = {}) {
  const def = animId && animDef(animId);
  if (!def) { el.innerHTML = '<div class="no-anim">Animation à venir</div>'; return null; }
  let p;
  try { p = new Player(el, { id: animId, def, accent, ...opts }); } catch (err) { console.error('Animation', animId, err); el.innerHTML = '<div class="no-anim">Animation à venir</div>'; return null; }
  players.push(p);
  return p;
}
/** Vignettes dessinées seulement quand elles arrivent à l'écran. */
function lazyThumbs(root) {
  if (thumbsIO) thumbsIO.disconnect();
  thumbsIO = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const c = en.target;
      thumbsIO.unobserve(c);
      const id = c.dataset.anim;
      const def = animDef(id);
      if (!def) { c.classList.add('empty'); continue; }
      const run = () => { try { thumbnail(c, id, def, { accent: c.dataset.accent, view: c.dataset.view || 'trois' }); } catch { c.classList.add('empty'); } };
      (window.requestIdleCallback || (f => setTimeout(f, 16)))(run);
    }
  }, { rootMargin: '200px' });
  root.querySelectorAll('canvas[data-anim]').forEach(c => thumbsIO.observe(c));
}

function exCard(e) {
  const a = axeById(e.axe);
  return `<a class="el-card" href="#/exercice/${e.id}" style="--fc:${a.couleur}">
    <canvas data-anim="${e.anim}" data-accent="${a.couleur}" aria-hidden="true"></canvas>
    <span class="play-hint" aria-hidden="true"><svg viewBox="0 0 10 12"><path d="M0 0 L10 6 L0 12Z"/></svg></span>
    <div class="el-body"><h3>${esc(e.nom)}</h3>${e.axe === 'renfo' ? muscleTags(e) : zoneTag(e.zone)}</div></a>`;
}
/** Renforcement : muscle ciblé (en couleur) + les autres muscles travaillés. */
function muscleTags(e) {
  const autres = e.muscles.slice(1).map(m => m.replace(/\s*\(.*\)\s*$/, ''));
  return `<span class="ztag" style="--zc:${ZONES[e.zone].couleur}">🎯 ${esc(cible(e))}</span>${autres.length ? `<small class="m-autres">+ ${esc(autres.join(', '))}</small>` : ''}<small class="m-autres">${esc(CONTRACTIONS[e.contraction]?.nom || '')}</small>`;
}

// ------------------------------------------------------------------ accueil
function pageHome() {
  setAccent('#f59e0b');
  app.innerHTML = `
    <section class="hero page-enter">
      <div>
        <h1>CrossFit <span>EPS</span></h1>
        <p>La bibliothèque des exercices de CrossFit : cardio, renforcement musculaire, gymnastique et street workout. Touche un exercice pour le voir en 3D sous tous les angles, avec ses critères de réussite et tout ce qu’on peut changer pour le rendre plus facile ou plus difficile.</p>
        <div class="hero-ctas"><a class="save-cta" href="#/circuit">⏱️ Mon circuit</a><a class="save-cta alt-cta" href="#/pouls">💓 Pouls et RPE</a></div>
        <div class="hero-stats">
          <div><b>3</b>axes</div>
          <div><b>${EXERCICES.length}</b>exercices</div>
          <div><b>4</b>familles du corps</div>
        </div>
      </div>
      <div class="hero-demo"><a class="hero-caption" href="#/exercice/burpee">Burpee ›</a><div id="demo"></div></div>
    </section>
    <div class="section-title"><h2>Les 3 axes du CrossFit</h2></div>
    <div class="grid fam-grid">
      ${AXES.map(a => {
        const list = EXERCICES.filter(e => e.axe === a.id);
        const show = { cardio: 'jumping-jack', renfo: 'squat', street: 'pompes' }[a.id];
        const ex = exById(show) || list[0];
        return `<a class="fam-card" href="#/axe/${a.id}" style="--c:${a.couleur}">
          <div><h3>${a.ico} ${esc(a.titre)}</h3><p>${esc(a.resume)}</p>
          <div class="lvl-row"><span class="lvl-pill"><b>${list.length}</b>&nbsp;exercices</span></div></div>
          <canvas data-anim="${ex.anim}" data-accent="${a.couleur}" aria-hidden="true"></canvas>
        </a>`;
      }).join('')}
    </div>
    <div class="section-title"><h2>Par partie du corps</h2><p>Les 4 familles d’exercices du référentiel.</p></div>
    <div class="zone-row">${ZONE_ORDER.map(z => `<a class="zone-chip" href="#/zone/${z}" style="--zc:${ZONES[z].couleur}"><b>${esc(ZONES[z].nom)}</b><span>${EXERCICES.filter(e => e.zone === z).length} exercices</span></a>`).join('')}</div>
    <div class="section-title"><h2>Pour s’entraîner</h2></div>
    <div class="grid info-grid">
      <a class="info-card" href="#/circuit"><span class="ico">⏱️</span><div><h3>Mon circuit</h3><p>Choisis tes exercices et ton format (30/30, 40/20, Tabata, EMOM, AMRAP) : le minuteur les enchaîne avec l’animation.</p></div></a>
      <a class="info-card" href="#/seance"><span class="ico">📋</span><div><h3>Construire ma séance</h3><p>Les 3 mobiles (performance, santé, convivialité) et les paramètres à faire varier.</p></div></a>
      <a class="info-card" href="#/pouls"><span class="ico">💓</span><div><h3>Pouls et RPE</h3><p>Prendre son pouls en 15 secondes et noter son ressenti de 1 à 10.</p></div></a>
      <a class="info-card" href="#/securite"><span class="ico">🛡️</span><div><h3>Sécurité</h3><p>Les règles à respecter et le signal « stop posture ».</p></div></a>
    </div>`;
  mountPlayer($('#demo'), 'burpee', '#f43f5e', { view: 'trois', compact: true });
  lazyThumbs(app);
}

// ------------------------------------------------------------------ liste d'un axe / d'une partie du corps
/** Renforcement musculaire : une section par muscle ciblé, filtres par muscle. */
function pageRenfo(a, tous, sel, contr) {
  // 2 tris qui se combinent : muscle ciblé (#/axe/renfo/<muscle>) et type de contraction (?c=dynamique|isometrique|pliometrique)
  const ct = CONTRACTIONS[contr] ? contr : null;
  const all = ct ? tous.filter(e => e.contraction === ct) : tous;
  const muscles = [...new Set(tous.map(cible))].sort((x, y) => rangM(x) - rangM(y) || x.localeCompare(y, 'fr'));
  const avec = new Set(all.map(cible));
  const shown = muscles.filter(m => avec.has(m) && (!sel || slugM(m) === sel));
  const coul = m => ZONES[tous.find(e => cible(e) === m).zone].couleur;
  const lien = (m, c) => `#/axe/renfo${m ? '/' + m : ''}${c ? '?c=' + c : ''}`;
  const nb = k => tous.filter(e => e.contraction === k && (!sel || slugM(cible(e)) === sel)).length;
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>${esc(a.titre)}</span></nav>
    <div class="page-head page-enter"><div><h1>${a.ico} <em>${esc(a.titre)}</em></h1><p>${esc(a.resume)} Rangés par muscle ciblé (🎯) ; les autres muscles qui travaillent sont écrits en dessous. Touche un exercice pour voir l’animation.</p></div></div>
    <div class="filters" role="group" aria-label="Trier par type de contraction">
      <span class="filt-lab">Contraction</span>
      <a class="chip ${!ct ? 'on' : ''}" href="${lien(sel, null)}">Toutes</a>
      ${Object.entries(CONTRACTIONS).map(([k, c]) => `<a class="chip ${ct === k ? 'on' : ''}" href="${lien(sel, k)}" title="${esc(c.info)}">${esc(c.nom)} <small>${nb(k)}</small></a>`).join('')}
    </div>
    <div class="filters" role="group" aria-label="Trier par muscle ciblé">
      <span class="filt-lab">Muscle</span>
      <a class="chip ${!sel ? 'on' : ''}" href="${lien(null, ct)}">Tous</a>
      ${muscles.map(m => `<a class="chip ${sel === slugM(m) ? 'on' : ''} ${avec.has(m) ? '' : 'vide'}" href="${lien(slugM(m), ct)}"><i style="background:${coul(m)}"></i>${esc(m)}</a>`).join('')}
    </div>
    ${ct ? `<p class="filt-info page-enter"><b>${esc(CONTRACTIONS[ct].nom)}</b> : ${esc(CONTRACTIONS[ct].info)}</p>` : ''}
    ${shown.length ? shown.map(m => `
      <section class="level-block page-enter">
        <div class="level-head"><span class="level-badge zone-badge" style="background:${coul(m)}"></span><div><h2>🎯 ${esc(m)}</h2></div>${muscleDe(m) ? `<a class="ana-ou" href="#/anatomie/${muscleDe(m).id}">📍 Où est ce muscle ?</a>` : ''}</div>
        <div class="grid el-grid">${all.filter(e => cible(e) === m).map(exCard).join('')}</div>
      </section>`).join('') : `<p class="filt-info page-enter">Aucun exercice ${ct ? esc(CONTRACTIONS[ct].nom.toLowerCase()) : ''}${sel ? ' pour ce muscle' : ' dans le renforcement musculaire'} pour l’instant.${ct === 'pliometrique' ? ' Les sauts (box jump, broad jump, high jump, squat jump…) sont dans <a href="#/axe/street">Gymnastique / street workout</a> et <a href="#/axe/cardio">Cardio</a>.' : ''} <a href="${lien(null, null)}">Voir tous les exercices</a></p>`}`;
  lazyThumbs(app);
}

function pageAxe(id, zone, contr) {
  const a = axeById(id);
  if (!a) return pageNotFound();
  setAccent(a.couleur);
  const all = EXERCICES.filter(e => e.axe === id);
  if (id === 'renfo') return pageRenfo(a, all, zone, contr);
  const zones = ZONE_ORDER.filter(z => all.some(e => e.zone === z));
  const shown = zone && zones.includes(zone) ? [zone] : zones;
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>${esc(a.titre)}</span></nav>
    <div class="page-head page-enter"><div><h1>${a.ico} <em>${esc(a.titre)}</em></h1><p>${esc(a.resume)} Touche un exercice pour voir l’animation.</p></div></div>
    ${zones.length > 1 ? `<div class="filters" role="group" aria-label="Filtrer par partie du corps">
      <a class="chip ${!zone ? 'on' : ''}" href="#/axe/${id}">Tous</a>
      ${zones.map(z => `<a class="chip ${zone === z ? 'on' : ''}" href="#/axe/${id}/${z}"><i style="background:${ZONES[z].couleur}"></i>${esc(ZONES[z].nom)}</a>`).join('')}
    </div>` : ''}
    ${shown.map(z => `
      <section class="level-block page-enter">
        ${zones.length > 1 ? `<div class="level-head"><span class="level-badge zone-badge" style="background:${ZONES[z].couleur}"></span><div><h2>${esc(ZONES[z].nom)}</h2></div></div>` : ''}
        <div class="grid el-grid">${all.filter(e => e.zone === z).map(exCard).join('')}</div>
      </section>`).join('')}`;
  lazyThumbs(app);
}

function pageZone(z) {
  if (!ZONES[z]) return pageNotFound();
  setAccent(ZONES[z].couleur);
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>${esc(ZONES[z].nom)}</span></nav>
    <div class="page-head page-enter"><div><h1><em>${esc(ZONES[z].nom)}</em></h1><p>Tous les exercices de cette famille, dans les 3 axes.</p></div></div>
    <div class="filters">${ZONE_ORDER.map(k => `<a class="chip ${k === z ? 'on' : ''}" href="#/zone/${k}"><i style="background:${ZONES[k].couleur}"></i>${esc(ZONES[k].nom)}</a>`).join('')}</div>
    ${AXES.map(a => {
      const list = EXERCICES.filter(e => e.zone === z && e.axe === a.id);
      return list.length ? `<section class="level-block page-enter"><div class="level-head"><span class="level-badge zone-badge" style="background:${a.couleur}">${a.ico}</span><div><h2>${esc(a.titre)}</h2></div></div>
        <div class="grid el-grid">${list.map(exCard).join('')}</div></section>` : '';
    }).join('')}`;
  lazyThumbs(app);
}

// ------------------------------------------------------------------ fiche d'un exercice
function pageExercice(id) {
  const e = exById(id);
  if (!e) return pageNotFound();
  const a = axeById(e.axe);
  setAccent(a.couleur);
  const list = EXERCICES.filter(x => x.axe === e.axe);
  const i = list.findIndex(x => x.id === id);
  const prev = list[i - 1], next = list[i + 1];
  const vars = e.variantes || [];
  const startVar = Math.max(0, vars.findIndex(v => v.anim === e.anim));
  const S = e.standards;
  const C = CONTRACTIONS[e.contraction];
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/axe/${a.id}">${esc(a.titre)}</a> › <span>${esc(e.nom)}</span></nav>
    <div class="page-head page-enter"><div><h1>${esc(e.nom)}</h1><p>${a.ico} ${esc(a.titre)} · ${zoneTag(e.zone)} · ${esc(C.nom)}${e.ref ? ' · <span class="ref-flag" title="Exercice de la fiche APSA académique">référentiel</span>' : ''}</p></div></div>
    <div class="el-layout page-enter">
      <div>
        ${vars.length > 1 ? `<div class="variants" role="group" aria-label="Niveaux">${vars.map((v, k) => `<button class="chip ${k === startVar ? 'on' : ''}" data-v="${k}">${nivBadge(v.niv)}${esc(v.nom)}</button>`).join('')}</div>` : ''}
        <div id="player"></div>
        <p class="var-note" id="var-note"></p>
        <div class="ex-actions">
          <button class="chip add-circ" id="add-circ">＋ Ajouter à mon circuit</button>
          <a class="chip" href="#/circuit">⏱️ Mon circuit <b id="circ-n"></b></a>
        </div>
      </div>
      <aside>
        <div class="panel"><h2>Critères de réussite</h2>
          <ol class="std">
            <li><small>Position de départ</small>${esc(S.depart)}</li>
            <li><small>Position à atteindre</small>${esc(S.atteindre)}</li>
            <li><small>Position d’arrivée</small>${esc(S.arrivee)}</li>
          </ol>
        </div>
        <div class="panel"><h2>Comment faire</h2><ol class="howto">${e.consignes.map(c => `<li>${esc(c)}</li>`).join('')}</ol></div>
        <div class="panel"><h2>Les étapes du mouvement</h2><ol class="phase-list" id="phases"></ol></div>
        <div class="panel"><h2>Muscles sollicités</h2><div class="mat">${e.muscles.map((m, i) => { const mu = muscleDe(m), t = i === 0 && e.axe === 'renfo'; return mu ? `<a class="m-lien${t ? ' m-cible' : ''}" href="#/anatomie/${mu.id}" title="Où est ce muscle ?">${t ? '🎯 ' : ''}${esc(m)} <small>📍</small></a>` : `<span${t ? ' class="m-cible"' : ''}>${t ? '🎯 ' : ''}${esc(m)}</span>`; }).join('')}</div>
          <p class="muted small"><b>${esc(C.nom)}</b> : ${esc(C.info)}</p></div>
        <div class="panel"><h2>Sécurité</h2><ul class="checks">${e.securite.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
        <div class="warn"><span>⚠️</span><span><b>Erreur fréquente :</b> ${esc(e.erreur)}</span></div>
      </aside>
    </div>
    <section class="params page-enter">
      <div class="section-title"><h2>Paramètres</h2><p>Ce que tu peux changer pour rendre l’exercice plus facile ou plus difficile.</p></div>
      <div class="ptable" role="table">
        <div class="prow phead" role="row"><span role="columnheader">Paramètre</span><span role="columnheader">➖ Plus facile</span><span role="columnheader">➕ Plus difficile</span></div>
        ${e.parametres.map(p => `<div class="prow" role="row"><b role="cell">${esc(p.p)}</b><span role="cell" class="pm" data-l="➖ Plus facile">${esc(p.moins)}</span><span role="cell" class="pp" data-l="➕ Plus difficile">${esc(p.plus)}</span></div>`).join('')}
      </div>
    </section>
    <nav class="pager">
      ${prev ? `<a href="#/exercice/${prev.id}"><small>‹ Précédent</small>${esc(prev.nom)}</a>` : '<span></span>'}
      ${next ? `<a class="next" href="#/exercice/${next.id}"><small>Suivant ›</small>${esc(next.nom)}</a>` : '<span></span>'}
    </nav>`;
  const holder = $('#player'), phasesEl = $('#phases'), note = $('#var-note');
  const load = k => {
    const v = vars[k] || { anim: e.anim };
    players.forEach(p => p.destroy()); players = [];
    holder.innerHTML = '';
    note.innerHTML = v.consigne ? `${vars.length ? nivBadge(v.niv) : ''} ${esc(v.consigne)}${v.lien && exById(v.lien) ? ` <a href="#/exercice/${v.lien}">Voir la fiche ›</a>` : ''}` : '';
    const p = mountPlayer(holder, v.anim || null, a.couleur);
    if (!p) { phasesEl.innerHTML = '<li class="muted">Animation à venir.</li>'; return; }
    phasesEl.innerHTML = p.b.phases.map((ph, j) => `<li><button data-i="${j}">${esc(ph.label)}</button></li>`).join('');
    phasesEl.querySelectorAll('button').forEach(b => (b.onclick = () => p.seek(p.b.phases[+b.dataset.i].t + 0.001, true)));
    p.onPhase = j => phasesEl.querySelectorAll('button').forEach((b, q) => b.classList.toggle('on', q === j));
  };
  load(startVar);
  app.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => {
    app.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b));
    load(+b.dataset.v);
  }));
  const addBtn = $('#add-circ');
  const refresh = () => {
    const st = loadCirc();
    const n = st.ids.filter(x => x === id).length;
    $('#circ-n').textContent = st.ids.length ? `(${st.ids.length})` : '';
    addBtn.textContent = n ? '✓ Dans mon circuit (ajouter encore)' : '＋ Ajouter à mon circuit';
    addBtn.classList.toggle('on', !!n);
  };
  addBtn.onclick = () => { const st = loadCirc(); st.ids.push(id); st.reps.push(null); saveCirc(st); refresh(); };
  refresh();
}

// ------------------------------------------------------------------ construire ma séance
function pageSeance() {
  setAccent('#a78bfa');
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Construire ma séance</span></nav>
    <div class="page-head page-enter"><div><h1>Construire ma <em>séance</em></h1><p>Une séance = un échauffement, 2 à 3 séries d’exercices, des étirements. On choisit d’abord son mobile, puis les exercices et les paramètres.</p></div></div>
    <div class="steps3 page-enter">
      <div class="panel"><h2>1. Échauffement</h2><p>Progressif, sur toutes les articulations utilisées : trot, mobilisations (chevilles, genoux, hanches, épaules, poignets), activation, puis les gestes de la séance au ralenti.</p></div>
      <div class="panel"><h2>2. Séries</h2><p>Les 4 familles représentées : cardio, haut du corps, bas du corps, tronc. Au moins 2 exercices changent d’une série à l’autre.</p><a class="chip" href="#/circuit">⏱️ Lancer le minuteur</a></div>
      <div class="panel"><h2>3. Étirements</h2><p>Les muscles travaillés, 20 secondes chacun, sans douleur. Respiration lente, pouls de récupération.</p></div>
    </div>
    <div class="section-title"><h2>Les 3 mobiles</h2><p>Pourquoi je m’entraîne ?</p></div>
    <div class="mob-grid page-enter">
      ${MOBILES.map(m => `<div class="panel mob" style="--mc:${m.couleur}"><h2>${esc(m.nom)}</h2><p class="mob-but">${esc(m.but)}</p>
        <dl><dt>Intensité</dt><dd>${esc(m.intensite)}</dd><dt>Volume</dt><dd>${esc(m.volume)}</dd><dt>Récupération</dt><dd>${esc(m.recup)}</dd><dt>Exercices</dt><dd>${esc(m.autres)}</dd></dl></div>`).join('')}
    </div>
    <div class="section-title"><h2>Les paramètres</h2><p>Tout ce qu’on peut faire varier dans une séance.</p></div>
    <div class="panel page-enter"><dl class="plist">${PARAMETRES_SEANCE.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="muted small">Chaque fiche d’exercice a aussi son tableau « Paramètres » : charge, amplitude, appuis, tempo…</p></div>
    <div class="section-title"><h2>Les formats d’effort</h2></div>
    <div class="grid info-grid page-enter">${FORMATS.map(f => `<a class="info-card" href="#/circuit?f=${f.id}"><span class="ico fmt">${esc(f.nom)}</span><div><p>${esc(f.info)}</p></div></a>`).join('')}</div>`;
}

// ------------------------------------------------------------------ pouls et RPE
function pagePouls() {
  setAccent('#f43f5e');
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Pouls et RPE</span></nav>
    <div class="page-head page-enter"><div><h1>Pouls <em>et RPE</em></h1><p>Deux outils pour sentir son effort et régler sa séance.</p></div></div>
    <div class="rules page-enter">
      <div class="panel pulse">
        <h2>Prendre son pouls</h2>
        <p>${esc(POULS.pouls)}</p>
        <button class="seq-go" id="p-go">▶ Compter 15 secondes</button>
        <div class="p-count" id="p-count" aria-live="polite">15</div>
        <label class="p-in"><span>Battements comptés en 15 s</span><input type="number" inputmode="numeric" min="0" max="80" id="p-n" placeholder="ex. 30"></label>
        <p class="p-res" id="p-res"></p>
      </div>
      <div class="panel">
        <h2>RPE : mon ressenti de l’effort</h2>
        <p class="muted small">Touche le chiffre qui correspond à ton effort.</p>
        <ol class="rpe">${POULS.rpe.map(([n, t]) => `<li><button data-r="${n}" style="--rc:hsl(${130 - n * 13} 75% 48%)"><b>${n}</b>${esc(t)}</button></li>`).join('')}</ol>
      </div>
    </div>`;
  const cnt = $('#p-count'), go = $('#p-go');
  let iv = null;
  timerStop = () => clearInterval(iv);
  go.onclick = () => {
    audio.init();
    clearInterval(iv);
    let left = 15;
    const t0 = performance.now();
    cnt.textContent = left; cnt.classList.add('on'); audio.beep(880, 0.25);
    go.disabled = true;
    iv = setInterval(() => {
      const l = 15 - Math.floor((performance.now() - t0) / 1000);
      if (l !== left) { left = l; cnt.textContent = Math.max(0, l); }
      if (l <= 0) { clearInterval(iv); audio.beep(660, 0.6); cnt.textContent = 'Stop !'; cnt.classList.remove('on'); go.disabled = false; go.textContent = '↻ Recommencer'; $('#p-n').focus(); }
    }, 100);
  };
  $('#p-n').oninput = ev => {
    const n = +ev.target.value;
    $('#p-res').innerHTML = n > 0 ? `${n} × 4 = <b>${n * 4}</b> battements par minute` : '';
  };
  app.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => app.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b))));
}

// ------------------------------------------------------------------ sécurité
function pageSecurite() {
  setAccent('#22c55e');
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Sécurité</span></nav>
    <div class="page-head page-enter"><div><h1>Sécurité <em>d’abord</em></h1><p>À relire avant chaque séance.</p></div></div>
    <div class="rules page-enter">
      <div class="panel"><h2>Les règles</h2><ul class="checks">${SECURITE.regles.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div class="panel"><h2>« Stop posture »</h2><p class="quote">${esc(SECURITE.stop)}</p><p><b>${esc(SECURITE.malaise)}</b></p></div>
    </div>`;
}

// ------------------------------------------------------------------ mon circuit (minuteur)
const CIRC_KEY = 'crossfiteps:circuit';
function defaultCirc() { const f = FORMATS[1]; return { ids: [], reps: [], format: f.id, effort: f.effort, recup: f.recup, tours: f.tours, entre: 60 }; }
function loadCirc() {
  let st = null;
  try { st = JSON.parse(localStorage.getItem(CIRC_KEY) || 'null'); } catch { st = null; }
  if (!st || !Array.isArray(st.ids)) st = defaultCirc();
  // répétitions demandées pour chaque exercice (null = au temps), toujours alignées sur st.ids
  const reps = Array.isArray(st.reps) ? st.reps : [];
  const garde = st.ids.map((id, i) => [id, repsOk(reps[i])]).filter(([id]) => exById(id));
  st.ids = garde.map(x => x[0]); st.reps = garde.map(x => x[1]);
  return { ...defaultCirc(), ...st };
}
const repsOk = v => { const n = Math.round(Number(v)); return v !== null && v !== '' && v !== undefined && Number.isFinite(n) && n >= 1 ? Math.min(n, 999) : null; };
const repsTxt = n => (n ? `× ${n} répétition${n > 1 ? 's' : ''}` : 'Au temps');
function saveCirc(st) { try { localStorage.setItem(CIRC_KEY, JSON.stringify(st)); } catch { /* navigation privée */ } }
const fmtT = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m ? `${m} min${s % 60 ? ' ' + String(s % 60).padStart(2, '0') : ''}` : `${s} s`; };

/** Liste des étapes du minuteur. */
function buildSteps(st) {
  const f = FORMATS.find(x => x.id === st.format) || FORMATS[0];
  const ids = st.ids;
  const steps = [{ kind: 'prep', dur: 10, ex: ids[0], n: 0 }];
  if (f.amrap) { steps.push({ kind: 'amrap', dur: st.effort, ex: ids[0], n: 0 }); }
  else {
    for (let t = 1; t <= st.tours; t++) {
      ids.forEach((id, i) => {
        steps.push({ kind: f.emom ? 'emom' : 'effort', dur: f.emom ? 60 : st.effort, ex: id, t, i, n: i });
        const last = i === ids.length - 1;
        const nextI = last ? 0 : i + 1, nextId = ids[nextI];
        if (last && t < st.tours && st.entre > 0) steps.push({ kind: 'repos', dur: st.entre, ex: nextId, t, n: nextI });
        else if (!f.emom && st.recup > 0 && !(last && t === st.tours)) steps.push({ kind: 'recup', dur: st.recup, ex: nextId, t, n: nextI });
      });
    }
  }
  steps.push({ kind: 'fin', dur: 0 });
  return steps;
}

/** Lien complet d'un circuit : exercices + format + temps + tours (le carnet le garde pour « Ouvrir mon circuit »). */
export function lienCircuit(st) {
  const n = (st.reps || []).some(Boolean) ? '&n=' + st.ids.map((_, i) => st.reps[i] || '').join(',') : '';
  return '#/circuit/' + st.ids.join(',') + `?f=${st.format}&e=${st.effort}&r=${st.recup}&t=${st.tours}&p=${st.entre}` + n;
}
function pageCircuit(fromHash, query) {
  setAccent('#f59e0b');
  const st = loadCirc();
  const q = new URLSearchParams(query || '');
  if (fromHash) {
    const n = (q.get('n') || '').split(',');
    const garde = fromHash.split(',').map(decodeURIComponent).map((id, i) => [id, repsOk(n[i])]).filter(([id]) => exById(id));
    if (garde.length) { st.ids = garde.map(x => x[0]); st.reps = garde.map(x => x[1]); }
  }
  const applyFormat = id => { const f = FORMATS.find(x => x.id === id); if (!f) return; Object.assign(st, { format: f.id, effort: f.effort, recup: f.recup, tours: f.tours }); };
  if (q.get('f')) applyFormat(q.get('f'));
  // temps et tours précis (lien enregistré dans le carnet)
  const num = (k, min, max) => { const v = Number(q.get(k)); return q.get(k) !== null && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : null; };
  for (const [k, champ, min, max] of [['e', 'effort', 5, 1200], ['r', 'recup', 0, 300], ['t', 'tours', 1, 10], ['p', 'entre', 0, 300]]) { const v = num(k, min, max); if (v !== null) st[champ] = v; }
  saveCirc(st);
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon circuit</span></nav>
    <div class="page-head page-enter"><div><h1>Mon <em>circuit</em></h1>
      <p>Choisis tes exercices, range-les dans l’ordre, choisis un format : le minuteur enchaîne les exercices et montre chaque animation.</p></div></div>
    <div class="seq-tools page-enter">
      <div class="seq-summary" id="c-sum"></div>
      <div class="seq-actions">
        <button class="chip" id="c-add">＋ Ajouter des exercices</button>
        <button class="chip" id="c-rand">🎲 Un par famille</button>
        <button class="chip" id="c-clear">Tout effacer</button>
        <button class="chip" id="c-link">🔗 Copier le lien</button>
      </div>
    </div>
    <ol class="seq-list page-enter" id="c-list"></ol>
    <div class="section-title"><h2>Format</h2></div>
    <div class="panel page-enter circ-fmt">
      <div class="filters static" id="c-fmts">${FORMATS.map(f => `<button class="chip" data-f="${f.id}">${esc(f.nom)}</button>`).join('')}</div>
      <p class="muted" id="c-info"></p>
      <div class="steppers" id="c-steps"></div>
    </div>
    <div class="seq-play">
      <button class="seq-go" id="c-go">▶ Lancer le minuteur</button>
      <p class="muted" id="c-hint"></p>
    </div>
    <div class="sheet" id="c-sheet" hidden><div class="sheet-box" role="dialog" aria-label="Ajouter des exercices"><div class="sheet-head"><h2>Ajouter des exercices</h2><button class="sheet-x" aria-label="Fermer">✕</button></div><div class="sheet-body" id="c-sheet-body"></div></div></div>`;
  const list = $('#c-list');
  const fmt = () => FORMATS.find(x => x.id === st.format) || FORMATS[0];
  const changed = () => {
    saveCirc(st);
    history.replaceState(null, '', st.ids.length ? lienCircuit(st) : '#/circuit');
    render();
  };
  function render() {
    list.innerHTML = st.ids.length ? st.ids.map((id, i) => {
      const e = exById(id), a = axeById(e.axe);
      return `<li class="seq-slot full" style="--c:${a.couleur}">
        <span class="seq-num">${i + 1}</span>
        <div class="seq-main"><small>${a.ico} ${esc(a.court)}</small><a href="#/exercice/${e.id}"><b>${esc(e.nom)}</b></a> ${zoneTag(e.zone)}</div>
        <canvas data-anim="${e.anim}" data-accent="${a.couleur}" aria-hidden="true"></canvas>
        <div class="seq-btns"><span class="seq-move">
          <button data-up="${i}" aria-label="Monter" ${i === 0 ? 'disabled' : ''}>▲</button>
          <button data-down="${i}" aria-label="Descendre" ${i === st.ids.length - 1 ? 'disabled' : ''}>▼</button>
          <button data-del="${i}" aria-label="Retirer">✕</button></span></div>
        <div class="reps-box" title="Vide = au temps">
          <span>Répétitions</span>
          <button data-rm="${i}" aria-label="Une répétition de moins">−</button>
          <input data-rep="${i}" type="number" inputmode="numeric" min="1" max="999" placeholder="au temps" value="${st.reps[i] || ''}" aria-label="Nombre de répétitions pour ${esc(e.nom)} (vide = au temps)">
          <button data-rp="${i}" aria-label="Une répétition de plus">+</button>
        </div>
      </li>`;
    }).join('') : '<li class="empty-circ muted">Aucun exercice pour l’instant. Touche « Ajouter des exercices », ou « Ajouter à mon circuit » sur la fiche d’un exercice.</li>';
    const fam = new Set(st.ids.map(id => exById(id).zone));
    $('#c-sum').innerHTML = `<b>${st.ids.length}</b> exercice${st.ids.length > 1 ? 's' : ''} · familles : ${ZONE_ORDER.map(z => `<span class="fam-dot ${fam.has(z) ? 'on' : ''}" style="--zc:${ZONES[z].couleur}" title="${esc(ZONES[z].nom)}">${esc(ZONES[z].nom)}</span>`).join(' ')}`;
    const echange = (i, j) => { [st.ids[i], st.ids[j]] = [st.ids[j], st.ids[i]]; [st.reps[i], st.reps[j]] = [st.reps[j], st.reps[i]]; changed(); };
    list.querySelectorAll('[data-up]').forEach(b => (b.onclick = () => { const i = +b.dataset.up; echange(i - 1, i); }));
    list.querySelectorAll('[data-down]').forEach(b => (b.onclick = () => { const i = +b.dataset.down; echange(i, i + 1); }));
    list.querySelectorAll('[data-del]').forEach(b => (b.onclick = () => { const i = +b.dataset.del; st.ids.splice(i, 1); st.reps.splice(i, 1); changed(); }));
    // répétitions : on enregistre sans redessiner la liste (le clavier de la tablette reste ouvert)
    const majReps = (i, v) => { st.reps[i] = repsOk(v); saveCirc(st); history.replaceState(null, '', lienCircuit(st)); const inp = list.querySelector(`[data-rep="${i}"]`); if (inp && document.activeElement !== inp) inp.value = st.reps[i] || ''; };
    list.querySelectorAll('[data-rep]').forEach(inp => { inp.oninput = () => majReps(+inp.dataset.rep, inp.value); inp.onblur = () => { inp.value = st.reps[+inp.dataset.rep] || ''; }; });
    list.querySelectorAll('[data-rp]').forEach(b => (b.onclick = () => { const i = +b.dataset.rp; majReps(i, (st.reps[i] || 0) + 1); }));
    list.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => { const i = +b.dataset.rm; majReps(i, (st.reps[i] || 0) - 1); }));
    // format
    const f = fmt();
    $('#c-fmts').querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f.id));
    $('#c-info').textContent = f.info;
    const fields = f.amrap ? [['effort', 'Durée totale', 60, 60, 1200, 'min']]
      : f.emom ? [['tours', 'Tours', 1, 1, 10], ['entre', 'Repos entre les tours', 15, 0, 300]]
        : [['effort', 'Effort', 5, 5, 300], ['recup', 'Récupération', 5, 0, 300], ['tours', 'Tours', 1, 1, 10], ['entre', 'Repos entre les tours', 15, 0, 300]];
    $('#c-steps').innerHTML = fields.map(([k, lab, step, min, max, unit]) => `<div class="stepper"><span>${esc(lab)}</span>
      <div><button data-k="${k}" data-d="${-step}" aria-label="Moins">−</button><b>${k === 'tours' ? st[k] : unit === 'min' ? fmtT(st[k]) : st[k] + ' s'}</b><button data-k="${k}" data-d="${step}" aria-label="Plus">+</button></div></div>`).join('');
    $('#c-steps').querySelectorAll('[data-k]').forEach(b => (b.onclick = () => {
      const fl = fields.find(x => x[0] === b.dataset.k);
      st[fl[0]] = Math.min(fl[4], Math.max(fl[3], st[fl[0]] + +b.dataset.d));
      changed();
    }));
    const steps = buildSteps(st);
    const total = steps.reduce((s, x) => s + x.dur, 0) - 10;
    $('#c-go').disabled = !st.ids.length;
    $('#c-hint').textContent = st.ids.length ? `Durée totale : ${fmtT(total)} (+ 10 s pour se préparer).` + (fam.size < 4 && !f.amrap ? ' Astuce : un exercice par famille pour une séance équilibrée.' : '') : 'Ajoute au moins un exercice.';
    lazyThumbs(list);
  }
  $('#c-fmts').querySelectorAll('[data-f]').forEach(b => (b.onclick = () => { applyFormat(b.dataset.f); changed(); }));
  // choix des exercices
  const sheet = $('#c-sheet');
  const close = () => { sheet.hidden = true; render(); };
  sheet.querySelector('.sheet-x').onclick = close;
  sheet.onclick = ev => { if (ev.target === sheet) close(); };
  $('#c-add').onclick = () => {
    $('#c-sheet-body').innerHTML = `<p class="muted small">Touche un exercice pour l’ajouter à la fin du circuit (plusieurs fois si tu veux).</p>` + AXES.map(a => `
      <div class="level-head"><span class="level-badge zone-badge" style="background:${a.couleur}">${a.ico}</span><div><h2>${esc(a.titre)}</h2></div></div>
      <div class="grid el-grid">${EXERCICES.filter(e => e.axe === a.id).map(e => `
        <button class="el-card pick-card" data-add="${e.id}" style="--fc:${a.couleur}">
          <canvas data-anim="${e.anim}" data-accent="${a.couleur}" aria-hidden="true"></canvas>
          <span class="pick-n" data-n="${e.id}"></span>
          <div class="el-body"><h3>${esc(e.nom)}</h3>${zoneTag(e.zone)}</div></button>`).join('')}</div>`).join('');
    const counts = () => sheet.querySelectorAll('[data-n]').forEach(s => { const n = st.ids.filter(x => x === s.dataset.n).length; s.textContent = n ? '✓ ' + n : ''; s.closest('.pick-card').classList.toggle('on', !!n); });
    sheet.querySelectorAll('[data-add]').forEach(b => (b.onclick = () => { st.ids.push(b.dataset.add); st.reps.push(null); saveCirc(st); counts(); }));
    counts();
    sheet.hidden = false;
    sheet.querySelector('.sheet-box').scrollTop = 0;
    lazyThumbs(sheet);
  };
  $('#c-rand').onclick = () => {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    st.ids = ZONE_ORDER.map(z => pick(EXERCICES.filter(e => e.zone === z)).id);
    st.reps = st.ids.map(() => null);
    changed();
  };
  $('#c-clear').onclick = () => { st.ids = []; st.reps = []; changed(); };
  $('#c-link').onclick = async () => {
    const url = location.href.split('#')[0] + lienCircuit(st);
    try { await navigator.clipboard.writeText(url); $('#c-link').textContent = '✓ Lien copié'; } catch { prompt('Copie ce lien :', url); }
    setTimeout(() => { const b = $('#c-link'); if (b) b.textContent = '🔗 Copier le lien'; }, 2000);
  };
  $('#c-go').onclick = () => runTimer(st);
  render();
}

// sons du minuteur (créés au premier toucher : obligatoire sur tablette)
const audio = {
  ctx: null,
  init() { try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch { this.ctx = null; } },
  beep(freq = 880, dur = 0.15) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.35, c.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur + 0.02);
  },
};

const KIND = {
  prep: { label: 'Prépare-toi', col: '#facc15' },
  effort: { label: 'Effort', col: '#f43f5e' },
  emom: { label: 'Effort (EMOM)', col: '#f43f5e' },
  amrap: { label: 'AMRAP', col: '#f43f5e' },
  recup: { label: 'Récupération', col: '#22c55e' },
  repos: { label: 'Repos entre les tours', col: '#3b82f6' },
  fin: { label: 'Terminé', col: '#a78bfa' },
};

function runTimer(st) {
  audio.init();
  const steps = buildSteps(st);
  const f = FORMATS.find(x => x.id === st.format) || FORMATS[0];
  const ov = document.createElement('div');
  ov.className = 'timer';
  ov.innerHTML = `
    <div class="tm-top">
      <div class="tm-where"><span id="tm-where"></span><div class="tm-dots" id="tm-dots"></div></div>
      <button class="tm-x" aria-label="Arrêter le minuteur et fermer"><b>✕</b> Arrêter</button>
    </div>
    <div class="tm-main">
      <div class="tm-info">
        <div class="tm-phase" id="tm-phase"></div>
        <div class="tm-time" id="tm-time">0</div>
        <div class="tm-bar"><i id="tm-bar"></i></div>
        <div class="tm-ex"><small id="tm-sub"></small><b id="tm-name"></b><span class="tm-reps" id="tm-reps"></span></div>
        <div class="tm-extra" id="tm-extra"></div>
      </div>
      <div class="tm-anim" id="tm-anim"></div>
    </div>
    <div class="tm-ctrls">
      <button id="tm-prev" aria-label="Étape précédente">⏮</button>
      <button id="tm-play" class="tm-play" aria-label="Pause">⏸</button>
      <button id="tm-next" aria-label="Étape suivante">⏭</button>
    </div>`;
  document.body.append(ov);
  document.body.classList.add('timer-on');
  let wake = null;
  try { navigator.wakeLock?.request('screen').then(w => (wake = w)).catch(() => {}); } catch { /* pas de verrou d'écran */ }
  let idx = -1, left = 0, paused = false, last = performance.now(), raf = 0, shownEx = null, lastSec = null, amrapTours = 0;
  const tPlayers = [];
  const showAnim = id => {
    if (id === shownEx) return;
    shownEx = id;
    tPlayers.forEach(p => p.destroy()); tPlayers.length = 0;
    const el = $('#tm-anim', ov); el.innerHTML = '';
    const e = id && exById(id);
    if (!e) return;
    const def = animDef(e.anim);
    if (!def) { el.innerHTML = '<div class="no-anim">Animation à venir</div>'; return; }
    try { tPlayers.push(new Player(el, { id: e.anim, def, accent: axeById(e.axe).couleur, view: 'trois', compact: true })); } catch { el.innerHTML = '<div class="no-anim">Animation à venir</div>'; }
  };
  const go = i => {
    idx = Math.max(0, Math.min(steps.length - 1, i));
    const s = steps[idx];
    left = s.dur; lastSec = null;
    const K = KIND[s.kind];
    ov.style.setProperty('--tc', K.col);
    $('#tm-phase', ov).textContent = K.label;
    const effSteps = steps.filter(x => x.kind === 'effort' || x.kind === 'emom' || x.kind === 'amrap');
    const k = effSteps.indexOf(s);
    const passed = steps.slice(0, idx).filter(x => effSteps.includes(x)).length;
    $('#tm-dots', ov).innerHTML = effSteps.length <= 60 ? effSteps.map((x, j) => `<i class="${j < passed ? 'done' : ''} ${x === s ? 'now' : ''}"></i>`).join('') : '';
    $('#tm-where', ov).textContent = s.kind === 'fin' ? '' : f.amrap ? `${f.nom} · ${st.ids.length} exercices` : s.t ? `Tour ${s.t}/${st.tours}${s.i !== undefined ? ` · exercice ${s.i + 1}/${st.ids.length}` : ''}` : '';
    const e = s.ex && exById(s.ex);
    $('#tm-sub', ov).textContent = s.kind === 'recup' || s.kind === 'repos' || s.kind === 'prep' ? 'Ensuite' : '';
    $('#tm-name', ov).textContent = s.kind === 'fin' ? 'Bravo !' : e ? e.nom : '';
    const nR = s.kind === 'fin' || s.kind === 'amrap' ? null : (st.reps || [])[s.n];
    $('#tm-reps', ov).textContent = s.kind === 'fin' || s.kind === 'amrap' ? '' : repsTxt(nR);
    $('#tm-reps', ov).classList.toggle('on', !!nR);
    const extra = $('#tm-extra', ov);
    if (s.kind === 'amrap') {
      extra.innerHTML = `<ol class="tm-list">${st.ids.map((id, j) => `<li><button data-show="${id}" class="${j === 0 ? 'on' : ''}">${esc(exById(id).nom)}${st.reps[j] ? ` <b>× ${st.reps[j]}</b>` : ''}</button></li>`).join('')}</ol>
        <button class="tm-tour" id="tm-tour">＋1 tour <b>${amrapTours}</b></button>`;
      extra.querySelectorAll('[data-show]').forEach(b => (b.onclick = () => { extra.querySelectorAll('[data-show]').forEach(x => x.classList.toggle('on', x === b)); showAnim(b.dataset.show); $('#tm-name', ov).textContent = exById(b.dataset.show).nom; }));
      $('#tm-tour', ov).onclick = () => { amrapTours++; $('#tm-tour', ov).querySelector('b').textContent = amrapTours; };
    } else if (s.kind === 'emom') extra.textContent = 'Fais tes répétitions, puis récupère jusqu’à la fin de la minute.';
    else if (s.kind === 'fin') extra.innerHTML = `${f.amrap ? `<p>Tours réalisés : <b>${amrapTours}</b></p>` : ''}<p>Prends ton pouls et note ton ressenti (RPE).</p><a class="chip" href="#/pouls">💓 Pouls et RPE</a>`;
    else extra.textContent = '';
    showAnim(s.kind === 'fin' ? null : s.ex);
    if (s.kind === 'fin') { $('#tm-time', ov).textContent = '🏁'; $('#tm-bar', ov).style.width = '100%'; audio.beep(523, 0.25); setTimeout(() => audio.beep(784, 0.5), 260); }
    else if (i > 0) audio.beep(s.kind === 'effort' || s.kind === 'emom' || s.kind === 'amrap' ? 988 : 660, 0.45);
  };
  const tick = now => {
    const dt = (now - last) / 1000; last = now;
    const s = steps[idx];
    if (!paused && s.kind !== 'fin') {
      left -= dt;
      const sec = Math.ceil(left);
      if (sec !== lastSec) {
        lastSec = sec;
        $('#tm-time', ov).textContent = sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : Math.max(0, sec);
        if (sec <= 3 && sec >= 1) audio.beep(880, 0.12);
      }
      $('#tm-bar', ov).style.width = `${(1 - Math.max(0, left) / s.dur) * 100}%`;
      if (left <= 0) go(idx + 1);
    }
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    tPlayers.forEach(p => p.destroy());
    try { wake?.release(); } catch { /* déjà relâché */ }
    ov.remove();
    document.body.classList.remove('timer-on');
    document.removeEventListener('keydown', onKey);
    timerStop = null;
  };
  const onKey = ev => { if (ev.key === 'Escape') stop(); if (ev.key === ' ') { ev.preventDefault(); $('#tm-play', ov).click(); } };
  document.addEventListener('keydown', onKey);
  $('.tm-x', ov).onclick = stop;
  $('#tm-play', ov).onclick = () => { paused = !paused; $('#tm-play', ov).textContent = paused ? '▶' : '⏸'; ov.classList.toggle('paused', paused); };
  $('#tm-prev', ov).onclick = () => go(idx - 1);
  $('#tm-next', ov).onclick = () => go(idx + 1);
  timerStop = stop;
  go(0);
  raf = requestAnimationFrame(tick);
}

function pageNotFound() {
  setAccent('#f59e0b');
  app.innerHTML = `<div class="page-head" style="margin-top:30px"><div><h1>Oups</h1><p>Cette page n’existe pas. <a href="#/">Retour à l’accueil</a></p></div></div>`;
}

// ------------------------------------------------------------------ navigation
function route() {
  cleanup();
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const [a, b, c] = path.split('/');
  document.querySelectorAll('[data-nav]').forEach(x => x.classList.toggle('on', (x.dataset.nav === 'home' && (!a || a === 'axe' || a === 'exercice' || a === 'zone')) || x.dataset.nav === a || (x.dataset.nav === 'carnet' && ['connexion', 'carnet', 'admin'].includes(a))));
  if (!a) pageHome();
  else if (a === 'axe') pageAxe(b, c, new URLSearchParams(query || '').get('c'));
  else if (a === 'zone') pageZone(b);
  else if (a === 'exercice') pageExercice(b);
  else if (a === 'circuit') pageCircuit(b, query);
  else if (a === 'seance') pageSeance();
  else if (a === 'pouls') pagePouls();
  else if (a === 'securite') pageSecurite();
  else if (a === 'anatomie') pageAnatomie(app, setAccent, b);
  else if (a === 'connexion') pageConnexion();
  else if (a === 'carnet') pageCarnet(b, c);
  else if (a === 'admin') pageAdmin(b, c);
  else pageNotFound();
  const titles = { axe: axeById(b)?.titre, zone: ZONES[b]?.nom, exercice: exById(b)?.nom, circuit: 'Mon circuit', seance: 'Construire ma séance', pouls: 'Pouls et RPE', securite: 'Sécurité', anatomie: 'Anatomie', connexion: 'Connexion', carnet: 'Mon carnet', admin: 'Carnets des élèves' };
  document.title = (titles[a] ? titles[a] + ' · ' : '') + 'CrossFit EPS';
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
initCarnet({ app, $, esc, setAccent }).finally(route);
majMenu();

// ------------------------------------------------------------------ recherche
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const INDEX = EXERCICES.map(e => ({
  e, href: `#/exercice/${e.id}`,
  key: norm([e.nom, axeById(e.axe).titre, ZONES[e.zone].nom, ...e.muscles, ...(e.variantes || []).map(v => v.nom)].join(' ')),
}));
const layer = $('.search-layer'), input = $('.search-layer input'), results = $('.search-results');
let sel = 0;
function openSearch() { layer.hidden = false; input.value = ''; renderResults(); input.focus(); }
function closeSearch() { layer.hidden = true; }
function renderResults() {
  const words = norm(input.value.trim()).split(/\s+/).filter(Boolean);
  const hits = (words.length ? INDEX.filter(it => words.every(w => it.key.includes(w))) : INDEX.slice(0, 8)).slice(0, 30);
  sel = 0;
  results.innerHTML = hits.length ? hits.map((h, i) => `<li><a href="${h.href}" class="${i === 0 ? 'sel' : ''}"><span class="tag" style="background:${axeById(h.e.axe).couleur}">${axeById(h.e.axe).ico}</span><span>${esc(h.e.nom)}</span><small>${esc(ZONES[h.e.zone].nom)} · ${esc(h.e.muscles.join(', '))}</small></a></li>`).join('') : '<li class="empty">Aucun exercice trouvé.</li>';
}
$('.search-btn').onclick = openSearch;
layer.addEventListener('click', ev => { if (ev.target === layer || ev.target.closest('a')) closeSearch(); });
input.addEventListener('input', renderResults);
input.addEventListener('keydown', ev => {
  const links = [...results.querySelectorAll('a')];
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    sel = (sel + (ev.key === 'ArrowDown' ? 1 : -1) + links.length) % Math.max(1, links.length);
    links.forEach((l, i) => l.classList.toggle('sel', i === sel)); ev.preventDefault();
  } else if (ev.key === 'Enter' && links[sel]) { location.hash = links[sel].getAttribute('href'); closeSearch(); }
  else if (ev.key === 'Escape') closeSearch();
});
document.addEventListener('keydown', ev => {
  if (ev.key === '/' && layer.hidden && !document.body.classList.contains('timer-on') && !/input|textarea/i.test(document.activeElement.tagName)) { ev.preventDefault(); openSearch(); }
  if (ev.key === 'Escape' && !layer.hidden) closeSearch();
});

// ------------------------------------------------------------------ bouton cœur (accès rapide au pouls), toujours en bas à droite
// Il se cache quand on fait défiler vers le bas et revient dès qu'on remonte (demande de Gabin 02/12/2026).
const coeur = $('.fab-coeur');
if (coeur) {
  let dernierY = window.scrollY, cumul = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY, d = y - dernierY;
    dernierY = y;
    cumul = Math.sign(d) === Math.sign(cumul) ? cumul + d : d;      // ignore les petits tremblements du doigt
    if (miniPouls && !miniPouls.hidden) return;                        // panneau ouvert : le cœur reste là
    if (y < 80 || cumul < -12) coeur.classList.remove('cache');
    else if (cumul > 12) coeur.classList.add('cache');
  }, { passive: true });
  const majCoeur = () => { coeur.hidden = location.hash.startsWith('#/pouls'); coeur.classList.remove('cache'); fermerMini(); };
  window.addEventListener('hashchange', majCoeur);

  // ---- mini « Mon pouls » : un panneau en bas à droite (15 s + battements comptés × 4), sans quitter la page
  // (demande de Gabin 02/12/2026 : version miniature de la page Pouls et RPE, sans le RPE)
  let miniPouls = null, iv = null;
  function fermerMini() {
    if (iv && miniPouls) {   // fermé pendant le compte à rebours : on remet le minuteur à zéro
      const go = miniPouls.querySelector('#mp-go'), compte = miniPouls.querySelector('#mp-compte');
      go.disabled = false; go.textContent = '▶ 15 s'; compte.textContent = '15'; compte.classList.remove('on');
    }
    clearInterval(iv); iv = null;
    if (miniPouls) miniPouls.hidden = true;
    coeur.classList.remove('ouvert'); coeur.setAttribute('aria-expanded', 'false');
  }
  const ouvrirMini = () => {
    if (!miniPouls) {
      miniPouls = document.createElement('div');
      miniPouls.className = 'mini-pouls';
      miniPouls.setAttribute('role', 'dialog');
      miniPouls.setAttribute('aria-label', 'Prendre mon pouls');
      miniPouls.innerHTML = `
        <div class="mp-tete"><b>❤️ Mon pouls</b><button class="mp-x" aria-label="Fermer">✕</button></div>
        <p class="mp-aide">Deux doigts sur le poignet ou le cou, puis lance les 15 secondes et compte.</p>
        <button class="mp-go" id="mp-go">▶ 15 s</button>
        <div class="mp-compte" id="mp-compte" aria-live="polite">15</div>
        <div class="mp-saisie"><span>J’ai compté</span>
          <button data-pas="-1" aria-label="Un de moins">−</button>
          <input id="mp-n" type="number" inputmode="numeric" min="0" max="300" placeholder="?" aria-label="Battements comptés en 15 secondes">
          <button data-pas="1" aria-label="Un de plus">+</button></div>
        <p class="mp-res" id="mp-res"></p>`;
      document.body.append(miniPouls);
      const go = miniPouls.querySelector('#mp-go'), compte = miniPouls.querySelector('#mp-compte'), n = miniPouls.querySelector('#mp-n'), res = miniPouls.querySelector('#mp-res');
      const calc = () => {
        const v = Math.max(0, Math.round(Number(n.value) || 0));
        res.innerHTML = n.value === '' ? ''
          : v > 60 ? `⚠️ ${v} en 15 s, c’est impossible : compte bien 15 secondes seulement`
            : `${v} × 4 = <b>${v * 4}</b> battements par minute`;
      };
      n.oninput = calc;
      miniPouls.querySelectorAll('[data-pas]').forEach(b => (b.onclick = () => { n.value = Math.max(0, Math.min(300, (Number(n.value) || (b.dataset.pas > 0 ? 0 : 1)) + +b.dataset.pas)); calc(); }));
      miniPouls.querySelector('.mp-x').onclick = fermerMini;
      go.onclick = () => {
        audio.init();
        clearInterval(iv);
        const t0 = performance.now();
        compte.textContent = 15; compte.classList.add('on'); go.disabled = true; audio.beep(880, 0.25);
        iv = setInterval(() => {
          const l = 15 - Math.floor((performance.now() - t0) / 1000);
          compte.textContent = Math.max(0, l);
          if (l <= 0) { clearInterval(iv); iv = null; audio.beep(660, 0.6); compte.textContent = 'Stop !'; compte.classList.remove('on'); go.disabled = false; go.textContent = '↻ 15 s'; }
        }, 100);
      };
      // toucher à côté du panneau le ferme
      document.addEventListener('pointerdown', ev => { if (miniPouls && !miniPouls.hidden && !miniPouls.contains(ev.target) && !coeur.contains(ev.target)) fermerMini(); });
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && miniPouls && !miniPouls.hidden) fermerMini(); });
    }
    miniPouls.hidden = false;
    coeur.classList.add('ouvert'); coeur.classList.remove('cache'); coeur.setAttribute('aria-expanded', 'true');
  };
  coeur.addEventListener('click', ev => { ev.preventDefault(); if (miniPouls && !miniPouls.hidden) fermerMini(); else ouvrirMini(); });
  majCoeur();
}

window.__gymReady = true;
