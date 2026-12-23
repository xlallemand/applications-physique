/* ============================================================
   Exercices du module 5 (application « Force des acides et des bases »)

   Exercices 1 à 18 de la feuille du professeur, avec sa numérotation,
   guidés par parties ; la correction détaillée (reprise des corrections
   manuscrites) est toujours consultable.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de TAB.PARTIES (choix, nombre, sci, equation,
   perso) avec p.q (question) et p.correction (ou p.solution pour les outils
   'perso' : tableau d'avancement FAB.partieTableau, diagramme FAB.partiePredo).
   FAB.GROUPES_EX : groupes de la liste ; FAB.EXERCICES : les exercices.
   ============================================================ */
(function () {
  'use strict';
  const TAB = window.TAB, FAB = window.FAB;
  const { fmt, sci, cs, demo, diagPH } = TAB;
  const { H3O, HO, KA, PKA, KE, UNITE, ETIQ, rac, ceq } = FAB;
  const M = '−';
  const H3Op = 'H<sub>3</sub>O<sup>+</sup>', HOm = `HO<sup>${M}</sup>`, xf = 'x<sub>f</sub>', xm = 'x<sub>max</sub>';

  /* ---------- fabriques de parties ---------- */
  const o = (id, label) => ({ id, label });
  const ch = (q, options, bonne, correction, extra) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: true }, extra);
  const nb = (q, label, valeur, tol, correction, extra) => Object.assign({ type: 'nombre', q, label, valeur, tol, correction, calc: true }, extra);
  const sc = (q, label, valeur, unite, chiffres, correction, extra) => Object.assign({ type: 'sci', q, label, valeur, unite, cs: chiffres, correction }, extra);
  const pHde = c => -Math.log10(c);
  // valeurs de test de l'éditeur : h² / (c − h) = Ka
  const valeursSD = () => { const c = Math.random() + .1, h = c * (.05 + .9 * Math.random()); return { c, h, Ka: h * h / (c - h) }; };
  const plat = n => { while (n.kind === 'seq' && n.slots.length === 1) n = n.slots[0]; return n; };
  const zero = n => { n = plat(n); return n.kind === 'sum' && n.terms.length === 0; };
  const trois = n => { n = plat(n); return n.kind === 'sum' && n.terms.length === 3; };
  // tableau d'avancement à compléter (acide + eau), quantité initiale écrite n0
  function tableauAcide(acide, base, n0, opts) {
    opts = opts || {};
    const t = id => ({ bonne: id }), N0 = o('n0', n0), N0xf = o('n0xf', `${n0} ${M} ${xf}`), N0xm = o('n0xm', `${n0} ${M} ${xm}`);
    return FAB.partieTableau({ q: opts.q || 'Complète le tableau d\'avancement de la réaction avec l\'eau.', r: [acide, 'H<sub>2</sub>O'], p: [base, H3Op], fleche: '⇄',
      lignes: [{ etat: 'initial', x: '0', cases: [t('n0'), 'excès', t('zero'), t('zero')] }, { etat: 'final (équilibre)', x: xf, cases: [t('n0xf'), 'excès', t('xf'), t('xf')] }],
      etiquettes: [N0, ETIQ.zero, ETIQ.xf, ETIQ.xmax, N0xf, N0xm, ETIQ.exces], diag: FAB.diagTableau,
      solution: FAB.tableau({ r: [acide, 'H<sub>2</sub>O'], p: [base, H3Op], fleche: '⇄', lignes: [
        { etat: 'initial', x: '0', cases: [n0, 'excès', '0', '0'] }, { etat: 'final (équilibre)', x: xf, cases: [`${n0} ${M} ${xf}`, 'excès', xf, xf] }] }) });
  }
  // formes d'un acide α-aminé (alanine)
  const CAT = '<sup>+</sup>H<sub>3</sub>N–CH(CH<sub>3</sub>)–COOH', ZW = `<sup>+</sup>H<sub>3</sub>N–CH(CH<sub>3</sub>)–COO<sup>${M}</sup>`, AN = `H<sub>2</sub>N–CH(CH<sub>3</sub>)–COO<sup>${M}</sup>`;

  const EX = [];

  /* ============================================================
     ACIDES FORTS, BASES FORTES (exercices 1 à 3)
     ============================================================ */
  EX.push({ id: 'E1', groupe: 'forts', titre: 'Exercice 1 : pH après dilution', desc: 'Acide fort, pH = −log c, dilution au dixième',
    contexte: `<p>Solution de chlorure d'hydrogène (${H3Op}, Cl<sup>${M}</sup>) de concentration c = 2,8 × 10<sup>${M}2</sup> ${UNITE}.</p>`,
    parties: [
      nb('1. Exprime puis calcule le pH de la solution (deux décimales).', 'pH =', pHde(2.8e-2), .006, demo([`pH = ${M}log ${H3O} = ${M}log c`, `= ${M}log(2,8 × 10<sup>${M}2</sup>)`, '= <span class="c">1,55</span>', '> acide fort dans l\'eau = H<sub>3</sub>O<sup>+</sup> : [H<sub>3</sub>O<sup>+</sup>] = c']),
        { diag: v => diagPH(v, pHde(2.8e-2), 2.8e-2) }),
      sc('2. Calcule la concentration c\' des ions après une dilution au dixième.', 'c\' =', 2.8e-3, UNITE, 2, demo(['c\' = c / 10', `= <span class="c">2,8 × 10<sup>${M}3</sup> ${UNITE}</span>`]),
        { sansCalculatrice: true, diag: v => (TAB.proche(v, 2.8e-1, .03) ? 'Diluer divise la concentration par 10.' : null) }),
      nb('3. Déduis-en le pH de la solution diluée (deux décimales).', 'pH\' =', pHde(2.8e-3), .006, demo([`pH' = ${M}log c'`, '= <span class="c">2,55</span>'])),
      ch('Quel est l\'effet de la dilution sur le pH d\'une solution acide ?', [['ok', 'le pH augmente : il tend vers 7 ; diluer 10 fois augmente le pH de 1'], ['d', 'le pH diminue'], ['r', 'le pH ne change pas']], 'ok',
        '<p>Diluer une solution acide fait augmenter son pH (plus précisément, le fait tendre vers 7).</p><p>Remarque : diviser [H<sub>3</sub>O<sup>+</sup>] par 10 ajoute 1 au pH.</p>',
        { indices: { d: 'Compare 1,55 et 2,55.', r: 'Compare 1,55 et 2,55.' } }),
    ] });

  const HOde = h => 1e-14 / h;
  EX.push({ id: 'E2', groupe: 'forts', titre: 'Exercice 2 : concentration en ions hydroxyde', desc: 'K<sub>e</sub>, acide chlorhydrique, acide sulfurique',
    contexte: '<p>Calculer la concentration en ions HO<sup>−</sup> dans quatre situations. K<sub>e</sub> = 1,0 × 10<sup>−14</sup>.</p>',
    parties: [
      sc(`1. Quand ${H3O} = 2,0 × 10<sup>${M}4</sup> ${UNITE}.`, `${HO} =`, HOde(2e-4), UNITE, 2,
        demo([`${HO} = <span class="som-fr"><span>${KE}</span><span>${H3O}</span></span> = <span class="som-fr"><span>10<sup>${M}14</sup></span><span>2,0 × 10<sup>${M}4</sup></span></span>`, `= <span class="c">5,0 × 10<sup>${M}11</sup> ${UNITE}</span>`])),
      sc('2. Quand le pH vaut 9,5.', `${HO} =`, HOde(Math.pow(10, -9.5)), UNITE, 2,
        demo([`${HO} = <span class="som-fr"><span>${KE}</span><span>10<sup>${M}pH</sup></span></span> = <span class="som-fr"><span>10<sup>${M}14</sup></span><span>10<sup>${M}9,5</sup></span></span>`, `= <span class="c">3,2 × 10<sup>${M}5</sup> ${UNITE}</span>`]),
        { diag: v => (TAB.proche(v, Math.pow(10, -9.5), .03) ? `C'est ${H3O} ; il reste à diviser ${KE} par cette valeur.` : null) }),
      sc('3. Quand n = 7,0 × 10<sup>−3</sup> mol de chlorure d\'hydrogène HCl(g) a été dissoute dans 0,35 L d\'eau.', `${HO} =`, HOde(7e-3 / .35), UNITE, 2,
        demo(['HCl + H<sub>2</sub>O → H<sub>3</sub>O<sup>+</sup> + Cl<sup>−</sup> (acide fort)', `n<sub>H<sub>3</sub>O<sup>+</sup></sub> = n<sub>HCl</sub> = n`, `${HO} = <span class="som-fr"><span>${KE}</span><span>${H3O}</span></span> = <span class="som-fr"><span>${KE} × V</span><span>n</span></span>`,
          `= <span class="som-fr"><span>10<sup>${M}14</sup> × 0,35</span><span>7,0 × 10<sup>${M}3</sup></span></span>`, `= <span class="c">5,0 × 10<sup>${M}13</sup> ${UNITE}</span>`]),
        { diag: v => (TAB.proche(v, 7e-3 / .35, .03) ? `C'est ${H3O} = n / V ; il faut ensuite ${HO} = ${KE} / ${H3O}.` : TAB.proche(v, 1e-14 / 7e-3, .03) ? 'Calcule d\'abord la concentration : [H<sub>3</sub>O<sup>+</sup>] = n / V.' : null) }),
      sc('4. Quand n = 1,5 × 10<sup>−4</sup> mol d\'acide sulfurique H<sub>2</sub>SO<sub>4</sub> a été dissoute dans 100 mL d\'eau.', `${HO} =`, HOde(2 * 1.5e-4 / .1), UNITE, 2,
        demo(['H<sub>2</sub>SO<sub>4</sub> + 2 H<sub>2</sub>O → 2 H<sub>3</sub>O<sup>+</sup> + SO<sub>4</sub><sup>2−</sup>', '> donc', 'n<sub>H<sub>3</sub>O<sup>+</sup></sub> = 2n',
          `${HO} = <span class="som-fr"><span>${KE} × V</span><span>2n</span></span> = <span class="som-fr"><span>10<sup>${M}14</sup> × 0,100</span><span>2 × 1,5 × 10<sup>${M}4</sup></span></span>`, `= <span class="c">3,3 × 10<sup>${M}12</sup> ${UNITE}</span>`]),
        { diag: v => (TAB.proche(v, HOde(1.5e-4 / .1), .03) ? 'L\'acide sulfurique libère deux ions H<sub>3</sub>O<sup>+</sup> par molécule : n<sub>H₃O⁺</sub> = 2n.' : null) }),
    ] });

  EX.push({ id: 'E3', groupe: 'forts', titre: 'Exercice 3 : solution d\'hydroxyde de sodium', desc: 'Dissolution de la soude, [HO<sup>−</sup>], pH',
    contexte: `<p>Une masse m = 4,0 mg d'hydroxyde de sodium NaOH(s) est dissoute dans un petit volume d'eau et complétée à V = 100 mL avec de l'eau.</p><p>Données : M<sub>H</sub> = 1 g·mol<sup>${M}1</sup> ; M<sub>O</sub> = 16 g·mol<sup>${M}1</sup> ; M<sub>Na</sub> = 23 g·mol<sup>${M}1</sup>.</p>`,
    parties: [
      ch('1. Quelle est la réaction de dissolution de l\'hydroxyde de sodium dans l\'eau ?', [['ok', `NaOH(s) → Na<sup>+</sup>(aq) + ${HOm}(aq)`], ['h', 'NaOH(s) → Na<sup>+</sup>(aq) + O<sup>2−</sup>(aq) + H<sup>+</sup>(aq)'], ['m', 'NaOH(s) → NaOH(aq)']], 'ok',
        `<p class="ph-calc">NaOH(s) → Na<sup>+</sup>(aq) + ${HOm}(aq)</p>`, { indices: { m: 'NaOH n\'existe pas dans l\'eau : la soude est une base forte, sous forme de HO<sup>−</sup>.', h: 'L\'ion hydroxyde HO<sup>−</sup> reste entier.' } }),
      sc('2. Calcule la quantité de matière n de NaOH introduite.', 'n =', 4e-3 / 40, 'mol', 2,
        demo(['n = <span class="som-fr"><span>m</span><span>M(NaOH)</span></span> = <span class="som-fr"><span>4,0 × 10<sup>−3</sup></span><span>23 + 16 + 1</span></span>', '= <span class="c">1,0 × 10<sup>−4</sup> mol</span>']),
        { diag: v => (TAB.proche(v, 4 / 40, .03) ? 'La masse doit être en grammes : 4,0 mg = 4,0 × 10<sup>−3</sup> g.' : null) }),
      sc(`Déduis-en ${HO}.`, `${HO} =`, 1e-3, UNITE, 2,
        demo(['> la réaction est totale : la quantité de HO<sup>−</sup> formée est n', `${HO} = <span class="som-fr"><span>n</span><span>V</span></span> = <span class="som-fr"><span>1,0 × 10<sup>−4</sup></span><span>100 × 10<sup>−3</sup></span></span>`, `= <span class="c">1,0 × 10<sup>${M}3</sup> ${UNITE}</span>`]),
        { diag: v => (TAB.proche(v, 1e-6, .03) ? 'Le volume doit être en litres : 100 mL = 0,100 L.' : null) }),
      nb('3. Déduis-en le pH de la solution.', 'pH =', 11, .051, demo([`pH = ${M}log ${H3O} = ${M}log(${KE} / ${HO})`, `= ${M}log(10<sup>${M}14</sup> / 1,0 × 10<sup>${M}3</sup>)`, '= <span class="c">11</span>']),
        { diag: v => (Math.abs(v - 3) < .06 ? `Tu as calculé ${M}log ${HO}. Il faut ${H3O} = ${KE} / ${HO}.` : null) }),
    ] });

  /* ============================================================
     ACIDES FAIBLES, Ka, FORCE (exercices 4, 8 à 12)
     ============================================================ */
  const n4 = .5 / 176, xf4 = Math.pow(10, -2.9) * .2;
  EX.push({ id: 'E4', groupe: 'faibles', titre: 'Exercice 4 : vitamine C', desc: 'Tableau d\'avancement, avancement final à partir du pH',
    contexte: `<p>La vitamine C, ou acide ascorbique, est un acide faible de formule C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>. On dissout une masse de 0,50 g d'acide ascorbique dans 0,20 L d'eau.</p><p>Données : M<sub>H</sub> = 1 g·mol<sup>${M}1</sup> ; M<sub>O</sub> = 16 g·mol<sup>${M}1</sup> ; M<sub>C</sub> = 12 g·mol<sup>${M}1</sup>.</p>`,
    parties: [
      ch('1. Quelle est l\'équation de la réaction entre l\'acide ascorbique et l\'eau ?', [['ok', `C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> + H<sub>2</sub>O ⇄ C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>${M}</sup> + ${H3Op}`], ['t', `C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> + H<sub>2</sub>O → C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>${M}</sup> + ${H3Op}`], ['b', `C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> + H<sub>2</sub>O ⇄ C<sub>6</sub>H<sub>9</sub>O<sub>6</sub><sup>+</sup> + ${HOm}`]], 'ok',
        `<p class="ph-calc">C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> + H<sub>2</sub>O ⇄ C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>${M}</sup> + ${H3Op}</p><p>Acide faible : réaction équilibrée.</p>`,
        { indices: { t: 'Acide faible : la réaction n\'est pas totale, flèche ⇄.', b: 'Un acide cède un proton à l\'eau.' } }),
      sc('2. Calcule la quantité initiale d\'acide ascorbique (3 chiffres significatifs).', 'n<sub>0</sub> =', n4, 'mol', 3,
        demo(['n<sub>0</sub> = <span class="som-fr"><span>m<sub>C₆H₈O₆</sub></span><span>M<sub>C₆H₈O₆</sub></span></span> = <span class="som-fr"><span>0,50</span><span>6 × 12 + 8 + 6 × 16</span></span>', '= <span class="c">2,84 × 10<sup>−3</sup> mol</span>']), { rel: .01 }),
      tableauAcide('C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>', `C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>${M}</sup>`, '2,84 × 10<sup>−3</sup>'),
      sc('Le pH de la solution vaut 2,9. Détermine l\'avancement final x<sub>f</sub>.', `${xf} =`, xf4, 'mol', 2,
        demo([`${xf} = n<sub>H₃O⁺</sub> = ${H3O} × V`, `= 10<sup>${M}pH</sup> × V = 10<sup>${M}2,9</sup> × 0,2`, `= <span class="c">2,5 × 10<sup>${M}4</sup> mol</span>`]),
        { diag: v => (TAB.proche(v, Math.pow(10, -2.9), .03) ? `C'est ${H3O} ; multiplie par V pour avoir une quantité de matière.` : null) }),
      sc('3. Déduis-en [C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>].', '[C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>] =', (n4 - xf4) / .2, UNITE, 2,
        demo(['[C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>] = <span class="som-fr"><span>n<sub>0</sub> − x<sub>f</sub></span><span>V</span></span> = <span class="som-fr"><span>2,84 × 10<sup>−3</sup> − 2,5 × 10<sup>−4</sup></span><span>0,2</span></span>', `= <span class="c">1,3 × 10<sup>${M}2</sup> ${UNITE}</span>`]),
        { diag: v => (TAB.proche(v, n4 / .2, .03) ? 'Une partie de l\'acide a réagi : retire x<sub>f</sub>.' : null) }),
      sc('Et [C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>−</sup>] ?', '[C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>−</sup>] =', Math.pow(10, -2.9), UNITE, 2,
        demo([`[C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>${M}</sup>] = ${H3O} = 10<sup>${M}pH</sup>`, `= 10<sup>${M}2,9</sup> = <span class="c">1,3 × 10<sup>${M}3</sup> ${UNITE}</span>`])),
    ] });

  EX.push({ id: 'E8', groupe: 'faibles', titre: 'Exercice 8 : déterminer une constante d\'acidité', desc: 'K<sub>a</sub> et pK<sub>a</sub> de l\'acide nitreux, prédominance',
    contexte: `<p>L'acide nitreux HNO<sub>2</sub> est un acide faible. On introduit de l'acide nitreux dans une solution ; on mesure [HNO<sub>2</sub>] = 1,9 × 10<sup>${M}4</sup> ${UNITE} et ${H3O} = 3,1 × 10<sup>${M}4</sup> ${UNITE}.</p>`,
    parties: [
      ch('1. Quelle est l\'équation de la réaction de l\'acide nitreux avec l\'eau ?', [['ok', `HNO<sub>2</sub> + H<sub>2</sub>O ⇄ NO<sub>2</sub><sup>${M}</sup> + ${H3Op}`], ['t', `HNO<sub>2</sub> + H<sub>2</sub>O → NO<sub>2</sub><sup>${M}</sup> + ${H3Op}`], ['n', `HNO<sub>2</sub> + H<sub>2</sub>O ⇄ NO<sub>3</sub><sup>${M}</sup> + ${H3Op}`]], 'ok',
        `<p class="ph-calc">HNO<sub>2</sub> + H<sub>2</sub>O ⇄ NO<sub>2</sub><sup>${M}</sup> + ${H3Op}</p>`, { indices: { t: 'Acide faible : flèche ⇄.', n: 'L\'acide perd seulement un H<sup>+</sup> : NO<sub>2</sub><sup>−</sup>.' } }),
      sc(`2. Détermine la constante d'acidité ${KA} du couple HNO<sub>2</sub> / NO<sub>2</sub><sup>${M}</sup>.`, `${KA} =`, 3.1e-4 * 3.1e-4 / 1.9e-4, '', 2,
        demo([`${KA} = <span class="som-fr"><span>[NO<sub>2</sub><sup>${M}</sup>] × ${H3O}</span><span>[HNO<sub>2</sub>]</span></span>`, '> d\'après la réaction, on a fabriqué autant de NO<sub>2</sub><sup>−</sup> que de H<sub>3</sub>O<sup>+</sup> : [NO<sub>2</sub><sup>−</sup>] = [H<sub>3</sub>O<sup>+</sup>]',
          `${KA} = <span class="som-fr"><span>${H3O}<sup>2</sup></span><span>[HNO<sub>2</sub>]</span></span> = <span class="som-fr"><span>(3,1 × 10<sup>${M}4</sup>)<sup>2</sup></span><span>1,9 × 10<sup>${M}4</sup></span></span>`, `= <span class="c">5,1 × 10<sup>${M}4</sup></span>`]),
        { diag: v => (TAB.proche(v, 3.1e-4 / 1.9e-4, .03) ? `[NO<sub>2</sub><sup>${M}</sup>] = ${H3O} : le numérateur est ${H3O}<sup>2</sup>.` : TAB.proche(v, 1.9e-4 / (3.1e-4 * 3.1e-4), .03) ? 'C\'est l\'inverse : les produits au numérateur.' : null),
          indice: `Que vaut [NO<sub>2</sub><sup>${M}</sup>] ? Regarde les coefficients de la réaction.` }),
      nb(`3. Déduis-en le ${PKA} de ce couple (une décimale).`, `${PKA} =`, -Math.log10(3.1e-4 * 3.1e-4 / 1.9e-4), .051, demo([`${PKA} = ${M}log ${KA} = ${M}log(5,1 × 10<sup>${M}4</sup>)`, '= <span class="c">3,3</span>']),
        { diag: v => FAB.diagPKa(v, 3.29, 5.06e-4) }),
      FAB.partiePredo({ pKa: [3.3], esp: ['HNO<sub>2</sub>', `NO<sub>2</sub><sup>${M}</sup>`], q: '4. Complète le diagramme de prédominance.', solution: `HNO<sub>2</sub> pour pH < 3,3 ; NO<sub>2</sub><sup>${M}</sup> pour pH > 3,3.` }),
      ch('5. Le pH d\'une solution d\'acide nitreux est de 5,5. Sous quelle forme est présent majoritairement cet acide ?', [['b', `sous sa forme basique NO<sub>2</sub><sup>${M}</sup>`], ['a', 'sous sa forme acide HNO<sub>2</sub>']], 'b',
        `<p>À pH = 5,5 (> ${PKA} = 3,3), cet acide est présent majoritairement sous sa forme basique NO<sub>2</sub><sup>${M}</sup>.</p>`, { indices: { a: '5,5 > 3,3 : à droite du pK<sub>a</sub>.' } }),
    ] });

  EX.push({ id: 'E9', groupe: 'faibles', titre: 'Exercice 9 : estimer la force d\'un acide', desc: 'Acide paratoluènesulfonique : x<sub>f</sub> et x<sub>max</sub>',
    contexte: `<p>La dissolution d'un échantillon de quantité n<sub>0</sub> = 10 mmol d'acide paratoluènesulfonique, noté TsOH, dans une quantité d'eau suffisante pour former une solution de volume V<sub>0</sub> = 1,0 L, mène à une solution de pH = 2,0.</p><p>Déterminer si l'acide paratoluènesulfonique est un acide fort.</p>`,
    parties: [
      tableauAcide('TsOH', `TsO<sup>${M}</sup>`, 'n<sub>0</sub>', { q: 'Complète le tableau d\'avancement de la réaction de TsOH avec l\'eau.' }),
      sc('Calcule l\'avancement final x<sub>f</sub>.', `${xf} =`, 1e-2, 'mol', 2,
        demo([`${H3O}<sub>éq</sub> = 10<sup>${M}pH</sup> = 10<sup>${M}2</sup> ${UNITE}`, `${xf} = n<sub>H₃O⁺</sub> = ${H3O} × V<sub>0</sub> = 1,0 × 10<sup>${M}2</sup> × 1,0`, `= <span class="c">1,0 × 10<sup>${M}2</sup> mol = 10 mmol</span>`]), { sansCalculatrice: true }),
      ch('Conclusion :', [['f', 'x<sub>f</sub> = n<sub>0</sub> = x<sub>max</sub> : l\'acide paratoluènesulfonique est un acide fort'], ['fa', 'x<sub>f</sub> < x<sub>max</sub> : c\'est un acide faible']], 'f',
        '<p>x<sub>f</sub> = 10 mmol = n<sub>0</sub> = x<sub>max</sub> : la réaction est totale, l\'acide paratoluènesulfonique est un acide fort.</p>', { indices: { fa: 'Compare x<sub>f</sub> = 10 mmol et n<sub>0</sub> = 10 mmol.' } }),
    ] });

  EX.push({ id: 'E10', groupe: 'faibles', titre: 'Exercice 10 : comparer la force de deux acides', desc: 'K<sub>a</sub> et pK<sub>a</sub> : HCOOH et HClO',
    contexte: `<p>La constante d'acidité du couple HCOOH(aq) / HCOO<sup>${M}</sup>(aq) vaut ${KA} = 1,7 × 10<sup>${M}4</sup>. Le ${PKA} associé à l'acide hypochloreux HClO vaut 7,4.</p>`,
    parties: [
      ch('1. Nomme l\'acide carboxylique de formule HCOOH.', [['m', 'acide méthanoïque'], ['e', 'acide éthanoïque'], ['f', 'méthanal']], 'm', '<p>HCOOH : acide méthanoïque (un seul carbone).</p>',
        { colonne: false, indices: { e: 'L\'acide éthanoïque a deux carbones : CH<sub>3</sub>COOH.', f: 'Le méthanal est un aldéhyde, HCHO.' } }),
      sc(`2. Calcule ${KA} du couple HClO / ClO<sup>${M}</sup>.`, `${KA} =`, Math.pow(10, -7.4), '', 2, demo([`${KA}<sub>2</sub> = 10<sup>${M}${PKA}</sup> = 10<sup>${M}7,4</sup>`, `= <span class="c">4,0 × 10<sup>${M}8</sup></span>`]),
        { diag: v => FAB.diagKa(v, Math.pow(10, -7.4), 7.4) }),
      ch('Quel est l\'acide le plus fort ?', [['m', 'HCOOH'], ['h', 'HClO']], 'm', `<p>${KA}<sub>1</sub> = 1,7 × 10<sup>${M}4</sup> > ${KA}<sub>2</sub> = 4,0 × 10<sup>${M}8</sup>, donc HCOOH est un acide plus fort que HClO.</p>`,
        { colonne: false, indices: { h: 'L\'acide le plus fort a la plus grande K<sub>a</sub>.' } }),
    ] });

  EX.push({ id: 'E11', groupe: 'faibles', titre: 'Exercice 11 : comparer la force de deux bases', desc: 'Bases conjuguées de HIO et HCN',
    contexte: `<p>Les constantes d'acidité de l'acide hypoiodeux HIO et de l'acide cyanhydrique HCN ont pour valeurs respectives ${KA}<sub>1</sub> = 2,5 × 10<sup>${M}11</sup> et ${KA}<sub>2</sub> = 4,9 × 10<sup>${M}10</sup>.</p>`,
    parties: [
      ch('1. Quelles sont les bases conjuguées de HIO et de HCN ?', [['ok', `IO<sup>${M}</sup> et CN<sup>${M}</sup>`], ['p', 'H<sub>2</sub>IO<sup>+</sup> et H<sub>2</sub>CN<sup>+</sup>'], ['h', `HO<sup>${M}</sup> et HO<sup>${M}</sup>`]], 'ok',
        `<p>Base conjuguée de HIO : IO<sup>${M}</sup> (${KA}<sub>1</sub>) ; de HCN : CN<sup>${M}</sup> (${KA}<sub>2</sub>).</p>`, { indices: { p: 'La base conjuguée a perdu un H<sup>+</sup>.', h: 'Chaque acide a sa propre base conjuguée.' } }),
      ch('2. Quelle est la base la plus forte ?', [['io', `IO<sup>${M}</sup>`], ['cn', `CN<sup>${M}</sup>`]], 'io',
        `<p>${KA}<sub>2</sub> > ${KA}<sub>1</sub> donc HCN est un acide plus fort que HIO, donc IO<sup>${M}</sup> est une base plus forte que CN<sup>${M}</sup>.</p>`,
        { colonne: false, indices: { cn: 'HCN est l\'acide le plus fort : sa base conjuguée est la plus faible.' } }),
    ] });

  const h12 = Math.pow(10, -2.83), c12 = 1.6e-2;
  EX.push({ id: 'E12', groupe: 'faibles', titre: 'Exercice 12 : acide fort ou faible', desc: 'Acide glycolique : tableau, concentrations, τ, K<sub>a</sub>',
    contexte: `<p>Une solution d'acide glycolique AH de concentration c = 1,6 × 10<sup>${M}2</sup> ${UNITE}, utilisée dans des cosmétiques, dont les masques pour la peau, a un pH égal à 2,83.</p>`,
    parties: [
      nb('a. Si l\'acide AH était fort, quel serait le pH de la solution (une décimale) ?', 'pH =', pHde(c12), .051, demo([`pH = ${M}log ${H3O} = ${M}log c = ${M}log(1,6 × 10<sup>${M}2</sup>)`, '= <span class="c">1,8</span>', '> pH réel = 2,83 > 1,8 : ce n\'est pas un acide fort']),
        { diag: v => diagPH(v, pHde(c12), c12) }),
      ch('b. Quelle est l\'équation de la réaction entre l\'acide glycolique et l\'eau ?', [['ok', `AH + H<sub>2</sub>O ⇄ A<sup>${M}</sup> + ${H3Op}`], ['t', `AH + H<sub>2</sub>O → A<sup>${M}</sup> + ${H3Op}`]], 'ok',
        `<p class="ph-calc">AH + H<sub>2</sub>O ⇄ A<sup>${M}</sup> + ${H3Op}</p>`, { indices: { t: 'Le pH montre que la réaction n\'est pas totale.' } }),
      tableauAcide('AH', `A<sup>${M}</sup>`, 'c × V', { q: 'c. Complète le tableau d\'avancement (volume V).' }),
      sc(`d. Calcule ${H3O}<sub>éq</sub> (3 chiffres significatifs).`, `${H3O} =`, h12, UNITE, 3, demo([`pH = ${M}log(${H3O} / c°)`, `⟺ ${H3O}<sub>éq</sub> = c° × 10<sup>${M}pH</sup> = 1 × 10<sup>${M}2,83</sup>`, `= <span class="c">1,48 × 10<sup>${M}3</sup> ${UNITE}</span>`, `> d'après le tableau, [A<sup>${M}</sup>]<sub>éq</sub> = ${H3O}<sub>éq</sub> = 1,48 × 10<sup>${M}3</sup> ${UNITE}`]), { rel: .01 }),
      sc('Calcule [AH]<sub>éq</sub> (3 chiffres significatifs).', '[AH] =', c12 - h12, UNITE, 3,
        demo([`[AH]<sub>éq</sub> = <span class="som-fr"><span>c × V ${M} ${xf}</span><span>V</span></span> = c ${M} <span class="som-fr"><span>${xf}</span><span>V</span></span> = c ${M} ${H3O}<sub>éq</sub>`, `= 1,6 × 10<sup>${M}2</sup> ${M} 1,48 × 10<sup>${M}3</sup>`, `= <span class="c">1,45 × 10<sup>${M}2</sup> ${UNITE}</span>`]),
        { rel: .01, diag: v => (TAB.proche(v, c12, .02) ? `Une partie de AH a réagi : [AH] = c ${M} ${H3O}.` : null) }),
      nb('e. Calcule le taux d\'avancement final τ<sub>f</sub> (deux chiffres significatifs).', 'τ<sub>f</sub> =', h12 / c12, 0, demo([`τ<sub>f</sub> = <span class="som-fr"><span>${xf}</span><span>${xm}</span></span>`, '> x<sub>max</sub> = c V (AH a disparu) ; x<sub>f</sub> = [H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> × V',
        `τ<sub>f</sub> = <span class="som-fr"><span>${H3O}<sub>éq</sub> × V</span><span>c × V</span></span> = <span class="som-fr"><span>1,48 × 10<sup>${M}3</sup></span><span>1,6 × 10<sup>${M}2</sup></span></span>`, '= <span class="c">0,093</span>', '> τ<sub>f</sub> < 1 : ce n\'est pas une réaction totale, AH est un acide faible']),
        { tol: undefined, rel: .03, affiche: '0,093', diag: v => (TAB.proche(v, c12 / h12, .03) ? 'C\'est l\'inverse : τ = x<sub>f</sub> / x<sub>max</sub>.' : null) }),
      ch('Que peut-on en conclure pour l\'acide AH ?', [['fa', 'τ<sub>f</sub> < 1 : réaction non totale, AH est un acide faible'], ['f', 'AH est un acide fort']], 'fa', '<p>τ<sub>f</sub> < 1 : ce n\'est pas une réaction totale, AH est donc un acide faible.</p>', { indices: { f: 'Pour un acide fort, la réaction avec l\'eau est totale : τ<sub>f</sub> serait égal à 1. Ici, τ<sub>f</sub> = 0,093.' } }),
      sc(`f. Calcule la constante d'acidité ${KA} du couple AH / A<sup>${M}</sup>.`, `${KA} =`, h12 * h12 / (c12 - h12), '', 2,
        demo([`${KA} = <span class="som-fr"><span>[A<sup>${M}</sup>] × ${H3O}</span><span>[AH]</span></span> = <span class="som-fr"><span>(1,48 × 10<sup>${M}3</sup>)<sup>2</sup></span><span>1,45 × 10<sup>${M}2</sup></span></span>`, `= <span class="c">1,5 × 10<sup>${M}4</sup></span>`]),
        { diag: v => (TAB.proche(v, h12 * h12 / c12, .02) ? 'Au dénominateur : [AH] = 1,45 × 10<sup>−2</sup>, pas c.' : null) }),
      ch('Que penser de la précision de cette détermination ?', [['ok', 'elle dépend de la précision de la mesure du pH (les pH-mètres sont souvent peu précis) et de celle de la concentration c'], ['p', 'elle est parfaite : le calcul est exact']], 'ok',
        '<p>La précision dépend de celle de la mesure du pH (les pH-mètres sont souvent peu précis) et de celle de la concentration c.</p>', { indices: { p: 'Le calcul utilise un pH mesuré et une concentration connue avec une incertitude : le résultat en a une aussi.' } }),
    ] });

  /* ============================================================
     DIAGRAMMES DE PRÉDOMINANCE ET DE DISTRIBUTION (exercices 5 à 7, 13 à 15)
     ============================================================ */
  EX.push({ id: 'E5', groupe: 'diagrammes', titre: 'Exercice 5 : couple de l\'ammoniac', desc: 'Diagramme de prédominance, effet d\'un ajout d\'acide',
    contexte: `<p>Le ${PKA} du couple NH<sub>4</sub><sup>+</sup> / NH<sub>3</sub> est 9,2.</p>`,
    parties: [
      FAB.partiePredo({ pKa: [9.2], esp: ['NH<sub>4</sub><sup>+</sup>', 'NH<sub>3</sub>'], q: '1. Complète son diagramme de prédominance.', solution: FAB.predo({ pKa: [9.2], esp: ['NH<sub>4</sub><sup>+</sup>', 'NH<sub>3</sub>'], marques: [11] }) }),
      ch('2. Quelle est la forme prédominante du couple quand pH = 11 ?', [['b', 'NH<sub>3</sub>'], ['a', 'NH<sub>4</sub><sup>+</sup>']], 'b', '<p>Quand pH = 11 (> 9,2), NH<sub>3</sub> prédomine.</p>', { indices: { a: '11 > 9,2 : à droite du pK<sub>a</sub>, c\'est la forme basique du couple qui prédomine.' }, colonne: false }),
      ch('3. On ajoute de l\'acide chlorhydrique jusqu\'à pH = 10. La concentration en ions NH<sub>4</sub><sup>+</sup> :', [['a', 'augmente'], ['d', 'diminue']], 'a',
        '<p>Le pH diminue (on se rapproche de la zone de NH<sub>4</sub><sup>+</sup>), donc [NH<sub>4</sub><sup>+</sup>] augmente : les ions H<sub>3</sub>O<sup>+</sup> ajoutés transforment NH<sub>3</sub> en NH<sub>4</sub><sup>+</sup>.</p>',
        { colonne: false, indices: { d: 'Le pH diminue : on se déplace vers la gauche du diagramme, vers NH<sub>4</sub><sup>+</sup>.' } }),
    ] });

  EX.push({ id: 'E6', groupe: 'diagrammes', titre: 'Exercice 6 : acide éthanoïque', desc: 'Forme prédominante, atteindre pH = pK<sub>a</sub>',
    contexte: `<p>Une solution aqueuse d'acide éthanoïque CH<sub>3</sub>COOH / CH<sub>3</sub>COO<sup>${M}</sup> possède un pH égal à 3,2. Le ${PKA} du couple vaut 4,8.</p>`,
    parties: [
      FAB.partiePredo({ pKa: [4.8], esp: ['CH<sub>3</sub>COOH', `CH<sub>3</sub>COO<sup>${M}</sup>`], q: '1. Complète le diagramme de prédominance du couple.', solution: FAB.predo({ pKa: [4.8], esp: ['CH<sub>3</sub>COOH', `CH<sub>3</sub>COO<sup>${M}</sup>`], marques: [3.2] }) }),
      ch('2. Quelle est la forme prédominante dans la solution ?', [['a', 'CH<sub>3</sub>COOH'], ['b', `CH<sub>3</sub>COO<sup>${M}</sup>`]], 'a', `<p>À pH = 3,2, CH<sub>3</sub>COOH prédomine (pH < ${PKA}).</p>`, { indices: { b: '3,2 < 4,8 : à gauche du pK<sub>a</sub>, c\'est la forme acide du couple qui prédomine.' }, colonne: false }),
      ch(`3. Faut-il ajouter un acide ou une base pour que le pH prenne la valeur du ${PKA} ?`, [['b', 'une base'], ['a', 'un acide']], 'b', '<p>Il faut ajouter une base pour faire remonter le pH de 3,2 à 4,8.</p>', { indices: { a: 'Un acide ferait encore baisser le pH ; il faut passer de 3,2 à 4,8.' }, colonne: false }),
      ch('4. Quelle est alors la forme majoritaire ?', [['e', `aucune : [CH<sub>3</sub>COOH] = [CH<sub>3</sub>COO<sup>${M}</sup>]`], ['a', 'CH<sub>3</sub>COOH'], ['b', `CH<sub>3</sub>COO<sup>${M}</sup>`]], 'e',
        `<p>Si pH = ${PKA}, il n'y a pas de forme majoritaire : [CH<sub>3</sub>COOH] = [CH<sub>3</sub>COO<sup>${M}</sup>].</p>`, { indices: { a: 'CH<sub>3</sub>COOH prédomine seulement si pH < pK<sub>a</sub> ; ici, pH = pK<sub>a</sub>.', b: 'CH<sub>3</sub>COO<sup>−</sup> prédomine seulement si pH > pK<sub>a</sub> ; ici, pH = pK<sub>a</sub>.' } }),
    ] });

  EX.push({ id: 'E7', groupe: 'diagrammes', titre: 'Exercice 7 : espèce prédominante', desc: 'Acide lactique dans le lait',
    contexte: `<p>L'acide lactique est un acide carboxylique de formule CH<sub>3</sub>–CH(OH)–CO<sub>2</sub>H. Il s'agit d'un acide faible. Le ${PKA} du couple vaut 3,9.</p>`,
    parties: [
      ch('1. Quelle est la formule de la base conjuguée de l\'acide lactique ?', [['ok', `CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup>`], ['oh', 'CH<sub>3</sub>–CH(O<sup>−</sup>)–CO<sub>2</sub>H'], ['p', 'CH<sub>3</sub>–CH(OH)–CO<sub>2</sub>H<sub>2</sub><sup>+</sup>']], 'ok',
        `<p>CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup> : c'est le H du groupe carboxyle qui part.</p>`, { indices: { oh: 'Le H acide est celui du groupe carboxyle –CO<sub>2</sub>H, pas celui du groupe hydroxyle.', p: 'La base conjuguée a un H de moins.' } }),
      FAB.partiePredo({ pKa: [3.9], esp: ['CH<sub>3</sub>–CH(OH)–CO<sub>2</sub>H', `CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup>`], q: '2. Complète le diagramme de prédominance de ce couple.',
        solution: FAB.predo({ pKa: [3.9], esp: ['CH<sub>3</sub>–CH(OH)–CO<sub>2</sub>H', `CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup>`], marques: [6.5] }) }),
      ch('3. Le pH du lait frais est voisin de 6,5. Sous quelle forme l\'acide lactique y est-il majoritairement présent ?', [['b', `sous sa forme basique CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup>`], ['a', 'sous sa forme acide CH<sub>3</sub>–CH(OH)–CO<sub>2</sub>H']], 'b',
        `<p>Pour pH = 6,5 (> 3,9), l'acide lactique est majoritairement présent sous sa forme basique CH<sub>3</sub>–CH(OH)–CO<sub>2</sub><sup>${M}</sup>.</p>`, { indices: { a: '6,5 > 3,9 : à droite du pK<sub>a</sub>, c\'est la forme basique qui prédomine.' } }),
    ] });

  const AL = { pKa: [2.3, 9.7], esp: [CAT, ZW, AN] };
  EX.push({ id: 'E13', groupe: 'diagrammes', titre: 'Exercice 13 : un acide aminé', desc: 'Alanine : zwitterion, couples, diagramme à trois domaines',
    contexte: `<p>L'alanine est un des acides aminés les plus fréquents dans les protéines. À pH = 7, elle existe sous la forme d'un zwitterion dont la formule semi-développée est donnée ci-dessous.</p><div class="fab-figs">${FAB.alanine(1)}</div>`,
    parties: [
      ch('a. Quel est l\'acide conjugué du zwitterion ?', [['c', CAT], ['a', AN]], 'c', `<div class="fab-figs"><figure>${FAB.alanine(2)}<figcaption>acide conjugué : le groupe COO<sup>−</sup> a capté un H<sup>+</sup></figcaption></figure></div>`, { indices: { a: 'Cette espèce a perdu un H<sup>+</sup> : c\'est la base conjuguée du zwitterion. Son acide conjugué a gagné un H<sup>+</sup>.' } }),
      ch('Quelle est sa base conjuguée ?', [['a', AN], ['c', CAT]], 'a', `<div class="fab-figs"><figure>${FAB.alanine(0)}<figcaption>base conjuguée : le groupe NH<sub>3</sub><sup>+</sup> a perdu un H<sup>+</sup></figcaption></figure></div>`, { indices: { c: 'Cette espèce a gagné un H<sup>+</sup> : c\'est l\'acide conjugué du zwitterion. Sa base conjuguée a perdu un H<sup>+</sup>.' } }),
      ch('b. Comment appelle-t-on une espèce comme le zwitterion, qui appartient à deux couples (acide de l\'un, base de l\'autre) ?', [['amph', 'une espèce amphotère'], ['f', 'un acide fort'], ['s', 'un ion spectateur']], 'amph',
        `<p>Couples : ${CAT} / ${ZW} et ${ZW} / ${AN}. Le zwitterion est une espèce amphotère.</p>`, { indices: { f: 'Un acide fort réagit totalement avec l\'eau. Le zwitterion, lui, peut céder ou capter un H<sup>+</sup>.', s: 'Un ion spectateur ne réagit pas. Le zwitterion, lui, peut céder ou capter un H<sup>+</sup>.' }, colonne: false }),
      ch('c. Les pK<sub>a</sub> valent 2,3 et 9,7. Sachant que les acides carboxyliques R–COOH sont plus forts que les ions carboxylammonium R–NH<sub>3</sub><sup>+</sup>, quelle attribution est juste ?', [
        ['ok', 'pK<sub>a</sub>(R–COOH / R–COO<sup>−</sup>) = 2,3 ; pK<sub>a</sub>(R–NH<sub>3</sub><sup>+</sup> / R–NH<sub>2</sub>) = 9,7'], ['inv', 'pK<sub>a</sub>(R–COOH / R–COO<sup>−</sup>) = 9,7 ; pK<sub>a</sub>(R–NH<sub>3</sub><sup>+</sup> / R–NH<sub>2</sub>) = 2,3']], 'ok',
        '<p>L\'acide le plus fort a le pK<sub>a</sub> le plus petit : pK<sub>a</sub>(R–COOH) = 2,3 et pK<sub>a</sub>(R–NH<sub>3</sub><sup>+</sup>) = 9,7.</p>', { indices: { inv: 'L\'acide le plus fort a le plus petit pK<sub>a</sub>.' } }),
      FAB.partiePredo(Object.assign({ q: 'd. Complète le diagramme de prédominance de ces couples.', solution: FAB.predo(Object.assign({ marques: [7] }, AL)) }, AL)),
      ch('Le zwitterion est-il bien l\'espèce prédominante à pH = 7 ?', [['oui', 'oui : 2,3 < 7 < 9,7'], ['non', 'non']], 'oui', '<p>2,3 < 7 < 9,7 : le zwitterion est bien l\'espèce prédominante à pH = 7.</p>', { indices: { non: 'Place pH = 7 sur le diagramme : il est entre pK<sub>a1</sub> = 2,3 et pK<sub>a2</sub> = 9,7, dans la zone du zwitterion.' }, colonne: false }),
    ] });

  // exercice 14 : diagramme de distribution du BBT en concentrations (× 10⁻⁵ mol·L⁻¹), courbes de l'énoncé
  const BBT = { pKa: [7.2], k: 1.25, conc: 2.7, ymax: 3, pasY: .5, xmin: 4, xmax: 10, uniteY: '× 10⁻⁵ mol·L⁻¹', noms: ['[HIn]<sub>éq</sub>', `[In<sup>${M}</sup>]<sub>éq</sub>`], aria: 'Concentrations de HIn et In− en fonction du pH' };
  EX.push({ id: 'E14', groupe: 'diagrammes', titre: 'Exercice 14 : zone de virage du BBT', desc: 'Diagramme de distribution en concentrations, zone de virage, pK<sub>a</sub>',
    contexte: `<p>Le BBT est un indicateur coloré dont le couple acide-base est noté HIn / In<sup>${M}</sup>. Sa zone de virage est définie par : 1/10 < [In<sup>${M}</sup>] / [HIn] < 10.</p>
      <p>Diagramme de distribution du BBT ([HIn]<sub>éq</sub> et [In<sup>${M}</sup>]<sub>éq</sub>, en 10<sup>${M}5</sup> ${UNITE}) :</p>${FAB.distrib(BBT)}`,
    parties: [
      ch('a. Que vaut toujours [In<sup>−</sup>] + [HIn] ?', [['ok', '2,7 × 10<sup>−5</sup> mol·L<sup>−1</sup>, la valeur de [HIn] aux pH très acides (où [In<sup>−</sup>] = 0)'], ['100', '100 %'], ['0', '0']], 'ok',
        '<p>On a toujours [In<sup>−</sup>] + [HIn] = 2,7 × 10<sup>−5</sup> mol·L<sup>−1</sup> : la somme des deux espèces fait toujours 100 %, ce qui correspond à la valeur de [HIn] aux pH acides, où [In<sup>−</sup>] = 0.</p>', { indices: { '100': '100 % est une proportion ; ici, on additionne deux concentrations, en mol·L<sup>−1</sup>.', '0': 'L\'indicateur est toujours dans la solution, sous l\'une ou l\'autre forme : la somme n\'est jamais nulle.' } }),
      sc('Première limite : [In<sup>−</sup>] / [HIn] = 10. Résous le système avec [In<sup>−</sup>] + [HIn] = 2,7 × 10<sup>−5</sup> : calcule [HIn].', '[HIn] =', 2.7e-5 / 11, UNITE, 2,
        demo(['[In<sup>−</sup>] = 10 [HIn]', '> on substitue dans la somme :', '10 [HIn] + [HIn] = 2,7 × 10<sup>−5</sup>', '⟺ [HIn] = 2,7 × 10<sup>−5</sup> / 11', `= <span class="c">0,25 × 10<sup>${M}5</sup> = 2,5 × 10<sup>${M}6</sup> ${UNITE}</span>`, '[In<sup>−</sup>] = 10 × 0,25 × 10<sup>−5</sup> = 2,5 × 10<sup>−5</sup> mol·L<sup>−1</sup>']),
        { diag: v => (TAB.proche(v, 2.7e-6, .03) ? '10 [HIn] + [HIn] = 11 [HIn] : divise par 11, pas par 10.' : null) }),
      nb('Lis sur le diagramme le pH de cette limite (là où [In<sup>−</sup>] = 2,5 × 10<sup>−5</sup>).', 'pH =', 8.0, .15,
        '<p>[In<sup>−</sup>] = 2,5 × 10<sup>−5</sup> mol·L<sup>−1</sup> et [HIn] = 0,25 × 10<sup>−5</sup> mol·L<sup>−1</sup> pour pH = 8,0. Par symétrie, la deuxième limite ([In<sup>−</sup>] / [HIn] = 1/10 : [HIn] = 2,5 × 10<sup>−5</sup>) se lit pour pH = 6,4.</p>', { calc: false }),
      nb('Lis le pH de la deuxième limite, où [HIn] = 2,5 × 10<sup>−5</sup> mol·L<sup>−1</sup>.', 'pH =', 6.4, .15, '<p>La zone de virage est comprise entre 6,4 et 8,0.</p>', { calc: false }),
      nb('b. Pour quelle valeur du pH y a-t-il autant d\'espèce acide que d\'espèce basique ?', 'pH =', 7.2, .15, `<p>pH = 7,2 (pH où les courbes se croisent).</p>`, { calc: false }),
      ch(`Déduis-en le ${PKA} du couple du BBT et justifie.`, [['ok', `${PKA} = 7,2 : si [In<sup>${M}</sup>] = [HIn], ${KA} = ${H3O}, donc ${PKA} = pH`], ['n', `${PKA} = 7, car la solution est neutre`]], 'ok',
        demo([`${KA} = <span class="som-fr"><span>[In<sup>${M}</sup>] × ${H3O}</span><span>[HIn]</span></span>`, `> pour [In<sup>${M}</sup>] = [HIn] :`, `${KA} = ${H3O}`, `⟺ ${M}log ${KA} = ${M}log ${H3O}`, `⟺ ${PKA} = pH = <span class="c">7,2</span>`]), { indices: { n: 'Le pK<sub>a</sub> n\'a pas de lien avec le pH neutre : c\'est le pH pour lequel [In<sup>−</sup>] = [HIn], à lire sur le graphique.' } }),
    ] });

  // exercice 15 : acide phosphorique, distribution en %, courbes numérotées
  const PH3 = { pKa: [2.1, 7.2, 12.3], xmin: 1.5, xmax: 13, numeros: true, aria: 'Diagramme de distribution des espèces de l\'acide phosphorique' };
  const f15 = pH => FAB.fractions(pH, PH3.pKa).map(x => x * 100);
  const H3A = 'H<sub>3</sub>A', H2A = `H<sub>2</sub>A<sup>${M}</sup>`, HA = `HA<sup>2${M}</sup>`, A3 = `A<sup>3${M}</sup>`;
  EX.push({ id: 'E15', groupe: 'diagrammes', titre: 'Exercice 15 : acide phosphorique', desc: 'Triacide : quatre courbes, pK<sub>a</sub>, pourcentages, concentrations',
    contexte: `<p>L'acide phosphorique, de formule H<sub>3</sub>PO<sub>4</sub>, est un triacide noté H<sub>3</sub>A, présent dans les boissons au cola mais également dans les milieux biologiques tels que le sérum, liquide sanguin, ou l'urine. Le diagramme de distribution ci-dessous indique le pourcentage de chaque espèce en solution lorsque le pH varie.</p>${FAB.distrib(PH3)}`,
    parties: [
      ch('a. Quelle espèce correspond à chaque courbe ?', [['ok', `① ${H3A} ; ② ${H2A} ; ③ ${HA} ; ④ ${A3}`], ['inv', `① ${A3} ; ② ${HA} ; ③ ${H2A} ; ④ ${H3A}`]], 'ok',
        `<p>① ${H3A} (espèce présente dans le milieu le plus acide) ; ② ${H2A} ; ③ ${HA} ; ④ ${A3} (espèce présente pour le pH le plus élevé).</p><p>Couples : ${H3A} / ${H2A} ; ${H2A} / ${HA} ; ${HA} / ${A3}.</p>`,
        { indices: { inv: 'La forme la plus riche en H (la plus acide) prédomine aux petits pH, à gauche.' } }),
      ch('b. Quelles espèces ont un caractère amphotère ?', [['ok', `${H2A} et ${HA}`], ['h', `${H3A} et ${A3}`], ['t', 'les quatre']], 'ok', `<p>${H2A} et ${HA} : chacune est la base d'un couple et l'acide d'un autre.</p>`, { indices: { h: 'H<sub>3</sub>A peut seulement céder un H<sup>+</sup> et A<sup>3−</sup> peut seulement en capter un : chacune n\'appartient qu\'à un couple.', t: 'H<sub>3</sub>A ne peut pas capter de H<sup>+</sup> et A<sup>3−</sup> n\'en a plus à céder : elles ne sont pas amphotères.' }, colonne: false }),
      nb(`c. Lis ${PKA}<sub>1</sub> (couple ${H3A} / ${H2A}).`, `${PKA}<sub>1</sub> =`, 2.1, .2, `<p>Les ${PKA} correspondent aux pH pour lesquels les courbes se croisent (pH = ${PKA} quand [acide] = [base]) : ${PKA}<sub>1</sub> = 2,1.</p>`, { calc: false }),
      nb(`Lis ${PKA}<sub>2</sub> (couple ${H2A} / ${HA}).`, `${PKA}<sub>2</sub> =`, 7.2, .2, `<p>${PKA}<sub>2</sub> = 7,2.</p>`, { calc: false }),
      nb(`Lis ${PKA}<sub>3</sub> (couple ${HA} / ${A3}).`, `${PKA}<sub>3</sub> =`, 12.3, .25, `<p>${PKA}<sub>3</sub> ≈ 12,3 (la correction manuscrite lit 12,2).</p>`, { calc: false }),
      nb(`d. Pour quels pH une solution contient-elle 90 % de ${HA} ? Donne d'abord le plus petit.`, 'pH =', 8.2, .2, `<p>Il y a 90 % de ${HA} pour pH = 8,2 …</p>`, { calc: false }),
      nb('Et le plus grand ?', 'pH =', 11.35, .25, `<p>… et pour pH ≈ 11,3 (lecture graphique ; la correction manuscrite lit 11,4).</p>`, { calc: false, affiche: '11,3' }),
      nb(`e. Pourcentage de ${H3A} dans une solution de pH = 3,0 (lecture, à 3 % près).`, '% =', f15(3)[0], 3, `<p>À pH = 3, il y a 11 % de ${H3A}, 89 % de ${H2A} et 0 % des autres.</p>`, { calc: false, affiche: '11' }),
      sc(`La concentration en acide phosphorique apporté vaut c = 0,10 ${UNITE}. Calcule [${H3A}] à pH = 3,0.`, `[${H3A}] =`, .011, UNITE, 2, demo([`[${H3A}] = <span class="som-fr"><span>11</span><span>100</span></span> × c`, `= <span class="c">1,1 × 10<sup>${M}2</sup> ${UNITE}</span>`]), { rel: .05 }),
      sc(`Calcule [${H2A}] à pH = 3,0.`, `[${H2A}] =`, .089, UNITE, 2,
        demo([`[${H2A}] = <span class="som-fr"><span>89</span><span>100</span></span> × c`, `= <span class="c">8,9 × 10<sup>${M}2</sup> ${UNITE}</span>`, `[${HA}] = [${A3}] = 0 ${UNITE}`, `> remarque importante, à retenir : c = 0,10 ${UNITE} = [${H3A}] + [${H2A}] + [${HA}] + [${A3}], car l'ensemble de ces formes représente tout ce qui a été apporté`]), { rel: .03 }),
      ch('f. Sérum (pH = 7,4) : quelles espèces prédominent ?', [['ok', `${H2A} et ${HA}`], ['h', `${H3A} et ${H2A}`], ['a', HA]], 'ok', `<p>Sérum (pH = 7,4) : ${H2A} et ${HA} (courbes ② et ③).</p>`, { indices: { h: 'H<sub>3</sub>A prédomine aux pH inférieurs à 2,1 ; à pH = 7,4, elle a disparu.', a: '7,4 est proche du deuxième pK<sub>a</sub> (7,2) : H<sub>2</sub>A<sup>−</sup> est aussi présente en grande quantité.' }, colonne: false }),
      ch('Urine (pH ≈ 6,0) : quelle espèce prédomine ?', [['ok', H2A], ['h', HA], ['a', H3A]], 'ok', `<p>Urine (pH = 6,0) : ${H2A} prédomine.</p>`, { indices: { h: 'HA<sup>2−</sup> prédomine aux pH supérieurs au deuxième pK<sub>a</sub> (7,2) ; ici, pH ≈ 6,0.', a: 'H<sub>3</sub>A prédomine aux pH inférieurs au premier pK<sub>a</sub> (2,1) ; ici, pH ≈ 6,0.' }, colonne: false }),
      ch('Cola (pH ≈ 2,5) : quelles espèces prédominent ?', [['ok', `${H3A} et ${H2A}`], ['h', H3A], ['a', `${H2A} et ${HA}`]], 'ok', `<p>Cola (pH = 2,5) : ${H3A} et ${H2A} prédominent.</p>`, { indices: { h: '2,5 est proche du premier pK<sub>a</sub> (2,1) : H<sub>2</sub>A<sup>−</sup> est aussi présente en grande quantité.', a: 'HA<sup>2−</sup> n\'apparaît qu\'au voisinage du deuxième pK<sub>a</sub> (7,2), bien au-dessus de 2,5.' }, colonne: false }),
    ] });

  /* ============================================================
     TAMPONS ET CALCUL DU pH (exercices 16 à 18)
     ============================================================ */
  const n0_16 = .100 * .120, n16 = 1e-4, nh3 = (n0_16 - n16) / .2, nh4 = (n0_16 + n16) / .2, ph16 = 9.23 + Math.log10(nh3 / nh4);
  EX.push({ id: 'E16', groupe: 'ph', titre: 'Exercice 16 : tampon ammoniacal', desc: 'Préparer une solution tampon, ajout d\'acide, comparaison avec l\'eau',
    contexte: `<p>On veut préparer V = 200 mL d'une solution tampon S de pH = 9,23 à partir d'un volume V<sub>1</sub> d'une solution d'ammoniac NH<sub>3(aq)</sub> de concentration c<sub>1</sub> = 0,100 ${UNITE} et d'un volume V<sub>2</sub> d'une solution de chlorure d'ammonium (NH<sub>4</sub><sup>+</sup><sub>(aq)</sub>, Cl<sup>${M}</sup><sub>(aq)</sub>) de concentration c<sub>2</sub> = 0,150 ${UNITE}.</p><p>Donnée : pour le couple NH<sub>4</sub><sup>+</sup><sub>(aq)</sub> / NH<sub>3(aq)</sub>, ${PKA} = 9,23 à 25 °C.</p>`,
    parties: [
      nb('1. a. Calcule V<sub>1</sub>.', 'V<sub>1</sub> =', 120, .6,
        demo(['> pH = 9,23 = pK<sub>a</sub> : il faut [NH<sub>4</sub><sup>+</sup>] = [NH<sub>3</sub>], donc n<sub>NH₄⁺</sub> = n<sub>NH₃</sub>', 'c<sub>2</sub> V<sub>2</sub> = c<sub>1</sub> V<sub>1</sub>, avec V<sub>2</sub> = V − V<sub>1</sub>',
          'c<sub>2</sub> (V − V<sub>1</sub>) = c<sub>1</sub> V<sub>1</sub>', '⟺ c<sub>1</sub> V<sub>1</sub> + c<sub>2</sub> V<sub>1</sub> = c<sub>2</sub> V', '⟺ V<sub>1</sub> = <span class="som-fr"><span>c<sub>2</sub> V</span><span>c<sub>1</sub> + c<sub>2</sub></span></span> = <span class="som-fr"><span>0,150 × 200</span><span>0,100 + 0,150</span></span>', '= <span class="c">120 mL</span>']),
        { unite: 'mL', indice: 'pH = pK<sub>a</sub> : il faut autant de NH<sub>3</sub> que de NH<sub>4</sub><sup>+</sup>, avec V<sub>1</sub> + V<sub>2</sub> = V.', diag: v => (Math.abs(v - 80) < 1 ? 'C\'est V<sub>2</sub> : la solution d\'ammoniac est la moins concentrée, il en faut plus.' : null) }),
      nb('Calcule V<sub>2</sub>.', 'V<sub>2</sub> =', 80, .6, demo(['V<sub>2</sub> = V − V<sub>1</sub> = 200 − 120', '= <span class="c">80 mL</span>']), { unite: 'mL', calc: false }),
      ch('b. Quelles doivent être les propriétés de S ?', [['ok', 'son pH varie très peu quand on y ajoute une quantité modérée d\'acide ou de base, ou quand on la dilue modérément'], ['n', 'son pH vaut 7'], ['f', 'elle contient un acide fort']], 'ok',
        '<p>S est une solution dont le pH varie très peu quand on y ajoute une quantité modérée d\'acide ou de base, ou quand on la dilue modérément.</p>', { indices: { n: 'Une solution tampon peut avoir un autre pH que 7 (ici, 9,2) : c\'est la stabilité de son pH qui compte.', f: 'Une solution tampon contient un acide faible et sa base conjuguée ; un acide fort réagirait totalement.' } }),
      ch('c. Quel est l\'effet d\'une dilution d\'un facteur 10 sur le pH de S ?', [['ok', 'le pH ne varie pas'], ['1', 'le pH augmente de 1'], ['m1', 'le pH diminue de 1']], 'ok',
        demo(['[NH<sub>4</sub><sup>+</sup>]\' = [NH<sub>4</sub><sup>+</sup>] / 10 ; [NH<sub>3</sub>]\' = [NH<sub>3</sub>] / 10', `${KA} = <span class="som-fr"><span>[NH<sub>3</sub>] × ${H3O}</span><span>[NH<sub>4</sub><sup>+</sup>]</span></span> ⟺ ${H3O} = ${KA} × <span class="som-fr"><span>[NH<sub>4</sub><sup>+</sup>]</span><span>[NH<sub>3</sub>]</span></span>`,
          `${H3O}' = ${KA} × <span class="som-fr"><span>[NH<sub>4</sub><sup>+</sup>] / 10</span><span>[NH<sub>3</sub>] / 10</span></span> = ${H3O}`, '> le pH ne varie pas']), { indices: { m1: 'C\'est ce que donnerait une base forte. Ici, les deux concentrations sont divisées par 10 : leur rapport ne change pas.', 1: 'C\'est vrai pour un acide fort. Ici, les deux concentrations sont divisées par 10 : leur rapport ne change pas.' } }),
      ch('2. a. On ajoute n = 1,0 × 10<sup>−4</sup> mol d\'ions H<sub>3</sub>O<sup>+</sup>. Quelle réaction (supposée totale) se produit ?', [['ok', 'NH<sub>3</sub> + H<sub>3</sub>O<sup>+</sup> → NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O'], ['n', 'NH<sub>4</sub><sup>+</sup> + H<sub>3</sub>O<sup>+</sup> → NH<sub>5</sub><sup>2+</sup> + H<sub>2</sub>O'], ['c', 'Cl<sup>−</sup> + H<sub>3</sub>O<sup>+</sup> → HCl + H<sub>2</sub>O']], 'ok',
        '<p>Les ions H<sub>3</sub>O<sup>+</sup> ajoutés réagissent avec la base NH<sub>3</sub> : NH<sub>3</sub> + H<sub>3</sub>O<sup>+</sup> → NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O. n < n<sub>0</sub> = 1,2 × 10<sup>−2</sup> mol : H<sub>3</sub>O<sup>+</sup> est le réactif limitant.</p>', { indices: { n: 'NH<sub>4</sub><sup>+</sup> est l\'acide du couple : il ne peut pas capter un H<sup>+</sup> de plus.', c: 'Cl<sup>−</sup> est spectateur : HCl est un acide fort, Cl<sup>−</sup> ne reprend pas de H<sup>+</sup> dans l\'eau.' } }),
      sc('Calcule la nouvelle concentration [NH<sub>3</sub>]\' (3 chiffres significatifs).', '[NH<sub>3</sub>]\' =', nh3, UNITE, 3,
        demo(['n<sub>0</sub> = c<sub>1</sub> V<sub>1</sub> = 0,100 × 0,120 = 1,2 × 10<sup>−2</sup> mol (autant de NH<sub>4</sub><sup>+</sup>)', '[NH<sub>3</sub>]\' = <span class="som-fr"><span>n<sub>0</sub> − n</span><span>V</span></span> = <span class="som-fr"><span>1,2 × 10<sup>−2</sup> − 1,0 × 10<sup>−4</sup></span><span>200 × 10<sup>−3</sup></span></span>', `= <span class="c">0,0595 ${UNITE}</span>`]), { rel: .005 }),
      sc('Calcule [NH<sub>4</sub><sup>+</sup>]\' (3 chiffres significatifs).', '[NH<sub>4</sub><sup>+</sup>]\' =', nh4, UNITE, 3,
        demo(['[NH<sub>4</sub><sup>+</sup>]\' = <span class="som-fr"><span>n<sub>0</sub> + n</span><span>V</span></span> = <span class="som-fr"><span>1,2 × 10<sup>−2</sup> + 1,0 × 10<sup>−4</sup></span><span>200 × 10<sup>−3</sup></span></span>', `= <span class="c">0,0605 ${UNITE}</span>`]), { rel: .005 }),
      nb('Déduis-en le nouveau pH (deux décimales).', 'pH =', ph16, .006,
        demo([`${KA} = <span class="som-fr"><span>[NH<sub>3</sub>]' × ${H3O}'</span><span>[NH<sub>4</sub><sup>+</sup>]'</span></span>`, `⟺ log ${KA} = log ${H3O}' + log([NH<sub>3</sub>]' / [NH<sub>4</sub><sup>+</sup>]')`, `⟺ pH = ${PKA} + log([NH<sub>3</sub>]' / [NH<sub>4</sub><sup>+</sup>]')`, `= 9,23 + log(0,0595 / 0,0605)`, '= 9,23 − 7 × 10<sup>−3</sup>', '= <span class="c">9,22</span>', '> le pH diminue très peu (variation de 0,007)']),
        { diag: v => (Math.abs(v - (9.23 - Math.log10(nh3 / nh4))) < .006 ? 'Le rapport est [NH<sub>3</sub>] / [NH<sub>4</sub><sup>+</sup>] (base / acide).' : null) }),
      nb('b. Quel aurait été le pH final si cet ajout avait été fait dans 200 mL d\'eau (deux décimales) ?', 'pH\' =', -Math.log10(1e-4 / .2), .006,
        demo([`pH' = ${M}log ${H3O} = ${M}log(n / V)`, `= ${M}log(1,0 × 10<sup>${M}4</sup> / 200 × 10<sup>${M}3</sup>)`, '= <span class="c">3,30</span>']),
        { diag: v => (Math.abs(v - 4) < .01 ? 'Calcule la concentration : n / V, avec V = 0,200 L.' : null) }),
      ch('Conclusion :', [['ok', 'dans l\'eau (pH 7 avant l\'ajout), le pH varie de 3,7 ; dans la solution tampon de 0,007 : son pH varie effectivement très peu'], ['n', 'les deux pH varient autant']], 'ok',
        '<p>Avant l\'ajout, l\'eau était neutre (pH = 7) : la variation de pH est de 3,7. Pour la solution tampon, elle est de 0,007 : son pH varie effectivement très peu.</p>', { indices: { n: 'Dans l\'eau, le pH passe de 7 à 3,30 ; dans la solution tampon, de 9,23 à 9,22.' } }),
    ] });

  const Ka17 = Math.pow(10, -2.87), C17 = 5.0e-2, h17 = (-Ka17 + Math.sqrt(Ka17 * Ka17 + 4 * Ka17 * C17)) / 2;
  const Gsd = { h: FAB.droit(H3O), c: 'C', Ka: KA, zero: '0' };
  EX.push({ id: 'E17', groupe: 'ph', titre: 'Exercice 17 : acide faible et équation du second degré', desc: 'Acide chloroéthanoïque : K<sub>a</sub>, tableau, équation du second degré, pH',
    contexte: `<p>L'acide chloroéthanoïque ClCH<sub>2</sub>COOH est un acide faible dont le ${PKA} est 2,87. Au laboratoire, on prépare un volume V d'une solution de cet acide à la concentration C = 5,0 × 10<sup>${M}2</sup> ${UNITE}.</p><p>Donnée : couple acide / base de l'acide chloroéthanoïque : ClCH<sub>2</sub>COOH(aq) / ClCH<sub>2</sub>COO<sup>${M}</sup>(aq).</p>`,
    parties: [
      ch('1. Quelle équation modélise la transformation de l\'acide chloroéthanoïque avec l\'eau ?', [['ok', `ClCH<sub>2</sub>COOH + H<sub>2</sub>O ⇄ ClCH<sub>2</sub>COO<sup>${M}</sup> + ${H3Op}`], ['t', `ClCH<sub>2</sub>COOH + H<sub>2</sub>O → ClCH<sub>2</sub>COO<sup>${M}</sup> + ${H3Op}`]], 'ok',
        `<p class="ph-calc">ClCH<sub>2</sub>COOH + H<sub>2</sub>O ⇄ ClCH<sub>2</sub>COO<sup>${M}</sup> + ${H3Op}</p>`, { indices: { t: 'Acide faible : réaction équilibrée.' } }),
      ch(`2. Quelle est l'expression de ${KA} ?`, [['ok', `${KA} = [ClCH<sub>2</sub>COO<sup>${M}</sup>] × ${H3O} / [ClCH<sub>2</sub>COOH]`], ['inv', `${KA} = [ClCH<sub>2</sub>COOH] / ([ClCH<sub>2</sub>COO<sup>${M}</sup>] × ${H3O})`], ['e', `${KA} = [ClCH<sub>2</sub>COO<sup>${M}</sup>] × ${H3O} / ([ClCH<sub>2</sub>COOH] × [H<sub>2</sub>O])`]], 'ok',
        `<p>${KA} = <span class="som-fr"><span>[ClCH<sub>2</sub>COO<sup>${M}</sup>] × ${H3O}</span><span>[ClCH<sub>2</sub>COOH]</span></span></p>`, { indices: { inv: 'Produits au numérateur.', e: 'L\'eau n\'apparaît pas.' } }),
      tableauAcide('ClCH<sub>2</sub>COOH', `ClCH<sub>2</sub>COO<sup>${M}</sup>`, 'C × V', { q: '3. Complète le tableau d\'avancement de la transformation.' }),
      { type: 'equation', q: `4. Avec ${H3O}<sub>éq</sub> = ${xf} / V, [ClCH<sub>2</sub>COO<sup>${M}</sup>] = ${H3O} et [ClCH<sub>2</sub>COOH] = C ${M} ${H3O}, on a ${KA} = ${H3O}<sup>2</sup> / (C ${M} ${H3O}). Montre que ${H3O}<sup>2</sup> + ${KA} × ${H3O} ${M} ${KA} × C = 0.`,
        eq: EQ_EX17(), g: Gsd,
        etapes: [{ eq: 'Ka = [h^2|c - h]' }, { op: '× (C − [H<sub>3</sub>O<sup>+</sup>])', eq: 'Ka (c - h) = h^2' }, { centre: 'on développe', eq: 'Ka c - Ka h = h^2' }, { centre: 'tout à droite', eq: 'h^2 + Ka h - Ka c = zero', final: true }],
        correction: demo([`${H3O}<sub>éq</sub> = ${xf} / V ; [ClCH<sub>2</sub>COO<sup>${M}</sup>]<sub>éq</sub> = ${xf} / V = ${H3O}<sub>éq</sub>`, `[ClCH<sub>2</sub>COOH]<sub>éq</sub> = (CV ${M} ${xf}) / V = C ${M} ${H3O}<sub>éq</sub>`,
          `${KA} = <span class="som-fr"><span>${H3O}<sup>2</sup></span><span>C ${M} ${H3O}</span></span>`, `⟺ ${KA} C ${M} ${KA} ${H3O} = ${H3O}<sup>2</sup>`, `⟺ ${H3O}<sup>2</sup> + ${KA} ${H3O} ${M} ${KA} C = 0`]) },
      sc(`5. Résous l'équation pour déterminer ${H3O}<sub>éq</sub>.`, `${H3O} =`, h17, UNITE, 2,
        demo([`> pour mieux voir : x<sup>2</sup> + ${KA} x ${M} ${KA} C = 0`, `Δ = ${KA}<sup>2</sup> + 4 ${KA} C > 0`, `${H3O}<sub>1,2</sub> = (${M}${KA} ± ${rac('Δ')}) / 2`, '> la solution négative est impossible, donc',
          `${H3O}<sub>éq</sub> = <span class="som-fr"><span>${M}10<sup>${M}2,87</sup> + ${rac(`(10<sup>${M}2,87</sup>)<sup>2</sup> + 4 × 10<sup>${M}2,87</sup> × 5,0 × 10<sup>${M}2</sup>`)}</span><span>2</span></span>`, `= <span class="c">7,6 × 10<sup>${M}3</sup> ${UNITE}</span>`]),
        { diag: v => (v < 0 || TAB.proche(v, h17 + Ka17, .03) ? 'C\'est (au signe près) la racine négative : garde la positive.' : TAB.proche(v, Math.sqrt(Ka17 * C17), .03) ? 'Tu as remplacé C − [H<sub>3</sub>O<sup>+</sup>] par C : ici [H<sub>3</sub>O<sup>+</sup>] n\'est pas négligeable devant C, résous l\'équation.' : null) }),
      nb('6. Déduis-en le pH de la solution (une décimale).', 'pH =', -Math.log10(h17), .051, demo([`pH = ${M}log ${H3O}<sub>éq</sub>`, '= <span class="c">2,1</span>']), { diag: v => diagPH(v, -Math.log10(h17), h17) }),
    ] });
  // exercice de l'éditeur pour l'exercice 17 (C apporté, h = [H3O+])
  function EQ_EX17() {
    return window.EQ.exercice({ eq: 'Ka = [h^2|c - h]', g: Gsd, cible: 'h', valeurs: valeursSD, outils: ['developper'],
      controle: st => (zero(st.left) && trois(st.right)) || (zero(st.right) && trois(st.left)) ? { fini: true } : { message: 'Étape correcte, continue : le but est un membre égal à 0.' },
      objectif: `À obtenir : <b>${H3O}<sup>2</sup> + ${KA} ${H3O} ${M} ${KA} C = 0</b>`,
      aides: ['Glisse le dénominateur (C − [H<sub>3</sub>O<sup>+</sup>]) de l\'autre côté du signe =, puis efface le dénominateur vide.', 'Développe avec l\'outil « k(a − b) ».', 'Fais passer les termes d\'un côté, un par un : il restera 0 de l\'autre.'] });
  }

  const c18 = 3.42 / 122.1, V18 = 20e-3, Ka18 = Math.pow(10, -4.19), xm18 = c18 * V18;
  const xf18 = (-Ka18 * V18 + Math.sqrt(Math.pow(Ka18 * V18, 2) + 4 * Ka18 * c18 * V18 * V18)) / 2;
  const a18 = 5.81e-8 / 1.52e-6, Ka18b = 1.52e-6 / a18;
  const HB = 'C<sub>6</sub>H<sub>5</sub>CO<sub>2</sub>H', B = `C<sub>6</sub>H<sub>5</sub>CO<sub>2</sub><sup>${M}</sup>`;
  EX.push({ id: 'E18', groupe: 'ph', titre: 'Exercice 18 : conservateur alimentaire', desc: 'Acide benzoïque : solution saturée, x<sub>f</sub>, τ, conductimétrie et K<sub>a</sub>',
    contexte: `<p>L'acide benzoïque et ses sels (benzoate de sodium ou de potassium) sont utilisés comme conservateurs alimentaires du fait de leur capacité à inhiber le développement de levures et, dans une moindre mesure, de moisissures.</p>
      <p>L'acide benzoïque est peu soluble dans l'eau : à 25 °C, on peut dissoudre au maximum m = 3,42 g par litre de solution. Celle-ci est alors dite saturée.</p>
      <p>Données : masse molaire de l'acide benzoïque M = 122,1 g·mol<sup>${M}1</sup> ; ${PKA} du couple ${HB} / ${B} à 25 °C : ${PKA} = 4,19.</p>`,
    parties: [
      sc('1. Montre que la concentration apportée c dans une solution saturée d\'acide benzoïque à 25 °C vaut 2,80 × 10<sup>−2</sup> mol·L<sup>−1</sup> : calcule-la (3 chiffres significatifs).', 'c =', c18, UNITE, 3,
        demo(['> par définition de la saturation, la concentration massique est c<sub>m</sub> = 3,42 g·L<sup>−1</sup>', 'c = <span class="som-fr"><span>c<sub>m</sub></span><span>M</span></span> = <span class="som-fr"><span>3,42</span><span>122,1</span></span>', `= <span class="c">2,80 × 10<sup>${M}2</sup> ${UNITE}</span>`]), { rel: .005 }),
      ch('2. a. Un acide faible est :', [['ok', 'un acide (espèce capable de libérer un proton) dont la réaction avec l\'eau est équilibrée'], ['f', 'un acide dont la réaction avec l\'eau est totale'], ['d', 'un acide très dilué']], 'ok',
        `<p>Un acide faible est un acide (espèce capable de libérer un proton) dont la réaction avec l'eau est équilibrée :</p><p class="ph-calc">${HB} + H<sub>2</sub>O ⇄ ${B} + ${H3Op}</p>`, { indices: { f: 'C\'est la définition d\'un acide fort.', d: '« Faible » ne parle pas de la concentration : c\'est la réaction avec l\'eau qui n\'est pas totale.' } }),
      sc(`2. b. Calcule ${KA} du couple de l'acide benzoïque (3 chiffres significatifs).`, `${KA} =`, Ka18, '', 3,
        demo([`${KA} = <span class="som-fr"><span>${ceq(B)} × ${ceq(H3Op)}</span><span>${ceq(HB)} × c°</span></span>`, '> (voir 3. c : il faut les c° qui divisent chaque concentration)', `${KA} = 10<sup>${M}${PKA}</sup> = 10<sup>${M}4,19</sup>`, `= <span class="c">6,46 × 10<sup>${M}5</sup></span>`]),
        { rel: .01, diag: v => FAB.diagKa(v, Ka18, 4.19) }),
      sc(`3. a. Avec le tableau d'avancement de la réaction avec l'eau, calcule l'avancement maximal ${xm} dans V = 20,0 mL de solution saturée.`, `${xm} =`, xm18, 'mol', 3,
        FAB.tableau({ r: [HB, 'H<sub>2</sub>O'], p: [B, H3Op], fleche: '⇄', lignes: [{ etat: 'initial', x: '0', cases: ['c V', 'excès', '0', '0'] }, { etat: 'final', x: xf, cases: [`c V ${M} ${xf}`, 'excès', xf, xf] }] }) +
          demo(['> l\'acide benzoïque est le réactif limitant :', `${xm} = c V = 2,80 × 10<sup>${M}2</sup> × 20,0 × 10<sup>${M}3</sup>`, `= <span class="c">5,60 × 10<sup>${M}4</sup> mol</span>`]),
        { rel: .01, diag: v => (TAB.proche(v, c18 * 20, .02) ? 'Le volume doit être en litres : 20,0 mL = 20,0 × 10<sup>−3</sup> L.' : null) }),
      ch(`3. b. Expressions des concentrations finales en fonction de ${xf}, c et V :`, [['ok', `${H3O} = ${xf} / V ; [${B}] = ${xf} / V ; [${HB}] = (c V ${M} ${xf}) / V`], ['m', `${H3O} = ${xf} ; [${B}] = ${xf} ; [${HB}] = c V ${M} ${xf}`], ['c', `${H3O} = ${xf} / V ; [${B}] = ${xf} / V ; [${HB}] = c`]], 'ok',
        demo([`${H3O}<sub>éq</sub> = ${xf} / V`, `[${B}]<sub>éq</sub> = ${xf} / V`, `[${HB}]<sub>éq</sub> = (c V ${M} ${xf}) / V`]), { indices: { m: 'Ce sont des quantités de matière : divise par V.', c: 'Une partie de l\'acide a réagi.' } }),
      ch(`3. c. Quelle expression de ${KA} en découle ?`, [['ok', `${KA} = ${xf}<sup>2</sup> / ((c V ${M} ${xf}) c° V)`], ['v', `${KA} = ${xf}<sup>2</sup> / (c V ${M} ${xf})`], ['i', `${KA} = (c V ${M} ${xf}) / ${xf}<sup>2</sup>`]], 'ok',
        demo([`${KA} = <span class="som-fr"><span>(${xf} / V)<sup>2</sup></span><span>(c V ${M} ${xf}) / V × c°</span></span>`, `= <span class="som-fr"><span>${xf}<sup>2</sup></span><span>(c V ${M} ${xf}) c° V</span></span>`]), { indices: { v: 'Remplace chaque concentration par n / V : un V reste au dénominateur.', i: 'Les produits au numérateur.' } }),
      sc(`3. d. En déduire l'équation du second degré vérifiée par ${xf} et la résoudre : quelle valeur retient-on (3 chiffres significatifs) ?`, `${xf} =`, xf18, 'mol', 3,
        demo([`${KA} (c V ${M} ${xf}) V = ${xf}<sup>2</sup>`, '> (on remplace c° par 1)', `⟺ ${xf}<sup>2</sup> + ${KA} V ${xf} ${M} ${KA} c V<sup>2</sup> = 0`, `Δ = (${KA} V)<sup>2</sup> + 4 ${KA} c V<sup>2</sup> > 0`,
          `${xf} = (${M}${KA} V + ${rac('Δ')}) / 2`, '> on retient la valeur positive (celle avec +)', `= <span class="c">2,63 × 10<sup>${M}5</sup> mol</span>`]),
        { rel: .01, diag: v => (v < 0 ? 'On retient la racine positive.' : TAB.proche(v, Math.sqrt(Ka18 * c18) * V18, .02) ? 'Résous l\'équation complète, sans négliger x<sub>f</sub> devant c V.' : null) }),
      sc(`3. e. Calcule [${HB}] (3 chiffres significatifs).`, `[${HB}] =`, (xm18 - xf18) / V18, UNITE, 3,
        demo([`[${HB}]<sub>éq</sub> = (c V ${M} ${xf}) / V = (2,80 × 10<sup>${M}2</sup> × 20,0 × 10<sup>${M}3</sup> ${M} 2,63 × 10<sup>${M}5</sup>) / 20,0 × 10<sup>${M}3</sup>`, `= <span class="c">2,67 × 10<sup>${M}2</sup> ${UNITE}</span>`]), { rel: .01 }),
      sc(`Calcule [${B}] (3 chiffres significatifs).`, `[${B}] =`, xf18 / V18, UNITE, 3,
        demo([`[${B}]<sub>éq</sub> = ${xf} / V = 2,63 × 10<sup>${M}5</sup> / 20,0 × 10<sup>${M}3</sup>`, `= <span class="c">1,31 × 10<sup>${M}3</sup> ${UNITE}</span>`, '> remarque : la somme des deux fait bien 2,80 × 10<sup>−2</sup> mol·L<sup>−1</sup>']), { rel: .01 }),
      nb('Calcule le pH final (une décimale).', 'pH =', -Math.log10(xf18 / V18), .051, demo([`${H3O}<sub>éq</sub> = ${xf} / V = 1,31 × 10<sup>${M}3</sup> ${UNITE}`, `pH = ${M}log ${H3O} = <span class="c">2,9</span>`])),
      nb('3. f. Calcule le taux d\'avancement final τ<sub>f</sub> (3 chiffres significatifs).', 'τ<sub>f</sub> =', xf18 / xm18, 0,
        demo([`τ = <span class="som-fr"><span>${xf}</span><span>${xm}</span></span> = <span class="som-fr"><span>2,63 × 10<sup>${M}5</sup></span><span>5,60 × 10<sup>${M}4</sup></span></span>`, `= <span class="c">4,69 × 10<sup>${M}2</sup></span>`, '> τ ≪ 1 : la réaction est peu avancée']),
        { tol: undefined, rel: .01, affiche: '0,0469' }),
      ch('4. a. Quelle relation donne la conductivité σ, avec a = λ<sub>H₃O⁺</sub> + λ<sub>C₆H₅CO₂⁻</sub> ?', [['ok', `σ = a ${xf} / V`], ['v', `σ = a ${xf}`], ['c', 'σ = a c']], 'ok',
        demo([`σ = λ<sub>H₃O⁺</sub> × ${H3O}<sub>éq</sub> + λ<sub>C₆H₅CO₂⁻</sub> × [${B}]<sub>éq</sub>`, `= λ<sub>H₃O⁺</sub> × ${xf} / V + λ<sub>C₆H₅CO₂⁻</sub> × ${xf} / V`, `= (λ<sub>H₃O⁺</sub> + λ<sub>C₆H₅CO₂⁻</sub>) × ${xf} / V`, `> soit σ = a ${xf} / V`]),
        { indices: { v: 'La conductivité dépend des concentrations : x<sub>f</sub> / V.', c: 'Seuls les ions conduisent : leur concentration est x<sub>f</sub> / V, pas c.' } }),
      ch('4. b. D\'après la relation 1, σ<sup>2</sup>/c = −K<sub>a</sub> a c° (σ/c) + K<sub>a</sub> a<sup>2</sup> c°. Quels sont le coefficient directeur et l\'ordonnée à l\'origine de la droite σ<sup>2</sup>/c en fonction de σ/c ?', [
        ['ok', 'coefficient directeur −K<sub>a</sub> a c° ; ordonnée à l\'origine K<sub>a</sub> a<sup>2</sup> c°'], ['inv', 'coefficient directeur K<sub>a</sub> a<sup>2</sup> c° ; ordonnée à l\'origine −K<sub>a</sub> a c°']], 'ok',
        demo([`${KA} = ${xf}<sup>2</sup> / ((c V ${M} ${xf}) c° V)`, `⟺ ${xf}<sup>2</sup> + ${KA} c° V ${xf} ${M} ${KA} c c° V<sup>2</sup> = 0`, `> or ${xf} = σ V / a :`, `σ<sup>2</sup>V<sup>2</sup> / a<sup>2</sup> + ${KA} c° V × σ V / a ${M} ${KA} c c° V<sup>2</sup> = 0`, '> on multiplie par a<sup>2</sup> et on divise par V<sup>2</sup> c :',
          `σ<sup>2</sup> / c + ${KA} c° σ a / c ${M} ${KA} c° a<sup>2</sup> = 0`, `⟺ σ<sup>2</sup> / c = ${M}${KA} a c° × (σ / c) + ${KA} a<sup>2</sup> c°`]), { indices: { inv: 'Le coefficient directeur multiplie σ/c ; l\'ordonnée à l\'origine est le terme sans σ/c.' } }),
      sc('Avec la relation 2 (σ<sup>2</sup>/c = −1,52 × 10<sup>−6</sup> × σ/c + 5,81 × 10<sup>−8</sup>), calcule a (3 chiffres significatifs).', 'a =', a18, 'S·m<sup>2</sup>·mol<sup>−1</sup>', 3,
        demo([`① ${M}${KA} a c° = ${M}1,52 × 10<sup>${M}6</sup>`, `② ${KA} a<sup>2</sup> c° = 5,81 × 10<sup>${M}8</sup>`, '> on remplace c° par 1 ; ② / ① :', 'a = <span class="som-fr"><span>5,81 × 10<sup>−8</sup></span><span>1,52 × 10<sup>−6</sup></span></span>', '= <span class="c">3,82 × 10<sup>−2</sup></span>']),
        { rel: .01, diag: v => (TAB.proche(v, 1 / a18, .02) ? 'C\'est l\'inverse : a = (K<sub>a</sub> a<sup>2</sup>) / (K<sub>a</sub> a) = 5,81 × 10<sup>−8</sup> / 1,52 × 10<sup>−6</sup>.' : null) }),
      sc(`Calcule la valeur de ${KA} à 20 °C (3 chiffres significatifs).`, `${KA} =`, Ka18b, '', 3,
        demo([`① ⟹ ${KA} = <span class="som-fr"><span>1,52 × 10<sup>${M}6</sup></span><span>a</span></span>`, `= <span class="c">3,98 × 10<sup>${M}5</sup></span>`, '> valeur à 20 °C']), { rel: .01 }),
      ch('Compare à la valeur donnée à 25 °C.', [['ok', `les deux valeurs sont différentes (6,46 × 10<sup>${M}5</sup> à 25 °C) : la constante d'acidité dépend de la température`], ['e', 'les deux valeurs sont égales']], 'ok',
        `<p>La valeur de ${KA} à 25 °C est 10<sup>${M}4,19</sup> = 6,46 × 10<sup>${M}5</sup>. Les deux valeurs sont différentes : la constante d'acidité dépend de la température.</p>`, { indices: { e: 'Compare 3,98 × 10<sup>−5</sup> (à 20 °C) et 6,46 × 10<sup>−5</sup> (à 25 °C).' } }),
    ] });

  FAB.GROUPES_EX = [
    { id: 'forts', titre: 'Acides forts, bases fortes' },
    { id: 'faibles', titre: 'Acides faibles, K<sub>a</sub>, force des acides et des bases' },
    { id: 'diagrammes', titre: 'Diagrammes de prédominance et de distribution' },
    { id: 'ph', titre: 'Solutions tampons et calcul du pH' },
  ];
  // ordre de la feuille : 1 à 18
  FAB.EXERCICES = EX.sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
})();
