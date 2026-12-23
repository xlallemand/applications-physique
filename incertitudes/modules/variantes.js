/* ============================================================
   Questions des séries tirées parmi plusieurs situations, communes à la Terminale spécialité (incertitudes/)
   et à la Terminale STI2D (incertitudes-sti2d/). Se charge après figures.js.
     INC.VAR.dispersion()        rôle de l'écart-type (4 variantes)
     INC.VAR.graphique()         trois groupes et une valeur de référence : lequel est compatible, ou ne l'est pas
     INC.VAR.varie(F)            ce qui change z (3 variantes) ; F : formule rappelée dans la correction
     INC.VAR.trier(liste)        trier des améliorations ; liste : INC.VAR.SPE ou INC.VAR.STI
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fq, fmt, hasard, melanger, figIntervalle, XREF, XEXP } = INC;
  const GML = 'g·mL<sup>−1</sup>', MS = 'm·s<sup>−1</sup>';

  /* ---------- Rôle de l'écart-type ---------- */
  const DISPERSION = [
    () => fq.choix('Tu as répété 10 fois la même mesure. Que t\'apprend l\'écart-type ?', [o('d', 'Si les mesures sont dispersées ou resserrées autour de la moyenne.'), o('r', 'L\'écart entre la moyenne et la valeur de référence.'), o('p', 'La différence entre la plus grande et la plus petite mesure.')], 'd', { colonne: true,
      indices: { r: 'L\'écart-type se calcule avec les mesures seules, sans valeur de référence.', p: 'C\'est l\'étendue. L\'écart-type tient compte de toutes les mesures.' }, solution: '<p>Plus l\'écart-type est petit, plus les mesures sont resserrées autour de la moyenne.</p>' }),
    () => { const [a, b, U] = hasard([['0,12', '0,03', 'V'], ['0,45', '0,10', 'mL'], ['1,8', '0,6', '°C']]);
      return fq.choix(`Deux séries de 8 mesures ont la même moyenne. L'écart-type vaut ${a} ${U} pour la série 1 et ${b} ${U} pour la série 2. Que peut-on dire ?`, [o('d', 'Les mesures de la série 2 sont plus resserrées.'), o('r', 'La série 2 est plus proche de la valeur de référence.'), o('n', 'La série 2 contient moins de mesures.')], 'd', { colonne: true,
        indices: { r: 'L\'écart-type se calcule avec les mesures seules, sans valeur de référence.', n: 'Les deux séries ont 8 mesures. L\'écart-type mesure leur dispersion.' }, solution: '<p>Plus l\'écart-type est petit, plus les mesures sont resserrées autour de la moyenne.</p>' }); },
    () => { const [v, U] = hasard([['12,4', 'mL'], ['5,02', 'V'], ['21,3', '°C']]);
      return fq.choix(`Un appareil affiche 6 fois de suite ${v} ${U}. Combien vaut l'écart-type de ces 6 mesures ?`, [o('z', `0 ${U}`), o('v', `${v} ${U}`), o('n', `1 ${U}`)], 'z', { indices: { v: 'C\'est la moyenne.', n: 'Les mesures sont toutes égales : elles ne sont pas dispersées du tout.' }, solution: '<p>Les mesures sont toutes égales à leur moyenne : la dispersion est nulle.</p>' }); },
    () => fq.choix('Dans une série de mesures très resserrées, on remplace une mesure par une valeur très éloignée. Que fait l\'écart-type ?', [o('p', 'Il augmente.'), o('m', 'Il diminue.'), o('r', 'Il ne change pas.')], 'p', { melanger: false,
      indices: { m: 'Les mesures sont maintenant plus dispersées.', r: 'L\'écart-type tient compte de toutes les mesures, donc aussi de celle-ci.' }, solution: '<p>Les mesures sont plus dispersées : l\'écart-type augmente.</p>' }),
  ];
  const dispersion = () => ({ theme: 'Le rôle de l\'écart-type', parties: [hasard(DISPERSION)()] });

  /* ---------- Lire un graphique : trois groupes ----------
     p : unité de tracé ; écarts à la référence et incertitudes-types comptés en p, axe de ref − 25 p à ref + 25 p */
  const GRANDEURS = {
    SPE: [{ g: 'V', q: 'le même volume', U: 'mL', ref: 12.5, p: .04, d: 1 }, { g: 'ρ', q: 'la même masse volumique', U: GML, ref: 2.7, p: .01, d: 2 },
      { g: 'v', q: 'la même célérité du son', U: MS, ref: 340, p: 1, d: 0 }, { g: 'm', q: 'la même masse', U: 'g', ref: 5, p: .02, d: 1 }],
    STI: [{ g: 'U', q: 'la même tension', U: 'V', ref: 12.5, p: .04, d: 1 }, { g: 'P', q: 'la même puissance', U: 'W', ref: 1500, p: 4, d: 0 },
      { g: 'T', q: 'la même température', U: '°C', ref: 21, p: .1, d: 1 }, { g: 'I', q: 'la même intensité', U: 'A', ref: 8, p: .04, d: 1 }],
  };
  // [écart, u] de chaque groupe ; oui : on cherche le seul groupe compatible, sinon le seul non compatible ; le premier est la réponse
  const FORMES = [
    { oui: true, L: [[8, 6], [-8, 3], [11, 2]] },        // z = 1,3 ; 2,7 ; 5,5
    { oui: true, L: [[-3, 2], [9, 3], [-13, 4]] },       // z = 1,5 ; 3 ; 3,3
    { oui: false, L: [[10, 3], [-6, 4], [4, 3]] },       // z = 3,3 ; 1,5 ; 1,3
    { oui: false, L: [[-7, 2], [9, 6], [3, 2]] },        // z = 3,5 ; 1,5 ; 1,5
  ];
  function graphique(niveau) {
    const G = hasard(GRANDEURS[niveau]), F = hasard(FORMES), s = hasard([1, -1]), v = k => +(G.ref + k * G.p).toFixed(6);
    const Q = melanger(F.L.map(([e, u], i) => ({ x: v(s * e), u: u * G.p, bon: !i }))).map((l, i) => Object.assign(l, { nom: 'ABC'[i] })), bon = Q.find(l => l.bon).nom;
    return { theme: 'Lire un graphique', enonce: `<p>Trois groupes mesurent ${G.q} ${G.g}. Chaque barre va de ${G.g} − 2 u(${G.g}) à ${G.g} + 2 u(${G.g}).</p>`,
      figure: z => { z.innerHTML = figIntervalle({ k: 2, ref: G.ref, nom: G.g, unite: G.U, min: v(-25), max: v(25), pas: +(5 * G.p).toFixed(6), dec: G.d, lignes: Q.map(l => ({ x: l.x, u: l.u, nom: 'groupe ' + l.nom })) }); },
      parties: [fq.choix(F.oui ? 'Quel groupe a un résultat compatible avec la valeur de référence (z ≤ 2) ?' : 'Quel groupe a un résultat non compatible avec la valeur de référence (z > 2) ?', [o('A', 'A'), o('B', 'B'), o('C', 'C')], bon, { melanger: false,
        indice: `z ${F.oui ? '≤ 2 veut dire que la valeur de référence est à l\'intérieur' : '> 2 veut dire que la valeur de référence est à l\'extérieur'} de la barre ± 2 u.`,
        solution: F.oui ? `<p>La valeur de référence n'est à l'intérieur que de la barre du groupe ${bon}.</p>` : `<p>La valeur de référence n'est à l'extérieur que de la barre du groupe ${bon}.</p>` })] };
  }

  /* ---------- Ce qui change z ---------- */
  function varie(F) {
    const deux = [o('m', 'z diminue'), o('p', 'z augmente')], g = (enonce, options, lignes) => ({ theme: 'Ce qui change z', enonce, parties: [{ type: 'grille', q: 'Comment évolue z ?', options, lignes: melanger(lignes), solution: `<p>${F}</p>` }] });
    return hasard([
      () => g('', deux, [
        { id: 1, label: `${XEXP} se rapproche de ${XREF}, même u(x)`, bonne: 'm', indice: 'L\'écart, au numérateur, diminue.' }, { id: 2, label: 'u(x) est plus grande, même écart', bonne: 'm', indice: 'On divise par un nombre plus grand.' },
        { id: 3, label: 'u(x) est plus petite, même écart', bonne: 'p', indice: 'On divise par un nombre plus petit.' }]),
      () => { const [n, r, a, b, c, u, u1, u2, U] = hasard([['U', '230', '236', '232', '242', '4', '2', '6', 'V'], ['T', '20,0', '20,6', '20,2', '21,2', '0,4', '0,2', '0,6', '°C'], ['V', '50,0', '50,3', '50,1', '50,6', '0,2', '0,1', '0,3', 'mL']]);
        return g(`<p>Valeur de référence : ${n}<sub>ref</sub> = ${r} ${U}. Au départ, on mesure ${n} = ${a} ${U} avec u(${n}) = ${u} ${U}, donc z = 1,5.</p><p>On change une seule chose à la fois.</p>`, deux, [
          { id: 1, label: `On mesure ${b} ${U}`, bonne: 'm', indice: `${b} ${U} est plus près de ${r} ${U} : l'écart diminue.` }, { id: 2, label: `On mesure ${c} ${U}`, bonne: 'p', indice: `${c} ${U} est plus loin de ${r} ${U} : l'écart augmente.` },
          { id: 3, label: `u(${n}) = ${u1} ${U}`, bonne: 'p', indice: 'On divise par un nombre plus petit.' }, { id: 4, label: `u(${n}) = ${u2} ${U}`, bonne: 'm', indice: 'On divise par un nombre plus grand.' }]); },
      () => g('', [o('m', 'z diminue'), o('e', 'z ne change pas'), o('p', 'z augmente')], [
        { id: 1, label: 'L\'écart double, même u(x)', bonne: 'p', indice: 'Le numérateur double.' }, { id: 2, label: 'u(x) double, même écart', bonne: 'm', indice: 'Le dénominateur double.' },
        { id: 3, label: 'L\'écart et u(x) doublent', bonne: 'e', indice: 'Le numérateur et le dénominateur sont multipliés par le même nombre.' }]),
    ])();
  }

  /* ---------- Trier des améliorations ----------
     t : énoncé ; o1, o2 : modifications efficaces [texte, indice] ; n1, n2 : modifications sans effet ; s : bilan */
  const MOY = 'L\'incertitude-type est divisée par √n.', FIN = 'C\'est une bonne habitude de calcul, mais la mesure n\'est pas plus précise.';
  const CHALEUR = u => ({ t: `On mesure l'énergie reçue par de l'eau : Q = m × c × ΔT. L'écart de température ΔT (${u} %) pèse bien plus que la masse (0,2 %).`, o1: ['Prendre un thermomètre dix fois plus précis', 'L\'écart de température est la source principale.'], o2: ['Chauffer plus longtemps, pour un plus grand écart de température', 'ΔT est plus grand : son incertitude relative diminue.'],
    n1: ['Prendre une balance plus précise', 'La masse est déjà bien plus précise que ΔT.'], n2: ['Écrire les températures en kelvins', 'Un écart de température a la même valeur en °C et en kelvins.'], s: 'Il faut agir sur l\'écart de température.' });
  const SPE = [
    { t: 'On mesure une masse volumique : le volume est lu sur un bécher gradué, la masse sur une balance au centième de gramme.', o1: ['Remplacer le bécher par une fiole jaugée', 'Le bécher est la source principale : la fiole est bien plus précise.'], o2: ['Répéter la mesure et faire la moyenne', MOY],
      n1: ['Prendre une balance au millième de gramme', 'La masse est déjà bien plus précise que le volume.'], n2: ['Arrondir le résultat au dernier moment', FIN], s: 'Il faut agir sur le volume (meilleure verrerie) ou répéter la mesure.' },
    { t: 'On titre une solution : le volume V<sub>A</sub> est prélevé avec une éprouvette graduée, le volume V<sub>E</sub> est lu sur une burette.', o1: ['Prélever V<sub>A</sub> avec une pipette jaugée', 'L\'éprouvette est la source principale : la pipette est bien plus précise.'], o2: ['Refaire le titrage et faire la moyenne', MOY],
      n1: ['Prendre une burette encore plus précise', 'La burette est déjà bien plus précise que l\'éprouvette.'], n2: ['Écrire la concentration avec plus de chiffres', 'Écrire plus de chiffres ne rend pas la mesure plus précise.'], s: 'Il faut agir sur le prélèvement de V<sub>A</sub>, ou répéter le titrage.' },
    { t: 'On mesure la célérité du son entre deux micros : la durée (4 %) pèse bien plus que la distance (0,1 %).', o1: ['Éloigner les deux micros', 'La durée est plus grande : son incertitude relative diminue.'], o2: ['Répéter la mesure et faire la moyenne', MOY],
      n1: ['Mesurer la distance avec un télémètre laser', 'La distance est déjà bien plus précise que la durée.'], n2: ['Garder toutes les décimales de la calculatrice', 'Écrire plus de chiffres ne rend pas la mesure plus précise.'], s: 'Il faut agir sur la durée, ou répéter la mesure.' },
    CHALEUR('6'),
  ];
  const STI = [
    { t: 'On mesure la résistance d\'un capteur : R = U ÷ I. L\'intensité (1,5 %) pèse plus que la tension (0,64 %).', o1: ['Mesurer I sur un calibre plus petit', 'Un digit vaut moins : la précision de l\'ampèremètre s\'améliore.'], o2: ['Répéter la mesure et faire la moyenne', MOY],
      n1: ['Prendre un voltmètre un peu plus précis', 'La tension n\'est pas la source principale.'], n2: ['Arrondir le résultat au dernier moment', FIN], s: 'Il faut agir sur l\'intensité, ou répéter la mesure.' },
    { t: 'On mesure le rendement d\'un panneau solaire. L\'éclairement (6 %) pèse bien plus que la puissance électrique (1,2 %) et la surface (0,3 %).', o1: ['Prendre un solarimètre plus précis', 'L\'éclairement est la source principale.'], o2: ['Répéter la mesure et faire la moyenne', MOY],
      n1: ['Mesurer la surface au dixième de millimètre', 'La surface est déjà bien plus précise que l\'éclairement.'], n2: ['Écrire le rendement avec quatre décimales', 'Écrire plus de chiffres ne rend pas la mesure plus précise.'], s: 'Il faut agir sur l\'éclairement, ou répéter la mesure.' },
    { t: 'On mesure la vitesse d\'un véhicule électrique : v = d ÷ Δt. La durée (5 %) pèse bien plus que la distance (0,3 %).', o1: ['Mesurer sur une distance plus grande', 'La durée est plus longue : son incertitude relative diminue.'], o2: ['Remplacer le chronomètre à main par deux capteurs', 'Le temps de réaction ne joue plus : la durée est bien plus précise.'],
      n1: ['Mesurer la distance avec un télémètre laser', 'La distance est déjà bien plus précise que la durée.'], n2: ['Arrondir le résultat au dernier moment', FIN], s: 'Il faut agir sur la durée.' },
    CHALEUR('7'),
  ];
  function trier(liste) {
    const T = hasard(liste);
    return { theme: 'Trier des propositions', enonce: `<p>${T.t}</p>`, parties: [{ type: 'grille', q: 'Cette modification réduit-elle nettement l\'incertitude ?', options: [o('o', 'oui'), o('n', 'non')],
      lignes: melanger(['o1', 'o2', 'n1', 'n2'].map((k, i) => ({ id: i + 1, label: T[k][0], bonne: k[0], indice: T[k][1] }))), solution: `<p>${T.s}</p>` }] };
  }

  INC.VAR = { dispersion, graphique, varie, trier, SPE, STI };
})();
