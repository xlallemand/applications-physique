/* ============================================================
   Exercices du module 5 (application « Incertitudes de mesure (1re spé) »).
   Même format que incertitudes/modules/exercices.js : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] }.
     1. distance focale : histogramme, moyenne, écart-type     2. sérum glucosé : type A, écriture, barre
     3. célérité du son : comparer deux protocoles             4. fiole ou éprouvette : type B, choisir la verrerie
     5. identifier un solide : type B, valeur de référence dans la barre     6. trois groupes et un titrage
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fq, fr, rac, demo, fmt, proche, MS, GL, MOLL, P95, SIG, figBarre, figHisto, figEchelle, stats, partieHisto, partieBarre, partieConclure, partiesSerie, ecrireSerie, ecrireU } = INC;
  const vals = (v0, pas, n) => Array.from({ length: n }, (_, i) => +(v0 + i * pas).toFixed(6));
  // u = a / √3, formule fournie
  const typeB = (q, gr, a, U) => fq.nombre(q, `u(${gr}) =`, a / Math.sqrt(3), U, { signe: false, calc: true, tol: INC.tolU(a / Math.sqrt(3)), affiche: ecrireU(a / Math.sqrt(3)), diag: v => (proche(v, a / 3, .02) ? 'Divise par √3, pas par 3.' : proche(v, a, .01) ? 'C\'est la valeur de départ : divise-la par √3.' : ''), solution: demo([`u(${gr}) = ${fr(fmt(a), rac('3'))}`, `= ${ecrireU(a / Math.sqrt(3))} ${U}`]) });

  /* ---------- 1. Distance focale ---------- */
  const L1 = [20.1, 19.9, 20.0, 20.2, 20.0, 19.8, 20.1, 20.0, 20.1, 20.0], S1 = stats(L1);
  const ex1 = { id: '1', groupe: 'a', titre: 'La distance focale d\'une lentille', desc: 'Construire l\'histogramme, trouver la moyenne et l\'écart-type',
    contexte: `<p>Dix groupes mesurent la distance focale f ' de la même lentille.</p>${ecrireSerie(L1, 1)}<p class="er-petit">Valeurs en cm, n = 10.</p>`,
    parties: () => [partieHisto({ L: L1, vals: vals(19.8, .1, 5), dec: 1, nom: 'f \'', unite: 'cm' })].concat(partiesSerie(S1, { unite: 'cm', nom: 'f \'', moy: 'f̄ \'', dec: 1 }).slice(0, 2), [
      fq.choix('Pourquoi les groupes ne trouvent-ils pas tous la même valeur ?', [o('n', 'La position de l\'image nette et la lecture sur le banc varient d\'un groupe à l\'autre.'), o('l', 'La distance focale de la lentille change à chaque mesure.'), o('f', 'Un seul groupe a bien travaillé.')], 'n', { colonne: true, indices: { l: 'C\'est la même lentille : sa distance focale ne change pas.', f: 'Même une mesure bien faite varie.' }, solution: '<p>C\'est la variabilité de la mesure.</p>' })]) };

  /* ---------- 2. Sérum glucosé ---------- */
  const L2 = [48.9, 50.6, 48.4, 49.7, 51.0, 48.6, 49.4, 50.4, 48.8], S2 = stats(L2), C2 = { n: 'c<sub>m</sub>', x: 49.5, u: .3, r: 50, U: GL, d: 1, oui: 'Le sérum est en accord avec son étiquette.', non: '' };
  const ex2 = { id: '2', groupe: 'a', titre: 'Un sérum glucosé', desc: 'Évaluation de type A complète, puis comparaison à l\'étiquette',
    contexte: `<p>Neuf groupes déterminent la concentration en masse c<sub>m</sub> en glucose d'un sérum.</p>${ecrireSerie(L2, 1)}<p class="er-petit">Valeurs en ${GL}, n = 9.</p><p>Étiquette : 50,0 ${GL}.</p>`,
    parties: () => partiesSerie(S2, { unite: GL, nom: 'c<sub>m</sub>', moy: 'c̄<sub>m</sub>', dec: 1 }).concat([
      { type: 'resultat', q: 'Écris le résultat.', nom: 'c<sub>m</sub>', x: S2.moy, u: S2.u, unite: GL, solution: `<p class="inc-res">${INC.resultat('c<sub>m</sub>', S2.moy, S2.u, GL)}</p>` },
      partieBarre(C2, { q: `Pour le graphique, on arrondit : c<sub>m</sub> = 49,5 ${GL} et u(c<sub>m</sub>) = 0,3 ${GL}. Place les deux bouts de la barre : <b>2 u(c<sub>m</sub>)</b> de chaque côté.` }),
      partieConclure(C2, 'La mesure est-elle compatible avec l\'étiquette ?')]) };

  /* ---------- 3. Célérité du son ---------- */
  const V3 = vals(328, 4, 7), A3 = [1, 2, 3, 4, 3, 2, 1], B3 = [0, 0, 4, 9, 3, 0, 0];
  const ex3 = { id: '3', groupe: 'a', titre: 'La célérité du son', desc: 'Comparer deux protocoles, puis augmenter le nombre de mesures',
    contexte: `<p>On mesure 16 fois la célérité v du son, avec deux micros placés à 0,50 m, puis à 1,50 m l'un de l'autre.</p><div class="inc-figs2">${[['Micros à 0,50 m', A3], ['Micros à 1,50 m', B3]].map(x => figHisto({ vals: V3, eff: x[1], dec: 0, nom: 'v', unite: MS, titre: x[0], max: 9, haut: 210 })).join('')}</div><p>Écarts-types : 6,5 ${MS} et 2,7 ${MS}.</p>`,
    parties: () => [
      { type: 'grille', q: 'Associe chaque écart-type à un protocole.', options: [o('p', `2,7 ${MS}`), o('g', `6,5 ${MS}`)], lignes: [{ id: 'a', label: 'Micros à 0,50 m', bonne: 'g', indice: 'Histogramme large : grand écart-type.' }, { id: 'b', label: 'Micros à 1,50 m', bonne: 'p', indice: 'Histogramme étroit : petit écart-type.' }], solution: '<p>Plus l\'histogramme est large, plus l\'écart-type est grand.</p>' },
      fq.nombre('Micros à 1,50 m : calcule l\'incertitude-type de la moyenne.', 'u(v̄) =', 2.7 / 4, MS, { signe: false, calc: true, rel: .03, affiche: '0,68', diag: v => (proche(v, 2.7 / 16, .03) ? 'Divise par √16, pas par 16.' : proche(v, 6.5 / 4, .03) ? 'C\'est l\'incertitude-type de l\'autre protocole.' : proche(v, 2.7, .01) ? 'C\'est l\'écart-type, donc l\'incertitude-type d\'une seule mesure : divise-le par √n.' : ''), solution: demo([`u(v̄) = ${fr(SIG, rac('n'))}`, `= ${fr('2,7', rac('16'))}`, `= 0,68 ${MS}`]) }),
      fq.choix('Pourquoi éloigner les micros réduit-il la dispersion ?', [o('e', 'L\'erreur de lecture sur la durée est petite devant une durée plus longue.'), o('v', 'Le son va plus vite sur une plus grande distance.'), o('n', 'On fait plus de mesures.')], 'e', { colonne: true, indices: { v: 'La célérité du son ne dépend pas de la distance entre les micros.', n: 'Il y a 16 mesures dans les deux cas.' }, solution: '<p>Le protocole change la dispersion, pas la célérité.</p>' }),
      fq.choix('Sans changer de protocole, comment diminuer encore l\'incertitude-type de la moyenne ?', [o('n', 'Faire plus de mesures.'), o('m', 'Garder seulement les mesures proches de la moyenne.'), o('c', 'Écrire plus de chiffres après la virgule.')], 'n', { colonne: true, indices: { m: 'On n\'a pas le droit d\'écarter des mesures parce qu\'elles dérangent.', c: 'Les chiffres écrits ne changent pas la précision de la mesure.' }, solution: '<p>On divise l\'écart-type par √n : plus n est grand, plus u(v̄) est petite.</p>' })] };

  /* ---------- 4. Fiole ou éprouvette ---------- */
  const L4 = [{ x: 50, u: 1 / Math.sqrt(3), nom: 'éprouvette' }, { x: 50, u: .06 / Math.sqrt(3), nom: 'fiole jaugée' }];
  const ex4 = { id: '4', groupe: 'b', titre: 'Préparer une solution', desc: 'Évaluation de type B : quelle verrerie choisir ?',
    contexte: `<p>On veut préparer 50 mL de solution. On hésite entre une éprouvette graduée et une fiole jaugée.</p>${figEchelle({ min: 45, max: 55, grad: 1, num: 5, x: 50, unite: 'mL' })}<p class="inc-legende">Graduations de l'éprouvette</p><p>Fiole jaugée : tolérance t = 0,06 mL.</p><p>Formules fournies : u(V) = ${fr('graduation', rac('3'))} et u(V) = ${fr('t', rac('3'))}</p>`,
    parties: () => [
      fq.choix('On ne mesure le volume qu\'une fois. Quelle évaluation faire ?', [o('a', 'type A'), o('b', 'type B')], 'b', { melanger: false, indices: { a: 'Le type A demande plusieurs mesures.' }, solution: '<p>Une seule mesure : type B.</p>' }),
      typeB('Calcule u(V) pour l\'éprouvette.', 'V', 1, 'mL'), typeB('Calcule u(V) pour la fiole jaugée.', 'V', .06, 'mL'),
      { type: 'resultat', q: 'Écris le volume mesuré avec la fiole jaugée.', nom: 'V', x: 50, u: .06 / Math.sqrt(3), unite: 'mL', solution: '<p class="inc-res">V = 50,000 mL avec l\'incertitude-type u(V) = 0,035 mL</p>' },
      Object.assign(fq.choix('Quelle verrerie choisir ?', [o('e', 'l\'éprouvette'), o('f', 'la fiole jaugée')], 'f', { melanger: false, indice: 'Compare la longueur des deux barres.', solution: '<p>Sa barre est presque réduite à un point : elle est bien plus précise.</p>' }), { figure: z => { z.innerHTML = figBarre({ lignes: L4, nom: 'V', unite: 'mL', pct: false }) + `<p class="inc-legende">Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`; } })] };

  /* ---------- 5. Identifier un solide ---------- */
  const C5 = { n: 'θ', x: 121.5, u: .6, U: '°C', d: 1 }, R5 = [{ v: 114.3, nom: 'acétanilide' }, { v: 122.4, nom: 'acide benzoïque' }, { v: 135, nom: 'aspirine' }];
  const ex5 = { id: '5', groupe: 'b', titre: 'Identifier un solide', desc: 'Type B, puis chercher quelle valeur de référence est dans la barre',
    contexte: '<p>On mesure une fois la température de fusion d\'un solide blanc avec un appareil numérique : θ = 121,5 °C.</p><p>Notice : précision Δ = 1 °C.</p><p>Températures de fusion : acétanilide 114,3 °C ; acide benzoïque 122,4 °C ; aspirine 135 °C.</p>',
    parties: () => [
      typeB(`Formule fournie : u(θ) = ${fr('Δ', rac('3'))}. Calcule l'incertitude-type.`, 'θ', 1, '°C'),
      partieBarre(C5, { q: 'On arrondit : u(θ) = 0,6 °C. Place les deux bouts de la barre : <b>2 u(θ)</b> de chaque côté.' }),
      Object.assign(fq.choix('Quel est sans doute ce solide ?', R5.map((r, i) => o('r' + i, r.nom)), 'r1', { melanger: false, indice: 'Un seul trait pointillé traverse la barre.', solution: '<p>Seule la valeur de l\'acide benzoïque est dans la barre.</p>' }), { figure: z => { z.innerHTML = figBarre({ x: 121.5, u: .6, nom: 'θ', unite: '°C', refs: R5 }); } }),
      fq.choix('Un autre groupe trouve 118 °C pour le même solide, avec la même incertitude-type. Quelle explication retenir ?', [o('i', 'Son échantillon n\'est pas pur, ou encore humide.'), o('v', 'C\'est la variabilité normale de la mesure.'), o('a', 'Son solide est de l\'acétanilide.')], 'i', { colonne: true, indices: { v: '118 °C est à 4,4 °C de la référence, bien plus que 2 u(θ) = 1,2 °C.', a: 'L\'énoncé dit que c\'est le même solide.' }, solution: '<p>Une impureté abaisse la température de fusion.</p>' })] };

  /* ---------- 6. Trois groupes et un titrage ---------- */
  const L6 = [{ x: .101, u: .002, nom: 'groupe A' }, { x: .11, u: .003, nom: 'groupe B' }, { x: .106, u: .005, nom: 'groupe C' }];
  const ex6 = { id: '6', groupe: 'b', titre: 'Trois groupes et un titrage', desc: 'Comparer trois mesures sur le même graphique, chercher une erreur',
    contexte: `<p>Trois groupes titrent la même solution de diiode, de concentration de référence 0,100 ${MOLL}.</p>${figBarre({ lignes: L6, ref: .1, nom: 'c', unite: MOLL, pct: false })}<p class="inc-legende">Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`,
    parties: () => [
      { type: 'grille', q: 'La mesure est-elle compatible avec la valeur de référence ?', options: [o('o', 'compatible'), o('n', 'non compatible')], lignes: L6.map((l, i) => ({ id: i, label: INC.cap(l.nom), bonne: Math.abs(l.x - .1) <= 2 * l.u ? 'o' : 'n', indice: `${INC.cap(l.nom)} : le trait pointillé traverse-t-il la barre ?` })), solution: '<p>Seule la barre du groupe B ne contient pas la valeur de référence.</p>' },
      fq.choix('Quel groupe a la mesure la plus précise ?', L6.map((l, i) => o('g' + i, l.nom)), 'g0', { melanger: false, indice: 'Cherche la barre la plus courte.', solution: '<p>Le groupe A a la plus petite incertitude-type.</p>' }),
      fq.choix('Le groupe B trouve une concentration trop grande. Quelle erreur l\'explique ?', [o('d', 'Il a dépassé l\'équivalence : le volume versé est trop grand.'), o('p', 'Il a prélevé trop peu de solution à titrer.'), o('v', 'Il a arrêté la burette avant l\'équivalence.')], 'd', { colonne: true, indices: { p: 'Moins de solution à titrer : le volume équivalent serait plus petit, donc la concentration aussi.', v: 'Un volume versé trop petit donnerait une concentration trop petite.' }, solution: '<p>Un volume équivalent trop grand donne une concentration trop grande.</p>' }),
      fq.choix('Le groupe C est compatible. Que dire de sa mesure ?', [o('m', 'Elle est compatible, mais moins précise que celle du groupe A.'), o('e', 'Elle est aussi bonne que celle du groupe A.'), o('f', 'Elle est fausse.')], 'm', { colonne: true, indices: { e: 'Compare la longueur des barres.', f: 'La valeur de référence est dans sa barre.' }, solution: '<p>Une barre longue contient plus facilement la valeur de référence.</p>' })] };

  INC.GROUPES_EX = [{ id: 'a', titre: 'Plusieurs mesures : type A' }, { id: 'b', titre: 'Une seule mesure, comparaison' }];
  INC.EXERCICES = [ex1, ex2, ex3, ex4, ex5, ex6];
})();
