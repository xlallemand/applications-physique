/* ============================================================
   Maquette C « De frange en frange » (établir i = λD/a, exemple 3 du cours)
   Vue de côté comme dans le cours (laser à gauche, S1 en haut, S2 en bas, écran à droite,
   x vers le haut) ; les deux ondes sont dessinées le long de S1M et S2M ; la portion d'onde
   en plus sur S2M (δ) est mise en évidence. À côté de l'écran, les franges vues de face.
   M saute de frange brillante en frange brillante (◀ ▶, ou demi-pas vers les franges sombres) :
   à chaque saut, δ augmente de λ (une longueur d'onde de plus sur S2M) et x augmente de i.
   Un tableau (k, x_k, δ) se remplit ; l'élève en déduit Δδ = λ ↔ Δx = i, puis i = λD / a.
   Schéma : a, λ et x très agrandis, D réduit, mais tous proportionnels aux vraies valeurs :
   l'écart des franges dessinées suit vraiment λ, a et D.
   Utilise DIM (maq-commun.js).
   ============================================================ */
(function () {
  'use strict';
  const { NB, fmt, fr, svg } = DIM;
  const DEF = { lam: 650, a: 0.50, D: 2.00 };

  function lancer(zone) {
    DIM.bandeau('Maquette C · De frange en frange');
    const C = DIM.cadre(zone, {
      onglets: [
        { id: 'pas', nom: 'Pas à pas', sections: ['pas'], sectionsOrdi: ['pas', 'regl'] },
        { id: 'regl', nom: 'Réglages', tel: true, sections: ['regl'] },
        { id: 'tab', nom: 'Tableau', sections: ['tab'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'pas', html: `<span class="dim-lab">Faire sauter M</span>
            <div class="dim-fleches">
              <button type="button" class="dim-fleche" data-a="moins" aria-label="Frange précédente (vers le bas)">▼</button>
              <button type="button" class="dim-fleche" data-a="plus" aria-label="Frange suivante (vers le haut)">▲</button>
              <button type="button" class="btn-small" data-a="raz">↺ Recommencer</button></div>
            <div class="dim-seg" data-a="pasSaut"><button type="button" data-v="1" aria-pressed="true">Franges brillantes</button><button type="button" data-v="0.5" aria-pressed="false">Demi-pas</button></div>
            <div class="dim-fleches"><button type="button" class="btn-secondary" data-a="lecture" style="min-width:110px">❚❚ Pause</button>
              <div class="dim-seg" data-a="vitesse"><button type="button" data-v="0.5" aria-pressed="false">×${NB}0,5</button><button type="button" data-v="1" aria-pressed="true">×${NB}1</button><button type="button" data-v="2" aria-pressed="false">×${NB}2</button></div></div>
            <label class="dim-case"><input type="checkbox" data-a="optOndes" checked> Ondes le long des chemins</label>` },
        { id: 'regl', html: [
            DIM.reglage({ id: 'lam', nom: 'Longueur d\'onde λ', min: 450, max: 700, pas: 5, val: DEF.lam }),
            DIM.reglage({ id: 'a', nom: 'Distance a entre les trous', min: 0.40, max: 0.80, pas: 0.01, val: DEF.a }),
            DIM.reglage({ id: 'D', nom: 'Distance D trous – écran', min: 1.50, max: 2.50, pas: 0.05, val: DEF.D })].join('') },
        { id: 'tab', html: `<p class="dim-p">Chaque frange brillante visitée par M s'ajoute au tableau.</p>
            <div class="dim-defile" data-a="tableau"></div><div data-a="ecarts"></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: `<div class="dim-bilan">
            <p class="dim-p">D'une frange brillante à la suivante, <b>δ augmente de Δδ${NB}=${NB}λ</b> quand <b>x augmente de Δx${NB}=${NB}i</b>.</p>
            ${DIM.demo(['δ = ' + fr('a x', 'D') + '  donc  Δδ = ' + fr('a Δx', 'D'), '> d\'une frange brillante à la suivante :', 'λ = ' + fr('a i', 'D'), '⟺ i = ' + fr('λD', 'a')])}
          </div>` }
      ]
    });
    const $ = C.$;

    /* ---------- état ---------- */
    let p, r = 0, rAff = 0, pasSaut = 1, vitesse = 1, enMarche = !DIM.reduit(), phase = 0, visites = {}, qcm = { dd: false, dx: false };
    const R = DIM.lierReglages(zone, {
      lam: { aff: v => v + NB + 'nm' }, a: { aff: v => fmt(v, 2) + NB + 'mm' }, D: { aff: v => fmt(v, 2) + NB + 'm' }
    }, v => { regler(v); visites = {}; noter(); dessiner(); });
    function regler(v) { p = { lam: v.lam * 1e-9, a: v.a * 1e-3, D: v.D, nm: v.lam, b: v.a * 1e-3 / 5 }; }
    regler(R.lire());
    const iM = () => DIM.interfrange(p);

    // M visite une frange brillante : une ligne du tableau
    function noter() {
      if (Math.abs(r - Math.round(r)) < 1e-9) visites[Math.round(r)] = true;
      tableau();
      verifier();
    }
    function tableau() {
      const ks = Object.keys(visites).map(Number).sort((x, y) => x - y);
      $('tableau').innerHTML = `<table class="dim-tab"><thead><tr><th>k</th><th>x<sub>k</sub> (mm)</th><th>δ (nm)</th><th>δ</th></tr></thead><tbody>${ks.map(k =>
        `<tr${k === r ? ' class="actuel"' : ''}><td>${fmt(k, 0)}</td><td>${fmt(k * iM() * 1e3, 2)}</td><td>${fmt(k * p.nm, 0)}</td><td>${DIM.rLambda(k)}</td></tr>`).join('')}</tbody></table>`;
      const suite = ks.some(k => visites[k + 1]);
      $('ecarts').innerHTML = suite ? `<p class="dim-p" style="margin-top:8px">Entre deux lignes qui se suivent${NB}: <b>Δδ${NB}=${NB}${fmt(p.nm, 0)}${NB}nm${NB}=${NB}λ</b> et <b>Δx${NB}=${NB}${fmt(iM() * 1e3, 2)}${NB}mm</b>.</p>` : '';
    }

    /* ---------- dessin ---------- */
    let S, geo = null;
    function geometrie() {
      const W = C.fig.clientWidth, H = C.fig.clientHeight;
      const xL = 12, xS = Math.max(70, W * 0.12), xE = W - Math.max(70, W * 0.13), yc = H / 2;
      const isDef = Math.max(34, Math.min(80, H * 0.13)), iDef = DEF.lam * 1e-9 * DEF.D / (DEF.a * 1e-3);
      const is = isDef * iM() / iDef;                       // interfrange dessiné, proportionnel au vrai
      const DsMax = Math.min(xE - xS, H), Ds = DsMax * p.D / 2.5;          // D dessiné, proportionnel au vrai
      const as = Math.min(H * 0.32, 150) * p.a * 1e3 / 0.8;         // a dessiné, proportionnel au vrai
      const xTrous = xE - Ds;                                 // l'écran reste à droite, les trous reculent avec D
      return { W, H, xL, xTrous, xE, yc, is, as, Ds, lams: is * as / Ds };
    }
    function dessiner() {
      const fig = C.fig;
      if (!fig.clientWidth || !fig.clientHeight) return;
      geo = geometrie();
      const { W, H, xTrous, xE, yc, is, as, lams } = geo;
      fig.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Vue de côté : deux trous, écran, ondes le long des chemins jusqu\'au point M' }, fig);
      const coul = `rgb(${DIM.rgbLambda(p.nm).join(',')})`;
      const S1 = { x: xTrous, y: yc - as / 2 }, S2 = { x: xTrous, y: yc + as / 2 };
      const yM = yc - rAff * is, M = { x: xE, y: yM };
      svg('text', { x: 8, y: 14, 'font-size': 10, fill: 'var(--ink-3)', text: 'Vue de côté (schéma : a, λ et x très agrandis)' }, S);
      // laser et faisceau
      svg('rect', { x: xTrous - 62, y: yc - 9, width: 34, height: 18, rx: 4, fill: 'var(--ink)' }, S);
      svg('text', { x: xTrous - 45, y: yc + 24, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: 'laser' }, S);
      svg('line', { x1: xTrous - 28, y1: yc, x2: xTrous, y2: yc, stroke: coul, 'stroke-width': 3 }, S);
      // plaque et trous
      svg('line', { x1: xTrous, y1: 22, x2: xTrous, y2: S1.y - 3, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('line', { x1: xTrous, y1: S1.y + 3, x2: xTrous, y2: S2.y - 3, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('line', { x1: xTrous, y1: S2.y + 3, x2: xTrous, y2: H - 6, stroke: 'var(--ink)', 'stroke-width': 3 }, S);
      svg('text', { x: xTrous - 6, y: S1.y - 4, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--ink)', text: 'S₁' }, S);
      svg('text', { x: xTrous - 6, y: S2.y + 14, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--ink)', text: 'S₂' }, S);
      // écran, axe x vers le haut, O
      svg('line', { x1: xE, y1: 22, x2: xE, y2: H - 6, stroke: 'var(--ink)', 'stroke-width': 4 }, S);
      svg('line', { x1: xTrous, y1: yc, x2: xE, y2: yc, stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '6 4' }, S);
      svg('text', { x: xE - 6, y: yc + 14, 'font-size': 11, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'O' }, S);
      svg('text', { x: (xTrous + xE) / 2, y: H - 10, 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)', text: `D${NB}=${NB}${fmt(p.D, 2)}${NB}m` }, S);

      // franges vues de face, à droite de l'écran (x vers le haut)
      const fx = xE + 10, fw = Math.min(46, W - xE - 16);
      const kmax = Math.ceil(H / 2 / is) + 1;
      svg('rect', { x: fx, y: 22, width: fw, height: H - 28, fill: 'var(--ink)' }, S);
      const nb = Math.ceil((H - 28) / 2);
      for (let j = 0; j < nb; j++) {
        const y = 22 + j * 2, x = (yc - y - 1) / is * iM(), I = Math.pow(DIM.intensite(p, x), 0.8);
        if (I > 0.03) svg('rect', { x: fx, y, width: fw, height: 2.2, fill: coul, opacity: I.toFixed(2) }, S);
      }
      svg('text', { x: fx + fw / 2, y: 16, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--ink-3)', text: 'de face' }, S);
      // repères des franges brillantes sur l'écran (k)
      for (let k = -kmax; k <= kmax; k++) {
        const y = yc - k * is;
        if (y < 26 || y > H - 10) continue;
        svg('line', { x1: xE - 5, y1: y, x2: xE + 5, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.3 }, S);
        if (is > 22 || k % 2 === 0) svg('text', { x: xE - 8, y: y - 3, 'font-size': 10, 'text-anchor': 'end', fill: visites[k] ? 'var(--accent-ink)' : 'var(--ink-3)', 'font-weight': visites[k] ? 800 : 400, text: `k${NB}=${NB}${fmt(k, 0)}` }, S);
      }
      // x de M : double flèche de O à M le long de l'écran
      if (Math.abs(yM - yc) > 6) {
        const xa = xE + fw + 14 > W - 4 ? xE - 30 : xE + fw + 14;
        svg('line', { x1: xa, y1: yc, x2: xa, y2: yM, stroke: 'var(--accent-ink)', 'stroke-width': 1.4 }, S);
        svg('text', { x: xa - 3, y: (yc + yM) / 2 + 4, 'font-size': 11, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--accent-ink)', text: 'x', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, S);
      }

      // chemins et ondes : même nombre de longueurs d'onde sur S1M, et δ / λ de plus sur S2M
      const L1 = Math.hypot(M.x - S1.x, M.y - S1.y), L2 = Math.hypot(M.x - S2.x, M.y - S2.y);
      const n1 = L1 / lams, l2 = L2 / (n1 + rAff);              // longueur d'onde le long de S2M (corrigée)
      const montrerOndes = $('optOndes').checked;
      // portion en plus sur S2M : de S2 jusqu'à H, avec MH = n1 longueurs d'onde
      if (rAff > 0.001) {
        const u = { x: (M.x - S2.x) / L2, y: (M.y - S2.y) / L2 }, d = rAff * l2;
        svg('line', { x1: S2.x, y1: S2.y, x2: S2.x + u.x * d, y2: S2.y + u.y * d, stroke: 'var(--cle-bg)', 'stroke-width': 16, 'stroke-linecap': 'round' }, S);
        // arc de centre M passant par H, jusqu'au chemin S1M
        const Rh = L2 - d, a1 = Math.atan2(S2.y + u.y * d - M.y, S2.x + u.x * d - M.x), a2 = Math.atan2(S1.y - M.y, S1.x - M.x);
        let da = a2 - a1; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        const pts = []; for (let j = 0; j <= 16; j++) { const an = a1 + da * j / 16; pts.push(`${(M.x + Rh * Math.cos(an)).toFixed(1)},${(M.y + Rh * Math.sin(an)).toFixed(1)}`); }
        svg('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, S);
        svg('text', { x: S2.x + u.x * d / 2 + 4, y: S2.y + u.y * d / 2 + 22, 'font-size': 12, 'font-weight': 800, fill: 'var(--accent-ink)', text: `δ${NB}=${NB}${DIM.rLambda(rAff)}`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, S);
      }
      svg('line', { x1: S1.x, y1: S1.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '2 3' }, S);
      svg('line', { x1: S2.x, y1: S2.y, x2: M.x, y2: M.y, stroke: 'var(--ink-3)', 'stroke-width': 1, 'stroke-dasharray': '2 3' }, S);
      if (montrerOndes) {
        onde(S1, M, L1, lams, 'var(--ink)');
        onde(S2, M, L2, l2, 'var(--accent)');
      }
      // M
      svg('circle', { cx: M.x, cy: M.y, r: 7, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2 }, S);
      svg('text', { x: M.x - 10, y: M.y + 19, 'font-size': 13, 'font-weight': 800, 'text-anchor': 'end', fill: 'var(--accent-ink)', text: 'M', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 3 }, S);
      valeurs();
    }
    // onde sinusoïdale le long du segment A → B (amplitude perpendiculaire), qui avance avec la phase
    function onde(A, B, L, lam, couleur) {
      const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, amp = Math.min(9, lam * 0.45), pts = [];
      const n = Math.max(40, Math.round(L / 2));
      for (let j = 0; j <= n; j++) {
        const s = L * j / n, v = amp * Math.sin(2 * Math.PI * (s / lam) - phase);
        pts.push(`${(A.x + ux * s - uy * v).toFixed(1)},${(A.y + uy * s + ux * v).toFixed(1)}`);
      }
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: couleur, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, S);
    }
    function borner() {
      const g = geo || geometrie(), lim = Math.floor((g.H / 2 - 30) / g.is * 2) / 2;
      r = Math.max(-lim, Math.min(lim, r)); rAff = Math.max(-lim, Math.min(lim, rAff));
    }

    function valeurs() {
      const x = rAff * iM(), e = DIM.etat(p, x, 0.02);
      C.bande.innerHTML = `<span>x${NB}=${NB}<b>${fmt(x * 1e3, 2)}${NB}mm</b></span>
        <span>δ${NB}=${NB}S₂M${NB}−${NB}S₁M${NB}=${NB}<b>${fmt(rAff * p.nm, 0)}${NB}nm</b>${NB}=${NB}<b>${DIM.rLambda(rAff)}</b></span>
        <span class="dim-etat">${e.nature === 'constructive' ? 'ondes en phase en M' + NB + ': ' : e.nature === 'destructive' ? 'ondes en opposition de phase en M' + NB + ': ' : ''}${e.texte}</span>`;
    }

    /* ---------- déplacement de M (glissé jusqu'à la frange visée) ---------- */
    let anim = null;
    function allerA(cible) {
      r = cible; borner();
      if (DIM.reduit()) { rAff = r; noter(); dessiner(); return; }
      anim = { de: rAff, a: r, t0: performance.now() };
    }
    $('plus').onclick = () => allerA(Math.round((r + pasSaut) / pasSaut) * pasSaut);
    $('moins').onclick = () => allerA(Math.round((r - pasSaut) / pasSaut) * pasSaut);
    $('raz').onclick = () => { visites = {}; qcm = { dd: false, dx: false }; rAff = r = 0; noter(); questions(); dessiner(); };
    $('pasSaut').querySelectorAll('button').forEach(b => { b.onclick = () => {
      pasSaut = Number(b.dataset.v);
      $('pasSaut').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    }; });
    $('vitesse').querySelectorAll('button').forEach(b => { b.onclick = () => {
      vitesse = Number(b.dataset.v);
      $('vitesse').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
    }; });
    function boutonLecture() { $('lecture').textContent = enMarche ? '❚❚ Pause' : '▶ Lecture'; }
    $('lecture').onclick = () => { enMarche = !enMarche; boutonLecture(); };
    $('optOndes').addEventListener('change', dessiner);
    boutonLecture();

    // boucle : propagation des ondes et glissement de M
    let tPrec = performance.now();
    function boucle(t) {
      const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
      let change = false;
      if (enMarche) { phase += dt * 2 * Math.PI * 0.6 * vitesse; change = true; }
      if (anim) {
        const u = Math.min(1, (t - anim.t0) / (700 / vitesse));
        rAff = anim.de + (anim.a - anim.de) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        if (u >= 1) { rAff = anim.a; anim = null; noter(); }
        change = true;
      }
      if (change) dessiner();
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    // glisser M le long de l'écran (ou sur les franges vues de face) ; au lâcher, M va à la frange la plus proche
    DIM.zone(C.fig, pt => {
      if (!geo || pt.x < geo.xE - 30 || pt.y < 20) return null;
      return {
        move: q => { anim = null; rAff = r = (geo.yc - q.y) / geo.is; borner(); dessiner(); },
        fin: () => { r = Math.round(r / pasSaut) * pasSaut; borner(); allerA(r); }
      };
    });

    /* ---------- défis et questions ---------- */
    const defis = DIM.defis($('zoneDefis'), [
      { t: `Fais aller M de la frange k${NB}=${NB}0 à la frange k${NB}=${NB}3, un saut à la fois. Regarde la portion d'onde en plus sur S₂M.`,
        ok: () => [0, 1, 2, 3].every(k => visites[k]), preparer: () => { C.onglet('pas'); allerA(0); } },
      { t: `Place M sur la frange sombre où δ${NB}=${NB}1,5λ (demi-pas).`, ok: () => !anim && Math.abs(rAff - 1.5) < 1e-6,
        preparer: () => { C.onglet('pas'); zone.querySelector('[data-a="pasSaut"] [data-v="0.5"]').click(); } },
      { t: `Réponds aux deux questions (regarde le tableau).`, ok: () => qcm.dd && qcm.dx },
      { t: `Change a, puis fais deux sauts${NB}: Δδ a-t-il changé${NB}? Et Δx${NB}?`,
        ok: () => Math.abs(p.a - DEF.a * 1e-3) > 1e-9 && Object.keys(visites).map(Number).some(k => visites[k + 1]) }
    ], { bilan: `Tous les défis sont réussis${NB}: ouvre le Bilan.`, apres: (i, z) => { if (i === 2) { zq = z; questions(); } } });
    let zq = null;
    function questions() {
      if (!zq || !zq.isConnected) return;
      const Q = [
        { id: 'dd', q: `D'une frange brillante à la suivante, δ augmente de${NB}:`, ch: [['λ / 2', 'λ / 2 sépare une frange brillante de la frange sombre voisine.'], ['λ', ''], ['2λ', 'Regarde la colonne δ du tableau : les nombres se suivent.'], ['a', 'a est l\'écart entre les trous, pas une variation de δ.']], bon: 1 },
        { id: 'dx', q: `…${NB}et x augmente de${NB}:`, ch: [['λ', 'λ est minuscule (quelques centaines de nm) : regarde la colonne x<sub>k</sub>.'], ['i / 2', 'i / 2 sépare une frange brillante de la frange sombre voisine.'], ['i', ''], ['D', 'D est la distance trous – écran.']], bon: 2 }
      ];
      const qs = qcm.dd ? [Q[1]] : [Q[0]];   // une question à la fois
      const zt = document.createElement('div'); zt.className = 'dim-defi-t'; zt.dataset.a = 'qcm';
      const ancien = zq.querySelector('[data-a="qcm"]'); if (ancien) ancien.remove();
      zq.appendChild(zt);
      zt.innerHTML = qs.map(q => `<p><b>${q.q}</b></p><div class="dim-seg" data-q="${q.id}">${q.ch.map((c, j) => `<button type="button" data-j="${j}" aria-pressed="${qcm[q.id] && j === q.bon}">${c[0].replace(/ \/ /g, NB + '/' + NB)}</button>`).join('')}</div><div data-r="${q.id}"></div>`).join('');
      qs.forEach(q => zt.querySelectorAll(`[data-q="${q.id}"] button`).forEach(b => { b.onclick = () => {
        const j = Number(b.dataset.j), ok = j === q.bon;
        zt.querySelectorAll(`[data-q="${q.id}"] button`).forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
        const dejaDd = qcm.dd;
        if (ok) qcm[q.id] = true;
        if (ok && q.id === 'dd' && !dejaDd) { questions(); verifier(); return; }
        zt.querySelector(`[data-r="${q.id}"]`).innerHTML = ok
          ? `<div class="callout-success dim-msg-in">Juste${NB}!</div>`
          : `<div class="callout-danger dim-msg-in"><b>Ce n'est pas ça.</b> ${q.ch[j][1].replace(/ : /g, NB + ': ').replace(/ \/ /g, NB + '/' + NB)}</div>`;
        verifier();
      }; }));
    }
    function verifier() { defis.verifier({}); }

    addEventListener('resize', dessiner);
    questions(); noter(); dessiner();
  }

  window.MAQ_C = { lancer };
})();
