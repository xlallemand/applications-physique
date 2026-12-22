/* ============================================================
   Comparer une mesure à une valeur de référence : écart en nombre d'incertitudes-types (STI2D).
   Situations : INC.COMPARER (sti.js), C = { id, t, dem, n, x, r, u, U, d, nr, nx, oui, non }
   INC.zDe(C)            z = |mesure − référence| ÷ u
   INC.FZE               formule de l'écart en nombre d'incertitudes-types
   INC.partieTrouver(C)  glisser chaque valeur de l'énoncé à sa place dans la formule de z
   INC.partieZ(C)        calculer z          INC.partieConclure(C)   choisir la phrase de conclusion
   INC.partieTrier(L)    associer chaque question de bac à ce qu'il faut faire (INC.PHRASES)
   INC.demoZC(C)         calcul, une étape par ligne
   INC.figZC(C)          mesure ± 2 u(x) et valeur de référence sur un axe
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fr, fmt, cs, o, fq, demo, proche, laCase, partieGlisser, figIntervalle } = INC;
  const zDe = C => +(Math.abs(C.x - C.r) / C.u).toPrecision(6);
  const FZE = `z = ${fr('|valeur mesurée − valeur de référence|', 'incertitude-type')}`;
  const val = (C, v) => fmt(v, C.d);

  function demoZC(C) {
    const e = Math.abs(C.x - C.r), z = zDe(C);
    return demo([`z = ${fr(`|${val(C, C.x)} − ${val(C, C.r)}|`, fmt(C.u))}`, `= ${fr(fmt(+e.toFixed(6)), fmt(C.u))}`, `= ${cs(z, 2)}`, `> L'écart vaut ${cs(z, 2)} incertitude${z >= 2 ? 's' : ''}-type${z >= 2 ? 's' : ''}.`]);
  }
  const partieTrouver = (C, q) => partieGlisser({ q: q || 'Place chaque valeur de l\'énoncé dans la formule.', bonnes: { a: 'x', b: 'r', c: 'u' }, bouton: 'Valider',
    html: `<p class="sti-formule"><span>z =</span> <span class="sti-fr"><span>| ${laCase('a', 'valeur mesurée')} − ${laCase('b', 'valeur de référence')} |</span><span>${laCase('c', 'incertitude-type')}</span></span></p><p class="er-petit sti-leg">| mesure − référence | en haut, incertitude-type en bas</p>`,
    chips: [{ id: 'x', h: `${val(C, C.x)} ${C.U}` }, { id: 'r', h: `${val(C, C.r)} ${C.U}` }, { id: 'u', h: `${fmt(C.u)} ${C.U}` }],
    verif(v) {
      const f = {};
      if (v.c !== 'u') { f.c = 'En bas, il faut l\'<b>incertitude-type</b> u : la petite valeur, celle de la dispersion.'; return f; }
      // l'écart est en valeur absolue : l'ordre des deux valeurs ne change pas z, mais on nomme bien chacune
      if (v.a === 'r') { f.a = `Le résultat de z serait le même, mais repère bien les rôles : ${C.nr} est la référence.`; f.b = ''; }
      return f;
    },
    solution: `<p>${C.nx.charAt(0).toUpperCase() + C.nx.slice(1)} : ${val(C, C.x)} ${C.U}</p><p>${C.nr.charAt(0).toUpperCase() + C.nr.slice(1)} (référence) : ${val(C, C.r)} ${C.U}</p><p>Incertitude-type : ${fmt(C.u)} ${C.U}</p>` });
  const partieZ = (C, q) => {
    const z = zDe(C), e = Math.abs(C.x - C.r);
    return fq.nombre(q || 'Calcule l\'écart en nombre d\'incertitudes-types.', 'z =', z, '', { signe: false, calc: true, rel: .05, affiche: cs(z, 2),
      diag: v => (proche(v, e, .02) ? 'C\'est l\'écart : divise-le par l\'incertitude-type.' : proche(v, 1 / z, .03) ? 'Tu as inversé la fraction.' : proche(v, e / C.r, .03) || proche(v, e / C.r * 100, .03) ? 'Divise par l\'incertitude-type, pas par la valeur de référence.' : v < 0 ? 'Un écart est toujours positif.' : ''), solution: demoZC(C) });
  };
  const partieConclure = (C, q) => {
    const z = zDe(C), ok = z <= 2, s = cs(z, 2);
    return fq.choix(q || 'Quelle conclusion écrire sur ta copie ?', [
      o('oui', ok ? `z = ${s} ≤ 2. ${C.oui}` : `z = ${s}, c'est un petit nombre. ${C.oui}`), o('non', ok ? `z = ${s} > 1. ${C.non}` : `z = ${s} > 2. ${C.non}`), o('dif', `Les deux valeurs ne sont pas égales. ${C.non}`)], ok ? 'oui' : 'non', { colonne: true,
      indices: { dif: 'Une mesure n\'est jamais exactement égale à la référence : il faut tenir compte de l\'incertitude-type.', oui: 'Au-delà de 2 incertitudes-types, l\'écart est trop grand.', non: 'Le seuil est 2, pas 1.' },
      solution: `<p>z = ${s} ${ok ? '≤' : '>'} 2.</p><p>${ok ? C.oui : C.non}</p>` });
  };
  const OPT = [o('u', 'calculer u'), o('e', 'écrire le résultat'), o('z', 'comparer avec z')];
  const IND = { u: 'On demande seulement l\'incertitude-type : type A, ou notice de l\'appareil.', e: 'On demande la valeur, son incertitude-type et l\'unité, bien arrondies.', z: 'Il y a deux valeurs à comparer : il faut l\'écart en nombre d\'incertitudes-types.' };
  const partieTrier = L => ({ type: 'grille', q: 'Que faut-il faire pour répondre ?', options: OPT, lignes: L.map((p, i) => ({ id: i, label: `« ${p.t} »`, bonne: p.b, indice: IND[p.b] })), solution: '<p>« compatible », « conforme », « en accord », « écart en nombre d\'incertitudes-types » : à chaque fois, on calcule z et on le compare à 2.</p>' });

  function figZC(C) {
    const e = Math.max(Math.abs(C.x - C.r), 2 * C.u) + 1.2 * C.u, m = (Math.min(C.x, C.r) + Math.max(C.x, C.r)) / 2, pas = [1, 2, 5, 10].map(k => k * Math.pow(10, Math.floor(Math.log10(e / 4)))).find(p => 2 * e / p <= 8), dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
    const a = Math.floor((m - e) / pas) * pas, b = Math.ceil((m + e) / pas) * pas;
    return figIntervalle({ k: 2, lignes: [{ x: C.x, u: C.u, nom: 'mesure ± 2 u' }], ref: C.r, nom: C.n.replace(/<sub>.*<\/sub>/, ''), unite: C.U, min: +a.toFixed(6), max: +b.toFixed(6), pas, dec });
  }
  Object.assign(INC, { zDe, FZE, demoZC, partieTrouver, partieZ, partieConclure, partieTrier, figZC });
})();
