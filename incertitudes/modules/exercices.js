/* ============================================================
   Exercices du module 5 (application « Incertitudes de mesure »).
   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] } ; chaque partie
   suit le format de INC.PARTIES (inc.js) avec p.q (question) et p.correction (toujours disponible).
     1. masse d'un comprimé : type A à la calculatrice, z-score
     2. pendule : type B, formule composée, amélioration (chronométrer plus d'oscillations)
     3. dissolution : verrerie, formule composée, poids des sources
     4. célérité du son : programme de Monte-Carlo, z-score, amélioration
     5. dilution : choisir la verrerie à partir des incertitudes relatives
     6. fraîcheur d'un lait (type bac) : burette, formule composée, z-score, sources, protocole
     7. puissance d'un panneau solaire (type bac) : notice d'un multimètre (notice.js), formule composée, z-score, protocole
   Valeurs vérifiées par un script.
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fr, rac, carre, demo, cs, proche, SIG, stats, partiesSerie, ecrireSerie, partieProgramme, codeHtml, demoZ, FZ, COMPOSEES, GL, MOLL, MS, figSources, figIntervalle } = INC;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, affiche, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, affiche, correction, signe: false, calc: true, rel: .04 }, opts);
  const res = (q, nom, x, u, unite, correction, opts) => Object.assign({ type: 'resultat', q, nom, x, u, unite, correction }, opts);
  const grille = (q, lignes, correction) => ({ type: 'grille', q, options: [o('o', 'oui'), o('n', 'non')], lignes: lignes.map((l, i) => ({ id: i, label: l[0], bonne: l[1], indice: l[2] })), correction });
  const zs = (nom, x, r, u, dx, du) => nombre('Calcule le z-score.', 'z =', INC.Z(x, r, u), '', cs(INC.Z(x, r, u), 2), demoZ(nom, x, r, u, dx, du), { rel: .05,
    diag: v => (proche(v, Math.abs(x - r), .02) ? 'C\'est l\'écart : divise-le par l\'incertitude-type.' : proche(v, 1 / INC.Z(x, r, u), .04) ? 'Tu as inversé la fraction.' : v < 0 ? 'La valeur absolue donne un résultat positif.' : '') });
  const conclure = (z, oui, non) => choix('Que conclure ?', [['c', oui], ['n', non]], z <= 2 ? 'c' : 'n', `<p>z = ${cs(z, 2)} ${z <= 2 ? '≤' : '>'} 2 : ${z <= 2 ? 'valeurs compatibles' : 'valeurs non compatibles'}.</p>`, { indice: 'Compare z à 2.', melanger: false, colonne: true });
  const pc = (label, h, b, v, aff) => nombre(`Calcule l'incertitude relative ${label}, en %.`, `${fr(h[0], h[1])} =`, v, '%', aff, demo([`${fr(h[0], h[1])} = ${fr(b[0], b[1])}`, `= ${aff} %`]), { rel: .06, diag: x => (proche(x, v / 100, .06) ? 'Multiplie par 100 pour l\'avoir en %.' : proche(x, 1e4 / v, .06) || proche(x, 100 / v, .06) ? 'Tu as inversé la fraction.' : '') });

  /* ---------- 1. Comprimé ---------- */
  const E1 = stats([0.540, 0.553, 0.541, 0.535, 0.541, 0.546, 0.532, 0.525, 0.547]);
  const ex1 = { id: '1', groupe: 'a', titre: 'Masse d\'un comprimé', desc: 'Neuf pesées à traiter à la calculatrice, écriture du résultat, z-score',
    contexte: `<p>Neuf groupes pèsent chacun un comprimé de la même boîte.</p>${ecrireSerie(E1.L, 3)}<p class="er-petit">Valeurs en g, n = 9.</p><p>La notice indique une masse de 0,545 g par comprimé.</p>`,
    parties: () => [choix('Quel type d\'évaluation de l\'incertitude faut-il faire ?', [['a', 'type A'], ['b', 'type B']], 'a', '<p>Il y a plusieurs mesures de la même grandeur : type A, par le calcul statistique.</p>', { indice: 'Il y a plusieurs mesures de la même grandeur.', melanger: false })]
      .concat(partiesSerie(E1, { unite: 'g', nom: 'm', moy: 'm̄', dec: 3, correction: true }), [
        res('Écris le résultat.', 'm', E1.moy, E1.u, 'g', demo(['> 2 chiffres significatifs :', 'u(m) = 0,0028 g', '> 4 décimales :', 'm = 0,5400 g'])),
        zs('m', .54, .545, .0028, 4, 4), conclure(INC.Z(.54, .545, .0028), 'La masse mesurée est compatible avec la notice.', 'La masse mesurée n\'est pas compatible avec la notice.')]) };

  /* ---------- 2. Pendule ---------- */
  const T2 = 1.42, uT2 = .02, L2 = .5, uL2 = .001 / Math.sqrt(3), g2 = 4 * Math.PI ** 2 * L2 / T2 ** 2, r2 = Math.sqrt((uL2 / L2) ** 2 + (2 * uT2 / T2) ** 2), u2 = g2 * r2;
  const ex2 = { id: '2', groupe: 'b', titre: 'Mesurer g avec un pendule', desc: 'Graduation, formule composée fournie, amélioration du protocole',
    contexte: `<p>On chronomètre 10 oscillations d'un pendule de longueur L = 0,500 m :</p><p>Δt = 14,2 s avec u(Δt) = 0,2 s.</p><p>La longueur est mesurée avec un mètre ruban gradué au millimètre.</p><p>g = ${fr('4π<sup>2</sup> × L', 'T<sup>2</sup>')}</p><p>Formule fournie : ${fr('u(g)', 'g')} = ${rac(`${carre('u(L)', 'L')} + ${carre('2 × u(T)', 'T')}`)}</p><p>Référence : g = 9,81 N·kg<sup>−1</sup>.</p>`,
    parties: () => [
      nombre('Aucune formule n\'est fournie pour u(L). Calcule-la, en mètre.', 'u(L) =', uL2, 'm', '0,00058', demo([`u(L) = ${fr('graduation', rac('3'))}`, `= ${fr('0,001', rac('3'))}`, '= 0,00058 m']), { diag: v => (proche(v, uL2 * 1000, .04) ? 'C\'est en millimètres : convertis en mètres.' : proche(v, .001, .02) ? 'Divise par √3.' : proche(v, uL2 * 10, .04) ? '1 mm = 0,001 m.' : '') }),
      nombre('La période T vaut Δt ÷ 10. Calcule u(T).', 'u(T) =', .02, 's', '0,020', demo([`u(T) = ${fr('u(Δt)', '10')}`, `= ${fr('0,2', '10')}`, '= 0,020 s']), { diag: v => (proche(v, .2, .01) ? 'Les 0,2 s portent sur 10 oscillations.' : '') }),
      nombre('T = 1,42 s et u(T) = 0,020 s. Calcule l\'incertitude relative sur g, en %.', `${fr('u(g)', 'g')} =`, r2 * 100, '%', cs(r2 * 100, 2), demo([`${fr('u(L)', 'L')} = ${fr('0,00058', '0,500')} = 0,0012`, `${fr('2 × u(T)', 'T')} = ${fr('2 × 0,020', '1,42')} = 0,028`, `${rac('0,0012<sup>2</sup> + 0,028<sup>2</sup>')} = 0,028`, `= ${cs(r2 * 100, 2)} %`]), { diag: v => (proche(v, r2, .05) ? 'Multiplie par 100 pour l\'avoir en %.' : proche(v, r2 * 50, .05) ? 'Tu as oublié le 2 devant u(T).' : '') }),
      res('g = 9,79 N·kg<sup>−1</sup>. Calcule u(g), puis écris le résultat.', 'g', 9.789, u2, 'N·kg<sup>−1</sup>', demo(['u(g) = 0,028 × 9,79', '= 0,28 N·kg<sup>−1</sup>', 'g = 9,79 N·kg<sup>−1</sup>'])),
      zs('g', 9.79, 9.81, .28, 2, 2),
      choix('Quelle source d\'erreur pèse le plus ?', [['T', 'la période T'], ['L', 'la longueur L']], 'T', '<p>0,028 pour la période, contre 0,0012 pour la longueur.</p>', { indice: 'Compare les deux termes calculés sous la racine.', melanger: false }),
      choix('Comment améliorer la mesure ?', [['n', 'Chronométrer 50 oscillations.'], ['r', 'Mesurer L au dixième de millimètre.'], ['u', 'Chronométrer une seule oscillation.']], 'n', demo(['> Avec 50 oscillations :', `u(T) = ${fr('0,2', '50')}`, '= 0,0040 s', '> 5 fois plus petite qu\'avec 10 oscillations.']), { indices: { r: 'La longueur ne pèse presque rien.', u: 'Les 0,2 s porteraient sur une seule période : bien pire.' } })] };

  /* ---------- 3. Dissolution ---------- */
  const r3m = .0029 / 12.5, r3V = .087 / 250, r3 = Math.sqrt(r3m ** 2 + r3V ** 2), u3 = 50 * r3;
  const ex3 = { id: '3', groupe: 'b', titre: 'Préparer une solution de glucose', desc: 'Balance et fiole jaugée, formule composée, choix de la verrerie',
    contexte: `<p>On dissout m = 12,50 g de glucose dans une fiole jaugée de V = 250,0 mL (tolérance t = 0,15 mL). La balance a une précision d = 0,01 g.</p><p>Formules fournies :</p><p>u(m) = ${fr('d', `2 × ${rac('3')}`)}</p><p>u(V) = ${fr('t', rac('3'))}</p><p>${fr('u(c<sub>m</sub>)', 'c<sub>m</sub>')} = ${rac(`${carre('u(m)', 'm')} + ${carre('u(V)', 'V')}`)}</p>`,
    parties: () => [
      nombre('Calcule u(m).', 'u(m) =', .01 / 2 / Math.sqrt(3), 'g', '0,0029', demo([`u(m) = ${fr('0,01', `2 × ${rac('3')}`)}`, '= 0,0029 g']), { diag: v => (proche(v, .01 / Math.sqrt(3), .03) ? 'Tu as oublié le 2 du dénominateur.' : proche(v, .005 * Math.sqrt(3), .03) ? 'Mets le dénominateur entre parenthèses.' : '') }),
      nombre('Calcule u(V).', 'u(V) =', .15 / Math.sqrt(3), 'mL', '0,087', demo([`u(V) = ${fr('0,15', rac('3'))}`, '= 0,087 mL'])),
      nombre('Calcule la concentration en masse.', 'c<sub>m</sub> =', 50, GL, '50,0', demo([`c<sub>m</sub> = ${fr('m', 'V')}`, `= ${fr('12,50', '0,2500')}`, `= 50,0 ${GL}`]), { rel: .005, diag: v => (proche(v, .05, .01) ? 'Convertis V en litres.' : '') }),
      res('Calcule u(c<sub>m</sub>), puis écris le résultat.', 'c<sub>m</sub>', 50, u3, GL, demo([`${fr('0,0029', '12,50')} = 0,000232`, `${fr('0,087', '250,0')} = 0,000348`, `${rac('0,000232<sup>2</sup> + 0,000348<sup>2</sup>')} = 0,00042`, 'u(c<sub>m</sub>) = 0,00042 × 50,0', `= 0,021 ${GL}`, `c<sub>m</sub> = 50,000 ${GL}`]), { diag: (vx, vu) => (vu != null && proche(vu, r3, .06) ? 'C\'est l\'incertitude relative : multiplie-la par c<sub>m</sub>.' : '') }),
      choix('Quelle source d\'erreur pèse le plus ?', [['V', 'le volume V'], ['m', 'la masse m']], 'V', '<p>0,000348 pour le volume, 0,000232 pour la masse.</p>', { indice: 'Compare les deux incertitudes relatives.', melanger: false }),
      nombre('On remplace la fiole par un bécher gradué tous les 25 mL. Calcule u(V), sans formule fournie.', 'u(V) =', 25 / Math.sqrt(3), 'mL', '14', demo([`u(V) = ${fr('25', rac('3'))}`, '= 14 mL'])),
      choix('Peut-on utiliser ce bécher ?', [['n', `Non : ${fr('u(V)', 'V')} passe de 0,03 % à 6 %.`], ['o', 'Oui : la masse est très précise, cela compense.']], 'n', demo([`${fr('14', '250')} = 0,056`, '= 5,6 %']) + '<p>L\'incertitude serait plus de 100 fois plus grande.</p>', { indices: { o: 'La plus grande incertitude relative l\'emporte : la balance ne compense rien.' } })] };

  /* ---------- 4. Célérité du son ---------- */
  const V4 = COMPOSEES[3], v4 = { d: .85, dt: .00255 }, M4 = 333.4126, S4 = 5.2942;
  const ex4 = { id: '4', groupe: 'c', titre: 'Célérité du son', desc: 'Programme de Monte-Carlo à compléter, z-score, amélioration',
    contexte: `<p>Un son parcourt la distance d entre deux micros pendant la durée Δt : v = ${fr('d', 'Δt')}.</p><p>d = 0,850 m et u(d) = 0,002 m</p><p>Δt = 0,00255 s et u(Δt) = 0,00004 s</p><p>Référence à 20 °C : 343 ${MS}.</p>`,
    parties: () => [
      partieProgramme({ S: V4, v: v4, u: { d: { u: .002 }, dt: { u: .00004 } }, q: 'Complète le programme de Monte-Carlo fourni.', correction: codeHtml(['d = 0.85', 'u_d = 0.002', 'dt = 0.00255', 'u_dt = 0.00004']) }),
      res(`Il affiche « moyenne : ${M4} » et « écart-type : ${S4} ». Écris le résultat.`, 'v', M4, S4, MS, demo([`u(v) = 5,3 ${MS}`, '> 1 décimale :', `v = 333,4 ${MS}`])),
      zs('v', 333.4, 343, 5.3, 1, 1), conclure(INC.Z(333.4, 343, 5.3), 'Le résultat est compatible avec la valeur de référence.', 'Le résultat n\'est pas compatible avec la valeur de référence.'),
      pc('sur d', ['u(d)', 'd'], ['0,002', '0,850'], .002 / .85 * 100, '0,24'), pc('sur Δt', ['u(Δt)', 'Δt'], ['0,00004', '0,00255'], 4 / 2.55, '1,6'),
      grille('Ces modifications réduisent-elles nettement u(v) ?', [['Éloigner les micros', 'o', 'Δt est plus grande avec la même u(Δt) : son incertitude relative diminue.'], ['Mesurer d au dixième de millimètre', 'n', 'd ne pèse presque rien : 0,24 % contre 1,6 %.'], ['Faire 10 mesures de Δt et prendre la moyenne', 'o', 'L\'incertitude-type est divisée par √10.'], ['Faire les calculs avec plus de décimales', 'n', 'Le calcul ne rend pas la mesure plus précise.']], '<p>Il faut agir sur Δt, la source principale.</p>')] };

  /* ---------- 5. Dilution ---------- */
  const rp = .04 / Math.sqrt(3) / 10, re = .2 / Math.sqrt(3) / 10, rf = .2 / Math.sqrt(3) / 100, r5 = Math.sqrt(re * re + rf * rf), u5 = .01 * r5;
  const ex5 = { id: '5', groupe: 'c', titre: 'Pipette ou éprouvette ?', desc: 'Comparer deux instruments pour une dilution',
    contexte: `<p>On dilue 10 fois une solution de concentration c<sub>0</sub> = 0,100 ${MOLL} (incertitude négligeable).</p><p>c<sub>1</sub> = ${fr('c<sub>0</sub> × V<sub>0</sub>', 'V<sub>1</sub>')}.</p><p>V<sub>0</sub> = 10,0 mL se prélève avec :</p><p>une pipette jaugée, tolérance 0,04 mL, u = ${fr('t', rac('3'))} ;</p><p>ou une éprouvette graduée tous les 0,2 mL.</p><p>Fiole jaugée V<sub>1</sub> = 100,0 mL : u(V<sub>1</sub>) = 0,12 mL.</p>`,
    parties: () => [
      nombre('Calcule u(V<sub>0</sub>) avec la pipette jaugée.', 'u(V<sub>0</sub>) =', .04 / Math.sqrt(3), 'mL', '0,023', demo([`u(V<sub>0</sub>) = ${fr('0,04', rac('3'))}`, '= 0,023 mL'])),
      nombre('Calcule u(V<sub>0</sub>) avec l\'éprouvette (aucune formule fournie).', 'u(V<sub>0</sub>) =', .2 / Math.sqrt(3), 'mL', '0,12', demo([`u(V<sub>0</sub>) = ${fr('graduation', rac('3'))}`, `= ${fr('0,2', rac('3'))}`, '= 0,12 mL'])),
      { type: 'gabarit', q: 'Complète les incertitudes relatives, en %, avec 2 chiffres significatifs.', calc: true, morceaux: ['pipette :', { v: rp * 100, affiche: '0,23', tol: .006, aria: 'pipette' }, '% ; éprouvette :', { v: re * 100, affiche: '1,2', tol: .055, aria: 'éprouvette' }, '% ; fiole :', { v: rf * 100, affiche: '0,12', tol: .006, aria: 'fiole' }, '%'],
        diag: v => (proche(v[0], rp, .06) ? 'Multiplie par 100 pour les avoir en %.' : 'Calcule u(V) ÷ V × 100, avec V = 10,0 mL, puis V = 100,0 mL pour la fiole.'), correction: demo([`${fr('0,023', '10,0')} = 0,23 %`, `${fr('0,12', '10,0')} = 1,2 %`, `${fr('0,12', '100,0')} = 0,12 %`]) },
      choix('Quel instrument choisir pour prélever V<sub>0</sub> ?', [['p', 'la pipette jaugée'], ['e', 'l\'éprouvette graduée'], ['i', 'peu importe, la fiole est très précise']], 'p', `<p>Avec l'éprouvette, V<sub>0</sub> devient de loin la source d'erreur principale.</p>${figSources({ liste: [{ nom: 'V<sub>0</sub> à la pipette', r: rp * 100 }, { nom: 'V<sub>0</sub> à l\'éprouvette', r: re * 100 }, { nom: 'V<sub>1</sub> à la fiole', r: rf * 100 }] })}`, { indices: { e: '1,2 % contre 0,23 %.', i: 'La plus grande incertitude relative l\'emporte.' } }),
      res(`Avec l'éprouvette, ${fr('u(c<sub>1</sub>)', 'c<sub>1</sub>')} = 0,0116 et c<sub>1</sub> = 0,0100 ${MOLL}. Écris le résultat.`, 'c<sub>1</sub>', .01, u5, MOLL, demo(['u(c<sub>1</sub>) = 0,0116 × 0,0100', `= 0,00012 ${MOLL}`, '> 5 décimales :', `c<sub>1</sub> = 0,01000 ${MOLL}`]))] };

  /* ---------- 6. Lait (type bac) ---------- */
  const uE6 = .1 / Math.sqrt(3), uA6 = .03 / Math.sqrt(3), r6 = Math.sqrt(.01 ** 2 + (uE6 / 8.4) ** 2 + (uA6 / 20) ** 2);
  const ex6 = { id: '6', groupe: 'd', titre: 'Ce lait est-il encore frais ?', desc: 'Situation de type bac : titrage, formule composée, z-score, critique du protocole',
    contexte: `<p>Un lait est frais si sa concentration en masse d'acide lactique ne dépasse pas 1,80 ${GL}. On titre V<sub>A</sub> de lait par une solution d'hydroxyde de sodium :</p><p>C<sub>m</sub> = ${fr('c<sub>B</sub> × V<sub>E</sub>', 'V<sub>A</sub>')} × M, avec M = 90,0 g·mol<sup>−1</sup></p><p>c<sub>B</sub> = 0,0500 ${MOLL} et u(c<sub>B</sub>) = 0,0005 ${MOLL}</p><p>V<sub>A</sub> = 20,0 mL, pipette de tolérance t = 0,03 mL</p><p>V<sub>E</sub> = 8,4 mL, lu sur une burette graduée tous les 0,1 mL</p><p>Formules fournies :</p><p>u(V<sub>A</sub>) = ${fr('t', rac('3'))}</p><p>${fr('u(C<sub>m</sub>)', 'C<sub>m</sub>')} = ${rac(`${carre('u(c<sub>B</sub>)', 'c<sub>B</sub>')} + ${carre('u(V<sub>E</sub>)', 'V<sub>E</sub>')} + ${carre('u(V<sub>A</sub>)', 'V<sub>A</sub>')}`)}</p>`,
    parties: () => [
      nombre('Calcule C<sub>m</sub>.', 'C<sub>m</sub> =', 1.89, GL, '1,89', demo([`C<sub>m</sub> = ${fr('0,0500 × 8,4', '20,0')} × 90,0`, `= 1,89 ${GL}`]), { rel: .006, diag: v => (proche(v, .021, .02) ? 'Multiplie par la masse molaire M.' : '') }),
      nombre('Calcule u(V<sub>E</sub>). Aucune formule n\'est fournie.', 'u(V<sub>E</sub>) =', uE6, 'mL', '0,058', demo([`u(V<sub>E</sub>) = ${fr('graduation', rac('3'))}`, `= ${fr('0,1', rac('3'))}`, '= 0,058 mL'])),
      nombre('Calcule u(V<sub>A</sub>).', 'u(V<sub>A</sub>) =', uA6, 'mL', '0,017', demo([`u(V<sub>A</sub>) = ${fr('0,03', rac('3'))}`, '= 0,017 mL'])),
      nombre('Calcule l\'incertitude relative sur C<sub>m</sub>, en %.', `${fr('u(C<sub>m</sub>)', 'C<sub>m</sub>')} =`, r6 * 100, '%', cs(r6 * 100, 2), demo([`${fr('0,0005', '0,0500')} = 0,010`, `${fr('0,058', '8,4')} = 0,0069`, `${fr('0,017', '20,0')} = 0,00085`, `${rac('0,010<sup>2</sup> + 0,0069<sup>2</sup> + 0,00085<sup>2</sup>')} = 0,012`, `= ${cs(r6 * 100, 2)} %`]), { rel: .05, diag: v => (proche(v, r6, .05) ? 'Multiplie par 100 pour l\'avoir en %.' : proche(v, 1.776, .03) ? 'Mets chaque terme au carré avant de les ajouter, puis prends la racine carrée.' : proche(v, r6 * r6, .08) || proche(v, r6 * r6 * 100, .08) ? 'Il manque la racine carrée.' : '') }),
      res('Calcule u(C<sub>m</sub>), puis écris le résultat.', 'C<sub>m</sub>', 1.89, 1.89 * r6, GL, demo(['u(C<sub>m</sub>) = 0,012 × 1,89', `= 0,023 ${GL}`, '> 3 décimales :', `C<sub>m</sub> = 1,890 ${GL}`]), { diag: (vx, vu) => (vu != null && proche(vu, r6, .05) ? 'C\'est l\'incertitude relative : multiplie-la par C<sub>m</sub>.' : '') }),
      Object.assign(zs('C', 1.89, 1.8, .023, 3, 3), { q: `Calcule le z-score, avec la limite 1,80 ${GL} comme valeur de référence.` }),
      choix('Que conclure ?', [['n', 'z > 2 : la valeur mesurée n\'est pas compatible avec la limite, le lait n\'est plus frais.'], ['c', 'z ≤ 2 : la valeur mesurée est compatible avec la limite.'], ['r', '1,89 est proche de 1,80 : le lait est frais.']], 'n', '<p>z = 3,9 > 2 : l\'écart ne s\'explique pas par l\'incertitude. La concentration dépasse la limite.</p>', { indices: { c: 'Regarde ta valeur de z.', r: '« Proche » ne suffit pas : on compare l\'écart à l\'incertitude-type.' } }),
      choix('Quelle source d\'erreur pèse le plus ?', [['b', 'c<sub>B</sub>'], ['e', 'V<sub>E</sub>'], ['a', 'V<sub>A</sub>']], 'b', demo([`${fr('0,0005', '0,0500')} = 1,0 %`, `${fr('0,058', '8,4')} = 0,69 %`, `${fr('0,017', '20,0')} = 0,085 %`]), { indice: 'Calcule u(x) ÷ x pour les trois grandeurs. Pour V<sub>A</sub>, u = 0,03 ÷ √3.', melanger: false }),
      grille('Ces propositions améliorent-elles nettement le protocole ?', [['Utiliser une solution titrante de concentration mieux connue', 'o', 'c<sub>B</sub> est la source principale.'], ['Remplacer la pipette de 20,0 mL par une plus précise', 'n', 'V<sub>A</sub> pèse seulement 0,085 %.'], ['Refaire le titrage plusieurs fois et faire la moyenne de V<sub>E</sub>', 'o', 'V<sub>E</sub> est la deuxième source : la répétition réduit son incertitude-type.'], ['Mesurer V<sub>A</sub> avec une éprouvette graduée', 'n', 'Une éprouvette est moins précise qu\'une pipette jaugée.']], '<p>On agit d\'abord sur c<sub>B</sub>, puis sur V<sub>E</sub>.</p>')] };

  /* ---------- 7. Panneau solaire : notice d'un multimètre (type bac) ---------- */
  const NU = INC.ligneNotice('v20', 17.84), NI = INC.ligneNotice('i10', 4.52), u7U = .069, u7I = .081, P7 = 17.84 * 4.52, r7 = Math.sqrt((u7U / 17.84) ** 2 + (u7I / 4.52) ** 2), q7 = INC.partiesNotice(NU), i7 = INC.partiesNotice(NI);
  const corr = p => { const c = Object.assign({}, p, { correction: p.solution }); delete c.solution; return c; };
  const ex7 = { id: '7', groupe: 'd', titre: 'Puissance d\'un panneau solaire', desc: 'Notice d\'un multimètre (pourcentage et digits), formule composée, z-score, critique du protocole',
    contexte: `<p>On mesure la tension et l'intensité continues fournies par un panneau solaire avec deux multimètres identiques.</p><p>Calibre 20 V : l'écran affiche 17,84 V.</p><p>Calibre 10 A : l'écran affiche 4,52 A.</p><p>Extrait de la notice :</p>${INC.tableNotice()}
      <p>Formules fournies :</p><p>u(x) = ${fr('Δ', rac('3'))}</p><p>P = U × I</p><p>${fr('u(P)', 'P')} = ${rac(`${carre('u(U)', 'U')} + ${carre('u(I)', 'I')}`)}</p><p>Dans ces conditions, le constructeur annonce une puissance de 85,0 W.</p>`,
    parties: () => [
      Object.assign(corr(q7.digit), { q: 'Mesure de U : que vaut 1 digit ?', label: '1 digit =' }),
      Object.assign(corr(q7.delta), { q: 'Calcule la précision Δ sur la tension.' }),
      nombre('Calcule u(U).', 'u(U) =', INC.uNotice(NU), 'V', '0,069', demo(INC.demoU(NU)), { diag: v => (proche(v, INC.precision(NU), .02) ? 'C\'est Δ : divise par √3.' : '') }),
      Object.assign(corr(i7.delta), { q: 'Calcule la précision Δ sur l\'intensité.' }),
      nombre('Calcule u(I).', 'u(I) =', INC.uNotice(NI), 'A', '0,081', demo(INC.demoU(NI)), { diag: v => (proche(v, INC.precision(NI), .02) ? 'C\'est Δ : divise par √3.' : '') }),
      nombre('Calcule la puissance P.', 'P =', P7, 'W', cs(P7, 4), demo(['P = 17,84 × 4,52', `= ${cs(P7, 4)} W`]), { rel: .004 }),
      res('Calcule u(P), puis écris le résultat.', 'P', P7, P7 * r7, 'W', demo([`${fr('0,069', '17,84')} = 0,0039`, `${fr('0,081', '4,52')} = 0,0179`, `${rac('0,0039<sup>2</sup> + 0,0179<sup>2</sup>')} = 0,0183`, `u(P) = 0,0183 × ${cs(P7, 4)}`, '= 1,5 W', '> 1 décimale :', 'P = 80,6 W']), { diag: (vx, vu) => (vu != null && proche(vu, r7, .06) ? 'C\'est l\'incertitude relative : multiplie-la par P.' : '') }),
      zs('P', 80.6, 85, 1.5, 1, 1), conclure(INC.Z(80.6, 85, 1.5), 'La mesure est compatible avec la valeur du constructeur.', 'La mesure n\'est pas compatible avec la valeur du constructeur.'),
      choix('Quelle source d\'erreur pèse le plus ?', [['I', 'l\'intensité I'], ['U', 'la tension U']], 'I', '<p>1,8 % pour l\'intensité, 0,39 % pour la tension.</p>', { indice: 'Compare u(U) ÷ U et u(I) ÷ I.', melanger: false }),
      grille('Ces propositions réduisent-elles nettement u(P) ?', [['Prendre un ampèremètre de précision ± (0,5 % + 2 digits)', 'o', 'L\'intensité est la source principale.'], ['Prendre un voltmètre dix fois plus précis', 'n', 'La tension pèse déjà très peu : 0,39 % contre 1,8 %.'], ['Écrire P avec plus de décimales', 'n', 'Des chiffres en plus ne rendent pas la mesure plus précise.']], '<p>Il faut agir sur la mesure de l\'intensité.</p>')] };

  Object.assign(INC, { EXERCICES: [ex1, ex2, ex3, ex4, ex5, ex6, ex7], GROUPES_EX: [{ id: 'a', titre: 'Type A' }, { id: 'b', titre: 'Type B et formule composée' }, { id: 'c', titre: 'Monte-Carlo et choix du matériel' }, { id: 'd', titre: 'Type bac' }] });
})();
