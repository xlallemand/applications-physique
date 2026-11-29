/* ============================================================
   Équations en physique (smartphone) — visite guidée de la première ouverture (EPM.ouvrirVisite)
   ------------------------------------------------------------
   Rôle : à la première ouverture de l'accueil (élève qui n'a encore rien fait),
   une suite d'écrans par-dessus la page présente l'application :
     bienvenue → classe (réglée tout de suite) → réglages → découverte des méthodes
     → fiches des compétences → séance de résolution → suivi → sauvegarde et
     installation → fin.
   Chaque page de l'application est redessinée en miniature (pas de capture) :
   les zones expliquées sont entourées et numérotées, la légende reprend les numéros.
   « Passer la visite » toujours visible ; « ← Précédent » / « Suivant → » ;
   balayage gauche / droite au doigt ; Échap = passer.
   Plein écran sur téléphone, fenêtre centrée sur ordinateur (≥ 900 px).

   L'écran atteint est gardé : si la page se recharge, ou si l'application
   installée s'ouvre (Android, ordinateur : même stockage que le navigateur),
   la visite reprend au même écran (écran Sauvegarde : « ✓ Application installée »).
   Sur iPhone, l'application installée a son propre stockage : la visite y
   recommence au début, et l'écran Sauvegarde dit qu'elle est déjà installée.

   Chargé sur l'accueil seulement (index.html), après epm.js et sauvegarde.js.
   Adresse index.html#visite : la visite depuis le début (bouton « Revoir la
   visite guidée » des réglages, depuis une autre page).

   Stockage (localStorage, dans un try/catch) :
     equations-physique-mobile-tutoriel   { etape: '<écran>', choisie: true | false, fini: true | false }
       choisie : la classe a été choisie pendant la visite ; fini : terminée ou passée
       (seul fini est enregistré dans les copies de secours, modules/sauvegarde.js)

   API :
     EPM.ouvrirVisite(debut)   ouvre la visite (debut : depuis le premier écran, sinon à l'écran gardé)
   ============================================================ */
(function () {
  'use strict';
  const EPM = window.EPM;
  if (!EPM) return;
  const APP = 'equations-physique-mobile';
  const CLE = APP + '-tutoriel';
  const el = EPM.el, esc = EPM.esc;

  function lire() { try { const v = JSON.parse(localStorage.getItem(CLE)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function ecrire(v) { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) { /* stockage indisponible : la visite marche pour cette page */ } }
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  // état d'installation (modules/sauvegarde.js)
  const etatInstall = () => (EPM.sauvegarde && EPM.sauvegarde.etatInstall ? EPM.sauvegarde.etatInstall()
    : { installee: standalone(), invite: false, ios: false, android: false, surLeWeb: /^https?:$/.test(location.protocol) });

  /* ---------- Dessins ---------- */
  // logo : « Δt = d/v » (même dessin que les icônes de l'application)
  const LOGO = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="currentColor" font-family="Arial, Helvetica, sans-serif" font-weight="700">' +
    '<text x="50" y="72" font-size="40" text-anchor="end">Δ<tspan font-style="italic">t</tspan></text>' +
    '<text x="64" y="70" font-size="34" text-anchor="middle">=</text>' +
    '<text x="90" y="52" font-size="34" font-style="italic" text-anchor="middle">d</text>' +
    '<rect x="75" y="58" width="30" height="4"/>' +
    '<text x="90" y="90" font-size="34" font-style="italic" text-anchor="middle">v</text></g></svg>';
  // zone expliquée : entourée et numérotée (g : numéro à gauche)
  const z = (n, g) => ' tu-z' + (g ? ' tu-zg' : '') + '" data-n="' + n;
  // bandeau « où suis-je » de la page en miniature (zReg : numéro de zone du bouton ⚙)
  const bandeau = (n, mod, page, zReg) => '<div class="tu-mi-bandeau"><div class="tu-mi-ou"><span class="tu-mi-pas">' + n + '</span><span><small>' + mod + '</small><b>' + page + '</b></span></div>' +
    '<span class="tu-mi-rond' + (zReg ? z(zReg) + '" data-pulse="1' : '') + '">⚙</span></div>';
  const mini = html => '<div class="tu-mi" aria-hidden="true">' + html + '</div>';
  const legende = l => '<ol class="tu-legende">' + l.map((t, k) => '<li><span aria-hidden="true">' + (k + 1) + '</span><span><span class="tu-sr">Zone ' + (k + 1) + ' : </span>' + t + '</span></li>').join('') + '</ol>';
  const badge = t => '<span class="tu-badge">' + t + '</span>';
  const titre = t => '<h2 id="tu-titre" tabindex="-1">' + t + '</h2>';

  /* ---------- Les écrans ---------- */
  const ECRANS = [
    { id: 'bienvenue', suivant: 'Commencer la visite →', rendu: () =>
      '<div class="tu-centre"><div class="tu-logo">' + LOGO + '</div>' + titre('Bienvenue dans Équations en physique') +
      '<p class="tu-texte">Tu vas apprendre à isoler une grandeur dans une formule de physique, en déplaçant ses éléments du bout du doigt.</p>' +
      '<p class="tu-texte">Une visite rapide (1 minute) pour découvrir l’application :</p></div>' +
      '<ol class="tu-sommaire">' + ['Ta classe', 'Les réglages', 'La découverte des méthodes', 'Les fiches des compétences', 'La séance de résolution', 'Ton suivi', 'La sauvegarde et l’installation']
        .map((t, k) => '<li><span aria-hidden="true">' + (k + 1) + '</span>' + t + '</li>').join('') + '</ol>' },

    { id: 'classe', bloque: () => !etat.choisie, rendu: () => {
      const c = [['2de', 'Seconde', 'Sans puissance n, log, ln ni 1/x ; deux équations à combiner au plus.'],
                 ['1re', 'Première', 'Tout sauf ln et e<sup>x</sup> ; jusqu’à quatre équations à combiner.'],
                 ['tle', 'Terminale', 'Toutes les compétences.']];
      const cl = EPM.reglages().classe;
      return badge('ÉTAPE 1 · TA CLASSE') + titre('En quelle classe es-tu ?') +
        '<p class="tu-texte">L’application te propose seulement les compétences de ton programme.</p>' +
        '<div class="tu-classes" role="group" aria-label="Ma classe">' + c.map(x => '<button type="button" class="tu-classe" data-classe="' + x[0] + '" aria-pressed="' + (etat.choisie && cl === x[0]) + '">' +
          '<span class="tu-rond" aria-hidden="true"></span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>').join('') + '</div>' +
        '<div class="tu-info"><span class="tu-ic" aria-hidden="true">⚙</span><span>Tu pourras la modifier à tout moment dans les <b>Réglages</b> (bouton ⚙ en haut à droite).</span></div>';
    } },

    { id: 'reglages', rendu: () => {
      const cl = EPM.reglages().classe, on = v => cl === v ? ' class="on"' : '';
      return badge('ÉTAPE 2 · RÉGLAGES') + titre('Les réglages') +
        '<p class="tu-texte">Le bouton ⚙ est en haut à droite de chaque page.</p>' +
        mini(bandeau(2, 'Séance de résolution', 'Séance de 5 questions', 1) +
          '<div class="tu-mi-carte"><div class="tu-mi-ligne m"></div><div class="tu-mi-ligne c"></div></div>' +
          '<div class="tu-mi-voile"></div><div class="tu-mi-tiroir"><div class="tu-mi-entre"><b>⚙ Réglages</b><span class="tu-mi-pil">Fermer ✕</span></div>' +
            '<div class="tu-mi-bloc' + z(2, 1) + '"><div class="tu-mi-h">Ma classe</div><div class="tu-mi-seg"><span' + on('2de') + '>2de</span><span' + on('1re') + '>1re</span><span' + on('tle') + '>Terminale</span></div></div>' +
            '<div class="tu-mi-bloc' + z(3, 1) + '"><div class="tu-mi-h">Ce que tu travailles</div><div class="tu-mi-seg"><span class="on">Automatique (conseillé)</span><span>Je choisis</span></div></div>' +
            '<div class="tu-mi-bloc' + z(4, 1) + '"><div class="tu-mi-h">Textes d’explication de l’éditeur</div><div class="tu-mi-seg"><span class="on">Affichés</span><span>Masqués</span></div></div>' +
          '</div>') +
        legende(['Le bouton <b>⚙</b> ouvre les réglages (sur ordinateur : « ⚙ Réglages » dans le sommaire à gauche).',
                 '<b>Ta classe</b>, celle que tu viens de choisir.',
                 '<b>Automatique</b> : l’application choisit les compétences d’après ton suivi. <b>Je choisis</b> : tu coches celles que tu veux travailler.',
                 'Les phrases d’aide de l’éditeur : tu peux les masquer quand tu as l’habitude.']);
    } },

    { id: 'decouverte', rendu: () =>
      badge('ÉTAPE 3 · MODULE 1') + titre('La découverte des méthodes') +
      '<p class="tu-texte">À faire en premier : ' + (EPM.DECOUVERTE ? EPM.DECOUVERTE.length : 19) + ' équations dans l’ordre, chacune montre <b>une règle</b>.</p>' +
      mini(bandeau(1, 'Découverte des méthodes', 'Découverte des méthodes') +
        '<div class="tu-mi-carte"><div class="tu-mi-titre">Une grandeur qui multiplie</div><div class="tu-mi-bloc' + z(1, 1) + '"><div class="tu-mi-barre"><i style="width:16%"></i></div>' +
          '<div class="tu-mi-nums"><span class="ok">1</span><span class="ok">2</span><span class="on">3</span><span>4</span><span>5</span><span>6</span><span>7</span></div></div></div>' +
        '<div class="tu-mi-carte' + z(2, 1) + '"><div class="tu-mi-titre tu-mi-acc">La règle</div><div class="tu-mi-ligne"></div><div class="tu-mi-ligne m"></div>' +
          '<div class="tu-mi-cle tu-mi-centre"><i>P</i> = <i>U</i> × <i>I</i>  ⟶  <i>I</i> = <i>P</i> / <i>U</i></div></div>' +
        '<div class="tu-mi-carte' + z(3, 1) + '"><div class="tu-mi-tuiles"><span class="tu-mi-tuile">P</span><b>=</b><span class="tu-mi-tuile">U</span><span>×</span><span class="tu-mi-tuile">I</span></div>' +
          '<div class="tu-mi-reserve"><span>÷</span><span>×</span><span>√</span></div></div>') +
      legende(['Les équations de la découverte : celles que tu as faites sont cochées. Tu peux revenir sur n’importe laquelle.',
               '<b>La règle</b> de l’équation, avec un exemple illustré.',
               'L’<b>éditeur</b> : glisse les éléments de l’équation (ou les outils de la réserve) pour isoler la grandeur demandée, puis vérifie l’étape.']) },

    { id: 'fiches', rendu: () =>
      badge('ÉTAPE 4 · MODULE 4') + titre('Les fiches des compétences') +
      '<p class="tu-texte">Chaque compétence a sa fiche, à relire quand tu bloques.</p>' +
      mini(bandeau(4, 'Fiches des compétences', 'Fiches des compétences') +
        '<div class="tu-mi-bloc' + z(1, 1) + '"><span class="tu-mi-pil noir">Produits et quotients</span><span class="tu-mi-pil">Termes additifs</span><span class="tu-mi-pil">Fonctions réciproques</span><span class="tu-mi-pil">Combiner</span></div>' +
        '<div class="tu-mi-carte"><div class="tu-mi-titre">Produits et quotients</div>' +
          '<div class="tu-mi-entre tu-mi-fr"><b>Une grandeur qui multiplie <span class="tu-mi-pil">niv. 1</span></b><span>▴</span></div>' +
          '<div class="tu-mi-bloc' + z(2, 1) + '"><div class="tu-mi-ligne"></div><div class="tu-mi-ligne m"></div>' +
            '<div class="tu-mi-cle"><b>Méthode.</b> Divise les deux membres par le terme qui multiplie.</div>' +
            '<div class="tu-mi-piege"><b>Attention.</b> On divise tout le membre, pas un seul terme.</div></div>' +
          '<div class="tu-mi-bloc' + z(3, 1) + '"><span class="tu-mi-pil">M’entraîner sur cette compétence →</span><span class="tu-mi-pil">Voir dans la Découverte</span></div>' +
          '<div class="tu-mi-entre tu-mi-fr"><b>Une grandeur qui divise <span class="tu-mi-pil">niv. 2</span></b><span>▾</span></div></div>') +
      legende(['Les <b>familles</b> de compétences : choisis-en une, puis ouvre une compétence.',
               'La <b>fiche</b> : la règle, un exemple illustré, la méthode et le piège à éviter.',
               '<b>M’entraîner</b> lance une séance sur cette compétence seule ; <b>Voir dans la Découverte</b> montre l’équation qui l’explique.']) +
      '<div class="tu-info"><span class="tu-ic" aria-hidden="true">📖</span><span>Pendant une séance, le bouton <b>Rappel</b> montre la fiche de la compétence de la question.</span></div>' },

    { id: 'seance', rendu: () =>
      badge('ÉTAPE 5 · MODULE 2') + titre('La séance de résolution') +
      '<p class="tu-texte">5 équations choisies d’après ton suivi, notées sur 20.</p>' +
      mini(bandeau(2, 'Séance de résolution', 'Séance de 5 questions') +
        '<div class="tu-mi-carte' + z(1, 1) + '">Question 2/5 · Score : 2 pts<div class="tu-mi-barre"><i style="width:40%"></i></div></div>' +
        '<div class="tu-mi-carte"><div class="tu-mi-entre"><b class="tu-mi-acc">Une grandeur qui multiplie</b><span class="tu-mi-pil">nouvelle</span></div>' +
          '<div class="tu-mi-cle tu-mi-centre"><i>P</i> = <i>m</i> × <i>g</i></div>' +
          '<div class="tu-mi-h">Exprime <b class="tu-mi-acc">m</b></div>' +
          '<div class="tu-mi-bloc' + z(2, 1) + '"><span class="tu-mi-pil">📖 Rappel</span><span class="tu-mi-pil">💡 Indice</span><span class="tu-mi-pil">✎ Exemple</span><span class="tu-mi-pil">Afficher la solution</span></div>' +
          '<div class="tu-mi-bloc' + z(3, 1) + '"><div class="tu-mi-tuiles"><span class="tu-mi-tuile">P</span><b>=</b><span class="tu-mi-tuile">m</span><span>×</span><span class="tu-mi-tuile">g</span></div>' +
            '<div class="tu-mi-reserve"><span>÷</span><span>×</span><span>⇄</span></div><div class="tu-mi-centre"><span class="tu-mi-pil noir">Vérifier l’étape</span></div></div></div>') +
      legende(['La question en cours et ton score. <b>2 points</b> sans erreur, <b>1 point</b> après une erreur, <b>0</b> si tu affiches la solution.',
               'Les <b>aides</b>, gratuites : 📖 le rappel de la méthode, 💡 des indices, ✎ un autre exemple.',
               'Tu résous comme dans la Découverte. Chaque étape est vérifiée ; en cas d’erreur, un message t’explique quoi corriger.']) },

    { id: 'suivi', rendu: () =>
      badge('ÉTAPE 6 · MODULE 3') + titre('Ton suivi') +
      '<p class="tu-texte">L’application note chaque question avec sa compétence : tu vois tes progrès.</p>' +
      mini(bandeau(3, 'Mon suivi', 'Mon suivi') +
        '<div class="tu-mi-carte tu-mi-prio' + z(1, 1) + '"><div class="tu-mi-titre">À travailler en priorité</div><div>1. Une grandeur qui divise <span class="tu-mi-gris">· fragile · 60 %</span></div>' +
          '<span class="tu-mi-pil noir">Séance sur ces compétences →</span> <span class="tu-mi-gris">12 · 14 · 16,5 /20</span></div>' +
        '<div class="tu-mi-carte"><div class="tu-mi-titre">Mes compétences</div>' +
          '<div class="tu-mi-bloc' + z(2, 1) + '">' +
            '<div class="tu-mi-fam"><b>Produits et quotients</b><span class="tu-mi-pile"><i class="m" style="width:50%"></i><i class="f" style="width:25%"></i></span><span>2/4</span></div>' +
            '<div class="tu-mi-fam"><b>Termes additifs</b><span class="tu-mi-pile"><i class="m" style="width:25%"></i><i class="t" style="width:25%"></i></span><span>1/4</span></div>' +
            '<div class="tu-mi-fam"><b>Fonctions réciproques</b><span class="tu-mi-pile"></span><span>0/8</span></div></div>' +
          '<div class="tu-mi-bloc tu-mi-gris' + z(3, 1) + '"><b class="tu-c-m">●</b> Maîtrisée <b class="tu-c-m">○</b> En bonne voie <b class="tu-c-f">●</b> Fragile <b class="tu-c-t">●</b> À travailler</div></div>' +
        '<div class="tu-mi-carte' + z(4, 1) + '"><div class="tu-mi-titre">Mes succès</div><span class="tu-mi-med tu-med-b">B</span><span class="tu-mi-med tu-med-a">A</span><span class="tu-mi-med tu-med-o">O</span> <span class="tu-mi-gris">3 paliers obtenus</span></div>') +
      legende(['Les <b>3 compétences à retravailler</b> en premier, avec une séance prête, et l’évolution de tes notes.',
               'Toutes les compétences, par famille : la barre montre celles que tu maîtrises.',
               'Le <b>statut</b> de chaque compétence, calculé sur tes 10 dernières questions.',
               'Tes <b>succès</b> : bronze, argent, or, platine.']) },

    { id: 'sauvegarde', rendu: () =>
      badge('ÉTAPE 7 · SAUVEGARDE') + titre('Ta progression est gardée') +
      '<p class="tu-texte">La zone « Sauvegarde » est en bas de l’accueil (sur ordinateur : « ⤓ Sauvegarde » dans le sommaire).</p>' +
      mini('<div class="tu-mi-zone"><div class="tu-mi-entre"><b>Sauvegarde</b><b>›</b></div>' +
        '<div class="tu-mi-bloc' + z(1, 1) + '">• Ta progression s’enregistre toute seule sur cet appareil, à chaque question.<br>• Dernière copie : le 12 novembre.</div>' +
        '<div class="tu-mi-pils"><span class="tu-mi-pil' + z(2, 1) + '">Enregistrer une copie</span><span class="tu-mi-pil">Restaurer une copie</span><span class="tu-mi-pil' + z(3) + '">Installer l’application</span></div></div>') +
      legende(['Tout est <b>enregistré automatiquement</b> sur ton téléphone, à chaque question.',
               '<b>Enregistrer une copie</b> : un fichier de secours (changement de téléphone, nettoyage du navigateur). Un rappel apparaît toutes les 5 séances. « Restaurer une copie » la reprend.',
               '<b>Installer l’application</b> sur l’écran d’accueil.']) +
      '<div class="tu-install-z" aria-live="polite">' + blocInstall() + '</div>' },

    { id: 'fin', sansPied: true, rendu: () =>
      '<div class="tu-centre"><div class="tu-logo">' + LOGO + '</div>' + titre('C’est parti !') +
      '<p class="tu-texte">Commence par la <b>Découverte des méthodes</b>, puis entraîne-toi avec les <b>séances</b>.</p></div>' +
      '<div class="tu-info"><span class="tu-ic" aria-hidden="true">⚙</span><span>Pour revoir cette visite : <b>Réglages</b>, puis « Revoir la visite guidée ».</span></div>' +
      '<div class="tu-fin-b"><a class="btn-primary" href="modules/decouverte.html" data-terminer>Commencer la Découverte →</a>' +
      '<button type="button" class="btn-secondary" data-fermer>Aller à l’accueil</button></div>' }
  ];

  /* ---------- Installation (écran Sauvegarde), selon l'appareil ---------- */
  let aideInstall = false;
  function blocInstall() {
    const st = etatInstall();
    if (standalone()) return '<div class="tu-ok">✓ Tu utilises l’application installée.</div>';
    if (st.installee) return '<div class="tu-ok">✓ Application installée. Tu peux continuer la visite ici ou dans l’application.</div>';
    const tete = '<div class="tu-install"><h3>Installer l’application (conseillé)</h3><p>Elle s’ouvre comme une vraie application, marche sans réseau, et ta progression est protégée.</p>';
    const plusTard = '<button type="button" class="btn-small" data-suivant>Plus tard</button>';
    if (!st.surLeWeb) return '<div class="tu-install"><h3>Installer l’application</h3><p>Ouverte depuis un fichier de l’ordinateur, l’application ne s’installe pas : ouvre-la depuis son adresse en ligne pour pouvoir l’installer.</p></div>';
    if (st.invite) return tete + '<div class="tu-boutons"><button type="button" class="btn-primary" data-installer>Installer maintenant</button>' + plusTard + '</div></div>';
    if (st.ios || st.android) {
      const etapes = st.ios
        ? '<ol><li>Touche le bouton <b>Partager</b> (carré avec une flèche) de Safari.</li><li>Choisis « <b>Sur l’écran d’accueil</b> », puis « <b>Ajouter</b> ».</li>' +
          '<li>Ouvre l’application depuis l’écran d’accueil : la visite y reprendra (sans cette étape).</li></ol>'
        : '<ol><li>Ouvre le menu du navigateur (<b>⋮</b>).</li><li>Choisis « <b>Installer l’application</b> » ou « <b>Ajouter à l’écran d’accueil</b> ».</li>' +
          '<li>Reviens ici pour finir la visite, ou ouvre l’application : elle reprendra à cet écran.</li></ol>';
      return tete + (aideInstall ? etapes : '') + '<div class="tu-boutons"><button type="button" class="btn-secondary" data-aide aria-expanded="' + aideInstall + '">' +
        (aideInstall ? 'Masquer la marche à suivre' : 'Comment l’installer ?') + '</button>' + plusTard + '</div></div>';
    }
    return '<div class="tu-install"><h3>Installer l’application</h3><p>Ce navigateur ne propose pas d’installer l’application. Avec Chrome ou Edge, un bouton « Installer » apparaît ici.</p></div>';
  }
  function majInstall() {
    const b = racine && racine.querySelector('.tu-install-z');
    if (b) b.innerHTML = blocInstall();
  }
  if (EPM.sauvegarde && EPM.sauvegarde.surInstall) EPM.sauvegarde.surInstall(majInstall);

  /* ---------- Affichage ---------- */
  const etat = { i: 0, choisie: false };
  let racine = null, boite = null, retourFocus = null, verrou = false;
  const garder = fini => ecrire({ etape: ECRANS[etat.i].id, choisie: etat.choisie, fini: !!fini });

  function afficher(focus) {
    const E = ECRANS[etat.i], n = ECRANS.length;
    garder(false);
    boite.innerHTML = '';
    const tete = el('div', 'tu-tete');
    tete.innerHTML = '<div class="tu-points" aria-hidden="true">' + ECRANS.map((x, k) => '<i class="' + (k < etat.i ? 'fait' : k === etat.i ? 'ici' : '') + '"></i>').join('') + '</div>' +
      '<span class="tu-n">' + (etat.i + 1) + '/' + n + '</span>' + (etat.i < n - 1 ? '<button type="button" class="tu-passer" data-passer>Passer la visite</button>' : '');
    const corps = el('div', 'tu-corps', E.rendu());
    boite.appendChild(tete); boite.appendChild(corps);
    if (!E.sansPied) {
      const pied = el('div', 'tu-pied');
      pied.innerHTML = (etat.i ? '<button type="button" class="btn-secondary" data-precedent>← Précédent</button>' : '<span></span>') +
        '<button type="button" class="btn-primary" data-suivant' + (E.bloque && E.bloque() ? ' disabled' : '') + '>' + (E.suivant || 'Suivant →') + '</button>';
      boite.appendChild(pied);
    }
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
  const peutAvancer = () => { const E = ECRANS[etat.i]; return !E.sansPied && !(E.bloque && E.bloque()); };

  function fermer() {
    if (!racine) return;
    garder(true);
    racine.remove(); racine = boite = null;
    document.documentElement.classList.remove('tu-ouvert');
    removeEventListener('keydown', clavier, true);
    if (retourFocus && retourFocus.focus) retourFocus.focus({ preventScroll: true });
  }
  // Échap : passer ; Tab : le focus reste dans la visite
  function clavier(e) {
    if (!racine) return;
    if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
    if (e.key !== 'Tab') return;
    const f = [].slice.call(boite.querySelectorAll('button:not([disabled]), a[href]'));
    if (!f.length) return;
    const premier = f[0], dernier = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === premier || !boite.contains(document.activeElement))) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  }

  function ouvrirVisite(debut) {
    const v = lire();
    etat.choisie = !!(v && (v.choisie || (debut && v.fini)));      // revoir la visite : la classe est déjà choisie
    etat.i = 0;
    if (!debut && v && typeof v.etape === 'string') { const k = ECRANS.findIndex(x => x.id === v.etape); if (k > 0) etat.i = k; }
    if (etat.i > 1 && !etat.choisie) etat.choisie = true;          // reprise après l'écran de la classe
    if (racine) { afficher(true); return; }
    retourFocus = document.activeElement;
    racine = el('div', 'tu-racine');
    boite = el('div', 'tu');
    boite.setAttribute('role', 'dialog');
    boite.setAttribute('aria-modal', 'true');
    boite.setAttribute('aria-labelledby', 'tu-titre');
    racine.appendChild(el('div', 'tu-voile'));
    racine.appendChild(boite);
    document.body.appendChild(racine);
    document.documentElement.classList.add('tu-ouvert');
    addEventListener('keydown', clavier, true);

    boite.addEventListener('click', e => {
      const b = e.target.closest('button, a');
      if (!b || verrou) return;
      if (b.dataset.classe) {
        // la classe est réglée tout de suite (même réglage que ⚙ Réglages)
        EPM.regler('classe', b.dataset.classe);
        etat.choisie = true;
        afficher(false);
        const s = boite.querySelector('[data-classe="' + b.dataset.classe + '"]');
        if (s) s.focus({ preventScroll: true });
        return;
      }
      if (b.hasAttribute('data-suivant')) { if (etat.i < ECRANS.length - 1) aller(etat.i + 1); return; }
      if (b.hasAttribute('data-precedent')) { aller(etat.i - 1); return; }
      if (b.hasAttribute('data-passer') || b.hasAttribute('data-fermer')) { fermer(); return; }
      if (b.hasAttribute('data-terminer')) { garder(true); return; }          // le lien ouvre la Découverte
      if (b.hasAttribute('data-installer')) { EPM.sauvegarde.installer(); majInstall(); return; }
      if (b.hasAttribute('data-aide')) { aideInstall = !aideInstall; majInstall(); }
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
  // élève qui n'a encore rien fait : ni question enregistrée, ni équation de la Découverte
  function nouveau() {
    return !EPM.notes().length && !EPM.decouverteFaits().length && EPM.C.liste.every(c => !EPM.stats(c.id).n);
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

  EPM.ouvrirVisite = ouvrirVisite;
})();
