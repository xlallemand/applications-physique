/* ============================================================
   Simulateur « Sources et sonomètre » (module 2), sur un écran.
   N sources identiques de puissance P, sonomètre à la distance d :
     I = N × P / (4π d²)   (les intensités s'additionnent)
     L = 10 log(I / I0)     avec I0 = 1,0 × 10⁻¹² W·m⁻²
   Une paroi absorbante entre les sources et le sonomètre retire A dB.
   Défis cochés tout seuls, dans n'importe quel ordre, en comparant
   la mesure à la précédente : + 3 dB, + 10 dB, distance doublée, seuil de douleur.
   OD.simSonometre(zone)
   ============================================================ */
(function () {
  'use strict';
  const OD = window.OD;
  const NB = ' ';
  const I0 = 1e-12, I_DOULEUR = 25;              // seuil de douleur ≈ 25 W·m⁻² (≈ 134 dB)
  const SOURCES = {
    voix: { nom: 'Voix', P: 1e-5, aide: 'voix parlée, P ≈ 1 × 10⁻⁵ W' },
    hp: { nom: 'Haut-parleur', P: 0.1, aide: 'haut-parleur, P = 0,1 W' },
    sirene: { nom: 'Sirène', P: 10, aide: 'sirène, P = 10 W' },
  };
  const DIST = [0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];
  const PAROIS = [[0, 'Aucune'], [30, '− 30 dB'], [45, '− 45 dB']];
  // repères de l'échelle des niveaux
  const REPERES = [[0, 'seuil d\'audibilité'], [60, 'conversation'], [85, 'risque'], [10 * Math.log10(I_DOULEUR / I0), 'douleur']];

  function simSonometre(zone) {
    const fmt = OD.fmt, sci = OD.sci;
    const E = { src: 'hp', N: 1, iD: 2, A: 0 };   // iD : rang de la distance dans DIST
    let avant = null;                               // mesure précédente (pour ΔL et les défis)

    const C = OD.cadre(zone, {
      badge: 'MODULE 2 · SIMULATEUR', titre: 'Sources et sonomètre',
      bande: `Des sources sonores identiques, un sonomètre à la distance <b>d</b>. Les intensités s'additionnent : <b>I${NB}=${NB}N${NB}×${NB}P${NB}/${NB}(4π${NB}d²)</b>, puis <b>L${NB}=${NB}10${NB}log(I${NB}/${NB}I<sub>0</sub>)</b>.`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'], sectionsOrdi: ['reg', 'val'] },
        { id: 'val', nom: 'Mesure', sections: ['val'], tel: true },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<div class="od-lab">Source</div>
            <div class="od-seg" role="group" aria-label="Type de source">${Object.keys(SOURCES).map(k => `<button type="button" data-src="${k}" aria-pressed="false">${SOURCES[k].nom}</button>`).join('')}</div>
            <div class="od-petit" data-a="srcAide"></div>
            <div class="od-lab">Nombre de sources N</div>
            <div class="od-son-l"><span class="od-pm"><button type="button" class="btn-secondary" data-a="nMoins" aria-label="Une source de moins">−</button><b data-a="nVal" aria-live="polite"></b><button type="button" class="btn-secondary" data-a="nPlus" aria-label="Une source de plus">+</button></span>
              <span class="od-seg" role="group" aria-label="Multiplier le nombre de sources"><button type="button" data-a="nX2">× 2</button><button type="button" data-a="nX10">× 10</button><button type="button" data-a="n1" aria-label="Une seule source">1</button></span></div>
            <div class="od-lab">Distance d</div>
            <div class="od-son-l"><span class="od-pm"><button type="button" class="btn-secondary" data-a="dMoins" aria-label="Rapprocher le sonomètre">−</button><b data-a="dVal" aria-live="polite"></b><button type="button" class="btn-secondary" data-a="dPlus" aria-label="Éloigner le sonomètre">+</button></span>
              <span class="od-seg" role="group" aria-label="Doubler ou diviser la distance"><button type="button" data-a="dX2">× 2</button><button type="button" data-a="dS2">/ 2</button></span></div>
            <div class="od-lab">Paroi absorbante</div>
            <div class="od-seg" role="group" aria-label="Paroi absorbante">${PAROIS.map(([a, n]) => `<button type="button" data-paroi="${a}" aria-pressed="false">${n}</button>`).join('')}</div>` },
        { id: 'val', html: '<div class="od-valeurs" data-a="val" aria-live="polite"></div>' },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'bilan', html: `<div class="od-bilan">
            <div class="cle"><p><b>Intensité sonore.</b> À la distance d d'une source de puissance P qui émet dans toutes les directions : I${NB}=${NB}P${NB}/${NB}(4π${NB}d²), en W·m⁻².</p></div>
            <div class="cle"><p><b>Plusieurs sources :</b> ce sont les intensités qui s'additionnent, pas les niveaux. N sources identiques : I${NB}=${NB}N${NB}×${NB}I<sub>1</sub>, donc L${NB}=${NB}L<sub>1</sub>${NB}+${NB}10${NB}log${NB}N.</p></div>
            <div class="cle"><p><b>À retenir :</b> deux fois plus de sources, + 3 dB ; dix fois plus, + 10 dB ; distance doublée, I divisée par 4, − 6 dB.</p></div>
            <div class="cle"><p><b>Paroi :</b> l'atténuation par absorption se soustrait au niveau : L<sub>transmis</sub>${NB}=${NB}L<sub>incident</sub>${NB}−${NB}A.</p></div></div>` },
      ],
      surOnglet(id) { if (id === 'bilan' && !marque) { marque = true; window.SOM.marquer({ fait: true }); } },
    });
    let marque = false;
    const $ = C.$;

    /* ---------- Calculs ---------- */
    function mesure() {
      const d = DIST[E.iD], P = SOURCES[E.src].P;
      const Ii = E.N * P / (4 * Math.PI * d * d);          // intensité incidente (avant la paroi)
      const Li = 10 * Math.log10(Ii / I0);
      const L = Li - E.A, I = I0 * Math.pow(10, L / 10);   // au sonomètre
      return { src: E.src, N: E.N, d, A: E.A, Ii, Li, I, L };
    }

    /* ---------- Figure (SVG redessiné aux dimensions du cadre) ---------- */
    const fig = C.fig;
    let W = 600, H = 300;
    function taille() {
      const r = fig.getBoundingClientRect();
      // projection (assets/projection.js) : repère réduit de k, textes et traits agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      W = Math.max(200, r.width / k); H = Math.max(140, r.height / k);
      dessiner();
    }
    if (window.ResizeObserver) new ResizeObserver(taille).observe(fig); else addEventListener('resize', taille);

    function dessiner() {
      const m = mesure(), fl = OD.fl, txt = OD.txt, f1 = OD.f1, COUL = OD.COUL;
      const tel = W * (window.PROJ ? PROJ.k() : 1) < 520, t = tel ? 11 : 13;   // largeur réelle à l'écran (projection)
      const hBarre = tel ? 58 : 66, hScene = H - hBarre - 6;
      let s = '';
      // --- sources : grille de 4 colonnes au plus, 5 lignes au plus
      const col = Math.min(4, Math.ceil(E.N / 5) || 1), lig = Math.ceil(E.N / col);
      const pas = Math.max(10, Math.min(tel ? 26 : 40, (hScene - 40) / Math.max(lig, 2.5)));
      const xs = 10, ys = (hScene - lig * pas) / 2;
      const cx = xs + col * pas / 2, cy = hScene / 2;
      for (let k = 0; k < E.N; k++) {
        const x = xs + (k % col) * pas + pas / 2, y = ys + Math.floor(k / col) * pas + pas / 2, r = pas * .36;
        // petit haut-parleur : boîte et pavillon
        s += `<rect x="${f1(x - r)}" y="${f1(y - r * .55)}" width="${f1(r * .7)}" height="${f1(r * 1.1)}" rx="1.5" fill="${COUL.son}"/>`
          + `<path d="M${f1(x - r * .3)},${f1(y - r * .55)} L${f1(x + r)},${f1(y - r)} L${f1(x + r)},${f1(y + r)} L${f1(x - r * .3)},${f1(y + r * .55)} Z" fill="${COUL.son}" opacity=".75"/>`;
      }
      const xBloc = xs + col * pas + 6;
      // --- sonomètre : position selon d (échelle logarithmique, distances non à l'échelle)
      const lm = tel ? 64 : 84, hm = tel ? 34 : 42;
      const xA = xBloc + 16, xB = W - lm - 8;
      const xm = xA + (xB - xA) * Math.log(m.d / DIST[0]) / Math.log(DIST[DIST.length - 1] / DIST[0]);
      // --- fronts d'onde : arcs centrés sur les sources, de plus en plus pâles
      const xParoi = E.A ? (xBloc + xm) / 2 : Infinity;
      for (let r = pas; cx + r < xm + 4; r += tel ? 16 : 22) {
        const ang = Math.min(1.1, (hScene / 2 - 4) / r), x1 = cx + r * Math.cos(ang), y1 = cy - r * Math.sin(ang), y2 = cy + r * Math.sin(ang);
        const apres = cx + r > xParoi, op = Math.max(.12, .7 - r / (xB - xA + 60)) * (apres ? (E.A > 30 ? .25 : .45) : 1);
        s += `<path d="M${f1(x1)},${f1(y1)} A${f1(r)},${f1(r)} 0 0 1 ${f1(x1)},${f1(y2)}" fill="none" stroke="${COUL.onde}" stroke-width="2" opacity="${op.toFixed(2)}"/>`;
      }
      // --- paroi
      if (E.A) {
        s += `<rect x="${f1(xParoi - 5)}" y="${f1(cy - hScene * .38)}" width="10" height="${f1(hScene * .76)}" rx="3" fill="${COUL.paroi}"/>`
          + txt(xParoi, cy - hScene * .38 - 6, `paroi${NB}:${NB}${OD.MOINS}${NB}${E.A}${NB}dB`, { t: t - 1, a: 'middle', c: COUL.paroi, g: 800 });
      }
      // --- sonomètre (boîtier, écran)
      s += `<rect x="${f1(xm)}" y="${f1(cy - hm / 2)}" width="${lm}" height="${hm}" rx="8" fill="${OD.ENCRE}"/>`
        + `<rect x="${f1(xm + 4)}" y="${f1(cy - hm / 2 + 4)}" width="${lm - 8}" height="${hm - 8}" rx="5" style="fill:var(--success-bg)"/>`
        + txt(xm + lm / 2, cy + (tel ? 5 : 6), `${fmt(m.L, 1)}${NB}dB`, { t: tel ? 13 : 16, a: 'middle', c: OD.ENCRE, g: 800 })
        + `<circle cx="${f1(xm - 4)}" cy="${f1(cy)}" r="4" fill="${OD.ENCRE2}"/>`
        + txt(xm + lm / 2, cy + hm / 2 + 15, 'sonomètre', { t: t - 1, a: 'middle' });
      // --- cote de la distance
      const yc = Math.min(hScene - 6, cy + hm / 2 + 34);
      if (xm - xBloc > 30) {
        s += fl(cx, yc, xm - 4, yc, COUL.dist, { ep: 1.5, lt: 7, double: true })
          + txt((cx + xm) / 2, yc - 5, `d${NB}=${NB}${fmt(m.d)}${NB}m`, { t, a: 'middle', c: COUL.dist, g: 800 });
      } else {
        s += txt(xm + lm / 2, Math.min(hScene - 4, cy + hm / 2 + 30), `d${NB}=${NB}${fmt(m.d)}${NB}m`, { t, a: 'middle', c: COUL.dist, g: 800 });
      }
      s += txt(W - 6, 14, 'distances non à l\'échelle', { t: t - 2, a: 'end', c: OD.ENCRE3 });
      // --- échelle des niveaux de 0 à 140 dB
      const y0 = hScene + 6, xg = 10, xd = W - 10, Lmax = 140, X = L => xg + (xd - xg) * Math.max(0, Math.min(Lmax, L)) / Lmax;
      const hb = 14, yb = y0 + 18;
      s += `<rect x="${xg}" y="${yb}" width="${f1(xd - xg)}" height="${hb}" rx="7" style="fill:var(--paper-2)"/>`
        + `<rect x="${f1(X(85))}" y="${yb}" width="${f1(X(REPERES[3][0]) - X(85))}" height="${hb}" style="fill:var(--warning-bg)"/>`
        + `<rect x="${f1(X(REPERES[3][0]))}" y="${yb}" width="${f1(xd - X(REPERES[3][0]))}" height="${hb}" rx="0" style="fill:var(--danger-bg)"/>`;
      if (m.L > 0) s += `<rect x="${xg}" y="${yb + 3}" width="${f1(X(m.L) - xg)}" height="${hb - 6}" rx="4" ${m.I >= I_DOULEUR ? 'style="fill:var(--danger)"' : `fill="${COUL.son}"`}/>`;
      REPERES.forEach(([L, nom], i) => {
        const x = X(L), court = tel ? ['0', '60', '85', '134'][i] : `${fmt(Math.round(L))}${NB}dB`;
        s += `<line x1="${f1(x)}" y1="${yb - 3}" x2="${f1(x)}" y2="${yb + hb + 3}" stroke="${OD.ENCRE2}" stroke-width="1.5"/>`
          + txt(x, yb - 6, court, { t: t - 2, a: i === 0 ? 'start' : i === 3 ? 'end' : 'middle', c: OD.ENCRE2 })
          + txt(x, yb + hb + 14, nom, { t: t - 2, a: i === 0 ? 'start' : i === 3 ? 'end' : 'middle', c: OD.ENCRE3 });
      });
      fig.innerHTML = `<svg class="od-sim-svg" viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="${E.N} source(s), sonomètre à ${fmt(m.d)} m : L = ${fmt(m.L, 1)} dB">${s}</svg>`;
    }

    /* ---------- Valeurs affichées ---------- */
    function valeurs() {
      const m = mesure();
      let h = `<p>I${NB}=${NB}${E.N}${NB}×${NB}${SOURCES[E.src].P < 0.01 ? sci(SOURCES[E.src].P, 1) : fmt(SOURCES[E.src].P)}${NB}/${NB}(4π${NB}×${NB}${fmt(m.d)}²)</p>`
        + `<p>I${NB}=${NB}<b>${m.Ii >= 0.01 && m.Ii < 1000 ? OD.cs(m.Ii, 3) : sci(m.Ii, 3)}${NB}W·m⁻²</b></p>`
        + `<p>L${NB}=${NB}10${NB}log(I${NB}/${NB}I<sub>0</sub>)${NB}=${NB}<b>${fmt(m.Li, 1)}${NB}dB</b></p>`;
      if (E.A) h += `<p>Après la paroi : L${NB}=${NB}${fmt(m.Li, 1)}${NB}${OD.MOINS}${NB}${E.A}${NB}=${NB}<b>${fmt(m.L, 1)}${NB}dB</b></p>`;
      if (avant) {
        const dL = m.L - avant.L;
        h += `<p class="od-petit">Mesure précédente : ${fmt(avant.L, 1)}${NB}dB (N${NB}=${NB}${avant.N}, d${NB}=${NB}${fmt(avant.d)}${NB}m${avant.A ? `, paroi${NB}${OD.MOINS}${NB}${avant.A}${NB}dB` : ''})<br>ΔL${NB}=${NB}<b>${dL >= 0 ? '+' : OD.MOINS}${NB}${fmt(Math.abs(dL), 1)}${NB}dB</b></p>`;
      }
      if (m.I >= I_DOULEUR) h += `<p><b>Seuil de douleur atteint</b> (I${NB}≥${NB}25${NB}W·m⁻²).</p>`;
      $('val').innerHTML = h;
    }

    /* ---------- Défis ---------- */
    // même source et même paroi qu'avant, une seule grandeur changée
    const meme = (e, cle) => e.avant && e.m.src === e.avant.src && e.m.A === e.avant.A && (cle === 'N' ? e.m.d === e.avant.d : e.m.N === e.avant.N);
    const D = OD.defis($('defis'), [
      { t: `<b>+${NB}3${NB}dB.</b> Fais augmenter le niveau sonore de 3${NB}dB en ne changeant que le nombre de sources.`,
        ok: e => meme(e, 'N') && e.m.N === 2 * e.avant.N, preparer: () => regler({ N: 1, iD: 2, A: 0 }) },
      { t: `<b>+${NB}10${NB}dB.</b> Fais augmenter le niveau sonore de 10${NB}dB en ne changeant que le nombre de sources.`,
        ok: e => meme(e, 'N') && e.m.N === 10 * e.avant.N, preparer: () => regler({ N: 1, iD: 2, A: 0 }) },
      { t: '<b>Distance doublée.</b> Double la distance entre les sources et le sonomètre. De combien le niveau sonore baisse-t-il ?',
        ok: e => meme(e, 'd') && Math.abs(e.m.d - 2 * e.avant.d) < 1e-9, preparer: () => regler({ N: 1, iD: 2, A: 0 }) },
      { t: '<b>Seuil de douleur.</b> Trouve un réglage où le sonomètre atteint le seuil de douleur.',
        ok: e => e.m.I >= I_DOULEUR * (1 - 1e-9), preparer: () => regler({ src: 'sirene', N: 1, iD: 4, A: 0 }) },
    ], {
      bilan: 'Tous les défis sont réussis ! Ouvre l\'onglet « Bilan ».',
      surReussite(nouveaux) {
        const e = etatDefis(), dL = e.avant ? fmt(Math.abs(e.m.L - e.avant.L), 1) : '';
        const msgs = [
          `N doublé : I doublée, ΔL${NB}=${NB}10${NB}log${NB}2${NB}≈${NB}+${NB}${dL}${NB}dB.`,
          `N multiplié par 10 : I multipliée par 10, ΔL${NB}=${NB}10${NB}log${NB}10${NB}=${NB}+${NB}${dL}${NB}dB.`,
          `d doublée : I divisée par 2²${NB}=${NB}4, ΔL${NB}=${NB}${OD.MOINS}${NB}10${NB}log${NB}4${NB}≈${NB}${OD.MOINS}${NB}${dL}${NB}dB.`,
          `L${NB}≈${NB}${fmt(e.m.L, 0)}${NB}dB : I${NB}≥${NB}25${NB}W·m⁻², le son devient douloureux.`,
        ];
        C.message('<b>Réussi :</b> ' + msgs[nouveaux[nouveaux.length - 1]], 'ok');
      },
    });
    function etatDefis() { return { m: mesure(), avant }; }

    /* ---------- Réglages ---------- */
    // tout changement mémorise la mesure d'avant, pour ΔL et les défis
    function regler(chg) {
      const prec = mesure();
      Object.assign(E, chg);
      E.N = Math.max(1, Math.min(20, E.N)); E.iD = Math.max(0, Math.min(DIST.length - 1, E.iD));
      const m = mesure();
      if (m.src !== prec.src || m.N !== prec.N || m.d !== prec.d || m.A !== prec.A) { avant = prec; C.message(''); }
      maj();
    }
    function maj() {
      zone.querySelectorAll('[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === E.src)));
      zone.querySelectorAll('[data-paroi]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.paroi === E.A)));
      $('srcAide').textContent = SOURCES[E.src].aide;
      $('nVal').textContent = 'N' + NB + '=' + NB + E.N;
      $('dVal').textContent = fmt(DIST[E.iD]) + NB + 'm';
      $('nMoins').disabled = E.N <= 1; $('nPlus').disabled = E.N >= 20;
      $('nX2').disabled = E.N > 10; $('nX10').disabled = E.N > 2;
      $('dX2').disabled = DIST.indexOf(DIST[E.iD] * 2) < 0; $('dS2').disabled = DIST.indexOf(DIST[E.iD] / 2) < 0;
      $('dMoins').disabled = E.iD <= 0; $('dPlus').disabled = E.iD >= DIST.length - 1;
      valeurs(); dessiner(); D.verifier(etatDefis());
    }
    zone.querySelectorAll('[data-src]').forEach(b => { b.onclick = () => regler({ src: b.dataset.src }); });
    zone.querySelectorAll('[data-paroi]').forEach(b => { b.onclick = () => regler({ A: +b.dataset.paroi }); });
    $('nMoins').onclick = () => regler({ N: E.N - 1 });
    $('nPlus').onclick = () => regler({ N: E.N + 1 });
    $('nX2').onclick = () => regler({ N: E.N * 2 });
    $('nX10').onclick = () => regler({ N: E.N * 10 });
    $('n1').onclick = () => regler({ N: 1 });
    $('dMoins').onclick = () => regler({ iD: E.iD - 1 });
    $('dX2').onclick = () => regler({ iD: DIST.indexOf(DIST[E.iD] * 2) });
    $('dS2').onclick = () => regler({ iD: DIST.indexOf(DIST[E.iD] / 2) });
    $('dPlus').onclick = () => regler({ iD: E.iD + 1 });
    maj();
  }

  OD.simSonometre = simSonometre;
})();
