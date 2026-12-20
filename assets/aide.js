/* ============================================================
   Aide du portail : fenêtre « Comment fonctionne le site »
   (bouton « Aide » du bandeau d'accueil, au-dessus de
   « Enregistrer ma progression »)

   Reprend les explications du README : accès aux cours, sauvegarde
   de la progression, révisions, applications pour smartphone.
   Illustrations seulement quand elles aident : schéma de la
   sauvegarde, boîte de révision, icônes des applications mobiles.

   La fenêtre réutilise l'habillage de assets/progression.css
   (.prog-fenetre, .prog-tete, .prog-corps…) ; ce qui lui est propre
   est dans assets/aide.css (préfixe aide-).

   API (objet AIDE) :
     AIDE.ouvrir()   ouvre la fenêtre
     AIDE.fermer()   la ferme
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Applications pour smartphone (dossier, nom) ---------- */
  const MOBILES = [
    { dossier: 'fractions-college', nom: 'Fractions' },
    { dossier: 'equations-college', nom: 'Équations du 1er degré' },
    { dossier: 'equations-physique-mobile', nom: 'Équations en physique' },
    { dossier: 'calcul-numerique', nom: 'Calcul numérique' }
  ];

  /* ---------- Petites icônes (traits, couleur du texte) ---------- */
  const ICONES = {
    // fenêtre de navigateur
    navigateur: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="38" height="30" rx="5"/><path d="M5 17h38"/><circle cx="11" cy="13" r="1.2"/><circle cx="15" cy="13" r="1.2"/><circle cx="19" cy="13" r="1.2"/></svg>',
    // fichier avec un coin plié
    fichier: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5h15l9 9v29H13z"/><path d="M28 5v9h9"/><path d="M18 24h14M18 30h14M18 36h9"/></svg>',
    // ordinateur portable et téléphone
    appareils: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="10" width="28" height="19" rx="3"/><path d="M1 34h34"/><rect x="34" y="16" width="12" height="22" rx="3"/><path d="M38.5 34h3"/></svg>'
  };

  // flèche de la gauche vers la droite (tournée vers le bas sur téléphone) : pointe symétrique, dans l'axe du trait
  const FLECHE = '<span class="aide-fleche" aria-hidden="true"><svg viewBox="0 0 32 16"><path d="M2 8h26"/><path d="M21 2l7 6-7 6"/></svg></span>';

  /* ---------- Contenu ---------- */
  function contenu() {
    const applis = MOBILES.map(a =>
      '<a class="aide-appli" href="' + a.dossier + '/index.html">' +
        '<img src="' + a.dossier + '/icones/icone-192.png" alt="" width="56" height="56" loading="lazy">' +
        '<span>' + a.nom + '</span></a>').join('');
    const cases = [1, 2, 4, 7, 14, 30, 60].map((j, i) =>
      '<li><b>' + (i + 1) + '</b><span>' + j + ' j</span></li>').join('');

    return '' +
      // ----- accès aux cours
      '<section class="aide-partie">' +
        '<h3>Trouver ses cours</h3>' +
        '<ul class="prog-liste">' +
          '<li><b>Choisis ta classe</b> dans les onglets : tes chapitres s\'affichent dans l\'ordre du cours, avec ton avancement.</li>' +
          '<li><b>Toutes les applications</b> : cherche une notion, trie par domaine, niveau ou type (cours, simulateur, fiche…).</li>' +
          '<li>Chaque cours avance par notions courtes : une notion, un exemple, puis « À toi » pour vérifier que tu as compris. Séries de questions notées sur 20, fiches récapitulatives et exercices en fin de chapitre.</li>' +
          '<li>Pas de compte ni d\'inscription. Tout marche sur ordinateur, tablette ou téléphone, à la souris comme au doigt.</li>' +
        '</ul>' +
      '</section>' +

      // ----- sauvegarde
      '<section class="aide-partie">' +
        '<h3>Sauvegarde de ta progression</h3>' +
        // schéma : navigateur → fichier → autre appareil
        '<div class="aide-flux" role="img" aria-label="La progression est gardée dans le navigateur ; un fichier permet de la reprendre sur un autre appareil">' +
          '<div class="aide-etape">' + ICONES.navigateur + '<span><b>Ce navigateur</b><small>sauvegarde automatique</small></span></div>' +
          FLECHE +
          '<div class="aide-etape">' + ICONES.fichier + '<span><b>Un fichier</b><small>« Enregistrer ma progression »</small></span></div>' +
          FLECHE +
          '<div class="aide-etape">' + ICONES.appareils + '<span><b>Un autre appareil</b><small>ou un autre navigateur</small></span></div>' +
        '</div>' +
        '<ul class="prog-liste">' +
          '<li><b>Automatique, dans le navigateur</b> : ta progression est enregistrée au fur et à mesure, sur l\'appareil que tu utilises. Elle y reste tant que le navigateur n\'efface pas les données du site.</li>' +
          '<li>Elle est perdue si tu effaces les données de navigation, si tu travailles en navigation privée, ou si le navigateur fait le ménage tout seul (Safari efface un site que tu n\'as pas ouvert depuis une semaine). Elle n\'existe pas non plus dans un autre navigateur ou sur un autre appareil.</li>' +
          '<li><b>Dans un fichier</b> : pour changer d\'appareil ou pour garder une sauvegarde sûre, touche « Enregistrer ma progression ». Tu obtiens un fichier <code>progression-physique-chimie-AAAA-MM-JJ.html</code> à garder (clé USB, cloud, mail…).</li>' +
          '<li><b>Pour reprendre</b> : ouvre ce fichier avec un navigateur. Il ouvre le site et ajoute la progression enregistrée à celle déjà présente : ton meilleur résultat est toujours gardé. En secours : « Reprendre depuis un fichier ».</li>' +
          '<li>Rien n\'est envoyé sur un serveur : tout reste dans ton navigateur ou dans ton fichier.</li>' +
        '</ul>' +
      '</section>' +

      // ----- révisions
      '<section class="aide-partie">' +
        '<h3>Révisions</h3>' +
        '<p>À la fin d\'un cours, range ses flashcards dans ta boîte de révision. Chaque carte revient après le délai de sa case :</p>' +
        '<ol class="aide-boite" aria-label="Les 7 cases de la boîte et leur délai">' + cases + '</ol>' +
        '<div class="aide-regles">' +
          '<span class="aide-sue">Je savais : la carte avance d\'une case et revient plus tard</span>' +
          '<span class="aide-ratee">Je ne savais pas : elle recule d\'une case et revient plus vite</span>' +
        '</div>' +
        '<p>Après la 7e case, la carte est sue. Le bouton « Révisions » du bandeau indique le nombre de cartes à revoir aujourd\'hui.</p>' +
      '</section>' +

      // ----- applications mobiles
      '<section class="aide-partie">' +
        '<h3>Applications pour smartphone</h3>' +
        '<div class="aide-applis">' + applis + '</div>' +
        '<ul class="prog-liste">' +
          '<li>Conçues pour le téléphone : travail par séances de 5 questions qui ciblent les compétences à renforcer.</li>' +
          '<li>Installe-les sur ton écran d\'accueil (bouton « Installer l\'application », ou menu du navigateur, « Ajouter à l\'écran d\'accueil ») : elles marchent ensuite hors ligne.</li>' +
          '<li>Chacune garde sa progression et propose sa propre copie de secours dans un fichier.</li>' +
        '</ul>' +
      '</section>';
  }

  /* ---------- Fenêtre ---------- */
  let fenetre = null, avant = null;

  function creer() {
    if (fenetre) return fenetre;
    fenetre = document.createElement('dialog');
    fenetre.className = 'prog-fenetre aide-fenetre';
    fenetre.setAttribute('aria-labelledby', 'aide-titre');
    fenetre.innerHTML =
      '<div class="prog-tete">' +
        '<h2 id="aide-titre" class="prog-titre" tabindex="-1">Comment fonctionne le site</h2>' +
        '<button type="button" class="btn-small prog-fermer">Fermer</button>' +
      '</div>' +
      '<div class="prog-corps">' + contenu() + '</div>';
    document.body.appendChild(fenetre);
    fenetre.querySelector('.prog-fermer').addEventListener('click', fermer);
    fenetre.addEventListener('keydown', pieger);
    fenetre.addEventListener('close', () => {
      document.documentElement.classList.remove('prog-ouvert');
      if (avant && avant.focus) avant.focus();
    });
    // un clic sur le voile (hors de la fenêtre) la ferme
    fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
    return fenetre;
  }

  // Le focus reste dans la fenêtre (Tab et Maj+Tab bouclent) ; Échap ferme
  function pieger(e) {
    if (e.key === 'Escape' && !fenetre.showModal) { fermer(); return; }
    if (e.key !== 'Tab') return;
    const el = Array.prototype.filter.call(fenetre.querySelectorAll('a[href], button'), x => x.getClientRects().length);
    if (!el.length) return;
    const premier = el[0], dernier = el[el.length - 1], ici = document.activeElement;
    if (e.shiftKey && (ici === premier || el.indexOf(ici) < 0)) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && ici === dernier) { e.preventDefault(); premier.focus(); }
  }

  function ouvrir() {
    creer();
    if (fenetre.open) return;
    avant = document.activeElement;
    document.documentElement.classList.add('prog-ouvert');
    if (typeof fenetre.showModal === 'function') fenetre.showModal();
    else { fenetre.setAttribute('open', ''); fenetre.classList.add('prog-sans-modal'); }
    fenetre.querySelector('.prog-corps').scrollTop = 0;
    fenetre.querySelector('#aide-titre').focus();
  }

  function fermer() {
    if (!fenetre) return;
    if (typeof fenetre.close === 'function' && fenetre.showModal) fenetre.close();
    else { fenetre.removeAttribute('open'); fenetre.dispatchEvent(new Event('close')); }
  }

  /* ---------- Bouton du bandeau ---------- */
  const bouton = document.getElementById('aide-ouvrir');
  if (bouton) bouton.addEventListener('click', ouvrir);

  window.AIDE = { ouvrir, fermer };
})();
