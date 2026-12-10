/* ============================================================
   Banque de courbes cinétiques (atelier « lire une courbe cinétique », exercices).
   Données des exercices de la feuille (tableaux de mesures) ou modèle exponentiel quand l'énoncé ne donne
   qu'un graphique (ex. 1 et 2 : t½ lu dans la correction).
   CCH.COURBES = [{ id, nom, ex (exercice), eq (équation), texte (contexte), grandeur (nom de l'axe, '_' : indice),
     uy (unité de y, HTML), ut (unité du temps), type : 'P' (produit) | 'R' (réactif) | 'A' (absorbance) | 'S' (conductivité),
     pts : [[t, y]] ou f(t), x: [min, max, pas], y: [min, max, pas], sous: [nx, ny],
     t12 (temps de demi-réaction attendu), tTan (date de la tangente demandée), conv : { q, valeur, unite, solution } }]
   CCH.fonctionCourbe(c) → y(t) (interpolation monotone des mesures, ou la fonction)
   CCH.deriveeCourbe(c)  → dy/dt(t)
   CCH.finale(c)         → valeur finale (asymptote)
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH;
  const NB = ' ';
  const mesures = (ts, ys) => ts.map((t, i) => [t, ys[i]]);

  const COURBES = [
    { id: 'ex16', nom: 'Diiode formé', ex: 16, type: 'P', grandeur: '[I_2] (mmol/L)', uy: 'mmol·L<sup>−1</sup>', ut: 's',
      eq: 'S<sub>2</sub>O<sub>8</sub><sup>2−</sup> + 2 I<sup>−</sup> → 2 SO<sub>4</sub><sup>2−</sup> + I<sub>2</sub>',
      texte: 'Concentration du diiode formé, mesurée par spectrophotométrie (ex. 16).',
      pts: mesures([0, 20, 40, 60, 80, 100, 120, 150], [0, 4.4, 9.1, 13.0, 15.9, 18.0, 19.5, 20.0]),
      x: [0, 160, 20], y: [0, 24, 4], sous: [4, 4], t12: 45, tTan: 0 },
    { id: 'ex12', nom: 'Pentaoxyde de diazote', ex: 12, type: 'R', grandeur: '[N_2O_5] (mmol/L)', uy: 'mmol·L<sup>−1</sup>', ut: 'min',
      eq: '2 N<sub>2</sub>O<sub>5</sub> → 4 NO<sub>2</sub> + O<sub>2</sub>',
      texte: 'Décomposition du pentaoxyde de diazote dissous dans le tétrachlorométhane (ex. 12).',
      pts: mesures([0, 5, 10, 20, 30, 40, 50, 60], [250, 210, 176, 125, 89, 62, 43, 31]),
      x: [0, 60, 10], y: [0, 260, 50], sous: [5, 5], t12: 20, tTan: 5, finale: 0 },
    { id: 'ex17', nom: '2-bromo-2-méthylpropane', ex: 17, type: 'R', grandeur: '[RBr] (mmol/L)', uy: 'mmol·L<sup>−1</sup>', ut: 'h',
      eq: '(CH<sub>3</sub>)<sub>3</sub>C–Br + H<sub>2</sub>O → (CH<sub>3</sub>)<sub>3</sub>C–OH + H<sup>+</sup> + Br<sup>−</sup>',
      texte: 'Hydrolyse du 2-bromo-2-méthylpropane dans un mélange eau-acétone à 20 °C (ex. 17).',
      pts: mesures([0, 3, 6, 10, 13, 18, 26, 31, 40], [104, 90, 78, 64, 54, 42, 27, 21, 11]),
      x: [0, 40, 5], y: [0, 120, 20], sous: [5, 4], t12: 14, tTan: 15, finale: 0 },
    { id: 'ex18', nom: 'Pentaoxyde de diazote (bis)', ex: 18, type: 'R', grandeur: '[N_2O_5] (mmol/L)', uy: 'mmol·L<sup>−1</sup>', ut: 'min',
      eq: '2 N<sub>2</sub>O<sub>5</sub> → 4 NO<sub>2</sub> + O<sub>2</sub>',
      texte: 'Décomposition du pentaoxyde de diazote (ex. 18).',
      pts: mesures([0, 5, 10, 15, 30, 45], [41.2, 30.7, 22.6, 16.7, 6.65, 2.64]),
      x: [0, 45, 5], y: [0, 45, 5], sous: [5, 5], t12: 11.8, tTan: 0, finale: 0 },
    { id: 'ex8', nom: 'Absorbance du diiode', ex: 8, type: 'A', grandeur: 'A', uy: '', ut: 'min',
      eq: '2 I<sup>−</sup> + S<sub>2</sub>O<sub>8</sub><sup>2−</sup> → I<sub>2</sub> + 2 SO<sub>4</sub><sup>2−</sup>',
      texte: `Absorbance du mélange (V${NB}=${NB}20,0${NB}mL), seul le diiode est coloré${NB}: A${NB}=${NB}k${NB}[I<sub>2</sub>] avec k${NB}=${NB}320${NB}L·mol<sup>−1</sup> (ex. 8).`,
      pts: mesures([0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 30, 40, 50, 60, 90], [0, .08, .13, .23, .31, .39, .45, .50, .55, .59, .62, .65, .74, .77, .79, .80, .80]),
      x: [0, 90, 10], y: [0, .9, .1], sous: [5, 5], t12: 8.5, tTan: 0,
      conv: { q: `Avancement final x<sub>f</sub> (en µmol)${NB}: n(I<sub>2</sub>)${NB}=${NB}A${NB}×${NB}V${NB}/${NB}k`, valeur: 50, rel: .03, unite: 'µmol',
        solution: ['n(I<sub>2</sub>) = A × V / k', '= 0,80 × 20,0 × 10<sup>−3</sup> / 320', '= 5,0 × 10<sup>−5</sup> mol = 50 µmol'] } },
    { id: 'ex9', nom: 'Conductivité', ex: 9, type: 'S', grandeur: 'σ (mS/cm)', uy: 'mS·cm<sup>−1</sup>', ut: 'min',
      eq: '(CH<sub>3</sub>)<sub>3</sub>C–Cl + H<sub>2</sub>O → (CH<sub>3</sub>)<sub>3</sub>C–OH + H<sup>+</sup> + Cl<sup>−</sup>',
      texte: `Conductivité du mélange (V${NB}=${NB}100${NB}mL, n<sub>0</sub>${NB}=${NB}1,8${NB}mmol de RCl)${NB}: x${NB}=${NB}n<sub>0</sub>${NB}σ${NB}/${NB}σ<sub>∞</sub> (ex. 9).`,
      pts: mesures([0, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 25, 30], [0, 2.2, 4, 5.2, 6.1, 6.8, 7.2, 7.8, 8.1, 8.3, 8.4]),
      x: [0, 30, 5], y: [0, 9, 1], sous: [5, 5], t12: 5.3, tTan: 0,
      conv: { q: `[RCl] à t${NB}=${NB}10${NB}min (en mmol·L<sup>−1</sup>)${NB}: [RCl]${NB}=${NB}(n<sub>0</sub>${NB}/${NB}V)(1${NB}−${NB}σ${NB}/${NB}σ<sub>∞</sub>)`, valeur: 18 * (1 - 6.1 / 8.4), rel: .04, unite: 'mmol·L<sup>−1</sup>',
        solution: ['[RCl] = (n<sub>0</sub> / V)(1 − σ / σ<sub>∞</sub>)', '= (1,8 × 10<sup>−3</sup> / 0,100) × (1 − 6,1 / 8,4)', '≈ 4,9 × 10<sup>−3</sup> mol·L<sup>−1</sup> = 4,9 mmol·L<sup>−1</sup>'] } },
    { id: 'ex1', nom: 'Espèce A (eau de Javel)', ex: 1, type: 'R', grandeur: '[A] (mmol/L)', uy: 'mmol·L<sup>−1</sup>', ut: 's',
      eq: 'ClO<sup>−</sup> + A → Cl<sup>−</sup> + B',
      texte: 'Réaction de l\'espèce colorée A avec les ions hypochlorite en excès (ex. 1).',
      f: t => .025 * Math.exp(-Math.LN2 * t / 70), x: [0, 600, 100], y: [0, .03, .005], sous: [5, 5], t12: 70, tTan: 0, finale: 0 },
    { id: 'ex2', nom: 'Ions argent', ex: 2, type: 'R', grandeur: '[Ag^+] (mol/L)', uy: 'mol·L<sup>−1</sup>', ut: 'min',
      eq: '2 Ag<sup>+</sup> + Fe → Fe<sup>2+</sup> + 2 Ag',
      texte: 'Réaction des ions argent avec le fer en excès (ex. 2).',
      f: t => .080 * Math.exp(-Math.LN2 * t / 10), x: [0, 60, 10], y: [0, .09, .01], sous: [5, 5], t12: 10, tTan: 0, finale: 0 },
  ];

  function fonctionCourbe(c) {
    if (c.f) return c.f;
    if (!c._f) c._f = CCH.lisse(c.pts);
    return c._f;
  }
  function deriveeCourbe(c) {
    if (c.f) { const f = c.f, h = (c.x[1] - c.x[0]) * 1e-4; return t => (f(t + h) - f(Math.max(0, t - h))) / (t > h ? 2 * h : h + Math.min(t, h)); }
    if (!c._d) c._d = CCH.deriveeLisse(c.pts);
    return c._d;
  }
  const finale = c => (c.finale != null ? c.finale : c.pts ? c.pts[c.pts.length - 1][1] : c.f(c.x[1] * 10));

  Object.assign(CCH, { COURBES, fonctionCourbe, deriveeCourbe, finale });
})();
