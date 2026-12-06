/* ============================================================
   Maquette A « Deux vues liées » (établir i = λD/a)
   Un seul axe x horizontal, commun à trois vues empilées :
     1. vue de côté (le laser en haut, la lumière descend) : trous S1 et S2 distants de a,
        écran à la distance D, point M d'abscisse x, chemins S1M et S2M, δ en couleur ;
     2. l'écran vu de face (franges), qui se dévoile au passage de M ;
     3. le graphe δ = f(x) : droite de pente a / D, lignes horizontales aux multiples de λ.
   M se glisse sur l'écran, sur la figure ou sur le graphe, ou avec les flèches.
   Utilise DIM (maq-commun.js).
   ============================================================ */
(function () {
  'use strict';
  const { NB, fmt, fr, svg } = DIM;
  const X = 10e-3;          // demi-largeur de la fenêtre en x : ±10 mm
  const DMAX = 4e-6;        // demi-hauteur du graphe en δ : ±4 µm
  const DEF = { lam: 650, a: 0.50, D: 2.00 };   // λ (nm), a (mm), D (m) au départ

  function lancer(zone) {
    DIM.bandeau('Maquette A · Deux vues liées');
    const reg = [
      DIM.reglage({ id: 'lam', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: DEF.lam }),
      DIM.reglage({ id: 'a', nom: 'Distance a entre les trous', min: 0.20, max: 1.00, pas: 0.01, val: DEF.a }),
      DIM.reglage({ id: 'D', nom: 'Distance D trous – écran', min: 1.00, max: 3.00, pas: 0.05, val: DEF.D })
    ].join('');
    const C = DIM.cadre(zone, {
      onglets: [
        { id: 'regl', nom: 'Réglages', sections: ['reglages'], sectionsOrdi: ['deplacer', 'reglages', 'options'] },
        { id: 'm', nom: 'Point M', tel: true, sections: ['deplacer', 'options'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'deplacer', html: `<span class="dim-lab">Déplacer M sur l'écran</span>
            <div class="dim-fleches"><button type="button" class="dim-fleche" data-a="gauche" aria-label="Déplacer M vers la gauche">◀</button>
            <button type="button" class="dim-fleche" data-a="droite" aria-label="Déplacer M vers la droite">▶</button>
            <button type="button" class="btn-small" data-a="zero">M en O</button></div>` },
        { id: 'reglages', html: reg },
        { id: 'options', html: `<span class="dim-lab">Affichage</span>
            <label class="dim-case"><input type="checkbox" data-a="optDevoile" checked> L'écran se dévoile au passage de M</label>
            <label class="dim-case"><input type="checkbox" data-a="optDemi" checked> Lignes (k${NB}+${NB}½)λ sur le graphe</label>
            <label class="dim-case"><input type="checkbox" data-a="optI" checked> Valeur de i sur le graphe</label>
            <label class="dim-case"><input type="checkbox" data-a="optAimant" checked> M s'aimante sur les franges</label>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: `<div class="dim-bilan">
            <p class="dim-p">Sur le graphe, la droite δ${NB}=${NB}${fr('a', 'D')}${NB}x monte de <b>λ</b> quand x augmente de <b>i</b> (d'une frange brillante à la suivante)${NB}:</p>
            ${DIM.demo(['λ = ' + fr('a', 'D') + ' × i', '⟺ i = ' + fr('λ D', 'a')])}
            <p class="dim-p">Ou bien, avec la k-ième frange brillante${NB}:</p>
            ${DIM.demo(['δ = kλ  et  δ = ' + fr('a x<sub>k</sub>', 'D'), '> donc', fr('a x<sub>k</sub>', 'D') + ' = kλ', '⟺ x<sub>k</sub> = ' + fr('kλD', 'a'),
              'i = x<sub>k+1</sub> − x<sub>k</sub>', '= ' + fr('(k + 1)λD', 'a') + ' − ' + fr('kλD', 'a'), '= ' + fr('λD', 'a')])}
          </div>` }
      ]
    });
    const $ = C.$;

    /* ---------- état ---------- */
    let p, xM = 0, vu = { min: 0, max: 0 }, motif = null;
    const R = DIM.lierReglages(zone, {
      lam: { aff: v => v + NB + 'nm' }, a: { aff: v => fmt(v, 2) + NB + 'mm' }, D: { aff: v => fmt(v, 2) + NB + 'm' }
    }, v => { regler(v); vu = { min: xM, max: xM }; dessiner(); });
    function regler(v) {
      p = { lam: v.lam * 1e-9, a: v.a * 1e-3, D: v.D, nm: v.lam, b: v.a * 1e-3 / 5 };
      motif = null;
    }
    regler(R.lire());

    // M se déplace : la partie vue de l'écran s'agrandit
    function placerM(x, aimanter) {
      xM = Math.max(-X, Math.min(X, x));
      if (aimanter && $('optAimant').checked) {
        const r = DIM.delta(p, xM) / p.lam, r2 = Math.round(r * 2) / 2;
        if (Math.abs(r - r2) < 0.08) xM = r2 * p.lam * p.D / p.a;
      }
      vu.min = Math.min(vu.min, xM); vu.max = Math.max(vu.max, xM);
      dessiner();
    }

    /* ---------- dessin ---------- */
    let S, geo = null;
    function dessiner() {
      const fig = C.fig, W = fig.clientWidth, H = fig.clientHeight;
      if (!W || !H) return;
      fig.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Vue de côté du dispositif, écran vu de face et graphe de δ en fonction de x' }, fig);
      const x0 = 44, x1 = W - 40, xc = (x0 + x1) / 2, sx = (x1 - x0) / (2 * X);
      const hS = Math.round(H * 0.34), hF = Math.max(30, Math.round(H * 0.11));
      const yE = hS, yS0 = hS + 16, yS1 = yS0 + hF, yG0 = yS1 + 22, yG1 = H - 18, yGm = (yG0 + yG1) / 2, sd = (yG1 - yG0) / 2 / DMAX;
      const X2px = x => xc + x * sx, D2py = d => yGm - d * sd;
      geo = { x0, x1, xc, sx, yE, yS0, yS1, yG0, yG1, xMp: X2px(xM) };
      const defs = svg('defs', null, S);
      const clip = svg('clipPath', { id: 'dimA-clip' }, defs);
      svg('rect', { x: x0, y: yG0, width: x1 - x0, height: yG1 - yG0 }, clip);
      const coul = `rgb(${DIM.rgbLambda(p.nm).join(',')})`;
      const xMp = X2px(xM);

      /* 1. vue de côté (schéma : a et λ très agrandis) */
      const Ds = (hS - 44) * p.D / 3, yF = yE - Ds, as = Math.min((x1 - x0) / 5, 30 + 90 * (p.a * 1e3 - 0.2) / 0.8);
      const S1 = { x: xc + as / 2, y: yF }, S2 = { x: xc - as / 2, y: yF }, M = { x: xMp, y: yE };
      svg('rect', { x: xc - 24, y: yF - 26, width: 48, height: 15, rx: 4, fill: 'var(--ink)' }, S);
      svg('text', { x: xc, y: yF - 30, 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: 'laser' }, S);
      svg('line', { x1: xc, y1: yF - 11, x2: xc, y2: yF, stroke: coul, 'stroke-width': 3 }, S);
      // plaque percée de deux trous
      svg('line', { x1: x0, y1: yF, x2: S2.x - 3, y2: yF, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('line', { x1: S2.x + 3, y1: yF, x2: S1.x - 3, y2: yF, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('line', { x1: S1.x + 3, y1: yF, x2: x1, y2: yF, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('text', { x: S1.x + 4, y: yF - 5, 'font-size': 12, 'font-weight': 800, fill: 'var(--ink)', text: 'S₁' }, S);
      svg('text', { x: S2.x - 20, y: yF - 5, 'font-size': 12, 'font-weight': 800, fill: 'var(--ink)', text: 'S₂' }, S);
      // cote a
      svg('line', { x1: S2.x, y1: yF + 8, x2: S1.x, y2: yF + 8, stroke: 'var(--ink-2)', 'stroke-width': 1 }, S);
      svg('text', { x: xc, y: yF + 20, 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: 'a' }, S);
      // cote D
      svg('line', { x1: x0 + 10, y1: yF, x2: x0 + 10, y2: yE, stroke: 'var(--ink-2)', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S);
      svg('text', { x: x0 + 14, y: (yF + yE) / 2 + 4, 'font-size': 11, fill: 'var(--ink-2)', text: 'D' }, S);
      // écran (vu par la tranche)
      svg('line', { x1: x0, y1: yE, x2: x1, y2: yE, stroke: 'var(--ink)', 'stroke-width': 4 }, S);
      svg('text', { x: x1 + 4, y: yE + 4, 'font-size': 11, fill: 'var(--ink-2)', text: 'écran' }, S);
      svg('line', { x1: xc, y1: yE - 5, x2: xc, y2: yE + 5, stroke: 'var(--ink)', 'stroke-width': 1.5 }, S);
      svg('text', { x: xc - 4, y: yE + 13, 'font-size': 11, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'O' }, S);
      // chemins S1M, S2M et δ (pied H de la perpendiculaire menée de S1 sur S2M)
      svg('line', { x1: S1.x, y1: S1.y, x2: M.x, y2: M.y, stroke: 'var(--ink-2)', 'stroke-width': 1.6 }, S);
      svg('line', { x1: S2.x, y1: S2.y, x2: M.x, y2: M.y, stroke: 'var(--accent)', 'stroke-width': 1.6 }, S);
      // H sur S2M tel que MH = MS1 (arc de centre M) : S2H = S2M − S1M = δ
      const L1 = Math.hypot(M.x - S1.x, M.y - S1.y), L2 = Math.hypot(M.x - S2.x, M.y - S2.y);
      const Sc = L1 <= L2 ? S1 : S2, Sl = L1 <= L2 ? S2 : S1, Rc = Math.min(L1, L2), Rl = Math.max(L1, L2);
      const Hh = { x: M.x + (Sl.x - M.x) / Rl * Rc, y: M.y + (Sl.y - M.y) / Rl * Rc };
      const an1 = Math.atan2(Sc.y - M.y, Sc.x - M.x), an2 = Math.atan2(Hh.y - M.y, Hh.x - M.x);
      let da = an2 - an1; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      const arc = []; for (let j = 0; j <= 12; j++) { const an = an1 + da * j / 12; arc.push(`${(M.x + Rc * Math.cos(an)).toFixed(1)},${(M.y + Rc * Math.sin(an)).toFixed(1)}`); }
      svg('polyline', { points: arc.join(' '), fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '3 2' }, S);
      // δ > 0 : la portion en plus est sur S2M ; δ < 0 : elle est sur S1M (|δ|)
      if (Math.abs(L2 - L1) > 0.5) {
        const long = L2 > L1 ? S2 : S1, Lc = Math.min(L1, L2), Ll = Math.max(L1, L2);
        const P = { x: M.x + (long.x - M.x) / Ll * Lc, y: M.y + (long.y - M.y) / Ll * Lc };
        svg('line', { x1: long.x, y1: long.y, x2: P.x, y2: P.y, stroke: 'var(--accent)', 'stroke-width': 5, 'stroke-linecap': 'round' }, S);
        svg('text', { x: (long.x + P.x) / 2 + (L2 > L1 ? -16 : 8), y: (long.y + P.y) / 2 + 12, 'font-size': 12, 'font-weight': 800, fill: 'var(--accent-ink)', text: L2 > L1 ? 'δ' : '|δ|' }, S);
      }
      // x : de O à M, sous l'écran
      if (Math.abs(xMp - xc) > 8) {
        svg('line', { x1: xc, y1: yE + 7, x2: xMp, y2: yE + 7, stroke: 'var(--accent-ink)', 'stroke-width': 1 }, S);
        svg('text', { x: (xc + xMp) / 2, y: yE + 13, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: 'x' }, S);
      }
      svg('text', { x: x0, y: 12, 'font-size': 10, fill: 'var(--ink-3)', text: 'Vue de côté (schéma : a très agrandi)' }, S);

      /* 2. écran vu de face */
      if (!motif) motif = calculerMotif(p, Math.round(x1 - x0));
      const devoile = $('optDevoile').checked;
      const a0 = devoile ? X2px(vu.min) : x0, a1 = devoile ? X2px(vu.max) : x1;
      svg('rect', { x: x0, y: yS0, width: x1 - x0, height: hF, fill: 'var(--paper-2)' }, S);
      const cf = svg('clipPath', { id: 'dimA-vu' }, defs);
      svg('rect', { x: a0 - 1, y: yS0, width: Math.max(2, a1 - a0 + 2), height: hF }, cf);
      svg('image', { href: motif, x: x0, y: yS0, width: x1 - x0, height: hF, preserveAspectRatio: 'none', 'clip-path': 'url(#dimA-vu)' }, S);
      if (devoile && vu.max - vu.min < 0.15e-3) svg('text', { x: x0 + 8, y: yS0 + hF / 2 + 4, 'font-size': 11, fill: 'var(--ink-2)', text: 'Déplace M' + NB + ': l\'écran se dévoile' }, S);
      svg('text', { x: x0, y: yS0 - 4, 'font-size': 10, fill: 'var(--ink-3)', text: 'Écran vu de face' }, S);

      /* 3. graphe δ = f(x) */
      const g = svg('g', null, S);
      // graduations en x (mm) sous le graphe et en δ (µm) à gauche
      for (let mm = -10; mm <= 10; mm += 2) {
        const xx = X2px(mm * 1e-3);
        svg('line', { x1: xx, y1: yG0, x2: xx, y2: yG1, stroke: 'var(--paper-3)', 'stroke-width': 1 }, g);
        svg('text', { x: xx, y: yG1 + 13, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: fmt(mm, 0) }, g);
      }
      svg('text', { x: x1 + 4, y: yGm + 4, 'font-size': 10, fill: 'var(--ink-2)', text: 'x (mm)' }, g);
      for (let um = -4; um <= 4; um++) {
        const yy = D2py(um * 1e-6);
        svg('text', { x: x0 - 4, y: yy + 3, 'font-size': 10, 'text-anchor': 'end', fill: 'var(--ink-2)', text: fmt(um, 0) }, g);
      }
      svg('text', { x: x0 - 4, y: yG0 - 6, 'font-size': 10, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'δ (µm)' }, g);
      // lignes kλ (et (k + ½)λ)
      const kmax = Math.floor(DMAX / p.lam), pas = p.lam * sd, saut = pas < 13 ? Math.ceil(13 / pas) : 1;
      for (let k = -kmax - 1; k <= kmax + 1; k++) {
        const yy = D2py(k * p.lam);
        if (yy >= yG0 && yy <= yG1) {
          svg('line', { x1: x0, y1: yy, x2: x1, y2: yy, stroke: 'var(--ink-3)', 'stroke-width': k === 0 ? 0 : 1, 'stroke-dasharray': '5 4' }, g);
          if (k !== 0 && k % saut === 0) svg('text', { x: x1 + 4, y: yy + 4, 'font-size': 11, 'font-weight': 700, fill: 'var(--ink)', text: DIM.rLambda(k) }, g);
        }
        const yh = D2py((k + 0.5) * p.lam);
        if ($('optDemi').checked && yh >= yG0 && yh <= yG1 && pas >= 8) svg('line', { x1: x0, y1: yh, x2: x1, y2: yh, stroke: 'var(--paper-3)', 'stroke-width': 1, 'stroke-dasharray': '1 3' }, g);
      }
      // axes
      svg('line', { x1: x0, y1: yGm, x2: x1, y2: yGm, stroke: 'var(--ink)', 'stroke-width': 1.3 }, g);
      svg('line', { x1: xc, y1: yG1, x2: xc, y2: yG0, stroke: 'var(--ink)', 'stroke-width': 1.3 }, g);
      // droite δ = (a / D) x
      const pente = p.a / p.D;
      svg('line', { x1: x0, y1: D2py(-X * pente), x2: x1, y2: D2py(X * pente), stroke: 'var(--accent)', 'stroke-width': 2.5, 'clip-path': 'url(#dimA-clip)' }, g);
      // croisements avec les lignes kλ : une frange brillante sur l'écran (pointillés jusqu'à l'écran quand elle est dévoilée)
      const iM = DIM.interfrange(p);
      for (let k = -60; k <= 60; k++) {
        const xk = k * iM;
        if (Math.abs(xk) > X || Math.abs(k * p.lam) > DMAX) continue;
        const xx = X2px(xk), yy = D2py(k * p.lam);
        const allume = !devoile || (xk >= vu.min - 1e-9 && xk <= vu.max + 1e-9);
        if (allume) svg('line', { x1: xx, y1: yS1, x2: xx, y2: yy, stroke: 'var(--accent)', 'stroke-width': 1, 'stroke-dasharray': '2 3', opacity: 0.6 }, g);
        svg('circle', { cx: xx, cy: yy, r: 3.2, fill: allume ? 'var(--accent)' : 'var(--sheet)', stroke: 'var(--accent)', 'stroke-width': 1.3 }, g);
      }
      // triangle de pente : i horizontalement, λ verticalement, autour de M
      const rM = DIM.delta(p, xM) / p.lam;
      let kT = Math.floor(rM);
      if ((kT + 1) * iM > X || (kT + 1) * p.lam > DMAX) kT -= 1;
      if (kT * iM < -X || kT * p.lam < -DMAX) kT += 1;
      if ((kT + 1) * iM <= X && kT * iM >= -X) {
        const xa = X2px(kT * iM), xb = X2px((kT + 1) * iM), ya = D2py(kT * p.lam), yb = D2py((kT + 1) * p.lam);
        svg('path', { d: `M${xa},${ya} H${xb} V${yb}`, fill: 'none', stroke: 'var(--accent-ink)', 'stroke-width': 1.8 }, g);
        const txtI = $('optI').checked ? `i${NB}=${NB}${fmt(iM * 1e3, 2)}${NB}mm` : `i${NB}=${NB}?`;
        svg('text', { x: (xa + xb) / 2, y: ya + 14, 'font-size': 11, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: txtI, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, g);
        svg('text', { x: xb + 4, y: (ya + yb) / 2 + 4, 'font-size': 11, 'font-weight': 800, fill: 'var(--accent-ink)', text: 'λ', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, g);
      }
      svg('text', { x: x0 + 4, y: yG0 + 12, 'font-size': 11, fill: 'var(--accent-ink)', 'font-weight': 700, text: `δ${NB}=${NB}(a${NB}/${NB}D)${NB}×${NB}x`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, g);

      // M : guide vertical à travers l'écran et le graphe, point sur la droite
      const dM = DIM.delta(p, xM), yM = D2py(dM);
      svg('line', { x1: xMp, y1: yE, x2: xMp, y2: Math.max(yG0, Math.min(yG1, yM)), stroke: 'var(--accent)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, S);
      if (yM >= yG0 && yM <= yG1) {
        svg('line', { x1: xc, y1: yM, x2: xMp, y2: yM, stroke: 'var(--accent)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, S);
        svg('circle', { cx: xMp, cy: yM, r: 6, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2 }, S);
      }
      svg('circle', { cx: xMp, cy: yE, r: 7, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2 }, S);
      svg('text', { x: xMp + 9, y: yE - 6, 'font-size': 13, 'font-weight': 800, fill: 'var(--accent-ink)', text: 'M' }, S);

      afficherValeurs();
    }

    // motif d'interférences de l'écran, calculé une fois par réglage (image)
    function calculerMotif(pp, larg) {
      const cv = document.createElement('canvas');
      cv.width = larg; cv.height = 1;
      const ctx = cv.getContext('2d'), img = ctx.createImageData(larg, 1), rgb = DIM.rgbLambda(pp.nm);
      for (let i = 0; i < larg; i++) {
        const x = -X + (i + 0.5) / larg * 2 * X, I = Math.pow(DIM.intensite(pp, x), 0.8);
        img.data[4 * i] = rgb[0] * I; img.data[4 * i + 1] = rgb[1] * I; img.data[4 * i + 2] = rgb[2] * I; img.data[4 * i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      return cv.toDataURL();
    }

    function afficherValeurs() {
      const e = DIM.etat(p, xM, 0.02), d = DIM.delta(p, xM);
      C.bande.innerHTML = `<span>x${NB}=${NB}<b>${fmt(xM * 1e3, 2)}${NB}mm</b></span>
        <span>δ${NB}=${NB}a${NB}x${NB}/${NB}D${NB}=${NB}<b>${fmt(d * 1e9, 0)}${NB}nm</b></span>
        <span>δ${NB}/${NB}λ${NB}=${NB}<b>${fmt(e.r, 2)}</b></span>
        <span class="dim-etat">${e.texte}</span>`;
      if (defis) defis.verifier({ p, xM, e });
    }

    // glisser M : sur l'écran (vue de côté), sur les franges ou sur le graphe
    DIM.zone(C.fig, pt => {
      if (!geo) return null;
      const surM = Math.abs(pt.x - geo.xMp) < 26 && Math.abs(pt.y - geo.yE) < 26;
      const surBande = pt.y >= geo.yS0 && pt.y <= geo.yG1 && pt.x >= geo.x0 - 10 && pt.x <= geo.x1 + 10;
      if (!surM && !surBande) return null;
      return { move: q => placerM((q.x - geo.xc) / geo.sx, false), fin: () => placerM(xM, true) };
    });

    /* ---------- commandes ---------- */
    DIM.repeter($('gauche'), () => placerM(xM - 0.05e-3, false));
    DIM.repeter($('droite'), () => placerM(xM + 0.05e-3, false));
    $('zero').onclick = () => placerM(0, false);
    ['optDevoile', 'optDemi', 'optI', 'optAimant'].forEach(id => $(id).addEventListener('change', dessiner));

    /* ---------- défis ---------- */
    const proche = (v, c, t) => Math.abs(v - c) <= t;
    const defis = DIM.defis($('zoneDefis'), [
      { t: `Place M sur la frange brillante k${NB}=${NB}2. Que vaut δ${NB}?`,
        ok: s => s.e.nature === 'constructive' && s.e.k === 2,
        preparer: () => { C.onglet('m'); placerM(0.4 * DIM.interfrange(p), false); } },
      { t: `Place M sur la frange sombre où δ${NB}=${NB}1,5λ. À quelle distance de la frange k${NB}=${NB}1 est-elle${NB}?`,
        ok: s => s.e.nature === 'destructive' && s.e.k === 1 },
      { t: `Garde λ${NB}=${NB}650${NB}nm et D${NB}=${NB}2,00${NB}m. Rends l'interfrange deux fois plus petit que pour a${NB}=${NB}0,50${NB}mm. Regarde la pente de la droite.`,
        ok: s => s.p.nm === 650 && proche(s.p.D, 2, 1e-6) && proche(DIM.interfrange(s.p), 1.3e-3, 0.03e-3),
        preparer: () => { R.mettre('lam', 650); R.mettre('D', 2); regler(R.lire()); vu = { min: xM, max: xM }; dessiner(); } },
      { t: `Prends un laser vert (λ entre 520 et 540${NB}nm) et place M sur la frange brillante k${NB}=${NB}3. Les lignes kλ se sont-elles rapprochées${NB}?`,
        ok: s => s.p.nm >= 520 && s.p.nm <= 540 && s.e.nature === 'constructive' && s.e.k === 3 }
    ], { bilan: 'Tous les défis sont réussis. Ouvre le Bilan.' });

    addEventListener('resize', () => { motif = null; dessiner(); });
    dessiner();
  }

  window.MAQ_A = { lancer };
})();
