/* ============================================================
   Module 8 : exercices à partir de masses et de solutions
   Cinq énoncés (première) : quantités initiales à calculer (n = m / M ou n = C × V),
   réactif limitant, x_max, puis masse ou concentration à l'état final.
   Page commune assets/exercices-feuille.js (liste, reprise, scores) ;
   parties de question : celles du moteur de cours (COURS.PARTIES).
   Barème par question : 2 points du premier coup, 1 après une erreur, 0 si la correction est affichée.
   ============================================================ */
(function () {
  'use strict';
  const fH = MOL.formuleHTML, fmt = COURS.fmt, el = COURS.el;
  const CALC = ' <span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>';
  const XM = 'x<sub>max</sub>';
  // écriture d'un résultat : décimale, ou scientifique pour les petites valeurs (cs chiffres significatifs)
  const ecrire = (v, cs) => {
    if (Math.abs(v) < 0.01) return COURS.sci(v, cs);
    const e = Math.floor(Math.log10(Math.abs(v)) + 1e-9);
    return fmt(v, Math.max(0, cs - 1 - e));
  };
  const calculs = L => `<p class="crs-calc">${L.join('<br>')}</p>`;
  const proche = (a, b) => Math.abs(a - b) <= .02 * Math.abs(b);

  // question numérique : écriture décimale, ou a × 10ⁿ si la valeur est petite
  function valeur(q, label, v, unite, solution, diag, cs) {
    const p = { q, label: `${label} =`, valeur: v, unite: unite + CALC, solution, rel: cs === 3 ? .015 : .03, diag, indice: 'Reprends la formule et les unités.' };
    if (Math.abs(v) < 0.01) return Object.assign(p, { type: 'sci', cs: cs || 2 });
    return Object.assign(p, { type: 'nombre', affiche: ecrire(v, cs || 2), signe: false });
  }
  // n = m / M
  const nMasse = (f, m, M, cs) => valeur(`Calcule la quantité initiale de ${fH(f)}.`, `n(${fH(f)})`, m / M, 'mol',
    calculs([`n = m / M`, `n(${fH(f)}) = ${m.t} / ${M.t}`, `n(${fH(f)}) = <span class="c">${ecrire(m / M, cs)} mol</span>`]),
    v => (proche(v, m * M) ? 'Tu as multiplié la masse par la masse molaire. n = m / M : on divise.'
      : proche(v, M / m) ? 'Tu as inversé la division : c\'est la masse que l\'on divise par la masse molaire.' : `n = m / M, avec m = ${m.t} g et M = ${M.t} g/mol.`), cs);
  // n = C × V, volume donné en mL
  const nSolution = (f, C, mL, cs) => valeur(`Calcule la quantité initiale de ${fH(f)}.`, `n(${fH(f)})`, C * mL / 1000, 'mol',
    calculs([`n = C × V, avec V en litres`, `V = ${mL.t} mL = ${fmt(mL / 1000, 4)} L`, `n(${fH(f)}) = ${C.t} × ${fmt(mL / 1000, 4)}`, `n(${fH(f)}) = <span class="c">${ecrire(C * mL / 1000, cs)} mol</span>`]),
    v => (proche(v, C * mL) ? `Tu as laissé le volume en mL. ${mL.t} mL = ${fmt(mL / 1000, 4)} L.`
      : proche(v, C / (mL / 1000)) ? 'Tu as divisé. n = C × V : on multiplie.'
        : proche(v, mL / 1000 / C) ? 'Tu as divisé le volume par la concentration. n = C × V : on multiplie.' : `n = C × V, avec C = ${C.t} mol/L et V en litres.`), cs);
  // nombre avec son écriture dans l'énoncé
  const N = (v, t) => { const n = new Number(v); n.t = t; return n; };

  // réactif limitant, puis x_max (q : réaction complète, n0 compris)
  function limitant(q, cs) {
    const K = AV.calculer(q), indices = {};
    const ligne = k => `Si ${fH(q.r[k])} est limitant : ${XM} = ${ecrire(q.n0[k], cs)}${q.c[k] > 1 ? ' / ' + q.c[k] + ' = ' + ecrire(K.xm[k], cs) : ''} mol`;
    q.r.forEach((_, k) => {
      if (k === K.L) return;
      indices[k] = (q.n0[k] <= q.n0[K.L] ? `La quantité de ${fH(q.r[k])} n'est pas plus grande, mais il faut aussi regarder les nombres stœchiométriques. ` : '')
        + `Divise chaque quantité initiale par le nombre stœchiométrique du réactif, et garde la plus petite valeur.`;
    });
    return [
      { type: 'choix', q: 'Quel est le réactif limitant ?', melanger: false, options: q.r.map((f, k) => ({ id: k, label: fH(f) })), bonne: K.L, indices,
        solution: calculs(q.r.map((_, k) => ligne(k))) + `<p>La plus petite valeur est celle de <b>${fH(q.r[K.L])}</b> : c'est le réactif limitant.</p>` },
      valeur(`Quelle est la valeur de ${XM} ?`, XM, K.xmax, 'mol',
        calculs([q.c[K.L] > 1 ? `${XM} = ${ecrire(q.n0[K.L], cs)} / ${q.c[K.L]}` : `${XM} = n(${fH(q.r[K.L])}), car le nombre stœchiométrique est 1`, `${XM} = <span class="c">${ecrire(K.xmax, cs)} mol</span>`]),
        v => (q.c[K.L] > 1 && proche(v, q.n0[K.L]) ? `Tu as oublié de diviser par le nombre stœchiométrique de ${fH(q.r[K.L])} : ${q.c[K.L]}.`
          : q.c[K.L] > 1 && proche(v, q.n0[K.L] * q.c[K.L]) ? 'Tu as multiplié par le nombre stœchiométrique : on divise.'
            : K.xm.some((x, k) => k !== K.L && proche(v, x)) ? 'C\'est la valeur pour le réactif en excès. On garde la plus petite.'
              : `${XM} est la quantité initiale de ${fH(q.r[K.L])} divisée par son nombre stœchiométrique.`), cs),
    ];
  }
  // masse à l'état final de l'espèce k (produit formé, ou réactif en excès restant)
  function masseFinale(q, k, M, cs) {
    const K = AV.calculer(q), f = K.esp[k], c = q.c[k], produit = k >= q.r.length, n = K.nf[k];
    const nf = produit ? `n(${fH(f)}) = ${c > 1 ? c + ' × ' : ''}${ecrire(K.xmax, cs)}${c > 1 ? ' = ' + ecrire(n, cs) : ''} mol`
      : `n(${fH(f)}) = ${ecrire(q.n0[k], cs)} − ${c > 1 ? c + ' × ' : ''}${ecrire(K.xmax, cs)} = ${ecrire(n, cs)} mol`;
    return valeur(produit ? `Quelle masse de ${fH(f)} se forme-t-il ?` : `Quelle masse de ${fH(f)} reste-t-il à la fin ?`, `m(${fH(f)})`, n * M, 'g',
      calculs([nf, `m = n × M`, `m(${fH(f)}) = ${ecrire(n, cs)} × ${M.t}`, `m(${fH(f)}) = <span class="c">${ecrire(n * M, cs)} g</span>`]),
      v => (proche(v, n / M) ? 'Tu as divisé. m = n × M : on multiplie.'
        : produit && c > 1 && proche(v, K.xmax * M) ? `Tu as oublié le nombre stœchiométrique : il se forme ${c} × ${XM} de ${fH(f)}.`
          : !produit && proche(v, q.n0[k] * M) ? `C'est la masse de départ. Il a réagi ${c > 1 ? c + ' × ' : ''}${XM} de ${fH(f)}.`
            : !produit && proche(v, c * K.xmax * M) ? 'C\'est la masse qui a réagi. On cherche celle qui reste.'
              : `Calcule d'abord la quantité finale de ${fH(f)}, puis multiplie-la par M = ${M.t} g/mol.`), cs);
  }
  // concentration à l'état final d'un ion, dans un volume total donné en mL
  function concentrationFinale(q, k, mL, note, cs) {
    const K = AV.calculer(q), f = K.esp[k], c = q.c[k], produit = k >= q.r.length, n = K.nf[k], V = mL / 1000;
    return valeur(`Quelle est la concentration de ${fH(f)} à l'état final ? ${note}`, `[${fH(f)}]`, n / V, 'mol/L',
      calculs([produit ? `n(${fH(f)}) = ${c > 1 ? c + ' × ' : ''}${ecrire(K.xmax, cs)}${c > 1 ? ' = ' + ecrire(n, cs) : ''} mol` : `n(${fH(f)}) = ${ecrire(q.n0[k], cs)} − ${c > 1 ? c + ' × ' : ''}${ecrire(K.xmax, cs)} = ${ecrire(n, cs)} mol`,
        `[${fH(f)}] = n / V, avec V = ${fmt(V, 4)} L`, `[${fH(f)}] = ${ecrire(n, cs)} / ${fmt(V, 4)}`, `[${fH(f)}] = <span class="c">${ecrire(n / V, cs)} mol/L</span>`]),
      v => (proche(v, n / mL) ? `Tu as laissé le volume en mL : V = ${fmt(V, 4)} L.` : proche(v, n * V) ? 'Tu as multiplié. La concentration est la quantité divisée par le volume.'
        : proche(v, q.n0[k] / V) && !produit ? `Tu as pris la quantité de départ. Il reste moins de ${fH(f)} à la fin.`
          : `Calcule d'abord la quantité finale de ${fH(f)}, puis divise-la par le volume total en litres.`), cs);
  }

  const contexte = (texte, q, donnees) => `<p class="er-contexte">${texte}</p><p class="av-equation">${AV.equationHTML(q)}</p><p class="ph-donnees"><b>Données</b> : ${donnees}</p>`;
  const R = (r, p, c, n0) => ({ r, p, c, n0: n0.concat(p.map(() => 0)) });

  /* ---------- les cinq énoncés ---------- */
  const mg = R(['Mg', 'O2'], ['MgO'], [2, 1, 2], [2.43 / 24.3, 1.92 / 32]);
  const pr = R(['C3H8', 'O2'], ['CO2', 'H2O'], [1, 5, 3, 4], [8.8 / 44, 48 / 32]);
  const zn = R(['Zn', 'H+'], ['Zn2+', 'H2'], [1, 2, 1, 1], [1.308 / 65.4, 0.025]);
  const cu = R(['Cu2+', 'HO-'], ['Cu(OH)2'], [1, 2, 1], [2e-3, 6e-3]);
  const ag = R(['Cu', 'Ag+'], ['Cu2+', 'Ag'], [1, 2, 1, 2], [0.635 / 63.5, 5e-3]);
  const M = v => `${v} g/mol`;
  const EXERCICES = [
    { id: '1', groupe: 'masses', titre: 'Le ruban de magnésium', desc: 'Deux masses au départ, la masse d\'oxyde formée',
      contexte: contexte('On brûle un ruban de magnésium de 2,43 g dans un flacon qui contient 1,92 g de dioxygène.', mg, `M(Mg) = ${M('24,3')} ; M(O<sub>2</sub>) = ${M('32,0')} ; M(MgO) = ${M('40,3')}.`),
      parties: [nMasse('Mg', N(2.43, '2,43'), N(24.3, '24,3'), 3), nMasse('O2', N(1.92, '1,92'), N(32, '32,0'), 3), ...limitant(mg, 3), masseFinale(mg, 2, N(40.3, '40,3'), 3), masseFinale(mg, 1, N(32, '32,0'), 3)] },
    { id: '2', groupe: 'masses', titre: 'Le réchaud au propane', desc: 'Combustion : la masse de dioxyde de carbone rejetée',
      contexte: contexte('Un réchaud brûle 8,8 g de propane C<sub>3</sub>H<sub>8</sub> avec 48 g de dioxygène.', pr, `M(C<sub>3</sub>H<sub>8</sub>) = ${M('44')} ; M(O<sub>2</sub>) = ${M('32')} ; M(CO<sub>2</sub>) = ${M('44')}.`),
      parties: [nMasse('C3H8', N(8.8, '8,8'), N(44, '44'), 2), nMasse('O2', N(48, '48'), N(32, '32'), 2), ...limitant(pr, 2), masseFinale(pr, 2, N(44, '44'), 2), masseFinale(pr, 1, N(32, '32'), 2)] },
    { id: '3', groupe: 'solutions', titre: 'Le zinc dans l\'acide', desc: 'Une masse et une solution, la concentration des ions zinc',
      contexte: contexte('On plonge 1,31 g de zinc dans 50,0 mL d\'acide chlorhydrique. La concentration en ions H<sup>+</sup> est de 0,500 mol/L.', zn, `M(Zn) = ${M('65,4')}. Le volume de la solution ne change pas.`),
      parties: [nMasse('Zn', N(1.31, '1,31'), N(65.4, '65,4'), 3), nSolution('H+', N(0.5, '0,500'), N(50, '50,0'), 3), ...limitant(zn, 3), masseFinale(zn, 0, N(65.4, '65,4'), 3), concentrationFinale(zn, 2, N(50, '50,0'), '(V = 50,0 mL)', 3)] },
    { id: '4', groupe: 'solutions', titre: 'Un précipité bleu', desc: 'Deux solutions mélangées, la masse de solide formé',
      contexte: contexte('On mélange 20,0 mL d\'une solution d\'ions cuivre Cu<sup>2+</sup> à 0,10 mol/L et 30,0 mL d\'une solution d\'ions hydroxyde HO<sup>−</sup> à 0,20 mol/L. Un solide bleu, l\'hydroxyde de cuivre, se forme.', cu, `M(Cu(OH)<sub>2</sub>) = ${M('97,5')}.`),
      parties: [nSolution('Cu2+', N(0.1, '0,10'), N(20, '20,0'), 2), nSolution('HO-', N(0.2, '0,20'), N(30, '30,0'), 2), ...limitant(cu, 2), masseFinale(cu, 2, N(97.5, '97,5'), 2), concentrationFinale(cu, 1, N(50, '50,0'), 'Le volume total est la somme des deux volumes.', 2)] },
    { id: '5', groupe: 'solutions', titre: 'L\'arbre d\'argent', desc: 'Du cuivre dans une solution d\'ions argent',
      contexte: contexte('On plonge un fil de cuivre de 0,635 g dans 50,0 mL d\'une solution d\'ions argent Ag<sup>+</sup> à 0,10 mol/L. Des cristaux d\'argent poussent sur le fil et la solution devient bleue.', ag, `M(Cu) = ${M('63,5')} ; M(Ag) = ${M('108')}. Le volume de la solution ne change pas.`),
      parties: [nMasse('Cu', N(0.635, '0,635'), N(63.5, '63,5'), 2), nSolution('Ag+', N(0.1, '0,10'), N(50, '50,0'), 2), ...limitant(ag, 2), masseFinale(ag, 3, N(108, '108'), 2), concentrationFinale(ag, 2, N(50, '50,0'), '(V = 50,0 mL)', 2)] },
  ];
  const GROUPES_EX = [{ id: 'masses', titre: 'À partir de masses' }, { id: 'solutions', titre: 'À partir de solutions' }];

  /* ---------- questions successives d'un exercice (interface attendue par FEUILLE) ---------- */
  function question(zone, q, cb) {
    const etat = { erreurs: 0, vue: false, details: [] }, n = q.parties.length;
    let k = 0;
    const corrige = p => p.solution || '';
    // exercice repris : les questions déjà faites sont repliées, avec leur correction
    const deja = (q.reprise || []).slice(0, n - 1);
    if (deja.length) {
      const d = el('details', 'av-faites', `<summary>${deja.length > 1 ? `Questions 1 ${deja.length > 2 ? 'à' : 'et'} ${deja.length}` : 'Question 1'} : déjà fait (revoir)</summary>`);
      zone.appendChild(d);
      deja.forEach(x => {
        const p = q.parties[k++];
        d.appendChild(el('div', 'crs-partie', `<p class="crs-partie-q">${p.q}</p><div class="callout er-retour crs-solution">${corrige(p)}</div>`));
        etat.erreurs += x.erreurs; etat.vue = etat.vue || x.vue; etat.details.push(x);
      });
    }
    function partie() {
      const p = q.parties[k];
      const d = el('div', 'crs-partie', `<p class="crs-partie-q"><span class="av-num-q">${k + 1}.</span> ${p.q}</p><div class="crs-partie-zone"></div><div class="crs-partie-retour"></div>
        <div class="crs-partie-aide"><button type="button" class="btn-small">Voir la correction</button></div>`);
      zone.appendChild(d);
      const ret = d.querySelector('.crs-partie-retour'), aide = d.querySelector('.crs-partie-aide');
      let finie = false, erreurs = 0;
      const api = {
        fini: () => finie,
        effacer() { if (!finie) ret.innerHTML = ''; },
        message(h) { if (!finie) ret.innerHTML = `<p class="crs-msg">${h}</p>`; },
        compterErreur() { erreurs++; etat.erreurs++; },
        erreur(h) { api.compterErreur(); ret.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h || ''}</p></div>`; },
        reussi() { terminer(false); },
      };
      const ctx = COURS.PARTIES[p.type](d.querySelector('.crs-partie-zone'), p, api);
      aide.querySelector('button').onclick = () => { if (finie) return; ctx.montrer(); etat.vue = true; terminer(true); };
      function terminer(vue) {
        finie = true; aide.remove();
        etat.details.push({ vue, erreurs });
        if (cb.apres) cb.apres(etat);
        ret.innerHTML = `<div class="${vue ? 'callout' : 'callout-success'} er-retour crs-solution"><p><b class="${vue ? '' : 'er-ok'}">${vue ? 'Correction' : erreurs ? 'C\'est juste.' : 'Juste !'}</b></p><div>${corrige(p)}</div></div>`;
        k++;
        if (k < n) { partie(); setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80); }
        else cb.fin(etat.vue ? 0 : etat.erreurs ? 1 : 2, etat);
      }
    }
    partie();
    if (deja.length) setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
  }

  window.AVEX = { EXERCICES, GROUPES_EX, question, confettis: () => AV.confettis() };
})();
