/* ============================================================
   Simulateur « établir i = λD / a » (module 3), sur un écran : fentes d'Young (δ = a x / D),
   un laser large qui éclaire les deux fentes S1 et S2, vue de côté (laser à gauche, x vers le haut),
   les franges vues de face à droite ; textes et traits grossis (projection devant une classe).
   Pas d'animation des ondes : les ondes le long de S1M et S2M sont fixes et masquées par défaut.
   Trois onglets :
     - Mesure : une grandeur (λ, a ou D) est cachée ; l'élève place A et B sur deux franges brillantes
       éloignées, compte les interfranges, calcule i puis la grandeur cachée (zone toujours affichée).
       Dans cet onglet seulement, la figure est à une échelle plus petite : beaucoup de franges, une
       interfrange petite, la règle lue au demi-millimètre ; une mesure sur moins de 5 interfranges
       est refusée comme trop imprécise ;
     - Raisonner avec une figure d'interférence, en deux encadrés : 1. étiquettes δ à poser sur les franges
       (aide pas à pas possible : M va de frange en frange, δ = 0, λ/2, λ, 3λ/2, 2λ, −λ/2, −λ) ; 2.
       questions sur la frange k = 1 (δ, puis x en fonction de i, puis i = λD / a avec δ = a x / D
       donnée), puis sur la k-ième frange brillante ; chaque réponse juste ajoute sa ligne à la
       démonstration (une étape par ligne) et la montre sur la figure ; Bilan à la fin ;
     - Simulation : M saute de frange brillante en frange brillante (▲ ▼, ou demi-pas vers les franges
       sombres) ou se glisse le long de l'écran ; réglages λ, a, D.
   Le schéma n'est pas à l'échelle (a, λ et x très agrandis, D réduit), mais les longueurs
   dessinées restent proportionnelles aux vraies : l'écart des franges suit λ, a et D.

   DI.simInterfrange(zone)   construit la page (cadre DI.cadre : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const NB = ' ';
  const { fmt, fr, el2: svg, rLambda } = DI;
  const DEF = { lam: 650, a: 0.50, D: 2.00 };
  const ETIQ = [-1, 0, 1, 2, -0.5, 0.5, 1.5].map(r => ({ r, txt: `δ${NB}=${NB}${rLambda(r)}`, court: rLambda(r) }));
  // grandeurs qui peuvent être cachées (onglet Mesure) et leurs valeurs possibles (i entre 1,5 et 4,5 mm)
  const CACHE = {
    lam: { nom: 'λ', unite: 'nm', vals: [450, 520, 590, 633, 680], label: 'λ =' },
    a: { nom: 'a', unite: 'mm', vals: [0.30, 0.40, 0.60, 0.75], label: 'a =' },
    D: { nom: 'D', unite: 'm', vals: [1.20, 1.50, 1.80, 2.40], label: 'D =' }
  };
  const N_MIN = 5;          // nombre d'interfranges au moins pour une mesure précise
  const LECTURE = 0.5;      // précision de lecture de la règle (mm)

  function simInterfrange(zone) {
    const C = DI.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Établir i = λD / a', cls: 'di-proj di-if',
      bande: '<div class="di-bande" data-a="bande" aria-live="polite"></div>',
      onglets: [
        { id: 'mes', nom: 'Mesure', sections: ['mes'] },
        { id: 'rais', nom: 'Raisonner<span class="di-long"> avec une figure d\'interférence</span>', sections: ['rais'] },   // nom court sur téléphone
        { id: 'sim', nom: 'Simulation', sections: ['pas'], sectionsOrdi: ['pas', 'regl'] },
        { id: 'regl', nom: 'Réglages', tel: true, sections: ['regl'] }
      ],
      sections: [
        { id: 'mes', html: `<p class="di-p">Une grandeur est cachée. Glisse les repères <b>A</b> et <b>B</b> (à droite des franges) sur deux franges brillantes <b>éloignées</b>, puis compte les interfranges entre elles${NB}: plus il y en a, plus la mesure de i est précise.</p>
            <span class="di-lab">Nombre d'interfranges entre A et B</span>
            <div class="di-fleches"><button type="button" class="di-fleche di-fleche-p" data-a="nMoins" aria-label="Une interfrange de moins">−</button><b class="di-n" data-a="nVal">2</b>
              <button type="button" class="di-fleche di-fleche-p" data-a="nPlus" aria-label="Une interfrange de plus">+</button></div>
            <div data-a="mesure"></div><div data-a="trouver"></div>` },
        { id: 'rais', html: `<div class="di-boite"><p class="di-boite-t">1. Les différences de marche sur la figure</p>
              <p class="di-p">Touche une étiquette, puis la frange où elle va (ou fais-la glisser sur la figure).</p>
              <div data-a="aideQ" aria-live="polite"></div>
              <div class="di-etiquettes" data-a="reserve"></div>
              <div class="di-fleches"><button type="button" class="btn-small" data-a="aide">Besoin d'aide${NB}? Pas à pas</button>
                <button type="button" class="btn-small" data-a="razEtiq">Reprendre les étiquettes</button></div></div>
            <div class="di-boite"><p class="di-boite-t">2. Établir i${NB}=${NB}λD${NB}/${NB}a</p>
              <div data-a="raisQ"></div>
              <div class="di-bilan-b" data-a="bilan" hidden>${DI.fenetre('Bilan', 'Bilan : i = λD / a', bilanHTML())}</div></div>` },
        { id: 'pas', html: `<span class="di-lab">Faire sauter M</span>
            <div class="di-fleches">
              <button type="button" class="di-fleche" data-a="moins" aria-label="Frange précédente (vers le bas)">▼</button>
              <button type="button" class="di-fleche" data-a="plus" aria-label="Frange suivante (vers le haut)">▲</button>
              <button type="button" class="btn-small" data-a="raz">↺ Recommencer</button></div>
            <div class="di-seg" data-a="pasSaut"><button type="button" data-v="1" aria-pressed="true">Franges brillantes</button><button type="button" data-v="0.5" aria-pressed="false">Demi-pas</button></div>
            <label class="di-cocher"><input type="checkbox" data-a="optOndes"> Ondes le long des chemins</label>` },
        { id: 'regl', html: [
            DI.reglage({ id: 'lam', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: DEF.lam }),
            DI.reglage({ id: 'a', nom: 'Distance a entre les fentes', min: 0.30, max: 1.00, pas: 0.01, val: DEF.a }),
            DI.reglage({ id: 'D', nom: 'Distance D fentes – écran', min: 1.00, max: 3.00, pas: 0.05, val: DEF.D })].join('') }
      ]
    });
    const $ = C.$;
    const bande = $('bande');
    const vue = () => (C.courant ? C.courant() : 'mes');   // onglet affiché

    /* ---------- état ---------- */
    let p, r = 0, rAff = 0, pasSaut = 1, motif = null, motifVue = null;
    let choisie = null, rA = -1, rB = 1, n = 2, inco = null, trouve = { i: false, g: false };
    let rq = -1, rqFaites = 0, montreR = null;   // raisonner : question en cours, lignes montrées sur la figure
    let aide = -1, survol = null;                // aide pas à pas (étape en cours) ; ordonnée visée pendant le glisser d'une étiquette
    const places = {};
    const R = DI.lierReglages(zone, {
      lam: { aff: v => v + NB + 'nm' },
      a: { aff: v => fmt(v, 2) + NB + 'mm' },
      D: { aff: v => fmt(v, 2) + NB + 'm' }
    }, () => { regler(); if (geo) { geo = geometrie(); borner(); } dessiner(); });   // M reste sur la figure quand l'interfrange grandit
    // paramètres : réglages (Simulation) ; valeurs par défaut (Raisonner : les franges k = 0 à 3 restent visibles) ; valeurs par défaut et grandeur cachée (Mesure)
    function regler() {
      const v = vue() === 'mes' && inco ? Object.assign({}, DEF, { [inco.id]: inco.val }) : vue() === 'rais' ? DEF : R.lire();
      p = { lam: v.lam * 1e-9, a: v.a * 1e-3, D: v.D, nm: v.lam, amm: v.a };
      motif = null;
    }
    const iM = () => p.lam * p.D / p.a;                    // interfrange (m)
    const iMm = () => iM() * 1e3;

    /* ---------- géométrie du schéma ---------- */
    let S = null, geo = null;
    function geometrie() {
      const W = C.fig.clientWidth, H = C.fig.clientHeight, tel = W < 560;
      // t : échelle des textes et des traits (agrandie en projection, assets/projection.js)
      const t = (tel ? 0.8 : 1) * (window.PROJ ? PROJ.k() : 1);
      const lw = tel ? 34 : 52, fw = tel ? 30 : 44, cAB = tel ? 30 : 40, cLab = vue() === 'rais' ? (tel ? 92 : 124 * t) : 4;
      const xLab = W - 4 - cLab, xAB = xLab - cAB, xS0 = xAB - fw, xE = xS0 - (tel ? 20 : 28);
      const yT = 24 * t + 6, yB = H - 30 * t - 8, yc = (yT + yB) / 2;
      let is;
      if (vue() === 'mes') is = (yB - yT) / 46 * iMm();             // Mesure : ±23 mm visibles, beaucoup de franges
      else {
        const isDef = Math.max(34, Math.min(84, (yB - yT) * 0.12)), iDef = DEF.lam * 1e-9 * DEF.D / (DEF.a * 1e-3);
        is = isDef * iM() / iDef;                                    // interfrange dessiné, proportionnel au vrai
      }
      const DsMax = xE - lw - 40, Ds = DsMax * p.D / 3.0;             // D dessiné, proportionnel au vrai
      const as = Math.min((yB - yT) * 0.32, 160) * p.a * 1e3 / 1.0;  // a dessiné, proportionnel au vrai
      const xF = xE - Ds;
      return { W, H, t, tel, lw, fw, cAB, cLab, xLab, xAB, xS0, xE, yT, yB, yc, is, as, Ds, xF, lams: is * as / Ds, pxmm: is / iMm() };
    }
    const yDe = rr => geo.yc - rr * geo.is;                        // ordonnée de la frange où δ = rr λ
    const visibleR = rr => yDe(rr) > geo.yT + 4 && yDe(rr) < geo.yB - 4;

    /* ---------- dessin ---------- */
    function dessiner() {
      const fig = C.fig;
      if (!fig.clientWidth || !fig.clientHeight) return;
      geo = geometrie();
      const g = geo, { W, H, t, xF, xE, yc, as, lams } = g, fs = 16 * t, v = vue();
      const montre = v === 'rais' ? montreR : null, avecM = v !== 'mes';
      fig.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Vue de côté : laser, deux fentes S1 et S2, écran ; à droite, les franges vues de face' }, fig);
      const coul = `rgb(${DI.rgbLambda(p.nm).join(',')})`;
      const S1 = { x: xF, y: yc - as / 2 }, S2 = { x: xF, y: yc + as / 2 };
      const M = { x: xE, y: yc - rAff * g.is };
      svg('text', { x: 6, y: 16 * t, 'font-size': 12 * t, fill: 'var(--ink-2)', text: 'Vue de côté (schéma : a, λ et x très agrandis)' }, S);
      // laser large et faisceau qui éclaire les deux fentes
      const hL = as + 40 * t;
      const xLas = 6;
      svg('rect', { x: xLas, y: yc - hL / 2, width: g.lw, height: hL, rx: 6, fill: 'var(--ink)' }, S);
      svg('text', { x: xLas + g.lw / 2, y: yc + 5, 'font-size': 13 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: 'laser', transform: `rotate(-90 ${xLas + g.lw / 2} ${yc})` }, S);
      svg('rect', { x: xLas + g.lw, y: yc - hL / 2 + 6, width: xF - xLas - g.lw, height: hL - 12, fill: coul, opacity: 0.4 }, S);
      // plaque et fentes
      const ep = 5 * t;
      svg('line', { x1: xF, y1: g.yT, x2: xF, y2: S1.y - 4, stroke: 'var(--ink)', 'stroke-width': ep }, S);
      svg('line', { x1: xF, y1: S1.y + 4, x2: xF, y2: S2.y - 4, stroke: 'var(--ink)', 'stroke-width': ep }, S);
      svg('line', { x1: xF, y1: S2.y + 4, x2: xF, y2: g.yB, stroke: 'var(--ink)', 'stroke-width': ep }, S);
      texteI(xF + 8, S1.y - 8, 'S', '1', fs, 'var(--ink)');
      texteI(xF + 8, S2.y + fs + 4, 'S', '2', fs, 'var(--accent-ink)');
      // cote a (à droite de la plaque) et cote D (en bas) ; valeurs cachées en « ? » dans l'onglet Mesure
      const cache = v === 'mes' && inco ? inco.id : null;
      const cA = montre === 'aD' ? 'var(--accent)' : 'var(--ink-2)';
      fleche(xF + 6, S1.y + 2, xF + 6, S2.y - 2, cA, 1.8);
      svg('text', { x: xF + 12, y: yc + 6, 'font-size': fs, 'font-weight': 800, fill: montre === 'aD' ? 'var(--accent-ink)' : 'var(--ink)', text: 'a', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      fleche(xF, g.yB + 12 * t, xE, g.yB + 12 * t, cA, 1.8);
      svg('text', { x: (xF + xE) / 2, y: g.yB + 8 * t, 'font-size': fs, 'font-weight': 800, 'text-anchor': 'middle', fill: montre === 'aD' ? 'var(--accent-ink)' : 'var(--ink)', text: cache === 'D' ? 'D' + NB + '=' + NB + '?' : `D${NB}=${NB}${fmt(p.D, 2)}${NB}m`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      // écran (axe x vers le haut) et règle en mm
      svg('line', { x1: xE, y1: g.yT, x2: xE, y2: g.yB, stroke: 'var(--ink)', 'stroke-width': 5 * t }, S);
      svg('line', { x1: xF, y1: yc, x2: xE, y2: yc, stroke: 'var(--ink-3)', 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }, S);
      const pasNum = g.pxmm >= 14 ? 2 : g.pxmm >= 6 ? 5 : 10, pasTic = g.pxmm >= 5 ? 1 : 5;
      for (let mm = -60; mm <= 60; mm += pasTic) {
        const y = yc - mm * g.pxmm;
        if (y < g.yT || y > g.yB) continue;
        const grand = mm % pasNum === 0;
        svg('line', { x1: xE - (grand ? 10 : 5) * t, y1: y, x2: xE, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.3 }, S);
        if (grand) svg('text', { x: xE - 13 * t, y: y + 4 * t, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: fmt(mm, 0) }, S);
      }
      svg('text', { x: xE - 4, y: g.yT - 4, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'x (mm)' }, S);
      svg('text', { x: xE + 6, y: yc + 16 * t, 'font-size': 13 * t, 'font-weight': 700, fill: 'var(--ink-2)', text: 'O' }, S);

      // franges vues de face (image calculée une fois par réglage et par échelle)
      if (!motif || motifVue !== (v === 'mes')) { motif = image(Math.round(g.yB - g.yT)); motifVue = v === 'mes'; }
      svg('rect', { x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, fill: '#000' }, S);
      svg('image', { href: motif, x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, preserveAspectRatio: 'none' }, S);
      if (!g.tel) svg('text', { x: g.xS0 + g.fw / 2, y: g.yT - 6, 'font-size': 11 * t, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: 'de face' }, S);

      if (avecM) {
        // x de M : flèche de O à M entre l'écran et les franges
        if (Math.abs(M.y - yc) > 8) {
          const xa = xE + (g.xS0 - xE) / 2;
          fleche(xa, yc, xa, M.y, montre === 'aD' || montre === 'xk' ? 'var(--accent)' : 'var(--accent-ink)', 2, true);
          svg('text', { x: xa, y: (yc + M.y) / 2 + 5, 'font-size': fs, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: 'x', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
        }
        // raisonner : k interfranges de O à M (x_k = k i)
        if (montre === 'xk' || montre === 'tout') {
          const k = Math.round(rAff);
          for (let j = 0; j < Math.abs(k); j++) {
            const s = Math.sign(k), ya = yDe(j * s), yb = yDe((j + 1) * s);
            fleche(g.xS0 + g.fw + 6, ya, g.xS0 + g.fw + 6, yb, 'var(--accent)', 2.2, true);
            svg('text', { x: g.xS0 + g.fw + 12, y: (ya + yb) / 2 + 5, 'font-size': 14 * t, 'font-weight': 800, fill: 'var(--accent-ink)', text: 'i', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
          }
        }
        // chemins et ondes : δ / λ longueurs d'onde de plus sur le chemin le plus long
        const L1 = Math.hypot(M.x - S1.x, M.y - S1.y), L2 = Math.hypot(M.x - S2.x, M.y - S2.y);
        let l1 = lams, l2 = lams;
        if (rAff >= 0) l2 = L2 / (L1 / lams + rAff); else l1 = L1 / (L2 / lams - rAff);
        if (Math.abs(rAff) > 0.001) {
          const [A, L, l] = rAff > 0 ? [S2, L2, l2] : [S1, L1, l1];
          const u = { x: (M.x - A.x) / L, y: (M.y - A.y) / L }, d = Math.abs(rAff) * l;
          const fort = montre === 'delta' || montre === 'tout';
          svg('line', { x1: A.x, y1: A.y, x2: A.x + u.x * d, y2: A.y + u.y * d, stroke: 'var(--cle-bg)', 'stroke-width': (fort ? 26 : 20) * t, 'stroke-linecap': 'round' }, S);
          if (fort) for (let j = 1; j < Math.abs(rAff) - 1e-6; j++) {   // une graduation par longueur d'onde
            const q = { x: A.x + u.x * j * l, y: A.y + u.y * j * l };
            svg('line', { x1: q.x - u.y * 12, y1: q.y + u.x * 12, x2: q.x + u.y * 12, y2: q.y - u.x * 12, stroke: 'var(--accent)', 'stroke-width': 2 }, S);
          }
          // arc de centre M, du bout de la portion en plus jusqu'au chemin le plus court
          const B = rAff > 0 ? S1 : S2, Rh = L - d, a1 = Math.atan2(A.y + u.y * d - M.y, A.x + u.x * d - M.x), a2 = Math.atan2(B.y - M.y, B.x - M.x);
          let da = a2 - a1; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
          const pts = []; for (let j = 0; j <= 16; j++) { const an = a1 + da * j / 16; pts.push(`${(M.x + Rh * Math.cos(an)).toFixed(1)},${(M.y + Rh * Math.sin(an)).toFixed(1)}`); }
          svg('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, S);
          svg('text', { x: A.x + u.x * d / 2 + 10, y: rAff > 0 ? S2.y + fs * 2 + 10 * t : S1.y - fs - 14 * t,   // sous S2 ou au-dessus de S1, sans chevaucher leurs noms
                  'font-size': (fort ? 18 : 16) * t, 'font-weight': 800, fill: 'var(--accent-ink)', text: `δ${NB}=${NB}${rLambda(rAff)}`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
        }
        svg('line', { x1: S1.x, y1: S1.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '3 4' }, S);
        svg('line', { x1: S2.x, y1: S2.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '3 4' }, S);
        if (v === 'sim' && $('optOndes').checked) { onde(S1, M, L1, l1, 'var(--ink)'); onde(S2, M, L2, l2, 'var(--accent)'); }
      }

      // repères A et B (Mesure ; aimantés sur les franges brillantes)
      if (v === 'mes') [['A', rA], ['B', rB]].forEach(([nom, rr]) => {
        const y = yDe(rr);
        if (y < g.yT - 2 || y > g.yB + 2) return;
        svg('line', { x1: g.xS0 - 4, y1: y, x2: g.xAB + 4, y2: y, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, S);
        svg('circle', { cx: g.xAB + g.cAB / 2, cy: y, r: 13 * t, fill: 'var(--ink)' }, S);
        svg('text', { x: g.xAB + g.cAB / 2, y: y + 5 * t, 'font-size': 14 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: nom }, S);
      });
      // étiquettes posées (Raisonner)
      if (v === 'rais') {
        const serre = g.is / 2 < 30 * t;
        ETIQ.forEach(e => {
          if (!places[e.r] || !visibleR(e.r)) return;
          const ent = Number.isInteger(e.r), lab = serre ? e.court : e.txt;
          const largeur = serre ? g.cLab / 2 - 4 : g.cLab - 6, x0 = g.xLab + 3 + (serre && !ent ? g.cLab / 2 : 0), y = yDe(e.r), hh = 24 * t;
          svg('line', { x1: g.xS0 + g.fw, y1: y, x2: x0, y2: y, stroke: 'var(--accent)', 'stroke-width': 1.3 }, S);
          svg('rect', { x: x0, y: y - hh / 2, width: largeur, height: hh, rx: hh / 2, fill: ent ? 'var(--cle-bg)' : 'var(--sheet)', stroke: 'var(--accent)', 'stroke-width': 1.6 }, S);
          svg('text', { x: x0 + largeur / 2, y: y + 5 * t, 'font-size': (serre ? 12 : 14) * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: lab }, S);
        });
      }
      // frange visée pendant le glisser d'une étiquette (ou frange de M pendant l'aide)
      if (v === 'rais' && (survol !== null || aide >= 0)) {
        const rr = survol !== null ? Math.round((yc - survol) / g.is * 2) / 2 : AIDE[aide].r;
        if (visibleR(rr)) svg('line', { x1: g.xS0 - 4, y1: yDe(rr), x2: W - 4, y2: yDe(rr), stroke: 'var(--accent)', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, S);
      }
      // M
      if (avecM) {
        if (montre === 'M' || montre === 'tout') svg('circle', { cx: M.x, cy: M.y, r: 17 * t, fill: 'var(--cle-bg)', stroke: 'var(--accent)', 'stroke-width': 2 }, S);
        svg('circle', { cx: M.x, cy: M.y, r: 9 * t, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2.5 }, S);
        svg('text', { x: M.x - 14 * t, y: M.y - 10 * t, 'font-size': 18 * t, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--accent-ink)', text: 'M', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      valeurs();
    }
    function texteI(x, y, n, s, taille, c) {
      const e = svg('text', { x, y, 'font-size': taille, 'font-weight': 800, fill: c, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      e.appendChild(document.createTextNode(n));
      svg('tspan', { dy: 5, 'font-size': taille * 0.72, text: s }, e);
    }
    // flèche (ou double flèche) : pointes alignées sur le trait
    function fleche(x1, y1, x2, y2, c, ep, double) {
      const L = Math.hypot(x2 - x1, y2 - y1);
      if (L < 6) return;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, lt = Math.min(10, L / 3), lw = lt * 0.45;
      const pointe = (x, y, sx, sy) => svg('path', { d: `M${x},${y} L${x - sx * lt - sy * lw},${y - sy * lt + sx * lw} L${x - sx * lt + sy * lw},${y - sy * lt - sx * lw} Z`, fill: c }, S);
      svg('line', { x1: x1 + ux * lt * 0.8, y1: y1 + uy * lt * 0.8, x2: x2 - ux * lt * 0.8, y2: y2 - uy * lt * 0.8, stroke: c, 'stroke-width': ep }, S);
      pointe(x2, y2, ux, uy); pointe(x1, y1, -ux, -uy);
    }
    // onde sinusoïdale fixe le long de A → B (amplitude perpendiculaire), comptée depuis la source
    function onde(A, B, L, lam, couleur) {
      const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, amp = Math.min(12, lam * 0.45), pts = [];
      const nP = Math.max(40, Math.round(L / 2));
      for (let j = 0; j <= nP; j++) {
        const s = L * j / nP, v = amp * Math.sin(2 * Math.PI * (s / lam));
        pts.push(`${(A.x + ux * s - uy * v).toFixed(1)},${(A.y + uy * s + ux * v).toFixed(1)}`);
      }
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: couleur, 'stroke-width': 2.8 * geo.t, 'stroke-linejoin': 'round' }, S);
    }
    // franges vues de face : interférences dans l'enveloppe de diffraction (largeur des fentes a / 5)
    function image(h) {
      const cv = document.createElement('canvas'); cv.width = 1; cv.height = Math.max(2, h);
      const ctx = cv.getContext('2d'), img = ctx.createImageData(1, cv.height), rgb = DI.rgbLambda(p.nm);
      for (let j = 0; j < cv.height; j++) {
        const y = geo.yT + j + 0.5, x = (geo.yc - y) / geo.is * iM();
        const k = DI.eclatFranges(Math.pow(Math.cos(Math.PI * p.a * x / (p.lam * p.D)), 2), DI.sinc2(Math.PI * (p.a / 5) * x / (p.lam * p.D)));
        img.data.set([rgb[0] * k, rgb[1] * k, rgb[2] * k, 255], 4 * j);
      }
      ctx.putImageData(img, 0, 0);
      return cv.toDataURL();
    }
    function borner() {
      // dernier arrêt visible : une frange brillante quand M saute de frange brillante en frange brillante
      const g = geo || geometrie(), pas = vue() === 'rais' ? 0.5 : pasSaut, lim = Math.floor(((g.yB - g.yT) / 2 - 12) / g.is / pas) * pas;
      r = Math.max(-lim, Math.min(lim, r)); rAff = Math.max(-lim, Math.min(lim, rAff));
    }

    /* ---------- valeurs au-dessus de la figure ---------- */
    function valeurs() {
      if (vue() === 'mes') {
        const g = CACHE[inco.id];
        bande.innerHTML = `<span>Grandeur cachée${NB}: <b>${g.nom}</b></span><span>${connues()}</span>`;
        return;
      }
      const x = rAff * iM(), rr = rAff, kk = Math.round(rr), kd = Math.floor(rr);
      let nat;
      if (Math.abs(rr - kk) < 0.02) nat = `ondes en phase en M${NB}: frange brillante, interférences constructives (k${NB}=${NB}${fmt(kk, 0)})`;
      else if (Math.abs(rr - kd - 0.5) < 0.02) nat = `ondes en opposition de phase en M${NB}: frange sombre, interférences destructives`;
      else nat = 'entre une frange brillante et une frange sombre';
      bande.innerHTML = `<span>x${NB}=${NB}<b>${fmt(x * 1e3, 2)}${NB}mm</b></span>
        <span>δ${NB}=${NB}S₂M${NB}−${NB}S₁M${NB}=${NB}<b>${fmt(rr * p.nm, 0)}${NB}nm</b>${NB}=${NB}<b>${rLambda(rr)}</b></span>
        <span>i${NB}=${NB}<b>${fmt(iMm(), 2)}${NB}mm</b></span>
        <span class="di-etat">${nat}</span>`;
    }
    // grandeurs connues dans l'onglet Mesure
    const connues = () => ['lam', 'a', 'D'].filter(id => id !== inco.id).map(id => id === 'lam' ? `λ${NB}=${NB}${p.nm}${NB}nm` : id === 'a' ? `a${NB}=${NB}${fmt(p.amm, 2)}${NB}mm` : `D${NB}=${NB}${fmt(p.D, 2)}${NB}m`).join(' et ');

    /* ---------- déplacement de M ---------- */
    let anim = null;
    function allerA(cible) {
      r = cible; borner();
      if (DI.reduit()) { rAff = r; dessiner(); return; }
      anim = { de: rAff, a: r, t0: performance.now() };
    }
    DI.repeter($('plus'), () => allerA(Math.round((r + pasSaut) / pasSaut) * pasSaut));
    DI.repeter($('moins'), () => allerA(Math.round((r - pasSaut) / pasSaut) * pasSaut));
    $('raz').onclick = () => { rAff = r = 0; anim = null; dessiner(); };
    $('pasSaut').querySelectorAll('button').forEach(b => { b.onclick = () => {
      pasSaut = Number(b.dataset.v);
      $('pasSaut').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    }; });
    $('optOndes').addEventListener('change', dessiner);

    // boucle : glissement de M (pas d'animation des ondes)
    function boucle(tt) {
      if (anim) {
        const u = Math.min(1, (tt - anim.t0) / 700);
        rAff = anim.de + (anim.a - anim.de) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        if (u >= 1) { rAff = anim.a; anim = null; }
        dessiner();
      }
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- figure : glisser M, A, B ; poser une étiquette ---------- */
    DI.glisser(C.fig, pt => {
      if (!geo) return null;
      const versR = y => (geo.yc - y) / geo.is, v = vue();
      if (v === 'rais' && choisie !== null) return { fin: (q, type) => { if (type === 'pointerup' && q.x > geo.xE - 20) poser(choisie, q.y); } };
      // repères A et B (Mesure)
      if (v === 'mes') {
        if (pt.x < geo.xS0 - 10) return null;
        const dA = Math.abs(pt.y - yDe(rA)), dB = Math.abs(pt.y - yDe(rB));
        const rep = Math.min(dA, dB) < 26 ? (dA <= dB ? 'A' : 'B') : null;
        if (!rep) return null;
        return {
          move: q => { const w = Math.max(versR(geo.yB), Math.min(versR(geo.yT), versR(q.y))); if (rep === 'A') rA = w; else rB = w; dessiner(); },
          fin: () => {   // aimanté sur la frange brillante la plus proche
            const w = rep === 'A' ? rA : rB, k = Math.round(w);
            if (rep === 'A') rA = k; else rB = k;
            dessiner(); mesure();
          } };
      }
      // M, le long de l'écran (Simulation) ; au lâcher, M va à la frange la plus proche
      if (v === 'sim' && pt.x > geo.xE - 40 && pt.x < geo.xS0 + geo.fw) return {
        move: q => { anim = null; rAff = r = versR(q.y); borner(); dessiner(); },
        fin: () => { r = Math.round(r / pasSaut) * pasSaut; borner(); allerA(r); }
      };
      return null;
    });

    /* ---------- étiquettes (Raisonner) ---------- */
    function reserve() {
      $('reserve').innerHTML = ETIQ.map((e, j) => `<button type="button" class="di-etiq${places[e.r] ? ' place' : ''}" data-e="${j}" aria-pressed="${choisie === j}"${places[e.r] ? ' disabled' : ''}>${e.txt}</button>`).join('');
      $('reserve').querySelectorAll('.di-etiq').forEach(b => {
        const j = Number(b.dataset.e);
        b.addEventListener('pointerdown', ev => {
          if (b.disabled) return;
          ev.preventDefault();
          const x0 = ev.clientX, y0 = ev.clientY;
          let fant = null;
          // le fantôme est dessiné au-dessus du doigt (sinon il est caché) ; l'étiquette est posée au centre du fantôme
          const cible = e2 => { const h = fant ? fant.offsetHeight : 0; return { x: e2.clientX, y: e2.clientY - 18 - h / 2 }; };
          const dansFig = q => { const rc = C.fig.getBoundingClientRect(); return q.x >= rc.left && q.x <= rc.right && q.y >= rc.top && q.y <= rc.bottom ? q.y - rc.top : null; };
          const bouger = e2 => {
            if (!fant && Math.hypot(e2.clientX - x0, e2.clientY - y0) > 8) {
              fant = document.createElement('div'); fant.className = 'di-fantome'; fant.textContent = ETIQ[j].txt; document.body.appendChild(fant);
            }
            if (fant) {
              const q = cible(e2);
              fant.style.left = (q.x - fant.offsetWidth / 2) + 'px'; fant.style.top = (q.y - fant.offsetHeight / 2) + 'px';
              survol = dansFig(q); dessiner();
            }
          };
          const finir = e2 => {
            removeEventListener('pointermove', bouger); removeEventListener('pointerup', finir); removeEventListener('pointercancel', finir);
            if (fant) {
              const y = dansFig(cible(e2));
              fant.remove(); survol = null;
              if (e2.type === 'pointerup' && y !== null) poser(j, y); else dessiner();
            } else if (aide >= 0) poser(j, yDe(AIDE[aide].r));   // aide : l'étiquette touchée va sur la frange de M
            else { choisie = choisie === j ? null : j; reserve(); C.message(choisie === null ? '' : `Touche maintenant la frange où va «${NB}${ETIQ[j].txt}${NB}» (sur les franges, à droite de l'écran).`); }
          };
          addEventListener('pointermove', bouger); addEventListener('pointerup', finir); addEventListener('pointercancel', finir);
        });
      });
    }
    // pose de l'étiquette j à l'ordonnée y (px dans la figure) : frange la plus proche, avec diagnostic
    function poser(j, y) {
      const e = ETIQ[j], rr = Math.round((geo.yc - y) / geo.is * 2) / 2;
      choisie = null;
      if (Math.abs(rr - e.r) < 1e-9) {
        places[e.r] = true;
        C.message(`Juste${NB}! Sur cette frange ${Number.isInteger(e.r) ? 'brillante' : 'sombre'}, δ${NB}=${NB}${rLambda(e.r)}${Number.isInteger(e.r) ? ` (k${NB}=${NB}${fmt(e.r, 0)})` : ''}.`, 'ok');
      } else {
        const entE = Number.isInteger(e.r), entR = Number.isInteger(rr);
        let diag;
        if (entE && !entR) diag = `Cette frange est sombre${NB}: δ y vaut un nombre impair de demi-longueurs d'onde (${rLambda(rr)}). «${NB}${e.txt}${NB}» va sur une frange brillante.`;
        else if (!entE && entR) diag = `Cette frange est brillante${NB}: δ y vaut un nombre entier de λ (${rLambda(rr)}). «${NB}${e.txt}${NB}» va sur une frange sombre.`;
        else diag = `Ici, δ${NB}=${NB}${rLambda(rr)}. Pars de la frange centrale (δ${NB}=${NB}0, en x${NB}=${NB}0)${NB}: δ augmente de λ d'une frange brillante à la suivante, vers le haut.`;
        C.message(`<b>Ce n'est pas ça.</b> ${diag}`, 'refus');
      }
      reserve(); dessiner();
      if (aide >= 0) etapeAide();
      if (ETIQ.every(q => places[q.r]) && rq < 0) { C.message(`Toutes les étiquettes sont posées${NB}! Réponds maintenant aux questions.`, 'ok'); demarrerQ(); }
    }
    $('razEtiq').onclick = () => { Object.keys(places).forEach(k => delete places[k]); choisie = null; aide = -1; $('aideQ').innerHTML = ''; C.message(''); reserve(); dessiner(); };

    /* ---------- aide pas à pas pour poser les étiquettes : M va de frange en frange ---------- */
    const AIDE = [
      { r: 0, q: `M est sur la frange centrale, en x${NB}=${NB}0${NB}: S<sub>1</sub>M et S<sub>2</sub>M ont la même longueur. Touche l'étiquette de la différence de marche δ${NB}=${NB}S<sub>2</sub>M${NB}−${NB}S<sub>1</sub>M en M.` },
      { r: 0.5, q: `On décale M d'une demi-frange vers le haut${NB}: on se place sur la première frange sombre (première interférence destructive). Que vaut δ${NB}? Touche la bonne étiquette.`, indice: true },
      { r: 1, q: `On décale encore M d'une demi-frange${NB}: on se place sur la première frange brillante au-dessus de la frange centrale (première interférence constructive). Que vaut δ${NB}?`, indice: true },
      { r: 1.5, q: `Encore une demi-frange vers le haut${NB}: frange sombre suivante (interférence destructive). Que vaut δ${NB}?`, indice: true },
      { r: 2, q: `Encore une demi-frange vers le haut${NB}: frange brillante suivante (interférence constructive). Que vaut δ${NB}?`, indice: true },
      { r: -0.5, q: `On passe sous la frange centrale${NB}: première frange sombre en dessous. Cette fois, S<sub>1</sub>M est plus long que S<sub>2</sub>M. Que vaut δ${NB}=${NB}S<sub>2</sub>M${NB}−${NB}S<sub>1</sub>M${NB}?`, indice: true },
      { r: -1, q: `Encore une demi-frange vers le bas${NB}: première frange brillante sous la frange centrale (interférence constructive). Que vaut δ${NB}?`, indice: true }
    ];
    // étape suivante de l'aide (les franges déjà étiquetées sont sautées)
    function etapeAide() {
      while (aide < AIDE.length && places[AIDE[aide].r]) aide++;
      const z = $('aideQ');
      if (aide >= AIDE.length) { aide = -1; z.innerHTML = ''; dessiner(); return; }
      const e = AIDE[aide];
      allerA(e.r);
      z.innerHTML = `<div class="callout-accent di-sim-msg-in"><p class="di-p">${e.q}</p>` +
        (e.indice ? `<p class="di-p di-petit">Indice${NB}: δ est affiché sur la figure, c'est S<sub>2</sub>M${NB}−${NB}S<sub>1</sub>M (la portion surlignée du chemin le plus long).</p>` : '') + `</div>`;
      // la question de l'aide et les étiquettes restent visibles ensemble
      z.scrollIntoView({ block: 'nearest' }); $('reserve').scrollIntoView({ block: 'nearest' });
      dessiner();
    }
    $('aide').onclick = () => { choisie = null; reserve(); C.message(''); aide = 0; etapeAide(); };

    /* ---------- questions (Raisonner) : frange k = 1, puis k-ième frange brillante ---------- */
    const K = 3;   // la k-ième frange brillante montrée (ici k = 3)
    const RQ = [
      { r: 1, montre: 'delta', q: `M est sur la frange brillante k${NB}=${NB}1 (la première au-dessus de la frange centrale). Que vaut la différence de marche δ en M${NB}?`,
        ch: [[`λ${NB}/${NB}2`, `λ${NB}/${NB}2 correspond à la frange sombre entre k${NB}=${NB}0 et k${NB}=${NB}1.`], ['λ', ''], ['0', `δ${NB}=${NB}0 seulement sur la frange centrale (k${NB}=${NB}0).`], ['2λ', `2λ correspond à la frange brillante k${NB}=${NB}2.`]], bon: 1,
        lignes: [`Frange brillante k${NB}=${NB}1${NB}:`, `δ${NB}=${NB}λ`] },
      { r: 1, montre: 'xk', q: 'Que vaut x, l\'abscisse de M sur l\'écran, en fonction de l\'interfrange i ?',
        ch: [[`i${NB}/${NB}2`, `i${NB}/${NB}2 sépare une frange brillante de la frange sombre voisine.`], ['2i', `De O (frange k${NB}=${NB}0) à M (frange k${NB}=${NB}1), il n'y a qu'une interfrange.`], ['i', ''], ['λ', 'λ est une longueur d\'onde (quelques centaines de nanomètres), pas une distance sur l\'écran.']], bon: 2,
        lignes: [`x${NB}=${NB}i (une interfrange de O à M)`] },
      { r: 1, montre: 'aD', q: `On donne δ${NB}=${NB}${fr('a x', 'D')}. En remplaçant δ et x, on obtient${NB}:`,
        ch: [[`i${NB}=${NB}${fr('aD', 'λ')}`, `Remplace δ par λ et x par i${NB}: λ${NB}=${NB}${fr('a × i', 'D')}, puis isole i.`], [`i${NB}=${NB}${fr('λD', 'a')}`, ''], [`i${NB}=${NB}${fr('λa', 'D')}`, `Remplace δ par λ et x par i${NB}: λ${NB}=${NB}${fr('a × i', 'D')}, puis isole i (multiplie par D, divise par a).`]], bon: 1,
        lignes: [`δ${NB}=${NB}${fr('a x', 'D')} (donnée)`, `λ${NB}=${NB}${fr('a × i', 'D')}`, `⟺ i${NB}=${NB}${fr('λD', 'a')}`] },
      { r: K, montre: 'delta', q: `Généralisons${NB}: M est sur la k-ième frange brillante (ici k${NB}=${NB}${K}). Que vaut δ${NB}?`,
        ch: [[`(k${NB}+${NB}½)λ`, `(k${NB}+${NB}½)λ correspond à une frange sombre.`], [`${fr('λ', 'k')}`, `δ augmente de λ d'une frange brillante à la suivante${NB}: après k franges, k fois λ.`], ['kλ', '']], bon: 2,
        lignes: [`k-ième frange brillante${NB}:`, `δ${NB}=${NB}kλ`] },
      { r: K, montre: 'xk', q: `Que vaut x<sub>k</sub>, l'abscisse de la k-ième frange brillante${NB}?`,
        ch: [['k × i', ''], ['i', `i sépare deux franges brillantes voisines${NB}: de O à la k-ième, il y en a k.`], [`${fr('i', 'k')}`, `De O à la k-ième frange brillante, il y a k interfranges${NB}: x augmente de i à chaque frange.`]], bon: 0,
        lignes: [`x<sub>k</sub>${NB}=${NB}k${NB}×${NB}i`] },
      { r: K, montre: 'tout', q: `Avec δ${NB}=${NB}${fr('a x<sub>k</sub>', 'D')}, on obtient${NB}:`,
        ch: [[`i${NB}=${NB}${fr('kλD', 'a')}`, `Les deux membres contiennent k${NB}: kλ${NB}=${NB}${fr('a × k × i', 'D')}, on simplifie par k.`], [`i${NB}=${NB}${fr('λD', 'ka')}`, `Les deux membres contiennent k${NB}: kλ${NB}=${NB}${fr('a × k × i', 'D')}, on simplifie par k.`], [`i${NB}=${NB}${fr('λD', 'a')}`, '']], bon: 2,
        lignes: [`kλ${NB}=${NB}${fr('a × k × i', 'D')}`, `⟺ λ${NB}=${NB}${fr('a × i', 'D')} (on simplifie par k)`, `⟺ i${NB}=${NB}${fr('λD', 'a')}`] }
    ];
    function demarrerQ() { if (rq < 0) { rq = 0; rqFaites = 0; } afficherQ(); }
    function afficherQ() {
      const z = $('raisQ');
      if (rq < 0) {
        z.innerHTML = `<p class="di-p">Pose d'abord les étiquettes de l'encadré 1, ou passe directement aux questions.</p><button type="button" class="btn-small" data-a="passer">Passer aux questions →</button>`;
        z.querySelector('[data-a="passer"]').onclick = () => { aide = -1; $('aideQ').innerHTML = ''; demarrerQ(); };
        return;
      }
      const q = RQ[rq], fini = rqFaites >= RQ.length;
      if (!fini && Math.abs(r - q.r) > 1e-9) allerA(q.r);
      montreR = fini ? 'tout' : rqFaites > rq ? q.montre : 'M';
      // démonstration : les lignes des questions réussies, une étape par ligne
      const lignes = RQ.slice(0, rqFaites).map((x, j) => (j === 3 ? '<hr class="di-sep">' : '') + DI.demo(x.lignes)).join('');
      z.innerHTML = `<p class="di-p">Raisonne sur la figure${NB}:</p><div class="di-raison">${lignes}</div>` +
        (fini ? `<div class="callout-success di-sim-msg-in">Démonstration terminée${NB}: i${NB}=${NB}${fr('λD', 'a')}. Ouvre le Bilan.</div><button type="button" class="btn-small" data-a="reQ">Recommencer les questions</button>`
          : `<div class="di-q"><p><b>${q.q}</b></p><div class="di-seg di-seg-q">${q.ch.map((c, j) => `<button type="button" data-j="${j}" aria-pressed="false">${c[0]}</button>`).join('')}</div><div data-a="retQ" aria-live="polite"></div></div>`);
      $('bilan').hidden = !fini;
      if (fini) z.querySelector('[data-a="reQ"]').onclick = () => { rq = 0; rqFaites = 0; afficherQ(); dessiner(); };
      else z.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => {
        const j = Number(b.dataset.j);
        z.querySelectorAll('[data-j]').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
        if (j === q.bon) { rqFaites = rq + 1; rq = Math.min(RQ.length - 1, rq + 1); afficherQ(); dessiner(); return; }
        z.querySelector('[data-a="retQ"]').innerHTML = `<div class="callout-danger di-sim-msg-in"><b>Ce n'est pas ça.</b> ${q.ch[j][1]}</div>`;
      }; });
      // la question suivante reste visible sans remonter
      const der = fini ? $('bilan') : z.querySelector('.di-q');
      if (der && der.scrollIntoView) der.scrollIntoView({ block: 'nearest' });
    }

    /* ---------- mesure de i (Mesure) ---------- */
    $('nMoins').onclick = () => { n = Math.max(1, n - 1); mesure(); };
    $('nPlus').onclick = () => { n = Math.min(40, n + 1); mesure(); };
    const AB = () => Math.abs(rB - rA) * iMm();                     // vraie distance (mm)
    const ABlu = () => Math.round(AB() / LECTURE) * LECTURE;         // lue sur la règle, au demi-millimètre
    const surBrillantes = () => [rA, rB].every(v => Math.abs(v - Math.round(v)) < 1e-6);
    function mesure() {
      $('nVal').textContent = n;
      const vrai = Math.round(Math.abs(rB - rA));
      // un seul conseil à la fois : A et B trop proches, sinon nombre d'interfranges à recompter
      const conseil = !surBrillantes() ? '' : vrai < N_MIN ? `A et B sont trop proches${NB}: écarte-les sur au moins ${N_MIN} interfranges (le plus possible).` : n !== vrai ? 'Compte à nouveau les interfranges entre A et B.' : '';
      $('mesure').innerHTML = `<p class="di-p">Lecture sur la règle (au demi-millimètre près)${NB}: <b>AB${NB}=${NB}${fmt(ABlu(), 1)}${NB}mm</b>, soit ${n} interfrange${n > 1 ? 's' : ''}.</p>` +
        (conseil ? `<p class="di-p di-attention">${conseil}</p>` : '');
    }

    /* ---------- grandeur cachée (Mesure) ---------- */
    function nouvelleInconnue() {
      const ids = ['lam', 'a', 'D'].filter(id => !inco || id !== inco.id), id = ids[Math.floor(Math.random() * ids.length)], vals = CACHE[id].vals;
      inco = { id, val: vals[Math.floor(Math.random() * vals.length)] };
      trouve = { i: false, g: false };
      rA = -1; rB = 1; n = 2;
      regler(); champsTrouver(); mesure(); dessiner();
    }
    // champs : i (mm), puis la grandeur cachée
    function champsTrouver() {
      const z = $('trouver'), g = CACHE[inco.id];
      z.innerHTML = `<div class="callout-accent di-trouver"><p><b>Grandeur cachée${NB}: ${g.nom}.</b> On connaît ${connues()}. Mesure i avec A et B, puis calcule ${g.nom} avec i${NB}=${NB}${fr('λD', 'a')}.</p>
        <div class="ph-valeur"><span class="ph-lab">i${NB}=</span><span data-c="i"></span><span class="ph-unite">mm</span>${DI.CALC}<button type="button" class="btn-small" data-v="i">Valider</button></div>
        <div class="ph-valeur"><span class="ph-lab">${g.label.replace(' =', NB + '=')}</span><span data-c="g"></span><span class="ph-unite">${g.unite}</span>${DI.CALC}<button type="button" class="btn-small" data-v="g">Valider</button></div>
        <div data-a="retourTrouver" aria-live="polite"></div>
        <button type="button" class="btn-small" data-a="autre">Nouvelle grandeur à trouver</button></div>`;
      const ch = { i: DI.champ({ signe: false, aria: 'Interfrange en mm' }), g: DI.champ({ signe: false, aria: g.nom + ' en ' + g.unite }) };
      z.querySelector('[data-c="i"]').appendChild(ch.i.el); z.querySelector('[data-c="g"]').appendChild(ch.g.el);
      const ret = z.querySelector('[data-a="retourTrouver"]');
      const dire = (h, ok) => { ret.innerHTML = `<div class="${ok ? 'callout-success' : 'callout-danger'} di-sim-msg-in">${h}</div>`; ret.scrollIntoView({ block: 'nearest' }); };
      z.querySelector('[data-v="i"]').onclick = () => {
        const v = DI.lire(ch.i.input.value), vrai = Math.round(Math.abs(rB - rA)), iLu = ABlu() / n;
        if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
        if (!surBrillantes()) { dire('Place d\'abord A et B sur des franges brillantes.'); return; }
        if (n !== vrai) { dire(`<b>Ce n'est pas ça.</b> Compte les interfranges entre A et B, puis i${NB}=${NB}AB${NB}/${NB}n.`); return; }
        if (vrai < N_MIN) { dire(`<b>Mesure trop imprécise.</b> La règle se lit au demi-millimètre près${NB}: sur ${vrai} interfrange${vrai > 1 ? 's' : ''}, l'erreur sur i peut atteindre ${fmt(LECTURE / 2 / vrai, 2)}${NB}mm. Écarte A et B sur au moins ${N_MIN} interfranges (le plus possible).`); return; }
        if (Math.abs(v - iLu) <= 0.02 * iLu + 0.005 && Math.abs(v - iMm()) <= 0.05 * iMm()) { trouve.i = true; ch.i.desactiver(true); dire(`Juste${NB}! i${NB}=${NB}${fr('AB', n)}${NB}=${NB}${fr(fmt(ABlu(), 1), n)}${NB}≈${NB}${fmt(iLu, 2)}${NB}mm, mesuré sur ${n} interfranges.`, true); return; }
        dire(`<b>Ce n'est pas ça.</b> ${Math.abs(v - ABlu()) < 0.02 * ABlu() ? `AB contient ${n} interfranges${NB}: divise AB par ${n}.` : `i${NB}=${NB}${fr('AB', 'n')}, avec AB lu sur la règle et n le nombre d'interfranges.`}`);
      };
      z.querySelector('[data-v="g"]').onclick = () => {
        const v = DI.lire(ch.g.input.value), vrai = inco.val;
        if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
        if (Math.abs(v - vrai) <= 0.05 * vrai) { trouve.g = true; ch.g.desactiver(true); dire(`Juste${NB}! ${g.nom}${NB}=${NB}${inco.id === 'lam' ? vrai + NB + 'nm' : fmt(vrai, 2) + NB + g.unite} (valeur cachée).`, true); return; }
        const rap = v / vrai, puiss = Math.round(Math.log10(rap));
        let diag;
        if (Math.abs(puiss) >= 2 && Math.abs(Math.log10(rap) - puiss) < 0.03) diag = `L'ordre de grandeur est faux (facteur 10<sup>${String(puiss).replace('-', '−')}</sup>)${NB}: convertis i, λ et a en mètres avant le calcul, et donne ${g.nom} en ${g.unite}.`;
        else if (inco.id === 'lam') diag = `λ${NB}=${NB}${fr('a × i', 'D')}${NB}: isole λ dans i${NB}=${NB}${fr('λD', 'a')}.`;
        else if (inco.id === 'a') diag = `a${NB}=${NB}${fr('λ × D', 'i')}${NB}: isole a dans i${NB}=${NB}${fr('λD', 'a')}.`;
        else diag = `D${NB}=${NB}${fr('a × i', 'λ')}${NB}: isole D dans i${NB}=${NB}${fr('λD', 'a')}.`;
        dire(`<b>Ce n'est pas ça.</b> ${diag}`);
      };
      z.querySelector('[data-a="autre"]').onclick = nouvelleInconnue;
    }

    // le Bilan ouvert marque la page comme faite
    zone.querySelector('.di-fen-b').addEventListener('click', () => window.SOM.marquer({ fait: true }));

    const ong = C.onglet;
    C.onglet = id => {
      ong(id); regler();
      if (id !== 'rais') C.message('');
      if (id === 'rais') { if (rq >= 0) afficherQ(); else if (aide < 0 && Math.abs(r) > 1e-9) allerA(0); }
      dessiner();
    };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', () => { motif = null; dessiner(); });
    nouvelleInconnue(); reserve(); afficherQ();
    // lien depuis le cours (module_3_simulation.html#raisonner) : onglet « Raisonner » ouvert
    if (location.hash === '#raisonner') setTimeout(() => C.onglet('rais'), 0);
  }

  // bilan : la démonstration complète (fenêtre « Bilan »)
  function bilanHTML() {
    return `<p>Sur la k-ième frange brillante (interférences constructives)${NB}:</p>
      ${DI.demo([`δ${NB}=${NB}kλ`, `> fentes d'Young${NB}:`, `δ${NB}=${NB}${DI.fr('a x<sub>k</sub>', 'D')} avec x<sub>k</sub>${NB}=${NB}k${NB}×${NB}i`, `> donc`, `kλ${NB}=${NB}${DI.fr('a × k × i', 'D')}`, `⟺ λ${NB}=${NB}${DI.fr('a × i', 'D')}`, `⟺ i${NB}=${NB}${DI.fr('λD', 'a')}`])}
      <p>D'une frange brillante à la suivante, δ augmente de λ et x augmente de i. Pour mesurer i avec précision, on mesure la distance qui couvre plusieurs interfranges et on divise par leur nombre.</p>`;
  }

  DI.simInterfrange = simInterfrange;
})();
