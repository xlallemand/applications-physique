/* ============================================================
   Simulateur : prédominance et distribution (module 3)
   Page sur un écran (cadre FAB.cadre, défis FAB.defis) :
   figure à gauche — forme prédominante (formule de la banque d'espèces de
   « Transformations acide-base », H acide entouré ; alanine dessinée),
   indicateur coloré dans un tube, diagramme de prédominance, diagramme de
   distribution et proportions en direct ;
   panneau à droite — onglets Réglages (couple, pH, pKa montrés ou à
   trouver), Défis, Tampon (solution tampon et eau pure, ajouts d'acide,
   de base, dilution), Bilan.

   FAB.simPredo(zone) monte le simulateur dans zone.
   À charger après tab.js, proton.js et fab.js.
   ============================================================ */
(function () {
  'use strict';
  const FAB = window.FAB, TAB = window.TAB;
  const { fmt } = TAB;
  const M = '−', NB = ' ';
  const PKA = FAB.PKA;

  // formes d'un acide α-aminé et des indicateurs (écriture)
  const CAT = '<sup>+</sup>H<sub>3</sub>N–CH(CH<sub>3</sub>)–COOH', ZW = `<sup>+</sup>H<sub>3</sub>N–CH(CH<sub>3</sub>)–COO<sup>${M}</sup>`, AN = `H<sub>2</sub>N–CH(CH<sub>3</sub>)–COO<sup>${M}</sup>`;
  // formule de la banque (proton.js) : forme nH, H qui part entouré (fH) s'il y en a un
  const fx = (id, n, h) => { const e = TAB.fam(id).etats[n]; return h && e.fH ? e.fH : e.f; };
  // banque de couples : esp (formes, de la plus acide à la plus basique), courte (écriture du diagramme)
  const COUPLES = [
    { id: 'ethanoique', nom: 'acide éthanoïque', pKa: [4.8], esp: [fx('ethanoique', 1), fx('ethanoique', 0)], fH: [fx('ethanoique', 1, true), fx('ethanoique', 0)] },
    { id: 'ammonium', nom: 'ion ammonium', pKa: [9.2], esp: [fx('ammonium', 4), fx('ammonium', 3)], fH: [fx('ammonium', 4, true), fx('ammonium', 3)] },
    { id: 'lactique', nom: 'acide lactique', pKa: [3.9], esp: [fx('lactique', 1), fx('lactique', 0)], fH: [fx('lactique', 1, true), fx('lactique', 0)] },
    { id: 'carbonique', nom: 'CO<sub>2</sub> dissous (diacide)', pKa: [6.4, 10.3], esp: ['H<sub>2</sub>CO<sub>3</sub>', fx('carbonique', 1), fx('carbonique', 0)],
      fH: [fx('carbonique', 2, true), fx('carbonique', 1, true), fx('carbonique', 0)] },
    { id: 'alanine', nom: 'alanine (acide α-aminé)', pKa: [2.3, 9.7], esp: ['cation', 'zwitterion', 'anion'], fH: [CAT, ZW, AN], noms: ['cation', 'zwitterion', 'anion'] },
    { id: 'bbt', nom: 'bleu de bromothymol', pKa: [7.1], esp: ['IndH', `Ind<sup>${M}</sup>`], fH: ['IndH (jaune)', `Ind<sup>${M}</sup> (bleu)`], ind: 'bbt' },
    { id: 'helianthine', nom: 'hélianthine', pKa: [3.4], esp: ['IndH', `Ind<sup>${M}</sup>`], fH: ['IndH (rouge)', `Ind<sup>${M}</sup> (jaune)`], ind: 'helianthine' },
  ];
  const H2CO3 = 'H<sub>2</sub>CO<sub>3</sub>', HCO3 = `HCO<sub>3</sub><sup>${M}</sup>`, CO3 = `CO<sub>3</sub><sup>2${M}</sup>`;

  function simPredo(zone) {
    const E = { couple: COUPLES[0], pH: 3.0, montrer: true, sangOk: false,
      tampon: { V: .100, acide: 0, base: 0, ajouts: 0 } };
    const reg = FAB.reglage({ id: 'ph', nom: 'pH', min: 0, max: 14, pas: .1, val: E.pH });
    const C = FAB.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Prédominance et distribution',
      onglets: [{ id: 'reg', nom: 'Réglages', sections: ['ph', 'couple'] }, { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'tampon', nom: 'Tampon', sections: ['tampon'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'ph', html: `<div class="fab-ligne"><span class="fab-pm"><button type="button" class="btn-secondary" data-a="moins" aria-label="Diminuer le pH">${M}</button><b data-a="phv"></b><button type="button" class="btn-secondary" data-a="plus" aria-label="Augmenter le pH">+</button></span></div>
            ${reg}
            <span class="fab-reglage-l"><span>Valeurs des ${PKA}</span></span><div class="fab-seg" role="group"><button type="button" data-m="1" aria-pressed="true">Montrées</button><button type="button" data-m="0" aria-pressed="false">À trouver</button></div>
            <div class="fab-valeurs" data-a="valeurs"></div>` },
        { id: 'couple', html: `<span class="fab-reglage-l"><span>Couple</span></span><div class="fab-couples">${COUPLES.map((k, i) => `<button type="button" data-c="${i}" aria-pressed="false">${k.nom}</button>`).join('')}</div>` },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'tampon', html: `<p class="fab-valeurs">Solution tampon : 10 mmol de CH<sub>3</sub>COOH et 10 mmol de CH<sub>3</sub>COO<sup>${M}</sup> dans 100 mL (${PKA} = 4,8). À côté, 100 mL d'eau pure.</p>
            <div class="fab-tampon"><div>Tampon<br><b data-a="pht"></b><br><span data-a="dt"></span></div><div>Eau pure<br><b data-a="phe"></b><br><span data-a="de"></span></div></div>
            <div class="fab-boutons"><button type="button" class="btn-secondary" data-t="acide">+ 1 mL d'acide chlorhydrique</button><button type="button" class="btn-secondary" data-t="base">+ 1 mL de soude</button>
              <button type="button" class="btn-secondary" data-t="dil">Diluer 2 fois</button><button type="button" class="btn-small" data-t="raz">↺ Recommencer</button></div>
            <p class="er-petit">Acide chlorhydrique et soude à 0,10 mol·L<sup>${M}1</sup> : chaque ajout apporte 0,10 mmol de H<sub>3</sub>O<sup>+</sup> ou de HO<sup>${M}</sup>. La figure montre le couple du tampon.</p>` },
        { id: 'bilan', html: `<div class="fab-bilan">
            <div class="cle"><p><b>pH < ${PKA}</b> : la forme acide prédomine ; <b>pH > ${PKA}</b> : la forme basique ; <b>pH = ${PKA}</b> : 50 % de chaque, intersection des courbes de distribution.</p></div>
            <div class="cle"><p>Diacide : deux ${PKA}, trois domaines ; acide α-aminé : cation, <b>zwitterion</b>, anion.</p></div>
            <div class="cle"><p>Indicateur coloré : teinte sensible dans sa zone de virage (≈ ${PKA} ± 1).</p></div>
            <div class="cle"><p>Solution tampon : acide faible + base conjuguée en quantités voisines ; son pH varie peu par ajout d'acide, de base ou par dilution.</p></div></div>` },
      ],
      surOnglet: id => {
        if (id === 'bilan') window.SOM.marquer({ fait: true });
        if (id === 'tampon') { choisir(0, true); E.pH = phTampon(); dessiner(); }
      },
    });
    const fig = C.fig;
    fig.classList.add('fab-sim-pd');
    fig.innerHTML = `<div class="fab-sd-haut"><div class="fab-sd-mol" data-a="mol"></div><span class="fab-sd-h" data-a="h" hidden></span><span data-a="tube"></span></div>
      <div class="fab-predo-sim" data-a="predo"></div><div class="fab-sd-graphe" data-a="graphe"></div><div class="fab-sd-props" data-a="props"></div>`;
    const $f = a => fig.querySelector(`[data-a="${a}"]`);
    const curseur = zone.querySelector('[data-r="ph"]');

    /* ---------- dessin ---------- */
    let majPrec = null;
    function dessiner() {
      const k = E.couple, f = FAB.fractions(E.pH, k.pKa), maj = f.indexOf(Math.max(...f));
      curseur.value = E.pH;
      zone.querySelector('[data-v="ph"]').textContent = fmt(E.pH, 1);
      zone.querySelector('[data-a="phv"]').textContent = 'pH = ' + fmt(E.pH, 1);
      // forme prédominante ; le H⁺ part ou arrive quand on change de domaine
      $f('mol').innerHTML = k.id === 'alanine' ? `${FAB.alanine(2 - maj)}<div class="fab-sd-forme"><small>forme prédominante</small>${k.noms[maj]}</div>`
        : `<div class="fab-sd-forme"><small>forme prédominante</small>${k.fH[maj]}</div>`;
      const h = $f('h');
      if (majPrec != null && majPrec.c === k && majPrec.i !== maj) {
        h.hidden = false;
        h.innerHTML = maj > majPrec.i ? 'H<sup>+</sup> libéré : forme basique' : 'H<sup>+</sup> capté : forme acide';
        h.classList.remove('vu'); void h.offsetWidth; h.classList.add('vu');
      } else if (!majPrec || majPrec.c !== k) h.hidden = true;
      majPrec = { c: k, i: maj };
      // tube de l'indicateur
      $f('tube').innerHTML = k.ind ? `<span class="fab-sd-forme" style="display:inline-flex;align-items:center;gap:6px">${FAB.tube(FAB.couleurInd(k.ind, E.pH), { h: 60, w: 22, aria: 'tube : ' + FAB.teinte(k.ind, E.pH) })}<small style="display:inline">teinte : ${FAB.teinte(k.ind, E.pH)}</small></span>` : '';
      // proportions en direct
      $f('props').innerHTML = k.esp.map((e, i) => `<span><svg viewBox="0 0 26 10" width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="${FAB.STYLES[i]}"/></svg> ${e} : <b>${fmt(f[i] * 100, f[i] > .995 || f[i] < .005 ? 1 : 0)} %</b></span>`).join('');
      // diagramme de distribution à la taille disponible, et diagramme de prédominance au-dessus,
      // sur la même échelle de pH (mêmes marges, en proportion de la largeur du graphique)
      // (le SVG est dessiné à la taille exacte du cadre, sans mise à l'échelle : la hauteur n'est
      // mesurée qu'une fois en place tout ce qui l'entoure, dont la hauteur peut changer)
      // projection (assets/projection.js) : repère réduit de kp, textes et traits agrandis de kp
      // (prédominance alignée sur la largeur réduite : ses marges suivent celles du graphique agrandi)
      const kp = window.PROJ ? PROJ.k() : 1;
      const g = $f('graphe'), w = g.clientWidth || 280;
      $f('predo').innerHTML = FAB.predo({ pKa: k.pKa, esp: k.esp, pH: E.pH, noms: E.montrer ? null : k.pKa.map(() => '?'), aligne: w / kp });
      const hh = (g.clientHeight || 120) / kp;
      g.innerHTML = FAB.distrib({ pKa: k.pKa, xmin: 0, xmax: 14, pH: E.pH, w: w / kp, h: hh, aligne: true, pasY: hh < 170 ? 25 : 10, aria: 'Diagramme de distribution du couple choisi' });
      zone.querySelector('[data-a="valeurs"]').innerHTML = E.montrer ? k.pKa.map((p, i) => `${PKA}${k.pKa.length > 1 ? '<sub>' + (i + 1) + '</sub>' : ''} = <b>${fmt(p, 1)}</b>`).join(' ; ')
        : `${PKA} à trouver : lis-le sur le diagramme de distribution (intersection des courbes).`;
      zone.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', COUPLES[+b.dataset.c] === k ? 'true' : 'false'));
      dessinerTampon();
      D.verifier(E);
    }

    /* ---------- solution tampon ---------- */
    const T = E.tampon;
    // pH d'une solution de volume T.V après les ajouts : électroneutralité [Na⁺] + [H₃O⁺] = [Cl⁻] + [HO⁻] + [CH₃COO⁻],
    // résolue par dichotomie (n : quantité du couple, sel : CH₃COONa au départ, en mol) ; juste aussi très dilué
    function phSolution(n, sel) {
      const na = (sel + T.base * 1e-4) / T.V, cl = T.acide * 1e-4 / T.V, c = n / T.V, Ka = Math.pow(10, -4.8);
      let a = 0, b = 14;
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2, h = Math.pow(10, -m);
        if (na + h - cl - 1e-14 / h - c * Ka / (Ka + h) > 0) a = m; else b = m;
      }
      return (a + b) / 2;
    }
    const phTampon = () => phSolution(.020, .010);
    const phEau = () => phSolution(0, 0);
    function dessinerTampon() {
      const pt = phTampon(), pe = phEau();
      zone.querySelector('[data-a="pht"]').textContent = 'pH = ' + fmt(pt, 2);
      zone.querySelector('[data-a="phe"]').textContent = 'pH = ' + fmt(pe, 2);
      zone.querySelector('[data-a="dt"]').textContent = 'variation : ' + fmt(pt - 4.8, 2);
      zone.querySelector('[data-a="de"]').textContent = 'variation : ' + fmt(pe - 7, 2);
    }
    zone.querySelectorAll('[data-t]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.t;
        if (t === 'raz') Object.assign(T, { V: .100, acide: 0, base: 0, ajouts: 0 });
        if (t === 'acide') { T.acide++; T.V += .001; T.ajouts++; }
        if (t === 'base') { T.base++; T.V += .001; T.ajouts++; }
        if (t === 'dil') { T.V *= 2; T.ajouts++; }
        choisir(0, true);
        E.pH = Math.round(phTampon() * 10) / 10;
        dessiner();
      };
    });

    /* ---------- réglages ---------- */
    function choisir(i, silencieux) { E.couple = COUPLES[i]; if (!silencieux) dessiner(); }
    zone.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => choisir(+b.dataset.c); });
    const regler = v => { E.pH = Math.min(14, Math.max(0, Math.round(v * 10) / 10)); dessiner(); };
    curseur.addEventListener('input', () => regler(+curseur.value));
    zone.querySelector('[data-a="moins"]').onclick = () => regler(E.pH - .1);
    zone.querySelector('[data-a="plus"]').onclick = () => regler(E.pH + .1);
    zone.querySelectorAll('[data-m]').forEach(b => {
      b.onclick = () => { E.montrer = b.dataset.m === '1'; zone.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); dessiner(); };
    });

    /* ---------- défis ---------- */
    const idx = id => COUPLES.findIndex(k => k.id === id);
    const prep = (id, ph) => () => { E.couple = COUPLES[idx(id)]; E.pH = ph; C.onglet('defis'); dessiner(); };
    const D = FAB.defis(zone.querySelector('[data-a="defis"]'), [
      { t: `Règle le pH pour avoir <b>autant de forme acide que de forme basique</b> (passe les ${PKA} en « À trouver » pour le lire sur la distribution).`,
        ok: e => e.couple.pKa.some(p => Math.abs(e.pH - p) < .051), preparer: prep('ethanoique', 3) },
      { t: `Le sang a un pH de 7,4. Choisis le couple du CO<sub>2</sub> dissous, règle le pH sur 7,4, puis dis quelle forme prédomine.`,
        ok: e => e.sangOk, preparer: prep('carbonique', 5) },
      { t: 'Trouve un pH où le <b>zwitterion</b> de l\'alanine représente <b>plus de 99 %</b> de l\'alanine.',
        ok: e => e.couple.id === 'alanine' && FAB.fractions(e.pH, e.couple.pKa)[1] > .99, preparer: prep('alanine', 1) },
      { t: 'Règle le pH pour que le BBT soit dans sa <b>zone de virage</b> : teinte sensible, verte.',
        ok: e => e.couple.id === 'bbt' && e.pH >= 6.0 && e.pH <= 7.6, preparer: prep('bbt', 4) },
      { t: 'Montre l\'<b>effet tampon</b> : dans l\'onglet Tampon, fais au moins trois ajouts ; le pH du tampon doit varier de moins de 0,2, celui de l\'eau de plus de 1.',
        ok: () => T.ajouts >= 3 && Math.abs(phTampon() - 4.8) < .2 && Math.abs(phEau() - 7) > 1, preparer: () => C.onglet('tampon') },
    ], {
      bilan: 'Tous les défis sont réussis. Ouvre l\'onglet Bilan pour ce qu\'il faut retenir.',
      surReussite: () => C.message('Défi réussi !', 'ok'),
      apres(i, z, fait) {
        if (i !== 1 || fait) return;
        // question du défi du sang : la forme prédominante, une fois le pH réglé
        const q = document.createElement('div');
        q.className = 'fab-defi-q';
        q.innerHTML = [H2CO3, HCO3, CO3].map((f, k) => `<button type="button" class="btn-secondary" data-q="${k}">${f}</button>`).join('');
        z.appendChild(q);
        q.querySelectorAll('[data-q]').forEach(b => {
          b.onclick = () => {
            if (!(E.couple.id === 'carbonique' && Math.abs(E.pH - 7.4) < .051)) { C.message('Règle d\'abord le pH sur 7,4 avec le couple du CO<sub>2</sub> dissous.', 'refus'); return; }
            if (b.dataset.q === '1') { E.sangOk = true; C.message(`Juste : 6,4 < 7,4 < 10,3, ${HCO3} prédomine dans le sang.`, 'ok'); D.verifier(E); }
            else C.message(`Ce n'est pas ça : place 7,4 sur le diagramme, entre ${PKA}<sub>1</sub> = 6,4 et ${PKA}<sub>2</sub> = 10,3.`, 'refus');
          };
        });
      },
    });
    // la figure se redessine à la taille disponible
    let att;
    window.addEventListener('resize', () => { clearTimeout(att); att = setTimeout(dessiner, 80); });
    dessiner();
    setTimeout(dessiner, 60);
    return { E, dessiner, choisir, D };
  }

  FAB.simPredo = simPredo;
})();
