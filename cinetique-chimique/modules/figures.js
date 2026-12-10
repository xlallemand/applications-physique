/* ============================================================
   Figures de l'application « Cinétique chimique » (cours, séries, fiches, exercices).
   Graphiques SVG propres à l'application (le graphique quadrillé de circuit-rc/modules/figures.js),
   dessinés à la largeur disponible : CCH.fig(W => CCH.graphe(W, def)).

   CCH.graphe(W, def) → code SVG d'un graphique quadrillé
     def = { x: [min, max, pas, nom], y: [min, max, pas, nom], sous: [nx, ny] (petits carreaux par graduation),
             courbes: [{ f(x), coul, ep, tirets, de, a, pts: [[x, y]], marque: '+'|'o', relier (points reliés) }],
             traits: [{ x1, y1, x2, y2, coul, tirets, ep }], textes: [{ x, y, t, coul, a, dx, dy, taille }],
             points: [{ x, y, coul }] (gros points), largeur (largeur maximale, px), ratio (hauteur / largeur),
             aria, fmtX(v), fmtY(v) }
   CCH.lisse(pts)         fonction qui passe par des points de mesure (interpolation monotone de Fritsch-Carlson)
   CCH.deriveeLisse(pts)  sa dérivée (pente de la tangente en un point)
   CCH.courbeCours(o)     allures du cours (unités réduites, graduations en lettres) :
     o = { type: 'x' | 'R' | 'P', asymptote, demi (repère t½), tangente: t (tangente en t), noms, aria }
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH;
  const { fmt, COUL, POLICE, ENCRE, ENCRE2, f1 } = CCH;

  /* ============================================================
     GRAPHIQUES QUADRILLÉS
     ============================================================ */
  const t = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${s}</text>`; };
  // nom d'axe avec indice : '[N_2O_5] (mmol/L)' → indices en tspan
  const nomAxe = s => String(s).replace(/_(\w)/g, '<tspan font-size="9" dy="3">$1</tspan><tspan dy="-3">\u200b</tspan>')
    .replace(/\^(\d?[+−])/g, '<tspan font-size="9" dy="-5">$1</tspan><tspan dy="5">\u200b</tspan>');
  function graphe(W, d) {
    const L = Math.min(W, d.largeur || 520), H = Math.round(L * (d.ratio || .6));
    const [x0, x1, xp, xn] = d.x, [y0, y1, yp, yn] = d.y, [sx, sy] = d.sous || [1, 1];
    const mg = d.mg || 46, md = 18, mh = 22, mb = 34;
    const X = v => mg + (v - x0) / (x1 - x0) * (L - mg - md), Y = v => H - mb - (v - y0) / (y1 - y0) * (H - mb - mh);
    const fx = d.fmtX || (v => fmt(+v.toFixed(6))), fy = d.fmtY || (v => fmt(+v.toFixed(6)));
    let g = '';
    // quadrillage : petits carreaux, puis graduations
    const nxs = Math.round((x1 - x0) / xp * sx), nys = Math.round((y1 - y0) / yp * sy);
    for (let k = 0; k <= nxs; k++) { const x = X(x0 + k * xp / sx); g += `<line x1="${f1(x)}" y1="${f1(Y(y0))}" x2="${f1(x)}" y2="${f1(Y(y1))}" stroke="${COUL.grille}" stroke-width="${k % sx ? .6 : 1.1}"/>`; }
    for (let k = 0; k <= nys; k++) { const y = Y(y0 + k * yp / sy); g += `<line x1="${f1(X(x0))}" y1="${f1(y)}" x2="${f1(X(x1))}" y2="${f1(y)}" stroke="${COUL.grille}" stroke-width="${k % sy ? .6 : 1.1}"/>`; }
    // axes (l'axe des abscisses passe par y = 0, ou par le bas du graphique)
    const yAxe = Math.max(y0, Math.min(0, y1)), xAxe = Math.max(x0, 0);
    g += CCH.fl(X(x0), Y(yAxe), X(x1) + 12, Y(yAxe), ENCRE, { ep: 1.4, lt: 8 });
    g += CCH.fl(X(xAxe), Y(y0), X(xAxe), Y(y1) - 12, ENCRE, { ep: 1.4, lt: 8 });
    const bas = y1 <= 0;           // graphique sous l'axe (ln) : graduations des abscisses au-dessus
    for (let v = x0; v <= x1 + 1e-9; v += xp) if (Math.abs(v) > 1e-12 || y0 < 0) g += t(X(v), Y(yAxe) + (bas ? -6 : 15), fx(v), { a: 'middle', t: 11 });
    for (let v = y0; v <= y1 + 1e-9; v += yp) if (Math.abs(v) > 1e-12) g += t(X(xAxe) - 5, Y(v) + 4, fy(v), { a: 'end', t: 11 });
    if (!bas && y0 >= 0) g += t(X(xAxe) - 5, Y(yAxe) + 15, '0', { a: 'end', t: 11 });
    g += t(X(x1) + 4, Y(yAxe) + (bas ? 16 : -7), nomAxe(xn), { a: 'end', t: 12, c: ENCRE, g: 700 });
    g += t(X(xAxe) + 7, (bas ? Y(y0) + 14 : Y(y1) - 6), nomAxe(yn), { t: 12, c: ENCRE, g: 700 });
    // traits (tangentes, asymptotes, repères), coupés au cadre du graphique
    (d.traits || []).forEach(s => {
      let [a1, b1, a2, b2] = [s.x1, s.y1, s.x2, s.y2];
      const c = couper(a1, b1, a2, b2, x0, x1, y0, y1);
      if (!c) return;
      [a1, b1, a2, b2] = c;
      g += `<line x1="${f1(X(a1))}" y1="${f1(Y(b1))}" x2="${f1(X(a2))}" y2="${f1(Y(b2))}" stroke="${s.coul || ENCRE}" stroke-width="${s.ep || 1.4}"${s.tirets ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`;
    });
    // courbes : fonction échantillonnée, ou points de mesure
    (d.courbes || []).forEach(k => {
      if (k.pts) {
        if (k.relier) g += `<path d="${k.pts.map(([a, b], j) => (j ? 'L' : 'M') + f1(X(a)) + ' ' + f1(Y(b))).join(' ')}" fill="none" stroke="${k.coul || ENCRE}" stroke-width="1.6"/>`;
        k.pts.forEach(([a, b]) => {
          const x = X(a), y = Y(b);
          g += k.marque === 'o' ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="none" stroke="${k.coul || ENCRE}" stroke-width="1.4"/>`
            : `<path d="M${f1(x - 4)} ${f1(y)} H${f1(x + 4)} M${f1(x)} ${f1(y - 4)} V${f1(y + 4)}" stroke="${k.coul || ENCRE}" stroke-width="1.6"/>`;
        });
        return;
      }
      const a = k.de == null ? x0 : k.de, b = k.a == null ? x1 : k.a, n = 240;
      let p = '';
      for (let j = 0; j <= n; j++) {
        const x = a + (b - a) * j / n, y = Math.max(y0, Math.min(y1, k.f(x)));
        p += (j ? ' L' : 'M') + f1(X(x)) + ' ' + f1(Y(y));
      }
      g += `<path d="${p}" fill="none" stroke="${k.coul || COUL.x}" stroke-width="${k.ep || 2.2}" stroke-linejoin="round"${k.tirets ? ` stroke-dasharray="${k.tirets === true ? '6 4' : k.tirets}"` : ''}/>`;
    });
    (d.points || []).forEach(s => { g += `<circle cx="${f1(X(s.x))}" cy="${f1(Y(s.y))}" r="4.5" fill="${s.coul || ENCRE}"/>`; });
    (d.textes || []).forEach(s => { g += t(X(s.x) + (s.dx || 0), Y(s.y) + (s.dy || 0), nomAxe(s.t), { a: s.a, c: s.coul || ENCRE, g: 700, t: s.taille || 12 }); });
    return `<div class="cch-fig-cadre"><svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="cch-figure cch-graphe-svg" role="img" aria-label="${d.aria || 'Graphique'}">${g}</svg></div>`;
  }
  // segment coupé au rectangle [x0, x1] × [y0, y1] (Liang-Barsky)
  function couper(xa, ya, xb, yb, x0, x1, y0, y1) {
    let u0 = 0, u1 = 1;
    const dx = xb - xa, dy = yb - ya;
    const p = [-dx, dx, -dy, dy], q = [xa - x0, x1 - xa, ya - y0, y1 - ya];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-15) { if (q[i] < 0) return null; continue; }
      const r = q[i] / p[i];
      if (p[i] < 0) u0 = Math.max(u0, r); else u1 = Math.min(u1, r);
      if (u0 > u1) return null;
    }
    return [xa + u0 * dx, ya + u0 * dy, xa + u1 * dx, ya + u1 * dy];
  }

  /* ============================================================
     COURBE PASSANT PAR DES POINTS DE MESURE
     Interpolation cubique monotone (Fritsch-Carlson) : la courbe ne dépasse pas les mesures,
     comme une courbe tracée à la main ; sa dérivée donne la pente des tangentes.
     ============================================================ */
  function pentes(pts) {
    const n = pts.length, h = [], dl = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0]; dl[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
    m[0] = dl[0]; m[n - 1] = dl[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = dl[i - 1] * dl[i] <= 0 ? 0 : (dl[i - 1] + dl[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (dl[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / dl[i], b = m[i + 1] / dl[i], s = a * a + b * b;
      if (s > 9) { const tt = 3 / Math.sqrt(s); m[i] = tt * a * dl[i]; m[i + 1] = tt * b * dl[i]; }
    }
    return { h, m };
  }
  function segment(pts, x) {
    let i = 0;
    while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    return i;
  }
  function lisse(pts) {
    const { h, m } = pentes(pts);
    return x => {
      if (x <= pts[0][0]) return pts[0][1];
      if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
      const i = segment(pts, x), s = (x - pts[i][0]) / h[i];
      const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
      return h00 * pts[i][1] + h10 * h[i] * m[i] + h01 * pts[i + 1][1] + h11 * h[i] * m[i + 1];
    };
  }
  function deriveeLisse(pts) {
    const { h, m } = pentes(pts);
    return x => {
      x = Math.max(pts[0][0], Math.min(pts[pts.length - 1][0], x));
      const i = segment(pts, x), s = (x - pts[i][0]) / h[i];
      const d00 = 6 * s * s - 6 * s, d10 = 3 * s * s - 4 * s + 1, d01 = -6 * s * s + 6 * s, d11 = 3 * s * s - 2 * s;
      return (d00 * pts[i][1] + d01 * pts[i + 1][1]) / h[i] + d10 * m[i] + d11 * m[i + 1];
    };
  }

  /* ============================================================
     ALLURES DU COURS (unités réduites : t½ = 1, valeur finale = 1)
     ============================================================ */
  function courbeCours(o) {
    o = o || {};
    const type = o.type || 'x', k = Math.LN2;
    const f = type === 'R' ? x => Math.exp(-k * x) : x => 1 - Math.exp(-k * x);
    const coul = type === 'R' ? COUL.R : COUL.x;
    const nomY = o.nomY || (type === 'R' ? '[R]' : type === 'P' ? '[P]' : 'x');
    return CCH.fig(W => {
      const d = { x: [0, 6, 1, 't'], y: [0, 1.2, .2, nomY], ratio: .55, largeur: 460, fmtX: () => '', fmtY: () => '',
        courbes: [{ f, coul }], traits: [], textes: [], points: [], aria: o.aria || 'Allure de la courbe' };
      if (o.asymptote) {
        const v = type === 'R' ? 0 : 1;
        if (type !== 'R') d.traits.push({ x1: 0, y1: 1, x2: 6, y2: 1, coul: ENCRE2, tirets: true, ep: 1.2 });
        d.textes.push({ x: 0, y: type === 'R' ? 1 : v, t: type === 'R' ? (o.noms && o.noms.debut) || '[R]<tspan font-size="9" dy="3">0</tspan>' : (o.noms && o.noms.fin) || 'x<tspan font-size="9" dy="3">f</tspan>', a: 'end', dx: -6, dy: 4, coul: ENCRE });
      }
      if (o.demi) {
        const v = .5;
        d.traits.push({ x1: 0, y1: v, x2: 1, y2: v, coul: COUL.repere, tirets: true, ep: 1.2 });
        d.traits.push({ x1: 1, y1: v, x2: 1, y2: 0, coul: COUL.repere, tirets: true, ep: 1.2 });
        d.textes.push({ x: 0, y: v, t: type === 'R' ? (o.noms && o.noms.moitie) || '[R]₀/2' : (o.noms && o.noms.moitie) || 'x<tspan font-size="9" dy="3">f</tspan><tspan dy="-3">/2</tspan>', a: 'end', dx: -6, dy: 4, coul: COUL.repere });
        d.textes.push({ x: 1, y: 0, t: 't<tspan font-size="9" dy="3">1/2</tspan>', a: 'middle', dy: 16, coul: COUL.repere });
      }
      if (o.tangente != null) {
        const x = o.tangente, y = f(x), p = type === 'R' ? -k * Math.exp(-k * x) : k * Math.exp(-k * x);
        d.traits.push({ x1: x - 1.6, y1: y - 1.6 * p, x2: x + 1.6, y2: y + 1.6 * p, coul: COUL.tangente, ep: 1.6 });
        d.points.push({ x, y, coul: COUL.tangente });
        d.traits.push({ x1: x, y1: y, x2: x, y2: 0, coul: ENCRE2, tirets: true, ep: 1 });
        d.textes.push({ x, y: 0, t: 't<tspan font-size="9" dy="3">1</tspan>', a: 'middle', dy: 16 });
      }
      return graphe(W, d);
    });
  }

  Object.assign(CCH, { graphe, lisse, deriveeLisse, courbeCours, couper });
})();
