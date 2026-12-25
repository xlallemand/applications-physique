/* ============================================================
   Exercices du module 4 (application « Lunette astronomique ») : les exercices 1 à 11
   de la feuille du chapitre 19, même ordre, même numérotation, guidés à partir des corrections.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] } ;
   chaque partie suit le format des parties de LA.question (modules/la.js), avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions « justifier »,
   « définir », « exprimer » deviennent des choix entre plusieurs réponses ; les constructions
   se font sur la figure (outil OPT, LA.construction de modules/construction.js, parties « perso ») :
   la figure se monte avec la première partie de la construction.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 11 : la feuille donne f′₂ = 20,0 cm pour l'oculaire ; la correction (et la lunette 70/800
       du document B) utilise f′₂ = 20,0 mm : c'est cette valeur qui est écrite dans l'énoncé ;
     ex. 9 : la correction donne D(Terre-Lune) = 433 × 10³ km : avec deux chiffres significatifs
       (θ = 8,0 × 10⁻³ rad), D ≈ 4,3 × 10⁵ km ;
     ex. 3 : dans la figure c, la feuille nomme F₂ le foyer image de la deuxième lentille (c'est
       l'erreur que relève la correction) : la figure la reproduit.
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, V = OPT.V;
  const { o, fmt, cs, sci, fr, demo } = LA;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const grille = (q, lignes, options, correction) => ({ type: 'grille', q, lignes, options: options.map(x => o(x[0], x[1])), correction });
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const donnees = l => `<div class="la-donnees"><p><b>Données :</b></p><ul class="er-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const s1 = '<sub>1</sub>', s2 = '<sub>2</sub>';

  // parties d'une construction sur la figure ; la figure se monte avec la première partie
  // o.apres(F) : tracés ajoutés à l'énoncé (objet, image intermédiaire donnée) ; o.q[n] : texte placé avant la partie n
  function construire(sit, opts) {
    opts = opts || {};
    const c = LA.construction(sit, { pas: opts.pas || 26 });
    const ps = c.parties.map(p => Object.assign({}, p));
    ps[0].figure = z => { const F = c.monter(z); if (opts.apres) opts.apres(F); };
    Object.keys(opts.q || {}).forEach(n => { ps[n].q = opts.q[n] + '<br>' + ps[n].q; });
    return ps;
  }

  const GROUPES_EX = [
    { id: 'lentille', titre: 'Une lentille : foyers et infini' },
    { id: 'afocale', titre: 'La lunette afocale' },
    { id: 'ciel', titre: 'Observer le ciel' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 5 : système afocal, f′ = 5 cm, objet AB = 2 cm placé 5 cm avant L₁
  const E5 = { f: 5, AB: 2, OA: -5 };
  E5.d = 2 * E5.f; E5.inv1 = 1 / E5.f + 1 / E5.OA; E5.O2A2 = E5.f; E5.A2B2 = -E5.AB; E5.L = E5.f + E5.d + E5.f;
  // ex. 7 : focales 5,0 cm et 50,0 cm, échelle 1 cm sur le schéma pour 5 cm
  const E7 = { f1: 50.0, f2: 5.0, ech: 5 };
  E7.f1s = E7.f1 / E7.ech; E7.f2s = E7.f2 / E7.ech; E7.d = E7.f1s + E7.f2s;
  // ex. 8 : Albireo, 34″ ; lunette 700 mm, oculaires 10 et 25 mm ; ε = 3 × 10⁻⁴ rad
  const E8 = { sec: 34, f1: 700, oc: [10, 25], eps: 3e-4 };
  E8.deg = E8.sec / 3600; E8.th = E8.deg * Math.PI / 180; E8.G = E8.f1 / Math.min.apply(null, E8.oc); E8.Gmin = E8.f1 / Math.max.apply(null, E8.oc); E8.thp = E8.G * E8.th;
  // ex. 9 : maquette, 1 carreau = 5 cm (horizontal), 2 mm (vertical)
  const E9 = { f1: 50, f2: 12.5, A1B1: 4, D: 3.47e3 };
  E9.th = (E9.A1B1 / 10) / E9.f1; E9.DTL = E9.D / E9.th; E9.G = E9.f1 / E9.f2; E9.thp = E9.G * E9.th;
  // ex. 10 : diamètres 120 mm et 100 mm
  const E10 = { d1: 120, d2: 100 };
  E10.r = Math.pow(E10.d1 / E10.d2, 2); E10.pct = (E10.r - 1) * 100;
  // ex. 11 : lunette 70/800, oculaire f′₂ = 20,0 mm
  const E11 = { D: 70, f1: 800, f2: 20.0, pupille: 7 };
  E11.O2O1 = -(E11.f1 + E11.f2); E11.O2C = 1 / (1 / E11.f2 + 1 / E11.O2O1); E11.g = E11.O2C / E11.O2O1; E11.Dp = Math.abs(E11.g) * E11.D;

  /* ---------- figures des choix ---------- */
  // ex. 1 : faisceau qui arrive sur la lentille (a : rayons qui se rapprochent, b : parallèles, c : issus d'un point proche)
  function figEx1(type) {
    const R = {
      a: [[[-6, 2.9], [0, 2.1]], [[-6, -2.9], [0, -2.1]]],
      b: [[[-6, 2.9], [0, 2]], [[-6, -1.1], [0, -2]]],
      c: [[[-5.4, 2.8], [0, 2]], [[-5.4, 2.8], [0, -2.1]]],
    }[type];
    return LA.dessin({ lentilles: [{ x: 0, f: 3, h: 2.6, nom: '1' }], xmin: -6.5, xmax: 4.5, ymax: 3.8, pas: 20, largeurMax: 300,
      aria: `Figure ${type} : rayons qui arrivent sur la lentille` }, F => {
      R.forEach(([a, b]) => F.rayon('rayons', a, b));
      if (type === 'c') F.point('textes', R[0][0], 'B ∞', { dx: 0.2, dy: 0.45 });
      else R.forEach(([a]) => F.texte('textes', [a[0] + 1, a[1] + (a[1] > 0 ? 0.3 : -0.6)], 'B ∞', { cls: 'la-opt-inf' }));
    });
  }
  // ex. 3 : deux lentilles, foyers nommés à la main (la figure c reproduit l'erreur de nom de la feuille)
  function figEx3(type) {
    const P = {
      a: { x2: 8, et: ['Objectif', 'Oculaire'], foyers: [[-6, 'F' + s1], [6, 'F′' + s1 + ' et F' + s2, true], [10, 'F′' + s2]] },
      b: { x2: 7, et: ['Objectif', 'Oculaire'], foyers: [[-6, 'F' + s1], [5, 'F' + s2], [6, 'F′' + s1], [9, 'F′' + s2]] },
      c: { x2: 8, et: ['Oculaire', 'Objectif'], foyers: [[-6, 'F' + s1], [6, 'F′' + s1 + ' et F' + s2, true], [10, 'F' + s2]] },
    }[type];
    return LA.dessin({ lentilles: [{ x: 0, f: 6, h: 2.2, nom: '1', etiquette: P.et[0], foyers: false }, { x: P.x2, f: 2, h: 1.6, nom: '2', etiquette: P.et[1], foyers: false }],
      xmin: -7.5, xmax: 11.5, ymax: 3.2, ymin: -3, pas: 24, sens: 'bas', largeurMax: 460, aria: `Figure ${type} : objectif, oculaire et leurs foyers` }, F => {
      P.foyers.forEach(([x, nom, deux]) => {
        F.S.ligne('deco', F.c([x, -0.2]), F.c([x, 0.2]), 'opt-foyer');
        if (deux) F.texte('deco', [x - 0.15, 0.45], nom, { cls: 'opt-nom-pt', ancre: 'end' });
        else F.texte('deco', [x, -0.65], nom, { cls: 'opt-nom-pt' });
      });
    });
  }
  const lettre = (l, h) => `<span class="la-lettre">${l}</span>${h}`;

  /* ---------- situations des constructions ---------- */
  // ex. 1 : faisceau incliné sur la lentille L (f′ = 4 carreaux)
  const sit1 = () => LA.situation('incline', { nom: '1', f: 4, x: -1, yp: -1, ys: [2, -2], nomImage: 'B' + s1, cadre: { xmin: -8, xmax: 8, ymax: 3.6 } });
  // ex. 2 : point B₁ du plan focal objet de L₂
  const sit2 = () => LA.situation('plan', { nom: '2', f: 3, x: 0, hb: -1.5, ys: [1.5, -2.5], nomSource: 'B' + s1, nomInfini: 'B′', cadre: { xmin: -6, xmax: 7, ymax: 3.6 } });
  // ex. 4 : lunette afocale (f′₁ = 6, f′₂ = 2 carreaux)
  const sit4 = () => LA.situation('lunette', { f: 6, f2: 2, yB1: -1, ys: [2, -2.5], cadre: { xmin: -3, xmax: 13, ymax: 4 } });
  // ex. 5 : objet AB au foyer objet de L₁, système afocal (1 carreau = 1 cm)
  function sit5() {
    return {
      type: 'afocal', resoudre: [0, 1],
      L: [{ x: 0, f: E5.f, h: 3.5, nom: '1', etiquette: 'L' + s1 }, { x: E5.d, f: E5.f, h: 4.3, nom: '2', etiquette: 'L' + s2 }],
      src: { type: 'point', B: [E5.OA, E5.AB], ys: [3, 1] },
      cadre: { xmin: -7, xmax: 17, ymax: 5 },
      nomImage: ['B' + s1, 'B' + s2], nomSource: 'B', nomInfini: 'B' + s1,
    };
  }
  // ex. 7 : 1 carreau = 1 cm sur le schéma (5 cm en réalité)
  const sit7 = () => LA.situation('lunette', { f: E7.f1s, f2: E7.f2s, yB1: -1, ys: [3, -2], h1: 3.5, nomSource: 'B', cadre: { xmin: -2.5, xmax: 14, ymax: 4.5 } });
  // ex. 9 : 1 carreau = 5 cm horizontalement, 2 mm verticalement : f′₁ = 10, f′₂ = 2,5 carreaux, A₁B₁ = 2 carreaux
  function sit9() {
    const s = LA.situation('lunette', { f: E9.f1 / 5, f2: E9.f2 / 5, yB1: -E9.A1B1 / 2, ys: [2, -2], cadre: { xmin: -2.5, xmax: 17.5, ymax: 4.5 } });
    s.L[0].etiquette = 'L' + s1; s.L[1].etiquette = 'L' + s2;
    return s;
  }
  // ex. 11 : lunette schématisée sans souci d'échelle
  const sit11 = () => LA.situation('lunette', Object.assign({}, LA.LUN, { cadre: { xmin: -3, xmax: 15, ymax: 4 } }));

  /* ============================================================
     LES EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- 1 ---------- */
    { id: '1', groupe: 'lentille', titre: 'Faisceau issu d\'un point à l\'infini', desc: 'Choisir la bonne schématisation, construire l\'image B₁ dans le plan focal image',
      contexte: '<p>Un point objet B situé à l\'infini éclaire une lentille mince convergente L.</p>',
      parties: () => [
        choix('1. Quelle est la schématisation qui représente correctement le faisceau lumineux issu de B ?',
          ['a', 'b', 'c'].map(l => [l, lettre(l, figEx1(l))]), 'b',
          '<p>C\'est la figure b : les rayons issus d\'un point à l\'infini arrivent <b>parallèles entre eux</b>.</p><p>Dans la figure a, les rayons ne sont pas parallèles ; dans la figure c, ils partent d\'un point B situé à distance finie.</p>',
          { melanger: false, cls: 'la-choix-fig', indices: { a: 'Les rayons de la figure a se rapprochent : ils ne sont pas parallèles.', c: 'Dans la figure c, les rayons partent d\'un point proche de la lentille, pas d\'un point à l\'infini.' } }),
      ].concat(construire(sit1(), { q: { 0: '2. Construis l\'image B₁ de B à travers la lentille L.' } })) },

    /* ---------- 2 ---------- */
    { id: '2', groupe: 'lentille', titre: 'Point objet dans le plan focal objet', desc: 'B₁ dans le plan focal objet de L₂ : le faisceau émergent est parallèle à B₁O₂',
      contexte: '<p>Un point objet B<sub>1</sub> éclaire une lentille mince convergente L<sub>2</sub>. Le faisceau lumineux incident est représenté sur la figure.</p>',
      parties: () => [
        choix('Où est placé le point B₁ ?', [['pfo', 'dans le plan focal objet de L₂'], ['f', 'au foyer objet F₂'], ['pfi', 'dans le plan focal image de L₂']], 'pfo',
          '<p>B<sub>1</sub> est à la verticale de F<sub>2</sub>, hors de l\'axe : il est dans le plan focal objet de L<sub>2</sub>. Son image est à l\'infini : les rayons ressortent parallèles entre eux.</p>',
          { indices: { f: 'B₁ n\'est pas sur l\'axe optique : il est à la verticale de F₂.', pfi: 'Le plan focal image est après la lentille, à la verticale de F′₂.' } }),
      ].concat(construire(sit2(), { q: { 0: 'Représente le faisceau émergent de la lentille.' } })) },

    /* ---------- 3 ---------- */
    { id: '3', groupe: 'afocale', titre: 'Schématisation d\'une lunette afocale', desc: 'Choisir la bonne figure : foyers F′₁ et F₂ confondus, objectif du côté de la lumière',
      contexte: '<p>Quelle est la schématisation correcte d\'une lunette afocale parmi les trois figures ? Justifie ton choix.</p>',
      parties: () => [
        choix('Quelle figure est correcte ?', ['a', 'b', 'c'].map(l => [l, lettre(l, figEx3(l))]), 'a',
          '<p>C\'est la figure a :</p><ul class="er-liste"><li>dans la figure b, les foyers F′<sub>1</sub> et F<sub>2</sub> ne sont pas confondus : la lunette n\'est pas afocale ;</li><li>dans la figure c, le foyer image de la deuxième lentille est noté F<sub>2</sub> au lieu de F′<sub>2</sub> (et la lumière arrive d\'abord sur l\'oculaire).</li></ul>',
          { melanger: false, cls: 'la-choix-fig la-choix-1', indices: { b: 'Dans la figure b, F′₁ et F₂ ne sont pas au même endroit.', c: 'Regarde les noms des foyers et l\'ordre des lentilles dans la figure c.' } }),
        choix('Une lunette est afocale quand :', [['ok', 'le foyer image F′₁ de l\'objectif est confondu avec le foyer objet F₂ de l\'oculaire'], ['oo', 'les centres optiques O₁ et O₂ sont confondus'], ['ff', 'l\'objectif et l\'oculaire ont la même distance focale']], 'ok',
          '<p>F′<sub>1</sub> = F<sub>2</sub> : l\'image intermédiaire d\'un objet à l\'infini est dans le plan focal image de l\'objectif, donc dans le plan focal objet de l\'oculaire. L\'image finale est à l\'infini : l\'œil observe sans fatigue.</p>',
          { indices: { oo: 'L\'objectif et l\'oculaire sont séparés de f′₁ + f′₂.', ff: 'Les distances focales peuvent être différentes (c\'est même ce qui donne le grossissement).' } }),
      ] },

    /* ---------- 4 ---------- */
    { id: '4', groupe: 'afocale', titre: 'Faisceau émergent d\'une lunette afocale', desc: 'Construire l\'image intermédiaire B₁ puis le faisceau qui sort de l\'oculaire',
      contexte: '<p>On a schématisé une lunette astronomique afocale modélisée par deux lentilles minces convergentes. Le faisceau lumineux issu d\'un point objet B situé à l\'infini éclaire l\'objectif.</p><p>Représente le faisceau émergent issu de B après la traversée de la lunette.</p>',
      parties: () => construire(sit4()) },

    /* ---------- 5 ---------- */
    { id: '5', groupe: 'afocale', titre: 'Le montage 4f', desc: 'Système afocal f′ = 5 cm : distance des lentilles, construction, conjugaison, grandissement',
      contexte: '<p>Un système afocal est composé de deux lentilles convergentes L<sub>1</sub> et L<sub>2</sub> de distance focale f′ = 5 cm.</p>',
      parties: () => [
        nombre('1. Détermine la distance séparant les deux lentilles.', 'O₁O₂ =', E5.d, 'cm',
          demo(['> Système afocal : F′₁ et F₂ sont confondus.', 'O₁O₂ = f′₁ + f′₂', '= 5 + 5', `= ${E5.d} cm`]),
          { calc: false, tol: 1e-9, diag: v => (v === E5.f ? 'F′₁ est à 5 cm de L₁, et F₂ est à 5 cm de L₂ : ajoute les deux.' : 'Les foyers F′₁ et F₂ sont confondus.') }),
      ].concat(construire(sit5(), {
        pas: 24,
        q: { 0: '2. Un objet AB de 2 cm est placé 5 cm avant la première lentille (1 carreau = 1 cm). Construis son image par le système.' },
        apres(F) {
          F.fleche('textes', [E5.OA, 0], [E5.OA, E5.AB], 'opt-objet');
          F.texte('textes', [E5.OA - 0.5, 0.4], 'A', { cls: 'opt-nom-pt' });
        },
      })).concat([
        nombre('Où est l\'image <span class="la-bar">A₂B₂</span> ? Lis <span class="la-bar">O₂A₂</span> sur la figure.', '<span class="la-bar">O₂A₂</span> =', E5.O2A2, 'cm',
          '<p>L\'image A<sub>2</sub>B<sub>2</sub> est dans le plan focal image de L<sub>2</sub> : <span class="la-bar">O<sub>2</sub>A<sub>2</sub></span> = 5 cm.</p>', { calc: false, signe: true, tol: 1e-9, cs: 1 }),
        nombre('Lis la mesure algébrique de l\'image.', '<span class="la-bar">A₂B₂</span> =', E5.A2B2, 'cm',
          '<p>L\'image est renversée et mesure 2 cm : <span class="la-bar">A<sub>2</sub>B<sub>2</sub></span> = −2 cm.</p>',
          { calc: false, signe: true, tol: 1e-9, cs: 1, diag: v => (v === -E5.A2B2 ? 'L\'image est renversée : sa mesure algébrique est négative.' : 'Compte les carreaux entre l\'axe et B₂.') }),
        choix('3. Avec la relation de conjugaison pour L₁ (<span class="la-bar">O₁A</span> = −5 cm), où est l\'image intermédiaire A₁ ?', [['inf', 'à l\'infini'], ['fp', 'au foyer image F′₁'], ['o', 'en O₁']], 'inf',
          demo(['> Relation de conjugaison pour L₁ :', fr('1', '<span class="la-bar">O₁A₁</span>') + ' = ' + fr('1', '<span class="la-bar">O₁A</span>') + ' + ' + fr('1', 'f′₁'), '= ' + fr('1', '−5') + ' + ' + fr('1', '5'), '= 0', '⟹ A₁ est à l\'infini (A est au foyer objet F₁).']),
          { indices: { fp: 'Calcule 1 / <span class="la-bar">O₁A₁</span> : il vaut 0.', o: 'Calcule 1 / <span class="la-bar">O₁A₁</span> : il vaut 0.' } }),
        choix('Pour L₂, l\'objet A₁ est à l\'infini (1 / <span class="la-bar">O₂A₁</span> = 0). Que vaut <span class="la-bar">O₂A₂</span> ?', [['f', '<span class="la-bar">O₂A₂</span> = f′₂ = 5 cm'], ['0', '<span class="la-bar">O₂A₂</span> = 0'], ['inf', '<span class="la-bar">O₂A₂</span> est infini']], 'f',
          demo(['> Relation de conjugaison pour L₂ :', fr('1', '<span class="la-bar">O₂A₂</span>') + ' = ' + fr('1', '<span class="la-bar">O₂A₁</span>') + ' + ' + fr('1', 'f′₂'), '= 0 + ' + fr('1', 'f′₂'), '⟹ <span class="la-bar">O₂A₂</span> = f′₂ = 5 cm']),
          { indices: { 0: 'Remplace 1 / <span class="la-bar">O₂A₁</span> par 0 dans la relation de conjugaison.', inf: 'Remplace 1 / <span class="la-bar">O₂A₁</span> par 0 dans la relation de conjugaison.' } }),
        nombre('Avec γ₁ × γ₂ = −1 (le terme <span class="la-bar">O₁A₁</span> / <span class="la-bar">O₂A₁</span> tend vers 1 car A₁ est à l\'infini), calcule <span class="la-bar">A₂B₂</span>.', '<span class="la-bar">A₂B₂</span> =', E5.A2B2, 'cm',
          demo(['γ₁ × γ₂ = ' + fr('<span class="la-bar">O₁A₁</span>', '<span class="la-bar">O₁A</span>') + ' × ' + fr('<span class="la-bar">O₂A₂</span>', '<span class="la-bar">O₂A₁</span>'), '= ' + fr('<span class="la-bar">O₂A₂</span>', '<span class="la-bar">O₁A</span>') + ' × ' + fr('<span class="la-bar">O₁A₁</span>', '<span class="la-bar">O₂A₁</span>'), '= ' + fr('5', '−5') + ' × 1', '= −1', '> Or γ₁ × γ₂ = ' + fr('<span class="la-bar">A₁B₁</span>', '<span class="la-bar">AB</span>') + ' × ' + fr('<span class="la-bar">A₂B₂</span>', '<span class="la-bar">A₁B₁</span>') + ' = ' + fr('<span class="la-bar">A₂B₂</span>', '<span class="la-bar">AB</span>') + ' :', '<span class="la-bar">A₂B₂</span> = γ₁ × γ₂ × <span class="la-bar">AB</span>', '= −1 × 2', '= −2 cm', '> On retrouve les résultats de la construction.']),
          { calc: false, signe: true, tol: 1e-9, cs: 1, diag: v => (v === -E5.A2B2 ? 'γ₁ × γ₂ = −1 : l\'image est renversée.' : '<span class="la-bar">A₂B₂</span> = γ₁ × γ₂ × <span class="la-bar">AB</span>.') }),
        choix('4. Pourquoi appelle-t-on ce système un « montage 4f » ?', [['ok', 'l\'objet et l\'image sont séparés de 4f = 20 cm'], ['g', 'il grossit 4 fois'], ['l', 'il contient 4 lentilles de distance focale f']], 'ok',
          demo(['> De A à A₂ :', 'AA₂ = AO₁ + O₁O₂ + O₂A₂', '= 5 + 10 + 5', `= ${E5.L} cm`, '= 4 × f′']),
          { indices: { g: 'L\'image a la même taille que l\'objet (<span class="la-bar">A₂B₂</span> = −AB).', l: 'Il n\'y a que deux lentilles. Calcule la distance de A à A₂.' } }),
      ]) },

    /* ---------- 6 ---------- */
    { id: '6', groupe: 'afocale', titre: 'Grossissement d\'une lunette afocale', desc: 'Les angles α et α′, définition de G, G = f′₁ / f′₂',
      // figure dessinée à l'affichage (pas au chargement du script)
      get contexte() { return `<p>Une lunette afocale donne l'image A<sub>1</sub>B<sub>1</sub> d'un objet AB situé à l'infini (l'œil est placé après l'oculaire).</p>${LA.figLunette()}`; },
      parties: () => [
        choix('1. L\'angle α sous lequel on voit l\'objet à l\'œil nu est l\'angle entre l\'axe optique et :', [['inc', 'les rayons du faisceau qui arrive sur l\'objectif'], ['em', 'les rayons qui sortent de l\'oculaire'], ['f', 'le rayon F′₁B₁']], 'inc',
          '<p>α : entre l\'axe et les rayons qui arrivent sur l\'objectif (par exemple le rayon qui passe par O<sub>1</sub>, non dévié).</p>',
          { indices: { em: 'Ce sont les rayons qui arrivent dans l\'œil à travers la lunette : ils donnent α′.', f: 'α est l\'angle sous lequel on voit l\'objet sans la lunette.' } }),
        choix('L\'angle α′ sous lequel on voit l\'image à travers la lunette est l\'angle entre l\'axe optique et :', [['em', 'les rayons qui sortent de l\'oculaire'], ['inc', 'les rayons du faisceau qui arrive sur l\'objectif'], ['b', 'le rayon O₁B₁']], 'em',
          `<p>α′ : entre l'axe et les rayons qui sortent de l'oculaire (par exemple le rayon B<sub>1</sub>O<sub>2</sub>, non dévié).</p>${LA.figLunette({ angles: true, largeurMax: 520 })}`,
          { indices: { inc: 'Ces rayons donnent α, l\'angle sous lequel on voit l\'objet à l\'œil nu.', b: 'Le rayon O₁B₁ est incliné de α (il n\'est pas dévié en O₁).' } }),
        choix('2. Le grossissement G de la lunette est défini par :', [['ok', 'G = α′ / α'], ['inv', 'G = α / α′'], ['diff', 'G = α′ − α'], ['f', 'G = A₁B₁ / AB']], 'ok',
          '<p>G = ' + fr('α′', 'α') + ' : angle sous lequel on voit l\'image à travers la lunette, divisé par l\'angle sous lequel on voit l\'objet à l\'œil nu. G n\'a pas d\'unité.</p>',
          { indices: { inv: 'G est plus grand que 1 : l\'image est vue sous un angle plus grand.', diff: 'Le grossissement est un quotient.', f: 'L\'objet est à l\'infini : on compare des angles, pas des tailles.' } }),
        choix('3. Dans le triangle O₁A₁B₁ (angles petits), tan α s\'écrit :', [['ok', 'tan α = A₁B₁ / f′₁'], ['f2', 'tan α = A₁B₁ / f′₂'], ['inv', 'tan α = f′₁ / A₁B₁']], 'ok',
          demo(['> Triangle O₁A₁B₁ rectangle en A₁, avec O₁A₁ = f′₁ :', 'tan α = ' + fr('A₁B₁', 'O₁A₁') + ' = ' + fr('A₁B₁', 'f′₁')]),
          { indices: { f2: 'A₁ est au foyer image F′₁ de l\'objectif : O₁A₁ = f′₁.', inv: 'tan = côté opposé / côté adjacent.' } }),
        choix('Dans le triangle O₂A₁B₁, tan α′ s\'écrit :', [['ok', 'tan α′ = A₁B₁ / f′₂'], ['f1', 'tan α′ = A₁B₁ / f′₁'], ['inv', 'tan α′ = f′₂ / A₁B₁']], 'ok',
          demo(['> Triangle O₂A₁B₁ rectangle en A₁, avec A₁ = F₂ donc A₁O₂ = f′₂ :', 'tan α′ = ' + fr('A₁B₁', 'A₁O₂') + ' = ' + fr('A₁B₁', 'f′₂')]),
          { indices: { f1: 'A₁ est aussi le foyer objet F₂ de l\'oculaire : A₁O₂ = f′₂.', inv: 'tan = côté opposé / côté adjacent.' } }),
        choix('Les angles sont petits (tan α ≈ α). Le grossissement s\'écrit :', [['ok', 'G = f′₁ / f′₂'], ['inv', 'G = f′₂ / f′₁'], ['p', 'G = f′₁ × f′₂']], 'ok',
          demo(['G = ' + fr('α′', 'α'), '≈ ' + fr('tan α′', 'tan α'), '= ' + fr('A₁B₁', 'f′₂') + ' × ' + fr('f′₁', 'A₁B₁'), '= ' + fr('f′₁', 'f′₂')]),
          { indices: { inv: 'Divise tan α′ par tan α : A₁B₁ se simplifie.', p: 'Divise tan α′ par tan α : A₁B₁ se simplifie.' } }),
      ] },

    /* ---------- 7 ---------- */
    { id: '7', groupe: 'afocale', titre: 'Schéma d\'une lunette à l\'échelle', desc: 'Focales 5,0 cm et 50,0 cm : choisir l\'objectif, schéma à l\'échelle, A₁B₁ puis A′B′',
      contexte: '<p>On observe un objet AB à l\'infini à l\'aide d\'une lunette afocale modélisée par deux lentilles minces convergentes de distances focales 5,0 cm et 50,0 cm. Le point objet A est sur l\'axe optique de la lunette.</p>',
      parties: () => [
        choix('1. Quelle lentille modélise l\'objectif ?', [['50', 'la lentille de distance focale 50,0 cm'], ['5', 'la lentille de distance focale 5,0 cm']], '50',
          '<p>L\'objectif a la plus grande distance focale (G = f′<sub>1</sub> / f′<sub>2</sub> &gt; 1) : f′<sub>1</sub> = 50,0 cm. L\'oculaire : f′<sub>2</sub> = 5,0 cm.</p>',
          { indice: 'Pour que la lunette grossisse, G = f′₁ / f′₂ doit être plus grand que 1.' }),
        { type: 'gabarit', q: '2. Échelle : 1,0 cm sur le schéma pour 5,0 cm dans la réalité. Quelles longueurs représentent les distances focales sur le schéma ?',
          morceaux: ['f′₁ :', { v: E7.f1s, aria: 'f′₁ sur le schéma (cm)' }, 'cm ; f′₂ :', { v: E7.f2s, aria: 'f′₂ sur le schéma (cm)' }, 'cm'],
          correction: demo(['f′₁ sur le schéma = ' + fr('50,0', '5,0'), `= ${cs(E7.f1s, 2)} cm`, 'f′₂ sur le schéma = ' + fr('5,0', '5,0'), `= ${cs(E7.f2s, 2)} cm`]),
          diag: v => (proche(v[0], 250, .01) ? 'Divise par 5 (5 cm en réalité ↔ 1 cm sur le schéma).' : 'Divise chaque distance focale par 5.') },
        nombre('Sur le schéma, quelle distance sépare l\'objectif de l\'oculaire ?', 'O₁O₂ =', E7.d, 'cm',
          demo(['> Lunette afocale : F′₁ et F₂ sont confondus.', 'O₁O₂ = f′₁ + f′₂', `= ${cs(E7.f1s, 2)} + ${cs(E7.f2s, 2)}`, `= ${cs(E7.d, 2)} cm`]),
          { calc: false, rel: .01, cs: 2, diag: v => (proche(v, E7.f1 + E7.f2, .01) ? 'C\'est la distance réelle : sur le schéma, divise par 5.' : 'O₁O₂ = f′₁ + f′₂ (sur le schéma).') }),
      ].concat(construire(sit7(), {
        q: { 0: '3. Sur le schéma (1 carreau = 1,0 cm), construis l\'image intermédiaire A₁B₁ donnée par l\'objectif.', 2: '4. Construis maintenant l\'image A′B′ de AB à travers la lunette.' },
      })).concat([
        choix('Où est l\'image A′B′ ?', [['inf', 'à l\'infini : les rayons sortent parallèles'], ['fp', 'en F′₂'], ['a1', 'confondue avec A₁B₁']], 'inf',
          '<p>A<sub>1</sub>B<sub>1</sub> est dans le plan focal objet de l\'oculaire : son image A′B′ est à l\'infini, dans la direction du rayon B<sub>1</sub>O<sub>2</sub>.</p>',
          { indices: { fp: 'Les rayons qui sortent de l\'oculaire sont parallèles : ils ne se coupent pas.', a1: 'A₁B₁ est l\'image intermédiaire ; l\'oculaire en donne une image.' } }),
      ]) },

    /* ---------- 8 ---------- */
    { id: '8', groupe: 'ciel', titre: 'L\'étoile double Albireo', desc: '34″ en radian, pouvoir séparateur de l\'œil, grossissement maximal, angle θ′',
      contexte: `<p>L'étoile Albireo de la constellation du Cygne est une « étoile double ». Ces deux étoiles sont vues à l'œil nu, depuis la Terre, sous un angle de 34 secondes d'arc.</p>
        <p><b>Fiche technique d'une lunette astronomique afocale :</b> focale de l'objectif 700 mm ; diamètre de l'objectif 70 mm ; deux oculaires interchangeables de 10 mm et 25 mm.</p>
        <p><b>Pouvoir séparateur de l'œil :</b> c'est l'angle minimal ε sous lequel deux points lumineux peuvent être vus séparés. Pour l'œil humain, ε = 3 × 10<sup>−4</sup> rad : deux points vus sous un angle inférieur à 3 × 10<sup>−4</sup> rad sont perçus comme un seul point lumineux.</p>
        ${donnees(['1 degré d\'arc = 3 600 secondes d\'arc ; π rad = 180°.'])}
        <p><b>Problème :</b> peut-on distinguer les deux étoiles d'Albireo ?</p>`,
      parties: () => [
        scient('1. Exprime, en radian, l\'angle θ sous lequel l\'étoile double est vue à l\'œil nu.', 'θ =', E8.th, 'rad',
          demo(['θ = ' + fr('34', '3 600') + ' °', `≈ ${sci(E8.deg, 3)} °`, '> π rad ↔ 180° :', 'θ = ' + fr('34 × π', '3 600 × 180') + ' rad', `≈ ${sci(E8.th, 3)} rad`]),
          { diag: v => (proche(v, E8.deg, .03) ? 'C\'est la valeur en degrés : convertis en radian (π rad = 180°).' : proche(v, 34 / 60 * Math.PI / 180, .03) ? '1° = 3 600″ (et pas 60).' : 'Convertis d\'abord en degrés (1° = 3 600″), puis en radian (π rad = 180°).') }),
        choix('À l\'œil nu, peut-on distinguer les deux étoiles ?', [['non', 'non, car θ < ε'], ['oui', 'oui, car θ > ε']], 'non',
          `<p>θ ≈ ${sci(E8.th, 3)} rad &lt; ε = 3 × 10<sup>−4</sup> rad : à l'œil nu, on ne voit qu'un seul point lumineux.</p>`,
          { indice: 'Compare θ à ε = 3 × 10⁻⁴ rad.' }),
        choix('2. a. Le grossissement d\'une lunette afocale s\'écrit (θ′ : angle sous lequel on voit l\'image) :', [['ok', 'G = θ′ / θ = f′₁ / f′₂'], ['inv', 'G = θ / θ′ = f′₂ / f′₁'], ['p', 'G = f′₁ × f′₂']], 'ok',
          demo(['G = ' + fr('θ′', 'θ'), '> Angles petits : θ ≈ tan θ = ' + fr('A₁B₁', 'f′₁') + ' et θ′ ≈ tan θ′ = ' + fr('A₁B₁', 'f′₂'), 'G = ' + fr('A₁B₁', 'f′₂') + ' × ' + fr('f′₁', 'A₁B₁'), '= ' + fr('f′₁', 'f′₂')]),
          { indices: { inv: 'Le grossissement est plus grand que 1.', p: 'G est un quotient (sans unité).' } }),
        nombre('b. Calcule le grossissement maximal de cette lunette.', 'G<sub>max</sub> =', E8.G, '',
          demo(['> Grossissement maximal : l\'oculaire de plus petite focale (10 mm).', 'G<sub>max</sub> = ' + fr('f′₁', 'f′₂'), '= ' + fr('700', '10'), `= ${E8.G}`]),
          { calc: true, rel: .005, cs: 2, diag: v => (proche(v, E8.Gmin, .01) ? 'Avec l\'oculaire de 25 mm, G = 28. Le grossissement maximal s\'obtient avec la plus petite focale.' : 'G = f′₁ / f′₂, avec f′₁ = 700 mm.') }),
        scient('3. Calcule l\'angle maximal θ′ sous lequel est vue l\'image de l\'étoile double à travers la lunette.', 'θ′ =', E8.thp, 'rad',
          demo(['θ′ = G<sub>max</sub> × θ', `= ${E8.G} × ${sci(E8.th, 3)}`, `≈ ${sci(E8.thp, 3)} rad`]),
          { diag: v => (proche(v, E8.Gmin * E8.th, .03) ? 'Prends le grossissement maximal (70).' : 'θ′ = G × θ.') }),
        choix('4. Peut-on distinguer les deux étoiles d\'Albireo avec cette lunette ?', [['oui', 'oui, car θ′ > ε'], ['non', 'non, car θ′ < ε']], 'oui',
          `<p>θ′ ≈ ${sci(E8.thp, 3)} rad &gt; ε = 3 × 10<sup>−4</sup> rad : avec la lunette, on distingue les deux étoiles.</p>`,
          { indice: 'Compare θ′ à ε = 3 × 10⁻⁴ rad.' }),
      ] },

    /* ---------- 9 ---------- */
    { id: '9', groupe: 'ciel', titre: 'Maquette de lunette pour observer la Lune', desc: 'Tracer deux rayons, angle θ, distance Terre-Lune, angle θ′',
      contexte: `<p>On réalise la maquette d'une lunette astronomique afocale à l'aide de deux lentilles minces convergentes L<sub>1</sub> et L<sub>2</sub> afin d'observer la Lune. On choisit deux points A et B diamétralement opposés de la Lune : l'objet AB est considéré à l'infini (A est sur l'axe optique).</p>
        <p>Le schéma à l'échelle représente les deux lentilles et l'image intermédiaire A<sub>1</sub>B<sub>1</sub> de la Lune donnée par l'objectif (B<sub>1</sub> est la pointe de la flèche).</p>
        <p><b>Échelle du schéma :</b> 1 carreau = 5 cm horizontalement, 2 mm verticalement.</p>
        ${donnees(['Diamètre de la Lune : D = 3,47 × 10<sup>3</sup> km.'])}`,
      parties: () => construire(sit9(), {
        pas: 24,
        q: { 0: '1. Trace le trajet de deux rayons issus du point objet B.' },
        apres(F) {
          const xA = E9.f1 / 5;
          F.fleche('textes', [xA, 0], [xA, -E9.A1B1 / 2], 'opt-image');
          F.texte('textes', [xA + 0.5, 0.42], 'A' + s1, { cls: 'opt-nom-pt la-opt-image' });
        },
      }).concat([
        choix('2. L\'angle θ sous lequel on voit la Lune à l\'œil nu est l\'angle entre l\'axe optique et :', [['o', 'le rayon issu de B qui passe par O₁'], ['em', 'les rayons qui sortent de L₂'], ['ab', 'la flèche A₁B₁']], 'o',
          '<p>θ : entre l\'axe et les rayons qui arrivent de B, par exemple le rayon qui passe par O<sub>1</sub> (non dévié) et arrive en B<sub>1</sub>.</p>',
          { indices: { em: 'Ces rayons donnent θ′, l\'angle sous lequel on voit l\'image à travers la lunette.', ab: 'A₁B₁ est perpendiculaire à l\'axe : θ est l\'angle sous lequel on voit A₁B₁ depuis O₁.' } }),
        { type: 'gabarit', q: 'Lis sur le schéma la distance focale de l\'objectif et la taille de l\'image intermédiaire.',
          morceaux: ['f′₁ =', { v: E9.f1, aria: 'f′₁ en cm' }, 'cm ; A₁B₁ =', { v: E9.A1B1, aria: 'A₁B₁ en mm' }, 'mm'],
          correction: demo(['f′₁ = O₁A₁ = 10 carreaux × 5 cm', `= ${E9.f1} cm`, 'A₁B₁ = 2 carreaux × 2 mm', `= ${E9.A1B1} mm`]),
          diag: v => (v[0] === 10 ? 'Un carreau horizontal représente 5 cm.' : v[1] === 2 ? 'Un carreau vertical représente 2 mm.' : 'Compte les carreaux, puis utilise l\'échelle.') },
        nombre('Calcule θ (angle petit : θ ≈ tan θ).', 'θ =', E9.th, 'rad',
          demo(['θ ≈ tan θ = ' + fr('A₁B₁', 'f′₁'), '= ' + fr('0,4 cm', '50 cm'), `= ${cs(E9.th, 2)} rad`]),
          { cs: 2, affiche: cs(E9.th, 2), diag: v => (proche(v, 4 / 50, .03) ? 'Mets A₁B₁ et f′₁ dans la même unité (0,4 cm).' : 'θ ≈ A₁B₁ / f′₁, dans la même unité.') }),
        scient('3. Calcule la distance Terre-Lune D<sub>TL</sub>.', 'D<sub>TL</sub> =', E9.DTL, 'km',
          demo(['> La Lune (diamètre D) est vue sous l\'angle θ : θ ≈ ' + fr('D', 'D<sub>TL</sub>'), 'D<sub>TL</sub> = ' + fr('D', 'θ'), '= ' + fr('3,47 × 10<sup>3</sup>', cs(E9.th, 2)), `≈ ${sci(E9.DTL, 2)} km`]) +
            '<p>La distance moyenne Terre-Lune est 3,84 × 10<sup>5</sup> km. L\'écart, environ 13 %, vient de la lecture de A₁B₁ sur le schéma : 2 carreaux seulement.</p>',
          { diag: v => (proche(v, E9.D * E9.th, .03) ? 'D<sub>TL</sub> = D / θ (et pas D × θ).' : 'θ ≈ D / D<sub>TL</sub>.') }),
        nombre('4. Lis la distance focale de l\'oculaire, puis calcule le grossissement de la maquette.', 'G =', E9.G, '',
          demo(['f′₂ = A₁O₂ = 2,5 carreaux × 5 cm', `= ${cs(E9.f2, 3)} cm`, 'G = ' + fr('f′₁', 'f′₂'), '= ' + fr('50', '12,5'), `= ${E9.G}`]),
          { cs: 2, rel: .01, diag: v => (proche(v, 1 / E9.G, .02) ? 'G = f′₁ / f′₂ (plus grand que 1).' : 'f′₂ = 2,5 carreaux = 12,5 cm ; G = f′₁ / f′₂.') }),
        nombre('Sous quel angle θ′ l\'image de la Lune donnée par la lunette est-elle vue ?', 'θ′ =', E9.thp, 'rad',
          demo(['θ′ = G × θ', `= ${E9.G} × ${cs(E9.th, 2)}`, `= ${cs(E9.thp, 2)} rad`]),
          { cs: 2, affiche: cs(E9.thp, 2), diag: v => (proche(v, E9.th / E9.G, .03) ? 'G = θ′ / θ : θ′ = G × θ.' : 'θ′ = G × θ.') }),
      ]) },

    /* ---------- 10 ---------- */
    { id: '10', groupe: 'ciel', titre: 'Luminosité et grossissement', desc: 'Surface de l\'objectif (+ 44 %), rôle du diamètre et du grossissement, intérêt du télescope',
      contexte: `<p><b>A. La luminosité.</b> Une lunette astronomique est caractérisée notamment par son grossissement. L'espace étant peu lumineux, il faut essayer de capter le maximum de lumière pour réaliser une observation exploitable. Sur des sites spécialisés, on peut lire : « Une lunette de 120 mm de diamètre récolte 44 % de luminosité supplémentaire par rapport à une lunette de 100 mm. » On admet que la quantité de lumière captée est proportionnelle à la surface de l'objectif.</p>
        <p><b>B. Un télescope</b> est un instrument d'optique permettant des observations astronomiques. La différence essentielle avec une lunette est que l'objectif d'un télescope est un miroir concave. À diamètre égal, ce miroir est bien moins onéreux qu'une lentille convergente.</p>
        <p><b>C. Observation de Saturne</b> (extrait du site www.naturoptic.com) :</p>
        <div class="la-tableau-defile"><table class="la-tableau"><thead><tr><th>Diamètre de l'objectif</th><th>G entre 30 et 70</th><th>G entre 70 et 140</th><th>G supérieur à 140</th></tr></thead><tbody>
          <tr><td>70 mm</td><td>On commence à distinguer Saturne en tout petit.</td><td>On voit ses anneaux et son plus gros satellite Titan.</td><td>Les bandes de Saturne peuvent être visibles.</td></tr>
          <tr><td>114 mm</td><td>Idem</td><td>Idem et deux satellites sont visibles.</td><td>Idem et les trois anneaux séparés sont visibles.</td></tr>
          <tr><td>150 mm</td><td>Idem</td><td>Idem et trois satellites sont visibles.</td><td>L'anneau extérieur peut être observé distinctement.</td></tr></tbody></table></div>
        ${donnees(['La surface d\'un disque de rayon R est π × R<sup>2</sup>.'])}`,
      parties: () => [
        nombre('1. Calcule le rapport des surfaces des objectifs de 120 mm et de 100 mm de diamètre.', 'S₁₂₀ / S₁₀₀ =', E10.r, '',
          demo([fr('S₁₂₀', 'S₁₀₀') + ' = ' + fr('π × 60<sup>2</sup>', 'π × 50<sup>2</sup>'), '= ' + fr('3 600', '2 500'), `= ${cs(E10.r, 3)}`]),
          { rel: .005, cs: 3, diag: v => (proche(v, 1.2, .01) ? 'La surface est proportionnelle au carré du rayon.' : 'S = π × R², avec R = D / 2.') }),
        choix('L\'indication « 44 % de luminosité supplémentaire » est-elle justifiée ?', [['oui', 'oui : 1,44 = 1 + 0,44, la surface est 44 % plus grande'], ['non', 'non : la surface n\'est que 20 % plus grande']], 'oui',
          `<p>S<sub>120</sub> = ${cs(E10.r, 3)} × S<sub>100</sub> : la surface, donc la lumière captée, augmente de ${fmt(Math.round(E10.pct))} %.</p>`,
          { indice: 'Ce sont les surfaces qui comptent, pas les diamètres.' }),
        grille('2. Que permettent un grossissement et un diamètre d\'objectif plus grands ?',
          [{ id: 'g', label: 'Un grossissement plus grand', bonne: 'det' }, { id: 'd', label: 'Un diamètre d\'objectif plus grand', bonne: 'lum' }],
          [['det', 'voir plus de détails (image vue sous un angle plus grand)'], ['lum', 'capter plus de lumière (image plus lumineuse)']],
          '<p>Le grossissement agrandit l\'angle sous lequel on voit l\'objet : on distingue plus de détails. Le diamètre de l\'objectif fixe la quantité de lumière captée : on voit des objets moins lumineux.</p>'),
        choix('3. À grossissement égal, pourquoi certains satellites de Saturne sont-ils visibles ou non ?', [['lum', 'ils sont peu lumineux : il faut un objectif de grand diamètre pour les voir'], ['g', 'ils sont trop petits : il faut un plus grand grossissement'], ['d', 'ils sont trop loin de Saturne']], 'lum',
          '<p>Dans une même colonne du tableau (même grossissement), on voit plus de satellites quand le diamètre de l\'objectif augmente : l\'image est plus lumineuse, les satellites peu lumineux deviennent visibles.</p>',
          { indices: { g: 'La question compare des lunettes de même grossissement : seul le diamètre change.', d: 'Le tableau compare des diamètres d\'objectif différents.' } }),
        choix('4. À grossissement égal, quel est l\'intérêt d\'un télescope plutôt qu\'une lunette ?', [['ok', 'pour un même prix, son miroir peut avoir un plus grand diamètre : il capte plus de lumière'], ['g', 'il grossit davantage'], ['r', 'il donne une image droite']], 'ok',
          '<p>Le miroir concave est moins cher qu\'une lentille de même diamètre : on peut construire des télescopes de grand diamètre, plus lumineux.</p>',
          { indices: { g: 'On compare à grossissement égal.', r: 'Pense au document B : le prix du miroir.' } }),
      ] },

    /* ---------- 11 ---------- */
    { id: '11', groupe: 'ciel', titre: 'Le cercle oculaire', desc: 'Faisceau émergent d\'une lunette, cercle oculaire d\'une lunette 70/800, comparaison à la pupille',
      contexte: `<p>Pour que l'image d'une lunette astronomique soit lumineuse, on peut utiliser des objectifs de grand diamètre et placer l'œil derrière l'oculaire, à l'endroit où la lumière est la plus concentrée.</p>
        <p>Le <b>cercle oculaire</b> est la section la plus étroite de tous les faisceaux émergeant de la lunette : c'est l'endroit où la lumière est la plus concentrée. Son contour est l'image du contour de l'objectif donnée par l'oculaire.</p>
        <p>La pupille de l'œil (surface par laquelle entre la lumière) a un diamètre d'environ 7 mm. Les lunettes sont construites pour avoir un cercle oculaire de diamètre inférieur à celui de la pupille.</p>`,
      parties: () => {
        const cons = construire(sit11(), { q: { 0: '<b>Partie I.</b> 2. Un faisceau incident issu d\'un point objet B situé à l\'infini éclaire tout l\'objectif L₁. Construis l\'image B₁ de B donnée par L₁.' } });
        return [cons[0], cons[1],
          choix('b. À quel plan perpendiculaire à l\'axe optique le point B₁ appartient-il ?', [['ok', 'au plan focal image de L₁, qui est aussi le plan focal objet de L₂'], ['pfo1', 'au plan focal objet de L₁'], ['o2', 'au plan de l\'oculaire']], 'ok',
            '<p>B est à l\'infini : son image B<sub>1</sub> est dans le plan focal image de l\'objectif. La lunette est afocale (F′<sub>1</sub> = F<sub>2</sub>) : c\'est aussi le plan focal objet de l\'oculaire.</p>',
            { indices: { pfo1: 'L\'image d\'un point à l\'infini est dans le plan focal image.', o2: 'L\'image d\'un point à l\'infini est dans le plan focal image de l\'objectif.' } }),
          choix('3. a. Où se situe le point B′, image de B₁ donnée par l\'oculaire ?', [['inf', 'à l\'infini'], ['fp2', 'au foyer image F′₂'], ['o2', 'en O₂']], 'inf',
            '<p>B<sub>1</sub> est dans le plan focal objet de l\'oculaire : son image B′ est à l\'infini. Les rayons sortent parallèles au rayon B<sub>1</sub>O<sub>2</sub>.</p>',
            { indices: { fp2: 'Seul un faisceau parallèle à l\'axe converge en F′₂. Ici B₁ est dans le plan focal objet de l\'oculaire.', o2: 'B₁ est dans le plan focal objet de l\'oculaire.' } }),
          Object.assign({}, cons[2], { q: 'b. Trace le faisceau émergent de la lunette afocale.<br>' + cons[2].q }), cons[3],
          choix('<b>Partie II.</b> Le cercle oculaire est :', [['ok', 'l\'image du contour de l\'objectif donnée par l\'oculaire'], ['obj', 'l\'image du contour de l\'oculaire donnée par l\'objectif'], ['f', 'le plan focal image de l\'oculaire']], 'ok',
            `<p>C'est l'image du contour de l'objectif (C<sub>1</sub>C<sub>2</sub>) donnée par l'oculaire : la lumière qui entre par l'objectif ressort tout entière par ce cercle.</p>${LA.figCercle()}`,
            { indices: { obj: 'Toute la lumière entre par l\'objectif : on cherche son image par l\'oculaire.', f: 'Relis le document B : le contour du cercle oculaire est une image.' } }),
          nombre(`L'objectif d'une lunette 70/800 a pour diamètre ${E11.D} mm et pour distance focale ${E11.f1} mm ; l'oculaire a pour distance focale f′₂ = 20,0 mm. Quelle est la position de l'objectif par rapport à l'oculaire ?`, '<span class="la-bar">O₂O₁</span> =', E11.O2O1, 'mm',
            demo(['> Lunette afocale : O₁O₂ = f′₁ + f′₂', `= ${E11.f1} + ${fmt(E11.f2)}`, `= ${-E11.O2O1} mm`, '> L\'objectif est avant l\'oculaire :', `<span class="la-bar">O₂O₁</span> = −${-E11.O2O1} mm`]),
            { calc: false, signe: true, tol: 1e-9, cs: 3, diag: v => (v === -E11.O2O1 ? 'L\'objectif est avant l\'oculaire : <span class="la-bar">O₂O₁</span> est négatif.' : v === -E11.f1 ? 'O₁O₂ = f′₁ + f′₂ : ajoute la focale de l\'oculaire.' : 'O₁O₂ = f′₁ + f′₂.') }),
          nombre('Avec la relation de conjugaison pour l\'oculaire, calcule la position <span class="la-bar">O₂C′</span> du cercle oculaire.', '<span class="la-bar">O₂C′</span> =', E11.O2C, 'mm',
            demo([fr('1', '<span class="la-bar">O₂C′</span>') + ' = ' + fr('1', 'f′₂') + ' + ' + fr('1', '<span class="la-bar">O₂O₁</span>'), '= ' + fr('1', '20,0') + ' + ' + fr('1', '−820'), `<span class="la-bar">O₂C′</span> ≈ ${cs(E11.O2C, 3)} mm`, '> Le cercle oculaire est juste après le foyer image F′₂.']),
            { signe: true, rel: .01, cs: 3, diag: v => (proche(v, 1 / (1 / E11.f2 - 1 / E11.O2O1), .01) ? '<span class="la-bar">O₂O₁</span> est négatif : 1 / <span class="la-bar">O₂C′</span> = 1 / 20 + 1 / (−820).' : 'Relation de conjugaison : 1 / <span class="la-bar">O₂C′</span> − 1 / <span class="la-bar">O₂O₁</span> = 1 / f′₂.') }),
          nombre('Calcule le grandissement γ de l\'oculaire pour l\'objectif.', 'γ =', E11.g, '',
            demo(['γ = ' + fr('<span class="la-bar">O₂C′</span>', '<span class="la-bar">O₂O₁</span>'), '= ' + fr(cs(E11.O2C, 3), '−820'), `≈ ${cs(E11.g, 2)}`]),
            { signe: true, rel: .02, cs: 2, diag: v => (proche(v, -E11.g, .02) ? '<span class="la-bar">O₂O₁</span> est négatif : γ aussi.' : 'γ = <span class="la-bar">O₂C′</span> / <span class="la-bar">O₂O₁</span>.') }),
          nombre('Calcule le diamètre C′₁C′₂ du cercle oculaire.', 'C′₁C′₂ =', E11.Dp, 'mm',
            '<p>Un diamètre est une longueur, toujours positive : le signe − de γ dit seulement que l\'image est renversée.</p>' + demo([`C′₁C′₂ = ${cs(-E11.g, 2)} × C₁C₂`, `= ${cs(-E11.g, 2)} × ${E11.D}`, `≈ ${cs(E11.Dp, 3)} mm`]),
            { rel: .03, cs: 3, diag: v => (proche(v, E11.D, .01) ? 'C\'est le diamètre de l\'objectif : utilise le grandissement.' : v < 0 ? 'Un diamètre est toujours positif.' : `C′₁C′₂ = ${cs(-E11.g, 2)} × C₁C₂, avec C₁C₂ = 70 mm.`) }),
          choix('La lunette vérifie-t-elle la condition sur la pupille ?', [['oui', 'oui : le cercle oculaire est plus petit que la pupille (7 mm)'], ['non', 'non : le cercle oculaire est plus grand que la pupille']], 'oui',
            `<p>C′<sub>1</sub>C′<sub>2</sub> ≈ ${cs(E11.Dp, 2)} mm &lt; 7 mm : toute la lumière qui sort de la lunette entre dans l'œil placé au cercle oculaire.</p>`,
            { indice: 'Compare le diamètre du cercle oculaire à 7 mm.' }),
        ];
      } },
  ];

  Object.assign(LA, { EXERCICES, GROUPES_EX, VALEURS_EX: { E5, E7, E8, E9, E10, E11 } });
})();
