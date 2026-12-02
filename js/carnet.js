// Comptes élèves et « Mon carnet de CrossFit » (+ espace professeur).
// Tout passe par des fonctions Supabase (supabase/crossfit-carnet.sql) : les tables sont fermées au public,
// chaque fonction vérifie le jeton de session. Données d'élèves mineurs : rien n'est envoyé ailleurs.
import { PAGES } from './data/carnet.js';
import { EXERCICES } from './data/exercices.js';

const SUPA = { url: 'https://vvsmienmspftdzqykhnt.supabase.co', key: 'sb_publishable_D0cEBEyEtCTA6Ys1xsQKoA_-uN-BEEN' };
const KEY = 'crossfiteps:session';
let ctx = null;          // { app, $, esc, setAccent }
let moi = null;          // { jeton, prenom, nom, admin }

// ------------------------------------------------------------------ session (tablettes partagées : sessionStorage par défaut)
function lireSession() {
  for (const st of [sessionStorage, localStorage]) {
    try { const s = JSON.parse(st.getItem(KEY) || 'null'); if (s && s.jeton) return s; } catch { /* stockage indisponible */ }
  }
  return null;
}
function garderSession(s, longue) {
  try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* */ }
  if (!s) return;
  try { (longue ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s)); } catch { /* navigation privée : session en mémoire seulement */ }
}
export const connecte = () => moi;

async function rpc(nom, args) {
  const r = await fetch(`${SUPA.url}/rest/v1/rpc/${nom}`, {
    method: 'POST',
    headers: { apikey: SUPA.key, Authorization: 'Bearer ' + SUPA.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const txt = await r.text();
  let data = null;
  try { data = JSON.parse(txt); } catch { /* */ }
  if (!r.ok) {
    const msg = (data && (data.message || data.hint)) || 'Problème de connexion au serveur';
    const err = new Error(msg); err.session = /session/.test(msg); throw err;
  }
  if (data && data.erreur) throw new Error(data.erreur);
  return data;
}
const appel = async (nom, args = {}) => {
  try { return await rpc(nom, { p_jeton: moi && moi.jeton, ...args }); }
  catch (e) { if (e.session) { deconnecterLocal(); location.hash = '#/connexion'; } throw e; }
};
function deconnecterLocal() { moi = null; garderSession(null); majMenu(); }

// ------------------------------------------------------------------ menu
export function majMenu() {
  const a = document.querySelector('[data-nav="carnet"]');
  if (!a) return;
  a.href = moi ? (moi.admin ? '#/admin' : '#/carnet') : '#/connexion';
  a.querySelector('.nav-d').textContent = moi ? (moi.admin ? 'Carnets des élèves' : 'Mon carnet de CrossFit') : 'Se connecter';
  a.querySelector('.nav-m').textContent = moi ? (moi.admin ? 'Carnets' : 'Mon carnet') : 'Connexion';
}

export async function initCarnet(c) {
  ctx = c;
  const s = lireSession();
  if (s) {
    moi = s;
    majMenu();
    try { moi = { ...s, ...(await rpc('crossfit_moi', { p_jeton: s.jeton })) }; } catch (e) { if (e.session) deconnecterLocal(); }
  }
  majMenu();
}

// ------------------------------------------------------------------ connexion / inscription
export function pageConnexion() {
  const { app, $, esc, setAccent } = ctx;
  setAccent('#22c55e');
  if (moi) { location.replace(moi.admin ? '#/admin' : '#/carnet'); return; }
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav>
    <div class="page-head page-enter"><div><h1>Mon carnet <em>de CrossFit</em></h1>
      <p>Connecte-toi pour remplir ton carnet. La première fois, crée ton compte : ton prénom, ton nom et un mot de passe que tu choisis (et que tu retiens !).</p></div></div>
    <div class="auth page-enter">
      <div class="auth-tabs" role="tablist">
        <button role="tab" aria-selected="true" data-tab="connexion">Je me connecte</button>
        <button role="tab" aria-selected="false" data-tab="inscription">Je crée mon compte</button>
      </div>
      <form class="panel auth-form" id="auth-form" autocomplete="off">
        <label><span>Prénom</span><input name="prenom" required maxlength="40" autocomplete="off" autocapitalize="words"></label>
        <label><span>Nom de famille</span><input name="nom" required maxlength="40" autocomplete="off" autocapitalize="words"></label>
        <label><span>Mot de passe</span><input name="mdp" type="password" required minlength="4" maxlength="72" autocomplete="off"></label>
        <label class="auth-confirm" hidden><span>Retape le mot de passe</span><input name="mdp2" type="password" maxlength="72" autocomplete="off"></label>
        <label class="auth-check"><input type="checkbox" name="longue"><span>Rester connecté sur cet appareil <small class="muted">(seulement sur ta tablette ou ton téléphone personnel, jamais sur une tablette du lycée)</small></span></label>
        <button type="submit" class="seq-go auth-go">Se connecter</button>
        <p class="auth-msg" id="auth-msg" role="status"></p>
      </form>
      <p class="muted small auth-privacy">🔒 Ton carnet n’est visible que par toi et par ton professeur. Ton mot de passe est chiffré : personne ne peut le lire. Tes réponses restent dans la base de données du site et ne servent à rien d’autre.</p>
    </div>`;
  const form = $('#auth-form');
  let mode = 'connexion';
  const setMode = m => {
    mode = m;
    app.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === m)));
    form.querySelector('.auth-confirm').hidden = m !== 'inscription';
    form.querySelector('.auth-go').textContent = m === 'inscription' ? 'Créer mon compte' : 'Se connecter';
    $('#auth-msg').textContent = '';
  };
  app.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => setMode(b.dataset.tab)));
  form.onsubmit = async ev => {
    ev.preventDefault();
    const fd = new FormData(form);
    const prenom = (fd.get('prenom') || '').trim(), nom = (fd.get('nom') || '').trim(), mdp = fd.get('mdp') || '';
    const longue = !!fd.get('longue');
    const msg = $('#auth-msg');
    if (!prenom || !nom) { msg.textContent = 'Écris ton prénom et ton nom.'; return; }
    if (mdp.length < 4) { msg.textContent = 'Le mot de passe doit faire au moins 4 caractères.'; return; }
    if (mode === 'inscription' && mdp !== fd.get('mdp2')) { msg.textContent = 'Les deux mots de passe ne sont pas pareils.'; return; }
    const btn = form.querySelector('.auth-go');
    btn.disabled = true; msg.textContent = '…';
    try {
      const r = await rpc(mode === 'inscription' ? 'crossfit_inscription' : 'crossfit_connexion', { p_prenom: prenom, p_nom: nom, p_mdp: mdp, p_longue: longue });
      moi = r;
      garderSession(r, longue);
      majMenu();
      location.hash = r.admin ? '#/admin' : '#/carnet';
    } catch (e) {
      btn.disabled = false;
      msg.textContent = e.message;
    }
  };
}

function boutonsCompte() {
  return `<div class="carnet-who"><span>👤 <b>${ctx.esc(moi.prenom)} ${ctx.esc(moi.nom)}</b>${moi.admin ? ' · professeur' : ''}</span>
    <button class="chip" id="cf-mdp">🔑 Changer mon mot de passe</button>
    <button class="chip cf-out" id="cf-out">Se déconnecter</button>
    <button class="chip cf-out" id="cf-partout" title="Ferme aussi les sessions restées ouvertes sur d’autres tablettes">Se déconnecter partout</button></div>`;
}
function brancherCompte() {
  const { $ } = ctx;
  $('#cf-out').onclick = async () => { try { await rpc('crossfit_deconnexion', { p_jeton: moi.jeton }); } catch { /* */ } deconnecterLocal(); location.hash = '#/connexion'; };
  $('#cf-partout').onclick = async () => { try { await rpc('crossfit_deconnexion_partout', { p_jeton: moi.jeton }); } catch { /* */ } deconnecterLocal(); location.hash = '#/connexion'; };
  $('#cf-mdp').onclick = async () => {
    const ancien = prompt('Ton mot de passe actuel :'); if (ancien === null) return;
    const nouveau = prompt('Ton nouveau mot de passe (4 caractères minimum) :'); if (!nouveau) return;
    try { await appel('crossfit_changer_mdp', { p_ancien: ancien, p_nouveau: nouveau }); alert('Mot de passe changé ✓'); } catch (e) { alert(e.message); }
  };
}

// ------------------------------------------------------------------ le carnet de l'élève
const EX_NOMS = [...new Set(EXERCICES.map(e => e.nom))].sort((a, b) => a.localeCompare(b, 'fr'));

function champ(col, val, nomChamp, lecture) {
  const v = val ?? '';
  const esc = ctx.esc;
  if (lecture) {
    if (col.type === 'pouls' && v !== '') return `${esc(v)} <small class="muted">(${Number(v) * 4}/min)</small>`;
    return v === '' ? '<span class="muted">—</span>' : esc(v);
  }
  if (col.type === 'niveau') return `<div class="niv-pick" role="radiogroup" aria-label="${esc(col.label)}">${['−', '=', '+'].map(n => `<label><input type="radio" name="${nomChamp}" value="${n}" ${v === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
  if (col.type === 'rpe') return `<select name="${nomChamp}" aria-label="${esc(col.label)}"><option value=""></option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option ${String(v) === String(n) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  if (col.type === 'pouls') return `<div class="pouls-in"><input name="${nomChamp}" type="number" inputmode="numeric" min="0" max="80" value="${esc(v)}" aria-label="${esc(col.label)}"><small class="muted" data-x4>${v !== '' ? `= ${Number(v) * 4}/min` : ''}</small></div>`;
  if (col.type === 'exercice') return `<input name="${nomChamp}" list="cf-exos" maxlength="60" value="${esc(v)}" aria-label="${esc(col.label)}">`;
  return `<input name="${nomChamp}" maxlength="200" value="${esc(v)}" aria-label="${esc(col.label)}">`;
}

/** HTML d'une page de carnet (formulaire, ou lecture seule pour le professeur). */
function pageHTML(p, donnees = {}, lecture = false) {
  const esc = ctx.esc;
  return p.blocs.map(b => {
    if (b.type === 'texte') {
      const v = donnees[b.id] ?? '';
      return `<div class="cf-bloc"><h3>${esc(b.label)}</h3>${lecture ? `<p class="cf-lu">${v ? esc(v) : '<span class="muted">—</span>'}</p>` : `<textarea name="${b.id}" rows="3" maxlength="1500">${esc(v)}</textarea>`}</div>`;
    }
    const t = donnees[b.id] || {};
    return `<div class="cf-bloc">${b.titre ? `<h3>${esc(b.titre)}</h3>` : ''}
      <div class="cf-table" style="--cols:${b.colonnes.length}">
        <div class="cf-row cf-head"><span></span>${b.colonnes.map(c => `<span>${esc(c.label)}</span>`).join('')}</div>
        ${b.lignes.map((l, i) => `<div class="cf-row"><b>${esc(l)}</b>${b.colonnes.map(c => `<span class="cf-cell" data-l="${esc(c.label)}">${champ(c, (t[i] || {})[c.id], `${b.id}.${i}.${c.id}`, lecture)}</span>`).join('')}</div>`).join('')}
      </div></div>`;
  }).join('');
}

/** Lit le formulaire → { bloc: { ligne: { colonne: valeur } } ou texte }. */
function lireForm(form, p) {
  const out = {};
  const fd = new FormData(form);
  for (const b of p.blocs) {
    if (b.type === 'texte') { const v = (fd.get(b.id) || '').trim(); if (v) out[b.id] = v; continue; }
    const t = {};
    b.lignes.forEach((_, i) => {
      const row = {};
      for (const c of b.colonnes) { const v = (fd.get(`${b.id}.${i}.${c.id}`) || '').toString().trim(); if (v) row[c.id] = c.type === 'pouls' ? Math.max(0, Math.min(80, Number(v) || 0)) : v; }
      if (Object.keys(row).length) t[i] = row;
    });
    if (Object.keys(t).length) out[b.id] = t;
  }
  return out;
}

let carnetCache = null;
export async function pageCarnet(pageId) {
  const { app, $, esc, setAccent } = ctx;
  setAccent('#22c55e');
  if (!moi) { location.replace('#/connexion'); return; }
  app.innerHTML = `<nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav><p class="muted">Chargement de ton carnet…</p>`;
  try { carnetCache = await appel('crossfit_carnet'); } catch (e) { app.innerHTML = `<div class="page-head"><div><h1>Oups</h1><p>${esc(e.message)}</p></div></div>`; return; }
  const p = PAGES.find(x => x.id === pageId);
  if (!p) {
    app.innerHTML = `
      <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav>
      <div class="page-head page-enter"><div><h1>Mon carnet <em>de CrossFit</em></h1><p>Une page par séance. Remplis celle que ton professeur te demande.</p></div></div>
      ${boutonsCompte()}
      <div class="grid info-grid page-enter">${PAGES.map(q => {
        const d = carnetCache[q.id];
        return `<a class="info-card" href="#/carnet/${q.id}"><span class="ico">${d ? '✅' : '📝'}</span><div><h3>${esc(q.titre)}</h3><p>${esc(q.sous)} · ${d ? 'remplie le ' + new Date(d.maj).toLocaleDateString('fr-FR') : 'à remplir'}</p></div></a>`;
      }).reverse().join('')}</div>`;
    brancherCompte();
    return;
  }
  const d = (carnetCache[p.id] || {}).donnees || {};
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/carnet">Mon carnet</a> › <span>${esc(p.titre)}</span></nav>
    <div class="page-head page-enter"><div><h1>${esc(p.titre)}</h1><p>${esc(p.sous)} · <b>${esc(moi.prenom)} ${esc(moi.nom)}</b></p></div></div>
    <form class="panel cf-page page-enter" id="cf-form" autocomplete="off">
      <label class="cf-date"><span>Date</span><input type="date" name="date" value="${esc(d.date || new Date().toISOString().slice(0, 10))}"></label>
      <p class="cf-consigne">${esc(p.consigne)}</p>
      ${pageHTML(p, d)}
      <datalist id="cf-exos">${EX_NOMS.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="cf-save"><button type="submit" class="seq-go">💾 Enregistrer</button><span class="muted" id="cf-etat" role="status">${carnetCache[p.id] ? 'Enregistré ✓' : ''}</span></div>
    </form>`;
  const form = $('#cf-form'), etat = $('#cf-etat');
  let minuterie = null, enCours = false, encore = false;
  const enregistrer = async () => {
    if (enCours) { encore = true; return; }
    enCours = true; etat.textContent = 'Enregistrement…';
    const donnees = { ...lireForm(form, p), date: form.date.value };
    try { await appel('crossfit_enregistrer', { p_page: p.id, p_donnees: donnees }); etat.textContent = 'Enregistré ✓ ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { etat.textContent = '⚠️ Pas enregistré : ' + e.message; }
    enCours = false;
    if (encore) { encore = false; enregistrer(); }
  };
  // enregistrement automatique 1,5 s après la dernière modification
  form.addEventListener('input', ev => {
    const x4 = ev.target.closest('.pouls-in')?.querySelector('[data-x4]');
    if (x4) x4.textContent = ev.target.value ? `= ${Number(ev.target.value) * 4}/min` : '';
    etat.textContent = 'Modifications…';
    clearTimeout(minuterie); minuterie = setTimeout(enregistrer, 1500);
  });
  form.onsubmit = ev => { ev.preventDefault(); clearTimeout(minuterie); enregistrer(); };
}

// ------------------------------------------------------------------ espace professeur
export async function pageAdmin(vue, id) {
  const { app, $, esc, setAccent } = ctx;
  setAccent('#a78bfa');
  if (!moi) { location.replace('#/connexion'); return; }
  if (!moi.admin) { location.replace('#/carnet'); return; }
  app.innerHTML = `<nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Carnets des élèves</span></nav><p class="muted">Chargement…</p>`;
  let eleves;
  try { eleves = await appel('crossfit_admin_liste'); } catch (e) { app.innerHTML = `<div class="page-head"><div><h1>Oups</h1><p>${esc(e.message)}</p></div></div>`; return; }
  const date = s => s ? new Date(s).toLocaleDateString('fr-FR') : '—';
  // un élève
  if (vue === 'eleve') {
    const el = eleves.find(x => x.id === id);
    if (!el) { app.innerHTML = '<p>Élève introuvable.</p>'; return; }
    app.innerHTML = `
      <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/admin">Carnets des élèves</a> › <span>${esc(el.prenom)} ${esc(el.nom)}</span></nav>
      <div class="page-head page-enter"><div><h1>${esc(el.prenom)} <em>${esc(el.nom)}</em></h1><p>Compte créé le ${date(el.cree)} · dernière connexion ${date(el.connexion)}</p></div></div>
      <div class="carnet-who"><button class="chip" id="ad-mdp">🔑 Nouveau mot de passe</button><button class="chip cf-out" id="ad-del">🗑 Supprimer ce compte</button></div>
      ${PAGES.map(p => {
        const d = el.pages[p.id];
        return `<section class="panel cf-page"><h2>${esc(p.titre)}</h2>${d ? `<p class="muted small">Date : ${esc(d.donnees.date || '—')} · enregistré le ${date(d.maj)}</p>${pageHTML(p, d.donnees, true)}` : '<p class="muted">Pas encore remplie.</p>'}</section>`;
      }).join('')}`;
    $('#ad-mdp').onclick = async () => {
      const n = prompt(`Nouveau mot de passe pour ${el.prenom} ${el.nom} (4 caractères minimum) :`); if (!n) return;
      try { await appel('crossfit_admin_mdp', { p_compte: el.id, p_nouveau: n }); alert('Mot de passe changé ✓ Donne-le à l’élève.'); } catch (e) { alert(e.message); }
    };
    $('#ad-del').onclick = async () => {
      if (!confirm(`Supprimer définitivement le compte et tout le carnet de ${el.prenom} ${el.nom} ? On ne pourra pas revenir en arrière.`)) return;
      try { await appel('crossfit_admin_supprimer', { p_compte: el.id }); location.hash = '#/admin'; } catch (e) { alert(e.message); }
    };
    return;
  }
  // une page, toute la classe
  if (vue === 'page') {
    const p = PAGES.find(x => x.id === id);
    if (!p) { app.innerHTML = '<p>Page introuvable.</p>'; return; }
    const remplis = eleves.filter(e => e.pages[p.id]);
    app.innerHTML = `
      <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/admin">Carnets des élèves</a> › <span>${esc(p.titre)}</span></nav>
      <div class="page-head page-enter"><div><h1>${esc(p.titre)}</h1><p>${remplis.length} élève(s) sur ${eleves.length} ont rempli cette page.</p></div></div>
      ${remplis.map(e => `<section class="panel cf-page"><h2><a href="#/admin/eleve/${e.id}">${esc(e.prenom)} ${esc(e.nom)}</a></h2><p class="muted small">Date : ${esc(e.pages[p.id].donnees.date || '—')}</p>${pageHTML(p, e.pages[p.id].donnees, true)}</section>`).join('') || '<p class="muted">Personne pour l’instant.</p>'}`;
    return;
  }
  // liste
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Carnets des élèves</span></nav>
    <div class="page-head page-enter"><div><h1>Carnets <em>des élèves</em></h1><p>${eleves.length} élève(s) inscrit(s). Touche un élève pour lire son carnet, ou une page pour voir toute la classe.</p></div></div>
    ${boutonsCompte()}
    <div class="section-title"><h2>Par page</h2></div>
    <div class="grid info-grid">${PAGES.map(p => `<a class="info-card" href="#/admin/page/${p.id}"><span class="ico">📄</span><div><h3>${esc(p.titre)}</h3><p>${eleves.filter(e => e.pages[p.id]).length} / ${eleves.length} remplie(s)</p></div></a>`).join('')}</div>
    <div class="section-title"><h2>Par élève</h2><input class="ad-search" id="ad-q" type="search" placeholder="Chercher un élève…" aria-label="Chercher un élève"></div>
    <div class="ad-list" id="ad-list">${eleves.map(e => `<a class="ad-row" href="#/admin/eleve/${e.id}" data-k="${esc((e.prenom + ' ' + e.nom).toLowerCase())}"><b>${esc(e.nom)} ${esc(e.prenom)}</b><span>${Object.keys(e.pages).length} page(s) · connexion ${date(e.connexion)}</span><span class="arrow">›</span></a>`).join('') || '<p class="muted">Aucun élève inscrit pour l’instant.</p>'}</div>`;
  brancherCompte();
  $('#ad-q').oninput = ev => { const q = ev.target.value.toLowerCase().trim(); app.querySelectorAll('.ad-row').forEach(r => (r.hidden = q && !r.dataset.k.includes(q))); };
}
