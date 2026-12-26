/* ============================================================
   Exercices du module 6 (application « Incertitudes de mesure (STI2D) »).
   Même format que incertitudes/modules/exercices.js : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] }.
   Situations du même type que celles du bac STI2D, avec des valeurs inventées (ce ne sont pas les données des sujets).
     1. batterie d'un robot : type A, conformité           2. passage d'un train : moyenne, σ donné, chiffres significatifs
     3. température d'une boisson : deux notices            4. dégivrage : notice d'un multimètre, choix du calibre
     5. poêle à granulés : wattmètre, écart (seule question avec P ± u(P))       6. douche solaire : solarimètre, comparer deux mesures
     7. effaroucheur d'oiseaux : outil numérique            8. rendement d'un panneau : outil, source, amélioration
     9. trou de forage : relation fournie                   10. électrolyseur : compatibilité, rôle de u
     11. panneau photovoltaïque : type A, écart en nombre d'incertitudes-types, interprétation
   Valeurs vérifiées par un script.
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fr, rac, demo, fmt, cs, proche, SIG, stats, partiesSerie, ecrireSerie, MS, WM2, FU } = INC;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, affiche, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, affiche, correction, signe: false, calc: true, rel: .04 }, opts);
  const res = (q, nom, x, u, unite, correction, opts) => Object.assign({ type: 'resultat', q, nom, x, u, unite, correction }, opts);
  const grille = (q, lignes, correction) => ({ type: 'grille', q, options: [o('o', 'oui'), o('n', 'non')], lignes: lignes.map((l, i) => ({ id: i, label: l[0], bonne: l[1], indice: l[2] })), correction });
  const corr = p => { const c = Object.assign({}, p, { correction: p.solution }); delete c.solution; return c; };
  const zs = (C, q) => corr(INC.partieZ(C, q)), conclure = (C, q) => corr(INC.partieConclure(C, q));
  const uDelta = (gr, d, aff, U) => nombre(`Calcule u(${gr}).`, `u(${gr}) =`, d / Math.sqrt(3), U, aff, demo([`u(${gr}) = ${fr(fmt(+d.toPrecision(3)), rac('3'))}`, `= ${aff} ${U}`]), { diag: v => (proche(v, d, .02) ? 'C\'est Δ : divise par √3.' : proche(v, d / 3, .02) ? 'Divise par √3, pas par 3.' : '') });

  /* ---------- 1. Batterie d'un robot ---------- */
  const E1 = stats([12.58, 12.61, 12.55, 12.63, 12.57, 12.60, 12.54, 12.59, 12.62, 12.56]);
  const C1 = { n: 'U', x: 12.585, r: 12.6, u: .0096, U: 'V', d: 3, nr: 'la valeur attendue', nx: 'la moyenne des mesures', oui: 'La batterie est conforme.', non: 'La batterie n\'est pas conforme.' };
  const ex1 = { id: '1', groupe: 'a', titre: 'La batterie d\'un robot', desc: 'Dix tensions à traiter à la calculatrice, puis conclure sur la conformité',
    contexte: `<p>On mesure dix fois la tension à vide U de la batterie d'un robot.</p>${ecrireSerie(E1.L, 2)}<p class="er-petit">Valeurs en V, n = 10.</p><p>Pour une batterie conforme, la valeur de référence est 12,600 V.</p>`,
    parties: () => partiesSerie(E1, { unite: 'V', nom: 'U', moy: 'Ū', dec: 2, correction: true }).concat([
      res('Écris le résultat.', 'U', E1.moy, E1.u, 'V', demo(['> 2 chiffres significatifs :', 'u(U) = 0,0096 V', '> 4 décimales :', 'U = 12,5850 V'])),
      zs(C1, 'Compare la moyenne à la valeur de référence, en nombre d\'incertitudes-types.'), conclure(C1, 'Conclus sur la conformité de la batterie.')]) };

  /* ---------- 2. Passage d'un train ---------- */
  const L2 = [78.2, 79.5, 77.4, 80.1, 78.8, 76.9, 79.0, 78.1], u2 = 1.06 / Math.sqrt(8);
  const ex2 = { id: '2', groupe: 'a', titre: 'Le passage d\'un train', desc: 'Moyenne, incertitude-type avec σ donné, justifier les chiffres significatifs',
    contexte: `<p>On mesure le niveau sonore L au passage de 8 trains identiques.</p>${ecrireSerie(L2, 1)}<p class="er-petit">Valeurs en dB, n = 8.</p><p>L'écart-type expérimental est ${SIG} = 1,06 dB.</p><p>Formule fournie, pour la moyenne :</p><p class="ph-formule">u(L<sub>moy</sub>) = ${fr(SIG, rac('n'))}</p>`,
    parties: () => [
      nombre('Calcule la valeur moyenne du niveau sonore.', 'L<sub>moy</sub> =', 78.5, 'dB', '78,5', demo([`L<sub>moy</sub> = ${fr('628,0', '8')}`, '= 78,5 dB']), { rel: .0008, stat: true }),
      nombre('Calcule l\'incertitude-type de la moyenne.', 'u(L<sub>moy</sub>) =', u2, 'dB', '0,37', demo([`u(L<sub>moy</sub>) = ${fr('1,06', rac('8'))}`, '= 0,37 dB']), { diag: v => (proche(v, 1.06 / 8, .02) ? 'Divise par √8, pas par 8.' : proche(v, 1.06, .01) ? 'C\'est l\'écart-type, donc l\'incertitude-type d\'une seule mesure : divise-le par √n.' : '') }),
      res('Écris le résultat.', 'L', 78.5, u2, 'dB', '<p class="inc-res">L = 78,50 dB avec l\'incertitude-type u(L) = 0,37 dB</p>'),
      choix('Comment justifier le nombre de chiffres de L ?', [['b', 'u(L) a 2 chiffres significatifs, donc 2 décimales : L s\'écrit aussi avec 2 décimales.'], ['m', 'Les mesures ont 1 décimale : L s\'écrit avec 1 décimale.'], ['t', 'On garde tous les chiffres de la calculatrice.']], 'b', '<p>La dernière décimale de L est la même que celle de u(L).</p>', { indices: { m: 'C\'est l\'incertitude-type qui fixe la dernière décimale.', t: 'Les chiffres au-delà de l\'incertitude-type n\'ont pas de sens.' } })] };

  /* ---------- 3. Température d'une boisson ---------- */
  const T3 = { gr: 'T', unite: '°C', x: 78.4, res: .1, dec: 1, p: 1, nd: 2 }, d3 = INC.precision(T3), P3 = INC.partiesNotice(T3);
  const ex3 = { id: '3', groupe: 'a', titre: 'Refroidir une boisson', desc: 'Deux thermomètres, deux notices : lequel choisir ?',
    contexte: `<p>On mesure la température initiale d'une boisson chaude avec deux thermomètres. Les deux affichent 78,4 °C.</p><p>Notice du thermomètre A : précision ± 0,5 °C.</p><p>Notice du thermomètre B : précision ± (1 % + 2 digits).</p><p>Formule fournie : ${FU('T').replace('Δ', 'précision')}</p>`,
    parties: () => [
      uDelta('T', .5, '0,29', '°C'),
      res('Écris la température initiale avec l\'incertitude-type du thermomètre A.', 'T', 78.4, .5 / Math.sqrt(3), '°C', '<p class="inc-res">T = 78,40 °C avec l\'incertitude-type u(T) = 0,29 °C</p>'),
      Object.assign(corr(P3.digit), { q: 'Thermomètre B : que vaut 1 digit ?' }), Object.assign(corr(P3.delta), { q: 'Calcule la précision Δ du thermomètre B.' }), uDelta('T', d3, '0,57', '°C'),
      choix('Quel thermomètre choisir pour cette mesure ?', [['a', 'le thermomètre A'], ['b', 'le thermomètre B']], 'a', '<p>u(T) = 0,29 °C avec A, contre 0,57 °C avec B : A est plus précis ici.</p>', { indice: 'Compare les deux incertitudes-types.', melanger: false }),
      choix('Pour mesurer 5,0 °C, lequel est le plus précis ?', [['a', 'le thermomètre A'], ['b', 'le thermomètre B']], 'b', demo(['> Thermomètre B, à 5,0 °C :', 'Δ = 0,05 + 0,2', '= 0,25 °C', '> Plus petit que 0,5 °C : B est plus précis.']), { indice: 'Le pourcentage s\'applique à la valeur lue : recalcule Δ pour B avec 5,0 °C.', melanger: false })] };

  /* ---------- 4. Dégivrage ---------- */
  const N4 = INC.ligneNotice('v20', 11.94), P4 = INC.partiesNotice(N4), N4b = INC.ligneNotice('v200', 11.9), d4b = INC.precision(N4b);
  const C4 = { n: 'U', x: 11.94, r: 12, u: .052, U: 'V', d: 2, nr: 'la valeur du constructeur', nx: 'la tension mesurée', oui: 'Les deux valeurs sont compatibles.', non: 'Les deux valeurs ne sont pas compatibles.' };
  const ex4 = { id: '4', groupe: 'a', titre: 'Le dégivrage d\'un pare-brise', desc: 'Lire la notice d\'un multimètre, écrire le résultat, choisir le calibre',
    contexte: `<p>On mesure la tension continue U aux bornes de la résistance chauffante d'un pare-brise, sur le calibre 20 V.</p>${INC.figEcran({ val: '11,94', unite: 'V', nom: 'Multimètre', cal: '20 V', digit: false })}<p>Extrait de la notice :</p>${INC.tableNotice()}<p>Formule fournie : ${FU('U')}</p><p>Tension annoncée par le constructeur : 12,00 V.</p>`,
    parties: () => [
      choix('Quelle ligne de la notice faut-il utiliser ?', INC.MULTIMETRE.map(l => [l.id, `${l.f}, calibre ${l.cal}`]), 'v20', '<p>Δ = ± (0,5 % + 3 digits), avec 1 digit = 0,01 V.</p>', { colonne: true, melanger: false, indice: 'Tension continue, calibre 20 V.' }),
      corr(P4.delta), uDelta('U', INC.precision(N4), '0,052', 'V'),
      res('Écris le résultat.', 'U', 11.94, INC.uNotice(N4), 'V', '<p class="inc-res">U = 11,940 V avec l\'incertitude-type u(U) = 0,052 V</p>'),
      zs(C4, 'Estime l\'écart avec la valeur du constructeur en nombre d\'incertitudes-types.'), conclure(C4, 'Ces deux valeurs sont-elles compatibles ?'),
      nombre('Sur le calibre 200 V, l\'écran afficherait 11,9 V. Calcule la précision Δ.', 'Δ =', d4b, 'V', '0,36', demo(INC.demoDelta(N4b)), { diag: v => (proche(v, .0895, .02) ? 'Sur ce calibre, 1 digit = 0,1 V.' : '') }),
      choix('Pourquoi avoir choisi le calibre 20 V ?', [['p', 'La précision Δ est environ 4 fois plus petite.'], ['r', 'Le calibre 200 V abîmerait le multimètre.'], ['q', 'Le pourcentage est plus petit sur le calibre 20 V.']], 'p', '<p>0,09 V contre 0,36 V : un digit vaut dix fois moins sur le calibre 20 V.</p>', { indices: { r: 'Un calibre trop grand ne présente aucun danger, mais la mesure est moins précise.', q: 'Compare les deux lignes : le pourcentage est le même. C\'est la valeur d\'un digit qui change.' } })] };

  /* ---------- 5. Poêle à granulés ---------- */
  const N5 = { gr: 'P', unite: 'W', x: 1262, res: 1, dec: 0, p: 1, nd: 5 }, P5 = INC.partiesNotice(N5);
  const C5 = { n: 'P', x: 1262, r: 1247, u: 10, U: 'W', d: 0, nr: 'la valeur de U × I', nx: 'la puissance mesurée', oui: 'P et U × I sont compatibles.', non: 'P et U × I ne sont pas compatibles.' };
  const ex5 = { id: '5', groupe: 'a', titre: 'Le poêle à granulés', desc: 'Précision d\'un wattmètre, comparer P et U × I',
    contexte: `<p>Un wattmètre mesure la puissance P de la résistance d'allumage d'un poêle.</p>${INC.figEcran({ val: '1262', unite: 'W', nom: 'Wattmètre', digit: false })}<p>Notice : Δ = ± (1 % + 5 digits).</p><p>Formule fournie : ${FU('P')}</p><p>On a aussi mesuré U = 230 V et I = 5,42 A.</p>`,
    parties: () => [
      Object.assign(corr(P5.delta), { q: 'Détermine la précision Δ du wattmètre.' }), uDelta('P', INC.precision(N5), '10', 'W'),
      res('Le sujet impose une écriture déconseillée : « Écrire la puissance sous la forme P ± u(P). »', 'P', 1262, INC.uNotice(N5), 'W', '<p class="inc-res">P = 1 262 ± 10 W</p><p>À éviter quand l\'énoncé ne l\'impose pas. Écris plutôt :</p><p class="inc-res">P = 1 262 W avec l\'incertitude-type u(P) = 10 W</p>', { pm: true }),
      nombre('Calcule U × I.', 'U × I =', 230 * 5.42, 'W', '1 247', demo(['230 × 5,42 = 1 247 W']), { rel: .001 }),
      zs(C5, 'Estime l\'écart entre U × I et P en nombre d\'incertitudes-types.'),
      choix('Conclus et interprète.', [['r', 'z ≤ 2 : P et U × I sont compatibles, la relation P = U × I est vérifiée pour cette résistance.'], ['n', 'z > 1 : P et U × I ne sont pas compatibles, le wattmètre est en panne.'], ['d', 'Il y a 15 W d\'écart : la relation P = U × I est fausse.']], 'r', '<p>L\'écart de 15 W s\'explique par l\'incertitude de mesure.</p>', { indices: { n: 'Le seuil est 2.', d: '15 W, c\'est seulement 1,5 incertitude-type.' } })] };

  /* ---------- 6. Douche solaire ---------- */
  const N6 = { gr: 'E', unite: WM2, x: 786, res: 1, dec: 0, p: 5, nd: 10 }, P6 = INC.partiesNotice(N6);
  const ex6 = { id: '6', groupe: 'a', titre: 'La douche solaire', desc: 'Notice d\'un solarimètre, justifier que deux mesures sont égales',
    contexte: `<p>Avant de chauffer l'eau d'une douche solaire, on mesure la puissance surfacique E reçue du Soleil : 786 ${WM2}. À la fin de l'expérience, on mesure 812 ${WM2}.</p><p>Notice du solarimètre : Δ = ± (5 % + 10 digits). L'écran affiche des ${WM2} entiers.</p><p>Formule fournie : ${FU('E')}</p>`,
    parties: () => [
      Object.assign(corr(P6.digit), { q: 'Que vaut 1 digit ?' }), Object.assign(corr(P6.delta), { q: 'Première mesure : calcule la précision Δ.' }), uDelta('E', INC.precision(N6), '28', WM2),
      res('Écris le résultat de la première mesure.', 'E', 786, INC.uNotice(N6), WM2, `<p class="inc-res">E = 786 ${WM2} avec l'incertitude-type u(E) = 28 ${WM2}</p>`),
      nombre('Compare les deux mesures : calcule l\'écart en nombre d\'incertitudes-types.', 'z =', 26 / 28, '', '0,93', demo([`z = ${fr('|812 − 786|', '28')}`, '= 0,93']), { rel: .05, diag: v => (proche(v, 26, .01) ? 'C\'est l\'écart : divise-le par u(E).' : '') }),
      choix('Justifie que la puissance surfacique est la même pour les deux mesures.', [['b', 'z = 0,93 ≤ 2 : les deux mesures sont compatibles.'], ['p', '786 et 812 sont des nombres proches.'], ['m', 'C\'est le même Soleil.']], 'b', '<p>L\'écart est plus petit que 2 incertitudes-types : il s\'explique par l\'incertitude de mesure.</p>', { indices: { p: '« Proches » ne suffit pas : compare l\'écart à l\'incertitude-type.', m: 'L\'éclairement change au cours de la journée. Utilise les mesures.' } })] };

  /* ---------- 7. Effaroucheur d'oiseaux ---------- */
  const S7 = { id: 'effaroucheur', titre: 'Vitesse du son', G: 'v', unite: MS, formule: `v = ${fr('d', 'Δt')}`, desc: '', calc: v => v.d / v.dt * 1000,
    gr: [{ id: 'd', nom: 'd', unite: 'm', x: 12, u: .012, d: .02, xt: '12,00', ut: '0,012', dt: '0,020', src: 'télémètre' }, { id: 'dt', nom: 'Δt', unite: 'ms', x: 35.1, u: .4, xt: '35,1', ut: '0,40', src: 'oscilloscope' }], faible: 'dt' };
  const C7 = { n: 'v', x: 341.9, r: 340, u: 3.9, U: MS, d: 1, nr: 'la valeur de référence', nx: 'la valeur mesurée', oui: 'La mesure est validée.', non: 'La mesure n\'est pas validée.' };
  const ex7 = { id: '7', groupe: 'b', titre: 'L\'effaroucheur d\'oiseaux', desc: 'Vitesse du son avec l\'outil numérique, validité, amélioration',
    contexte: `<p>Un effaroucheur émet un son. Deux micros séparés de la distance d le reçoivent avec un décalage Δt : v = ${fr('d', 'Δt')}.</p><p>d = 12,00 m, précision Δ = 0,020 m, u(d) = 0,012 m</p><p>Δt = 35,1 ms, u(Δt) = 0,40 ms</p><p>L'outil convertit lui-même les millisecondes en secondes.</p><p>Valeur de référence : 340 ${MS}.</p>`,
    parties: () => INC.partiesOutil(S7).concat([zs(C7, 'Avec v = 341,9 m·s<sup>−1</sup> et u(v) = 3,9 m·s<sup>−1</sup>, calcule l\'écart avec la référence en nombre d\'incertitudes-types.'), conclure(C7, 'La mesure est-elle validée ?'), INC.partiePoids(S7),
      grille('Ces modifications réduisent-elles nettement u(v) ?', [['Éloigner les deux micros', 'o', 'Δt est plus grande avec la même u(Δt) : son incertitude relative diminue.'], ['Mesurer d au millimètre', 'n', 'd ne pèse presque rien : 0,1 % contre 1,1 %.'], ['Faire 10 mesures de Δt et prendre la moyenne', 'o', 'L\'incertitude-type est divisée par √10.']], '<p>Il faut agir sur Δt, la source principale.</p>')]) };

  /* ---------- 8. Rendement d'un panneau ---------- */
  const S8 = INC.calcul('panneau'), C8 = { n: 'η', x: .1522, r: .16, u: .0056, U: '', d: 4, nr: 'le rendement du constructeur', nx: 'le rendement mesuré', oui: 'Le rendement mesuré est compatible avec celui du constructeur.', non: 'Le rendement mesuré n\'est pas compatible avec celui du constructeur.' };
  const ex8 = { id: '8', groupe: 'b', titre: 'Rendement d\'un panneau solaire', desc: 'Outil numérique, source d\'erreur principale, amélioration, compatibilité',
    contexte: `<p>${S8.formule}</p>${INC.donneesCalcul(S8)}<p>Le constructeur annonce un rendement de 16 %, soit 0,16.</p>`,
    parties: () => INC.partiesOutil(S8).concat([zs(C8, 'Avec η = 0,1522 et u(η) = 0,0056, estime l\'écart avec la valeur du constructeur en nombre d\'incertitudes-types.'), conclure(C8, 'Vérifie la compatibilité des deux rendements.'), INC.partiePoids(S8), corr(INC.partieAmeliorer(S8))]) };

  /* ---------- 9. Trou de forage ---------- */
  const k9 = 2.21, g9 = 2 * k9 * k9, u9 = 2 * .03 / k9 * g9, C9 = { n: 'g', x: 9.77, r: 9.4, u: .27, U: 'm·s<sup>−2</sup>', d: 2, nr: 'la valeur de la première expérience', nx: 'la valeur trouvée', oui: 'Les deux valeurs sont compatibles.', non: 'Les deux valeurs ne sont pas compatibles.' };
  const ex9 = { id: '9', groupe: 'b', titre: 'Le trou de forage', desc: 'Exploiter une relation fournie, comparer deux expériences',
    contexte: `<p>Pour connaître la profondeur d'un trou, on étudie la chute d'une bille. Le modèle donne g = 2 × k<sup>2</sup>, où k est la pente d'une droite.</p><p>k = 2,21 et u(k) = 0,03 (unités SI)</p><p>Relation fournie : ${fr('u(g)', 'g')} = 2 × ${fr('u(k)', 'k')}</p><p>Une première expérience avait donné g = 9,40 m·s<sup>−2</sup>.</p>`,
    parties: () => [
      nombre('Calcule g.', 'g =', g9, 'm·s<sup>−2</sup>', '9,77', demo(['g = 2 × 2,21<sup>2</sup>', '= 9,77 m·s<sup>−2</sup>']), { rel: .004, diag: v => (proche(v, 4 * k9 * k9, .01) ? 'Seul k est au carré, pas le 2.' : '') }),
      nombre(`Calcule ${fr('u(g)', 'g')}.`, `${fr('u(g)', 'g')} =`, 2 * .03 / k9, '', '0,027', demo([`${fr('u(g)', 'g')} = 2 × ${fr('0,03', '2,21')}`, '= 0,027']), { diag: v => (proche(v, .03 / k9, .04) ? 'Tu as oublié le 2.' : proche(v, 6 / k9, .04) ? 'C\'est la valeur en %. Écris-la ici sans le pourcentage.' : '') }),
      res('Calcule u(g), puis écris le résultat.', 'g', g9, u9, 'm·s<sup>−2</sup>', demo(['u(g) = 0,0271 × 9,77', '= 0,27 m·s<sup>−2</sup>', '> Même dernière décimale :', 'g = 9,77 m·s<sup>−2</sup>']), { calc: true, diag: (vx, vu) => (vu != null && proche(vu, 2 * .03 / k9, .06) ? 'C\'est l\'incertitude relative : multiplie-la par g.' : '') }),
      zs(C9, 'Compare avec la valeur de la première expérience, en nombre d\'incertitudes-types.'), conclure(C9)] };

  /* ---------- 10. Électrolyseur ---------- */
  const C10 = { n: 'η', x: 58, r: 65, u: 5, U: '%', d: 0, nr: 'le rendement de référence', nx: 'le rendement expérimental', oui: 'Le rendement expérimental est compatible avec le rendement de référence.', non: 'Le rendement expérimental n\'est pas compatible avec le rendement de référence.' };
  const ex10 = { id: '10', groupe: 'c', titre: 'L\'électrolyseur', desc: 'Calculer z, vérifier une compatibilité, comprendre le rôle de u',
    contexte: `<p>Un électrolyseur reçoit une énergie électrique de 7,2 kWh. Le dihydrogène produit contient une énergie de 4,2 kWh.</p><p>Rendement de référence : η<sub>ref</sub> = 65 %.</p><p>Incertitude-type sur le rendement expérimental : u(η) = 5 %.</p><p>Formule fournie : z = ${fr('|η<sub>ref</sub> − η<sub>exp</sub>|', 'u(η)')}</p>`,
    parties: () => [
      nombre('Calcule le rendement expérimental, en %.', 'η<sub>exp</sub> =', 4.2 / 7.2 * 100, '%', '58', demo([`η<sub>exp</sub> = ${fr('4,2', '7,2')}`, '= 0,58', '= 58 %']), { rel: .012, diag: v => (proche(v, 4.2 / 7.2, .02) ? 'Multiplie par 100 pour l\'avoir en %.' : proche(v, 7.2 / 4.2, .02) || proche(v, 720 / 4.2, .02) ? 'Énergie utile au numérateur : un rendement est inférieur à 100 %.' : '') }),
      corr(INC.partieTrouver(C10, 'Place les valeurs dans la formule de z.')), zs(C10, 'Calcule z.'), conclure(C10, 'Vérifie la compatibilité des deux rendements.'),
      nombre('Avec de meilleurs capteurs, u(η) = 2 %. Le rendement mesuré est toujours 58 %. Calcule z.', 'z =', 3.5, '', '3,5', demo([`z = ${fr('|65 − 58|', '2')}`, '= 3,5'])),
      choix('Que montre cette mesure plus précise ?', [['e', 'L\'écart de 7 points est réel : l\'électrolyseur est moins bon que la référence.'], ['c', 'Les rendements sont toujours compatibles, puisque 58 % n\'a pas changé.'], ['m', 'La mesure est moins bonne, puisque z a augmenté.']], 'e', '<p>z = 3,5 > 2 : avec une incertitude-type plus petite, on voit que l\'écart ne vient pas de la mesure.</p>', { indices: { c: 'Compare z à 2 : 3,5.', m: 'u a diminué : la mesure est plus précise.' } })] };

  /* ---------- 11. Panneau photovoltaïque ---------- */
  const E11 = stats([8.92, 8.85, 8.97, 8.88, 8.94, 8.81, 8.90, 8.86]), G11 = 'I<sub>cc</sub>';
  const C11 = { n: G11, x: 8.891, r: 8.95, u: .018, U: 'A', d: 3, nr: 'la valeur du constructeur', nx: 'la moyenne des mesures', oui: 'Les deux valeurs sont compatibles.', non: 'Les deux valeurs ne sont pas compatibles.' };
  const ex11 = { id: '11', groupe: 'c', titre: 'Le panneau photovoltaïque', desc: 'Moyenne, écart-type, incertitude-type, écart en nombre d\'incertitudes-types, interprétation',
    contexte: `<p>On mesure huit fois l'intensité de court-circuit ${G11} d'un panneau photovoltaïque.</p>${ecrireSerie(E11.L, 2)}<p class="er-petit">Valeurs en A, n = 8.</p><p>Le constructeur annonce ${G11} = 8,950 A, pour un éclairement de 1 000 ${WM2} et une température de 25 °C.</p>`,
    parties: () => partiesSerie(E11, { unite: 'A', nom: G11, moy: 'I<sub>cc moy</sub>', dec: 2, correction: true }).concat([
      res('Écris le résultat.', G11, E11.moy, E11.u, 'A', `<p class="inc-res">${INC.resultat(G11, E11.moy, E11.u, 'A')}</p>`),
      zs(C11, 'Estime l\'écart entre la valeur moyenne et la valeur du constructeur en nombre d\'incertitudes-types.'), conclure(C11, 'Déduis-en si ces deux valeurs sont compatibles.'),
      choix('Quelle explication est possible ?', [['c', 'Le jour de la mesure, l\'éclairement était un peu inférieur à 1 000 W·m<sup>−2</sup>.'], ['n', 'On n\'a pas fait assez de mesures : avec plus de mesures, z serait plus petit.'], ['e', 'La moyenne est mal calculée : il faut prendre la plus grande valeur.']], 'c', '<p>La valeur du constructeur n\'est valable que dans ses conditions d\'essai.</p>', { indices: { n: 'Avec plus de mesures, u diminue : à écart égal, z augmenterait.', e: 'La moyenne est la meilleure estimation.' } })]) };

  Object.assign(INC, { EXERCICES: [ex1, ex2, ex3, ex4, ex5, ex6, ex7, ex8, ex9, ex10, ex11],
    GROUPES_EX: [{ id: 'a', titre: 'Déterminer une incertitude-type' }, { id: 'b', titre: 'Grandeur calculée' }, { id: 'c', titre: 'Type bac complet' }] });
})();
