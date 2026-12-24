/* ============================================================
   Simulateur « refroidissement d'une tasse » (module 5), sur un écran.
   Une tasse (système incompressible : masse m, capacité thermique massique c) dans un thermostat
   à T_th (air de la pièce, congélateur…) ; échange par convection, loi de Newton Φ = hS(T_th − T).
   T(t) = (T0 − Tth) e^(−t/τ) + Tth, τ = mc/(hS), tracée en direct (Lecture / Pause / vitesse) ;
   l'ancienne courbe reste en tirets quand on change un réglage.
   Options : tangente à l'origine, 63 % de l'écart, asymptote ; τ montré ou « à trouver ».
   Défis (dans n'importe quel ordre) : refroidir deux fois plus vite (h ou S) ; réchauffement ;
   lire τ en mode « à trouver » ; arrêter l'évolution à t = τ (63 %) ; durée pour atteindre 0 °C
   au congélateur (ln).
   Mouvement réduit : la courbe entière est tracée d'un coup (Lecture va directement à la fin).
   TH.simTasse(zone)   construit la page (cadre TH.cadre, défis TH.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const TH = window.TH;
  const NB = ' ';
  const { fmt, cs, fr, COUL, f1, ENCRE, ENCRE2, ENCRE3, POLICE, lire, Tth, T0, ex } = TH;
  const MAT = { eau: ['eau (café, thé)', 4180], huile: ['huile', 2000], alu: ['aluminium', 900] };
  const tg = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${s}</text>`; };
  const min = s => `${fmt(+(s / 60).toPrecision(3))}${NB}min`;

  function simTasse(zone) {
    const bilan = `<div class="th-bilan">
      <div class="cle"><p>Loi de Newton : <span class="th-nobr">Φ${NB}=${NB}hS(${Tth}${NB}−${NB}T)</span>. Équation : <span class="th-nobr">${TH.dd('T')} + ${fr('T', 'τ')} = ${fr(Tth, 'τ')}</span>.</p></div>
      <div class="cle"><p><span class="th-nobr">T${NB}=${NB}(${T0}${NB}−${NB}${Tth})${ex('−t/τ')}${NB}+${NB}${Tth}</span> avec <span class="th-nobr">τ${NB}=${NB}${fr('m c', 'h S')}</span> : la température tend vers ${Tth}.</p></div>
      <div class="cle"><p>τ se lit où la tangente à l'origine coupe l'asymptote, ou quand 63 % de l'écart est parcouru. Plus h ou S est grand, plus τ est petit : on refroidit plus vite en soufflant (h) ou en versant dans une assiette (S).</p></div></div>`;
    const C_ = TH.cadre(zone, {
      badge: 'MODULE 5 · SIMULATEUR', titre: 'Refroidissement d\'une tasse',
      bande: '<div class="th-bande" data-a="valeurs" aria-live="polite"></div>',
      bas: `<div class="th-anim-ctrl"><button type="button" class="btn-primary" data-a="lecture">▶ Lecture</button><button type="button" class="btn-secondary" data-a="zero">↺ t = 0</button>
        <span class="th-seg" data-a="vitesse" role="group" aria-label="Vitesse">${[1, 4].map(v => `<button type="button" data-k="${v}" aria-pressed="${v === 1}">×${v}</button>`).join('')}</span></div>`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'aff', nom: 'Affichage', sections: ['aff'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<div class="th-reglages">
            ${TH.reglage({ id: 'T0', nom: `${T0} (initiale)`, min: -20, max: 95, pas: 1, val: 80 })}
            ${TH.reglage({ id: 'Tth', nom: `${Tth} (thermostat)`, min: -20, max: 40, pas: 1, val: 20 })}
            ${TH.reglage({ id: 'm', nom: 'masse m', min: 50, max: 500, pas: 10, val: 250 })}
            ${TH.reglage({ id: 'h', nom: 'h (convection)', min: 5, max: 100, pas: 1, val: 15 })}
            ${TH.reglage({ id: 'S', nom: 'surface S', min: 100, max: 1000, pas: 10, val: 300 })}</div>
          <span class="th-lab">Matière</span><div class="th-seg" data-a="mat" role="group" aria-label="Matière">${Object.keys(MAT).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 'eau'}">${MAT[k][0]}</button>`).join('')}</div>
          <p class="th-p th-petit">h : air calme ≈ 10, on souffle ≈ 30 à 50, eau froide ≈ 100 (W·m<sup>−2</sup>·K<sup>−1</sup>). S : surface d'échange avec l'air.</p>` },
        { id: 'aff', html: `<label class="th-cocher"><input type="checkbox" data-a="tan" checked> Tangente à l'origine</label>
          <label class="th-cocher"><input type="checkbox" data-a="p63"> 63 % de l'écart</label>
          <label class="th-cocher"><input type="checkbox" data-a="ancien" checked> Ancienne courbe (tirets)</label>
          <span class="th-lab">Temps caractéristique τ</span><div class="th-seg" data-a="mode" role="group" aria-label="τ"><button type="button" data-k="montre" aria-pressed="true">montré</button><button type="button" data-k="trouver" aria-pressed="false">à trouver</button></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$;
    const st = { T0: 80, Tth: 20, m: 250, h: 15, S: 300, mat: 'eau', t: 0, joue: false, v: 1, tan: true, p63: false, ancien: true, mode: 'montre', vieux: null, anim: null, pause: null };
    const tau = () => st.m * 1e-3 * MAT[st.mat][1] / (st.h * st.S * 1e-4);
    const TAU0 = 0.25 * 4180 / (15 * 0.03);
    const T = t => TH.newton(st.T0, st.Tth, tau(), t);
    const tMax = () => 5 * tau();
    const R = TH.lierReglages(zone, {
      T0: { aff: v => `${fmt(v)}${NB}°C` }, Tth: { aff: v => `${fmt(v)}${NB}°C` }, m: { aff: v => `${fmt(v)}${NB}g` },
      h: { aff: v => `${fmt(v)}` }, S: { aff: v => `${fmt(v)}${NB}cm<sup>2</sup>` },
    }, v => changer(() => Object.assign(st, v), true));
    // un réglage change : l'ancienne courbe est gardée en tirets, l'évolution repart de t = 0
    // (curseur : la courbe gardée est celle d'avant le début du glissement, et pas celle du cran précédent)
    let glisse = false, dernier = 0;
    zone.addEventListener('change', () => { glisse = false; });
    function changer(f, curseur) {
      const t = performance.now();
      if (!curseur || (!glisse && t - dernier > 1000)) st.vieux = { T0: st.T0, Tth: st.Tth, tau: tau() };
      if (curseur) { glisse = true; dernier = t; }
      f(); st.t = 0; st.pause = null; arreter(); maj();
    }
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k) ? 'true' : 'false'));
    $('mat').querySelectorAll('button').forEach(b => { b.onclick = () => changer(() => { st.mat = b.dataset.k; presser('mat', st.mat); }); });
    $('vitesse').querySelectorAll('button').forEach(b => { b.onclick = () => { st.v = +b.dataset.k; presser('vitesse', st.v); }; });
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => { st.mode = b.dataset.k; presser('mode', st.mode); maj(); }; });
    ['tan', 'p63', 'ancien'].forEach(k => zone.querySelector(`[data-a="${k}"]`).addEventListener('change', e => { st[k] = e.target.checked; maj(); }));

    /* ---------- lecture : l'évolution complète (5τ) dure 10 s à la vitesse ×1 ---------- */
    function arreter() { if (st.anim) cancelAnimationFrame(st.anim); st.anim = null; st.joue = false; $('lecture').textContent = '▶ Lecture'; }
    $('lecture').onclick = () => {
      if (st.joue) { arreter(); st.pause = st.t; maj(); return; }
      if (st.t >= tMax()) st.t = 0;
      st.pause = null;
      if (TH.reduit()) { st.t = tMax(); maj(); return; }
      st.joue = true; $('lecture').textContent = '❚❚ Pause';
      let avant = null;
      const pas = ts => {
        if (avant != null) st.t = Math.min(tMax(), st.t + (ts - avant) / 1000 * tMax() / 10 * st.v);
        avant = ts; maj();
        if (st.t < tMax() && st.joue) st.anim = requestAnimationFrame(pas); else arreter();
      };
      st.anim = requestAnimationFrame(pas);
    };
    $('zero').onclick = () => { arreter(); st.t = 0; st.pause = null; maj(); };

    /* ---------- dessin ---------- */
    function dessin() {
      const fig = C_.fig, W = Math.max(280, fig.clientWidth), H = Math.max(150, fig.clientHeight);
      const large = W > 520, wT = large ? Math.min(170, W * .26) : 0;
      // graphique
      const gx = wT + 44, gy = 16, gw = W - gx - 16, gh = H - gy - 34;
      const ts = tMax(), haut = Math.max(st.T0, st.Tth, st.vieux ? Math.max(st.vieux.T0, st.vieux.Tth) : -99), bas = Math.min(st.T0, st.Tth, st.vieux ? Math.min(st.vieux.T0, st.vieux.Tth) : 99);
      const pasY = (haut - bas) > 60 ? 20 : 10, y0 = Math.floor((bas - 2) / pasY) * pasY, y1 = Math.ceil((haut + 2) / pasY) * pasY;
      const pasM = [1, 2, 5, 10, 20, 50, 100, 200].find(p => ts / 60 / p <= 8) || 500;
      const X = t => gx + t / ts * gw, Y = v => gy + (y1 - v) / (y1 - y0) * gh;
      let s = '';
      for (let mm = 0; mm * 60 <= ts + 1e-6; mm += pasM) s += `<line x1="${f1(X(mm * 60))}" y1="${gy}" x2="${f1(X(mm * 60))}" y2="${gy + gh}" stroke="${COUL.grille}"/>` + tg(X(mm * 60), gy + gh + 15, fmt(mm), { a: 'middle', t: 11, g: 600 });
      for (let v = y0; v <= y1 + 1e-6; v += pasY) s += `<line x1="${gx}" y1="${f1(Y(v))}" x2="${gx + gw}" y2="${f1(Y(v))}" stroke="${COUL.grille}"/>` + tg(gx - 5, Y(v) + 4, fmt(v), { a: 'end', t: 11, g: 600 });
      s += `<line x1="${gx}" y1="${gy + gh}" x2="${gx + gw}" y2="${gy + gh}" stroke="${ENCRE}" stroke-width="1.4"/><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy + gh}" stroke="${ENCRE}" stroke-width="1.4"/>`;
      s += tg(gx + gw, gy + gh + 30, 't (min)', { a: 'end', t: 12, c: ENCRE }) + tg(gx + 6, gy + 12, 'θ (°C)', { t: 12, c: ENCRE });
      const courbe = (a, b, ta, jusqu, attrs) => { let d = ''; const n = 160; for (let j = 0; j <= n; j++) { const t = jusqu * j / n; d += (j ? 'L' : 'M') + f1(X(Math.min(t, ts))) + ' ' + f1(Y(TH.newton(a, b, ta, t))); } return `<path d="${d}" fill="none" ${attrs}/>`; };
      if (st.ancien && st.vieux) s += courbe(st.vieux.T0, st.vieux.Tth, st.vieux.tau, Math.min(ts, 5 * st.vieux.tau), `stroke="${ENCRE3}" stroke-width="1.6" stroke-dasharray="5 4"`);
      s += `<line x1="${gx}" y1="${f1(Y(st.Tth))}" x2="${gx + gw}" y2="${f1(Y(st.Tth))}" stroke="${COUL.Tth}" stroke-width="1.4" stroke-dasharray="6 4"/>` + tg(gx + gw - 4, Y(st.Tth) + (st.T0 > st.Tth ? 15 : -6), `T${'<tspan font-size="9" dy="3">th</tspan><tspan dy="-3"></tspan>'} = ${fmt(st.Tth)} °C`, { a: 'end', t: 11.5, c: COUL.Tth });
      const ta = tau(), cache = st.mode === 'trouver';
      if (st.tan && st.T0 !== st.Tth) {
        const tf = Math.min(ts, ta * 1.25, ta * (st.T0 > st.Tth ? st.T0 - y0 : y1 - st.T0) / Math.abs(st.T0 - st.Tth));   // la tangente reste dans le cadre
        s += `<line x1="${f1(X(0))}" y1="${f1(Y(st.T0))}" x2="${f1(X(tf))}" y2="${f1(Y(st.T0 + (st.Tth - st.T0) * tf / ta))}" stroke="${COUL.tangente}" stroke-width="1.3"/>`;
        if (!cache) s += `<line x1="${f1(X(ta))}" y1="${gy}" x2="${f1(X(ta))}" y2="${gy + gh}" stroke="${ENCRE2}" stroke-dasharray="3 3"/>` + tg(X(ta) + 4, gy + gh - 6, 'τ', { t: 13, c: ENCRE });
      }
      if (st.p63 && st.T0 !== st.Tth) {
        const v = st.T0 + .63 * (st.Tth - st.T0);
        s += `<line x1="${gx}" y1="${f1(Y(v))}" x2="${gx + gw}" y2="${f1(Y(v))}" stroke="${ENCRE2}" stroke-width="1.1" stroke-dasharray="2 3"/>` + tg(gx + 4, Y(v) - 5, `63 % de l'écart : ${fmt(v, 1)} °C`, { t: 11 });
      }
      const fin = st.joue || st.pause != null || st.t > 0 ? st.t : ts;
      s += courbe(st.T0, st.Tth, ta, Math.max(fin, 1e-6), `stroke="${COUL.T}" stroke-width="2.6"`);
      const Tn = T(fin);
      s += `<circle cx="${f1(X(fin))}" cy="${f1(Y(Tn))}" r="5" fill="${COUL.T}"/>`;
      // tasse et thermomètre
      if (large) s += `<g transform="translate(${f1(wT / 2 - 62)},${f1(H / 2 - 80)})">${TH.tasse(Tn)}</g>` + tg(wT / 2, H / 2 + 70, `${fmt(Tn, 1)} °C`, { a: 'middle', t: 18, c: COUL.T, g: 800 }) + tg(wT / 2, H / 2 + 90, `t = ${min(fin)}`, { a: 'middle', t: 13 });
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="th-sim-svg" role="img" aria-label="Courbe de la température de la tasse en fonction du temps, de ${fmt(st.T0)} °C vers ${fmt(st.Tth)} °C">${s}</svg>`;
    }
    function maj() {
      const ta = tau(), fin = st.joue || st.pause != null || st.t > 0 ? st.t : tMax();
      $('valeurs').innerHTML = `<span>τ = ${fr('mc', 'hS')} = <b>${st.mode === 'trouver' ? '?' : min(ta)}</b></span><span>t = <b>${min(fin)}</b></span><span>θ = <b>${fmt(T(fin), 1)}${NB}°C</b></span><span>Φ = <b>${fmt(st.h * st.S * 1e-4 * (st.Tth - T(fin)), 1)}${NB}W</b></span>`;
      dessin();
      D.verifier(etat());
    }
    const etat = () => ({ tau: tau(), T0: st.T0, Tth: st.Tth, pause: st.pause, mode: st.mode, lu: st.lu, lu2: st.lu2 });

    /* ---------- défis ---------- */
    const DEFIS = [
      { t: `Refroidis la tasse <b>au moins deux fois plus vite</b> qu'au départ : τ divisé par 2 (τ de départ : ${min(TAU0)}), sans changer la masse ni la matière.`, ok: e => e.tau <= TAU0 / 2 + 1 && st.m === 250 && st.mat === 'eau',
        preparer: () => { C_.onglet('reg'); C_.message('Augmente h (on souffle) ou S (on verse dans une assiette).'); } },
      { t: `<b>Réchauffement</b> : une canette sortie du réfrigérateur (${T0} < ${Tth}) se réchauffe dans la pièce. Règle-le et lance l'évolution.`, ok: e => e.T0 < e.Tth - 5 && st.t > tau(),
        preparer: () => { C_.onglet('reg'); C_.message(`Mets ${T0} à 5 °C et ${Tth} à 22 °C, puis ▶ Lecture.`); } },
      { t: 'Passe en mode « τ à trouver » (onglet Affichage) et <b>lis τ</b> avec la tangente à l\'origine. Écris τ en minutes :', ok: e => e.lu === true },
      { t: 'Lance l\'évolution et <b>mets en pause</b> quand la température a parcouru 63 % de l\'écart : t vaut alors τ (à 5 % près).', ok: e => e.pause != null && Math.abs(e.pause - e.tau) <= .05 * e.tau,
        preparer: () => { C_.onglet('aff'); C_.message('Coche « 63 % de l\'écart », puis ▶ Lecture et ❚❚ Pause quand le point atteint la ligne.'); } },
      { t: `Au <b>congélateur</b> (${Tth} = −18 °C), une tasse d'eau à 23 °C : calcule au bout de combien de temps elle atteint 0 °C (avant de geler), puis vérifie sur la courbe. Écris t en minutes :`, ok: e => e.lu2 === true },
    ];
    const D = TH.defis($('zoneDefis'), DEFIS, {
      bilan: 'Tous les défis sont réussis : τ = mc/(hS) fixe la rapidité de l\'évolution, T tend toujours vers T<sub>th</sub>.',
      apres(i, z) {
        if (i !== 2 && i !== 4) return;
        if (D && D.faits[i]) return;
        z.insertAdjacentHTML('beforeend', `<div class="ph-valeur"><span class="ph-lab">${i === 2 ? 'τ' : 't'} =</span><input type="text" class="ph-champ" inputmode="decimal" aria-label="Réponse en minutes"><span class="ph-unite">min</span>${i === 4 ? TH.CALC : ''}<button type="button" class="btn-small" data-ok>Valider</button></div>`);
        const inp = z.querySelector('input');
        const valider = () => {
          const v = lire(inp.value);
          if (i === 2) {
            if (st.mode !== 'trouver') { C_.message('Passe d\'abord en mode « τ à trouver » (onglet Affichage).'); return; }
            if (Math.abs(v * 60 - tau()) <= .08 * tau()) { st.lu = true; C_.message(`Juste : τ = ${min(tau())}.`, 'ok'); maj(); }
            else C_.message('Lis la date où la tangente à l\'origine coupe l\'asymptote T = T<sub>th</sub> (tirets).', 'refus');
          } else {
            if (st.Tth !== -18 || st.T0 !== 23) { C_.message(`Règle d'abord ${T0} = 23 °C et ${Tth} = −18 °C.`); return; }
            const t = tau() * Math.log(41 / 18);
            if (Math.abs(v * 60 - t) <= .03 * t) { st.lu2 = true; C_.message(`Juste : t = τ ln(41/18) ≈ ${min(t)}.`, 'ok'); maj(); }
            else C_.message('t = τ ln((T<sub>0</sub> − T<sub>th</sub>)/(T − T<sub>th</sub>)) avec T = 0 °C ; τ est affiché en minutes.', 'refus');
          }
        };
        z.querySelector('[data-ok]').onclick = valider;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
      },
    });
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
    R.lire();
    maj();
  }

  TH.simTasse = simTasse;
})();
