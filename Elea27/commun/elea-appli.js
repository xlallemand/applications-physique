/* ============================================================
   Lanceur SCORM 1.2 d'une application mobile (suivi par compétences)
   dans une seule activité « Paquetage SCORM » d'Éléa (Moodle).

   Ajouté dans les paquets fabriqués pour Éléa (Elea27/outil/mobile.py),
   jamais dans l'application d'origine. Page lancée par l'activité :
   elea/lanceur.html, qui définit window.ELEA_CONFIG puis charge ce script :
     {
       app: 'equations-physique-mobile',          préfixe des clés de stockage de l'application
       page: '../equations-physique-mobile/index.html',   accueil de l'application (cadre)
       titre: 'Équations en physique',
       classe: '1re',                              classe choisie par le professeur (compétences notées)
       familles: [{ id: 'MU', obj: 'C1-Produits-et-quotients' }, …],   grandes compétences notées
       comps: [{ id: 'MU1', f: 'MU' }, …],         compétences de la classe (les seules notées)
       succes: [{ id: 'regulier', obj: 'S01-Regulier' }, …],
       nbOcc: 10,      questions prises en compte par compétence (les dernières, comme « Mon suivi »)
       minOcc: 4,      questions pour une compétence maîtrisée (statut « maîtrisée » de l'application)
       pleine: 4       questions à partir desquelles le taux de réussite n'est plus réduit
     }

   Pourquoi un lanceur : l'application a plusieurs pages (accueil, séance,
   suivi, fiches…). Le lecteur SCORM de Moodle recharge les données du
   serveur à chaque LMSInitialize : un changement de page dans le SCO ferait
   perdre ce qui vient d'être enregistré. Le lanceur reste ouvert pendant
   toute l'activité, garde la connexion SCORM et le stockage, et affiche les
   pages de l'application dans un cadre (même origine).

   Ce que fait le lanceur :
   - stockage de l'application (localStorage remplacé dans chaque page par
     ELEA.stockage, elea/elea-page.js) : en mémoire, rien n'est écrit dans le
     navigateur (postes partagés) ; gardé par Éléa d'une séance à l'autre
     dans cmi.suspend_data (format compact, 4 096 caractères au plus) ;
   - notes (meilleure note gardée) : une par grande compétence (famille) sur
     les compétences de la classe, note d'une compétence = taux de réussite
     de ses 10 dernières questions × min(nombre de questions, 4) / 4 ;
     note de l'activité (carnet) = moyenne des notes des grandes compétences ;
   - suivi du professeur (rapport « Objectifs » de l'activité) :
       C1-…, C2-… : grandes compétences, score = note sur 20 (la meilleure),
                    statut : not attempted (rien fait), incomplete, passed
                    (toutes ses compétences de la classe maîtrisées en ce moment) ;
       S01-…      : succès, score = niveau (0 aucun, 1 bronze, 2 argent,
                    3 or, 4 platine), statut : not attempted (0), incomplete
                    (1 à 3), passed (platine) ;
   - statut de l'activité toujours « incomplete » : Moodle ne rouvre jamais
     l'activité en « révision » et garde la même tentative (suivi continu) ;
   - plein écran (ELEA.pleinEcran) : tout le lanceur, depuis un bouton des pages ;
   - hors d'Éléa (pas d'API SCORM), l'application fonctionne sans rien garder.
   ============================================================ */
(function () {
  'use strict';

  const CFG = window.ELEA_CONFIG;
  const APP = CFG.app, PRE = APP + '-';
  const NB_OCC = CFG.nbOcc || 10, MIN_OCC = CFG.minOcc || 4, PLEINE = CFG.pleine || 4;
  const LIMITE = 4000;                    // cmi.suspend_data : 4 096 caractères au plus en SCORM 1.2 strict
  const debut = Date.now();

  /* =====================================================================
     Stockage en mémoire (partagé par toutes les pages du cadre)
     ===================================================================== */
  const stock = new Map();
  let sale = false, minuteur = null;
  const stockage = {
    getItem: k => (stock.has(String(k)) ? stock.get(String(k)) : null),
    setItem: (k, v) => { stock.set(String(k), String(v)); modifie(String(k)); },
    removeItem: k => { stock.delete(String(k)); modifie(String(k)); },
    clear: () => { stock.clear(); modifie(''); },
    key: i => Array.from(stock.keys())[i] ?? null,
    get length() { return stock.size; },
  };
  // une clé de l'application a changé : Éléa est mis à jour peu après (plusieurs écritures groupées)
  function modifie(k) {
    if (k && k.indexOf(PRE) !== 0) return;
    sale = true;
    clearTimeout(minuteur);
    minuteur = setTimeout(synchroniser, 400);
  }
  const lireJSON = k => { try { return JSON.parse(stock.get(k)); } catch (e) { return null; } };

  /* =====================================================================
     Format compact de cmi.suspend_data
     { v: 1, m: { <famille>: meilleure note }, k: { <suffixe>: valeur }   autres clés de l'application
       s: suivi   { t: T0, r: { <comp>: 'ttttttO…' }, n: 'ttttttXnote,…' }
                  t : secondes depuis T0 en base 36 sur 6 caractères ; O : 0, 1 ou 2 (ok × 2) ; X : type de note
       u: succès  { c, j: 'jjj…', e: { <ensemble>: [ids] ou '~jjj…' }, o: { <succès>: 't,t,t,t' } }
                  jjj : jour (depuis le 1er janvier 2020) en base 36 sur 3 caractères ; t : secondes en base 36, 0 sinon }
     ===================================================================== */
  const b36 = (n, l) => { const s = Math.max(0, Math.round(n)).toString(36); return l ? s.padStart(l, '0') : s; };
  const de36 = s => parseInt(s, 36) || 0;
  const J0 = Date.UTC(2020, 0, 1);
  const estJour = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  const jourVers = j => b36((Date.UTC(+j.slice(0, 4), +j.slice(5, 7) - 1, +j.slice(8, 10)) - J0) / 864e5, 3);
  function jourDepuis(s) {
    const d = new Date(J0 + de36(s) * 864e5), deux = n => String(n).padStart(2, '0');
    return d.getUTCFullYear() + '-' + deux(d.getUTCMonth() + 1) + '-' + deux(d.getUTCDate());
  }
  const joursVers = l => l.filter(estJour).map(jourVers).join('');
  const joursDepuis = s => (s.match(/.{3}/g) || []).map(jourDepuis);

  function empaqueterSuivi(v, nbNotes) {
    if (!v || typeof v !== 'object') return null;
    const r = {}, notes = (Array.isArray(v.notes) ? v.notes : []).filter(x => Array.isArray(x) && x.length === 3).slice(-nbNotes);
    let t0 = Infinity;
    const L = {};
    Object.keys(v.r || {}).forEach(id => {
      const l = (Array.isArray(v.r[id]) ? v.r[id] : []).filter(x => Array.isArray(x) && x.length === 2).slice(-NB_OCC);
      if (l.length) { L[id] = l; l.forEach(x => { t0 = Math.min(t0, x[0]); }); }
    });
    notes.forEach(x => { t0 = Math.min(t0, x[0]); });
    if (t0 === Infinity) t0 = Date.now();
    const T0 = Math.floor(t0 / 1000);
    const t = x => b36(Math.floor(x / 1000) - T0, 6);
    Object.keys(L).forEach(id => { r[id] = L[id].map(x => t(x[0]) + Math.round(x[1] * 2)).join(''); });
    const n = notes.map(x => t(x[0]) + String(x[1]).charAt(0) + x[2]).join(',');
    return { t: b36(T0), r, n };
  }
  function deballerSuivi(p) {
    const T0 = de36(p.t), s = { v: 1, r: {}, notes: [] };
    const t = c => (T0 + de36(c)) * 1000;
    Object.keys(p.r || {}).forEach(id => {
      s.r[id] = (String(p.r[id]).match(/.{7}/g) || []).map(e => [t(e.slice(0, 6)), (+e.charAt(6)) / 2]);
    });
    String(p.n || '').split(',').filter(Boolean).forEach(e => { s.notes.push([t(e.slice(0, 6)), e.charAt(6), parseFloat(e.slice(7))]); });
    return s;
  }
  function empaqueterSucces(v, nbJours) {
    if (!v || typeof v !== 'object') return null;
    const e = {}, o = {};
    Object.keys(v.e || {}).forEach(k => {
      const l = Array.isArray(v.e[k]) ? v.e[k] : [];
      e[k] = l.length && l.every(estJour) ? '~' + joursVers(l.slice(-nbJours)) : l;
    });
    Object.keys(v.o || {}).forEach(k => {
      if (Array.isArray(v.o[k])) o[k] = v.o[k].map(x => (x ? b36(x / 1000) : '0')).join(',');
    });
    return { c: v.c || {}, j: joursVers((Array.isArray(v.j) ? v.j : []).slice(-nbJours)), e, o };
  }
  function deballerSucces(p) {
    const s = { v: 1, c: p.c || {}, j: joursDepuis(String(p.j || '')), e: {}, o: {} };
    Object.keys(p.e || {}).forEach(k => {
      const x = p.e[k];
      s.e[k] = typeof x === 'string' && x.charAt(0) === '~' ? joursDepuis(x.slice(1)) : (Array.isArray(x) ? x : []);
    });
    Object.keys(p.o || {}).forEach(k => { s.o[k] = String(p.o[k]).split(',').map(x => de36(x) * 1000); });
    return s;
  }
  // tout le stockage de l'application en une chaîne ; si c'est trop long, on garde moins d'historique
  // (notes des séances, jours d'activité) : les niveaux de succès obtenus sont toujours gardés
  function empaqueter() {
    const essais = [[20, 400], [10, 150], [5, 60], [3, 20]];
    let txt = '';
    for (const [nbNotes, nbJours] of essais) {
      const P = { v: 1, m: meilleures, k: {} };
      stock.forEach((val, cle) => {
        if (cle.indexOf(PRE) !== 0) return;
        const suf = cle.slice(PRE.length);
        let v;
        try { v = JSON.parse(val); } catch (e) { v = val; }
        if (suf === 'suivi') P.s = empaqueterSuivi(v, nbNotes);
        else if (suf === 'succes') P.u = empaqueterSucces(v, nbJours);
        else P.k[suf] = v;
      });
      txt = JSON.stringify(P);
      if (txt.length <= LIMITE) break;
    }
    return txt;
  }
  function deballer(txt) {
    let P;
    try { P = JSON.parse(txt); } catch (e) { return; }
    if (!P || P.v !== 1) return;
    Object.keys(P.k || {}).forEach(suf => { const v = P.k[suf]; stock.set(PRE + suf, typeof v === 'string' ? v : JSON.stringify(v)); });
    if (P.s) stock.set(PRE + 'suivi', JSON.stringify(deballerSuivi(P.s)));
    if (P.u) stock.set(PRE + 'succes', JSON.stringify(deballerSucces(P.u)));
    if (P.m && typeof P.m === 'object') Object.keys(P.m).forEach(f => { if (typeof P.m[f] === 'number') meilleures[f] = Math.max(meilleures[f] || 0, P.m[f]); });
  }

  /* =====================================================================
     Notes des grandes compétences, niveaux des succès
     ===================================================================== */
  const meilleures = {};                  // meilleure note de chaque famille (jamais en baisse)
  const arrondi = x => Math.round(x * 10) / 10;
  function etatFamilles() {
    const s = lireJSON(PRE + 'suivi') || {}, r = s.r || {};
    return CFG.familles.map(f => {
      const L = CFG.comps.filter(c => c.f === f.id);
      let somme = 0, vues = 0, maitrisees = 0;
      L.forEach(c => {
        const l = (Array.isArray(r[c.id]) ? r[c.id] : []).slice(-NB_OCC);
        const n = l.length, taux = n ? l.reduce((a, x) => a + (+x[1] || 0), 0) / n : 0;
        somme += taux * Math.min(n, PLEINE) / PLEINE;
        if (n) vues++;
        if (n >= MIN_OCC && taux >= 0.8) maitrisees++;
      });
      const note = L.length ? arrondi(20 * somme / L.length) : 0;
      meilleures[f.id] = Math.max(meilleures[f.id] || 0, note);
      return { f, note: meilleures[f.id], statut: !vues ? 'not attempted' : maitrisees === L.length ? 'passed' : 'incomplete' };
    });
  }
  function niveauxSucces() {
    const s = lireJSON(PRE + 'succes') || {}, o = s.o || {};
    return CFG.succes.map(x => ({ x, niv: Array.isArray(o[x.id]) ? o[x.id].filter(t => t > 0).length : 0 }));
  }

  /* =====================================================================
     API SCORM 1.2 : fenêtre parente (lecteur Moodle) ou fenêtre ouvrante
     ===================================================================== */
  function chercherAPI(w) {
    for (let n = 0; w && n < 10; n++) {
      try { if (w.API) return w.API; } catch (e) { return null; }   // fenêtre d'une autre origine
      if (w.parent === w) break;
      w = w.parent;
    }
    return null;
  }
  const api = chercherAPI(window.parent !== window ? window.parent : null) || (window.opener ? chercherAPI(window.opener) : null);
  let actif = false;
  const lire = e => (actif ? String(api.LMSGetValue(e)) : '');
  const ecrits = {};                      // dernières valeurs transmises : on n'envoie que ce qui change
  function ecrire(e, v) {
    if (!actif || ecrits[e] === String(v)) return true;
    const ok = String(api.LMSSetValue(e, String(v))) === 'true';
    if (ok) ecrits[e] = String(v);
    return ok;
  }

  if (api) {
    actif = String(api.LMSInitialize('')) === 'true';
    const statut = lire('cmi.core.lesson_status');
    if (statut === '' || statut === 'not attempted') ecrire('cmi.core.lesson_status', 'incomplete');
    deballer(lire('cmi.suspend_data'));
    // meilleures notes déjà transmises (objectifs), au cas où le stockage aurait été perdu
    const nb = parseInt(lire('cmi.objectives._count'), 10) || 0;
    for (let i = 0; i < nb; i++) {
      const id = lire('cmi.objectives.' + i + '.id'), f = CFG.familles.find(x => x.obj === id);
      const s = parseFloat(lire('cmi.objectives.' + i + '.score.raw'));
      if (f && !isNaN(s)) meilleures[f.id] = Math.max(meilleures[f.id] || 0, s);
    }
  }
  // première ouverture : la classe de l'élève est d'abord celle du professeur (il peut la changer dans les réglages)
  if (!stock.has(PRE + 'reglages')) stock.set(PRE + 'reglages', JSON.stringify({ classe: CFG.classe }));

  // envoie à Éléa : objectifs (grandes compétences puis succès), note de l'activité, stockage
  function synchroniser() {
    clearTimeout(minuteur);
    if (!actif || !sale) return;
    sale = false;
    const F = etatFamilles(), S = niveauxSucces();
    // objectifs : toujours dans le même ordre (index fixes : les nouveaux s'ajoutent à la fin)
    let i = 0;
    const objectif = (id, score, max, statut) => {
      const p = 'cmi.objectives.' + (i++) + '.';
      ecrire(p + 'id', id);
      ecrire(p + 'score.min', 0);
      ecrire(p + 'score.max', max);
      ecrire(p + 'score.raw', score);
      ecrire(p + 'status', statut);
    };
    F.forEach(x => objectif(x.f.obj, x.note, 20, x.statut));
    S.forEach(x => objectif(x.x.obj, x.niv, 4, x.niv === 0 ? 'not attempted' : x.niv === 4 ? 'passed' : 'incomplete'));
    // note de l'activité : moyenne des grandes compétences (dès la première question)
    if (F.some(x => x.statut !== 'not attempted')) {
      ecrire('cmi.core.score.min', 0);
      ecrire('cmi.core.score.max', 20);
      ecrire('cmi.core.score.raw', arrondi(F.reduce((a, x) => a + x.note, 0) / F.length));
    }
    ecrire('cmi.suspend_data', empaqueter());
    api.LMSCommit('');
  }

  // durée de la séance au format SCORM 1.2 (HH:MM:SS)
  const deux = n => String(n).padStart(2, '0');
  function duree(ms) {
    const s = Math.round(ms / 1000);
    return `${deux(Math.floor(s / 3600))}:${deux(Math.floor(s / 60) % 60)}:${deux(s % 60)}`;
  }
  // fin de séance (bouton « Quitter l'activité » d'Éléa, fermeture de la page)
  let fini = false;
  function quitter() {
    if (!actif || fini) return;
    fini = true;
    synchroniser();
    ecrire('cmi.core.session_time', duree(Date.now() - debut));
    ecrire('cmi.core.exit', 'suspend');                 // l'activité reprend où elle en était
    api.LMSFinish('');
  }
  addEventListener('pagehide', quitter);
  addEventListener('beforeunload', quitter);

  /* =====================================================================
     Plein écran (tout le lanceur, cadre de l'application compris)
     ===================================================================== */
  const D = document;
  const enPleinEcran = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  const pleinEcranPossible = () => !!(D.fullscreenEnabled || D.webkitFullscreenEnabled);
  function pleinEcran() {
    const e = D.documentElement;
    if (enPleinEcran()) (D.exitFullscreen || D.webkitExitFullscreen).call(D);
    else if (e.requestFullscreen) e.requestFullscreen().catch(() => { /* refusé par le navigateur */ });
    else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
  }
  const ecoutesPE = [];
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => D.addEventListener(ev, () => ecoutesPE.forEach(fn => { try { fn(enPleinEcran()); } catch (e) { /* page du cadre déjà quittée */ } })));

  window.ELEA = {
    stockage, classe: CFG.classe, pleinEcran, enPleinEcran, pleinEcranPossible,
    // une page du cadre suit le plein écran (elle se désinscrit en partant)
    surPleinEcran: fn => { ecoutesPE.push(fn); return () => { const k = ecoutesPE.indexOf(fn); if (k >= 0) ecoutesPE.splice(k, 1); }; },
  };

  /* ---------- Le cadre de l'application ---------- */
  function ouvrir() {
    const f = D.createElement('iframe');
    f.id = 'appli';
    f.title = CFG.titre;
    f.setAttribute('allow', 'fullscreen');
    f.src = CFG.page;
    D.body.appendChild(f);
  }
  if (D.body) ouvrir(); else D.addEventListener('DOMContentLoaded', ouvrir);
})();
