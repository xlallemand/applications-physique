/* ============================================================
   Questions des séries, communes à la 2de et à la 1re spécialité. Chaque fonction INC.QB.nom(…) renvoie une
   question { theme, enonce, figure, parties } avec des valeurs tirées au hasard ; aucune ne se répète dans une série.
   Données du niveau (modules/donnees.js) : INC.HISTOS (contextes d'histogrammes), INC.SERIES_A (séries de mesures),
   INC.REFS (comparaisons), INC.RESULTATS (résultats à écrire : [nom, x, u, unité]).
   INC.QB.melange()   nouveau tirage des situations (à appeler au début de chaque série)
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { o, fq, fr, rac, demo, fmt, cs, hasard, melanger, entre, proche, stats, etaler, figHisto, figPoints, figBarre, partieHisto, partieBarre, partieConclure, figC, P95, ecrireU, ecrireX, decimales, partiesSerie, SIG, ecrireSerie } = INC;
  let refs = [], hs = [], res = [], S = null, C = null;
  const net = v => +v.toFixed(6);
  function melange() { hs = melanger(INC.HISTOS); res = melanger(INC.RESULTATS); const L = melanger(INC.REFS); refs = [];
    // compatibles et non compatibles alternées
    const oui = L.filter(INC.compatible), non = L.filter(c => !INC.compatible(c)); while (oui.length || non.length) { if (oui.length) refs.push(oui.pop()); if (non.length) refs.push(non.pop()); }
    if (Math.random() < .5) refs.reverse();
    C = hasard(INC.SERIES_A); S = INC.tirerSerie(C, hasard(INC.TAILLES)); }
  const vals = (H, n) => Array.from({ length: n }, (_, i) => net(H.v0 + i * H.pas));
  const FORMES = [[1, 2, 5, 3, 1], [1, 3, 4, 2, 1], [1, 2, 6, 2, 1], [2, 3, 5, 1, 1], [1, 1, 3, 4, 2]];
  const SERRE = [[0, 1, 3, 6, 2, 0, 0], [0, 0, 3, 5, 3, 1, 0], [0, 1, 4, 6, 1, 0, 0]], LARGE = [[1, 2, 2, 3, 2, 1, 1], [2, 1, 2, 3, 1, 2, 1], [1, 2, 3, 2, 2, 1, 1]];

  /* ---------- Histogrammes ---------- */
  function lireHisto(k) {
    const H = hs[k ? 4 : 0], V = vals(H, 5), e = hasard(FORMES), n = e.reduce((a, b) => a + b, 0), i = hasard([1, 2, 3]);
    const figure = z => { z.innerHTML = figHisto({ vals: V, eff: e, dec: H.dec, nom: H.nom, unite: H.unite }); }, im = e.indexOf(Math.max(...e));
    // k = 1 : valeur la plus fréquente, puis mesures inférieures à une valeur
    if (k) return { theme: 'Lire un histogramme', enonce: `<p>${H.txt}</p>`, figure, parties: [
      fq.choix('Quelle valeur a été trouvée le plus souvent ?', V.map((v, j) => o('v' + j, `${fmt(v, H.dec)} ${H.unite}`)), 'v' + im, { melanger: false, colonne: false, indice: 'Cherche la colonne la plus haute, puis lis sa valeur sous l\'axe.', solution: `<p>${fmt(V[im], H.dec)} ${H.unite}, trouvée ${e[im]} fois.</p>` }),
      fq.nombre(`Combien de mesures sont strictement inférieures à ${fmt(V[2], H.dec)} ${H.unite} ?`, 'Nombre :', e[0] + e[1], '', { signe: false, tol: 0, diag: v => (v === e[0] + e[1] + e[2] ? `Ne compte pas la colonne ${fmt(V[2], H.dec)} ${H.unite}.` : v === 2 ? 'C\'est le nombre de colonnes. Additionne leurs hauteurs.' : ''), indice: 'Additionne les hauteurs des colonnes placées à gauche.', solution: `<p>${e[0]} + ${e[1]} = ${e[0] + e[1]}</p>` })] };
    return { theme: 'Lire un histogramme', enonce: `<p>${H.txt}</p>`, figure, parties: [
      fq.nombre(`Combien de mesures ont donné ${fmt(V[i], H.dec)} ${H.unite} ?`, 'Nombre :', e[i], '', { signe: false, tol: 0, indice: 'Lis la hauteur de la colonne sur l\'axe de gauche.', solution: `<p>La colonne monte jusqu'à ${e[i]}.</p>` }),
      fq.nombre('Combien de mesures ont été faites en tout ?', 'Total :', n, 'mesures', { signe: false, tol: 0, diag: v => (v === 5 ? 'C\'est le nombre de colonnes. Additionne leurs hauteurs.' : v === Math.max(...e) ? 'C\'est la hauteur de la plus grande colonne. Additionne toutes les hauteurs.' : ''), indice: 'Additionne les hauteurs de toutes les colonnes.', solution: `<p>${e.join(' + ')} = ${n}</p>` })] };
  }
  function construire() {
    const H = hs[1], V = vals(H, 5), e = hasard(FORMES), L = melanger(etaler(V, e));
    return { theme: 'Construire un histogramme', enonce: `<p>${H.txt}</p>${INC.ETAPES_lst(L, H)}`, parties: [partieHisto({ L, vals: V, dec: H.dec, nom: H.nom, unite: H.unite })] };
  }
  function comparerHistos() {
    const H = hs[2], V = vals(H, 7), inv = Math.random() < .5, E = [hasard(SERRE), hasard(LARGE)]; if (inv) E.reverse();
    return { theme: 'Comparer deux séries', enonce: `<p>${H.txt2}</p>`, figure: z => { z.innerHTML = `<div class="inc-figs2">${E.map((e, i) => figHisto({ vals: V, eff: e, dec: H.dec, nom: H.nom, unite: H.unite, titre: 'Série ' + 'AB'[i], max: 6, haut: 210 })).join('')}</div>`; }, parties: [
      fq.choix('Quelle série est la plus dispersée ?', [o('0', 'Série A'), o('1', 'Série B')], inv ? '0' : '1', { melanger: false, indice: 'Regarde la largeur de l\'histogramme, pas la hauteur des colonnes.', solution: '<p>Son histogramme est le plus large.</p>' }),
      fq.choix('Quelle série a le plus petit écart-type ?', [o('0', 'Série A'), o('1', 'Série B')], inv ? '1' : '0', { melanger: false, indice: 'Petit écart-type : mesures resserrées.', solution: '<p>Ses mesures sont les plus resserrées.</p>' })] };
  }
  function moyenneMain() {
    const H = hs[3], V = vals(H, 5), L = melanger(hasard([[0, 1, 1, 2], [1, 2, 3, 4], [1, 2, 2, 3], [0, 2, 3, 3], [0, 1, 3, 4]])).map(i => V[i]), s = stats(L);
    return { theme: 'Moyenne', enonce: `<p>${H.txt4}</p>${INC.ETAPES_lst(L, H)}`, parties: [fq.nombre('Calcule la moyenne.', 'moyenne =', s.moy, H.unite, { signe: false, calc: true, rel: .0004, diag: v => (proche(v, s.som, .001) ? 'C\'est la somme : divise-la par 4.' : v < s.min || v > s.max ? 'La moyenne est entre la plus petite et la plus grande mesure.' : ''), solution: demo([`${fr(L.map(v => fmt(v, H.dec)).join(' + '), '4')} = ${fr(fmt(net(s.som), H.dec), '4')}`, `= ${fmt(net(s.moy))} ${H.unite}`]) })] };
  }

  /* ---------- Série à la calculatrice : k = 0 moyenne, 1 écart-type, 2 u ---------- */
  function serie(k) {
    const p = partiesSerie(S.st, { unite: C.unite, nom: C.gr, moy: C.moy, dec: C.dec })[k];
    if (k === 1) p.q = `Même série : ${p.q.charAt(0).toLowerCase()}${p.q.slice(1)}`;
    return { theme: ['Moyenne à la calculatrice', 'Écart-type à la calculatrice', 'Incertitude-type de la moyenne'][k], enonce: k < 2 ? `<p>${C.txt(S.L.length)}</p>${ecrireSerie(S.L, C.dec)}<p class="er-petit">Valeurs en ${C.unite}, n = ${S.L.length}.</p>` : `<p>${S.L.length} mesures ont donné un écart-type ${SIG} = ${cs(S.st.s, 4)} ${C.unite}.</p><p>Formule : u(${C.moy}) = ${fr(SIG, rac('n'))}</p>`, parties: [p] };
  }
  function lireEcran() {
    const m = INC.maCalculatrice() || INC.CALCULATRICES[0], st = S.st, a = v => String(+v.toPrecision(6)).replace('.', m.sep);
    return { theme: 'Lire l\'écran', enonce: `<p>Une calculatrice ${m.nom} affiche, entre autres :</p>`, figure: z => { z.innerHTML = `<div class="inc-cal" style="max-width:420px"><div class="inc-ecran inc-ecran-fx inc-ecran-lu"><div class="corps">${[[m.nomMoy, a(st.moy)], [m.nomSig, a(st.sigma)], [m.nomS, a(st.s)], [m.nomN, st.n]].map(x => `<div class="inc-l"><span>${x[0]}</span><b>= ${x[1]}</b></div>`).join('')}</div></div></div>`; },
      parties: [fq.choix('Quelle ligne donne l\'écart-type à garder ?', [o('sig', m.nomSig), o('ok', m.nomS), o('m', m.nomMoy)], 'ok', { indices: { sig: 'On prend le plus grand des deux écarts-types.', m: 'C\'est la moyenne.' }, solution: `<p>La ligne <b>${m.nomS}</b> : le plus grand des deux écarts-types.</p>` })] };
  }
  let ordreT = [0, 1, 2];
  function tableur(k) {
    if (!k) ordreT = melanger([0, 1, 2]);
    const n = entre(8, 15), P = `A2:A${n + 1}`, c = t => `<span class="bas-code">${t}</span>`;
    const Q = [{ q: 'la moyenne', b: `=MOYENNE(${P})`, f: [`MOYENNE(${P})`, `=MOYENNE(A1;A${n + 1})`], i: ['Une formule commence par « = ».', 'A1 contient le titre, et une plage s\'écrit avec « : ».'] }, { q: 'l\'écart-type', b: `=ECARTYPE.STANDARD(${P})`, f: [`=MOYENNE(${P})`, `ECARTYPE.STANDARD(${P})`], i: ['Cette formule donne la moyenne.', 'Une formule commence par « = ».'] }, { q: 'le nombre de mesures égales à la cellule C5', b: `=NB.SI(${P};C5)`, f: [`=SOMME(${P})`, `=NB.SI(C5;${P})`], i: ['SOMME additionne les mesures, elle ne les compte pas.', 'La plage vient en premier, la valeur cherchée en second.'] }][ordreT[k || 0]];
    return { theme: 'Au tableur', enonce: `<p>${n} mesures sont écrites dans les cellules A2 à A${n + 1}. La cellule A1 contient le titre.</p>`, parties: [fq.choix(`Quelle formule donne ${Q.q} ?`, [o('b', c(Q.b)), o('f0', c(Q.f[0])), o('f1', c(Q.f[1]))], 'b', { colonne: true, indices: { f0: Q.i[0], f1: Q.i[1] }, solution: `<p>${c(Q.b)}</p>` })] };
  }

  /* ---------- Incertitude-type ---------- */
  function sensU() {
    return { theme: 'Incertitude-type', parties: [hasard([
      fq.choix('Que t\'apprend l\'incertitude-type u(x) ?', [o('v', 'L\'étendue des valeurs que l\'on peut raisonnablement donner à x.'), o('f', 'Le nombre d\'erreurs faites pendant l\'expérience.'), o('r', 'L\'écart entre la mesure et la valeur de référence.')], 'v', { colonne: true, indices: { f: 'Une mesure bien faite a aussi une incertitude-type.', r: 'u(x) existe même sans valeur de référence.' }, solution: '<p>Plus u(x) est grande, plus l\'intervalle de valeurs possibles est large.</p>' }),
      fq.choix(`On mesure x avec l'incertitude-type u(x). Quel intervalle a environ ${P95} de chances de contenir la vraie valeur ?`, [o('2', 'de x − 2 u(x) à x + 2 u(x)'), o('1', 'de x − u(x) à x + u(x)'), o('0', 'de 0 à x + u(x)')], '2', { colonne: true, indices: { 1: 'Il faut 2 u(x) de chaque côté.', 0: 'L\'intervalle est centré sur la mesure.' }, solution: '<p>2 u(x) de chaque côté de la mesure.</p>' }),
      fq.choix('Une masse est mesurée en grammes. Quelle est l\'unité de son incertitude-type ?', [o('g', 'le gramme'), o('p', 'le pourcentage'), o('n', 'aucune')], 'g', { indices: { p: 'u(m) est une masse.', n: 'u(m) est une masse, elle a une unité.' }, solution: '<p>u(x) a toujours la même unité que x.</p>' })])] };
  }
  // k : numéro de la situation tirée ; aussi : question de conclusion après la barre
  const barre = k => { const D = Object.assign({}, refs[k]); delete D.r; return { theme: 'Tracer la barre', enonce: `<p>${D.m}</p>`, parties: [partieBarre(D)] }; };
  const comparer = k => ({ theme: 'Comparer à la valeur de référence', enonce: `<p>${refs[k].t}</p>`, parties: [partieBarre(refs[k]), partieConclure(refs[k])] });
  const lireBarre = k => ({ theme: 'Lire le graphique', enonce: `<p>${refs[k].t}</p>`, figure: z => { z.innerHTML = figC(refs[k]); }, parties: [partieConclure(refs[k])] });
  function precision() {
    const H = refs[refs.length - 1], u = H.u, L = melanger([{ x: H.x, u }, { x: H.x + u, u: u / 2 }, { x: H.x - u / 2, u: 1.6 * u }]).map((l, i) => Object.assign(l, { nom: 'groupe ' + 'ABC'[i] })), b = L.findIndex(l => l.u === u / 2), g = L.findIndex(l => l.u === 1.6 * u);
    return { theme: 'Comparer des précisions', enonce: `<p>Trois groupes mesurent la même grandeur. Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`, figure: z => { z.innerHTML = figBarre({ lignes: L, nom: H.n, unite: H.U, pct: false }); }, parties: [
      fq.choix('Quel groupe a la plus petite incertitude-type ?', L.map((l, i) => o('g' + i, l.nom)), 'g' + b, { melanger: false, indice: 'La longueur de la barre est 4 u : cherche la plus courte.', solution: `<p>Le ${L[b].nom} : sa barre est la plus courte.</p>` }),
      fq.choix('Quel groupe a la mesure la moins précise ?', L.map((l, i) => o('g' + i, l.nom)), 'g' + g, { melanger: false, indice: 'Cherche la barre la plus longue.', solution: `<p>Le ${L[g].nom} : sa barre est la plus longue.</p>` })] };
  }
  function calculU(facile) {
    const n = facile ? hasard([4, 9, 16, 25]) : hasard([5, 6, 8, 10, 12]), r = Math.sqrt(n), D = hasard(facile ? [{ g: 'V̄', q: 'd\'un volume', U: 'mL', u: .2 }, { g: 'm̄', q: 'd\'une masse', U: 'g', u: .015 }, { g: 'T̄', q: 'd\'une période', U: 's', u: .03 }] : [{ g: 'V̄', q: 'd\'un volume', U: 'mL', u: .083 }, { g: 'm̄', q: 'd\'une masse', U: 'g', u: .0126 }, { g: 'v̄', q: 'd\'une vitesse', U: INC.MS, u: 1.42 }]), s = +(D.u * r).toPrecision(facile ? 6 : 2), u = s / r;
    return { theme: 'Calculer u', enonce: `<p>${n} mesures ${D.q} donnent un écart-type ${facile ? '' : SIG + ' '}de ${fmt(s)} ${D.U}.</p><p>Formule : u(${D.g}) = ${fr(facile ? 'écart-type' : SIG, rac('n'))}</p>`, parties: [fq.nombre('Calcule l\'incertitude-type de la moyenne.', `u(${D.g}) =`, u, D.U, { signe: false, calc: true, tol: INC.tolU(u), affiche: ecrireU(u),
      diag: v => (proche(v, s / n, .02) ? `Tu as divisé par n. Divise par √${n}${facile ? `, qui vaut ${r}` : ''}.` : proche(v, s * r, .02) ? 'Il faut diviser par √n, pas multiplier.' : proche(v, s, .01) ? 'C\'est l\'écart-type, donc l\'incertitude-type d\'une seule mesure : divise-le par √n.' : ''), solution: demo([`u(${D.g}) = ${fr(fmt(s), rac(n))}`, facile ? `= ${fr(fmt(s), r)}` : '', `= ${ecrireU(u)} ${D.U}`]) })] };
  }
  // nombre de mesures ou instrument : ce qui change l'écart-type, ce qui change u
  function nombre() {
    const Q = hasard([
      () => { const [a, b] = hasard([[5, 20], [6, 24], [10, 40]]); return { q: `Tu passes de ${a} à ${b} mesures, avec le même instrument et le même protocole. Que deviennent ces grandeurs ?`, op: [o('d', 'diminue'), o('m', 'change peu')],
        l: [['l\'écart-type des mesures', 'm', 'La dispersion vient de l\'instrument et du protocole, pas du nombre de mesures.'], ['l\'incertitude-type de la moyenne', 'd', 'On divise l\'écart-type par √n.']], s: 'La dispersion des mesures reste la même, mais la moyenne est mieux connue.' }; },
      () => { const [a, b] = hasard([[20, 5], [24, 6], [40, 10]]); return { q: `Un groupe a fait ${a} mesures. Pressé, un autre groupe n'en fait que ${b}, avec le même instrument et le même protocole. Que deviennent ces grandeurs ?`, op: [o('a', 'augmente'), o('m', 'change peu')],
        l: [['l\'écart-type des mesures', 'm', 'La dispersion vient de l\'instrument et du protocole, pas du nombre de mesures.'], ['l\'incertitude-type de la moyenne', 'a', 'On divise l\'écart-type par √n, et n est plus petit.']], s: 'La dispersion des mesures reste la même, mais la moyenne est moins bien connue.' }; },
      () => { const [a, b] = hasard([['une éprouvette graduée', 'une pipette jaugée'], ['un chronomètre à main', 'un capteur relié à un ordinateur'], ['un mètre ruban', 'un télémètre laser']]); return { q: `Tu fais 10 mesures avec ${a}, puis 10 mesures avec ${b}, plus précis. Que deviennent ces grandeurs ?`.replace('pipette jaugée, plus précis.', 'pipette jaugée, plus précise.'), op: [o('d', 'diminue'), o('m', 'ne change pas')],
        l: [['l\'écart-type des mesures', 'd', 'Avec un instrument plus précis, les mesures sont plus resserrées.'], ['l\'incertitude-type de la moyenne', 'd', 'On divise un écart-type plus petit par le même √n.'], ['la valeur de référence', 'm', 'Elle ne dépend pas de tes mesures.']], s: 'Les mesures sont plus resserrées : l\'écart-type et l\'incertitude-type diminuent tous les deux.' }; }])();
    return { theme: 'Nombre de mesures, instrument', parties: [{ type: 'grille', q: Q.q, options: Q.op, lignes: Q.l.map((x, i) => ({ id: i + 1, label: x[0], bonne: x[1], indice: x[2] })), solution: `<p>${Q.s}</p>` }] };
  }

  /* ---------- Écrire un résultat ---------- */
  function arrondirU() {
    const L = hasard([['0,0327', '0,033'], ['0,01964', '0,020'], ['0,2887', '0,29'], ['1,4142', '1,4'], ['0,0577', '0,058'], ['0,408', '0,41'], ['3,96', '4,0'], ['0,1249', '0,12']]), v = INC.lire(L[0]);
    const faux = [cs(v, 1), cs(v, 3), fmt(v, 2), fmt(v, 1)].filter((x, i, a) => x !== L[1] && a.indexOf(x) === i).slice(0, 3);
    return { theme: 'Arrondir l\'incertitude-type', parties: [fq.choix(`La calculatrice affiche u = ${L[0]}. Quelle écriture garder ?`, [o('ok', L[1])].concat(faux.map((x, i) => o('f' + i, x))), 'ok', { colonne: false, indice: 'Il faut 2 chiffres significatifs. Les zéros de gauche ne comptent pas, un zéro final compte.', solution: `<p>2 chiffres significatifs : u = ${L[1]}.</p>` })] };
  }
  function ecrire(k) {
    const [n, x, u, U] = res[k], d = decimales(u);
    return { theme: 'Écrire un résultat', enonce: `<p>${n} = ${fmt(x)} ${U} et u(${n}) = ${fmt(u)} ${U}.</p>`, parties: [{ type: 'resultat', q: 'Écris le résultat comme dans un compte rendu.', nom: n, x, u, unite: U, solution: demo(['> 2 chiffres significatifs :', `u(${n}) = ${ecrireU(u)} ${U}`, `> ${d ? `${d} décimale${d > 1 ? 's' : ''}` : 'Aucune décimale'} :`, `${n} = ${ecrireX(x, u)} ${U}`]) }] };
  }
  function erreur() {
    const [n, x, u, U] = res[3], X = ecrireX(x, u), V = ecrireU(u), b = hasard(['ok', 'd', 'c', 'u']), T = (a, c, e) => `${n} = ${a} ${U} avec l'incertitude-type u(${n}) = ${c}${e ? '' : ' ' + U}`, d = decimales(u);
    const q = b === 'ok' ? T(X, V) : b === 'd' ? T(d ? fmt(x, d - 1) : fmt(x, 1), V) : b === 'c' ? T(X, cs(u, 3)) : T(X, V, true);
    return { theme: 'Trouver l\'erreur', enonce: `<p>Un élève écrit :</p><p class="inc-res">${q}</p>`, parties: [fq.choix('Que faut-il en penser ?', [o('ok', 'Tout est correct.'), o('d', 'La valeur n\'a pas la même dernière décimale que l\'incertitude-type.'), o('c', 'L\'incertitude-type n\'a pas 2 chiffres significatifs.'), o('u', 'Il manque une unité.')], b, { colonne: true, melanger: false, indice: 'Vérifie dans l\'ordre : unités, 2 chiffres significatifs pour u, même dernière décimale.', solution: `<p>Écriture correcte :</p><p class="inc-res">${T(X, V)}</p>` })] };
  }

  /* ---------- Comparer ---------- */
  function groupes() {
    const D = hasard(INC.GROUPES), L = melanger(D.lignes).map((l, i) => Object.assign({}, l, { nom: 'groupe ' + 'ABC'[i] })), okL = L.map(l => Math.abs(l.x - D.ref) <= 2 * l.u);
    return { theme: 'Plusieurs groupes', enonce: `<p>${D.txt} Chaque barre a environ ${P95} de chances de contenir la vraie valeur.</p>`, figure: z => { z.innerHTML = figBarre({ lignes: L, ref: D.ref, nom: D.nom, unite: D.unite, pct: false }); }, parties: [
      { type: 'grille', q: 'Chaque mesure est-elle compatible avec la valeur de référence ?', options: [o('o', 'compatible'), o('n', 'non compatible')], lignes: L.map((l, i) => ({ id: i, label: INC.cap(l.nom), bonne: okL[i] ? 'o' : 'n', indice: `${INC.cap(l.nom)} : le trait pointillé traverse-t-il la barre ?` })), solution: '<p>Compatible : le trait de la valeur de référence traverse la barre.</p>' }] };
  }
  function decale() {
    const D = hasard(INC.GROUPES), p = net(D.lignes[0].u / 2), pts = (c, s) => [-2, -1, -1, 0, 0, 0, 1, 1, 2].map(k => net(D.ref + c + k * s));
    const cas = hasard([{ id: 'j', L: pts(0, p) }, { id: 'd', L: pts(12 * p, p) }, { id: 'e', L: pts(0, 5 * p) }]), pas = net(4 * p);
    return { theme: 'Resserré ? décalé ?', enonce: `<p>${D.txt1}</p>`, figure: z => { z.innerHTML = figPoints({ lignes: [{ nom: 'mesures', L: cas.L }], ref: D.ref, nom: D.nom, unite: D.unite, min: net(D.ref - 4 * pas), max: net(D.ref + 4 * pas), pas, dec: Math.max(0, (String(net(pas)).split('.')[1] || '').length) }); }, parties: [
      fq.choix('Que peut-on dire de ces mesures ?', [o('j', 'Resserrées, et proches de la valeur de référence.'), o('d', 'Resserrées, mais toutes décalées : l\'appareil est sans doute mal réglé.'), o('e', 'Étalées autour de la valeur de référence.')], cas.id, { colonne: true, melanger: false, indice: 'Regarde deux choses : la largeur du groupe de points, puis sa position par rapport au trait pointillé.' })] };
  }
  // [explication, possible ou non, indice]
  const VARIE = ['Une mesure n\'est jamais exactement égale à la valeur de référence.', 'n', 'C\'est vrai, mais la barre tient déjà compte de cette variabilité.'];
  const POURQUOI = [
    { t: '', l: [['L\'appareil était mal réglé.', 'o', 'Un appareil mal réglé décale toutes les mesures.'], ['Le produit utilisé n\'était pas pur.', 'o', 'La valeur de référence est celle du produit pur.'], VARIE, ['L\'incertitude-type a été estimée trop petite.', 'o', 'Avec une barre trop courte, la valeur de référence peut se retrouver en dehors.']] },
    { t: 'On a mesuré la vitesse du son dans l\'air. La valeur de référence est donnée à 20 °C.', l: [['Il faisait 5 °C pendant la mesure.', 'o', 'La vitesse du son dépend de la température : la valeur attendue n\'est plus la même.'], ['La distance entre les deux micros a été mal mesurée.', 'o', 'Une distance fausse décale tous les résultats.'], VARIE, ['On a répété la mesure 10 fois.', 'n', 'Répéter une mesure ne la décale pas.']] },
    { t: 'On a préparé une solution sucrée, puis mesuré sa concentration.', l: [['La fiole jaugée a été remplie au-dessus du trait.', 'o', 'La solution est trop diluée : toutes les mesures sont décalées.'], ['Tout le sucre n\'était pas dissous.', 'o', 'La concentration de la solution est plus petite que prévu.'], VARIE, ['On a écrit u avec 2 chiffres significatifs.', 'n', 'L\'écriture du résultat ne décale pas la mesure.']] },
  ];
  function pourquoi() {
    const Q = hasard(POURQUOI);
    return { theme: 'Mesure non compatible', enonce: `${Q.t ? `<p>${Q.t}</p>` : ''}<p>La valeur de référence est en dehors de la barre.</p>`, parties: [{ type: 'grille', q: 'Est-ce une explication possible ?', options: [o('o', 'oui'), o('n', 'non')], lignes: melanger(Q.l.map((x, i) => ({ id: i + 1, label: x[0], bonne: x[1], indice: x[2] }))), solution: '<p>On cherche ce qui décale toutes les mesures : un réglage, un produit, un protocole, des conditions différentes. Une incertitude-type estimée trop petite donne aussi ce résultat.</p>' }] };
  }
  // une barre longue contient plus facilement la valeur de référence, sans être une meilleure mesure
  function elargir() {
    const k = hasard([2, 3, 4]), C = (enonce, q, op, indices, s) => ({ theme: 'Barre plus longue', enonce, parties: [fq.choix(q, op, 'ok', { colonne: true, indices, solution: `<p>${s}</p>` })] });
    return hasard([
      () => C(`<p>Le groupe A et le groupe B trouvent la même valeur. L'incertitude-type du groupe B est ${k} fois plus grande.</p><p>La valeur de référence est dans la barre de B, mais en dehors de la barre de A.</p>`, 'Que faut-il en conclure ?',
        [o('ok', 'La mesure de B est compatible parce qu\'elle est moins précise.'), o('m', 'La mesure de B est meilleure que celle de A.'), o('p', 'La mesure de B est plus précise que celle de A.')],
        { m: 'Les deux groupes ont trouvé la même valeur.', p: 'Une grande incertitude-type veut dire une mesure moins précise.' }, 'Une barre longue contient plus facilement la valeur de référence.'),
      () => C(`<p>Les mesures des groupes A et B sont toutes les deux compatibles avec la valeur de référence. La barre de B est ${k} fois plus longue que celle de A.</p>`, 'Quelle mesure t\'apprend le plus de choses ?',
        [o('ok', 'Celle de A : elle donne un intervalle plus étroit.'), o('m', 'Les deux se valent, puisqu\'elles sont compatibles.'), o('p', 'Celle de B : elle a une plus grande incertitude-type.')],
        { m: 'Compatible ne veut pas dire précis : compare la longueur des barres.', p: 'Une grande incertitude-type veut dire une mesure moins précise.' }, 'Les deux mesures sont compatibles, mais celle de A est la plus précise.'),
      () => C(`<p>La valeur de référence est en dehors de la barre. Un élève multiplie son incertitude-type par ${k} : elle est maintenant dans la barre.</p>`, 'Que penses-tu de sa méthode ?',
        [o('ok', 'Elle est fausse : l\'incertitude-type vient de l\'instrument et du protocole, on ne la choisit pas.'), o('m', 'Elle est correcte : la mesure est devenue compatible.'), o('p', 'Elle est correcte : la mesure est devenue plus précise.')],
        { m: 'Avec une barre assez longue, n\'importe quelle mesure deviendrait compatible.', p: 'Une incertitude-type plus grande veut dire une mesure moins précise.' }, 'Il faut chercher ce qui a décalé la mesure, pas changer u.')])();
  }

  /* ---------- Variabilité, instrument, protocole ---------- */
  function pourquoiVarie() {
    const Q = hasard([['Six groupes mesurent la même longueur avec le même mètre ruban.', 'la position de l\'œil et le placement du zéro'], ['Dix élèves chronomètrent la chute de la même bille.', 'le temps de réaction de chacun'], ['Huit groupes prélèvent 20 mL d\'eau avec la même éprouvette.', 'la lecture du bas du ménisque']]);
    return { theme: 'Variabilité', enonce: `<p>${Q[0]} Ils ne trouvent pas tous la même valeur.</p>`, parties: [fq.choix('Pourquoi ?', [o('v', `Toute mesure varie : ici, à cause ${`de ${Q[1]}`.replace('de le ', 'du ')}.`), o('f', 'Un seul groupe a raison, tous les autres ont fait une faute.'), o('g', 'La grandeur a changé entre deux mesures.')], 'v', { colonne: true, indices: { f: 'Même en travaillant bien, on ne retrouve pas exactement la même valeur.', g: 'C\'est la même grandeur : seule sa mesure varie.' }, solution: '<p>C\'est la variabilité de la mesure : elle est normale.</p>' })] };
  }
  function points() {
    const H = hs[0], c = net(H.v0 + 3 * H.pas), A = [-1, 0, 0, 0, 0, 1, 1], B = [-3, -2, -1, 0, 1, 2, 3], inv = Math.random() < .5, L = (inv ? [B, A] : [A, B]).map((l, i) => ({ nom: 'groupe ' + 'AB'[i], L: l.map(k => net(c + k * H.pas)) }));
    return { theme: 'Dispersion', enonce: `<p>${H.txt2}</p>`, figure: z => { z.innerHTML = figPoints({ lignes: L, nom: H.nom, unite: H.unite, min: net(c - 4 * H.pas), max: net(c + 4 * H.pas), pas: H.pas, dec: H.dec }); }, parties: [fq.choix('Quel groupe a les mesures les plus dispersées ?', [o('0', 'groupe A'), o('1', 'groupe B')], inv ? '0' : '1', { melanger: false, indice: 'Cherche les points les plus étalés le long de l\'axe.', solution: '<p>Ses points sont les plus étalés.</p>' })] };
  }
  function listes() {
    const H = hs[1], V = vals(H, 7), A = melanger([2, 3, 3, 3, 4]), B = melanger([0, 2, 3, 5, 6]), inv = Math.random() < .5, L = inv ? [B, A] : [A, B];
    return { theme: 'Dispersion', enonce: L.map((l, i) => `<p><b>Groupe ${'AB'[i]}</b></p>${INC.ETAPES_lst(l.map(k => V[k]), H)}`).join(''), parties: [fq.choix('Quel groupe a les mesures les plus resserrées ?', [o('0', 'groupe A'), o('1', 'groupe B')], inv ? '1' : '0', { melanger: false, indice: 'Compare l\'écart entre la plus petite et la plus grande valeur de chaque liste.', solution: `<p>Écart entre la plus petite et la plus grande valeur : ${L.map((l, i) => `${fmt(net((Math.max(...l) - Math.min(...l)) * H.pas), H.dec)} ${H.unite} pour le groupe ${'AB'[i]}`).join(', ')}.</p>` })] };
  }
  const INSTR = [
    { q: 'prélever 10,0 mL d\'une solution', b: 'une pipette jaugée', f: ['un bécher', 'une éprouvette graduée'], s: 'La verrerie jaugée est la plus précise.' },
    { q: 'mesurer l\'épaisseur d\'une plaque de 4 mm', b: 'un pied à coulisse', f: ['un mètre ruban', 'une règle graduée en centimètres'], s: 'Le pied à coulisse mesure au dixième de millimètre, ou mieux.' },
    { q: 'peser 2 g de sel', b: 'une balance au centième de gramme', f: ['une balance de cuisine au gramme', 'un pèse-personne'], s: 'La balance au centième de gramme donne les plus petites variations.' },
    { q: 'mesurer la durée de chute d\'une bille sur 50 cm', b: 'un capteur relié à un ordinateur', f: ['un chronomètre à la main', 'la trotteuse d\'une montre'], s: 'Le temps de réaction de l\'opérateur est du même ordre que la durée de chute.' }];
  const PROTO = [
    { t: 'On veut mesurer la période d\'un pendule, environ 1,4 s, avec un chronomètre à main.', b: 'Mesurer 10 périodes d\'un coup, puis diviser par 10.', f: ['Mesurer une seule période.', 'Utiliser une balle plus lourde.'], s: 'L\'erreur du déclenchement est partagée entre les 10 périodes.' },
    { t: 'On veut mesurer l\'épaisseur d\'une feuille de papier avec une règle.', b: 'Mesurer une pile de 100 feuilles, puis diviser par 100.', f: ['Mesurer une seule feuille en appuyant fort.', 'Mesurer la longueur de la feuille.'], s: 'L\'erreur de lecture est partagée entre les 100 feuilles.' },
    { t: 'On mesure la vitesse du son en chronométrant un signal entre deux micros.', b: 'Éloigner les deux micros.', f: ['Rapprocher les deux micros.', 'Faire un son plus aigu.'], s: 'Sur une plus grande distance, la même erreur de lecture pèse moins lourd.' },
    { t: 'On mesure la masse d\'une goutte d\'eau avec une balance.', b: 'Peser 50 gouttes, puis diviser par 50.', f: ['Peser une seule goutte.', 'Laisser la goutte s\'évaporer.'], s: 'L\'erreur de la balance est partagée entre les 50 gouttes.' }];
  let I = [], PR = [];
  const instrument = k => { if (!k) I = melanger(INSTR); const q = I[k]; return { theme: 'Choisir un instrument', parties: [fq.choix(`Quel instrument choisir pour ${q.q}, avec les mesures les moins dispersées ?`, [o('b', q.b), o('f0', q.f[0]), o('f1', q.f[1])], 'b', { colonne: true, indice: 'Compare la précision de chaque instrument à la grandeur à mesurer.', solution: `<p>${q.s}</p>` })] }; };
  const protocole = k => { if (!k) PR = melanger(PROTO); const q = PR[k]; return { theme: 'Choisir un protocole', enonce: `<p>${q.t}</p>`, parties: [fq.choix('Quel protocole donne les mesures les moins dispersées ?', [o('b', q.b), o('f0', q.f[0]), o('f1', q.f[1])], 'b', { colonne: true, indice: 'Cherche comment rendre l\'erreur de mesure petite devant ce que l\'on mesure.', solution: `<p>${q.s}</p>` })] }; };
  // 3 phrases parmi 8, jamais toutes vraies ni toutes fausses
  const PHRASES = [
    ['Une mesure bien faite donne toujours exactement la même valeur.', 'f', 'Toute mesure varie, même bien faite.'],
    ['L\'instrument choisi change la dispersion des mesures.', 'v', 'Compare un bécher et une pipette jaugée.'],
    ['Des mesures très resserrées sont forcément proches de la vraie valeur.', 'f', 'Un appareil mal réglé donne des mesures resserrées, mais décalées.'],
    ['Deux groupes qui travaillent bien peuvent trouver des valeurs différentes.', 'v', 'C\'est la variabilité de la mesure.'],
    ['Le protocole choisi change la dispersion des mesures.', 'v', 'Mesurer 10 périodes d\'un coup resserre les résultats.'],
    ['Des mesures dispersées prouvent que quelqu\'un s\'est trompé.', 'f', 'La dispersion vient aussi de l\'instrument et du protocole.'],
    ['Un appareil mal réglé décale toutes les mesures dans le même sens.', 'v', 'Pense à une balance qui n\'est pas remise à zéro.'],
    ['Une seule mesure suffit pour voir la dispersion.', 'f', 'Il faut plusieurs valeurs pour voir si elles sont étalées.']];
  function vraiFaux() {
    let L; do L = melanger(PHRASES).slice(0, 3); while (L.every(x => x[1] === L[0][1]));
    return { theme: 'Vrai ou faux', parties: [{ type: 'grille', q: 'Vrai ou faux ?', options: [o('v', 'vrai'), o('f', 'faux')], lignes: L.map((x, i) => ({ id: i + 1, label: x[0], bonne: x[1], indice: x[2] })), solution: L.map(x => `<p>${x[2]}</p>`).join('') }] };
  }
  // liste de mesures suivie de son unité
  INC.ETAPES_lst = (L, H) => ecrireSerie(L, H.dec).replace('</p>', ` (en ${H.unite})</p>`);
  INC.QB = { melange, lireHisto, construire, comparerHistos, moyenneMain, serie, lireEcran, tableur, sensU, barre, comparer, lireBarre, precision, calculU, nombre, arrondirU, ecrire, erreur, groupes, decale, pourquoi, elargir, pourquoiVarie, points, listes, instrument, protocole, vraiFaux };
})();
