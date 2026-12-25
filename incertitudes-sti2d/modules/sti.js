/* ============================================================
   Situations de mesure de l'application « Incertitudes de mesure (STI2D) ».
   Remplace les mesures répétées INC.SERIES_A et les appareils INC.TYPE_B de incertitudes/modules/situations.js.
   INC.CALCULS    grandeurs calculées, pour l'outil numérique (outil.js) :
     { id, titre, G, unite, formule, desc, calc(v),
       gr: [{ id, nom, unite, x, u, d (précision Δ, facultative), xt, ut, dt (textes), src (comment on l'a mesurée) }],
       faible (grandeur qui pèse le plus), bon, faux (propositions d'amélioration), pourquoi }
   INC.PHRASES    questions relevées dans des sujets de bac STI2D : { t, b } avec b = 'u', 'e', 'z'
   INC.COMPARER   comparaisons à une valeur de référence : { id, t, dem, n, x, r, u, U, d, nr, nx, oui, non }
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fr, rac, WM2 } = INC, MS = 'm·s<sup>−1</sup>', KWH = 'kWh';

  INC.SERIES_A = [
    { id: 'u', gr: 'U', moy: 'Ū', unite: 'V', mu: 12.6, s: .05, dec: 2, pas: .01, txt: n => `On mesure ${n} fois la tension à vide U d'une batterie :` },
    { id: 'l', gr: 'L', moy: 'L̄', unite: 'dB', mu: 78.4, s: 1.3, dec: 1, pas: .1, txt: n => `Au passage d'un train, on mesure ${n} fois le niveau sonore L :` },
    { id: 'i', gr: 'I', moy: 'Ī', unite: 'A', mu: 8.92, s: .07, dec: 2, pas: .01, txt: n => `On mesure ${n} fois l'intensité I fournie par un panneau photovoltaïque :` },
    { id: 't', gr: 'T', moy: 'T̄', unite: '°C', mu: 21.4, s: .35, dec: 1, pas: .1, txt: n => `On relève la température T de l'eau d'un bassin en ${n} endroits :` },
    { id: 'dt', gr: 'Δt', moy: 'Δt<sub>moy</sub>', unite: 's', mu: 3.62, s: .09, dec: 2, pas: .01, txt: n => `On chronomètre ${n} fois la durée Δt de descente d'un monte-charge :` },
    { id: 'm', gr: 'm', moy: 'm̄', unite: 'g', mu: 18.35, s: .12, dec: 2, pas: .01, txt: n => `On pèse ${n} échantillons de granulés de bois, prélevés avec la même dose :` },
  ];
  const R3 = Math.sqrt(3);
  INC.TYPE_B = [
    { id: 'thermo', nom: 'un thermomètre', gr: 'T', unite: '°C', x: 80.5, fournie: true, donnee: 'précision de la notice : 0,5 °C', formule: fr('précision', rac('3')), h: '0,5', b: 3, u: .5 / R3 },
    { id: 'sono', nom: 'un sonomètre', gr: 'L', unite: 'dB', x: 72.4, fournie: true, donnee: 'précision de la notice : Δ = 1,5 dB', formule: fr('Δ', rac('3')), h: '1,5', b: 3, u: 1.5 / R3 },
    { id: 'telemetre', nom: 'un télémètre laser', gr: 'd', unite: 'mm', x: 3482, fournie: true, donnee: 'précision de la notice : Δ = 2 mm', formule: fr('Δ', rac('3')), h: '2', b: 3, u: 2 / R3 },
    { id: 'regle', nom: 'une règle graduée au millimètre', gr: 'L', unite: 'mm', x: 143, fournie: true, donnee: '1 graduation = 1 mm (deux lectures : le zéro et l\'autre bout)', formule: fr('graduation', rac('6')), h: '1', b: 6, u: 1 / Math.sqrt(6) },
    { id: 'thermoG', nom: 'un thermomètre gradué tous les 0,5 °C', gr: 'T', unite: '°C', x: 21.5, fournie: false, donnee: '1 graduation = 0,5 °C', formule: fr('graduation', rac('3')), h: '0,5', b: 3, u: .5 / R3 },
    { id: 'mano', nom: 'un manomètre gradué tous les 0,1 bar', gr: 'p', unite: 'bar', x: 2.6, fournie: false, donnee: '1 graduation = 0,1 bar', formule: fr('graduation', rac('3')), h: '0,1', b: 3, u: .1 / R3 },
    { id: 'eprouvette', nom: 'une éprouvette graduée tous les 1 mL', gr: 'V', unite: 'mL', x: 46, fournie: false, donnee: '1 graduation = 1 mL', formule: fr('graduation', rac('3')), h: '1', b: 3, u: 1 / R3 },
    { id: 'dynamometre', nom: 'un dynamomètre gradué tous les 0,2 N', gr: 'F', unite: 'N', x: 3.4, fournie: false, donnee: '1 graduation = 0,2 N', formule: fr('graduation', rac('3')), h: '0,2', b: 3, u: .2 / R3 },
  ];

  INC.CALCULS = [
    { id: 'puissance', titre: 'Puissance électrique', G: 'P', unite: 'W', formule: 'P = U × I', desc: 'On mesure la tension et l\'intensité aux bornes d\'un petit moteur.', calc: v => v.U * v.I,
      gr: [{ id: 'U', nom: 'U', unite: 'V', x: 12.47, u: .053, d: .092, xt: '12,47', ut: '0,053', dt: '0,092', src: 'voltmètre' }, { id: 'I', nom: 'I', unite: 'A', x: 2.45, u: .057, d: .099, xt: '2,45', ut: '0,057', dt: '0,099', src: 'ampèremètre' }],
      faible: 'I', bon: 'Prendre un ampèremètre plus précis.', faux: ['Prendre un voltmètre plus précis.', 'Garder plus de décimales dans le calcul de P.'], pourquoi: 'L\'intensité pèse le plus : c\'est sur elle qu\'il faut agir.' },
    { id: 'vitesse', titre: 'Vitesse moyenne', G: 'v', unite: MS, formule: `v = ${fr('d', 'Δt')}`, desc: 'On chronomètre un véhicule électrique sur une distance d.', calc: v => v.d / v.dt,
      gr: [{ id: 'd', nom: 'd', unite: 'm', x: 50, u: .058, xt: '50,0', ut: '0,058', src: 'mètre ruban' }, { id: 'dt', nom: 'Δt', unite: 's', x: 3.62, u: .08, xt: '3,62', ut: '0,080', src: 'chronomètre' }],
      faible: 'dt', bon: 'Mesurer sur une distance de 200 m : la durée sera plus grande.', faux: ['Mesurer la distance au millimètre.', 'Mesurer sur une distance de 10 m.'], pourquoi: 'La durée pèse le plus. Avec une durée plus grande et le même chronomètre, u(Δt) pèse moins lourd.' },
    { id: 'resistance', titre: 'Résistance d\'un capteur', G: 'R', unite: 'Ω', formule: `R = ${fr('U', 'I')}`, desc: 'On mesure la tension aux bornes d\'un capteur et l\'intensité qui le traverse.', calc: v => v.U / v.I * 1000, note: 'L\'outil convertit lui-même les milliampères en ampères.',
      gr: [{ id: 'U', nom: 'U', unite: 'V', x: 5.02, u: .032, d: .055, xt: '5,02', ut: '0,032', dt: '0,055', src: 'voltmètre' }, { id: 'I', nom: 'I', unite: 'mA', x: 48.6, u: .72, d: 1.25, xt: '48,6', ut: '0,72', dt: '1,25', src: 'ampèremètre' }],
      faible: 'I', bon: 'Choisir un calibre plus petit pour l\'intensité.', faux: ['Prendre un voltmètre plus précis.', 'Arrondir R à l\'unité.'], pourquoi: 'L\'intensité pèse le plus. Sur un calibre plus petit, un digit vaut moins.' },
    { id: 'chaleur', titre: 'Énergie pour chauffer de l\'eau', G: 'Q', unite: 'kJ', formule: 'Q = m × c × ΔT', desc: 'On chauffe une masse m d\'eau dans une bouilloire. On donne c = 4,18 kJ·kg<sup>−1</sup>·°C<sup>−1</sup>, sans incertitude.', calc: v => v.m * 4.18 * v.T,
      gr: [{ id: 'm', nom: 'm', unite: 'kg', x: .85, u: .0029, xt: '0,850', ut: '0,0029', src: 'balance' }, { id: 'T', nom: 'ΔT', unite: '°C', x: 14.6, u: .41, d: .71, xt: '14,6', ut: '0,41', dt: '0,71', src: 'thermomètre' }],
      faible: 'T', bon: 'Chauffer plus longtemps, pour avoir un écart de température plus grand.', faux: ['Prendre une balance plus précise.', 'Chauffer moins longtemps.'], pourquoi: 'L\'écart de température pèse le plus : plus il est grand, moins les 0,41 °C comptent.' },
    { id: 'rendement', titre: 'Rendement d\'un moteur', G: 'η', unite: '', formule: `η = ${fr('P<sub>u</sub>', 'P<sub>a</sub>')}`, desc: 'P<sub>u</sub> est la puissance utile du moteur, P<sub>a</sub> la puissance électrique absorbée.', calc: v => v.u / v.a,
      gr: [{ id: 'u', nom: 'P<sub>u</sub>', unite: 'W', x: 182, u: 6, xt: '182', ut: '6,0', src: 'banc d\'essai' }, { id: 'a', nom: 'P<sub>a</sub>', unite: 'W', x: 245, u: 2.9, d: 5, xt: '245', ut: '2,9', dt: '5,0', src: 'wattmètre' }],
      faible: 'u', bon: 'Mieux mesurer la puissance utile P<sub>u</sub>.', faux: ['Prendre un wattmètre plus précis.', 'Écrire η avec quatre décimales.'], pourquoi: 'La puissance utile pèse le plus.' },
    { id: 'panneau', titre: 'Rendement d\'un panneau solaire', G: 'η', unite: '', formule: `η = ${fr('P', 'E × S')}`, desc: 'P est la puissance électrique, E l\'éclairement reçu, S la surface du panneau.', calc: v => v.P / (v.E * v.S),
      gr: [{ id: 'P', nom: 'P', unite: 'W', x: 212, u: 3.2, xt: '212', ut: '3,2', src: 'wattmètre' }, { id: 'E', nom: 'E', unite: WM2, x: 845, u: 28, d: 48, xt: '845', ut: '28', dt: '48', src: 'solarimètre' }, { id: 'S', nom: 'S', unite: 'm<sup>2</sup>', x: 1.65, u: .006, xt: '1,650', ut: '0,0060', src: 'mètre ruban' }],
      faible: 'E', bon: 'Prendre un solarimètre plus précis.', faux: ['Mesurer la surface au dixième de millimètre.', 'Prendre un wattmètre plus précis.'], pourquoi: 'L\'éclairement pèse le plus.' },
  ];
  INC.calcul = id => INC.CALCULS.find(c => c.id === id);

  // formulations relevées dans des sujets de bac : u, calculer l'incertitude-type ; e, écrire le résultat ; z, comparer à une valeur de référence
  INC.PHRASES = [
    { t: 'Estimer l\'écart entre la valeur moyenne et la valeur du constructeur en nombre d\'incertitudes-types.', b: 'z' },
    { t: 'En déduire si ces deux valeurs sont compatibles.', b: 'z' },
    { t: 'Vérifier la compatibilité du rendement expérimental avec le rendement de référence.', b: 'z' },
    { t: 'Discuter l\'accord entre le modèle et la mesure.', b: 'z' },
    { t: 'Comparer à la valeur de référence et conclure sur la conformité de la batterie.', b: 'z' },
    { t: 'En utilisant la notice du thermomètre, déterminer l\'incertitude-type u(T).', b: 'u' },
    { t: 'Déterminer la précision Δ du wattmètre et u(P).', b: 'u' },
    { t: 'Évaluer l\'incertitude-type de type A.', b: 'u' },
    { t: 'Écrire la température initiale avec l\'incertitude-type associée et l\'unité.', b: 'e' },
    { t: 'Écrire le résultat en justifiant le nombre de chiffres significatifs.', b: 'e' },
    { t: 'Donner la plage de valeurs attendue, avec un nombre adapté de chiffres significatifs.', b: 'e' },
  ];

  INC.COMPARER = [
    { id: 'batterie', t: 'La batterie d\'un robot doit avoir une tension à vide de 12,60 V. On mesure 12,52 V avec u(U) = 0,03 V.', dem: 'Conclure sur la conformité de la batterie.', n: 'U', x: 12.52, r: 12.6, u: .03, U: 'V', d: 2, nr: 'la valeur attendue', nx: 'la valeur mesurée', oui: 'La batterie est conforme.', non: 'La batterie n\'est pas conforme.' },
    { id: 'icc', t: 'Le constructeur d\'un panneau photovoltaïque annonce I<sub>cc</sub> = 8,95 A. La moyenne des mesures est 8,87 A, avec u(I<sub>cc</sub>) = 0,05 A.', dem: 'Estimer l\'écart entre la valeur moyenne et la valeur du constructeur en nombre d\'incertitudes-types. En déduire si ces deux valeurs sont compatibles.', n: 'I<sub>cc</sub>', x: 8.87, r: 8.95, u: .05, U: 'A', d: 2, nr: 'la valeur du constructeur', nx: 'la moyenne des mesures', oui: 'Les deux valeurs sont compatibles.', non: 'Les deux valeurs ne sont pas compatibles.' },
    { id: 'electro', t: 'Le rendement de référence d\'un électrolyseur est 68 %. On mesure un rendement de 62 %, avec u(η) = 5 %.', dem: 'Vérifier la compatibilité du rendement expérimental avec le rendement de référence.', n: 'η', x: 62, r: 68, u: 5, U: '%', d: 0, nr: 'le rendement de référence', nx: 'le rendement expérimental', oui: 'Le rendement expérimental est compatible avec le rendement de référence.', non: 'Le rendement expérimental n\'est pas compatible avec le rendement de référence.' },
    { id: 'modele', t: `Un modèle prévoit une énergie consommée de 4,8 ${KWH}. Le compteur mesure 5,4 ${KWH}, avec u(E) = 0,2 ${KWH}.`, dem: 'Discuter l\'accord entre le modèle et la mesure.', n: 'E', x: 5.4, r: 4.8, u: .2, U: KWH, d: 1, nr: 'la valeur du modèle', nx: 'la valeur mesurée', oui: 'Le modèle est en accord avec la mesure.', non: 'Le modèle n\'est pas en accord avec la mesure.' },
    { id: 'son', t: `On mesure une vitesse du son de 346 ${MS}, avec u(v) = 4 ${MS}. La valeur de référence est 340 ${MS}.`, dem: 'La mesure est-elle validée ?', n: 'v', x: 346, r: 340, u: 4, U: MS, d: 0, nr: 'la valeur de référence', nx: 'la valeur mesurée', oui: 'La mesure est validée.', non: 'La mesure n\'est pas validée.' },
    { id: 'poele', t: 'La notice d\'un poêle à granulés annonce une puissance de 1 265 W pour la résistance d\'allumage. Un wattmètre mesure 1 235 W, avec u(P) = 10 W.', dem: 'Comparer la puissance mesurée à celle de la notice.', n: 'P', x: 1235, r: 1265, u: 10, U: 'W', d: 0, nr: 'la valeur de la notice', nx: 'la valeur mesurée', oui: 'La puissance mesurée est en accord avec la notice.', non: 'La puissance mesurée n\'est pas en accord avec la notice.' },
    { id: 'isolant', t: 'Un isolant est vendu avec une conductivité thermique λ = 0,040 W·m<sup>−1</sup>·K<sup>−1</sup>. On mesure 0,043 W·m<sup>−1</sup>·K<sup>−1</sup>, avec u(λ) = 0,002 W·m<sup>−1</sup>·K<sup>−1</sup>.', dem: 'La valeur annoncée par le fabricant est-elle confirmée ?', n: 'λ', x: .043, r: .04, u: .002, U: 'W·m<sup>−1</sup>·K<sup>−1</sup>', d: 3, nr: 'la valeur du fabricant', nx: 'la valeur mesurée', oui: 'La mesure confirme la valeur annoncée.', non: 'La mesure ne confirme pas la valeur annoncée.' },
    { id: 'resistance', t: 'Une résistance est marquée 100,0 Ω. On mesure 104,2 Ω, avec u(R) = 1,5 Ω.', dem: 'La valeur marquée et la valeur mesurée sont-elles compatibles ?', n: 'R', x: 104.2, r: 100, u: 1.5, U: 'Ω', d: 1, nr: 'la valeur marquée', nx: 'la valeur mesurée', oui: 'Les deux valeurs sont compatibles.', non: 'Les deux valeurs ne sont pas compatibles.' },
  ];
})();
