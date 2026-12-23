/* ============================================================
   Simulateur « bilan radiatif de la Terre » (module 4), sur un écran.
   Réglages : puissance surfacique solaire p_s (face au Soleil), albédo α (curseur ou surfaces :
   océans, forêts, sable, glaces, Terre, sans albédo), effet de serre g.
   Modèle (signalé « modèle simple ») : le sol reçoit (1 − α) p_s / 4 du Soleil ; il rayonne σT⁴ dans
   l'infrarouge ; l'atmosphère en renvoie la fraction g vers le sol. Équilibre :
   (1 − α) p_s / 4 + g σT⁴ = σT⁴  ⟹  T = ((1 − α) p_s / (4σ(1 − g)))^(1/4).
   g = 0 : bilan du cours (255 K = −18 °C) ; g ≈ 0,39 : 15 °C.
   Figure : flèches dont l'épaisseur suit les puissances (solaire, réfléchie, absorbée, infrarouge émis,
   renvoyé), sol coloré selon l'albédo, atmosphère plus ou moins opaque, thermomètre (K et °C).
   Mode « T à trouver » : la température est cachée, l'élève la calcule (défi 6).
   Défis (dans n'importe quel ordre) : −18 °C sans effet de serre ; 15 °C ; fonte des glaces (α ↘, T ↗) ;
   sans albédo (278 K) ; plus d'effet de serre (au-delà de 20 °C) ; calculer T avec l'albédo des océans.
   TH.simTerre(zone)   construit la page (cadre TH.cadre, défis TH.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const TH = window.TH;
  const NB = ' ';
  const { fmt, cs, fr, COUL, f1, fl, ENCRE, ENCRE2, ENCRE3, POLICE, lire, SIGMA, K0, rac4, UNITES } = TH;
  const SURF = [['oceans', 'océans', .10], ['forets', 'forêts', .12], ['sable', 'sable', .35], ['glaces', 'glaces', .80], ['terre', 'Terre', .30], ['sans', 'sans albédo', 0]];
  const tg = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}" paint-order="stroke" stroke="${o.fond || '#fff'}" stroke-width="3" stroke-linejoin="round">${s}</text>`; };
  const Ts = (ps, a, g) => Math.pow((1 - a) * ps / 4 / (SIGMA * (1 - g)), .25);
  const mel = (c1, c2, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; };

  function simTerre(zone) {
    const bilan = `<div class="th-bilan">
      <div class="cle"><p>Puissance reçue répartie sur la sphère : <span class="th-nobr">p<sub>T</sub>${NB}=${NB}p<sub>s</sub>${NB}/${NB}4</span> ; absorbée : <span class="th-nobr">(1${NB}−${NB}α)${NB}p<sub>s</sub>${NB}/${NB}4</span>.</p></div>
      <div class="cle"><p>Sans effet de serre, à l'équilibre : <span class="th-nobr">σT<sup>4</sup>${NB}=${NB}(1${NB}−${NB}α)${NB}p<sub>s</sub>${NB}/${NB}4</span> : 255${NB}K${NB}≈${NB}−18${NB}°C pour α${NB}=${NB}0,30 ; 278${NB}K sans albédo.</p></div>
      <div class="cle"><p>L'effet de serre (l'atmosphère renvoie une partie de l'infrarouge vers le sol) porte la température moyenne à 15${NB}°C. Plus d'effet de serre ou moins d'albédo (fonte des glaces) ⟹ température plus élevée.</p></div></div>`;
    const C_ = TH.cadre(zone, {
      badge: 'MODULE 4 · SIMULATEUR', titre: 'Bilan radiatif de la Terre',
      bande: '<div class="th-bande" data-a="valeurs" aria-live="polite"></div>',
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `${TH.reglage({ id: 'a', nom: 'Albédo α', min: 0, max: .9, pas: .01, val: .3 })}
          <div class="th-seg" data-a="surf" role="group" aria-label="Surface">${SURF.map(([k, n, a]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'terre'}">${n} (${fmt(a)})</button>`).join('')}</div>
          ${TH.reglage({ id: 'g', nom: 'Effet de serre g (modèle)', min: 0, max: .6, pas: .01, val: 0 })}
          <p class="th-p th-petit">g : fraction de l'infrarouge émis par le sol que l'atmosphère renvoie vers lui (modèle simple à une couche).</p>
          ${TH.reglage({ id: 'ps', nom: 'Soleil p<sub>s</sub>', min: 1000, max: 1700, pas: 10, val: 1360 })}
          <span class="th-lab">Température</span><div class="th-seg" data-a="mode" role="group" aria-label="Température"><button type="button" data-k="montre" aria-pressed="true">montrée</button><button type="button" data-k="trouver" aria-pressed="false">à trouver</button></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$;
    const legende = document.createElement('div');
    legende.className = 'th-terre-leg';
    legende.hidden = true;
    C_.fig.insertAdjacentElement('afterend', legende);
    const st = { a: .3, g: 0, ps: 1360, mode: 'montre', glace: false, fonte: false, calc: false };
    const R = TH.lierReglages(zone, { a: { aff: v => fmt(v, 2) }, g: { aff: v => fmt(v, 2) }, ps: { aff: v => `${fmt(v)}${NB}${UNITES.p}` } }, v => { Object.assign(st, v); surf(); maj(); });
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
    // la surface dont l'albédo est réglé s'allume
    const surf = () => { const s = SURF.find(x => Math.abs(x[2] - st.a) < .005); presser('surf', s ? s[0] : ''); };
    $('surf').querySelectorAll('button').forEach(b => { b.onclick = () => { st.a = SURF.find(x => x[0] === b.dataset.k)[2]; R.mettre('a', st.a); surf(); maj(); }; });
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => { st.mode = b.dataset.k; presser('mode', st.mode); maj(); }; });

    function dessin() {
      const fig = C_.fig, W = Math.max(280, fig.clientWidth), H = Math.max(160, fig.clientHeight);
      const T = Ts(st.ps, st.a, st.g), pT = st.ps / 4, pem = SIGMA * T ** 4;
      const k = Math.min(W, H * 1.6) / 600;                      // échelle des épaisseurs
      const ep = p => Math.max(1.5, p / 340 * 26 * k);
      const etroit = W < 520;                                    // téléphone : numéros sur le dessin, valeurs dans la légende dessous
      const wTh = Math.min(110, Math.max(80, W * .2)), Wf = W - wTh;          // place du thermomètre à droite
      const ySol = H - Math.max(30, H * .14), yAtm = H * .38;
      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#eef1f7"/>`;
      // atmosphère : d'autant plus opaque que l'effet de serre est fort
      s += `<rect x="0" y="${f1(yAtm - 18)}" width="${f1(Wf)}" height="36" fill="${COUL.ir}" opacity="${f1(.05 + st.g * .5)}"/>` + tg(8, yAtm - 22, 'atmosphère', { t: 11, fond: '#eef1f7' });
      // sol : de l'océan sombre (α faible) à la glace blanche (α fort)
      s += `<rect x="0" y="${f1(ySol)}" width="${f1(Wf)}" height="${f1(H - ySol)}" fill="${mel('#2a5d7a', '#f4f7fb', Math.min(1, st.a / .8))}" stroke="${ENCRE3}"/>`;
      s += tg(Wf / 2, H - 8, `sol (α = ${fmt(st.a, 2)})`, { a: 'middle', t: 12, c: ENCRE, fond: '#eef1f7' });
      // pastille numérotée (téléphone) ; texte (écran large)
      const num = (x, y, n) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="#fff" stroke="${ENCRE}" stroke-width="1.4"/>` + tg(x, y + 4.5, n, { a: 'middle', t: 13, g: 800, c: ENCRE });
      // Soleil et rayonnement solaire (jaune) : reçu, réfléchi, absorbé
      const xs = etroit ? Wf * .3 : 34;
      s += `<circle cx="${f1(xs)}" cy="30" r="20" fill="#f6dc8a" stroke="${COUL.soleil}" stroke-width="2"/>`;
      const xi = Wf * (etroit ? .42 : .3), xf = xi + Wf * (etroit ? .16 : .2);
      s += fl(etroit ? xs + 6 : 56, etroit ? 50 : 44, xi, ySol, COUL.soleil, { ep: ep(pT), lt: 10 + ep(pT) * .6 }) + (etroit ? num(xs - 14, 66, 1) : tg(62, 26, `reçu : ${fmt(Math.round(pT))} W·m⁻²`, { t: 12, c: ENCRE, fond: '#eef1f7' }));
      if (st.a > .005) s += fl(xi + 6, ySol - 10, xf, 20, COUL.soleil, { ep: ep(st.a * pT), lt: 10 + ep(st.a * pT) * .6 }) + (etroit ? num(xf + 14, 34, 2) : tg(xf - 8, 48, 'réfléchi', { a: 'end', t: 11.5, c: ENCRE, fond: '#eef1f7' }) + tg(xf - 8, 62, fmt(Math.round(st.a * pT)), { a: 'end', t: 11.5, c: ENCRE, fond: '#eef1f7' }));
      s += etroit ? num(xi - ep(pT) / 2 - 16, ySol - 13, 3) : tg(xi - 8, ySol - 8, `absorbé : ${fmt(Math.round((1 - st.a) * pT))}`, { a: 'end', t: 11.5, c: ENCRE, fond: '#eef1f7' });
      // infrarouge (brun) : émis par le sol σT⁴, une part g renvoyée vers le sol, le reste part vers l'espace
      const xr = Wf * (etroit ? .74 : .68);
      s += fl(xr, ySol, xr, yAtm, COUL.ir, { ep: ep(pem), lt: 10 + ep(pem) * .6 });
      s += fl(xr, yAtm - 2, xr, 16, COUL.ir, { ep: ep((1 - st.g) * pem), lt: 10 + ep((1 - st.g) * pem) * .6 }) + (etroit ? num(xr + ep((1 - st.g) * pem) / 2 + 16, 48, 5) : tg(xr + ep((1 - st.g) * pem) / 2 + 8, 40, 'vers l\'espace', { t: 11.5, c: ENCRE, fond: '#eef1f7' }) + tg(xr + ep((1 - st.g) * pem) / 2 + 8, 54, fmt(Math.round((1 - st.g) * pem)), { t: 11.5, c: ENCRE, fond: '#eef1f7' }));
      s += etroit ? num(xr - ep(pem) / 2 - 14, (ySol + yAtm) / 2, 4) : tg(xr - ep(pem) / 2 - 6, (ySol + yAtm) / 2, `émis σT⁴ : ${fmt(Math.round(pem))}`, { a: 'end', t: 11.5, c: ENCRE, fond: '#eef1f7' });
      if (st.g > .005) { const xg = xr + ep(pem) / 2 + (etroit ? 14 : 18) + ep(st.g * pem) / 2; s += fl(xg, yAtm + 4, xg, ySol - 2, COUL.ir, { ep: ep(st.g * pem), lt: 10 + ep(st.g * pem) * .6 }) + (etroit ? num(xg + ep(st.g * pem) / 2 + 14, (ySol + yAtm) / 2, 6) : tg(xg + ep(st.g * pem) / 2 + 6, (ySol + yAtm) / 2 + 14, `renvoyé : ${fmt(Math.round(st.g * pem))}`, { t: 11.5, c: ENCRE, fond: '#eef1f7' })); }
      // thermomètre de 200 K à 320 K, repères −18 °C et 15 °C
      const xt = Wf + wTh / 2, yh = 30, yb = H - 40, Y = v => yb - (v - 200) / 120 * (yb - yh), cache = st.mode === 'trouver';
      s += `<rect x="${f1(xt - 7)}" y="${yh - 6}" width="14" height="${f1(yb - yh + 6)}" rx="7" fill="#fff" stroke="${ENCRE}" stroke-width="1.6"/><circle cx="${f1(xt)}" cy="${f1(yb + 10)}" r="12" fill="${COUL.T}" stroke="${ENCRE}" stroke-width="1.6"/>`;
      if (!cache) s += `<rect x="${f1(xt - 4)}" y="${f1(Y(Math.min(320, T)))}" width="8" height="${f1(yb + 4 - Y(Math.min(320, T)))}" fill="${COUL.T}"/>`;
      [[255.15, '−18'], [288.15, '15'], [273.15, '0']].forEach(([v, n]) => { s += `<line x1="${f1(xt - 16)}" y1="${f1(Y(v))}" x2="${f1(xt - 8)}" y2="${f1(Y(v))}" stroke="${ENCRE}"/>` + tg(xt - 19, Y(v) + 4, `${n} °C`, { a: 'end', t: 10.5, fond: '#eef1f7' }); });
      s += tg(xt, 16, cache ? 'T = ?' : `${fmt(Math.round(T))} K`, { a: 'middle', t: 14, c: COUL.T, g: 800, fond: '#eef1f7' });
      // légende numérotée sous le dessin (téléphone) ; en mode « T à trouver », les valeurs restent données
      const v = x => `<b>${fmt(Math.round(x))}</b>`;
      legende.hidden = !etroit;
      legende.innerHTML = !etroit ? '' : [`reçu : ${v(pT)}`, `réfléchi : ${v(st.a * pT)}`, `absorbé : ${v((1 - st.a) * pT)}`, `émis (σT<sup>4</sup>) : ${v(pem)}`, `vers l'espace : ${v((1 - st.g) * pem)}`, `renvoyé vers le sol : ${v(st.g * pem)}`]
        .map((x, i) => `<span><i>${i + 1}</i><em>${x}</em></span>`).join('') + `<small>Puissances en ${UNITES.p}</small>`;
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="th-sim-svg" role="img" aria-label="Bilan radiatif : puissances solaires reçue, réfléchie et absorbée ; infrarouge émis par le sol, renvoyé par l'atmosphère et perdu vers l'espace ; thermomètre">${s}</svg>`;
    }
    function maj() {
      const T = Ts(st.ps, st.a, st.g), cache = st.mode === 'trouver';
      $('valeurs').innerHTML = `<span>p<sub>abs</sub> = (1 − α)${NB}p<sub>s</sub>${NB}/${NB}4 = <b>${fmt(Math.round((1 - st.a) * st.ps / 4))}${NB}${UNITES.p}</b></span><span>T = <b>${cache ? '?' : `${fmt(Math.round(T))}${NB}K ≈ ${fmt(Math.round(T) - 273)}${NB}°C`}</b></span>`;
      // fonte des glaces : un réglage « glaces » puis un albédo d'océan, sans toucher à g ni à p_s
      if (st.a >= .75) st.glace = { g: st.g, ps: st.ps };
      if (st.glace && st.a <= .15 && st.glace.g === st.g && st.glace.ps === st.ps) st.fonte = true;
      dessin();
      D.verifier({ T, a: st.a, g: st.g, ps: st.ps });
    }
    const base = e => e.ps === 1360;
    const DEFIS = [
      { t: 'Retrouve la température de la Terre <b>sans effet de serre</b> (α = 0,30) : −18 °C.', ok: e => base(e) && Math.abs(e.a - .3) < .005 && e.g === 0 && Math.abs(e.T - 255) < 1.5 },
      { t: 'Avec α = 0,30, règle l\'effet de serre pour obtenir la température moyenne réelle : <b>15 °C</b> (à 1 °C près).', ok: e => base(e) && Math.abs(e.a - .3) < .005 && Math.abs(e.T - 288.15) <= 1,
        preparer: () => { C_.onglet('reg'); C_.message('Augmente g doucement.'); } },
      { t: '<b>Fonte des glaces</b> : pars de la surface « glaces », puis remplace-la par des « océans » sans changer g ni p<sub>s</sub>. Observe la température.', ok: () => st.fonte },
      { t: '<b>Sans albédo</b> ni effet de serre : quelle température ? (278 K ≈ 5 °C)', ok: e => base(e) && e.a === 0 && e.g === 0 },
      { t: '<b>Plus d\'effet de serre</b> : avec α = 0,30, dépasse 20 °C.', ok: e => base(e) && Math.abs(e.a - .3) < .005 && e.T - K0 > 20 },
      { t: 'Passe en mode « T à trouver », règle α = 0,10 (océans) sans effet de serre, et <b>calcule</b> T en kelvins :', ok: () => st.calc },
    ];
    const D = TH.defis($('zoneDefis'), DEFIS, {
      bilan: 'Tous les défis sont réussis : la température d\'équilibre dépend de l\'albédo et de l\'effet de serre.',
      apres(i, z) {
        if (i !== 5 || st.calc) return;
        z.insertAdjacentHTML('beforeend', `<div class="ph-valeur"><span class="ph-lab">T =</span><input type="text" class="ph-champ" inputmode="decimal" aria-label="Température en kelvins"><span class="ph-unite">K</span>${TH.CALC}<button type="button" class="btn-small" data-ok>Valider</button></div>`);
        const inp = z.querySelector('input');
        const valider = () => {
          if (st.mode !== 'trouver' || Math.abs(st.a - .1) > .005 || st.g !== 0 || st.ps !== 1360) { C_.message('Règle d\'abord : mode « T à trouver », α = 0,10, g = 0, p<sub>s</sub> = 1 360 W·m<sup>−2</sup>.'); return; }
          const v = lire(inp.value), T = Ts(1360, .1, 0);
          if (Math.abs(v - T) <= 1.5) { st.calc = true; C_.message(`Juste : T = ${rac4(fr('0,90 × 340', 'σ'))} ≈ ${fmt(Math.round(T))} K.`, 'ok'); maj(); }
          else C_.message(`σT<sup>4</sup> = (1 − α) × 340 : T = ${rac4(fr('(1 − α) × 340', 'σ'))}.`, 'refus');
        };
        z.querySelector('[data-ok]').onclick = valider;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
      },
    });
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
    R.lire();
    maj();
  }

  TH.simTerre = simTerre;
})();
