/* ============================================================
   Étapes de cours communes à la 2de et à la 1re spécialité (moteur assets/cours.js).
   Chaque fonction INC.ETAPES.nom(titre, …données) renvoie une étape (c) => carte ; les exemples et les valeurs
   sont donnés par la page de chaque niveau.
     variabilite(t), instrument(t), decalage(t)   la mesure varie ; influence de l'instrument et du protocole ; mesures décalées
     histogramme(t, D1, D2)       D = { txt, L, vals, dec, nom, unite }
     dispersion(t, P)             P = { nom, unite, dec, vals, a: [titre, eff], b: [titre, eff] } : deux histogrammes
     moyenne(t, D1, D2)           moyenne calculée à la main (peu de valeurs)
     ecartType(t, P)              deux histogrammes et leurs écarts-types
     alaCalculatrice(t, S)        S = situation de INC.SERIES_A
     sens(t, C1, C2)              signification de l'incertitude-type : barre de 2 u(x) de chaque côté
     evaluer(t, o)                u = écart-type / √n ; o = { typeA, C, n, s (exemple), at: { txt, n, s, gr, unite } }
     ecrire(t, o)                 écrire un résultat ; o = { ex: [[nom, x, u, unite], …], at: [[titre, nom, x, u, unite], …] }
     comparer(t, C1, C2, L)       C1 compatible, C2 non compatible ; L : situations d'« À toi »
     interpreter(t, G)            G = { nom, unite, ref, lignes, txt } : plusieurs groupes sur le même graphique
     retenir(cles, liens)         « À retenir »
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC, { exemple } = window.COURS;
  const { o, fr, rac, demo, versCours, fmt, cs, SIG, stats, compter, etaler, figHisto, figBarre, partieHisto, partieBarre, partieConclure, figC, P95, proche, ecrireU, ecrireX, decimales, resultat, fq } = INC;
  const lst = (L, dec, U) => INC.ecrireSerie(L, dec).replace('</p>', ` (en ${U})</p>`);
  const h = (D, x) => figHisto(Object.assign({ vals: D.vals, eff: compter(D.L, D.vals), dec: D.dec, nom: D.nom, unite: D.unite }, x));

  /* ---------- Histogramme ---------- */
  const histogramme = (t, D1, D2) => c => {
    const k = c.carte(t), e1 = compter(D1.L, D1.vals), e2 = compter(D2.L, D2.vals), i1 = e1.indexOf(Math.max(...e1)), i2 = e2.indexOf(Math.max(...e2));
    c.ajouter(k, `<div class="cours-bloc"><p>Un <b>histogramme</b> montre d'un coup d'œil comment les mesures se répartissent.</p>
        <div class="cle"><p>En abscisse : la grandeur mesurée.</p><p>En ordonnée : le <b>nombre de mesures</b> qui ont donné cette valeur.</p></div></div>
      ${exemple(`<p>${D1.txt}</p>${lst(D1.L, D1.dec, D1.unite)}${h(D1)}<p>La valeur ${fmt(D1.vals[i1], D1.dec)} ${D1.unite} a été trouvée ${e1[i1]} fois : sa colonne monte jusqu'à ${e1[i1]}.</p>`)}`);
    c.aToi(k, [{ titre: 'Construis un histogramme', enonce: `<p>${D2.txt}</p>${lst(D2.L, D2.dec, D2.unite)}`, parties: [
      versCours(partieHisto(D2)),
      versCours(fq.choix('Quelle valeur a été trouvée le plus souvent ?', D2.vals.map((v, i) => o('v' + i, `${fmt(v, D2.dec)} ${D2.unite}`)), 'v' + i2, { melanger: false, colonne: false, indice: 'Cherche la colonne la plus haute.', solution: `<p>${fmt(D2.vals[i2], D2.dec)} ${D2.unite} : ${e2[i2]} mesures.</p>` })) ] }]);
    return k;
  };

  /* ---------- Dispersion lue sur deux histogrammes ---------- */
  const deux = (P, x) => `<div class="inc-figs2">${[P.a, P.b].map((s, i) => figHisto(Object.assign({ vals: P.vals, eff: s[1], dec: P.dec, nom: P.nom, unite: P.unite, titre: s[0], max: Math.max(...P.a[1], ...P.b[1]), haut: 210 }, x && x[i]))).join('')}</div>`;
  const dispersion = (t, P) => c => {
    const k = c.carte(t);
    c.ajouter(k, `<div class="cours-bloc"><div class="cle"><p>Histogramme <b>étroit</b> : les mesures sont resserrées, peu dispersées.</p><p>Histogramme <b>large</b> : les mesures sont étalées, très dispersées.</p></div>
        <p>Pour comparer deux histogrammes, vérifie d'abord que les axes ont les mêmes graduations.</p></div>
      ${exemple(`<p>${P.txt}</p>${deux(P)}<p>L'histogramme de droite est plus large : ses mesures sont plus dispersées.</p>`)}`);
    c.aToi(k, [{ titre: 'Compare', enonce: `<p>${P.txt2}</p>${deux(P.p2)}`, parties: [
      versCours(fq.choix('Quelles mesures sont les moins dispersées ?', [o('a', P.p2.a[0]), o('b', P.p2.b[0])], P.p2.bon, { melanger: false, indice: 'Cherche l\'histogramme le plus étroit, pas le plus haut.', solution: '<p>Son histogramme est le plus étroit.</p>' })) ] }]);
    return k;
  };

  /* ---------- Moyenne ---------- */
  const moyenne = (t, D1, D2) => c => {
    const k = c.carte(t), s1 = stats(D1.L), s2 = stats(D2.L), calc = (D, s) => demo([`${D.moy} = ${fr(D.L.map(v => fmt(v, D.dec)).join(' + '), D.L.length)}`, `= ${fr(fmt(+s.som.toFixed(6), D.dec), D.L.length)}`, `= ${fmt(+s.moy.toFixed(6))} ${D.unite}`]);
    c.ajouter(k, `<div class="cours-bloc"><div class="cle"><p>La <b>moyenne</b> des mesures est la meilleure estimation de la grandeur. Elle se note x̄.</p><p class="ph-formule">x̄ = ${fr('somme des mesures', 'nombre de mesures')}</p></div></div>
      ${exemple(`<p>${D1.txt}</p>${lst(D1.L, D1.dec, D1.unite)}${calc(D1, s1)}`)}`);
    c.aToi(k, [{ titre: 'Calcule une moyenne', enonce: `<p>${D2.txt}</p>${lst(D2.L, D2.dec, D2.unite)}`, parties: [
      versCours({ type: 'nombre', q: 'Calcule la moyenne.', label: `${D2.moy} =`, valeur: s2.moy, unite: D2.unite, signe: false, calc: true, rel: .0005, diag: v => (proche(v, s2.som, .001) ? `C'est la somme : divise-la par ${D2.L.length}.` : v < s2.min || v > s2.max ? 'La moyenne est forcément entre la plus petite et la plus grande mesure.' : ''), solution: calc(D2, s2) }) ] }]);
    return k;
  };

  /* ---------- Écart-type ---------- */
  const ecartType = (t, P) => c => {
    const k = c.carte(t), s = q => cs(stats(etaler(P.vals, q[1])).s, 2), s2 = q => cs(stats(etaler(P.p2.vals, q[1])).s, 2), Q = P.p2;
    c.ajouter(k, `<div class="cours-bloc"><p>L'<b>écart-type</b> mesure la dispersion par un nombre, dans la même unité que les mesures.</p>
        <div class="cle"><p>Petit écart-type : mesures <b>resserrées</b> autour de la moyenne.</p><p>Grand écart-type : mesures <b>étalées</b>.</p></div></div>
      ${exemple(`${deux(P)}<p>À gauche : écart-type ${s(P.a)} ${P.unite}.</p><p>À droite : écart-type ${s(P.b)} ${P.unite}. Les mesures sont plus dispersées.</p>`)}`);
    c.aToi(k, [{ titre: 'Associe', enonce: `<p>${P.txt2}</p>${deux(Q)}`, parties: [
      versCours({ type: 'grille', q: 'Quel est l\'écart-type de chaque série ?', options: [Q.a, Q.b].map((q, i) => o('ab'[i], `${s2(q)} ${Q.unite}`)).sort((x, y) => (x.label > y.label ? 1 : -1)), lignes: [Q.a, Q.b].map((q, i) => ({ id: 'ab'[i], label: q[0], bonne: 'ab'[i], indice: 'Le plus grand écart-type va avec l\'histogramme le plus large.' })), solution: '<p>Plus l\'histogramme est large, plus l\'écart-type est grand.</p>' }) ] }]);
    return k;
  };
  const alaCalculatrice = (t, S, n) => c => {
    const k = c.carte(t), { L, st } = INC.tirerSerie(S, n), E = stats(INC.SERIE_EX);
    c.ajouter(k, `<div class="cours-bloc"><p>Tu n'as pas à calculer l'écart-type à la main : la calculatrice ou le tableur le donne.</p>
        <div class="cle"><p><b class="cle-titre">Calculatrice</b> : mode statistiques. Prends <b>s</b>, <b>sx</b> ou <b>Sx</b> : c'est <b>le plus grand</b> des deux écarts-types affichés. On le note aussi ${SIG}.</p>
          <p><b class="cle-titre">Tableur</b> : <span class="bas-code">=MOYENNE(…)</span> et <span class="bas-code">=ECARTYPE.STANDARD(…)</span>.</p></div>
        <div class="er-actions"><button type="button" class="btn-primary" data-calculatrice="mode">Mode d'emploi de ma calculatrice</button></div></div>
      ${exemple(`<p>On pèse cinq fois le même objet :</p>${lst(E.L, 2, 'g')}<p>La calculatrice affiche :</p>${demo([`m̄ = ${fmt(E.moy, 3)} g`, `s = ${cs(E.s, 3)} g`, `σ = ${cs(E.sigma, 3)} g`, '> On garde le plus grand :', `écart-type = ${cs(E.s, 3)} g`])}`)}`);
    c.aToi(k, [{ titre: 'Une série à traiter', enonce: `<p>${S.txt(n)}</p>${lst(L, S.dec, S.unite)}`, parties: INC.partiesSerie(st, { unite: S.unite, nom: S.gr, moy: S.moy, dec: S.dec }).slice(0, 2).map(versCours) }]);
    return k;
  };

  /* ---------- Ce que veut dire l'incertitude-type ---------- */
  const sens = (t, C1, C2) => c => {
    const k = c.carte(t), a = +(C1.x - 2 * C1.u).toFixed(6), b = +(C1.x + 2 * C1.u).toFixed(6);
    c.ajouter(k, `<div class="cours-bloc"><p>Une mesure varie : une seule valeur ne suffit pas. On l'accompagne de son <b>incertitude-type</b>, notée <b>u(x)</b>.</p>
        <div class="cle"><p>u(x) estime l'<b>étendue des valeurs</b> que l'on peut raisonnablement donner à la grandeur mesurée. Elle a la même unité que x.</p>
          <p>Petite u(x) : mesure précise. Grande u(x) : mesure peu précise.</p></div>
        <p>On la représente par une <b>barre</b> qui va de x − 2 u(x) à x + 2 u(x).</p>
        <div class="cle"><p>La barre a environ <b>${P95} de chances</b> de contenir la vraie valeur.</p></div></div>
      ${exemple(`<p>${C1.t}</p>${demo([`2 u(${C1.n}) = 2 × ${fmt(C1.u)}`, `= ${fmt(+(2 * C1.u).toFixed(6))} ${C1.U}`, `${fmt(C1.x, C1.d)} − ${fmt(+(2 * C1.u).toFixed(6))} = ${fmt(a, C1.d)} ${C1.U}`, `${fmt(C1.x, C1.d)} + ${fmt(+(2 * C1.u).toFixed(6))} = ${fmt(b, C1.d)} ${C1.U}`])}${figBarre({ x: C1.x, u: C1.u, nom: C1.n, unite: C1.U })}`)}`);
    c.aToi(k, [
      { titre: 'Trace la barre', enonce: `<p>${C2.t}</p>`, parties: [versCours(partieBarre(C2))] },
      { titre: 'Deux groupes', enonce: `<p>Deux groupes ont mesuré la même grandeur.</p>${figBarre({ lignes: [{ x: C2.x, u: C2.u, nom: 'groupe A' }, { x: C2.x + C2.u, u: C2.u / 2, nom: 'groupe B' }], nom: C2.n, unite: C2.U })}`, parties: [
        versCours(fq.choix('Quel groupe a la mesure la plus précise ?', [o('a', 'groupe A'), o('b', 'groupe B')], 'b', { melanger: false, indices: { a: 'Une barre longue veut dire une grande incertitude-type.' }, solution: '<p>Sa barre est la plus courte : son incertitude-type est la plus petite.</p>' })) ] }]);
    return k;
  };

  /* ---------- Évaluer u par une approche statistique ---------- */
  const evaluer = (t, P) => c => {
    const k = c.carte(t), E = P.ex, A = P.at, u = E.s / Math.sqrt(E.n), ua = A.s / Math.sqrt(A.n), et = P.typeA ? SIG : 'écart-type';
    c.ajouter(k, `<div class="cours-bloc"><p>On a fait <b>n mesures</b> de la même grandeur. Le résultat est leur moyenne x̄.</p>
        <div class="cle"><p>${P.typeA ? '<b class="cle-titre">Évaluation de type A</b> (approche statistique) : l\'' : 'L\''}incertitude-type de la moyenne est</p><p class="ph-formule grand">u(x) = ${fr(et, rac('n'))}</p></div>
        <p>${P.typeA ? 'n est le nombre de mesures. ' : 'Cette formule est toujours donnée dans l\'énoncé. '}Plus on fait de mesures, plus u(x) est petite.</p><p>La barre de 2 u(x) de chaque côté se place alors autour de la <b>moyenne</b> : elle a environ ${P95} de chances de contenir la vraie valeur.</p></div>
      ${exemple(`<p>${E.txt}</p>${demo([`u(${E.gr}) = ${fr(et, rac('n'))}`, `= ${fr(fmt(E.s), rac(E.n))}`, Number.isInteger(Math.sqrt(E.n)) ? `= ${fr(fmt(E.s), Math.sqrt(E.n))}` : '', `= ${ecrireU(u)} ${E.unite}`])}`)}`);
    c.aToi(k, [
      { titre: 'Calcule', enonce: `<p>${A.txt}</p>`, parties: [versCours({ type: 'nombre', q: `Calcule u(${A.gr}).`, label: `u(${A.gr}) =`, valeur: ua, unite: A.unite, signe: false, calc: true, tol: INC.tolU(ua), affiche: ecrireU(ua),
        diag: v => (proche(v, A.s / A.n, .02) ? `Divise par √${A.n}, pas par ${A.n}.` : proche(v, A.s, .01) ? 'C\'est l\'écart-type : divise-le par √n.' : proche(v, A.s * Math.sqrt(A.n), .02) ? 'Il faut diviser par √n, pas multiplier.' : ''), solution: demo([`u(${A.gr}) = ${fr(fmt(A.s), rac(A.n))}`, `= ${ecrireU(ua)} ${A.unite}`]) })] },
      { titre: 'Plus de mesures', parties: [versCours(fq.choix('Tu fais davantage de mesures, avec le même instrument. L\'incertitude-type de la moyenne :', [o('d', 'diminue'), o('a', 'augmente'), o('m', 'ne change pas')], 'd', { melanger: false, indices: { a: 'On divise par √n : quand n augmente, le résultat est plus petit.', m: 'L\'écart-type ne change presque pas, mais on le divise par √n.' }, solution: '<p>On divise par √n : plus n est grand, plus u(x) est petite.</p>' }))] }]);
    return k;
  };

  /* ---------- Écrire un résultat ---------- */
  const solE = (nom, x, u, U) => { const d = decimales(u); return demo(['> 2 chiffres significatifs :', `u(${nom}) = ${ecrireU(u)} ${U}`, `> ${d ? `${d} décimale${d > 1 ? 's' : ''}` : 'Aucune décimale'} :`, `${nom} = ${ecrireX(x, u)} ${U}`]); };
  const ecrire = (t, P) => c => {
    const k = c.carte(t);
    c.ajouter(k, `<div class="cours-bloc"><div class="cle"><p><b class="cle-titre">1.</b> Arrondis l'incertitude-type à <b>2 chiffres significatifs</b>.</p><p><b class="cle-titre">2.</b> Arrondis la valeur à la <b>même dernière décimale</b>.</p><p><b class="cle-titre">3.</b> Écris « x = … avec l'incertitude-type u(x) = … », avec les unités.</p></div>
        <p>Écrire plus de chiffres ferait croire que la mesure est plus précise qu'elle ne l'est.</p></div>
      ${P.ex.map(e => exemple(`<p>La calculatrice donne ${e[0]} = ${fmt(e[1])} ${e[3]} et u(${e[0]}) = ${fmt(e[2])} ${e[3]}.</p>${solE(...e)}<p class="inc-res">${resultat(e[0], e[1], e[2], e[3])}</p>`)).join('')}`);
    c.aToi(k, [
      { titre: 'Combien de chiffres significatifs ?', parties: [versCours({ type: 'grille', q: 'Compte les chiffres significatifs.', options: [o('1', '1'), o('2', '2'), o('3', '3')], lignes: [{ id: 1, label: '0,035', bonne: '2', indice: 'Les zéros placés avant le premier chiffre non nul ne comptent pas.' }, { id: 2, label: '0,20', bonne: '2', indice: 'Le zéro de droite compte, celui de gauche non.' }, { id: 3, label: '0,4', bonne: '1', indice: 'Le zéro de gauche ne compte pas.' }, { id: 4, label: '1,25', bonne: '3', indice: 'Tous les chiffres comptent.' }] })] },
    ].concat(P.at.map(a => ({ titre: a[0], enonce: `<p>${a[1]} = ${fmt(a[2])} ${a[4]} et u(${a[1]}) = ${fmt(a[3])} ${a[4]}.</p>`, parties: [versCours({ type: 'resultat', q: 'Écris le résultat.', nom: a[1], x: a[2], u: a[3], unite: a[4], solution: solE(a[1], a[2], a[3], a[4]) })] }))));
    return k;
  };

  /* ---------- Comparer à une valeur de référence ---------- */
  const comparer = (t, C1, C2, L) => c => {
    const k = c.carte(t), ex = (C, ti) => exemple(`<p>${C.t}</p>${figC(C)}<p>${INC.compatible(C) ? 'La valeur de référence est <b>dans</b> la barre.' : 'La valeur de référence est <b>en dehors</b> de la barre.'}</p><p>${INC.compatible(C) ? C.oui : C.non}</p>`, ti);
    c.ajouter(k, `<div class="cours-bloc"><p>La <b>valeur de référence</b> x<sub>ref</sub> est la valeur attendue : elle vient d'une table de données, d'une étiquette ou d'un constructeur.</p>
        <div class="cle"><p><b class="cle-titre">1.</b> Place la mesure, puis la barre : <b>2 u(x) de chaque côté</b>.</p><p><b class="cle-titre">2.</b> Place la valeur de référence.</p>
          <p><b class="cle-titre">3.</b> Dans la barre : mesure <b>compatible</b> avec la référence.</p><p>En dehors de la barre : mesure <b>non compatible</b>.</p></div>
        <p>La barre a environ ${P95} de chances de contenir la vraie valeur : une valeur de référence en dehors est très peu probable si tout s'est bien passé.</p></div>
      ${ex(C1, 'Exemple : valeurs compatibles')}${ex(C2, 'Exemple : valeurs non compatibles')}`);
    c.aToi(k, L.map(C => ({ titre: C.titre, enonce: `<p>${C.t}</p>`, parties: [versCours(partieBarre(C)), versCours(partieConclure(C))] })));
    return k;
  };
  const interpreter = (t, G) => c => {
    const k = c.carte(t), ok = G.lignes.map(l => Math.abs(l.x - G.ref) <= 2 * l.u);
    c.ajouter(k, `<div class="cours-bloc"><p>Quand la valeur de référence est en dehors de la barre, cherche pourquoi :</p>
        <div class="cle"><ul class="inc-liste"><li>un appareil mal réglé, qui décale toutes les mesures ;</li><li>une erreur de manipulation ou de lecture ;</li><li>une incertitude-type estimée trop petite ;</li><li>une valeur de référence qui ne correspond pas à l'expérience (autre température, produit impur…).</li></ul></div>
        <p>Une barre <b>longue</b> contient plus facilement la valeur de référence. La mesure est compatible, mais elle n'est pas meilleure : elle est moins précise.</p></div>
      ${exemple(`<p>${G.txt}</p>${figBarre({ lignes: G.lignes, ref: G.ref, nom: G.nom, unite: G.unite, pct: false })}<p class="inc-legende">Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>${G.lignes.map((l, i) => `<p>${INC.cap(l.nom)} : ${ok[i] ? 'compatible' : 'non compatible'}${l.com ? `, ${l.com}` : ''}.</p>`).join('')}`)}`);
    const Q = G.at;
    c.aToi(k, [{ titre: 'Trois autres groupes', enonce: `<p>${Q.txt}</p>${figBarre({ lignes: Q.lignes, ref: Q.ref, nom: Q.nom, unite: Q.unite, pct: false })}<p class="inc-legende">Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`, parties: [
      versCours({ type: 'grille', q: 'La mesure est-elle compatible avec la valeur de référence ?', options: [o('o', 'compatible'), o('n', 'non compatible')], lignes: Q.lignes.map((l, i) => ({ id: i, label: INC.cap(l.nom), bonne: Math.abs(l.x - Q.ref) <= 2 * l.u ? 'o' : 'n', indice: `${INC.cap(l.nom)} : le trait pointillé traverse-t-il la barre ?` })) }),
      versCours(fq.choix('Quel groupe a la mesure la plus précise ?', Q.lignes.map((l, i) => o('g' + i, l.nom)), 'g' + Q.lignes.reduce((b, l, i) => (l.u < Q.lignes[b].u ? i : b), 0), { melanger: false, indice: 'Cherche la barre la plus courte.', solution: `<p>${Q.fin}</p>` })) ] }]);
    return k;
  };
  /* ---------- La mesure varie ---------- */
  const { figPoints } = INC;
  const variabilite = t => c => {
    const k = c.carte(t), L = [120.3, 120.5, 120.4, 120.4, 120.6, 120.2, 120.4, 120.5];
    c.ajouter(k, `<div class="cours-bloc"><p>Mesure deux fois la même grandeur : tu ne trouves pas toujours la même valeur.</p>
        <div class="cle"><p>Cette <b>variabilité</b> est normale. Elle vient de l'opérateur, de l'instrument et du protocole.</p></div></div>
      ${exemple(`<p>Huit groupes mesurent la longueur de la même table avec le même mètre ruban.</p>${lst(L, 1, 'cm')}${figPoints({ lignes: [{ nom: 'un point par mesure', L }], nom: 'L', unite: 'cm', min: 120, max: 120.8, pas: .1, dec: 1 })}<p>Personne ne s'est trompé : le zéro n'est pas placé au même endroit, et la lecture change un peu.</p>`)}`);
    c.aToi(k, [{ titre: 'Un chronomètre', enonce: '<p>Dix élèves chronomètrent la chute de la même bille. Ils trouvent des durées un peu différentes.</p>', parties: [
      versCours(fq.choix('Pourquoi ?', [o('r', 'Le temps de réaction change d\'un élève à l\'autre, et d\'un essai à l\'autre.'), o('b', 'La bille tombe plus ou moins vite selon l\'élève.'), o('f', 'Un seul élève a la bonne valeur, les autres ont fait une faute.')], 'r', { colonne: true, indices: { b: 'La chute est la même : c\'est sa mesure qui change.', f: 'Même en travaillant bien, chaque mesure varie un peu.' }, solution: '<p>La grandeur ne change pas, sa mesure varie.</p>' })) ] }]);
    return k;
  };
  const resserre = t => c => {
    const k = c.carte(t), A = [49, 50, 50, 50, 50, 51, 51], B = [46, 48, 49, 50, 51, 53, 54];
    c.ajouter(k, `<div class="cours-bloc"><p>La <b>dispersion</b> dit si les mesures sont proches les unes des autres.</p><div class="cle"><p>Mesures <b>resserrées</b> : peu dispersées.</p><p>Mesures <b>étalées</b> : très dispersées.</p></div></div>
      ${exemple(`<p>Deux groupes mesurent sept fois le même volume.</p>${figPoints({ lignes: [{ nom: 'groupe A : resserrées', L: A }, { nom: 'groupe B : étalées', L: B }], nom: 'V', unite: 'mL', min: 44, max: 56, pas: 2, dec: 0 })}`)}`);
    c.aToi(k, [{ titre: 'Lis les listes', enonce: `<p>Deux groupes pèsent le même objet.</p><p><b>Groupe 1</b></p>${lst([24.9, 25.0, 25.1, 25.0, 25.0], 1, 'g')}<p><b>Groupe 2</b></p>${lst([24.6, 25.3, 24.9, 25.5, 24.7], 1, 'g')}`, parties: [
      versCours(fq.choix('Quel groupe a les mesures les plus dispersées ?', [o('1', 'groupe 1'), o('2', 'groupe 2')], '2', { melanger: false, indice: 'Compare la plus petite et la plus grande valeur de chaque liste.', solution: '<p>Groupe 1 : de 24,9 g à 25,1 g.</p><p>Groupe 2 : de 24,6 g à 25,5 g.</p>' })) ] }]);
    return k;
  };
  const instrument = t => c => {
    const k = c.carte(t);
    c.ajouter(k, `<div class="cours-bloc"><div class="cle"><p>L'<b>instrument</b> change la dispersion : un instrument plus précis donne des mesures plus resserrées.</p><p>Le <b>protocole</b> aussi : la façon de mesurer compte autant que l'instrument.</p></div></div>
      ${exemple(`<p>On prélève plusieurs fois 50 mL d'eau avec trois récipients.</p>${figPoints({ lignes: [{ nom: 'bécher', L: [46, 48, 49, 51, 52, 54] }, { nom: 'éprouvette graduée', L: [49, 50, 50, 50, 51, 51] }, { nom: 'pipette jaugée', L: [50, 50, 50, 50, 50, 50] }], nom: 'V', unite: 'mL', min: 44, max: 56, pas: 2, dec: 0 })}<p>La pipette jaugée est la plus précise.</p>`, 'Exemple : changer d\'instrument')}
      ${exemple(`<p>On cherche la période T d'un pendule, avec un chronomètre à main.</p><p>On mesure 10 périodes d'un coup : 14,3 s.</p>${demo([`T = ${fr('14,3', '10')}`, '= 1,43 s'])}<p>L'erreur due au temps de réaction est divisée par 10.</p>`, 'Exemple : changer de protocole')}`);
    c.aToi(k, [{ titre: 'Une feuille de papier', enonce: '<p>On veut mesurer l\'épaisseur d\'une feuille avec une règle graduée au millimètre.</p>', parties: [
      versCours(fq.choix('Quel protocole choisir ?', [o('p', 'Mesurer une pile de 100 feuilles, puis diviser par 100.'), o('u', 'Mesurer une feuille, dix fois de suite.'), o('g', 'Écraser la feuille avant de la mesurer.')], 'p', { colonne: true, indices: { u: 'Une feuille est bien plus fine qu\'une graduation : la règle ne peut pas la mesurer.', g: 'Ce serait mesurer une autre épaisseur.' }, solution: '<p>L\'erreur de lecture est partagée entre les 100 feuilles.</p>' })) ] }]);
    return k;
  };
  const decalage = t => c => {
    const k = c.carte(t), ax = { nom: 'm', unite: 'g', min: 98, max: 104, pas: 1, dec: 0, ref: 100, nomRef: 'masse exacte' };
    c.ajouter(k, `<div class="cours-bloc"><p>Un appareil mal réglé décale toutes les mesures dans le même sens.</p><div class="cle"><p>Des mesures <b>resserrées</b> ne sont pas forcément <b>justes</b>.</p></div></div>
      ${exemple(`<p>On pèse une masse de 100 g avec deux balances.</p>${figPoints(Object.assign({ lignes: [{ nom: 'balance 1', L: [99.5, 100, 100, 100, 100.5] }, { nom: 'balance 2', L: [102.5, 103, 103, 103, 103.5] }] }, ax))}<p>La balance 2 est aussi régulière que la balance 1, mais elle n'a pas été remise à zéro.</p>`)}`);
    c.aToi(k, [{ titre: 'Une troisième balance', enonce: figPoints(Object.assign({ lignes: [{ nom: 'balance 3', L: [98.5, 99, 99.5, 100, 100.5, 101, 101.5] }] }, ax)), parties: [
      versCours(fq.choix('Que dire de ses mesures ?', [o('e', 'Étalées autour de la masse exacte.'), o('d', 'Resserrées, mais décalées.'), o('j', 'Resserrées et proches de la masse exacte.')], 'e', { colonne: true, melanger: false, indice: 'Regarde la largeur du groupe de points, puis sa position par rapport au trait pointillé.', solution: '<p>Elles sont dispersées, mais pas décalées.</p>' })) ] }]);
    return k;
  };
  const retenir = (cles, liens) => c => {
    const k = c.carte('À retenir');
    c.ajouter(k, cles.map(x => `<div class="cle">${x}</div>`).join('') + `<div class="er-actions">${liens.map((l, i) => `<a class="${i ? 'btn-secondary' : 'btn-primary'}" style="text-decoration:none" href="${l[0]}">${l[1]}</a>`).join('')}</div>`);
    return k;
  };
  INC.ETAPES = { histogramme, dispersion, moyenne, ecartType, alaCalculatrice, sens, evaluer, ecrire, comparer, interpreter, retenir, variabilite, resserre, instrument, decalage, deux, lst };
})();
