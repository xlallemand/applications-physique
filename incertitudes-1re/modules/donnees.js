/* ============================================================
   Situations de l'application « Incertitudes de mesure (1re spé) » : cours (étapes incertitudes/modules/etapes.js) et
   séries (incertitudes/modules/banque.js). INC.HISTOS, SERIES_A, TAILLES, REFS, GROUPES, RESULTATS : même format que
   incertitudes-2de/modules/donnees.js.
   Propre à la 1re : évaluation de type B (une seule mesure), formules toujours fournies, toutes de la forme a / √3.
   INC.TYPES_B          { id, nom, gr, U, x, a, quoi : 'graduation' | 'tolérance t' | 'précision Δ', h (nom dans la formule), sc (échelle à lire) }
   INC.figEchelle(o)    échelle graduée avec un repère : o.min, o.max, o.grad, o.num (une graduation numérotée toutes les num), o.x, o.unite
   INC.formuleB(B), INC.partieB(B)   formule fournie ; question « Calcule u »
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC, MS = INC.MS, { fr, rac, fmt, fq, demo, proche, ecrireU, fig, svg, txt, fl, COUL, svgTxt } = INC;
  const GL = 'g·L<sup>−1</sup>', MOLL = 'mol·L<sup>−1</sup>', KJ = 'kJ·mol<sup>−1</sup>';
  INC.HISTOS = [
    { nom: 'f \'', unite: 'cm', v0: 12.3, pas: .1, dec: 1, txt: 'Une classe mesure la distance focale f \' de la même lentille.', txt2: 'Deux groupes mesurent la distance focale f \' de la même lentille.', txt4: 'On mesure quatre fois la distance focale f \' d\'une lentille.' },
    { nom: 'V<sub>E</sub>', unite: 'mL', v0: 12.2, pas: .1, dec: 1, txt: 'Une classe mesure le volume à l\'équivalence V<sub>E</sub> du même titrage.', txt2: 'Deux groupes répètent le même titrage et notent le volume à l\'équivalence V<sub>E</sub>.', txt4: 'On répète quatre fois le même titrage et on note V<sub>E</sub>.' },
    { nom: 'T', unite: 'ms', v0: 2.24, pas: .02, dec: 2, txt: 'Une classe mesure la période T du son d\'un diapason.', txt2: 'Deux groupes mesurent la période T du son du même diapason.', txt4: 'On mesure quatre fois la période T du son d\'un diapason.' },
    { nom: 'c<sub>m</sub>', unite: GL, v0: 48, pas: 1, dec: 0, txt: 'Une classe détermine la concentration en masse c<sub>m</sub> du même sérum.', txt2: 'Deux groupes déterminent la concentration en masse c<sub>m</sub> du même sérum.', txt4: 'On détermine quatre fois la concentration en masse c<sub>m</sub> d\'un sérum.' },
    { nom: 'v', unite: MS, v0: 336, pas: 2, dec: 0, txt: 'Une classe mesure la célérité v du son dans l\'air.', txt2: 'Deux groupes mesurent la célérité v du son dans l\'air.', txt4: 'On mesure quatre fois la célérité v du son dans l\'air.' },
    { nom: 'U', unite: 'V', v0: 4.46, pas: .02, dec: 2, txt: 'Une classe mesure la tension U de la même pile.', txt2: 'Deux groupes mesurent la tension U de la même pile.', txt4: 'On mesure quatre fois la tension U d\'une pile.' },
  ];
  INC.SERIES_A = INC.SERIES_A.slice();          // séries de l'application de Terminale : titrage, pendule, lentille, son, pesée, sérum
  INC.TAILLES = [6, 8, 10, 12];
  // un nombre et son unité restent sur la même ligne
  const R = (id, debut, ref, x) => { const c = s => s.replace(/(\d) /g, '$1\u00a0'); return Object.assign({ id, m: c(debut), t: `${c(debut)}</p><p>${c(ref)}` }, x); };
  INC.REFS = [
    R('serum', `On détermine la concentration en masse d'un sérum glucosé : c<sub>m</sub> = 49,2 ${GL}, avec u(c<sub>m</sub>) = 0,6 ${GL}.`, `Valeur de l'étiquette : 50,0 ${GL}.`, { n: 'c<sub>m</sub>', x: 49.2, u: .6, r: 50, U: GL, d: 1, oui: 'La mesure est en accord avec l\'étiquette.', non: '' }),
    R('lentille', 'On mesure la distance focale d\'une lentille : f \' = 12,7 cm, avec u(f \') = 0,2 cm.', 'Valeur du fabricant : 12,5 cm.', { n: 'f \'', x: 12.7, u: .2, r: 12.5, U: 'cm', d: 1, oui: 'La mesure est en accord avec la valeur du fabricant.', non: '' }),
    R('son', `On mesure la célérité du son dans l'air : v = 346 ${MS}, avec u(v) = 4 ${MS}.`, `Valeur de référence : 343 ${MS}.`, { n: 'v', x: 346, u: 4, r: 343, U: MS, d: 0, oui: 'La mesure est en accord avec la valeur des tables.', non: '' }),
    R('laser', 'On mesure la longueur d\'onde d\'un laser : λ = 641 nm, avec u(λ) = 6 nm.', 'Valeur du constructeur : 650 nm.', { n: 'λ', x: 641, u: 6, r: 650, U: 'nm', d: 0, oui: 'La mesure est en accord avec la valeur du constructeur.', non: '' }),
    R('diiode', `On détermine la concentration d'une solution de diiode : c = 0,048 ${MOLL}, avec u(c) = 0,002 ${MOLL}.`, `Valeur attendue : 0,050 ${MOLL}.`, { n: 'c', x: .048, u: .002, r: .05, U: MOLL, d: 3, oui: 'La mesure est en accord avec la valeur attendue.', non: '' }),
    R('javel', `On titre une solution : c = 0,088 ${MOLL}, avec u(c) = 0,003 ${MOLL}.`, `Valeur de l'étiquette : 0,100 ${MOLL}.`, { n: 'c', x: .088, u: .003, r: .1, U: MOLL, d: 3, oui: '', non: 'La solution a pu se dégrader, ou le titrage contient une erreur.' }),
    R('combustion', `On mesure l'énergie molaire libérée par la combustion de l'éthanol : E = 1\u00a0050 ${KJ}, avec u(E) = 80 ${KJ}.`, `Valeur de référence : 1\u00a0370 ${KJ}.`, { n: 'E', x: 1050, u: 80, r: 1370, U: KJ, d: 0, oui: '', non: 'Une partie de l\'énergie chauffe l\'air autour du montage : elle n\'est pas mesurée.' }),
    R('aspirine', 'On mesure la température de fusion d\'un solide synthétisé : θ = 130 °C, avec u(θ) = 1 °C.', 'Valeur de référence pour l\'aspirine : 135 °C.', { n: 'θ', x: 130, u: 1, r: 135, U: '°C', d: 0, oui: '', non: 'Le solide n\'est sans doute pas pur.' }),
    R('masse', `On mesure la masse volumique d'une pièce : ρ = 8,62 g·mL<sup>−1</sup>, avec u(ρ) = 0,08 g·mL<sup>−1</sup>.`, `Valeur de référence pour le cuivre : 8,96 g·mL<sup>−1</sup>.`, { n: 'ρ', x: 8.62, u: .08, r: 8.96, U: 'g·mL<sup>−1</sup>', d: 2, oui: '', non: 'La pièce n\'est sans doute pas en cuivre pur.' }),
  ];
  INC.GROUPES = [
    { txt: 'Trois groupes mesurent la distance focale de la même lentille.', txt1: 'Un groupe mesure neuf fois la distance focale d\'une lentille.', nom: 'f \'', unite: 'cm', ref: 12.5, lignes: [{ x: 12.4, u: .1 }, { x: 13.3, u: .2 }, { x: 12.1, u: .3 }] },
    { txt: 'Trois groupes mesurent la célérité du son dans l\'air.', txt1: 'Un groupe mesure neuf fois la célérité du son dans l\'air.', nom: 'v', unite: MS, ref: 340, lignes: [{ x: 343, u: 5 }, { x: 326, u: 4 }, { x: 352, u: 9 }] },
    { txt: 'Trois groupes déterminent la concentration en masse du même sérum.', txt1: 'Un groupe détermine neuf fois la concentration en masse d\'un sérum.', nom: 'c<sub>m</sub>', unite: GL, ref: 50, lignes: [{ x: 49.2, u: .5 }, { x: 46, u: 1 }, { x: 51.6, u: 1.2 }] },
  ];
  INC.RESULTATS = [['c<sub>m</sub>', 47.3184, .3642, GL], ['f \'', 12.4583, .1247, 'cm'], ['V<sub>E</sub>', 12.3917, .0577, 'mL'], ['T', 2.2731, .0118, 'ms'], ['v', 341.62, 2.361, MS], ['λ', 647.28, 4.619, 'nm'], ['U', 4.4963, .0289, 'V'], ['θ', 134.25, .5774, '°C']];

  /* ---------- Évaluation de type B ---------- */
  const TYPES_B = [
    { id: 'thermo', nom: 'un thermomètre gradué tous les 0,5 °C', gr: 'θ', U: '°C', x: 21.5, a: .5, quoi: 'graduation', sc: { min: 19, max: 24, num: 2 } },
    { id: 'eprouvette', nom: 'une éprouvette graduée tous les 1 mL', gr: 'V', U: 'mL', x: 46, a: 1, quoi: 'graduation', sc: { min: 40, max: 50, num: 5 } },
    { id: 'burette', nom: 'une burette graduée tous les 0,1 mL', gr: 'V', U: 'mL', x: 14.2, a: .1, quoi: 'graduation', sc: { min: 13.5, max: 14.5, num: 5 } },
    { id: 'dynamo', nom: 'un dynamomètre gradué tous les 0,2 N', gr: 'F', U: 'N', x: 3.4, a: .2, quoi: 'graduation', sc: { min: 2, max: 4, num: 5 } },
    { id: 'pipette', nom: 'une pipette jaugée de 10 mL', gr: 'V', U: 'mL', x: 10, a: .04, quoi: 'tolérance t' },
    { id: 'fiole', nom: 'une fiole jaugée de 100 mL', gr: 'V', U: 'mL', x: 100, a: .1, quoi: 'tolérance t' },
    { id: 'balance', nom: 'une balance', gr: 'm', U: 'g', x: 2.25, a: .02, quoi: 'précision Δ' },
    { id: 'voltmetre', nom: 'un voltmètre', gr: 'U', U: 'V', x: 4.53, a: .05, quoi: 'précision Δ' },
    { id: 'laser', nom: 'un télémètre laser', gr: 'L', U: 'mm', x: 1254, a: 2, quoi: 'précision Δ' },
  ].map(b => Object.assign(b, { u: b.a / Math.sqrt(3), h: { graduation: 'graduation', 'tolérance t': 't', 'précision Δ': 'Δ' }[b.quoi] }));
  const formuleB = B => `u(${B.gr}) = ${fr(B.h, rac('3'))}`;
  const partieB = (B, o) => fq.nombre('Calcule l\'incertitude-type.', `u(${B.gr}) =`, B.u, B.U, Object.assign({ signe: false, calc: true, tol: INC.tolU(B.u), affiche: ecrireU(B.u),
    diag: v => (proche(v, B.a / 3, .02) ? 'Divise par √3, pas par 3.' : proche(v, B.a, .01) ? `C'est la valeur de départ : divise-la par √3.` : proche(v, B.a * Math.sqrt(3), .02) ? 'Il faut diviser par √3, pas multiplier.' : proche(v, B.x / Math.sqrt(3), .02) ? `Dans la formule, ce n'est pas ${B.gr} : c'est ${B.quoi === 'graduation' ? 'la graduation' : `la ${B.quoi}`}.` : 'Vérifie la valeur mise au numérateur.'),
    solution: demo([formuleB(B), `= ${fr(fmt(B.a), rac('3'))}`, `= ${ecrireU(B.u)} ${B.U}`]) }, o));
  const figEchelle = o => fig(Wt => {
    const W = Math.min(Wt, 460), H = 92, m = 24, y = 40, n = Math.round((o.max - o.min) / o.grad), X = v => m + (v - o.min) / (o.max - o.min) * (W - 2 * m), dec = Math.max(0, (String(+(o.grad * o.num).toFixed(6)).split('.')[1] || '').length, (String(o.min).split('.')[1] || '').length);
    let c = `<rect x="6" y="${y}" width="${W - 12}" height="46" rx="8" fill="#ffffff" stroke="#55585f" stroke-width="1.4"/>`;
    for (let i = 0; i <= n; i++) { const g = i % o.num === 0, x = X(o.min + i * o.grad); c += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${x.toFixed(1)}" y2="${y + (g ? 18 : 11)}" stroke="#16181d" stroke-width="${g ? 1.8 : 1.2}"/>` + (g ? txt(x, y + 36, fmt(o.min + i * o.grad, dec), { t: 13, g: 700, a: 'middle' }) : ''); }
    c += fl(X(o.x), 6, X(o.x), y - 2, COUL.x, { ep: 2.6 }) + txt(W - 8, 30, svgTxt(o.unite, 13), { t: 13, g: 700, a: 'end' });
    return svg(W, H, c, `Échelle graduée de ${fmt(o.min)} à ${fmt(o.max)}, le repère indique ${fmt(o.x)}`);
  });
  Object.assign(INC, { TYPES_B, formuleB, partieB, figEchelle, GL, MOLL });
})();
