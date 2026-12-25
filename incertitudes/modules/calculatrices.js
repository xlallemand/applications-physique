/* ============================================================
   Calculatrices de l'application « Incertitudes de mesure » : modes d'emploi illustrés
   (moyenne, écart-type σ(n−1), incertitude-type de type A), aide au dépannage, vérification.

   INC.CALCULATRICES            liste des modèles : { id, nom, detail, marque, dessin, sep, nomS, nomSig,
                                etapes: [{ t, h, e (écran), bug: [[symptôme, solution]] }], messages, reglages }
   INC.maCalculatrice()         modèle choisi par l'élève (ou null) ; gardé dans incertitudes-calculatrice
   INC.modeEmploi(zone, o)      choix du modèle, puis onglets « Mode d'emploi » et « Un souci ? »
                                o.surModele(modele) : appelé à chaque changement de modèle
   INC.ecranResultats(id, st, annote)   écran de résultats du modèle id pour la série st : { html, lu (valeurs affichées) } ;
                                annote : moyenne, écart-type et n signalés ; sinon chaque ligne est un bouton data-l (lecture.js)
   INC.diagSerie(st, quoi, v)   diagnostic d'une valeur lue ou calculée ('n', 'moy', 's', 'u') pour la série st (INC.stats)
   INC.ouvrirCalculatrice(onglet)   ouvre le volet « Ma calculatrice »
   Un bouton « Ma calculatrice » est ajouté sur chaque page (sauf <html data-sans-calculatrice>) :
   il ouvre un volet à droite sur ordinateur, une page par-dessus sur téléphone.

   Procédures vérifiées dans les modes d'emploi officiels (NumWorks, Casio fx-92 Collège, fx-92+ Spéciale
   Collège, Graph Light, Graph Math+, guide « séries statistiques » de Casio éducation) et sur des captures
   d'écran de la TI-83 Premium CE. Les écrans sont redessinés avec la série de l'exemple du cours.
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { el, fmt, lire, stats, champ, fr, rac, demo, SIG, ecrireU, ecrireX } = INC;

  /* ---------- Série de l'exemple du cours (masse mesurée 5 fois) ---------- */
  const SERIE = [22.85, 22.87, 22.81, 22.79, 22.84];
  const ST = stats(SERIE);

  /* ============================================================
     TOUCHES ET ÉCRANS DESSINÉS
     ============================================================ */
  const T = (t, c) => `<kbd class="inc-t${c ? ' ' + c : ''}">${t}</kbd>`;
  // touches à icône : maison (accueil), réglages (trois curseurs), touche SECONDE des Casio récentes
  const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const MAISON = T(ico('<path d="M4 11 12 4l8 7v9H4z"/>') + '<span class="racine-lu">accueil</span>', 'ico');
  const CURSEURS = T(ico('<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="15" cy="6" r="2.4"/><circle cx="9" cy="12" r="2.4"/><circle cx="15" cy="18" r="2.4"/>') + '<span class="racine-lu">réglages</span>', 'ico');
  const SEC = T('⬆', 'fl');
  const HAUT = T('▲', 'fl'), BAS = T('▼', 'fl'), DROITE = T('▶', 'fl');
  // nombre affiché par la calculatrice : n chiffres significatifs, séparateur « . » ou « , »
  const aff = (v, n, sep) => String(+v.toPrecision(n)).replace('.', sep || '.');
  // une ligne de résultats ; marque : 'moy', 's', 'n' (à lire), 'non' (à ne pas prendre)
  const NOTES = { moy: 'moyenne', s: 'écart-type σ<sub>n−1</sub>', n: 'à vérifier', non: 'pas celui-là' };
  const lg = (g, v, m) => `<div class="inc-l${m ? ' ' + m : ''}"><span>${g}</span><b>${v}</b>${m ? `<i>${NOTES[m]}</i>` : ''}</div>`;
  const ligne = (h, c) => `<div class="inc-l${c ? ' ' + c : ''}"><span>${h}</span></div>`;
  const inv = h => `<span class="inv">${h}</span>`;
  // tableau de listes : entetes, lignes (chaînes), cellule sélectionnée [ligne, colonne] (ligne −1 : le titre)
  function listes(tetes, lignes, sel, cls) {
    const s = (i, j) => (sel && sel[0] === i && sel[1] === j ? ' class="inv"' : '');
    return `<table class="inc-l-tab${cls ? ' ' + cls : ''}"><thead><tr>${tetes.map((t, j) => `<th${s(-1, j)}>${t}</th>`).join('')}</tr></thead>
      <tbody>${lignes.map((l, i) => `<tr>${l.map((x, j) => `<td${s(i, j)}>${x === '' ? '&nbsp;' : x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const ecran = (type, corps, aria) => `<div class="inc-ecran inc-ecran-${type}" role="img" aria-label="${aria}">${corps}</div>`;
  const eNW = (onglet, corps, aria) => ecran('nw', `<div class="barre">STATISTIQUES</div><div class="onglets">${['Données', 'Graphique', 'Stats'].map(o => `<span${o === onglet ? ' class="actif"' : ''}>${o}</span>`).join('')}</div><div class="corps">${corps}</div>`, aria);
  const eTI = (corps, aria) => ecran('ti', `<div class="barre">NORMAL FLOTT AUTO RÉEL DEG MP</div><div class="corps">${corps}</div>`, aria);
  const eGR = (type, corps, touches, aria) => ecran(type, `<div class="barre">Deg Norm1 d/c Réel</div><div class="corps">${corps}</div>${touches ? `<div class="fonctions">${touches.map(t => `<span${t ? '' : ' class="vide"'}>${t}</span>`).join('')}</div>` : ''}`, aria);
  const eGM = (corps, aria) => ecran('gm', `<div class="barre">Deg Norm1 Réel</div><div class="corps">${corps}</div>`, aria);
  const eFX = (corps, aria) => ecran('fx', `<div class="corps">${corps}</div>`, aria);
  const deux = (a, b, n) => `<div class="inc-ecrans">${a}<p class="inc-ecrans-s">${n}</p>${b}</div>`;

  /* ============================================================
     CONSEILS COMMUNS
     ============================================================ */
  const bugVieux = comment => ['Des nombres sont déjà dans la colonne.', `Ce sont les données d'une ancienne série : elles fausseraient tous les résultats. ${comment}`];
  const bugOubli = comment => ['Tu as mal tapé une valeur, ou tu en as oublié une.', comment];
  const bugN = 'Le nombre n affiché n\'est pas le nombre de mesures.';

  /* ============================================================
     NUMWORKS
     ============================================================ */
  const nwL = v => SERIE.map(x => [aff(x, 7), '1']).slice(0, v);
  const numworks = {
    id: 'numworks', nom: 'NumWorks', detail: 'tous les modèles', marque: 'NumWorks', dessin: { l: 'nw', ecran: 'c', fam: 'paysage' }, sep: '.',
    nomS: 'Écart type échantillon (s)', nomSig: 'Écart type (σ)', nomVar: 'Variance (σ²)', nomMoy: 'Moyenne (x̄)', nomN: 'Effectif total',
    etapes: [
      { t: 'Ouvre l\'application Statistiques', h: `<p>${MAISON} puis, avec les flèches, l'icône <b>Statistiques</b>, et ${T('OK', 'ok')}.</p><p>Tu arrives sur l'onglet <b>Données</b> : colonne V1 pour les valeurs, colonne N1 pour les effectifs.</p>`,
        e: eNW('Données', listes(['Valeurs V1', 'Effectifs N1'], [['', ''], ['', ''], ['', '']], [0, 0]), 'Écran de la NumWorks : onglet Données, colonnes Valeurs V1 et Effectifs N1 vides'),
        bug: [['L\'écran montre des statistiques ou un graphique, pas un tableau.', `L'application s'est rouverte sur un autre onglet : appuie sur ${HAUT} jusqu'aux onglets, va sur <b>Données</b> avec la flèche gauche, puis ${BAS}.`]] },
      { t: 'Efface l\'ancienne série', h: `<p>Si la colonne V1 n'est pas vide : ${HAUT} jusqu'au titre <b>Valeurs V1</b>, ${T('OK', 'ok')}, choisis <b>Effacer le tableau V1/N1</b>, ${T('OK', 'ok')}, puis confirme avec ${T('OK', 'ok')}.</p>`,
        e: eNW('Données', listes(['Valeurs V1', 'Effectifs N1'], [['12.4', '1'], ['12.1', '1'], ['12.6', '1']], [-1, 0]) + `<div class="menu">${ligne(inv('Effacer le tableau V1/N1'))}</div>`, 'Le titre Valeurs V1 est sélectionné, le menu propose Effacer le tableau V1/N1'),
        bug: [['Je ne vois pas « Effacer le tableau ».', 'Sur une version plus ancienne du logiciel, le choix s\'appelle « Effacer la colonne » : l\'effet est le même.'], ['Seule la colonne N1 est revenue à 1.', `Tu étais sur le titre Effectifs N1 : cette colonne revient toujours à 1. Recommence sur le titre <b>Valeurs V1</b>.`]] },
      { t: 'Tape les mesures', h: `<p>Dans la colonne V1, tape chaque mesure puis ${T('EXE')}. Le séparateur décimal est le <b>point</b> : ${T('·')}.</p><p>La colonne N1 se remplit toute seule avec des <b>1</b> : n'y touche pas.</p>`,
        e: eNW('Données', listes(['Valeurs V1', 'Effectifs N1'], nwL(5).concat([['', '']]), [5, 0]), 'La colonne V1 contient les cinq mesures, la colonne N1 des 1'),
        bug: [bugOubli(`Remonte sur la case et retape la valeur. Pour enlever une ligne en trop : place-toi dessus et ${T('⌫')}. Pour une valeur oubliée, ajoute-la à la fin : l'ordre ne compte pas.`), ['Une case de N1 ne vaut pas 1.', 'Place-toi dessus, tape 1 et EXE. Sinon la mesure est comptée plusieurs fois.'], ['« Attention à la syntaxe » s\'affiche.', `La valeur contient un caractère en trop (une virgule au lieu du point, deux points…). Corrige-la et valide.`]] },
      { t: 'Affiche les résultats', h: `<p>${HAUT} jusqu'aux onglets (en haut de l'écran), ${DROITE} jusqu'à <b>Stats</b>, ${T('OK', 'ok')}. Il n'y a rien à lancer : le calcul est déjà fait.</p>`,
        e: eNW('Stats', lg('Effectif total', ST.n, 'n') + lg('Minimum', aff(ST.min, 7)) + lg('Maximum', aff(ST.max, 7)) + lg('Étendue', aff(ST.max - ST.min, 7)) + lg('Moyenne x̄', aff(ST.moy, 7), 'moy') + lg('Écart type σ', aff(ST.sigma, 7), 'non'), 'Onglet Stats : effectif total 5, moyenne 22.832, écart type σ à ne pas prendre'),
        bug: [[bugN, 'Retourne dans l\'onglet Données : il reste une ancienne valeur, il en manque une, ou une case de N1 ne vaut pas 1.'], ['L\'onglet Stats est grisé ou ne s\'ouvre pas.', 'La colonne V1 est vide, ou tous les effectifs valent 0.']] },
      { t: 'Descends jusqu\'à « Écart type échantillon »', h: `<p>Appuie sur ${BAS} : la ligne à lire est <b>Écart type échantillon s</b>, dans le bas de la liste. C'est ${SIG}.</p><p>La ligne « Écart type σ » du haut n'est <b>pas</b> la bonne.</p>`,
        e: eNW('Stats', lg('Somme', aff(ST.som, 7)) + lg('Somme des carrés', aff(ST.som2, 7)) + lg('Écart type échantillon s', aff(ST.s, 7), 's') + lg('Variance échantillon s²', aff(ST.s * ST.s, 7), 'non'), 'Bas de l\'onglet Stats : écart type échantillon s = 0.03193744'),
        bug: [['Je ne trouve pas « Écart type échantillon ».', `Continue à descendre avec ${BAS} : elle est après « Somme des carrés ». Si elle n'y est vraiment pas, le logiciel est très ancien : calcule σ × √n ÷ √(n − 1).`]] },
      { t: 'Calcule l\'incertitude-type', h: `<p>${MAISON}, icône <b>Calculs</b>, ${T('OK', 'ok')}. Tape ${T('0.03193744', 'long')} ${T('÷')} ${T('√')} ${T('5')} ${T('EXE')}.</p>`,
        e: ecran('nw', `<div class="barre">CALCULS</div><div class="corps">${ligne('0.03193744 ÷ √(5)')}${ligne('≈ ' + aff(ST.u, 7), 'droite')}</div>`, 'Application Calculs : 0.03193744 divisé par racine de 5 donne 0.01428286'),
        bug: [['Le résultat est écrit avec une racine ou une fraction.', 'La valeur décimale est à droite, après le signe ≈.']] },
    ],
    messages: [
      ['Attention à la syntaxe', 'Le calcul ou la valeur est mal écrit : virgule au lieu du point, parenthèse oubliée, deux signes à la suite.', `Efface la partie fausse avec ${T('⌫')} et recommence.`],
      ['Valeur non définie', 'Tu as tapé une lettre ou un nom que la calculatrice ne connaît pas.', 'Vérifie que la touche alpha n\'est pas activée, puis retape le nombre.'],
      ['Valeur interdite', 'La case n\'accepte pas cette valeur : un effectif négatif, par exemple.', 'Dans la colonne N1, remets 1.'],
      ['Non défini (undef)', 'Le calcul est impossible : division par zéro, ou écart-type avec une seule valeur.', 'Il faut au moins deux mesures dans V1.'],
    ],
    reglages: [
      ['Pas assez de chiffres affichés', `${MAISON} → <b>Paramètres</b> → <b>Format résultat</b> : choisis Décimal et augmente le nombre de chiffres significatifs (7 convient).`],
      ['Résultat avec √ ou une fraction', 'Lis la valeur décimale, à droite après le signe ≈.'],
      ['Tout remettre à zéro', 'Petit bouton RESET au dos, avec la pointe d\'un crayon : les données et les réglages sont perdus.'],
    ],
  };

  /* ============================================================
     TI-83 PREMIUM CE ET TI-82 ADVANCED
     ============================================================ */
  const V9 = '------';
  const tiListe = (vals, sel) => { const L = vals.map(x => [x, '', '']); while (L.length < 6) L.push([L.length === vals.length ? V9 : '', '', '']); L[0][1] = V9; L[0][2] = V9; return listes(['L1', 'L2', 'L3'], L, sel); };
  const tiEtapes = [
    { t: 'Ouvre l\'éditeur de listes', h: `<p>Touche ${T('stats')}. Le menu ÉDIT est affiché : choisis <b>1:Modifier…</b> avec ${T('1')} ou ${T('entrer')}.</p>`,
      e: eTI(ligne(inv('ÉDIT') + ' CALC TESTS') + ligne(inv('1:') + 'Modifier…') + ligne('2:TriA(') + ligne('3:TriD(') + ligne('4:EffListe') + ligne('5:ÉditeurConfig'), 'Menu stats de la TI : ÉDIT, 1:Modifier…'),
      bug: [['La colonne L1 n\'apparaît pas.', `Elle a été enlevée de l'éditeur, pas perdue : ${T('stats')}, <b>5:ÉditeurConfig</b>, ${T('entrer')}, puis reviens dans 1:Modifier…`]] },
    { t: 'Efface l\'ancienne série', h: `<p>${HAUT} jusqu'au titre <b>L1</b> (tout en haut de la colonne), puis ${T('annul')} et ${T('entrer')}.</p><p><b>N'utilise pas</b> ${T('suppr')} sur le titre : cette touche enlève toute la colonne L1.</p>`,
      e: eTI(tiListe(['12.4', '12.1', '12.6'], [-1, 0]) + ligne('L1='), 'Le titre L1 est sélectionné ; après annul, la ligne du bas affiche L1= vide'),
      bug: [['L1 a disparu.', `Tu as appuyé sur ${T('suppr')}. Pour la retrouver : ${T('stats')}, <b>5:ÉditeurConfig</b>, ${T('entrer')}.`], ['Seule la première valeur est effacée.', 'Le curseur était sur la première case. Remonte encore d\'un cran, jusqu\'au titre L1.']] },
    { t: 'Tape les mesures dans L1', h: `<p>Tape chaque mesure puis ${T('entrer')}. Le séparateur décimal est le <b>point</b> : ${T('·')} (la touche ${T(',')} ne convient pas).</p>`,
      e: eTI(tiListe(SERIE.map(x => aff(x, 7)), [5, 0]), 'La colonne L1 contient les cinq mesures'),
      bug: [bugOubli(`Remonte sur la valeur et retape-la. Ligne en trop : place-toi dessus et ${T('suppr')}. Valeur oubliée : ajoute-la à la fin, l'ordre ne compte pas.`), ['Une ERREUR DE SYNTAXE s\'affiche.', `Tu as tapé la virgule, ou le « − » de la soustraction. Choisis « Voir » (Goto), corrige la valeur.`]] },
    { t: 'Lance le calcul', h: `<p>${T('stats')}, ${DROITE} pour passer sur <b>CALC</b>, puis <b>1:Stats 1 Var</b>.</p><p>Vérifie <b>Xliste:L1</b> et <b>ListeFréq:</b> vide, descends sur <b>Calculer</b>, ${T('entrer')}.</p>`,
      e: eTI(ligne(inv('Stats 1 var'), 'centre') + ligne('Xliste:L1') + ligne('ListeFréq:') + ligne(inv('Calculer')), 'Écran Stats 1 var : Xliste L1, ListeFréq vide, Calculer'),
      bug: [['Xliste n\'est pas L1.', `Place-toi dessus, ${T('annul')}, puis ${T('2nde')} ${T('1')} pour écrire L1.`], ['ListeFréq n\'est pas vide (L2 par exemple).', `Place-toi sur la ligne et appuie sur ${T('annul')}. Sinon : erreur, ou mesures comptées plusieurs fois.`], ['« Stats 1 Var » s\'écrit sur l\'écran de calcul.', `Tu as un autre réglage : tape ${T('2nde')} ${T('1')} (L1) puis ${T('entrer')}.`]] },
    { t: 'Lis les résultats', h: `<p>La moyenne est <b>x̄</b>. L'écart-type ${SIG} est <b>Sx</b>, avec un S majuscule.</p><p>Juste en dessous, <b>σx</b> n'est <b>pas</b> le bon.</p>`,
      e: eTI(ligne(inv('Stats 1 var'), 'centre') + lg('x̄=', aff(ST.moy, 10), 'moy') + lg('Σx=', aff(ST.som, 10)) + lg('Σx²=', aff(ST.som2, 10)) + lg('Sx=', aff(ST.s, 9), 's') + lg('σx=', aff(ST.sigma, 9), 'non') + lg('n=', ST.n, 'n') + lg('minX=', aff(ST.min, 10)), 'Résultats : x̄ = 22.832, Sx = 0.0319374388 à prendre, σx à ne pas prendre, n = 5'),
      bug: [[bugN, 'Reviens dans l\'éditeur : ancienne valeur non effacée, valeur oubliée, ou ListeFréq non vide.'], ['L\'écran affiche « ᴇ-3 ».', 'ᴇ-3 veut dire « × 10⁻³ » : 1.02ᴇ-3 = 0,00102.']] },
    { t: 'Calcule l\'incertitude-type', h: `<p>${T('2nde')} ${T('quitter')} pour revenir à l'écran de calcul. Tape ${T('0.0319374388', 'long')} ${T('÷')} ${T('2nde')} ${T('√')} ${T('5')}, puis ${T('entrer')}.</p>`,
      e: eTI(ligne('0.0319374388/√5') + ligne(aff(ST.u, 9), 'droite'), 'Écran de calcul : 0.0319374388 divisé par racine de 5 donne 0.0142828568'),
      bug: [['Une ERREUR DE SYNTAXE s\'affiche.', `Tu as peut-être confondu ${T('−')} (soustraction) et ${T('(−)')} (nombre négatif), ou oublié une parenthèse.`]] },
  ];
  const tiMessages = [
    ['ERREUR DE DIMENSION', 'La liste des fréquences (ListeFréq) n\'a pas la même longueur que L1.', `Relance Stats 1 Var et vide la ligne ListeFréq avec ${T('annul')}.`],
    ['STAT', 'Il n\'y a pas assez de données : L1 est vide ou ne contient qu\'une valeur.', 'Remplis L1 (au moins deux mesures), vérifie Xliste:L1.'],
    ['NON DÉFINI', 'La liste demandée n\'existe pas (Xliste ne contient pas L1).', `Écris L1 avec ${T('2nde')} ${T('1')}.`],
    ['TYPE DE DONNÉES', 'Tu as écrit autre chose qu\'une liste dans Xliste, ou autre chose qu\'un nombre dans L1.', 'Corrige la ligne concernée.'],
    ['SYNTAXE', 'Calcul ou valeur mal écrit : virgule au lieu du point, parenthèse, signe moins de soustraction.', 'Choisis 2:Voir pour aller à l\'erreur, corrige.'],
    ['DIMENSION INCORRECTE', 'Un graphique statistique est activé alors que les listes ne conviennent pas (message en appuyant sur graphe).', `${T('2nde')} ${T('graph stats')}, 4:GraphNAff, ${T('entrer')}.`],
    ['ARCHIVÉ', 'La liste L1 a été archivée.', `${T('2nde')} ${T('mém')}, 2:Gest. mémoire, listes : enlève l'étoile devant L1 avec ${T('entrer')}.`],
  ];
  const tiReglages = [
    ['Trop peu de décimales affichées', `${T('mode')}, ligne <b>FLOTT 0 1 2…</b> : place-toi sur FLOTT et ${T('entrer')}.`],
    ['Résultats comme 3.19ᴇ-2', `ᴇ-2 veut dire « × 10⁻² ». Pour revenir à l'écriture normale : ${T('mode')}, première ligne, <b>NORMAL</b>.`],
    ['Tout remettre comme à l\'achat', `${T('2nde')} ${T('mém')}, 7:Réinitialiser…, puis les réglages par défaut (tes listes et programmes restent). Le choix « Toute la RAM » efface aussi les listes et les programmes.`],
  ];
  const ti = { marque: 'Texas Instruments', sep: '.', nomS: 'Sx', nomSig: 'σx', nomVar: 'Sx²', nomMoy: 'x̄', nomN: 'n', etapes: tiEtapes, messages: tiMessages, reglages: tiReglages };
  const ti83 = Object.assign({ id: 'ti83', nom: 'TI-83 Premium CE', detail: 'avec ou sans Edition Python', dessin: { ecran: 'c', fam: 'ti' } }, ti);
  const ti82 = Object.assign({ id: 'ti82', nom: 'TI-82 Advanced', detail: 'avec ou sans Edition Python', dessin: { ecran: 'm', fam: 'ti' } }, ti);

  /* ============================================================
     CASIO GRAPH 35+E II ET GRAPH 90+E
     ============================================================ */
  function casioGraph(o) {
    const E = (corps, f, aria) => eGR(o.type, corps, f, aria);
    const L4 = (vals, sel) => { const L = vals.map((x, i) => [String(i + 1), x, '', '']); while (L.length < 5) L.push([String(L.length + 1), '', '', '']); return listes(['SUB', 'List 1', 'List 2', 'List 3'], L, sel); };
    const del = o.del, menu = o.menu;
    return {
      id: o.id, nom: o.nom, detail: o.detail, marque: 'Casio', dessin: o.dessin, sep: '.',
      nomS: 'sx', nomSig: 'σx', nomVar: 's²x', nomMoy: 'x̄', nomN: 'n',
      etapes: [
        { t: 'Ouvre le menu Statistique', h: `<p>Touche ${T('MENU')}, puis l'icône <b>${menu}</b> : ${T('2')}.</p>`,
          e: E(L4([], [0, 1]), ['GRPH', 'CALC', 'TEST', 'INTR', 'DIST', '▷'], 'Éditeur de listes : List 1, List 2, List 3 vides ; touches GRPH, CALC, TEST, INTR, DIST'),
          bug: [['Le bas de l\'écran n\'affiche pas GRPH, CALC…', `Appuie sur ${T('EXIT')} une ou deux fois, ou sur ${T('F6')} pour faire défiler les choix.`]] },
        { t: 'Efface l\'ancienne série', h: `<p>Place le curseur dans <b>List 1</b>. ${T('F6')} (▷) pour voir la suite des choix, ${T('F4')} (${del}), puis ${T('F1')} (Oui).</p>`,
          e: E(L4(['12.4', '12.1', '12.6'], [0, 1]) + `<div class="menu">${ligne('Effacer la liste ?')}${ligne('Oui:[F1]')}${ligne('Non:[F6]')}</div>`, ['TOOL', 'EDIT', 'DEL', del, 'INS', '▷'], 'Confirmation de l\'effacement de la liste : Oui F1, Non F6'),
          bug: [['Je ne vois pas ' + del + '.', `Appuie sur ${T('F6')} (▷) : les choix du bas changent. Si tu es dans un autre écran, reviens avec ${T('EXIT')}.`], ['Une seule valeur a été effacée.', `Tu as choisi DEL (${T('F3')}) : il n'enlève qu'une ligne. Le bon choix est ${del} (${T('F4')}).`]] },
        { t: 'Tape les mesures dans List 1', h: `<p>Tape chaque mesure puis ${T('EXE')}. Le séparateur décimal est le <b>point</b> : ${T('·')} (la touche ${T(',')} ne convient pas).</p>`,
          e: E(L4(SERIE.map(x => aff(x, 7)), [4, 1]), ['GRPH', 'CALC', 'TEST', 'INTR', 'DIST', '▷'], 'List 1 contient les cinq mesures'),
          bug: [bugOubli(`Remonte sur la valeur, retape-la et ${T('EXE')}. Ligne en trop : ${T('F6')} (▷) puis ${T('F3')} (DEL). Valeur oubliée : ajoute-la à la fin, l'ordre ne compte pas.`), ['Une erreur de syntaxe s\'affiche.', `Tu as tapé la virgule au lieu du point. ${T('EXIT')}, puis corrige.`]] },
        { t: 'Vérifie les réglages, puis lance le calcul', h: `<p>${T('F2')} (CALC), puis ${T('F6')} (SET) : <b>1Var XList</b> doit être <b>List1</b> et <b>1Var Freq</b> doit être <b>1</b>.</p><p>${T('EXIT')} pour revenir, puis ${T('F1')} (1-VAR).</p>`,
          e: E(ligne('1Var XList :List1') + ligne(inv('1Var Freq :1')) + ligne('2Var XList :List1') + ligne('2Var YList :List2') + ligne('2Var Freq :1'), ['1', 'LIST', '', '', '', ''], 'Réglages : 1Var XList List1, 1Var Freq 1'),
          bug: [['1Var Freq est réglé sur List2.', `Place-toi sur cette ligne et appuie sur ${T('F1')} (1). C'est la cause la plus fréquente des erreurs de dimension et des valeurs de n absurdes.`], ['1Var XList n\'est pas List1.', `Place-toi dessus, ${T('F1')} (LIST), ${T('1')}, ${T('EXE')}.`]] },
        { t: 'Lis les résultats', h: `<p>La moyenne est <b>x̄</b>. L'écart-type ${SIG} est <b>sx</b>.</p><p>Attention : <b>σx</b>, juste au-dessus, n'est <b>pas</b> le bon.</p>`,
          e: E(ligne('1 variable') + lg('x̄ &nbsp;=', aff(ST.moy, 9), 'moy') + lg('Σx =', aff(ST.som, 9)) + lg('Σx²=', aff(ST.som2, 9)) + lg('σx =', aff(ST.sigma, 7), 'non') + lg('sx =', aff(ST.s, 7), 's') + lg('n &nbsp;=', ST.n, 'n'), null, 'Résultats : x̄ = 22.832, σx à ne pas prendre, sx = 0.03193744 à prendre, n = 5'),
          bug: [[bugN, `Reviens avec ${T('EXIT')} : ancienne valeur non effacée, valeur oubliée, ou 1Var Freq différent de 1.`], ['Le nombre se termine par E-03.', 'E-03 veut dire « × 10⁻³ » : 1.02E-03 = 0,00102.']] },
        { t: 'Calcule l\'incertitude-type', h: `<p>${T('MENU')} ${T('1')} (<b>Exe-Mat</b>). Tape ${T('0.03193744', 'long')} ${T('÷')} ${T('SHIFT')} ${T('√')} ${T('5')} ${T('EXE')}. (√ est au-dessus de ${T('x²')}.)</p>`,
          e: E(ligne('0.03193744÷√5') + ligne(aff(ST.u, 9), 'droite'), null, 'Menu Exe-Mat : 0.03193744 divisé par racine de 5 donne 0.0142828572'),
          bug: [['Le résultat est une fraction.', `Appuie sur ${T('F↔D')} pour l'écriture décimale.`]] },
      ],
      messages: [
        ['Erreur de dimension', 'La liste des fréquences n\'a pas la même longueur que List 1.', `${T('F2')} (CALC), ${T('F6')} (SET) : mets 1Var Freq sur <b>1</b>.`],
        ['Erreur de syntaxe', 'Une valeur ou un calcul est mal écrit : virgule au lieu du point, parenthèse en trop.', `${T('EXIT')} : le curseur se place sur l'erreur, corrige.`],
        ['Erreur mathématique', 'Calcul impossible : liste vide, une seule mesure, fréquences toutes nulles, division par zéro.', 'Il faut au moins deux mesures dans List 1 et 1Var Freq sur 1.'],
        ['Donnée ou argument non valable', 'Le réglage demande une liste qui n\'existe pas ou qui est vide.', 'Dans SET, remets 1Var XList sur List1.'],
      ],
      reglages: [
        ['Trop peu de décimales, ou écriture E-02', `${T('SHIFT')} ${T('MENU')} (SET UP), ligne <b>Affichage</b> (Display) : ${T('F3')} (Norm). Un second appui passe de Norm1 à Norm2, qui écrit moins souvent avec E.`],
        ['Résultat en fraction ou avec √', `Touche ${T('F↔D')} : l'écriture passe en décimal.`],
        ['La liste n\'est pas List 1 (sous-dossier de listes)', `${T('SHIFT')} ${T('MENU')} (SET UP), ligne <b>List File</b> : ${T('F1')}, ${T('1')}, ${T('EXE')}.`],
        ['Remettre les réglages d\'origine', `${T('MENU')}, icône <b>SYSTEM</b>, ${T('F5')} (RSET), ${T('F1')} (réglages seulement), ${T('F1')} (Oui). Ne choisis pas « mémoire principale » : elle efface tes programmes.`],
      ],
    };
  }
  const g35 = casioGraph({ id: 'g35', nom: 'Graph 35+E II', detail: 'aussi Graph 35+E et 25+E', dessin: { ecran: 'm', fam: 'casio' }, type: 'cm', del: 'DEL-A', menu: 'STAT' });
  const g90 = casioGraph({ id: 'g90', nom: 'Graph 90+E', detail: 'écran en couleurs', dessin: { ecran: 'c', fam: 'casio' }, type: 'cc', del: 'DEL-ALL', menu: 'Statistique' });

  /* ============================================================
     CASIO GRAPH MATH+
     ============================================================ */
  const TAB = T('⇥'), OUT = T('⋯');
  const gm4 = (vals, sel) => { const L = [['ST', '', '', '']].concat(vals.map((x, i) => [String(i + 1), x, '', ''])); while (L.length < 6) L.push([String(L.length), '', '', '']); return listes(['', 'List 1', 'List 2', 'List 3'], L, sel); };
  const gmath = {
    id: 'gmath', nom: 'Graph Math+', detail: 'écran en couleurs, touches ⋯ et OK', marque: 'Casio', dessin: { ecran: 'c', fam: 'casio2' }, sep: '.',
    nomS: 'Sx', nomSig: 'σx', nomVar: 'S²x', nomMoy: 'x̄', nomN: 'n',
    etapes: [
      { t: 'Ouvre l\'application Stats', h: `<p>${MAISON}, icône <b>Stats</b>, ${T('OK', 'ok')}. Tu arrives dans l'onglet <b>Éditeur Listes</b>.</p>`,
        e: eGM(gm4([], [-1, 1]), 'Éditeur de listes : List 1, List 2, List 3 vides'),
        bug: [['Ce n\'est pas l\'éditeur de listes qui s\'affiche.', `L'application s'est rouverte sur un autre onglet : change d'onglet avec ${TAB} (onglet suivant).`]] },
      { t: 'Efface l\'ancienne série', h: `<p>Place le curseur dans <b>List 1</b>, ${OUT} (OUTILS), <b>Supprimer</b>, <b>Une liste</b>, ${T('OK', 'ok')}.</p>`,
        e: eGM(gm4(['12.4', '12.1', '12.6'], [1, 1]) + `<div class="menu">${ligne(inv('Une liste'))}${ligne('Toutes les listes')}</div>`, 'Menu Supprimer : Une liste, Toutes les listes'),
        bug: [['Je veux tout effacer.', 'Choisis <b>Toutes les listes</b>.']] },
      { t: 'Tape les mesures dans List 1', h: `<p>Sous la ligne ST, tape chaque mesure puis ${T('EXE')}. Le séparateur décimal est le <b>point</b>.</p>`,
        e: eGM(gm4(SERIE.map(x => aff(x, 7)), [5, 1]), 'List 1 contient les cinq mesures'),
        bug: [bugOubli('Remonte sur la valeur et retape-la. Valeur oubliée : ajoute-la à la fin, l\'ordre ne compte pas.'), ['« ERREUR syntaxe » s\'affiche.', 'Tu as tapé une virgule au lieu du point.']] },
      { t: 'Vérifie les réglages, puis lance le calcul', h: `<p>${TAB} (onglet suivant). Si on te demande un type, choisis <b>Calculs statistiques</b>, ${T('OK', 'ok')}.</p><p>Il faut <b>Stats à 1 variable</b>, <b>ListeX 1Var : Liste1</b> et <b>Eff 1Var : 1</b>. Puis <b>Exécuter</b>, ${T('OK', 'ok')}.</p>`,
        e: eGM(ligne('Calculs statistiques ›') + ligne('Stats à 1 variable') + ligne('ListeX 1Var :Liste1') + ligne('Eff 1Var &nbsp; &nbsp;:1') + ligne(inv('Exécuter'), 'centre'), 'Onglet Configuration : stats à 1 variable, ListeX Liste1, Eff 1, Exécuter'),
        bug: [['Eff 1Var n\'est pas 1.', 'Place-toi sur la ligne, OK, et choisis 1 : chaque mesure compte une fois.'], ['Ce sont des stats à 2 variables.', 'Place-toi sur la ligne du type et choisis Stats à 1 variable.']] },
      { t: 'Lis les résultats', h: `<p>La moyenne est <b>x̄</b>. L'écart-type ${SIG} est <b>Sx</b>.</p><p>Attention : <b>σx</b>, juste au-dessus, n'est <b>pas</b> le bon.</p>`,
        e: eGM(lg('x̄ =', aff(ST.moy, 9), 'moy') + lg('Σx =', aff(ST.som, 9)) + lg('Σx² =', aff(ST.som2, 9)) + lg('σx =', aff(ST.sigma, 9), 'non') + lg('Sx =', aff(ST.s, 9), 's') + lg('n =', ST.n, 'n'), 'Onglet Résultats : x̄ = 22.832, σx à ne pas prendre, Sx = 0.0319374388 à prendre, n = 5'),
        bug: [[bugN, 'Reviens dans l\'éditeur : ancienne valeur, valeur oubliée, ou Eff 1Var différent de 1.']] },
      { t: 'Calcule l\'incertitude-type', h: `<p>${MAISON}, icône <b>Calculs</b>, ${T('OK', 'ok')}. Tape ${T('0.0319374388', 'long')} ${T('÷')} ${T('√')} ${T('5')} ${T('EXE')}.</p>`,
        e: eGM(ligne('0.0319374388÷√5') + ligne(aff(ST.u, 9), 'droite'), 'Application Calculs : résultat 0.0142828568'),
        bug: [['Le résultat est une fraction ou contient √.', `Touche ${T('FORMAT')}, puis <b>Standard ↔ Décimal</b>.`]] },
    ],
    messages: [
      ['ERREUR dimension', 'La liste des effectifs n\'a pas la même longueur que List 1.', 'Dans l\'onglet Configuration, mets Eff 1Var sur 1.'],
      ['ERREUR syntaxe', 'Une valeur ou un calcul est mal écrit : virgule au lieu du point, parenthèse en trop.', 'Reviens en arrière et corrige.'],
      ['ERREUR mathématique', 'Calcul impossible : division par zéro, liste vide ou une seule mesure.', 'Il faut au moins deux mesures dans List 1.'],
      ['Hors domaine', 'Un effectif est négatif.', 'Mets Eff 1Var sur 1.'],
    ],
    reglages: [
      ['Résultat en fraction ou avec √', `Touche ${T('FORMAT')}, puis <b>Standard ↔ Décimal</b>.`],
      ['Nombre terminé par E-03', 'E-03 veut dire « × 10⁻³ » : 1.02E-03 = 0,00102.'],
    ],
  };

  /* ============================================================
     CASIO fx-92 COLLÈGE (RÉCENTE) ET GRAPH LIGHT : même interface
     ============================================================ */
  const fxTab = (vals, sel, eff) => { const L = vals.map((x, i) => [String(i + 1), x].concat(eff ? ['1'] : [])).concat([[String(vals.length + 1), ''].concat(eff ? [''] : [])]).slice(-4); while (L.length < 4) L.push([String(L.length + 1), ''].concat(eff ? [''] : [])); return listes(['', 'x'].concat(eff ? ['EFF'] : []), L, sel, 'fx'); };
  function fxRecente(o) {
    const s = o.sep, a = (v, n) => aff(v, n || 10, s);
    const signe = s === ',' ? `la <b>virgule</b> : ${T(',')}` : `le <b>point</b> : ${T('·')}`;
    return {
      id: o.id, nom: o.nom, detail: o.detail, marque: 'Casio', dessin: o.dessin, sep: s,
      nomS: 'sx', nomSig: 'σx', nomVar: 's²x', nomMoy: 'x̄', nomN: 'n',
      etapes: [
        { t: 'Ouvre l\'application Stats', h: `<p>${MAISON}, icône <b>Stats</b>, ${T('OK', 'ok')}, puis <b>1 variable</b>, ${T('OK', 'ok')}.</p>`,
          e: eFX(ligne(inv('1 variable')) + ligne('2 variables'), 'Menu : 1 variable, 2 variables'),
          bug: [['Il y a deux colonnes, x et y.', `Tu es en « 2 variables » : ${MAISON}, rouvre <b>Stats</b> et choisis <b>1 variable</b>. Les données déjà tapées sont effacées.`]] },
        { t: 'Efface l\'ancienne série', h: `<p>S'il reste des nombres : ${OUT} (OUTILS), <b>Éditer</b>, <b>Tout supprimer</b>, ${T('OK', 'ok')}.</p><p>Si une colonne <b>EFF</b> est affichée, laisse-la : elle se remplit toute seule avec des 1.</p>`,
          e: eFX(ligne('Insérer une ligne') + ligne(inv('Tout supprimer')), 'Menu Éditer : Tout supprimer'),
          bug: [['Je veux enlever la colonne EFF.', `${OUT}, <b>Effectif</b>, <b>Désactivé</b>, puis ${T('AC')}. Fais-le <b>avant</b> de taper les mesures : ce réglage efface les données.`]] },
        { t: 'Tape les mesures dans la colonne x', h: `<p>Tape chaque mesure puis ${T('EXE')}. Le séparateur décimal est ${signe}.</p><p>L'écran ne montre que quatre lignes : les premières défilent, elles ne sont pas perdues.</p>`,
          e: eFX(fxTab(SERIE.map(x => a(x)), [3, 1]), 'Colonne x : les dernières mesures sont visibles'),
          bug: [bugOubli(`Remonte sur la valeur, retape-la et ${T('EXE')}. Ligne en trop : place-toi dessus et ${T('⌫')}. Valeur oubliée : ajoute-la à la fin, l'ordre ne compte pas.`), ['Une valeur de la colonne EFF n\'est pas 1.', 'Place-toi dessus et tape 1, sinon la mesure est comptée plusieurs fois.']] },
        { t: 'Lance le calcul', h: `<p>${T('OK', 'ok')} (curseur sur une case vide), choisis <b>Stats à 1 var</b>, ${T('OK', 'ok')}.</p>`,
          e: eFX(ligne(inv('Stats à 1 var')) + ligne('Calc stat'), 'Menu : Stats à 1 var, Calc stat'),
          bug: [['Le menu ne s\'affiche pas.', `Le curseur est sur une case en cours de saisie : valide d'abord avec ${T('EXE')}, puis ${T('OK', 'ok')}.`]] },
        { t: 'Lis les résultats, sur deux écrans', h: `<p>Premier écran : la moyenne <b>x̄</b>. Appuie sur ${BAS} : l'écart-type ${SIG} est <b>sx</b>, en haut du <b>deuxième</b> écran, avec n.</p><p>Sur le premier écran, <b>σx</b> et <b>s²x</b> ne sont <b>pas</b> les bons.</p>`,
          e: deux(eFX(lg('x̄ &nbsp; =', a(ST.moy), 'moy') + lg('Σx &nbsp;=', a(ST.som)) + lg('Σx² =', a(ST.som2)) + lg('σ²x =', aff(ST.sigma ** 2, 10, s)) + lg('σx &nbsp;=', a(ST.sigma), 'non') + lg('s²x =', aff(ST.s ** 2, 10, s), 'non'), 'Premier écran de résultats : x̄, σx et s²x'),
            eFX(lg('sx &nbsp;=', a(ST.s), 's') + lg('n &nbsp; =', ST.n, 'n') + lg('min(x) =', a(ST.min)), 'Deuxième écran : sx et n'), 'puis ' + BAS),
          bug: [[bugN, `${T('↩')} pour revenir au tableau : ancienne valeur, valeur oubliée, ou EFF différent de 1.`], ['Je ne vois pas sx.', `Il est sur le deuxième écran : ${BAS} plusieurs fois.`]] },
        { t: 'Calcule l\'incertitude-type', h: `<p>${MAISON}, icône <b>Calculs</b>, ${T('OK', 'ok')}. Tape ${T(a(ST.s, 7), 'long')} ${T('÷')} ${T('√')} ${T('5')} ${T('EXE')}.</p>`,
          e: eFX(ligne(a(ST.s, 7) + ' ÷ √5') + ligne(a(ST.u), 'droite'), 'Application Calculs : incertitude-type'),
          bug: [['Le résultat est une fraction ou contient √.', `Touche ${T('FORMAT')}, puis <b>Décimal</b>, ${T('OK', 'ok')}.`]] },
      ],
      messages: [
        ['ERREUR maths', 'Calcul impossible : division par zéro, ou écart-type avec une seule mesure.', `${T('OK', 'ok')} pour revenir, vérifie qu'il y a au moins deux mesures et que EFF vaut 1.`],
        ['ERREUR de syntaxe', 'Le calcul est mal écrit : parenthèse en trop, deux signes à la suite.', `${T('OK', 'ok')} ou ${T('↩')} : le curseur se place sur l'erreur, corrige.`],
        ['Mes données ont disparu', 'Ce n\'est pas une panne : changer le réglage Effectif ou passer de 1 à 2 variables efface le tableau.', 'Règle d\'abord, tape les mesures ensuite.'],
      ],
      reglages: [
        ['Résultat en fraction ou avec √ (par exemple √3/75)', `Touche ${T('FORMAT')}, <b>Décimal</b>. Ou directement ${SEC} ${T('EXE')} à la place de ${T('EXE')}.`],
        ['Trop peu de décimales', `Touche ${CURSEURS} (CONFIG), <b>Arrondi</b>, <b>Norm</b>.`],
        ['Tout remettre à zéro', `${MAISON}, choisis une icône, ${T('OK', 'ok')}, touche ${CURSEURS} (CONFIG), <b>Réinitialiser</b>, <b>Config & données</b>, <b>Oui</b>.`],
      ],
    };
  }
  const fx92c = fxRecente({ id: 'fx92c', nom: 'fx-92 Collège', detail: 'non graphique, touche « maison »', dessin: { ecran: 'm', fam: 'fx' }, sep: ',' });
  const glight = fxRecente({ id: 'glight', nom: 'Graph Light', detail: 'touche « maison », petit écran', dessin: { ecran: 'm', fam: 'casio2' }, sep: '.' });

  /* ============================================================
     CASIO fx-92+ SPÉCIALE COLLÈGE (TOUCHE MENU)
     ============================================================ */
  const V = v => aff(v, 10, ',');
  const fx92p = {
    id: 'fx92p', nom: 'fx-92+ Spéciale Collège', detail: 'non graphique, touche MENU', marque: 'Casio', dessin: { ecran: 'm', fam: 'fx' }, sep: ',',
    nomS: 'sx', nomSig: 'σx', nomVar: 's²x', nomMoy: 'x̄', nomN: 'n',
    etapes: [
      { t: 'Ouvre le menu Statistiques', h: `<p>${T('MENU')} ${T('2')} (Statistiques), puis ${T('1')} (1 variable).</p>`,
        e: eFX(ligne(inv('1:1 variable')) + ligne('2:y=ax+b'), 'Menu : 1:1 variable, 2:y=ax+b'),
        bug: [['Il y a deux colonnes, x et y.', `Tu es dans « y=ax+b » : ${T('OPTN')} ${T('1')} (Sélect type), puis ${T('1')}. Les données sont effacées.`]] },
      { t: 'Efface l\'ancienne série', h: `<p>Quand tu ouvres le menu par ${T('MENU')} ${T('2')} ${T('1')}, le tableau doit être vide. S'il reste des nombres : ${T('OPTN')} ${T('2')} (Éditeur), puis <b>Tout supprimer</b>.</p>`,
        e: eFX(fxTab([], [0, 1], true), 'Tableau vide : colonnes x et EFF'),
        bug: [['Je veux enlever la colonne EFF.', `${T('SECONDE')} ${T('MENU')} (CONFIG), ${BAS}, ${T('1')} (Statistiques), ${T('2')} (Désactivé). Fais-le avant de taper les mesures.`]] },
      { t: 'Tape les mesures dans la colonne x', h: `<p>Tape chaque mesure puis ${T('EXE')}. Le séparateur décimal est la <b>virgule</b> : ${T(',')}.</p><p>La colonne EFF se remplit avec des <b>1</b> : n'y touche pas. L'écran ne montre que quatre lignes, les autres ne sont pas perdues.</p>`,
        e: eFX(fxTab(SERIE.map(V), [3, 1], true), 'Colonnes x et EFF : les dernières mesures, effectifs 1'),
        bug: [bugOubli(`Remonte sur la valeur, retape-la et ${T('EXE')}. Ligne en trop : place-toi dessus et ${T('SUPPR')}. Valeur oubliée : ajoute-la à la fin, l'ordre ne compte pas.`), ['Une valeur de la colonne EFF n\'est pas 1.', 'Place-toi dessus et tape 1 EXE.']] },
      { t: 'Lance le calcul', h: `<p>${T('OPTN')} ${T('3')} (Calc à 1 variab).</p>`,
        e: eFX(ligne('1:Sélect type') + ligne('2:Éditeur') + ligne(inv('3:Calc à 1 variab')) + ligne('4:Calc stat'), 'Menu OPTN : 3:Calc à 1 variab'),
        bug: [['Le menu OPTN affiche autre chose.', `Tu es sur l'écran « Calc stat » : ${T('AC')}, puis ${T('OPTN')}, et choisis <b>Calc à 1 variab</b> ou Données pour revenir au tableau.`]] },
      { t: 'Lis les résultats, sur deux écrans', h: `<p>Premier écran : la moyenne <b>x̄</b>. Appuie sur ${BAS} : l'écart-type ${SIG} est <b>sx</b>, en haut du <b>deuxième</b> écran, avec n.</p><p>Sur le premier écran, <b>σx</b> et <b>s²x</b> ne sont <b>pas</b> les bons.</p>`,
        e: deux(eFX(lg('x̄ &nbsp; =', V(ST.moy), 'moy') + lg('Σx &nbsp;=', V(ST.som)) + lg('Σx² =', V(ST.som2)) + lg('σ²x =', V(ST.sigma ** 2)) + lg('σx &nbsp;=', V(ST.sigma), 'non') + lg('s²x =', V(ST.s ** 2), 'non'), 'Premier écran de résultats : x̄, σx et s²x'),
          eFX(lg('sx &nbsp;=', V(ST.s), 's') + lg('n &nbsp; =', ST.n, 'n') + lg('min(x) =', V(ST.min)), 'Deuxième écran : sx et n'), 'puis ' + BAS),
        bug: [[bugN, `${T('AC')} pour revenir au tableau : ancienne valeur, valeur oubliée, ou EFF différent de 1.`], ['Je ne vois pas sx.', `Il est sur le deuxième écran : ${BAS} plusieurs fois.`]] },
      { t: 'Calcule l\'incertitude-type', h: `<p><b>Note sx d'abord</b> : changer de menu efface le tableau. ${T('MENU')} ${T('1')} (Calcul), puis ${T(aff(ST.s, 7, ','), 'long')} ${T('÷')} ${T('√')} ${T('5')} ${T('EXE')}.</p>`,
        e: eFX(ligne(aff(ST.s, 7, ',') + ' ÷ √5') + ligne(V(ST.u), 'droite'), 'Menu Calcul : incertitude-type'),
        bug: [['Le résultat est une fraction ou contient √.', `Touche ${T('S⇔D')} pour l'écriture décimale.`]] },
    ],
    messages: [
      ['ERREUR maths', 'Calcul impossible : division par zéro, ou écart-type avec une seule mesure.', 'Il faut au moins deux mesures dans la colonne x, et EFF égal à 1.'],
      ['ERREUR de syntaxe', 'Le calcul est mal écrit : parenthèse en trop, deux signes à la suite.', 'Appuie sur ◀ ou ▶ : le curseur se place sur l\'erreur, corrige.'],
      ['Mes données ont disparu', 'Changer de menu, de type (1 variable, y=ax+b) ou de réglage Effectif efface le tableau.', 'Règle d\'abord, tape les mesures ensuite, et note les résultats avant de quitter.'],
    ],
    reglages: [
      ['Résultat en fraction ou avec √ (par exemple √3/75)', `Touche ${T('S⇔D')} : l'écriture passe en décimal.`],
      ['Trop peu de décimales', `${T('SECONDE')} ${T('MENU')} (CONFIG), ${T('3')} (Arrondi), puis <b>Norm</b>.`],
      ['Tout remettre à zéro', `${T('SECONDE')} ${T('9')} (EFF), ${T('3')} (Tt initialiser), ${T('EXE')} (Oui).`],
    ],
  };

  /* ---------- Écran de résultats d'une série quelconque (cours : apprendre à le lire) ---------- */
  function ecranResultats(id, st, annote) {
    const m = MODELES.find(x => x.id === id), ch = id === 'numworks' ? 7 : 9, v = {}, col = m.marque === 'Texas Instruments' ? '=' : ' =';
    ['moy', 'som', 'som2', 's', 'sigma', 'n', 'min', 'max'].forEach(k => { v[k] = aff(st[k], ch, m.sep); });
    const noms = id === 'numworks' ? [['n', 'Effectif total'], ['min', 'Minimum'], ['max', 'Maximum'], ['moy', 'Moyenne x̄'], ['sigma', 'Écart type σ'], ['som', 'Somme'], ['s', 'Écart type échantillon s']]
      : [['moy', 'x̄'], ['som', 'Σx'], ['som2', 'Σx²'], ...(m.marque === 'Texas Instruments' ? [['s', m.nomS], ['sigma', m.nomSig]] : [['sigma', m.nomSig], ['s', m.nomS]]), ['n', 'n'], ['min', m.marque === 'Texas Instruments' ? 'minX' : 'min(x)']].map(x => [x[0], x[1] + col]);
    const marque = { moy: 'moy', s: 's', n: 'n', sigma: 'non' };
    const corps = noms.map(x => (annote ? lg(x[1], v[x[0]], marque[x[0]]) : `<button type="button" class="inc-l" data-l="${x[0]}"><span>${x[1]}</span><b>${v[x[0]]}</b></button>`)).join('');
    const aria = `Résultats affichés par la calculatrice ${m.nom}`, E = id === 'numworks' ? eNW('Stats', corps, aria) : m.marque === 'Texas Instruments' ? eTI((annote ? ligne(inv('Stats 1 var'), 'centre') : '') + corps, aria) : eFX(corps, aria);
    // écran à toucher : ses lignes sont des boutons, ce n'est plus une image
    return { html: annote ? E.replace(`<i>${NOTES.n}</i>`, '<i>nombre de mesures</i>') : E.replace('role="img"', 'role="group"'), lu: v };
  }

  const MODELES = [numworks, ti83, ti82, g35, g90, gmath, glight, fx92c, fx92p];
  const GROUPES = [
    { nom: 'NumWorks', ids: ['numworks'] },
    { nom: 'Texas Instruments', ids: ['ti83', 'ti82'] },
    { nom: 'Casio graphiques', ids: ['g35', 'g90', 'gmath', 'glight'] },
    { nom: 'Casio non graphiques', ids: ['fx92c', 'fx92p'] },
  ];

  /* ============================================================
     CHOIX DU MODÈLE, GARDÉ D'UNE PAGE À L'AUTRE
     ============================================================ */
  const CLE = 'incertitudes-calculatrice';
  let choisie = null;   // si le navigateur interdit le stockage : gardée le temps de la page
  function maCalculatrice() {
    let id = null;
    try { id = JSON.parse(localStorage.getItem(CLE)); } catch (e) { /* stockage indisponible */ }
    return MODELES.find(m => m.id === (id || choisie)) || null;
  }
  const gardee = () => { try { return JSON.parse(localStorage.getItem(CLE)) != null; } catch (e) { return false; } };
  const suivis = new Set();
  function choisirCalculatrice(id) {
    choisie = id;
    try { localStorage.setItem(CLE, JSON.stringify(id)); } catch (e) { /* stockage indisponible */ }
    suivis.forEach(f => f());
  }

  // petite silhouette de calculatrice (écran, pavé de touches) : elle aide à repérer le modèle
  function silhouette(d) {
    const g = d.fam === 'fx', W = 40, H = 64, eh = g ? 15 : d.fam === 'paysage' ? 22 : 20, y0 = eh + 11;
    const nl = g ? 6 : 5, nc = g ? 5 : d.fam === 'ti' ? 5 : 6;
    let t = '';
    for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) t += `<rect class="touche" x="${(5 + j * (30 / nc) + .6).toFixed(1)}" y="${(y0 + 6 + i * ((H - y0 - 10) / nl)).toFixed(1)}" width="${(30 / nc - 1.4).toFixed(1)}" height="${((H - y0 - 10) / nl - 1.4).toFixed(1)}" rx=".8"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="inc-silhouette" aria-hidden="true"><rect class="boitier" x="1" y="1" width="38" height="62" rx="6"/><rect class="vitre ${d.ecran}" x="5" y="6" width="30" height="${eh}" rx="1.5"/>
      <circle class="croix" cx="${d.fam === 'paysage' || d.fam === 'fx' ? 20 : 30}" cy="${y0 + 1}" r="3"/>${t}</svg>`;
  }

  /* ============================================================
     DIAGNOSTIC D'UNE VALEUR
     st : INC.stats(série) ; quoi : 'n', 'moy', 's' ou 'u' ; v : valeur de l'élève ; m : modèle (ou null)
     Renvoie une phrase, ou '' si rien n'est reconnu.
     ============================================================ */
  const pres = (a, b, r) => Math.abs(a - b) <= (r || .006) * Math.abs(b);
  function diagSerie(st, quoi, v, m) {
    const nS = m ? m.nomS : SIG, nSig = m ? m.nomSig : 'σ<sub>x</sub>', sans = i => stats(st.L.filter((x, k) => k !== i));
    if (quoi === 'n') {
      if (v === st.n) return '';
      if (v === st.n - 1) return `Il manque une mesure : relis la liste et compare avec les ${st.n} valeurs.`;
      if (v < st.n) return `Il manque ${st.n - v} mesures dans la liste.`;
      return `Il y a ${v - st.n} valeur${v - st.n > 1 ? 's' : ''} de trop : une ancienne série n'a pas été effacée, ou un effectif (fréquence) ne vaut pas 1.`;
    }
    if (quoi === 'moy') {
      if (pres(v, st.som, 1e-4)) return 'Tu as lu Σx, la <b>somme</b> des valeurs. La moyenne est x̄.';
      if (pres(v, st.som2, 1e-4)) return 'Tu as lu Σx², la somme des carrés. La moyenne est x̄.';
      // valeur tapée sans séparateur décimal : la plus vraisemblable
      let best = null;
      for (let i = 0; i < st.n; i++) for (const k of [10, 100, 1000]) { const m2 = (st.som - st.L[i] + st.L[i] * k) / st.n, e = Math.abs(v - m2) / m2; if (e < 5e-4 && (!best || e < best.e)) best = { e, x: st.L[i], k }; }
      if (best) return `La valeur ${fmt(best.x)} a sans doute été tapée sans son séparateur décimal (${fmt(best.x * best.k)}) : vérifie la liste.`;
      for (const k of [10, 100, 1000]) if (pres(v, st.moy * k, 1e-4)) return 'Le séparateur décimal a été oublié dans toutes les valeurs, ou l\'unité a changé.';
      for (let i = 0; i < st.n; i++) if (Math.abs(v - sans(i).moy) < Math.abs(st.moy) * 1e-6 + 1e-9) return `Tu obtiens la moyenne sans la valeur ${fmt(st.L[i])} : elle manque dans ta liste.`;
      if (st.med !== st.moy && Math.abs(v - st.med) < 1e-9) return 'Tu as lu la <b>médiane</b> (Med). La moyenne est x̄.';
      return 'Vérifie le nombre de valeurs n, puis relis toute la liste : une valeur est mal tapée, ou il reste une ancienne série.';
    }
    if (quoi === 's') {
      if (pres(v, st.sigma, .012)) return `Tu as lu <b>${nSig}</b>, l'écart-type qui divise par n. Pour des mesures, on prend celui qui divise par n − 1 : <b>${nS}</b>, un peu plus grand.`;
      if (pres(v, st.s * st.s, .02) || pres(v, st.sigma * st.sigma, .02)) return `Tu as lu une <b>variance</b> (le carré de l'écart-type). Il faut <b>${nS}</b>.`;
      if (pres(v, st.u, .02)) return `C'est l'incertitude-type u, déjà divisée par √n. On demande d'abord l'écart-type <b>${nS}</b>.`;
      for (let i = 0; i < st.n; i++) if (pres(v, sans(i).s, .004)) return `Tu obtiens l'écart-type sans la valeur ${fmt(st.L[i])} : elle manque dans ta liste.`;
      if (v > 10 * st.s) return 'C\'est beaucoup trop grand : une valeur est mal tapée (séparateur décimal oublié), ou il reste une ancienne série.';
      for (const k of [.1, .01, .001, 10]) if (pres(v, st.s * k, .02)) return 'Compte bien les zéros après la virgule. Si l\'écran finit par E−2 ou E−3, il faut multiplier par 10<sup>−2</sup> ou 10<sup>−3</sup>.';
      return `Vérifie que n vaut ${st.n} et que tu lis bien la ligne <b>${nS}</b>.`;
    }
    if (pres(v, st.s / st.n, .03)) return `Tu as divisé par n. Il faut diviser par <b>√n</b> : √${st.n}.`;
    if (pres(v, st.sigma / Math.sqrt(st.n), .025)) return `Tu as utilisé ${nSig} au lieu de <b>${nS}</b>.`;
    if (pres(v, st.s, .02)) return 'C\'est l\'écart-type. L\'incertitude-type est plus petite : divise-le par √n.';
    if (pres(v, st.s * Math.sqrt(st.n), .02)) return 'Tu as multiplié par √n : il faut diviser. Plus il y a de mesures, plus l\'incertitude-type est petite.';
    if (pres(v, Math.sqrt(st.s / st.n), .02)) return 'La racine ne porte que sur n, pas sur toute la fraction.';
    if (pres(v, st.s / Math.sqrt(st.n - 1), .02)) return 'Le n − 1 est déjà dans le calcul de l\'écart-type : ici, divise par √n.';
    for (const k of [.1, .01, .001, 10, 100]) if (pres(v, st.u * k, .03)) return 'La valeur est à une puissance de 10 près : compte bien les zéros après la virgule.';
    return `u = écart-type ÷ √n, avec n = ${st.n}. Reprends l'écart-type avec au moins 3 chiffres significatifs.`;
  }

  /* ============================================================
     COMPOSANT « MODE D'EMPLOI »
     ============================================================ */
  let nTheme = 0;
  function modeEmploi(zone, o) {
    o = o || {};
    const etat = { onglet: o.onglet || 'mode', etape: 0, tout: false, choix: false };
    zone.classList.add('inc-cal');

    function choix() {
      const m = maCalculatrice();
      zone.innerHTML = `<p class="inc-cal-q">Quelle est ta calculatrice ?</p><p class="er-petit">Son nom est écrit sur le boîtier, au-dessus ou au-dessous de l'écran.</p>
        ${GROUPES.map(g => `<p class="inc-cal-marque">${g.nom}</p><div class="inc-cal-choix">${g.ids.map(id => MODELES.find(x => x.id === id)).map(x =>
          `<button type="button" class="inc-cal-b" data-m="${x.id}" aria-pressed="${m && m.id === x.id}">${silhouette(x.dessin)}<span><b>${x.nom}</b><small>${x.detail}</small></span></button>`).join('')}</div>`).join('')}
        <details class="inc-cal-autre"><summary>Mon modèle n'est pas dans la liste</summary><p>TI-83 Plus, TI-84 Plus : choisis TI-83 Premium CE. Casio Graph 25+E, 35+, 75, 85, 95 : choisis Graph 35+E II. Les menus sont presque les mêmes.</p>
          <p>Sur une autre calculatrice, cherche le menu <b>Statistiques à une variable</b>, vérifie n, puis lis l'écart-type noté s, Sx ou σ<sub>n−1</sub> : c'est le plus grand des deux écarts-types affichés.</p></details>`;
      zone.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { etat.choix = false; etat.etape = 0; choisirCalculatrice(b.dataset.m); }; });
    }

    // une touche et la ponctuation qui la suit restent sur la même ligne
    const colle = h => h.replace(/(<kbd class="inc-t[^"]*">(?:(?!<\/kbd>).)*<\/kbd>)([.,)]+)/g, '<span class="inc-colle">$1$2</span>');
    const htmlEtape = (m, k) => { const E = m.etapes[k]; return `<div class="inc-cal-etape"><p class="inc-cal-t"><span>${k + 1}</span>${E.t}</p>
      <div class="inc-cal-corps"><div class="inc-cal-txt">${colle(E.h)}</div><div class="inc-cal-e">${E.e}</div></div>
      ${E.bug && E.bug.length ? `<details class="inc-cal-bug"><summary>Ça ne marche pas ?</summary>${E.bug.map(b => `<div><p><b>${b[0]}</b></p><p>${colle(b[1])}</p></div>`).join('')}</details>` : ''}</div>`; };

    function mode(m, z) {
      const N = m.etapes.length, k = etat.etape;
      z.innerHTML = `<p class="inc-cal-ex"><b>Exemple :</b> ${SERIE.map(x => aff(x, 7, ',')).join(' ; ')} (en g). Fais les mêmes gestes sur ta calculatrice.</p>
        ${etat.tout ? m.etapes.map((x, i) => htmlEtape(m, i)).join('')
          : `<div class="inc-cal-puces" role="tablist" aria-label="Étapes">${m.etapes.map((x, i) => `<button type="button" role="tab" data-k="${i}" aria-selected="${i === k}" aria-label="Étape ${i + 1} : ${x.t.replace(/<[^>]+>/g, '')}">${i + 1}</button>`).join('')}</div>${htmlEtape(m, k)}
        <div class="er-actions inc-cal-nav"><button type="button" class="btn-secondary" data-p ${k ? '' : 'disabled'}>← Étape précédente</button><button type="button" class="btn-primary" data-s ${k < N - 1 ? '' : 'disabled'}>Étape suivante →</button></div>`}
        <div class="er-actions"><button type="button" class="btn-small" data-tout>${etat.tout ? 'Une étape à la fois' : 'Toutes les étapes d\'un coup'}</button></div>`;
      const aller = i => { etat.etape = i; mode(m, z); const c = z.querySelector('.inc-cal-puces'); if (c) c.scrollIntoView({ behavior: 'auto', block: 'nearest' }); };
      z.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => aller(+b.dataset.k); });
      if (!etat.tout) { z.querySelector('[data-p]').onclick = () => aller(k - 1); z.querySelector('[data-s]').onclick = () => aller(k + 1); }
      z.querySelector('[data-tout]').onclick = () => { etat.tout = !etat.tout; mode(m, z); };
    }

    // « Un souci ? » : diagnostic à partir de l'écran, messages d'erreur, réglages
    function souci(m, z) {
      const nom = 'inc-souci-' + (++nTheme);
      const bloc = (t, h, ouvert) => `<details class="inc-souci" name="${nom}"${ouvert ? ' open' : ''}><summary>${t}</summary><div>${h}</div></details>`;
      z.innerHTML = bloc('Je ne trouve pas les bons résultats', `<p>Tape la série d'exemple (${SERIE.map(x => aff(x, 7, ',')).join(' ; ')}), puis recopie ce que ta calculatrice affiche :</p>
          <div class="inc-souci-d"><div data-c="n"><span class="ph-lab">n =</span></div><div data-c="moy"><span class="ph-lab">x̄ =</span></div><div data-c="s"><span class="ph-lab">${m.nomS.length > 4 ? 's' : m.nomS} =</span></div></div>
          <div class="er-actions"><button type="button" class="btn-primary" data-go>Trouver l'erreur</button></div><div data-r aria-live="polite"></div>`, true)
        + bloc('Un message d\'erreur s\'affiche', m.messages.map(x => `<div class="inc-msg-e"><p class="inc-msg-t">${x[0]}</p><p><b>Cause :</b> ${x[1]}</p><p><b>Remède :</b> ${x[2]}</p></div>`).join('')
          + (m.marque === 'Casio' && /^g(35|90)/.test(m.id) ? '<p class="er-petit">Le texte exact peut varier un peu selon la version du système.</p>' : ''))
        + bloc('Les résultats s\'affichent bizarrement (réglages)', m.reglages.map(x => `<div class="inc-msg-e"><p><b>${x[0]}</b></p><p>${x[1]}</p></div>`).join('')
          + '<div class="inc-msg-e"><p><b>Degrés ou radians ?</b></p><p>Aucune importance ici : ce réglage ne sert que pour les sinus et cosinus.</p></div>')
        + bloc('Les pièges les plus fréquents', `<ul class="er-liste"><li>L'ancienne série n'a pas été effacée : <b>regarde toujours n</b>.</li><li>Le mauvais écart-type : il faut <b>${m.nomS}</b>, pas ${m.nomSig}. C'est toujours le plus grand des deux.</li>
          <li>Le séparateur décimal est ${m.sep === ',' ? 'la virgule' : 'le point, pas la virgule'} sur ta calculatrice.</li><li>L'écart-type n'est pas encore l'incertitude-type : il reste à diviser par √n.</li><li>Un écart-type recopié avec un seul chiffre donne une incertitude-type fausse : garde au moins 3 chiffres significatifs pour le calcul.</li></ul>`);
      const ch = {};
      ['n', 'moy', 's'].forEach(k => { ch[k] = champ({ signe: false, petit: true, aria: k === 'n' ? 'n affiché' : k === 'moy' ? 'moyenne affichée' : 'écart-type affiché' }); z.querySelector(`[data-c="${k}"]`).appendChild(ch[k].el); });
      const r = z.querySelector('[data-r]');
      const go = () => {
        const v = { n: lire(ch.n.input.value), moy: lire(ch.moy.input.value), s: lire(ch.s.input.value) };
        if (['n', 'moy', 's'].every(k => isNaN(v[k]))) { r.innerHTML = '<p class="ph-msg">Recopie au moins une des trois valeurs.</p>'; return; }
        const ok = { n: v.n === ST.n, moy: pres(v.moy, ST.moy, 5e-5), s: pres(v.s, ST.s, .02) };
        // une liste fausse rend tout faux : n d'abord, puis la moyenne, puis l'écart-type
        const k = ['n', 'moy', 's'].find(x => !isNaN(v[x]) && !ok[x]);
        const manque = ['n', 'moy', 's'].filter(x => isNaN(v[x])).length;
        r.innerHTML = k ? `<div class="callout-danger er-retour"><p><b class="er-ko">${{ n: 'n', moy: 'La moyenne', s: 'L\'écart-type' }[k]} : voilà le problème.</b> ${diagSerie(ST, k, v[k], m)}</p></div>`
          : `<div class="callout-success er-retour"><p><b class="er-ok">${manque ? 'Ce que tu as recopié est juste.' : 'Tout est juste.'}</b> ${manque ? 'Vérifie aussi les autres lignes.' : `Il reste à calculer u = ${aff(ST.s, 4, ',')} ÷ √5 = ${ecrireU(ST.u)} g.`}</p></div>`;
        r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      z.querySelector('[data-go]').onclick = go;
      Object.keys(ch).forEach(k => ch[k].input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }));
      // un seul bloc ouvert à la fois, même si le navigateur ne connaît pas details[name]
      z.querySelectorAll('.inc-souci').forEach(d => d.addEventListener('toggle', () => { if (d.open) z.querySelectorAll('.inc-souci').forEach(x => { if (x !== d) x.open = false; }); }));
    }

    function rendre() {
      const m = maCalculatrice();
      if (o.surModele) o.surModele(m);
      if (!m || etat.choix) { choix(); return; }
      zone.innerHTML = `<div class="inc-cal-tete">${silhouette(m.dessin)}<p><b>${m.nom}</b><small>${m.detail}</small>${gardee() ? '<small class="inc-cal-memo">Gardée en mémoire sur cet appareil.</small>' : ''}</p><button type="button" class="btn-small" data-change>Changer</button></div>
        <div class="inc-cal-onglets" role="tablist"><button type="button" role="tab" data-t="mode" aria-selected="${etat.onglet === 'mode'}">Mode d'emploi</button><button type="button" role="tab" data-t="souci" aria-selected="${etat.onglet === 'souci'}">Un souci ?</button></div><div data-z></div>`;
      zone.querySelector('[data-change]').onclick = () => { etat.choix = true; rendre(); };
      zone.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { etat.onglet = b.dataset.t; rendre(); }; });
      (etat.onglet === 'mode' ? mode : souci)(m, zone.querySelector('[data-z]'));
    }
    suivis.add(rendre);
    rendre();
    return { onglet(id) { etat.onglet = id; etat.choix = false; rendre(); }, oublier() { suivis.delete(rendre); } };
  }

  /* ============================================================
     VOLET « MA CALCULATRICE », DISPONIBLE SUR TOUTES LES PAGES
     ============================================================ */
  let volet = null, comp = null, bouton = null;
  function fermer() {
    if (!volet || volet.hidden) return;
    volet.hidden = true;
    document.documentElement.classList.remove('inc-volet-ouvert');
    if (bouton) { bouton.setAttribute('aria-expanded', 'false'); bouton.focus({ preventScroll: true }); }
  }
  function ouvrir(onglet) {
    if (!volet) {
      volet = el('aside', 'inc-volet', `<div class="inc-volet-tete"><p>Ma calculatrice</p><button type="button" class="inc-volet-x" aria-label="Fermer">✕</button></div><div class="inc-volet-corps"></div>`);
      volet.setAttribute('aria-label', 'Ma calculatrice');
      volet.setAttribute('role', 'dialog');
      document.body.appendChild(volet);
      volet.querySelector('.inc-volet-x').onclick = fermer;
      document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
      comp = modeEmploi(volet.querySelector('.inc-volet-corps'));
    }
    volet.hidden = false;
    document.documentElement.classList.add('inc-volet-ouvert');
    if (bouton) bouton.setAttribute('aria-expanded', 'true');
    if (onglet) comp.onglet(onglet);
    volet.querySelector('.inc-volet-x').focus({ preventScroll: true });
  }
  const ICONE = '<span class="calc-icone" aria-hidden="true"></span>';
  function poserBouton() {
    if (document.documentElement.hasAttribute('data-sans-calculatrice')) return;
    bouton = el('button', 'inc-volet-b', `${ICONE}<span>Ma calculatrice</span>`);
    bouton.title = 'Ma calculatrice\u00a0: mode d\'emploi et dépannage';
    bouton.type = 'button';
    bouton.setAttribute('aria-expanded', 'false');
    bouton.setAttribute('aria-label', 'Ma calculatrice : mode d\'emploi et aide');
    bouton.onclick = () => (volet && !volet.hidden ? fermer() : ouvrir());
    document.body.appendChild(bouton);
  }
  if (document.body) poserBouton(); else document.addEventListener('DOMContentLoaded', poserBouton);
  // boutons placés dans le texte : <button data-calculatrice="mode | souci">
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-calculatrice]'); if (b) ouvrir(b.dataset.calculatrice); });

  /* ============================================================
     PARTIES DE QUESTION : une série à traiter à la calculatrice
     INC.partiesSerie(st, o) → parties { n, moyenne, écart-type, incertitude-type } ; o.unite, o.moy ('m̄', symbole de la moyenne), o.dec
     ============================================================ */
  // moyenne et écart-type : lus dans le mode statistiques (p.stat) ; incertitude-type de la moyenne : calculée (p.calc)
  function partiesSerie(st, o) {
    const m = () => maCalculatrice(), corr = o.correction ? 'correction' : 'solution', M = o.moy || 'x̄', U = `u(${M})`;
    const p = (x, sol) => Object.assign(x, { signe: false }, { [corr]: sol });
    return [
      p({ type: 'nombre', stat: true, q: 'Tape la série dans ta calculatrice. Quelle est la moyenne ?', label: `${M} =`, valeur: st.moy, unite: o.unite, tol: Math.pow(10, -o.dec) * .51, dec: o.dec + 1, diag: v => diagSerie(st, 'moy', v, m()) },
        `<p>${M} = ${fmt(st.moy, o.dec + 1)} ${o.unite}</p>`),
      p({ type: 'nombre', stat: true, q: `Quel est l'écart-type ${SIG} ? (Garde au moins 3 chiffres significatifs.)`, label: `${SIG} =`, valeur: st.s, unite: o.unite, rel: .015, affiche: INC.cs(st.s, 4), diag: v => diagSerie(st, 's', v, m()) },
        `<p>${SIG} = ${INC.cs(st.s, 4)} ${o.unite}</p>`),
      p({ type: 'nombre', calc: true, q: `Calcule l'incertitude-type de la moyenne, ${U}.`, label: `${U} =`, valeur: st.u, unite: o.unite, tol: Math.pow(10, -INC.decimales(st.u)) * .51 + st.u * .01, affiche: ecrireU(st.u), diag: v => diagSerie(st, 'u', v, m()) },
        demo([`${U} = ${fr(SIG, rac('n'))}`, `= ${fr(INC.cs(st.s, 4), rac(st.n))}`, `= ${INC.cs(st.u, 4)} ${o.unite}`, '> 2 chiffres significatifs :', `${U} = ${ecrireU(st.u)} ${o.unite}`])),
    ];
  }

  Object.assign(INC, { CALCULATRICES: MODELES, SERIE_EX: SERIE, maCalculatrice, choisirCalculatrice, modeEmploi, ecranResultats, diagSerie, ouvrirCalculatrice: ouvrir, fermerCalculatrice: fermer, partiesSerie, touche: T });
})();
