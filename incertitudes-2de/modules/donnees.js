/* ============================================================
   Situations de l'application « Incertitudes de mesure (2de) » : cours (étapes incertitudes/modules/etapes.js) et
   séries (incertitudes/modules/banque.js).
   INC.HISTOS      contextes d'histogrammes : première valeur v0, pas entre deux valeurs, dec (décimales)
   INC.SERIES_A    séries à traiter à la calculatrice ; INC.TAILLES : nombres de mesures
   INC.REFS        comparaisons à une valeur de référence (t : énoncé, m : même énoncé sans la référence) ;
                   l'écart n'est jamais proche de 2 u(x), pour que le graphique tranche nettement
   INC.GROUPES     trois groupes et une valeur de référence ; INC.RESULTATS : résultats à écrire
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC, MS = INC.MS, NKG = 'N·kg<sup>−1</sup>', GML = 'g·mL<sup>−1</sup>';
  INC.HISTOS = [
    { nom: 'L', unite: 'cm', v0: 29.5, pas: .1, dec: 1, txt: 'Une classe mesure la longueur L d\'une feuille de papier.', txt2: 'Deux groupes mesurent la longueur L de la même feuille.', txt4: 'On mesure quatre fois la longueur L d\'une feuille.' },
    { nom: 'T', unite: 's', v0: 1.36, pas: .02, dec: 2, txt: 'Une classe mesure la période T d\'un pendule.', txt2: 'Deux groupes mesurent la période T du même pendule.', txt4: 'On mesure quatre fois la période T d\'un pendule.' },
    { nom: 'V', unite: 'mL', v0: 48, pas: 1, dec: 0, txt: 'Une classe mesure le volume V d\'eau contenu dans un verre.', txt2: 'Deux groupes mesurent plusieurs fois le même volume V d\'eau.', txt4: 'On mesure quatre fois le même volume V d\'eau.' },
    { nom: 'm', unite: 'g', v0: 24.8, pas: .1, dec: 1, txt: 'Une classe pèse le même caillou, de masse m.', txt2: 'Deux groupes pèsent plusieurs fois le même caillou, de masse m.', txt4: 'On pèse quatre fois le même caillou, de masse m.' },
    { nom: 'θ', unite: '°C', v0: 19.5, pas: .5, dec: 1, txt: 'Une classe mesure la température θ de la même eau.', txt2: 'Deux groupes mesurent la température θ de la même eau.', txt4: 'On mesure quatre fois la température θ de la même eau.' },
    { nom: 'Δt', unite: 's', v0: .58, pas: .01, dec: 2, txt: 'Une classe chronomètre la durée Δt de chute d\'une bille.', txt2: 'Deux groupes chronomètrent la durée Δt de chute de la même bille.', txt4: 'On chronomètre quatre fois la durée Δt de chute d\'une bille.' },
  ];
  INC.SERIES_A = [
    { id: 'T', gr: 'T', moy: 'T̄', unite: 's', mu: 1.42, s: .035, dec: 2, pas: .01, txt: n => `On mesure ${n} fois la période T d'un pendule avec un chronomètre :` },
    { id: 'v', gr: 'v', moy: 'v̄', unite: MS, mu: 341, s: 4.5, dec: 0, pas: 1, txt: n => `On mesure ${n} fois la vitesse v du son dans l'air :` },
    { id: 'm', gr: 'm', moy: 'm̄', unite: 'g', mu: 5.18, s: .025, dec: 2, pas: .01, txt: n => `On pèse ${n} fois une cuillère rase de sel, de masse m :` },
    { id: 'V', gr: 'V', moy: 'V̄', unite: 'mL', mu: 20.1, s: .22, dec: 1, pas: .1, txt: n => `On prélève ${n} fois 20 mL d'eau à l'éprouvette, puis on mesure le volume V :` },
    { id: 'L', gr: 'L', moy: 'L̄', unite: 'cm', mu: 120.4, s: .25, dec: 1, pas: .1, txt: n => `${n} groupes mesurent la longueur L de la même table :` },
  ];
  INC.TAILLES = [6, 8, 10];
  // un nombre et son unité restent sur la même ligne
  const R = (id, debut, ref, x) => { const c = s => s.replace(/(\d) /g, '$1\u00a0'); return Object.assign({ id, m: c(debut), t: `${c(debut)}</p><p>${c(ref)}` }, x); };
  INC.REFS = [
    R('son', `On mesure la vitesse du son dans l'air : v = 336 ${MS}, avec u(v) = 4 ${MS}.`, `Valeur de référence : 340 ${MS}.`, { n: 'v', x: 336, u: 4, r: 340, U: MS, d: 0, oui: 'La mesure est en accord avec la valeur connue.', non: '' }),
    R('ethanol', `On mesure la masse volumique de l'éthanol : ρ = 0,785 ${GML}, avec u(ρ) = 0,006 ${GML}.`, `Valeur de référence : 0,789 ${GML}.`, { n: 'ρ', x: .785, u: .006, r: .789, U: GML, d: 3, oui: 'Le liquide peut bien être de l\'éthanol.', non: '' }),
    R('pendule', 'On mesure la période d\'un pendule : T = 1,45 s, avec u(T) = 0,02 s.', 'Valeur de référence : 1,42 s.', { n: 'T', x: 1.45, u: .02, r: 1.42, U: 's', d: 2, oui: 'La mesure est en accord avec la valeur calculée pour ce pendule.', non: '' }),
    R('canette', 'On mesure le volume de soda d\'une canette : V = 324 mL, avec u(V) = 4 mL.', 'Volume écrit sur l\'étiquette : 330 mL.', { n: 'V', x: 324, u: 4, r: 330, U: 'mL', d: 0, oui: 'La mesure est en accord avec l\'étiquette.', non: '' }),
    R('g', `On mesure l'intensité de la pesanteur : g = 9,7 ${NKG}, avec u(g) = 0,1 ${NKG}.`, `Valeur de référence : 9,8 ${NKG}.`, { n: 'g', x: 9.7, u: .1, r: 9.8, U: NKG, d: 1, oui: 'La mesure est en accord avec la valeur connue.', non: '' }),
    R('alu', `On mesure la masse volumique d'un cube gris : ρ = 2,58 ${GML}, avec u(ρ) = 0,03 ${GML}.`, `Valeur de référence pour l'aluminium : 2,70 ${GML}.`, { n: 'ρ', x: 2.58, u: .03, r: 2.7, U: GML, d: 2, oui: '', non: 'Le cube n\'est sans doute pas en aluminium pur, ou une des mesures est faussée.' }),
    R('eau', 'On mesure la température d\'ébullition de l\'eau : θ = 98,6 °C, avec u(θ) = 0,4 °C.', 'Valeur de référence : 100,0 °C.', { n: 'θ', x: 98.6, u: .4, r: 100, U: '°C', d: 1, oui: '', non: 'Le thermomètre est peut-être mal réglé, ou la pression est plus faible (en altitude).' }),
    R('stearique', 'On mesure la température de fusion d\'un échantillon d\'acide stéarique : θ = 67,2 °C, avec u(θ) = 0,6 °C.', 'Valeur de référence : 69,3 °C.', { n: 'θ', x: 67.2, u: .6, r: 69.3, U: '°C', d: 1, oui: '', non: 'L\'échantillon n\'est sans doute pas pur.' }),
    R('cafe', 'On pèse le café d\'un paquet : m = 246 g, avec u(m) = 1 g.', 'Masse écrite sur le paquet : 250 g.', { n: 'm', x: 246, u: 1, r: 250, U: 'g', d: 0, oui: '', non: 'La masse n\'est pas celle de l\'étiquette, ou la balance est mal réglée.' }),
  ];
  INC.GROUPES = [
    { txt: 'Trois groupes mesurent le même volume d\'eau.', txt1: 'Un groupe mesure neuf fois le même volume d\'eau.', nom: 'V', unite: 'mL', ref: 50, lignes: [{ x: 49.7, u: .5 }, { x: 51.8, u: .3 }, { x: 48.9, u: .9 }] },
    { txt: 'Trois groupes mesurent la vitesse du son dans l\'air.', txt1: 'Un groupe mesure neuf fois la vitesse du son dans l\'air.', nom: 'v', unite: MS, ref: 340, lignes: [{ x: 343, u: 5 }, { x: 326, u: 4 }, { x: 352, u: 9 }] },
    { txt: 'Trois groupes mesurent la température d\'ébullition de l\'eau.', txt1: 'Un groupe mesure neuf fois la température d\'ébullition de l\'eau.', nom: 'θ', unite: '°C', ref: 100, lignes: [{ x: 99.4, u: .5 }, { x: 96.5, u: 1 }, { x: 101.6, u: 1.2 }] },
  ];
  INC.RESULTATS = [['m', 5.18347, .01528, 'g'], ['V', 24.6371, .1836, 'mL'], ['T', 1.4283, .0117, 's'], ['v', 338.64, 2.363, MS], ['θ', 21.4833, .2887, '°C'], ['L', 12.4571, .0634, 'cm'], ['U', 4.5127, .0346, 'V']];
  INC.NKG = NKG; INC.GML = GML;
})();
