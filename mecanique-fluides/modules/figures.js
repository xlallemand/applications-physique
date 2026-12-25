/* ============================================================
   Figures SVG de l'application « Mouvements d'un fluide »
   (cours, fiches, séries, exercices). Chargé après mf.js.

   MF.flc(points, coul, o)   flèche le long d'une courbe (liste de points) : la pointe suit la
                             fin VISIBLE du trait (corde sur une longueur de pointe, charte §7)
   MF.figForce()             force pressante F⃗ perpendiculaire à une surface S
   MF.figBecher(o)           bécher d'eau et corps immergé : o = { objet: 'boule' | 'cylindre' | 'glacon',
                             immerge (1 : en entier, < 1 : fraction immergée), pres (forces de pression),
                             pi, P (forces), noms (true : noms des vecteurs), aria }
   MF.figCylindre()          cylindre de peuplier de l'exemple (H = 1,25 m, S = 0,250 m²)
   MF.figDebit()             démonstration de D_V = S × v : volume S × v Δt qui traverse la section
   MF.figSections()          changement de section : S_A, v⃗_A puis S_B, v⃗_B
   MF.figLignes()            lignes de courant dans une conduite qui se resserre
   MF.figBernoulli()         ligne de courant de A (z_A) à B (z_B) dans une conduite qui monte
   MF.figVidange(o)          réservoir et trou : A à la surface, B au trou ; o = { hTrou: 'milieu' | 'bas', h: nom de la hauteur }
   MF.figVenturi(o)          conduite horizontale qui se resserre ; o = { tubes (niveaux des tubes verticaux) }
   MF.figStatique()          liquide au repos : A (z₁, P₁) au-dessus de B (z₂, P₂)
   MF.figBarometre(), MF.figManometre(), MF.figSurfaceLibre()   applications de la statique
   MF.figPulve(), MF.figTrompe(), MF.figAile()                   applications de l'effet Venturi
   MF.figEx1(), MF.figEx3(), MF.figEx4(), MF.figEx5(), MF.figEx6()   figures des exercices
   ============================================================ */
(function () {
  'use strict';
  const MF = window.MF;
  const { fl, nom, txt, svg, COUL, ENCRE, ENCRE2, ENCRE3, f1 } = MF;
  const EAU = `fill="${COUL.eau}"`, PAROI = `stroke="${COUL.paroi}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"`;
  const pt = (x, y, c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="${c || ENCRE}"/>`;
  const croix = (x, y, c) => `<path d="M${f1(x - 4)},${f1(y - 4)} L${f1(x + 4)},${f1(y + 4)} M${f1(x - 4)},${f1(y + 4)} L${f1(x + 4)},${f1(y - 4)}" stroke="${c || ENCRE}" stroke-width="2"/>`;
  // double flèche de cote (hauteur, distance) avec son texte
  function cote(x1, y1, x2, y2, t, o) {
    o = o || {};
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return fl(mx, my, x1, y1, ENCRE2, { ep: 1.4, lt: 7 }) + fl(mx, my, x2, y2, ENCRE2, { ep: 1.4, lt: 7 }) +
      (t ? txt(mx + (o.dx == null ? 8 : o.dx), my + (o.dy == null ? 4 : o.dy), t, { c: ENCRE, g: 700, t: o.t || 13, a: o.a || 'start' }) : '');
  }
  // texte avec indice (le tspan suit la lettre) : ti(x, y, 'P', 'A', { c, t, a, g }, ' (suite)')
  const ti = (x, y, b, s, o, suite) => { o = o || {}; const T = o.t || 12;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${T}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'start'}" font-family="${MF.POLICE}">${b}<tspan dy="${f1(T * .3)}" font-size="${f1(T * .7)}">${s}</tspan>${suite ? `<tspan dy="${f1(-T * .3)}">${suite}</tspan>` : ''}</text>`; };
  const pointilles = (x1, y1, x2, y2, c) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c || ENCRE3}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
  const chemin = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`).join(' ');

  /* ---------- Flèche le long d'une courbe ----------
     points : [[x, y], …] du début à la fin ; la pointe est orientée selon la corde entre l'extrémité
     et le point situé à une longueur de pointe en arrière, le long de la courbe */
  function flc(points, coul, o) {
    o = o || {};
    const lt = o.lt || 10, c = coul || ENCRE;
    const fin = points[points.length - 1];
    let reste = lt, k = points.length - 1, base = fin;
    while (k > 0) {
      const a = points[k], b = points[k - 1], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d >= reste) { base = [a[0] + (b[0] - a[0]) * reste / d, a[1] + (b[1] - a[1]) * reste / d]; break; }
      reste -= d; k--; base = b;
    }
    const dx = fin[0] - base[0], dy = fin[1] - base[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, lw = lt * .45;
    const bx = fin[0] - ux * lt, by = fin[1] - uy * lt;
    // le trait s'arrête sous la pointe
    const trait = points.slice(0, k).concat([[bx + ux, by + uy]]);
    return `<path d="${chemin(trait)}" fill="none" stroke="${c}" stroke-width="${o.ep || 2}" stroke-linecap="round"${o.tirets ? ' stroke-dasharray="5 4"' : ''}/>` +
      `<path d="M${f1(fin[0])},${f1(fin[1])} L${f1(bx - uy * lw)},${f1(by + ux * lw)} L${f1(bx + uy * lw)},${f1(by - ux * lw)} Z" fill="${c}"/>`;
  }

  /* ---------- Force pressante ---------- */
  function figForce() {
    let s = `<rect x="10" y="12" width="150" height="116" rx="10" ${EAU}/>` + txt(40, 74, 'Fluide', { c: ENCRE2, g: 700, t: 14 });
    s += `<ellipse cx="160" cy="70" rx="14" ry="48" fill="${COUL.eauFonce}" stroke="${ENCRE}" stroke-width="2"/>` + txt(150, 136, 'surface S', { c: ENCRE, g: 700, t: 13, a: 'middle' });
    s += fl(160, 70, 240, 70, COUL.F, { ep: 3, lt: 12 }) + nom(205, 58, 'F', '', COUL.F, { t: 16 });
    s += txt(250, 64, 'pression P', { c: COUL.pres, g: 700, t: 12 }) + txt(250, 80, 'du fluide', { c: COUL.pres, g: 700, t: 12 });
    return svg(330, 150, s, 'Un fluide à la pression P appuie sur une surface S : la force pressante F est perpendiculaire à la surface, dirigée du fluide vers la surface');
  }

  /* ---------- Bécher d'eau et corps immergé ---------- */
  function figBecher(o) {
    o = Object.assign({ objet: 'boule', immerge: 1, pres: true, pi: false, P: false, noms: true }, o);
    const x0 = 40, x1 = 220, yb = 200, yEau = 70, cx = 130;
    let s = `<rect x="${x0}" y="${yEau}" width="${x1 - x0}" height="${yb - yEau}" ${EAU}/>`;
    s += `<path d="M${x0 - 6},30 L${x0},34 L${x0},${yb} L${x1},${yb} L${x1},30" ${PAROI}/>`;
    s += `<line x1="${x0}" y1="${yEau}" x2="${x1}" y2="${yEau}" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    // corps : position du centre selon la fraction immergée
    let cy, forme = '', haut, bas, gauche, droite;
    if (o.objet === 'boule') {
      const r = 34; cy = o.immerge >= 1 ? 135 : yEau + r * (2 * o.immerge - 1);
      forme = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#c9b8e8" stroke="${ENCRE}" stroke-width="2"/>`;
      haut = cy - r; bas = cy + r; gauche = cx - r; droite = cx + r;
    } else {
      const lw = o.objet === 'glacon' ? 70 : 60, lh = o.objet === 'glacon' ? 70 : 80, yH = o.immerge >= 1 ? 100 : yEau - lh * (1 - o.immerge);
      cy = yH + lh / 2;
      forme = `<rect x="${cx - lw / 2}" y="${yH}" width="${lw}" height="${lh}" rx="${o.objet === 'glacon' ? 8 : 4}" fill="${o.objet === 'glacon' ? '#eef4fb' : COUL.bois}" stroke="${ENCRE}" stroke-width="2"/>`;
      haut = yH; bas = yH + lh; gauche = cx - lw / 2; droite = cx + lw / 2;
    }
    s += forme;
    // forces de pression : perpendiculaires à la surface immergée, plus longues en profondeur
    if (o.pres) {
      const L = y => 7 + (y - yEau) * .14;
      const fleche = (x, y, ux, uy) => { if (y < yEau + 2) return ''; const l = L(y); return fl(x - ux * (l + 4), y - uy * (l + 4), x - ux * 2, y - uy * 2, COUL.F, { ep: 1.8, lt: 7 }); };
      if (o.objet === 'boule') {
        const r = 34;
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + Math.PI / 12, ux = Math.cos(a), uy = Math.sin(a);
          s += fleche(cx + r * ux, cy + r * uy, -ux, -uy);
        }
      } else {
        [gauche + 12, cx, droite - 12].forEach(x => { s += fleche(x, bas, 0, -1); s += fleche(x, haut, 0, 1); });
        for (let y = Math.max(haut, yEau) + 12; y < bas - 4; y += 22) { s += fleche(gauche, y, 1, 0); s += fleche(droite, y, -1, 0); }
      }
    }
    if (o.pi) s += fl(cx, cy, cx, cy - 62, COUL.pi, { ep: 3, lt: 12 }) + (o.noms ? `<g>${nom(cx + 18, cy - 46, 'π', '', COUL.pi, { t: 17 })}</g>` : '');
    if (o.P) s += fl(cx, cy, cx, cy + (o.objet === 'boule' && o.immerge < 1 ? 62 : 62 * (o.Prel || 1)), COUL.P, { ep: 3, lt: 12 }) + (o.noms ? nom(cx + 34, cy + 56, 'P', '', COUL.P, { t: 16 }) : '');
    s += pt(cx, cy);
    return svg(260, 214, s, o.aria || 'Corps immergé dans l\'eau d\'un bécher : les forces de pression sont perpendiculaires à sa surface et plus grandes en bas qu\'en haut');
  }

  /* ---------- Cylindre de l'exemple ---------- */
  function figCylindre() {
    let s = `<rect x="0" y="40" width="300" height="140" ${EAU}/><line x1="0" y1="40" x2="300" y2="40" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    s += txt(10, 32, 'eau de mer', { c: COUL.eauBord, g: 700, t: 12 });
    s += `<path d="M95,70 L95,150 A35,10 0 0 0 165,150 L165,70" fill="${COUL.bois}" stroke="${ENCRE}" stroke-width="2"/><ellipse cx="130" cy="70" rx="35" ry="10" fill="#d6b07c" stroke="${ENCRE}" stroke-width="2"/>`;
    s += cote(180, 70, 180, 160, 'H = 1,25 m') + txt(130, 74, 'S', { c: ENCRE, g: 800, t: 13, a: 'middle' });
    s += txt(130, 176, 'S = 0,250 m²', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    return svg(300, 186, s, 'Cylindre de peuplier totalement immergé dans l\'eau de mer : hauteur 1,25 m, section 0,250 m²');
  }

  /* ---------- Débit : volume S × v Δt ---------- */
  function figDebit() {
    let s = `<path d="M20,40 L300,40 M20,120 L300,120" ${PAROI}/><rect x="20" y="42" width="280" height="76" ${EAU}/>`;
    s += `<rect x="120" y="42" width="120" height="76" fill="${COUL.eauFonce}" opacity=".75"/>`;
    s += `<ellipse cx="240" cy="80" rx="12" ry="38" fill="none" stroke="${ENCRE}" stroke-width="2"/><ellipse cx="120" cy="80" rx="12" ry="38" fill="none" stroke="${ENCRE}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    s += txt(248, 34, 'section S', { c: ENCRE, g: 700, t: 12 }) + txt(180, 86, 'V', { c: ENCRE, g: 800, t: 16, a: 'middle' });
    s += fl(250, 80, 300, 80, COUL.v, { ep: 2.6 }) + nom(282, 72, 'v', '', COUL.v, { t: 15 });
    s += cote(120, 140, 240, 140, 'L = v × Δt', { dx: 0, dy: 18, a: 'middle', t: 12 });
    return svg(320, 170, s, 'Pendant Δt, le fluide avance de L = v × Δt : le volume V = S × L traverse la section S');
  }

  /* ---------- Changement de section ---------- */
  function profil(x, xa, xb, hA, hB) {
    if (x <= xa) return hA;
    if (x >= xb) return hB;
    const t = (x - xa) / (xb - xa);
    return hA + (hB - hA) * (1 - Math.cos(Math.PI * t)) / 2;
  }
  function tuyau(x0, x1, yc, h) {
    const pts = [];
    for (let x = x0; x <= x1 + .1; x += 4) pts.push([x, yc - h(x)]);
    const bas = pts.map(p => [p[0], 2 * yc - p[1]]).reverse();
    return `<path d="${chemin(pts.concat(bas))} Z" ${EAU}/><path d="${chemin(pts)}" ${PAROI}/><path d="${chemin(bas)}" ${PAROI}/>`;
  }
  function figSections() {
    const h = x => profil(x, 130, 190, 42, 16);
    let s = tuyau(10, 320, 80, h);
    s += `<ellipse cx="70" cy="80" rx="8" ry="42" fill="none" stroke="${ENCRE}" stroke-width="1.8"/><ellipse cx="250" cy="80" rx="4" ry="16" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>`;
    s += fl(78, 80, 118, 80, COUL.v, { ep: 2.6 }) + nom(100, 72, 'v', 'A', COUL.v, { t: 14 });
    s += fl(256, 80, 316, 80, COUL.v, { ep: 2.6 }) + nom(286, 72, 'v', 'B', COUL.v, { t: 14 });
    s += ti(70, 140, 'section S', 'A', { a: 'middle' }) + ti(250, 116, 'section S', 'B', { a: 'middle' });
    return svg(330, 152, s, 'Conduite dont la section diminue de S_A à S_B : la vitesse passe de v_A à v_B, plus grande');
  }

  /* ---------- Lignes de courant ---------- */
  function figLignes() {
    const h = x => profil(x, 120, 200, 50, 24);
    let s = tuyau(10, 320, 80, h);
    [-.8, -.4, 0, .4, .8].forEach(e => {
      const pts = [];
      for (let x = 14; x <= 312; x += 4) pts.push([x, 80 + e * h(x)]);
      s += flc(pts, COUL.ligne, { ep: 1.6, lt: 8 });
    });
    s += fl(60, 18, 200, 18, ENCRE2, { ep: 1.6 }) + txt(130, 12, 'sens de l\'écoulement', { c: ENCRE2, g: 700, t: 11, a: 'middle' });
    return svg(330, 140, s, 'Lignes de courant dans une conduite qui se resserre : elles suivent le mouvement du fluide et se rapprochent dans la partie étroite');
  }

  /* ---------- Ligne de courant entre A et B (Bernoulli) ---------- */
  function figBernoulli() {
    // conduite qui monte : axe de A (z_A) à B (z_B)
    const yc = x => (x < 120 ? 150 : x > 200 ? 70 : 150 - 80 * (1 - Math.cos(Math.PI * (x - 120) / 80)) / 2);
    const pts = [], bas = [];
    for (let x = 40; x <= 300; x += 4) { pts.push([x, yc(x) - 22]); bas.push([x, yc(x) + 22]); }
    let s = `<path d="${chemin(pts.concat(bas.slice().reverse()))} Z" ${EAU}/><path d="${chemin(pts)}" ${PAROI}/><path d="${chemin(bas)}" ${PAROI}/>`;
    const lc = [];
    for (let x = 70; x <= 280; x += 4) lc.push([x, yc(x) + 4]);
    s += flc(lc, COUL.v, { ep: 1.8, lt: 9 }) + txt(150, 176, 'ligne de courant', { c: COUL.v, g: 700, t: 11 });
    s += croix(80, yc(80) + 4) + txt(80, yc(80) - 6, 'A', { c: ENCRE, g: 800, t: 13, a: 'middle' });
    s += croix(250, yc(250) + 4) + txt(250, yc(250) - 6, 'B', { c: ENCRE, g: 800, t: 13, a: 'middle' });
    // axe z et altitudes
    s += fl(18, 200, 18, 22, ENCRE, { ep: 1.6 }) + txt(26, 28, 'z', { c: ENCRE, g: 800, t: 13 });
    s += pointilles(18, yc(80) + 4, 76, yc(80) + 4) + ti(-4, yc(80) + 8, 'z', 'A');
    s += pointilles(18, yc(250) + 4, 246, yc(250) + 4) + ti(-4, yc(250) + 8, 'z', 'B');
    s += ti(80, 196, 'P', 'A', { c: COUL.pres, g: 800, a: 'middle' }) + ti(250, 114, 'P', 'B', { c: COUL.pres, g: 800, a: 'middle' });
    return `<div class="mf-fig-cadre"><svg viewBox="-12 0 330 206" class="mf-figure" style="max-width:420px" role="img" aria-label="Ligne de courant de A, à l'altitude z_A et à la pression P_A, jusqu'à B, plus haut, à l'altitude z_B et à la pression P_B">${s}</svg></div>`;
  }

  /* ---------- Vidange par un trou ---------- */
  function figVidange(o) {
    o = Object.assign({ hTrou: 'milieu', h: 'h' }, o);
    const yb = 200, yS = 50, x0 = 60, x1 = 200, yT = o.hTrou === 'bas' ? 186 : 125;
    let s = `<rect x="${x0}" y="${yS}" width="${x1 - x0}" height="${yb - yS}" ${EAU}/>`;
    s += `<path d="M${x0},30 L${x0},${yb} L${x1},${yb} L${x1},${yT + 5} M${x1},${yT - 5} L${x1},30" ${PAROI}/>`;
    s += `<line x1="${x0}" y1="${yS}" x2="${x1}" y2="${yS}" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    // jet : parabole depuis le trou
    const jet = [];
    for (let t = 0; t <= 1.001; t += .05) jet.push([x1 + 70 * t, yT + 70 * t * t * (o.hTrou === 'bas' ? .2 : .9)]);
    s += `<path d="${chemin(jet)}" fill="none" stroke="${COUL.eauBord}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
    s += fl(x1 + 2, yT, x1 + 44, yT, COUL.v, { ep: 2.6 }) + nom(x1 + 28, yT - 8, 'v', 'B', COUL.v, { t: 14 });
    // ligne de courant de A à B
    const lc = [];
    for (let t = 0; t <= 1.001; t += .05) lc.push([110 + 86 * Math.sin(t * Math.PI / 2), yS + 2 + (yT - yS - 2) * (1 - Math.cos(t * Math.PI / 2))]);
    s += flc(lc, COUL.v, { ep: 1.6, lt: 8, tirets: true });
    s += croix(110, yS) + txt(110, yS - 8, 'A (P₀)', { c: ENCRE, g: 800, t: 12, a: 'middle' });
    s += croix(x1, yT) + txt(x1 - 8, yT + 22, 'B (P₀)', { c: ENCRE, g: 800, t: 12, a: 'end' });
    s += fl(24, yb + 6, 24, 18, ENCRE, { ep: 1.6 }) + txt(32, 24, 'z', { c: ENCRE, g: 800, t: 13 }) + (o.hTrou === 'bas' ? '' : txt(14, yb + 4, '0', { c: ENCRE, g: 700, t: 11, a: 'end' }));   // trou au fond : « 0 » se confondrait avec z_B
    s += pointilles(24, yS, x0, yS) + ti(2, yS + 4, 'z', 'A') + pointilles(24, yT, x0, yT) + ti(2, yT + 4, 'z', 'B');
    s += cote(44, yS, 44, yT, o.h, { dx: 4 });
    return svg(300, 214, s, `Réservoir d'eau : A à la surface libre, B au niveau du trou, tous deux à la pression atmosphérique P₀ ; ${o.h} est la hauteur d'eau au-dessus du trou`);
  }

  /* ---------- Conduite horizontale qui se resserre (effet Venturi) ---------- */
  function figVenturi(o) {
    o = Object.assign({ tubes: true }, o);
    const yc = 150, h = x => (x < 160 ? profil(x, 110, 160, 40, 16) : profil(x, 200, 250, 16, 40));
    let s = tuyau(10, 330, yc, h);
    if (o.tubes) {
      [[70, 40, 'A'], [180, 16, 'B']].forEach(([x, hh, n], i) => {
        const niv = i ? 74 : 30;
        s += `<rect x="${x - 7}" y="${niv}" width="14" height="${yc - hh - niv}" ${EAU}/><path d="M${x - 7},20 L${x - 7},${yc - hh} M${x + 7},20 L${x + 7},${yc - hh}" ${PAROI}/>`;
        s += `<line x1="${x - 7}" y1="${niv}" x2="${x + 7}" y2="${niv}" stroke="${COUL.eauBord}" stroke-width="2"/>`;
      });
      s += pointilles(77, 30, 240, 30) + cote(230, 30, 230, 74, '', {}) + `<text x="238" y="56" font-size="12" font-weight="800" fill="${COUL.pres}" font-family="${MF.POLICE}">P<tspan dy="3.6" font-size="8.4">A</tspan><tspan dy="-3.6"> − P</tspan><tspan dy="3.6" font-size="8.4">B</tspan></text>`;
      s += pointilles(187, 74, 230, 74);
    }
    s += croix(70, yc) + txt(60, yc + 4, 'A', { c: ENCRE, g: 800, t: 13, a: 'end' }) + fl(78, yc, 118, yc, COUL.v, { ep: 2.6 }) + nom(100, yc + 26, 'v', 'A', COUL.v, { t: 14 });
    s += croix(180, yc) + txt(180, yc + 30, 'B', { c: ENCRE, g: 800, t: 13, a: 'middle' }) + fl(186, yc, 240, yc, COUL.v, { ep: 2.6 });
    s += nom(222, yc - 22, 'v', 'B', COUL.v, { t: 14 });
    s += ti(20, yc + 64, 'S', 'A') + `<text x="150" y="${yc + 64}" font-size="12" font-weight="700" fill="${ENCRE}" font-family="${MF.POLICE}">S<tspan dy="3.6" font-size="8.4">B</tspan><tspan dy="-3.6"> &lt; S</tspan><tspan dy="3.6" font-size="8.4">A</tspan></text>`;
    return svg(340, o.tubes ? 226 : 226, s, 'Conduite horizontale qui se resserre de A à B : la vitesse augmente (v_B > v_A) et la pression diminue (P_B < P_A), le niveau du tube vertical en B est plus bas');
  }

  /* ---------- Liquide au repos ---------- */
  function figStatique() {
    let s = `<rect x="70" y="20" width="160" height="170" rx="6" ${EAU}/>` + txt(150, 44, 'Liquide (ρ)', { c: COUL.eauBord, g: 800, t: 13, a: 'middle' });
    s += croix(120, 80) + txt(130, 84, 'A (P₁)', { c: ENCRE, g: 800, t: 12 }) + croix(170, 150) + txt(180, 154, 'B (P₂)', { c: ENCRE, g: 800, t: 12 });
    s += fl(30, 200, 30, 10, ENCRE, { ep: 1.6 }) + txt(38, 16, 'z', { c: ENCRE, g: 800, t: 13 });
    s += pointilles(30, 80, 116, 80) + txt(22, 84, 'z₁', { c: ENCRE, g: 700, t: 12, a: 'end' }) + pointilles(30, 150, 166, 150) + txt(22, 154, 'z₂', { c: ENCRE, g: 700, t: 12, a: 'end' });
    s += fl(260, 80, 260, 140, ENCRE, { ep: 2.4 }) + nom(276, 116, 'g', '', ENCRE, { t: 15 });
    return svg(300, 206, s, 'Liquide au repos : A à l\'altitude z₁ et à la pression P₁, B plus bas à l\'altitude z₂ et à la pression P₂');
  }

  /* ---------- Applications de la statique ---------- */
  function figBarometre() {
    let s = `<rect x="30" y="150" width="200" height="50" fill="#c8ccd2"/><path d="M30,130 L30,200 L230,200 L230,130" ${PAROI}/>` + txt(130, 190, 'mercure', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    s += `<rect x="110" y="40" width="24" height="132" fill="#c8ccd2"/><path d="M110,172 L110,24 Q122,14 134,24 L134,172" ${PAROI}/>`;
    s += txt(146, 36, 'vide : P ≈ 0', { c: ENCRE2, g: 700, t: 11 }) + croix(122, 40) + txt(104, 46, 'A', { c: ENCRE, g: 800, t: 12, a: 'end' });
    s += croix(70, 150) + txt(58, 146, 'B', { c: ENCRE, g: 800, t: 12, a: 'end' }) + fl(70, 100, 70, 142, COUL.F, { ep: 2 }) + ti(56, 94, 'P', 'atm', { c: COUL.pres, g: 800 });
    s += pointilles(134, 150, 200, 150) + pointilles(134, 40, 200, 40) + cote(192, 40, 192, 150, 'h');
    return svg(250, 210, s, 'Baromètre à mercure : la hauteur h de mercure dans le tube mesure la pression atmosphérique, P_atm = ρ g h');
  }
  function figManometre() {
    let s = `<rect x="20" y="60" width="90" height="70" rx="6" fill="#efeae0" stroke="${COUL.paroi}" stroke-width="2.4"/>` + txt(65, 100, 'gaz : P', { c: ENCRE, g: 800, t: 13, a: 'middle' });
    s += `<path d="M110,110 L150,110 L150,160 Q150,178 168,178 L182,178 Q200,178 200,160 L200,30" fill="none" stroke="${COUL.paroi}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<path d="M150,140 L150,160 Q150,178 168,178 L182,178 Q200,178 200,160 L200,70" fill="none" stroke="${COUL.eauFonce}" stroke-width="8" stroke-linejoin="round"/>`;
    s += pointilles(150, 140, 230, 140) + pointilles(200, 70, 230, 70) + cote(226, 70, 226, 140, 'h') + ti(192, 20, 'P', 'atm', { c: COUL.pres, g: 800 });
    return svg(260, 196, s, 'Manomètre en U : la dénivellation h du liquide mesure la différence entre la pression du gaz et la pression atmosphérique');
  }
  function figSurfaceLibre() {
    // récipient relié par le bas à un tube incliné (bec) : même niveau de surface libre
    let s = `<rect x="31" y="90" width="138" height="89" ${EAU}/><path d="M169,150 L169,179 L180,179 L232,90 L210,90 L169,150 Z" ${EAU}/>`;
    s += `<path d="M30,50 L30,180 L180,180 L246,66 M170,50 L170,150 L226,66" ${PAROI}/>`;
    s += pointilles(20, 90, 262, 90, COUL.eauBord) + txt(40, 44, 'air', { c: ENCRE2, g: 700, t: 12 }) + txt(100, 140, 'eau', { c: COUL.eauBord, g: 800, t: 13, a: 'middle' });
    return svg(270, 190, s, 'Récipient et son bec : la surface libre de l\'eau est au même niveau, horizontale, dans le récipient et dans le bec');
  }

  /* ---------- Applications de l'effet Venturi ---------- */
  // tuyau bordé le long d'un chemin SVG (trait large de la couleur de la paroi, puis trait plus fin de la couleur du tuyau)
  // partie d'un contour fermé située sous le niveau yl (y vers le bas) : surface d'un liquide
  function sousNiveau(pts, yl) {
    const res = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      if (p[1] >= yl) res.push(p);
      if ((p[1] - yl) * (q[1] - yl) < 0) res.push([p[0] + (q[0] - p[0]) * (yl - p[1]) / (q[1] - p[1]), yl]);
    });
    return res;
  }
  const tuyauSvg = (d, e, coul) => `<path d="${d}" fill="none" stroke="${COUL.paroi}" stroke-width="${e + 3}"/><path d="${d}" fill="none" stroke="${coul}" stroke-width="${e}"/>`;
  function figPulve() {
    // poire raccordée au tube d'air (forme en poire : ellipse prolongée par un col)
    const pc = [], a0 = .55, cx = 50, rx = 26, ry = 21;
    for (let i = 0; i <= 40; i++) { const a = a0 + (2 * Math.PI - 2 * a0) * i / 40; pc.push([cx + rx * Math.cos(a), 62 + ry * Math.sin(a)]); }
    let s = `<path d="M84,54 L${chemin(pc).slice(1)} L84,70" fill="#e7e2ef" stroke="${ENCRE2}" stroke-width="2"/>` + txt(48, 66, 'poire', { c: ENCRE2, g: 700, t: 12, a: 'middle' });
    // doigt qui appuie sur la poire
    s += `<rect x="42" y="8" width="16" height="34" rx="8" fill="#efd5bd" stroke="${ENCRE2}" stroke-width="1.6"/><rect x="45" y="30" width="10" height="9" rx="3" fill="#f8ebdf" stroke="${ENCRE3}"/>`;
    s += fl(30, 14, 30, 36, ENCRE2, { ep: 1.6, lt: 7 });
    // flacon de parfum rond à fond plat (centre (177 ; 160,8), rayon 44), col court, bague, tête du vaporisateur
    const corps = MF.flaconRond(177, 160.8, 44, 13, 104, 196);
    s += `<path d="${chemin(corps)}" fill="${COUL.air}"/>`;
    // liquide : partie du contour sous la surface libre (y = 160)
    s += `<path d="${chemin(sousNiveau(corps, 160))} Z" ${EAU}/><line x1="133.5" y1="160" x2="220.5" y2="160" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    s += `<path d="${chemin(corps)}" ${PAROI}/>`;
    const reflet = [];
    for (let a = 2.6; a <= 3.75; a += .05) reflet.push([177 + 36 * Math.cos(a), 160.8 - 36 * Math.sin(a)]);
    s += `<line x1="152" y1="191" x2="202" y2="191" stroke="${COUL.paroi}" stroke-width="1.4" opacity=".45"/><path d="${chemin(reflet)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`;
    s += `<rect x="158" y="96" width="38" height="12" rx="2" fill="#cfcac0" stroke="${COUL.paroi}" stroke-width="1.8"/><rect x="167" y="68" width="20" height="28" rx="2" fill="#e8e5df" stroke="${COUL.paroi}" stroke-width="1.6"/>`;
    // tube d'air qui se resserre en B, au-dessus du tube plongeur
    const h = x => (x < 176 ? profil(x, 140, 168, 8, 4) : profil(x, 184, 220, 4, 6)), haut = [], bas = [];
    for (let x = 84; x <= 236.1; x += 4) { haut.push([x, 62 - h(x)]); bas.push([x, 62 + h(x)]); }
    s += `<path d="${chemin(haut.concat(bas.slice().reverse()))} Z" fill="${COUL.air}"/><path d="${chemin(haut)}" ${PAROI}/><path d="${chemin(bas.filter(p => p[0] < 172))}" ${PAROI}/><path d="${chemin(bas.filter(p => p[0] > 180))}" ${PAROI}/>`;
    // tube plongeur rempli de liquide jusqu'en B
    s += `<rect x="172.5" y="66" width="9" height="126" fill="${COUL.eau}" stroke="${COUL.paroi}" stroke-width="1.6"/>`;
    s += fl(100, 62, 134, 62, COUL.v, { ep: 2.2 }) + nom(116, 48, 'v', 'A', COUL.v, { t: 13 }) + fl(184, 62, 230, 62, COUL.v, { ep: 2.8 }) + nom(208, 46, 'v', 'B', COUL.v, { t: 13 });
    s += croix(177, 62) + txt(164, 84, 'B', { c: ENCRE, g: 800, t: 12, a: 'end' });
    s += fl(196, 156, 196, 126, COUL.eauBord, { ep: 2 }) + ti(130, 210, 'liquide (P', 'atm', { c: COUL.pres }, ')');
    for (let k = 0; k < 9; k++) s += `<circle cx="${244 + (k % 3) * 14 + k * 2}" cy="${54 + ((k * 7) % 18)}" r="${2 + (k % 2)}" fill="${COUL.eauBord}" opacity=".6"/>`;
    return svg(300, 214, s, 'Pulvérisateur de parfum : en appuyant sur la poire, l\'air passe vite en B au-dessus du tube plongeur ; sa pression y devient plus faible que la pression atmosphérique : le liquide monte et est pulvérisé');
  }
  function figTrompe() {
    // même dessin que le simulateur (unités du monde du simulateur, y vers le haut) : X = (x + 6) × k, Y = (120 − y) × k
    const k = 2.1, P = ([x, y]) => [(x + 6) * k, (120 - y) * k], C = pts => chemin(pts.map(P));
    const METAL = '#cfcac0', TUYAU = '#b9b3a8', VERRE = '#f3f1ec';
    const bz = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]; });
    const tuyau = (pts, e, coul) => tuyauSvg(C(pts), e * k, coul);
    const boite = (x0, y0, x1, y1, r, rempl, ep) => { const [a, b] = P([x0, y1]), [c, d] = P([x1, y0]); return `<rect x="${f1(a)}" y="${f1(b)}" width="${f1(c - a)}" height="${f1(d - b)}" rx="${f1(r * k)}" fill="${rempl}" stroke="${COUL.paroi}" stroke-width="${ep}"/>`; };
    const rond = (x, y, r, rempl, o) => { const [a, b] = P([x, y]); return `<circle cx="${f1(a)}" cy="${f1(b)}" r="${r}" fill="${rempl}"${o || ''}/>`; };
    // robinet : arrivée d'eau, corps, bec recourbé vers le bas
    let s = tuyau([[-6, 100.5], [7, 100.5]], 4, METAL) + tuyau([[15, 100.5], [17.5, 100.5]].concat(bz([17.5, 100.5], [20, 100.5], [20, 97.5], 8), [[20, 93.5]]), 4, METAL);
    s += boite(5.5, 96.5, 16.5, 104.5, 2, METAL, 2) + boite(9.6, 104.2, 12.4, 106, .4, METAL, 1.6);
    // manette levée (robinet ouvert)
    const phi = Math.PI - .75 * Math.PI / 2, [pa, pb] = P([11, 106]), [ma, mb] = P([11 + 9 * Math.cos(phi), 106 + 9 * Math.sin(phi)]);
    s += `<line x1="${f1(pa)}" y1="${f1(pb)}" x2="${f1(ma)}" y2="${f1(mb)}" stroke="${ENCRE2}" stroke-width="${f1(2.2 * k)}" stroke-linecap="round"/>`;
    s += `<circle cx="${f1(ma)}" cy="${f1(mb)}" r="${f1(2.2 * k)}" fill="${COUL.P}"/><circle cx="${f1(pa)}" cy="${f1(pb)}" r="${f1(1.5 * k)}" fill="${ENCRE2}"/>`;
    s += txt(...P([23, 100]), 'robinet', { c: ENCRE2, g: 700, t: 11 });
    // raccord en caoutchouc entre le bec et la trompe
    s += `<path d="${C([[17.4, 93.8], [22.6, 93.8], [26.8, 89.5], [13.2, 89.5]])} Z" fill="${TUYAU}" stroke="${COUL.paroi}" stroke-width="1.6"/>`;
    // corps de la trompe (axe x = 20) : large, rétrécissement en B (y = 56), puis tube de sortie
    const r = y => (y > 56 ? profil(-y, -74, -62, 6, 2.5) : profil(-y, -52, -40, 2.5, 5)), g = [], d = [];
    for (let y = 89.5; y >= 4 - 1e-9; y -= 1.5) { g.push([20 - r(y), y]); d.push([20 + r(y), y]); }
    s += `<path d="${C(g.concat(d.slice().reverse()))} Z" ${EAU}/><path d="${C(g)}" ${PAROI}/><path d="${C(d.filter(p => p[1] > 57.6))}" ${PAROI}/><path d="${C(d.filter(p => p[1] < 54.4))}" ${PAROI}/>`;
    // eau qui sort en bas
    s += `<path d="${C([[16, 4], [24, 4], [24, -2], [16, -2]])} Z" ${EAU}/>`;
    // bras latéral vers la fiole
    s += `<path d="${C([[22.4, 57.6], [50, 57.6], [50, 54.4], [22.4, 54.4]])} Z" fill="${COUL.air}"/><path d="${C([[22.4, 57.6], [50, 57.6]])} M${C([[22.4, 54.4], [50, 54.4]]).slice(1)}" stroke="${COUL.paroi}" stroke-width="2"/>`;
    // fiole à vide : sortie latérale horizontale (verre), tuyau à vide enfilé dessus (bout renforcé)
    const FX = 80;
    s += tuyau([[FX - 4.5, 38], [FX - 13, 38]], 2.2, VERRE);
    s += tuyau(bz([50, 56], [58, 56], [58, 47], 10).concat(bz([58, 47], [58, 38], [66, 38], 10), [[FX - 8, 38]]), 3, TUYAU);
    s += tuyau([[FX - 11.5, 38], [FX - 8, 38]], 3.8, TUYAU);
    // contour de la fiole (fond large, paroi conique, col), liquide déjà filtré au fond
    const fiole = [[FX - 4.5, 42], [FX - 4.5, 32], [FX - 15, 11]].concat(bz([FX - 15, 11], [FX - 16.5, 8], [FX - 13, 8], 6).slice(1), bz([FX + 13, 8], [FX + 16.5, 8], [FX + 15, 11], 6), [[FX + 4.5, 32], [FX + 4.5, 42]]);
    s += `<path d="${C(fiole)}" fill="${VERRE}"/>`;
    const filtrat = sousNiveau(fiole.map(P), P([0, 12])[1]);
    s += `<path d="${chemin(filtrat)} Z" fill="${COUL.eauFonce}"/><path d="${C([[FX - 13.1, 12], [FX + 13.1, 12]])}" stroke="${COUL.eauBord}" stroke-width="2"/>`;
    s += `<path d="${C(fiole)}" fill="none" stroke="${COUL.paroi}" stroke-width="2.4" stroke-linejoin="round"/>`;
    // gouttes qui tombent de la tige de l'entonnoir
    [32, 24, 16].forEach(y => { s += rond(FX, y, 2.2, COUL.eauBord); });
    // entonnoir Büchner sur un bouchon conique, sa tige dans le col ; liquide au-dessus du filtre
    s += boite(FX - 1.3, 36, FX + 1.3, 50, 0, '#fdfcf9', 1.6) + `<path d="${C([[FX - 4.2, 41], [FX + 4.2, 41], [FX + 5.8, 46.5], [FX - 5.8, 46.5]])} Z" fill="#6f6a62"/>`;
    const entonnoir = C([[FX - 1.3, 50], [FX - 10.5, 54], [FX - 10.5, 64], [FX + 10.5, 64], [FX + 10.5, 54], [FX + 1.3, 50]]) + ' Z';
    s += `<path d="${entonnoir}" fill="#fdfcf9"/><path d="${C([[FX - 10.5, 59.1], [FX + 10.5, 59.1], [FX + 10.5, 55.6], [FX - 10.5, 55.6]])} Z" fill="${COUL.eauFonce}"/>`;
    s += `<path d="${C([[FX - 10.5, 59.1], [FX + 10.5, 59.1]])}" stroke="${COUL.eauBord}" stroke-width="2"/><path d="${entonnoir}" fill="none" stroke="${COUL.paroi}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<path d="${C([[FX - 10.5, 55.6], [FX + 10.5, 55.6]])}" stroke="${COUL.paroi}" stroke-width="1.4"/>`;
    for (let i = -4; i <= 4; i++) s += rond(FX + i * 2.1, 54.8, 1, ENCRE3);
    s += txt(...P([FX, 67]), 'entonnoir Büchner', { c: ENCRE2, g: 700, t: 11, a: 'middle' }) + txt(...P([FX, 1]), 'fiole à vide', { c: ENCRE2, g: 700, t: 11, a: 'middle' });
    // bulles d'air aspirées : dans le bras, puis entraînées par l'eau
    [[44, 56], [34, 56], [20.8, 48], [19.2, 40], [20.8, 32], [19.6, 24], [20.6, 16]].forEach(([x, y]) => { s += rond(x, y, 3, '#ffffff', ` stroke="${COUL.eauBord}" stroke-width="1.2"`); });
    // vitesses en A et en B, point B, air aspiré
    s += fl(...P([20, 84]), ...P([20, 76]), COUL.v, { ep: 2.2 }) + nom(...P([11, 79]), 'v', 'A', COUL.v, { t: 13 });
    s += fl(...P([20, 56]), ...P([20, 34]), COUL.v, { ep: 2.8 }) + nom(...P([11, 44]), 'v', 'B', COUL.v, { t: 13 });
    s += croix(...P([20, 56])) + txt(...P([14, 54.5]), 'B', { c: ENCRE, g: 800, t: 12, a: 'end' });
    s += fl(...P([48, 51]), ...P([33, 51]), ENCRE2, { ep: 1.6 }) + txt(...P([28, 46]), 'air aspiré', { c: ENCRE2, g: 700, t: 11 });
    return svg(f1(110 * k), f1(122 * k), s, 'Trompe à eau branchée sur le robinet : l\'eau accélère dans le rétrécissement B, sa pression baisse sous la pression atmosphérique : l\'air de la fiole à vide (entonnoir Büchner sur le dessus, sortie latérale reliée à la trompe par un tuyau) est aspiré, et le liquide de l\'entonnoir est aspiré dans la fiole');
  }
  // profil d'aile (forme approchée, bord d'attaque à droite comme sur la figure du cours)
  function aile(x0, y0, L, e) {
    const pts = [], bas = [];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40, x = x0 + L * (1 - t);
      const ep = e * 2.4 * Math.sqrt(t) * (1 - t), cambrure = e * .9 * Math.sin(Math.PI * t);
      pts.push([x, y0 - cambrure - ep]); bas.push([x, y0 - cambrure * .35 + ep * .25]);
    }
    return `<path d="${chemin(pts.concat(bas.reverse()))} Z" fill="#d7d3cc" stroke="${ENCRE2}" stroke-width="2"/>`;
  }
  function figAile() {
    let s = '';
    // lignes de courant : resserrées au-dessus, écartées en dessous
    [[-58, 1], [-40, 1.25], [-26, 1.55]].forEach(([dy, k]) => {
      const pts = [];
      for (let x = 340; x >= 10; x -= 5) { const b = Math.exp(-Math.pow((x - 170) / 110, 2)); pts.push([x, 110 + dy - b * (22 * k)]); }
      s += flc(pts, COUL.ligne, { ep: 1.5, lt: 8 });
    });
    [[30, 1], [52, 1]].forEach(([dy]) => {
      const pts = [];
      for (let x = 340; x >= 10; x -= 5) { const b = Math.exp(-Math.pow((x - 170) / 110, 2)); pts.push([x, 110 + dy - b * 6]); }
      s += flc(pts, COUL.ligne, { ep: 1.5, lt: 8 });
    });
    s += aile(70, 112, 210, 16);
    s += txt(100, 30, 'dessus (extrados) : v grande, P faible', { c: ENCRE, g: 700, t: 11 }) + txt(100, 196, 'dessous (intrados) : v plus petite, P plus grande', { c: ENCRE, g: 700, t: 11 });
    s += fl(170, 104, 170, 40, COUL.pi, { ep: 3, lt: 11 }) + txt(178, 56, 'portance', { c: COUL.pi, g: 800, t: 12 });
    s += fl(345, 170, 290, 170, COUL.v, { ep: 2.4 }) + txt(318, 160, 'air', { c: COUL.v, g: 700, t: 11, a: 'middle' });
    return svg(360, 206, s, 'Aile d\'avion dans le courant d\'air : les lignes de courant se resserrent au-dessus, l\'air y va plus vite et la pression est plus faible qu\'en dessous : la portance est dirigée vers le haut');
  }

  /* ---------- Exercices ---------- */
  // ex. 1 : balance, couronne en alliage et lingot d'or immergés
  function figEx1() {
    let s = `<path d="M150,10 L150,30" stroke="${ENCRE2}" stroke-width="3"/><path d="M140,10 L160,10 L150,22 Z" fill="#b0177f"/><line x1="40" y1="30" x2="260" y2="30" stroke="${ENCRE2}" stroke-width="3"/>`;
    s += `<line x1="60" y1="30" x2="60" y2="104" stroke="${ENCRE3}" stroke-width="1.2"/><line x1="240" y1="30" x2="240" y2="112" stroke="${ENCRE3}" stroke-width="1.2"/>`;
    [[60, 'Couronne en alliage'], [240, '2,00 kg d\'or massif']].forEach(([x, t], i) => {
      s += `<rect x="${x - 46}" y="92" width="92" height="50" ${EAU}/><path d="M${x - 46},70 L${x - 46},142 L${x + 46},142 L${x + 46},70" ${PAROI}/>`;
      s += i ? `<circle cx="${x}" cy="118" r="11" fill="#e3b341" stroke="${ENCRE}" stroke-width="1.5"/>` : `<path d="M${x - 16},122 L${x - 16},104 L${x - 8},112 L${x},100 L${x + 8},112 L${x + 16},104 L${x + 16},122 Z" fill="#e3b341" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += txt(x, 160, t, { c: ENCRE, g: 700, t: 11, a: 'middle' });
    });
    s += txt(150, 48, 'balance', { c: ENCRE2, g: 700, t: 11, a: 'middle' });
    return svg(300, 168, s, 'Balance : à gauche la couronne en alliage, à droite 2,00 kg d\'or massif, chacun immergé dans un récipient d\'eau');
  }
  // ex. 3 : jet d'eau vertical, points 1 (sortie) et 2 (sommet)
  function figEx3() {
    let s = `<line x1="20" y1="190" x2="200" y2="190" stroke="${ENCRE2}" stroke-width="2"/><path d="M100,190 C98,120 96,60 100,22" fill="none" stroke="${COUL.eauBord}" stroke-width="8" opacity=".45" stroke-linecap="round"/>`;
    s += croix(100, 186) + ti(112, 182, '1 : sortie, v₁ = 375 km·h⁻¹, P₁ = P', 'atm', { t: 11 });
    s += croix(100, 22) + ti(112, 26, '2 : sommet, v₂ = 0, P₂ = P', 'atm', { t: 11 });
    s += fl(40, 196, 40, 12, ENCRE, { ep: 1.6 }) + txt(48, 18, 'z', { c: ENCRE, g: 800, t: 13 }) + cote(70, 186, 70, 22, 'h', { dx: -16 });
    return svg(340, 206, s, 'Jet d\'eau vertical : point 1 à la sortie (z = 0), point 2 au sommet du jet, à la hauteur h');
  }
  // ex. 4 : réservoir de hauteur H, conduite forcée qui descend encore de H
  function figEx4() {
    let s = `<rect x="70" y="30" width="150" height="70" ${EAU}/><path d="M70,14 L70,100 L220,100 L220,90 M220,72 L220,14" ${PAROI}/>`;
    s += `<path d="M220,72 L250,72 L310,160 L350,160 L350,170 L304,170 L244,90 L220,90" ${EAU} stroke="${COUL.paroi}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<line x1="70" y1="30" x2="220" y2="30" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    s += croix(145, 30) + txt(145, 22, 'A (P₀)', { c: ENCRE, g: 800, t: 12, a: 'middle' }) + croix(240, 81) + txt(240, 64, 'B', { c: ENCRE, g: 800, t: 12, a: 'middle' }) + croix(350, 165) + txt(356, 156, 'C (P₀)', { c: ENCRE, g: 800, t: 12 });
    s += pointilles(30, 30, 70, 30) + pointilles(30, 100, 70, 100) + pointilles(30, 170, 300, 170);
    s += cote(42, 30, 42, 100, 'H', { dx: -14 }) + cote(42, 100, 42, 170, 'H', { dx: -14 });
    return svg(400, 186, s, 'Réservoir contenant une hauteur H d\'eau ; la conduite forcée part du fond (point B) et descend encore de H jusqu\'à la sortie C ; A est à la surface de l\'eau');
  }
  // ex. 5 : vue aérienne des immeubles et de la place
  function figEx5() {
    let s = `<rect x="70" y="20" width="110" height="60" rx="4" fill="#ddd3c2" stroke="${ENCRE2}"/>` + txt(125, 54, 'Immeuble 1', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    s += `<rect x="70" y="150" width="110" height="60" rx="4" fill="#ddd3c2" stroke="${ENCRE2}"/>` + txt(125, 184, 'Immeuble 2', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    s += `<rect x="230" y="44" width="110" height="60" rx="4" fill="#ddd3c2" stroke="${ENCRE2}"/>` + txt(285, 78, 'Immeuble 4', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    s += `<rect x="230" y="134" width="110" height="60" rx="4" fill="#ddd3c2" stroke="${ENCRE2}"/>` + txt(285, 168, 'Immeuble 3', { c: ENCRE, g: 700, t: 12, a: 'middle' });
    [100, 115, 130].forEach((y, k) => {
      const pts = [];
      for (let x = 10; x <= 380; x += 5) { const t = Math.min(1, Math.max(0, (x - 180) / 50)); pts.push([x, y + (119 - y) * .3 * (1 - Math.cos(Math.PI * t)) / 2 * (k === 1 ? 0 : 1) + (k === 0 ? 8 : k === 2 ? -8 : 0) * (1 - Math.cos(Math.PI * t)) / 2]); }
      s += flc(pts, COUL.v, { ep: 1.6, lt: 8 });
    });
    s += croix(40, 115) + txt(40, 106, 'A', { c: ENCRE, g: 800, t: 12, a: 'middle' }) + croix(290, 119) + txt(296, 112, 'B', { c: ENCRE, g: 800, t: 12 });
    s += cote(195, 80, 195, 150, '') + ti(200, 124, 'd', 'A') + cote(352, 104, 352, 134, '') + ti(357, 124, 'd', 'B');
    s += txt(10, 92, 'vent', { c: COUL.v, g: 700, t: 11 });
    return svg(390, 220, s, 'Vue aérienne : le vent passe entre les immeubles 1 et 2, séparés de d_A = 80,0 m, puis entre les immeubles 3 et 4, séparés de d_B = 60,0 m');
  }
  // ex. 6 : sonde de Pitot, tube en U à mercure
  function figEx6() {
    let s = `<path d="M10,24 L300,24 Q352,24 352,92 Q352,160 300,160 L10,160" fill="#f1eee8" stroke="${ENCRE2}" stroke-width="2"/>`;
    // tube venant du nez A, branche gauche du U ; branche droite reliée au flanc B
    const tube = `M346,46 L90,46 L90,124 Q90,142 108,142 L122,142 Q140,142 140,124 L140,96 L220,96 L220,160`;
    s += `<path d="${tube}" fill="none" stroke="${COUL.paroi}" stroke-width="12" stroke-linejoin="round"/><path d="${tube}" fill="none" stroke="#fbfaf7" stroke-width="7" stroke-linejoin="round"/>`;
    // mercure : plus bas côté A′ (pression plus grande), plus haut côté B′
    s += `<path d="M90,122 L90,124 Q90,142 108,142 L122,142 Q140,142 140,124 L140,106" fill="none" stroke="#9aa0a8" stroke-width="7"/>`;
    s += croix(346, 46) + txt(338, 38, 'A', { c: ENCRE, g: 800, t: 12, a: 'end' }) + croix(220, 160) + txt(228, 176, 'B', { c: ENCRE, g: 800, t: 12 });
    s += txt(80, 126, 'A′', { c: ENCRE, g: 800, t: 12, a: 'end' }) + txt(150, 110, 'B′', { c: ENCRE, g: 800, t: 12 });
    s += pointilles(60, 122, 90, 122) + pointilles(60, 106, 140, 106) + cote(56, 106, 56, 122, '') + txt(48, 118, 'h', { c: ENCRE, g: 800, t: 12, a: 'end' });
    s += txt(160, 136, 'mercure', { c: ENCRE2, g: 700, t: 11 });
    s += pointilles(352, 46, 392, 46) + croix(392, 46) + txt(392, 36, 'A₀', { c: ENCRE, g: 800, t: 12, a: 'middle' });
    s += pointilles(226, 160, 392, 160) + croix(392, 160) + txt(392, 178, 'B₀', { c: ENCRE, g: 800, t: 12, a: 'middle' });
    return svg(410, 186, s, 'Sonde de Pitot : un tuyau débouche en A au nez de la sonde, un second en B sur son flanc ; ils sont reliés à un tube en U contenant du mercure, de dénivellation h entre A′ et B′ ; A₀ et B₀ sont très loin de l\'avion');
  }

  Object.assign(MF, { ti, flc, cote, croix, pointilles, chemin, profil, tuyau, aile, figForce, figBecher, figCylindre, figDebit, figSections, figLignes, figBernoulli, figVidange, figVenturi, figStatique,
    figBarometre, figManometre, figSurfaceLibre, figPulve, figTrompe, figAile, figEx1, figEx3, figEx4, figEx5, figEx6 });
})();
