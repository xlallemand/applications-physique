/* ============================================================
   Exercices du module 5 (application « Incertitudes de mesure (2de) »).
   Même format que incertitudes/modules/exercices.js : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] }.
     1. bécher ou éprouvette : lire deux histogrammes          2. période d'un pendule : histogramme, moyenne, écart-type
     3. vitesse du son : u (formule fournie), écriture, barre  4. métal inconnu : quelle valeur de référence est dans la barre ?
     5. trois groupes, trois récipients                        6. eau qui bout : mesure non compatible, chercher pourquoi
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fq, fr, rac, demo, fmt, proche, MS, GML, P95, figBarre, figHisto, stats, etaler, partieHisto, partieBarre, partieConclure, partiesSerie, ecrireSerie } = INC;
  const vals = (v0, pas, n) => Array.from({ length: n }, (_, i) => +(v0 + i * pas).toFixed(6));

  /* ---------- 1. Bécher ou éprouvette ---------- */
  const V1 = vals(45, 1, 9), B1 = [1, 1, 2, 1, 3, 1, 1, 1, 1], G1 = [0, 0, 0, 2, 7, 3, 0, 0, 0];
  const ex1 = { id: '1', groupe: 'a', titre: 'Bécher ou éprouvette ?', desc: 'Lire et comparer deux histogrammes',
    contexte: `<p>Douze élèves prélèvent 50 mL d'eau, d'abord avec un bécher, puis avec une éprouvette graduée. Chaque prélèvement est ensuite mesuré avec précision.</p><div class="inc-figs2">${[['Bécher', B1], ['Éprouvette graduée', G1]].map(x => figHisto({ vals: V1, eff: x[1], dec: 0, nom: 'V', unite: 'mL', titre: x[0], max: 7, haut: 210 })).join('')}</div>`,
    parties: () => [
      fq.nombre('Avec le bécher, combien de prélèvements font 49 mL ?', 'Nombre :', 3, '', { signe: false, tol: 0, indice: 'Lis la hauteur de la colonne 49 sur l\'axe de gauche.', solution: '<p>La colonne 49 monte jusqu\'à 3.</p>' }),
      fq.choix('Avec quel récipient les mesures sont-elles les plus dispersées ?', [o('b', 'le bécher'), o('e', 'l\'éprouvette graduée')], 'b', { melanger: false, indice: 'Cherche l\'histogramme le plus large.', solution: '<p>Bécher : de 45 mL à 53 mL.</p><p>Éprouvette : de 48 mL à 50 mL.</p>' }),
      { type: 'grille', q: 'Les deux écarts-types sont 0,7 mL et 2,4 mL. Associe-les.', options: [o('p', '0,7 mL'), o('g', '2,4 mL')], lignes: [{ id: 'b', label: 'Bécher', bonne: 'g', indice: 'Mesures étalées : grand écart-type.' }, { id: 'e', label: 'Éprouvette graduée', bonne: 'p', indice: 'Mesures resserrées : petit écart-type.' }], solution: '<p>Plus l\'histogramme est large, plus l\'écart-type est grand.</p>' },
      fq.choix('Que montre cette expérience ?', [o('i', 'L\'instrument choisi change la dispersion des mesures.'), o('e', 'Les élèves se sont trompés avec le bécher.'), o('n', 'Il faut toujours faire douze mesures.')], 'i', { colonne: true, indices: { e: 'Les graduations d\'un bécher ne sont qu\'indicatives : même bien utilisé, il est peu précis.', n: 'Le nombre de mesures est le même pour les deux récipients.' }, solution: '<p>Pour mesurer un volume, l\'éprouvette est plus précise que le bécher.</p>' })] };

  /* ---------- 2. Période d'un pendule ---------- */
  const L2 = [1.58, 1.62, 1.60, 1.60, 1.56, 1.62, 1.60, 1.58, 1.64, 1.60], S2 = stats(L2);
  const ex2 = { id: '2', groupe: 'a', titre: 'La période d\'un pendule', desc: 'Construire l\'histogramme, trouver la moyenne et l\'écart-type',
    contexte: `<p>Dix groupes mesurent la période T du même pendule.</p>${ecrireSerie(L2, 2)}<p class="er-petit">Valeurs en s, n = 10.</p>`,
    parties: () => [partieHisto({ L: L2, vals: vals(1.56, .02, 5), dec: 2, nom: 'T', unite: 's' })].concat(partiesSerie(S2, { unite: 's', nom: 'T', moy: 'T̄', dec: 2 }).slice(0, 2), [
      fq.choix('Chaque groupe a mesuré 10 oscillations, puis divisé par 10. Pourquoi ?', [o('p', 'L\'erreur due au temps de réaction est partagée entre les 10 oscillations.'), o('l', 'Le pendule ralentit au bout de 10 oscillations.'), o('m', 'Cela fait dix mesures différentes.')], 'p', { colonne: true, indices: { l: 'La période reste la même.', m: 'C\'est une seule mesure, de 10 oscillations.' }, solution: '<p>Avec ce protocole, les mesures sont moins dispersées.</p>' })]) };

  /* ---------- 3. Vitesse du son ---------- */
  const C3 = { n: 'v', x: 337, u: 2.5, r: 340, U: MS, d: 0, oui: 'La mesure est en accord avec la valeur de référence.', non: '' };
  const ex3 = { id: '3', groupe: 'b', titre: 'La vitesse du son', desc: 'Calculer une incertitude-type, écrire le résultat, comparer sur un graphique',
    contexte: `<p>Une classe mesure 16 fois la vitesse v du son dans l'air.</p><p>Moyenne : v̄ = 337,218 ${MS}</p><p>Écart-type : 9,84 ${MS}</p><p>Formule fournie, pour la moyenne de n mesures :</p><p class="ph-formule">u(v̄) = ${fr('écart-type', rac('n'))}</p>`,
    parties: () => [
      fq.nombre('Calcule l\'incertitude-type de la moyenne.', 'u(v̄) =', 2.46, MS, { signe: false, calc: true, rel: .025, affiche: '2,5', diag: v => (proche(v, .615, .02) ? 'Tu as divisé par 16. Divise par √16, qui vaut 4.' : proche(v, 9.84, .01) ? 'C\'est l\'écart-type, donc l\'incertitude-type d\'une seule mesure : divise-le par √16.' : ''), solution: demo([`u(v̄) = ${fr('9,84', rac('16'))}`, `= ${fr('9,84', '4')}`, `= 2,5 ${MS}`]) }),
      { type: 'resultat', q: 'Écris le résultat.', nom: 'v', x: 337.218, u: 2.46, unite: MS, solution: demo([`u(v) = 2,5 ${MS}`, '> 1 décimale :', `v = 337,2 ${MS}`]) },
      partieBarre(C3, { q: `Pour le graphique, on arrondit : v = 337 ${MS} et u(v) = 2,5 ${MS}. Place les deux bouts de la barre : <b>2 u(v)</b> de chaque côté.` }),
      partieConclure(C3, `Valeur de référence : 340 ${MS}. La mesure est-elle compatible ?`)] };

  /* ---------- 4. Métal inconnu ---------- */
  const C4 = { n: 'ρ', x: 8.42, u: .1, U: GML, d: 2 }, R4 = [{ v: 7.87, nom: 'fer' }, { v: 8.5, nom: 'laiton' }, { v: 8.96, nom: 'cuivre' }];
  const ex4 = { id: '4', groupe: 'b', titre: 'Un métal inconnu', desc: 'Identifier un métal avec sa masse volumique',
    contexte: `<p>On cherche le métal d'une vieille clé. On mesure sa masse m = 42,1 g et son volume V = 5,00 mL.</p><p>Valeurs de référence : fer 7,87 ${GML} ; laiton 8,50 ${GML} ; cuivre 8,96 ${GML}.</p>`,
    parties: () => [
      fq.nombre('Calcule la masse volumique ρ de la clé.', 'ρ =', 8.42, GML, { signe: false, calc: true, rel: .002, diag: v => (proche(v, 5 / 42.1, .02) ? 'Tu as inversé : la masse est au numérateur.' : proche(v, 210.5, .02) ? 'On divise la masse par le volume.' : ''), solution: demo([`ρ = ${fr('m', 'V')}`, `= ${fr('42,1', '5,00')}`, `= 8,42 ${GML}`]) }),
      partieBarre(C4, { q: `L'incertitude-type est u(ρ) = 0,1 ${GML}. Place les deux bouts de la barre : <b>2 u(ρ)</b> de chaque côté.` }),
      Object.assign(fq.choix('En quel métal est sans doute la clé ?', R4.map(r => o(r.nom, r.nom)), 'laiton', { melanger: false, indice: 'Un seul trait pointillé traverse la barre.', solution: '<p>Seule la valeur du laiton est dans la barre.</p>' }), { figure: z => { z.innerHTML = figBarre({ x: 8.42, u: .1, nom: 'ρ', unite: GML, refs: R4 }); } }),
      fq.choix(`Avec un matériel moins précis, u(ρ) = 0,3 ${GML}. Peut-on encore identifier le métal ?`, [o('n', 'Non : plusieurs valeurs de référence sont dans la barre.'), o('o', 'Oui : la mesure est la même.')], 'n', { colonne: true, indices: { o: 'La barre va maintenant de 7,82 à 9,02 : place les trois métaux.' }, solution: `<p>Fer, laiton et cuivre sont tous dans la barre : on ne peut pas conclure.</p>${figBarre({ x: 8.42, u: .3, nom: 'ρ', unite: GML, refs: R4 })}` })] };

  /* ---------- 5. Trois groupes ---------- */
  const L5 = [{ x: 104, u: 3, nom: 'bécher' }, { x: 99.3, u: .6, nom: 'éprouvette' }, { x: 98.8, u: .2, nom: 'fiole jaugée' }];
  const ex5 = { id: '5', groupe: 'b', titre: 'Trois récipients', desc: 'Comparer trois mesures sur le même graphique',
    contexte: `<p>Trois groupes doivent mesurer 100,0 mL d'eau : c'est la valeur de référence. Chacun utilise un récipient différent.</p>${figBarre({ lignes: L5, ref: 100, nom: 'V', unite: 'mL', pct: false })}<p class="inc-legende">Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`,
    parties: () => [
      { type: 'grille', q: 'La mesure est-elle compatible avec la valeur de référence ?', options: [o('o', 'compatible'), o('n', 'non compatible')], lignes: L5.map((l, i) => ({ id: i, label: INC.cap(l.nom), bonne: Math.abs(l.x - 100) <= 2 * l.u ? 'o' : 'n', indice: `${INC.cap(l.nom)} : le trait pointillé traverse-t-il la barre ?` })), solution: '<p>Seule la barre de la fiole jaugée ne contient pas 100 mL.</p>' },
      fq.choix('Quel récipient a la plus petite incertitude-type ?', L5.map((l, i) => o('r' + i, l.nom)), 'r2', { melanger: false, indice: 'Cherche la barre la plus courte.', solution: '<p>La fiole jaugée est l\'instrument le plus précis des trois.</p>' }),
      fq.choix('La fiole jaugée est précise, mais son résultat n\'est pas compatible. Quelle explication retenir ?', [o('t', 'Le groupe s\'est arrêté sous le trait de jauge.'), o('p', 'La fiole jaugée est moins précise qu\'un bécher.'), o('v', 'Une mesure n\'est jamais exactement égale à la valeur de référence.')], 't', { colonne: true, indices: { p: 'Sa barre est la plus courte : elle est la plus précise.', v: 'La barre tient déjà compte de cette variation.' }, solution: '<p>Une erreur de manipulation décale la mesure, même avec un instrument précis.</p>' }),
      fq.choix('Le résultat du bécher est compatible. Est-ce la meilleure mesure ?', [o('n', 'Non : sa barre contient 100 mL surtout parce qu\'elle est longue.'), o('o', 'Oui : c\'est le seul critère.')], 'n', { colonne: true, melanger: false, indices: { o: 'Compare aussi la longueur des barres.' }, solution: '<p>L\'éprouvette donne un résultat compatible et plus précis.</p>' })] };

  /* ---------- 6. L'eau bout ---------- */
  const C6 = { n: 'θ', x: 95.8, u: .5, r: 100, U: '°C', d: 1, oui: '', non: 'Il faut chercher une explication.' };
  const ex6 = { id: '6', groupe: 'b', titre: 'De l\'eau qui bout', desc: 'Une mesure non compatible : chercher pourquoi',
    contexte: '<p>Pendant un séjour en montagne, une classe mesure la température d\'ébullition de l\'eau : θ = 95,8 °C, avec l\'incertitude-type u(θ) = 0,5 °C.</p><p>Valeur de référence, au niveau de la mer : 100,0 °C.</p>',
    parties: () => [partieBarre(C6), partieConclure(C6),
      fq.choix('La classe vérifie le thermomètre dans la glace fondante : il indique 0,0 °C. Que peut-on en déduire ?', [o('b', 'Le thermomètre semble bien réglé : l\'explication est ailleurs.'), o('m', 'Le thermomètre est mal réglé.'), o('u', 'L\'incertitude-type est nulle.')], 'b', { colonne: true, indices: { m: 'La glace fond à 0 °C : il indique la bonne valeur.', u: 'Une mesure a toujours une incertitude-type.' }, solution: '<p>La glace fond à 0 °C : le thermomètre donne la bonne valeur.</p>' }),
      fq.choix('Quelle est l\'explication la plus probable ?', [o('p', 'En altitude, la pression est plus faible : l\'eau bout à une température plus basse.'), o('e', 'L\'eau n\'a pas chauffé assez longtemps.'), o('v', 'C\'est la variabilité normale de la mesure.')], 'p', { colonne: true, indices: { e: 'L\'eau bout : sa température ne monte plus.', v: 'La référence est très loin de la barre : la variabilité ne suffit pas.' }, solution: '<p>La valeur de référence ne correspond pas aux conditions de l\'expérience.</p>' })] };

  INC.GROUPES_EX = [{ id: 'a', titre: 'Exploiter une série de mesures' }, { id: 'b', titre: 'Incertitude-type et comparaison' }];
  INC.EXERCICES = [ex1, ex2, ex3, ex4, ex5, ex6];
})();
