/* ============================================================
   Changement de pente en conductimétrie : méthode du tableau
   (application « Titrages »), reprise de titrage-conductimetrique/modules/tc.js
   (window.TC : evolution, signe, coef, ecrireSomme, choixCoef, ionsTableau, EVOS).
   Charger tc.js et tc.css avant ti.js.

   TI.pentes.titrage(id)              titrage de TC.TITRAGES ('ethanoique', 'nitrique', 'ammoniac', 'chlorure')
   TI.pentes.loi(t)                   loi de Kohlrausch avec tous les ions du bécher (HTML)
   TI.pentes.tableau(t, o)            tableau rempli (mêmes intitulés et symboles que titrage-conductimetrique) ;
                                      o.phases : colonnes remplies (['avant', 'apres'] par défaut) ; o.coef : false → dernière ligne vide
   TI.pentes.enonce(t, o)             énoncé (titre avec les formules ; o.schema : schéma avec les ions et équation)
   TI.pentes.parties(t, o)            parties de TI.question : colonne « avant » case par case, coefficient directeur,
                                      colonne « après », coefficient directeur, conclusion (o.sansConclusion)
   ============================================================ */
(function () {
  'use strict';
  const T = window.TI, TC = window.TC;
  const { NB } = T;
  const E = TC.ESPECES, h = e => E[e].html;
  const titrage = id => TC.TITRAGES.find(t => t.id === id);
  const PH = { avant: 'Avant l\'équivalence', apres: 'Après l\'équivalence' };

  // loi de Kohlrausch : un terme λ·[X] par ion présent dans le bécher pendant le titrage
  function loi(t) {
    return 'σ = ' + TC.ionsTableau(t).map(e => `<span class="tc-c-t-${E[e].c}">λ<sub>${h(e)}</sub>[${h(e)}]</span>`).join(' + ');
  }
  // valeurs des λ (données)
  const lambdas = t => TC.ionsTableau(t).map(e => `λ<sub>${h(e)}</sub> = ${E[e].l}`).join(`${NB}; `) + ` mS·m<sup>2</sup>·mol<sup>−1</sup>`;

  // case « évolution » et case « λ » (λ barré si la concentration est constante ou nulle)
  const caseEvo = (t, e, ph) => { const v = TC.evolution(t, e, ph).v; return `<span class="tc-evo-s tc-evo-${v}">${TC.EVOS[v].sym}</span>${NB}<span class="tc-evo-n">${TC.EVOS[v].nom}</span>`; };
  const caseL = (t, e, ph) => { const v = TC.evolution(t, e, ph).v; return `<span class="${TC.signe(v) ? '' : 'tc-barre'}">${E[e].l}</span>`; };
  function tableau(t, o) {
    o = o || {};
    const ph = o.phases || ['avant', 'apres'];
    const ions = TC.ionsTableau(t);
    const cel = (p, e, f) => (ph.indexOf(p) >= 0 ? f(t, e, p) : '');
    const coefT = p => { if (ph.indexOf(p) < 0 || o.coef === false) return ''; const c = TC.coef(t, p); return `<b>${TC.ecrireSomme(c.termes, c.val)}</b>`; };
    return `<div class="tc-defile"><table class="tc-tab ti-tab-pentes"><thead>
        <tr><th rowspan="2" class="tc-coin"></th><th colspan="2">${PH.avant}</th><th colspan="2">${PH.apres}</th></tr>
        <tr><th>Évolution de la concentration</th><th>λ</th><th>Évolution de la concentration</th><th>λ</th></tr></thead>
      <tbody>${ions.map(e => `<tr><th scope="row" class="tc-c-t-${E[e].c}">[${h(e)}]</th>${['avant', 'apres'].map(p => `<td>${cel(p, e, caseEvo)}</td><td>${cel(p, e, caseL)}</td>`).join('')}</tr>`).join('')}
        <tr class="tc-coef-l"><th scope="row">Coefficient directeur de σ</th><td colspan="2">${coefT('avant')}</td><td colspan="2">${coefT('apres')}</td></tr></tbody></table></div>`;
  }

  // parties de question : le tableau case par case
  const OPTS = ['plus', 'moins', 'cste', 'nulle'].map(v => ({ id: v, label: `${TC.EVOS[v].sym}${NB}${TC.EVOS[v].nom}` }));
  function colonne(t, ph) {
    return { type: 'grille', q: `${PH[ph]}${NB}: comment évolue la concentration de chaque ion dans le bécher${NB}?`, options: OPTS,
      lignes: TC.ionsTableau(t).map(e => {
        const ev = TC.evolution(t, e, ph), ind = {};
        OPTS.forEach(x => { if (x.id !== ev.v) ind[x.id] = `[${h(e)}]${NB}: ${ev.txt}`; });
        return { id: e, label: `<span class="tc-c-t-${E[e].c}">[${h(e)}]</span>`, bonne: ev.v, indices: ind,
          apres: `λ = ${caseL(t, e, ph)}${TC.signe(ev.v) ? '' : ` <span class="ti-petit">(ne compte pas${NB}: concentration ${ev.v === 'nulle' ? 'nulle' : 'constante'})</span>`}` };
      }),
      solution: tableau(t, { phases: ph === 'avant' ? ['avant'] : ['avant', 'apres'] }) };
  }
  function coefficient(t, ph) {
    const ch = TC.choixCoef(t, ph);
    const opts = ch.map((c, i) => ({ id: 'c' + i, label: c.html })), ind = {};
    ch.forEach((c, i) => { if (!c.juste) ind['c' + i] = c.diag; });
    const bon = TC.coef(t, ph);
    return { type: 'choix', q: `${PH[ph]}${NB}: le coefficient directeur de σ est proportionnel à…`, options: T.melanger(opts), bonne: 'c' + ch.findIndex(c => c.juste), indices: ind, colonne: true,
      solution: `<p>On additionne les λ non barrés, avec le signe + si la concentration augmente, − si elle diminue${NB}: ${TC.ecrireSomme(bon.termes, bon.val)}.</p>` };
  }
  function conclusion(t) {
    const J = t.justif, opts = J.choix.map((c, i) => ({ id: 'j' + i, label: c.html })), ind = {};
    J.choix.forEach((c, i) => { if (!c.juste) ind['j' + i] = c.diag; });
    return { type: 'choix', q: J.q, options: T.melanger(opts), bonne: 'j' + J.choix.findIndex(c => c.juste), indices: ind, colonne: true,
      solution: `${tableau(t)}<p>${J.texte}</p>` };
  }
  function parties(t, o) {
    o = o || {};
    const L = [colonne(t, 'avant'), coefficient(t, 'avant'), colonne(t, 'apres'), coefficient(t, 'apres')];
    if (!o.sansConclusion) L.push(conclusion(t));
    return L;
  }

  /* énoncé d'un titrage : titre avec les formules (TI.esp) ; o.schema : schéma du titrage avec les ions
     de la burette et du bécher, puis l'équation de la réaction */
  const NOMS = { ethanoique: ['acide éthanoïque', 'soude', 'l\'', 'la '], nitrique: ['acide nitrique', 'soude', 'l\'', 'la '],
    ammoniac: ['ammoniac', 'acide chlorhydrique', 'l\'', 'l\''], chlorure: ['sérum physiologique', 'nitrate d\'argent', 'des ions chlorure d\'un ', 'le '] };
  const ionsDe = (t, l) => l.map(r => t.roles[r]).filter(Boolean).map(h).join(' + ');
  const equationTC = t => t.equation.map((x, i) => (/^\d+$/.test(x) ? x + NB : E[x] ? h(x) : x) + (i < t.equation.length - 1 && !/^\d+$/.test(x) ? ' ' : '')).join('');
  function enonce(t, o) {
    o = o || {};
    const n = NOMS[t.id];
    let html = `<p>Titrage ${n[2] === 'l\'' ? 'de l\'' : n[2]}${T.esp(n[0])} par ${n[3]}${T.esp(n[1])}.</p>`;
    if (o.schema) html += T.schema({ bur: [`${n[1]}${NB}: ${ionsDe(t, ['specT', 'reacT'])}`], bec: [`${n[0]}${NB}: ${ionsDe(t, ['reacB', 'specB'])}`], petit: true })
      + `<p class="crs-formule"><span class="ti-eq">${equationTC(t)}</span></p>`;
    return html;
  }

  T.pentes = { titrage, loi, lambdas, tableau, colonne, coefficient, conclusion, parties, enonce };
})();
