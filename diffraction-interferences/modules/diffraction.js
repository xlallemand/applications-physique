/* ============================================================
   Animation « diffraction par un obstacle » (module 1), sur un écran.
   Deux situations :
     - Cuve à ondes (vue de dessus) : ondes planes arrivant sur une fente de largeur a ; surface de l'eau calculée par la somme des ondelettes (Huygens) ;
       a / λ de 0,25 à 20 ; droites à ±θ (θ ≈ λ / a) quand a > λ ;
     - Laser : montage vu de dessus (angle très agrandi), écran à D = 2,00 m, puis la figure vue de face
       à l'échelle réelle (règle en mm) : tache centrale de largeur ℓ = 2d, θ = λ / a = tan θ = d / D.
       Fente, fil (même figure qu'une fente de même largeur) ou trou circulaire (tache d'Airy).
       Option lumière blanche. Mode « a à trouver » : a est caché, l'élève mesure ℓ avec A et B.

   DI.simDiffraction(zone)   construit la page (cadre DI.cadre, défis DI.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const NB = '\u00a0';
  const { fmt, el2: svg, fr } = DI;
  const DL = 2.0;                                       // distance obstacle-écran (m)

  function simDiffraction(zone) {
    const bilanHTML = `<div class="di-bilan">
      <div class="cle"><p>La <b>diffraction</b> est le changement de direction de propagation d'une onde qui rencontre une ouverture ou un obstacle, sans changement de longueur d'onde.</p>
        <p>Elle est d'autant plus marquée que la dimension a de l'ouverture est petite${NB}; elle est très importante quand a est de l'ordre de λ ou plus petit.</p></div>
      <div class="cle"><p>Angle de diffraction (demi-angle de la tache centrale, en radian)${NB}:</p><p><b>θ${NB}=${NB}${fr('λ', 'a')}</b>${NB}et${NB}<b>θ${NB}=${NB}tan${NB}θ${NB}=${NB}${fr('d', 'D')}</b> (petits angles), avec ℓ${NB}=${NB}2d la largeur de la tache centrale.</p></div>
      <div class="cle"><p>Un fil donne la même figure qu'une fente de même largeur. En lumière blanche, les bords de la tache sont irisés${NB}: θ dépend de λ.</p></div></div>`;
    const C = DI.cadre(zone, {
      badge: 'MODULE 1 · ANIMATION', titre: 'Diffraction par un obstacle', cls: 'di-proj di-dm di-df',
      bande: '<div class="di-bande" data-a="bande" aria-live="polite"></div>',
      onglets: [
        { id: 'regl', nom: 'Réglages', sections: ['sit', 'regl'] },
        { id: 'mes', nom: 'Mesure', sections: ['mes'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'sit', html: `<div class="di-seg di-sits" data-a="mode"><button type="button" data-m="cuve" aria-pressed="true">Cuve à ondes</button><button type="button" data-m="laser" aria-pressed="false">Laser</button></div>
          <div class="di-seg di-sits" data-a="obst"><button type="button" data-o2="fente" aria-pressed="true">Fente</button><button type="button" data-o2="fil" aria-pressed="false">Fil</button><button type="button" data-o2="trou" aria-pressed="false">Trou</button></div>` },
        { id: 'regl', html: `<div data-a="reglCuve">${[
            DI.reglage({ id: 'lamC', nom: 'Longueur d\'onde λ', min: 0.5, max: 2.0, pas: 0.05, val: 1.0 }),
            DI.reglage({ id: 'aC', nom: 'Largeur a', min: 0.5, max: 10, pas: 0.1, val: 5.0 })].join('')}
            <label class="di-cocher"><input type="checkbox" data-a="optTheta" checked> Droites à ±θ</label></div>
          <div data-a="reglLas" hidden>${[
            DI.reglage({ id: 'lamL', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: 650 }),
            DI.reglage({ id: 'aL', nom: 'Largeur a', min: 20, max: 400, pas: 5, val: 100 })].join('')}
            <label class="di-cocher"><input type="checkbox" data-a="optBlanche"> Lumière blanche</label>
            <p class="di-p">Écran à D${NB}=${NB}2,00${NB}m de l'obstacle.</p>
            <div data-a="horsProg" hidden>${DI.fenetre('Trou : hors programme', 'Ouverture circulaire (hors programme)', `<p>Un trou circulaire de diamètre a donne une tache centrale ronde entourée d'anneaux (tache d'Airy).</p><p>Son demi-angle vaut θ${NB}≈${NB}1,22${NB}×${NB}${fr('λ', 'a')}${NB}: un peu plus que pour une fente de même largeur.</p>`)}</div></div>` },
        { id: 'mes', html: `<p class="di-p">Fais glisser <b>A</b> et <b>B</b> sur la figure vue de face (ils s'arrêtent sur les extinctions) pour mesurer la largeur ℓ de la tache centrale.</p>
          <div class="di-etat" data-a="ab"></div>
          <button type="button" class="btn-primary" data-a="cacher">a à trouver</button>
          <div data-a="trouver"></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML }
      ]
    });
    const $ = C.$, bande = $('bande');

    /* ---------- état ---------- */
    let mode = 'cuve', obst = 'fente', enMarche = !DI.reduit(), phase = 0, cache = null;
    let p = {}, champ = null, motif = null, g = null;
    let A = -20, B = 20;                                // marqueurs sur la figure vue de face (mm)
    const vus = { a100: false, fente: null, fil: null };
    const R = DI.lierReglages(zone, {
      lamC: { aff: v => fmt(v, 2) + NB + 'cm' }, aC: { aff: v => fmt(v, 1) + NB + 'cm' },
      lamL: { aff: v => v + NB + 'nm' }, aL: { aff: v => (cache ? '?' : v + NB + 'µm') }
    }, v => { lire(v); const lc = $('lamCache'); if (lc) lc.textContent = v.lamL; champ = null; motif = null; dessiner(); verifier(); });
    function lire(v) {
      p = { lamC: v.lamC, aC: v.aC, nm: v.lamL, lam: v.lamL * 1e-9, aum: cache || v.aL };
      p.a = p.aum * 1e-6;
      if (mode === 'laser' && obst !== 'trou') {
        if (p.aum === 100) vus.a100 = true;
        vus[obst] = p.aum;
      }
    }
    lire(R.lire());
    $('optTheta').addEventListener('change', () => dessiner());
    $('optBlanche').addEventListener('change', () => { if (cache && $('optBlanche').checked) finTrouver(); motif = null; dessiner(); verifier(); });
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => choisirMode(b.dataset.m); });
    $('obst').querySelectorAll('button').forEach(b => { b.onclick = () => choisirObst(b.dataset.o2); });
    $('obst').hidden = true;   // départ en cuve à ondes : fente seulement
    function choisirMode(m) {
      mode = m;
      $('mode').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === m ? 'true' : 'false'));
      $('reglCuve').hidden = m !== 'cuve'; $('reglLas').hidden = m !== 'laser';
      // cuve à ondes : fente seulement (le fil et le trou ne sont proposés qu'avec le laser)
      if (m === 'cuve') obst = 'fente';
      if (m === 'cuve' && cache) finTrouver();
      majObst(); lire(R.lire()); champ = null; motif = null; dessiner(); verifier();
    }
    function choisirObst(o) {
      if (o !== 'fente' && mode === 'cuve') choisirMode('laser');
      if (o === 'trou' && cache) finTrouver();   // « a à trouver » : fente ou fil seulement (θ = λ / a)
      obst = o; majObst(); lire(R.lire()); champ = null; motif = null; dessiner(); verifier();
    }
    function majObst() {
      $('obst').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c.dataset.o2 === obst ? 'true' : 'false'));
      $('horsProg').hidden = obst !== 'trou';
      $('obst').hidden = mode === 'cuve';
    }

    /* ---------- figure : canvas (eau) sous un SVG ---------- */
    C.fig.innerHTML = '<canvas class="di-eau" aria-hidden="true"></canvas><div class="di-svg"></div>';
    const cv = C.fig.querySelector('canvas'), zs = C.fig.querySelector('.di-svg');
    let S = null;
    const dmm = () => (obst === 'trou' ? 1.22 : 1) * p.lam / p.a * DL * 1e3;   // demi-largeur de la tache (mm)
    function geometrie() {
      const W = C.fig.clientWidth, H = C.fig.clientHeight, tel = W < 560, t = tel ? 0.8 : 1;
      if (mode === 'cuve') { const s = Math.min(W / 30, H / 20); return { W, H, tel, t, s, xb: W * 0.3, yc: H / 2 }; }
      const hM = Math.round(H * 0.5), sc = (W - 24) / 80;                    // px par mm : ±40 mm visibles
      return { W, H, tel, t, hM, sc, xL: 6, lw: tel ? 34 : 50, xP: tel ? 70 : 100, xE: W - 30, ycM: hM / 2, yF: hM + 34 * t, hF: Math.max(60, H - hM - 34 * t - 44 * t), xc: W / 2 };
    }

    function dessiner() {
      if (!C.fig.clientWidth || !C.fig.clientHeight) return;
      g = geometrie();
      zs.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${g.W} ${g.H}`, role: 'img', 'aria-label': mode === 'cuve' ? 'Vue de dessus d\'une cuve à ondes : ondes planes diffractées par une ouverture ou un obstacle' : 'Montage laser vu de dessus et figure de diffraction vue de face' }, zs);
      cv.hidden = mode !== 'cuve';
      if (mode === 'cuve') cuve(); else laser();
      valeurs();
    }

    /* ---------- cuve à ondes ---------- */
    const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h); const v = m ? parseInt(m[1], 16) : 0x5a3fc4; return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    function cuve() {
      const t = g.t, s = g.s, lam = p.lamC * s, aP = p.aC * s, k = 2 * Math.PI / lam;
      const cel = g.tel ? 3 : 4, nx = Math.ceil(g.W / cel), ny = Math.ceil(g.H / cel);
      if (!champ || champ.nx !== nx || champ.ny !== ny) {
        cv.width = nx; cv.height = ny;
        const re = new Float32Array(nx * ny), im = new Float32Array(nx * ny);
        // ondelettes réparties sur la largeur a de l'ouverture
        const N = Math.max(12, Math.ceil(p.aC / p.lamC * 8)), dy = aP / N;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const x = (i + 0.5) * cel, y = (j + 0.5) * cel, q = j * nx + i;
          let ur = 0, ui = 0;
          if (x < g.xb) { ur = Math.cos(k * (x - g.xb)); ui = Math.sin(k * (x - g.xb)); }
          else {
            let sr = 0, si = 0;
            for (let m = 0; m < N; m++) {
              const ys = g.yc - aP / 2 + (m + 0.5) * dy, r = Math.hypot(x - g.xb, y - ys) + 0.5, c = (x - g.xb) / r;
              const amp = Math.sqrt(1 / (lam * r)) * (1 + c) / 2 * dy, ph = k * r - Math.PI / 4;
              sr += amp * Math.cos(ph); si += amp * Math.sin(ph);
            }
            ur = sr; ui = si;
          }
          re[q] = ur; im[q] = ui;
        }
        champ = { nx, ny, re, im, img: cv.getContext('2d').createImageData(nx, ny), c0: hex(DI.couleur('--sheet')), c1: hex(DI.couleur('--accent')) };
      }
      const { re, im, img, c0, c1 } = champ, cp = Math.cos(phase), sp = Math.sin(phase), d = img.data;
      for (let q = 0; q < nx * ny; q++) {
        // élongation Re(U e^{−i phase}) : de −1 (creux, clair) à 1 (crête, foncé)
        const v = Math.max(-1, Math.min(1, (re[q] * cp + im[q] * sp) * 0.85)), u = (v + 1) / 2 * 0.85;
        d[4 * q] = c0[0] + (c1[0] - c0[0]) * u; d[4 * q + 1] = c0[1] + (c1[1] - c0[1]) * u; d[4 * q + 2] = c0[2] + (c1[2] - c0[2]) * u; d[4 * q + 3] = 255;
      }
      cv.getContext('2d').putImageData(img, 0, 0);
      // paroi percée d'une fente
      const ep = 10 * t, y1 = g.yc - aP / 2, y2 = g.yc + aP / 2;
      svg('rect', { x: g.xb - ep, y: 0, width: ep, height: y1, fill: 'var(--ink)' }, S);
      svg('rect', { x: g.xb - ep, y: y2, width: ep, height: g.H - y2, fill: 'var(--ink)' }, S);
      // cote a
      const xa = g.xb - ep - 16 * t;
      fleche(xa, y1, xa, y2, 'var(--ink)', true);
      svg('text', { x: xa - 8 * t, y: g.yc + 7 * t, 'font-size': 20 * t, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--ink)', text: 'a', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      // droites à ±θ
      if ($('optTheta').checked && p.aC > p.lamC) {
        const th = Math.asin(p.lamC / p.aC), L = g.W;
        [-1, 1].forEach(sg => svg('line', { x1: g.xb, y1: g.yc, x2: g.xb + L * Math.cos(th), y2: g.yc + sg * L * Math.sin(th), stroke: COUL_ANGLE, 'stroke-width': 3 * t, 'stroke-dasharray': '10 7' }, S));
        svg('line', { x1: g.xb, y1: g.yc, x2: g.W, y2: g.yc, stroke: 'var(--ink-2)', 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }, S);
        const ra = Math.min(140 * t, g.W - g.xb - 30);
        svg('path', { d: `M ${g.xb + ra} ${g.yc} A ${ra} ${ra} 0 0 0 ${g.xb + ra * Math.cos(th)} ${g.yc - ra * Math.sin(th)}`, fill: 'none', stroke: COUL_ANGLE, 'stroke-width': 3 * t }, S);
        svg('text', { x: g.xb + (ra + 12 * t) * Math.cos(th / 2), y: g.yc - (ra + 12 * t) * Math.sin(th / 2) + 7 * t, 'font-size': 22 * t, 'font-weight': 800, fill: COUL_ANGLE, text: 'θ', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      // λ indiquée avant l'obstacle
      const xl = 14 * t, yl = 34 * t;
      fleche(xl, yl, xl + lam, yl, 'var(--ink)', true);
      svg('text', { x: xl + lam / 2, y: yl - 8 * t, 'font-size': 18 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--ink)', text: 'λ', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      svg('text', { x: g.W - 8, y: 20 * t, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'Vue de dessus (cuve à ondes)', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
    }
    const COUL_ANGLE = '#c2570c';     // angle θ (même couleur que dans les figures du cours)
    // flèche (double si d) : pointes alignées avec le trait
    function fleche(x1, y1, x2, y2, c, d) {
      const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, lt = Math.min(10, L / 3), la = lt * 0.5;
      const pointe = (x, y, sx, sy) => svg('path', { d: `M ${x} ${y} L ${x - sx * lt - sy * la} ${y - sy * lt + sx * la} L ${x - sx * lt + sy * la} ${y - sy * lt - sx * la} Z`, fill: c }, S);
      svg('line', { x1: x1 + (d ? ux * lt * 0.8 : 0), y1: y1 + (d ? uy * lt * 0.8 : 0), x2: x2 - ux * lt * 0.8, y2: y2 - uy * lt * 0.8, stroke: c, 'stroke-width': 2.2 }, S);
      pointe(x2, y2, ux, uy); if (d) pointe(x1, y1, -ux, -uy);
    }

    /* ---------- laser : montage vu de dessus et figure vue de face ---------- */
    function couleurLaser() { return $('optBlanche').checked ? 'rgb(255,255,255)' : `rgb(${DI.rgbLambda(p.nm).join(',')})`; }
    function laser() {
      const t = g.t, d = dmm(), dpx = d * g.sc, yc = g.ycM, Dpx = g.xE - g.xP;
      // faisceau, laser, obstacle, écran
      svg('rect', { x: g.xL + g.lw, y: yc - 5 * t, width: g.xP - g.xL - g.lw, height: 10 * t, fill: couleurLaser(), stroke: $('optBlanche').checked ? 'var(--ink-3)' : 'none' }, S);
      svg('rect', { x: g.xL, y: yc - 18 * t, width: g.lw, height: 36 * t, rx: 6, fill: 'var(--ink)' }, S);
      svg('text', { x: g.xL + g.lw / 2, y: yc + 5 * t, 'font-size': 13 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: $('optBlanche').checked ? 'lampe' : 'laser' }, S);
      // cône de diffraction (angle très agrandi), coupé au bord de l'écran
      const hE = yc - 12;
      const dv = Math.min(dpx, hE);
      svg('path', { d: `M ${g.xP} ${yc} L ${g.xE} ${yc - dv} L ${g.xE} ${yc + dv} Z`, fill: couleurLaser(), opacity: 0.35 }, S);
      svg('line', { x1: g.xP, y1: yc, x2: g.xE, y2: yc, stroke: 'var(--ink-2)', 'stroke-width': 1.4, 'stroke-dasharray': '6 5' }, S);
      [-1, 1].forEach(sg => svg('line', { x1: g.xP, y1: yc, x2: g.xE, y2: yc + sg * dv, stroke: COUL_ANGLE, 'stroke-width': 2.5 * t, 'stroke-dasharray': dv < dpx ? '8 5' : '' }, S));
      const ep = 6 * t;
      if (obst === 'fil') svg('rect', { x: g.xP - ep / 2, y: yc - 5 * t, width: ep, height: 10 * t, fill: 'var(--ink)' }, S);
      else { svg('rect', { x: g.xP - ep / 2, y: 14, width: ep, height: yc - 4 * t - 14, fill: 'var(--ink)' }, S); svg('rect', { x: g.xP - ep / 2, y: yc + 4 * t, width: ep, height: g.hM - 14 - yc - 4 * t, fill: 'var(--ink)' }, S); }
      svg('text', { x: g.xP, y: 12, 'font-size': 13 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--ink)', text: obst }, S);
      svg('line', { x1: g.xE, y1: 6, x2: g.xE, y2: g.hM - 6, stroke: 'var(--ink)', 'stroke-width': 6 * t }, S);
      svg('text', { x: g.xE + 8, y: 18, 'font-size': 13 * t, 'font-weight': 800, fill: 'var(--ink)', text: 'écran', transform: `rotate(90 ${g.xE + 8} 18)` }, S);
      // angle θ, d, D
      const ra = Math.min(90 * t, Dpx * 0.4), th = Math.atan(dv / Dpx);
      svg('path', { d: `M ${g.xP + ra} ${yc} A ${ra} ${ra} 0 0 0 ${g.xP + ra * Math.cos(th)} ${yc - ra * Math.sin(th)}`, fill: 'none', stroke: COUL_ANGLE, 'stroke-width': 3 * t }, S);
      svg('text', { x: g.xP + ra + 8 * t, y: yc - ra * Math.sin(th / 2) + 2 * t, 'font-size': 20 * t, 'font-weight': 800, fill: COUL_ANGLE, text: 'θ', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      if (dv === dpx && dpx > 16) {
        fleche(g.xE - 16 * t, yc, g.xE - 16 * t, yc - dpx, 'var(--ink)', true);
        svg('text', { x: g.xE - 22 * t, y: yc - dpx / 2 + 7 * t, 'font-size': 20 * t, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--ink)', text: 'd', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      const yD = g.hM - 8;
      fleche(g.xP, yD, g.xE, yD, 'var(--ink)', true);
      svg('text', { x: (g.xP + g.xE) / 2, y: yD - 8 * t, 'font-size': 15 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--ink)', text: `D${NB}=${NB}2,00${NB}m`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      if (!g.tel) svg('text', { x: g.W - 46, y: g.hM - 30 * t, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'Vue de dessus (angle très agrandi)' }, S);
      // figure vue de face, à l'échelle (±40 mm)
      svg('text', { x: 6, y: g.yF - 10 * t, 'font-size': 13 * t, 'font-weight': 800, fill: 'var(--ink-2)', text: 'Sur l\'écran, vue de face (à l\'échelle)' }, S);
      if (!motif) motif = image();
      svg('rect', { x: 12, y: g.yF, width: g.W - 24, height: g.hF, fill: '#000', rx: 6 }, S);
      svg('image', { href: motif, x: 12, y: g.yF, width: g.W - 24, height: g.hF, preserveAspectRatio: 'none' }, S);
      regle(t);
      marqueurs(t);
    }
    // image de la figure vue de face : I(x, y), x et y en mm (centre de l'écran)
    function image() {
      const w = Math.round(g.W - 24), h = Math.round(g.hF), c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
      const blanche = $('optBlanche').checked;
      const lams = blanche ? Array.from({ length: 31 }, (_, i) => 400 + i * 10) : [p.nm];
      const rgbs = lams.map(DI.rgbLambda), norme = [0, 1, 2].map(c2 => rgbs.reduce((s, q) => s + q[c2], 0) || 1);
      const prof = y => (obst === 'trou' ? 1 : Math.exp(-Math.pow(y / 1.6, 2)));   // hauteur du faisceau (mm)
      for (let j = 0; j < h; j++) {
        const y = (h / 2 - j - 0.5) / g.sc, py = prof(y);
        for (let i = 0; i < w; i++) {
          const x = (i + 0.5 - w / 2) / g.sc, q = 4 * (j * w + i);
          const col = [0, 0, 0];
          lams.forEach((nm, n) => {
            const u = Math.PI * p.a / (nm * 1e-9 * DL) * 1e-3;            // par mm
            const I = obst === 'trou' ? DI.airy(u * Math.hypot(x, y)) : DI.sinc2(u * x) * py;
            const k = DI.eclat(I);
            for (let c2 = 0; c2 < 3; c2++) col[c2] += rgbs[n][c2] * k * (blanche ? 255 / norme[c2] : 1);
          });
          img.data[q] = Math.min(255, col[0]); img.data[q + 1] = Math.min(255, col[1]); img.data[q + 2] = Math.min(255, col[2]); img.data[q + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL();
    }
    // règle graduée en mm sous la figure vue de face
    function regle(t) {
      const y0 = g.yF + g.hF + 4;
      for (let m = -40; m <= 40; m++) {
        const x = g.xc + m * g.sc, long = m % 10 === 0 ? 12 : m % 5 === 0 ? 8 : 4;
        if (x < 12 || x > g.W - 12) continue;
        svg('line', { x1: x, y1: y0, x2: x, y2: y0 + long * t, stroke: 'var(--ink)', 'stroke-width': m % 10 === 0 ? 1.8 : 1 }, S);
        if (m % 10 === 0) svg('text', { x, y: y0 + 26 * t, 'font-size': 13 * t, 'font-weight': 700, 'text-anchor': 'middle', fill: 'var(--ink)', text: String(m).replace('-', '−') }, S);
      }
      svg('text', { x: g.W - 12, y: g.yF - 10 * t, 'font-size': 13 * t, 'font-weight': 700, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'règle en mm' }, S);
    }
    // marqueurs A et B (glissés sur la figure vue de face)
    function marqueurs(t) {
      [['A', A], ['B', B]].forEach(([n, x]) => {
        const px = g.xc + x * g.sc;
        svg('line', { x1: px, y1: g.yF - 4, x2: px, y2: g.yF + g.hF + 4, stroke: 'var(--accent)', 'stroke-width': 3 * t }, S);
        svg('circle', { cx: px, cy: g.yF + g.hF / 2, r: 13 * t, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 3 }, S);
        svg('text', { x: px, y: g.yF + g.hF / 2 + 6 * t, 'font-size': 16 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: n }, S);
      });
      $('ab').innerHTML = `AB${NB}=${NB}${fmt(Math.abs(B - A), 1)}${NB}mm`;
    }
    DI.glisser(C.fig, pt => {
      if (!g || mode !== 'laser' || pt.y < g.yF - 30 || pt.y > g.yF + g.hF + 30) return null;
      const xa = g.xc + A * g.sc, xb = g.xc + B * g.sc, qui = Math.abs(pt.x - xa) < Math.abs(pt.x - xb) ? 'A' : 'B';
      if (Math.min(Math.abs(pt.x - xa), Math.abs(pt.x - xb)) > 40) return null;
      return { move: q => {
        let x = Math.max(-40, Math.min(40, (q.x - g.xc) / g.sc));
        // aimant : les extinctions (multiples de d pour une fente ou un fil, premier anneau sombre pour un trou)
        const d = dmm(), kk = Math.round(x / d), cible = obst === 'trou' ? Math.sign(x) * d : kk * d;
        if (kk !== 0 && Math.abs(x - cible) * g.sc < 8 * g.t) x = cible;
        if (qui === 'A') A = x; else B = x;
        dessiner();
      }, fin: verifier };
    });

    /* ---------- bandeau de valeurs ---------- */
    function valeurs() {
      if (mode === 'cuve') {
        const r = p.aC / p.lamC;
        bande.innerHTML = `<span>${fr('a', 'λ')}${NB}=${NB}<b>${fmt(r, 1)}</b></span>
          <span>${r > 1 ? `θ${NB}≈${NB}${fr('λ', 'a')}${NB}=${NB}<b>${fmt(1 / r, 2)}${NB}rad</b>` : ''}</span>
          <span class="di-etat">${r <= 1 ? 'a ≤ λ : l\'onde est diffractée dans presque toutes les directions' : r < 4 ? 'a proche de λ : diffraction très marquée' : r < 10 ? 'diffraction marquée' : 'a grand devant λ : diffraction faible'}</span>`.replace(' : ', NB + ': ');
        return;
      }
      // en lumière blanche, θ dépend de λ : intervalle de 400 à 750 nm
      const ang = nm => fmt((obst === 'trou' ? 1.22 : 1) * nm / p.aum, 2), th = $('optBlanche').checked ? `de ${ang(400)} à ${ang(750)}` : ang(p.nm);
      bande.innerHTML = `<span>λ${NB}=${NB}<b>${$('optBlanche').checked ? '400 à 750' : p.nm}${NB}nm</b>, a${NB}=${NB}<b>${cache ? '?' : p.aum + NB + 'µm'}</b></span>
        ${cache ? '' : `<span>θ${NB}${obst === 'trou' ? '≈' + NB + '1,22' + NB + '×' + NB + fr('λ', 'a') : '=' + NB + fr('λ', 'a')}${NB}=${NB}<b>${th}${NB}×${NB}10<sup>−3</sup>${NB}rad</b></span>
        <span>ℓ${NB}=${NB}2d${NB}=${NB}<b>${$('optBlanche').checked ? '—' : fmt(2 * dmm(), 1) + NB + 'mm'}</b></span>`}
        <span class="di-etat">${obst === 'fil' ? 'Fil : même figure qu\'une fente de même largeur' : obst === 'trou' ? 'Trou : tache centrale ronde entourée d\'anneaux' : 'Fente verticale : figure étalée perpendiculairement à la fente'}</span>`.replace(/ : /g, NB + ': ');
    }

    /* ---------- a à trouver ---------- */
    let trouveA = false;
    $('cacher').onclick = () => {
      if (mode !== 'laser') choisirMode('laser');
      if (obst === 'trou') choisirObst('fente');
      $('optBlanche').checked = false;
      const choix = [60, 80, 120, 150, 160, 200, 250].filter(v => v !== cache);
      cache = choix[Math.floor(Math.random() * choix.length)];
      zone.querySelector('[data-r="aL"]').disabled = true;
      lire(R.lire()); motif = null; dessiner(); champTrouver();
    };
    function finTrouver() { cache = null; zone.querySelector('[data-r="aL"]').disabled = false; $('trouver').innerHTML = ''; lire(R.lire()); }
    function champTrouver() {
      const z = $('trouver');
      z.innerHTML = `<div class="callout-accent di-trouver"><p><b>a est caché.</b> λ${NB}=${NB}<span data-a="lamCache">${p.nm}</span>${NB}nm, D${NB}=${NB}2,00${NB}m. Mesure ℓ avec A et B, puis calcule a.</p>
        <div class="ph-valeur"><span class="ph-lab">a${NB}=</span><span data-c="a"></span><span class="ph-unite">µm</span>${DI.CALC}<button type="button" class="btn-small" data-v="a">Valider</button></div>
        <div data-a="retour" aria-live="polite"></div>
        <button type="button" class="btn-small" data-a="fin">Montrer a</button></div>`;
      const ch = DI.champ({ signe: false, aria: 'Largeur a en micromètres' });
      z.querySelector('[data-c="a"]').appendChild(ch.el);
      const ret = z.querySelector('[data-a="retour"]');
      const dire = (h, ok) => { ret.innerHTML = `<div class="${ok ? 'callout-success' : 'callout-danger'} di-sim-msg-in">${h}</div>`; };
      z.querySelector('[data-v="a"]').onclick = () => {
        const v = DI.lire(ch.input.value), vrai = cache;
        if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
        if (Math.abs(v - vrai) <= 0.05 * vrai) { trouveA = true; ch.desactiver(true); dire(`Juste${NB}! a${NB}=${NB}${vrai}${NB}µm.`, true); verifier(); return; }
        const rap = v / vrai, puiss = Math.round(Math.log10(rap));
        let diag;
        if (Math.abs(rap - 0.5) < 0.04) diag = `Tu as pris ℓ pour d${NB}: d${NB}=${NB}${fr('ℓ', '2')}, donc a${NB}=${NB}${fr('2λD', 'ℓ')}.`;
        else if (Math.abs(rap - 2) < 0.1) diag = `d est la moitié de ℓ${NB}: a${NB}=${NB}${fr('λD', 'd')}${NB}=${NB}${fr('2λD', 'ℓ')}.`;
        else if (puiss !== 0 && Math.abs(Math.log10(rap) - puiss) < 0.03) diag = `L'ordre de grandeur est faux (facteur 10<sup>${String(puiss).replace('-', '−')}</sup>)${NB}: convertis λ et ℓ en mètres, puis donne a en µm (1${NB}µm${NB}=${NB}10<sup>−6</sup>${NB}m).`;
        else diag = `Mesure ℓ entre les deux premières extinctions (A et B s'y arrêtent), puis tan${NB}θ${NB}=${NB}${fr('ℓ / 2', 'D')}, θ${NB}=${NB}tan${NB}θ (petit angle) et a${NB}=${NB}${fr('λ', 'θ')}.`;
        dire(`<b>Ce n'est pas ça.</b> ${diag}`);
      };
      z.querySelector('[data-a="fin"]').onclick = () => { const v = cache; finTrouver(); R.mettre('aL', v); lire(R.lire()); motif = null; dessiner(); };
    }

    /* ---------- animation ---------- */
    let tPrec = performance.now();
    function boucle(tt) {
      const dt = Math.min(0.05, (tt - tPrec) / 1000); tPrec = tt;
      if (enMarche && mode === 'cuve') { phase += dt * 2 * Math.PI * 0.5; dessiner(); }
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- défis ---------- */
    const allerCuve = () => { if (mode !== 'cuve') choisirMode('cuve'); if (obst !== 'fente') choisirObst('fente'); C.onglet('regl'); };
    const allerLaser = () => { if (mode !== 'laser') choisirMode('laser'); C.onglet('regl'); };
    const defis = DI.defis($('zoneDefis'), [
      { t: 'Cuve à ondes : ouvre largement la fente (a au moins 8 fois λ). L\'onde est-elle beaucoup déviée ?', ok: () => mode === 'cuve' && obst === 'fente' && p.aC >= 8 * p.lamC, preparer: allerCuve },
      { t: 'Cuve à ondes : referme la fente jusqu\'à a ≈ λ (rapport a / λ entre 0,8 et 1,2).', ok: () => mode === 'cuve' && obst === 'fente' && p.aC / p.lamC >= 0.8 && p.aC / p.lamC <= 1.2, preparer: allerCuve },
      { t: 'Laser, fente : règle a = 100 µm, puis trouve a pour que θ soit deux fois plus grand.', ok: () => mode === 'laser' && obst === 'fente' && !cache && vus.a100 && p.aum === 50, preparer: () => { allerLaser(); choisirObst('fente'); } },
      { t: 'Laser : compare une fente et un fil de même largeur a.', ok: () => mode === 'laser' && vus.fente !== null && vus.fente === vus.fil, preparer: allerLaser },
      { t: 'Laser : passe en lumière blanche. Pourquoi les bords de la tache sont-ils colorés ?', ok: () => mode === 'laser' && $('optBlanche').checked, preparer: allerLaser },
      { t: 'Laser : remplace la fente par un trou circulaire.', ok: () => mode === 'laser' && obst === 'trou', preparer: allerLaser },
      { t: 'Mesure : appuie sur « a à trouver », mesure ℓ et calcule a.', ok: () => trouveA, preparer: () => C.onglet('mes') }
    ], { bilan: `Tous les défis sont réussis${NB}! Ouvre le Bilan.` });
    function verifier() { defis.verifier({}); }
    const ong = C.onglet;
    C.onglet = id => { ong(id); if (id === 'bilan') window.SOM.marquer({ fait: true }); setTimeout(dessiner, 0); };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', () => { champ = null; motif = null; dessiner(); });
    dessiner();
  }

  DI.simDiffraction = simDiffraction;
})();
