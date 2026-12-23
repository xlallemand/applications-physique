/* ============================================================
   Simulateur : droite d'étalonnage (page module_3_simulation, un écran).
   À charger après ap.js et sim.js.

   AP.simEtalon(zone)
     Deux méthodes (bandeau) : spectrophotométrie (A = k × c) et conductimétrie (σ = k × c).
     Panneau : Défis · Mesures (étalons à mesurer, Modéliser) · Inconnues · Bilan.
     Figure : les points mesurés (avec un léger bruit), la droite de l'élève passant par l'origine
     (on la glisse avec le doigt ou la souris, flèches ◀ ▶ fines), l'équation écrite comme la loi,
     en continu, sous le graphique : « A = k × c avec k = … L·mmol⁻¹ (= … L·mol⁻¹) ».
     Couleurs communes : la pente et k (COUL.k) ; le point (c ; A) et les lettres c et A (COUL.pt).
     Inconnues : S1 dans le domaine (lecture graphique, report horizontal puis vertical,
     ou calcul c = A / k) ; S2 trop concentrée (diluer d'un facteur f, mesurer, multiplier par f).
     Étalons concentrés : palier (domaine de linéarité).
     Défis « À essayer », dans n'importe quel ordre.
   ============================================================ */
(function () {
  'use strict';
  const AP = window.AP;
  const { fmt, cs, sci, lire, proche, f1, fl, COUL, ENCRE, ENCRE2, POLICE, hasard, CALC } = AP;

  /* ---------- Les deux méthodes ---------- */
  const METHODES = {
    spectro: {
      nom: 'Spectrophotométrie', court: 'Spectro', y: 'A', yU: '', yNom: 'absorbance', yLe: 'l\'absorbance', x: 'c', xU: 'mmol·L<sup>−1</sup>',
      espece: 'ions permanganate, mesures à 520 nm', k: 2.40, kU: 'L·mmol<sup>−1</sup>', kU2: 'L·mol<sup>−1</sup>', k2: 1e3,
      // proportionnelle aux faibles concentrations, puis palier vers A ≈ 2,5
      mesure: c => { const a = 2.40 * c; return a / Math.cbrt(1 + Math.pow(a / 2.5, 3)); },
      etalons: [0.10, 0.20, 0.30, 0.40, 0.50, 0.80, 1.20], lin: 0.5,
      vue: [{ xmax: 0.6, ymax: 1.6, pasX: .1, pasY: .2 }, { xmax: 1.3, ymax: 3.0, pasX: .2, pasY: .5 }],
      dec: 3, decX: 2, inc1: hasard([.23, .27, .34, .38]), inc2: hasard([1.5, 1.8]), k0: 1.6,
    },
    conducti: {
      nom: 'Conductimétrie', court: 'Conducti', y: 'σ', yU: 'mS·m<sup>−1</sup>', yNom: 'conductivité', yLe: 'la conductivité', x: 'c', xU: 'mmol·L<sup>−1</sup>',
      espece: 'chlorure de sodium, Na<sup>+</sup> + Cl<sup>−</sup>', k: 12.64, kU: 'mS·m<sup>−1</sup>·L·mmol<sup>−1</sup>', kU2: 'mS·m<sup>2</sup>·mol<sup>−1</sup>', k2: 1,
      // loi de Kohlrausch aux faibles concentrations, écart aux fortes concentrations
      mesure: c => 12.64 * c / (1 + Math.pow(c / 80, 2)),
      etalons: [1, 2, 4, 6, 8, 10, 20, 40], lin: 10,
      vue: [{ xmax: 12, ymax: 160, pasX: 2, pasY: 20 }, { xmax: 45, ymax: 400, pasX: 5, pasY: 50 }],
      dec: 1, decX: 0, inc1: hasard([3.6, 5.3, 7.4]), inc2: hasard([28, 36]), k0: 8,
    },
  };
  const FACTEURS = [2, 4, 5, 10];
  // bruit de mesure reproductible (± 1,5 %)
  const bruit = (c, m) => 1 + .015 * Math.sin(c * 97.3 + (m === 'spectro' ? 1.7 : 4.1));
  const ck = h => `<b style="color:${COUL.k}">${h}</b>`, cp = h => `<b style="color:${COUL.pt}">${h}</b>`, ci = h => `<b style="color:${COUL.inc}">${h}</b>`;

  function simEtalon(zone) {
    const st = { mode: 'spectro', manuel: false, uniteOk: false, lectureOk: false, calculOk: false, dilOk: false, palier: false, kohlOk: false, incSel: 1 };
    const D = {};
    Object.keys(METHODES).forEach(m => { D[m] = { pts: [], k: METHODES[m].k0, parModele: false, inc: { 1: null, 2: null, f: null, dil: null } }; });
    const M = () => METHODES[st.mode], d = () => D[st.mode];
    const valY = (v, m) => fmt(+v.toFixed((m || M()).dec));

    const C = AP.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Droite d\'étalonnage',
      bande: `<div class="ap-seg" role="group" aria-label="Méthode">${Object.keys(METHODES).map(m => `<button type="button" data-m="${m}" aria-pressed="false">${METHODES[m].nom}</button>`).join('')}</div><span class="ap-petit" data-a="espece"></span>`,
      bas: `<div class="ap-eq-ligne">
          <div class="ap-pm"><button type="button" class="btn-secondary" data-a="moins" aria-label="Diminuer la pente">◀</button><button type="button" class="btn-secondary" data-a="plus" aria-label="Augmenter la pente">▶</button></div>
          <div class="ap-eq" data-a="eq" aria-live="polite"></div>
          <button type="button" class="btn-small" data-a="modele">Modéliser</button>
        </div>`,
      onglets: [{ id: 'defis', nom: 'Défis', sections: ['defis'] }, { id: 'mes', nom: 'Mesures', sections: ['mes'] }, { id: 'inc', nom: 'Inconnues', sections: ['inc'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'mes', html: '<p class="ap-petit">Touche une solution étalon pour la mesurer : son point s\'ajoute au graphique.</p><div class="ap-etalons" data-a="etalons"></div><button type="button" class="btn-small" data-a="effacer">Effacer les mesures</button>' },
        { id: 'inc', html: '<div class="ap-seg" role="group" aria-label="Solution inconnue"><button type="button" data-inc="1" aria-pressed="true">Inconnue S1</button><button type="button" data-inc="2" aria-pressed="false">Inconnue S2</button></div><div data-a="incZone"></div>' },
        { id: 'bilan', html: `<div class="ap-bilan">
            <div class="cle"><p>La droite d'étalonnage passe par l'origine : son équation <b>est</b> la loi. Spectrophotométrie : A = ${ck('k')} × c (Beer-Lambert). Conductimétrie : σ = ${ck('k')} × c (Kohlrausch).</p></div>
            <div class="cle"><p>${ck('k')} est le coefficient directeur de la droite, avec une <b>unité</b> : celle de la grandeur mesurée divisée par celle de c (L·mol<sup>−1</sup> pour A).</p></div>
            <div class="cle"><p>Inconnue : lecture graphique (report horizontal puis vertical) ou calcul c = A / k : même résultat.</p></div>
            <div class="cle"><p>Hors du domaine des étalons (palier) : diluer d'un facteur f, mesurer, puis c = f × c<sub>diluée</sub>.</p></div>
            <div class="cle"><p>Kohlrausch, solution de NaCl : k = λ<sub>Na⁺</sub> + λ<sub>Cl⁻</sub> (c en mmol·L<sup>−1</sup> = mol·m<sup>−3</sup>).</p></div></div>` },
      ],
    });
    const fig = C.fig;

    /* ---------- graphique ---------- */
    let geo = null, svgEl = null;
    function vue() {
      const m = M(), grand = d().pts.some(p => p.c > m.lin * 1.05) || (d().inc[2] != null && st.incSel === 2 && !d().inc.dil);
      return m.vue[grand ? 1 : 0];
    }
    function dessiner() {
      // projection (assets/projection.js) : repère réduit de k, textes et traits agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      const W = Math.round(fig.clientWidth / k), H = Math.round(fig.clientHeight / k);
      if (!W || !H) return;
      const m = M(), D_ = d(), v = vue();
      const gx = 50, dx = 18, hy = 20, by = 40;
      const X = x => gx + x / v.xmax * (W - gx - dx), Y = y => hy + (1 - y / v.ymax) * (H - hy - by);
      geo = { W, H, X, Y, xi: px => (px - gx) / (W - gx - dx) * v.xmax, yi: py => (1 - (py - hy) / (H - hy - by)) * v.ymax };
      let s = '';
      const T = (x, y, t, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 11}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${t}</text>`; };
      // domaine des étalons (zone de linéarité) en fond
      s += `<rect x="${gx}" y="${hy}" width="${f1(X(Math.min(m.lin, v.xmax)) - gx)}" height="${f1(H - by - hy)}" fill="${COUL.k}" opacity=".05"/>`;
      for (let x = 0; x <= v.xmax + 1e-9; x += v.pasX) s += `<line x1="${f1(X(x))}" y1="${hy}" x2="${f1(X(x))}" y2="${H - by}" stroke="${COUL.grille}"/>` + T(X(x), H - by + 14, fmt(+x.toFixed(2)));
      for (let y = 0; y <= v.ymax + 1e-9; y += v.pasY) s += `<line x1="${gx}" y1="${f1(Y(y))}" x2="${W - dx}" y2="${f1(Y(y))}" stroke="${COUL.grille}"/>` + T(gx - 5, Y(y) + 4, fmt(+y.toFixed(2)), { a: 'end' });
      s += `<line x1="${gx}" y1="${H - by}" x2="${W - dx + 4}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/><line x1="${gx}" y1="${hy - 6}" x2="${gx}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/>`;
      s += fl(gx, hy + 6, gx, hy - 9, ENCRE, { ep: 1.4, lt: 7 }) + fl(W - dx - 6, H - by, W - dx + 8, H - by, ENCRE, { ep: 1.4, lt: 7 });
      s += T(W - dx, H - 6, `<tspan fill="${COUL.pt}" font-weight="800">c</tspan> (mmol·L<tspan dy="-4" font-size="8">−1</tspan><tspan dy="4">)</tspan>`, { a: 'end', g: 700, c: ENCRE, t: 11.5 });
      s += T(gx + 8, hy + 2, `<tspan fill="${COUL.pt}" font-weight="800">${m.y}</tspan>${m.yU ? ' (mS·m<tspan dy="-4" font-size="8">−1</tspan><tspan dy="4">)</tspan>' : ''}`, { a: 'start', g: 700, c: ENCRE, t: 12 });
      // droite de l'élève (par l'origine), poignée au bout
      const xf = Math.min(v.xmax, v.ymax / D_.k), yf = D_.k * xf;
      s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${f1(X(xf))}" y2="${f1(Y(yf))}" stroke="${COUL.k}" stroke-width="2.6" stroke-linecap="round"/>`;
      const xp = xf * .85;
      s += `<circle cx="${f1(X(xp))}" cy="${f1(Y(D_.k * xp))}" r="9" fill="#ffffff" stroke="${COUL.k}" stroke-width="2.4"/>`;
      // points mesurés
      D_.pts.forEach(p => { const px = X(p.c), py = Y(Math.min(v.ymax, p.y)), r = 5; s += `<path d="M${f1(px - r)},${f1(py)} h${2 * r} M${f1(px)},${f1(py - r)} v${2 * r}" stroke="${COUL.pt}" stroke-width="2.2"/>`; });
      // lecture graphique de l'inconnue choisie : report horizontal puis vertical
      const yi = incY();
      if (yi != null) {
        const xr = yi / D_.k;
        if (xr <= v.xmax && yi <= v.ymax) {
          s += fl(gx, Y(yi), X(xr), Y(yi), COUL.inc, { ep: 1.6, lt: 8, tirets: true }) + fl(X(xr), Y(yi), X(xr), H - by, COUL.inc, { ep: 1.6, lt: 8, tirets: true });
          s += `<circle cx="${f1(X(xr))}" cy="${f1(Y(yi))}" r="4.5" fill="${COUL.inc}"/>` + T(gx + 5, Y(yi) - 6, `${m.y} = ${valY(yi)}`, { a: 'start', g: 800, c: COUL.inc, t: 11.5 });
        } else if (yi > v.ymax) s += T(gx + 8, hy + 18, `${m.y} = ${valY(yi)} : au-dessus du graphique`, { a: 'start', g: 800, c: COUL.inc, t: 11.5 });
      }
      // le même élément svg est gardé d'un dessin à l'autre : pendant un glisser, il garde la capture du pointeur
      if (!svgEl || !fig.contains(svgEl)) {
        fig.innerHTML = '<svg role="img"></svg>';
        svgEl = fig.querySelector('svg');
        svgEl.style.touchAction = 'none';
        brancher(svgEl);
      }
      svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svgEl.setAttribute('aria-label', `Droite d'étalonnage : ${m.yNom} en fonction de la concentration`);
      svgEl.innerHTML = s;
      equation();
    }
    if (window.ResizeObserver) new ResizeObserver(dessiner).observe(fig); else addEventListener('resize', dessiner);

    // glisser la droite : la pente suit le doigt (point visé (x ; y) → k = y / x)
    function brancher(svg) {
      let actif = false;
      const viser = ev => {
        const r = svg.getBoundingClientRect(), x = geo.xi((ev.clientX - r.left) * geo.W / r.width), y = geo.yi((ev.clientY - r.top) * geo.H / r.height);
        if (x <= vue().xmax * .04 || y <= 0) return;
        regler(y / x);
      };
      svg.addEventListener('pointerdown', ev => { actif = true; try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ } viser(ev); });
      svg.addEventListener('pointermove', ev => { if (actif) viser(ev); });
      ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { if (actif) { actif = false; verifier(); } }));
    }
    function regler(k, parModele) {
      const D_ = d();
      D_.k = Math.max(M().k * .2, Math.min(M().k * 4, k));
      D_.parModele = !!parModele;
      dessiner();
    }
    zone.querySelector('[data-a="moins"]').onclick = () => { regler(d().k * .99); verifier(); };
    zone.querySelector('[data-a="plus"]').onclick = () => { regler(d().k * 1.01); verifier(); };

    /* ---------- équation écrite comme la loi ---------- */
    const kTexte = (k, m) => `${cs(k, 3)} ${m.kU}${m.k2 !== 1 ? ` (= ${sci(k * m.k2, 3)} ${m.kU2})` : ` (= ${cs(k, 3)} ${m.kU2})`}`;
    function equation() {
      const m = M(), D_ = d();
      zone.querySelector('[data-a="eq"]').innerHTML = `${cp(m.y)} = ${ck('k')} × ${cp('c')} avec ${ck('k = ' + kTexte(D_.k, m))}${D_.parModele ? ' <span class="ap-petit">(modélisée)</span>' : ''}`;
    }
    // droite des moindres carrés par l'origine, sur les points du domaine de linéarité
    function ajuste(D_, m) {
      const p = D_.pts.filter(q => q.c <= m.lin * 1.05);
      if (p.length < 2) return null;
      return p.reduce((t, q) => t + q.c * q.y, 0) / p.reduce((t, q) => t + q.c * q.c, 0);
    }
    zone.querySelector('[data-a="modele"]').onclick = () => {
      const m = M(), D_ = d(), k = ajuste(D_, m);
      if (k == null) { C.message('Mesure au moins deux solutions étalons (onglet Mesures) avant de modéliser.'); C.onglet('mes'); return; }
      regler(k, true); D_.modelisee = true;
      const hors = D_.pts.some(q => q.c > m.lin * 1.05);
      C.message(`Modélisation (comme un tableur) : droite passant par l'origine, au plus près des points${hors ? ' du domaine de linéarité (les points du palier sont écartés)' : ''}. ${ck('k = ' + cs(k, 3) + ' ' + m.kU)}.`, 'ok');
      verifier();
    };

    /* ---------- étalons ---------- */
    function majEtalons() {
      const m = M(), D_ = d();
      zone.querySelector('[data-a="etalons"]').innerHTML = m.etalons.map(c => {
        const p = D_.pts.find(q => q.c === c);
        return `<button type="button" class="ap-etalon${p ? ' fait' : ''}${c > m.lin * 1.05 ? ' conc' : ''}" data-c="${c}"><span>c = ${fmt(c)} mmol·L<sup>−1</sup></span><b>${p ? `${m.y} = ${valY(p.y)}${m.yU ? ' ' + m.yU : ''}` : 'Mesurer'}</b></button>`;
      }).join('');
      zone.querySelectorAll('[data-c]').forEach(b => {
        b.onclick = () => {
          const c = +b.dataset.c;
          if (D_.pts.some(q => q.c === c)) return;
          D_.pts.push({ c, y: m.mesure(c) * bruit(c, st.mode) });
          D_.pts.sort((a, b2) => a.c - b2.c);
          if (c > m.lin * 1.05) { st.palier = true; C.message(`c = ${fmt(c)} mmol·L<sup>−1</sup> : le point quitte la droite. Aux fortes concentrations, ${m.yLe} n'est plus proportionnelle à c : on sort du <b>domaine de linéarité</b>.`); }
          else C.message(D_.pts.length >= 3 && !D_.parModele ? 'Glisse la droite (ou ◀ ▶) pour qu\'elle passe au plus près des points, ou touche Modéliser.' : '');
          majEtalons(); dessiner(); verifier();
        };
      });
    }
    zone.querySelector('[data-a="effacer"]').onclick = () => { const D_ = d(); D_.pts = []; D_.k = M().k0; D_.parModele = D_.modelisee = false; majEtalons(); dessiner(); C.message(''); };

    /* ---------- inconnues ---------- */
    function incY() {
      const I = d().inc;
      if (st.incSel === 1) return I[1];
      return I.dil != null ? I.dil : I[2];
    }
    const champ = (id, label) => `<div class="ap-inc-l"><span>${label}</span><span class="ap-nw"><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" spellcheck="false" data-ch="${id}" aria-label="${label.replace(/<[^>]+>/g, '')}"></span><span>mmol·L<sup>−1</sup></span>${CALC}</span><button type="button" class="btn-small" data-v="${id}">Vérifier</button></div>`;
    function majInc() {
      const m = M(), D_ = d(), I = D_.inc, Z = zone.querySelector('[data-a="incZone"]');
      zone.querySelectorAll('[data-inc]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.inc === st.incSel)));
      if (st.incSel === 1) {
        Z.innerHTML = I[1] == null ? `<p class="ap-petit">Solution S1 de concentration inconnue (même espèce).</p><button type="button" class="btn-primary btn-small" data-a="mes1">Mesurer S1</button>`
          : `<p>S1 : ${ci(m.y + ' = ' + valY(I[1]) + (m.yU ? ' ' + m.yU : ''))}. Le report horizontal puis vertical est tracé sur ta droite.</p>
             ${champ('lu', 'Lecture graphique : c ≈')}${champ('calc', `Calcul : c = ${m.y} / ${ck('k')} =`)}`;
      } else {
        Z.innerHTML = I[2] == null ? `<p class="ap-petit">Solution S2, beaucoup plus concentrée.</p><button type="button" class="btn-primary btn-small" data-a="mes2">Mesurer S2</button>`
          : `<p>S2 : ${ci(m.y + ' = ' + valY(I[2]) + (m.yU ? ' ' + m.yU : ''))}${I.f ? ` ; diluée ${I.f} fois : ${ci(m.y + ' = ' + valY(I.dil) + (m.yU ? ' ' + m.yU : ''))}` : ''}.</p>
             <p class="ap-petit">Diluer S2 d'un facteur f, puis mesurer la solution diluée :</p>
             <div class="ap-seg" role="group" aria-label="Facteur de dilution">${FACTEURS.map(f => `<button type="button" data-f="${f}" aria-pressed="${I.f === f}">f = ${f}</button>`).join('')}</div>
             ${I.f ? champ('s2', 'Concentration de S2 : c ≈') : ''}`;
      }
      const b1 = Z.querySelector('[data-a="mes1"]'), b2 = Z.querySelector('[data-a="mes2"]');
      if (b1) b1.onclick = () => { I[1] = m.mesure(m.inc1) * bruit(m.inc1, st.mode); majInc(); dessiner(); };
      if (b2) b2.onclick = () => {
        I[2] = m.mesure(m.inc2) * bruit(m.inc2, st.mode);
        C.message(`${m.y} = ${valY(I[2])} : bien au-dessus des étalons du domaine de linéarité. On ne peut pas utiliser la droite : il faut <b>diluer</b> S2.`);
        majInc(); dessiner();
      };
      Z.querySelectorAll('[data-f]').forEach(b => {
        b.onclick = () => {
          I.f = +b.dataset.f; const cd = m.inc2 / I.f;
          I.dil = m.mesure(cd) * bruit(cd, st.mode);
          C.message(cd > m.lin * 1.05 ? `Diluée ${I.f} fois, S2 est encore hors du domaine des étalons (${m.y} = ${valY(I.dil)}) : dilue davantage.` : `Diluée ${I.f} fois : ${m.y} = ${valY(I.dil)}, dans le domaine des étalons. Trouve c<sub>diluée</sub>, puis multiplie par f.`);
          majInc(); dessiner();
        };
      });
      Z.querySelectorAll('[data-v]').forEach(b => {
        const id = b.dataset.v, inp = Z.querySelector(`[data-ch="${id}"]`);
        const go = () => verifierInc(id, lire(inp.value));
        b.onclick = go;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      });
    }
    zone.querySelectorAll('[data-inc]').forEach(b => { b.onclick = () => { st.incSel = +b.dataset.inc; majInc(); dessiner(); }; });
    function verifierInc(id, v) {
      const m = M(), D_ = d(), I = D_.inc;
      if (isNaN(v)) { C.message('Écris un nombre (la concentration en mmol·L<sup>−1</sup>).'); return; }
      const droiteOk = Math.abs(D_.k - m.k) / m.k < .06;
      if (id === 'lu' || id === 'calc') {
        const cvrai = I[1] / D_.k;      // concentration donnée par la droite tracée
        if (id === 'calc' ? proche(v, cvrai, .02) : proche(v, cvrai, .06)) {
          if (!droiteOk) { C.message(`Ta valeur correspond bien à ta droite, mais ta droite ne passe pas au plus près des points : ajuste-la d'abord (ou Modéliser).`, 'refus'); return; }
          if (id === 'lu') st.lectureOk = true; else st.calculOk = true;
          C.message(`<b>Juste :</b> c ≈ ${cs(cvrai, 2)} mmol·L<sup>−1</sup>${id === 'calc' ? ` = ${valY(I[1])} / ${cs(D_.k, 3)}` : ''}.${st.lectureOk && st.calculOk ? ' Lecture graphique et calcul donnent la même valeur : la droite et son équation, c\'est la même chose.' : ''}`, 'ok');
        } else if (proche(v, I[1] * D_.k, .05)) C.message(`<b>Ce n'est pas ça.</b> ${m.y} = k × c ⟺ c = ${m.y} / k : on divise par k.`, 'refus');
        else if (proche(v, I[1], .05)) C.message(`<b>Ce n'est pas ça.</b> Ça, c'est ${m.y === 'A' ? 'l\'absorbance' : 'la conductivité'}. La concentration se lit sur l'axe horizontal.`, 'refus');
        else C.message(`<b>Ce n'est pas ça.</b> ${id === 'lu' ? 'Suis le report en pointillés : horizontalement jusqu\'à la droite, puis verticalement jusqu\'à l\'axe des c.' : `c = ${m.y} / k, avec le k affiché sous le graphique.`}`, 'refus');
      } else {
        const cd = I.dil / D_.k, c2 = I.f * cd;
        if (m.inc2 / I.f > m.lin * 1.05) { C.message('La solution diluée est encore hors du domaine des étalons : choisis un facteur de dilution plus grand.', 'refus'); return; }
        if (proche(v, c2, .05)) {
          if (!droiteOk) { C.message('Ta valeur correspond à ta droite, mais elle ne passe pas au plus près des points : ajuste-la d\'abord (ou Modéliser).', 'refus'); return; }
          st.dilOk = true;
          C.message(`<b>Juste :</b> c<sub>diluée</sub> ≈ ${cs(cd, 2)} mmol·L<sup>−1</sup>, puis c(S2) = ${I.f} × ${cs(cd, 2)} ≈ ${cs(c2, 2)} mmol·L<sup>−1</sup>.`, 'ok');
        } else if (proche(v, cd, .05)) C.message('<b>Ce n\'est pas ça.</b> Ça, c\'est la concentration de la solution diluée : multiplie par le facteur de dilution f.', 'refus');
        else if (proche(v, cd / I.f, .05)) C.message('<b>Ce n\'est pas ça.</b> S2 est plus concentrée que la solution diluée : on multiplie par f.', 'refus');
        else C.message(`<b>Ce n'est pas ça.</b> c<sub>diluée</sub> = ${m.y} / k (ou lecture graphique), puis c(S2) = f × c<sub>diluée</sub>.`, 'refus');
      }
      verifier();
    }

    /* ---------- méthode ---------- */
    function choisirMode(id) {
      st.mode = id;
      zone.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === id)));
      zone.querySelector('[data-a="espece"]').innerHTML = `Étalons : ${M().espece}.`;
      C.message('');
      majEtalons(); majInc(); dessiner();
    }
    zone.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => choisirMode(b.dataset.m); });

    /* ---------- défis ---------- */
    const kOk = D_ => { const m = METHODES[Object.keys(D).find(x => D[x] === D_)], k = ajuste(D_, m); return k != null && D_.pts.filter(q => q.c <= m.lin * 1.05).length >= 4 && Math.abs(D_.k - k) / k < .03; };
    const Dfs = AP.defis(zone.querySelector('[data-a="defis"]'), [
      { t: '<b>Tracer la droite à la main :</b> mesure au moins 4 étalons du domaine de linéarité, puis, sans toucher Modéliser, glisse la droite (◀ ▶ pour affiner) pour qu\'elle passe au plus près des points. Regarde k changer dans l\'équation. (Déjà modélisée ? Efface les points et recommence.)', ok: () => (kOk(D.spectro) && !D.spectro.modelisee) || (kOk(D.conducti) && !D.conducti.modelisee), preparer: () => C.onglet('mes') },
      { t: '<b>Unité de k :</b> pour A = k × c, avec c en mol·L<sup>−1</sup>, quelle est l\'unité de k ?', ok: () => st.uniteOk },
      { t: '<b>Par le graphique :</b> mesure l\'inconnue S1 et lis sa concentration avec le report en pointillés (onglet Inconnues).', ok: () => st.lectureOk, preparer: () => { st.incSel = 1; C.onglet('inc'); majInc(); dessiner(); } },
      { t: '<b>Par le calcul :</b> calcule la concentration de S1 avec c = A / k (ou σ / k). Compare à ta lecture graphique.', ok: () => st.calculOk, preparer: () => { st.incSel = 1; C.onglet('inc'); majInc(); dessiner(); } },
      { t: '<b>Le palier :</b> mesure les étalons les plus concentrés. Que devient la droite ?', ok: () => st.palier, preparer: () => C.onglet('mes') },
      { t: '<b>Inconnue trop concentrée :</b> mesure S2, dilue-la (facteur au choix), mesure, puis trouve sa concentration.', ok: () => st.dilOk, preparer: () => { st.incSel = 2; C.onglet('inc'); majInc(); dessiner(); } },
      { t: '<b>Kohlrausch :</b> en conductimétrie (NaCl), λ<sub>Na⁺</sub> = 5,01 et λ<sub>Cl⁻</sub> = 7,63 mS·m<sup>2</sup>·mol<sup>−1</sup>. Avec c en mmol·L<sup>−1</sup> = mol·m<sup>−3</sup>, que vaut la pente k de la droite σ = k × c ?', ok: () => st.kohlOk, preparer: () => choisirMode('conducti') },
    ], {
      bilan: '<b>Tous les défis sont réussis.</b> Relis le Bilan : il résume ce qu\'il faut retenir.',
      apres: (i, Z) => {
        if (i === 1 && !st.uniteOk) {
          Z.insertAdjacentHTML('beforeend', `<div class="ap-seg" role="group" aria-label="Unité de k">${[['ok', 'L·mol<sup>−1</sup>'], ['m', 'mol·L<sup>−1</sup>'], ['s', 'sans unité']].map(([id, t]) => `<button type="button" data-u="${id}">${t}</button>`).join('')}</div>`);
          Z.querySelectorAll('[data-u]').forEach(b => {
            b.onclick = () => {
              if (b.dataset.u === 'ok') { st.uniteOk = true; C.message('<b>Juste :</b> k = A / c ; A est sans unité, c en mol·L<sup>−1</sup> : k en 1 / (mol·L<sup>−1</sup>) = L·mol<sup>−1</sup>.', 'ok'); verifier(); }
              else { b.disabled = true; C.message(`<b>Ce n'est pas ça.</b> ${b.dataset.u === 's' ? 'A n\'a pas d\'unité, mais k = A / c : l\'unité de c intervient.' : 'k = A / c : l\'unité de c est au dénominateur.'}`, 'refus'); }
            };
          });
        }
        if (i === 6 && !st.kohlOk) {
          Z.insertAdjacentHTML('beforeend', `<div class="ap-inc-l"><span>k =</span><span class="ap-nw"><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" data-kohl aria-label="Pente k prévue"></span><span>mS·m<sup>2</sup>·mol<sup>−1</sup></span>${CALC}</span><button type="button" class="btn-small" data-kv>Vérifier</button></div>`);
          const inp = Z.querySelector('[data-kohl]'), go = () => {
            const v = lire(inp.value);
            if (proche(v, 12.64, .01)) {
              st.kohlOk = true;
              const km = ajuste(D.conducti, METHODES.conducti);
              C.message(`<b>Juste :</b> σ = λ<sub>Na⁺</sub>[Na<sup>+</sup>] + λ<sub>Cl⁻</sub>[Cl<sup>−</sup>] = (λ<sub>Na⁺</sub> + λ<sub>Cl⁻</sub>) × c : ${ck('k = 12,64')} mS·m<sup>2</sup>·mol<sup>−1</sup>.${km ? ` Ta droite modélisée donne k ≈ ${cs(km, 3)} : c'est bien la loi de Kohlrausch.` : ' Mesure des étalons et modélise : la pente est la même.'}`, 'ok');
              verifier();
            } else if (proche(v, 5.01, .02) || proche(v, 7.63, .02)) C.message('<b>Ce n\'est pas ça.</b> Les deux ions contribuent : additionne leurs λ.', 'refus');
            else if (proche(v, 12.64e-3, .02) || proche(v, 12.64e3, .02)) C.message('<b>Ce n\'est pas ça.</b> Garde les unités de l\'énoncé : λ en mS·m<sup>2</sup>·mol<sup>−1</sup>, c en mol·m<sup>−3</sup>, σ en mS·m<sup>−1</sup>.', 'refus');
            else C.message('<b>Ce n\'est pas ça.</b> [Na<sup>+</sup>] = [Cl<sup>−</sup>] = c : σ = (λ<sub>Na⁺</sub> + λ<sub>Cl⁻</sub>) × c.', 'refus');
          };
          Z.querySelector('[data-kv]').onclick = go;
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        }
      },
    });
    function verifier() { Dfs.verifier(st); }

    choisirMode('spectro');
    AP.etalonEtat = { st, D, METHODES };      // état (utile pour vérifier l'application)
  }

  Object.assign(AP, { simEtalon });
})();
