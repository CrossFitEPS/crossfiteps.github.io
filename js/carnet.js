// Comptes élèves et « Mon carnet de CrossFit » (+ espace professeur).
// Tout passe par des fonctions Supabase (supabase/crossfit-carnet.sql) : les tables sont fermées au public,
// chaque fonction vérifie le jeton de session. Données d'élèves mineurs : rien n'est envoyé ailleurs.
import { PAGES } from './data/carnet.js';
import { EXERCICES } from './data/exercices.js';

const SUPA = { url: 'https://vvsmienmspftdzqykhnt.supabase.co', key: 'sb_publishable_D0cEBEyEtCTA6Ys1xsQKoA_-uN-BEEN' };
// Plusieurs élèves connectés sur la même tablette (demande de Gabin 02/12/2026 : 10 tablettes sur un partage de
// connexion, 5 élèves par tablette). Chaque élève garde SA session ; la tablette en retient la liste (sessionStorage :
// tout s'efface en fermant l'onglet) et un « élève actif ». Durées (demande de Gabin 03/12/2026) : élève déconnecté
// automatiquement au bout de 5 h (un camarade ne peut plus ouvrir son compte après le cours), professeur au bout d'un
// mois (gardé sur l'appareil, localStorage) ; case « C'est ma tablette » : 1 an (08/12/2026). Le serveur applique les mêmes durées (crossfit_ouvrir).
const KEY = 'crossfiteps:groupe';          // sessionStorage : { comptes: [{ jeton, prenom, nom, admin, fin }], actif }
const KEY_PERSO = 'crossfiteps:session';   // localStorage : le compte gardé sur l'appareil (professeur 1 mois, ou case « C'est ma tablette » 1 an)
const MAX_GROUPE = 6;
const DUREE_ELEVE = 5 * 3600e3, DUREE_PROF = 30 * 24 * 3600e3;
// case « C'est ma tablette, rester connecté » (demande de Gabin 08/12/2026) : 1 an, élève ou professeur, gardé sur l'appareil
const DUREE_PERSO = 365 * 24 * 3600e3;
const valide = c => c && c.jeton && !(c.fin && c.fin < Date.now());
let ctx = null;          // { app, $, esc, setAccent }
let groupe = [];         // comptes connectés sur cette tablette
let moi = null;          // compte actif (celui dont on montre le carnet)

const memeEleve = (a, b) => a.prenom.toLowerCase() === b.prenom.toLowerCase() && a.nom.toLowerCase() === b.nom.toLowerCase();
function sauverGroupe() {
  try { sessionStorage.setItem(KEY, JSON.stringify({ comptes: groupe.map(({ jeton, prenom, nom, admin, fin, perso }) => ({ jeton, prenom, nom, admin, fin, perso })), actif: groupe.indexOf(moi) })); } catch { /* navigation privée : en mémoire seulement */ }
}
function lireGroupe() {
  try {
    const g = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (g && Array.isArray(g.comptes) && g.comptes.filter(valide).length) { groupe = g.comptes.filter(valide); moi = groupe[g.actif] || groupe[0] || null; return; }
  } catch { /* */ }
  try { const s = JSON.parse(localStorage.getItem(KEY_PERSO) || 'null'); if (valide(s)) { groupe = [{ ...s, perso: true }]; moi = groupe[0]; } else if (s) localStorage.removeItem(KEY_PERSO); } catch { /* */ }
}
function ajouterCompte(r, longue = false) {
  const i = groupe.findIndex(c => memeEleve(c, r));
  const admin = !!r.admin;
  const perso = admin || longue;
  const c = { jeton: r.jeton, prenom: r.prenom, nom: r.nom, admin, perso, fin: Date.now() + (longue ? DUREE_PERSO : admin ? DUREE_PROF : DUREE_ELEVE) };
  if (i >= 0) groupe[i] = c; else groupe.push(c);
  moi = c;
  if (perso) { try { localStorage.setItem(KEY_PERSO, JSON.stringify({ jeton: c.jeton, prenom: c.prenom, nom: c.nom, admin, fin: c.fin })); } catch { /* */ } }
  sauverGroupe(); majMenu();
}
function retirerCompte(c) {
  groupe = groupe.filter(x => x !== c);
  // on compare aussi le jeton : après un rechargement de page, le compte gardé sur l'appareil doit partir quand même
  try { const s = JSON.parse(localStorage.getItem(KEY_PERSO) || 'null'); if (c.perso || (s && s.jeton === c.jeton)) localStorage.removeItem(KEY_PERSO); } catch { /* */ }
  if (moi === c) moi = groupe[0] || null;
  sauverGroupe(); majMenu();
}
function choisir(c) { moi = c; sauverGroupe(); majMenu(); }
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
/** Appel au nom d'un compte précis (par défaut l'élève actif) ; session expirée → ce compte est retiré de la tablette. */
const appel = async (nom, args = {}, compte = moi) => {
  try { return await rpc(nom, { p_jeton: compte && compte.jeton, ...args }); }
  catch (e) {
    if (e.session && compte) { retirerCompte(compte); if (!moi) location.hash = '#/connexion'; }
    throw e;
  }
};

// ------------------------------------------------------------------ enregistrements en attente (réseau fragile : partage de connexion)
// Chaque page modifiée est rangée ici sous le jeton de SON élève, puis envoyée ; en cas d'échec réseau on réessaie
// toutes les 5 s. Rien ne se perd si on change d'élève ou de page pendant l'envoi.
const attente = new Map();   // `${jeton}|${page}` → { compte, page, donnees, cb }
let envoiEnCours = false, relance = null;
function aEnvoyer(compte, page, donnees, cb) {
  attente.set(compte.jeton + '|' + page, { compte, page, donnees, cb });
  envoyer();
}
async function envoyer() {
  if (envoiEnCours) return;
  envoiEnCours = true;
  clearTimeout(relance);
  let echec = false;
  for (const [k, it] of [...attente]) {
    try {
      await appel('crossfit_enregistrer', { p_page: it.page, p_donnees: it.donnees }, it.compte);
      if (attente.get(k) === it) attente.delete(k);
      cacheDe(it.compte)[it.page] = { donnees: it.donnees, maj: new Date().toISOString() };
      it.cb && it.cb('ok');
    } catch (e) {
      if (e.session || /page|donn|trop|espace/i.test(e.message)) { attente.delete(k); it.cb && it.cb('erreur', e.message); }
      else { echec = true; it.cb && it.cb('reseau'); }
    }
  }
  envoiEnCours = false;
  if (echec) relance = setTimeout(envoyer, 5000);
  else if (attente.size) envoyer();
}
window.addEventListener('beforeunload', ev => { if (attente.size) { ev.preventDefault(); ev.returnValue = ''; } });
window.addEventListener('online', () => envoyer());

// carnets déjà chargés (un par élève) : changer d'élève est instantané
const caches = new Map();
const cacheDe = c => { if (!caches.has(c.jeton)) caches.set(c.jeton, {}); return caches.get(c.jeton); };

// ------------------------------------------------------------------ menu
export function majMenu() {
  const a = document.querySelector('[data-nav="carnet"]');
  if (!a) return;
  a.href = moi ? (moi.admin ? '#/admin' : '#/carnet') : '#/connexion';
  const n = groupe.length;
  a.querySelector('.nav-d').textContent = moi ? (moi.admin ? 'Carnets des élèves' : n > 1 ? `Carnets (${n})` : 'Mon carnet de CrossFit') : 'Se connecter';
  a.querySelector('.nav-m').textContent = moi ? (moi.admin ? 'Carnets' : n > 1 ? `Carnets (${n})` : 'Mon carnet') : 'Connexion';
}

export async function initCarnet(c) {
  ctx = c;
  lireGroupe();
  majMenu();
  // on vérifie les sessions gardées (expirées → retirées), sans bloquer l'affichage
  await Promise.all(groupe.map(async g => {
    try { Object.assign(g, await rpc('crossfit_moi', { p_jeton: g.jeton })); } catch (e) { if (e.session) retirerCompte(g); }
  }));
  sauverGroupe();
  majMenu();
  setInterval(purger, 60e3);
}
/** Toutes les minutes : les comptes dont le temps est écoulé (5 h élève, 1 mois professeur) quittent la tablette. */
function purger() {
  const fini = groupe.filter(c => !valide(c));
  if (!fini.length) return;
  for (const c of fini) { caches.delete(c.jeton); retirerCompte(c); }
  if (/^#\/(carnet|admin)/.test(location.hash)) {
    if (!moi) location.hash = '#/connexion'; else window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}

/** Bandeau « sur cette tablette » : un bouton par élève connecté. */
function barreGroupe(cible) {
  const esc = ctx.esc;
  if (!groupe.length) return '';
  return `<div class="tab-groupe" role="group" aria-label="Élèves connectés sur cette tablette">
    <span class="tg-titre">Sur cette tablette :</span>
    ${groupe.map((c, i) => `<button class="tg-eleve ${c === moi ? 'on' : ''}" data-g="${i}" aria-pressed="${c === moi}">${c.admin ? '🧑‍🏫' : '👤'} ${esc(c.prenom)} ${esc(c.nom.slice(0, 1))}.</button>`).join('')}
    ${groupe.length < MAX_GROUPE ? '<a class="tg-ajout" href="#/connexion">＋ Ajouter un élève</a>' : ''}
  </div>`;
}
function brancherGroupe(recharger) {
  ctx.app.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => {
    const c = groupe[+b.dataset.g];
    if (!c || c === moi) return;
    choisir(c);
    // le professeur va dans son espace, un élève dans son carnet (même page de séance si on y était)
    const surAdmin = location.hash.startsWith('#/admin');
    if (c.admin && !surAdmin) location.hash = '#/admin';
    else if (!c.admin && surAdmin) location.hash = '#/carnet';
    else recharger();
  }));
}

// ------------------------------------------------------------------ connexion / inscription (on ajoute les élèves un par un)
export function pageConnexion() {
  const { app, $, esc, setAccent } = ctx;
  setAccent('#22c55e');
  const plein = groupe.length >= MAX_GROUPE;
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav>
    <div class="page-head page-enter"><div><h1>Mon carnet <em>de CrossFit</em></h1>
      <p>${groupe.length ? 'Chaque élève du groupe se connecte à son tour, sur cette même tablette. Ensuite, on passe d’un carnet à l’autre en touchant son prénom.' : 'Connecte-toi pour remplir ton carnet. La première fois, crée ton compte : ton prénom, ton nom et un code PIN de 4 chiffres que tu choisis (et que tu retiens !). Plusieurs élèves peuvent se connecter sur la même tablette, l’un après l’autre.'}</p></div></div>
    ${groupe.length ? `<div class="panel tg-liste page-enter"><h2>Connectés sur cette tablette (${groupe.length}/${MAX_GROUPE})</h2>
      <div class="tg-noms">${groupe.map(c => `<span class="tg-nom">✓ ${esc(c.prenom)} ${esc(c.nom)}</span>`).join('')}</div>
      <a class="seq-go tg-ouvrir" href="${moi && moi.admin ? '#/admin' : '#/carnet'}">📒 Ouvrir les carnets</a></div>` : ''}
    <div class="auth page-enter">
      ${plein ? `<p class="warn">La tablette a déjà ${MAX_GROUPE} élèves connectés. Ouvrez les carnets, ou déconnectez quelqu’un.</p>` : `
      <div class="auth-tabs" role="tablist">
        <button role="tab" aria-selected="true" data-tab="connexion">Je me connecte</button>
        <button role="tab" aria-selected="false" data-tab="inscription">Je crée mon compte</button>
      </div>
      <form class="panel auth-form" id="auth-form" autocomplete="off">
        <label><span>Prénom</span><input name="prenom" required maxlength="40" autocomplete="off" autocapitalize="words"></label>
        <label><span>Nom de famille</span><input name="nom" required maxlength="40" autocomplete="off" autocapitalize="words"></label>
        ${groupe.length ? '' : '<label class="auth-check auth-perso"><input type="checkbox" name="longue"><span>📱 C’est ma tablette : rester connecté <small class="muted">(1 an, sans retaper le code. Seulement sur TA tablette ou TON téléphone, jamais sur une tablette du lycée)</small></span></label>'}
        <label><span>Code PIN <small class="muted">(4 chiffres)</small></span><input name="mdp" type="password" inputmode="none" readonly autocomplete="off" class="pin-in" required maxlength="4" placeholder="• • • •"></label>
        <label class="auth-confirm" hidden><span>Retape ton code PIN</span><input name="mdp2" type="password" inputmode="none" readonly autocomplete="off" class="pin-in" maxlength="4" placeholder="• • • •"></label>
        <div class="pinpad" id="pinpad" hidden role="group" aria-label="Pavé numérique du code PIN">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-chiffre="${n}">${n}</button>`).join('')}
          <button type="button" data-efface aria-label="Effacer le dernier chiffre">⌫</button>
          <button type="button" data-chiffre="0">0</button>
          <button type="button" data-ferme aria-label="Fermer le pavé">✓</button>
        </div>
        <button type="button" class="linkish auth-ancien" id="auth-ancien">J’ai encore un ancien mot de passe</button>
        <p class="muted auth-duree">Déconnexion automatique au bout de 5 heures.</p>
        <button type="submit" class="seq-go auth-go">Se connecter</button>
        <p class="auth-msg" id="auth-msg" role="status"></p>
      </form>`}
      <p class="muted small auth-privacy">🔒 Ton carnet n’est visible que par toi et par ton professeur. Ton code est chiffré : personne ne peut le lire. Tes réponses restent dans la base de données du site et ne servent à rien d’autre.</p>
    </div>`;
  const form = $('#auth-form');
  if (!form) return;
  const caseLongue = form.longue, duree = form.querySelector('.auth-duree');
  if (caseLongue && duree) caseLongue.onchange = () => { duree.textContent = caseLongue.checked ? 'Tu restes connecté(e) 1 an sur cet appareil.' : 'Déconnexion automatique au bout de 5 heures.'; };
  let mode = 'connexion';
  const setMode = m => {
    mode = m;
    app.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === m)));
    form.querySelector('.auth-confirm').hidden = m !== 'inscription';
    form.mdp2.required = m === 'inscription';   // 2 fois le mot de passe seulement pour créer un compte
    if (m !== 'inscription') form.mdp2.value = '';
    form.querySelector('.auth-go').textContent = m === 'inscription' ? 'Créer mon compte' : 'Se connecter';
    $('#auth-ancien').hidden = m === 'inscription';
    if (m === 'inscription') pin(true);
    $('#auth-msg').textContent = '';
  };
  // champ du code : 4 chiffres (clavier numérique) ; « ancien mot de passe » pour les comptes créés avant les codes PIN
  let ancien = false;
  const pin = on => {
    ancien = !on;
    const i = form.mdp;
    i.maxLength = on ? 4 : 72; i.inputMode = on ? 'none' : 'text'; i.readOnly = on; i.placeholder = on ? '• • • •' : 'ancien mot de passe';
    if (!on) fermerPad();
    i.closest('label').querySelector('span').innerHTML = on ? 'Code PIN <small class="muted">(4 chiffres)</small>' : 'Ancien mot de passe';
    $('#auth-ancien').textContent = on ? 'J’ai encore un ancien mot de passe' : 'Revenir au code PIN';
  };
  $('#auth-ancien').onclick = () => { pin(ancien); form.mdp.value = ''; if (ancien) form.mdp.focus(); else ouvrirPad(form.mdp); };
  // ---- pavé numérique du site (les iPad ouvrent sinon le clavier complet pour un champ de code)
  const pad = $('#pinpad');
  let cible = null;
  const ouvrirPad = i => {
    if (ancien && i === form.mdp) return;
    cible = i;
    for (const x of [form.mdp, form.mdp2]) x.classList.toggle('pin-actif', x === i);
    i.closest('label').after(pad);            // le pavé se place juste sous la case qu'on remplit
    pad.hidden = false;
    document.activeElement && document.activeElement.blur && document.activeElement.blur();   // ferme le clavier du prénom / nom
  };
  function fermerPad() { pad.hidden = true; cible = null; for (const x of [form.mdp, form.mdp2]) x.classList.remove('pin-actif'); }
  const vibre = () => { try { navigator.vibrate && navigator.vibrate(12); } catch { /* */ } };
  const taper = c => {
    if (!cible) return;
    if (c === 'efface') cible.value = cible.value.slice(0, -1);
    else if (cible.value.length < 4) cible.value += c;
    vibre();
    if (cible.value.length < 4 || c === 'efface') return;
    // 4 chiffres : on passe à la suite
    if (mode === 'inscription' && cible === form.mdp) { ouvrirPad(form.mdp2); return; }
    fermerPad();
    if (form.prenom.value.trim() && form.nom.value.trim()) form.requestSubmit();
  };
  for (const i of [form.mdp, form.mdp2]) {
    i.addEventListener('pointerdown', ev => { if (ancien && i === form.mdp) return; ev.preventDefault(); ouvrirPad(i); });
    i.addEventListener('focus', () => { if (!(ancien && i === form.mdp)) ouvrirPad(i); });
  }
  pad.addEventListener('pointerdown', ev => ev.preventDefault());   // le doigt sur le pavé ne fait rien perdre
  pad.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.chiffre !== undefined) taper(b.dataset.chiffre);
    else if (b.hasAttribute('data-efface')) taper('efface');
    else fermerPad();
  });
  // ordinateur : on peut aussi taper les chiffres au clavier
  form.addEventListener('keydown', ev => {
    if (!cible) return;
    if (/^[0-9]$/.test(ev.key)) { ev.preventDefault(); taper(ev.key); }
    else if (ev.key === 'Backspace') { ev.preventDefault(); taper('efface'); }
    else if (ev.key === 'Escape') fermerPad();
  });
  // fermer le pavé quand on touche le prénom ou le nom
  for (const i of [form.prenom, form.nom]) i.addEventListener('focus', fermerPad);
  app.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => setMode(b.dataset.tab)));
  form.onsubmit = async ev => {
    ev.preventDefault();
    const fd = new FormData(form);
    const prenom = (fd.get('prenom') || '').trim(), nom = (fd.get('nom') || '').trim(), mdp = fd.get('mdp') || '';
    const msg = $('#auth-msg');
    const longue = !!fd.get('longue');
    if (!prenom || !nom) { msg.textContent = 'Écris ton prénom et ton nom.'; return; }
    if (!ancien && !/^\d{4}$/.test(mdp)) { msg.textContent = 'Le code PIN, c’est 4 chiffres.'; return; }
    if (mode === 'inscription' && mdp !== fd.get('mdp2')) { msg.textContent = 'Les deux codes ne sont pas pareils : retape-le.'; form.mdp2.value = ''; ouvrirPad(form.mdp2); return; }
    const btn = form.querySelector('.auth-go');
    btn.disabled = true; msg.textContent = '…';
    try {
      const r = await rpc(mode === 'inscription' ? 'crossfit_inscription' : 'crossfit_connexion', { p_prenom: prenom, p_nom: nom, p_mdp: mdp, p_longue: longue });
      ajouterCompte(r, longue);
      if (r.admin) { location.hash = '#/admin'; return; }
      // on reste ici pour l'élève suivant (le bouton « Ouvrir les carnets » est en haut)
      pageConnexion();
      const m2 = $('#auth-msg');
      if (m2) { m2.classList.add('ok'); m2.textContent = `✓ ${r.prenom} est connecté(e). Élève suivant, ou « Ouvrir les carnets ».`; }
    } catch (e) {
      btn.disabled = false;
      msg.textContent = e.message;
      form.mdp.value = ''; if (mode === 'inscription') form.mdp2.value = '';
      if (ancien) form.mdp.focus(); else ouvrirPad(form.mdp);
    }
  };
}

function boutonsCompte() {
  return `<div class="carnet-who"><span>👤 <b>${ctx.esc(moi.prenom)} ${ctx.esc(moi.nom)}</b>${moi.admin ? ' · professeur' : ''}</span>
    <button class="chip" id="cf-mdp">🔑 Changer mon code PIN</button>
    <button class="chip cf-out" id="cf-out">Déconnecter ${ctx.esc(moi.prenom)}</button>
    ${groupe.length > 1 ? '<button class="chip cf-out" id="cf-tous">Tout le monde se déconnecte</button>' : ''}
    <button class="chip cf-out" id="cf-partout" title="Ferme aussi les sessions restées ouvertes sur d’autres tablettes">Se déconnecter partout</button></div>`;
}
function brancherCompte(recharger) {
  const { $ } = ctx;
  const quitter = async (c, fn = 'crossfit_deconnexion') => {
    if ([...attente.values()].some(it => it.compte === c)) await envoyer();
    try { await rpc(fn, { p_jeton: c.jeton }); } catch { /* */ }
    caches.delete(c.jeton);
    retirerCompte(c);
  };
  $('#cf-out').onclick = async () => { await quitter(moi); if (moi) recharger(); else location.hash = '#/connexion'; };
  $('#cf-partout').onclick = async () => { await quitter(moi, 'crossfit_deconnexion_partout'); if (moi) recharger(); else location.hash = '#/connexion'; };
  const tous = $('#cf-tous');
  if (tous) tous.onclick = async () => {
    if (!confirm('Déconnecter tous les élèves de cette tablette ?')) return;
    await envoyer();
    for (const c of [...groupe]) await quitter(c);
    location.hash = '#/connexion';
  };
  $('#cf-mdp').onclick = async () => {
    const ancien = prompt(`${moi.prenom}, ton code actuel (ou ton ancien mot de passe) :`); if (ancien === null) return;
    const nouveau = (prompt('Ton nouveau code PIN (4 chiffres) :') || '').trim(); if (!nouveau) return;
    if (!/^\d{4}$/.test(nouveau)) { alert('Le code PIN, c’est 4 chiffres.'); return; }
    if ((prompt('Retape ton nouveau code PIN :') || '').trim() !== nouveau) { alert('Les deux codes ne sont pas pareils : rien n’a changé.'); return; }
    try { await appel('crossfit_changer_mdp', { p_ancien: ancien, p_nouveau: nouveau }); alert('Code PIN changé ✓'); } catch (e) { alert(e.message); }
  };
}

// ------------------------------------------------------------------ le carnet de l'élève
const EX_NOMS = [...new Set(EXERCICES.map(e => e.nom))].sort((a, b) => a.localeCompare(b, 'fr'));

// ---- champ « circuit » : lien vers un circuit de « Mon circuit » (exercices + format + temps + tours)
const LIEN_CIRCUIT = /^#\/circuit\/[a-z0-9-]+(,[a-z0-9-]+)*\?f=[a-z0-9-]+(&[a-z]=\d{1,4})*(&n=[0-9,]{0,200})?$/;
const lienValide = v => typeof v === 'string' && LIEN_CIRCUIT.test(v);
/** Circuit actuellement préparé sur cette tablette (minuteur « Mon circuit »), en lien ; null s'il est vide. */
function circuitActuel() {
  try {
    const st = JSON.parse(localStorage.getItem('crossfiteps:circuit') || 'null');
    if (!st || !Array.isArray(st.ids) || !st.ids.length) return null;
    const reps = Array.isArray(st.reps) ? st.reps : [];
    const n = reps.some(Boolean) ? '&n=' + st.ids.map((_, i) => reps[i] || '').join(',') : '';
    const l = '#/circuit/' + st.ids.join(',') + `?f=${st.format}&e=${st.effort}&r=${st.recup}&t=${st.tours}&p=${st.entre}` + n;
    return lienValide(l) ? l : null;
  } catch { return null; }
}
function resumeCircuit(l) {
  const ids = l.split('?')[0].replace('#/circuit/', '').split(',');
  const f = (l.match(/f=([a-z0-9-]+)/) || [])[1] || '';
  const n = ((l.match(/&n=([0-9,]*)/) || [])[1] || '').split(',');
  const noms = ids.map((id, i) => { const e = EXERCICES.find(x => x.id === id); return e ? e.nom + (n[i] ? ` × ${n[i]}` : '') : null; }).filter(Boolean);
  return `${f.toUpperCase()} · ${noms.join(', ')}`;
}
function celluleCircuit(v, nomChamp, lecture) {
  const esc = ctx.esc;
  const ok = lienValide(v);
  if (lecture) return ok ? `<a class="cf-circ-lien" href="${esc(v)}">▶ Voir le circuit</a> <small class="muted">${esc(resumeCircuit(v))}</small>` : '<span class="muted">—</span>';
  return `<div class="cf-circ" data-circ>
    <input type="hidden" name="${nomChamp}" value="${ok ? esc(v) : ''}">
    ${ok ? `<a class="chip cf-circ-lien" href="${esc(v)}">▶ Ouvrir mon circuit</a><small class="muted">${esc(resumeCircuit(v))}</small>` : '<small class="muted">Pas encore joint.</small>'}
    <button type="button" class="chip" data-joindre>📎 ${ok ? 'Remplacer par' : 'Joindre'} mon circuit</button>
    ${ok ? '<button type="button" class="chip" data-retirer aria-label="Retirer le circuit">✕</button>' : ''}
  </div>`;
}
/** Boutons « Joindre / Retirer mon circuit » d'un formulaire de carnet (délégation). */
function brancherCircuits(form) {
  form.addEventListener('click', ev => {
    const b = ev.target.closest('[data-joindre], [data-retirer]');
    if (!b) return;
    const cell = b.closest('[data-circ]'), inp = cell.querySelector('input[type=hidden]');
    if (b.matches('[data-joindre]')) {
      const l = circuitActuel();
      if (!l) { alert('Aucun circuit préparé sur cette tablette. Va dans « Mon circuit », choisis tes exercices et ton format, puis reviens ici.'); return; }
      inp.value = l;
    } else inp.value = '';
    cell.outerHTML = celluleCircuit(inp.value, inp.name, false);
    form.dispatchEvent(new Event('input', { bubbles: true }));   // enregistrement automatique
  });
}

// Pouls : on garde TOUJOURS le nombre tapé par l'élève (bug du 02/12/2026 : tout ce qui dépassait 80 était remplacé
// par 80 sans prévenir, alors que plusieurs élèves avaient tapé leur pouls par minute). Au-dessus de 60 en 15 s
// (= 240/min, impossible), c'est sûrement un pouls par minute : on le signale au lieu de le modifier.
// « 20+ » (texte) = au moins 20 en 15 s : valeurs refaites par Gabin pour les fiches touchées par ce bug (80 → 20+).
const POULS_15S_MAX = 60;
const poulsNombre = v => {
  if (v === '' || v === null || v === undefined) return null;
  const plus = /^\s*(\d{1,3})\s*\+\s*$/.exec(String(v));
  if (plus) return `${Math.min(Number(plus[1]), 300)}+`;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 300) : null;
};
function poulsAide(v) {
  const n = poulsNombre(v);
  if (n === null) return '';
  if (typeof n === 'string') return `= plus de ${parseInt(n, 10) * 4}/min`;
  if (n > POULS_15S_MAX) return `⚠️ ${n} en 15 s, c'est impossible : si c'est ton pouls par minute, tape ${Math.round(n / 4)}`;
  return `= ${n * 4}/min`;
}
/** Exercice(s) imposé(s) d'une ligne : liens vers leurs fiches (« A ou B »). */
function lienExos(ids) {
  const esc = ctx.esc;
  return `<span class="cf-exos">${[].concat(ids).map(id => {
    const e = EXERCICES.find(x => x.id === id);
    return e ? `<a class="cf-exo-lien" href="#/exercice/${e.id}">${esc(e.nom)} ›</a>` : esc(id);
  }).join(' <small class="muted">ou</small> ')}</span>`;
}
function champ(col, val, nomChamp, lecture, ligne = 0) {
  const v = val ?? '';
  const esc = ctx.esc;
  // exercices déjà écrits par le professeur (demande de Gabin 15/12/2026) : la fiche sert de guide ; un lien ouvre la fiche
  // de l'exercice (en revenant en arrière, on retrouve le carnet : il est enregistré avant de partir). Rien n'est enregistré.
  if (col.fixes && col.fixes[ligne]) return lienExos(col.fixes[ligne]) + (col.doses && col.doses[ligne] ? `<span class="cf-dose">⏱ ${esc(col.doses[ligne])}</span>` : '');
  if (col.parLigne) col = { ...col, type: col.parLigne[ligne] || 'texte' };   // type différent selon la ligne
  if (col.type === 'circuit') return celluleCircuit(v, nomChamp, lecture);
  if (col.type === 'vide') return '';
  if (lecture) {
    if (col.type === 'pouls' && v !== '') return /\+/.test(String(v))
      ? `${esc(v)} <small class="muted">(plus de ${parseInt(v, 10) * 4}/min)</small>`
      : Number(v) > POULS_15S_MAX
        ? `${esc(v)} <small class="muted">(sûrement déjà par minute)</small>`
        : `${esc(v)} <small class="muted">(${Number(v) * 4}/min)</small>`;
    if (col.type === 'charge' && v !== '') return `${esc(v)} kg`;
    return v === '' ? '<span class="muted">—</span>' : esc(v);
  }
  if (col.type === 'niveau') return `<div class="niv-pick" role="radiogroup" aria-label="${esc(col.label)}">${['−', '=', '+'].map(n => `<label><input type="radio" name="${nomChamp}" value="${n}" ${v === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
  // RPE : 10 boutons à toucher (plus rapide qu'une liste déroulante) ; on retouche le même pour l'enlever
  if (col.type === 'rpe') return `<div class="rpe-pick" role="radiogroup" aria-label="${esc(col.label)}">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<label><input type="radio" name="${nomChamp}" value="${n}" ${String(v) === String(n) ? 'checked' : ''}><span style="--r:${n}">${n}</span></label>`).join('')}</div>`;
  if (col.type === 'pouls') return `<div class="pouls-in"><input name="${nomChamp}" type="text" inputmode="numeric" maxlength="5" value="${esc(v)}" aria-label="${esc(col.label)}"><small class="muted" data-x4>${poulsAide(v)}</small></div>`;
  // charge utilisée (haltère, kettlebell, medicine ball…), en kg (demande de Gabin 15/12/2026)
  if (col.type === 'charge') return `<div class="charge-in"><input name="${nomChamp}" type="text" inputmode="decimal" maxlength="5" placeholder="0" value="${esc(v)}" aria-label="${esc(col.label)}"><span>kg</span></div>`;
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
    if (b.type === 'pouls') {   // une seule valeur de pouls (ex. pouls au repos), avec le calcul × 4
      const v = donnees[b.id] ?? '';
      return `<div class="cf-bloc cf-ligne"><b>${esc(b.label)}</b><span class="cf-cell" data-l="Battements en 15 s">${champ({ type: 'pouls', label: b.label }, v, b.id, lecture)}</span>${b.aide ? `<small class="muted">${esc(b.aide)}</small>` : ''}</div>`;
    }
    const t = donnees[b.id] || {};
    return `<div class="cf-bloc">${b.titre ? `<h3>${esc(b.titre)}</h3>` : ''}${b.aide ? `<p class="cf-aide">${esc(b.aide)}</p>` : ''}
      <div class="cf-table${b.colonnes.length >= 5 ? ' cf-large' : ''}" style="--cols:${b.colonnes.length}">
        <div class="cf-row cf-head"><span></span>${b.colonnes.map(c => `<span>${esc(c.label)}</span>`).join('')}</div>
        ${b.lignes.map((l, i) => `<div class="cf-row"><b>${esc(l)}</b>${b.colonnes.map(c => `<span class="cf-cell" data-l="${esc(c.label)}">${champ(c, (t[i] || {})[c.id], `${b.id}.${i}.${c.id}`, lecture, i)}</span>`).join('')}</div>`).join('')}
      </div></div>`;
  }).join('');
}

/** Lit le formulaire → { bloc: { ligne: { colonne: valeur } } ou texte }. */
function lireForm(form, p) {
  const fd = new FormData(form);
  return lireValeurs(n => fd.get(n), p);
}
/** Même chose à partir d'une fonction nom de champ → valeur (sert aussi à la fiche du groupe). */
function lireValeurs(get, p) {
  const out = {};
  for (const b of p.blocs) {
    if (b.type === 'texte') { const v = (get(b.id) || '').toString().trim(); if (v) out[b.id] = v; continue; }
    if (b.type === 'pouls') { const n = poulsNombre((get(b.id) || '').toString().trim()); if (n !== null) out[b.id] = n; continue; }
    const t = {};
    b.lignes.forEach((_, i) => {
      const row = {};
      for (const c of b.colonnes) {
        const type = c.parLigne ? c.parLigne[i] : c.type;
        const v = (get(`${b.id}.${i}.${c.id}`) || '').toString().trim();
        if (!v || (type === 'circuit' && !lienValide(v))) continue;
        if (type === 'pouls') { const n = poulsNombre(v); if (n !== null) row[c.id] = n; }
        else row[c.id] = v;
      }
      if (Object.keys(row).length) t[i] = row;
    });
    if (Object.keys(t).length) out[b.id] = t;
  }
  return out;
}

export async function pageCarnet(pageId, vue) {
  const { app, $, esc, setAccent } = ctx;
  setAccent('#22c55e');
  if (!moi) { location.replace('#/connexion'); return; }
  if (vue === 'groupe') return pageGroupe(pageId);
  if (moi.admin && groupe.length === 1) { location.replace('#/admin'); return; }
  const nbEleves = groupe.filter(c => !c.admin).length;
  const compte = moi;                       // tout ce qui suit est au nom de CET élève, même s'il change pendant un envoi
  const recharger = () => pageCarnet(pageId);
  // carnet déjà chargé → affichage immédiat ; sinon on le demande au serveur
  if (!caches.has(compte.jeton)) {
    app.innerHTML = `<nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav>${barreGroupe()}<p class="muted">Chargement du carnet de ${esc(compte.prenom)}…</p>`;
    brancherGroupe(recharger);
    try { caches.set(compte.jeton, await appel('crossfit_carnet', {}, compte)); }
    catch (e) {
      if (moi !== compte) return;           // on a changé d'élève pendant le chargement
      app.innerHTML = `${barreGroupe()}<div class="page-head"><div><h1>Oups</h1><p>${esc(e.message)}</p><p><button class="chip" id="cf-re">↻ Réessayer</button></p></div></div>`;
      brancherGroupe(recharger); const re = $('#cf-re'); if (re) re.onclick = recharger;
      return;
    }
    if (moi !== compte) return;
  }
  const carnet = cacheDe(compte);
  const p = PAGES.find(x => x.id === pageId);
  if (!p) {
    app.innerHTML = `
      <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Mon carnet</span></nav>
      ${barreGroupe()}
      <div class="page-head page-enter"><div><h1>Carnet de <em>${esc(compte.prenom)}</em></h1><p>Une page par séance. Remplis celle que ton professeur te demande.</p></div></div>
      ${nbEleves > 1 ? `<div class="panel gr-entree page-enter"><h2>👥 Remplir pour tout le groupe</h2><p class="muted">Les ${nbEleves} élèves de la tablette sur un seul écran : chacun remplit sa ligne, tout part dans le carnet de chacun.</p>
        <div class="gr-entree-btns">${[...PAGES].reverse().map(q => `<a class="seq-go" href="#/carnet/${q.id}/groupe">${esc(q.titre)}</a>`).join('')}</div></div>` : ''}
      <div class="grid info-grid page-enter">${PAGES.map(q => {
        const d = carnet[q.id];
        return `<a class="info-card" href="#/carnet/${q.id}"><span class="ico">${d ? '✅' : '📝'}</span><div><h3>${esc(q.titre)}</h3><p>${esc(q.sous)} · ${d ? 'remplie le ' + new Date(d.maj).toLocaleDateString('fr-FR') : 'à remplir'}</p></div></a>`;
      }).reverse().join('')}</div>
      ${boutonsCompte()}`;
    brancherGroupe(recharger); brancherCompte(recharger);
    return;
  }
  const enAttente = attente.get(compte.jeton + '|' + p.id);
  const d = (enAttente && enAttente.donnees) || (carnet[p.id] || {}).donnees || {};
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/carnet">Carnet</a> › <span>${esc(p.titre)}</span></nav>
    ${barreGroupe()}
    <div class="page-head page-enter"><div><h1>${esc(p.titre)}</h1><p>${esc(p.sous)} · <b class="cf-proprio">${esc(compte.prenom)} ${esc(compte.nom)}</b></p>
      ${nbEleves > 1 ? `<p><a class="chip" href="#/carnet/${p.id}/groupe">👥 Remplir pour tout le groupe</a></p>` : ''}</div></div>
    <form class="panel cf-page page-enter" id="cf-form" autocomplete="off">
      <label class="cf-date"><span>Date</span><input type="date" name="date" value="${esc(d.date || new Date().toISOString().slice(0, 10))}"></label>
      <p class="cf-consigne">${esc(p.consigne)}</p>
      ${pageHTML(p, d)}
      <datalist id="cf-exos">${EX_NOMS.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="cf-save"><button type="submit" class="seq-go">💾 Enregistrer</button><span class="muted" id="cf-etat" role="status">${enAttente ? 'En attente d’envoi…' : carnet[p.id] ? 'Enregistré ✓' : ''}</span></div>
    </form>`;
  brancherGroupe(recharger);
  const form = $('#cf-form'), etat = $('#cf-etat');
  brancherCircuits(form);
  brancherDecocher(form);
  let minuterie = null;
  const afficher = (s, m) => {
    if (!etat.isConnected) return;          // on a quitté la page : l'envoi continue quand même
    etat.textContent = s === 'ok' ? 'Enregistré ✓ ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : s === 'reseau' ? '⚠️ Pas de réseau : tes réponses sont gardées, on réessaie toutes les 5 s…'
        : '⚠️ Pas enregistré : ' + m;
  };
  const enregistrer = () => {
    clearTimeout(minuterie);
    etat.textContent = 'Enregistrement…';
    aEnvoyer(compte, p.id, { ...lireForm(form, p), date: form.date.value }, afficher);
  };
  // enregistrement automatique 1,2 s après la dernière modification ; immédiat si on change d'élève ou de page
  form.addEventListener('input', ev => {
    const x4 = ev.target.closest('.pouls-in')?.querySelector('[data-x4]');
    if (x4) x4.textContent = poulsAide(ev.target.value);
    etat.textContent = 'Modifications…';
    clearTimeout(minuterie); minuterie = setTimeout(enregistrer, 1200);
  });
  form.onsubmit = ev => { ev.preventDefault(); enregistrer(); };
  const avantDeQuitter = () => { if (minuterie) enregistrer(); };
  app.querySelectorAll('[data-g], .tg-ajout').forEach(b => b.addEventListener('pointerdown', avantDeQuitter));
  window.addEventListener('hashchange', avantDeQuitter, { once: true });
}

/** Niveau et RPE : toucher une 2e fois le bouton déjà choisi l'enlève (erreur de doigt). */
function brancherDecocher(form) {
  let etait = null;
  const sel = '.niv-pick label, .rpe-pick label';
  form.addEventListener('pointerdown', ev => { const l = ev.target.closest(sel); etait = l && l.querySelector('input').checked ? l : null; });
  form.addEventListener('click', ev => {
    const l = ev.target.closest(sel);
    if (l && l === etait) { ev.preventDefault(); const i = l.querySelector('input'); i.checked = false; i.dispatchEvent(new Event('input', { bubbles: true })); }
    etait = null;
  });
}

// ------------------------------------------------------------------ fiche du groupe (tous les élèves de la tablette sur un écran)
// Demande de Gabin 03/12/2026 : une seule tablette par groupe, remplir les fiches une par une est trop long.
// Écran construit tout seul à partir de la page (js/data/carnet.js), donc valable pour chaque nouvelle séance :
//  - colonnes « communes » (par défaut exercice et circuit : le groupe fait le même atelier) : une case pour le groupe,
//    recopiée dans le carnet de chacun SEULEMENT si on la modifie ici (sinon chacun garde la sienne) ;
//    `commun: true / false` sur une colonne change ce réglage ;
//  - tout le reste (niveau, RPE, pouls, textes) : une ligne par élève.
// Chaque élève est enregistré à son nom (file d'attente habituelle), seulement si SA fiche a changé.
const COMMUN_DEFAUT = ['exercice', 'circuit'];
const typeDe = (c, i) => c.parLigne ? (c.parLigne[i] || 'texte') : c.type;
const estCommun = (c, i) => c.commun ?? COMMUN_DEFAUT.includes(typeDe(c, i));
/** Valeur enregistrée d'un champ (« bloc », « bloc.ligne.colonne » ou « date »), '' si vide. */
function valeurDe(d, nom) {
  const [b, i, c] = nom.split('.');
  const v = c === undefined ? d[b] : ((d[b] || {})[i] || {})[c];
  return v === undefined || v === null ? '' : String(v);
}

async function pageGroupe(pageId) {
  const { app, $, esc } = ctx;
  const p = PAGES.find(x => x.id === pageId);
  const ici = location.hash;
  const recharger = () => pageGroupe(pageId);
  if (!p || groupe.filter(c => !c.admin).length < 1) { location.replace('#/carnet'); return; }
  // carnets de tout le groupe
  const manquants = groupe.filter(c => !c.admin && !caches.has(c.jeton));
  if (manquants.length) {
    app.innerHTML = `<nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/carnet">Carnet</a> › <span>Groupe</span></nav><p class="muted">Chargement des carnets du groupe…</p>`;
    try { await Promise.all(manquants.map(async c => caches.set(c.jeton, await appel('crossfit_carnet', {}, c)))); }
    catch (e) {
      if (location.hash !== ici) return;
      app.innerHTML = `${barreGroupe()}<div class="page-head"><div><h1>Oups</h1><p>${esc(e.message)}</p><p><button class="chip" id="cf-re">↻ Réessayer</button></p></div></div>`;
      brancherGroupe(recharger); const re = $('#cf-re'); if (re) re.onclick = recharger;
      return;
    }
    if (location.hash !== ici) return;
  }
  const liste = groupe.filter(c => !c.admin && caches.has(c.jeton));
  const donneesDe = c => { const a = attente.get(c.jeton + '|' + p.id); return JSON.parse(JSON.stringify((a && a.donnees) || (cacheDe(c)[p.id] || {}).donnees || {})); };
  const avant = liste.map(donneesDe);
  // cases communes : on montre la première valeur déjà remplie dans le groupe
  const communs = new Map();   // nom → valeur affichée au départ
  const premier = nom => avant.map(d => valeurDe(d, nom)).find(v => v !== '') || '';
  communs.set('date', premier('date') || new Date().toISOString().slice(0, 10));
  for (const b of p.blocs) if (b.type === 'tableau') b.lignes.forEach((_, i) => b.colonnes.forEach(c => { if (estCommun(c, i)) communs.set(`${b.id}.${i}.${c.id}`, premier(`${b.id}.${i}.${c.id}`)); }));

  const nomCourt = c => `${esc(c.prenom)} ${esc(c.nom.slice(0, 1))}.`;
  const cellule = (label, html) => `<div class="gr-cell"><small>${esc(label)}</small>${html}</div>`;
  const ligneEleve = (k, html) => `<div class="gr-el"><b class="gr-nom">${nomCourt(liste[k])}</b><div class="gr-cells">${html}</div></div>`;
  const blocHTML = b => {
    if (b.type === 'pouls') return `<section class="cf-bloc gr-bloc"><h3>${esc(b.label)} <small class="muted">(battements en 15 s)</small></h3>${b.aide ? `<p class="muted small">${esc(b.aide)}</p>` : ''}
      <div class="gr-els">${liste.map((_, k) => ligneEleve(k, champ({ type: 'pouls', label: b.label }, valeurDe(avant[k], b.id), `${k}:${b.id}`, false))).join('')}</div></section>`;
    if (b.type === 'texte') return `<section class="cf-bloc gr-bloc"><h3>${esc(b.label)}</h3>
      <div class="gr-els">${liste.map((_, k) => ligneEleve(k, `<textarea name="${k}:${b.id}" rows="2" maxlength="1500" aria-label="${esc(b.label)}">${esc(valeurDe(avant[k], b.id))}</textarea>`)).join('')}</div></section>`;
    return `<section class="cf-bloc gr-bloc">${b.titre ? `<h3>${esc(b.titre)}</h3>` : ''}${b.aide ? `<p class="cf-aide">${esc(b.aide)}</p>` : ''}${b.lignes.map((l, i) => {
      const com = b.colonnes.filter(c => typeDe(c, i) !== 'vide' && estCommun(c, i));
      const ind = b.colonnes.filter(c => typeDe(c, i) !== 'vide' && !estCommun(c, i));
      return `<div class="gr-atelier"><h4>${esc(l)}</h4>
        ${com.length ? `<div class="gr-commun">${com.map(c => cellule(`${c.label} · pour tout le groupe`, champ(c, communs.get(`${b.id}.${i}.${c.id}`), `g:${b.id}.${i}.${c.id}`, false, i))).join('')}</div>` : ''}
        ${ind.length ? `<div class="gr-els">${liste.map((_, k) => ligneEleve(k, ind.map(c => cellule(c.label, champ(c, valeurDe(avant[k], `${b.id}.${i}.${c.id}`), `${k}:${b.id}.${i}.${c.id}`, false, i))).join(''))).join('')}</div>` : ''}
      </div>`;
    }).join('')}</section>`;
  };
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <a href="#/carnet">Carnet</a> › <span>${esc(p.titre)} · groupe</span></nav>
    ${barreGroupe()}
    <div class="page-head page-enter"><div><h1>${esc(p.titre)} <em>· le groupe</em></h1><p>${liste.map(c => `${esc(c.prenom)} ${esc(c.nom)}`).join(', ')}</p></div></div>
    <form class="panel cf-page gr-page page-enter" id="cf-form" autocomplete="off">
      <label class="cf-date"><span>Date</span><input type="date" name="g:date" value="${esc(communs.get('date'))}"></label>
      <p class="cf-consigne">${esc(p.consigne)} <b>Chacun remplit sa ligne${p.blocs.some(b => b.type === 'tableau' && b.colonnes.some(c => !c.fixes && estCommun(c, 0))) ? ' ; l’exercice se note une fois pour tout le groupe' : ''}.</b></p>
      ${p.blocs.map(blocHTML).join('')}
      <datalist id="cf-exos">${EX_NOMS.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="cf-save gr-save"><button type="submit" class="seq-go">💾 Enregistrer</button>
        <div class="gr-etats" role="status">${liste.map((c, k) => `<span class="gr-etat" data-k="${k}">${nomCourt(c)} <i>${(cacheDe(c)[p.id] ? '✓' : '')}</i></span>`).join('')}</div></div>
    </form>`;
  brancherGroupe(recharger);
  const form = $('#cf-form');
  brancherCircuits(form);
  brancherDecocher(form);
  // fiche de chaque élève d'après l'écran
  const construire = k => {
    const fd = new FormData(form);
    const get = nom => {
      if (communs.has(nom)) {
        const v = (fd.get('g:' + nom) ?? '').toString();
        const mien = valeurDe(avant[k], nom);
        return v !== communs.get(nom) ? v : (mien !== '' ? mien : v);   // modifiée ici → pour tous ; sinon chacun garde la sienne
      }
      return fd.get(`${k}:${nom}`);
    };
    return { ...lireValeurs(get, p), date: get('date') };
  };
  const derniers = liste.map((_, k) => JSON.stringify(construire(k)));   // l'écran tel qu'il s'ouvre : rien à envoyer
  const afficher = k => (s, m) => {
    const e = form.querySelector(`.gr-etat[data-k="${k}"] i`); if (!e) return;
    e.textContent = s === 'ok' ? '✓' : s === 'reseau' ? '⏳' : '⚠️';
    e.title = s === 'erreur' ? m : s === 'reseau' ? 'Pas de réseau : on réessaie toutes les 5 s' : '';
  };
  let minuterie = null;
  const enregistrer = () => {
    clearTimeout(minuterie); minuterie = null;
    liste.forEach((c, k) => {
      const d = construire(k), s = JSON.stringify(d);
      if (s === derniers[k]) return;          // rien de changé pour cet élève
      derniers[k] = s;
      const e = form.querySelector(`.gr-etat[data-k="${k}"] i`); if (e) e.textContent = '…';
      aEnvoyer(c, p.id, d, afficher(k));
    });
  };
  form.addEventListener('input', ev => {
    const x4 = ev.target.closest && ev.target.closest('.pouls-in')?.querySelector('[data-x4]');
    if (x4) x4.textContent = poulsAide(ev.target.value);
    clearTimeout(minuterie); minuterie = setTimeout(enregistrer, 1200);
  });
  form.onsubmit = ev => { ev.preventDefault(); enregistrer(); };
  const avantDeQuitter = () => { if (minuterie) enregistrer(); };
  app.querySelectorAll('[data-g], .tg-ajout').forEach(b => b.addEventListener('pointerdown', avantDeQuitter));
  window.addEventListener('hashchange', avantDeQuitter, { once: true });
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
      <div class="carnet-who"><button class="chip" id="ad-debloq" title="Un camarade a tapé de faux codes : l’élève garde son code">🔓 Débloquer</button><button class="chip" id="ad-mdp">🔑 Nouveau code PIN</button><button class="chip cf-out" id="ad-del">🗑 Supprimer ce compte</button></div>
      ${PAGES.map(p => {
        const d = el.pages[p.id];
        return `<section class="panel cf-page"><h2>${esc(p.titre)}</h2>${d ? `<p class="muted small">Date : ${esc(d.donnees.date || '—')} · enregistré le ${date(d.maj)}</p>${pageHTML(p, d.donnees, true)}` : '<p class="muted">Pas encore remplie.</p>'}</section>`;
      }).join('')}`;
    $('#ad-debloq').onclick = async () => {
      try { await appel('crossfit_admin_debloquer', { p_compte: el.id }); alert(`${el.prenom} est débloqué(e) ✓ Son code ne change pas.`); } catch (e) { alert(e.message); }
    };
    $('#ad-mdp').onclick = async () => {
      const n = (prompt(`Nouveau code PIN pour ${el.prenom} ${el.nom} (4 chiffres) :`) || '').trim(); if (!n) return;
      if (!/^\d{4}$/.test(n)) { alert('Le code PIN, c’est 4 chiffres.'); return; }
      try { await appel('crossfit_admin_mdp', { p_compte: el.id, p_nouveau: n }); alert(`Code changé ✓ Donne le code ${n} à l’élève (son compte est aussi débloqué).`); } catch (e) { alert(e.message); }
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
      <nav class="filters static ad-sauts"><a class="chip on" href="#fiche-vierge">📄 Fiche vierge</a>${remplis.length ? '<a class="chip" href="#fiches-eleves">👥 Fiches des élèves</a>' : ''}</nav>
      <form class="panel cf-page cf-vierge page-enter" id="fiche-vierge" autocomplete="off">
        <div class="cf-vierge-tete"><h2>Fiche vierge <small class="muted">(exemple à montrer : rien n’est enregistré)</small></h2><button type="button" class="chip" id="cf-vider">🧽 Effacer</button></div>
        <p class="muted small">${esc(p.sous)}</p>
        <label class="cf-date"><span>Date</span><input type="date" name="date" value="${new Date().toISOString().slice(0, 10)}"></label>
        <p class="cf-consigne">${esc(p.consigne)}</p>
        ${pageHTML(p, {})}
        <datalist id="cf-exos">${EX_NOMS.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      </form>
      <div class="section-title" id="fiches-eleves"><h2>Fiches des élèves</h2></div>
      ${remplis.map(e => `<section class="panel cf-page"><h2><a href="#/admin/eleve/${e.id}">${esc(e.prenom)} ${esc(e.nom)}</a></h2><p class="muted small">Date : ${esc(e.pages[p.id].donnees.date || '—')}</p>${pageHTML(p, e.pages[p.id].donnees, true)}</section>`).join('') || '<p class="muted">Personne pour l’instant.</p>'}`;
    // fiche vierge : on peut la remplir pour montrer, le ×4 du pouls marche, mais rien n'est envoyé
    const vierge = $('#fiche-vierge');
    vierge.onsubmit = ev => ev.preventDefault();
    brancherCircuits(vierge);
    vierge.addEventListener('input', ev => {
      const x4 = ev.target.closest('.pouls-in')?.querySelector('[data-x4]');
      if (x4) x4.textContent = poulsAide(ev.target.value);
    });
    $('#cf-vider').onclick = () => { vierge.reset(); vierge.querySelectorAll('[data-x4]').forEach(x => (x.textContent = '')); };
    // liens internes de la page (ne pas changer l'adresse #/admin/…)
    app.querySelectorAll('.ad-sauts a').forEach(a => (a.onclick = ev => { ev.preventDefault(); document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    return;
  }
  // liste
  app.innerHTML = `
    <nav class="crumbs page-enter"><a href="#/">Accueil</a> › <span>Carnets des élèves</span></nav>
    <div class="page-head page-enter"><div><h1>Carnets <em>des élèves</em></h1><p>${eleves.length} élève(s) inscrit(s). Touche un élève pour lire son carnet, ou une page pour voir toute la classe.</p></div></div>
    ${barreGroupe()}
    ${boutonsCompte()}
    <div class="section-title"><h2>Par page</h2></div>
    <div class="grid info-grid">${PAGES.map(p => `<a class="info-card" href="#/admin/page/${p.id}"><span class="ico">📄</span><div><h3>${esc(p.titre)}</h3><p>Fiche vierge · ${eleves.filter(e => e.pages[p.id]).length} / ${eleves.length} remplie(s)</p></div></a>`).join('')}</div>
    <div class="section-title"><h2>Par élève</h2><input class="ad-search" id="ad-q" type="search" placeholder="Chercher un élève…" aria-label="Chercher un élève"></div>
    <div class="ad-list" id="ad-list">${eleves.map(e => `<a class="ad-row" href="#/admin/eleve/${e.id}" data-k="${esc((e.prenom + ' ' + e.nom).toLowerCase())}"><b>${esc(e.nom)} ${esc(e.prenom)}</b><span>${Object.keys(e.pages).length} page(s) · connexion ${date(e.connexion)}</span><span class="arrow">›</span></a>`).join('') || '<p class="muted">Aucun élève inscrit pour l’instant.</p>'}</div>`;
  brancherCompte(() => pageAdmin());
  brancherGroupe(() => pageAdmin());
  $('#ad-q').oninput = ev => { const q = ev.target.value.toLowerCase().trim(); app.querySelectorAll('.ad-row').forEach(r => (r.hidden = q && !r.dataset.k.includes(q))); };
}
