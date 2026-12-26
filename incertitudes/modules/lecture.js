/* ============================================================
   Étapes de cours communes aux quatre applications « Incertitudes de mesure » (moteur assets/cours.js) :
   lire des résultats déjà affichés (aucune série à taper), puis passer de l'écart-type à l'incertitude-type.
   À charger après inc.js, calculatrices.js, glisser.js et assets/cours.js (et avant etapes.js s'il est utilisé).
     INC.partieLire(o)            partie de question : toucher, l'une après l'autre, les bonnes lignes d'un écran ou d'une feuille.
                                  o = { html (éléments à toucher : data-l="…"), quoi ('la ligne', 'la cellule'),
                                        cibles: [{ id, nom (« la moyenne »), tag (étiquette), diag: { id touché: diagnostic } }], solution }
     INC.lireEcran(modele, st)    la même, sur l'écran de résultats d'une calculatrice (st : INC.stats)
     INC.SERIES_LIRE              deux séries fixes : { txt, st }
     INC.infographie(o)           fin du cours : les sous-modules suivants sont des entraînements ;
                                  o = { fait (ce que l'élève sait faire), cartes: [{ href, image: 'tableur' | 'calculatrice', titre, liste }] }
   Étapes (INC.ETAPES.nom(titre, …) → (c) => carte) :
     lireCalculatrice(t)          exemple annoté, puis deux écrans à lire
     lireTableur(t)               feuille remplie : lire, choisir les cellules, glisser les formules
     evaluer(t, o)                incertitude-type d'UNE mesure = écart-type ; de la MOYENNE de n mesures = écart-type / √n
                                  o = { typeA, exo (« formule donnée dans l'énoncé »), quart (4 fois plus de mesures),
                                        ex: { txt, n, s, gr, moy, unite }, at: { txt, n, s, gr, moy, unite, x (moyenne : résultat à écrire, facultatif) } }
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC, { exemple } = window.COURS;
  const { o, fr, rac, demo, versCours, fmt, cs, SIG, stats, el, secouer, ecrireU, decimales, proche, fq } = INC;
  const code = t => `<span class="inc-code-f">${t}</span>`;

  /* ============================================================
     TOUCHER LA BONNE LIGNE
     ============================================================ */
  function partieLire(P) {
    return { type: 'perso', lire: true, q: P.q, solution: P.solution, monter(zone, api) {
      const box = el('div', 'inc-lire', `<p class="inc-lire-q" aria-live="polite"></p>${P.html}`), cons = box.querySelector('.inc-lire-q');
      zone.appendChild(box);
      const L = Array.from(box.querySelectorAll('[data-l]'));
      let k = 0;
      const dire = () => { cons.innerHTML = k < P.cibles.length ? `<b>${k + 1} / ${P.cibles.length}</b> Touche ${P.quoi} qui donne <b>${P.cibles[k].nom}</b>.` : ''; cons.hidden = k >= P.cibles.length; };
      const poser = c => { const b = L.find(x => x.dataset.l === c.id); b.classList.add('trouve'); b.insertAdjacentHTML('beforeend', `<i>${c.tag}</i>`); };
      const clore = () => { L.forEach(b => { b.disabled = true; }); dire(); };
      L.forEach(b => { b.onclick = () => {
        if (api.fini() || k >= P.cibles.length) return;
        const c = P.cibles[k];
        if (b.dataset.l === c.id) {
          api.effacer(); poser(c); k++;
          if (k === P.cibles.length) { clore(); api.reussi(); } else dire();
          return;
        }
        const deja = P.cibles.slice(0, k).find(x => x.id === b.dataset.l);
        api.erreur(deja ? `Tu as déjà pris cette valeur pour ${deja.nom}.` : (c.diag && c.diag[b.dataset.l]) || 'Relis le nom écrit à gauche de la valeur.');
        secouer(b);
      }; });
      dire();
      return { montrer() { while (k < P.cibles.length) poser(P.cibles[k++]); clore(); } };
    } };
  }

  /* ---------- Sur l'écran d'une calculatrice ---------- */
  const SERIES_LIRE = [
    { txt: 'Huit groupes mesurent la période T du même pendule, en seconde.', st: stats([1.42, 1.38, 1.45, 1.40, 1.43, 1.39, 1.44, 1.41]) },
    { txt: 'Dix élèves mesurent la tension U de la même pile, en volt.', st: stats([9.12, 9.08, 9.15, 9.10, 9.06, 9.13, 9.11, 9.09, 9.14, 9.12]) },
  ];
  function lireEcran(modele, st) {
    const M = INC.CALCULATRICES.find(m => m.id === modele) || INC.CALCULATRICES[0], E = INC.ecranResultats(M.id, st), v = x => x.toString();
    const non = { som: 'C\'est la <b>somme</b> de toutes les mesures.', som2: 'C\'est la somme des carrés des mesures : elle ne sert pas ici.', min: 'C\'est la plus petite mesure.', max: 'C\'est la plus grande mesure.' };
    return partieLire({ quoi: 'la ligne', html: `<div class="inc-cal inc-lire-e"><p class="inc-ecrans-s">${M.nom}</p>${E.html}</div>`,
      cibles: [
        { id: 'moy', nom: 'la moyenne', tag: 'moyenne', diag: Object.assign({}, non, { s: 'C\'est un écart-type. La moyenne se note x̄.', sigma: 'C\'est un écart-type. La moyenne se note x̄.', n: 'C\'est le nombre de mesures.' }) },
        { id: 's', nom: 'l\'écart-type', tag: 'écart-type', diag: Object.assign({}, non, { sigma: 'Deux écarts-types sont affichés : prends <b>le plus grand</b>.', n: 'C\'est le nombre de mesures.' }) },
        { id: 'n', nom: 'le nombre de mesures', tag: 'nombre de mesures', diag: Object.assign({}, non, { sigma: 'C\'est l\'autre écart-type, celui que l\'on ne prend pas.' }) }],
      solution: `<p>Moyenne : ${v(E.lu.moy)}</p><p>Écart-type : ${v(E.lu.s)}, le plus grand des deux (l'autre vaut ${v(E.lu.sigma)}).</p><p>Nombre de mesures : ${st.n}</p>` });
  }
  const lireCalculatrice = t => c => {
    const k = c.carte(t), E = stats(INC.SERIE_EX);
    c.ajouter(k, `<div class="cours-bloc"><p>La moyenne et l'écart-type ne se calculent pas à la main : une calculatrice les donne, avec d'autres nombres dont tu n'as pas besoin. Il faut savoir <b>lire l'écran</b>. Sur beaucoup de modèles, la virgule s'écrit avec un point.</p>
        <div class="cle"><p><b class="cle-titre">Moyenne</b> : la ligne <b>x̄</b>.</p>
          <p><b class="cle-titre">Écart-type</b> : la ligne <b>s</b>, <b>sx</b> ou <b>Sx</b>. Deux écarts-types s'affichent : c'est toujours <b>le plus grand</b>. On le note aussi ${SIG}.</p>
          <p><b class="cle-titre">Nombre de mesures</b> : la ligne <b>n</b>.</p></div></div>
      ${exemple(`<p>On a pesé cinq fois le même objet, en gramme. La calculatrice affiche :</p><div class="inc-cal inc-lire-e">${INC.ecranResultats('ti83', E, true).html}</div><p>Moyenne : ${fmt(E.moy, 3)} g</p><p>Écart-type : ${cs(E.s, 3)} g</p><p>Nombre de mesures : ${E.n}</p>`)}`);
    c.aToi(k, SERIES_LIRE.map((S, i) => ({ titre: ['Lis un premier écran', 'Lis un autre écran'][i], enonce: `<p>${S.txt}</p>`, parties: [versCours(lireEcran(['numworks', 'fx92c'][i], S.st))] })));
    return k;
  };

  /* ============================================================
     LIRE UNE FEUILLE DE CALCUL REMPLIE
     lignes : [libellé, valeur, id à toucher (facultatif), classe] ; o.barre = [cellule, formule] (barre de formule)
     ============================================================ */
  function feuille(titre, L, dec, lignes, o) {
    o = o || {};
    let h = `<div class="inc-feuille">${o.barre ? `<p class="inc-feuille-f"><b>${o.barre[0]}</b><span>${o.barre[1]}</span></p>` : ''}<table><thead><tr><th></th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>`;
    for (let i = 0; i <= Math.max(L.length, lignes.length - 1); i++) {
      const x = lignes[i] || ['', ''];
      h += `<tr><th>${i + 1}</th><td class="${i ? '' : 't'}">${i ? (i <= L.length ? fmt(L[i - 1], dec) : '') : titre}</td><td class="t">${x[0]}</td>`
        + (x[2] ? `<td class="b"><button type="button" data-l="${x[2]}">${x[1]}</button></td>` : `<td class="${o.barre && o.barre[0] === 'C' + (i + 1) ? 'actif' : ''}">${x[1]}</td>`) + '</tr>';
    }
    return h + '</tbody></table></div>';
  }
  const lireTableur = t => c => {
    const k = c.carte(t), E = stats([24.8, 25.1, 24.9, 25.0, 25.2]), S = stats([12.4, 12.6, 12.5, 12.3, 12.5, 12.7, 12.5, 12.4]), P = 'A2:A9', d = 'θ (°C)', nb = S.L.filter(x => x === 12.5).length;
    c.ajouter(k, `<div class="cours-bloc"><p>Un <b>tableur</b> est un grand tableau qui sait calculer. Chaque case, appelée <b>cellule</b>, porte un nom : la lettre de sa colonne, puis le numéro de sa ligne. La cellule C1 est dans la colonne C, à la ligne 1.</p>
        <p>Une cellule peut contenir une <b>formule</b> : elle commence par « = » et la cellule affiche son résultat.</p>
        <div class="cle"><p><b class="cle-titre">Moyenne</b> : ${code('=MOYENNE(…)')}</p><p><b class="cle-titre">Écart-type</b> : ${code('=ECARTYPE.STANDARD(…)')}</p><p><b class="cle-titre">Compter une valeur</b> : ${code('=NB.SI(…)')}</p></div>
        <p>Entre parenthèses, on indique les cellules à utiliser : ${code('A2:A6')} se lit « de A2 à A6 ».</p></div>
      ${exemple(`<p>On a pesé cinq fois le même caillou. La cellule C1 est sélectionnée : sa formule est écrite dans la barre du haut.</p>${feuille('m (g)', E.L, 1, [['Moyenne', fmt(E.moy, 2)], ['Écart-type', cs(E.s, 2)]], { barre: ['C1', '=MOYENNE(A2:A6)'] })}<p>Moyenne : ${fmt(E.moy, 2)} g</p><p>Écart-type : ${cs(E.s, 2)} g</p>`)}`);
    c.aToi(k, [
      { titre: 'Lis une feuille remplie', enonce: '<p>On a mesuré huit fois la température θ de la même eau. La colonne B donne la fonction utilisée, la colonne C le résultat.</p>', parties: [versCours(partieLire({
        quoi: 'la cellule', html: feuille(d, S.L, 1, [['SOMME', fmt(S.som, 1), 'som'], ['MAX', fmt(S.max, 1), 'max'], ['ECARTYPE.STANDARD', cs(S.s, 3), 's'], ['MOYENNE', fmt(S.moy, 2), 'moy'], ['NB', S.n, 'n'], ['MIN', fmt(S.min, 1), 'min']]),
        cibles: [
          { id: 'moy', nom: 'la moyenne', tag: 'moyenne', diag: { som: 'SOMME additionne toutes les mesures, sans diviser.', max: 'MAX donne la plus grande mesure.', min: 'MIN donne la plus petite mesure.', n: 'NB compte les mesures.', s: 'C\'est l\'écart-type : il mesure la dispersion.' } },
          { id: 's', nom: 'l\'écart-type', tag: 'écart-type', diag: { som: 'SOMME additionne toutes les mesures.', max: 'MAX donne la plus grande mesure.', min: 'MIN donne la plus petite mesure.', n: 'NB compte les mesures.' } },
          { id: 'n', nom: 'le nombre de mesures', tag: 'nombre de mesures', diag: { som: 'SOMME additionne les mesures, elle ne les compte pas.', max: 'MAX donne la plus grande mesure.', min: 'MIN donne la plus petite mesure.' } }],
        solution: `<p>Moyenne : ${fmt(S.moy, 2)} °C</p><p>Écart-type : ${cs(S.s, 3)} °C</p><p>Nombre de mesures : ${S.n}</p>` }))] },
      { titre: 'Range les formules', enonce: `<p>Les huit températures sont dans les cellules A2 à A9. Dans quelle case faut-il écrire chaque formule ? Une étiquette ne sert à rien.</p>`, parties: [versCours(INC.partieGlisser({
        html: `<div class="inc-ranger">${[['m', 'Moyenne'], ['s', 'Écart-type'], ['c', 'Nombre de fois où 12,5 °C a été trouvé']].map(x => `<div><span>${x[1]}</span>${INC.laCase(x[0], x[1])}</div>`).join('')}</div>`,
        chips: [{ id: 'm', h: `=MOYENNE(${P})` }, { id: 's', h: `=ECARTYPE.STANDARD(${P})` }, { id: 'c', h: `=NB.SI(${P};12,5)` }, { id: 'x', h: `=SOMME(${P})` }],
        bonnes: { m: 'm', s: 's', c: 'c' },
        verif(v) { const f = {}, T = { m: 'MOYENNE calcule la moyenne.', s: 'ECARTYPE.STANDARD calcule l\'écart-type.', c: 'NB.SI compte les cellules égales à une valeur.', x: 'SOMME additionne les mesures : aucune case ne demande une somme.' }; Object.keys(v).forEach(i => { if (v[i] !== i) f[i] = T[v[i]]; }); return f; },
        solution: `<p>Le tableur affiche alors :</p><p>Moyenne : ${fmt(S.moy, 2)} °C</p><p>Écart-type : ${cs(S.s, 3)} °C</p><p>12,5 °C a été trouvé ${nb} fois.</p>` }))] }]);
    return k;
  };

  /* ============================================================
     DE L'ÉCART-TYPE À L'INCERTITUDE-TYPE : une mesure, puis la moyenne de n mesures
     ============================================================ */
  const tolU = u => Math.pow(10, -decimales(u)) * .51 + u * .01;
  const evaluer = (t, P) => c => {
    const k = c.carte(t), E = P.ex, A = P.at, u = E.s / Math.sqrt(E.n), ua = A.s / Math.sqrt(A.n), et = P.typeA ? SIG : 'écart-type', r = Math.sqrt(E.n);
    c.ajouter(k, `<div class="cours-bloc"><p>${P.typeA ? '<b>Évaluation de type A</b> (approche statistique) : on' : 'On'} réalise une <b>série de mesures</b> de la même grandeur, dans les mêmes conditions. L'écart-type vu précédemment dit de combien les mesures varient.</p>
        <div class="cle"><p><b class="cle-titre">Une mesure</b></p><p>L'incertitude-type d'<b>une</b> mesure est l'écart-type de la série.</p><p class="ph-formule">u(x) = ${et}</p></div>
        <p>La moyenne x̄ varie moins qu'une mesure seule : les valeurs trop grandes et les valeurs trop petites se compensent. <b>Plus on fait de mesures, plus la moyenne est précise.</b></p>
        <div class="cle"><p><b class="cle-titre">La moyenne de n mesures</b></p><p>L'incertitude-type de la <b>moyenne</b> est l'écart-type divisé par ${rac('n')}.</p><p class="ph-formule">u(x̄) = ${fr(et, rac('n'))}</p>${P.exo ? '<p>Cette formule est toujours donnée dans l\'énoncé.</p>' : ''}</div>
        <p>Le résultat d'une série de mesures est sa moyenne. Dans le résultat final, x est donc la moyenne et u(x) est l'incertitude-type de la moyenne.</p></div>
      ${exemple(`<p>${E.txt}</p>${demo(['> Une mesure :', `u(${E.gr}) = ${fmt(E.s)} ${E.unite}`, `> La moyenne des ${E.n} mesures :`, `u(${E.moy}) = ${fr(et, rac('n'))}`, `= ${fr(fmt(E.s), rac(E.n))}`, Number.isInteger(r) ? `= ${fr(fmt(E.s), r)}` : '', `= ${ecrireU(u)} ${E.unite}`])}${Number.isInteger(r) ? `<p>La moyenne de ${E.n} mesures est ${r} fois plus précise qu'une seule mesure.</p>` : `<p>La moyenne des ${E.n} mesures est plus précise qu'une seule mesure.</p>`}`)}`);
    const fin = P.quart
      ? { type: 'choix', q: 'On passe de 5 à 20 mesures, avec la même dispersion. L\'incertitude-type de la moyenne est :', options: [o('2', 'divisée par 2'), o('4', 'divisée par 4'), o('m', 'inchangée')], bonne: '2', indices: { 4: 'n est multiplié par 4, mais on divise par √n.', m: 'L\'écart-type reste à peu près le même, mais √n change.' }, solution: demo([`${rac('20')} ÷ ${rac('5')} = ${rac('4')}`, '= 2']) }
      : { type: 'grille', q: 'Tu fais davantage de mesures, avec le même instrument. Que deviennent ces deux incertitudes-types ?', options: [o('d', 'diminue'), o('m', 'ne change presque pas')], lignes: [
        { id: 'u', label: 'Celle d\'une mesure', bonne: 'm', indice: 'C\'est l\'écart-type : il dépend de l\'instrument et du protocole, pas du nombre de mesures.' },
        { id: 'm', label: 'Celle de la moyenne', bonne: 'd', indice: 'On divise l\'écart-type par √n : quand n augmente, le résultat est plus petit.' }], solution: '<p>Plus de mesures : la moyenne est plus précise, mais chaque mesure reste aussi dispersée.</p>' };
    c.aToi(k, [
      { titre: 'Une seule mesure', enonce: `<p>${A.txt}</p>`, parties: [versCours(fq.choix(`On prend une seule de ces mesures. Que vaut son incertitude-type ?`, [o('s', `${fmt(A.s)} ${A.unite}`), o('u', `${ecrireU(ua)} ${A.unite}`), o('n', `${A.n} ${A.unite}`)], 's', { indices: { u: `C'est l'écart-type divisé par √${A.n} : l'incertitude-type de la <b>moyenne</b>.`, n: `${A.n} est le nombre de mesures.` }, solution: '<p>Pour une mesure, l\'incertitude-type est l\'écart-type.</p>' }))] },
      { titre: 'La moyenne', enonce: `<p>On garde la même série : n = ${A.n} et ${et} = ${fmt(A.s)} ${A.unite}.</p>`, parties: [versCours({ type: 'nombre', q: 'Calcule l\'incertitude-type de la moyenne.', label: `u(${A.moy}) =`, valeur: ua, unite: A.unite, signe: false, calc: true, tol: tolU(ua), affiche: ecrireU(ua),
        diag: v => (proche(v, A.s / A.n, .02) ? `Divise par √${A.n}, pas par ${A.n}.` : proche(v, A.s, .01) ? 'C\'est l\'incertitude-type d\'une seule mesure : divise-la par √n.' : proche(v, A.s * Math.sqrt(A.n), .02) ? 'Il faut diviser par √n, pas multiplier.' : ''), solution: demo([`u(${A.moy}) = ${fr(fmt(A.s), rac(A.n))}`, `= ${ecrireU(ua)} ${A.unite}`]) })]
        .concat(A.x == null ? [] : [versCours({ type: 'resultat', q: `La moyenne vaut ${fmt(A.x)} ${A.unite}. Écris le résultat.`, nom: A.gr, x: A.x, u: ua, unite: A.unite, solution: `<p class="inc-res">${INC.resultat(A.gr, A.x, ua, A.unite)}</p>` })]) },
      { titre: 'Plus de mesures', parties: [versCours(fin)] }]);
    return k;
  };

  /* ============================================================
     INFOGRAPHIE DE FIN : la suite est un entraînement
     ============================================================ */
  const IMAGES = {
    // petite feuille de calcul et son histogramme
    tableur: `<svg viewBox="0 0 120 76" aria-hidden="true"><rect x="2" y="4" width="62" height="68" rx="5" fill="var(--sheet)" stroke="var(--accent)" stroke-width="2.4"/><path d="M2 18h62M2 31.5h62M2 45h62M2 58.5h62M22 4v68M43 4v68" stroke="var(--accent)" stroke-width="1.4"/><rect x="43" y="18" width="21" height="13.5" fill="var(--accent)"/><path d="M50 23.2h7M50 26.6h7" stroke="var(--sheet)" stroke-width="1.6"/><path d="M74 72h44" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/><path d="M77 57h9v15h-9zM87 38h9v34h-9zM97 26h9v46h-9zM107 49h9v23h-9z" fill="var(--accent)"/></svg>`,
    // calculatrice en mode statistiques
    calculatrice: `<svg viewBox="0 0 120 76" aria-hidden="true"><rect x="34" y="2" width="52" height="72" rx="8" fill="var(--sheet)" stroke="var(--accent)" stroke-width="2.4"/><rect x="41" y="9" width="38" height="28" rx="3" fill="var(--cle-bg)"/><path d="M45 32h30" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round"/><path d="M47 25h6v7h-6zM54 18h6v14h-6zM61 13h6v19h-6zM68 22h6v10h-6z" fill="var(--accent)"/><g fill="var(--accent)"><circle cx="46" cy="47" r="3.2"/><circle cx="60" cy="47" r="3.2"/><circle cx="74" cy="47" r="3.2"/><circle cx="46" cy="56" r="3.2"/><circle cx="60" cy="56" r="3.2"/><circle cx="74" cy="56" r="3.2"/><circle cx="46" cy="65" r="3.2"/><circle cx="60" cy="65" r="3.2"/><circle cx="74" cy="65" r="3.2"/></g></svg>`,
    // écran lu : une loupe sur une ligne de résultats
    lire: `<svg viewBox="0 0 120 76" aria-hidden="true"><rect x="18" y="6" width="72" height="56" rx="6" fill="var(--sheet)" stroke="var(--accent)" stroke-width="2.4"/><path d="M27 18h26M27 30h18M27 42h26M27 52h18" stroke="var(--ink-3)" stroke-width="3" stroke-linecap="round"/><circle cx="76" cy="36" r="17" fill="var(--cle-bg)" stroke="var(--accent)" stroke-width="3"/><path d="M88.5 48.5L103 63" stroke="var(--accent)" stroke-width="6" stroke-linecap="round"/><path d="M68 36.5l5.5 5.5 10-11" fill="none" stroke="var(--accent)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  const FLECHE = '<svg class="inc-info-fl" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12H28" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><path d="M26 3L38 12L26 21Z" fill="var(--accent)"/></svg>';
  function infographie(P) {
    const n = P.cartes.length;
    return `<div class="inc-info"><p class="inc-info-t">${n > 1 ? `Les ${n} sous-modules suivants sont des entraînements` : 'Le sous-module suivant est un entraînement'}</p>
      <div class="inc-info-l"><div class="inc-info-c fait">${IMAGES.lire}<span class="inc-info-e">Ce cours</span><b>${P.fait}</b></div>
      ${P.cartes.map((c, i) => `${FLECHE}<a class="inc-info-c" href="${c.href}">${IMAGES[c.image]}<span class="inc-info-e">Entraînement${n > 1 ? ' ' + (i + 1) : ''}</span><b>${c.titre}</b><ul>${c.liste.map(x => `<li>${x}</li>`).join('')}</ul><span class="inc-info-b">M'entraîner →</span></a>`).join('')}</div></div>`;
  }

  INC.ETAPES = Object.assign(INC.ETAPES || {}, { lireCalculatrice, lireTableur, evaluer });
  Object.assign(INC, { partieLire, lireEcran, SERIES_LIRE, infographie });
})();
