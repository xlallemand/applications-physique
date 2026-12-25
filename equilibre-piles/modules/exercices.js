/* ============================================================
   Exercices du module 4 (application « Équilibre chimique et piles ») : les exercices 1 à 10
   de la feuille du chapitre 18, même ordre, même numérotation, guidés à partir des corrections.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de EP.PARTIES (modules/ep.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « écrire », « exprimer », « justifier » deviennent des choix entre plusieurs
   équations, expressions ou explications ; les tableaux d'avancement se complètent
   avec des étiquettes (EP.partieTableau) ; le schéma de la pile de l'exercice 10
   se complète avec l'outil de pile/ (PILE.monter, partie « perso »).

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 8 : la correction écrit n(I₂) = 8,50.10⁻³ × 5,00.10⁻³ : la concentration de la
       solution de diiode est 2,50 mmol·L⁻¹, n(I₂) = 2,50 × 10⁻³ × 5,00 × 10⁻³ = 1,25 × 10⁻⁵ mol
       (valeur juste dans la suite de la correction) ;
     ex. 9 : la correction écrit n(e⁻) = 1,71.10⁻¹ mol : c'est 1,71 × 10⁻² mol ; elle écrit
       aussi Δt = 3,29.10³ s = 9,1 h : c'est 3,29 × 10⁴ s ≈ 9,1 h ;
     ex. 9 : l'intensité I = 50 mA n'est donnée que par l'affichage de l'ampèremètre du schéma :
       elle est écrite dans l'énoncé.
   ============================================================ */
(function () {
  'use strict';
  const EP = window.EP;
  const { o, fmt, cs, sci, fr, demo, E, MOLL, COUL, REACTIONS, qr, fauxQr, partieTableau, figPile } = EP;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const gabarit = (q, morceaux, correction, opts) => Object.assign({ type: 'gabarit', q, morceaux, correction }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const c = h => `<span class="c">${h}</span>`;
  const donnees = l => `<div class="ep-donnees"><p><b>Données :</b></p><ul class="er-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const NA = 6.02e23, e = 1.6e-19;
  // charge d'une mole d'électrons, calculée sur une ligne à part (lignes courtes sur téléphone)
  const NAE = ['> Charge d\'une mole d\'électrons :', 'N<sub>A</sub> × e = 6,02 × 10<sup>23</sup> × 1,6 × 10<sup>−19</sup>', `≈ ${sci(NA * e, 3)} C·mol<sup>−1</sup>`];
  // choix de l'expression de Q_r (ou de K) parmi les erreurs classiques
  const DIAG = { sansExp: 'Les nombres stœchiométriques deviennent des exposants.', coef: 'Le nombre stœchiométrique s\'écrit en exposant, pas en facteur.',
    inverse: 'Produits au numérateur, réactifs au dénominateur.', avecSolides: 'Le solvant (eau) et les solides n\'apparaissent pas.' };
  const choixQr = (q, r, ind) => ({ type: 'choix', q, options: [o('ok', qr(r, { indice: ind }))].concat(fauxQr(r).map(f => o(f, qr(r, { faux: f, indice: ind })))), bonne: 'ok', indices: DIAG,
    correction: `<p>${ind === 'éq' ? 'K = Q<sub>r,éq</sub>' : 'Q<sub>r</sub>'} = ${qr(r, { indice: ind })}</p><p>Seules les espèces dissoutes figurent, avec leur nombre stœchiométrique en exposant.</p>` });
  // partie « outil de pile » (pile/pile.js)
  const partiePile = (q, def, correction) => ({ type: 'perso', q, correction, monter: (zone, api) => {
    const d = document.createElement('div');
    zone.appendChild(d);
    const outil = window.PILE.monter(d, { questions: [def], partie: { reussi: () => api.reussi(), erreur: h => api.erreur(h), compterErreur: () => api.compterErreur() } });
    return { montrer() { outil.montrer(); } };
  } });

  const GROUPES_EX = [
    { id: 'equilibre', titre: 'Quotient de réaction et évolution spontanée' },
    { id: 'piles', titre: 'Piles' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 1 : poudre de zinc et ions argent
  const E1 = { V: 0.200, C: 1.0e-1, Zn: 5.0e-2 };
  E1.n = E1.C * E1.V; E1.xf = E1.Zn * E1.V; E1.xmax = E1.n / 2; E1.tau = E1.xf / E1.xmax;
  // ex. 3 : constante d'équilibre Ag⁺ / Fe²⁺
  const E3 = { V: 0.200, nA: 1.8e-2, nF2: 6.5e-3, nF3: 1.9e-3 };
  E3.K = (E3.nF3 / E3.V) / ((E3.nA / E3.V) * (E3.nF2 / E3.V)); E3.Kfaux = E3.nF3 / (E3.nA * E3.nF2);
  // ex. 4 : étain et ions cuivre
  const E4 = { V: 0.100, c: 0.10, nSn: 0.40, K: 1e16 };
  E4.n = E4.c * E4.V; E4.xf = E4.n * E4.K / (1 + E4.K);
  // ex. 5 : ions argent et cuivre
  const E5 = { V1: 20.0e-3, C1: 1.0e-1, V2: 30.0e-3, C2: 5.0e-2, K: 2.2e15 };
  E5.Vt = E5.V1 + E5.V2; E5.Ag = E5.C1 * E5.V1 / E5.Vt; E5.Cu = E5.C2 * E5.V2 / E5.Vt; E5.NO3 = (E5.C1 * E5.V1 + 2 * E5.C2 * E5.V2) / E5.Vt; E5.Q = E5.Cu / (E5.Ag * E5.Ag);
  // ex. 6 : argent et ions plomb
  const E6 = { V: 0.2000, nAg: 2.6e-3, nPb: 1.0e-3, K: 3.3e-32 };
  E6.Ag = E6.nAg / E6.V; E6.Pb = E6.nPb / E6.V; E6.Q = E6.Ag * E6.Ag / E6.Pb;
  // ex. 8 : acide ascorbique et diiode
  const E8 = { V1: 10.0e-3, c1: 3.00e-3, V2: 5.00e-3, c2: 2.50e-3, I: 1.67e-3, K: 3.8e16 };
  E8.nAsc = E8.c1 * E8.V1; E8.nI2 = E8.c2 * E8.V2; E8.Vt = E8.V1 + E8.V2; E8.xmax = Math.min(E8.nAsc, E8.nI2); E8.xf = E8.I * E8.Vt / 2; E8.tau = E8.xf / E8.xmax;
  // ex. 9 : pile diiode-zinc
  const E9 = { V: 0.100, I2: 1.0e-1, C1: 2.0e-1, VE: 14.7e-3, I: 50e-3 };
  E9.ni = E9.I2 * E9.V; E9.nr = E9.C1 * E9.VE / 2; E9.nc = E9.ni - E9.nr; E9.ne = 2 * E9.nc; E9.Q = E9.ne * NA * e; E9.dt = E9.Q / E9.I; E9.h = E9.dt / 3600;
  // ex. 10 : pile cuivre-aluminium
  const E10 = { m1: 1.0, m2: 8.9, V: 50e-3, cAl: 5.0e-1, cCu: 5.0e-1, MAl: 27.0, MCu: 63.5 };
  E10.Q = E10.cAl ** 2 / E10.cCu ** 3; E10.nAl = E10.m1 / E10.MAl; E10.nAl3 = E10.cAl * E10.V; E10.nCu = E10.m2 / E10.MCu; E10.nCu2 = E10.cCu * E10.V;
  E10.xAl = E10.nAl / 2; E10.xCu = E10.nCu2 / 3; E10.xmax = Math.min(E10.xAl, E10.xCu); E10.ne = 6 * E10.xmax; E10.Qmax = E10.ne * NA * e;

  /* ============================================================
     EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- Exercice 1 ---------- */
    { id: '1', groupe: 'equilibre', titre: 'Déterminer un taux d\'avancement final', desc: 'Tableau d\'avancement, x<sub>f</sub>, x<sub>max</sub> et τ',
      contexte: `<p>On introduit de la poudre de zinc (Zn) en excès dans un volume V = 200 mL d'une solution de nitrate d'argent (Ag<sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)) à la concentration C = 1,0 × 10<sup>−1</sup> ${MOLL}.</p>
        <p>La transformation est modélisée par la réaction d'équation : 2 Ag<sup>+</sup>(aq) + Zn(s) ⇄ 2 Ag(s) + Zn<sup>2+</sup>(aq)</p>
        <p>Dans l'état final, on mesure [Zn<sup>2+</sup>]<sub>f</sub> = 5,0 × 10<sup>−2</sup> ${MOLL}.</p>`,
      parties: () => [
        partieTableau({ q: '1. Complète le tableau d\'avancement (quantités en mol).', r: ['2 Ag<sup>+</sup>', 'Zn'], p: ['2 Ag', 'Zn<sup>2+</sup>'], fleche: '⇄',
          lignes: [{ etat: 'initial', x: '0', cases: [{ bonne: 'n0' }, 'excès', { bonne: 'z' }, { bonne: 'z' }] },
            { etat: 'final', x: 'x<sub>f</sub>', cases: [{ bonne: 'n0m2' }, 'excès', { bonne: '2x' }, { bonne: 'x' }] }],
          etiquettes: [{ id: 'n0', label: '2,0 × 10<sup>−2</sup>' }, { id: 'z', label: '0' }, { id: 'n0m2', label: '2,0 × 10<sup>−2</sup> − 2 x<sub>f</sub>' }, { id: 'n0m1', label: '2,0 × 10<sup>−2</sup> − x<sub>f</sub>' },
            { id: '2x', label: '2 x<sub>f</sub>' }, { id: 'x', label: 'x<sub>f</sub>' }],
          diag: f => (f.some(t => t.choix === 'n0m1') ? 'Ag<sup>+</sup> a pour nombre stœchiométrique 2 : il disparaît 2 x<sub>f</sub> mol.' : 'n(Ag<sup>+</sup>)<sub>i</sub> = C × V ; les quantités varient de nombre stœchiométrique × x<sub>f</sub>.'),
          correction: demo(['n(Ag<sup>+</sup>)<sub>i</sub> = C × V', '= 1,0 × 10<sup>−1</sup> × 0,200', '= 2,0 × 10<sup>−2</sup> mol', '> État final : 2,0 × 10<sup>−2</sup> − 2 x<sub>f</sub> ; excès ; 2 x<sub>f</sub> ; x<sub>f</sub>.']) }),
        scient('2. D\'après les données expérimentales, détermine l\'avancement final x<sub>f</sub>.', 'x<sub>f</sub> =', E1.xf, 'mol',
          demo(['x<sub>f</sub> = n(Zn<sup>2+</sup>)<sub>f</sub>', '= [Zn<sup>2+</sup>]<sub>f</sub> × V', '= 5,0 × 10<sup>−2</sup> × 0,200', `= ${sci(E1.xf, 2)} mol`]),
          { diag: v => (proche(v, 5e-2 * 200, .05) ? 'Le volume doit être en litres.' : proche(v, 2 * E1.xf, .03) ? 'n(Zn<sup>2+</sup>)<sub>f</sub> = x<sub>f</sub> (nombre stœchiométrique 1).' : '') }),
        scient('3. a. Calcule l\'avancement maximal x<sub>max</sub>.', 'x<sub>max</sub> =', E1.xmax, 'mol',
          demo(['> Zn en excès : Ag<sup>+</sup> est le réactif limitant.', '2,0 × 10<sup>−2</sup> − 2 x<sub>max</sub> = 0', `⟹ x<sub>max</sub> = ${fr('2,0 × 10<sup>−2</sup>', '2')}`, `= ${sci(E1.xmax, 2)} mol`]),
          { diag: v => (proche(v, E1.n, .03) ? 'Ag<sup>+</sup> disparaît à raison de 2 x : divise par 2.' : '') }),
        nombre('3. b. Calcule le taux d\'avancement final τ.', 'τ =', E1.tau, '', demo(['τ = x<sub>f</sub> / x<sub>max</sub>', `= ${fr(sci(E1.xf, 2), sci(E1.xmax, 2))}`, `= ${fmt(E1.tau)}`]), { rel: .02, affiche: '1' }),
        choix('3. c. La transformation est-elle totale ?', [['t', 'oui : τ = 1'], ['n', 'non : τ < 1']], 't', '<p>τ = 1 : la transformation est totale.</p>', { indices: { n: 'τ = 1 : tout le réactif limitant a été consommé. La transformation est totale.' } }),
      ] },

    /* ---------- Exercice 2 ---------- */
    { id: '2', groupe: 'equilibre', titre: 'Exprimer un quotient de réaction', desc: 'Q<sub>r</sub> de quatre réactions',
      contexte: '<p>Donner pour chaque équation l\'expression du quotient de réaction.</p>',
      parties: () => [
        choixQr(`1. CH<sub>3</sub>COOH(aq) + H<sub>2</sub>O(ℓ) ⇄ CH<sub>3</sub>COO<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq)`, REACTIONS.acide),
        choixQr(`2. Cu(s) + 2 Ag<sup>+</sup>(aq) ⇄ Cu<sup>2+</sup>(aq) + 2 Ag(s)`, REACTIONS.cuag),
        choixQr(`3. 3 I<sub>2</sub>(aq) + 2 Al(s) ⇄ 6 I<sup>−</sup>(aq) + 2 Al<sup>3+</sup>(aq)`, REACTIONS.i2al),
        choixQr(`4. H<sub>2</sub>O<sub>2</sub>(aq) + 2 I<sup>−</sup>(aq) + 2 H<sup>+</sup>(aq) ⇄ I<sub>2</sub>(aq) + 2 H<sub>2</sub>O(ℓ)`, REACTIONS.h2o2),
      ] },

    /* ---------- Exercice 3 ---------- */
    { id: '3', groupe: 'equilibre', titre: 'Calculer une constante d\'équilibre', desc: 'Équation de la réaction, puis K à partir du bilan à l\'équilibre',
      contexte: `<p>Dans une solution aqueuse de volume V = 200 mL, on considère la transformation chimique entre les ions argent (Ag<sup>+</sup>) et les ions fer(II) (Fe<sup>2+</sup>). À 25 °C, à l'équilibre :</p>
        <p>n<sub>éq</sub>(Ag<sup>+</sup>) = 1,8 × 10<sup>−2</sup> mol ; n<sub>éq</sub>(Fe<sup>2+</sup>) = 6,5 × 10<sup>−3</sup> mol ; n<sub>éq</sub>(Fe<sup>3+</sup>) = 1,9 × 10<sup>−3</sup> mol ; n<sub>éq</sub>(Ag) = 1,4 × 10<sup>−2</sup> mol.</p>
        ${donnees(['couples : Ag<sup>+</sup>(aq)/Ag(s) ; Fe<sup>3+</sup>(aq)/Fe<sup>2+</sup>(aq)'])}`,
      parties: () => [
        choix('1. Écris l\'équation de la réaction modélisant la transformation.',
          [['ok', 'Ag<sup>+</sup>(aq) + Fe<sup>2+</sup>(aq) ⇄ Ag(s) + Fe<sup>3+</sup>(aq)'], ['inv', 'Ag(s) + Fe<sup>3+</sup>(aq) ⇄ Ag<sup>+</sup>(aq) + Fe<sup>2+</sup>(aq)'], ['e', `Ag<sup>+</sup>(aq) + Fe<sup>2+</sup>(aq) + ${E} ⇄ Ag(s) + Fe<sup>3+</sup>(aq)`]], 'ok',
          demo([`Ag<sup>+</sup> + ${E} = Ag`, `Fe<sup>2+</sup> = Fe<sup>3+</sup> + ${E}`, c('Ag<sup>+</sup>(aq) + Fe<sup>2+</sup>(aq) ⇄ Ag(s) + Fe<sup>3+</sup>(aq)')]),
          { indices: { inv: 'La transformation a lieu entre les ions argent et les ions fer(II) : ce sont les réactifs.', e: 'Les électrons ne figurent pas dans l\'équation de la réaction.' } }),
        choixQr('2. a. Choisis l\'expression de K.', REACTIONS.agfe, 'éq'),
        nombre('2. b. Calcule la constante d\'équilibre K à 25 °C.', 'K =', E3.K, '',
          demo([`K = ${fr('[Fe<sup>3+</sup>]<sub>éq</sub>', '[Ag<sup>+</sup>]<sub>éq</sub> × [Fe<sup>2+</sup>]<sub>éq</sub>')}`, `= ${fr('n<sub>éq</sub>(Fe<sup>3+</sup>) / V', '(n<sub>éq</sub>(Ag<sup>+</sup>) / V) × (n<sub>éq</sub>(Fe<sup>2+</sup>) / V)')}`,
            `= ${fr('n<sub>éq</sub>(Fe<sup>3+</sup>) × V', 'n<sub>éq</sub>(Ag<sup>+</sup>) × n<sub>éq</sub>(Fe<sup>2+</sup>)')}`, `= ${fr('1,9 × 10<sup>−3</sup> × 0,200', '1,8 × 10<sup>−2</sup> × 6,5 × 10<sup>−3</sup>')}`, `≈ ${cs(E3.K, 2)}`]),
          { affiche: cs(E3.K, 2), diag: v => (proche(v, E3.Kfaux, .03) ? 'K s\'écrit avec des concentrations : [X] = n / V (V en L).' : proche(v, 1 / E3.K, .03) ? 'C\'est l\'inverse.' : '') }),
      ] },

    /* ---------- Exercice 4 ---------- */
    { id: '4', groupe: 'equilibre', titre: 'Avancement final à partir de K', desc: 'Tableau d\'avancement, K en fonction de x<sub>f</sub>, calcul de x<sub>f</sub>',
      contexte: `<p>Dans 100 mL d'une solution aqueuse contenant des ions Cu<sup>2+</sup> à la concentration [Cu<sup>2+</sup>]<sub>i</sub> = 0,10 ${MOLL}, on introduit 0,40 mol d'étain métallique Sn :</p>
        <p>Sn(s) + Cu<sup>2+</sup>(aq) ⇄ Sn<sup>2+</sup>(aq) + Cu(s) ; K = 10<sup>16</sup> à 25 °C.</p>`,
      parties: () => [
        partieTableau({ q: '1. Complète le tableau d\'avancement (quantités en mol).', r: ['Sn', 'Cu<sup>2+</sup>'], p: ['Sn<sup>2+</sup>', 'Cu'], fleche: '⇄',
          lignes: [{ etat: 'initial', x: '0', cases: ['0,40', { bonne: 'nc' }, '0', '0'] },
            { etat: 'final', x: 'x<sub>f</sub>', cases: [{ bonne: 'snx' }, { bonne: 'ncx' }, { bonne: 'x' }, { bonne: 'x' }] }],
          etiquettes: [{ id: 'nc', label: '1,0 × 10<sup>−2</sup>' }, { id: 'nc2', label: '0,10' }, { id: 'snx', label: '0,40 − x<sub>f</sub>' }, { id: 'ncx', label: '1,0 × 10<sup>−2</sup> − x<sub>f</sub>' }, { id: 'x', label: 'x<sub>f</sub>' }],
          diag: f => (f.some(t => t.choix === 'nc2') ? '0,10 mol·L<sup>−1</sup> est une concentration : n = c × V.' : ''),
          correction: demo(['n(Cu<sup>2+</sup>)<sub>i</sub> = 0,10 × 0,100', '= 1,0 × 10<sup>−2</sup> mol', '> État final : 0,40 − x<sub>f</sub> ; 1,0 × 10<sup>−2</sup> − x<sub>f</sub> ; x<sub>f</sub> ; x<sub>f</sub>.']) }),
        choix('2. Exprime K en fonction de x<sub>f</sub>.', [['ok', `K = ${fr('x<sub>f</sub>', '1,0 × 10<sup>−2</sup> − x<sub>f</sub>')}`], ['sol', `K = ${fr('x<sub>f</sub> × x<sub>f</sub>', '(0,40 − x<sub>f</sub>)(1,0 × 10<sup>−2</sup> − x<sub>f</sub>)')}`], ['inv', `K = ${fr('1,0 × 10<sup>−2</sup> − x<sub>f</sub>', 'x<sub>f</sub>')}`]], 'ok',
          demo([`K = ${fr('[Sn<sup>2+</sup>]<sub>éq</sub>', '[Cu<sup>2+</sup>]<sub>éq</sub>')}`, `= ${fr('x<sub>f</sub> / V', '(1,0 × 10<sup>−2</sup> − x<sub>f</sub>) / V')}`, `= ${fr('x<sub>f</sub>', '1,0 × 10<sup>−2</sup> − x<sub>f</sub>')}`]),
          { indices: { sol: 'Sn et Cu sont des solides : ils n\'apparaissent pas.', inv: 'Produits au numérateur.' } }),
        scient('3. Calcule l\'avancement final x<sub>f</sub>.', 'x<sub>f</sub> =', E4.xf, 'mol',
          demo(['K × (1,0 × 10<sup>−2</sup> − x<sub>f</sub>) = x<sub>f</sub>', `⟹ x<sub>f</sub> = ${fr('1,0 × 10<sup>−2</sup> × K', '1 + K')}`, `= ${fr('1,0 × 10<sup>−2</sup> × 10<sup>16</sup>', '1 + 10<sup>16</sup>')}`, `≈ ${sci(E4.xf, 2)} mol`,
            '> x<sub>f</sub> = x<sub>max</sub> : Cu<sup>2+</sup> est entièrement consommé ; K est très grand, la transformation est totale.']),
          { diag: v => (proche(v, 0.40, .03) ? 'Sn est en excès : c\'est Cu<sup>2+</sup> qui limite.' : '') }),
      ] },

    /* ---------- Exercice 5 ---------- */
    { id: '5', groupe: 'equilibre', titre: 'Prévoir le sens d\'évolution (1)', desc: 'Concentrations après mélange, Q<sub>r,i</sub>, sens d\'évolution',
      contexte: `<p>On mélange V<sub>1</sub> = 20,0 mL de solution de nitrate d'argent (Ag<sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)) à C<sub>1</sub> = 1,0 × 10<sup>−1</sup> ${MOLL} et V<sub>2</sub> = 30,0 mL de solution de nitrate de cuivre (Cu<sup>2+</sup>(aq) + 2 NO<sub>3</sub><sup>−</sup>(aq)) à C<sub>2</sub> = 5,0 × 10<sup>−2</sup> ${MOLL}. On plonge un fil de cuivre et un fil d'argent.</p>
        <p>Cu(s) + 2 Ag<sup>+</sup>(aq) ⇄ Cu<sup>2+</sup>(aq) + 2 Ag(s) ; K = 2,2 × 10<sup>15</sup> à 25 °C.</p>`,
      parties: () => [
        scient('1. a. Calcule la concentration des ions Ag<sup>+</sup> dans l\'état initial.', '[Ag<sup>+</sup>]<sub>i</sub> =', E5.Ag, MOLL,
          demo([`[Ag<sup>+</sup>]<sub>i</sub> = ${fr('C<sub>1</sub> × V<sub>1</sub>', 'V<sub>1</sub> + V<sub>2</sub>')}`, `= ${fr('1,0 × 10<sup>−1</sup> × 20,0', '50,0')}`, `= ${sci(E5.Ag, 2)} ${MOLL}`]),
          { diag: v => (proche(v, E5.C1, .03) ? 'La solution est diluée dans le volume total.' : '') }),
        scient('1. b. Calcule [Cu<sup>2+</sup>]<sub>i</sub>.', '[Cu<sup>2+</sup>]<sub>i</sub> =', E5.Cu, MOLL,
          demo([`[Cu<sup>2+</sup>]<sub>i</sub> = ${fr('C<sub>2</sub> × V<sub>2</sub>', 'V<sub>1</sub> + V<sub>2</sub>')}`, `= ${fr('5,0 × 10<sup>−2</sup> × 30,0', '50,0')}`, `= ${sci(E5.Cu, 2)} ${MOLL}`])),
        scient('1. c. Calcule [NO<sub>3</sub><sup>−</sup>]<sub>i</sub> (ions spectateurs).', '[NO<sub>3</sub><sup>−</sup>]<sub>i</sub> =', E5.NO3, MOLL,
          demo([`[NO<sub>3</sub><sup>−</sup>]<sub>i</sub> = ${fr('C<sub>1</sub> V<sub>1</sub> + 2 C<sub>2</sub> V<sub>2</sub>', 'V<sub>1</sub> + V<sub>2</sub>')}`, `= ${fr('1,0 × 10<sup>−1</sup> × 20,0 + 2 × 5,0 × 10<sup>−2</sup> × 30,0', '50,0')}`, `= ${sci(E5.NO3, 2)} ${MOLL}`]),
          { diag: v => (proche(v, (E5.C1 * E5.V1 + E5.C2 * E5.V2) / E5.Vt, .03) ? 'La solution de nitrate de cuivre apporte 2 NO<sub>3</sub><sup>−</sup> par Cu<sup>2+</sup>.' : '') }),
        nombre(`2. a. Calcule le quotient de réaction initial Q<sub>r,i</sub>.`, 'Q<sub>r,i</sub> =', E5.Q, '',
          demo([`Q<sub>r,i</sub> = ${fr('[Cu<sup>2+</sup>]<sub>i</sub>', '[Ag<sup>+</sup>]<sub>i</sub><sup>2</sup>')}`, `= ${fr(sci(E5.Cu, 2), `(${sci(E5.Ag, 2)})<sup>2</sup>`)}`, `≈ ${cs(E5.Q, 3)}`]),
          { cs: 3, affiche: cs(E5.Q, 3), diag: v => (proche(v, E5.Cu / E5.Ag, .03) ? '[Ag<sup>+</sup>] est au carré (nombre stœchiométrique 2).' : '') }),
        choix('2. b. Dans quel sens la transformation évolue-t-elle spontanément ?', [['d', 'sens direct : Q<sub>r,i</sub> < K'], ['i', 'sens indirect : Q<sub>r,i</sub> > K']], 'd',
          `<p>Q<sub>r,i</sub> ≈ ${cs(E5.Q, 3)} < K = 2,2 × 10<sup>15</sup> : évolution dans le sens direct (le cuivre est oxydé, de l'argent se dépose).</p>`, { indices: { i: 'Compare Q<sub>r,i</sub> à K = 2,2 × 10<sup>15</sup> : Q<sub>r,i</sub> est bien plus petit.' }, melanger: false }),
      ] },

    /* ---------- Exercice 6 ---------- */
    { id: '6', groupe: 'equilibre', titre: 'Prévoir le sens d\'évolution (2)', desc: 'Concentrations initiales, Q<sub>r,i</sub>, sens d\'évolution',
      contexte: `<p>Un système chimique de volume V = 200,0 mL est constitué de 2,6 × 10<sup>−3</sup> mol d'ions argent (Ag<sup>+</sup>), 1,0 × 10<sup>−3</sup> mol d'ions plomb(II) (Pb<sup>2+</sup>), 2,0 × 10<sup>−3</sup> mol d'argent métallique (Ag) et 1,5 × 10<sup>−3</sup> mol de plomb métallique (Pb).</p>
        <p>2 Ag(s) + Pb<sup>2+</sup>(aq) ⇄ 2 Ag<sup>+</sup>(aq) + Pb(s) ; K = 3,3 × 10<sup>−32</sup> à 25 °C.</p>`,
      parties: () => [
        scient('1. a. Calcule [Ag<sup>+</sup>]<sub>i</sub>.', '[Ag<sup>+</sup>]<sub>i</sub> =', E6.Ag, MOLL, demo(['[Ag<sup>+</sup>]<sub>i</sub> = n / V', `= ${fr('2,6 × 10<sup>−3</sup>', '0,2000')}`, `= ${sci(E6.Ag, 2)} ${MOLL}`]),
          { diag: v => (proche(v, E6.nAg / 200, .03) ? 'Le volume doit être en litres.' : '') }),
        scient('1. b. Calcule [Pb<sup>2+</sup>]<sub>i</sub>.', '[Pb<sup>2+</sup>]<sub>i</sub> =', E6.Pb, MOLL, demo(['[Pb<sup>2+</sup>]<sub>i</sub> = n / V', `= ${fr('1,0 × 10<sup>−3</sup>', '0,2000')}`, `= ${sci(E6.Pb, 2)} ${MOLL}`])),
        scient('2. a. Calcule le quotient de réaction initial.', 'Q<sub>r,i</sub> =', E6.Q, '',
          demo([`Q<sub>r,i</sub> = ${fr('[Ag<sup>+</sup>]<sub>i</sub><sup>2</sup>', '[Pb<sup>2+</sup>]<sub>i</sub>')}`, `= ${fr(`(${sci(E6.Ag, 2)})<sup>2</sup>`, sci(E6.Pb, 2))}`, `≈ ${sci(E6.Q, 2)}`, '> Les solides Ag et Pb n\'apparaissent pas.']),
          { diag: v => (proche(v, 1 / E6.Q, .03) ? 'Ag<sup>+</sup> est un produit : il est au numérateur.' : proche(v, E6.Ag / E6.Pb, .03) ? '[Ag<sup>+</sup>] est au carré.' : '') }),
        choix('2. b. Sens d\'évolution spontanée :', [['d', 'sens direct : Q<sub>r,i</sub> < K'], ['i', 'sens indirect : Q<sub>r,i</sub> > K']], 'i',
          `<p>Q<sub>r,i</sub> ≈ ${sci(E6.Q, 2)} > K = 3,3 × 10<sup>−32</sup> : évolution dans le sens indirect (les ions argent sont réduits, le plomb est oxydé).</p>`, { indices: { d: 'Compare Q<sub>r,i</sub> à K = 3,3 × 10<sup>−32</sup> : Q<sub>r,i</sub> est bien plus grand.' }, melanger: false }),
      ] },

    /* ---------- Exercice 7 ---------- */
    { id: '7', groupe: 'equilibre', titre: 'Exprimer une constante d\'équilibre', desc: 'Dismutation des ions hypochlorite de l\'eau de Javel',
      contexte: `<p>Couples : ClO<sup>−</sup>(aq)/Cl<sup>−</sup>(aq) ; ClO<sub>3</sub><sup>−</sup>(aq)/ClO<sup>−</sup>(aq).</p>
        <p>Les ions hypochlorite ClO<sup>−</sup> de l'eau de Javel se dismutent avec une élévation de température en donnant des ions chlorate ClO<sub>3</sub><sup>−</sup> et des ions chlorure. Une dismutation est une transformation au cours de laquelle une espèce joue à la fois le rôle d'oxydant et de réducteur.</p>`,
      parties: () => [
        gabarit('1. a. Équilibre la demi-équation du couple ClO<sup>−</sup>/Cl<sup>−</sup> (milieu acide).',
          ['ClO<sup>−</sup> + ', { v: 2, aria: 'Nombre de H+' }, ' H<sup>+</sup> + ', { v: 2, aria: 'Nombre d\'électrons' }, ` ${E} = Cl<sup>−</sup> + `, { v: 1, aria: 'Nombre de H2O' }, ' H<sub>2</sub>O'],
          demo(['> O : 1 H<sub>2</sub>O à droite ; H : 2 H<sup>+</sup> à gauche ; charges : 2 électrons.', c(`ClO<sup>−</sup> + 2 H<sup>+</sup> + 2 ${E} = Cl<sup>−</sup> + H<sub>2</sub>O`)])),
        gabarit('1. b. Équilibre la demi-équation du couple ClO<sub>3</sub><sup>−</sup>/ClO<sup>−</sup>.',
          ['ClO<sub>3</sub><sup>−</sup> + ', { v: 4, aria: 'Nombre de H+' }, ' H<sup>+</sup> + ', { v: 4, aria: 'Nombre d\'électrons' }, ` ${E} = ClO<sup>−</sup> + `, { v: 2, aria: 'Nombre de H2O' }, ' H<sub>2</sub>O'],
          demo(['> O : 2 H<sub>2</sub>O à droite ; H : 4 H<sup>+</sup> ; charges : 4 électrons.', c(`ClO<sub>3</sub><sup>−</sup> + 4 H<sup>+</sup> + 4 ${E} = ClO<sup>−</sup> + 2 H<sub>2</sub>O`)])),
        choix('1. c. Équation de la dismutation :', [['ok', '3 ClO<sup>−</sup>(aq) ⇄ 2 Cl<sup>−</sup>(aq) + ClO<sub>3</sub><sup>−</sup>(aq)'], ['a', '2 ClO<sup>−</sup>(aq) ⇄ Cl<sup>−</sup>(aq) + ClO<sub>3</sub><sup>−</sup>(aq)'], ['b', 'ClO<sup>−</sup>(aq) + ClO<sub>3</sub><sup>−</sup>(aq) ⇄ 2 Cl<sup>−</sup>(aq)']], 'ok',
          demo([`2 × (ClO<sup>−</sup> + 2 H<sup>+</sup> + 2 ${E} = Cl<sup>−</sup> + H<sub>2</sub>O)`, `ClO<sup>−</sup> + 2 H<sub>2</sub>O = ClO<sub>3</sub><sup>−</sup> + 4 H<sup>+</sup> + 4 ${E}`,
            '> On additionne : les électrons, H<sup>+</sup> et H<sub>2</sub>O disparaissent.', c('3 ClO<sup>−</sup>(aq) ⇄ 2 Cl<sup>−</sup>(aq) + ClO<sub>3</sub><sup>−</sup>(aq)')]),
          { indices: { a: 'Il faut autant d\'électrons captés (2 × 2) que cédés (4).', b: 'ClO<sup>−</sup> est le seul réactif : il est à la fois oxydé et réduit.' } }),
        choixQr('2. Exprime la constante d\'équilibre en fonction des concentrations.', REACTIONS.javel, 'éq'),
      ] },

    /* ---------- Exercice 8 ---------- */
    { id: '8', groupe: 'equilibre', titre: 'Prévoir le sens d\'évolution (3)', desc: 'Diiode et acide ascorbique : équation, sens, taux d\'avancement final',
      contexte: `<p>On mélange V<sub>1</sub> = 10,0 mL d'une solution d'acide ascorbique C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> à 3,00 mmol·L<sup>−1</sup> avec V<sub>2</sub> = 5,00 mL de solution aqueuse de diiode à 2,50 mmol·L<sup>−1</sup>.</p>
        ${donnees(['couples : I<sub>2</sub>(aq)/I<sup>−</sup>(aq) ; C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>(aq)/C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>(aq)', 'K = 3,8 × 10<sup>16</sup> à 25 °C', 'à l\'équilibre, [I<sup>−</sup>] = 1,67 mmol·L<sup>−1</sup>'])}`,
      parties: () => [
        choix('1. Équation de la réaction :', [['ok', 'I<sub>2</sub>(aq) + C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>(aq) ⇄ 2 I<sup>−</sup>(aq) + C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>(aq) + 2 H<sup>+</sup>(aq)'],
          ['inv', '2 I<sup>−</sup>(aq) + C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>(aq) + 2 H<sup>+</sup>(aq) ⇄ I<sub>2</sub>(aq) + C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>(aq)'], ['h', 'I<sub>2</sub>(aq) + C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>(aq) ⇄ 2 I<sup>−</sup>(aq) + C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>(aq)']], 'ok',
          demo([`I<sub>2</sub> + 2 ${E} = 2 I<sup>−</sup>`, `C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> = C<sub>6</sub>H<sub>6</sub>O<sub>6</sub> + 2 H<sup>+</sup> + 2 ${E}`, c('I<sub>2</sub> + C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> ⇄ 2 I<sup>−</sup> + C<sub>6</sub>H<sub>6</sub>O<sub>6</sub> + 2 H<sup>+</sup>')]),
          { indices: { inv: 'On mélange le diiode et l\'acide ascorbique : ce sont les réactifs.', h: 'L\'élément H n\'est pas conservé : il manque 2 H<sup>+</sup>.' } }),
        choix('2. a. Que vaut Q<sub>r,i</sub> ?', [['0', '0'], ['1', '1'], ['inf', 'il est infini']], '0',
          '<p>Les produits (I<sup>−</sup>, C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>, H<sup>+</sup>) sont absents au départ : Q<sub>r,i</sub> = 0.</p>', { indices: { '1': 'Les produits sont au numérateur, et il n\'y en a pas au départ.', inf: 'Il serait infini s\'il manquait un réactif. Ici, ce sont les produits qui manquent.' }, melanger: false }),
        choix('2. b. Sens d\'évolution :', [['d', 'sens direct'], ['i', 'sens indirect']], 'd', '<p>Q<sub>r,i</sub> = 0 < K : sens direct.</p>', { indices: { i: 'Il n\'y a pas encore de produits à consommer : Q<sub>r,i</sub> = 0 est plus petit que K.' }, melanger: false }),
        scient('3. a. Calcule la quantité initiale de diiode n(I<sub>2</sub>)<sub>i</sub>.', 'n(I<sub>2</sub>)<sub>i</sub> =', E8.nI2, 'mol',
          demo(['n(I<sub>2</sub>)<sub>i</sub> = c<sub>2</sub> × V<sub>2</sub>', '= 2,50 × 10<sup>−3</sup> × 5,00 × 10<sup>−3</sup>', `= ${sci(E8.nI2, 3)} mol`]),
          { cs: 3, diag: v => (proche(v, E8.c2 * 5, .03) || proche(v, 2.5 * 5e-3, .03) ? 'Convertis : 2,50 mmol·L<sup>−1</sup> = 2,50 × 10<sup>−3</sup> mol·L<sup>−1</sup> et 5,00 mL = 5,00 × 10<sup>−3</sup> L.' : '') }),
        scient('3. b. Calcule la quantité initiale d\'acide ascorbique.', 'n(C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>)<sub>i</sub> =', E8.nAsc, 'mol',
          demo(['n = c<sub>1</sub> × V<sub>1</sub>', '= 3,00 × 10<sup>−3</sup> × 10,0 × 10<sup>−3</sup>', `= ${sci(E8.nAsc, 3)} mol`]), { cs: 3 }),
        scient('3. c. Déduis-en l\'avancement maximal x<sub>max</sub>.', 'x<sub>max</sub> =', E8.xmax, 'mol',
          demo(['> Nombres stœchiométriques 1 : le réactif limitant est le moins abondant, I<sub>2</sub>.', `x<sub>max</sub> = n(I<sub>2</sub>)<sub>i</sub>`, `= ${sci(E8.xmax, 3)} mol`]),
          { cs: 3, calc: false, diag: v => (proche(v, E8.nAsc, .03) ? 'C\'est le diiode qui est limitant.' : '') }),
        scient('3. d. Calcule l\'avancement final x<sub>f</sub> (n(I<sup>−</sup>)<sub>f</sub> = 2 x<sub>f</sub>).', 'x<sub>f</sub> =', E8.xf, 'mol',
          demo(['n(I<sup>−</sup>)<sub>f</sub> = 2 x<sub>f</sub>', `⟹ x<sub>f</sub> = ${fr('[I<sup>−</sup>]<sub>éq</sub> × (V<sub>1</sub> + V<sub>2</sub>)', '2')}`, `= ${fr('1,67 × 10<sup>−3</sup> × 15,0 × 10<sup>−3</sup>', '2')}`, `≈ ${sci(E8.xf, 3)} mol`]),
          { cs: 3, diag: v => (proche(v, 2 * E8.xf, .03) ? 'n(I<sup>−</sup>) = 2 x<sub>f</sub> : divise par 2.' : proche(v, E8.I * E8.V2 / 2, .03) || proche(v, E8.I * E8.V1 / 2, .03) ? 'Le volume est le volume total du mélange, 15,0 mL.' : '') }),
        nombre('3. e. Calcule le taux d\'avancement final τ.', 'τ =', 1, '', demo(['τ = x<sub>f</sub> / x<sub>max</sub>', `= ${fr(sci(E8.xf, 3), sci(E8.xmax, 3))}`, '≈ 1', '> La transformation est totale (K est très grand).']), { rel: .02, affiche: '1' }),
      ] },

    /* ---------- Exercice 9 ---------- */
    { id: '9', groupe: 'piles', titre: 'Durée de fonctionnement d\'une pile', desc: 'Pile diiode-zinc : polarités, demi-équations, titrage, durée',
      contexte: `${figPile({ g: { electrode: 'Pt', sol: 'I<sub>2</sub> + I<sup>−</sup>', couleur: COUL.jaune, metal: COUL.metal }, d: { electrode: 'Zn', sol: 'Zn<sup>2+</sup>', couleur: COUL.solution, metal: COUL.zinc }, appareil: 'mA', com: 'd', R: true, anode: null,
          aria: 'Pile diiode-zinc : à gauche, électrode de platine dans 100 mL de solution de diiode et d\'ions iodure (compartiment 2) ; à droite, électrode de zinc dans une solution d\'ions zinc (compartiment 1) ; pont salin ; milliampèremètre, borne mA reliée au platine, borne COM reliée à la résistance R puis au zinc.' })}
        <p>Compartiment 2 (à gauche) : électrode de platine dans 100 mL de solution contenant du diiode I<sub>2</sub>(aq) et des ions iodure I<sup>−</sup>(aq). Compartiment 1 (à droite) : électrode de zinc dans une solution d'ions Zn<sup>2+</sup>(aq). La borne mA de l'ampèremètre est reliée au platine, sa borne COM à la résistance R puis au zinc ; il affiche +50 : I = 50 mA.</p>
        <p>Concentrations initiales : [Zn<sup>2+</sup>]<sub>i</sub> = 1,0 × 10<sup>−1</sup> ${MOLL} ; [I<sub>2</sub>]<sub>i</sub> = 1,0 × 10<sup>−1</sup> ${MOLL} ; [I<sup>−</sup>]<sub>i</sub> = 5,0 × 10<sup>−2</sup> ${MOLL}.</p>
        <p>Titrage du diiode restant par une solution de thiosulfate de sodium (2 Na<sup>+</sup> + S<sub>2</sub>O<sub>3</sub><sup>2−</sup>) à C<sub>1</sub> = 2,0 × 10<sup>−1</sup> ${MOLL} : 2 S<sub>2</sub>O<sub>3</sub><sup>2−</sup>(aq) + I<sub>2</sub>(aq) → S<sub>4</sub>O<sub>6</sub><sup>2−</sup>(aq) + 2 I<sup>−</sup>(aq). Après la durée de fonctionnement Δt, V<sub>E</sub> = 14,7 mL.</p>
        ${donnees(['couples : I<sub>2</sub>(aq)/I<sup>−</sup>(aq) ; Zn<sup>2+</sup>(aq)/Zn(s)', 'N<sub>A</sub> = 6,02 × 10<sup>23</sup> mol<sup>−1</sup> ; e = 1,6 × 10<sup>−19</sup> C', 'l\'électrode de platine ne subit aucune transformation'])}`,
      parties: () => [
        choix('1. a. Dans le circuit extérieur, le courant va :', [['pz', 'du platine vers le zinc'], ['zp', 'du zinc vers le platine']], 'pz',
          '<p>L\'ampèremètre affiche une valeur positive : le courant entre par la borne mA (côté platine) et sort par COM (côté zinc). Il va du platine vers le zinc à l\'extérieur de la pile.</p>', { indices: { zp: 'La valeur affichée est positive : le courant entre par la borne mA et sort par COM. Regarde où est branchée la borne COM.' } }),
        choix('1. b. Polarités de la pile :', [['ok', 'platine : borne + ; zinc : borne −'], ['ko', 'platine : borne − ; zinc : borne +']], 'ok',
          '<p>Le courant sort de la pile par sa borne + : le platine est la borne +, le zinc la borne −.</p>', { indices: { ko: 'Le courant sort de la pile par sa borne +. Il va ici du platine vers le zinc.' } }),
        choix('2. a. Réaction à l\'électrode de platine (les électrons y arrivent) :', [['ok', `I<sub>2</sub> + 2 ${E} → 2 I<sup>−</sup>`], ['inv', `2 I<sup>−</sup> → I<sub>2</sub> + 2 ${E}`], ['pt', `Pt → Pt<sup>2+</sup> + 2 ${E}`]], 'ok',
          `<p>Les électrons arrivent à la borne + : réduction du diiode, I<sub>2</sub> + 2 ${E} → 2 I<sup>−</sup> (le platine ne réagit pas).</p>`, { indices: { pt: 'Le platine ne subit aucune transformation.', inv: 'Les électrons arrivent au platine : ils sont consommés.' } }),
        choix('2. b. Réaction à l\'électrode de zinc :', [['ok', `Zn → Zn<sup>2+</sup> + 2 ${E}`], ['inv', `Zn<sup>2+</sup> + 2 ${E} → Zn`]], 'ok',
          `<p>Les électrons partent de la borne − : oxydation du zinc, Zn → Zn<sup>2+</sup> + 2 ${E}.</p>`, { indices: { inv: 'C\'est une réduction : elle aurait lieu à la borne +. Le zinc est la borne − : il cède des électrons.' } }),
        scient('3. a. Calcule la quantité initiale de diiode dans le compartiment 2.', 'n(I<sub>2</sub>)<sub>i</sub> =', E9.ni, 'mol',
          demo(['n(I<sub>2</sub>)<sub>i</sub> = [I<sub>2</sub>]<sub>i</sub> × V', '= 1,0 × 10<sup>−1</sup> × 0,100', `= ${sci(E9.ni, 2)} mol`])),
        scient('3. b. Calcule la quantité de diiode restant (titrage).', 'n(I<sub>2</sub>)<sub>restant</sub> =', E9.nr, 'mol',
          demo(['> À l\'équivalence : n(S<sub>2</sub>O<sub>3</sub><sup>2−</sup>) / 2 = n(I<sub>2</sub>)', `n(I<sub>2</sub>)<sub>restant</sub> = ${fr('C<sub>1</sub> × V<sub>E</sub>', '2')}`, `= ${fr('2,0 × 10<sup>−1</sup> × 14,7 × 10<sup>−3</sup>', '2')}`, `= ${sci(E9.nr, 3)} mol`]),
          { cs: 3, diag: v => (proche(v, 2 * E9.nr, .03) ? 'Il faut 2 S<sub>2</sub>O<sub>3</sub><sup>2−</sup> pour 1 I<sub>2</sub> : divise par 2.' : proche(v, E9.nr / 4, .03) ? 'n(I<sub>2</sub>) = C<sub>1</sub> V<sub>E</sub> / 2.' : '') }),
        scient('3. c. Calcule la quantité de diiode consommé.', 'n(I<sub>2</sub>)<sub>consommé</sub> =', E9.nc, 'mol',
          demo(['n(I<sub>2</sub>)<sub>consommé</sub> = n(I<sub>2</sub>)<sub>i</sub> − n(I<sub>2</sub>)<sub>restant</sub>', `= ${sci(E9.ni, 2)} − ${sci(E9.nr, 3)}`, `= ${sci(E9.nc, 3)} mol`]), { cs: 3 }),
        scient(`3. d. Déduis-en la quantité d'électrons échangés n(${E}).`, `n(${E}) =`, E9.ne, 'mol',
          demo([`> I<sub>2</sub> + 2 ${E} → 2 I<sup>−</sup> : 2 électrons par molécule de diiode.`, `n(${E}) = 2 × n(I<sub>2</sub>)<sub>consommé</sub>`, `= 2 × ${sci(E9.nc, 3)}`, `= ${sci(E9.ne, 4)} mol`, `≈ ${sci(E9.ne, 3)} mol`]),
          { cs: 3, diag: v => (proche(v, E9.nc, .03) ? '2 électrons par molécule de diiode réduite.' : '') }),
        scient('3. e. Calcule la charge Q qui a circulé.', 'Q =', E9.Q, 'C',
          demo([...NAE, `Q = n(${E}) × N<sub>A</sub> × e`, `= ${sci(E9.ne, 4)} × ${sci(NA * e, 3)}`, `≈ ${sci(E9.Q, 4)} C`, `≈ ${sci(E9.Q, 3)} C`]), { cs: 3 }),
        nombre('3. f. Calcule la durée de fonctionnement Δt, en heures.', 'Δt =', E9.h, 'h',
          demo(['Δt = Q / I', `= ${fr(sci(E9.Q, 4), '50 × 10<sup>−3</sup>')}`, `≈ ${sci(E9.dt, 3)} s`, `≈ ${fmt(E9.h, 1)} h`]),
          { affiche: fmt(E9.h, 1), diag: v => (proche(v, E9.dt, .03) ? 'Tu as la durée en secondes : divise par 3 600.' : proche(v, E9.Q / 50 / 3600, .03) ? 'I = 50 mA = 50 × 10<sup>−3</sup> A.' : '') }),
      ] },

    /* ---------- Exercice 10 ---------- */
    { id: '10', groupe: 'piles', titre: 'Étude d\'une pile cuivre-aluminium', desc: 'Schéma, demi-équations, Q<sub>r,i</sub>, quantités initiales, Q<sub>max</sub>',
      contexte: `<p>Une pile est composée de deux demi-piles reliées par un pont salin. La première est une lame d'aluminium de masse m<sub>1</sub> = 1,0 g dans 50 mL de solution de sulfate d'aluminium (2 Al<sup>3+</sup> + 3 SO<sub>4</sub><sup>2−</sup>) avec [Al<sup>3+</sup>] = 5,0 × 10<sup>−1</sup> ${MOLL}. La seconde est une lame de cuivre de masse m<sub>2</sub> = 8,9 g dans 50 mL de solution de sulfate de cuivre (Cu<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup>) avec [Cu<sup>2+</sup>] = 5,0 × 10<sup>−1</sup> ${MOLL}.</p>
        <p>Un ampèremètre et une résistance en série indiquent que le courant circule de la plaque de cuivre vers la plaque d'aluminium à l'extérieur de la pile.</p>
        <p>Équation de fonctionnement : 3 Cu<sup>2+</sup>(aq) + 2 Al(s) ⇄ 3 Cu(s) + 2 Al<sup>3+</sup>(aq) (1)</p>
        ${donnees(['N<sub>A</sub> = 6,02 × 10<sup>23</sup> mol<sup>−1</sup> ; e = 1,6 × 10<sup>−19</sup> C', 'M(Al) = 27,0 g·mol<sup>−1</sup> ; M(Cu) = 63,5 g·mol<sup>−1</sup>', 'couples : Cu<sup>2+</sup>(aq)/Cu(s) ; Al<sup>3+</sup>(aq)/Al(s)'])}`,
      parties: () => [
        partiePile('1. Complète le schéma annoté de la pile (aluminium à gauche) et indique les polarités (« Vérifier » contrôle tout).',
          { anode: 'Al', cathode: 'Cu', anodeSide: 'L', hint: 'current', appareil: 'A', gML: true, gIL: true, gMR: true, gIR: true },
          `<p>Le courant va du cuivre vers l'aluminium à l'extérieur : il sort par la borne + (cuivre) et entre par la borne − (aluminium). Les électrons vont de l'aluminium vers le cuivre dans les fils ; dans le pont salin, les anions vont vers l'aluminium, les cations vers le cuivre.</p>
            ${figPile({ g: { electrode: 'Al', sol: 'Al<sup>3+</sup>', couleur: COUL.solution, metal: COUL.metal }, d: { electrode: 'Cu', sol: 'Cu<sup>2+</sup>', couleur: COUL.bleu, metal: COUL.cuivre }, appareil: 'A', com: 'g', R: true, anode: 'g', voir: { pol: true, e: true, I: true, ions: true, roles: true } })}`),
        choix('2. a. Demi-équation à l\'électrode d\'aluminium :', [['ok', `Al = Al<sup>3+</sup> + 3 ${E}`], ['inv', `Al<sup>3+</sup> + 3 ${E} = Al`], ['n', `Al = Al<sup>3+</sup> + 2 ${E}`]], 'ok',
          `<p>Borne − : oxydation, Al = Al<sup>3+</sup> + 3 ${E}.</p>`, { indices: { inv: 'Al<sup>3+</sup> + 3 e<sup>−</sup> = Al est une réduction : elle aurait lieu à la borne +.', n: 'Les charges ne sont pas équilibrées : l\'ion Al<sup>3+</sup> porte 3 charges +, il faut 3 électrons.' } }),
        choix('2. b. Demi-équation à l\'électrode de cuivre :', [['ok', `Cu<sup>2+</sup> + 2 ${E} = Cu`], ['inv', `Cu = Cu<sup>2+</sup> + 2 ${E}`]], 'ok',
          `<p>Borne + : réduction, Cu<sup>2+</sup> + 2 ${E} = Cu.</p>`, { indices: { inv: 'Cu = Cu<sup>2+</sup> + 2 e<sup>−</sup> est une oxydation : elle aurait lieu à la borne −.' } }),
        nombre('3. Calcule le quotient de réaction initial Q<sub>r,i</sub>.', 'Q<sub>r,i</sub> =', E10.Q, '',
          demo([`Q<sub>r,i</sub> = ${fr('[Al<sup>3+</sup>]<sub>i</sub><sup>2</sup>', '[Cu<sup>2+</sup>]<sub>i</sub><sup>3</sup>')}`, `= ${fr('(5,0 × 10<sup>−1</sup>)<sup>2</sup>', '(5,0 × 10<sup>−1</sup>)<sup>3</sup>')}`, `= ${fmt(E10.Q, 1)}`]),
          { affiche: fmt(E10.Q, 1), diag: v => (proche(v, 1, .03) ? 'Les concentrations sont élevées à la puissance de leur nombre stœchiométrique (2 et 3).' : proche(v, 1 / E10.Q, .03) ? 'C\'est l\'inverse.' : '') }),
        choix('4. K = 10<sup>200</sup>. Le sens d\'évolution observé est-il cohérent ?', [['o', 'oui : Q<sub>r,i</sub> < K, sens direct : l\'aluminium est oxydé'], ['n', 'non : Q<sub>r,i</sub> < K, sens indirect']], 'o',
          '<p>Q<sub>r,i</sub> = 2,0 < K = 10<sup>200</sup> : sens direct, Al est oxydé (borne −) et Cu<sup>2+</sup> réduit (borne +), comme l\'indique le sens du courant.</p>', { indices: { n: 'Q<sub>r,i</sub> < K donne le sens direct, pas le sens indirect.' } }),
        nombre('5. a. Calcule n(Al)<sub>i</sub>.', 'n(Al) =', E10.nAl, 'mol', demo(['n(Al) = m<sub>1</sub> / M(Al)', `= ${fr('1,0', '27,0')}`, `≈ ${cs(E10.nAl, 2)} mol`]), { affiche: cs(E10.nAl, 2) }),
        nombre('5. b. Calcule n(Al<sup>3+</sup>)<sub>i</sub>.', 'n(Al<sup>3+</sup>) =', E10.nAl3, 'mol', demo(['n(Al<sup>3+</sup>) = [Al<sup>3+</sup>] × V', '= 5,0 × 10<sup>−1</sup> × 50 × 10<sup>−3</sup>', `= ${cs(E10.nAl3, 2)} mol`]),
          { affiche: cs(E10.nAl3, 2), diag: v => (proche(v, 25, .03) ? 'Le volume doit être en litres.' : '') }),
        nombre('5. c. Calcule n(Cu)<sub>i</sub>.', 'n(Cu) =', E10.nCu, 'mol', demo(['n(Cu) = m<sub>2</sub> / M(Cu)', `= ${fr('8,9', '63,5')}`, `≈ ${cs(E10.nCu, 2)} mol`]), { affiche: cs(E10.nCu, 2) }),
        nombre('5. d. Calcule n(Cu<sup>2+</sup>)<sub>i</sub>.', 'n(Cu<sup>2+</sup>) =', E10.nCu2, 'mol', demo(['n(Cu<sup>2+</sup>) = [Cu<sup>2+</sup>] × V', '= 5,0 × 10<sup>−1</sup> × 50 × 10<sup>−3</sup>', `= ${cs(E10.nCu2, 2)} mol`]), { affiche: cs(E10.nCu2, 2) }),
        scient('6. a. Calcule l\'avancement maximal x<sub>max</sub>.', 'x<sub>max</sub> =', E10.xmax, 'mol',
          demo(['> Hypothèse Al limitant : 2 x<sub>max</sub> = n(Al)', `x<sub>max</sub> = ${fr(cs(E10.nAl, 2), '2')}`, `≈ ${sci(E10.xAl, 2)} mol`,
            '> Hypothèse Cu<sup>2+</sup> limitant : 3 x<sub>max</sub> = n(Cu<sup>2+</sup>)', `x<sub>max</sub> = ${fr(cs(E10.nCu2, 2), '3')}`, `≈ ${sci(E10.xCu, 2)} mol`,
            `> La plus petite valeur : Cu<sup>2+</sup> est limitant, x<sub>max</sub> ≈ ${sci(E10.xmax, 2)} mol.`]),
          { diag: v => (proche(v, E10.xAl, .03) ? 'Compare aussi avec Cu<sup>2+</sup> : 3 x<sub>max</sub> = n(Cu<sup>2+</sup>).' : proche(v, E10.nCu2, .03) ? 'Cu<sup>2+</sup> a pour nombre stœchiométrique 3 : divise par 3.' : '') }),
        scient(`6. b. Déduis-en n(${E}) échangés.`, `n(${E}) =`, E10.ne, 'mol',
          demo([`> 3 × (Cu<sup>2+</sup> + 2 ${E} = Cu) : 6 électrons échangés par avancement x.`, `n(${E}) = 6 x<sub>max</sub>`, `= 6 × ${sci(E10.xmax, 2)}`, `≈ ${sci(E10.ne, 2)} mol`]),
          { diag: v => (proche(v, 2 * E10.xmax, .03) || proche(v, 3 * E10.xmax, .03) ? 'Dans l\'équation (1), 2 Al cèdent 6 électrons à 3 Cu<sup>2+</sup>.' : '') }),
        scient('6. c. Calcule la quantité d\'électricité maximale Q<sub>max</sub>.', 'Q<sub>max</sub> =', E10.Qmax, 'C',
          demo([...NAE, `Q<sub>max</sub> = n(${E}) × N<sub>A</sub> × e`, `= ${sci(E10.ne, 2)} × ${sci(NA * e, 3)}`, `≈ ${sci(E10.Qmax, 2)} C`])),
      ] },
  ];

  Object.assign(EP, { EXERCICES, GROUPES_EX, VALEURS_EX: { E1, E3, E4, E5, E6, E8, E9, E10 } });
})();
