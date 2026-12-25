/* ============================================================
   Navigation commune des applications : sommaire de toute
   l'application, accueil en lignes dépliables, progression.
   (même présentation et même fonctionnement que la navigation
   de l'application « Cinématique », voir docs/charte-applications.md §5)

   Utilisation :
     SOM.init({
       nom: 'Transformations acide-base',              nom de l'application
       id: 'transformations-acide-base',               clé de progression : localStorage « transformations-acide-base-progression »
       cleEx: 'transformations-acide-base-exercices',  (facultatif) résultats des exercices { id: { pts, max } }
       spa: false,                   true : application en une seule page, les pages sont des ancres (#cle)
       coches: true,                 (facultatif) false : le sommaire n'affiche pas l'avancement (coches, compteurs, notes des pages)
       liensDirects: false,          (facultatif) true : un module d'une seule page (ni fiche ni exercices) est un lien direct
                                     vers sa page dans le sommaire, sans sous-menu (application Fractions)
       mobile: false,                (facultatif) true : application mobile (installable, docs/applications-mobiles.md) :
                                     pas de lien vers le portail ; le bouton « Accueil » du sommaire mène à l'accueil
                                     de l'application, et l'accueil n'a pas de lien « Toutes les applications »
       flashcards: false,            true : l'application a des flashcards (modules/flashcards.js, voir assets/revisions.js) :
                                     entrée « Flashcards » du sommaire ; sur l'accueil, le bloc, les boutons des modules et la ligne
       plan: PLAN,
     });
     SOM.menu(cle)        cle = 'accueil' (bandeau avec le lien vers le portail ; application mobile : sans ce lien)
                          ou la clé d'une page du plan (sommaire)
     SOM.accueil(zone)    liste des modules en lignes dépliables, carte « Reprendre » ;
                          adresse index.html#module-N (résultat de recherche du portail) : module N déplié
     SOM.marquer(info)    { fait: true } (cours terminé…) ou { note } (note sur 20, on garde la meilleure)
     SOM.flashcards(fn)   (application avec flashcards) charge assets/revisions.js et les cartes, puis fn(REV, app)
     SOM.sansDoublon(tirer) tirage d'une série notée, sans question identique à une autre
     SOM.contexte()       { id, nom, spa, racine, adresse(cle), nomPage(cle) } : chemins depuis la page en cours

   PLAN = [{ n, titre, desc, fiche,          fiche : clé de la fiche récapitulative (s'il y a un cours)
             parties: [{ nom, slug, simulation, cours, exemple, questions, entrainement, noms }],
             sousModules,                    true : cours découpé en sous-modules (une partie par cours, nommé
                                             « Cours : … » dans noms.cours) : une seule liste de pages, puis la fiche
             ficheApres,                     (facultatif, module en une seule liste) la fiche juste après la partie
                                             d'indice ficheApres (0 : après la première) au lieu de la fin de la liste
             exercices, exNom, nbEx }]       page d'exercices du module (nbEx : nombre d'exercices comptés)
     Chaque type de page d'une partie vaut la clé de la page (nom du fichier sans .html,
     ou nom de l'ancre en mode page unique). noms : libellés propres, ex. { questions: 'Vérification' }.

   Page externe ↗ (module à faire situé dans une autre application, charte §5) : une partie
     { nom: 'Double périodicité', externe: { app: 'double-periodicite', page: 'index', nom: 'Simulateur : double périodicité',
                                             appNom: "Double périodicité d'une onde" } }
       app    : dossier de l'autre application ; page : clé de la page dans SON PLAN,
                ou 'index' pour une application sans plan (son accueil) ;
       nom    : libellé de la page dans le sommaire et sur l'accueil ;
       appNom : (facultatif) nom de l'autre application, écrit en petit (sinon « autre application ») ;
       ancre  : (facultatif) ancre ajoutée au lien (#lunette : TP lunette de banc-optique/).
     Lien : ../../<app>/modules/<page>.html (ou ../../<app>/index.html), dans une nouvelle fenêtre, icône ↗.
     État lu dans la progression de l'autre application (localStorage <app>-progression, même origine) :
       ✓ si la page est faite, sa note sinon ; page 'index' : faite dès que <app>-progression existe
       (une application sans plan l'enregistre à l'ouverture, page 'index' faite : SOM.menu('accueil') avec plan: []).
       L'état est relu quand la fenêtre redevient visible (retour depuis l'autre application).
     La page compte dans n/m et dans le ✓ du module ; elle n'entre jamais dans « Reprendre ».

   Ordinateur (900 px et plus) : sommaire toujours ouvert dans une colonne à gauche.
   Téléphone : bandeau « où suis-je » ; un appui déroule le sommaire sous le bandeau.
   ============================================================ */
(function () {
  'use strict';

  const C = { nom: '', id: 'app', cleEx: null, spa: false, coches: true, liensDirects: false, flashcards: false, plan: [] };

  // types de pages d'une partie, dans l'ordre d'affichage
  // (externe : page ↗ d'une autre application, voir l'en-tête)
  const ONGLETS = ['simulation', 'cours', 'exemple', 'questions', 'entrainement', 'externe'];
  const NOMS = { simulation: 'Simulation', cours: 'Cours', exemple: 'Exemple', questions: 'Questions', entrainement: 'Entraînement', fiche: 'Fiche récapitulative', exercices: 'Exercices' };
  const ICONES = { simulation: '▸', cours: 'C', exemple: 'Ex', questions: 'Q', entrainement: 'E', fiche: '≡', exercices: '#', externe: '↗' };
  // page Flashcards (application avec flashcards) : comme un module sans numéro, en bas du sommaire
  const FC = { n: '⧉', titre: 'Flashcards', cle: 'flashcards' };
  let compteFc = '';                     // « cartes ajoutées / total », connu une fois les cartes chargées

  const fmt = v => String(v).replace('.', ',');

  /* ---------- Progression (gardée dans le navigateur) ---------- */
  const clePro = () => C.id + '-progression';
  function lireProg() { try { return JSON.parse(localStorage.getItem(clePro())) || {}; } catch (e) { return {}; } }
  function ecrireProg(p) { try { localStorage.setItem(clePro(), JSON.stringify(p)); } catch (e) { /* stockage indisponible : rien à faire */ } }
  function lireExercices() {
    if (!C.cleEx) return {};
    try { return JSON.parse(localStorage.getItem(C.cleEx)) || {}; } catch (e) { return {}; }
  }
  let pageEnCours = null;
  const cleDePage = () => pageEnCours || (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  // info = { fait: true } quand une page est terminée, { note } pour une note sur 20 (on garde la meilleure)
  function marquer(info, cle) {
    const p = lireProg();
    cle = cle || cleDePage();
    p.pages = p.pages || {};
    const a = p.pages[cle] || {};
    if (info.fait) a.fait = true;
    if (info.note != null) a.note = Math.max(a.note == null ? 0 : a.note, info.note);
    p.pages[cle] = a;
    ecrireProg(p);
  }

  const pagesPartie = pt => ONGLETS.filter(o => pt[o]);
  const nomPage = (pt, o) => (pt && pt.noms && pt.noms[o]) || (o === 'externe' && pt && pt.externe ? pt.externe.nom : NOMS[o]);

  /* ---------- Pages externes ↗ (module situé dans une autre application) ---------- */
  // état { fait, note } lu dans la progression de l'autre application (jamais écrite ici)
  function etatExterne(x) {
    try {
      const v = localStorage.getItem(x.app + '-progression');
      if (v == null) return {};
      if (x.page === 'index') return { fait: true };            // application sans plan : ouverte
      const a = ((JSON.parse(v) || {}).pages || {})[x.page];
      return a && typeof a === 'object' ? a : {};
    } catch (e) { return {}; }
  }
  // adresse de la page dans l'autre application, depuis l'accueil (ou une application en une seule page) ou une page de module
  // (x.ancre, facultative : partie de la page à ouvrir, « #lunette » pour le TP lunette du banc d'optique)
  const adresseExterne = (x, depuisAccueil) => (C.spa || depuisAccueil ? '../' : '../../') + x.app + (x.page === 'index' ? '/index.html' : '/modules/' + x.page + '.html') + (x.ancre ? '#' + x.ancre : '');
  const appExterne = x => x.appNom || 'autre application';
  // lien qui ouvre l'autre application dans une nouvelle fenêtre (texte pour les lecteurs d'écran)
  const attrsExterne = x => ` target="_blank" rel="noopener" data-externe="${x.app}/${x.page}" aria-label="${x.nom} (↗ ouvre l'application ${appExterne(x)} dans une nouvelle fenêtre)"`;

  // une page est faite quand elle est terminée ou qu'elle a une note (page externe : dans l'autre application)
  const pageFaite = (pt, o, pages) => { const a = o === 'externe' ? etatExterne(pt.externe) : pages[pt[o]] || {}; return !!a.fait || a.note != null; };
  const partieFaite = (pt, pages) => pagesPartie(pt).every(o => pageFaite(pt, o, pages));
  const parties = m => m.parties || [];
  // module affiché en une seule liste de pages : une seule partie, ou des sous-modules de cours
  const plat = m => parties(m).length <= 1 || !!m.sousModules;

  /* ---------- Où se trouve-t-on ? ---------- */
  function situer(cle) {
    if (C.flashcards && cle === FC.cle) return { m: FC, onglet: 'flashcards' };
    for (const m of C.plan) {
      if (m.exercices === cle) return { m, onglet: 'exercices' };
      if (m.fiche && m.fiche === cle) {
        const h = C.spa ? '' : location.hash.slice(1), i = Math.max(0, parties(m).findIndex(p => p.slug === h));
        return { m, i, p: parties(m)[i], onglet: 'fiche' };
      }
      for (let i = 0; i < parties(m).length; i++) {
        const o = pagesPartie(m.parties[i]).find(x => m.parties[i][x] === cle);
        if (o) return { m, i, p: m.parties[i], onglet: o };
      }
    }
    return null;
  }
  // adresse d'une page (depuis l'accueil : pages dans modules/ ; depuis une page : même dossier)
  function adresse(cle, depuisAccueil) {
    if (C.spa) return '#' + cle;
    return (depuisAccueil ? 'modules/' : '') + cle + '.html';
  }
  function lien(m, p, onglet, depuisAccueil) {
    if (onglet === 'fiche') return adresse(m.fiche, depuisAccueil) + (!C.spa && p && p.slug && parties(m).length > 1 ? '#' + p.slug : '');
    if (onglet === 'exercices') return adresse(m.exercices, depuisAccueil);
    if (onglet === 'externe') return adresseExterne(p.externe, depuisAccueil);
    return adresse(p[onglet], depuisAccueil);
  }
  const accueilApp = () => (C.spa ? 'index.html' : '../index.html');
  // portail des applications (index.html à la racine du dépôt) : bouton « Accueil » du sommaire
  // (application mobile : ce bouton mène à l'accueil de l'application)
  const portail = () => (C.mobile ? accueilApp() : C.spa ? '../index.html' : '../../index.html');
  function libelle(cle) {
    const s = situer(cle);
    if (!s) return '';
    if (s.onglet === 'exercices') return `Module ${s.m.n} · ${s.m.exNom || 'Exercices'}`;
    const quoi = s.onglet === 'fiche' ? NOMS.fiche : nomPage(s.p, s.onglet);
    return !plat(s.m) && s.onglet !== 'fiche' ? `Module ${s.m.n} · ${s.p.nom} · ${quoi}` : `Module ${s.m.n} · ${quoi}`;
  }

  // nom d'une page pour l'élève : « Cours du module 1 », « Cours : lire le diagramme d'état » (flashcards : « Disponible après »)
  function nomPageEleve(cle) {
    const s = situer(cle);
    if (!s || !s.p) return cle;
    return (s.p.noms && s.p.noms[s.onglet]) || `${NOMS[s.onglet]} du module ${s.m.n}`;
  }

  /* ---------- Flashcards (assets/revisions.js) ---------- */
  // chemins depuis la page en cours : accueil (ou application en une seule page) ou page d'un module (dossier modules/)
  function contexte() {
    const dansModules = !C.spa && /\/modules\/[^/]*$/.test(location.pathname);
    return { id: C.id, nom: C.nom, spa: C.spa, racine: dansModules ? '../../' : '../', adresse: cle => adresse(cle, !dansModules), nomPage: nomPageEleve };
  }
  // charge assets/revisions.js (+ revisions.css) et les cartes de l'application, puis fn(REV, app)
  function flashcards(fn) {
    if (!C.flashcards) return false;
    const ctx = contexte();
    const suite = () => window.REV.charger(C.id, (ctx.racine === '../../' ? '' : 'modules/') + 'flashcards.js', app => { if (app) fn(window.REV, app); });
    if (window.REV) { suite(); return true; }
    if (!document.querySelector('link[href$="revisions.css"]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = ctx.racine + 'assets/revisions.css';
      document.head.appendChild(l);
    }
    let s = document.querySelector('script[src$="revisions.js"]');
    if (!s) { s = document.createElement('script'); s.src = ctx.racine + 'assets/revisions.js'; document.head.appendChild(s); }
    s.addEventListener('load', suite);
    return true;
  }

  /* ---------- Avancement d'un module (sommaire et accueil) ---------- */
  // une page par simulation, cours, série… ; les exercices comptent chacun pour un (ou la page pour un)
  const nbEx = m => (m.exercices ? (m.nbEx || 1) : 0);
  const totalModule = m => parties(m).reduce((n, pt) => n + pagesPartie(pt).length, 0) + nbEx(m);
  function exFaits(m, pages, ex) {
    if (!m.exercices) return 0;
    if (m.nbEx) return Math.min(m.nbEx, Object.keys(ex).length);
    const a = pages[m.exercices] || {};
    return a.fait || a.note != null ? 1 : 0;
  }
  const faitModule = (m, pages, ex) => parties(m).reduce((n, pt) => n + pagesPartie(pt).filter(o => pageFaite(pt, o, pages)).length, 0) + exFaits(m, pages, ex);
  // état d'une page : ✓ ou meilleure note
  function etatPage(cle, pages) {
    const a = typeof cle === 'object' ? etatExterne(cle) : pages[cle] || {};      // page externe : son objet externe
    return a.note != null ? fmt(a.note) + '/20' : a.fait ? '✓' : '';
  }

  /* ---------- Sommaire de toute l'application ---------- */
  const chev = '<span class="som-chev" aria-hidden="true">›</span>';
  const feuille = (href, ic, lib, etat, ici) =>
    `<a class="som-page${ici ? ' ici' : ''}" href="${href}"${ici ? ' aria-current="page"' : ''}><span class="ic" aria-hidden="true">${ic}</span>${lib}${etat ? `<em>${etat}</em>` : ''}</a>`;
  // les pages d'une partie (Cours ✓, Questions 16/20…)
  // page externe ↗ : nom, application d'origine en petit, nouvelle fenêtre
  const feuilleExterne = (m, p, pages) =>
    `<a class="som-page som-ext" href="${lien(m, p, 'externe')}"${attrsExterne(p.externe)}><span class="ic" aria-hidden="true">${ICONES.externe}</span>` +
    `<span class="som-ext-t">${p.externe.nom}<small>${appExterne(p.externe)}</small></span>${C.coches && etatPage(p.externe, pages) ? `<em>${etatPage(p.externe, pages)}</em>` : ''}</a>`;
  const feuillesPages = (m, p, s, pages) =>
    pagesPartie(p).map(o => o === 'externe' ? feuilleExterne(m, p, pages) : feuille(lien(m, p, o), ICONES[o], nomPage(p, o), C.coches ? etatPage(p[o], pages) : '', s.m === m && s.p === p && s.onglet === o)).join('');
  // la fiche du module (p : la partie dont la fiche s'ouvre à l'ancre ; null : la fiche entière)
  const feuilleFiche = (m, p, s) => (m.fiche ? feuille(lien(m, p, 'fiche'), ICONES.fiche, 'Fiche', '', s.m === m && s.onglet === 'fiche' && (!p || s.p === p)) : '');
  const feuilleEx = (m, s, pages) => feuille(lien(m, null, 'exercices'), ICONES.exercices, m.exNom || 'Exercices', m.nbEx || !C.coches ? '' : etatPage(m.exercices, pages), s.m === m && s.onglet === 'exercices');
  function sommaire(s, pages, ex) {
    return C.plan.map(m => {
      const ici = s.m === m, n = faitModule(m, pages, ex), t = totalModule(m), fini = C.coches && n === t;
      // (liensDirects) module d'une seule page, ni fiche ni exercices : la ligne est un lien direct vers la page
      if (C.liensDirects && t === 1 && parties(m).length === 1 && !m.fiche && !m.exercices) {
        const pt = parties(m)[0];
        return `<div class="som-smod${ici ? ' ici' : ''}"><a class="som-sligne" href="${lien(m, pt, pagesPartie(pt)[0])}"${ici ? ' aria-current="page"' : ''}>` +
          `<span class="som-snum${fini ? ' fait' : ''}">${fini ? '✓' : m.n}</span><span class="som-st">${m.titre}</span>${C.coches ? `<span class="som-sn">${n}/${t}</span>` : ''}${chev}</a></div>`;
      }
      let enfants;
      // une seule liste : les pages de chaque partie (sous-modules compris), puis la fiche
      if (plat(m)) enfants = `<div class="som-spages">${parties(m).map((p, i) => feuillesPages(m, p, s, pages) + (i === m.ficheApres ? feuilleFiche(m, null, s) : '')).join('')}${m.ficheApres == null ? feuilleFiche(m, null, s) : ''}${m.exercices ? feuilleEx(m, s, pages) : ''}</div>`;
      else enfants = m.parties.map((p, i) => {
        const pici = ici && s.p === p, id = `som-s${m.n}-${i}`;
        return `<button type="button" class="som-spt${pici ? ' ici' : ''}" aria-expanded="${pici}" aria-controls="${id}">${C.coches && partieFaite(p, pages) ? '<span class="som-v" aria-label="terminé">✓</span>' : ''}${p.nom}${chev}</button>` +
          `<div class="som-spages" id="${id}"${pici ? '' : ' hidden'}>${feuillesPages(m, p, s, pages)}${p.externe ? '' : feuilleFiche(m, p, s)}</div>`;
      }).join('') + (m.exercices ? `<div class="som-spages">${feuilleEx(m, s, pages)}</div>` : '');
      return `<div class="som-smod${ici ? ' ici' : ''}"><button type="button" class="som-sligne" aria-expanded="${ici}" aria-controls="som-s${m.n}">` +
        `<span class="som-snum${fini ? ' fait' : ''}">${fini ? '✓' : m.n}</span><span class="som-st">${m.titre}</span>${C.coches ? `<span class="som-sn">${n}/${t}</span>` : ''}${chev}</button>` +
        `<div class="som-senf" id="som-s${m.n}"${ici ? '' : ' hidden'}>${enfants}</div></div>`;
    }).join('') + (C.flashcards ? sommaireFc(s) : '');
  }
  // entrée « ⧉ Flashcards » : comme un module sans numéro, la page encadrée sur flashcards.html
  function sommaireFc(s) {
    const ici = s.m === FC;
    return `<div class="som-smod${ici ? ' ici' : ''}"><button type="button" class="som-sligne" aria-expanded="${ici}" aria-controls="som-sfc">` +
      `<span class="som-snum">${FC.n}</span><span class="som-st">${FC.titre}</span><span class="som-sn" data-rev-compte>${compteFc}</span>${chev}</button>` +
      `<div class="som-senf" id="som-sfc"${ici ? '' : ' hidden'}><div class="som-spages">${feuille(adresse(FC.cle), FC.n, FC.titre, '', ici)}</div></div></div>`;
  }

  /* ---------- Retour sur la fenêtre (pages externes ↗) ---------- */
  const aDesExternes = () => C.plan.some(m => parties(m).some(pt => pt.externe));
  // fn() quand la fenêtre redevient visible ou reprend le focus (une seule fois par retour)
  function surRetour(fn) {
    let dernier = 0;
    const f = () => { if (document.visibilityState !== 'visible' || Date.now() - dernier < 300) return; dernier = Date.now(); fn(); };
    document.addEventListener('visibilitychange', f);
    addEventListener('focus', f);
  }

  /* ---------- Navigation d'une page ---------- */
  let ecoute = false;
  const html = document.documentElement;
  function ouvrir(oui) {
    html.classList.toggle('som-ouvert', oui);
    const b = document.querySelector('.som-ou');
    if (b) { b.setAttribute('aria-expanded', oui); b.querySelector('.som-ou-chev').textContent = oui ? '▴' : '▾'; }
  }
  function menu(cle) {
    const racine = document.getElementById('app-nav');
    if (!racine) return;
    if (!ecoute) {
      ecoute = true;
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && html.classList.contains('som-ouvert')) ouvrir(false); });
    }
    html.classList.remove('som-nav', 'som-ouvert');
    pageEnCours = C.spa ? cle : null;
    // accueil de l'application : bandeau avec le lien vers le portail des applications (application mobile : sans ce lien)
    if (cle === 'accueil' || !situer(cle)) {
      // application d'un seul écran (plan vide) : son ouverture est enregistrée (page 'index' faite),
      // pour qu'une page externe ↗ d'une autre application la compte comme faite ; une page faite
      // (et non seulement « derniere ») est aussi gardée par l'enregistrement de la progression (assets/progression.js)
      if (!C.plan.length && C.id !== 'app') { const p = lireProg(); p.pages = p.pages || {}; if (!(p.pages.index && p.pages.index.fait)) { p.pages.index = { fait: true }; ecrireProg(p); } }
      racine.innerHTML = '<div class="app-topbar">' + (C.mobile ? '' : '<a class="som-pilule" href="../index.html"><span aria-hidden="true">←</span><span class="som-court">Applications</span><span class="som-long">Toutes les applications</span></a>') +
        `<div class="app-topbar-title"><span class="app-name">${C.nom}</span></div></div><div class="app-topbar-spacer"></div>`;
      return;
    }
    const prog = lireProg();
    if (cle !== FC.cle) { prog.derniere = cle; ecrireProg(prog); }   // pour « Reprendre » sur l'accueil
    html.classList.add('som-nav');
    // (re)construit le bandeau et le sommaire ; sur une fiche, la partie dépend de l'ancre
    function rendre() {
      const s = situer(cle), pages = lireProg().pages || {}, ex = lireExercices();
      const multi = !plat(s.m), fc = s.m === FC;
      const ou = fc ? FC.titre : s.onglet === 'exercices' ? (s.m.exNom || NOMS.exercices) : s.onglet === 'fiche' ? NOMS.fiche
        : multi ? `${s.p.nom} · ${nomPage(s.p, s.onglet)}` : nomPage(s.p, s.onglet);
      racine.innerHTML =
        `<div class="som-barre"><button type="button" class="som-ou" aria-expanded="false" aria-controls="som-som" aria-label="Sommaire : ${fc ? '' : 'module ' + s.m.n + ', '}${ou}">` +
        `<span class="som-snum">${s.m.n}</span><span class="som-ou-t"><small>${fc ? C.nom : s.m.titre}</small><b>${ou}</b></span><span class="som-ou-chev" aria-hidden="true">▾</span></button></div>` +
        '<div class="som-barre-esp"></div><div class="som-voile"></div>' +
        `<aside class="som-som" id="som-som" aria-label="Sommaire"><div class="som-tete"><a class="som-app" href="${accueilApp()}">${C.nom}</a>` +
        `<a class="som-pilule" href="${portail()}"><span aria-hidden="true">⌂</span>Accueil</a></div>` +
        `<p class="som-lab">Sommaire</p><nav class="som-arbre" aria-label="Modules">${sommaire(s, pages, ex)}</nav></aside>`;
      // déplier / replier un module ou une partie sur place
      racine.querySelectorAll('button.som-sligne, .som-spt').forEach(b => b.addEventListener('click', () => {
        const oui = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', oui);
        document.getElementById(b.getAttribute('aria-controls')).hidden = !oui;
      }));
      racine.querySelector('.som-ou').addEventListener('click', () => ouvrir(!html.classList.contains('som-ouvert')));
      racine.querySelector('.som-voile').addEventListener('click', () => ouvrir(false));
      // un lien vers une autre partie de la même page ne recharge pas la page : on referme
      racine.querySelectorAll('.som-page, a.som-sligne, .som-pilule, .som-app').forEach(a => a.addEventListener('click', () => ouvrir(false)));
      // ordinateur : la page en cours visible dans la colonne
      const ici = racine.querySelector('.som-page.ici'), col = racine.querySelector('.som-som');
      if (ici && col.scrollHeight > col.clientHeight) col.scrollTop = ici.offsetTop - col.clientHeight / 2;
    }
    rendre();
    // pages externes ↗ : leur état est relu quand la fenêtre redevient visible (retour depuis l'autre
    // application), sans replier ce que l'élève a déplié ni rouvrir le sommaire du téléphone
    if (aDesExternes()) surRetour(() => {
      const ouverts = [...racine.querySelectorAll('[aria-expanded="true"][aria-controls]')].map(b => b.getAttribute('aria-controls'));
      const col = racine.querySelector('.som-som'), haut = col ? col.scrollTop : 0, tel = html.classList.contains('som-ouvert');
      rendre();
      racine.querySelectorAll('button[aria-controls]').forEach(b => {
        const id = b.getAttribute('aria-controls'), oui = ouverts.indexOf(id) >= 0;
        if (b.classList.contains('som-ou')) return;
        b.setAttribute('aria-expanded', oui);
        const z = document.getElementById(id);
        if (z) z.hidden = !oui;
      });
      const col2 = racine.querySelector('.som-som');
      if (col2) col2.scrollTop = haut;
      if (tel) ouvrir(true);
    });
    // flashcards : compteur de l'entrée du sommaire, une fois les cartes chargées
    flashcards((REV, app) => {
      compteFc = REV.compte(app);
      racine.querySelectorAll('[data-rev-compte]').forEach(x => { x.textContent = compteFc; });
    });
    const s = situer(cle);
    if (C.spa || s.onglet !== 'fiche') return;
    // fiche : la partie choisie est donnée par l'ancre de la page (#slug)
    // (les figures de la fiche peuvent se dessiner après le premier défilement : on recale la page sur l'ancre)
    if (location.hash.length > 1) {
      const aller = () => { const e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); };
      addEventListener('load', () => { aller(); setTimeout(aller, 250); });
    }
    addEventListener('hashchange', () => { rendre(); ouvrir(false); });
  }

  /* ---------- Accueil : une ligne dépliable par module ---------- */
  function accueil(zone, garder) {
    const prog = lireProg(), pages = prog.pages || {}, ex = lireExercices();
    const derniere = prog.derniere && situer(prog.derniere) ? prog.derniere : null;
    const total = totalModule, fait = m => faitModule(m, pages, ex);
    // module demandé par l'adresse (#module-3 : résultat de recherche du portail), sinon celui de la dernière page, sinon le premier non terminé
    const demande = !C.spa && (/^#module-(\d+)$/.exec(location.hash) || [])[1], mDemande = demande && C.plan.find(m => String(m.n) === demande);
    const ouvert = garder !== undefined ? garder : mDemande ? mDemande.n : derniere ? situer(derniere).m.n : (C.plan.find(m => fait(m) < total(m)) || C.plan[0]).n;
    const bt = (cle, txt, cls) => `<a class="som-bt${cls ? ' ' + cls : ''}" href="${adresse(cle, true)}">${txt}</a>`;
    // bouton d'une page d'une partie : Cours ✓, Questions 14/20…
    const btPage = (pt, o) => {
      // page externe ↗ : nouvelle fenêtre, application d'origine en petit
      if (o === 'externe') {
        const x = pt.externe, e = etatExterne(x), fini = pageFaite(pt, o, pages);
        const etat = e.note != null ? ` <span class="som-sc">${fmt(e.note)}/20</span>` : fini ? ' ✓' : '';
        return `<a class="som-bt som-bt-ext${fini ? ' fait' : ''}" href="${adresseExterne(x, true)}"${attrsExterne(x)}><span aria-hidden="true">${ICONES.externe}</span>` +
          `<span class="som-ext-t">${x.nom}${etat}<small>${appExterne(x)}</small></span></a>`;
      }
      const a = pages[pt[o]] || {}, fini = pageFaite(pt, o, pages);
      const etat = a.note != null ? ` <span class="som-sc">${fmt(a.note)}/20</span>` : fini ? ' ✓' : '';
      return bt(pt[o], nomPage(pt, o) + etat, (fini ? 'fait ' : '') + (derniere === pt[o] ? 'ici' : ''));
    };
    const module = m => {
      const n = fait(m), t = total(m), termine = n === t, ouv = m.n === ouvert;
      const multi = !plat(m);
      const btFiche = m.fiche ? bt(m.fiche, multi || m.sousModules ? 'Fiche récapitulative' : 'Fiche', derniere === m.fiche ? 'ici' : '') : '';
      const btEx = m.exercices ? bt(m.exercices, (m.exNom || NOMS.exercices) + ' →', 'noir') : '';
      // module à une seule partie : tout dans la même carte ; sous-modules de cours : une seule carte,
      // les pages en liste puis la fiche ; sinon une carte par partie, puis la fiche
      const groupes = m.sousModules ? [parties(m)] : parties(m).map(pt => [pt]);
      const corps = (parties(m).length ? `<div class="som-grille${multi ? ' deux' : ''}">` + groupes.map(g =>
        `<div class="som-partie">${multi || m.exercices ? `<span class="som-partie-nom${partieFaite(g[0], pages) ? ' ok' : ''}">${g[0].nom}</span>` : ''}<div class="som-actions${m.sousModules ? ' som-liste' : ''}">${g.map((pt, i) => pagesPartie(pt).map(o => btPage(pt, o)).join('') + (!multi && i === m.ficheApres ? btFiche : '')).join('')}${multi || m.ficheApres != null ? '' : btFiche}</div></div>`).join('') +
        `</div>` : '') + `${multi && btFiche ? `<div class="som-actions">${btFiche}</div>` : ''}${btEx ? `<div class="som-actions">${btEx}</div>` : ''}`;
      return `<div class="som-module"><button class="som-ligne" type="button" id="som-b${m.n}" aria-expanded="${ouv}" aria-controls="som-m${m.n}">` +
        `<span class="som-badge${termine ? ' fait' : ''}">${termine ? '✓' : m.n}</span>` +
        `<span class="som-ligne-t">${m.titre}<small>${m.desc}</small></span><span class="som-ligne-n">${n}/${t}</span><span class="som-chev" aria-hidden="true">›</span></button>` +
        `<div class="som-ouvert" id="som-m${m.n}" role="region" aria-labelledby="som-b${m.n}"${ouv ? '' : ' hidden'}>${corps}</div></div>`;
    };
    // ligne « Flashcards » en bas de la liste (description et compteur : assets/revisions.js)
    const ligneFc = C.flashcards ? `<div class="som-module"><a class="som-ligne" href="${adresse(FC.cle, true)}"><span class="som-badge">${FC.n}</span>` +
      `<span class="som-ligne-t">${FC.titre}<small data-rev-desc>Des cartes pour retenir l'essentiel du chapitre</small></span><span class="som-ligne-n" data-rev-compte></span><span class="som-chev" aria-hidden="true">›</span></a></div>` : '';
    zone.innerHTML = (derniere ? `<a class="som-reprendre" href="${adresse(derniere, true)}"><small>Reprendre</small><b>${libelle(derniere)} →</b></a>` : '') +
      `<div class="som-modules">${C.plan.map(module).join('')}${ligneFc}</div>`;
    // flashcards : bloc sous « Reprendre », bouton dans chaque module, compteur de la ligne
    flashcards(REV => REV.accueil(zone, REV.app(C.id)));
    // un seul module déplié à la fois
    const lignes = zone.querySelectorAll('button.som-ligne');
    lignes.forEach(b => b.addEventListener('click', () => {
      const ouvrirLigne = b.getAttribute('aria-expanded') !== 'true';
      lignes.forEach(x => { x.setAttribute('aria-expanded', 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = true; });
      if (ouvrirLigne) {
        b.setAttribute('aria-expanded', 'true');
        document.getElementById(b.getAttribute('aria-controls')).hidden = false;
        setTimeout(() => b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
      }
    }));
    // module demandé : sa ligne est amenée au milieu de l'écran
    if (mDemande && garder === undefined) { const b = document.getElementById('som-b' + mDemande.n); if (b) setTimeout(() => b.scrollIntoView({ block: 'center' }), 60); }
    // pages externes ↗ : état relu au retour depuis l'autre application (le module déplié reste déplié)
    if (garder === undefined && aDesExternes()) surRetour(() => {
      const b = zone.querySelector('button.som-ligne[aria-expanded="true"]');
      accueil(zone, b ? +b.id.replace('som-b', '') : null);
    });
  }

  /* ---------- Séries : jamais deux fois la même question ----------
     tirer() → liste de questions. Une question identique à une autre de la série (même énoncé, mêmes figures,
     mêmes valeurs, mêmes choix) est remplacée par une question du même thème d'un nouveau tirage ;
     au bout de 30 tirages sans question différente (réserve trop petite), elle est gardée. */
  function sansDoublon(tirer) {
    const cle = q => {
      try {
        return JSON.stringify(q, (k, v) => (Array.isArray(v) && k === 'options' ? v.map(x => JSON.stringify(x)).sort() : v))
          .replace(/(id=\\?["']|#)[\w-]+/g, '$1');            // numéros d'éléments des figures : sans importance
      } catch (e) { return q; }
    };
    const L = tirer(), vues = new Set();
    for (let i = 0; i < L.length; i++) {
      const autres = new Set(L.slice(i + 1).map(cle));
      for (let n = 0; n < 30 && vues.has(cle(L[i])); n++) {
        const q = tirer().find(x => x.theme === L[i].theme && !vues.has(cle(x)) && !autres.has(cle(x)));
        if (q) L[i] = q;
      }
      vues.add(cle(L[i]));
    }
    return L;
  }

  // (chaque appel remplace toute la configuration : une page qui charge le moteur d'une autre application la reconfigure)
  function init(opts) { Object.assign(C, { nom: '', id: 'app', cleEx: null, spa: false, coches: true, liensDirects: false, flashcards: false, plan: [] }, opts); compteFc = ''; return window.SOM; }

  window.SOM = { init, menu, accueil, marquer, situer, libelle, lireProg, NOMS, contexte, flashcards, sansDoublon };
})();
