/* ============================================================
   Exercices du module 6 (application « Thermodynamique ») : les exercices 1 à 14
   de la feuille, même ordre, même numérotation ; l'exercice 14 (bac 2021,
   Liban, « Le bac à glaçons ») est guidé partie par partie.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de TH.PARTIES (modules/th.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « établir », « montrer », « représenter », « justifier » deviennent des choix
   entre plusieurs relations, expressions ou explications.

   Schémas redessinés à partir de la feuille (photos des bouteilles et de la
   cloche à vide remplacées par le texte). Valeurs vérifiées par un script.
   Écarts avec la feuille et les corrections :
     ex. 3 : la correction écrit Vm en « mol·m⁻³ » : c'est des m³·mol⁻¹ ;
       elle reprend aussi Vm = 2,2 × 10⁻² m³·mol⁻¹ pour le butane à −10 °C :
       le butane bout à −1 °C, il est liquide à −10 °C sous la pression normale,
       le volume molaire des gaz ne s'applique pas ;
     ex. 7 et 8 : la correction appelle Q_c le transfert reçu de l'air extérieur
       et Q_f celui cédé à l'intérieur (ou à l'eau) : l'air extérieur est la source
       FROIDE ; on écrit Q_f > 0 (reçu de l'air extérieur) et Q_c < 0 (cédé à la
       source chaude) ;
     ex. 8, 2 a : la correction écrit « source chaude : air extérieur ; source
       froide : eau » : c'est l'inverse (l'eau à chauffer est la source chaude).
   ============================================================ */
(function () {
  'use strict';
  const TH = window.TH;
  const { o, fmt, sci, fr, demo, dd, ex, COUL, ENCRE, ENCRE2, ENCRE3, POLICE, f1, fl } = TH;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const grille = (q, lignes, options, correction, opts) => Object.assign({ type: 'grille', q, lignes, options: options.map(x => o(x[0], x[1])), correction }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  // unités et notations qui reviennent
  const JKK = 'J·kg<sup>−1</sup>·K<sup>−1</sup>', MOLM = 'm<sup>3</sup>·mol<sup>−1</sup>', KGM = 'kg·m<sup>−3</sup>', KW = 'K·W<sup>−1</sup>';
  const Qf = 'Q<sub>f</sub>', Qc = 'Q<sub>c</sub>', Tth = 'T<sub>th</sub>';
  const sQf = 'Q<tspan font-size="9" dy="3">f</tspan><tspan dy="-3"></tspan>', sQc = 'Q<tspan font-size="9" dy="3">c</tspan><tspan dy="-3"></tspan>';
  const R = 8.31;

  const GROUPES_EX = [
    { id: 'feuille', titre: 'Exercices de la feuille' },
    { id: 'bac', titre: 'Sujet de bac' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 1 : ballon de volley
  const E1 = { m: 7.5, M: 28.9, V: 4.8e-3, T: 17 + 273, T2: 34 + 273 };
  E1.n = E1.m / E1.M; E1.P = E1.n * R * E1.T / E1.V; E1.P2 = E1.n * R * E1.T2 / E1.V; E1.Td = 2 * E1.T; E1.td = E1.Td - 273;
  // ex. 2 : ballon de baudruche (hélium)
  const E2 = { V: 2.0e-3, T: 25 + 273, P: 1.1e5, Vmax: 3.0e-3, M: 4.0 };
  E2.n = E2.P * E2.V / (R * E2.T); E2.P2 = E2.n * R * E2.T / E2.Vmax; E2.T2 = E2.T * E2.Vmax / E2.V;
  E2.n2 = E2.P * E2.Vmax / (R * E2.T); E2.dn = E2.n2 - E2.n; E2.dm = E2.dn * E2.M;
  // ex. 3 : propane et butane
  const E3 = { m: 1.6e-3, rhoP: 2.0, rhoB: 2.7, P: 1.013e5, T: 20 + 273, T2: -10 + 273 };
  E3.V = E3.m / E3.rhoP; E3.n = E3.P * E3.V / (R * E3.T); E3.Vm = E3.V / E3.n; E3.Vm2 = R * E3.T2 / E3.P;
  E3.VB = E3.m / E3.rhoB; E3.nB = E3.P * E3.VB / (R * E3.T); E3.VmB = E3.VB / E3.nB;
  // ex. 4 : masse volumique de l'air
  const E4 = { M: 28.9e-3 }; E4.rho1 = 1.0e5 * E4.M / (R * 293); E4.rho2 = 0.3e5 * E4.M / (R * 233); E4.k = 28.9 / 4.0;
  // ex. 5 : montgolfière (R = 8,314 dans cet exercice)
  const E5 = { V: 10e-3, P: 1.013e5, T: 293, T2: 363, R: 8.314 };
  E5.M = .8 * 2 * 14.0 + .2 * 2 * 16.0; E5.n = E5.P * E5.V / (E5.R * E5.T); E5.m = E5.n * E5.M;
  E5.n2 = E5.P * E5.V / (E5.R * E5.T2); E5.dn = E5.n - E5.n2; E5.dm = E5.dn * E5.M;
  // ex. 6 : thé au micro-ondes
  const E6 = { m: .250, c: 4180, dT: 80, P: 900 }; E6.dU = E6.m * E6.c * E6.dT; E6.dt = E6.dU / E6.P;
  // ex. 8 : pompe à chaleur de piscine
  const E8 = { m: 10.0e3, c: 4.18e3, dT: 17, We: 2.4e8 }; E8.dU = E8.m * E8.c * E8.dT; E8.eta = E8.dU / E8.We;
  // ex. 9 : mur
  const E9 = { phi: 30, dT: 19 - 10 }; E9.R = E9.dT / E9.phi;
  // ex. 10 : cloison en trois couches
  const E10 = { R1: .039, R2: .125, R3: .013, dT: 20 - 5 }; E10.R = E10.R1 + E10.R2 + E10.R3; E10.phi = E10.dT / E10.R; E10.phiB = E10.dT / E10.R3; E10.k = E10.phiB / E10.phi;
  // ex. 11 : capacité thermique du laiton
  const E11 = { C: 225, m1: .300, c: 4.18e3, t1: 18.0, m2: .100, t2: 92.0, tf: 19.9 };
  E11.dU1 = (E11.C + E11.m1 * E11.c) * (E11.tf - E11.t1); E11.c2 = -E11.dU1 / (E11.m2 * (E11.tf - E11.t2));
  // ex. 12 : isolation du sol d'un grenier
  const E12 = { t1: 5.0, t2: 20, S: 80, R: 7.5e-3, lam: .033 };
  E12.phi = (E12.t2 - E12.t1) / E12.R; E12.Ri = (E12.t2 - E12.t1) / (E12.phi / 10) - E12.R; E12.e = E12.Ri * E12.lam * E12.S;
  // ex. 13 : baie vitrée
  const E13 = { U: 230, R: 25.0, T1: 293, Te: 273, C: 100e3, h: 10, S: 8.0, T2: 289 };
  E13.phi = E13.U * E13.U / E13.R * .1; E13.Rth = (E13.T1 - E13.Te) / E13.phi; E13.tau = E13.C / (E13.h * E13.S);
  E13.dt = -E13.tau * Math.log((E13.T2 - E13.Te) / (E13.T1 - E13.Te));
  // ex. 14 : bac à glaçons (bac 2021, Liban)
  const E14 = { m: .150, c: 4185, Ta: 23.0, P: 40, Tth: -18.0, hS: .92 };
  E14.dU = E14.m * E14.c * (0 - E14.Ta); E14.dt = -E14.dU / E14.P;
  E14.phiA = -E14.hS * (E14.Ta - E14.Tth); E14.phi0 = -E14.hS * (0 - E14.Tth);
  E14.r = E14.hS / (E14.m * E14.c); E14.t = -Math.log((0 - E14.Tth) / (E14.Ta - E14.Tth)) / E14.r;

  /* ============================================================
     FIGURES
     ============================================================ */
  const T = (x, y, s, o2) => { o2 = o2 || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o2.t || 12}" font-weight="${o2.g || 700}" fill="${o2.c || ENCRE}" text-anchor="${o2.a || 'middle'}" font-family="${POLICE}">${s}</text>`; };
  const svgFig = (w, h, s, aria, max) => `<div class="th-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="th-figure" style="max-width:${max || Math.round(w * 1.25)}px" role="img" aria-label="${aria}">${s}</svg></div>`;

  // ex. 5 : bilan des forces sur le ballon
  function figBallon() {
    let s = `<circle cx="90" cy="90" r="46" fill="#f6dfc4" stroke="${ENCRE}" stroke-width="1.6"/><rect x="82" y="134" width="16" height="10" fill="${ENCRE2}"/>`;
    s += `<circle cx="90" cy="90" r="3" fill="${ENCRE}"/>`;
    s += fl(90, 90, 90, 18, COUL.Q, { ep: 2.6, lt: 10 }) + T(100, 26, 'F<tspan font-size="9" dy="3">p</tspan>', { a: 'start', c: COUL.Q });
    s += fl(90, 90, 90, 168, COUL.W, { ep: 2.6, lt: 10 }) + T(100, 166, 'P', { a: 'start', c: COUL.W });
    s += fl(170, 150, 170, 112, ENCRE, { ep: 1.6, lt: 8 }) + T(178, 120, 'k', { a: 'start', t: 12 }) + T(166, 160, 'O', { a: 'end', t: 11 });
    return svgFig(210, 180, s, 'Ballon : poids P vers le bas, poussée Fp vers le haut ; axe vertical orienté vers le haut', 230);
  }
  // ex. 9 : mur, intérieur à gauche, extérieur à droite
  function figMur() {
    let s = `<rect x="110" y="20" width="44" height="100" fill="#dfdbd2" stroke="${ENCRE}" stroke-width="1.6"/>` + T(132, 14, 'mur', { t: 11 });
    s += T(50, 60, 'intérieur', { t: 12 }) + T(50, 78, 'θ<tspan font-size="9" dy="3">i</tspan><tspan dy="-3"> = 19 °C</tspan>', { t: 12, c: COUL.chaud });
    s += T(214, 60, 'extérieur', { t: 12 }) + T(214, 78, 'θ<tspan font-size="9" dy="3">e</tspan><tspan dy="-3"> = 10 °C</tspan>', { t: 12, c: COUL.froid });
    s += fl(70, 136, 194, 136, COUL.Q, { ep: 2.6, lt: 11 }) + T(132, 154, 'Φ = 30 W', { c: COUL.Q });
    return svgFig(264, 162, s, 'Mur : intérieur à 19 °C à gauche, extérieur à 10 °C à droite ; flux Φ de 30 W de l\'intérieur vers l\'extérieur', 330);
  }
  // ex. 11 : calorimètre et morceau de laiton
  function figCalo() {
    let s = `<rect x="40" y="30" width="120" height="110" rx="8" fill="#eceae4" stroke="${ENCRE}" stroke-width="1.6"/><rect x="52" y="60" width="96" height="70" rx="4" fill="#cfe3ea"/>`;
    s += T(100, 22, 'calorimètre + eau (SS1)', { t: 11 }) + T(100, 82, 'eau', { t: 11, c: ENCRE2 }) + T(100, 98, 'θ<tspan font-size="9" dy="3">1</tspan><tspan dy="-3"> = 18,0 °C</tspan>', { t: 11, c: COUL.froid });
    s += `<rect x="236" y="76" width="36" height="28" rx="4" fill="#d8b24a" stroke="${ENCRE}" stroke-width="1.4"/>` + T(254, 66, 'laiton (SS2)', { t: 11 }) + T(254, 124, 'θ<tspan font-size="9" dy="3">2</tspan><tspan dy="-3"> = 92,0 °C</tspan>', { t: 11, c: COUL.chaud });
    s += fl(228, 90, 166, 90, COUL.Q, { ep: 2.6, lt: 10 }) + T(197, 82, 'Q', { c: COUL.Q });
    return svgFig(300, 150, s, 'Le laiton à 92,0 °C cède de l\'énergie au calorimètre et à l\'eau à 18,0 °C', 360);
  }
  // ex. 12 : grenier au-dessus de la maison
  function figGrenier() {
    let s = `<path d="M20 70 L130 16 L240 70 Z" fill="#efe7d6" stroke="${ENCRE}" stroke-width="1.6"/>` + T(130, 56, 'grenier θ<tspan font-size="9" dy="3">1</tspan><tspan dy="-3"> = 5,0 °C</tspan>', { t: 11, c: COUL.froid });
    s += `<rect x="20" y="70" width="220" height="8" fill="#9aa0a8"/><rect x="20" y="78" width="220" height="70" fill="#f6efe6" stroke="${ENCRE}" stroke-width="1.6"/>`;
    s += T(110, 120, 'maison θ<tspan font-size="9" dy="3">2</tspan><tspan dy="-3"> = 20 °C</tspan>', { t: 11, c: COUL.chaud }) + T(248, 77, 'sol du grenier', { a: 'start', t: 10, c: ENCRE2 });
    return svgFig(330, 156, s, 'Maison à 20 °C sous un grenier à 5,0 °C, séparés par le sol du grenier', 380);
  }
  // ex. 13 : pièce, radiateur, baie vitrée
  function figPiece() {
    let s = `<rect x="20" y="20" width="200" height="110" fill="#f6efe6" stroke="${ENCRE}" stroke-width="1.6"/><rect x="214" y="34" width="12" height="80" fill="#cfe3ea" stroke="${ENCRE}" stroke-width="1.2"/>`;
    s += `<rect x="40" y="96" width="44" height="28" rx="3" fill="#e7e6ec" stroke="${ENCRE}" stroke-width="1.2"/>` + T(62, 90, 'radiateur', { t: 10 });
    s += T(130, 60, 'pièce', { t: 12 }) + T(130, 76, 'T<tspan font-size="9" dy="3">1</tspan><tspan dy="-3"> = 293 K</tspan>', { t: 11, c: COUL.chaud });
    s += T(220, 146, 'baie vitrée (8,0 m²)', { t: 10, c: ENCRE2 }) + T(282, 70, 'extérieur', { t: 11 }) + T(282, 86, 'T<tspan font-size="9" dy="3">e</tspan><tspan dy="-3"> = 273 K</tspan>', { t: 11, c: COUL.froid });
    s += fl(196, 104, 252, 104, COUL.Q, { ep: 2.4, lt: 9 }) + T(246, 120, 'Φ', { c: COUL.Q });
    return svgFig(330, 154, s, 'Pièce à 293 K chauffée par un radiateur ; flux Φ à travers la baie vitrée vers l\'extérieur à 273 K', 390);
  }

  // bilans d'énergie de la pompe à chaleur (ex. 7 et 8)
  const bilanPAC = (avecChaud, moteur) => TH.bilan({ systeme: 'fluide', echanges: [
    { nom: sQf, type: 'Q', avec: 'air extérieur', recu: true, signe: '> 0' },
    { nom: sQc, type: 'Q', avec: avecChaud, recu: false, signe: '< 0' },
    { nom: 'W', type: 'W', avec: moteur, recu: true, signe: '> 0', place: 'b' }],
  aria: `Le fluide de la pompe à chaleur reçoit Qf de l'air extérieur et W du ${moteur}, et cède Qc à ${avecChaud === 'eau' ? 'l\'eau' : 'l\'air intérieur'}` });

  /* ============================================================
     LES EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- Exercice 1 ---------- */
    { id: '1', groupe: 'feuille', titre: 'Le ballon de volley', desc: 'n = m / M, PV = nRT, température en kelvins',
      contexte: `<p>Un ballon de volley a un volume de 4,8 L. Il contient 7,5 g d'air à 17 °C, assimilé à un gaz parfait.</p>
        <p>Données : M(air) = 28,9 g·mol<sup>−1</sup> ; R = 8,31 J·K<sup>−1</sup>·mol<sup>−1</sup>.</p>`,
      parties: [
        nombre('1. a. Calcule la quantité de matière d\'air n contenue dans le ballon.', 'n =', E1.n, 'mol',
          demo(['n = m / M', '= 7,5 / 28,9', `= ${fmt(E1.n, 2)} mol`]), { diag: v => (proche(v, E1.M / E1.m, .05) ? 'C\'est m divisée par M, pas l\'inverse.' : '') }),
        choix('1. b. Dans les unités de l\'équation d\'état, la température et le volume valent :',
          [['a', 'T = 290 K et V = 4,8 × 10<sup>−3</sup> m³'], ['b', 'T = 290 K et V = 4,8 × 10<sup>−6</sup> m³'], ['c', 'T = 17 K et V = 4,8 × 10<sup>−3</sup> m³'], ['d', 'T = 17 °C et V = 4,8 L']], 'a',
          demo(['T = 17 + 273 = 290 K', 'V = 4,8 L = 4,8 dm³ = 4,8 × 10<sup>−3</sup> m³']), { indices: { b: '1 L = 10<sup>−3</sup> m<sup>3</sup>. 10<sup>−6</sup> m<sup>3</sup>, c\'est 1 mL.', c: '17, c\'est la température en °C. En kelvins, on ajoute 273.', d: 'L\'équation d\'état demande T en kelvins et V en m<sup>3</sup>.' } }),
        scient('1. c. Calcule la pression P de l\'air dans le ballon.', 'P =', E1.P, 'Pa',
          demo(['P = nRT / V', `= ${fmt(E1.n, 2)} × 8,31 × 290 / (4,8 × 10<sup>−3</sup>)`, `= ${sci(E1.P, 2)} Pa`]),
          { diag: v => (proche(v, E1.n * R * 17 / E1.V, .05) ? 'T en kelvins : 17 + 273 = 290 K.' : proche(v, E1.P / 1e3, .05) ? 'V en m³ : 4,8 L = 4,8 × 10<sup>−3</sup> m³.' : '') }),
        choix('2. Au soleil, la température « double » : elle passe de 17 °C à 34 °C, à volume constant. Pourquoi la pression ne double-t-elle pas ?',
          [['a', 'P est proportionnelle à la température en kelvins : de 290 K à 307 K, T n\'a pas doublé.'],
            ['b', 'Parce que le volume du ballon augmente.'],
            ['c', 'Parce que l\'air n\'est plus un gaz parfait à 34 °C.']], 'a',
          '<p>À n et V constants, P = nRT / V est proportionnelle à T <b>en kelvins</b>. De 290 K à 307 K, la température n\'a augmenté que de 6 % : la pression aussi.</p>', { indices: { b: 'Le volume est constant dans l\'énoncé.', c: 'L\'air reste un gaz parfait. Convertis les deux températures en kelvins.' } }),
        scient('2. b. Calcule la nouvelle pression de l\'air.', 'P\' =', E1.P2, 'Pa',
          demo(['P\' = nRT\' / V', `= ${fmt(E1.n, 2)} × 8,31 × 307 / (4,8 × 10<sup>−3</sup>)`, `= ${sci(E1.P2, 2)} Pa`]),
          { diag: v => (proche(v, 2 * E1.P, .05) ? 'La pression ne double pas : T passe de 290 K à 307 K.' : '') }),
        nombre('2. c. Pour quelle température (en °C) la pression aurait-elle doublé ?', 'θ =', E1.td, '°C',
          demo(['> P est proportionnelle à T (en K) : il faut doubler T.', 'T = 2 × 290 = 580 K', 'θ = 580 − 273 = 307 °C']), { rel: .02, cs: 3,
            diag: v => (proche(v, 34, .05) ? 'Il faut doubler T en kelvins, pas en °C.' : proche(v, E1.Td, .02) ? 'C\'est la température en kelvins : convertis en °C.' : '') }),
      ] },

    /* ---------- Exercice 2 ---------- */
    { id: '2', groupe: 'feuille', titre: 'Le ballon de baudruche', desc: 'Hélium, cloche à vide, ballon qui éclate',
      contexte: `<p>Un ballon de baudruche contient 2,0 L d'hélium, gaz parfait, à 25 °C et sous 1,1 bar. Il éclate si son volume dépasse 3,0 L.</p>
        <p>Données : M(He) = 4,0 g·mol<sup>−1</sup> ; R = 8,31 J·K<sup>−1</sup>·mol<sup>−1</sup> ; 1 bar = 10<sup>5</sup> Pa.</p>`,
      parties: [
        scient('1. Calcule la quantité de matière d\'hélium n dans le ballon.', 'n =', E2.n, 'mol',
          demo([`n = ${fr('PV', 'RT')}`, `= ${fr('1,1 × 10<sup>5</sup> × 2,0 × 10<sup>−3</sup>', '8,31 × 298')}`, `= ${sci(E2.n, 2)} mol`]),
          { diag: v => (proche(v, E2.P * E2.V / (R * 25), .05) ? 'T en kelvins : 25 + 273 = 298 K.' : '') }),
        nombre('2. a. On place le ballon sous une cloche dans laquelle on fait le vide (température constante). Quelle est la pression au moment où il éclate ?', 'P =', E2.P2 / 1e5, 'bar',
          demo(['> n et T constants : P × V reste constant.', 'P = 1,1 × 2,0 / 3,0', `= ${fmt(E2.P2 / 1e5, 2)} bar`]) + '<p>On peut aussi calculer P = nRT / V avec V = 3,0 × 10<sup>−3</sup> m³.</p>',
          { diag: v => (proche(v, 1.1 * 3 / 2, .05) ? 'Le volume augmente : la pression diminue.' : '') }),
        nombre('2. b. À la pression constante de 1,1 bar, on chauffe le ballon. Quelle est sa température au moment où il éclate ?', 'T =', E2.T2, 'K',
          demo(['> n et P constants : V est proportionnel à T (en K).', 'T = 298 × 3,0 / 2,0', `= ${fmt(E2.T2)} K`]), { rel: .01, cs: 3,
            diag: v => (proche(v, 25 * 1.5, .05) ? 'La proportionnalité vaut pour T en kelvins.' : '') }),
        nombre('2. c. Quelle masse d\'hélium faut-il ajouter, à 25 °C et 1,1 bar, pour atteindre ce volume ?', 'm =', E2.dm, 'g',
          demo([`n' = ${fr('PV', 'RT')}`, `= ${fr('1,1 × 10<sup>5</sup> × 3,0 × 10<sup>−3</sup>', '8,31 × 298')}`, `= ${fmt(E2.n2, 3)} mol`, '> n avec un chiffre de plus :', `Δn = ${fmt(E2.n2, 3)} − ${sci(E2.n, 3)}`, `= ${sci(E2.dn, 2)} mol`,
            'm = Δn × M', `= ${sci(E2.dn, 2)} × 4,0`, `= ${fmt(E2.dm, 2)} g`]), { rel: .05,
            diag: v => (proche(v, E2.n2 * E2.M, .05) ? 'C\'est la masse totale : retire l\'hélium déjà présent.' : '') }),
      ] },

    /* ---------- Exercice 3 ---------- */
    { id: '3', groupe: 'feuille', titre: 'Propane et butane', desc: 'Volume, quantité de matière, volume molaire',
      contexte: `<p>Le propane et le butane sont vendus en bouteilles.</p>
        <div class="th-tab-cadre"><table class="th-tab"><tr><th></th><th>propane</th><th>butane</th></tr>
        <tr><th>température d'ébullition (pression normale)</th><td>−42 °C</td><td>−1 °C</td></tr>
        <tr><th>masse volumique du gaz (pression normale)</th><td>2,0 ${KGM}</td><td>2,7 ${KGM}</td></tr></table></div>
        <p>On s'intéresse à 1,6 g de gaz à 20 °C sous la pression normale (1 013 hPa). R = 8,31 J·K<sup>−1</sup>·mol<sup>−1</sup>.</p>`,
      parties: [
        scient('1. a. Calcule le volume V occupé par 1,6 g de propane.', 'V =', E3.V, 'm³',
          demo(['V = m / ρ', '= 1,6 × 10<sup>−3</sup> / 2,0', `= ${sci(E3.V, 1)} m³ (0,80 L)`]), { diag: v => (proche(v, 1.6 / 2, .05) ? 'Convertis m en kg : 1,6 g = 1,6 × 10<sup>−3</sup> kg.' : '') }),
        scient('1. b. Calcule sa quantité de matière n (gaz parfait).', 'n =', E3.n, 'mol',
          demo([`n = ${fr('PV', 'RT')}`, `= ${fr(`1,013 × 10<sup>5</sup> × ${sci(E3.V, 1)}`, '8,31 × 293')}`, `= ${sci(E3.n, 2)} mol`])),
        scient('1. c. Calcule son volume molaire V<sub>m</sub>.', 'V<sub>m</sub> =', E3.Vm, MOLM,
          demo(['V<sub>m</sub> = V / n', `= ${sci(E3.V, 1)} / (${sci(E3.n, 2)})`, `= ${sci(E3.Vm, 2)} ${MOLM} (24 L·mol<sup>−1</sup>)`]) +
          '<p>L\'unité est bien des m³·mol<sup>−1</sup> (un volume par mole).</p>'),
        scient('1. d. Le volume molaire du propane est-il le même à −10 °C ? Calcule-le.', 'V<sub>m</sub> =', E3.Vm2, MOLM,
          demo(['V<sub>m</sub> = V / n = RT / P', '= 8,31 × 263 / (1,013 × 10<sup>5</sup>)', `= ${sci(E3.Vm2, 2)} ${MOLM}`]) + '<p>Il dépend de la température : il est plus faible à −10 °C.</p>'),
        scient('2. a. Butane : calcule le volume V occupé par 1,6 g à 20 °C.', 'V =', E3.VB, 'm³',
          demo(['V = m / ρ', '= 1,6 × 10<sup>−3</sup> / 2,7', `= ${sci(E3.VB, 2)} m³`])),
        scient('2. b. Calcule sa quantité de matière.', 'n =', E3.nB, 'mol',
          demo([`n = ${fr('PV', 'RT')}`, `= ${fr(`1,013 × 10<sup>5</sup> × ${sci(E3.VB, 2)}`, '8,31 × 293')}`, `= ${sci(E3.nB, 2)} mol`])),
        choix('2. c. Comparer le volume molaire du butane à 20 °C à celui du propane.',
          [['a', `Il est le même, ${sci(E3.VmB, 2)} ${MOLM} : le volume molaire d'un gaz parfait ne dépend pas de sa nature.`],
            ['b', 'Il est plus grand, car la masse volumique du butane est plus grande.'], ['c', 'Il est plus petit, car le butane est plus lourd.']], 'a',
          demo(['V<sub>m</sub> = V / n', `= ${sci(E3.VB, 2)} / (${sci(E3.nB, 2)})`, `= ${sci(E3.VmB, 2)} ${MOLM}`]) + '<p>V<sub>m</sub> = RT / P ne dépend que de T et P, pas du gaz.</p>', { indices: { b: 'Le volume molaire RT / P ne dépend que de T et de P.', c: 'La masse des molécules n\'intervient pas : V<sub>m</sub> = RT / P.' } }),
        choix('2. d. Peut-on utiliser ce volume molaire pour le butane à −10 °C, sous la pression normale ?',
          [['a', 'Non : le butane bout à −1 °C ; à −10 °C, il est liquide.'], ['b', `Oui : V<sub>m</sub> = ${sci(E3.Vm2, 2)} ${MOLM}, comme le propane.`]], 'a',
          '<p>Sous la pression normale, le butane est liquide en dessous de −1 °C : ce n\'est plus un gaz, le volume molaire des gaz ne s\'applique pas. C\'est pour cela qu\'on n\'utilise pas de butane l\'hiver dehors.</p>', { indices: { b: 'À −10 °C, le butane est sous sa température d\'ébullition : il est liquide. Ce volume molaire est celui d\'un gaz.' } }),
      ] },

    /* ---------- Exercice 4 ---------- */
    { id: '4', groupe: 'feuille', titre: 'Masse volumique d\'un gaz', desc: 'ρ = PM / (RT), sommet de l\'Everest',
      contexte: `<p>Une masse m d'un gaz parfait de masse molaire M occupe un volume V à la température T et sous la pression P.</p>
        <p>Données : M(air) = 28,9 g·mol<sup>−1</sup> ; M(He) = 4,0 g·mol<sup>−1</sup> ; R = 8,31 J·K<sup>−1</sup>·mol<sup>−1</sup>.</p>`,
      parties: [
        choix('1. a. Exprime la masse volumique ρ du gaz en fonction de M, P et T.',
          [['a', `ρ = ${fr('PM', 'RT')}`], ['b', `ρ = ${fr('RT', 'PM')}`], ['c', `ρ = ${fr('MRT', 'P')}`]], 'a',
          demo(['ρ = m / V = nM / V', 'n = PV / (RT)', 'ρ = PM / (RT)']), { indices: { b: 'C\'est l\'inverse, 1 / ρ. Vérifie : ρ augmente quand P augmente.', c: 'P et T sont inversées : ρ augmente avec P et diminue quand T augmente.' } }),
        grille('1. b. Comment évolue ρ ?', [{ id: 'T', label: 'T augmente (P constante)', bonne: 'b' }, { id: 'P', label: 'P augmente (T constante)', bonne: 'h' }],
          [['h', 'ρ augmente'], ['b', 'ρ diminue']],
          '<p>ρ = PM / (RT) : ρ diminue quand T augmente, ρ augmente quand P augmente.</p>'),
        choix('1. c. Quelle interprétation microscopique est correcte ?',
          [['a', 'Quand T augmente, l\'agitation augmente : les particules occupent plus de place, il y en a moins par unité de volume. Quand P augmente, il y a plus de particules par unité de volume.'],
            ['b', 'Quand T augmente, les particules deviennent plus légères.'],
            ['c', 'Quand P augmente, les particules grossissent.']], 'a',
          '<p>La masse d\'une particule ne change pas : seul le <b>nombre de particules par unité de volume</b> change.</p>', { indices: { b: 'La masse des particules ne change pas. C\'est leur agitation qui augmente.', c: 'Les particules ne changent pas de taille : elles sont plus serrées.' }, colonne: true }),
        nombre('2. a. Calcule la masse volumique de l\'air à 20 °C et 1,0 bar.', 'ρ =', E4.rho1, KGM,
          demo([`ρ = ${fr('PM', 'RT')}`, `= ${fr('1,0 × 10<sup>5</sup> × 28,9 × 10<sup>−3</sup>', '8,31 × 293')}`, `= ${fmt(E4.rho1, 1)} ${KGM}`]),
          { diag: v => (proche(v, E4.rho1 * 1e3, .05) ? 'M en kg·mol<sup>−1</sup> : 28,9 × 10<sup>−3</sup>.' : '') }),
        nombre('2. b. Calcule la masse volumique de l\'air au sommet de l\'Everest (0,3 bar et −40 °C).', 'ρ =', E4.rho2, KGM,
          demo([`ρ = ${fr('0,3 × 10<sup>5</sup> × 28,9 × 10<sup>−3</sup>', '8,31 × 233')}`, `= ${fmt(E4.rho2, 2)} ${KGM}`]) + '<p>Beaucoup plus faible qu\'au niveau de la mer : l\'air est « raréfié ».</p>', { rel: .05 }),
        nombre('3. Dans les mêmes conditions, combien de fois l\'air est-il plus dense que l\'hélium ?', 'ρ(air) / ρ(He) =', E4.k, '',
          demo(['> Mêmes P et T : ρ est proportionnelle à M.', 'ρ(air) / ρ(He) = 28,9 / 4,0', `= ${fmt(E4.k, 1)}`]) + '<p>L\'hélium est bien plus léger que l\'air : un ballon d\'hélium s\'élève.</p>'),
      ] },

    /* ---------- Exercice 5 ---------- */
    { id: '5', groupe: 'feuille', titre: 'La montgolfière', desc: 'Masse d\'air, air chauffé, condition de décollage',
      contexte: `<p>Un petit ballon rigide de volume V = 10 L, ouvert à sa base, contient de l'air à 20 °C sous P = 1,013 × 10<sup>5</sup> Pa.</p>
        <p>Données : M(O) = 16,0 g·mol<sup>−1</sup> ; M(N) = 14,0 g·mol<sup>−1</sup> ; g = 9,81 N·kg<sup>−1</sup> ; R = 8,314 J·K<sup>−1</sup>·mol<sup>−1</sup> ; T (K) = θ (°C) + 273.</p>`,
      parties: [
        nombre('1. L\'air contient 80 % de diazote et 20 % de dioxygène (en volume). Calcule sa masse molaire.', 'M =', E5.M, 'g·mol<sup>−1</sup>',
          demo(['M = 0,80 × M(N<sub>2</sub>) + 0,20 × M(O<sub>2</sub>)', '= 0,80 × 28,0 + 0,20 × 32,0', `= ${fmt(E5.M, 1)} g·mol<sup>−1</sup>`]), { rel: .005, cs: 3,
            diag: v => (proche(v, .8 * 14 + .2 * 16, .02) ? 'Ce sont des molécules : N<sub>2</sub> et O<sub>2</sub>.' : '') }),
        choix('2. a. À quelles conditions l\'air peut-il être considéré comme un gaz parfait ?',
          [['a', 'Pression pas trop élevée (gaz peu dense) : particules quasi ponctuelles, sans interaction autre que les chocs.'],
            ['b', 'Température très basse.'], ['c', 'Pression très élevée.']], 'a',
          '<p>Le modèle du gaz parfait vaut pour un gaz <b>peu dense</b> (faible pression) : les particules sont alors assez éloignées pour n\'interagir que lors des chocs.</p>', { indices: { b: 'À très basse température, les particules sont lentes et leurs interactions ne sont plus négligeables.', c: 'À très forte pression, les particules sont trop proches : leur volume et leurs interactions comptent.' } }),
        nombre('2. b. Calcule la quantité de matière d\'air dans le ballon.', 'n =', E5.n, 'mol',
          demo([`n = ${fr('PV', 'RT')}`, `= ${fr('1,013 × 10<sup>5</sup> × 10 × 10<sup>−3</sup>', '8,314 × 293')}`, `= ${fmt(E5.n, 2)} mol`])),
        nombre('2. c. Calcule la masse de cet air.', 'm =', E5.m, 'g',
          demo(['m = n × M', `= ${fmt(E5.n, 2)} × 28,8`, `= ${fmt(E5.m, 0)} g`])),
        choix('3. a. On chauffe l\'air du ballon à 90 °C. Que vaut sa pression ?',
          [['a', 'Elle reste égale à 1,013 × 10<sup>5</sup> Pa : le ballon est ouvert, l\'air chaud s\'échappe.'], ['b', 'Elle augmente proportionnellement à T.'], ['c', 'Elle diminue.']], 'a',
          '<p>Le ballon est ouvert à sa base : l\'air peut s\'échapper, la pression reste celle de l\'extérieur, 1,013 × 10<sup>5</sup> Pa. C\'est n qui diminue.</p>', { indices: { b: 'Ce serait vrai dans un récipient fermé. Ici, le ballon est ouvert à sa base.', c: 'Le ballon est ouvert : sa pression reste égale à celle de l\'air extérieur.' } }),
        nombre('3. b. Calcule la masse d\'air qui s\'est échappée.', 'm =', E5.dm, 'g',
          demo([`n' = ${fr('PV', 'RT\'')}`, `= ${fr('1,013 × 10<sup>5</sup> × 10 × 10<sup>−3</sup>', '8,314 × 363')}`, `= ${fmt(E5.n2, 2)} mol`,
            `Δn = ${fmt(E5.n, 2)} − ${fmt(E5.n2, 2)} = ${fmt(E5.dn, 3)} mol`, `m = ${fmt(E5.dn, 3)} × 28,8`, `= ${fmt(E5.dm, 1)} g`]), { rel: .05,
            diag: v => (proche(v, E5.n2 * E5.M, .05) ? 'C\'est la masse restante : fais la différence avec la masse initiale.' : '') }),
        choix(`4. a. Le ballon (enveloppe de masse m<sub>b</sub> et air intérieur de masse m<sub>int</sub>) est soumis à son poids P et à la poussée F<sub>p</sub>, égale au poids de l'air extérieur déplacé (masse m<sub>ext</sub>). La deuxième loi de Newton, projetée sur l'axe vertical orienté vers le haut, donne :${figBallon()}`,
          [['a', '(m<sub>b</sub> + m<sub>int</sub>) a<sub>z</sub> = (m<sub>ext</sub> − m<sub>b</sub> − m<sub>int</sub>) g'],
            ['b', '(m<sub>b</sub> + m<sub>int</sub>) a<sub>z</sub> = (m<sub>b</sub> + m<sub>int</sub> − m<sub>ext</sub>) g'],
            ['c', '(m<sub>b</sub> + m<sub>int</sub>) a<sub>z</sub> = (m<sub>ext</sub> + m<sub>b</sub> + m<sub>int</sub>) g']], 'a',
          demo(['> Référentiel terrestre (galiléen), système {ballon + air intérieur} :', '(m<sub>b</sub> + m<sub>int</sub>) a = P + F<sub>p</sub>',
            '> Projection sur l\'axe vers le haut : P<sub>z</sub> = −(m<sub>b</sub> + m<sub>int</sub>) g et F<sub>pz</sub> = m<sub>ext</sub> g', '(m<sub>b</sub> + m<sub>int</sub>) a<sub>z</sub> = (m<sub>ext</sub> − m<sub>b</sub> − m<sub>int</sub>) g']), { indices: { b: 'Les signes sont inversés : la poussée est vers le haut, le poids vers le bas.', c: 'Le poids est vers le bas, à l\'opposé de la poussée : on soustrait les masses.' }, colonne: true }),
        choix('4. b. et c. À quelle condition le ballon décolle-t-il, et pourquoi faut-il chauffer l\'air ?',
          [['a', 'Il décolle si a<sub>z</sub> > 0, soit m<sub>b</sub> + m<sub>int</sub> < m<sub>ext</sub> : en chauffant, de l\'air s\'échappe, m<sub>int</sub> diminue jusqu\'à ce que la condition soit remplie.'],
            ['b', 'Il décolle si a<sub>z</sub> < 0 : chauffer augmente la masse d\'air intérieur.'],
            ['c', 'Il décolle dès que l\'air est chauffé, quelle que soit sa masse.']], 'a',
          '<p>Décollage : a<sub>z</sub> > 0, donc m<sub>ext</sub> > m<sub>b</sub> + m<sub>int</sub>. À froid, m<sub>int</sub> = m<sub>ext</sub> : impossible. En chauffant, l\'air intérieur se dilate et s\'échappe : m<sub>int</sub> diminue jusqu\'à ce que m<sub>b</sub> + m<sub>int</sub> < m<sub>ext</sub>.</p>', { indices: { b: 'Avec a<sub>z</sub> < 0, l\'accélération est vers le bas : le ballon ne monte pas.', c: 'Il faut que l\'air chassé soit assez lourd : la masse totale doit devenir plus petite que m<sub>ext</sub>.' }, colonne: true }),
      ] },

    /* ---------- Exercice 6 ---------- */
    { id: '6', groupe: 'feuille', titre: 'Le thé au micro-ondes', desc: 'ΔU = mcΔT, E = P Δt',
      contexte: `<p>On chauffe 250 mL d'eau de 10 °C à 90 °C dans un four à micro-ondes de puissance 900 W. Le four est supposé parfaitement isolé.</p>
        <p>Données : ρ(eau) = 1,00 kg·L<sup>−1</sup> ; c(eau) = 4 180 ${JKK} ; E = P × Δt.</p>`,
      parties: [
        scient('1. Calcule la variation d\'énergie interne ΔU de l\'eau.', 'ΔU =', E6.dU, 'J',
          demo(['m = ρV = 1,00 × 0,250 = 0,250 kg', 'ΔU = m c ΔT', '= 0,250 × 4 180 × (90 − 10)', `= ${sci(E6.dU, 3)} J`]) + '<p>Un écart de 80 °C est un écart de 80 K.</p>', { cs: 3,
            diag: v => (proche(v, E6.dU * 1e3, .05) ? 'm en kg : 250 mL d\'eau pèsent 0,250 kg.' : proche(v, E6.m * E6.c * 90, .05) || proche(v, E6.m * E6.c * 353, .05) ? 'ΔT = 90 − 10 = 80 K.' : '') }),
        nombre('2. Calcule la durée de chauffage.', 'Δt =', E6.dt, 's',
          demo(['> Toute l\'énergie électrique est reçue par l\'eau : ΔU = P Δt', 'Δt = ΔU / P', `= ${sci(E6.dU, 3)} / 900`, `= ${fmt(E6.dt, 1)} s`]), { cs: 3 }),
      ] },

    /* ---------- Exercice 7 ---------- */
    { id: '7', groupe: 'feuille', titre: 'Pompe à chaleur', desc: 'Bilan d\'énergie, système qui décrit un cycle',
      contexte: `<p>Une pompe à chaleur chauffe un local en prélevant de l'énergie à l'air extérieur, plus froid. Un compresseur fournit un travail au fluide caloporteur de la pompe.</p>`,
      parties: [
        grille('1. Pour le fluide de la pompe à chaleur, donne le signe de chaque transfert.',
          [{ id: 'f', label: `${Qf} (avec l'air extérieur)`, bonne: 'p' }, { id: 'c', label: `${Qc} (avec l'air intérieur)`, bonne: 'n' }, { id: 'w', label: 'W (compresseur)', bonne: 'p' }],
          [['p', '> 0 (reçu)'], ['n', '< 0 (cédé)']],
          `<p>Le fluide <b>reçoit</b> de l'énergie de l'air extérieur (${Qf} > 0) et du compresseur (W > 0), et en <b>cède</b> à l'air intérieur (${Qc} < 0).</p>${bilanPAC('air intérieur', 'compresseur')}
          <p>L'air extérieur est la source <b>froide</b>, l'air intérieur la source <b>chaude</b>.</p>`),
        choix('2. Le fluide décrit un cycle : il revient à son état initial. Le premier principe s\'écrit :',
          [['a', `ΔU = ${Qf} + ${Qc} + W = 0`], ['b', `ΔU = ${Qf} − ${Qc} + W = 0`], ['c', `ΔU = ${Qf} + ${Qc} + W > 0`]], 'a',
          `<p>Sur un cycle, l'état final est l'état initial : ΔU = 0. Le premier principe donne ΔU = ${Qf} + ${Qc} + W = 0, avec les transferts comptés algébriquement (positifs s'ils sont reçus).</p>`, { indices: { b: 'Q<sub>c</sub> est déjà négatif : on additionne toutes les énergies, avec leur signe.', c: 'Le fluide revient à son état initial : son énergie interne ne varie pas.' } }),
      ] },

    /* ---------- Exercice 8 ---------- */
    { id: '8', groupe: 'feuille', titre: 'Pompe à chaleur de piscine', desc: 'ΔU de l\'eau, efficacité de la pompe',
      contexte: `<p>Une pompe à chaleur chauffe une piscine de 10,0 t d'eau de 10 °C (température extérieure) à 27 °C. Une bâche rend les échanges entre l'eau et l'air négligeables. La pompe consomme une énergie électrique W<sub>e</sub> = 2,4 × 10<sup>8</sup> J.</p>
        <p>Données : c(eau) = 4,18 kJ·kg<sup>−1</sup>·K<sup>−1</sup> ; efficacité η = E<sub>utile</sub> / E<sub>dépensée</sub>.</p>`,
      parties: [
        choix('1. a. Que se passe-t-il à l\'échelle microscopique dans l\'eau pendant le chauffage ?',
          [['a', 'L\'agitation thermique des molécules augmente : leur énergie cinétique microscopique augmente.'], ['b', 'Les molécules grossissent.'], ['c', 'Le nombre de molécules augmente.']], 'a',
          '<p>Quand la température monte, l\'agitation des molécules augmente : l\'énergie interne augmente.</p>', { indices: { b: 'Les molécules ne changent pas de taille : elles bougent plus vite.', c: 'La bâche et le bassin gardent l\'eau : le nombre de molécules ne change pas.' } }),
        scient('1. b. Calcule la variation d\'énergie interne ΔU de l\'eau.', 'ΔU =', E8.dU, 'J',
          demo(['ΔU = m c ΔT', '= 10,0 × 10<sup>3</sup> × 4,18 × 10<sup>3</sup> × (27 − 10)', `= ${sci(E8.dU, 3)} J`]), { cs: 3,
            diag: v => (proche(v, E8.dU / 1e3, .05) ? 'Vérifie les unités : m en kg (10,0 t = 10,0 × 10<sup>3</sup> kg) et c en J (4,18 × 10<sup>3</sup> J·kg<sup>−1</sup>·K<sup>−1</sup>).' : '') }),
        choix('1. c. Quel transfert thermique Q la pompe fournit-elle à l\'eau ?',
          [['a', `Q = ΔU = ${sci(E8.dU, 3)} J : l'eau ne reçoit pas de travail et n'échange qu'avec la pompe.`], ['b', 'Q = W<sub>e</sub> = 2,4 × 10<sup>8</sup> J.'], ['c', 'Q = 0, la bâche isole l\'eau.']], 'a',
          '<p>Pour l\'eau : W = 0 (eau au repos) et les échanges avec l\'air sont négligés ; le premier principe donne Q = ΔU.</p>', { indices: { b: 'W<sub>e</sub> est l\'énergie électrique consommée par la pompe, pas celle reçue par l\'eau.', c: 'La bâche empêche les échanges avec l\'air, mais la pompe chauffe l\'eau.' } }),
        grille('2. a. Pour la pompe à chaleur, qui est la source chaude et qui est la source froide ?',
          [{ id: 'a', label: 'air extérieur (10 °C)', bonne: 'f' }, { id: 'e', label: 'eau de la piscine', bonne: 'c' }], [['c', 'source chaude'], ['f', 'source froide']],
          '<p>La pompe prend de l\'énergie à l\'air extérieur, la <b>source froide</b>, et en cède à l\'eau, la <b>source chaude</b>.</p>'),
        choix('2. b. Quel diagramme d\'énergie correspond au fluide de la pompe ?',
          [['a', `${Qf} > 0 reçu de l'air extérieur, W<sub>e</sub> > 0 reçu, ${Qc} < 0 cédé à l'eau`], ['b', `${Qf} < 0 cédé à l'air extérieur, ${Qc} > 0 reçu de l'eau`], ['c', `${Qf} > 0 et ${Qc} > 0 reçus`]], 'a',
          bilanPAC('eau', 'moteur') + `<p>Avec ΔU = 0 sur un cycle : ${Qf} + ${Qc} + W<sub>e</sub> = 0.</p>`, { indices: { b: 'C\'est l\'inverse : le fluide prend de l\'énergie à l\'air et en donne à l\'eau.', c: 'Le fluide cède de l\'énergie à l\'eau de la piscine : Q<sub>c</sub> est négatif.' } }),
        nombre('2. c. Calcule l\'efficacité η de la pompe à chaleur.', 'η =', E8.eta, '',
          demo(['η = E<sub>utile</sub> / E<sub>dépensée</sub>', `= ${sci(E8.dU, 3)} / (2,4 × 10<sup>8</sup>)`, `= ${fmt(E8.eta, 1)}`]) +
          '<p>η > 1 : l\'énergie dépensée est seulement l\'énergie électrique ; l\'énergie prise à l\'air extérieur est gratuite. On parle d\'efficacité (ou COP) plutôt que de rendement.</p>'),
        scient('2. d. Quelle énergie électrique W<sub>e</sub>\' consommerait un chauffage électrique classique (sans pertes) pour la même température finale ?', 'W<sub>e</sub>\' =', E8.dU, 'J',
          demo(['> Un chauffage électrique convertit toute l\'énergie électrique en transfert thermique :', `W<sub>e</sub>' = ΔU = ${sci(E8.dU, 3)} J`]), { cs: 3 }),
        choix('2. e. La pompe à chaleur est-elle performante ?',
          [['a', 'Oui : elle consomme environ 3 fois moins d\'énergie électrique qu\'un chauffage classique.'], ['b', 'Non : elle consomme plus qu\'un chauffage classique.']], 'a',
          `<p>${sci(E8.dU, 3)} J pour le chauffage classique contre 2,4 × 10<sup>8</sup> J : la pompe à chaleur est bien plus performante.</p>`, { indices: { b: 'Compare 2,4 × 10<sup>8</sup> J consommés et 7,11 × 10<sup>8</sup> J fournis à l\'eau.' } }),
      ] },

    /* ---------- Exercice 9 ---------- */
    { id: '9', groupe: 'feuille', titre: 'Résistance thermique d\'un mur', desc: 'Φ = (θ<sub>i</sub> − θ<sub>e</sub>) / R<sub>th</sub>',
      contexte: `<p>Un flux thermique Φ = 30 W traverse un mur. La température intérieure est θ<sub>i</sub> = 19 °C, la température extérieure θ<sub>e</sub> = 10 °C.</p>`,
      parties: [
        choix('1. Dans quel sens est orienté le flux thermique ?', [['a', 'de l\'intérieur vers l\'extérieur'], ['b', 'de l\'extérieur vers l\'intérieur']], 'a',
          `<p>Le transfert thermique va spontanément du plus chaud vers le plus froid.</p>${figMur()}`, { indices: { b: 'Le transfert thermique va toujours du corps chaud vers le corps froid.' } }),
        nombre('2. Calcule la résistance thermique R<sub>th</sub> du mur.', 'R<sub>th</sub> =', E9.R, KW,
          demo(['Φ = (θ<sub>i</sub> − θ<sub>e</sub>) / R<sub>th</sub>', 'R<sub>th</sub> = (θ<sub>i</sub> − θ<sub>e</sub>) / Φ', '= (19 − 10) / 30', `= ${fmt(E9.R, 2)} ${KW}`]),
          { diag: v => (proche(v, 30 / 9, .05) ? 'C\'est l\'écart de température divisé par le flux.' : '') }),
      ] },

    /* ---------- Exercice 10 ---------- */
    { id: '10', groupe: 'feuille', titre: 'Une paroi en trois couches', desc: 'Résistances thermiques qui s\'ajoutent',
      contexte: `<p>Une paroi de 20 m² est formée d'une cloison de plâtre (R<sub>th1</sub> = 0,039 °C·W<sup>−1</sup>), de laine de verre (R<sub>th2</sub> = 0,125 °C·W<sup>−1</sup>) et de béton (R<sub>th3</sub> = 0,013 °C·W<sup>−1</sup>). Il fait 20 °C à l'intérieur et 5 °C à l'extérieur.</p>
        ${TH.paroiCouches({ couches: [{ nom: 'béton', motif: 'beton', R: 'R₃' }, { nom: 'laine', motif: 'isolant', R: 'R₂' }, { nom: 'plâtre', motif: 'platre', R: 'R₁' }], chaud: 'd', Tc: '20 °C', Tf: '5 °C', aria: 'Paroi : béton côté extérieur à 5 °C, laine de verre, plâtre côté intérieur à 20 °C ; flux de l\'intérieur vers l\'extérieur' })}`,
      parties: [
        choix('1. Dans quel sens se fait le transfert thermique à travers la paroi ?', [['ie', 'de l\'intérieur vers l\'extérieur'], ['ei', 'de l\'extérieur vers l\'intérieur']], 'ie',
          '<p>Du chaud (intérieur, 20 °C) vers le froid (extérieur, 5 °C).</p>', { indices: { ei: 'Le transfert thermique va toujours du côté chaud vers le côté froid.' } }),
        choix('2. Quel est le mode de ce transfert ?', [['cond', 'conduction'], ['conv', 'convection'], ['ray', 'rayonnement']], 'cond',
          '<p><b>Conduction</b> : l\'énergie se transmet de proche en proche à travers les matériaux solides, sans déplacement de matière.</p>', { indices: { conv: 'La convection demande un fluide qui se déplace. Ici, c\'est une paroi solide.', ray: 'Le rayonnement ne traverse pas une paroi opaque.' } }),
        nombre('3. Calcule la résistance thermique totale de la paroi.', 'R<sub>th</sub> =', E10.R, '°C·W<sup>−1</sup>',
          demo(['> Couches accolées : les résistances s\'ajoutent.', 'R<sub>th</sub> = R<sub>th1</sub> + R<sub>th2</sub> + R<sub>th3</sub>', '= 0,039 + 0,125 + 0,013', `= ${fmt(E10.R, 3)} °C·W<sup>−1</sup>`]), { rel: .005, cs: 3 }),
        nombre('4. Calcule le flux thermique Φ à travers la paroi.', 'Φ =', E10.phi, 'W',
          demo(['Φ = (θ<sub>int</sub> − θ<sub>ext</sub>) / R<sub>th</sub>', `= (20 − 5) / ${fmt(E10.R, 3)}`, `= ${fmt(E10.phi, 1)} W`]), { cs: 3 }),
        nombre('5. Calcule le flux à travers une simple paroi de béton, pour le même écart de température.', 'Φ\' =', E10.phiB, 'W',
          demo(['Φ\' = 15 / 0,013', `= ${fmt(Math.round(E10.phiB))} W`]) + `<p>Environ ${fmt(Math.round(E10.k))} fois plus que la paroi isolée : la laine de verre est indispensable.</p>`, { rel: .02, cs: 3 }),
      ] },

    /* ---------- Exercice 11 ---------- */
    { id: '11', groupe: 'feuille', titre: 'Le laiton des instruments', desc: 'Calorimètre, ΔU<sub>1</sub> + ΔU<sub>2</sub> = 0',
      contexte: `<p>Le laiton est un alliage de cuivre et de zinc. Pour les instruments, on recherche un laiton à 80 % de cuivre et 20 % de zinc.</p>
        <div class="th-tab-cadre"><table class="th-tab"><tr><th>% Cu / % Zn</th><td>90 / 10</td><td>80 / 20</td><td>70 / 30</td></tr>
        <tr><th>c (J·kg<sup>−1</sup>·°C<sup>−1</sup>)</th><td>386</td><td>388</td><td>390</td></tr></table></div>
        <p>Un calorimètre (capacité thermique C = 225 J·°C<sup>−1</sup>) contient m<sub>1</sub> = 300 g d'eau à θ<sub>1</sub> = 18,0 °C. On y plonge m<sub>2</sub> = 100 g de laiton sorti d'une étuve à θ<sub>2</sub> = 92,0 °C. La température finale est θ<sub>f</sub> = 19,9 °C. Le calorimètre n'échange pas d'énergie avec l'extérieur. c(eau) = 4,18 × 10<sup>3</sup> ${JKK}.</p>${figCalo()}`,
      parties: [
        choix('1. Dans quel sens se fait le transfert thermique ?', [['a', 'du laiton (SS2) vers le calorimètre et l\'eau (SS1)'], ['b', 'du calorimètre et de l\'eau (SS1) vers le laiton (SS2)']], 'a',
          '<p>Du plus chaud (laiton, 92,0 °C) vers le plus froid (eau, 18,0 °C).</p>', { indices: { b: 'Compare les températures initiales : le laiton est le plus chaud.' } }),
        scient('2. Calcule la variation d\'énergie interne ΔU<sub>1</sub> de SS1 {calorimètre + eau}.', 'ΔU<sub>1</sub> =', E11.dU1, 'J',
          demo(['ΔU<sub>1</sub> = C Δθ<sub>1</sub> + m<sub>1</sub> c<sub>eau</sub> Δθ<sub>1</sub>', 'Δθ<sub>1</sub> = 19,9 − 18,0 = 1,9 °C',
            'ΔU<sub>1</sub> = 225 × 1,9', '+ 0,300 × 4,18 × 10<sup>3</sup> × 1,9', `= ${sci(E11.dU1, 3)} J`]), { cs: 3,
            diag: v => (proche(v, E11.m1 * E11.c * 1.9, .05) ? 'N\'oublie pas le calorimètre : C × Δθ<sub>1</sub>.' : proche(v, 225 * 1.9 + 300 * E11.c * 1.9, .05) ? 'm<sub>1</sub> en kg : 0,300 kg.' : '') }),
        choix('3. Exprime ΔU<sub>2</sub>, la variation d\'énergie interne du laiton.',
          [['a', 'ΔU<sub>2</sub> = m<sub>2</sub> c<sub>2</sub> (θ<sub>f</sub> − θ<sub>2</sub>)'], ['b', 'ΔU<sub>2</sub> = m<sub>2</sub> c<sub>2</sub> (θ<sub>2</sub> − θ<sub>f</sub>)'], ['c', 'ΔU<sub>2</sub> = m<sub>2</sub> c<sub>2</sub> θ<sub>f</sub>']], 'a',
          '<p>Variation = final − initial : Δθ<sub>2</sub> = θ<sub>f</sub> − θ<sub>2</sub> < 0, le laiton perd de l\'énergie.</p>', { indices: { b: 'Une variation, c\'est valeur finale moins valeur initiale : θ<sub>f</sub> − θ<sub>2</sub>.', c: 'Il faut l\'écart de température, pas la température finale seule.' } }),
        choix('4. a. Pourquoi ΔU<sub>1</sub> + ΔU<sub>2</sub> = 0 ?',
          [['a', 'Le système {calorimètre + eau + laiton} n\'échange ni travail ni transfert thermique avec l\'extérieur : ΔU = 0.'], ['b', 'Parce que les températures finales sont égales.'], ['c', 'Parce que les masses sont égales.']], 'a',
          '<p>Le calorimètre est isolé : pour l\'ensemble, W = 0 et Q = 0, donc ΔU = ΔU<sub>1</sub> + ΔU<sub>2</sub> = 0.</p>', { indices: { b: 'C\'est vrai à l\'équilibre, mais cela ne donne pas un bilan d\'énergie.', c: 'Les masses ne sont pas égales, et cela ne donnerait pas un bilan nul.' } }),
        nombre('4. b. Calcule la capacité thermique massique c<sub>2</sub> du laiton.', 'c<sub>2</sub> =', E11.c2, 'J·kg<sup>−1</sup>·°C<sup>−1</sup>',
          demo(['m<sub>2</sub> c<sub>2</sub> (θ<sub>f</sub> − θ<sub>2</sub>) = −ΔU<sub>1</sub>', 'c<sub>2</sub> = −ΔU<sub>1</sub> / (m<sub>2</sub> (θ<sub>f</sub> − θ<sub>2</sub>))',
            `= ${fr(`−${sci(E11.dU1, 3)}`, '0,100 × (19,9 − 92,0)')}`, `= ${fmt(E11.c2, 0)} J·kg<sup>−1</sup>·°C<sup>−1</sup>`]), { rel: .01, cs: 3 }),
        choix('5. a. et b. Ce laiton convient-il pour les instruments ? Ce pronostic est-il sûr ?',
          [['a', 'D\'après le tableau, c\'est un laiton 70 / 30, pas 80 / 20 ; mais les valeurs du tableau sont très proches (différence sur le 3<sup>e</sup> chiffre) : la mesure n\'est sans doute pas assez précise pour conclure.'],
            ['b', 'Oui, c\'est un laiton 80 / 20, c\'est certain.'], ['c', 'Non, c\'est un laiton 90 / 10, c\'est certain.']], 'a',
          '<p>390 J·kg<sup>−1</sup>·°C<sup>−1</sup> correspond au laiton 70 / 30. Mais 386, 388 et 390 ne diffèrent que de 0,5 % : la mesure au calorimètre n\'est pas aussi précise, le pronostic n\'est pas sûr.</p>', { indices: { b: 'Compare la valeur trouvée pour c<sub>2</sub> au tableau : 80 / 20 n\'est pas la plus proche.', c: 'Compare la valeur trouvée pour c<sub>2</sub> au tableau : 90 / 10 est la plus éloignée.' }, colonne: true }),
      ] },

    /* ---------- Exercice 12 ---------- */
    { id: '12', groupe: 'feuille', titre: 'Isoler le sol d\'un grenier', desc: 'Choisir un isolant, épaisseur minimale',
      contexte: `<p>On veut isoler le sol d'un grenier non chauffé (θ<sub>1</sub> = 5,0 °C) situé au-dessus d'une maison (θ<sub>2</sub> = 20 °C). Surface S = 80 m² ; résistance thermique du sol non isolé R = 7,5 × 10<sup>−3</sup> ${KW} ; R = e / (λS).</p>
        <div class="th-tab-cadre"><table class="th-tab"><tr><th>isolant</th><td>laine de roche</td><td>polystyrène extrudé</td><td>liège expansé</td><td>cellulose</td></tr>
        <tr><th>λ (W·m<sup>−1</sup>·K<sup>−1</sup>)</th><td>0,035</td><td>0,033</td><td>0,042</td><td>0,039</td></tr></table></div>${figGrenier()}`,
      parties: [
        choix('1. a. Dans quel sens se fait le transfert thermique à travers le sol du grenier ?', [['a', 'de la maison vers le grenier (de bas en haut)'], ['b', 'du grenier vers la maison']], 'a',
          '<p>Du plus chaud (maison, 20 °C) vers le plus froid (grenier, 5,0 °C).</p>', { indices: { b: 'Le grenier est plus froid que la maison : le transfert va du chaud vers le froid.' } }),
        nombre('1. b. Calcule le flux thermique Φ à travers le sol non isolé.', 'Φ =', E12.phi, 'W',
          demo(['Φ = (θ<sub>2</sub> − θ<sub>1</sub>) / R', '= (20 − 5,0) / (7,5 × 10<sup>−3</sup>)', `= ${fmt(E12.phi)} W`])),
        choix('2. a. Quel isolant faut-il choisir ?', [['a', 'le polystyrène extrudé'], ['b', 'le liège expansé'], ['c', 'la laine de roche'], ['d', 'la cellulose']], 'a',
          '<p>Le meilleur isolant a la plus petite conductivité thermique λ : le polystyrène extrudé (0,033 W·m<sup>−1</sup>·K<sup>−1</sup>).</p>', { indices: { b: 'Compare les λ du tableau : une autre valeur est plus petite.', c: 'Compare les λ du tableau : une autre valeur est plus petite.', d: 'Compare les λ du tableau : une autre valeur est plus petite.' } }),
        scient('2. b. On veut diviser le flux par 10. Calcule la résistance thermique R<sub>i</sub> de l\'isolant.', 'R<sub>i</sub> =', E12.Ri, KW,
          demo(['Φ\' = Φ / 10 = 200 W', '> Isolant et sol en série : R\' = R + R<sub>i</sub>', `R' = ${fr('θ<sub>2</sub> − θ<sub>1</sub>', 'Φ\'')}`, `= ${fr('15', '200')}`, '= 7,5 × 10<sup>−2</sup> K·W<sup>−1</sup>',
            'R<sub>i</sub> = 7,5 × 10<sup>−2</sup> − 7,5 × 10<sup>−3</sup>', `= ${sci(E12.Ri, 3)} ${KW}`]), { cs: 3,
            diag: v => (proche(v, .075, .02) ? 'C\'est la résistance totale : retire celle du sol.' : '') }),
        nombre('2. c. Calcule l\'épaisseur minimale e du panneau de polystyrène.', 'e =', E12.e * 100, 'cm',
          demo(['R<sub>i</sub> = e / (λS)', 'e = R<sub>i</sub> λ S', `= ${sci(E12.Ri, 3)} × 0,033 × 80`, `= ${fmt(E12.e, 2)} m = ${fmt(E12.e * 100, 0)} cm`]),
          { diag: v => (proche(v, E12.e, .05) ? 'Réponse en centimètres.' : '') }),
      ] },

    /* ---------- Exercice 13 ---------- */
    { id: '13', groupe: 'feuille', titre: 'Chauffer une pièce', desc: 'Type de vitrage, refroidissement : loi de Newton',
      contexte: `<p>Une pièce n'échange de l'énergie avec l'extérieur (T<sub>e</sub> = 273 K, constante) qu'à travers une baie vitrée de surface S = 8,0 m². Elle est chauffée par un radiateur électrique qui convertit intégralement le travail électrique reçu en transfert thermique (U = 230 V, R = 25,0 Ω).</p>
        <div class="th-tab-cadre"><table class="th-tab"><tr><th>vitrage (surface S)</th><td>simple</td><td>double</td><td>triple</td></tr>
        <tr><th>R<sub>th</sub> (${KW})</th><td>6 × 10<sup>−4</sup></td><td>0,10</td><td>0,16</td></tr></table></div>
        <p><b>Partie I.</b> Le radiateur ne fonctionne que 10 % du temps et la température de la pièce reste T<sub>1</sub> = 293 K.</p>${figPiece()}
        <p><b>Partie II</b> (indépendante). Simple vitrage, chauffage arrêté. {pièce + baie} est incompressible, de capacité thermique C = 100 kJ·K<sup>−1</sup>, à T<sub>1</sub> = 293 K au départ. Loi de Newton : Φ = hS (T<sub>e</sub> − T), h = 10 W·m<sup>−2</sup>·K<sup>−1</sup>.</p>`,
      parties: [
        choix('I. 1. a. Quel est le mode principal de transfert du radiateur vers la pièce ?', [['a', 'la convection'], ['b', 'la conduction'], ['c', 'le rayonnement']], 'a',
          '<p>L\'air chauffé au contact du radiateur s\'élève et circule dans la pièce : <b>convection</b> (conduction et rayonnement sont plus faibles).</p>', { indices: { b: 'L\'air conduit très mal la chaleur. Chauffé, il monte et circule dans la pièce.', c: 'Le radiateur rayonne un peu, mais l\'essentiel passe par le mouvement de l\'air.' } }),
        choix('I. 1. b. Pendant une durée Δt<sub>réf</sub>, le radiateur fournit à la pièce :',
          [['a', `Q = ${fr('U²', 'R')} × 0,1 × Δt<sub>réf</sub>`], ['b', `Q = ${fr('U²', 'R')} × Δt<sub>réf</sub>`], ['c', 'Q = U R × 0,1 × Δt<sub>réf</sub>']], 'a',
          demo(['P = U I = U² / R', '> Il ne fonctionne que pendant 0,1 Δt<sub>réf</sub> :', 'Q = U² / R × 0,1 × Δt<sub>réf</sub>']), { indices: { b: 'Le radiateur ne fonctionne que 10 % du temps : il manque le facteur 0,1.', c: 'La puissance vaut U × I avec I = U / R, donc U<sup>2</sup> / R.' } }),
        nombre('I. 2. La température de la pièce est constante. Calcule le flux thermique Φ à travers la baie.', 'Φ =', E13.phi, 'W',
          demo(['> T constante : l\'énergie fournie compense l\'énergie perdue par la baie.', 'Φ = Q / Δt<sub>réf</sub> = U² / R × 0,1', '= 230² / 25,0 × 0,1', `= ${fmt(Math.round(E13.phi))} W`]), { cs: 3,
            diag: v => (proche(v, E13.phi * 10, .03) ? 'Le radiateur ne fonctionne que 10 % du temps.' : '') }),
        choix('I. 3. Quel est le type de vitrage ?', [['a', 'double vitrage'], ['b', 'simple vitrage'], ['c', 'triple vitrage']], 'a',
          demo(['R<sub>th</sub> = (T<sub>1</sub> − T<sub>e</sub>) / Φ', `= (293 − 273) / ${fmt(Math.round(E13.phi))}`, `= ${sci(E13.Rth, 2)} ${KW}`]) + '<p>≈ 0,10 K·W<sup>−1</sup> : double vitrage.</p>', { indices: { b: 'Compare la valeur trouvée à celles du tableau.', c: 'Compare la valeur trouvée à celles du tableau.' } }),
        choix('II. 1. et 2. Le bilan d\'énergie C ΔT = Φ Δt conduit à l\'équation différentielle :',
          [['a', `${dd('T')} + ${fr('T', 'τ')} = ${fr('T<sub>e</sub>', 'τ')}, avec τ = ${fr('C', 'hS')}`], ['b', `${dd('T')} − ${fr('T', 'τ')} = ${fr('T<sub>e</sub>', 'τ')}, avec τ = ${fr('C', 'hS')}`], ['c', `${dd('T')} + ${fr('T', 'τ')} = ${fr('T<sub>e</sub>', 'τ')}, avec τ = ${fr('hS', 'C')}`]], 'a',
          demo(['> {pièce + baie} incompressible : W = 0, ΔU = Q', 'C ΔT = Φ Δt = hS (T<sub>e</sub> − T) Δt', 'ΔT / Δt = hS / C × (T<sub>e</sub> − T)', '> Quand Δt tend vers 0 :',
            `${dd('T')} = ${fr('hS', 'C')} (T<sub>e</sub> − T)`, `${dd('T')} + ${fr('T', 'τ')} = ${fr('T<sub>e</sub>', 'τ')}`, 'avec τ = C / (hS)']), { indices: { b: 'T se rapproche de T<sub>e</sub> : le terme T / τ a un signe +.', c: 'τ est une durée : plus C est grande, plus le refroidissement est lent. C se place au numérateur.' }, colonne: true }),
        choix('II. 3. La solution qui vérifie T(0) = T<sub>1</sub> est :',
          [['a', `T(t) = (T<sub>1</sub> − T<sub>e</sub>) ${ex('−t/τ')} + T<sub>e</sub>`], ['b', `T(t) = (T<sub>e</sub> − T<sub>1</sub>) ${ex('−t/τ')} + T<sub>1</sub>`], ['c', `T(t) = T<sub>1</sub> ${ex('−t/τ')}`]], 'a',
          demo([`Solutions : T(t) = A ${ex('−t/τ')} + T<sub>e</sub>`, 'T(0) = A + T<sub>e</sub> = T<sub>1</sub>', 'A = T<sub>1</sub> − T<sub>e</sub>', `T(t) = (T<sub>1</sub> − T<sub>e</sub>) ${ex('−t/τ')} + T<sub>e</sub>`]), { indices: { b: 'À t = 0, elle vaut T<sub>e</sub>, pas T<sub>1</sub>.', c: 'Elle tend vers 0 K. La pièce tend vers T<sub>e</sub>.' } }),
        nombre('II. 4. Calcule la durée Δt au bout de laquelle la pièce atteint 289 K.', 'Δt =', E13.dt, 's',
          demo([`τ = ${fr('C', 'hS')}`, `= ${fr('100 × 10<sup>3</sup>', '10 × 8,0')}`, '= 1 250 s', `${ex('−Δt/τ')} = ${fr('289 − 273', '293 − 273')}`, '= 0,8', 'Δt = −τ ln 0,8', `= ${fmt(Math.round(E13.dt))} s ≈ 4 min 39 s`]) +
          '<p>Très court : sans chauffage, une pièce en simple vitrage se refroidit vite.</p>', { cs: 3,
            diag: v => (proche(v, E13.tau, .03) ? 'C\'est τ : il faut encore résoudre T(Δt) = 289 K.' : '') }),
      ] },

    /* ---------- Exercice 14 : bac 2021 Liban ---------- */
    { id: '14', groupe: 'bac', titre: 'Le bac à glaçons (bac 2021, Liban)', desc: 'Premier principe, puissance constante puis loi de Newton',
      contexte: `<p>On place un bac contenant m = 150 g d'eau à T<sub>a</sub> = 23,0 °C dans un congélateur. On étudie le refroidissement de l'eau jusqu'à 0 °C (début de la solidification).</p>
        <p>Donnée : c<sub>eau</sub> = 4 185 ${JKK}.</p>
        <p><b>Premier modèle.</b> Le congélateur prélève à l'eau une puissance constante de 40 W.</p>
        <p><b>Deuxième modèle.</b> Le flux thermique reçu par l'eau suit la loi de Newton : Φ = −hS (T − ${Tth}), avec ${Tth} = −18,0 °C (température du congélateur) et hS = 0,92 W·K<sup>−1</sup>.</p>
        <p>Le changement d'état dure ensuite environ 1 250 s (21 min) ; l'expérience entière dure environ 1 h.</p>`,
      parties: [
        choix('1. Pendant le refroidissement, quel est le sens du transfert thermique, et le signe de Q reçu par l\'eau ?',
          [['a', 'de l\'eau vers l\'air du congélateur ; Q < 0'], ['b', 'de l\'eau vers l\'air du congélateur ; Q > 0'], ['c', 'de l\'air du congélateur vers l\'eau ; Q > 0']], 'a',
          '<p>L\'eau est plus chaude que l\'air du congélateur : elle lui cède de l\'énergie, Q < 0.</p>', { indices: { b: 'L\'eau cède de l\'énergie : Q reçu par l\'eau est négatif.', c: 'L\'eau est plus chaude que l\'air du congélateur : le transfert part de l\'eau.' } }),
        choix('2. La solidification de l\'eau (phase b) est-elle endothermique ou exothermique ?', [['exo', 'exothermique'], ['endo', 'endothermique']], 'exo',
          '<p>En se solidifiant, l\'eau cède de l\'énergie au milieu extérieur : transformation <b>exothermique</b>.</p>', { indices: { endo: 'Pour fondre, la glace reçoit de l\'énergie. En se solidifiant, l\'eau en cède.' } }),
        choix('3. Quelle expression donne la variation d\'énergie interne de l\'eau liquide entre T<sub>a</sub> et 0 °C ?',
          [['a', 'ΔU = m c<sub>eau</sub> (0 − T<sub>a</sub>)'], ['b', 'ΔU = m c<sub>eau</sub> T<sub>a</sub>'], ['c', 'ΔU = c<sub>eau</sub> (0 − T<sub>a</sub>) / m']], 'a',
          '<p>Pour un solide ou un liquide : ΔU = m c ΔT, avec ΔT = T<sub>final</sub> − T<sub>initial</sub>.</p>', { indices: { b: 'Le signe est faux : l\'eau refroidit, ΔU doit être négative.', c: 'ΔU est proportionnelle à la masse : on multiplie par m.' } }),
        nombre('4. Calcule le transfert thermique Q<sub>r</sub> reçu par l\'eau, en kJ.', 'Q<sub>r</sub> =', E14.dU / 1e3, 'kJ',
          demo(['> L\'eau ne reçoit pas de travail : Q<sub>r</sub> = ΔU', 'Q<sub>r</sub> = 0,150 × 4 185 × (0 − 23,0)', `= ${fmt(E14.dU / 1e3, 1)} kJ`]), { signe: true, cs: 3,
            diag: v => (proche(v, -E14.dU / 1e3, .03) ? 'L\'eau perd de l\'énergie : Q<sub>r</sub> < 0.' : proche(v, E14.dU, .03) ? 'Réponse en kJ.' : '') }),
        nombre('5. Premier modèle (40 W). Calcule la durée du refroidissement jusqu\'à 0 °C.', 'Δt =', E14.dt, 's',
          demo(['|Q<sub>r</sub>| = P Δt', 'Δt = |Q<sub>r</sub>| / P', `= ${fmt(Math.round(-E14.dU))} / 40`, `≈ ${fmt(Math.round(E14.dt / 10) * 10)} s = 6 min`]), { rel: .04 }),
        choix(`6. Deuxième modèle. Φ(T<sub>a</sub>) = ${fmt(E14.phiA, 0)} W et Φ(0 °C) = ${fmt(E14.phi0, 0)} W. Que conclure en les comparant aux 40 W du premier modèle ?`,
          [['a', 'Le flux n\'est pas constant : il diminue quand l\'écart de température diminue, et il reste inférieur à 40 W. Le refroidissement sera plus long : ce modèle est plus réaliste.'],
            ['b', 'Les deux modèles donnent la même durée.'], ['c', 'Le flux augmente pendant le refroidissement.']], 'a',
          demo(['Φ(T<sub>a</sub>) = −0,92 × (23,0 − (−18,0))', `= ${fmt(E14.phiA, 0)} W`, 'Φ(0 °C) = −0,92 × (0 − (−18,0))', `= ${fmt(E14.phi0, 0)} W`]) +
          '<p>|Φ| passe de 38 W à 17 W : toujours moins que 40 W, l\'eau se refroidit moins vite qu\'avec le premier modèle.</p>', { indices: { b: 'Le flux est plus petit dans ce modèle : la durée est plus grande.', c: 'Compare les valeurs absolues : 38 W au début, 17 W à la fin.' }, colonne: true }),
        choix('7. et 8. Avec Q = Φ Δt, le premier principe conduit à l\'équation différentielle :',
          [['a', `${dd('T')} = −r (T − ${Tth}), avec r = ${fr('hS', 'm c<sub>eau</sub>')}`], ['b', `${dd('T')} = r (T − ${Tth}), avec r = ${fr('hS', 'm c<sub>eau</sub>')}`], ['c', `${dd('T')} = −r (T − ${Tth}), avec r = ${fr('m c<sub>eau</sub>', 'hS')}`]], 'a',
          demo(['ΔU = Q', 'm c<sub>eau</sub> ΔT = Φ Δt = −hS (T − T<sub>th</sub>) Δt', 'ΔT / Δt = −hS / (m c<sub>eau</sub>) × (T − T<sub>th</sub>)', '> Quand Δt tend vers 0 :', `${dd('T')} = −r (T − ${Tth})`, 'r = hS / (m c<sub>eau</sub>)']), { indices: { b: 'Avec ce signe, l\'eau se réchaufferait : T s\'éloignerait de T<sub>th</sub>.', c: 'Plus la surface S est grande, plus le refroidissement est rapide : hS se place au numérateur de r.' }, colonne: true }),
        scient('8. (suite) Calcule r.', 'r =', E14.r, 's<sup>−1</sup>',
          demo(['r = hS / (m c<sub>eau</sub>)', '= 0,92 / (0,150 × 4 185)', `= ${sci(E14.r, 2)} s<sup>−1</sup>`]) + '<p>Unité : W·K<sup>−1</sup> / (kg × J·kg<sup>−1</sup>·K<sup>−1</sup>) = W / J = s<sup>−1</sup>.</p>'),
        nombre(`9. La solution est T(t) = (T<sub>a</sub> − ${Tth}) ${ex('−rt')} + ${Tth}. Calcule la durée t nécessaire pour atteindre 0 °C.`, 't =', E14.t, 's',
          demo([`0 = (23,0 + 18,0) ${ex('−rt')} − 18,0`, `${ex('−rt')} = 18,0 / 41,0`, 't = −(1 / r) ln(18 / 41)', `= ${fmt(Math.round(E14.t))} s ≈ 9 min 22 s`]), { rel: .04, cs: 3,
            diag: v => (proche(v, E14.dt, .05) ? 'C\'est la durée du premier modèle : utilise la loi de Newton.' : '') }),
        choix('9. (suite) Que conclure ?',
          [['a', 'La durée est plus longue qu\'avec le premier modèle, donc plus proche de la réalité, mais reste faible devant la durée de l\'expérience (≈ 1 h) : le changement d\'état (≈ 21 min) en est une grande partie, le reste vient des limites du modèle.'],
            ['b', 'Le deuxième modèle donne exactement la durée de l\'expérience.'], ['c', 'Le premier modèle est plus réaliste.']], 'a',
          '<p>9 min 22 s contre 6 min : le modèle de Newton est plus réaliste. Avec les 21 min du changement d\'état, on reste loin de l\'heure mesurée : le modèle reste approché (bac, glace, ouverture du congélateur…).</p>', { indices: { b: 'Compare la durée trouvée à celle de l\'expérience, environ 1 h.', c: 'Le premier modèle suppose un flux constant, or il diminue : sa durée est encore plus loin de l\'expérience.' }, colonne: true }),
      ] },
  ];

  Object.assign(TH, { EXERCICES, GROUPES_EX, VALEURS_EX: { E1, E2, E3, E4, E5, E6, E8, E9, E10, E11, E12, E13, E14 } });
})();
