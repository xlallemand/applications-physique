/* ============================================================
   Calcul numérique — visite guidée de la première ouverture (CN.ouvrirVisite)
   (même fonctionnement que modules/tutoriel.js de l'application Équations en physique)
   ------------------------------------------------------------
   Rôle : à la première ouverture de l'accueil (élève qui n'a encore rien fait),
   une suite d'écrans par-dessus la page présente l'application, une notion par écran :
     bienvenue (gros bouton « Commencer la visite ») → bouton Réglages → choix automatique
     → pavé sur ordinateur → test de positionnement → découverte → séance de 5 questions
     → défi chrono → ton suivi → fiches des compétences → pourquoi sauvegarder
     → installation (dernier écran).
   À partir du 2e écran, la même image du menu déroulant (redessinée en HTML,
   comme dans l'application) reste en place, sans bouger : seule la zone expliquée
   est entourée, les autres sont grisées ; pour les réglages, une vignette
   avec la section des réglages est posée par-dessus le menu. Le texte est dessous.
   « Passer la visite » toujours visible ; « ← Précédent » / « Suivant → » ;
   balayage gauche / droite au doigt ; Échap = passer.
   Plein écran sur téléphone, fenêtre centrée sur ordinateur (≥ 900 px).

   L'écran atteint est gardé : si la page se recharge, ou si l'application
   installée s'ouvre (Android, ordinateur : même stockage que le navigateur),
   la visite reprend au même écran (dernier écran : « ✓ Application installée »).
   Sur iPhone, l'application installée a son propre stockage : la visite y
   recommence au début, et le dernier écran dit qu'elle est déjà installée.

   Chargé sur l'accueil seulement (index.html), après cn.js et sauvegarde.js.
   Adresse index.html#visite : la visite depuis le début (bouton « Revoir la
   visite guidée » des réglages, depuis une autre page).

   Stockage (localStorage, dans un try/catch) :
     calcul-numerique-tutoriel   { etape: '<écran>', fini: true | false }
       fini : terminée ou passée (seul fini est enregistré dans les copies de secours, modules/sauvegarde.js)

   API :
     CN.ouvrirVisite(debut)   ouvre la visite (debut : depuis le premier écran, sinon à l'écran gardé)
   ============================================================ */
(function () {
  'use strict';
  const X = window.CN;
  if (!X) return;
  const APP = 'calcul-numerique';
  const CLE = APP + '-tutoriel';
  const el = X.el;

  function lire() { try { const v = JSON.parse(localStorage.getItem(CLE)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function ecrire(v) { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) { /* stockage indisponible : la visite marche pour cette page */ } }
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  // état d'installation (modules/sauvegarde.js)
  const etatInstall = () => (X.sauvegarde && X.sauvegarde.etatInstall ? X.sauvegarde.etatInstall()
    : { installee: standalone(), invite: false, ios: false, android: false, surLeWeb: /^https?:$/.test(location.protocol) });

  /* ---------- Dessins ---------- */
  // logo : « ×10ⁿ » sur une règle graduée (même dessin que les icônes de l'application)
  const LOGO = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="currentColor" font-family="Arial, Helvetica, sans-serif" font-weight="700">' +
    '<text x="56" y="72" font-size="40" text-anchor="middle">×10</text><text x="98" y="44" font-size="22" text-anchor="middle">n</text>' +
    '<path d="M22 84h76M22 78v6M34 80v4M46 80v4M58 78v6M70 80v4M82 80v4M98 78v6" stroke="currentColor" stroke-width="3" fill="none"/></g></svg>';

  // image du menu déroulant (bandeau « où suis-je » + sommaire), mêmes libellés que l'application ;
  // data-z : écran(s) de la visite où la zone est entourée (les autres zones sont grisées)
  const ZONES = ['decouverte', 'seance', 'defi', 'suivi', 'fiches'];
  function imageMenu() {
    const ligne = (n, t, zone) => '<div class="tu-m-ligne tu-g" data-z="' + zone + '"><span class="tu-m-num">' + n + '</span><span class="tu-m-st">' + t + '</span><span class="tu-m-chev">›</span></div>';
    const P = X.PLAN || [];
    const nom = k => (P[k] && P[k].titre) || ['Découverte', 'Séance de 5 questions', 'Défi chrono : conversions', 'Mon suivi', 'Fiches des compétences'][k];
    return '<div class="tu-m" aria-hidden="true">' +
      '<div class="tu-m-barre"><span class="tu-m-ou tu-g"><span class="tu-m-num plein">1</span><span class="tu-m-ou-t"><small>' + nom(0) + '</small><b>' + nom(0) + '</b></span><span class="tu-m-ouchev">▴</span></span>' +
        '<span class="tu-m-rond tu-g" data-z="reglages">⚙</span></div>' +
      '<div class="tu-m-som">' +
        '<div class="tu-m-tete"><b class="tu-g">Calcul numérique</b><span class="tu-m-pil tu-g">⌂ Accueil</span></div>' +
        '<div class="tu-m-pils"><span class="tu-m-pil tu-g" data-z="reglages">⚙ Réglages</span><span class="tu-m-pil tu-g" data-z="sauvegarde installation">⤓ Sauvegarde</span></div>' +
        ZONES.map((z, k) => ligne(k + 1, nom(k), z)).join('') +
      '</div></div>' +
      '<div class="tu-vig" hidden></div>';
  }
  // vignette d'un réglage posée sur le menu : titre de la section et ses choix (le choix actuel en couleur)
  function vignette(h, choix, val) {
    return '<div class="tu-vig-t"><b>⚙ Réglages</b></div><div class="tu-vig-h">' + h + '</div>' +
      '<div class="tu-vig-seg">' + choix.map(c => '<span' + (String(c[0]) === String(val) ? ' class="on"' : '') + '>' + c[1] + '</span>').join('') + '</div>';
  }
  const titre = t => '<h2 id="tu-titre" tabindex="-1">' + t + '</h2>';
  const texte = t => '<p class="tu-texte">' + t + '</p>';

  /* ---------- Les écrans ----------
     zone : zone du menu entourée ; vig() : vignette posée sur le menu (aria-hidden) ; rendu() : texte sous l'image */
  const ECRANS = [
    { id: 'bienvenue', sansImage: true, sansPied: true, rendu: () =>
      '<div class="tu-accueil"><div class="tu-logo">' + LOGO + '</div>' + titre('Bienvenue dans Calcul numérique') +
      texte('Puissances de 10, écriture d’un résultat et conversions : découvre chaque notion, puis entraîne-toi à ton rythme.') +
      '<button type="button" class="btn-primary tu-go" data-suivant>Commencer la visite →</button>' +
      '<p class="tu-duree">1 minute</p></div>' },

    { id: 'reglages', zone: 'reglages', rendu: () =>
      titre('Les réglages') +
      texte('Le bouton <b>⚙</b> ouvre les réglages. Il est <span class="tu-tel">en haut à droite de chaque page et </span>dans le menu.') },

    { id: 'automatique',
      vig: () => vignette('Ce que tu travailles', [[1, 'Automatique (conseillé)'], [0, 'Je choisis']], X.reglages().auto ? 1 : 0),
      rendu: () => titre('Le choix automatique') +
        texte('L’application choisit pour toi les compétences à travailler, d’après tes résultats. Avec « Je choisis », tu les coches toi-même.') },

    { id: 'pave',
      vig: () => vignette('Pavé à l’écran sur ordinateur', [['oui', 'Affiché'], ['non', 'Masqué (clavier)']], X.reglages().pave),
      rendu: () => titre('Le pavé sur ordinateur') +
        texte('Sur ordinateur, tu peux masquer le pavé et taper au clavier. Sur un écran tactile, il reste toujours affiché.') },

    { id: 'test',
      vig: () => vignette('Test de positionnement', X.C.THEMES.map(t => [t.id, t.nom]), null),
      rendu: () => titre('Le test de positionnement') +
        texte('Tu as déjà de bonnes bases ? Six questions difficiles sur un thème : ce que tu réussis est compté comme <b>acquis</b>, et tu passes à la suite.') },

    { id: 'decouverte', zone: 'decouverte', rendu: () =>
      titre('La découverte') +
      texte('Trois parcours guidés : <b>puissances de 10</b>, <b>écrire un résultat</b> et <b>conversions</b>. Une notion, un exemple, puis à toi.') +
      '<p class="tu-note">Pour bien commencer.</p>' },

    { id: 'seance', zone: 'seance', rendu: () =>
      titre('La séance de 5 questions') +
      texte('<b>5 questions</b> choisies d’après tes progrès, dans le thème de ton choix. Des <b>aides</b> si tu bloques.') },

    { id: 'defi', zone: 'defi', rendu: () =>
      titre('Le défi chrono') +
      texte('<b>10 conversions</b> le plus vite possible : bats ton record.') },

    { id: 'suivi', zone: 'suivi', rendu: () =>
      titre('Ton suivi') +
      texte('Les <b>compétences</b> à travailler, avec ton avancement. Et des <b>succès</b> à débloquer.') },

    { id: 'fiches', zone: 'fiches', rendu: () =>
      titre('Les fiches des compétences') +
      texte('Chaque compétence expliquée sur une fiche, à relire quand tu bloques.') },

    { id: 'sauvegarde', zone: 'sauvegarde', rendu: () =>
      titre('Pourquoi sauvegarder ?') +
      texte('Ta progression est enregistrée sur cet appareil seulement. Une <b>copie</b> te permet de la retrouver si tu changes de téléphone ou si le navigateur s’efface.') },

    { id: 'installation', zone: 'installation', dernier: true, rendu: () =>
      titre('Installe l’application') +
      texte('Tu auras une icône sur ton écran d’accueil. L’application fonctionnera sans réseau et ta progression sera protégée.') +
      '<div class="tu-install-z" aria-live="polite">' + blocInstall() + '</div>' }
  ];

  /* ---------- Installation (dernier écran), selon l'appareil ---------- */
  function blocInstall() {
    const st = etatInstall();
    if (standalone()) return '<div class="tu-ok">✓ Tu utilises l’application installée.</div>';
    if (st.installee) return '<div class="tu-ok">✓ Application installée. Tu peux finir la visite ici ou dans l’application.</div>';
    if (!st.surLeWeb) return '<div class="tu-install"><p>Ouverte depuis un fichier de l’ordinateur, l’application ne s’installe pas : ouvre-la depuis son adresse en ligne.</p></div>';
    if (st.invite) return '<div class="tu-install"><button type="button" class="btn-primary" data-installer>Installer l’application</button></div>';
    // pas d'installation automatique : marche à suivre pour cet appareil et ce navigateur (modules/sauvegarde.js)
    const S = X.sauvegarde;
    if (S && S.marcheInstall) return '<div class="tu-install"><p>Ton navigateur n’a pas de bouton d’installation : voici comment faire.</p>' + S.marcheInstall(S.situation(), false) + '</div>';
    return '<div class="tu-install"><p>Ce navigateur ne propose pas d’installer l’application. Avec Chrome ou Edge, un bouton « Installer » apparaît ici.</p></div>';
  }
  function majInstall() {
    const b = racine && racine.querySelector('.tu-install-z');
    if (b) b.innerHTML = blocInstall();
  }
  if (X.sauvegarde && X.sauvegarde.surInstall) X.sauvegarde.surInstall(majInstall);

  /* ---------- Affichage ----------
     la fenêtre est construite une fois : en-tête, image du menu (gardée d'un écran à l'autre), texte, pied */
  const etat = { i: 0 };
  let racine = null, boite = null, tete = null, image = null, corps = null, pied = null, retourFocus = null, verrou = false;
  const garder = fini => ecrire({ etape: ECRANS[etat.i].id, fini: !!fini });

  function afficher(focus) {
    const E = ECRANS[etat.i], n = ECRANS.length;
    garder(false);
    tete.innerHTML = '<div class="tu-points" aria-hidden="true">' + ECRANS.map((x, k) => '<i class="' + (k < etat.i ? 'fait' : k === etat.i ? 'ici' : '') + '"></i>').join('') + '</div>' +
      '<span class="tu-n">' + (etat.i + 1) + '/' + n + '</span>' +
      (E.dernier ? '<button type="button" class="tu-passer" data-fermer>Fermer</button>' : '<button type="button" class="tu-passer" data-passer>Passer la visite</button>');
    // image : zone entourée, autres grisées, vignette éventuelle (l'image elle-même ne bouge pas)
    image.hidden = !!E.sansImage;
    image.querySelectorAll('[data-z]').forEach(z => z.classList.toggle('tu-hl', !!E.zone && z.dataset.z.split(' ').indexOf(E.zone) >= 0));
    const v = image.querySelector('.tu-vig');
    v.hidden = !E.vig;
    v.innerHTML = E.vig ? E.vig() : '';
    corps.className = 'tu-corps' + (E.sansImage ? ' tu-corps-centre' : '');
    corps.innerHTML = E.rendu();
    pied.hidden = !!E.sansPied;
    pied.innerHTML = E.sansPied ? '' : (E.dernier ? '<button type="button" class="btn-secondary tu-retour" data-precedent aria-label="Précédent">←</button>'
        : '<button type="button" class="btn-secondary" data-precedent>← Précédent</button>') +
      (E.dernier ? '<a class="btn-primary tu-fin" href="modules/decouverte.html" data-terminer>Commencer la Découverte →</a>'
        : '<button type="button" class="btn-primary" data-suivant>Suivant →</button>');
    corps.scrollTop = 0;
    if (focus) { const h = boite.querySelector('#tu-titre'); if (h) h.focus({ preventScroll: true }); }
  }
  // changement d'écran, protégé contre le double appui (350 ms)
  function aller(k) {
    if (verrou || k < 0 || k >= ECRANS.length) return;
    etat.i = k;
    afficher(true);
    verrou = true;
    boite.style.pointerEvents = 'none';
    setTimeout(() => { verrou = false; if (boite) boite.style.pointerEvents = ''; }, 350);
  }
  const peutAvancer = () => etat.i < ECRANS.length - 1;

  function fermer() {
    if (!racine) return;
    garder(true);
    racine.remove(); racine = boite = tete = image = corps = pied = null;
    document.documentElement.classList.remove('tu-ouvert');
    removeEventListener('keydown', clavier, true);
    if (retourFocus && retourFocus.focus) retourFocus.focus({ preventScroll: true });
  }
  // Échap : passer ; Tab : le focus reste dans la visite
  function clavier(e) {
    if (!racine) return;
    if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
    if (e.key !== 'Tab') return;
    const f = [].slice.call(boite.querySelectorAll('button:not([disabled]), a[href]')).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const premier = f[0], dernier = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === premier || !boite.contains(document.activeElement))) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  }

  function ouvrirVisite(debut) {
    const v = lire();
    etat.i = 0;
    if (!debut && v && typeof v.etape === 'string') { const k = ECRANS.findIndex(x => x.id === v.etape); if (k > 0) etat.i = k; }
    if (racine) { afficher(true); return; }
    retourFocus = document.activeElement;
    racine = el('div', 'tu-racine');
    boite = el('div', 'tu');
    boite.setAttribute('role', 'dialog');
    boite.setAttribute('aria-modal', 'true');
    boite.setAttribute('aria-labelledby', 'tu-titre');
    tete = el('div', 'tu-tete');
    image = el('div', 'tu-img', imageMenu());
    corps = el('div', 'tu-corps');
    pied = el('div', 'tu-pied');
    [tete, image, corps, pied].forEach(x => boite.appendChild(x));
    racine.appendChild(el('div', 'tu-voile'));
    racine.appendChild(boite);
    document.body.appendChild(racine);
    document.documentElement.classList.add('tu-ouvert');
    addEventListener('keydown', clavier, true);

    boite.addEventListener('click', e => {
      const b = e.target.closest('button, a');
      if (!b || verrou) return;
      if (b.hasAttribute('data-suivant')) { if (etat.i < ECRANS.length - 1) aller(etat.i + 1); return; }
      if (b.hasAttribute('data-precedent')) { aller(etat.i - 1); return; }
      if (b.hasAttribute('data-passer') || b.hasAttribute('data-fermer')) { fermer(); return; }
      if (b.hasAttribute('data-terminer')) { garder(true); return; }          // le lien ouvre la Découverte
      if (b.hasAttribute('data-installer')) { X.sauvegarde.installer(); majInstall(); return; }
    });
    // balayage au doigt : vers la gauche = suivant, vers la droite = précédent
    let x0 = null, y0 = null;
    boite.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    boite.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
      if (dx < 0 && peutAvancer()) aller(etat.i + 1);
      else if (dx > 0 && etat.i > 0) aller(etat.i - 1);
    }, { passive: true });
    afficher(true);
    if (!reduit()) boite.classList.add('tu-entree');
  }

  /* ---------- Au chargement de l'accueil ---------- */
  // élève qui n'a encore rien fait : ni question enregistrée, ni étape de la Découverte, ni test de positionnement, ni défi
  function nouveau() {
    return !X.notes().length && !X.decouverteFaits().length && X.C.liste.every(c => !X.stats(c.id).n) &&
      X.C.THEMES.every(t => !X.testFait(t.id)) && !(X.lireDefi && X.lireDefi().n > 0);
  }
  addEventListener('DOMContentLoaded', () => {
    if (location.hash === '#visite') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* l'ancre reste : sans effet */ }
      ouvrirVisite(true);
      return;
    }
    const v = lire();
    if (v ? !v.fini : nouveau()) ouvrirVisite(false);
  });
  // adresse changée sans rechargement (index.html#visite depuis l'accueil)
  addEventListener('hashchange', () => {
    if (location.hash !== '#visite') return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* sans effet */ }
    ouvrirVisite(true);
  });

  CN.ouvrirVisite = ouvrirVisite;
})();
