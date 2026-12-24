/* ============================================================
   Figures de l'application « Transformations nucléaires » (cours, séries, fiches, exercices).
   Dessinées à la largeur disponible : TN.fig(W => TN.graphe(W, def)).

   TN.graphe(W, def) → graphique quadrillé (repris de cinetique-chimique/modules/figures.js)
     def = { x: [min, max, pas, nom], y: [min, max, pas, nom], sous: [nx, ny] (petits carreaux par graduation),
             courbes: [{ f(x), coul, ep, tirets, de, a, pts: [[x, y]], marque: '+'|'o', relier }],
             traits: [{ x1, y1, x2, y2, coul, tirets, ep }], textes: [{ x, y, t, coul, a, dx, dy, taille }],
             points: [{ x, y, coul }], largeur (px), ratio (hauteur / largeur), aria, fmtX(v), fmtY(v) }
   TN.CASE                          couleurs des cases du diagramme (N, Z) selon le type (fond, texte)
   TN.legendeNZ(o)                  légende des couleurs (o.inconnu : case grise « type à trouver »)
   TN.extraitNZ(W, def)             extrait du diagramme (N, Z) en cases (exercices, cours) :
     def = { zs: [Z…] (de bas en haut), ns: [N…], caseDe(Z, N) → { haut, bas, type } | null,
             fleches: [{ de: [Z, N], a: [Z, N], coul }], axes: 'grille' (numéros de ligne et de colonne, ex. 1)
             | 'reperes' (axes Z et N gradués, ex. 12), taille (côté d'une case), aria }
   TN.vueSegre(W, opts)             tout le diagramme (N, Z) des données simplifiées (modules/noyaux.js) :
     opts = { types: true (couleurs des radioactifs), droite: true (N = Z), cadre: { z0, z1, n0, n1 } (zone entourée) }
   TN.figDeplacements(W)            déplacements dans le diagramme : α, β⁻, β⁺ (flèches depuis un noyau)
   TN.figNoyau(W, A, Z, s)          noyau dessiné : Z protons, A − Z neutrons (billes) et son symbole
   TN.figPenetration(W)             pénétration des rayonnements α, β, γ (papier, aluminium, plomb)
   TN.figCourbeCours(W, o)          allure de N(t) ou A(t) du cours, avec N₀/2 et N₀/4 à t½ et 2t½
   ============================================================ */
(function () {
  'use strict';
  const TN = window.TN;
  const { fmt, COUL, POLICE, ENCRE, ENCRE2, f1 } = TN;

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
    g += TN.fl(X(x0), Y(yAxe), X(x1) + 12, Y(yAxe), ENCRE, { ep: 1.4, lt: 8 });
    g += TN.fl(X(xAxe), Y(y0), X(xAxe), Y(y1) - 12, ENCRE, { ep: 1.4, lt: 8 });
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
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="tn-figure tn-graphe-svg" role="img" aria-label="${d.aria || 'Graphique'}">${g}</svg></div>`;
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
     DIAGRAMME (N, Z)
     ============================================================ */
  // couleurs des cases (attributs de présentation) : noir pour les stables, comme dans le cours
  const CASE = {
    stable: { f: '#16181d', t: '#ffffff' }, alpha: { f: '#f0d35a', t: '#16181d' }, moins: { f: '#2952c8', t: '#ffffff' },
    plus: { f: '#e8893a', t: '#16181d' }, inconnu: { f: '#d8d4cb', t: '#16181d' }, vide: { f: '#ffffff', t: '#8d8f94' },
  };
  const tx = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${s}</text>`; };
  // nombre de masse en exposant devant le symbole (texte SVG) : ²¹⁸Po
  const symA = (A, s, t) => `<tspan font-size="${f1(t * .68)}" dy="${f1(-t * .32)}">${A}</tspan><tspan dy="${f1(t * .32)}">${s}</tspan>`;

  // extrait du diagramme en cases (flèches TN.fl : pointe alignée sur le trait)
  function extraitNZ(W, d) {
    const nz = d.zs.length, nn = d.ns.length, grille = d.axes === 'grille';
    const mg = grille ? 34 : 40, mb = grille ? 30 : 34, mh = 22, md = 10;
    const c = Math.max(26, Math.min(d.taille || 64, Math.floor((Math.min(W, d.largeur || 560) - mg - md) / nn)));
    const L = mg + nn * c + md, H = mh + nz * c + mb;
    const X = j => mg + j * c, Y = i => mh + (nz - 1 - i) * c;            // i : rang de Z (de bas en haut), j : rang de N
    let g = '';
    d.zs.forEach((Z, i) => d.ns.forEach((N, j) => {
      const k = d.caseDe(Z, N);
      const col = k ? (k.col || CASE[k.type || 'inconnu']) : CASE.vide;          // k.col : couleurs d'une feuille d'exercices { f, t }
      g += `<rect x="${f1(X(j) + 1.5)}" y="${f1(Y(i) + 1.5)}" width="${f1(c - 3)}" height="${f1(c - 3)}" rx="4" fill="${col.f}" stroke="${k ? 'none' : '#dfdbd2'}"/>`;
      if (k && k.haut) g += tx(X(j) + c / 2, Y(i) + (k.bas ? c * .44 : c * .6), k.haut, { c: col.t, t: Math.min(15, c * .3) });
      if (k && k.bas) g += tx(X(j) + c / 2, Y(i) + c * .8, k.bas, { c: col.t, t: Math.min(11, c * .2), g: 600 });
    }));
    if (grille) {
      // numéros de ligne (Z) et de colonne (N), comme sur la feuille d'exercices
      d.zs.forEach((Z, i) => { g += tx(mg - 10, Y(i) + c / 2 + 5, Z, { t: 13 }); });
      d.ns.forEach((N, j) => { g += tx(X(j) + c / 2, mh + nz * c + 19, N, { t: 13 }); });
      g += tx(10, mh + nz * c + 14, 'Z', { a: 'start', t: 12 }) + tx(mg - 4, mh + nz * c + 27, 'N', { a: 'end', t: 12 });
    } else {
      g += TN.fl(mg - 6, mh + nz * c + 6, mg + nn * c + 4, mh + nz * c + 6, ENCRE, { ep: 1.4, lt: 8 });
      g += TN.fl(mg - 6, mh + nz * c + 6, mg - 6, mh - 14, ENCRE, { ep: 1.4, lt: 8 });
      d.zs.forEach((Z, i) => { g += tx(mg - 10, Y(i) + c / 2 + 4, Z, { t: 12, a: 'end', g: 600, c: ENCRE2 }); });
      g += tx(mg - 2, 12, 'Z', { t: 13, a: 'start' }) + tx(mg + nn * c + 4, mh + nz * c + 24, 'N', { t: 13, a: 'end' });
    }
    // flèches d'une case à l'autre (centre → centre, arrêtées avant le centre d'arrivée)
    (d.fleches || []).forEach(f => {
      const i1 = d.zs.indexOf(f.de[0]), j1 = d.ns.indexOf(f.de[1]), i2 = d.zs.indexOf(f.a[0]), j2 = d.ns.indexOf(f.a[1]);
      const x1 = X(j1) + c / 2, y1 = Y(i1) + c / 2, x2 = X(j2) + c / 2, y2 = Y(i2) + c / 2;
      const L2 = Math.hypot(x2 - x1, y2 - y1), r = c * .28;
      g += TN.fl(x1, y1, x2 - (x2 - x1) / L2 * r, y2 - (y2 - y1) / L2 * r, f.coul || ENCRE, { ep: 3, lt: 12 });
    });
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${f1(L)} ${f1(H)}" width="${f1(L)}" class="tn-figure tn-nz-svg" role="img" aria-label="${d.aria || 'Extrait du diagramme (N, Z)'}">${g}</svg></div>`;
  }

  // tout le diagramme (N, Z) : une case par noyau des données simplifiées
  function vueSegre(W, o) {
    o = o || {};
    const nMax = TN.NZ_MAX.N + 4, zMax = TN.NZ_MAX.Z + 4;
    const L = Math.min(W, o.largeur || 620), mg = 34, mb = 30, mh = 16, md = 8;
    const c = (L - mg - md) / nMax, H = mh + zMax * c + mb;
    const X = N => mg + N * c, Y = Z => mh + (zMax - Z) * c;
    let g = '';
    // graduations tous les 20
    for (let N = 0; N <= nMax; N += 20) g += `<line x1="${f1(X(N))}" y1="${f1(Y(0))}" x2="${f1(X(N))}" y2="${f1(mh)}" stroke="#ebe8e1" stroke-width="1"/>` + tx(X(N), Y(0) + 15, N, { t: 11, g: 600, c: ENCRE2 });
    for (let Z = 0; Z <= zMax; Z += 20) g += `<line x1="${f1(X(0))}" y1="${f1(Y(Z))}" x2="${f1(X(nMax))}" y2="${f1(Y(Z))}" stroke="#ebe8e1" stroke-width="1"/>` + tx(X(0) - 5, Y(Z) + 4, Z, { t: 11, g: 600, c: ENCRE2, a: 'end' });
    if (o.droite !== false) g += `<line x1="${f1(X(0))}" y1="${f1(Y(0))}" x2="${f1(X(zMax))}" y2="${f1(Y(zMax))}" stroke="#55585f" stroke-width="1.2" stroke-dasharray="5 4"/>` + tx(X(zMax * .74) - 6, Y(zMax * .74) - 4, 'N = Z', { t: 11, a: 'end', c: ENCRE2 });
    TN.NOYAUX_NZ.forEach(k => {
      const col = o.types === false && k.type !== 'stable' ? CASE.inconnu : CASE[k.type];
      g += `<rect x="${f1(X(k.N))}" y="${f1(Y(k.Z + 1))}" width="${f1(c + .3)}" height="${f1(c + .3)}" fill="${col.f}"/>`;
    });
    if (o.cadre) { const q = o.cadre; g += `<rect x="${f1(X(q.n0) - 2)}" y="${f1(Y(q.z1 + 1) - 2)}" width="${f1((q.n1 - q.n0 + 1) * c + 4)}" height="${f1((q.z1 - q.z0 + 1) * c + 4)}" fill="none" stroke="#5a3fc4" stroke-width="2"/>`; }
    g += TN.fl(X(0), Y(0), X(nMax) + 6, Y(0), ENCRE, { ep: 1.4, lt: 8 }) + TN.fl(X(0), Y(0), X(0), mh - 8, ENCRE, { ep: 1.4, lt: 8 });
    g += tx(X(nMax), Y(0) + 26, 'N (neutrons)', { t: 12, a: 'end' }) + tx(X(0) + 6, mh + 4, 'Z (protons)', { t: 12, a: 'start' });
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${f1(L)} ${f1(H)}" width="${f1(L)}" class="tn-figure tn-nz-svg" role="img" aria-label="${o.aria || 'Diagramme (N, Z) : les noyaux stables, en noir, forment la vallée de stabilité, au-dessous de la droite N = Z pour les noyaux lourds ; les noyaux radioactifs sont de part et d\'autre'}">${g}</svg></div>`;
  }

  // légende des couleurs du diagramme : petits carrés SVG (attributs de présentation) et texte
  const carre = col => `<svg class="tn-carre" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3" fill="${col.f}"/></svg>`;
  const legendeNZ = o => `<p class="tn-legende"><span>${carre(CASE.stable)} stable</span><span>${carre(CASE.alpha)} α</span><span>${carre(CASE.moins)} β<sup>−</sup></span><span>${carre(CASE.plus)} β<sup>+</sup></span>${o && o.inconnu ? `<span>${carre(CASE.inconnu)} radioactif (type à trouver)</span>` : ''}</p>`;

  // déplacements dans le diagramme : un noyau père au centre, ses trois fils possibles
  function figDeplacements(W) {
    const c = Math.max(34, Math.min(52, Math.floor((Math.min(W, 420) - 60) / 5)));
    const zs = [-2, -1, 0, 1], ns = [-2, -1, 0, 1];
    const L = 50 + ns.length * c + 130, H = 26 + zs.length * c + 40;
    const X = dn => 50 + (dn + 2) * c, Y = dz => 26 + (1 - dz) * c;
    let g = '';
    zs.forEach(dz => ns.forEach(dn => { g += `<rect x="${f1(X(dn) + 1.5)}" y="${f1(Y(dz) + 1.5)}" width="${c - 3}" height="${c - 3}" rx="4" fill="${dz === 0 && dn === 0 ? '#ebe7f8' : '#ffffff'}" stroke="#dfdbd2"/>`; }));
    g += tx(X(0) + c / 2, Y(0) + c / 2 + 5, 'père', { t: 12 });
    const fleche = (dz, dn, col, nom) => {
      const x1 = X(0) + c / 2, y1 = Y(0) + c / 2, x2 = X(dn) + c / 2, y2 = Y(dz) + c / 2, L2 = Math.hypot(x2 - x1, y2 - y1);
      return TN.fl(x1 + (x2 - x1) / L2 * 14, y1 + (y2 - y1) / L2 * 14, x2 - (x2 - x1) / L2 * 6, y2 - (y2 - y1) / L2 * 6, col, { ep: 3, lt: 11 }) + `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="5" fill="${col}"/>`;
    };
    g += fleche(-2, -2, COUL.alpha, 'α') + fleche(1, -1, COUL.moins, 'β−') + fleche(-1, 1, COUL.plus, 'β+');
    const lx = 50 + ns.length * c + 14;
    g += tx(lx, 40, 'α : Z − 2, N − 2', { a: 'start', c: COUL.alpha, t: 13 }) + tx(lx, 62, 'β⁻ : Z + 1, N − 1', { a: 'start', c: COUL.moins, t: 13 }) + tx(lx, 84, 'β⁺ : Z − 1, N + 1', { a: 'start', c: COUL.plus, t: 13 });
    // axes
    const yb = 26 + zs.length * c + 8;
    g += TN.fl(44, yb, 50 + ns.length * c + 6, yb, ENCRE, { ep: 1.4, lt: 8 }) + TN.fl(44, yb, 44, 14, ENCRE, { ep: 1.4, lt: 8 });
    g += tx(50 + ns.length * c + 6, yb + 18, 'N', { a: 'end', t: 13 }) + tx(30, 22, 'Z', { t: 13 });
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${f1(L)} ${f1(H)}" width="${f1(L)}" class="tn-figure" role="img" aria-label="Déplacements dans le diagramme (N, Z) : α vers Z − 2 et N − 2 ; β moins vers Z + 1 et N − 1 ; β plus vers Z − 1 et N + 1">${g}</svg></div>`;
  }

  // noyau dessiné : billes (protons en couleur, neutrons en gris), placées en spirale serrée
  function figNoyau(W, A, Z, s) {
    const n = A, R = 9, H = 170, cy = 85, rn = R * 1.05 * Math.sqrt(n - 1) + R;   // rn : rayon du noyau
    // téléphone : noyau à gauche, légende (150 px environ) juste à côté
    const etroit = W < 360, cx = etroit ? rn + 3 : 90, lx = etroit ? cx + rn + 18 : 200, L = Math.max(Math.min(W, 380), etroit ? lx + 150 : 0);
    // ordre mélangé (protons et neutrons alternés au mieux)
    const sorte = [];
    for (let i = 0, p = 0; i < n; i++) { const prop = (p + 1) / (i + 1); if (p < Z && (prop <= Z / n + 1e-9 || i - p >= n - Z)) { sorte.push('p'); p++; } else sorte.push('n'); }
    let g = '';
    for (let i = n - 1; i >= 0; i--) {
      const r = R * 1.05 * Math.sqrt(i), a = i * 2.39996;
      g += `<circle cx="${f1(cx + r * Math.cos(a))}" cy="${f1(cy + r * Math.sin(a))}" r="${R}" fill="${sorte[i] === 'p' ? COUL.proton : '#c9c5bd'}" stroke="#ffffff" stroke-width="1.5"/>`;
    }
    g += `<circle cx="${lx}" cy="40" r="8" fill="${COUL.proton}"/>` + tx(lx + 14, 45, `${Z} proton${Z > 1 ? 's' : ''} (Z = ${Z})`, { a: 'start', t: 13, c: COUL.proton });
    g += `<circle cx="${lx}" cy="68" r="8" fill="#c9c5bd"/>` + tx(lx + 14, 73, `${A - Z} neutron${A - Z > 1 ? 's' : ''} (N = ${A - Z})`, { a: 'start', t: 13, c: ENCRE2 });
    g += tx(lx, 110, `A = ${A} nucléons`, { a: 'start', t: 13 });
    g += `<text x="${lx}" y="150" font-family="${POLICE}" font-weight="700" fill="${ENCRE}"><tspan font-size="13" dy="-10">${A}</tspan><tspan font-size="13" dx="${A >= 10 ? -15 : -8}" dy="22">${Z}</tspan><tspan font-size="26" dy="-6">${s}</tspan></text>`;
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${L} ${H}" width="${L}" class="tn-figure" role="img" aria-label="Noyau de symbole ${s}, ${A} nucléons : ${Z} protons et ${A - Z} neutrons">${g}</svg></div>`;
  }

  // pénétration des rayonnements : α arrêté par une feuille de papier, β par quelques mm d'aluminium, γ atténué par du plomb
  function figPenetration(W) {
    const L = 400, H = 190, xs = 24, xp = 112, xa = 196, xb = 290, lb = 36;     // dessin à 400 px, réduit par le CSS sur petit écran
    let g = '';
    // écrans
    g += `<rect x="${xp}" y="16" width="5" height="150" fill="#f3f1ec" stroke="#8d8f94"/>` + tx(xp + 2, 184, 'papier', { t: 15, c: ENCRE2 });
    g += `<rect x="${xa}" y="16" width="10" height="150" fill="#c9ccd1" stroke="#8d8f94"/>` + tx(xa + 5, 184, 'aluminium', { t: 15, c: ENCRE2 });
    g += `<rect x="${xb}" y="16" width="${lb}" height="150" fill="#6b6f78" stroke="#55585f"/>` + tx(xb + lb / 2, 184, 'plomb', { t: 15, c: ENCRE2 });
    // source
    g += `<circle cx="${xs}" cy="92" r="11" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"/>`;
    // α et β : flèches droites ; γ : trait ondulé qui s'amortit sur sa fin pour arriver dans l'axe de la pointe
    g += TN.fl(xs + 12, 48, xp - 2, 48, COUL.alpha, { ep: 3, lt: 11 }) + tx(xs + 30, 40, 'α', { t: 18, c: COUL.alpha });
    g += TN.fl(xs + 12, 92, xa - 2, 92, COUL.moins, { ep: 3, lt: 11 }) + tx(xs + 30, 84, 'β', { t: 18, c: COUL.moins });
    const y0 = 138, xf = L - 8;
    let p = `M${xs + 12},${y0}`;
    for (let x = xs + 12; x <= xf - 16; x += 2) {
      const amort = Math.min(1, (xf - 16 - x) / 40), amp = (x > xb ? 3 : 6) * amort;
      p += ` L${f1(x)},${f1(y0 + amp * Math.sin((x - xs) / 6))}`;
    }
    g += `<path d="${p}" fill="none" stroke="${COUL.gamma}" stroke-width="2.4" stroke-linejoin="round"/>` + TN.fl(xf - 16, y0, xf, y0, COUL.gamma, { ep: 2.4, lt: 11 }) + tx(xs + 30, 124, 'γ', { t: 18, c: COUL.gamma });
    return `<div class="tn-fig-cadre"><svg viewBox="0 0 ${L} ${H + 4}" width="${L}" class="tn-figure tn-fig-max" role="img" aria-label="Pénétration des rayonnements : α est arrêté par une feuille de papier, β par quelques millimètres d'aluminium ; γ traverse et n'est qu'atténué par plusieurs centimètres de plomb">${g}</svg></div>`;
  }

  // allure de N(t) ou A(t) du cours : N₀, N₀/2 à t½, N₀/4 à 2t½ (graduations en lettres)
  function figCourbeCours(W, o) {
    o = o || {};
    const s = o.sym || 'N', coul = s === 'A' ? COUL.A : COUL.N;
    const d = { x: [0, 5, 1, 't'], y: [0, 1.1, .25, o.titre || `${s}(t)`], sous: [2, 1], ratio: .56, largeur: o.largeur || 440,
      fmtX: v => ({ 1: 't½', 2: '2t½', 3: '3t½' }[Math.round(v)] || ''), fmtY: v => ({ 1: `${s}₀`, .5: `${s}₀/2`, .25: `${s}₀/4` }[v] || ''),
      courbes: [{ f: t => Math.pow(2, -t), coul, ep: 2.6 }],
      traits: [{ x1: 0, y1: .5, x2: 1, y2: .5, coul: COUL.repere, tirets: true }, { x1: 1, y1: .5, x2: 1, y2: 0, coul: COUL.repere, tirets: true },
        { x1: 0, y1: .25, x2: 2, y2: .25, coul: COUL.repere, tirets: true }, { x1: 2, y1: .25, x2: 2, y2: 0, coul: COUL.repere, tirets: true }],
      points: [{ x: 1, y: .5, coul: COUL.repere }, { x: 2, y: .25, coul: COUL.repere }],
      aria: `Décroissance exponentielle : ${s} vaut ${s}₀ à t = 0, ${s}₀/2 au bout d'une demi-vie, ${s}₀/4 au bout de deux demi-vies` };
    return graphe(W, d);
  }

  Object.assign(TN, { graphe, couper, CASE, legendeNZ, extraitNZ, vueSegre, figDeplacements, figNoyau, figPenetration, figCourbeCours });
})();
