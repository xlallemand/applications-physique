/* ============================================================
   Maquette B « La règle des δ » (établir i = λD/a)
   La figure « TRÈS IMPORTANT » du cours, rendue interactive :
     - l'écran vu de face (franges), avec au-dessus une règle graduée en δ (multiples de λ / 2,
       alignée sur les franges : elle s'étire ou se resserre quand on change λ, a ou D)
       et en dessous la règle en x (mm) ;
     - l'élève place les étiquettes δ = kλ (au-dessus) et δ = (k + ½)λ (en dessous) sur les franges
       (toucher l'étiquette puis la frange, ou glisser) ;
     - il mesure i avec deux repères A et B posés sur des franges brillantes (plusieurs interfranges) ;
     - un curseur M se promène sur la figure : x et δ se lisent en même temps ;
     - la démonstration s'écrit ligne par ligne, chaque ligne éclaire ce qui lui correspond sur la figure.
   Utilise DIM (maq-commun.js).
   ============================================================ */
(function () {
  'use strict';
  const { NB, fmt, fr, svg } = DIM;
  const DEF = { lam: 650, a: 0.50, D: 2.00 };
  // étiquettes du cours : r = δ / λ
  const ETIQ = [-1, 0, 1, 2, -0.5, 0.5, 1.5].map(r => ({ r, txt: `δ${NB}=${NB}${DIM.rLambda(r)}` }));

  // lignes de la démonstration ; « montre » dit ce qui s'éclaire sur la figure
  const DEMO = [
    { h: `Frange brillante${NB}: <span class="nw">δ${NB}=${NB}kλ</span>`, montre: 'brillantes' },
    { h: `Trous d'Young${NB}: <span class="nw">δ${NB}=${NB}${fr('a x', 'D')}</span>`, montre: 'M' },
    { h: `Frange brillante k${NB}: <span class="nw">${fr('a x<sub>k</sub>', 'D')}${NB}=${NB}kλ</span>`, montre: 'brillantes' },
    { h: `<span class="nw">⟺ x<sub>k</sub>${NB}=${NB}${fr('kλD', 'a')}</span>`, montre: 'xk' },
    { h: `Interfrange${NB}: <span class="nw">i${NB}=${NB}x<sub>k+1</sub>${NB}−${NB}x<sub>k</sub></span>`, montre: 'i' },
    { h: `<span class="nw">=${NB}${fr('(k + 1)λD', 'a')}${NB}−${NB}${fr('kλD', 'a')}</span>`, montre: 'i' },
    { h: `<span class="nw">=${NB}${fr('λD', 'a')}</span>`, montre: 'i', calc: true },
    { h: `D'une frange brillante à la sombre voisine, δ augmente de 0,5λ${NB}: écart <b>i${NB}/${NB}2</b>`, montre: 'demi' }
  ];

  function lancer(zone) {
    DIM.bandeau('Maquette B · La règle des δ');
    const C = DIM.cadre(zone, {
      onglets: [
        { id: 'etiq', nom: 'Étiquettes', sections: ['etiq'] },
        { id: 'mes', nom: 'Mesure', sections: ['mes'] },
        { id: 'demo', nom: 'Démo', sections: ['demo'] },
        { id: 'regl', nom: 'Réglages', sections: ['regl'], sectionsOrdi: ['regl', 'defis'] },
        { id: 'defis', nom: 'Défis', tel: true, sections: ['defis'] }
      ],
      sections: [
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'etiq', html: `<p class="dim-p">Touche une étiquette puis la frange où elle va (ou fais-la glisser). Brillantes au-dessus, sombres en dessous.</p>
            <div class="dim-etiquettes" data-a="reserve"></div>
            <button type="button" class="btn-small" data-a="razEtiq" style="align-self:flex-start">Reprendre les étiquettes</button>` },
        { id: 'mes', html: `<p class="dim-p">Glisse les repères <b>A</b> et <b>B</b> (sous la règle en x) sur deux franges brillantes éloignées, puis compte les interfranges entre elles.</p>
            <div class="dim-fleches"><span class="dim-lab">Interfranges entre A et B${NB}:</span>
              <button type="button" class="dim-fleche" data-a="nMoins" aria-label="Une interfrange de moins">−</button><b data-a="nVal" style="min-width:24px;text-align:center">1</b>
              <button type="button" class="dim-fleche" data-a="nPlus" aria-label="Une interfrange de plus">+</button></div>
            <div data-a="mesure"></div>` },
        { id: 'demo', html: `<div class="dim-etapes" data-a="etapes"></div>
            <div class="dim-fleches"><button type="button" class="btn-secondary" data-a="demoPrec">← Précédente</button>
              <button type="button" class="btn-primary" data-a="demoSuiv">Ligne suivante →</button></div>` },
        { id: 'regl', html: [
            DIM.reglage({ id: 'lam', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: DEF.lam }),
            DIM.reglage({ id: 'a', nom: 'Distance a entre les trous', min: 0.40, max: 1.00, pas: 0.01, val: DEF.a }),
            DIM.reglage({ id: 'D', nom: 'Distance D trous – écran', min: 1.00, max: 2.00, pas: 0.05, val: DEF.D })].join('') +
            `<span class="dim-lab">Règle en δ</span>
            <div class="dim-seg" data-a="modeRegle"><button type="button" data-m="placer" aria-pressed="true">À compléter</button><button type="button" data-m="complete" aria-pressed="false">Complète</button></div>` }
      ]
    });
    const $ = C.$;

    /* ---------- état ---------- */
    let p, xM = 0.9e-3, xA = null, xB = null, n = 1, choisie = null, etape = 0, complete = false;
    const places = {};                     // r → true quand l'étiquette est posée sur la bonne frange
    const R = DIM.lierReglages(zone, {
      lam: { aff: v => v + NB + 'nm' }, a: { aff: v => fmt(v, 2) + NB + 'mm' }, D: { aff: v => fmt(v, 2) + NB + 'm' }
    }, v => { regler(v); dessiner(); });
    function regler(v) { p = { lam: v.lam * 1e-9, a: v.a * 1e-3, D: v.D, nm: v.lam, b: v.a * 1e-3 / 5 }; motif = null; }
    let motif = null;
    regler(R.lire());
    const iM = () => DIM.interfrange(p);
    const Xf = () => (C.fig.clientWidth < 520 ? 6e-3 : 10e-3);   // demi-largeur de la fenêtre en x

    /* ---------- réserve d'étiquettes (toucher puis frange, ou glisser) ---------- */
    function reserve() {
      $('reserve').innerHTML = ETIQ.map((e, j) => `<button type="button" class="dim-etiq${places[e.r] ? ' place' : ''}" data-e="${j}" aria-pressed="${choisie === j}"${places[e.r] ? ' disabled' : ''}>${e.txt}</button>`).join('');
      $('reserve').querySelectorAll('.dim-etiq').forEach(b => {
        const j = Number(b.dataset.e);
        b.addEventListener('pointerdown', ev => {
          if (b.disabled) return;
          ev.preventDefault();
          const x0 = ev.clientX, y0 = ev.clientY;
          let fant = null;
          const bouger = e2 => {
            if (!fant && Math.hypot(e2.clientX - x0, e2.clientY - y0) > 8) {
              fant = document.createElement('div'); fant.className = 'dim-fantome'; fant.textContent = ETIQ[j].txt; document.body.appendChild(fant);
            }
            if (fant) { fant.style.left = (e2.clientX - 30) + 'px'; fant.style.top = (e2.clientY - 40) + 'px'; }
          };
          const finir = e2 => {
            removeEventListener('pointermove', bouger); removeEventListener('pointerup', finir); removeEventListener('pointercancel', finir);
            if (fant) {
              fant.remove();
              const r = C.fig.getBoundingClientRect();
              if (e2.type === 'pointerup' && e2.clientX >= r.left && e2.clientX <= r.right && e2.clientY >= r.top && e2.clientY <= r.bottom) poser(j, e2.clientX - r.left);
            } else { choisie = choisie === j ? null : j; reserve(); C.message(choisie === null ? '' : `Touche maintenant la frange où va «${NB}${ETIQ[j].txt}${NB}».`); }
          };
          addEventListener('pointermove', bouger); addEventListener('pointerup', finir); addEventListener('pointercancel', finir);
        });
      });
    }
    // pose de l'étiquette j près de l'abscisse (px dans la figure) : frange la plus proche, avec diagnostic
    function poser(j, px) {
      const e = ETIQ[j], x = (px - geo.xc) / geo.sx, r = Math.round(DIM.delta(p, x) / p.lam * 2) / 2;
      choisie = null;
      if (Math.abs(r - e.r) < 1e-9) {
        places[e.r] = true;
        C.message(`Juste${NB}! Sur cette frange ${Number.isInteger(e.r) ? 'brillante' : 'sombre'}, δ${NB}=${NB}${DIM.rLambda(e.r)}${Number.isInteger(e.r) ? ` (k${NB}=${NB}${fmt(e.r, 0)})` : ''}.`, 'ok');
      } else {
        const entE = Number.isInteger(e.r), entR = Number.isInteger(r);
        let diag;
        if (entE && !entR) diag = `Cette frange est sombre${NB}: δ y vaut un nombre impair de demi-longueurs d'onde (${DIM.rLambda(r)}). «${NB}${e.txt}${NB}» va sur une frange brillante.`;
        else if (!entE && entR) diag = `Cette frange est brillante${NB}: δ y vaut un nombre entier de λ (${DIM.rLambda(r)}). «${NB}${e.txt}${NB}» va sur une frange sombre.`;
        else diag = `Ici δ${NB}=${NB}${DIM.rLambda(r)}. Compte à partir de la frange centrale (δ${NB}=${NB}0, en x${NB}=${NB}0)${NB}: δ augmente de λ d'une frange brillante à la suivante, vers les x positifs.`;
        C.message(`<b>Ce n'est pas ça.</b> ${diag}`, 'refus');
      }
      reserve(); dessiner(); verifier();
    }
    $('razEtiq').onclick = () => { Object.keys(places).forEach(k => delete places[k]); choisie = null; C.message(''); reserve(); dessiner(); };

    /* ---------- mesure de i ---------- */
    $('nMoins').onclick = () => { n = Math.max(1, n - 1); mesure(); };
    $('nPlus').onclick = () => { n = Math.min(12, n + 1); mesure(); };
    function mesure() {
      $('nVal').textContent = n;
      if (xA === null) { $('mesure').innerHTML = ''; return; }
      const AB = Math.abs(xB - xA);
      $('mesure').innerHTML = DIM.demo([`AB${NB}=${NB}${fmt(AB * 1e3, 2)}${NB}mm${NB}=${NB}${n}${NB}i`, `⟺ i${NB}=${NB}${fr('AB', n)}${NB}=${NB}<span class="c">${fmt(AB * 1e3 / n, 2)}${NB}mm</span>`]);
      verifier();
    }

    /* ---------- démonstration ---------- */
    function demo() {
      $('etapes').innerHTML = DEMO.slice(0, etape + 1).map((l, j) => `<div class="dim-etape vue${j === etape ? ' actuelle' : ''}${j < etape - 3 ? ' ancienne' : ''}">${l.h}${l.calc && j === etape ? `<small>Ici${NB}: ${fmt(p.nm, 0)}${NB}×${NB}10<sup>−9</sup>${NB}×${NB}${fmt(p.D, 2)}${NB}/${NB}(${fmt(p.a * 1e3, 2)}${NB}×${NB}10<sup>−3</sup>)${NB}=${NB}${fmt(iM() * 1e3, 2)}${NB}×${NB}10<sup>−3</sup>${NB}m</small>` : ''}</div>`).join('');
      $('demoPrec').disabled = etape === 0;
      $('demoSuiv').disabled = etape === DEMO.length - 1;
      const der = $('etapes').lastElementChild;
      if (der && der.scrollIntoView) der.scrollIntoView({ block: 'nearest' });
    }
    $('demoPrec').onclick = () => { etape = Math.max(0, etape - 1); demo(); dessiner(); };
    $('demoSuiv').onclick = () => { etape = Math.min(DEMO.length - 1, etape + 1); demo(); dessiner(); verifier(); };
    $('modeRegle').querySelectorAll('button').forEach(b => { b.onclick = () => {
      complete = b.dataset.m === 'complete';
      $('modeRegle').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
      dessiner();
    }; });

    /* ---------- dessin ---------- */
    let S, geo = { xc: 0, sx: 1 };
    function dessiner() {
      const fig = C.fig, W = fig.clientWidth, H = fig.clientHeight;
      if (!W || !H) return;
      const X = Xf();
      fig.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Franges d\'interférences avec une règle en δ au-dessus et une règle en x en dessous' }, fig);
      const x0 = 16, x1 = W - 16, xc = (x0 + x1) / 2, sx = (x1 - x0) / (2 * X), X2px = x => xc + x * sx;
      const montre = C.courant() === 'demo' ? DEMO[etape].montre : null;
      // rangées : étiquettes brillantes, règle δ, franges, étiquettes sombres, règle x, repères A B
      const hE = 34, yT = 8, yEtB = yT + 16, yR = yEtB + hE + 8, hF = Math.max(60, Math.min(230, H - 230)), yF0 = yR + 6, yF1 = yF0 + hF;
      const yEtS = yF1 + 12, yX = yEtS + hE + 14, yAB = yX + 34;
      geo = { xc, sx, X, yF0, yF1, yAB, x0, x1 };
      const defs = svg('defs', null, S);
      const coul = `rgb(${DIM.rgbLambda(p.nm).join(',')})`;
      svg('text', { x: x0, y: yT + 4, 'font-size': 10, fill: 'var(--ink-3)', text: 'Écran vu de face (trous d\'Young)' }, S);

      // franges (image calculée une fois par réglage)
      if (!motif) motif = image(p, Math.round(x1 - x0), X);
      svg('image', { href: motif, x: x0, y: yF0, width: x1 - x0, height: hF, preserveAspectRatio: 'none' }, S);
      // éclairage des franges brillantes quand la démonstration en parle
      const kmax = Math.floor(X / iM());
      if (montre === 'brillantes') for (let k = -kmax; k <= kmax; k++) svg('rect', { x: X2px(k * iM()) - 3, y: yF0 - 4, width: 6, height: hF + 8, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2, rx: 3 }, S);

      // règle en δ, au-dessus des franges : une graduation par demi-longueur d'onde
      svg('line', { x1: x0, y1: yR, x2: x1, y2: yR, stroke: 'var(--ink)', 'stroke-width': 1.3 }, S);
      svg('text', { x: x1, y: yR - 4, 'font-size': 11, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'δ' }, S);
      const rmax = Math.floor(2 * X / iM()) / 2;
      for (let r = -rmax; r <= rmax + 1e-9; r += 0.5) {
        const xx = X2px(r * iM()), ent = Math.abs(r - Math.round(r)) < 1e-9;
        svg('line', { x1: xx, y1: yR - (ent ? 8 : 4), x2: xx, y2: yR + 2, stroke: 'var(--ink)', 'stroke-width': ent ? 1.6 : 1 }, S);
        if (!ent) svg('line', { x1: xx, y1: yF1 - 2, x2: xx, y2: yF1 + 6, stroke: 'var(--ink)', 'stroke-width': 1 }, S);
        const rr = Math.round(r * 2) / 2, posee = complete || places[rr] || ((rr === 0) && false);
        if (posee) etiquette(xx, ent ? yEtB : yEtS, `δ${NB}=${NB}${DIM.rLambda(rr)}`, ent && montre === 'brillantes');
        if (posee && ent && (complete || places[rr])) svg('text', { x: xx, y: yEtB - 3, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: `k${NB}=${NB}${fmt(rr, 0)}` }, S);
      }

      // règle en x (mm) sous les étiquettes sombres
      svg('line', { x1: x0, y1: yX, x2: x1, y2: yX, stroke: 'var(--ink)', 'stroke-width': 1.3 }, S);
      const pasmm = X > 7e-3 ? 1 : 1;
      for (let mm = -Math.floor(X * 1e3); mm <= X * 1e3; mm += pasmm) {
        const xx = X2px(mm * 1e-3);
        svg('line', { x1: xx, y1: yX, x2: xx, y2: yX + (mm % 2 === 0 ? 7 : 4), stroke: 'var(--ink)', 'stroke-width': 1 }, S);
        if (mm % 2 === 0) svg('text', { x: xx, y: yX + 18, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: fmt(mm, 0) }, S);
      }
      svg('text', { x: x1, y: yX - 4, 'font-size': 10, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'x (mm)' }, S);

      // démonstration : x_k sous les franges, i et i / 2
      if (montre === 'xk' || montre === 'i' || montre === 'demi') {
        for (let k = -kmax; k <= kmax; k++) {
          const xx = X2px(k * iM());
          svg('line', { x1: xx, y1: yF1, x2: xx, y2: yX, stroke: 'var(--accent)', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S);
          if (montre === 'xk' && Math.abs(k) <= 3) svg('text', { x: xx + 2, y: yX - 4, 'font-size': 11, 'font-weight': 800, fill: 'var(--accent-ink)', text: `x${k < 0 ? '₋' + '₀₁₂₃'[-k] : '₀₁₂₃'[k]}` }, S);
        }
      }
      if (montre === 'i' && iM() < X) fleche(X2px(iM()), X2px(2 * iM()), yX - 10, `i${NB}=${NB}${fmt(iM() * 1e3, 2)}${NB}mm`);
      if (montre === 'demi' && iM() < 2 * X) fleche(X2px(iM()), X2px(1.5 * iM()), yX - 10, `i${NB}/${NB}2`);

      // curseur M : x et δ lus en même temps
      const xm = X2px(xM);
      svg('line', { x1: xm, y1: yR - 10, x2: xm, y2: yX + 2, stroke: 'var(--accent)', 'stroke-width': montre === 'M' ? 3 : 1.6 }, S);
      svg('circle', { cx: xm, cy: (yF0 + yF1) / 2, r: 8, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2 }, S);
      svg('text', { x: xm + 10, y: (yF0 + yF1) / 2 - 8, 'font-size': 13, 'font-weight': 800, fill: 'var(--sheet)', text: 'M', 'paint-order': 'stroke', stroke: 'var(--accent-ink)', 'stroke-width': 3 }, S);
      // repères A et B (glisser ; aimantés sur les franges brillantes)
      if (xA === null) { xA = -iM(); xB = iM(); }
      [['A', () => xA, v => { xA = v; }], ['B', () => xB, v => { xB = v; }]].forEach(([nom, lire, ecrire]) => {
        const xx = X2px(lire());
        svg('line', { x1: xx, y1: yF0, x2: xx, y2: yAB - 10, stroke: 'var(--ink)', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }, S);
        svg('circle', { cx: xx, cy: yAB, r: 11, fill: 'var(--ink)' }, S);
        svg('text', { x: xx, y: yAB + 4, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: nom }, S);
      });
      if (yAB + 14 < H) fleche(X2px(Math.min(xA, xB)), X2px(Math.max(xA, xB)), yAB + 20 < H ? yAB + 18 : yAB, 'AB');

      afficherValeurs();
    }
    // étiquette posée (pilule) au-dessus ou au-dessous d'une graduation
    function etiquette(x, y, txt, eclaire) {
      const l = 8 + txt.length * 6.3;
      svg('rect', { x: x - l / 2, y: y, width: l, height: 20, rx: 10, fill: eclaire ? 'var(--cle-bg)' : 'var(--sheet)', stroke: 'var(--accent)', 'stroke-width': eclaire ? 2 : 1.2 }, S);
      svg('text', { x, y: y + 14, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: txt }, S);
    }
    // double flèche horizontale cotée (pointes alignées sur le trait)
    function fleche(xa, xb, y, txt) {
      if (Math.abs(xb - xa) < 4) return;
      svg('line', { x1: xa, y1: y, x2: xb, y2: y, stroke: 'var(--accent-ink)', 'stroke-width': 1.5 }, S);
      [[xa, 1], [xb, -1]].forEach(([x, s]) => svg('path', { d: `M${x},${y} l${7 * s},-4 l0,8 z`, fill: 'var(--accent-ink)' }, S));
      svg('text', { x: (xa + xb) / 2, y: y - 4, 'font-size': 11, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: txt, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, S);
    }
    function image(pp, larg, X) {
      const cv = document.createElement('canvas'); cv.width = larg; cv.height = 1;
      const ctx = cv.getContext('2d'), img = ctx.createImageData(larg, 1), rgb = DIM.rgbLambda(pp.nm);
      for (let i = 0; i < larg; i++) {
        const I = Math.pow(DIM.intensite(pp, -X + (i + 0.5) / larg * 2 * X), 0.8);
        img.data.set([rgb[0] * I, rgb[1] * I, rgb[2] * I, 255], 4 * i);
      }
      ctx.putImageData(img, 0, 0);
      return cv.toDataURL();
    }

    function afficherValeurs() {
      const e = DIM.etat(p, xM, 0.03), d = DIM.delta(p, xM);
      C.bande.innerHTML = `<span>M${NB}: x${NB}=${NB}<b>${fmt(xM * 1e3, 2)}${NB}mm</b></span>
        <span>δ${NB}=${NB}<b>${fmt(d * 1e9, 0)}${NB}nm</b>${NB}=${NB}<b>${fmt(e.r, 2)}λ</b></span>
        <span class="dim-etat">${e.texte}</span>`;
    }

    // figure : poser l'étiquette choisie, glisser A, B ou M
    DIM.zone(C.fig, pt => {
      if (!geo.yAB) return null;
      const versX = q => Math.max(-geo.X, Math.min(geo.X, (q.x - geo.xc) / geo.sx));
      if (choisie !== null) return { fin: (q, type) => { if (type === 'pointerup') poser(choisie, q.x); } };
      const pres = v => Math.abs(pt.x - (geo.xc + v * geo.sx)) < 24 && Math.abs(pt.y - geo.yAB) < 24;
      const repere = pres(xB) ? 'B' : pres(xA) ? 'A' : null;
      if (repere) return {
        move: q => { if (repere === 'A') xA = versX(q); else xB = versX(q); dessiner(); },
        fin: () => {   // aimanté sur la frange brillante la plus proche (à moins de 10 px)
          const v = repere === 'A' ? xA : xB, k = Math.round(v / iM()), w = Math.abs(v - k * iM()) * geo.sx < 10 ? k * iM() : v;
          if (repere === 'A') xA = w; else xB = w;
          dessiner(); mesure();
        } };
      if (pt.y >= geo.yF0 - 10 && pt.y <= geo.yF1 + 10) return { move: q => { xM = versX(q); dessiner(); } };
      return null;
    });

    /* ---------- défis ---------- */
    const defis = DIM.defis($('zoneDefis'), [
      { t: 'Place les sept étiquettes du cours sur les franges.', ok: () => ETIQ.every(e => places[e.r]) },
      { t: `Mesure i en plaçant A et B sur des franges brillantes séparées d'au moins 3 interfranges.`,
        ok: () => xA !== null && n >= 3 && Math.abs(Math.abs(xB - xA) - n * iM()) < 0.02 * n * iM() && Math.abs(xA / iM() - Math.round(xA / iM())) < 0.02,
      },
      { t: 'Déroule la démonstration jusqu\'à i = λD / a.', ok: () => etape >= 6 },
      { t: `Double a (1,00${NB}mm)${NB}: que deviennent la règle en δ et l'interfrange${NB}?`, ok: () => Math.abs(p.a - 1e-3) < 1e-9 && ETIQ.every(e => places[e.r]),
        preparer: () => { R.mettre('a', 1); regler(R.lire()); dessiner(); verifier(); } }
    ], { bilan: `Tous les défis sont réussis${NB}: i${NB}=${NB}λD${NB}/${NB}a.` });
    function verifier() { defis.verifier({}); }

    addEventListener('resize', () => { motif = null; dessiner(); });
    reserve(); demo(); mesure();
    C.message('');
    const ong = C.onglet;
    C.onglet = id => { ong(id); dessiner(); };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    R.lire();
    dessiner();
    addEventListener('input', verifier);
  }

  window.MAQ_B = { lancer };
})();
