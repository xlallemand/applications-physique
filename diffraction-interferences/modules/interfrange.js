/* ============================================================
   Simulateur « établir i = λD / a » (module 3), sur un écran :
   maquette C retenue par le professeur (docs/diffraction-interferences/maquettes/),
   avec ses remarques :
     - fentes d'Young (δ = a x / D), sans l'approximation des petits angles ;
     - un laser large qui éclaire les deux fentes S1 et S2 ;
     - vue de côté (laser à gauche, x vers le haut) ; les deux ondes le long de S1M et S2M,
       la portion d'onde en plus (δ) surlignée ; une seule vitesse d'animation ;
     - M saute de frange brillante en frange brillante (▲ ▼, ou demi-pas vers les franges sombres),
       ou se glisse le long de l'écran ;
     - étiquettes δ du cours à poser sur les franges (comme la maquette B) ;
     - mesure de i avec deux repères A et B sur des franges brillantes : i = AB / n ;
     - démonstration pas à pas avec la k-ième frange brillante : δ = kλ = a x_k / D, x_k = k i ;
     - option « i : montrée / à trouver » : une grandeur (λ, a ou D) est cachée, l'élève mesure i
       et la calcule ;
     - pas de tableau ; textes et traits grossis (projection devant une classe).
   Le schéma n'est pas à l'échelle (a, λ et x très agrandis, D réduit), mais les longueurs
   dessinées restent proportionnelles aux vraies : l'écart des franges suit λ, a et D.

   DI.simInterfrange(zone)   construit la page (cadre DI.cadre, défis DI.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const NB = '\u00a0';
  const { fmt, fr, el2: svg, rLambda } = DI;
  const DEF = { lam: 650, a: 0.50, D: 2.00 };
  const ETIQ = [-1, 0, 1, 2, -0.5, 0.5, 1.5].map(r => ({ r, txt: `δ${NB}=${NB}${rLambda(r)}`, court: rLambda(r) }));
  // grandeurs qui peuvent être cachées (mode « à trouver ») et leurs valeurs possibles
  const CACHE = {
    lam: { nom: 'λ', unite: 'nm', vals: [450, 520, 590, 633, 680], label: 'λ =' },
    a: { nom: 'a', unite: 'mm', vals: [0.30, 0.40, 0.60, 0.75], label: 'a =' },
    D: { nom: 'D', unite: 'm', vals: [1.20, 1.50, 1.80, 2.40], label: 'D =' }
  };

  function simInterfrange(zone) {
    const C = DI.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Établir i = λD / a', cls: 'di-proj di-if',
      bande: '<div class="di-bande" data-a="bande" aria-live="polite"></div>',
      onglets: [
        { id: 'pas', nom: 'Pas à pas', sections: ['pas'], sectionsOrdi: ['pas', 'regl'] },
        { id: 'regl', nom: 'Réglages', tel: true, sections: ['regl'] },
        { id: 'etiq', nom: 'Étiquettes', sections: ['etiq'] },
        { id: 'mes', nom: 'Mesure', sections: ['mes'] },
        { id: 'demo', nom: 'Démo', sections: ['demo'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] }
      ],
      sections: [
        { id: 'pas', html: `<span class="di-lab">Faire sauter M</span>
            <div class="di-fleches">
              <button type="button" class="di-fleche" data-a="moins" aria-label="Frange précédente (vers le bas)">▼</button>
              <button type="button" class="di-fleche" data-a="plus" aria-label="Frange suivante (vers le haut)">▲</button>
              <button type="button" class="btn-small" data-a="raz">↺ Recommencer</button></div>
            <div class="di-seg" data-a="pasSaut"><button type="button" data-v="1" aria-pressed="true">Franges brillantes</button><button type="button" data-v="0.5" aria-pressed="false">Demi-pas</button></div>
            <div class="di-fleches"><button type="button" class="btn-secondary di-lire" data-a="lecture">❚❚ Pause</button>
              <label class="di-cocher"><input type="checkbox" data-a="optOndes" checked> Ondes le long des chemins</label></div>` },
        { id: 'regl', html: [
            DI.reglage({ id: 'lam', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: DEF.lam }),
            DI.reglage({ id: 'a', nom: 'Distance a entre les fentes', min: 0.30, max: 1.00, pas: 0.01, val: DEF.a }),
            DI.reglage({ id: 'D', nom: 'Distance D fentes – écran', min: 1.00, max: 3.00, pas: 0.05, val: DEF.D })].join('') +
            `<span class="di-lab">Interfrange i</span>
            <div class="di-seg" data-a="modeI"><button type="button" data-m="montree" aria-pressed="true">Montrée</button><button type="button" data-m="trouver" aria-pressed="false">À trouver</button></div>` },
        { id: 'etiq', html: `<p class="di-p">Touche une étiquette, puis la frange où elle va (ou fais-la glisser sur la figure). δ${NB}=${NB}kλ${NB}: frange brillante${NB}; δ${NB}=${NB}(k${NB}+${NB}½)λ${NB}: frange sombre.</p>
            <div class="di-etiquettes" data-a="reserve"></div>
            <button type="button" class="btn-small" data-a="razEtiq">Reprendre les étiquettes</button>` },
        { id: 'mes', html: `<p class="di-p">Glisse les repères <b>A</b> et <b>B</b> (à droite des franges) sur deux franges brillantes éloignées, puis compte les interfranges entre elles.</p>
            <div class="di-fleches"><span class="di-lab">Interfranges entre A et B${NB}:</span>
              <button type="button" class="di-fleche di-fleche-p" data-a="nMoins" aria-label="Une interfrange de moins">−</button><b class="di-n" data-a="nVal">2</b>
              <button type="button" class="di-fleche di-fleche-p" data-a="nPlus" aria-label="Une interfrange de plus">+</button></div>
            <div data-a="mesure"></div><div data-a="trouver"></div>` },
        { id: 'demo', html: `<div class="di-etapes" data-a="etapes"></div>
            <div class="di-fleches"><button type="button" class="btn-secondary" data-a="demoPrec">← Précédente</button>
              <button type="button" class="btn-primary" data-a="demoSuiv">Ligne suivante →</button></div>` },
        { id: 'defis', html: `<div data-a="zoneDefis"></div><div class="di-bilan-b">${DI.fenetre('Bilan', 'Bilan : i = λD / a', bilanHTML())}</div>` }
      ]
    });
    const $ = C.$, NOM = { lam: 'λ', a: 'a', D: 'D' };
    const bande = $('bande');

    /* ---------- état ---------- */
    let p, r = 0, rAff = 0, pasSaut = 1, enMarche = !DI.reduit(), phase = 0, visites = {}, qcm = { dd: false, dx: false };
    let choisie = null, etape = -1, rA = -1, rB = 1, n = 2, cache = null, trouve = { i: false, g: false }, demoVue = false, motif = null;
    const places = {};
    const R = DI.lierReglages(zone, {
      lam: { aff: v => (cache === 'lam' ? '?' : v + NB + 'nm') },
      a: { aff: v => (cache === 'a' ? '?' : fmt(v, 2) + NB + 'mm') },
      D: { aff: v => (cache === 'D' ? '?' : fmt(v, 2) + NB + 'm') }
    }, v => { regler(v); visites = {}; noter(); dessiner(); });
    function regler(v) { p = { lam: v.lam * 1e-9, a: v.a * 1e-3, D: v.D, nm: v.lam, amm: v.a }; motif = null; }
    regler(R.lire());
    const iM = () => p.lam * p.D / p.a;                    // interfrange (m)
    const iMm = () => iM() * 1e3;

    // M visite une frange brillante (défi 1)
    function noter() {
      if (Math.abs(r - Math.round(r)) < 1e-9) visites[Math.round(r)] = true;
      verifier();
    }

    /* ---------- géométrie du schéma ---------- */
    let S = null, geo = null;
    function geometrie() {
      const W = C.fig.clientWidth, H = C.fig.clientHeight, tel = W < 560;
      const t = tel ? 0.8 : 1;
      const lw = tel ? 34 : 52, fw = tel ? 30 : 44, cAB = tel ? 30 : 40, cLab = tel ? 92 : 124;
      const xLab = W - 4 - cLab, xAB = xLab - cAB, xS0 = xAB - fw, xE = xS0 - (tel ? 20 : 28);
      const yT = 24 * t + 6, yB = H - 30 * t - 8, yc = (yT + yB) / 2;
      const isDef = Math.max(34, Math.min(84, (yB - yT) * 0.12)), iDef = DEF.lam * 1e-9 * DEF.D / (DEF.a * 1e-3);
      const is = isDef * iM() / iDef;                                 // interfrange dessiné, proportionnel au vrai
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
      const g = geo, { W, H, t, xF, xE, yc, as, lams } = g, fs = 16 * t;
      const montre = C.courant && C.courant() === 'demo' && etape >= 0 ? DEMO[etape].montre : null;
      fig.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Vue de côté : laser, deux fentes S1 et S2, écran ; ondes le long des chemins jusqu\'au point M ; à droite, les franges vues de face' }, fig);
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
      // cote a (à droite de la plaque) et cote D (en bas)
      const cA = montre === 'aD' ? 'var(--accent)' : 'var(--ink-2)';
      fleche(xF + 6, S1.y + 2, xF + 6, S2.y - 2, cA, 1.8);
      svg('text', { x: xF + 12, y: yc + 6, 'font-size': fs, 'font-weight': 800, fill: montre === 'aD' ? 'var(--accent-ink)' : 'var(--ink)', text: 'a', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      fleche(xF, g.yB + 12 * t, xE, g.yB + 12 * t, cA, 1.8);
      svg('text', { x: (xF + xE) / 2, y: g.yB + 8 * t, 'font-size': fs, 'font-weight': 800, 'text-anchor': 'middle', fill: montre === 'aD' ? 'var(--accent-ink)' : 'var(--ink)', text: cache === 'D' ? 'D' + NB + '=' + NB + '?' : `D${NB}=${NB}${fmt(p.D, 2)}${NB}m`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      // écran (axe x vers le haut) et règle en mm
      svg('line', { x1: xE, y1: g.yT, x2: xE, y2: g.yB, stroke: 'var(--ink)', 'stroke-width': 5 * t }, S);
      svg('line', { x1: xF, y1: yc, x2: xE, y2: yc, stroke: 'var(--ink-3)', 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }, S);
      const pasNum = g.pxmm >= 14 ? 2 : g.pxmm >= 6 ? 5 : 10, pasTic = g.pxmm >= 6 ? 1 : 5;
      for (let mm = -60; mm <= 60; mm += pasTic) {
        const y = yc - mm * g.pxmm;
        if (y < g.yT || y > g.yB) continue;
        const grand = mm % pasNum === 0;
        svg('line', { x1: xE - (grand ? 10 : 5) * t, y1: y, x2: xE, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.3 }, S);
        if (grand) svg('text', { x: xE - 13 * t, y: y + 4 * t, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: fmt(mm, 0) }, S);
      }
      svg('text', { x: xE - 4, y: g.yT - 4, 'font-size': 12 * t, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'x (mm)' }, S);
      svg('text', { x: xE + 6, y: yc + 16 * t, 'font-size': 13 * t, 'font-weight': 700, fill: 'var(--ink-2)', text: 'O' }, S);

      // franges vues de face (image calculée une fois par réglage)
      if (!motif) motif = image(Math.round(g.yB - g.yT));
      svg('rect', { x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, fill: '#000' }, S);
      svg('image', { href: motif, x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, preserveAspectRatio: 'none' }, S);
      if (!g.tel) svg('text', { x: g.xS0 + g.fw / 2, y: g.yT - 6, 'font-size': 11 * t, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: 'de face' }, S);
      // x de M : flèche de O à M entre l'écran et les franges
      if (Math.abs(M.y - yc) > 8) {
        const xa = xE + (g.xS0 - xE) / 2;
        fleche(xa, yc, xa, M.y, montre === 'aD' || montre === 'xk' ? 'var(--accent)' : 'var(--accent-ink)', 2, true);
        svg('text', { x: xa, y: (yc + M.y) / 2 + 5, 'font-size': fs, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: 'x', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      }
      // démonstration : k interfranges de O à M (x_k = k i)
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
        svg('text', { x: A.x + u.x * d / 2 + 10, y: A.y + u.y * d / 2 + (rAff > 0 ? 30 : -18) * t, 'font-size': (fort ? 18 : 16) * t, 'font-weight': 800, fill: 'var(--accent-ink)', text: `δ${NB}=${NB}${rLambda(rAff)}`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      svg('line', { x1: S1.x, y1: S1.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '3 4' }, S);
      svg('line', { x1: S2.x, y1: S2.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '3 4' }, S);
      if ($('optOndes').checked) { onde(S1, M, L1, l1, 'var(--ink)'); onde(S2, M, L2, l2, 'var(--accent)'); }

      // repères A et B (glisser ; aimantés sur les franges brillantes)
      [['A', rA], ['B', rB]].forEach(([nom, rr]) => {
        const y = yDe(rr);
        if (y < g.yT - 2 || y > g.yB + 2) return;
        svg('line', { x1: g.xS0 - 4, y1: y, x2: g.xAB + 4, y2: y, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, S);
        svg('circle', { cx: g.xAB + g.cAB / 2, cy: y, r: 13 * t, fill: 'var(--ink)' }, S);
        svg('text', { x: g.xAB + g.cAB / 2, y: y + 5 * t, 'font-size': 14 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: nom }, S);
      });
      // étiquettes posées
      const serre = g.is / 2 < 30 * t;
      ETIQ.forEach(e => {
        if (!places[e.r] || !visibleR(e.r)) return;
        const ent = Number.isInteger(e.r), lab = serre ? e.court : e.txt;
        const largeur = serre ? g.cLab / 2 - 4 : g.cLab - 6, x0 = g.xLab + 3 + (serre && !ent ? g.cLab / 2 : 0), y = yDe(e.r), hh = 24 * t;
        svg('line', { x1: g.xS0 + g.fw, y1: y, x2: x0, y2: y, stroke: 'var(--accent)', 'stroke-width': 1.3 }, S);
        svg('rect', { x: x0, y: y - hh / 2, width: largeur, height: hh, rx: hh / 2, fill: ent ? 'var(--cle-bg)' : 'var(--sheet)', stroke: 'var(--accent)', 'stroke-width': 1.6 }, S);
        svg('text', { x: x0 + largeur / 2, y: y + 5 * t, 'font-size': (serre ? 12 : 14) * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: lab }, S);
      });
      // M
      if (montre === 'M' || montre === 'tout') svg('circle', { cx: M.x, cy: M.y, r: 17 * t, fill: 'var(--cle-bg)', stroke: 'var(--accent)', 'stroke-width': 2 }, S);
      svg('circle', { cx: M.x, cy: M.y, r: 9 * t, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2.5 }, S);
      svg('text', { x: M.x - 14 * t, y: M.y - 10 * t, 'font-size': 18 * t, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--accent-ink)', text: 'M', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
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
    // onde sinusoïdale le long de A → B (amplitude perpendiculaire), qui avance avec la phase
    function onde(A, B, L, lam, couleur) {
      const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, amp = Math.min(10, lam * 0.42), pts = [];
      const nP = Math.max(40, Math.round(L / 2));
      for (let j = 0; j <= nP; j++) {
        const s = L * j / nP, v = amp * Math.sin(2 * Math.PI * (s / lam) - phase);
        pts.push(`${(A.x + ux * s - uy * v).toFixed(1)},${(A.y + uy * s + ux * v).toFixed(1)}`);
      }
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: couleur, 'stroke-width': 2.6 * geo.t, 'stroke-linejoin': 'round' }, S);
    }
    // franges vues de face : interférences dans l'enveloppe de diffraction (largeur des fentes a / 5)
    function image(h) {
      const cv = document.createElement('canvas'); cv.width = 1; cv.height = Math.max(2, h);
      const ctx = cv.getContext('2d'), img = ctx.createImageData(1, cv.height), rgb = DI.rgbLambda(p.nm);
      for (let j = 0; j < cv.height; j++) {
        const y = geo.yT + j + 0.5, x = (geo.yc - y) / geo.is * iM();
        const I = Math.pow(Math.cos(Math.PI * p.a * x / (p.lam * p.D)), 2) * DI.sinc2(Math.PI * (p.a / 5) * x / (p.lam * p.D));
        const k = Math.pow(I, 0.7);
        img.data.set([rgb[0] * k, rgb[1] * k, rgb[2] * k, 255], 4 * j);
      }
      ctx.putImageData(img, 0, 0);
      return cv.toDataURL();
    }
    function borner() {
      const g = geo || geometrie(), lim = Math.floor(((g.yB - g.yT) / 2 - 12) / g.is * 2) / 2;
      r = Math.max(-lim, Math.min(lim, r)); rAff = Math.max(-lim, Math.min(lim, rAff));
    }

    /* ---------- valeurs au-dessus de la figure ---------- */
    function valeurs() {
      const x = rAff * iM(), rr = rAff, kk = Math.round(rr), kd = Math.floor(rr);
      let nat;
      if (Math.abs(rr - kk) < 0.02) nat = `ondes en phase en M${NB}: frange brillante, interférences constructives (k${NB}=${NB}${fmt(kk, 0)})`;
      else if (Math.abs(rr - kd - 0.5) < 0.02) nat = `ondes en opposition de phase en M${NB}: frange sombre, interférences destructives`;
      else nat = 'entre une frange brillante et une frange sombre';
      const dNm = cache ? '' : `${NB}=${NB}<b>${fmt(rr * p.nm, 0)}${NB}nm</b>`;
      bande.innerHTML = `<span>x${NB}=${NB}<b>${fmt(x * 1e3, 2)}${NB}mm</b></span>
        <span>δ${NB}=${NB}S₂M${NB}−${NB}S₁M${dNm}${NB}=${NB}<b>${rLambda(rr)}</b></span>
        ${!cache ? `<span>i${NB}=${NB}<b>${fmt(iMm(), 2)}${NB}mm</b></span>` : ''}
        <span class="di-etat">${nat}</span>`;
    }

    /* ---------- déplacement de M ---------- */
    let anim = null;
    function allerA(cible) {
      r = cible; borner();
      if (DI.reduit()) { rAff = r; noter(); dessiner(); return; }
      anim = { de: rAff, a: r, t0: performance.now() };
    }
    DI.repeter($('plus'), () => allerA(Math.round((r + pasSaut) / pasSaut) * pasSaut));
    DI.repeter($('moins'), () => allerA(Math.round((r - pasSaut) / pasSaut) * pasSaut));
    $('raz').onclick = () => { visites = {}; qcm = { dd: false, dx: false }; rAff = r = 0; anim = null; noter(); questions(); dessiner(); };
    $('pasSaut').querySelectorAll('button').forEach(b => { b.onclick = () => {
      pasSaut = Number(b.dataset.v);
      $('pasSaut').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    }; });
    function boutonLecture() { $('lecture').textContent = enMarche ? '❚❚ Pause' : '▶ Lecture'; }
    $('lecture').onclick = () => { enMarche = !enMarche; boutonLecture(); };
    $('optOndes').addEventListener('change', dessiner);
    boutonLecture();

    // boucle : propagation des ondes et glissement de M (une seule vitesse)
    let tPrec = performance.now();
    function boucle(tt) {
      const dt = Math.min(0.05, (tt - tPrec) / 1000); tPrec = tt;
      let change = false;
      if (enMarche) { phase += dt * 2 * Math.PI * 0.6; change = true; }
      if (anim) {
        const u = Math.min(1, (tt - anim.t0) / 700);
        rAff = anim.de + (anim.a - anim.de) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        if (u >= 1) { rAff = anim.a; anim = null; noter(); }
        change = true;
      }
      if (change) dessiner();
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- figure : glisser M, A, B ; poser une étiquette ---------- */
    DI.glisser(C.fig, pt => {
      if (!geo) return null;
      const versR = y => (geo.yc - y) / geo.is;
      if (choisie !== null) return { fin: (q, type) => { if (type === 'pointerup' && q.x > geo.xE - 20) poser(choisie, q.y); } };
      // repères A et B
      if (pt.x >= geo.xAB - 4 && pt.x <= geo.xAB + geo.cAB + 6) {
        const dA = Math.abs(pt.y - yDe(rA)), dB = Math.abs(pt.y - yDe(rB));
        const rep = Math.min(dA, dB) < 26 ? (dA <= dB ? 'A' : 'B') : null;
        if (rep) return {
          move: q => { const v = Math.max(versR(geo.yB), Math.min(versR(geo.yT), versR(q.y))); if (rep === 'A') rA = v; else rB = v; dessiner(); },
          fin: () => {   // aimanté sur la frange brillante la plus proche (à moins de 14 px)
            const v = rep === 'A' ? rA : rB, k = Math.round(v), w = Math.abs(v - k) * geo.is < 14 ? k : v;
            if (rep === 'A') rA = w; else rB = w;
            dessiner(); mesure();
          } };
      }
      // M, le long de l'écran ; au lâcher, M va à la frange la plus proche
      if (pt.x > geo.xE - 40 && pt.x < geo.xAB) return {
        move: q => { anim = null; rAff = r = versR(q.y); borner(); dessiner(); },
        fin: () => { r = Math.round(r / pasSaut) * pasSaut; borner(); allerA(r); }
      };
      return null;
    });

    /* ---------- étiquettes ---------- */
    function reserve() {
      $('reserve').innerHTML = ETIQ.map((e, j) => `<button type="button" class="di-etiq${places[e.r] ? ' place' : ''}" data-e="${j}" aria-pressed="${choisie === j}"${places[e.r] ? ' disabled' : ''}>${e.txt}</button>`).join('');
      $('reserve').querySelectorAll('.di-etiq').forEach(b => {
        const j = Number(b.dataset.e);
        b.addEventListener('pointerdown', ev => {
          if (b.disabled) return;
          ev.preventDefault();
          const x0 = ev.clientX, y0 = ev.clientY;
          let fant = null;
          const bouger = e2 => {
            if (!fant && Math.hypot(e2.clientX - x0, e2.clientY - y0) > 8) {
              fant = document.createElement('div'); fant.className = 'di-fantome'; fant.textContent = ETIQ[j].txt; document.body.appendChild(fant);
            }
            if (fant) { fant.style.left = (e2.clientX - 30) + 'px'; fant.style.top = (e2.clientY - 44) + 'px'; }
          };
          const finir = e2 => {
            removeEventListener('pointermove', bouger); removeEventListener('pointerup', finir); removeEventListener('pointercancel', finir);
            if (fant) {
              fant.remove();
              const rc = C.fig.getBoundingClientRect();
              if (e2.type === 'pointerup' && e2.clientX >= rc.left && e2.clientX <= rc.right && e2.clientY >= rc.top && e2.clientY <= rc.bottom) poser(j, e2.clientY - rc.top);
            } else { choisie = choisie === j ? null : j; reserve(); C.message(choisie === null ? '' : `Touche maintenant la frange où va «${NB}${ETIQ[j].txt}${NB}» (sur les franges, à droite de l'écran).`); }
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
      reserve(); dessiner(); verifier();
    }
    $('razEtiq').onclick = () => { Object.keys(places).forEach(k => delete places[k]); choisie = null; C.message(''); reserve(); dessiner(); };

    /* ---------- mesure de i ---------- */
    $('nMoins').onclick = () => { n = Math.max(1, n - 1); mesure(); };
    $('nPlus').onclick = () => { n = Math.min(15, n + 1); mesure(); };
    const AB = () => Math.abs(rB - rA) * iMm();                     // en mm
    const surBrillantes = () => [rA, rB].every(v => Math.abs(v - Math.round(v)) < 1e-6);
    function mesure() {
      $('nVal').textContent = n;
      const ab = AB();
      if (cache) $('mesure').innerHTML = `<p class="di-p">Mesure sur la règle${NB}: <b>AB${NB}=${NB}${fmt(ab, 2)}${NB}mm</b>, soit ${n} interfrange${n > 1 ? 's' : ''}.</p>`;
      else $('mesure').innerHTML = DI.demo([`AB${NB}=${NB}${fmt(ab, 2)}${NB}mm${NB}=${NB}${n}${NB}i`, `⟺ i${NB}=${NB}${fr('AB', n)}${NB}=${NB}<span class="c">${fmt(ab / n, 2)}${NB}mm</span>`]) +
        (surBrillantes() && Math.abs(ab - n * iMm()) > 0.01 * iMm() ? `<p class="di-p di-attention">Compte à nouveau les interfranges entre A et B${NB}: il y en a ${fmt(ab / iMm(), 0)}.</p>` : '');
      verifier();
    }

    /* ---------- mode « i : à trouver » ---------- */
    $('modeI').querySelectorAll('button').forEach(b => { b.onclick = () => {
      $('modeI').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
      if (b.dataset.m === 'trouver') nouvelleInconnue(); else { cache = null; ['lam', 'a', 'D'].forEach(id => { zone.querySelector(`[data-r="${id}"]`).disabled = false; }); $('trouver').innerHTML = ''; R.lire(); mesure(); dessiner(); demo(); }
    }; });
    function nouvelleInconnue() {
      const ids = ['lam', 'a', 'D'].filter(id => id !== cache);
      cache = ids[Math.floor(Math.random() * ids.length)];
      const vals = CACHE[cache].vals;
      ['lam', 'a', 'D'].forEach(id => { zone.querySelector(`[data-r="${id}"]`).disabled = id === cache; });
      regler(R.mettre(cache, vals[Math.floor(Math.random() * vals.length)]));
      trouve = { i: false, g: false };
      visites = {};
      champsTrouver(); mesure(); dessiner(); demo();
      C.onglet('mes');
    }
    // champs : i (mm), puis la grandeur cachée
    function champsTrouver() {
      const z = $('trouver'), g = CACHE[cache];
      const connues = ['lam', 'a', 'D'].filter(id => id !== cache).map(id => id === 'lam' ? `λ${NB}=${NB}${p.nm}${NB}nm` : id === 'a' ? `a${NB}=${NB}${fmt(p.amm, 2)}${NB}mm` : `D${NB}=${NB}${fmt(p.D, 2)}${NB}m`).join(' et ');
      z.innerHTML = `<div class="callout-accent di-trouver"><p><b>Grandeur cachée${NB}: ${g.nom}.</b> On connaît ${connues}. Mesure i avec A et B, puis calcule ${g.nom} avec i${NB}=${NB}${fr('λD', 'a')}.</p>
        <div class="ph-valeur"><span class="ph-lab">i${NB}=</span><span data-c="i"></span><span class="ph-unite">mm</span>${DI.CALC}<button type="button" class="btn-small" data-v="i">Valider</button></div>
        <div class="ph-valeur"><span class="ph-lab">${g.label.replace(' =', NB + '=')}</span><span data-c="g"></span><span class="ph-unite">${g.unite}</span>${DI.CALC}<button type="button" class="btn-small" data-v="g">Valider</button></div>
        <div data-a="retourTrouver" aria-live="polite"></div>
        <button type="button" class="btn-small" data-a="autre">Nouvelle grandeur à trouver</button></div>`;
      const ch = { i: DI.champ({ signe: false, aria: 'Interfrange en mm' }), g: DI.champ({ signe: false, aria: g.nom + ' en ' + g.unite }) };
      z.querySelector('[data-c="i"]').appendChild(ch.i.el); z.querySelector('[data-c="g"]').appendChild(ch.g.el);
      const ret = z.querySelector('[data-a="retourTrouver"]');
      const dire = (h, ok) => { ret.innerHTML = `<div class="${ok ? 'callout-success' : 'callout-danger'} di-sim-msg-in">${h}</div>`; };
      z.querySelector('[data-v="i"]').onclick = () => {
        const v = DI.lire(ch.i.input.value);
        if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
        if (Math.abs(v - iMm()) <= 0.02 * iMm()) { trouve.i = true; ch.i.desactiver(true); dire(`Juste${NB}! i${NB}=${NB}${fmt(iMm(), 2)}${NB}mm.`, true); verifier(); return; }
        const ab = AB();
        dire(`<b>Ce n'est pas ça.</b> ${Math.abs(v - ab) < 0.02 * ab && n > 1 ? `AB contient ${n} interfranges${NB}: divise AB par ${n}.` : !surBrillantes() ? 'Place d\'abord A et B exactement sur des franges brillantes.' : `Compte les interfranges entre A et B (il y en a ${fmt(ab / iMm(), 0)}), puis i${NB}=${NB}AB${NB}/${NB}n.`}`);
      };
      z.querySelector('[data-v="g"]').onclick = () => {
        const v = DI.lire(ch.g.input.value), vrai = cache === 'lam' ? p.nm : cache === 'a' ? p.amm : p.D;
        if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
        if (Math.abs(v - vrai) <= 0.03 * vrai) { trouve.g = true; ch.g.desactiver(true); dire(`Juste${NB}! ${g.nom}${NB}=${NB}${cache === 'lam' ? vrai + NB + 'nm' : fmt(vrai, 2) + NB + g.unite}.`, true); verifier(); return; }
        const rap = v / vrai, puiss = Math.round(Math.log10(rap));
        let diag;
        if (Math.abs(puiss) >= 2 && Math.abs(Math.log10(rap) - puiss) < 0.02) diag = `L'ordre de grandeur est faux (facteur 10<sup>${String(puiss).replace('-', '−')}</sup>)${NB}: convertis i, λ et a en mètres avant le calcul, et donne ${g.nom} en ${g.unite}.`;
        else if (cache === 'lam') diag = `λ${NB}=${NB}${fr('a × i', 'D')}${NB}: isole λ dans i${NB}=${NB}${fr('λD', 'a')}.`;
        else if (cache === 'a') diag = `a${NB}=${NB}${fr('λ × D', 'i')}${NB}: isole a dans i${NB}=${NB}${fr('λD', 'a')}.`;
        else diag = `D${NB}=${NB}${fr('a × i', 'λ')}${NB}: isole D dans i${NB}=${NB}${fr('λD', 'a')}.`;
        dire(`<b>Ce n'est pas ça.</b> ${diag}`);
      };
      z.querySelector('[data-a="autre"]').onclick = nouvelleInconnue;
    }

    /* ---------- démonstration pas à pas (k-ième frange brillante) ---------- */
    const kD = () => (Math.abs(r - Math.round(r)) < 1e-9 && Math.round(r) >= 1 ? Math.round(r) : 3);
    let DEMO = [];
    function lignesDemo() {
      const k = kD();
      DEMO = [
        { h: `M est sur la k-ième frange brillante (ici k${NB}=${NB}${k})${NB}: interférences constructives, donc`, montre: 'M' },
        { h: `δ${NB}=${NB}kλ`, montre: 'delta', eq: true },
        { h: `Fentes d'Young${NB}: δ${NB}=${NB}${fr('a x<sub>k</sub>', 'D')}`, montre: 'aD', eq: true },
        { h: `et x<sub>k</sub>${NB}=${NB}k${NB}×${NB}i (k interfranges de O à M)`, montre: 'xk', eq: true },
        { h: `donc kλ${NB}=${NB}${fr('a × k × i', 'D')}`, montre: 'tout', eq: true },
        { h: `⟺ λ${NB}=${NB}${fr('a × i', 'D')} (on simplifie par k)`, montre: 'tout', eq: true, suite: true },
        { h: `⟺ <b>i${NB}=${NB}${fr('λD', 'a')}</b>`, montre: 'tout', eq: true, suite: true, fin: true },
        { h: cache ? `Avec ta mesure de i, calcule la grandeur cachée (${CACHE[cache].nom}).` : `Ici${NB}: i${NB}=${NB}${fr(`${p.nm}${NB}×${NB}10<sup>−9</sup>${NB}×${NB}${fmt(p.D, 2)}`, `${fmt(p.amm, 2)}${NB}×${NB}10<sup>−3</sup>`)}${NB}=${NB}<b>${fmt(iMm(), 2)}${NB}×${NB}10<sup>−3</sup>${NB}m</b>`, montre: null, calc: true }
      ];
    }
    function demo() {
      lignesDemo();
      $('etapes').innerHTML = etape < 0 ? `<p class="di-p">La démonstration se fait sur la k-ième frange brillante. Appuie sur «${NB}Ligne suivante${NB}»${NB}: chaque ligne montre sur la figure ce qu'elle utilise.</p>`
        : DEMO.slice(0, etape + 1).map((l, j) => `<div class="di-etape${j === etape ? ' actuelle' : ''}${l.suite ? ' suite' : ''}${l.calc ? ' calc' : ''}">${l.h}</div>`).join('');
      $('demoPrec').disabled = etape < 0;
      $('demoSuiv').disabled = etape >= DEMO.length - 1;
      const der = $('etapes').lastElementChild;
      if (der && der.scrollIntoView) der.scrollIntoView({ block: 'nearest' });
    }
    $('demoPrec').onclick = () => { etape = Math.max(-1, etape - 1); demo(); dessiner(); };
    $('demoSuiv').onclick = () => {
      if (etape < 0) { const k = kD(); if (Math.abs(r - k) > 1e-9) allerA(k); }   // M va sur la frange k
      etape = Math.min(DEMO.length - 1, etape + 1);
      if (etape >= 6) demoVue = true;
      demo(); dessiner(); verifier();
    };

    /* ---------- défis et questions ---------- */
    const defis = DI.defis($('zoneDefis'), [
      { t: `Fais aller M de la frange k${NB}=${NB}0 à la frange k${NB}=${NB}3, un saut à la fois. Regarde la portion d'onde en plus sur S₂M${NB}: une longueur d'onde de plus à chaque saut.`,
        ok: () => [0, 1, 2, 3].every(k => visites[k]), preparer: () => { C.onglet('pas'); allerA(0); } },
      { t: `Place M sur la frange sombre où δ${NB}=${NB}1,5λ (demi-pas).`, ok: () => !anim && Math.abs(rAff - 1.5) < 1e-6,
        preparer: () => { C.onglet('pas'); zone.querySelector('[data-a="pasSaut"] [data-v="0.5"]').click(); } },
      { t: 'Pose les sept étiquettes δ du cours sur les franges.', ok: () => ETIQ.every(e => places[e.r]),
        preparer: () => { C.onglet('etiq'); } },
      { t: `Mesure i${NB}: place A et B sur deux franges brillantes séparées d'au moins 3 interfranges, et compte-les.`,
        ok: () => surBrillantes() && n >= 3 && Math.abs(AB() - n * iMm()) < 0.01 * iMm(), preparer: () => { C.onglet('mes'); } },
      { t: `Déroule la démonstration jusqu'à i${NB}=${NB}λD${NB}/${NB}a.`, ok: () => demoVue, preparer: () => { C.onglet('demo'); } },
      { t: 'Réponds aux deux questions.', ok: () => qcm.dd && qcm.dx },
      { t: `Passe en «${NB}i${NB}: à trouver${NB}» (Réglages)${NB}: mesure i, puis calcule la grandeur cachée.`, ok: () => trouve.i && trouve.g,
        preparer: () => { zone.querySelector('[data-a="modeI"] [data-m="trouver"]').click(); } }
    ], { bilan: `Tous les défis sont réussis${NB}! Ouvre le Bilan.`, apres: (i, z) => { if (i === 5) { zq = z; questions(); } } });
    let zq = null;
    function questions() {
      if (!zq || !zq.isConnected) return;
      const Q = [
        { id: 'dd', q: `D'une frange brillante à la suivante, δ augmente de${NB}:`, ch: [[`λ${NB}/${NB}2`, `λ${NB}/${NB}2 sépare une frange brillante de la frange sombre voisine.`], ['λ', ''], ['2λ', 'Fais deux sauts et regarde δ au-dessus de la figure : une longueur d\'onde de plus à chaque saut.'], ['a', 'a est la distance entre les fentes, pas une variation de δ.']], bon: 1 },
        { id: 'dx', q: `…${NB}et x augmente de${NB}:`, ch: [['λ', 'λ vaut quelques centaines de nanomètres : regarde x au-dessus de la figure.'], [`i${NB}/${NB}2`, `i${NB}/${NB}2 sépare une frange brillante de la frange sombre voisine.`], ['i', ''], ['D', 'D est la distance entre les fentes et l\'écran.']], bon: 2 }
      ];
      const q = qcm.dd ? Q[1] : Q[0];
      const ancien = zq.querySelector('[data-a="qcm"]'); if (ancien) ancien.remove();
      const zt = document.createElement('div'); zt.className = 'di-defi-t'; zt.dataset.a = 'qcm';
      zq.appendChild(zt);
      zt.innerHTML = qcm.dd && qcm.dx ? '' : `<p><b>${q.q}</b></p><div class="di-seg" data-q="${q.id}">${q.ch.map((c, j) => `<button type="button" data-j="${j}" aria-pressed="false">${c[0]}</button>`).join('')}</div><div data-r="${q.id}"></div>`;
      zt.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => {
        const j = Number(b.dataset.j), ok = j === q.bon;
        zt.querySelectorAll('[data-j]').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
        if (ok) { qcm[q.id] = true; if (q.id === 'dd') { questions(); verifier(); return; } }
        zt.querySelector(`[data-r="${q.id}"]`).innerHTML = ok ? `<div class="callout-success di-sim-msg-in">Juste${NB}! Δδ${NB}=${NB}λ quand Δx${NB}=${NB}i.</div>`
          : `<div class="callout-danger di-sim-msg-in"><b>Ce n'est pas ça.</b> ${q.ch[j][1]}</div>`;
        verifier();
      }; });
    }
    function verifier() { defis.verifier({}); }
    // le Bilan ouvert marque la page comme faite
    zone.querySelector('.di-fen-b').addEventListener('click', () => window.SOM.marquer({ fait: true }));

    const ong = C.onglet;
    C.onglet = id => { ong(id); dessiner(); };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', () => { motif = null; dessiner(); });
    reserve(); demo(); mesure(); noter(); dessiner();
  }

  // bilan : la démonstration complète (fenêtre « Bilan »)
  function bilanHTML() {
    return `<p>Sur la k-ième frange brillante (interférences constructives)${NB}:</p>
      ${DI.demo([`δ${NB}=${NB}kλ`, `> fentes d'Young${NB}:`, `δ${NB}=${NB}${DI.fr('a x<sub>k</sub>', 'D')} avec x<sub>k</sub>${NB}=${NB}k${NB}×${NB}i`, `> donc`, `kλ${NB}=${NB}${DI.fr('a × k × i', 'D')}`, `⟺ λ${NB}=${NB}${DI.fr('a × i', 'D')}`, `⟺ i${NB}=${NB}${DI.fr('λD', 'a')}`])}
      <p>D'une frange brillante à la suivante, δ augmente de λ et x augmente de i. Pour mesurer i avec précision, on mesure la distance qui couvre plusieurs interfranges et on divise par leur nombre.</p>`;
  }

  DI.simInterfrange = simInterfrange;
})();
