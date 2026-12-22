/* ============================================================
   Figures de l'application « Incertitudes de mesure » (SVG, dessinées à la largeur disponible).
   INC.figGauss(o)        loi normale : o.nb = 1, 2 ou 3 (nombre de bandes de largeur u affichées), o.centre, o.u (HTML), o.muet (pourcentage caché)
   INC.figIntervalle(o)   axe gradué : valeur mesurée o.x ± o.u (barre) et valeur de référence o.ref ;
                          o.nom, o.unite, o.min, o.max, o.pas, o.dec ; o.lignes = [{ x, u, nom }] pour plusieurs mesures
   INC.figDispersion(o)   deux séries de mesures : peu et très dispersées
   INC.figRegle(o)        objet mesuré avec une règle graduée au millimètre : o.L (en cm)
   INC.figSources(o)      barres des incertitudes relatives : o.liste = [{ nom, r (en %) }]
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fig, fmt, txt, svg, svgTxt, fl, COUL, ENCRE, ENCRE2, f1 } = INC;
  const g = z => Math.exp(-z * z / 2);

  function figGauss(o) {
    o = o || {};
    const nb = o.nb || 1, mu = svgTxt(o.centre || 'x<sub>ref</sub>', 14), u = o.u || 'u(x)';
    return fig(Wt => {
      const W = Math.min(Wt, 620), H = 178 + nb * 34, m = 14, base = 158, X = z => W / 2 + z * (W - 2 * m) / 7.4, Y = z => base - 128 * g(z);
      const zone = k => { let d = `M${f1(X(-k))},${base}`; for (let z = -k; z <= k + 1e-9; z += .05) d += ` L${f1(X(z))},${f1(Y(z))}`; return d + ` L${f1(X(k))},${base} Z`; };
      let c = '';
      const fonds = [null, COUL.bande, COUL.fond, '#f3f6fc'];
      for (let k = nb; k >= 1; k--) c += `<path d="${zone(k)}" fill="${fonds[k]}"/>`;
      let d = ''; for (let z = -3.6; z <= 3.6; z += .05) d += `${d ? 'L' : 'M'}${f1(X(z))},${f1(Y(z))} `;
      c += `<path d="${d}" fill="none" stroke="${COUL.x}" stroke-width="2.5"/>` + fl(m, base, W - m, base, ENCRE, { ep: 1.6 });
      c += `<line x1="${f1(X(0))}" y1="${base}" x2="${f1(X(0))}" y2="${f1(Y(0))}" stroke="${COUL.ref}" stroke-width="2" stroke-dasharray="5 4"/>` + txt(X(0), base + 18, mu, { t: 14, g: 800, c: COUL.ref, a: 'middle' });
      const P = ['', '68 %', '95 %', '99,7 %'];
      for (let k = 1; k <= nb; k++) {
        const y = base + 32 + (k - 1) * 34;
        [-k, k].forEach(z => { c += `<line x1="${f1(X(z))}" y1="${f1(Y(z))}" x2="${f1(X(z))}" y2="${y + 4}" stroke="${ENCRE2}" stroke-width="1" stroke-dasharray="3 3"/>`; });
        c += fl(X(-k), y, X(k), y, COUL.x, { double: true, ep: 1.8, lt: 9 });
        const t = o.muet ? '? %' : `${P[k]} des mesures`, lw = t.length * 6.8 + 6;
        c += `<rect x="${f1(X(0) - lw / 2)}" y="${y + 4}" width="${f1(lw)}" height="16" fill="#ffffff"/>` + txt(X(0), y + 17, t, { t: 13, g: 800, c: COUL.xTexte, a: 'middle' });
      }
      // bornes à ± u : étiquettes à l'extérieur des traits pointillés
      const cc = o.centreCourt || o.centre || 'x<sub>ref</sub>';
      if (nb === 1) c += txt(X(-1) - 6, base + 18, svgTxt(`${cc}\u00a0−\u00a0${u}`, 12), { t: 12, a: 'end' }) + txt(X(1) + 6, base + 18, svgTxt(`${cc}\u00a0+\u00a0${u}`, 12), { t: 12 });
      return svg(W, H, c, o.muet ? 'Loi normale' : `Loi normale : ${nb >= 1 ? '68 % des mesures à moins d\'une incertitude-type du centre' : ''}${nb >= 2 ? ', 95 % à moins de deux' : ''}${nb >= 3 ? ', 99,7 % à moins de trois' : ''}`);
    });
  }

  function figIntervalle(o) {
    const L = o.lignes || [{ x: o.x, u: o.u, nom: '' }], k = o.k || 1;
    return fig(Wt => {
      const W = Math.min(Wt, 600), m = 26, H = 62 + L.length * 44 + (o.ref != null ? 18 : 0), base = H - 34, X = v => m + (v - o.min) / (o.max - o.min) * (W - 2 * m);
      let c = '';
      const n = Math.round((o.max - o.min) / o.pas), saut = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((W - 2 * m) / 62))));
      for (let i = 0; i <= n; i++) { const v = o.min + i * o.pas, gros = i % saut === 0; c += `<line x1="${f1(X(v))}" y1="${base}" x2="${f1(X(v))}" y2="${base + (gros ? 7 : 4)}" stroke="${ENCRE}" stroke-width="1.3"/>`; if (gros) c += txt(X(v), base + 21, fmt(v, o.dec), { t: 12, a: 'middle' }); }
      c += fl(m - 14, base, W - 4, base, ENCRE, { ep: 1.5 }) + txt(W - 4, base - 8, svgTxt(`${o.nom} (${o.unite})`, 12), { t: 12, g: 700, a: 'end' });
      if (o.ref != null) c += `<line x1="${f1(X(o.ref))}" y1="24" x2="${f1(X(o.ref))}" y2="${base}" stroke="${COUL.ref}" stroke-width="2.5" stroke-dasharray="6 4"/>` + txt(X(o.ref), 16, svgTxt(o.nomRef || `${o.nom}<sub>ref</sub>`, 14), { t: 14, g: 800, c: COUL.ref, a: 'middle' });
      L.forEach((l, i) => {
        const y = (o.ref != null ? 48 : 34) + i * 44, a = X(l.x - k * l.u), b = X(l.x + k * l.u);
        c += `<rect x="${f1(a)}" y="${y - 9}" width="${f1(b - a)}" height="18" fill="${COUL.bande}" fill-opacity=".65"/><path d="M${f1(a)},${y - 9} V${y + 9} M${f1(b)},${y - 9} V${y + 9} M${f1(a)},${y} H${f1(b)}" stroke="${COUL.x}" stroke-width="2" fill="none"/><circle cx="${f1(X(l.x))}" cy="${y}" r="5" fill="${COUL.x}"/>`;
        if (l.nom) c += txt(Math.min(Math.max(X(l.x), 60), W - 60), y - 14, svgTxt(l.nom, 13), { t: 13, g: 700, c: COUL.xTexte, a: 'middle' });
      });
      return svg(W, H, c, `Axe gradué : ${L.map(l => `mesure ${fmt(l.x)} plus ou moins ${fmt(l.u)}`).join(' ; ')}${o.ref != null ? `, valeur de référence ${fmt(o.ref)}` : ''}`);
    });
  }

  function figDispersion() {
    const A = [-.35, -.18, -.1, .02, .1, .2, .34], B = [-2.1, -1.35, -.7, .15, .8, 1.5, 2.3];
    return fig(Wt => {
      const W = Math.min(Wt, 560), X = z => W / 2 + z * (W - 60) / 5.4;
      let c = `<line x1="${f1(X(0))}" y1="10" x2="${f1(X(0))}" y2="128" stroke="${COUL.ref}" stroke-width="2" stroke-dasharray="5 4"/>`;
      [[A, 38, 'Mesures peu dispersées : u(x) petite'], [B, 98, 'Mesures très dispersées : u(x) grande']].forEach(([L, y, t]) => {
        c += `<line x1="20" y1="${y}" x2="${W - 20}" y2="${y}" stroke="${ENCRE2}" stroke-width="1.2"/>` + L.map(z => `<circle cx="${f1(X(z))}" cy="${y}" r="5" fill="${COUL.x}" fill-opacity=".85"/>`).join('') + `<rect x="${f1(W / 2 - t.length * 3.5)}" y="${y + 9}" width="${t.length * 7}" height="18" fill="#ffffff"/>` + txt(W / 2, y + 23, t, { t: 13, g: 700, a: 'middle' });
      });
      return svg(W, 136, c, 'Deux séries de sept mesures autour de la même moyenne, la première resserrée, la seconde étalée');
    });
  }

  function figRegle(o) {
    return fig(Wt => {
      const W = Math.min(Wt, 560), n = Math.ceil(o.L) + 1, m = 16, cm = (W - 2 * m) / n, X = v => m + v * cm;
      let c = `<rect x="${f1(X(0))}" y="14" width="${f1(o.L * cm)}" height="26" rx="3" fill="${COUL.refFond}" stroke="${COUL.ref}" stroke-width="1.5"/>` + txt(X(o.L / 2), 32, o.nom || 'objet', { t: 13, g: 700, a: 'middle', c: COUL.ref });
      c += `<rect x="4" y="44" width="${W - 8}" height="44" rx="4" fill="#f3f1ec" stroke="${ENCRE2}" stroke-width="1"/>`;
      for (let i = 0; i <= n * 10; i++) { const h = i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 8; c += `<line x1="${f1(X(i / 10))}" y1="44" x2="${f1(X(i / 10))}" y2="${44 + h}" stroke="${ENCRE}" stroke-width="${i % 10 === 0 ? 1.4 : .8}"/>`; if (i % 10 === 0) c += txt(X(i / 10), 80, String(i / 10), { t: 13, a: 'middle', g: 700, c: ENCRE }); }
      return svg(W, 94, c, `Règle graduée au millimètre : l'objet mesure ${fmt(o.L)} cm`);
    });
  }

  function figSources(o) {
    return fig(Wt => {
      const W = Math.min(Wt, 560), h = 50, max = Math.max(...o.liste.map(s => s.r)), H = o.liste.length * h + 8;
      let c = '';
      o.liste.forEach((s, i) => { const y = 6 + i * h, w = Math.max(3, s.r / max * (W - 110)); c += txt(8, y + 12, svgTxt(s.nom, 13), { t: 13, g: 700, c: ENCRE }) + `<rect x="8" y="${y + 21}" width="${f1(w)}" height="16" rx="4" fill="${COUL.sources[i % 5]}"/>` + (o.valeurs === false ? '' : txt(w + 16, y + 34, `${fmt(+s.r.toPrecision(2))} %`, { t: 13, g: 800, c: ENCRE })); });
      return svg(W, H, c, 'Incertitudes relatives : ' + o.liste.map(s => `${s.nom.replace(/<[^>]+>/g, '')} ${fmt(+s.r.toPrecision(2))} %`).join(', '));
    });
  }

  Object.assign(INC, { figGauss, figIntervalle, figDispersion, figRegle, figSources });
})();
