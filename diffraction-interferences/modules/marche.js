/* ============================================================
   Animation « différence de marche » (module 2), sur un écran.
   Deux situations (boutons au-dessus des réglages) :
     - Surface de l'eau (vue de dessus) : deux sources synchrones S1 et S2, en phase
       (déphasage réglable seulement en option « avancé ») ; le point M se glisse partout ;
       fond « surface de l'eau » (canvas, calcul point par point, recalculé quand un réglage change,
       seule la phase change à chaque image) ;
     - Lumière : fentes d'Young (vue de côté) : un laser éclaire deux fentes distantes de a,
       de largeur b ; M ne se déplace que sur l'écran ; l'écran montre interférences + diffraction.
   Dans les deux cas : les deux ondes le long de S1M et S2M (affichables / masquables), δ et δ / λ
   en continu, « constructive / destructive / intermédiaire » écrit en clair, et S2 qu'on fait
   pivoter autour de M jusqu'à la droite (S1M) pour voir le chemin supplémentaire et la portion
   d'onde en plus. Sous la figure, toujours visible : le graphique temporel des deux ondes reçues
   en M et de leur somme.
   Onglet « Pas à pas » (surface de l'eau) : déroulé scripté ; M part de la frange centrale (δ = 0)
   puis va sur δ = 0,5λ ; λ ; 1,5λ ; 2λ ; −0,5λ ; −λ ; la portion δ est surlignée au début du
   chemin le plus long ; un texte explique chaque étape (en phase / opposition de phase).
   Les sources sont dessinées en anneaux pour ne pas masquer les ondes.

   DI.simMarche(zone)   construit la page (cadre DI.cadre, défis DI.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const NB = '\u00a0';
  const LAM0 = 1.5, E0 = 8, XG = 14;   // surface de l'eau : λ et S1S2 par défaut (cm), abscisse de M du « pas à pas »
  const { fmt, el2: svg, rLambda } = DI;

  function simMarche(zone) {
    const C = DI.cadre(zone, {
      badge: 'MODULE 2 · ANIMATION', titre: 'Différence de marche', cls: 'di-proj di-dm',
      bande: '<div class="di-bande" data-a="bande" aria-live="polite"></div>',
      bas: '<div class="di-temps" data-a="temps"></div>',
      onglets: [
        { id: 'regl', nom: 'Réglages', sections: ['sit', 'regl'], sectionsOrdi: ['sit', 'regl', 'm'] },
        { id: 'guide', nom: 'Pas à pas', sections: ['guide'] },
        { id: 'm', nom: 'Déplacer M', tel: true, sections: ['m'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'sit', html: `<div class="di-seg di-sits" data-a="mode"><button type="button" data-m="eau" aria-pressed="true">Surface de l'eau</button><button type="button" data-m="lumiere" aria-pressed="false">Lumière : fentes d'Young</button></div>` },
        { id: 'regl', html: `<div data-a="reglEau">${[
            DI.reglage({ id: 'lamE', nom: 'Longueur d\'onde λ', min: 0.6, max: 2.0, pas: 0.05, val: LAM0 }),
            DI.reglage({ id: 'e', nom: 'Distance S₁S₂', min: 0, max: 14, pas: 0.1, val: E0 })].join('')}
            <label class="di-cocher"><input type="checkbox" data-a="optEau" checked> Fond : surface de l'eau</label>
            <label class="di-cocher"><input type="checkbox" data-a="optAvance"> Avancé : déphasage entre les sources</label>
            <div data-a="reglPhi" hidden>${DI.reglage({ id: 'phi', nom: 'Retard de S₂ (en périodes)', min: 0, max: 1, pas: 0.05, val: 0 })}</div></div>
          <div data-a="reglLum" hidden>${[
            DI.reglage({ id: 'lamL', nom: 'Longueur d\'onde λ', min: 400, max: 750, pas: 5, val: 650 }),
            DI.reglage({ id: 'aL', nom: 'Distance a entre les fentes', min: 0.20, max: 1.00, pas: 0.01, val: 0.50 }),
            DI.reglage({ id: 'bL', nom: 'Largeur b des fentes', min: 0.02, max: 0.20, pas: 0.005, val: 0.10 })].join('')}
            <p class="di-p">Écran à D${NB}=${NB}2,00${NB}m des fentes.</p></div>
          <label class="di-cocher"><input type="checkbox" data-a="optOndes" checked> Ondes le long des chemins</label>` },
        { id: 'm', html: `<span class="di-lab">Déplacer M</span>
            <div class="di-fleches"><button type="button" class="di-fleche" data-a="mG" aria-label="M vers la gauche">◀</button><button type="button" class="di-fleche" data-a="mH" aria-label="M vers le haut">▲</button><button type="button" class="di-fleche" data-a="mB" aria-label="M vers le bas">▼</button><button type="button" class="di-fleche" data-a="mD" aria-label="M vers la droite">▶</button></div>
            <div class="di-fleches"><button type="button" class="btn-primary" data-a="rabattre">Rabattre S₂ sur (S₁M)</button>
              <button type="button" class="btn-secondary di-lire" data-a="lecture">❚❚ Pause</button></div>` },
        { id: 'guide', html: `<p class="di-p">Surface de l'eau${NB}: M part de la frange centrale, puis s'arrête sur les interférences destructives et constructives suivantes, vers le haut puis vers le bas.</p>
            <div class="di-guide" data-a="guideTxt" aria-live="polite"></div>
            <div class="di-fleches"><button type="button" class="btn-primary" data-a="guideSuite">Commencer →</button>
              <button type="button" class="btn-secondary" data-a="rabattre2">Rabattre S₂ sur (S₁M)</button></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: `<div class="di-bilan">
            <div class="cle"><p><b>Différence de marche</b>${NB}: δ${NB}=${NB}S₂M${NB}−${NB}S₁M (le chemin en plus de l'onde issue de S₂).</p></div>
            <div class="cle"><p>Sources en phase${NB}:</p><p><b>δ${NB}=${NB}kλ</b> (k entier)${NB}: ondes en phase en M, interférences <b>constructives</b>.</p>
              <p><b>δ${NB}=${NB}(k${NB}+${NB}½)λ</b>${NB}: ondes en opposition de phase en M, interférences <b>destructives</b> (la somme est nulle si les deux ondes ont la même amplitude).</p></div>
            <div class="cle"><p>Fentes d'Young${NB}: franges brillantes (constructives) et sombres (destructives), dans la tache de diffraction d'une fente.</p></div></div>` }
      ]
    });
    const $ = C.$, bande = $('bande');

    /* ---------- état ---------- */
    let mode = 'eau', enMarche = !DI.reduit(), phase = 0, rab = 0, rabCible = 0;
    let M = { x: XG, y: 0 };               // eau : en cm, origine au milieu de S1S2 ; départ sur la frange centrale (δ = 0)
    let xL = 0;                            // lumière : abscisse de M sur l'écran (m)
    let p = {}, motif = null, champ = null, faits = { lamAvant: null, bAvant: null };
    // pas à pas : étape en cours (−1 : pas commencé), déplacement de M en cours
    const guide = { actif: false, etape: -1, anim: null };
    const R = DI.lierReglages(zone, {
      lamE: { aff: v => fmt(v, 2) + NB + 'cm' }, e: { aff: v => fmt(v, 1) + NB + 'cm' }, phi: { aff: v => fmt(v, 2) + NB + 'T' },
      lamL: { aff: v => v + NB + 'nm' }, aL: { aff: v => fmt(v, 2) + NB + 'mm' }, bL: { aff: v => fmt(v, 3) + NB + 'mm' }
    }, v => { lire(v); champ = null; motif = null; dessiner(); verifier(); });
    function lire(v) {
      p = { lamE: v.lamE, e: v.e, phi: $('optAvance').checked ? v.phi : 0, lam: v.lamL * 1e-9, nm: v.lamL, a: v.aL * 1e-3, b: v.bL * 1e-3, D: 2.0 };
      if (faits.lamAvant === null) { faits.lamAvant = v.lamL; faits.bAvant = v.bL; }
    }
    lire(R.lire());
    $('optAvance').addEventListener('change', () => { $('reglPhi').hidden = !$('optAvance').checked; lire(R.lire()); champ = null; dessiner(); });
    $('optEau').addEventListener('change', () => dessiner());
    $('optOndes').addEventListener('change', () => dessiner());
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => choisirMode(b.dataset.m); });
    function choisirMode(m) {
      mode = m; rab = rabCible = 0;
      $('mode').querySelectorAll('button').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === m ? 'true' : 'false'));
      $('reglEau').hidden = m !== 'eau'; $('reglLum').hidden = m !== 'lumiere';
      boutonRab(); dessiner(); verifier();
    }

    /* ---------- figure : canvas (surface de l'eau) sous un SVG ---------- */
    C.fig.innerHTML = '<canvas class="di-eau" aria-hidden="true"></canvas><div class="di-svg"></div>';
    const cv = C.fig.querySelector('canvas'), zs = C.fig.querySelector('.di-svg');
    let S = null, g = null;
    function geometrie() {
      // t : échelle des textes et des traits (agrandie en projection, assets/projection.js)
      const W = C.fig.clientWidth, H = C.fig.clientHeight, tel = W < 560, t = (tel ? 0.8 : 1) * (window.PROJ ? PROJ.k() : 1);
      if (mode === 'eau') {
        const s = Math.min((W - 16) / 24, (H - 16) / 16);                 // px par cm (16 cm de haut au moins)
        return { W, H, tel, t, s, x0: 8 + 3 * s, yc: H / 2 };
      }
      const fw = tel ? 30 : 44, xS0 = W - 6 - fw, xE = xS0 - (tel ? 16 : 22), yT = 22, yB = H - 30, yc = (yT + yB) / 2;
      const iDef = 650e-9 * 2 / 0.5e-3, i = p.lam * p.D / p.a;
      const is = Math.max(30, Math.min(70, (yB - yT) * 0.12)) * i / iDef;   // interfrange dessiné
      const lw = tel ? 30 : 46, Ds = xE - lw - 70, as = Math.min((yB - yT) * 0.3, 150) * p.a * 1e3;
      return { W, H, tel, t, fw, xS0, xE, yT, yB, yc, is, as, Ds, lw, xF: xE - Ds, lams: is * as / Ds, i };
    }
    // positions (px) de S1, S2, M
    function points() {
      if (mode === 'eau') {
        const P = (x, y) => ({ x: g.x0 + (x + 3) * g.s - 3 * g.s, y: g.yc - y * g.s });
        return { S1: P(0, p.e / 2), S2: P(0, -p.e / 2), M: P(M.x, M.y), lam: p.lamE * g.s };
      }
      return { S1: { x: g.xF, y: g.yc - g.as / 2 }, S2: { x: g.xF, y: g.yc + g.as / 2 }, M: { x: g.xE, y: g.yc - xL / g.i * g.is }, lam: g.lams };
    }
    // δ / λ en M (lumière : δ = a x / D)
    function rapport() {
      if (mode === 'eau') {
        const d1 = Math.hypot(M.x, M.y - p.e / 2), d2 = Math.hypot(M.x, M.y + p.e / 2);
        return { r: (d2 - d1) / p.lamE, d: d2 - d1 };
      }
      const d = p.a * xL / p.D;
      return { r: d / p.lam, d };
    }
    // enveloppe de diffraction d'une fente (amplitude) au point M de l'écran
    const enveloppe = () => (mode === 'eau' ? 1 : Math.sqrt(DI.sinc2(Math.PI * p.b * xL / (p.lam * p.D))));

    function dessiner() {
      const W = C.fig.clientWidth, H = C.fig.clientHeight;
      if (!W || !H) return;
      g = geometrie();
      const P = points(), { r } = rapport(), t = g.t, fs = 16 * t;
      // fond
      cv.hidden = !(mode === 'eau' && $('optEau').checked);
      if (!cv.hidden) eau(P);
      zs.innerHTML = '';
      S = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': mode === 'eau' ? 'Vue de dessus : deux sources S1 et S2 et le point M ; les ondes le long des chemins' : 'Vue de côté : laser, deux fentes, écran ; le point M sur l\'écran' }, zs);
      if (mode === 'lumiere') decorLumiere(P, t);
      // S2 éventuellement rabattu autour de M sur la droite (S1M)
      const L1 = Math.hypot(P.M.x - P.S1.x, P.M.y - P.S1.y), L2 = Math.hypot(P.M.x - P.S2.x, P.M.y - P.S2.y);
      const a2 = Math.atan2(P.S2.y - P.M.y, P.S2.x - P.M.x), a1 = Math.atan2(P.S1.y - P.M.y, P.S1.x - P.M.x);
      let da = a1 - a2; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      const an = a2 + da * rab, S2r = { x: P.M.x + L2 * Math.cos(an), y: P.M.y + L2 * Math.sin(an) };
      // longueurs d'onde le long des chemins (lumière : le schéma n'est pas à l'échelle, on garde δ / λ juste)
      let l1 = P.lam, l2 = P.lam;
      if (mode === 'lumiere') { if (r >= 0) l2 = L2 / (L1 / P.lam + r); else l1 = L1 / (L2 / P.lam - r); }
      // portion en plus (δ) quand S2 est rabattu
      if (rab > 0.98 && Math.abs(r) > 0.02) {
        const A = r > 0 ? S2r : P.S1, u = { x: (P.M.x - A.x) / Math.hypot(P.M.x - A.x, P.M.y - A.y), y: (P.M.y - A.y) / Math.hypot(P.M.x - A.x, P.M.y - A.y) };
        const d = Math.abs(r) * (r > 0 ? l2 : l1);
        svg('line', { x1: A.x, y1: A.y, x2: A.x + u.x * d, y2: A.y + u.y * d, stroke: 'var(--accent)', 'stroke-width': 22 * t, 'stroke-linecap': 'round', opacity: 0.25 }, S);
        // étiquette à côté de la portion, du côté « bas » de la droite (loin des noms des sources)
        let nx = -u.y, ny = u.x; if (ny < 0) { nx = -nx; ny = -ny; }
        const sl = Math.max(d / 2, 80 * t);
        svg('text', { x: A.x + u.x * sl + nx * 30 * t, y: A.y + u.y * sl + ny * 30 * t + 6 * t, 'font-size': 18 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--accent-ink)', text: `δ${NB}=${NB}${rLambda(r)}`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      // pas à pas : la portion δ au début du chemin le plus long (le reste a la même longueur que l'autre chemin)
      if (guide.actif && mode === 'eau' && rab < 0.02 && Math.abs(r) > 0.01) {
        const A = r > 0 ? P.S2 : P.S1, L = r > 0 ? L2 : L1, u = { x: (P.M.x - A.x) / L, y: (P.M.y - A.y) / L }, d = Math.abs(r) * P.lam;
        svg('line', { x1: A.x, y1: A.y, x2: A.x + u.x * d, y2: A.y + u.y * d, stroke: 'var(--med-or)', 'stroke-width': 24 * t, 'stroke-linecap': 'butt', opacity: 0.8 }, S);
        [0, d].forEach(s => svg('line', { x1: A.x + u.x * s - u.y * 18 * t, y1: A.y + u.y * s + u.x * 18 * t, x2: A.x + u.x * s + u.y * 18 * t, y2: A.y + u.y * s - u.x * 18 * t, stroke: 'var(--accent-ink)', 'stroke-width': 2.4 * t }, S));
        // étiquette du côté extérieur (au-dessus de S1 ou au-dessous de S2)
        const sens = r > 0 ? 1 : -1;
        svg('text', { x: A.x + u.x * d / 2, y: A.y + u.y * d / 2 + sens * 40 * t, 'font-size': 18 * t, 'font-weight': 800, 'text-anchor': 'start', fill: 'var(--accent-ink)', text: `δ${NB}=${NB}${rLambda(r)}`, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      }
      // chemins
      svg('line', { x1: P.S1.x, y1: P.S1.y, x2: P.M.x, y2: P.M.y, stroke: 'var(--ink-2)', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, S);
      svg('line', { x1: S2r.x, y1: S2r.y, x2: P.M.x, y2: P.M.y, stroke: 'var(--accent-ink)', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, S);
      if (rab > 0.01) {   // arc décrit par S2 autour de M
        const pts = []; for (let j = 0; j <= 20; j++) { const b = a2 + da * rab * j / 20; pts.push(`${(P.M.x + L2 * Math.cos(b)).toFixed(1)},${(P.M.y + L2 * Math.sin(b)).toFixed(1)}`); }
        svg('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1.3, 'stroke-dasharray': '3 4' }, S);
      }
      if ($('optOndes').checked) {
        onde(P.S1, P.M, l1, 'var(--ink)', 0, t);
        onde(S2r, P.M, l2, 'var(--accent)', 2 * Math.PI * p.phi, t);
      }
      // sources et M : anneaux qui ne masquent pas le début des ondes
      const cercle = (q, c) => svg('circle', { cx: q.x, cy: q.y, r: 6 * t, fill: 'none', stroke: c, 'stroke-width': 3 * t }, S);
      cercle(P.S1, 'var(--ink)'); cercle(S2r, 'var(--accent)');
      if (rab > 0.01) svg('circle', { cx: P.S2.x, cy: P.S2.y, r: 6 * t, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, S);
      nom(P.S1.x - 12 * t, P.S1.y - 12 * t, 'S', '1', fs, 'var(--ink)');
      nom(S2r.x - 12 * t, S2r.y + 26 * t, 'S', '2', fs, 'var(--accent-ink)');
      svg('circle', { cx: P.M.x, cy: P.M.y, r: 7 * t, fill: 'var(--accent)', stroke: 'var(--sheet)', 'stroke-width': 2.5 }, S);
      svg('text', { x: P.M.x + 14 * t, y: P.M.y - 12 * t, 'font-size': 19 * t, 'font-weight': 800, fill: 'var(--accent-ink)', text: 'M', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 5 }, S);
      if (mode === 'eau') svg('text', { x: 8, y: 18 * t, 'font-size': 12 * t, fill: 'var(--ink-2)', text: 'Vue de dessus (cuve à ondes)', 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      valeurs(); temps();
    }
    function nom(x, y, n, s, taille, c) {
      const e = svg('text', { x, y, 'font-size': taille, 'font-weight': 800, 'text-anchor': 'end', fill: c, 'paint-order': 'stroke', stroke: 'var(--sheet)', 'stroke-width': 4 }, S);
      e.appendChild(document.createTextNode(n));
      svg('tspan', { dy: 5, 'font-size': taille * 0.72, text: s }, e);
    }
    // onde le long de A → M : élongation sin(2π s / λ − phase − déphasage), s depuis la source
    function onde(A, B, lam, couleur, dephasage, t) {
      const L = Math.hypot(B.x - A.x, B.y - A.y);
      if (L < 2) return;
      const ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, amp = Math.min(22 * t, lam * 0.45), pts = [], n = Math.max(40, Math.round(L / 2));
      for (let j = 0; j <= n; j++) {
        const s = L * j / n, v = amp * Math.sin(2 * Math.PI * s / lam - phase - dephasage);
        pts.push(`${(A.x + ux * s - uy * v).toFixed(1)},${(A.y + uy * s + ux * v).toFixed(1)}`);
      }
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: couleur, 'stroke-width': 3.2 * t, 'stroke-linejoin': 'round' }, S);
    }
    // vue de côté : laser large, fentes, écran avec la figure d'interférences et de diffraction
    function decorLumiere(P, t) {
      const coul = `rgb(${DI.rgbLambda(p.nm).join(',')})`, hL = g.as + 40 * t;
      svg('rect', { x: 6, y: g.yc - hL / 2, width: g.lw, height: hL, rx: 6, fill: 'var(--ink)' }, S);
      svg('text', { x: 6 + g.lw / 2, y: g.yc + 5, 'font-size': 13 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--sheet)', text: 'laser', transform: `rotate(-90 ${6 + g.lw / 2} ${g.yc})` }, S);
      svg('rect', { x: 6 + g.lw, y: g.yc - hL / 2 + 6, width: g.xF - 6 - g.lw, height: hL - 12, fill: coul, opacity: 0.4 }, S);
      const ep = 5 * t, bpx = Math.max(3, g.as * p.b / p.a);   // largeur des fentes, à la même échelle que a
      [[g.yT, P.S1.y - bpx / 2], [P.S1.y + bpx / 2, P.S2.y - bpx / 2], [P.S2.y + bpx / 2, g.yB]].forEach(([y1, y2]) => svg('line', { x1: g.xF, y1, x2: g.xF, y2, stroke: 'var(--ink)', 'stroke-width': ep }, S));
      svg('line', { x1: g.xF, y1: g.yc, x2: g.xE, y2: g.yc, stroke: 'var(--ink-3)', 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }, S);
      svg('line', { x1: g.xE, y1: g.yT, x2: g.xE, y2: g.yB, stroke: 'var(--ink)', 'stroke-width': 5 * t }, S);
      svg('text', { x: g.xE - 6, y: g.yc + 18 * t, 'font-size': 13 * t, 'font-weight': 700, 'text-anchor': 'end', fill: 'var(--ink-2)', text: 'O' }, S);
      if (!motif) motif = image(Math.round(g.yB - g.yT));
      svg('rect', { x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, fill: '#000' }, S);
      svg('image', { href: motif, x: g.xS0, y: g.yT, width: g.fw, height: g.yB - g.yT, preserveAspectRatio: 'none' }, S);
      svg('text', { x: 8, y: 16 * t, 'font-size': 12 * t, fill: 'var(--ink-2)', text: 'Vue de côté (schéma : a, b, λ et x très agrandis)' }, S);
      svg('text', { x: (g.xF + g.xE) / 2, y: g.yB + 22 * t, 'font-size': 14 * t, 'font-weight': 800, 'text-anchor': 'middle', fill: 'var(--ink)', text: `D${NB}=${NB}2,00${NB}m` }, S);
    }
    function image(h) {
      const c = document.createElement('canvas'); c.width = 1; c.height = Math.max(2, h);
      const ctx = c.getContext('2d'), img = ctx.createImageData(1, c.height), rgb = DI.rgbLambda(p.nm);
      for (let j = 0; j < c.height; j++) {
        const x = (g.yc - (g.yT + j + 0.5)) / g.is * g.i;
        const k = DI.eclatFranges(Math.pow(Math.cos(Math.PI * p.a * x / (p.lam * p.D)), 2), DI.sinc2(Math.PI * p.b * x / (p.lam * p.D)));
        img.data.set([rgb[0] * k, rgb[1] * k, rgb[2] * k, 255], 4 * j);
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL();
    }
    // surface de l'eau : amplitude complexe calculée une fois par réglage, puis seule la phase change
    const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h); const v = m ? parseInt(m[1], 16) : 0x5a3fc4; return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    function eau(P) {
      const cel = g.tel ? 3 : 4, nx = Math.ceil(g.W / cel), ny = Math.ceil(g.H / cel);
      if (!champ || champ.nx !== nx || champ.ny !== ny) {
        cv.width = nx; cv.height = ny;
        const re = new Float32Array(nx * ny), im = new Float32Array(nx * ny), k = 2 * Math.PI / P.lam, ph2 = 2 * Math.PI * p.phi;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const x = (i + 0.5) * cel, y = (j + 0.5) * cel;
          const r1 = Math.hypot(x - P.S1.x, y - P.S1.y), r2 = Math.hypot(x - P.S2.x, y - P.S2.y);
          const A1 = 1 / Math.sqrt(r1 / P.lam + 0.6), A2 = 1 / Math.sqrt(r2 / P.lam + 0.6);
          re[j * nx + i] = A1 * Math.cos(k * r1) + A2 * Math.cos(k * r2 + ph2);
          im[j * nx + i] = A1 * Math.sin(k * r1) + A2 * Math.sin(k * r2 + ph2);
        }
        champ = { nx, ny, re, im, img: cv.getContext('2d').createImageData(nx, ny), c0: hex(DI.couleur('--sheet')), c1: hex(DI.couleur('--accent')) };
      }
      const { re, im, img, c0, c1 } = champ, cp = Math.cos(phase), sp = Math.sin(phase), d = img.data;
      for (let q = 0; q < nx * ny; q++) {
        // élongation : Re(A e^{−i phase}) ; de −1 (creux, clair) à 1 (crête, foncé)
        const v = Math.max(-1, Math.min(1, (re[q] * sp - im[q] * cp) * 0.9)), u = (v + 1) / 2 * 0.85;
        d[4 * q] = c0[0] + (c1[0] - c0[0]) * u; d[4 * q + 1] = c0[1] + (c1[1] - c0[1]) * u; d[4 * q + 2] = c0[2] + (c1[2] - c0[2]) * u; d[4 * q + 3] = 255;
      }
      cv.getContext('2d').putImageData(img, 0, 0);
    }

    /* ---------- valeurs et graphique temporel ---------- */
    function nature(rEff) {
      const k = Math.round(rEff), kd = Math.floor(rEff);
      if (Math.abs(rEff - k) < 0.05) return 'c';
      if (Math.abs(rEff - kd - 0.5) < 0.05) return 'd';
      return 'i';
    }
    function valeurs() {
      const { r, d } = rapport(), rEff = r + p.phi, n = nature(mode === 'eau' ? rEff : r);
      const dTxt = mode === 'eau' ? `${fmt(d, 2)}${NB}cm` : `${fmt(d * 1e9, 0)}${NB}nm`;
      const txt = n === 'c' ? 'ondes en phase en M : interférences constructives' : n === 'd' ? 'ondes en opposition de phase en M : interférences destructives' : 'interférences intermédiaires (ni en phase, ni en opposition de phase)';
      bande.innerHTML = `<span>δ${NB}=${NB}S₂M${NB}−${NB}S₁M${NB}=${NB}<b>${dTxt}</b>${NB}=${NB}<b>${rLambda(r)}</b></span>
        ${mode === 'lumiere' ? `<span>x${NB}=${NB}<b>${fmt(xL * 1e3, 2)}${NB}mm</b></span>` : ''}
        <span class="di-etat">${txt.replace(' : ', NB + ': ')}</span>${p.phi && mode === 'eau' ? `<span>(sources déphasées${NB}: les conditions δ${NB}=${NB}kλ ne valent que pour des sources en phase)</span>` : ''}`;
    }
    function temps() {
      const z = $('temps'), W = z.clientWidth, H = z.clientHeight;
      if (!W || !H) return;
      const { r } = rapport(), ph = 2 * Math.PI * ((mode === 'eau' ? p.phi : 0) + r), A = enveloppe(), t = g.t;
      // trois bandes : S1 (1/4 de la hauteur), S2 (1/4), somme (1/2, car elle va jusqu'à 2 fois l'amplitude)
      const lignes = [['onde reçue de S₁', 0, 'var(--ink)', 1], ['onde reçue de S₂', ph, 'var(--accent)', 1], ['somme', null, 'var(--ink)', 2]];
      const q = H / 4, ycs = [q / 2, 1.5 * q, 3 * q], amp = q * 0.44;   // même échelle pour les trois courbes
      const x0 = g.tel ? 64 : 150 * t, n2 = nature(mode === 'eau' ? r + p.phi : r), xd = W - (g.tel ? 8 : 210 * t), L = xd - x0 - 8, per = L / 2.2;
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique temporel en M : onde reçue de S1, onde reçue de S2 et leur somme">`;
      lignes.forEach(([n, pp, c, ep], j) => {
        const yc = ycs[j];
        s += `<line x1="${x0}" y1="${yc}" x2="${W - 4}" y2="${yc}" stroke="var(--paper-3)" stroke-width="1.2"/>`;
        s += `<text x="${x0 - 8}" y="${yc + 5}" font-size="${13 * t}" font-weight="800" text-anchor="end" fill="${c === 'var(--accent)' ? 'var(--accent-ink)' : 'var(--ink)'}">${g.tel ? ['S₁', 'S₂', 'somme'][j] : n}</text>`;
        const pts = [];
        for (let x = 0; x <= L; x += 2) {
          const tt = 2 * Math.PI * x / per - phase;
          const y = pp === null ? A * (Math.sin(tt) + Math.sin(tt - ph)) : A * Math.sin(tt - pp);
          pts.push(`${(x0 + x).toFixed(1)},${(yc - y * amp).toFixed(1)}`);
        }
        s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="${(ep === 2 ? 3.6 : 2.8) * t}" stroke-linejoin="round"/>`;
      });
      // à droite : en phase / en opposition de phase (ordinateur seulement)
      if (!g.tel && n2 !== 'i') {
        const dit = n2 === 'c' ? ['en phase', 'somme : amplitude double'] : ['en opposition de phase', 'somme nulle'];
        s += `<text x="${xd + 6}" y="${q + 5}" font-size="${15 * t}" font-weight="800" fill="var(--accent-ink)">${dit[0]}</text>`;
        s += `<text x="${xd + 6}" y="${3 * q + 5}" font-size="${15 * t}" font-weight="800" fill="var(--ink)">${dit[1]}</text>`;
      }
      z.innerHTML = s + '</svg>';
    }

    /* ---------- déplacer M (glisser, flèches) ---------- */
    function bornerM() {
      if (mode === 'eau') { M.x = Math.max(2, Math.min((g.W - 16) / g.s - 4, M.x)); const ym = (g.H / 2 - 10) / g.s; M.y = Math.max(-ym, Math.min(ym, M.y)); }
      else { const lim = ((g.yB - g.yT) / 2 - 6) / g.is * g.i; xL = Math.max(-lim, Math.min(lim, xL)); }
    }
    DI.glisser(C.fig, pt => {
      if (!g) return null;
      const P = points();
      if (mode === 'eau') {
        if (Math.hypot(pt.x - P.M.x, pt.y - P.M.y) > 44) return null;
        return { move: q => { M.x = (q.x - g.x0) / g.s; M.y = (g.yc - q.y) / g.s; bornerM(); rab = rabCible = 0; boutonRab(); dessiner(); }, fin: verifier };
      }
      if (pt.x < g.xE - 50) return null;
      return { move: q => { xL = (g.yc - q.y) / g.is * g.i; bornerM(); rab = rabCible = 0; boutonRab(); dessiner(); }, fin: verifier };
    });
    const pas = () => (mode === 'eau' ? 0.1 : g.i / 20);
    const bouger = (dx, dy) => { if (mode === 'eau') { M.x += dx * pas(); M.y += dy * pas(); } else xL += dy * pas(); bornerM(); rab = rabCible = 0; boutonRab(); dessiner(); verifier(); };
    DI.repeter($('mG'), () => bouger(-1, 0)); DI.repeter($('mD'), () => bouger(1, 0));
    DI.repeter($('mH'), () => bouger(0, 1)); DI.repeter($('mB'), () => bouger(0, -1));

    /* ---------- rabattre S2 autour de M, lecture / pause ---------- */
    let rabFait = false;
    function boutonRab() { ['rabattre', 'rabattre2'].forEach(id => { $(id).textContent = rabCible ? 'Remettre S₂ en place' : 'Rabattre S₂ sur (S₁M)'; }); }
    $('rabattre').onclick = $('rabattre2').onclick = () => {
      rabCible = rabCible ? 0 : 1; boutonRab();
      if (DI.reduit()) { rab = rabCible; dessiner(); verifier(); }
    };

    /* ---------- pas à pas (surface de l'eau) ---------- */
    const B = (h) => h.replace(/ ([:;!?])/g, NB + '$1');
    const ETAPES = [
      { k: 0, txt: `<p><b>δ${NB}=${NB}0</b>${NB}: M est sur la ligne centrale, à la même distance des deux sources (S₁M${NB}=${NB}S₂M).</p><p>Les deux ondes reçues en M sont <b>identiques</b> (graphique)${NB}: elles sont en phase, leur somme a une amplitude double. Interférences <b>constructives</b>.</p>` },
      { k: 0.5, txt: `<p>M monte jusqu'à la première interférence <b>destructive</b>. Le chemin S₂M devient plus long${NB}: la portion surlignée au début de S₂M est la différence de marche δ.</p><p><b>δ${NB}=${NB}0,5λ${NB}=${NB}λ${NB}/${NB}2</b>${NB}: les deux ondes arrivent en <b>opposition de phase</b> (graphique), leur somme est nulle.</p>` },
      { k: 1, txt: `<p>Interférence <b>constructive</b> suivante${NB}: <b>δ${NB}=${NB}λ</b>.</p><p>L'onde issue de S₂ a une longueur d'onde de retard${NB}: les deux ondes sont de nouveau <b>en phase</b>, la somme a une amplitude double.</p>` },
      { k: 1.5, txt: `<p>Interférence <b>destructive</b> suivante${NB}: <b>δ${NB}=${NB}1,5λ</b>.</p><p>Une longueur d'onde et demie de retard${NB}: les ondes sont en <b>opposition de phase</b>, la somme est nulle.</p>` },
      { k: 2, txt: `<p>Interférence <b>constructive</b> suivante${NB}: <b>δ${NB}=${NB}2λ</b>.</p><p>Deux longueurs d'onde de retard${NB}: les ondes sont <b>en phase</b>.</p>` },
      { k: -0.5, txt: `<p>M passe sous la ligne centrale. C'est maintenant S₁M le chemin le plus long${NB}: δ${NB}=${NB}S₂M${NB}−${NB}S₁M est négative.</p><p><b>δ${NB}=${NB}−0,5λ</b>${NB}: <b>opposition de phase</b>, interférences <b>destructives</b>.</p>` },
      { k: -1, txt: `<p><b>δ${NB}=${NB}−λ</b>${NB}: les ondes sont <b>en phase</b>, interférences <b>constructives</b>.</p>` },
      { k: null, txt: `<p><b>Bilan</b> (sources en phase)${NB}:</p><p>constructives (ondes en phase) quand <b>δ${NB}=${NB}kλ</b>${NB}: 0${NB}; ±λ${NB}; ±2λ…</p><p>destructives (opposition de phase) quand <b>δ${NB}=${NB}(k${NB}+${NB}½)λ</b>${NB}: ±0,5λ${NB}; ±1,5λ…</p><p>(k entier)</p>` }
    ];
    // ordonnée de M (cm) sur la verticale x pour que δ = kλ (δ croît avec y : dichotomie)
    function yPour(k, x) {
      const dl = y => (Math.hypot(x, y + p.e / 2) - Math.hypot(x, y - p.e / 2)) / p.lamE - k;
      const ym = (g.H / 2 - 10) / g.s;
      let a = -ym, b = ym;
      if (dl(a) > 0) return a; if (dl(b) < 0) return b;
      for (let n = 0; n < 50; n++) { const m = (a + b) / 2; if (dl(m) < 0) a = m; else b = m; }
      return (a + b) / 2;
    }
    function guideAfficher() {
      const e = ETAPES[guide.etape];
      $('guideTxt').innerHTML = e ? B(e.txt) : '';
      const fin = guide.etape >= ETAPES.length - 1;
      $('guideSuite').textContent = guide.anim ? 'M se déplace…' : guide.etape < 0 ? 'Commencer →' : fin ? 'Recommencer' : 'Étape suivante →';
      $('guideSuite').disabled = !!guide.anim;
    }
    function guideAller(k) {
      const x = Math.min(XG, (g.W - 16) / g.s - 4), y = yPour(k, x);
      if (DI.reduit()) { M.x = x; M.y = y; guide.anim = null; }
      else guide.anim = { x0: M.x, y0: M.y, x1: x, y1: y, t: 0, dur: Math.min(3, 0.8 + Math.hypot(x - M.x, y - M.y) * 0.25) };
    }
    $('guideSuite').onclick = () => {
      if (guide.anim) return;
      // surface de l'eau, sources en phase, λ et S1S2 par défaut (aussi si l'élève a changé de situation ou de réglage entre deux étapes)
      if (mode !== 'eau') choisirMode('eau');
      $('optAvance').checked = false; $('reglPhi').hidden = true;
      R.mettre('lamE', LAM0); lire(R.mettre('e', E0)); champ = null; g = geometrie();
      if (guide.etape < 0 || guide.etape >= ETAPES.length - 1) {
        // départ : M sur la frange centrale
        rab = rabCible = 0; boutonRab(); guide.actif = true; guide.etape = 0;
        M.x = Math.min(XG, (g.W - 16) / g.s - 4); M.y = 0;
      } else {
        guide.etape++;
        if (ETAPES[guide.etape].k !== null) { rab = rabCible = 0; boutonRab(); guideAller(ETAPES[guide.etape].k); }
      }
      guideAfficher(); dessiner(); verifier();
    };
    guideAfficher();
    function boutonLecture() { $('lecture').textContent = enMarche ? '❚❚ Pause' : '▶ Lecture'; }
    $('lecture').onclick = () => { enMarche = !enMarche; boutonLecture(); };
    boutonLecture();
    let tPrec = performance.now();
    function boucle(tt) {
      const dt = Math.min(0.05, (tt - tPrec) / 1000); tPrec = tt;
      let change = false;
      if (enMarche) { phase += dt * 2 * Math.PI * 0.5; change = true; }
      if (guide.anim) {   // pas à pas : M glisse vers la position suivante (départ et arrivée en douceur)
        const a = guide.anim; a.t = Math.min(1, a.t + dt / a.dur);
        const e = a.t * a.t * (3 - 2 * a.t);
        M.x = a.x0 + (a.x1 - a.x0) * e; M.y = a.y0 + (a.y1 - a.y0) * e; change = true;
        if (a.t >= 1) { guide.anim = null; guideAfficher(); verifier(); }
      }
      if (rab !== rabCible) { rab = rabCible > rab ? Math.min(1, rab + dt / 1.2) : Math.max(0, rab - dt / 1.2); change = true; if (rab === rabCible) verifier(); }
      if (change) dessiner();
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- défis ---------- */
    const eauEnPhase = () => mode === 'eau' && !p.phi;
    const allerEau = () => { if (mode !== 'eau') choisirMode('eau'); C.onglet('regl'); };
    const allerLum = () => { if (mode !== 'lumiere') choisirMode('lumiere'); C.onglet('regl'); };
    const defis = DI.defis($('zoneDefis'), [
      { t: `Place M sur une interférence constructive, ailleurs que sur la ligne où δ${NB}=${NB}0.`, ok: () => { const { r } = rapport(); return eauEnPhase() && nature(r) === 'c' && Math.round(r) !== 0; }, preparer: allerEau },
      { t: 'Place M sur une interférence destructive.', ok: () => eauEnPhase() && nature(rapport().r) === 'd', preparer: allerEau },
      { t: `Trouve un point M où δ${NB}=${NB}2λ.`, ok: () => eauEnPhase() && Math.abs(rapport().r - 2) < 0.05, preparer: allerEau },
      { t: `Place M où δ${NB}=${NB}λ${NB}/${NB}2${NB}: regarde la somme des deux ondes sur le graphique.`, ok: () => eauEnPhase() && Math.abs(rapport().r - 0.5) < 0.05, preparer: allerEau },
      { t: `Avec δ d'au moins une longueur d'onde, rabats S₂ sur la droite (S₁M)${NB}: la portion d'onde en plus, c'est δ.`, ok: () => rab === 1 && Math.abs(rapport().r) >= 0.95, preparer: () => { C.onglet(C.tel() ? 'm' : 'regl'); } },
      { t: 'Lumière : réduis la largeur b des fentes et regarde la tache de diffraction s\'élargir.', ok: () => mode === 'lumiere' && p.b <= 0.04e-3, preparer: () => { allerLum(); } },
      { t: 'Lumière : augmente λ et regarde les franges s\'écarter.', ok: () => mode === 'lumiere' && p.nm >= faits.lamAvant + 60, preparer: () => { allerLum(); } }
    ], { bilan: `Tous les défis sont réussis${NB}! Ouvre le Bilan.` });
    function verifier() { defis.verifier({}); }
    const ong = C.onglet;
    C.onglet = id => { ong(id); if (id === 'bilan') window.SOM.marquer({ fait: true }); setTimeout(dessiner, 0); };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', () => { champ = null; motif = null; dessiner(); });
    dessiner();
  }

  DI.simMarche = simMarche;
})();
