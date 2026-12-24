/* ============================================================
   Atelier « schéma du titrage » (application « Titrages »)

   Méthode 1 du professeur : schéma du titrage avec les grandeurs importantes
   (burette : espèce titrante, c, V_éq ; bécher : espèce titrée, c inconnue, V
   prélevé à la pipette), puis équation de la réaction de titrage, puis relation
   à l'équivalence (phrase, n_A / a = n_B / b, n remplacés par c × V lus sur le
   schéma), enfin calcul de la grandeur cherchée.

   TI.SITUATIONS                 situations fixes (exemple du cours, ex. 2 à 5 et 9)
   TI.situationHasard()          situation tirée au hasard dans la banque (acide-base, oxydoréduction)
   TI.coefs(S)                   { a (titrant), b (titré) }
   TI.inconnue(S)                concentration inconnue c_B (mol·L⁻¹) ou null (protocole sans valeurs)

   Étapes (montables en plusieurs exemplaires, pas d'état global) :
   TI.atelier.schema(zPalette, zFig, S, api)   placer les données de l'énoncé sur le schéma
   TI.atelier.equation(zone, S, api)           écrire l'équation (espèces, coefficients)
   TI.atelier.cv(zone, S, api)                 remplacer les n par les c × V du schéma
     api = { erreur(diag), reussi(), effacer(), fini() } (celle des parties de TI.question)
   TI.atelier.parties(S, etapes)               parties de question pour TI.question
     etapes : liste parmi 'schema', 'equation', 'phrase', 'relation', 'cv', 'isoler', 'valeur'
   TI.atelier.page(zone)                       page « Atelier : schéma du titrage » (un écran)
   ============================================================ */
(function () {
  'use strict';
  const T = window.TI;
  const { de, esp, F, fr, fmt, cs, sci, demo, equation, membre, NB, CALC, MOLL, el, melanger, hasard, entre, secouer } = T;

  /* ---------- diagnostics des étiquettes posées sur le mauvais récipient ---------- */
  const DIAG = {
    especeBur: (S) => `${F(S.bur.esp)} est apporté par la solution ${de(S.bur.sol)}, de concentration connue${NB}: elle est dans la <b>burette</b>.`,
    especeBec: (S) => `${F(S.bec.esp)} est dans la solution à titrer (${S.bec.sol}), prélevée à la pipette jaugée${NB}: elle est dans le <b>bécher</b>.`,
    cBur: () => `La solution de concentration connue est la solution titrante${NB}: elle est dans la <b>burette</b>.`,
    cBec: () => `La concentration inconnue est celle de la solution titrée, dans le <b>bécher</b>.`,
    VBur: () => `V<sub>éq</sub> est le volume versé par la <b>burette</b> à l'équivalence${NB}: il va avec la burette, pas avec le bécher.`,
    VBec: () => `Le volume prélevé à la pipette jaugée est celui de la solution titrée, dans le <b>bécher</b>.`,
  };
  const SPECT = { 'Na^+': 'sodium', 'K^+': 'potassium', 'Cl^-': 'chlorure', 'NO3^-': 'nitrate', 'SO4^2-': 'sulfate' };
  const piegeSpect = (f, sol) => ({ f, diag: `${F(f)} est un ion spectateur de la solution ${de(sol)}${NB}: il ne réagit pas. Sur le schéma et dans l'équation, on écrit l'espèce qui réagit.` });
  const piegeHCl = { f: 'HCl', diag: `L'acide chlorhydrique est une solution d'ions H<sub>3</sub>O<sup>+</sup> et Cl<sup>−</sup> (HCl a réagi totalement avec l'eau)${NB}: l'espèce qui réagit est H<sub>3</sub>O<sup>+</sup>.` };
  const piegeNaOH = { f: 'NaOH', diag: `La soude est une solution d'ions Na<sup>+</sup> et HO<sup>−</sup>${NB}: l'espèce qui réagit est HO<sup>−</sup> (Na<sup>+</sup> est spectateur).` };

  /* ---------- situations fixes ----------
     bur / bec : sol (nom de la solution), esp (espèce qui réagit), c et V : { s (symbole), v (valeur), t (texte de l'énoncé) }
     enonce : HTML avec les jetons {bur.c} {bur.V} {bec.c} {bec.V} (étiquettes à glisser)
     r, p : réactifs et produits [[coef, formule]] ; autres : espèces de plus dans la palette de l'équation
     apres : parties de calcul ajoutées (masse…) ; unite : unité de la concentration cherchée */
  const C = (s, v, t) => ({ s, v, t });
  const SITUATIONS = [
    { id: 'cours', nom: 'Cours', titre: 'Exemple du cours', nature: 'ab',
      enonce: `On titre un volume {bec.V} d'${esp('acide chlorhydrique')} (prélevé à la pipette jaugée) de concentration {bec.c} par une solution de ${esp('soude')} de concentration {bur.c}. On mesure un volume équivalent {bur.V}.`,
      bur: { sol: 'soude', esp: 'HO^-', c: C('c<sub>b</sub>', 2.0e-2, '2,0 × 10<sup>−2</sup> mol·L<sup>−1</sup>'), V: C('V<sub>e</sub>', 9.5, '9,5 mL') },
      bec: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c<sub>a</sub>', null, 'c<sub>a</sub> inconnue'), V: C('V<sub>a</sub>', 10.0, '10,0 mL') },
      pieges: [piegeHCl, piegeSpect('Na^+', 'soude')], r: [[1, 'HO^-'], [1, 'H3O^+']], p: [[2, 'H2O']], autres: ['Cl^-', 'Na^+', 'HCl'], cs: 2 },
    { id: '2', nom: 'Ex. 2', titre: 'Exercice 2 : acide lactique', nature: 'ab',
      enonce: 'Un volume {bec.V} d\'une solution d\'acide lactique C<sub>3</sub>H<sub>6</sub>O<sub>3</sub> de concentration {bec.c} est titré par une solution d\'' + esp('hydroxyde de sodium') + ' de concentration {bur.c}. Le volume équivalent est {bur.V}.',
      bur: { sol: 'hydroxyde de sodium (soude)', esp: 'HO^-', c: C('c<sub>b</sub>', 1.0e-2, '1,0 × 10<sup>−2</sup> mol·L<sup>−1</sup>'), V: C('V<sub>eq</sub>', 15.0, '15,0 mL') },
      bec: { sol: 'acide lactique', esp: 'C3H6O3', c: C('c<sub>a</sub>', null, 'c<sub>a</sub> inconnue'), V: C('V<sub>a</sub>', 10.0, '10,0 mL') },
      pieges: [piegeNaOH, piegeSpect('Na^+', 'soude')], r: [[1, 'C3H6O3'], [1, 'HO^-']], p: [[1, 'C3H5O3^-'], [1, 'H2O']], autres: ['Na^+', 'C3H7O3^+'], cs: 2 },
    { id: '3', nom: 'Ex. 3', titre: 'Exercice 3 : éthanoate de sodium', nature: 'ab',
      enonce: `Un volume {bec.V} d'une solution d'${esp('éthanoate de sodium')} ({bec.c}) est titré par une solution d'${esp('acide chlorhydrique')} de concentration {bur.c}. Le volume équivalent est {bur.V}.`,
      bur: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c', 0.024, '0,024 mol·L<sup>−1</sup>'), V: C('V<sub>eq</sub>', 8.0, '8,0 mL') },
      bec: { sol: 'éthanoate de sodium', esp: 'CH3COO^-', c: C('c<sub>b</sub>', null, 'c<sub>b</sub> inconnue'), V: C('V<sub>b</sub>', 10, '10 mL') },
      pieges: [piegeHCl, piegeSpect('Na^+', 'éthanoate de sodium')], r: [[1, 'H3O^+'], [1, 'CH3COO^-']], p: [[1, 'H2O'], [1, 'CH3COOH']], autres: ['Na^+', 'Cl^-', 'HCl'], cs: 2 },
    { id: '4', nom: 'Ex. 4', titre: 'Exercice 4 : ions thiosulfate', nature: 'redox',
      enonce: 'On titre un échantillon {bec.V} d\'une solution d\'ions thiosulfate S<sub>2</sub>O<sub>3</sub><sup>2−</sup> ({bec.c}) par une solution aqueuse de diiode I<sub>2</sub> de concentration {bur.c}. Couples I<sub>2</sub>/I<sup>−</sup> et S<sub>4</sub>O<sub>6</sub><sup>2−</sup>/S<sub>2</sub>O<sub>3</sub><sup>2−</sup>. Le volume équivalent est {bur.V}.',
      bur: { sol: 'diiode', esp: 'I2', c: C('c<sub>I₂</sub>', 1.0e-2, '1,0 × 10<sup>−2</sup> mol·L<sup>−1</sup>'), V: C('V<sub>eq</sub>', 12.4, '12,4 mL') },
      bec: { sol: 'thiosulfate de sodium', esp: 'S2O3^2-', c: C('c', null, 'c inconnue'), V: C('V', 20, '20 mL') },
      pieges: [piegeSpect('Na^+', 'thiosulfate de sodium')], r: [[1, 'I2'], [2, 'S2O3^2-']], p: [[2, 'I^-'], [1, 'S4O6^2-']], autres: ['Na^+', 'e^-'], cs: 2 },
    { id: '5a', nom: 'Ex. 5 · 1', titre: 'Exercice 5 : protocole 1', nature: 'ab',
      enonce: `Titrage acide-base d'une solution d'${esp('acide méthanoïque')} de volume {bec.V} et de concentration {bec.c} par une solution d'${esp('hydroxyde de sodium')} de concentration {bur.c}. Volume versé à l'équivalence\${NB}: {bur.V}.`,
      bur: { sol: 'hydroxyde de sodium', esp: 'HO^-', c: C('c<sub>b</sub>', null, 'c<sub>b</sub>'), V: C('V<sub>eq</sub>', null, 'V<sub>eq</sub>') },
      bec: { sol: 'acide méthanoïque', esp: 'HCO2H', c: C('c<sub>a</sub>', null, 'c<sub>a</sub> inconnue'), V: C('V<sub>a</sub>', null, 'V<sub>a</sub>') },
      pieges: [piegeSpect('Na^+', 'soude')], r: [[1, 'HO^-'], [1, 'HCO2H']], p: [[1, 'H2O'], [1, 'HCO2^-']], autres: ['Na^+', 'HCO2H2^+'] },
    { id: '5b', nom: 'Ex. 5 · 2', titre: 'Exercice 5 : protocole 2', nature: 'ab',
      enonce: `Titrage acide-base de l'${esp('acide chlorhydrique')}, de volume {bec.V} et de concentration {bec.c}, par une solution d'${esp('hydroxyde de sodium')} de concentration {bur.c}, en présence de quelques gouttes de BBT. Volume versé à l'équivalence\${NB}: {bur.V}.`,
      bur: { sol: 'hydroxyde de sodium', esp: 'HO^-', c: C('c<sub>b</sub>', null, 'c<sub>b</sub>'), V: C('V<sub>eq</sub>', null, 'V<sub>eq</sub>') },
      bec: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c<sub>a</sub>', null, 'c<sub>a</sub> inconnue'), V: C('V<sub>a</sub>', null, 'V<sub>a</sub>') },
      pieges: [piegeHCl, piegeSpect('Cl^-', 'acide chlorhydrique')], r: [[1, 'HO^-'], [1, 'H3O^+']], p: [[2, 'H2O']], autres: ['Na^+', 'Cl^-', 'HCl'] },
    { id: '5c', nom: 'Ex. 5 · 3', titre: 'Exercice 5 : protocole 3', nature: 'redox',
      enonce: 'Titrage d\'oxydoréduction d\'une solution contenant des ions permanganate MnO<sub>4</sub><sup>−</sup> (volume {bec.V}, concentration {bec.c}) par une solution contenant des ions fer(II) Fe<sup>2+</sup> de concentration {bur.c}. Demi-équations${NB}: Fe<sup>3+</sup> + e<sup>−</sup> = Fe<sup>2+</sup>${NB}; MnO<sub>4</sub><sup>−</sup> + 8${NB}H<sup>+</sup> + 5${NB}e<sup>−</sup> = Mn<sup>2+</sup> + 4${NB}H<sub>2</sub>O. Volume versé à l\'équivalence${NB}: {bur.V}.',
      bur: { sol: 'ions fer(II)', esp: 'Fe^2+', c: C('c<sub>b</sub>', null, 'c<sub>b</sub>'), V: C('V<sub>eq</sub>', null, 'V<sub>eq</sub>') },
      bec: { sol: 'permanganate', esp: 'MnO4^-', c: C('c<sub>a</sub>', null, 'c<sub>a</sub> inconnue'), V: C('V<sub>a</sub>', null, 'V<sub>a</sub>') },
      pieges: [piegeSpect('K^+', 'permanganate de potassium')], r: [[5, 'Fe^2+'], [1, 'MnO4^-'], [8, 'H^+']], p: [[5, 'Fe^3+'], [1, 'Mn^2+'], [4, 'H2O']], autres: ['e^-', 'K^+'] },
    { id: '9', nom: 'Ex. 9', titre: 'Exercice 9 : aspirine', nature: 'ab',
      enonce: 'On dissout l\'aspirine HA d\'un sachet dans une fiole jaugée de 500,0 mL (solution S). On prélève {bec.V} de S ({bec.c}), qu\'on dose avec une solution d\'' + esp('hydroxyde de sodium') + ' de concentration {bur.c}, en présence de phénolphtaléine. Volume versé à l\'équivalence${NB}: {bur.V}. M<sub>aspirine</sub> = 180 g·mol<sup>−1</sup>.',
      bur: { sol: 'hydroxyde de sodium', esp: 'HO^-', c: C('c<sub>B</sub>', 1.00e-2, '1,00 × 10<sup>−2</sup> mol·L<sup>−1</sup>'), V: C('V<sub>E</sub>', 10.7, '10,7 mL') },
      bec: { sol: 'aspirine (solution S)', esp: 'HA', c: C('c<sub>A</sub>', null, 'c<sub>A</sub> inconnue'), V: C('V<sub>A</sub>', 10.0, '10,0 mL') },
      pieges: [piegeSpect('Na^+', 'soude')], r: [[1, 'HA'], [1, 'HO^-']], p: [[1, 'A^-'], [1, 'H2O']], autres: ['Na^+', 'H2A^+'], cs: 3,
      masse: { M: 180, Vfiole: 0.5000, txtV: '500,0 mL', cs: 3 } },
  ].map(S => Object.assign(S, { enonce: S.enonce.replace(/\$\{NB\}/g, NB) }));

  /* ---------- banque tirée au hasard ----------
     chaque modèle : nature, solutions, espèces, réaction ; valeurs tirées pour que le calcul tombe juste */
  const MODELES = [
    { nature: 'ab', bur: ['soude', 'HO^-', 'c<sub>b</sub>'], bec: ['acide chlorhydrique', 'H3O^+', 'c<sub>a</sub>'], r: [[1, 'HO^-'], [1, 'H3O^+']], p: [[2, 'H2O']], pieges: [piegeHCl, piegeSpect('Na^+', 'soude')], autres: ['Na^+', 'Cl^-', 'HCl'] },
    { nature: 'ab', bur: ['acide chlorhydrique', 'H3O^+', 'c<sub>a</sub>'], bec: ['soude', 'HO^-', 'c<sub>b</sub>'], r: [[1, 'H3O^+'], [1, 'HO^-']], p: [[2, 'H2O']], pieges: [piegeHCl, piegeNaOH], autres: ['Na^+', 'Cl^-', 'HCl'] },
    { nature: 'ab', bur: ['soude', 'HO^-', 'c<sub>b</sub>'], bec: ['acide éthanoïque', 'CH3COOH', 'c<sub>a</sub>'], r: [[1, 'CH3COOH'], [1, 'HO^-']], p: [[1, 'CH3COO^-'], [1, 'H2O']], pieges: [piegeSpect('Na^+', 'soude')], autres: ['Na^+', 'CH3COOH2^+'] },
    { nature: 'ab', bur: ['acide chlorhydrique', 'H3O^+', 'c<sub>a</sub>'], bec: ['ammoniaque', 'NH3', 'c<sub>b</sub>'], r: [[1, 'NH3'], [1, 'H3O^+']], p: [[1, 'NH4^+'], [1, 'H2O']], pieges: [piegeHCl, piegeSpect('Cl^-', 'acide chlorhydrique')], autres: ['Cl^-', 'NH2^-', 'HCl'] },
    { nature: 'ab', bur: ['potasse', 'HO^-', 'c<sub>b</sub>'], bec: ['acide ascorbique', 'C6H8O6', 'c<sub>a</sub>'], r: [[1, 'C6H8O6'], [1, 'HO^-']], p: [[1, 'C6H7O6^-'], [1, 'H2O']], pieges: [piegeSpect('K^+', 'potasse')], autres: ['K^+', 'C6H9O6^+'] },
    { nature: 'ab', bur: ['acide nitrique', 'H3O^+', 'c<sub>a</sub>'], bec: ['éthanoate de sodium', 'CH3COO^-', 'c<sub>b</sub>'], r: [[1, 'H3O^+'], [1, 'CH3COO^-']], p: [[1, 'H2O'], [1, 'CH3COOH']], pieges: [piegeSpect('NO3^-', 'acide nitrique'), piegeSpect('Na^+', 'éthanoate de sodium')], autres: ['NO3^-', 'Na^+'] },
    { nature: 'redox', bur: ['thiosulfate de sodium', 'S2O3^2-', 'c<sub>1</sub>'], bec: ['diiode', 'I2', 'c<sub>2</sub>'], r: [[1, 'I2'], [2, 'S2O3^2-']], p: [[2, 'I^-'], [1, 'S4O6^2-']], pieges: [piegeSpect('Na^+', 'thiosulfate de sodium')], autres: ['Na^+', 'e^-'] },
    { nature: 'redox', bur: ['permanganate de potassium', 'MnO4^-', 'c<sub>1</sub>'], bec: ['sulfate de fer(II)', 'Fe^2+', 'c<sub>2</sub>'], r: [[1, 'MnO4^-'], [5, 'Fe^2+'], [8, 'H^+']], p: [[1, 'Mn^2+'], [5, 'Fe^3+'], [4, 'H2O']], pieges: [piegeSpect('K^+', 'permanganate de potassium'), piegeSpect('SO4^2-', 'sulfate de fer(II)')], autres: ['K^+', 'e^-'],
      demi: 'MnO<sub>4</sub><sup>−</sup> + 8${NB}H<sup>+</sup> + 5${NB}e<sup>−</sup> = Mn<sup>2+</sup> + 4${NB}H<sub>2</sub>O${NB}; Fe<sup>3+</sup> + e<sup>−</sup> = Fe<sup>2+</sup>' },
    { nature: 'redox', bur: ['permanganate de potassium', 'MnO4^-', 'c<sub>1</sub>'], bec: ['eau oxygénée', 'H2O2', 'c<sub>2</sub>'], r: [[2, 'MnO4^-'], [6, 'H^+'], [5, 'H2O2']], p: [[2, 'Mn^2+'], [8, 'H2O'], [5, 'O2']], pieges: [piegeSpect('K^+', 'permanganate de potassium')], autres: ['K^+', 'e^-'],
      demi: 'MnO<sub>4</sub><sup>−</sup> + 8${NB}H<sup>+</sup> + 5${NB}e<sup>−</sup> = Mn<sup>2+</sup> + 4${NB}H<sub>2</sub>O${NB}; O<sub>2</sub> + 2${NB}H<sup>+</sup> + 2${NB}e<sup>−</sup> = H<sub>2</sub>O<sub>2</sub>' },
    { nature: 'precip', bur: ['nitrate d\'argent', 'Ag^+', 'c<sub>1</sub>'], bec: ['chlorure de sodium', 'Cl^-', 'c<sub>2</sub>'], r: [[1, 'Ag^+'], [1, 'Cl^-']], p: [[1, 'AgCl']], pieges: [piegeSpect('NO3^-', 'nitrate d\'argent'), piegeSpect('Na^+', 'chlorure de sodium')], autres: ['NO3^-', 'Na^+'] },
  ];
  function situationHasard() {
    const m = hasard(MODELES);
    const cA = hasard([1.0e-2, 2.0e-2, 5.0e-2, 1.0e-1]), VB = hasard([10.0, 20.0]), Veq = entre(80, 180) / 10;
    const ecr = v => sci(v, 2) + ' mol·L<sup>−1</sup>';
    const demi = m.demi ? ` Demi-équations${NB}: ${m.demi.replace(/\$\{NB\}/g, NB)}.` : '';
    const precip = m.nature === 'precip' ? ' Il se forme un précipité de chlorure d\'argent AgCl.' : '';
    return {
      id: 'hasard', nom: 'Au hasard', titre: 'Situation tirée au hasard', nature: m.nature,
      enonce: `On prélève à la pipette jaugée {bec.V} d'une solution ${de(esp(m.bec[0]))} de concentration {bec.c}. On la titre par une solution ${de(esp(m.bur[0]))} de concentration {bur.c}. Le volume versé à l'équivalence est {bur.V}.${demi}${precip}`,
      bur: { sol: m.bur[0], esp: m.bur[1], c: C(m.bur[2], cA, ecr(cA)), V: C('V<sub>éq</sub>', Veq, fmt(Veq, 1) + ' mL') },
      bec: { sol: m.bec[0], esp: m.bec[1], c: C(m.bec[2], null, m.bec[2] + ' inconnue'), V: C('V<sub>0</sub>', VB, fmt(VB, 1) + ' mL') },
      pieges: m.pieges, r: m.r, p: m.p, autres: m.autres, cs: 2,
    };
  }

  /* ---------- calculs ---------- */
  const coefDe = (S, f) => { const t = S.r.find(x => x[1] === f); return t ? t[0] : 1; };
  const coefs = S => ({ a: coefDe(S, S.bur.esp), b: coefDe(S, S.bec.esp) });
  // c_B = (b / a) × c_A × V_éq / V_B
  function inconnue(S) {
    const { a, b } = coefs(S);
    if (S.bur.c.v == null || S.bur.V.v == null || S.bec.V.v == null) return null;
    return b / a * S.bur.c.v * S.bur.V.v / S.bec.V.v;
  }
  const kx = (k, h) => (k === 1 ? '' : k + NB) + h;              // « 2 c V » ; « c V » si k = 1
  const kn = (k, h) => (k === 1 ? '' : `${k}${NB}×${NB}`) + h;     // avec des nombres : « 2 × 1,0 × 10⁻² » (jamais « 2 1,0 »)
  const nT = S => `n<sub>${F(S.bur.esp)}</sub>`, nB = S => `n<sub>${F(S.bec.esp)}</sub>`;
  const cvT = S => `${S.bur.c.s}${NB}×${NB}${S.bur.V.s}`, cvB = S => `${S.bec.c.s}${NB}×${NB}${S.bec.V.s}`;

  /* ============================================================
     ÉTAPE 1 : placer les données de l'énoncé sur le schéma
     zPal : énoncé (données à glisser) et espèces ; zFig : schéma avec ses deux cadres.
     Une étiquette posée sur le mauvais récipient est refusée avec son explication.
     ============================================================ */
  function etiquettes(S) {
    const L = [
      { id: 'eB', html: F(S.bur.esp), place: `${S.bur.sol}${NB}: ${F(S.bur.esp)}`, ou: 'bur', diag: DIAG.especeBur(S), esp: true },
      { id: 'eb', html: F(S.bec.esp), place: `${S.bec.sol}${NB}: ${F(S.bec.esp)}`, ou: 'bec', diag: DIAG.especeBec(S), esp: true },
      { id: 'cB', html: S.bur.c.t, place: S.bur.c.v == null ? S.bur.c.s : `${S.bur.c.s} = ${S.bur.c.t}`, ou: 'bur', diag: DIAG.cBur() },
      { id: 'VB', html: S.bur.V.t, place: S.bur.V.v == null ? S.bur.V.s : `${S.bur.V.s} = ${S.bur.V.t}`, ou: 'bur', diag: DIAG.VBur() },
      { id: 'cb', html: S.bec.c.t, place: `${S.bec.c.s}${NB}?`, ou: 'bec', diag: DIAG.cBec() },
      { id: 'Vb', html: S.bec.V.t, place: S.bec.V.v == null ? S.bec.V.s : `${S.bec.V.s} = ${S.bec.V.t}`, ou: 'bec', diag: DIAG.VBec() },
    ];
    (S.pieges || []).forEach((p, i) => L.push({ id: 'p' + i, html: F(p.f), ou: null, diag: p.diag, esp: true }));
    return L;
  }
  const ORDRE = ['eB', 'cB', 'VB', 'eb', 'cb', 'Vb'];
  function schemaEtape(zPal, zFig, S, api, o) {
    o = o || {};
    const L = etiquettes(S);
    const chip = e => `<button type="button" class="ti-chip${e.esp ? ' esp' : ''}" data-id="${e.id}">${e.html}</button>`;
    const txt = S.enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => chip(L.find(e => e.id === ({ 'bur.c': 'cB', 'bur.V': 'VB', 'bec.c': 'cb', 'bec.V': 'Vb' })[r + '.' + g])));
    const donnees = ['cB', 'VB', 'cb', 'Vb'].map(id => L.find(e => e.id === id));
    zPal.innerHTML = `${o.sansEnonce ? `<p class="ti-pal-t">Données de l'énoncé${NB}:</p><div class="ti-pal">${melanger(donnees).map(chip).join('')}</div>` : `<p class="ti-enonce-txt">${txt}</p>`}
      <p class="ti-pal-t">Espèces${NB}:</p><div class="ti-pal">${melanger(L.filter(e => e.esp)).map(chip).join('')}</div>
      <p class="ti-petit">Touche une donnée (ou une espèce), puis le cadre de la burette ou du bécher${NB}; ou fais-la glisser.</p>`;
    zFig.innerHTML = T.schema({ zones: true });
    const cadres = { bur: zFig.querySelector('[data-r="bur"]'), bec: zFig.querySelector('[data-r="bec"]') };
    const poses = new Set();
    let choisie = null, fini = false;
    function rendre() {
      ['bur', 'bec'].forEach(r => {
        cadres[r].querySelector('.ti-sch-l').innerHTML = ORDRE.filter(id => poses.has(id) && L.find(e => e.id === id).ou === r).map(id => `<p>${L.find(e => e.id === id).place}</p>`).join('');
      });
    }
    function choisir(c) {
      zPal.querySelectorAll('.ti-chip.choisie').forEach(x => x.classList.remove('choisie'));
      choisie = c;
      if (c) c.classList.add('choisie');
      zFig.classList.toggle('ti-en-choix', !!c);
    }
    // dépôt de l'étiquette c dans le cadre r ('bur' ou 'bec')
    function deposer(c, r) {
      if (fini || api.fini()) return;
      const e = L.find(x => x.id === c.dataset.id);
      choisir(null);
      if (e.ou !== r) {
        secouer(cadres[r]);
        cadres[r].classList.add('ko'); setTimeout(() => cadres[r].classList.remove('ko'), 700);
        api.erreur(e.diag);
        return;
      }
      api.effacer();
      poses.add(e.id);
      zPal.querySelectorAll(`.ti-chip[data-id="${e.id}"]`).forEach(x => { x.classList.add('posee'); x.disabled = true; });
      rendre();
      if (ORDRE.every(id => poses.has(id))) { fini = true; zFig.classList.remove('ti-en-choix'); api.reussi(); }
    }
    zPal.querySelectorAll('.ti-chip').forEach(c => {
      let x0 = 0, y0 = 0;
      c.addEventListener('pointerdown', ev => { x0 = ev.clientX; y0 = ev.clientY; }, true);
      window.DragDrop.enable(c, {
        zoneSelector: '.ti-sch-cadre[data-r]', dragOverClass: 'sc-over', seuil: 8,
        onStart: T.debutDefil, onCancel: T.finDefil,
        onDrop: (item, z, ev) => {
          T.finDefil();
          if (fini || item.disabled) return;
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) { choisir(choisie === item ? null : item); return; }
          if (z && zFig.contains(z)) deposer(item, z.dataset.r); else choisir(null);
        },
      });
      c.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && !fini) { ev.preventDefault(); choisir(choisie === c ? null : c); } });
    });
    Object.keys(cadres).forEach(r => {
      const z = cadres[r];
      z.addEventListener('click', () => { if (choisie) deposer(choisie, r); });
      z.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && choisie) { ev.preventDefault(); deposer(choisie, r); } });
    });
    return {
      montrer() {
        ORDRE.forEach(id => poses.add(id));
        zPal.querySelectorAll('.ti-chip').forEach(x => { if (ORDRE.includes(x.dataset.id)) x.classList.add('posee'); x.disabled = true; });
        fini = true; choisir(null); rendre();
      },
    };
  }

  /* ============================================================
     ÉTAPE 2 : écrire l'équation de la réaction de titrage
     Palette d'espèces (celles du schéma, les produits, des pièges) ; on touche
     une espèce pour l'ajouter au membre choisi, coefficients réglés par − et +.
     ============================================================ */
  function equationEtape(zone, S, api) {
    const especes = [];
    const ajoute = f => { if (!especes.includes(f)) especes.push(f); };
    S.r.forEach(x => ajoute(x[1])); S.p.forEach(x => ajoute(x[1]));
    (S.autres || []).forEach(ajoute);
    if (!especes.includes('H2O')) ajoute('H2O');
    let cote = 'r';
    const M = { r: [], p: [] };
    zone.innerHTML = `<div class="ti-eqb">
      <div class="ti-eqb-cote" role="group" aria-label="Membre où ajouter l'espèce"><span>Ajouter aux${NB}:</span>
        <button type="button" class="ti-seg-b" data-c="r" aria-pressed="true">réactifs</button><button type="button" class="ti-seg-b" data-c="p" aria-pressed="false">produits</button></div>
      <div class="ti-pal">${melanger(especes).map(f => `<button type="button" class="ti-chip esp" data-f="${f}">${F(f)}</button>`).join('')}</div>
      <div class="ti-eqb-ligne"><div class="ti-eqb-m" data-m="r" aria-label="Réactifs"></div><span class="ti-eqb-fl">→</span><div class="ti-eqb-m" data-m="p" aria-label="Produits"></div></div></div>`;
    const bVal = T.boutonValider(zone);
    let fini = false;
    function rendre() {
      ['r', 'p'].forEach(m => {
        const z = zone.querySelector(`[data-m="${m}"]`);
        z.innerHTML = M[m].length ? M[m].map((t, i) => `${i ? '<span class="ti-eqb-plus">+</span>' : ''}<span class="ti-eqb-t">
            <button type="button" class="ti-eqb-k" data-a="moins" data-m="${m}" data-i="${i}" aria-label="Diminuer le coefficient">−</button><b>${t[0]}</b><button type="button" class="ti-eqb-k" data-a="plus" data-m="${m}" data-i="${i}" aria-label="Augmenter le coefficient">+</button>
            <span class="ti-eqb-f">${F(t[1])}</span><button type="button" class="ti-eqb-x" data-a="x" data-m="${m}" data-i="${i}" aria-label="Retirer">×</button></span>`).join('')
          : `<span class="ti-eqb-vide">${m === 'r' ? 'réactifs' : 'produits'}</span>`;
        z.classList.toggle('actif', m === cote);
      });
      zone.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === cote)));
    }
    zone.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { cote = b.dataset.c; rendre(); }; });
    zone.querySelectorAll('[data-m]').forEach(z => { z.addEventListener('click', ev => { if (!ev.target.closest('button')) { cote = z.dataset.m; rendre(); } }); });
    zone.querySelectorAll('.ti-pal .ti-chip').forEach(b => {
      b.onclick = () => {
        if (fini || api.fini()) return;
        const f = b.dataset.f;
        if (M.r.concat(M.p).some(t => t[1] === f)) return;
        M[cote].push([1, f]); api.effacer(); rendre();
      };
    });
    zone.querySelector('.ti-eqb-ligne').addEventListener('click', ev => {
      const b = ev.target.closest('[data-a]');
      if (!b || fini || api.fini()) return;
      const t = M[b.dataset.m], i = +b.dataset.i;
      if (b.dataset.a === 'x') t.splice(i, 1);
      else t[i][0] = Math.max(1, Math.min(9, t[i][0] + (b.dataset.a === 'plus' ? 1 : -1)));
      api.effacer(); rendre();
    });
    rendre();
    const nomF = f => F(f);
    function diagnostic() {
      const tous = M.r.concat(M.p).map(t => t[1]);
      if (!M.r.length || !M.p.length) return 'Écris les réactifs à gauche de la flèche et les produits à droite.';
      if (tous.includes('HCl')) return piegeHCl.diag;
      const spect = tous.find(f => SPECT[f] && !S.r.concat(S.p).some(x => x[1] === f));
      if (spect) return `${nomF(spect)} est un ion spectateur${NB}: il ne réagit pas, il n'apparaît pas dans l'équation.`;
      if (tous.includes('e^-')) return 'Dans l\'équation de la réaction, les électrons échangés se compensent${NB}: e<sup>−</sup> n\'apparaît pas (il n\'apparaît que dans les demi-équations).'.replace('${NB}', NB);
      const ensemble = m => m.map(t => t[1]).sort().join('|');
      const reac = S.r.map(t => t[1]);
      if (ensemble(M.r) !== reac.slice().sort().join('|')) {
        if (!M.r.some(t => t[1] === S.bur.esp) || !M.r.some(t => t[1] === S.bec.esp)) return `Les réactifs sont les deux espèces du schéma${NB}: celle de la burette (${F(S.bur.esp)}) et celle du bécher (${F(S.bec.esp)}).`;
        if (S.r.some(t => t[1] === 'H^+') && !M.r.some(t => t[1] === 'H^+')) return 'La réaction a lieu en milieu acide${NB}: H<sup>+</sup> est aussi un réactif (voir la demi-équation de MnO<sub>4</sub><sup>−</sup>).'.replace('${NB}', NB);
        return 'Une des espèces ne réagit pas ou n\'est pas du bon côté de la flèche.';
      }
      if (ensemble(M.p) !== S.p.map(t => t[1]).sort().join('|')) {
        if (S.nature === 'ab') return `Réaction acide-base${NB}: l'acide donne un H<sup>+</sup> à la base. Les produits sont la base conjuguée de l'acide et l'acide conjugué de la base (H<sub>2</sub>O pour H<sub>3</sub>O<sup>+</sup> et pour HO<sup>−</sup>).`;
        if (S.nature === 'precip') return 'Les ions argent et chlorure forment un précipité de chlorure d\'argent AgCl(s).';
        return `Oxydoréduction${NB}: les produits sont les espèces conjuguées des réactifs (réducteur de l'oxydant, oxydant du réducteur), et H<sub>2</sub>O si la demi-équation en contient.`;
      }
      const eq = T.equilibree(M.r, M.p);
      if (!eq.ok) return eq.charge ? 'Les charges ne sont pas conservées${NB}: compte la charge totale de chaque côté.'.replace('${NB}', NB) : `Les atomes ${eq.atome} ne sont pas conservés${NB}: ajuste les coefficients.`;
      return 'Les coefficients doivent être les plus petits nombres entiers possibles.';
    }
    function juste() {
      const k = M.r.concat(M.p);
      const att = S.r.concat(S.p);
      return k.length === att.length && att.every(([c, f]) => k.some(t => t[1] === f && t[0] === c));
    }
    bVal.onclick = () => {
      if (fini || api.fini()) return;
      if (juste()) { fini = true; bVal.fermer(); zone.classList.add('ti-eqb-fini'); api.reussi(); return; }
      secouer(zone.querySelector('.ti-eqb-ligne'));
      api.erreur(diagnostic());
    };
    return {
      montrer() {
        M.r = S.r.map(t => t.slice()); M.p = S.p.map(t => t.slice());
        fini = true; bVal.fermer(); rendre(); zone.classList.add('ti-eqb-fini');
      },
    };
  }

  /* ============================================================
     ÉTAPE 3 : remplacer les n par les c × V lus sur le schéma
     ============================================================ */
  function cvEtape(zone, S, api) {
    const { a, b } = coefs(S);
    const croise1 = `${S.bur.c.s}${NB}×${NB}${S.bec.V.s}`, croise2 = `${S.bec.c.s}${NB}×${NB}${S.bur.V.s}`;
    const chips = [
      { id: 'T', h: cvT(S), juste: 'T' }, { id: 'B', h: cvB(S), juste: 'B' },
      { id: 'x1', h: croise1, diag: `${S.bur.c.s} est la concentration de la burette${NB}: elle va avec le volume versé par la burette, ${S.bur.V.s}, pas avec ${S.bec.V.s}.` },
      { id: 'x2', h: croise2, diag: `${S.bur.V.s} est le volume versé par la burette${NB}: il va avec ${S.bur.c.s}, pas avec la concentration du bécher.` },
    ];
    zone.innerHTML = `<div class="ti-cv">
      <div class="ti-pal">${melanger(chips).map(c => `<button type="button" class="ti-chip" data-id="${c.id}">${c.h}</button>`).join('')}</div>
      <div class="ti-cv-rel">${fr(`<span class="ti-cv-slot" data-s="T" tabindex="0" role="button" aria-label="à la place de ${nT(S).replace(/<[^>]+>/g, '')}">${nT(S)}</span>`, a)}<span class="ti-cv-eg">=</span>${fr(`<span class="ti-cv-slot" data-s="B" tabindex="0" role="button" aria-label="à la place de ${nB(S).replace(/<[^>]+>/g, '')}">${nB(S)}</span>`, b)}</div>
      <p class="ti-petit">Touche un produit c${NB}×${NB}V, puis le n qu'il remplace (ou fais-le glisser).</p></div>`;
    const faits = new Set();
    let choisie = null, fini = false;
    const choisir = c => { zone.querySelectorAll('.ti-chip.choisie').forEach(x => x.classList.remove('choisie')); choisie = c; if (c) c.classList.add('choisie'); };
    function poser(c, s) {
      if (fini || api.fini()) return;
      choisir(null);
      const ch = chips.find(x => x.id === c.dataset.id), slot = zone.querySelector(`[data-s="${s}"]`);
      if (ch.juste !== s) {
        secouer(slot);
        api.erreur(ch.diag || `n = c${NB}×${NB}V pour la même solution${NB}: ${s === 'T' ? `${nT(S)} est apporté par la burette` : `${nB(S)} est dans le bécher`}.`);
        return;
      }
      api.effacer();
      faits.add(s); slot.innerHTML = ch.h; slot.classList.add('ok');
      c.classList.add('posee'); c.disabled = true;
      if (faits.size === 2) { fini = true; api.reussi(); }
    }
    zone.querySelectorAll('.ti-chip').forEach(c => {
      let x0 = 0, y0 = 0;
      c.addEventListener('pointerdown', ev => { x0 = ev.clientX; y0 = ev.clientY; }, true);
      window.DragDrop.enable(c, {
        zoneSelector: '.ti-cv-slot', dragOverClass: 'sc-over', seuil: 8, onStart: T.debutDefil, onCancel: T.finDefil,
        onDrop: (item, z, ev) => {
          T.finDefil();
          if (fini || item.disabled) return;
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) { choisir(choisie === item ? null : item); return; }
          if (z && zone.contains(z) && !faits.has(z.dataset.s)) poser(item, z.dataset.s); else choisir(null);
        },
      });
    });
    zone.querySelectorAll('.ti-cv-slot').forEach(s => {
      const go = () => { if (choisie && !faits.has(s.dataset.s)) poser(choisie, s.dataset.s); };
      s.addEventListener('click', go);
      s.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    });
    return {
      montrer() {
        ['T', 'B'].forEach(s => { const sl = zone.querySelector(`[data-s="${s}"]`); sl.innerHTML = chips.find(x => x.id === s).h; sl.classList.add('ok'); });
        zone.querySelectorAll('.ti-chip').forEach(c => { c.disabled = true; if (c.dataset.id === 'T' || c.dataset.id === 'B') c.classList.add('posee'); });
        fini = true;
      },
    };
  }

  /* ============================================================
     PARTIES DE QUESTION (cours, séries, exercices, page de l'atelier)
     ============================================================ */
  const PHRASE = 'À l\'équivalence, les réactifs ont été introduits dans les proportions stœchiométriques';
  function relationHTML(S) {
    const { a, b } = coefs(S);
    return `${fr(nT(S), a)} = ${fr(nB(S), b)}`;
  }
  // calcul complet, ligne par ligne (correction)
  function correctionCalcul(S) {
    const { a, b } = coefs(S);
    const cB = inconnue(S);
    const L = [`${fr(nT(S), a)} = ${fr(nB(S), b)}`, `⟺ ${fr(cvT(S), a)} = ${fr(cvB(S), b)}`,
      `⟺ ${S.bec.c.s} = ${fr(kx(b, cvT(S).replace(`${NB}×${NB}`, NB)), kx(a, S.bec.V.s))}`];
    if (cB != null) {
      // concentration donnée avec sa conversion (« 20 mmol·L⁻¹ = 2,0 × 10⁻² mol·L⁻¹ ») : la conversion a sa ligne, le calcul garde la valeur en mol·L⁻¹
      const conv = /\s=\s/.test(S.bur.c.t);
      if (conv) L.push(`> conversion${NB}: ${S.bur.c.s} = ${S.bur.c.t}`);
      const nb = x => x.t.split(/\s=\s/).pop().replace(/\s*(mol·L<sup>−1<\/sup>|mL)$/, '');
      L.push(`${conv ? S.bec.c.s + ' ' : ''}= ${fr(kn(b, `${nb(S.bur.c)}${NB}×${NB}${nb(S.bur.V)}`), kn(a, nb(S.bec.V)))}`);
      L.push('> les deux volumes sont dans la même unité (mL)${NB}: pas de conversion.'.replace('${NB}', NB));
      L.push(`≈ <span class="c">${sci(cB, S.cs || 2)} ${MOLL}</span>`);
    }
    return demo(L);
  }
  function parties(S, etapes) {
    const { a, b } = coefs(S);
    const cB = inconnue(S);
    const P = {
      schema: { type: 'perso', q: 'Fais le schéma du titrage${NB}: place les données de l\'énoncé sur la burette et sur le bécher.'.replace('${NB}', NB),
        monter: (z, api) => { z.innerHTML = '<div class="ti-pz"></div><div class="ti-fz"></div>'; return schemaEtape(z.querySelector('.ti-pz'), z.querySelector('.ti-fz'), S, api, { sansEnonce: true }); },
        correction: `<p>Burette${NB}: ${S.bur.sol}${NB}: ${F(S.bur.esp)}${NB}; ${S.bur.c.v == null ? S.bur.c.s : `${S.bur.c.s} = ${S.bur.c.t}`}${NB}; ${S.bur.V.v == null ? S.bur.V.s : `${S.bur.V.s} = ${S.bur.V.t}`}.<br>Bécher${NB}: ${S.bec.sol}${NB}: ${F(S.bec.esp)}${NB}; ${S.bec.c.s}${NB}?${NB}; ${S.bec.V.v == null ? S.bec.V.s : `${S.bec.V.s} = ${S.bec.V.t}`}.</p>` },
      equation: { type: 'perso', q: 'Écris l\'équation de la réaction de titrage.', monter: (z, api) => equationEtape(z, S, api),
        correction: `<p>${equation(S.r, S.p)}</p>${S.nature === 'ab' ? `<p class="ti-petit">L'acide donne un H<sup>+</sup> à la base.</p>` : ''}` },
      phrase: { type: 'choix', q: 'Complète la phrase${NB}: «${NB}À l\'équivalence, les réactifs ont été introduits dans les proportions …${NB}»'.replace(/\$\{NB\}/g, NB),
        options: [T.o('s', 'stœchiométriques'), T.o('e', 'égales'), T.o('x', 'en excès')], bonne: 's',
        indices: { e: 'Les quantités ne sont égales que si les coefficients sont égaux${NB}: le mot du cours est «${NB}stœchiométriques${NB}».'.replace(/\$\{NB\}/g, NB), x: 'À l\'équivalence, aucun réactif n\'est en excès${NB}: les deux ont été entièrement consommés.'.replace('${NB}', NB) },
        correction: `<p>«${NB}${PHRASE}${NB}».</p>` },
      relation: (() => {
        const opts = [T.o('ok', relationHTML(S))];
        const ind = {};
        if (a !== b) {
          opts.push(T.o('inv', `${fr(nT(S), b)} = ${fr(nB(S), a)}`)); ind.inv = `Chaque n est divisé par le coefficient de <b>sa</b> propre espèce dans l'équation${NB}: ${a} devant ${F(S.bur.esp)}, ${b} devant ${F(S.bec.esp)}.`;
          opts.push(T.o('mul', `${kx(a, nT(S))} = ${kx(b, nB(S))}`)); ind.mul = `On divise par les coefficients, on ne multiplie pas${NB}: n / a = n / b.`;
          opts.push(T.o('oubli', `${nT(S)} = ${nB(S)}`)); ind.oubli = `Les coefficients ne sont pas tous égaux à 1${NB}: ils doivent apparaître dans la relation.`;
        } else {
          const prod = S.p.find(t => !/^H2O$/.test(t[1])) || S.p[0];
          opts.push(T.o('prod', `${fr(`n<sub>${F(prod[1])}</sub>`, prod[0])} = ${fr(nB(S), b)}`)); ind.prod = 'La relation porte sur les deux réactifs (espèce titrante et espèce titrée), pas sur un produit.';
          opts.push(T.o('deux', `${fr(nT(S), 2)} = ${fr(nB(S), 1)}`)); ind.deux = `Lis les coefficients dans l'équation${NB}: ${F(S.bur.esp)} a pour coefficient ${a}.`;
        }
        return { type: 'choix', q: 'Quelle relation écris-tu à l\'équivalence${NB}?'.replace('${NB}', NB), options: opts, bonne: 'ok', indices: ind,
          correction: `<p>${PHRASE}${NB}:</p><p class="ti-rel">${relationHTML(S)}</p>` };
      })(),
      cv: { type: 'perso', q: 'Remplace chaque quantité de matière par c${NB}×${NB}V, avec les grandeurs du schéma.'.replace(/\$\{NB\}/g, NB), monter: (z, api) => cvEtape(z, S, api),
        correction: `<p class="ti-rel">${fr(cvT(S), a)} = ${fr(cvB(S), b)}</p>` },
      isoler: (() => {
        const bon = `${S.bec.c.s} = ${fr(kx(b, cvT(S)), kx(a, S.bec.V.s))}`;
        const opts = [T.o('ok', bon), T.o('v', `${S.bec.c.s} = ${fr(kx(b, `${S.bur.c.s}${NB}×${NB}${S.bec.V.s}`), kx(a, S.bur.V.s))}`), T.o('c', `${S.bec.c.s} = ${fr(kx(a, S.bec.V.s), kx(b, cvT(S)))}`)];
        const ind = { v: `V<sub>éq</sub> et V du bécher sont échangés${NB}: ${S.bur.V.s} reste avec ${S.bur.c.s} (burette).`, c: `${S.bec.c.s} est au numérateur côté bécher${NB}: on divise par ${S.bec.V.s}, on ne divise pas par c${NB}×${NB}V.` };
        if (a !== b) { opts.push(T.o('k', `${S.bec.c.s} = ${fr(kx(a, cvT(S)), kx(b, S.bec.V.s))}`)); ind.k = `Les coefficients sont inversés${NB}: multiplie les deux membres par ${b} (coefficient de ${F(S.bec.esp)}).`; }
        return { type: 'choix', q: `Isole la grandeur cherchée ${S.bec.c.s}.`, options: opts, bonne: 'ok', indices: ind, colonne: false,
          correction: demo([`${fr(cvT(S), a)} = ${fr(cvB(S), b)}`, `⟺ ${bon}`]) };
      })(),
      valeur: cB == null ? null : { type: 'sci', q: `Calcule ${S.bec.c.s}.`, label: `${S.bec.c.s} =`, valeur: cB, cs: S.cs || 2, rel: .02, unite: MOLL, calc: true,
        diag: v => {
          if (T.proche(v, cB * 1000, .03)) return 'Les deux volumes sont en mL${NB}: ils se simplifient, pas de conversion à faire.'.replace('${NB}', NB);
          if (T.proche(v, S.bur.c.v * S.bec.V.v / S.bur.V.v * b / a, .03)) return 'V<sub>éq</sub> et le volume du bécher sont échangés.';
          if (a !== b && T.proche(v, cB * a * a / (b * b), .03)) return 'Les coefficients sont inversés.';
          if (a !== b && T.proche(v, cB * a / b, .03)) return 'Tu as oublié les coefficients stœchiométriques.';
          return 'Vérifie ton calcul.';
        },
        correction: correctionCalcul(S) },
    };
    if (S.masse && cB != null) {
      const cm = cB * S.masse.M, m = cm * S.masse.Vfiole;
      P.masse = { type: 'nombre', q: `Déduis-en la masse d'aspirine dans le sachet (solution S de ${S.masse.txtV}).`, label: 'm =', valeur: m, rel: .02, unite: 'g', calc: true, signe: false,
        diag: v => T.proche(v, cm * 0.010, .03) ? 'La masse cherchée est dans toute la fiole (500,0 mL), pas seulement dans les 10,0 mL prélevés.' : T.proche(v, cB * S.masse.Vfiole, .03) ? 'Ceci est une quantité de matière (mol)${NB}: multiplie par M.'.replace('${NB}', NB) : 'm = c × V<sub>fiole</sub> × M.',
        correction: demo(['c<sub>m</sub> = c<sub>A</sub> × M', `= ${sci(cB, 3)} × ${S.masse.M}`, `≈ ${fmt(+cm.toFixed(3))} g·L<sup>−1</sup>`, '> c\'est la concentration dans la fiole jaugée${NB}:'.replace('${NB}', NB), 'm = c<sub>m</sub> × V<sub>fiole</sub>', `= ${fmt(+cm.toFixed(3))} × ${fmt(S.masse.Vfiole)}`, `≈ <span class="c">${cs(m, 3)} g</span>`]) };
    }
    return (etapes || ['schema', 'equation', 'phrase', 'relation', 'cv', 'isoler', 'valeur', 'masse']).map(e => P[e]).filter(Boolean);
  }

  /* ============================================================
     PAGE « Atelier : schéma du titrage » (un écran)
     figure : le schéma et la copie (ce qui est déjà écrit) ; panneau : situations
     (pastilles), onglets Énoncé, Équation, Relation, Calcul, Bilan.
     ============================================================ */
  function page(zone) {
    const CLE = 'titrages-atelier';
    let reussies = {};
    try { reussies = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { reussies = {}; }
    const enregistrer = () => { try { localStorage.setItem(CLE, JSON.stringify(reussies)); } catch (e) { /* sans stockage */ } };
    const LISTE = SITUATIONS.concat([{ id: 'hasard', nom: 'Au hasard' }]);
    const ONGLETS = [{ id: 'enonce', nom: 'Énoncé' }, { id: 'equation', nom: 'Équation' }, { id: 'relation', nom: 'Relation' }, { id: 'calcul', nom: 'Calcul' }, { id: 'bilan', nom: 'Bilan' }];
    const K = T.cadre(zone, {
      badge: 'MODULE 1 · ATELIER', titre: 'Atelier : schéma du titrage',
      bande: '<div data-a="situ"></div>',
      bas: '<div class="ti-copie" data-a="copie"></div>',
      onglets: ONGLETS.map(o => ({ id: o.id, nom: o.nom, sections: [o.id] })),
      sections: ONGLETS.map(o => ({ id: o.id, html: `<div data-z="${o.id}"></div>` })),
    });
    const Z = id => zone.querySelector(`[data-z="${id}"]`);
    // pastilles des situations (dans n'importe quel ordre)
    K.$('situ').innerHTML = `<div class="ti-defis-puces ti-situ" role="tablist" aria-label="Situations">${LISTE.map((s, i) => `<button type="button" role="tab" class="ti-puce ti-puce-l" data-i="${i}" aria-selected="false">${s.nom}</button>`).join('')}</div>`;
    const puces = Array.from(K.$('situ').querySelectorAll('.ti-puce'));
    function majPuces(i) {
      puces.forEach((p, k) => {
        p.setAttribute('aria-selected', String(k === i));
        const f = !!reussies[LISTE[k].id];
        p.classList.toggle('fait', f);
        p.setAttribute('aria-label', `${LISTE[k].nom}${f ? ', réussie' : ''}`);
      });
    }
    let S = null, faits = {};
    function copie() {
      const { a, b } = coefs(S);
      const cB = inconnue(S);
      const L = [];
      L.push(`<p><b>Réaction${NB}:</b> ${faits.equation ? equation(S.r, S.p) : '<span class="ti-gris">à écrire (onglet Équation)</span>'}</p>`);
      L.push(`<p><b>Équivalence${NB}:</b> ${faits.relation ? `${relationHTML(S)} ⟺ ${fr(cvT(S), a)} = ${fr(cvB(S), b)}` : '<span class="ti-gris">à écrire (onglet Relation)</span>'}</p>`);
      L.push(`<p><b>Résultat${NB}:</b> ${faits.calcul ? `${S.bec.c.s} = ${fr(kx(b, cvT(S)), kx(a, S.bec.V.s))}${cB != null ? ` ≈ ${sci(cB, S.cs || 2)} ${MOLL}` : ''}${S.masse ? `${NB}; m ≈ ${cs(cB * S.masse.M * S.masse.Vfiole, 3)} g` : ''}` : '<span class="ti-gris">à calculer (onglet Calcul)</span>'}</p>`);
      K.$('copie').innerHTML = L.join('');
    }
    function verifierFin() {
      if (faits.schema && faits.equation && faits.relation && faits.calcul) {
        reussies[S.id] = true; enregistrer(); majPuces(courant);
        K.message(`<b>Situation réussie${NB}!</b> Schéma, réaction, relation et calcul${NB}: c'est la rédaction attendue sur ta copie. Choisis une autre situation.`, 'ok');
        if (SITUATIONS.every(s => reussies[s.id])) window.SOM.marquer({ fait: true });
      }
    }
    // une suite de parties (TI.question) dans un onglet ; fin → étape faite
    function bloc(id, etapes, intro) {
      const z = Z(id);
      z.innerHTML = `${intro || ''}<div class="ti-q"></div>`;
      T.question(z.querySelector('.ti-q'), { parties: parties(S, etapes) }, {
        fin() {
          faits[id] = true; copie(); verifierFin();
          const suite = { equation: 'relation', relation: 'calcul' }[id];
          const S0 = S;                 // rien si une autre situation a été choisie entre-temps
        if (suite && !faits[suite]) setTimeout(() => { if (S === S0) K.onglet(suite); }, 900);
        },
      }, 'cours');
    }
    let courant = 0;
    function choisir(i) {
      courant = i;
      S = LISTE[i].id === 'hasard' ? situationHasard() : LISTE[i];
      faits = {};
      majPuces(i);
      K.message('');
      // énoncé et schéma : l'étape « placer les données »
      Z('enonce').innerHTML = '<div data-p></div><div class="ph-partie-retour" data-ret></div>';
      const ret = Z('enonce').querySelector('[data-ret]');
      schemaEtape(Z('enonce').querySelector('[data-p]'), K.fig, S, {
        fini: () => !!faits.schema,
        effacer: () => { ret.innerHTML = ''; K.message(''); },
        erreur: h => { K.message(`<b>Étiquette refusée.</b> ${h}`, 'refus'); ret.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h}</p></div>`; },
        reussi: () => {
          faits.schema = true;
          ret.innerHTML = `<div class="callout-success er-retour"><p><b class="er-ok">Schéma complet${NB}!</b> Écris maintenant la réaction de titrage.</p><div class="er-actions"><button type="button" class="btn-primary" data-go>Équation →</button></div></div>`;
          ret.querySelector('[data-go]').onclick = () => K.onglet('equation');
          K.message('');
          verifierFin();
        },
      });
      bloc('equation', ['equation'], `<p class="ti-petit">${S.nature === 'ab' ? 'Réaction acide-base${NB}: l\'acide donne un H<sup>+</sup> à la base.' : S.nature === 'precip' ? 'Réaction de précipitation.' : 'Réaction d\'oxydoréduction${NB}: combine les deux demi-équations pour que les électrons se compensent.'}</p>`.replace('${NB}', NB));
      bloc('relation', ['phrase', 'relation', 'cv']);
      bloc('calcul', inconnue(S) == null ? ['isoler'] : ['isoler', 'valeur', 'masse'],
        inconnue(S) == null ? `<p class="ti-petit">Protocole sans valeurs numériques${NB}: on isole seulement la grandeur cherchée.</p>` : '');
      Z('bilan').innerHTML = BILAN;
      copie();
      K.onglet('enonce');
    }
    const BILAN = `<div class="cle"><p><b class="cle-titre">Méthode.</b></p><ol class="ti-etapes">
        <li><b>Schéma</b>${NB}: burette = solution de concentration <b>connue</b> (espèce titrante, c, V<sub>éq</sub>)${NB}; bécher = solution <b>titrée</b>, prélevée à la pipette (espèce titrée, c${NB}?, V).</li>
        <li><b>Réaction</b> entre les deux espèces du schéma (pas d'ion spectateur${NB}; «${NB}acide…${NB}» donne H<sup>+</sup> à l'autre réactif).</li>
        <li>«${NB}${PHRASE}${NB}»${NB}: ${fr('n<sub>A</sub>', 'a')} = ${fr('n<sub>B</sub>', 'b')}</li>
        <li>On remplace chaque n par le c${NB}×${NB}V du schéma, puis on isole la grandeur cherchée.</li></ol></div>`;
    puces.forEach((p, i) => { p.onclick = () => choisir(i); });
    choisir(0);
    return { choisir, situation: () => S };
  }

  T.SITUATIONS = SITUATIONS;
  T.situationHasard = situationHasard;
  T.MODELES_TITRAGE = MODELES;
  T.coefs = coefs;
  T.inconnue = inconnue;
  T.atelier = { schema: schemaEtape, equation: equationEtape, cv: cvEtape, parties, page, relationHTML, correctionCalcul, PHRASE, etiquettes };
})();
