/* ============================================================
   Exercices du module 5 (application « Transformations nucléaires ») : les exercices 1 à 12
   de la feuille, même ordre, même numérotation, guidés question par question avec la
   correction du professeur (toujours disponible).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ; chaque partie suit
   le format de TN.PARTIES (modules/tn.js) avec p.q (question) et p.correction ; les équations se
   complètent avec l'outil TN.partieEquation, les demi-vies se lisent avec TN.partieLecture.
   Figures redessinées : extraits du diagramme (N, Z) des ex. 1, 2 et 12 (couleurs de la feuille),
   courbes des ex. 8 (m = 1,2 × 2^(−t/14) kg) et 12 (A = 8,0 × 10⁶ × 2^(−t/4) Bq).

   Valeurs vérifiées par un script (ln 2 = 0,693). Écarts avec la feuille et la correction :
     ex. 2.1 : la correction écrit β⁻ pour le mercure ; les données de la figure donnent β⁺ (52 %, 73 %, 86,2 %) ;
     ex. 7 : la question demande le nombre de noyaux DÉSINTÉGRÉS : 10²⁰ − 1,15 × 10¹⁹ ≈ 8,85 × 10¹⁹ (la correction
       s'arrête aux noyaux restants) ; sa remarque « ce n'est pas égal à 10²⁰ / 2^3,1 » vient de l'arrondi
       5 000 / 1 602 = 3,12 ≈ 3,1 : N₀ / 2^(t/t½) reste exact pour toute durée (on garde N₀e^(−λt), comme le cours) ;
     ex. 8 : l'énoncé demande 5 ans puis 30 ans, la correction calcule 15 ans : ici 30 ans (0,27 kg, 6,8 × 10²³ noyaux) ;
       M(²⁴¹Pu) = 241 g·mol⁻¹ et N_A (utilisés par la correction) sont ajoutés aux données ;
     ex. 10 : m(1 an) = 0,160 g (la correction : 0,156) ;
     ex. 12.3 : A(16 j) = 8,0 × 10⁶ / 2⁴ = 5,0 × 10⁵ Bq (la correction écrit 1,0 × 10⁶, valeur à 12 jours).
   ============================================================ */
(function () {
  'use strict';
  const TN = window.TN;
  const { o, fmt, sci, fr, dd, ex, demo, nuc, n, equation, T12, partieEquation, partieLecture } = TN;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  const L = h => `<span class="tn-lisible">${h}</span>`;
  const trou = (x, inc) => Object.assign({}, x, { inc });
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const gabarit = (q, morceaux, correction, opts) => Object.assign({ type: 'gabarit', q, morceaux, correction }, opts);
  const equa = (q, g, d, correction) => partieEquation({ g, d }, { q, correction });
  const LN2 = Math.LN2;

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const E6 = { N0: 1e18, th: 30 }; E6.l = LN2 / E6.th; E6.N100 = E6.N0 * Math.exp(-E6.l * 100); E6.N1000 = E6.N0 * Math.exp(-E6.l * 1000);
  const E7 = { N0: 1e20, th: 1602, t: 5000 }; E7.N = E7.N0 * Math.exp(-LN2 * E7.t / E7.th); E7.des = E7.N0 - E7.N;
  const E8 = { m0: 1.2, th: 14, M: 241, NA: 6.02e23 }; E8.f = t => E8.m0 * Math.pow(2, -t / E8.th);
  E8.N0 = E8.m0 * 1e3 / E8.M * E8.NA; E8.N5 = E8.N0 * Math.pow(2, -5 / E8.th); E8.N30 = E8.N0 * Math.pow(2, -30 / E8.th); E8.t10 = E8.th * Math.log(10) / LN2;
  const E9 = { A0: 840, A: 520, th: 5730 }; E9.l = LN2 / E9.th; E9.t = Math.log(E9.A0 / E9.A) / E9.l;
  const E10 = { th: 138, m0: 1.00 }; E10.l = LN2 / E10.th; E10.m = j => E10.m0 * Math.exp(-E10.l * j);
  const E11 = { th: 5.27, A0: 1.0e10 }; E11.l = LN2 / (E11.th * 365.25 * 24 * 3600); E11.N0 = E11.A0 / E11.l;
  const E12 = { A0: 8.0e6, th: 4 }; E12.A = t => E12.A0 * Math.pow(2, -t / E12.th); E12.Acave = 60.0 * 10.5;

  /* ---------- figures ---------- */
  // ex. 1 : couleurs de la feuille (gris : stable ; vert-jaune et turquoise : radioactifs)
  const F1 = { gris: { f: '#c4c4c4', t: '#16181d' }, vert: { f: '#c8d400', t: '#16181d' }, turq: { f: '#2bb3c0', t: '#16181d' } };
  const STABLES1 = { 6: [6, 7], 7: [7, 8], 8: [8, 9, 10], 9: [10], 10: [10, 11] };
  const caseEx1 = (Z, N) => {
    const s = STABLES1[Z] || [];
    if (s.includes(N)) return { col: F1.gris };
    return { col: N < Math.min(...s) ? F1.vert : F1.turq };
  };
  const FIG1 = TN.fig(W => TN.extraitNZ(W, { zs: [6, 7, 8, 9, 10, 11], ns: [5, 6, 7, 8, 9, 10, 11], axes: 'grille', taille: 46, largeur: 420,
    caseDe: (Z, N) => (Z === 11 ? { col: F1.vert } : caseEx1(Z, N)),
    aria: 'Extrait du diagramme (N, Z), lignes Z de 6 à 11, colonnes N de 5 à 11 : cases grises (stables) en diagonale, cases vert-jaune à gauche, turquoise à droite' }));
  // ex. 2 : plomb, thallium, mercure ; flèches depuis le plomb 184
  const D2 = { 82: ['Pb', ['α = 98 %', 'α = 100 %', 'α = 80 %'], 'alpha'], 81: ['Tl', ['β⁺ = 90 %', 'β⁺ = 100 %', 'β⁺ = 100 %'], 'plus'], 80: ['Hg', ['β⁺ = 52 %', 'β⁺ = 73 %', 'β⁺ = 86,2 %'], 'plus'] };
  const FIG2 = TN.fig(W => TN.extraitNZ(W, { zs: [80, 81, 82], ns: [100, 101, 102], axes: 'reperes', taille: 92, largeur: 400,
    caseDe: (Z, N) => ({ haut: `${Z + N}${D2[Z][0]}`, bas: D2[Z][1][N - 100], type: D2[Z][2] }),
    fleches: [{ de: [82, 102], a: [82, 100], coul: '#d22f27' }, { de: [82, 102], a: [80, 100], coul: '#7b3fc4' }, { de: [82, 102], a: [80, 102], coul: '#2952c8' }],
    aria: 'Extrait du diagramme (N, Z) : plomb 182 à 184 en haut (α), thallium 181 à 183 et mercure 180 à 182 en dessous (β plus) ; trois flèches partent du plomb 184 : une rouge vers le plomb 182, une violette vers le mercure 180, une bleue vers le mercure 182' }));
  // ex. 12 : Po, At, Rn, Fr (Z = 84 à 87), N = 134 à 138
  const D12 = {
    84: ['Po', ['α ≈ 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %']],
    85: ['At', ['α = 93,6 %', 'β⁻ = 92 %', 'β⁻ = 100 %', 'β⁻ = 100 %', 'β⁻ ≈ 100 %']],
    86: ['Rn', ['α = 100 %', 'β⁻ = 78 %', 'α = 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %']],
    87: ['Fr', ['α ≈ 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %', 'β⁻ = 100 %']] };
  const FIG12 = TN.fig(W => TN.extraitNZ(W, { zs: [84, 85, 86, 87], ns: [134, 135, 136, 137, 138], axes: 'reperes', taille: 84, largeur: 480,
    caseDe: (Z, N) => { const b = D12[Z][1][N - 134]; return { haut: `${Z + N}${D12[Z][0]}`, bas: b, type: b[0] === 'α' ? 'alpha' : 'moins' }; },
    aria: 'Extrait du diagramme (N, Z) : polonium 218 à 222, astate 219 à 223, radon 220 à 224, francium 221 à 225, avec le type de radioactivité de chacun' }));
  // courbes (outil de lecture : demi-vie)
  const C8 = { f: E8.f, y0: E8.m0, sym: 'm', grilleFine: true, x: { max: 100, pas: 10, fin: 1, titre: 't (en ans)' }, y: { max: 1.2, pas: .2, fin: .05, titre: 'm (en kg)' }, rep: { unite: 'ans', tol: 1 } };
  const C12 = { f: t => E12.A(t) / 1e6, y0: 8, sym: 'A', grilleFine: true, x: { max: 16, pas: 4, fin: .5, titre: 't (en jours)' }, y: { max: 8, pas: 1, fin: .5, titre: 'A (en 10⁶ Bq)' }, rep: { unite: 'jours', tol: .3 } };

  const GROUPES_EX = [
    { id: 'noyaux', titre: 'Diagramme (N, Z) et équations (exercices 1 à 5)' },
    { id: 'loi', titre: 'Loi de décroissance (exercices 6 à 12)' },
  ];

  const EXERCICES = [
    /* ---------- 1 ---------- */
    { id: '1', groupe: 'noyaux', titre: 'Lire le diagramme (N, Z)', desc: 'Noyaux stables, ligne et colonne d\'un noyau',
      contexte: `<p>Voici une partie du diagramme (N, Z).</p>${FIG1}`,
      parties: [
        choix('1. Quels sont les symboles des noyaux stables correspondant aux cases grisées ?', [
          ['ok', '¹²C, ¹³C, ¹⁴N, ¹⁵N, ¹⁶O, ¹⁷O, ¹⁸O, ¹⁹F, ²⁰Ne, ²¹Ne'],
          ['inv', '¹¹C, ¹³C, ¹³N, ¹⁵N, ¹⁵O, ¹⁷O, ¹⁸O, ¹⁹F, ¹⁹Ne, ²¹Ne'],
          ['n', '⁶C, ⁷C, ⁷N, ⁸N, ⁸O, ⁹O, ¹⁰O, ¹⁰F, ¹⁰Ne, ¹¹Ne']], 'ok',
          demo(['> A = Z + N pour chaque case grisée.', 'Z = 6 (C), N = 6 et 7 :', '¹²C, ¹³C', 'Z = 7 (N), N = 7 et 8 :', '¹⁴N, ¹⁵N', 'Z = 8 (O), N = 8, 9, 10 :', '¹⁶O, ¹⁷O, ¹⁸O', 'Z = 9 (F), N = 10 :', '¹⁹F', 'Z = 10 (Ne), N = 10 et 11 :', '²⁰Ne, ²¹Ne']),
          { indices: { inv: 'A = Z + N : additionne le numéro de la ligne et celui de la colonne.', n: 'En haut du symbole, on écrit A = Z + N, pas N.' } }),
        gabarit(`2. Numéros de ligne (Z) et de colonne (N) du noyau ${L(nuc(14, 6, 'C'))} :`, ['ligne', { v: 6, aria: 'Ligne Z' }, ' colonne', { v: 8, aria: 'Colonne N' }],
          '<p>Ligne Z = 6 ;</p><p>colonne N = 14 − 6 = 8.</p>', { diag: v => (v[1] === 14 ? 'La colonne est N = A − Z.' : 'Ligne : Z ; colonne : N = A − Z.') }),
        gabarit(`2. (suite) Et pour ${L(nuc(17, 9, 'F'))} :`, ['ligne', { v: 9, aria: 'Ligne Z' }, ' colonne', { v: 8, aria: 'Colonne N' }],
          '<p>Ligne Z = 9 ;</p><p>colonne N = 17 − 9 = 8.</p>', { diag: v => (v[1] === 17 ? 'La colonne est N = A − Z.' : 'Ligne : Z ; colonne : N = A − Z.') }),
      ] },
    /* ---------- 2 ---------- */
    { id: '2', groupe: 'noyaux', titre: 'Transitions dans le diagramme (N, Z)', desc: 'Type de radioactivité, déplacement du plomb 184',
      contexte: `<p>On donne un extrait du diagramme (N, Z). On représente par des flèches des transitions d'un noyau vers un autre.</p>${FIG2}<p class="ph-donnees">Données : mercure Hg (Z = 80) ; thallium Tl (Z = 81) ; plomb Pb (Z = 82).</p>`,
      parties: [
        choix('1. Type de radioactivité du plomb :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'a', '<p>Plomb : α (98 %, 100 %, 80 %).</p>', { indices: { m: 'Pour β<sup>−</sup>, Z augmente de 1. Dans les trois cases du plomb, on lit α.', p: 'Pour β<sup>+</sup>, Z diminue de 1. Dans les trois cases du plomb, on lit α.' }, melanger: false }),
        choix('1. (suite) Du thallium :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'p', '<p>Thallium : β<sup>+</sup>.</p>', { indices: { a: 'Pour α, Z diminue de 2 et A de 4. Dans les cases du thallium, on lit un autre symbole.', m: 'Attention au signe : dans les cases du thallium, on lit β<sup>+</sup>. Z diminue de 1.' }, melanger: false }),
        choix('1. (suite) Du mercure :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'p', '<p>Mercure : β<sup>+</sup> (52 %, 73 %, 86,2 %).</p>', { indices: { a: 'Pour α, Z diminue de 2 et A de 4. Dans les cases du mercure, on lit un autre symbole.', m: 'Attention au signe : dans les cases du mercure, on lit β<sup>+</sup>. Z diminue de 1.' }, melanger: false }),
        choix('2. Quelle flèche correspond à la désintégration du plomb 184 ?', [['r', 'la rouge (vers ¹⁸²Pb)'], ['v', 'la violette (vers ¹⁸⁰Hg)'], ['b', 'la bleue (vers ¹⁸²Hg)']], 'v',
          demo(['> Le plomb 184 est radioactif α : Z − 2 et N − 2 (A − 4).', 'Flèche violette :', 'Z = 82 − 2 = 80', 'A = 184 − 4 = 180 : ¹⁸⁰Hg', '> rouge : N − 2 seulement ; bleue : Z − 2 seulement : impossibles.']),
          { melanger: false, indices: { r: 'Vers ¹⁸²Pb : Z ne change pas, seuls 2 neutrons partent. Une particule α emporte 2 protons et 2 neutrons.', b: 'Vers ¹⁸²Hg : 2 protons partent mais N ne change pas. Une particule α emporte aussi 2 neutrons.' } }),
      ] },
    /* ---------- 3 ---------- */
    { id: '3', groupe: 'noyaux', titre: 'Lois de conservation', desc: 'Compléter quatre équations, nommer la particule',
      contexte: '<p>On établit l\'équation d\'une réaction nucléaire à l\'aide de lois de conservation.</p>',
      parties: [
        choix('1. Quelles lois de conservation applique-t-on ?', [['ok', 'conservation du nombre de nucléons A et de la charge Z'], ['m', 'conservation de la masse et du nombre de neutrons'], ['e', 'conservation des éléments chimiques']], 'ok',
          '<p>Conservation du nombre de nucléons (somme des A) et de la charge électrique (somme des Z).</p>', { indices: { m: 'Le nombre de neutrons change (β⁻, β⁺).', e: 'Les éléments changent : c\'est une réaction nucléaire.' } }),
        equa('2. a. Complète A et Z, puis nomme la particule émise.', [n(189, 82)], [n(189, 81, 'Tl'), trou(n(0, 1, 'e'), 'AZs')], '<p>A = 189 − 189 = 0 ;</p><p>Z = 82 − 81 = 1 : un positon.</p>'),
        equa('2. b. Complète A et Z.', [n(210, 90)], [trou(n(206, 88, 'Ra'), 'AZ'), n(4, 2, 'He')], '<p>A = 210 − 4 = 206 ;</p><p>Z = 90 − 2 = 88 ; particule émise : noyau d\'hélium (α).</p>'),
        equa('2. c. Complète A et Z, puis nomme la particule émise.', [n(13, 5)], [n(13, 6), trou(n(0, -1, 'e'), 'AZs')], '<p>A = 13 − 13 = 0 ;</p><p>Z = 5 − 6 = −1 : un électron.</p>'),
        equa('2. d. Complète A et Z du carbone.', [trou(n(11, 6, 'C'), 'AZ')], [n(11, 5), n(0, 1, 'e')], '<p>A = 11 + 0 = 11 ;</p><p>Z = 5 + 1 = 6 ; particule émise : un positon.</p>'),
      ] },
    /* ---------- 4 ---------- */
    { id: '4', groupe: 'noyaux', titre: 'Le phosphore 32', desc: 'Équation de désintégration, type de radioactivité',
      contexte: '<p>Le phosphore 32 est radioactif et sa désintégration produit un noyau de soufre 32.</p><p class="ph-donnees">Données : phosphore P (Z = 15) ; soufre S (Z = 16).</p>',
      parties: [
        equa('1. Établis l\'équation : trouve A et Z de la particule émise, puis la particule.', [n(32, 15)], [n(32, 16), trou(n(0, -1, 'e'), 'AZs')], '<p>A = 32 − 32 = 0 ;</p><p>Z = 15 − 16 = −1 : un électron.</p>'),
        choix('2. Type de radioactivité :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'm', '<p>Émission d\'un électron : β<sup>−</sup>.</p>', { indices: { a: 'Pour α, A diminue de 4. Ici, A ne change pas : la particule émise est un électron.', p: 'Pour β<sup>+</sup>, un positon est émis et Z diminue de 1. Ici, c\'est un électron et Z augmente de 1.' }, melanger: false }),
      ] },
    /* ---------- 5 ---------- */
    { id: '5', groupe: 'noyaux', titre: 'Étiquettes de désintégrations', desc: 'Type de radioactivité d\'après A et Z',
      contexte: '<p>Pour chacune des désintégrations suivantes, précise le type de radioactivité correspondant.</p><p class="ph-calc">²¹⁸Po → ²¹⁴Pb &nbsp; ¹²³I → ¹²³Te &nbsp; ⁴⁰K → ⁴⁰Ca</p><p class="ph-donnees">Données : potassium K (Z = 19) ; calcium Ca (Z = 20) ; tellure Te (Z = 52) ; iode I (Z = 53) ; plomb Pb (Z = 82) ; polonium Po (Z = 84).</p>',
      parties: [
        choix('²¹⁸Po → ²¹⁴Pb :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'a', '<p>A − 4 et Z : 84 → 82, Z − 2 : perte de 2 protons et 2 neutrons, radioactivité α.</p>', { indices: { m: 'Pour β<sup>−</sup>, Z augmente de 1 et A ne change pas. Ici, A passe de 218 à 214.', p: 'Pour β<sup>+</sup>, Z diminue de 1 et A ne change pas. Ici, A passe de 218 à 214.' }, melanger: false }),
        choix('¹²³I → ¹²³Te :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'p', '<p>A inchangé, Z : 53 → 52 : perte d\'un proton, émission d\'un positon ⁰₁e : β<sup>+</sup>.</p>', { indices: { a: 'Pour α, A diminue de 4 et Z de 2. Ici, A ne change pas.', m: 'Pour β<sup>−</sup>, Z augmente de 1. Ici, Z passe de 53 à 52.' }, melanger: false }),
        choix('⁴⁰K → ⁴⁰Ca :', [['a', 'α'], ['m', 'β<sup>−</sup>'], ['p', 'β<sup>+</sup>']], 'm', '<p>A inchangé, Z : 19 → 20 : gain d\'un proton, émission d\'un électron ⁰₋₁e : β<sup>−</sup>.</p>', { indices: { a: 'Pour α, A diminue de 4 et Z de 2. Ici, A ne change pas.', p: 'Pour β<sup>+</sup>, Z diminue de 1. Ici, Z passe de 19 à 20.' }, melanger: false }),
      ] },
    /* ---------- 6 ---------- */
    { id: '6', groupe: 'loi', titre: 'Champignons de Fukushima', desc: 'Constante radioactive, noyaux restants',
      contexte: '<p>Un échantillon de champignons, récoltés autour de la centrale de Fukushima, contient 10<sup>18</sup> noyaux de césium 137. Le temps de demi-vie du césium 137 est de 30 ans.</p>',
      parties: [
        scient('1. Calcule la constante radioactive λ du césium 137 (en an<sup>−1</sup>).', 'λ =', E6.l, 'an<sup>−1</sup>',
          demo([`N(${T12}) = N<sub>0</sub>/2 = N<sub>0</sub> e<sup>−λ${T12}</sup>`, `⟺ −λ ${T12} = ln(1/2)`, `⟺ λ = ${fr('ln 2', T12)} = ${fr('ln 2', '30')}`, '≈ 2,3 × 10<sup>−2</sup> an<sup>−1</sup>', '> pas la peine de passer en s (voir question 2).'])),
        scient('2. Nombre de noyaux restants au bout de 100 ans :', 'N =', E6.N100, 'noyaux', demo([`N = N<sub>0</sub> ${ex('−λt')}`, '= 10<sup>18</sup> × e<sup>−2,3 × 10<sup>−2</sup> × 100</sup>', '≈ 9,9 × 10<sup>16</sup> noyaux'])),
        scient('2. (suite) Au bout de 1 000 ans :', 'N =', E6.N1000, 'noyaux', demo(['N = 10<sup>18</sup> × e<sup>−(ln 2 / 30) × 1 000</sup>', '≈ 9,2 × 10<sup>7</sup> noyaux']),
          { diag: v => (TN.proche(v, 1e18 * Math.exp(-.023 * 1000), .03) ? 'Avec λ arrondi à 2,3 × 10<sup>−2</sup>, l\'erreur est multipliée par 1 000 : garde λ = ln 2 / 30 en mémoire.' : 'N = N<sub>0</sub>e<sup>−λt</sup>.') }),
      ] },
    /* ---------- 7 ---------- */
    { id: '7', groupe: 'loi', titre: 'Le radium 226', desc: 'Noyaux désintégrés en 5 000 ans',
      contexte: '<p>Le radium a été découvert en 1898 par Marie et Pierre Curie. Un de ses isotopes, le radium 226, présent en faible quantité dans le minerai d\'uranium, a une demi-vie de 1 602 ans.</p><p>Un échantillon comporte 10<sup>20</sup> noyaux de radium 226. Estime le nombre de noyaux qui se seront désintégrés au bout de 5 000 ans.</p>',
      parties: [
        nombre('Grossièrement : combien de demi-vies y a-t-il en 5 000 ans ?', 'n ≈', 5000 / 1602, '', '<p>5 000 / 1 602 ≈ 3,1 : un peu plus de 3 demi-vies ; il restera un peu moins de 10<sup>20</sup> / 2<sup>3</sup> = 1,3 × 10<sup>19</sup> noyaux.</p>', { rel: .02 }),
        scient('Précisément : nombre de noyaux restants au bout de 5 000 ans.', 'N =', E7.N, 'noyaux', demo([`N = N<sub>0</sub> ${ex('−λt')}, avec λ = ln 2 / ${T12}`, `= 10<sup>20</sup> × e<sup>−(ln 2 × 5 000) / 1 602</sup>`, '≈ 1,15 × 10<sup>19</sup> noyaux', '> ce n\'est pas une proportionnalité.']), { cs: 3 }),
        scient('Nombre de noyaux désintégrés :', 'N<sub>dés</sub> =', E7.des, 'noyaux', demo(['N<sub>dés</sub> = N<sub>0</sub> − N', '= 10<sup>20</sup> − 1,15 × 10<sup>19</sup>', '≈ 8,9 × 10<sup>19</sup> noyaux']),
          { diag: v => (TN.proche(v, E7.N, .05) ? 'Ça, ce sont les noyaux restants : la question porte sur les noyaux désintégrés.' : 'N<sub>dés</sub> = N<sub>0</sub> − N.') }),
      ] },
    /* ---------- 8 ---------- */
    { id: '8', groupe: 'loi', titre: 'Le plutonium 241', desc: 'Demi-vie lue, nombre de noyaux, 10 % restants',
      contexte: `<p>On donne la courbe de décroissance radioactive d'un isotope du plutonium, le plutonium 241 (masse en kg).</p><p class="ph-donnees">Données : M(<sup>241</sup>Pu) = 241 g·mol<sup>−1</sup> ; N<sub>A</sub> = 6,02 × 10<sup>23</sup> mol<sup>−1</sup>.</p>`,
      parties: [
        Object.assign(partieLecture(C8, {}), { q: '1. Détermine la demi-vie de cet isotope.', correction: '<p>m<sub>0</sub> = 1,2 kg ; m<sub>0</sub>/2 = 0,6 kg ;</p><p>on lit t<sub>1/2</sub> = 14 ans.</p>' }),
        scient('2. Calcule le nombre initial de noyaux de plutonium 241.', 'N<sub>0</sub> =', E8.N0, 'noyaux', demo(['n = m / M', '= 1,2 × 10<sup>3</sup> / 241 mol', 'N<sub>0</sub> = n × N<sub>A</sub>', '= (1,2 × 10<sup>3</sup> / 241) × 6,02 × 10<sup>23</sup>', '≈ 3,0 × 10<sup>24</sup> noyaux']),
          { diag: v => (TN.proche(v, 1.2 / 241 * 6.02e23, .03) ? 'La masse doit être en grammes : 1,2 kg = 1,2 × 10<sup>3</sup> g.' : 'N<sub>0</sub> = (m / M) × N<sub>A</sub>.') }),
        scient('3. Nombre de noyaux restants au bout de 5 ans :', 'N =', E8.N5, 'noyaux', demo(['> Graphiquement, il reste environ 0,93 kg.', 'N = m × N<sub>A</sub> / M', '= (0,93 × 10<sup>3</sup> / 241) × 6,02 × 10<sup>23</sup>', '≈ 2,3 × 10<sup>24</sup> noyaux']), { rel: .04 }),
        scient('3. (suite) Au bout de 30 ans :', 'N =', E8.N30, 'noyaux', demo(['> Graphiquement, il reste environ 0,27 kg.', 'N = m × N<sub>A</sub> / M', '= (0,27 × 10<sup>3</sup> / 241) × 6,02 × 10<sup>23</sup>', '≈ 6,8 × 10<sup>23</sup> noyaux']), { rel: .06 }),
        nombre('4. Avec la loi de décroissance, au bout de combien de temps restera-t-il 10 % des noyaux ?', 't<sub>10 %</sub> =', E8.t10, 'ans',
          demo([`N(t<sub>10 %</sub>) = ${fr('N<sub>0</sub>', '10')} = N<sub>0</sub> e<sup>−(ln 2 / ${T12}) t<sub>10 %</sub></sup>`, `⟺ ln(${fr('1', '10')}) = −${fr('ln 2 × t<sub>10 %</sub>', T12)}`, `⟺ t<sub>10 %</sub> = ${fr('ln 10 × ' + T12, 'ln 2')} = ${fr('ln 10 × 14', 'ln 2')}`, '≈ 46,5 ans', '> graphiquement, à 46,5 ans, m ≈ 0,12 kg = 10 % de 1,2 kg.']),
          { diag: v => (TN.proche(v, 14 * 10 / 2, .03) ? 'Ce n\'est pas une proportionnalité : passe par ln.' : 'N<sub>0</sub>/10 = N<sub>0</sub>e<sup>−λt</sup>, puis ln.') }),
      ] },
    /* ---------- 9 ---------- */
    { id: '9', groupe: 'loi', titre: 'Le bois de la tombe égyptienne', desc: 'Datation au carbone 14',
      contexte: '<p>L\'activité d\'un morceau de bois fraîchement coupé est égale à 840 Bq. Un morceau de bois de même nature et de même masse retrouvé dans une tombe égyptienne a une activité de 520 Bq.</p><p class="ph-donnees">Donnée : temps de demi-vie du carbone 14 : 5 730 ans.</p>',
      parties: [
        choix('1. Relation entre A<sub>0</sub> (bois actuel), A(t) (bois mort ancien), λ et t :', [['ok', `A(t) = A<sub>0</sub> ${ex('−λt')}`], ['p', `A(t) = A<sub>0</sub> ${ex('λt')}`], ['i', `A<sub>0</sub> = A(t) ${ex('−λt')}`]], 'ok',
          `<p>A(t) = A<sub>0</sub> ${ex('−λt')}, avec λ = ln 2 / ${T12}.</p>`, { indices: { p: 'L\'activité diminue : l\'exposant est négatif.', i: 'C\'est A(t), plus petite, qui vaut A<sub>0</sub> multipliée par e<sup>−λt</sup> < 1.' } }),
        nombre('2. Calcule l\'âge du morceau de bois.', 't =', E9.t, 'ans', demo(['λ = ln 2 / 5 730 ≈ 1,21 × 10<sup>−4</sup> an<sup>−1</sup>', `t = ${fr('1', 'λ')} ln(${fr('A<sub>0</sub>', 'A(t)')})`, `= ${fr('1', '1,21 × 10<sup>−4</sup>')} × ln(${fr('840', '520')})`, '≈ 3,96 × 10<sup>3</sup> ans'])),
      ] },
    /* ---------- 10 ---------- */
    { id: '10', groupe: 'loi', titre: 'Le polonium 210', desc: 'λ, loi de décroissance, masse restante',
      contexte: '<p>Le polonium a été découvert en 1898 par Pierre et Marie Curie. Son nom a été donné en l\'honneur du pays d\'origine de Marie Curie, la Pologne. Le temps de demi-vie du polonium 210 est de 138 jours.</p>',
      parties: [
        scient('1. Calcule sa constante radioactive λ (en jour<sup>−1</sup>).', 'λ =', E10.l, 'jour<sup>−1</sup>', demo(['λ = ln 2 / t<sub>1/2</sub> = ln 2 / 138', '≈ 5,02 × 10<sup>−3</sup> jour<sup>−1</sup>']), { cs: 3 }),
        choix('2. Loi de décroissance des noyaux radioactifs :', [['ok', `N(t) = N<sub>0</sub> ${ex('−λt')}`], ['l', 'N(t) = N<sub>0</sub> − λ t'], ['d', 'N(t) = N<sub>0</sub> / (λ t)']], 'ok',
          '<p>N(t) = N<sub>0</sub> e<sup>−λt</sup> : N(t) nombre de noyaux radioactifs à la date t ; N<sub>0</sub> nombre initial ; λ constante radioactive (jour<sup>−1</sup>) ; t en jours.</p>', { indices: { l: 'La décroissance n\'est pas linéaire.', d: 'À t = 0, cette expression n\'a pas de sens.' } }),
        choix('3. Pourquoi peut-on écrire m(t) = m<sub>0</sub> e<sup>−λt</sup> ?', [['ok', 'm = N × M / N<sub>A</sub> : la masse est proportionnelle au nombre de noyaux'], ['c', 'la masse d\'un noyau diminue avec le temps'], ['t', 'la masse se conserve']], 'ok',
          demo(['m(t) = N(t) × M / N<sub>A</sub>', `= N<sub>0</sub> ${ex('−λt')} × M / N<sub>A</sub>`, `= m<sub>0</sub> ${ex('−λt')}`]), { indices: { c: 'Ce sont les noyaux de polonium qui disparaissent ; chacun garde sa masse.', t: 'La masse de polonium diminue, puisque des noyaux se désintègrent.' } }),
        nombre('4. À partir de 1,00 g de polonium 210, masse restante au bout de 1 jour :', 'm =', E10.m(1), 'g', demo([`m = m<sub>0</sub> ${ex('−λt')}`, '= 1,00 × e<sup>−5,02 × 10<sup>−3</sup> × 1</sup>', '≈ 0,995 g']), { rel: .002 }),
        nombre('4. (suite) Au bout de 1 an :', 'm =', E10.m(365.25), 'g', demo(['t = 365 jours', 'm = 1,00 × e<sup>−5,02 × 10<sup>−3</sup> × 365</sup>', '≈ 0,160 g']), { rel: .02, diag: v => (TN.proche(v, Math.exp(-E10.l), .01) ? 'λ est en jour<sup>−1</sup> : t doit être en jours (1 an = 365 jours).' : 'm = m<sub>0</sub>e<sup>−λt</sup>, t en jours.') }),
        scient('4. (suite) Au bout de 10 ans :', 'm =', E10.m(3652.5), 'g', demo(['t = 3 650 jours', 'm = 1,00 × e<sup>−5,02 × 10<sup>−3</sup> × 3 650</sup>', '≈ 1,1 × 10<sup>−8</sup> g']), { rel: .05 }),
        choix('4. (suite) Et au bout de 100 ans, puis de 1 000 ans ?', [['ok', 'pratiquement 0 g (≈ 2 × 10<sup>−80</sup> g à 100 ans)'], ['d', '0,1 g, puis 0,01 g'], ['m', 'toujours environ 1 g']], 'ok',
          '<p>m(100 ans) ≈ 2 × 10<sup>−80</sup> g : il ne reste plus aucun noyau (un seul noyau pèse 3,5 × 10<sup>−22</sup> g) ; à 1 000 ans, m = 0.</p>', { indices: { d: 'Ce n\'est pas une proportionnalité : en 10 ans, il ne reste déjà que 10<sup>−8</sup> g.', m: 'En 10 ans, il ne reste déjà que 10<sup>−8</sup> g.' } }),
      ] },
    /* ---------- 11 ---------- */
    { id: '11', groupe: 'loi', titre: 'Le cobalt 60', desc: 'λ en s⁻¹, N₀ à partir de l\'activité, résolution',
      contexte: '<p>Le cobalt 60 présent dans les déchets radioactifs des réacteurs nucléaires est également produit sur place à l\'hôpital pour une radiothérapie gamma. La demi-vie du cobalt 60 est 5,27 ans.</p>',
      parties: [
        scient('1. Calcule la constante radioactive en s<sup>−1</sup>.', 'λ =', E11.l, 's<sup>−1</sup>', demo(['λ = ln 2 / t<sub>1/2</sub>', '= ln 2 / (5,27 × 365 × 24 × 3 600)', '≈ 4,17 × 10<sup>−9</sup> s<sup>−1</sup>']), { cs: 3,
          diag: v => (TN.proche(v, LN2 / 5.27, .03) ? 'Ça, c\'est λ en an<sup>−1</sup> : convertis t<sub>1/2</sub> en secondes.' : 'λ = ln 2 / t<sub>1/2</sub>, avec t<sub>1/2</sub> en s.') }),
        scient(`2. ${dd('N(t)')} = −λ × N(t). Calcule N<sub>0</sub>, sachant qu'à t = 0 il se produit 1,0 × 10<sup>10</sup> désintégrations par seconde.`, 'N<sub>0</sub> =', E11.N0, 'noyaux',
          demo([`À t = 0 : 1,0 × 10<sup>10</sup> = |${dd('N')}(0)| = λ N<sub>0</sub>`, 'N<sub>0</sub> = 1,0 × 10<sup>10</sup> / 4,17 × 10<sup>−9</sup>', '≈ 2,4 × 10<sup>18</sup> noyaux'])),
        choix('3. Résous l\'équation différentielle de la question 2.', [['ok', `N(t) = N<sub>0</sub> ${ex('−λt')}`], ['p', `N(t) = N<sub>0</sub> ${ex('λt')}`], ['k', `N(t) = ${ex('−λt')}`]], 'ok',
          demo([`> Les solutions de ${dd('N')} + λ N = 0 s’écrivent :`, `N(t) = K ${ex('−λt')} (K constante)`, `N(0) = N<sub>0</sub> = K e<sup>0</sup> = K`, `⟹ N(t) = N<sub>0</sub> ${ex('−λt')}`]),
          { indices: { p: `Sa dérivée vaut +λN, pas −λN.`, k: 'Elle vérifie l\'équation, mais vaut 1 à t = 0, pas N<sub>0</sub>.' } }),
      ] },
    /* ---------- 12 ---------- */
    { id: '12', groupe: 'loi', titre: 'Le radon 222', desc: 'Équations, demi-vie lue, activité, ventilation',
      contexte: `<p>Le radon 222 est un noyau radioactif de type alpha qui représente plus de 30 % de la radioactivité ambiante à laquelle nous sommes exposés en France. C'est un gaz qui se forme en permanence dans les roches suite à la désintégration par étapes de l'uranium 238.</p>
        <p>Il est préconisé, pour limiter cette exposition, d'avoir une bonne ventilation dans les constructions. La norme dans l'Union européenne prévoit de ne pas dépasser une activité volumique moyenne égale à 400 becquerels par mètre cube. Extrait du diagramme (N, Z) :</p>${FIG12}${TN.legendeNZ()}`,
      parties: [
        equa('1. Équation de la désintégration du radon 222 (radioactivité α, d\'après le diagramme) :', [n(222, 86)], [trou(n(218, 84), 'AZs'), n(4, 2, 'He')], '<p>A = 222 − 4 = 218 ;</p><p>Z = 86 − 2 = 84 : polonium.</p>'),
        equa('1. (suite) Radon 223 (radioactivité β<sup>−</sup>) :', [n(223, 86)], [trou(n(223, 87), 'AZs'), n(0, -1, 'e')], '<p>A = 223 ;</p><p>Z = 86 + 1 = 87 : francium.</p>'),
        Object.assign(partieLecture(C12, {}), { q: '2. Détermine la demi-vie du radon 222 à partir de la courbe de l\'activité d\'un échantillon.', correction: '<p>A<sub>0</sub>/2 = 4,0 × 10<sup>6</sup> Bq ;</p><p>on lit t<sub>1/2</sub> = 4,0 jours.</p>' }),
        scient('3. Tableau : A à t = 4,0 jours (A<sub>0</sub> = 8,0 × 10<sup>6</sup> Bq) :', 'A =', E12.A(4), 'Bq', '<p>Tous les 4 jours, l\'activité est divisée par 2 : 4,0 × 10<sup>6</sup> Bq.</p>', { calc: false }),
        scient('3. (suite) À t = 8,0 jours :', 'A =', E12.A(8), 'Bq', '<p>8,0 × 10<sup>6</sup> / 2<sup>2</sup> = 2,0 × 10<sup>6</sup> Bq.</p>', { calc: false }),
        scient('3. (suite) À t = 16,0 jours :', 'A =', E12.A(16), 'Bq', '<p>16 jours = 4 demi-vies : 8,0 × 10<sup>6</sup> / 2<sup>4</sup> = 5,0 × 10<sup>5</sup> Bq.</p>',
          { calc: false, diag: v => (TN.proche(v, 1e6, .03) ? 'C\'est la valeur à 12 jours (3 demi-vies) : 16 jours font 4 demi-vies.' : '16 jours = 4 demi-vies : on divise par 2<sup>4</sup>.') }),
        choix('4. Pourquoi l\'activité du radon dans l\'air reste-t-elle constante au cours du temps ?', [['ok', 'il est formé en permanence (désintégrations de l\'uranium 238) aussi vite qu\'il disparaît'], ['s', 'le radon 222 est stable'], ['l', 'sa demi-vie est très longue']], 'ok',
          '<p>Il est formé, à partir d\'autres désintégrations, à la même vitesse qu\'il disparaît.</p>', { indices: { s: 'Le radon 222 est radioactif α.', l: 'Sa demi-vie n\'est que de 4 jours.' } }),
        nombre('5. Lors du contrôle d\'une cave, n = 10,5 et A = 60,0 × n. Calcule l\'activité volumique du radon.', 'A =', E12.Acave, 'Bq·m<sup>−3</sup>', '<p>A = 60,0 × 10,5 = 630 Bq·m<sup>−3</sup>.</p>', { rel: .01 }),
        choix('5. (suite) Faut-il prendre des mesures ?', [['ok', 'oui : 630 > 400 Bq·m<sup>−3</sup>, il faut renouveler régulièrement l\'air (ventilation)'], ['non', 'non : l\'activité est inférieure à la norme'], ['pb', 'oui : il faut chauffer la cave pour accélérer la décroissance']], 'ok',
          '<p>630 Bq·m<sup>−3</sup> > 400 Bq·m<sup>−3</sup> : il faut améliorer la qualité de l\'air, notamment en le renouvelant régulièrement par un système de ventilation.</p>',
          { indices: { non: 'Compare 630 à 400.', pb: 'La désintégration est spontanée : la température ne la modifie pas.' } }),
      ] },
  ];

  Object.assign(TN, { EXERCICES, GROUPES_EX, VALEURS_EX: { E6, E7, E8, E9, E10, E11, E12 } });
})();
