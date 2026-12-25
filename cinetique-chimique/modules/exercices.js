/* ============================================================
   Exercices du module 5 (application « Cinétique chimique ») : les exercices 1 à 28
   de la feuille, regroupés par thème, même numérotation, et un exercice P (programme Python), guidés question par question avec la
   correction du professeur (toujours disponible).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] ou () => [p] } ;
   chaque partie suit le format de CCH.PARTIES (modules/cch.js) avec p.q (question) et
   p.correction ; les flèches courbes se dessinent dans l'outil A de assets/orga-meca.js
   (MECA.partie, actes de mecanismes.js). Les questions « montrer », « établir », « tracer »
   deviennent des choix, ou des lectures sur la courbe redessinée (tangentes tracées, points nommés).

   Courbes redessinées à partir des tableaux de mesures, ou d'un modèle quand la feuille ne donne
   qu'un graphique. Valeurs vérifiées par un script. Écarts avec la feuille et la correction :
     ex. 8 : A = 0,74 à 30 min dans l'énoncé, 0,75 dans la correction (46,9 µmol au lieu de 46,3) ;
     ex. 9 : [RCl] est en 10⁻² mol·L⁻¹ (n₀ / V = 1,8 × 10⁻³ / 0,100 = 1,8 × 10⁻² mol·L⁻¹), pas en 10⁻³ ;
     ex. 10 : la tangente à l'origine de la correction ((0 ; 0) et (3 ; 5) : 1,7 mmol·L⁻¹·min⁻¹) ne touche
       pas la courbe ; courbe ajustée sur les points du graphique : v(0) ≈ 1,3 et v(10) ≈ 0,19 mmol·L⁻¹·min⁻¹ ;
     ex. 11 : courbe retracée en exponentielle ([Fe³⁺] = 25 e^(−t/17)) : la tangente à l'origine est celle de
       la correction (25 / 17) ; à 30 min, v ≈ 0,25 mmol·L⁻¹·min⁻¹ (la correction lit 15 / 48 ≈ 0,31) ;
     ex. 12 : 262 / 36,5 = 7,2 et non 7,0 ; la tangente est retracée sur la courbe lissée des mesures ;
     ex. 13 : équation de l'ancienne feuille (2 HNO₂ → NO + 2 H⁺ + NO₃⁻) non équilibrée en charges : remplacée par
       3 HNO₂ → 2 NO + H⁺ + NO₃⁻ + H₂O ; courbes calculées : [HNO₂] = 0,625 e^(−t/20) (t en h) et
       [NO₃⁻] = ([HNO₂]₀ − [HNO₂]) / 3 : palier à 0,21 mol·L⁻¹, intersection à t₁ = 20 ln 4 ≈ 28 h ;
     ex. 16 : les mesures (4,4 et 9,1 mmol·L⁻¹ à 20 et 40 s) donnent une tangente à l'origine de pente ≈ 0,23 mmol·L⁻¹·s⁻¹ ;
       la correction trace 20 / 80 = 0,25 (accepté aussi) ;
     ex. 9 : courbe de σ retracée en exponentielle (σ∞ = 8,4 ; t½ = 5,3 min ; σ(10) = 6,1 mS·cm⁻¹) ;
     ex. 18 : k = 0,0612 min⁻¹ (= 1,02 × 10⁻³ s⁻¹) : la correction écrit s⁻¹ pour la valeur en min⁻¹ ;
     ex. 5 : la correction ne caractérise pas la troisième catalyse (acide sulfurique en solution : homogène).
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH, MECA = window.MECA;
  const { o, fmt, sci, fr, demo, COUL, ENCRE, T12 } = CCH;
  const NB = ' ';
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  const sx = h => h.replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  // réponse affichée dans la case : la valeur écrite dans la correction (la dernière à moins de 5 % de la valeur exacte)
  const ecrite = (valeur, correction) => {
    const t = String(correction || '').replace(/<sup>/g, '^').replace(/<[^>]+>|\u202f/g, '').replace(/\u00a0/g, ' ').replace(/−/g, '-');
    const L = [...t.matchAll(/(\d{1,3}(?: \d{3})+|\d+)(,\d+)?(?: × 10\^(-?\d+))?/g)].map(m => ({ x: +(m[1].replace(/ /g, '') + (m[2] || '').replace(',', '.') + 'e' + (m[3] || 0)), t: m[3] ? null : (m[1] + (m[2] || '')) }));
    const v = L.filter(a => valeur > 0 && Math.abs(a.x / valeur - 1) <= .05).pop();
    return v ? { affiche: v.t || fmt(+v.x.toPrecision(3)) } : {};
  };
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true }, valeur !== +valeur.toPrecision(4) && { affiche: fmt(+valeur.toPrecision(3)) }, ecrite(valeur, correction), opts);   // réponse affichée : 3 chiffres significatifs au plus si le résultat ne tombe pas juste
  const lecture = (q, label, valeur, unite, tol, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: null, tol }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const grille = (q, lignes, options, correction, opts) => Object.assign({ type: 'grille', q, lignes, options: options.map(x => o(x[0], x[1])), correction }, opts);
  const meca = (q, id, reglages, correction) => Object.assign(MECA.partie({ type: 'A', acte: CCH.acte(id), q, reglages: Object.assign({ charges: 'donnees', deltas: 'donnes', sites: false }, reglages || {}) }), { correction: correction || '<p>Flèches dessinées ci-dessus.</p>' });
  const eqs = l => `<p class="cch-eqs">${l.join('<br>')}</p>`;
  const MLM = 'mmol·L<sup>−1</sup>·min<sup>−1</sup>';

  /* ---------- graphiques ---------- */
  const G = d => CCH.fig(W => CCH.graphe(W, Object.assign({ ratio: .58, largeur: 520 }, d)));
  // tangente passant par deux points nommés (prolongée, coupée au cadre)
  function tangente(d, p1, p2, noms) {
    const p = (p2[1] - p1[1]) / (p2[0] - p1[0]), L = 1e3;
    d.traits = (d.traits || []).concat([{ x1: p1[0] - L, y1: p1[1] - L * p, x2: p2[0] + L, y2: p2[1] + L * p, coul: COUL.tangente, ep: 1.5 }]);
    d.points = (d.points || []).concat([{ x: p1[0], y: p1[1], coul: COUL.tangente }, { x: p2[0], y: p2[1], coul: COUL.tangente }]);
    d.textes = (d.textes || []).concat([{ x: p1[0], y: p1[1], t: noms[0], dx: d.dA ? d.dA[0] : 7, dy: d.dA ? d.dA[1] : -7 }, { x: p2[0], y: p2[1], t: noms[1], dx: 7, dy: -7 }]);
    delete d.dA;   // décalage du premier point (A) seulement
    return d;
  }
  const courbeEx = id => CCH.COURBES.find(c => c.id === id);
  const fmtP = ([x, y]) => `(${fmt(x)}${NB};${NB}${fmt(y)})`;

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const LN2 = Math.LN2;
  const E3 = { t12: 8 }; E3.f = t => .25 * Math.exp(-LN2 * t / 8); E3.ho = t => .20 + E3.f(t);
  const E7 = { c0: 1.5e-5, A0: 1.0, t12: [1.1, .8, .6] }; E7.el = E7.A0 / E7.c0;
  const E8 = { k: 1.60 / 5.0e-3, V: 20.0e-3 }; E8.n10 = .45 * E8.V / E8.k;
  const E9 = { n0: 1.8e-3, V: .100, s10: 6.1, sInf: 8.4, tau: 5.3 / LN2 }; E9.s = t => E9.sInf * (1 - Math.exp(-t / E9.tau));   // modèle d'ordre 1 (σ(10) = 6,1)
  E9.c10 = E9.n0 / E9.V * (1 - E9.s10 / E9.sInf);                                  // [RCl] à t = 10 min (mol/L)
  // ex. 10 : modèle ajusté sur les points du graphique (deux exponentielles)
  const E10 = { c: 5.95, a: .833, b: 5.117, t1: 1.2, t2: 8.95 };
  E10.f = t => E10.c - E10.a * Math.exp(-t / E10.t1) - E10.b * Math.exp(-t / E10.t2);
  E10.d = t => E10.a / E10.t1 * Math.exp(-t / E10.t1) + E10.b / E10.t2 * Math.exp(-t / E10.t2);
  E10.A = [0, 0]; E10.B = [4, 4 * E10.d(0)]; E10.v0 = E10.B[1] / 4;
  E10.C = [0, E10.f(10) - 10 * E10.d(10)]; E10.D = [20, E10.f(10) + 10 * E10.d(10)]; E10.v10 = (E10.D[1] - E10.C[1]) / 20;
  const E11 = { tau: 17 }; E11.f = t => 25 * Math.exp(-t / E11.tau);
  E11.A = [0, 25]; E11.B = [17, 0]; E11.v0 = 25 / 17;
  E11.C = [0, E11.f(30) * (1 + 30 / E11.tau)]; E11.D = [30 + E11.tau, 0]; E11.v30 = E11.C[1] / E11.D[0];
  const E12 = { c: courbeEx('ex12') };
  const E13 = { c0: .625, tau: 20 }; E13.t1 = E13.tau * Math.log(4); E13.h = t => E13.c0 * Math.exp(-t / E13.tau); E13.n = t => (E13.c0 - E13.h(t)) / 3;
  E13.vh0 = E13.c0 / E13.tau; E13.vn0 = E13.vh0 / 3; E13.c1 = E13.h(E13.t1); E13.vh1 = E13.c1 / E13.tau; E13.vn1 = E13.vh1 / 3;
  const E15 = { t: [0, 5, 10, 20, 30, 40, 50, 60], c: [250, 210, 176, 125, 89, 62, 43, 31] };
  E15.v = E15.c.slice(0, -1).map((x, i) => (x - E15.c[i + 1]) / (E15.t[i + 1] - E15.t[i]));
  E15.k = E15.c.slice(0, -1).reduce((s, x, i) => s + E15.v[i] * x, 0) / E15.c.slice(0, -1).reduce((s, x) => s + x * x, 0);
  const EP = { k: 6.2 / 200 };      // ex. P : coefficient directeur lu avec le point M(200 ; 6,2)
  const E16 = { nS: 1.0e-1 * 60.0e-3, nI: 1.0e-1 * 40.0e-3, V: .100 }; E16.xf = E16.nI / 2; E16.cf = E16.xf / E16.V; E16.A = [80, 18]; E16.v0 = E16.A[1] * 1e-3 / E16.A[0]; // pente des mesures entre 0 et 40 s (la correction : 20 / 80)
  const E17 = { A: [0, 105], B: [20, 0], A2: [10, 62], B2: [20, 37], LA: [13, -3.0], LB: [29, -4.0] };
  E17.v0 = (E17.A[1] - E17.B[1]) / 20; E17.v15 = (E17.A2[1] - E17.B2[1]) / 10; E17.k = (E17.LA[1] - E17.LB[1]) / (E17.LB[0] - E17.LA[0]);
  const E18 = { t: [0, 5, 10, 15, 30, 45], c: [41.2, 30.7, 22.6, 16.7, 6.65, 2.64] };
  E18.ln = E18.c.map(x => Math.log(x / E18.c[0]));
  { const n = E18.t.length, mt = E18.t.reduce((s, x) => s + x, 0) / n, my = E18.ln.reduce((s, x) => s + x, 0) / n;
    E18.pente = E18.t.reduce((s, x, i) => s + (x - mt) * (E18.ln[i] - my), 0) / E18.t.reduce((s, x) => s + (x - mt) ** 2, 0); }
  E18.k = -E18.pente; E18.ks = E18.k / 60; E18.t12 = LN2 / E18.k;
  const E19 = { n: 1.0 * .100 }; E19.nO2 = E19.n / 2; E19.V = E19.nO2 * 24;

  /* ---------- figures propres ---------- */
  const fig1 = () => { const c = courbeEx('ex1'); return G({ x: [0, 600, 100, 'temps (s)'], y: [0, .03, .005, '[A] (mmol/L)'], sous: [5, 5], fmtY: v => fmt(+v.toFixed(3)), courbes: [{ f: c.f, coul: COUL.R }], aria: 'Concentration de A : de 0,025 mmol/L à 0 en 600 s' }); };
  const fig2 = () => G({ x: [0, 60, 10, 't (min)'], y: [0, .09, .02, 'C (mol/L)'], sous: [5, 4], fmtY: v => fmt(+v.toFixed(3)),
    courbes: [{ f: courbeEx('ex2').f, coul: COUL.R }, { f: t => .040 * (1 - Math.exp(-LN2 * t / 10)), coul: COUL.P }],
    textes: [{ x: 30, y: .01, t: '[Ag^+]', coul: COUL.R, dx: 4, dy: -8 }, { x: 52, y: .039, t: '[Fe^2+]', coul: COUL.P, dy: -8 }], aria: 'Concentrations : Ag+ de 0,080 à 0 ; Fe2+ de 0 à 0,040 mol/L' });
  const fig3 = () => G({ x: [0, 40, 5, 't (min)'], y: [0, .45, .10, 'n (mol)'], sous: [5, 5], fmtY: v => fmt(+v.toFixed(2)),
    courbes: [{ f: E3.ho, coul: COUL.R }, { f: E3.f, coul: COUL.P }], textes: [{ x: 30, y: E3.ho(30), t: 'n(HO^−)', coul: COUL.R, dy: -8 }, { x: 28, y: E3.f(28), t: 'n(C_2H_5Cl)', coul: COUL.P, dy: -10 }],
    aria: 'Quantités : HO− de 0,45 à 0,20 mol ; chloroéthane de 0,25 à 0 mol' });
  const fig6 = () => G({ x: [0, 52, 4, 't (semaines)'], y: [0, 50, 10, 'degré chlorométrique'], sous: [4, 5],
    courbes: [{ f: t => 48 * Math.exp(-t / 110), coul: COUL.P }, { f: t => 48 * Math.exp(-t / 37), coul: COUL.B }, { f: t => 48 * Math.exp(-t / 9), coul: COUL.R }],
    textes: [{ x: 44, y: 48 * Math.exp(-44 / 110), t: '20 °C', coul: COUL.P, dy: -8 }, { x: 40, y: 48 * Math.exp(-40 / 37), t: '30 °C', coul: COUL.B, dy: -8 }, { x: 14, y: 48 * Math.exp(-14 / 9), t: '40 °C', coul: COUL.R, dx: 4, dy: -8 }],
    aria: 'Degré chlorométrique : décroît d\'autant plus vite que la température est élevée' });
  const fig7 = () => G({ x: [0, 4, .5, 't (min)'], y: [0, 1.0, .2, 'A (590 nm)'], sous: [5, 4], fmtY: v => fmt(+v.toFixed(1)), fmtX: v => fmt(+v.toFixed(1)),
    courbes: E7.t12.map((t, i) => ({ f: x => Math.exp(-LN2 * x / t), coul: [COUL.P, COUL.B, COUL.R][i] })),
    textes: E7.t12.map((t, i) => ({ x: 3.1, y: .9 - i * .09, t: 'expérience ' + (i + 1), coul: [COUL.P, COUL.B, COUL.R][i] })), // légende en haut à droite
    aria: 'Absorbance des trois expériences : de 1,0 vers 0, l\'expérience 3 la plus rapide' });
  const fig8 = () => { const c = courbeEx('ex8'); return G({ x: [0, 90, 10, 't (min)'], y: [0, 55, 10, 'x (µmol)'], sous: [5, 5], courbes: [{ pts: c.pts.map(([t, a]) => [t, a * E8.V / E8.k * 1e6]), coul: COUL.x }, { f: t => CCH.fonctionCourbe(c)(t) * E8.V / E8.k * 1e6, coul: COUL.x }], aria: 'Avancement en µmol : de 0 à 50 µmol' }); };
  const fig9 = () => G({ x: [0, 30, 5, 't (min)'], y: [0, 9, 2, 'σ (mS/cm)'], sous: [5, 4], courbes: [{ f: E9.s, coul: COUL.mesure }], aria: 'Conductivité : de 0 à 8,4 mS/cm en 30 min' });
  const fig9b = () => G({ x: [0, 30, 5, 't (min)'], y: [0, 20, 2, '[RCl] (mmol/L)'], sous: [5, 2], courbes: [{ f: t => 18 * (1 - E9.s(t) / E9.sInf), coul: COUL.R }], aria: 'Concentration en RCl : de 18 mmol/L vers 0' });
  const fig10 = () => G(tangente(tangente({ x: [0, 30, 10, 't (min)'], y: [0, 7, 2, '[I_2] (mmol/L)'], sous: [5, 4], courbes: [{ f: E10.f, coul: COUL.P }], aria: 'Concentration en diiode et deux tangentes, à 0 et à 10 min' }, E10.A, E10.B, ['A', 'B']), E10.C, E10.D, ['C', 'D']));
  const fig11 = () => G(tangente(tangente({ x: [0, 60, 10, 't (min)'], y: [0, 25, 5, '[Fe^3+] (mmol/L)'], sous: [5, 5], courbes: [{ f: E11.f, coul: COUL.R }], aria: 'Concentration en ions fer(III) et deux tangentes, à 0 et à 30 min', dA: [13, 5] }, E11.A, E11.B, ['A', 'B']), E11.C, E11.D, ['C', 'D']));
  function fig12() {
    const c = E12.c, f = CCH.fonctionCourbe(c), p = CCH.deriveeCourbe(c)(5), y5 = f(5);
    E12.A = [0, Math.round(y5 - 5 * p)]; E12.B = [Math.round(-E12.A[1] / p * 10) / 10, 0]; E12.v = E12.A[1] / E12.B[0];
    return G(tangente({ x: [0, 60, 10, 't (min)'], y: [0, 300, 50, '[N_2O_5] (mmol/L)'], sous: [5, 5], courbes: [{ pts: c.pts, coul: COUL.R }, { f, coul: COUL.R }], aria: 'Concentration en N2O5 et tangente à 5 min' }, E12.A, E12.B, ['A', 'B']));
  }
  const fig13 = () => G(tangente(tangente({ x: [0, 120, 20, 't (h)'], y: [0, .7, .1, 'c (mol/L)'], sous: [4, 5], fmtY: v => fmt(+v.toFixed(1)),
    courbes: [{ f: E13.h, coul: COUL.R }, { f: E13.n, coul: COUL.P }], textes: [{ x: 8, y: E13.h(8), t: '[HNO_2]', coul: COUL.R, dx: 6 }, { x: 95, y: E13.n(95), t: '[NO_3^−]', coul: COUL.P, dy: -8 }],
    aria: 'Concentrations : HNO2 de 0,625 vers 0, NO3− de 0 vers 0,21 mol/L ; tangentes à l\'origine' },
  [0, E13.c0], [E13.tau, 0], ['A', 'B']), [0, 0], [40, 40 * E13.vn0], ['O', 'C']));
  const fig13b = () => G(tangente({ x: [0, 120, 20, 't (h)'], y: [0, .7, .1, 'c (mol/L)'], sous: [4, 5], fmtY: v => fmt(+v.toFixed(1)),
    courbes: [{ f: E13.h, coul: COUL.R }, { f: E13.n, coul: COUL.P }], aria: 'Concentrations et tangente à la courbe de HNO2 à la date t1' },
  [0, E13.c1 * (1 + E13.t1 / E13.tau)], [E13.t1 + E13.tau, 0], ['D', 'E']));
  const fig14 = () => G({ x: [0, 60, 10, 't (min)'], y: [0, .25, .05, 'c (mol/L)'], sous: [2, 5], fmtY: v => fmt(+v.toFixed(2)),
    courbes: [{ f: t => .20 * Math.pow(2, -t / 20), coul: COUL.R }, { f: t => .10 * Math.pow(2, -t / 20), coul: COUL.B }],
    textes: [{ x: 6, y: .2 * Math.pow(2, -.3), t: 'A', coul: COUL.R, dx: 4, dy: -6 }, { x: 6, y: .1 * Math.pow(2, -.3), t: 'B', coul: COUL.B, dx: 4, dy: 16 }],
    aria: 'Concentration en arsenic(III) : A part de 0,20 et B de 0,10 mol/L' });
  const fig15 = () => G({ x: [0, 300, 50, '[N_2O_5] (mmol/L)'], y: [0, 10, 2, 'v (mmol/L/min)'], sous: [5, 4], courbes: [{ pts: E15.c.slice(0, -1).map((c, i) => [c, E15.v[i]]), coul: ENCRE }], aria: 'Vitesse de disparition en fonction de la concentration : points alignés' });
  // ex. P : graphique obtenu avec le programme, droite d'équation v = k c et point M de cette droite
  const figP = () => G({ x: [0, 300, 50, '[N_2O_5] (mmol/L)'], y: [0, 10, 2, 'v (mmol/L/min)'], sous: [5, 4], courbes: [{ pts: E15.c.slice(0, -1).map((c, i) => [c, E15.v[i]]), coul: ENCRE }, { f: c => EP.k * c, coul: COUL.R, ep: 1.8 }],
    points: [{ x: 200, y: EP.k * 200, coul: COUL.repere }], textes: [{ x: 200, y: EP.k * 200, t: 'M', coul: COUL.repere, dx: -8, dy: -10 }], aria: 'Vitesse en fonction de la concentration : points proches d\'une droite passant par l\'origine et par M (200 ; 6,2)' });
  const fig16 = () => G(tangente({ x: [0, 160, 20, 't (s)'], y: [0, 24, 4, '[I_2] (mmol/L)'], sous: [4, 4], courbes: [{ pts: courbeEx('ex16').pts, coul: COUL.P }, { f: CCH.fonctionCourbe(courbeEx('ex16')), coul: COUL.P }], aria: 'Concentration en diiode et tangente à l\'origine' }, [0, 0], E16.A, ['O', 'A']));
  const fig17 = () => G(tangente(tangente({ x: [0, 40, 5, 't (h)'], y: [0, 120, 20, '[RBr] (mmol/L)'], sous: [5, 4], courbes: [{ pts: courbeEx('ex17').pts, coul: COUL.R }, { f: CCH.fonctionCourbe(courbeEx('ex17')), coul: COUL.R }], aria: 'Concentration en RBr et tangentes à 0 et 15 h' }, E17.A, E17.B, ['A', 'B']), E17.A2, E17.B2, ['A\'', 'B\'']));
  const fig17b = () => G({ x: [0, 35, 5, 't (h)'], y: [-4.5, 0, .5, 'ln([RBr])'], sous: [5, 5], fmtY: v => fmt(+v.toFixed(1)),
    courbes: [{ f: t => -2.25 - .0603 * t, coul: COUL.R, ep: 1.8 }], points: [{ x: 13, y: -3.0, coul: COUL.repere }, { x: 29, y: -4.0, coul: COUL.repere }],
    textes: [{ x: 13, y: -3.0, t: 'A', coul: COUL.repere, dx: 4, dy: 14 }, { x: 29, y: -4.0, t: 'B', coul: COUL.repere, dx: 6, dy: 14 }],
    traits: [{ x1: 13, y1: 0, x2: 13, y2: -3, coul: COUL.repere, tirets: true }, { x1: 0, y1: -3, x2: 13, y2: -3, coul: COUL.repere, tirets: true }, { x1: 29, y1: 0, x2: 29, y2: -4, coul: COUL.repere, tirets: true }, { x1: 0, y1: -4, x2: 29, y2: -4, coul: COUL.repere, tirets: true }],
    aria: 'ln([RBr]) en fonction du temps : droite de −2,25 à l\'origine, A (13 ; −3,0), B (29 ; −4,0)' });
  const fig18 = () => G({ x: [0, 45, 5, 't (min)'], y: [0, 45, 5, '[N_2O_5] (mmol/L)'], sous: [5, 5], courbes: [{ pts: courbeEx('ex18').pts, coul: COUL.R }, { f: CCH.fonctionCourbe(courbeEx('ex18')), coul: COUL.R }], aria: 'Concentration en N2O5 : de 41,2 à 2,64 mmol/L en 45 min' });
  const fig18b = () => G({ x: [0, 45, 5, 't (min)'], y: [-3, 0, .5, 'ln([N_2O_5]/[N_2O_5]_0)'], sous: [5, 5], fmtY: v => fmt(+v.toFixed(1)),
    courbes: [{ pts: E18.t.map((t, i) => [t, E18.ln[i]]), coul: ENCRE }, { f: t => E18.pente * t, coul: COUL.R, ep: 1.6 }], points: [{ x: 40, y: E18.pente * 40, coul: COUL.repere }],
    textes: [{ x: 40, y: E18.pente * 40, t: 'M', coul: COUL.repere, dx: -14, dy: -6 }], traits: [{ x1: 40, y1: 0, x2: 40, y2: E18.pente * 40, coul: COUL.repere, tirets: true }, { x1: 0, y1: E18.pente * 40, x2: 40, y2: E18.pente * 40, coul: COUL.repere, tirets: true }],
    aria: 'ln de la concentration relative : droite passant par l\'origine et par M (40 ; −2,45)' });

  const GROUPES_EX = [
    { id: 'demi', titre: 'Temps de demi-réaction et suivi' },
    { id: 'facteurs', titre: 'Catalyse et facteurs cinétiques' },
    { id: 'vitesse', titre: 'Vitesses volumiques et ordre 1' },
    { id: 'meca', titre: 'Mécanismes réactionnels' },
    { id: 'python', titre: 'Programme Python (en plus de la feuille)' },
  ];

  /* programme Python de l'exercice P : lignes numérotées, « … » = à compléter.
     prog(debut, fin) : lignes affichées (toutes par défaut) ; py(code) : une ligne de code dans un choix */
  const LIGNES = ['import matplotlib.pyplot as plt', '# t en min, c en mmol/L', 't = [0, 5, 10, 20, 30, 40, 50, 60]', 'c = [250, 210, 176, 125,', '     89, 62, 43, 31]', 'v = []    # vitesses', 'cv = []   # concentrations',
    'for i in range(len(t) - 1):', '    v.append(……………)', '    cv.append(c[i])', 'plt.plot(……, ……, "o")', 'plt.show()'];
  const espaces = s => s.replace(/\u00a0/g, ' ');       // un programme ne contient que des espaces ordinaires
  const prog = (debut = 1, fin = LIGNES.length) => `<div class="cch-prog"><pre tabindex="0" aria-label="Programme Python"><code>${LIGNES.slice(debut - 1, fin).map((l, i) => `<span class="cch-prog-n">${debut + i}</span>${espaces(l).replace(/#.*/, x => `<span class="cch-prog-com">${x}</span>`)}`).join('\n')}</code></pre></div>`;
  const py = s => `<code class="cch-code">${espaces(s)}</code>`;

  const EXERCICES = [
    /* ---------- 1 ---------- */
    { id: '1', groupe: 'demi', titre: 'Temps de demi-réaction (eau de Javel)', desc: 'Suivi qualitatif et quantitatif, lecture de t<sub>1/2</sub>',
      contexte: `<p>Des ions hypochlorite ClO<sup>−</sup> en excès réagissent avec un colorant A et le transforment en une espèce chimique B incolore selon l'équation :</p>${eqs(['ClO<sup>−</sup> + A → Cl<sup>−</sup> + B'])}
        <p>Le colorant est la seule espèce chimique colorée présente en solution et il disparaît complètement à l'état final. La courbe donne la concentration en colorant A à différentes dates t.</p>${fig1()}`,
      parties: [
        choix('a. Proposer une méthode qualitative de suivi de la réaction.', [['a', 'observer la décoloration de la solution'], ['b', 'mesurer le pH'], ['c', 'peser le mélange']], 'a', '<p>A est la seule espèce colorée : la solution se décolore au cours de la transformation.</p>', { indices: { b: 'Aucun ion H<sup>+</sup> ou HO<sup>−</sup> dans l\'équation : le pH ne permet pas de suivre la réaction.', c: 'La masse totale se conserve : elle ne change pas.' } }),
        choix('a. (suite) Et une méthode quantitative ?', [['a', 'mesurer l\'absorbance au spectrophotomètre'], ['b', 'mesurer une pression'], ['c', 'mesurer la masse de B formé']], 'a', '<p>A est coloré : son absorbance est proportionnelle à sa concentration (loi de Beer-Lambert).</p>', { indices: { b: 'Aucun gaz n\'est formé ni consommé.', c: 'B reste dissous dans la solution : on ne peut pas le peser à part.' } }),
        lecture(`b. Déterminer le temps de demi-réaction ${T12}.`, `${T12} ≈`, 70, 's', 12, demo(['> A disparaît complètement : à ' + T12 + ', [A] = 0,025 / 2 = 0,0125 mmol·L<sup>−1</sup>.', `${T12} ≈ 70 s`])),
      ] },
    /* ---------- 2 ---------- */
    { id: '2', groupe: 'demi', titre: 'Temps de demi-réaction (ions argent)', desc: 'Deux courbes, réactif et produit',
      contexte: `<p>Le document donne l'évolution en fonction du temps des concentrations en ions fer(II) Fe<sup>2+</sup> et argent(I) Ag<sup>+</sup> au cours de la réaction d'équation :</p>${eqs(['2 Ag<sup>+</sup> + Fe → Fe<sup>2+</sup> + 2 Ag'])}<p>Le métal fer est en excès.</p>${fig2()}`,
      parties: [
        choix('Quelle valeur a [Ag<sup>+</sup>] à la date t<sub>1/2</sub> ?', [['a', '0,040 mol·L<sup>−1</sup>'], ['b', '0,020 mol·L<sup>−1</sup>'], ['c', '0,080 mol·L<sup>−1</sup>']], 'a', '<p>Ag<sup>+</sup> est le réactif limitant : à t<sub>1/2</sub>, il en reste la moitié, 0,080 / 2 = 0,040 mol·L<sup>−1</sup> (et [Fe<sup>2+</sup>] = 0,020 mol·L<sup>−1</sup>, la moitié de sa valeur finale).</p>', { indices: { b: 'C\'est la concentration de Fe<sup>2+</sup> à cette date, pas celle de Ag<sup>+</sup>.', c: 'C\'est la concentration initiale : à t<sub>1/2</sub>, il en reste la moitié.' } }),
        lecture('Déterminer le temps de demi-réaction.', `${T12} ≈`, 10, 'min', 2, demo(['> [Ag<sup>+</sup>] = 0,040 mol·L<sup>−1</sup> (ou [Fe<sup>2+</sup>] = 0,020 mol·L<sup>−1</sup>)', `${T12} ≈ 10 min`])),
      ] },
    /* ---------- 3 ---------- */
    { id: '3', groupe: 'demi', titre: 'Temps de demi-réaction (chloroéthane)', desc: 'Réactif limitant, puis t<sub>1/2</sub>',
      contexte: `<p>Évolution en fonction du temps des quantités de chloroéthane C<sub>2</sub>H<sub>5</sub>–Cl et d'ions hydroxyde HO<sup>−</sup> au cours de la réaction d'équation :</p>${eqs(['C<sub>2</sub>H<sub>5</sub>–Cl + HO<sup>−</sup> → C<sub>2</sub>H<sub>5</sub>–OH + Cl<sup>−</sup>'])}${fig3()}`,
      parties: [
        choix('1. Quel est le réactif limitant ?', [['a', 'le chloroéthane'], ['b', 'l\'ion hydroxyde']], 'a', '<p>La quantité de chloroéthane tend vers 0, celle de HO<sup>−</sup> vers 0,20 mol : le chloroéthane est limitant.</p>', { indices: { b: 'Il reste des ions HO<sup>−</sup> à la fin : leur courbe ne tend pas vers 0.' } }),
        lecture('2. En déduire le temps de demi-réaction.', `${T12} ≈`, 8, 'min', 1.5, demo(['> n(C<sub>2</sub>H<sub>5</sub>Cl) = 0,25 / 2 = 0,125 mol', `${T12} ≈ 8 min`])),
      ] },
    /* ---------- 4 ---------- */
    { id: '4', groupe: 'facteurs', titre: 'Catalyse', desc: 'Homogène, hétérogène ou enzymatique',
      contexte: `<p>Préciser si les réactions suivantes ont lieu en catalyse homogène, hétérogène ou enzymatique.</p>
        <p>a. 2 H<sub>2</sub>O<sub>2</sub>(aq) → O<sub>2</sub>(g) + 2 H<sub>2</sub>O(ℓ), catalysée par Fe<sup>2+</sup>(aq).</p>
        <p>b. N<sub>2</sub>(g) + 3 H<sub>2</sub>(g) → 2 NH<sub>3</sub>(g), catalysée par Fe(s).</p>
        <p>c. CH<sub>3</sub>C(=O)OCH<sub>3</sub>(aq) + H<sub>2</sub>O(ℓ) → CH<sub>3</sub>CO<sub>2</sub>H(aq) + CH<sub>3</sub>OH(aq), catalysée par H<sub>2</sub>SO<sub>4</sub>(aq).</p>
        <p>d. CO<sub>2</sub>(aq) + H<sub>2</sub>O(ℓ) → HCO<sub>3</sub><sup>−</sup>(aq) + H<sup>+</sup>(aq), catalysée par l'anhydrase carbonique.</p>
        <p>e. Hydrogénation catalytique des acides gras insaturés (margarines), catalysée par Ni(s).</p>`,
      parties: [
        grille('Pour chaque réaction, choisis le type de catalyse.', [
          { id: 'a', label: 'a. Fe<sup>2+</sup>(aq)', bonne: 'homo' }, { id: 'b', label: 'b. Fe(s)', bonne: 'hetero' }, { id: 'c', label: 'c. H<sub>2</sub>SO<sub>4</sub>(aq)', bonne: 'homo' },
          { id: 'd', label: 'd. anhydrase carbonique', bonne: 'enz' }, { id: 'e', label: 'e. Ni(s)', bonne: 'hetero' }],
        [['homo', 'homogène'], ['hetero', 'hétérogène'], ['enz', 'enzymatique']],
        '<p>Homogène : catalyseur et réactifs dans la même phase (a, c). Hétérogène : phases différentes, un solide (b, e). Enzymatique : l\'anhydrase carbonique est une enzyme (d).</p>'),
      ] },
    /* ---------- 5 ---------- */
    { id: '5', groupe: 'facteurs', titre: 'Catalyse et sélectivité', desc: 'Trois catalyseurs, trois produits à partir de l\'éthanol',
      contexte: `<p>Chauffé en présence de cuivre solide Cu(s), l'éthanol C<sub>2</sub>H<sub>5</sub>OH(g) produit de l'éthanal CH<sub>3</sub>–CHO(g) et du dihydrogène H<sub>2</sub>(g).</p>
        <p>Chauffé en présence d'alumine solide Al<sub>2</sub>O<sub>3</sub>(s), l'éthanol produit de l'éthène C<sub>2</sub>H<sub>4</sub>(g) et de l'eau H<sub>2</sub>O(g).</p>
        <p>Chauffé en solution homogène en présence d'acide sulfurique concentré H<sub>2</sub>SO<sub>4</sub>(ℓ), l'éthanol C<sub>2</sub>H<sub>5</sub>OH(ℓ) produit de l'éthoxyéthane (C<sub>2</sub>H<sub>5</sub>)<sub>2</sub>O(ℓ) et de l'eau.</p>`,
      parties: [
        choix('1. Quelle est l\'équation de la troisième réaction ?', [['a', '2 C<sub>2</sub>H<sub>5</sub>OH → (C<sub>2</sub>H<sub>5</sub>)<sub>2</sub>O + H<sub>2</sub>O'], ['b', 'C<sub>2</sub>H<sub>5</sub>OH → (C<sub>2</sub>H<sub>5</sub>)<sub>2</sub>O + H<sub>2</sub>O'], ['c', '2 C<sub>2</sub>H<sub>5</sub>OH + H<sub>2</sub>SO<sub>4</sub> → (C<sub>2</sub>H<sub>5</sub>)<sub>2</sub>O + H<sub>2</sub>O']], 'a',
          '<p>C<sub>2</sub>H<sub>5</sub>OH → CH<sub>3</sub>CHO + H<sub>2</sub> ; C<sub>2</sub>H<sub>5</sub>OH → C<sub>2</sub>H<sub>4</sub> + H<sub>2</sub>O ; 2 C<sub>2</sub>H<sub>5</sub>OH → (C<sub>2</sub>H<sub>5</sub>)<sub>2</sub>O + H<sub>2</sub>O. Le catalyseur n\'apparaît pas dans l\'équation.</p>', { indices: { b: 'Compte les atomes : le produit de droite contient 4 C, il faut deux molécules d\'éthanol.', c: 'L\'acide sulfurique est le catalyseur : il n\'apparaît pas dans l\'équation.' } }),
        choix('1. (suite) Quel est le rôle du cuivre, de l\'alumine et de l\'acide sulfurique ?', [['a', 'catalyseurs'], ['b', 'réactifs'], ['c', 'solvants']], 'a', '<p>Ils accélèrent les réactions sans apparaître dans les équations : ce sont des catalyseurs.</p>', { indices: { b: 'Ils n\'apparaissent pas dans les équations : ils ne sont pas consommés.', c: 'Un solvant dissout les réactifs. Ici, ils accélèrent la réaction.' } }),
        grille('2. Caractériser ces trois catalyses.', [{ id: 'cu', label: 'cuivre Cu(s)', bonne: 'hetero' }, { id: 'al', label: 'alumine Al<sub>2</sub>O<sub>3</sub>(s)', bonne: 'hetero' }, { id: 'h2so4', label: 'acide sulfurique (en solution)', bonne: 'homo' }],
          [['homo', 'homogène'], ['hetero', 'hétérogène']], '<p>Cu et Al<sub>2</sub>O<sub>3</sub> sont solides, les réactifs gazeux : catalyse hétérogène. L\'acide sulfurique est dans la même phase que l\'éthanol : catalyse homogène.</p>'),
        choix('3. Quelle propriété des catalyseurs ces trois réactions illustrent-elles ?', [['a', 'la sélectivité : chaque catalyseur oriente vers un produit'], ['b', 'ils ne changent pas l\'état final'], ['c', 'ils sont en faible quantité']], 'a', '<p>À partir du même réactif, chaque catalyseur favorise une réaction différente : sélectivité (spécificité).</p>', { indices: { b: 'C\'est vrai, mais ici le même réactif donne trois produits différents.', c: 'C\'est vrai, mais ici le même réactif donne trois produits différents.' } }),
      ] },
    /* ---------- 6 ---------- */
    { id: '6', groupe: 'facteurs', titre: 'Facteurs cinétiques (eau de Javel)', desc: 'Température, concentration',
      contexte: `<p>Une étiquette d'eau de Javel porte : « À conserver au frais et à l'abri de la lumière ». Les ions hypochlorite réagissent en milieu basique selon :</p>${eqs(['ClO<sup>−</sup> → Cl<sup>−</sup> + ½ O<sub>2</sub>'])}
        <p>Plus le degré chlorométrique (°Chl) est élevé, plus la concentration en ions hypochlorite est grande. Le graphique représente l'évolution du degré chlorométrique en fonction du temps, à trois températures.</p>${fig6()}`,
      parties: [
        choix('1. a. Quel facteur cinétique est mis en évidence ?', [['a', 'la température'], ['b', 'la concentration'], ['c', 'la lumière']], 'a', '<p>Plus la température est élevée, plus le degré chlorométrique diminue vite : la température est un facteur cinétique.</p>', { indices: { b: 'Les courbes comparent le même produit à des températures différentes.', c: 'Les courbes comparent des températures. La lumière ne varie pas.' } }),
        choix('1. b. La recommandation « À conserver au frais » est-elle justifiée ?', [['a', 'oui : au frais, la décomposition est plus lente'], ['b', 'non : la température ne change rien']], 'a', '<p>Une température basse ralentit la décomposition des ions hypochlorite.</p>', { indices: { b: 'Le graphique montre le contraire : la courbe change avec la température.' } }),
        choix('2. Aucun délai d\'utilisation sur les flacons (12 °Chl), contrairement aux berlingots (48 °Chl). Quel facteur cinétique ?', [['a', 'la concentration : plus concentré, la décomposition est plus rapide'], ['b', 'la température'], ['c', 'un catalyseur']], 'a', '<p>Les berlingots sont plus concentrés : la vitesse de décomposition y est plus grande, il faut les utiliser vite. Facteur cinétique : la concentration.</p>', { indices: { b: 'Flacons et berlingots se gardent à la même température. C\'est le degré chlorométrique qui les distingue.', c: 'Aucun catalyseur n\'est ajouté. Compare les degrés chlorométriques.' } }),
      ] },
    /* ---------- 7 ---------- */
    { id: '7', groupe: 'facteurs', titre: 'Absorbance, facteurs cinétiques', desc: 'Cristal violet, trois expériences',
      contexte: `<p>Le cristal violet C<sup>+</sup> est une espèce de couleur violette en solution aqueuse. Il réagit avec les ions hydroxyde : C<sup>+</sup> + HO<sup>−</sup> → D (incolore). Trois expériences (volume total V = 3,0 mL) :</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>Exp.</th><th>[C<sup>+</sup>]<sub>0</sub> (mol·L<sup>−1</sup>)</th><th>[HO<sup>−</sup>]<sub>0</sub> (mol·L<sup>−1</sup>)</th><th>θ</th></tr>
          <tr><th>1</th><td>1,5 × 10<sup>−5</sup></td><td>5,0 × 10<sup>−2</sup></td><td>20 °C</td></tr><tr><th>2</th><td>1,5 × 10<sup>−5</sup></td><td>1,0 × 10<sup>−1</sup></td><td>20 °C</td></tr><tr><th>3</th><td>1,5 × 10<sup>−5</sup></td><td>5,0 × 10<sup>−2</sup></td><td>30 °C</td></tr></table></div>
        <p>On mesure l'absorbance A<sub>590</sub> à 590 nm au cours du temps.</p>${fig7()}`,
      parties: [
        choix('1. Relation entre A<sub>590</sub>, ε<sub>590</sub>, la largeur ℓ de la cuve et [C<sup>+</sup>] :', [['a', 'A<sub>590</sub> = ε<sub>590</sub> ℓ [C<sup>+</sup>]'], ['b', 'A<sub>590</sub> = ε<sub>590</sub> [C<sup>+</sup>] / ℓ'], ['c', 'A<sub>590</sub> = ε<sub>590</sub> ℓ / [C<sup>+</sup>]']], 'a', '<p>Loi de Beer-Lambert : A = ε ℓ c.</p>', { indices: { b: 'A augmente avec la largeur de la cuve : ℓ est au numérateur.', c: 'A est proportionnelle à la concentration : [C<sup>+</sup>] est au numérateur.' } }),
        scient('2. En exploitant le graphique (A = 1,0 à t = 0), donner la valeur de ε<sub>590</sub> ℓ.', 'ε<sub>590</sub> ℓ =', E7.el, 'L·mol<sup>−1</sup>', demo(['ε ℓ = A<sub>0</sub> / [C<sup>+</sup>]<sub>0</sub>', '= 1,0 / (1,5 × 10<sup>−5</sup>)', `≈ ${sci(E7.el, 2)} L·mol<sup>−1</sup>`])),
        lecture('3. Temps de demi-réaction de l\'expérience 1 :', `${T12} ≈`, 1.1, 'min', .15, demo(['> A = 0,50', `${T12} ≈ 1,1 min`])),
        lecture('3. (suite) Expérience 2 :', `${T12} ≈`, .8, 'min', .15, demo(['> A = 0,50', `${T12} ≈ 0,8 min`])),
        lecture('3. (suite) Expérience 3 :', `${T12} ≈`, .6, 'min', .15, demo(['> A = 0,50', `${T12} ≈ 0,6 min`])),
        grille('4. Sont-elles des facteurs cinétiques ?', [{ id: 'c', label: 'la concentration initiale en HO<sup>−</sup> (exp. 1 et 2)', bonne: 'oui' }, { id: 't', label: 'la température (exp. 1 et 3)', bonne: 'oui' }],
          [['oui', 'oui'], ['non', 'non']], '<p>Exp. 2 (plus de HO<sup>−</sup>) plus rapide que l\'exp. 1 : la concentration est un facteur cinétique. Exp. 3 (30 °C) plus rapide que l\'exp. 1 (20 °C) : la température aussi.</p>'),
      ] },
    /* ---------- 8 ---------- */
    { id: '8', groupe: 'demi', titre: 'Lien avancement - absorbance', desc: 'Beer-Lambert, n(I<sub>2</sub>), t<sub>1/2</sub>',
      contexte: `<p>2 I<sup>−</sup> + S<sub>2</sub>O<sub>8</sub><sup>2−</sup> → I<sub>2</sub> + 2 SO<sub>4</sub><sup>2−</sup>. À t = 0, on mélange V<sub>1</sub> = 10,0 mL d'iodure de potassium (C<sub>1</sub> = 5,0 × 10<sup>−1</sup> mol·L<sup>−1</sup>) et V<sub>2</sub> = 10,0 mL de peroxodisulfate de sodium (C<sub>2</sub> = 5,0 × 10<sup>−3</sup> mol·L<sup>−1</sup>). On suit la formation du diiode, seule espèce colorée, par spectrophotométrie.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (min)</th><td>1</td><td>2</td><td>4</td><td>6</td><td>8</td><td>10</td><td>12</td><td>14</td></tr><tr><th>A</th><td>0,08</td><td>0,13</td><td>0,23</td><td>0,31</td><td>0,39</td><td>0,45</td><td>0,50</td><td>0,55</td></tr></table></div>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (min)</th><td>16</td><td>18</td><td>20</td><td>30</td><td>40</td><td>50</td><td>60</td><td>90</td></tr><tr><th>A</th><td>0,59</td><td>0,62</td><td>0,65</td><td>0,74</td><td>0,77</td><td>0,79</td><td>0,80</td><td>0,80</td></tr></table></div>
        <p>Pour une solution de diiode de concentration C = 5,0 × 10<sup>−3</sup> mol·L<sup>−1</sup>, A = 1,60 ; A est proportionnelle à C : A = k C.</p>`,
      parties: [
        choix('1. a. Pourquoi dit-on que la solution étudiée suit la loi de Beer-Lambert ?', [['a', 'A est proportionnelle à la concentration'], ['b', 'A augmente avec le temps'], ['c', 'le diiode est coloré']], 'a', '<p>Loi de Beer-Lambert : l\'absorbance est proportionnelle à la concentration de l\'espèce colorée.</p>', { indices: { b: 'C\'est vrai pendant la réaction, mais la loi relie A à la concentration, pas au temps.', c: 'C\'est ce qui permet la mesure, mais la loi dit autre chose : A et la concentration sont proportionnelles.' } }),
        nombre('1. b. Déterminer la valeur de k.', 'k =', E8.k, 'L·mol<sup>−1</sup>', demo(['k = A / C', '= 1,60 / (5,0 × 10<sup>−3</sup>)', '= 320 L·mol<sup>−1</sup>'])),
        choix('1. c. Expression de la quantité de diiode formé à l\'instant t :', [['a', `n(I<sub>2</sub>) = A ${fr('V<sub>1</sub> + V<sub>2</sub>', 'k')}`], ['b', `n(I<sub>2</sub>) = ${fr('A k', 'V<sub>1</sub> + V<sub>2</sub>')}`], ['c', 'n(I<sub>2</sub>) = A k (V<sub>1</sub> + V<sub>2</sub>)']], 'a',
          demo(['[I<sub>2</sub>] = A / k', 'n(I<sub>2</sub>) = [I<sub>2</sub>] × (V<sub>1</sub> + V<sub>2</sub>)', `= A ${fr('V<sub>1</sub> + V<sub>2</sub>', 'k')}`]), { indices: { b: '[I<sub>2</sub>] = A / k, puis n = [I<sub>2</sub>] × V avec V = V<sub>1</sub> + V<sub>2</sub> : le volume est au numérateur.', c: 'A = k [I<sub>2</sub>] : pour trouver [I<sub>2</sub>], on divise par k.' } }),
        nombre('1. d. Calculer la quantité de diiode formé à t = 10 min (en µmol).', 'n(I<sub>2</sub>) =', E8.n10 * 1e6, 'µmol', demo(['n = 0,45 × 20,0 × 10<sup>−3</sup> / 320', `≈ ${sci(E8.n10, 2)} mol`, `≈ ${fmt(+(E8.n10 * 1e6).toFixed(1))} µmol`]) + '<p>Les autres valeurs du tableau se calculent de la même façon (de 5 à 50 µmol).</p>'),
        choix('2. a. Relier n(I<sub>2</sub>)(t) et x(t).', [['a', 'x = n(I<sub>2</sub>)'], ['b', 'x = 2 n(I<sub>2</sub>)'], ['c', 'x = n(I<sub>2</sub>) / 2']], 'a', '<p>Coefficient 1 devant I<sub>2</sub> : n(I<sub>2</sub>) = x.</p>', { indices: { b: 'Regarde le coefficient de I<sub>2</sub> dans l\'équation : 1, pas 2.', c: 'Regarde le coefficient de I<sub>2</sub> dans l\'équation : 1. Il n\'y a rien à diviser.' } }),
        lecture(`2. c. Le graphique x = f(t) est tracé ci-dessous. Déterminer ${T12}.${fig8()}`, `${T12} ≈`, 8.5, 'min', 1.2, demo(['> x<sub>f</sub> = 50 µmol ; x<sub>f</sub> / 2 = 25 µmol', `${T12} ≈ 8,5 min`])),
        choix(`2. c. (suite) Comparer ${T12} à la durée t<sub>f</sub> de la réaction (≈ 60 min).`, [['a', `t<sub>f</sub> ≈ 7 ${T12}`], ['b', `t<sub>f</sub> ≈ 2 ${T12}`], ['c', `t<sub>f</sub> ≈ ${T12}`]], 'a', `<p>t<sub>f</sub> / ${T12} ≈ 60 / 8,5 ≈ 7 : la fin de la transformation est bien plus lente que son début.</p>`, { indices: { b: 'Divise 60 min par t<sub>1/2</sub> : tu trouves environ 7.', c: 'À t<sub>1/2</sub>, la réaction n\'est faite qu\'à moitié. Divise 60 min par t<sub>1/2</sub>.' } }),
      ] },
    /* ---------- 9 ---------- */
    { id: '9', groupe: 'demi', titre: 'Lien avancement - conductivité', desc: 'σ proportionnelle à x, [RCl](t), t<sub>1/2</sub>',
      contexte: `<p>Hydrolyse du chlorure de tertiobutyle R–Cl : (CH<sub>3</sub>)<sub>3</sub>C–Cl + H<sub>2</sub>O → (CH<sub>3</sub>)<sub>3</sub>C–OH + H<sup>+</sup> + Cl<sup>−</sup>. Dans V = 100 mL d'eau et d'acétone, on ajoute n<sub>0</sub> = 1,8 mmol de R–Cl et on enregistre la conductivité σ pendant 30 min.</p>${fig9()}`,
      parties: [
        choix('1. Tableau d\'avancement : quantités à l\'instant t ?', [['a', 'n(RCl) = n<sub>0</sub> − x ; n(H<sup>+</sup>) = n(Cl<sup>−</sup>) = x'], ['b', 'n(RCl) = n<sub>0</sub> − x ; n(H<sup>+</sup>) = n(Cl<sup>−</sup>) = 2x'], ['c', 'n(RCl) = x ; n(H<sup>+</sup>) = n<sub>0</sub> − x']], 'a', '<p>Tous les coefficients valent 1 ; l\'eau est le solvant (en excès).</p>', { indices: { b: 'H<sup>+</sup> et Cl<sup>−</sup> ont pour coefficient 1 : il s\'en forme x, pas 2x.', c: 'RCl est un réactif : sa quantité diminue à partir de n<sub>0</sub>.' } }),
        choix('2. Exprimer σ à la date t.', [['a', `σ = (λ<sub>H<sup>+</sup></sub> + λ<sub>Cl<sup>−</sup></sub>) ${fr('x', 'V')}`], ['b', 'σ = (λ<sub>H<sup>+</sup></sub> + λ<sub>Cl<sup>−</sup></sub>) x V'], ['c', `σ = λ<sub>H<sup>+</sup></sub> ${fr('x', 'V')}`]], 'a', '<p>Loi de Kohlrausch : σ = λ<sub>H<sup>+</sup></sub> [H<sup>+</sup>] + λ<sub>Cl<sup>−</sup></sub> [Cl<sup>−</sup>], avec [H<sup>+</sup>] = [Cl<sup>−</sup>] = x / V.</p>', { indices: { b: 'σ fait intervenir des concentrations : n / V, donc x / V.', c: 'Il manque les ions Cl<sup>−</sup> : ils conduisent aussi le courant.' } }),
        choix('3. En déduire x :', [['a', `x = n<sub>0</sub> ${fr('σ', 'σ<sub>∞</sub>')}`], ['b', `x = n<sub>0</sub> ${fr('σ<sub>∞</sub>', 'σ')}`], ['c', 'x = n<sub>0</sub> σ σ<sub>∞</sub>']], 'a', demo([`σ<sub>∞</sub> = (λ<sub>H<sup>+</sup></sub> + λ<sub>Cl<sup>−</sup></sub>) ${fr('n<sub>0</sub>', 'V')}`, `${fr('σ', 'σ<sub>∞</sub>')} = ${fr('x', 'n<sub>0</sub>')}`, `x = n<sub>0</sub> ${fr('σ', 'σ<sub>∞</sub>')}`]), { indices: { b: 'x ne peut pas dépasser n<sub>0</sub> : σ est plus petite que σ<sub>∞</sub>, elle va au numérateur.', c: 'Vérifie les unités : x est en mol. Il faut un rapport σ / σ<sub>∞</sub>.' } }),
        choix('4. Expression de [RCl](t) :', [['a', `${fr('n<sub>0</sub>', 'V')} (1 − ${fr('σ', 'σ<sub>∞</sub>')})`], ['b', `${fr('n<sub>0</sub>', 'V')} ${fr('σ', 'σ<sub>∞</sub>')}`], ['c', `n<sub>0</sub> (1 − ${fr('σ', 'σ<sub>∞</sub>')})`]], 'a', demo(['[RCl] = (n<sub>0</sub> − x) / V', `= ${fr('n<sub>0</sub>', 'V')} (1 − ${fr('σ', 'σ<sub>∞</sub>')})`]), { indices: { b: 'C\'est x / V, la concentration des produits. RCl est ce qu\'il reste : n<sub>0</sub> − x.', c: 'C\'est la quantité de matière. Pour une concentration, divise par V.' } }),
        nombre('5. Calculer [RCl] à t = 10 min (σ = 6,1 mS·cm<sup>−1</sup> ; σ<sub>∞</sub> = 8,4 mS·cm<sup>−1</sup>), en mmol·L<sup>−1</sup>.', '[RCl] =', E9.c10 * 1e3, 'mmol·L<sup>−1</sup>',
          demo(['> n<sub>0</sub> / V = 1,8 × 10<sup>−3</sup> / 0,100 = 1,8 × 10<sup>−2</sup> mol·L<sup>−1</sup>', '[RCl] = 1,8 × 10<sup>−2</sup> × (1 − 6,1 / 8,4)', `≈ ${sci(E9.c10, 2)} mol·L<sup>−1</sup>`, `≈ ${fmt(+(E9.c10 * 1e3).toFixed(1))} mmol·L<sup>−1</sup>`]), { rel: .04 }),
        lecture(`6. Courbe [RCl] = f(t) ci-dessous : déterminer ${T12}.${fig9b()}`, `${T12} ≈`, 5.3, 'min', .8, demo(['> [RCl] = 18 / 2 = 9 mmol·L<sup>−1</sup>', `${T12} ≈ 5,3 min`])),
      ] },
    /* ---------- 10 ---------- */
    { id: '10', groupe: 'vitesse', titre: 'Calcul d\'une vitesse volumique (diiode)', desc: 'Tangentes à 0 et à 10 min',
      contexte: `<p>Évolution de la concentration en diiode lors de la réaction : 2 I<sup>−</sup> + H<sub>2</sub>O<sub>2</sub> + 2 H<sup>+</sup> → I<sub>2</sub> + 2 H<sub>2</sub>O. Les tangentes à t = 0 et à t = 10 min sont tracées.</p>${fig10()}
        <p>A ${fmtP(E10.A)} ; B ${fmtP(E10.B.map(v => +v.toFixed(1)))} ; C ${fmtP(E10.C.map(v => +v.toFixed(1)))} ; D ${fmtP(E10.D.map(v => +v.toFixed(1)))} (mmol·L<sup>−1</sup> et min).</p>`,
      parties: [
        nombre('Vitesse volumique d\'apparition du diiode à t<sub>1</sub> = 0 min :', 'v<sub>app</sub>(0) =', E10.v0, MLM, demo(['v = coefficient directeur de la tangente (AB)', `= ${fr(fmt(+E10.B[1].toFixed(1)) + ' − 0', '4 − 0')}`, `≈ ${fmt(+E10.v0.toFixed(2))} ${MLM}`]) + `<p>Selon la tangente tracée, on trouve entre 1,2 et 1,7 ${MLM}.</p>`, { min: 1.2, max: 1.7 }),
        nombre('Vitesse volumique d\'apparition du diiode à t<sub>2</sub> = 10 min :', 'v<sub>app</sub>(10) =', E10.v10, MLM, demo(['v = coefficient directeur de (CD)', `= ${fr(fmt(+E10.D[1].toFixed(1)) + ' − ' + fmt(+E10.C[1].toFixed(1)), '20 − 0')}`, `≈ ${fmt(+E10.v10.toFixed(2))} ${MLM}`]), { rel: .08 }),
        choix('Conclure.', [['a', 'la vitesse diminue : les concentrations des réactifs diminuent'], ['b', 'la vitesse augmente : il se forme de plus en plus de diiode'], ['c', 'la vitesse est constante']], 'a', '<p>La vitesse diminue au cours du temps, car les concentrations des réactifs diminuent (facteur cinétique).</p>', { indices: { b: 'La courbe s\'aplatit : la tangente est de moins en moins inclinée.', c: 'La courbe n\'est pas une droite : le coefficient directeur de la tangente change.' } }),
      ] },
    /* ---------- 11 ---------- */
    { id: '11', groupe: 'vitesse', titre: 'Calcul d\'une vitesse volumique (fer III)', desc: 'Vitesse de disparition à 0 et à 30 min',
      contexte: `<p>Suivi de la réduction des ions fer(III) : concentration [Fe<sup>3+</sup>] en fonction du temps, avec les tangentes à t = 0 et à t = 30 min.</p>${fig11()}
        <p>A ${fmtP(E11.A)} ; B ${fmtP(E11.B)} ; C ${fmtP(E11.C.map(v => +v.toFixed(1)))} ; D ${fmtP([+E11.D[0].toFixed(0), 0])} (mmol·L<sup>−1</sup> et min).</p>`,
      parties: [
        nombre('Vitesse volumique de disparition v<sub>D(Fe<sup>3+</sup>)</sub>(0) :', 'v(0) =', E11.v0, MLM, demo(['v<sub>disp</sub> = − coefficient directeur de (AB)', '= − (0 − 25) / (17 − 0)', `≈ ${fmt(+E11.v0.toFixed(2))} ${MLM}`]), { rel: .05 }),
        nombre('Vitesse volumique de disparition v<sub>D(Fe<sup>3+</sup>)</sub>(30) :', 'v(30) =', E11.v30, MLM, demo(['v<sub>disp</sub> = − coefficient directeur de (CD)', `= ${fr(fmt(+E11.C[1].toFixed(1)), fmt(+E11.D[0].toFixed(0)))}`, `≈ ${fmt(+E11.v30.toFixed(2))} ${MLM}`]), { rel: .08 }),
      ] },
    /* ---------- 12 ---------- */
    { id: '12', groupe: 'vitesse', titre: 'Calcul d\'une vitesse volumique (N<sub>2</sub>O<sub>5</sub>)', desc: 'Tableau puis tangente, écarts',
      contexte: `<p>En solution dans le tétrachlorométhane, le pentaoxyde de diazote N<sub>2</sub>O<sub>5</sub> se décompose lentement en dioxygène O<sub>2</sub> et en dioxyde d'azote NO<sub>2</sub>.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (min)</th><td>0</td><td>5</td><td>10</td><td>20</td><td>30</td><td>40</td><td>50</td><td>60</td></tr><tr><th>[N<sub>2</sub>O<sub>5</sub>] (mmol·L<sup>−1</sup>)</th><td>250</td><td>210</td><td>176</td><td>125</td><td>89</td><td>62</td><td>43</td><td>31</td></tr></table></div>`,
      parties: () => {
        const f = fig12();
        return [
          choix('1. Écrire l\'équation de la réaction.', [['a', '2 N<sub>2</sub>O<sub>5</sub> → 4 NO<sub>2</sub> + O<sub>2</sub>'], ['b', 'N<sub>2</sub>O<sub>5</sub> → NO<sub>2</sub> + O<sub>2</sub>'], ['c', '2 N<sub>2</sub>O<sub>5</sub> → 2 NO<sub>2</sub> + O<sub>2</sub>']], 'a', '<p>Conservation de N : 4 N à gauche, 4 NO<sub>2</sub> ; de O : 10 = 8 + 2.</p>', { indices: { b: 'Compte les atomes : 2 N à gauche, 1 N à droite.', c: 'Compte les atomes d\'azote : 4 à gauche, 2 à droite.' } }),
          nombre('2. À partir du tableau, estimer v<sub>disp</sub>(N<sub>2</sub>O<sub>5</sub>) à t<sub>1</sub> = 5 min (entre t = 0 et t = 10 min).', 'v ≈', 7.4, MLM, demo(['v ≈ − (176 − 250) / (10 − 0)', `≈ 7,4 ${MLM}`]), { rel: .03 }),
          nombre(`2. (suite) Graphiquement, avec la tangente à t = 5 min :${f}<p>A ${fmtP(E12.A)} ; B ${fmtP(E12.B)}.</p>`, 'v ≈', E12.v, MLM, demo(['v = − coefficient directeur de (AB)', `= ${fr(fmt(E12.A[1]), fmt(E12.B[0]))}`, `≈ ${fmt(+E12.v.toFixed(1))} ${MLM}`]), { rel: .05 }),
          choix('3. Expliquer les écarts.', [['a', 'le tableau donne une vitesse moyenne sur 10 min, la tangente la vitesse à 5 min (tracé imprécis)'], ['b', 'les mesures sont fausses'], ['c', 'la vitesse est constante']], 'a', '<p>La méthode du tableau calcule une vitesse moyenne entre deux dates (sécante), la tangente donne la vitesse à la date t, mais son tracé est imprécis.</p>', { indices: { b: 'Rien ne le montre : les deux méthodes ne calculent pas la même chose.', c: 'La vitesse diminue au cours du temps : c\'est justement ce qui crée l\'écart.' } }),
        ];
      } },
    /* ---------- 13 ---------- */
    { id: '13', groupe: 'vitesse', titre: 'Vitesses volumiques (acide nitreux)', desc: 'Disparition, apparition, intersection des courbes',
      contexte: `<p>En solution aqueuse, l'acide nitreux HNO<sub>2</sub> se transforme lentement : 3 HNO<sub>2</sub> → 2 NO + H<sup>+</sup> + NO<sub>3</sub><sup>−</sup> + H<sub>2</sub>O. On suit les concentrations dans 100 mL d'acide nitreux de concentration initiale c<sub>0</sub> = 0,625 mol·L<sup>−1</sup>. Tangentes tracées à l'origine.</p>${fig13()}
        <p>A ${fmtP([0, .625])} ; B ${fmtP([+E13.tau.toFixed(0), 0])} ; O ${fmtP([0, 0])} ; C ${fmtP([40, +(40 * E13.vn0).toFixed(3)])} (mol·L<sup>−1</sup> et h).</p>`,
      parties: [
        choix('a. Tableau d\'avancement (n<sub>0</sub> = c<sub>0</sub> V = 6,25 × 10<sup>−2</sup> mol) : à l\'instant t ?', [['a', 'n(HNO<sub>2</sub>) = n<sub>0</sub> − 3x ; n(NO<sub>3</sub><sup>−</sup>) = x'], ['b', 'n(HNO<sub>2</sub>) = n<sub>0</sub> − x ; n(NO<sub>3</sub><sup>−</sup>) = x'], ['c', 'n(HNO<sub>2</sub>) = n<sub>0</sub> − 3x ; n(NO<sub>3</sub><sup>−</sup>) = 3x']], 'a', '<p>Coefficient 3 devant HNO<sub>2</sub> : n<sub>0</sub> − 3x.</p><p>Coefficient 2 devant NO : 2x.</p><p>Coefficient 1 devant H<sup>+</sup> et NO<sub>3</sub><sup>−</sup> : x.</p>', { indices: { b: 'Le coefficient de HNO<sub>2</sub> n\'est pas 1 : relis l\'équation.', c: 'Le coefficient de NO<sub>3</sub><sup>−</sup> est 1 : il s\'en forme x.' } }),
        nombre('b. Vitesse volumique de disparition de HNO<sub>2</sub> à t = 0 (en mol·L<sup>−1</sup>·h<sup>−1</sup>) :', 'v<sub>disp</sub>(0) =', E13.vh0, 'mol·L<sup>−1</sup>·h<sup>−1</sup>', demo(['v<sub>disp</sub> = − coefficient directeur de (AB)', `= ${fr('0,625', fmt(+E13.tau.toFixed(0)))}`, `≈ ${sci(E13.vh0, 2)} mol·L<sup>−1</sup>·h<sup>−1</sup>`]), { rel: .05 }),
        nombre('b. (suite) Vitesse volumique d\'apparition de NO<sub>3</sub><sup>−</sup> à t = 0 :', 'v<sub>app</sub>(0) =', E13.vn0, 'mol·L<sup>−1</sup>·h<sup>−1</sup>', demo(['v<sub>app</sub> = coefficient directeur de (OC)', `= ${fr(fmt(+(40 * E13.vn0).toFixed(3)), '40')}`, `≈ ${sci(E13.vn0, 2)} mol·L<sup>−1</sup>·h<sup>−1</sup>`]) + '<p>C\'est le tiers de la vitesse de disparition de HNO<sub>2</sub> : il disparaît 3 HNO<sub>2</sub> quand il apparaît 1 NO<sub>3</sub><sup>−</sup>.</p>', { rel: .06 }),
        lecture('c. Déterminer la date t<sub>1</sub> à laquelle les deux courbes se coupent.', 't<sub>1</sub> ≈', 28, 'h', 3, '<p>Les deux courbes se coupent vers t<sub>1</sub> ≈ 28 h.</p>'),
        nombre('c. (suite) Composition du mélange à t<sub>1</sub> : [HNO<sub>2</sub>] = [NO<sub>3</sub><sup>−</sup>] = ? (mol·L<sup>−1</sup>)', 'c =', E13.c1, 'mol·L<sup>−1</sup>', demo(['c<sub>0</sub> − 3 [NO<sub>3</sub><sup>−</sup>] = [NO<sub>3</sub><sup>−</sup>]', 'donc c = c<sub>0</sub> / 4', '= 0,625 / 4', '≈ 0,156 mol·L<sup>−1</sup>']) + demo(['[H<sup>+</sup>] = [NO<sub>3</sub><sup>−</sup>] ≈ 0,156 mol·L<sup>−1</sup>', 'NO est un gaz : il s\'en est formé n(NO) = 2x', '= 2 × 0,156 × 0,100', '≈ 3,1 × 10<sup>−2</sup> mol']), { rel: .06, calc: false }),
        nombre(`d. Vitesse de disparition de HNO<sub>2</sub> à t<sub>1</sub> (tangente (DE)) :${fig13b()}<p>D ${fmtP([0, +(E13.c1 * (1 + E13.t1 / E13.tau)).toFixed(3)])} ; E ${fmtP([+(E13.t1 + E13.tau).toFixed(0), 0])}.</p>`, 'v<sub>disp</sub>(t<sub>1</sub>) =', E13.vh1, 'mol·L<sup>−1</sup>·h<sup>−1</sup>',
          demo(['v<sub>disp</sub> = − coefficient directeur de (DE)', `≈ ${sci(E13.vh1, 2)} mol·L<sup>−1</sup>·h<sup>−1</sup>`, `> v<sub>app</sub>(NO<sub>3</sub><sup>−</sup>) = v<sub>disp</sub> / 3 ≈ ${sci(E13.vn1, 2)} mol·L<sup>−1</sup>·h<sup>−1</sup>`]), { rel: .08 }),
      ] },
    /* ---------- 14 ---------- */
    { id: '14', groupe: 'vitesse', titre: 'Ordre de réaction (arsenic)', desc: 't<sub>1/2</sub> indépendant de la concentration initiale',
      contexte: `<p>À 25 °C, on étudie la réaction de l'arsenic(III) avec le peroxyde d'hydrogène en large excès, pour deux solutions A et B de concentrations initiales différentes en arsenic(III).</p>${fig14()}`,
      parties: [
        lecture('1. Temps de demi-réaction de la solution A :', `${T12} ≈`, 20, 'min', 3, demo(['> de 0,20 à 0,10 mol·L<sup>−1</sup>', `${T12} ≈ 20 min`])),
        lecture('1. (suite) Solution B :', `${T12} ≈`, 20, 'min', 3, demo(['> de 0,10 à 0,05 mol·L<sup>−1</sup>', `${T12} ≈ 20 min`])),
        choix('2. La réaction est-elle d\'ordre 1 par rapport à l\'arsenic(III) ?', [['a', `oui : ${T12} ne dépend pas de la concentration initiale`], ['b', `non : ${T12} dépend de la concentration initiale`]], 'a', `<p>Même ${T12} pour deux concentrations initiales différentes : ordre 1.</p>`, { indices: { b: 'Compare les valeurs de t<sub>1/2</sub> trouvées : elles sont les mêmes.' } }),
      ] },
    /* ---------- 15 ---------- */
    { id: '15', groupe: 'vitesse', titre: 'Ordre de réaction (N<sub>2</sub>O<sub>5</sub>)', desc: 'v = f([N<sub>2</sub>O<sub>5</sub>]), droite passant par l\'origine',
      contexte: `<p>On étudie la décomposition du pentaoxyde de diazote N<sub>2</sub>O<sub>5</sub>.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (min)</th>${E15.t.map(t => `<td>${t}</td>`).join('')}</tr><tr><th>[N<sub>2</sub>O<sub>5</sub>] (mmol·L<sup>−1</sup>)</th>${E15.c.map(c => `<td>${c}</td>`).join('')}</tr></table></div>`,
      parties: [
        nombre('1. Calculer la vitesse de disparition à t = 0 : v ≈ −([N<sub>2</sub>O<sub>5</sub>](5) − [N<sub>2</sub>O<sub>5</sub>](0)) / 5.', 'v(0) ≈', E15.v[0], MLM, demo(['v ≈ − (210 − 250) / (5 − 0)', `= 8,0 ${MLM}`]) + `<p>De même : ${E15.v.map(v => fmt(+v.toFixed(1))).join(' ; ')} ${MLM}.</p>`),
        nombre('1. (suite) À t = 20 min : v ≈ −([N<sub>2</sub>O<sub>5</sub>](30) − [N<sub>2</sub>O<sub>5</sub>](20)) / 10.', 'v(20) ≈', E15.v[3], MLM, demo(['v ≈ − (89 − 125) / (30 − 20)', `= 3,6 ${MLM}`])),
        choix(`2. Le graphe v = f([N<sub>2</sub>O<sub>5</sub>]) est tracé : quelle est son allure ?${fig15()}`, [['a', 'une droite passant par l\'origine'], ['b', 'une droite qui ne passe pas par l\'origine'], ['c', 'une courbe']], 'a', '<p>Les points sont alignés sur une droite passant par l\'origine.</p>', { indices: { b: 'Prolonge la droite : elle passe par le point (0 ; 0).', c: 'Les points sont alignés.' } }),
        choix('3. La réaction est-elle d\'ordre 1 par rapport à N<sub>2</sub>O<sub>5</sub> ?', [['a', 'oui : v est proportionnelle à [N<sub>2</sub>O<sub>5</sub>]'], ['b', 'non']], 'a', `<p>v = k [N<sub>2</sub>O<sub>5</sub>] avec k ≈ ${fmt(+E15.k.toFixed(3))} min<sup>−1</sup> (coefficient directeur) : ordre 1.</p>`, { indices: { b: 'Ordre 1 : v est proportionnelle à la concentration. Regarde le graphe : une droite qui passe par l\'origine.' } }),
      ] },
    /* ---------- 16 ---------- */
    { id: '16', groupe: 'vitesse', titre: 'Vitesse volumique (diiode)', desc: 'Quantités initiales, [I<sub>2</sub>]<sub>f</sub>, v(0), t<sub>1/2</sub>',
      contexte: `<p>À t = 0, on introduit V<sub>1</sub> = 60,0 mL de peroxodisulfate de sodium (c<sub>1</sub> = 1,0 × 10<sup>−1</sup> mol·L<sup>−1</sup>) et V<sub>2</sub> = 40,0 mL d'iodure de potassium (c<sub>2</sub> = c<sub>1</sub>). Réaction lente et totale : S<sub>2</sub>O<sub>8</sub><sup>2−</sup> + 2 I<sup>−</sup> → 2 SO<sub>4</sub><sup>2−</sup> + I<sub>2</sub>.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (s)</th><td>0</td><td>20</td><td>40</td><td>60</td><td>80</td><td>100</td><td>120</td><td>150</td></tr><tr><th>[I<sub>2</sub>] (10<sup>−3</sup> mol·L<sup>−1</sup>)</th><td>0</td><td>4,4</td><td>9,1</td><td>13,0</td><td>15,9</td><td>18,0</td><td>19,5</td><td>20,0</td></tr></table></div>`,
      parties: [
        scient('a. Quantité initiale d\'ions peroxodisulfate :', 'n(S<sub>2</sub>O<sub>8</sub><sup>2−</sup>) =', E16.nS, 'mol', demo(['n = c<sub>1</sub> V<sub>1</sub>', '= 1,0 × 10<sup>−1</sup> × 60,0 × 10<sup>−3</sup>', '= 6,0 × 10<sup>−3</sup> mol'])),
        scient('a. (suite) Quantité initiale d\'ions iodure :', 'n(I<sup>−</sup>) =', E16.nI, 'mol', demo(['n = c<sub>2</sub> V<sub>2</sub>', '= 1,0 × 10<sup>−1</sup> × 40,0 × 10<sup>−3</sup>', '= 4,0 × 10<sup>−3</sup> mol'])),
        scient('b. Tableau d\'avancement : en déduire la concentration finale en diiode.', '[I<sub>2</sub>]<sub>f</sub> =', E16.cf, 'mol·L<sup>−1</sup>', demo(['> I<sup>−</sup> est limitant : 4,0 × 10<sup>−3</sup> − 2 x<sub>f</sub> = 0', 'x<sub>f</sub> = 2,0 × 10<sup>−3</sup> mol', '[I<sub>2</sub>]<sub>f</sub> = x<sub>f</sub> / (V<sub>1</sub> + V<sub>2</sub>)', '= 2,0 × 10<sup>−3</sup> / 0,100', '= 2,0 × 10<sup>−2</sup> mol·L<sup>−1</sup>'])),
        scient(`d. La courbe et la tangente à l'origine sont tracées (O (0 ; 0), A (80 ; 18) en s et mmol·L<sup>−1</sup>). Vitesse d'apparition de I<sub>2</sub> à t = 0 :${fig16()}`, 'v<sub>app</sub>(0) =', E16.v0, 'mol·L<sup>−1</sup>·s<sup>−1</sup>', demo(['v = coefficient directeur de (OA)', '= 18 × 10<sup>−3</sup> / 80', '≈ 2,3 × 10<sup>−4</sup> mol·L<sup>−1</sup>·s<sup>−1</sup>']) + '<p>Selon la tangente tracée, on trouve entre 2,2 × 10<sup>−4</sup> et 2,5 × 10<sup>−4</sup> mol·L<sup>−1</sup>·s<sup>−1</sup>.</p>', { rel: .12 }),
        lecture('e. Déterminer le temps de demi-réaction.', `${T12} ≈`, 45, 's', 6, demo(['> [I<sub>2</sub>] = 20 / 2 = 10 mmol·L<sup>−1</sup>', `${T12} ≈ 45 s`])),
      ] },
    /* ---------- 17 ---------- */
    { id: '17', groupe: 'vitesse', titre: 'Vitesse volumique, ordre (RBr)', desc: 'Tangentes, t<sub>1/2</sub>, ln([RBr]) et k',
      contexte: `<p>Hydrolyse du 2-bromo-2-méthylpropane (RBr) à 20 °C dans un mélange eau-acétone : (CH<sub>3</sub>)<sub>3</sub>CBr + H<sub>2</sub>O → (CH<sub>3</sub>)<sub>3</sub>COH + H<sup>+</sup> + Br<sup>−</sup>.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (h)</th><td>0</td><td>3</td><td>6</td><td>10</td><td>13</td><td>18</td><td>26</td><td>31</td><td>40</td></tr><tr><th>[RBr] (mmol·L<sup>−1</sup>)</th><td>104</td><td>90</td><td>78</td><td>64</td><td>54</td><td>42</td><td>27</td><td>21</td><td>11</td></tr></table></div>${fig17()}
        <p>Tangentes : A (0 ; 105), B (20 ; 0) à t = 0 ; A' (10 ; 62), B' (20 ; 37) à t = 15 h.</p>`,
      parties: [
        choix('a. Comment déterminer [RBr] à partir d\'un suivi conductimétrique ?', [['a', 'σ donne [H<sup>+</sup>] = [Br<sup>−</sup>] = x / V, puis [RBr] = [RBr]<sub>0</sub> − x / V'], ['b', 'σ est proportionnelle à [RBr]'], ['c', 'on ne peut pas']], 'a', '<p>Seuls les ions formés conduisent : σ donne x, puis le tableau d\'avancement donne [RBr].</p>', { indices: { b: 'RBr n\'est pas un ion : il ne conduit pas. Ce sont H<sup>+</sup> et Br<sup>−</sup> qui font varier σ.', c: 'σ donne la concentration des ions formés, donc x, puis ce qu\'il reste de RBr.' } }),
        nombre('c. Vitesse volumique de disparition de RBr à t = 0 h :', 'v(0) =', E17.v0, 'mmol·L<sup>−1</sup>·h<sup>−1</sup>', demo(['v = − coefficient directeur de (AB)', '= − (0 − 105) / (20 − 0)', '≈ 5,3 mmol·L<sup>−1</sup>·h<sup>−1</sup>'])),
        nombre('c. (suite) À t = 15 h :', 'v(15) =', E17.v15, 'mmol·L<sup>−1</sup>·h<sup>−1</sup>', demo(['v = − (37 − 62) / (20 − 10)', '= 2,5 mmol·L<sup>−1</sup>·h<sup>−1</sup>']) + '<p>La vitesse diminue : facteur cinétique mis en évidence, la concentration du réactif.</p>'),
        lecture('d. Déterminer le temps de demi-réaction.', `${T12} ≈`, 14, 'h', 2, demo(['> [RBr] = 104 / 2 = 52 mmol·L<sup>−1</sup>', `${T12} ≈ 14 h`])),
        choix('Partie 2. a. Ordre 1 : v<sub>D(RBr)</sub> = k [RBr]. Quelle équation différentielle, et quelle solution ?', [['a', `${CCH.dd('[RBr]')} = −k [RBr], solution [RBr]<sub>0</sub> e<sup>−kt</sup>`], ['b', `${CCH.dd('[RBr]')} = k [RBr], solution [RBr]<sub>0</sub> e<sup>kt</sup>`], ['c', `${CCH.dd('[RBr]')} = −k, solution [RBr]<sub>0</sub> − kt`]], 'a',
          demo([`v<sub>D</sub> = −${CCH.dd('[RBr]')} = k [RBr]`, '> [RBr]<sub>0</sub> e<sup>−kt</sup> a pour dérivée −k [RBr]<sub>0</sub> e<sup>−kt</sup> = −k [RBr] ✓']), { indices: { b: 'La concentration de RBr diminue : la dérivée est négative.', c: 'Ce serait une vitesse constante. À l\'ordre 1, elle est proportionnelle à [RBr].' } }),
        nombre(`b. Le tracé de ln([RBr]) en fonction de t est une droite. Calculer k à partir des points A et B.${fig17b()}`, 'k ≈', E17.k, 'h<sup>−1</sup>', demo(['> coefficient directeur de la droite :', 'a = (−4,0 − (−3,0)) / (29 − 13)', '≈ −0,062 h<sup>−1</sup>', '> k est l\'opposé de a :', 'k ≈ 0,062 h<sup>−1</sup>', '> soit 0,062 / 3 600 ≈ 1,7 × 10<sup>−5</sup> s<sup>−1</sup>']), { rel: .1 }),
      ] },
    /* ---------- 18 ---------- */
    { id: '18', groupe: 'vitesse', titre: 'Équation différentielle (N<sub>2</sub>O<sub>5</sub>)', desc: 'Ordre 1, ln, k et t<sub>1/2</sub> = ln 2 / k',
      contexte: `<p>Décomposition en phase gazeuse : N<sub>2</sub>O<sub>5</sub> → 2 NO<sub>2</sub> + ½ O<sub>2</sub>.</p>
        <div class="cch-defile"><table class="cch-tableau-v"><tr><th>t (min)</th>${E18.t.map(t => `<td>${t}</td>`).join('')}</tr><tr><th>[N<sub>2</sub>O<sub>5</sub>] (mmol·L<sup>−1</sup>)</th>${E18.c.map(c => `<td>${fmt(c)}</td>`).join('')}</tr></table></div>${fig18()}`,
      parties: [
        lecture(`1. En déduire ${T12}.`, `${T12} ≈`, 11.8, 'min', 1.2, demo(['> [N<sub>2</sub>O<sub>5</sub>] = 41,2 / 2 = 20,6 mmol·L<sup>−1</sup>', `${T12} ≈ 11,8 min`])),
        choix('2. a. Équation différentielle du premier ordre vérifiée par [N<sub>2</sub>O<sub>5</sub>] :', [['a', `${CCH.dd('[N<sub>2</sub>O<sub>5</sub>]')} + k [N<sub>2</sub>O<sub>5</sub>] = 0`], ['b', `${CCH.dd('[N<sub>2</sub>O<sub>5</sub>]')} − k [N<sub>2</sub>O<sub>5</sub>] = 0`], ['c', `${CCH.dd('[N<sub>2</sub>O<sub>5</sub>]')} = k`]], 'a', demo([`v<sub>D</sub> = −${CCH.dd('[N<sub>2</sub>O<sub>5</sub>]')} = k [N<sub>2</sub>O<sub>5</sub>]`, `${CCH.dd('[N<sub>2</sub>O<sub>5</sub>]')} + k [N<sub>2</sub>O<sub>5</sub>] = 0`]), { indices: { b: 'La concentration diminue : sa dérivée est négative, égale à −k [N<sub>2</sub>O<sub>5</sub>].', c: 'À l\'ordre 1, la vitesse dépend de la concentration : elle n\'est pas constante.' } }),
        nombre('2. b. La solution est [N<sub>2</sub>O<sub>5</sub>](t) = A e<sup>−kt</sup>. Déterminer A.', 'A =', 41.2, 'mmol·L<sup>−1</sup>', demo(['> à t = 0 : [N<sub>2</sub>O<sub>5</sub>](0) = A e<sup>0</sup> = A', 'A = [N<sub>2</sub>O<sub>5</sub>]<sub>0</sub> = 41,2 mmol·L<sup>−1</sup>']), { calc: false }),
        nombre(`2. c. ln([N<sub>2</sub>O<sub>5</sub>] / [N<sub>2</sub>O<sub>5</sub>]<sub>0</sub>) en fonction de t est une droite passant par l'origine et par M. Déterminer k (en min<sup>−1</sup>).${fig18b()}`, 'k ≈', E18.k, 'min<sup>−1</sup>',
          demo([`> M : t = 40 min ; ln(…) ≈ ${fmt(+(E18.pente * 40).toFixed(2))}`, '> coefficient directeur de la droite :', `a = ${fr(fmt(+(E18.pente * 40).toFixed(2)), '40')}`, `≈ ${fmt(+E18.pente.toFixed(4))} min<sup>−1</sup>`, '> k est l\'opposé de a :', `k ≈ ${fmt(+E18.k.toFixed(4))} min<sup>−1</sup>`, `> en s<sup>−1</sup> : k ≈ ${sci(E18.ks, 3)} s<sup>−1</sup>.`]), { rel: .06 }),
        nombre(`2. d. Calculer ${T12} = ln 2 / k.`, `${T12} =`, E18.t12, 'min', demo([`${T12} = ln 2 / k`, `= ln 2 / ${fmt(+E18.k.toFixed(4))}`, `≈ ${fmt(+E18.t12.toFixed(1))} min`]) + `<p>Écart avec la lecture graphique (11,8 min) : environ 4 %.</p>`, { rel: .06 }),
      ] },
    /* ---------- 19 ---------- */
    { id: '19', groupe: 'facteurs', titre: 'Décomposition de l\'eau oxygénée', desc: 'Équation, quantité et volume de dioxygène',
      contexte: '<p>L\'eau oxygénée H<sub>2</sub>O<sub>2</sub> se décompose spontanément et lentement en donnant du dioxygène et de l\'eau. Un flacon contient V = 100 mL d\'eau oxygénée de concentration c = 1,0 mol·L<sup>−1</sup>. Volume molaire des gaz : V<sub>m</sub> = 24 L·mol<sup>−1</sup>.</p>',
      parties: [
        choix('1. Équation de la réaction :', [['a', '2 H<sub>2</sub>O<sub>2</sub> → O<sub>2</sub> + 2 H<sub>2</sub>O'], ['b', 'H<sub>2</sub>O<sub>2</sub> → O<sub>2</sub> + H<sub>2</sub>O'], ['c', 'H<sub>2</sub>O<sub>2</sub> → O<sub>2</sub> + H<sub>2</sub>']], 'a', '<p>Conservation de O : 4 = 2 + 2 ; de H : 4 = 4.</p>', { indices: { b: 'Compte les atomes d\'oxygène : 2 à gauche, 3 à droite.', c: 'La décomposition donne de l\'eau et du dioxygène, pas du dihydrogène.' } }),
        nombre('2. Quantité de dioxygène formé quand la décomposition est terminée :', 'n(O<sub>2</sub>) =', E19.nO2, 'mol', demo(['n(H<sub>2</sub>O<sub>2</sub>) = c V = 1,0 × 0,100 = 0,10 mol', 'x<sub>max</sub> = 0,10 / 2 = 0,050 mol', 'n(O<sub>2</sub>) = x<sub>max</sub> = 0,050 mol'])),
        nombre('3. Volume de dioxygène formé, en L :', 'V(O<sub>2</sub>) =', E19.V, 'L', demo(['V = n V<sub>m</sub>', '= 0,050 × 24', '= 1,2 L']) + '<p>Soit 1,2 × 10<sup>−3</sup> m³.</p>'),
      ] },
    /* ---------- 20 ---------- */
    { id: '20', groupe: 'meca', titre: 'Mécanisme : butanoate d\'éthyle', desc: 'Catalyseur, intermédiaires, équation',
      contexte: `<p>Le butanoate d'éthyle est synthétisé selon le mécanisme :</p>${eqs([sx('C4H8O2') + ' + H<sup>+</sup> ⇄ ' + sx('C4H9O2') + '<sup>+</sup>', sx('C2H6O') + ' + ' + sx('C4H9O2') + '<sup>+</sup> ⇄ ' + sx('C6H15O3') + '<sup>+</sup>', sx('C6H15O3') + '<sup>+</sup> ⇄ ' + sx('C6H13O2') + '<sup>+</sup> + ' + sx('H2O'), sx('C6H13O2') + '<sup>+</sup> ⇄ ' + sx('C6H12O2') + ' + H<sup>+</sup>'])}`,
      parties: [
        choix('Quel est le catalyseur ?', [['a', 'H<sup>+</sup>'], ['b', sx('H2O')], ['c', sx('C4H9O2') + '<sup>+</sup>']], 'a', '<p>H<sup>+</sup> est consommé à la première étape et régénéré à la dernière.</p>', { indices: { b: 'L\'eau est formée et ne sert plus ensuite : c\'est un produit.', c: 'Il est formé puis consommé : c\'est un intermédiaire réactionnel.' } }),
        choix('Quels sont les intermédiaires réactionnels ?', [['a', `${sx('C4H9O2')}<sup>+</sup>, ${sx('C6H15O3')}<sup>+</sup> et ${sx('C6H13O2')}<sup>+</sup>`], ['b', 'H<sup>+</sup> et H<sub>2</sub>O'], ['c', `${sx('C4H8O2')} et ${sx('C2H6O')}`]], 'a', '<p>Ils sont formés puis consommés.</p>', { indices: { b: 'H<sup>+</sup> est le catalyseur, H<sub>2</sub>O un produit.', c: 'Ce sont les réactifs : ils sont introduits au départ.' } }),
        choix('Équation de la réaction :', [['a', sx('C4H8O2 + C2H6O → C6H12O2 + H2O')], ['b', sx('C4H8O2 + C2H6O') + ' + H<sup>+</sup> → ' + sx('C6H12O2 + H2O')], ['c', sx('C4H8O2 + C2H6O → C6H12O2')]], 'a', '<p>Somme des étapes après simplification : acide butanoïque + éthanol → butanoate d\'éthyle (C<sub>6</sub>H<sub>12</sub>O<sub>2</sub>) + eau.</p>', { indices: { b: 'H<sup>+</sup> est régénéré : il se simplifie dans la somme des étapes.', c: 'Compte les atomes : il manque la molécule d\'eau à droite.' } }),
      ] },
    /* ---------- 21 ---------- */
    { id: '21', groupe: 'meca', titre: 'Mécanisme : monoxyde d\'azote et dihydrogène', desc: 'Intermédiaires, équation',
      contexte: `<p>Mécanisme proposé :</p>${eqs([sx('2 NO ⇄ N2O2'), sx('N2O2 + H2 ⇄ N2 + H2O2'), sx('H2O2 + H2 ⇄ 2 H2O')])}`,
      parties: [
        choix('Équation de la réaction :', [['a', sx('2 NO + 2 H2 → N2 + 2 H2O')], ['b', sx('2 NO + H2 → N2 + H2O2')], ['c', sx('2 NO + 2 H2 + N2O2 → N2 + 2 H2O')]], 'a', demo(['somme : ' + sx('2 NO + N2O2 + H2 + H2O2 + H2 → N2O2 + N2 + H2O2 + 2 H2O'), 'après simplification : ' + sx('2 NO + 2 H2 → N2 + 2 H2O')]), { indices: { b: 'H<sub>2</sub>O<sub>2</sub> est formé puis consommé : il se simplifie.', c: 'N<sub>2</sub>O<sub>2</sub> est formé puis consommé : il se simplifie.' } }),
        choix('Intermédiaires réactionnels :', [['a', sx('N2O2 et H2O2')], ['b', sx('NO et H2')], ['c', sx('N2 et H2O')]], 'a', '<p>Formés puis consommés.</p>', { indices: { b: 'Ce sont les réactifs : ils sont introduits au départ.', c: 'Ce sont les produits : ils ne sont pas consommés ensuite.' } }),
      ] },
    /* ---------- 22 ---------- */
    { id: '22', groupe: 'meca', titre: 'Mécanisme : ouverture d\'un époxyde', desc: 'Espèce manquante, flèches courbes, catalyseur',
      contexte: `<p>Mécanisme en deux actes : l'oxyde d'éthylène (époxyde) réagit avec l'ion hydroxyde HO<sup>−</sup> ; l'espèce formée réagit avec l'eau pour donner l'éthane-1,2-diol HO–CH<sub>2</sub>–CH<sub>2</sub>–OH et HO<sup>−</sup>.</p>${CCH.dessinActe('ex22a', { fleches: true })}`,
      parties: [
        choix('a. Quelle espèce manque (formée au premier acte) ?', [['a', 'l\'ion <sup>−</sup>O–CH<sub>2</sub>–CH<sub>2</sub>–OH'], ['b', 'HO–CH<sub>2</sub>–CH<sub>2</sub>–OH'], ['c', 'H<sub>2</sub>O']], 'a', '<p>Le premier acte forme l\'ion alcoolate <sup>−</sup>O–CH<sub>2</sub>–CH<sub>2</sub>–OH, consommé au second.</p>', { indices: { b: 'C\'est le produit final. Au premier acte, HO<sup>−</sup> apporte sa charge − : l\'espèce formée est un ion.', c: 'L\'eau intervient au second acte. Au premier, HO<sup>−</sup> se lie à l\'époxyde.' } }),
        meca('a. (suite) Dessine les flèches courbes du second acte.', 'ex22b'),
        choix('b. Équation de la réaction :', [['a', 'époxyde + H<sub>2</sub>O → éthane-1,2-diol'], ['b', 'époxyde + HO<sup>−</sup> → éthane-1,2-diol'], ['c', 'époxyde + H<sub>2</sub>O + HO<sup>−</sup> → éthane-1,2-diol + HO<sup>−</sup>']], 'a', '<p>Somme des deux actes : HO<sup>−</sup> et l\'alcoolate se simplifient.</p>', { indices: { b: 'HO<sup>−</sup> est régénéré : ce n\'est pas lui le réactif, c\'est l\'eau.', c: 'HO<sup>−</sup> est des deux côtés : il se simplifie.' } }),
        choix('c. Rôle de l\'ion hydroxyde :', [['a', 'catalyseur'], ['b', 'intermédiaire réactionnel'], ['c', 'réactif']], 'a', '<p>HO<sup>−</sup> est consommé au premier acte et régénéré au second : catalyseur.</p>', { indices: { b: 'Un intermédiaire est formé, puis consommé. HO<sup>−</sup> est d\'abord consommé, puis régénéré.', c: 'Un réactif est consommé et ne se reforme pas. HO<sup>−</sup> est régénéré.' } }),
      ] },
    /* ---------- 23 ---------- */
    { id: '23', groupe: 'meca', titre: 'Mécanisme : eau oxygénée et ions fer', desc: 'Deux étapes, catalyseur Fe<sup>3+</sup>',
      contexte: '<p>Le peroxyde d\'hydrogène H<sub>2</sub>O<sub>2</sub> se décompose très rapidement en présence d\'ions fer(III) Fe<sup>3+</sup>. Le mécanisme, en deux étapes, fait apparaître un intermédiaire : l\'ion fer(II). Couples : H<sub>2</sub>O<sub>2</sub> / H<sub>2</sub>O ; O<sub>2</sub> / H<sub>2</sub>O<sub>2</sub> ; Fe<sup>3+</sup> / Fe<sup>2+</sup>.</p>',
      parties: [
        choix('1. Première étape (H<sub>2</sub>O<sub>2</sub> réagit avec Fe<sup>3+</sup>) :', [['a', 'H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>3+</sup> → O<sub>2</sub> + 2 H<sup>+</sup> + 2 Fe<sup>2+</sup>'], ['b', 'H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>3+</sup> + 2 H<sup>+</sup> → 2 H<sub>2</sub>O + 2 Fe<sup>2+</sup>'], ['c', 'H<sub>2</sub>O<sub>2</sub> + Fe<sup>3+</sup> → O<sub>2</sub> + Fe<sup>2+</sup>']], 'a', '<p>H<sub>2</sub>O<sub>2</sub> est oxydé en O<sub>2</sub> (H<sub>2</sub>O<sub>2</sub> = O<sub>2</sub> + 2 H<sup>+</sup> + 2 e<sup>−</sup>), Fe<sup>3+</sup> réduit en Fe<sup>2+</sup>.</p>', { indices: { b: 'Ici, Fe<sup>3+</sup> gagne des électrons : c\'est H<sub>2</sub>O<sub>2</sub> qui doit en céder, et former O<sub>2</sub>.', c: 'Compte les charges et les atomes H : l\'équation n\'est pas ajustée.' } }),
        choix('1. (suite) Seconde étape :', [['a', 'H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>2+</sup> + 2 H<sup>+</sup> → 2 H<sub>2</sub>O + 2 Fe<sup>3+</sup>'], ['b', 'H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>2+</sup> → O<sub>2</sub> + 2 Fe<sup>3+</sup>'], ['c', 'O<sub>2</sub> + 2 Fe<sup>2+</sup> → H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>3+</sup>']], 'a', '<p>H<sub>2</sub>O<sub>2</sub> est réduit en H<sub>2</sub>O, Fe<sup>2+</sup> oxydé en Fe<sup>3+</sup> : le catalyseur est régénéré.</p>', { indices: { b: 'Fe<sup>2+</sup> cède des électrons : H<sub>2</sub>O<sub>2</sub> doit en gagner, et former de l\'eau.', c: 'Le dioxygène est un produit : il n\'est pas consommé.' } }),
        choix('2. À quelle condition ce mécanisme rend-il la réaction plus rapide ?', [['a', 'chaque étape est plus rapide que la réaction sans catalyseur'], ['b', 'Fe<sup>3+</sup> est en large excès'], ['c', 'la température est élevée']], 'a', '<p>Le catalyseur remplace la réaction lente par des étapes plus rapides.</p>', { indices: { b: 'Fe<sup>3+</sup> est régénéré : il en faut très peu.', c: 'Chauffer accélère aussi la réaction sans catalyseur. Compare les vitesses des étapes.' } }),
        choix('3. Équation de la réaction :', [['a', '2 H<sub>2</sub>O<sub>2</sub> → O<sub>2</sub> + 2 H<sub>2</sub>O'], ['b', 'H<sub>2</sub>O<sub>2</sub> → O<sub>2</sub> + H<sub>2</sub>O'], ['c', '2 H<sub>2</sub>O<sub>2</sub> + 2 Fe<sup>3+</sup> → O<sub>2</sub> + 2 H<sub>2</sub>O + 2 Fe<sup>3+</sup>']], 'a', '<p>Somme des deux étapes : Fe<sup>3+</sup>, Fe<sup>2+</sup> et H<sup>+</sup> se simplifient.</p>', { indices: { b: 'Compte les atomes d\'oxygène : 2 à gauche, 3 à droite.', c: 'Fe<sup>3+</sup> est des deux côtés : il se simplifie.' } }),
      ] },
    /* ---------- 24 ---------- */
    { id: '24', groupe: 'meca', titre: 'Mécanisme : hémiacétal', desc: 'Compléter, protonation de l\'éthanal, rôle de H<sup>+</sup>',
      contexte: `<p>L'éthanal (A) réagit avec le méthanol (M) pour former un hémiacétal P, en présence d'acide. Mécanisme à compléter, avec H<sup>+</sup>, AH<sup>+</sup> et M :</p>${eqs(['A + ▢ ⇄ AH<sup>+</sup>', 'AH<sup>+</sup> + ▢ ⇄ AMH<sup>+</sup>', 'AMH<sup>+</sup> ⇄ P + ▢'])}`,
      parties: [
        grille('a. Compléter les cases vides.', [{ id: '1', label: '1<sup>re</sup> étape', bonne: 'h' }, { id: '2', label: '2<sup>e</sup> étape', bonne: 'm' }, { id: '3', label: '3<sup>e</sup> étape', bonne: 'h' }],
          [['h', 'H<sup>+</sup>'], ['ah', 'AH<sup>+</sup>'], ['m', 'M']], '<p>A + H<sup>+</sup> ⇄ AH<sup>+</sup> ; AH<sup>+</sup> + M ⇄ AMH<sup>+</sup> ; AMH<sup>+</sup> ⇄ P + H<sup>+</sup>.</p>'),
        meca('b. Espèce formée au premier acte : dessine la flèche et place les charges des produits.', 'ex24', { charges: 'placer' }),
        choix('c. Rôle de l\'ion H<sup>+</sup> :', [['a', 'catalyseur'], ['b', 'intermédiaire'], ['c', 'produit']], 'a', '<p>Consommé à la première étape, régénéré à la dernière : catalyseur.</p>', { indices: { b: 'H<sup>+</sup> est consommé puis régénéré : c\'est un catalyseur. Un intermédiaire est formé puis consommé.', c: 'H<sup>+</sup> est présent dès le début, et consommé à la première étape.' } }),
      ] },
    /* ---------- 25 ---------- */
    { id: '25', groupe: 'meca', titre: 'Mécanisme : ion phosphonium', desc: 'Concentrations, catalyseur I<sup>−</sup>, flèches courbes',
      contexte: `<p>Formation d'un ion phosphonium (Ph : groupe phényle C<sub>6</sub>H<sub>5</sub>), en un seul acte : Ph–CH<sub>2</sub>–Br + P(Ph)<sub>3</sub> → Ph–CH<sub>2</sub>–P(Ph)<sub>3</sub><sup>+</sup> + Br<sup>−</sup>.</p>
        <p>La réaction est beaucoup plus rapide avec l'espèce iodée Ph–CH<sub>2</sub>–I, plus chère. Méthode économique : ajouter un peu d'iodure de lithium (Li<sup>+</sup>, I<sup>−</sup>). Le mécanisme est alors :</p>${eqs(['Ph–CH<sub>2</sub>–Br + I<sup>−</sup> ⇄ Ph–CH<sub>2</sub>–I + Br<sup>−</sup>', 'Ph–CH<sub>2</sub>–I + P(Ph)<sub>3</sub> ⇄ Ph–CH<sub>2</sub>–P<sup>+</sup>(Ph)<sub>3</sub> + I<sup>−</sup>'])}`,
      parties: [
        choix('a. Sans iodure : concentrations des réactifs faibles ou élevées ?', [['a', 'élevées : plus de chocs efficaces, réaction plus rapide'], ['b', 'faibles : moins de chocs, réaction plus rapide']], 'a', '<p>La concentration des réactifs est un facteur cinétique : plus elle est grande, plus la fréquence des chocs efficaces est grande.</p>', { indices: { b: 'Moins de chocs, c\'est une réaction plus lente.' } }),
        choix('b. Rôle de l\'ion iodure :', [['a', 'catalyseur'], ['b', 'intermédiaire'], ['c', 'réactif']], 'a', '<p>I<sup>−</sup> est consommé à la première étape et régénéré à la seconde.</p>', { indices: { b: 'I<sup>−</sup> est consommé puis régénéré : c\'est un catalyseur. Un intermédiaire est formé puis consommé.', c: 'Un réactif ne se reforme pas. I<sup>−</sup> est régénéré à la seconde étape.' } }),
        meca('c. Dessine les flèches courbes de la première étape.', 'ex25a'),
        meca('c. (suite) Dessine les flèches courbes de la seconde étape.', 'ex25b'),
      ] },
    /* ---------- 26 ---------- */
    { id: '26', groupe: 'meca', titre: 'Mécanisme : diméthyléther', desc: 'Flèches, liaisons formées et rompues, catalyseur',
      contexte: `<p>Le diméthyléther est synthétisé par chauffage du méthanol en présence d'acide sulfurique. Électronégativités : χ(H) = 2,2 ; χ(C) = 2,6 ; χ(O) = 3,4.</p>${eqs(['(a) CH<sub>3</sub>–O–H + H<sup>+</sup> → CH<sub>3</sub>–OH<sub>2</sub><sup>+</sup>', '(b) CH<sub>3</sub>–OH<sub>2</sub><sup>+</sup> + CH<sub>3</sub>–OH → CH<sub>3</sub>–O<sup>+</sup>(H)–CH<sub>3</sub> + H<sub>2</sub>O', '(c) CH<sub>3</sub>–O<sup>+</sup>(H)–CH<sub>3</sub> → …'])}`,
      parties: [
        meca('1. a. Dessine la flèche courbe de l\'étape (a).', 'alcool'),
        meca('1. a. (suite) Dessine les flèches courbes de l\'étape (b).', 'ex26b'),
        grille('1. b. Liaisons de l\'étape (b) :', [{ id: 'co', label: 'liaison C–O entre CH<sub>3</sub> et le second méthanol', bonne: 'f' }, { id: 'co2', label: 'liaison C–O entre CH<sub>3</sub> et OH<sub>2</sub><sup>+</sup>', bonne: 'r' }],
          [['f', 'formée'], ['r', 'rompue']], '<p>Le doublet non liant de O du méthanol forme la liaison C–O ; la liaison C–O de CH<sub>3</sub>–OH<sub>2</sub><sup>+</sup> se rompt, son doublet reste sur O (H<sub>2</sub>O).</p>'),
        choix('2. Produits formés en (c) :', [['a', 'CH<sub>3</sub>–O–CH<sub>3</sub> + H<sup>+</sup>'], ['b', 'CH<sub>3</sub>–OH + CH<sub>3</sub><sup>+</sup>'], ['c', 'CH<sub>3</sub>–O–CH<sub>3</sub> + H<sub>2</sub>O']], 'a', '<p>La liaison O–H se rompt, son doublet reste sur O : diméthyléther et H<sup>+</sup>.</p>', { indices: { b: 'La liaison qui se rompt est O–H, pas C–O.', c: 'Compte les atomes H et la charge + : c\'est H<sup>+</sup> qui part.' } }),
        choix('3. Pourquoi dit-on que les ions hydrogène catalysent la réaction ?', [['a', 'H<sup>+</sup> est consommé en (a) et régénéré en (c)'], ['b', 'H<sup>+</sup> est formé puis consommé'], ['c', 'H<sup>+</sup> est un produit']], 'a', '<p>Consommé puis régénéré, il n\'apparaît pas dans l\'équation.</p>', { indices: { b: 'Formé puis consommé, c\'est un intermédiaire. Ici, H<sup>+</sup> est d\'abord consommé.', c: 'Il est présent dès le début : il ne fait que se reformer en (c).' } }),
        choix('4. Équation de la réaction :', [['a', '2 CH<sub>3</sub>OH → CH<sub>3</sub>OCH<sub>3</sub> + H<sub>2</sub>O'], ['b', 'CH<sub>3</sub>OH + H<sup>+</sup> → CH<sub>3</sub>OCH<sub>3</sub> + H<sub>2</sub>O'], ['c', '2 CH<sub>3</sub>OH → CH<sub>3</sub>OCH<sub>3</sub> + H<sub>2</sub>']], 'a', '<p>Somme des trois étapes après simplification.</p>', { indices: { b: 'H<sup>+</sup> est régénéré : il se simplifie.', c: 'Compte les atomes d\'oxygène : 2 à gauche, 1 à droite.' } }),
        choix('5. Rôle d\'une élévation de la température :', [['a', 'plus de chocs, et une plus grande proportion de chocs efficaces'], ['b', 'déplacer l\'équilibre'], ['c', 'aucun']], 'a', '<p>La température augmente la fréquence des chocs et la proportion de chocs efficaces : la réaction est plus rapide.</p>', { indices: { b: 'La question porte sur la vitesse, pas sur l\'état final.', c: 'La température est un facteur cinétique : les entités vont plus vite.' } }),
      ] },
    /* ---------- 27 ---------- */
    { id: '27', groupe: 'meca', titre: 'Mécanisme : arôme de banane', desc: 'Charges des intermédiaires, flèches et sites',
      contexte: '<p>La synthèse de l\'arôme de banane est une estérification (acide éthanoïque et 3-méthylbutan-1-ol, R = C<sub>5</sub>H<sub>11</sub>), en présence d\'un catalyseur donneur d\'ions H<sup>+</sup> qui intervient dès la première étape. Trois étapes du mécanisme sont données : 1. protonation (A) ; 2. le carbocation B réagit avec l\'alcool (C) ; 3. l\'ester protoné D perd H<sup>+</sup> (E).</p>',
      parties: [
        choix('a. Pourquoi l\'oxygène porte-t-il une charge + dans A ?', [['a', 'il a 5 électrons « à lui » au lieu de 6'], ['b', 'il a 7 électrons « à lui » au lieu de 6'], ['c', 'il a gagné un proton, donc un électron']], 'a', demo(['O a 6 électrons de valence.', 'Dans A : 1 doublet non liant (2) + 3 liaisons (1 chacune) = 5 électrons « à lui ».', '6 − 5 = 1 : charge +.']), { indices: { b: 'Un électron de plus donnerait une charge −.', c: 'Un proton porte une charge +. Il n\'apporte pas d\'électron.' } }),
        choix('a. (suite) Et le carbone de B ?', [['a', 'il a 3 électrons « à lui » au lieu de 4'], ['b', 'il a 5 électrons « à lui » au lieu de 4']], 'a', demo(['C a 4 électrons de valence.', 'Dans B : 3 liaisons, 3 électrons « à lui ».', '4 − 3 = 1 : charge +.']), { indices: { b: 'Un électron de plus donnerait une charge −.' } }),
        meca('b. Étape 1 : dessine la flèche et indique les sites donneur et accepteur.', 'ex27a', { sites: true }),
        meca('b. Étape 2 : dessine la flèche et indique les sites.', 'ex27b', { sites: true }),
        meca('b. Étape 3 : dessine la flèche et indique les sites.', 'ex27c', { sites: true }),
      ] },
    /* ---------- 28 ---------- */
    { id: '28', groupe: 'meca', titre: 'Mécanisme SN1', desc: 'Liaisons, polarité, carbocation, deux étapes',
      contexte: '<p>Réaction modélisée par un mécanisme nommé S<sub>N</sub>1 : (CH<sub>3</sub>)<sub>3</sub>C–Cl + HO<sup>−</sup> ⇄ (CH<sub>3</sub>)<sub>3</sub>C–OH + Cl<sup>−</sup> (2-chloro-2-méthylpropane). Le chlore est plus électronégatif que le carbone.</p>',
      parties: [
        grille('a. Liaisons rompues et formées :', [{ id: 'ccl', label: 'C–Cl', bonne: 'r' }, { id: 'co', label: 'C–O', bonne: 'f' }], [['r', 'rompue'], ['f', 'formée']], '<p>La liaison C–Cl est rompue, la liaison C–O est formée.</p>'),
        choix('b. Polarité de la liaison C–Cl :', [['a', 'C<sup>δ+</sup>–Cl<sup>δ−</sup>'], ['b', 'C<sup>δ−</sup>–Cl<sup>δ+</sup>'], ['c', 'non polarisée']], 'a', '<p>Cl, plus électronégatif, porte δ−.</p>', { indices: { b: 'Le chlore est plus électronégatif que le carbone : il porte la charge partielle −.', c: 'C et Cl n\'ont pas la même électronégativité : la liaison est polarisée.' } }),
        meca('c. Formation de l\'ion carbénium (CH<sub>3</sub>)<sub>3</sub>C<sup>+</sup> : dessine la flèche de la rupture de C–Cl.', 'sn1a'),
        meca('d. Deuxième étape : dessine la flèche.', 'sn1b'),
        choix('e. « S » signifie substitution. Pourquoi ?', [['a', 'Cl est remplacé par OH'], ['b', 'une liaison double se forme'], ['c', 'la molécule se coupe en deux']], 'a', '<p>Le groupe OH prend la place de Cl sur le carbone.</p>', { indices: { b: 'Ce serait une élimination.', c: 'Un groupe part, mais un autre prend sa place.' } }),
        choix('f. « 1 » signifie monomoléculaire : quel acte ne fait intervenir qu\'un seul réactif ?', [['a', 'l\'étape 1 (rupture de C–Cl)'], ['b', 'l\'étape 2']], 'a', '<p>L\'étape 1, la plus difficile, ne fait intervenir que (CH<sub>3</sub>)<sub>3</sub>C–Cl.</p>', { indices: { b: 'L\'étape 2 fait intervenir deux réactifs : le carbocation et HO<sup>−</sup>.' } }),
        choix('g. « N » signifie nucléophile. Quelle espèce l\'est ?', [['a', 'HO<sup>−</sup>, attiré par le carbone chargé +'], ['b', '(CH<sub>3</sub>)<sub>3</sub>C<sup>+</sup>'], ['c', 'Cl<sup>−</sup>']], 'a', '<p>Un nucléophile est riche en électrons et attiré par les espèces chargées positivement : HO<sup>−</sup>.</p>', { indices: { b: 'Il porte une charge + : c\'est l\'accepteur de doublet, l\'électrophile.', c: 'Cl<sup>−</sup> est le groupe qui part, pas celui qui vient se lier.' } }),
      ] },
    /* ---------- P : capacité numérique du programme (vitesse volumique, puis relation entre v et la concentration) ---------- */
    { id: 'P', groupe: 'python', titre: 'Vitesse et concentration avec Python', desc: 'Compléter le programme, choisir quoi tracer, lire le graphique',
      contexte: `<p>On étudie la décomposition du pentaoxyde de diazote N<sub>2</sub>O<sub>5</sub>. Ce programme calcule la vitesse volumique de disparition à partir des mesures, puis trace un graphique. Il reste à compléter les lignes 9 et 11.</p>${prog()}
        <p>${py('t[i]')} désigne une date et ${py('c[i]')} la concentration en N<sub>2</sub>O<sub>5</sub> à cette date.</p>`,
      parties: [
        choix(`1. Quelle est la valeur de ${py('c[0]')} ?${prog(3, 5)}`, [['a', '250'], ['b', '0'], ['c', '210']], 'a', '<p>En Python, la première valeur d\'une liste porte le numéro 0 : c\'est la concentration à t = 0.</p>',
          { indices: { b: `0 est le numéro de la valeur, pas la valeur. C'est aussi ${py('t[0]')}.`, c: `C'est ${py('c[1]')} : la numérotation commence à 0.` } }),
        choix(`2. Combien de vitesses cette boucle calcule-t-elle ?${prog(8, 9)}`, [['a', '7'], ['b', '8'], ['c', '1']], 'a', `<p>${py('len(t)')} vaut 8 (8 dates). La boucle est donc répétée 8 − 1 = 7 fois : une vitesse entre deux dates voisines.</p>`,
          { indices: { b: 'Il y a 8 dates, mais une vitesse se calcule entre deux dates voisines.', c: `${py('- 1')} s'applique au nombre de dates : 8 − 1.` } }),
        choix(`3. Ligne 9 : quelle expression calcule la vitesse volumique de disparition entre deux dates voisines ?${prog(8, 9)}`,
          [['a', py('-(c[i+1] - c[i]) / (t[i+1] - t[i])')], ['b', py('(c[i+1] - c[i]) / (t[i+1] - t[i])')], ['c', py('-(t[i+1] - t[i]) / (c[i+1] - c[i])')], ['d', py('c[i] / t[i]')]], 'a',
          '<p>Vitesse volumique de disparition : l\'opposé de la variation de concentration, divisé par la durée.</p>',
          { indices: { b: 'La concentration diminue : tu obtiendrais des vitesses négatives.', c: 'La variation de concentration se place au numérateur, la durée au dénominateur.', d: 'Il faut des variations entre deux dates. Et pour t = 0, le programme diviserait par 0.' } }),
        nombre(`4. Quelle valeur contient ${py('v[3]')} ?${prog(3, 5)}`, 'v[3] =', E15.v[3], MLM, demo(['> i = 3 : entre t = 20 min et t = 30 min', 'v = − (89 − 125) / (30 − 20)', `= 3,6 ${MLM}`]),
          { indice: `Pour i = 3, on utilise ${py('c[3]')}, ${py('c[4]')}, ${py('t[3]')} et ${py('t[4]')}. Compte à partir de 0.` }),
        choix('5. Ligne 11 : on veut d\'abord tracer la concentration en fonction du temps. Que faut-il écrire ?', [['a', py('plt.plot(t, c, "o")')], ['b', py('plt.plot(c, t, "o")')], ['c', py('plt.plot(t, v, "o")')]], 'a', `<p>${py('plt.plot(x, y, "o")')} place d'abord les abscisses, puis les ordonnées. ${py('"o"')} dessine des points.</p>`,
          { indices: { b: 'Les abscisses s\'écrivent en premier : ce serait le temps en fonction de la concentration.', c: `${py('v')} contient les vitesses. De plus, ${py('t')} a 8 valeurs et ${py('v')} en a 7 : le programme s'arrête sur une erreur.` } }),
        choix(`6. On veut maintenant savoir si la vitesse est proportionnelle à la concentration. Que faut-il écrire à la ligne 11 ?${prog(6, 11)}`, [['a', py('plt.plot(cv, v, "o")')], ['b', py('plt.plot(t, c, "o")')], ['c', py('plt.plot(v, t, "o")')]], 'a',
          `<p>On trace la vitesse en fonction de la concentration. ${py('cv')} contient la concentration au début de chaque intervalle : autant de valeurs que ${py('v')}.</p>`,
          { indices: { b: 'Ce graphique ne montre pas la vitesse.', c: 'Il faut la vitesse en ordonnée et la concentration en abscisse : le temps n\'intervient pas.' } }),
        choix(`7. Le graphique obtenu est ci-dessous. On y a ajouté une droite qui passe au plus près des points. Que peut-on conclure ?${figP()}`, [['a', 'la vitesse est proportionnelle à la concentration'], ['b', 'la vitesse ne dépend pas de la concentration'], ['c', 'la vitesse diminue quand la concentration augmente']], 'a',
          '<p>Les points sont proches d\'une droite qui passe par l\'origine : v = k [N<sub>2</sub>O<sub>5</sub>]. La réaction est d\'ordre 1 par rapport à N<sub>2</sub>O<sub>5</sub>.</p>',
          { indices: { b: 'La droite serait horizontale.', c: 'La droite monte : la vitesse augmente avec la concentration.' } }),
        nombre('8. La droite passe par l\'origine et par le point M(200 ; 6,2). Calculer la constante de vitesse k.', 'k =', EP.k, 'min<sup>−1</sup>', demo(['v = k [N<sub>2</sub>O<sub>5</sub>]', 'donc k = v / [N<sub>2</sub>O<sub>5</sub>]', '= 6,2 / 200', '= 0,031 min<sup>−1</sup>'])),
      ] },
  ];

  Object.assign(CCH, { EXERCICES, GROUPES_EX, VALEURS_EX: { E3, E7, E8, E9, E10, E11, E12, E13, E15, E16, E17, E18, E19 } });
})();
