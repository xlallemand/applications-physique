/* ============================================================
   Simulateur « Répéter une mesure » (2de et 1re spécialité), sur un écran (cadre INC.cadre, sim.js).
   Chaque mesure est tirée au hasard (loi normale) ; l'histogramme se construit, la moyenne, l'écart-type et
   l'incertitude-type u = écart-type / √n sont recalculés ; sous l'axe, la moyenne et sa barre de 2 u de chaque côté.
   Les 95 % concernent les MOYENNES : si on refaisait toute la série, pas chaque mesure de l'histogramme.
   Onglets : Défis (pendule, six défis) ; Libre (grandeur au choix).
   INC.simRepeter(zone, o)   o = { badge }
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fmt, cs, stats, gauss, txt, svgTxt, fl, f1, COUL, ENCRE, halo, P95 } = INC;
  const SITU = [
    { id: 'pendule', nom: 'Période d\'un pendule', gr: 'T', moy: 'T̄', unite: 's', ref: 1.42, min: 1.1, max: 1.74, cl: .02, dec: 2, dx: .1, dm: 3, biais: .06, nb: 'Chronomètre mal réglé',
      prot: [{ nom: 'Chronomètre à la main, 1 oscillation', s: .1 }, { nom: 'Chronomètre à la main, 10 oscillations puis ÷ 10', s: .02 }, { nom: 'Capteur électronique', s: .008 }] },
    { id: 'volume', nom: 'Volume prélevé', gr: 'V', moy: 'V̄', unite: 'mL', ref: 50, min: 44, max: 56, cl: .4, dec: 1, dx: 2, dm: 0, biais: 1.4, nb: 'Lecture toujours au-dessus du trait',
      prot: [{ nom: 'Bécher', s: 1.9 }, { nom: 'Éprouvette graduée', s: .6 }, { nom: 'Pipette jaugée', s: .15 }] },
    { id: 'son', nom: 'Vitesse du son', gr: 'v', moy: 'v̄', unite: 'm·s<sup>−1</sup>', ref: 340, min: 300, max: 380, cl: 2.5, dec: 0, dx: 10, dm: 0, biais: 14, nb: 'Distance entre les micros mal mesurée',
      prot: [{ nom: 'Micros distants de 0,50 m', s: 11 }, { nom: 'Micros distants de 1,50 m', s: 3.8 }] },
  ];
  // défis : depart (réglages), but, ok(e, st), fin (ce qu'il faut retenir)
  const DEFIS = [
    { t: 'Mesure 5 fois la période du pendule. Trouves-tu toujours la même valeur ?', p: 0, ok: (e, st) => e.n >= 5, fin: 'Les valeurs sont différentes alors que le pendule n\'a pas changé : c\'est la <b>variabilité</b> de la mesure.' },
    { t: 'Garde ce protocole : chronomètre à la main, 1 oscillation. Fais 1 000 mesures et regarde la forme de l\'histogramme.', p: 0, bloque: true, ok: e => e.p === 0 && e.n >= 1000, fin: 'L\'histogramme prend la forme d\'une cloche : beaucoup de mesures sont proches de la moyenne, peu en sont loin.' },
    { t: 'Change de protocole pour obtenir un écart-type inférieur à 0,03 s, avec au moins 20 mesures.', p: 0, ok: (e, st) => e.n >= 20 && st.s < .03, fin: 'Le protocole et l\'instrument changent la dispersion : les mesures sont plus resserrées.' },
    { t: 'Garde ce protocole : 1 oscillation. Obtiens quand même une incertitude-type de la moyenne, u(T̄), inférieure à 0,012 s.', p: 0, bloque: true, ok: (e, st) => e.n >= 20 && st.u < .012, fin: 'Plus on fait de mesures, plus l\'incertitude-type de la moyenne est petite. L\'écart-type, lui, ne change presque pas.' },
    { t: 'Coche « Chronomètre mal réglé ». Obtiens une valeur de référence <b>en dehors</b> de la barre, avec au moins 20 mesures.', p: 1, ok: (e, st) => e.biais && e.n >= 20 && dehors(st), fin: 'Les mesures sont resserrées, mais toutes décalées : le résultat n\'est pas compatible avec la valeur de référence.' },
    { t: 'Répare le chronomètre (décoche la case). Obtiens un résultat compatible, avec u(T̄) inférieure à 0,005 s.', p: 1, biais: true, ok: (e, st) => !e.biais && st.u < .005 && !dehors(st), fin: 'La valeur de référence est dans la barre, et la barre est courte : résultat compatible et précis.' },
  ];
  const dehors = st => Math.abs(st.moy - SITU[0].ref) > 2 * st.u;

  function simRepeter(zone, P) {
    const CLE = `${(window.INC_APP || {}).id || 'incertitudes'}-repeter`;
    let faits = []; try { faits = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { /* stockage indisponible */ }
    const e = { S: SITU[0], p: 0, biais: false, L: [], n: 0, st: null, defi: 0, mode: 'defis', gagne: false, dernier: null };
    const C = INC.cadre(zone, {
      badge: P.badge, titre: 'Simulateur : répéter une mesure', cls: 'inc-sim-mc',
      bande: '<div data-a="defi"></div>', bas: '<p class="bas-rep-res" data-a="res"></p><p class="bas-rep-l" data-a="leg"></p>',
      onglets: [{ id: 'defis', nom: 'Défis', sections: ['m', 'p'] }, { id: 'libre', nom: 'Libre', sections: ['m', 'g', 'p'] }],
      sections: [
        { id: 'm', html: `<div class="bas-rep-b"><button type="button" class="btn-primary" data-n="1">1 mesure</button><button type="button" class="btn-primary" data-n="10">+ 10</button><button type="button" class="btn-primary" data-n="100">+ 100</button><button type="button" class="btn-primary" data-n="1000">+ 1 000</button></div><div class="inc-ligne"><button type="button" class="btn-secondary" data-a="vider">↺ Effacer les mesures</button></div>` },
        { id: 'g', html: `<span class="inc-lab">Grandeur mesurée</span><div class="bas-rep-p">${SITU.map(s => `<button type="button" data-g="${s.id}">${s.nom}</button>`).join('')}</div>` },
        { id: 'p', html: '<span class="inc-lab">Protocole</span><div class="bas-rep-p" data-a="prot"></div><label class="inc-cocher"><input type="checkbox" data-a="biais"><span data-a="nb"></span></label>' }],
      // en mode Libre, reglages() rend tous les protocoles disponibles (les défis 2 et 4 les bloquent)
      surOnglet(id) { if (!e.pret || id === e.mode) return; e.mode = id; if (id === 'defis') defi(e.defi); else { e.gagne = false; C.message(''); bande(); reglages(); } },
    });
    const { $ } = C;

    function bande() {
      $('defi').innerHTML = e.mode === 'libre' ? '<p><b>Mode libre.</b> Choisis une grandeur, un protocole, puis mesure.</p>'
        : `<div class="inc-defis-puces" role="group" aria-label="Défis">${DEFIS.map((d, i) => `<button type="button" class="inc-puce${faits.includes(i) ? ' fait' : ''}" data-d="${i}" aria-pressed="${i === e.defi}" aria-label="Défi ${i + 1}${faits.includes(i) ? ', réussi' : ''}">${i + 1}</button>`).join('')}</div><p class="inc-mc-defi">${DEFIS[e.defi].t}</p>`;
      zone.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => defi(+b.dataset.d); });
    }
    function defi(i) {
      const d = DEFIS[i];
      e.defi = i; e.S = SITU[0]; e.p = d.p; e.biais = !!d.biais; e.gagne = false; C.message('');
      vider(); bande(); reglages();
    }
    function vider() { e.L = []; e.n = 0; e.st = null; e.dernier = null; dessin(); }
    function reglages() {
      const bloque = e.mode === 'defis' && DEFIS[e.defi].bloque;
      $('prot').innerHTML = e.S.prot.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${i === e.p}"${bloque && i !== e.p ? ' disabled style="opacity:.45"' : ''}>${p.nom}</button>`).join('');
      zone.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { if (e.p === +b.dataset.p) return; e.p = +b.dataset.p; vider(); reglages(); }; });
      zone.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === e.S.id)));
      $('biais').checked = e.biais; $('nb').textContent = e.S.nb;
    }
    function mesurer(k) {
      const S = e.S, s = S.prot[e.p].s, pas = Math.pow(10, -S.dec - (s < .05 * S.dx * 2 ? 1 : 0));
      for (let i = 0; i < k; i++) { const v = Math.min(S.max - S.cl / 2, Math.max(S.min + S.cl / 2, S.ref + (e.biais ? S.biais : 0) + s * gauss())); e.L.push(Math.round(v / pas) * pas); }
      e.dernier = e.L[e.L.length - 1]; e.n = e.L.length; e.st = e.n > 1 ? stats(e.L) : null;
      dessin(); verifier();
    }
    function verifier() {
      if (e.mode !== 'defis' || e.gagne || !e.st || !DEFIS[e.defi].ok(e, e.st)) return;
      e.gagne = true;
      if (!faits.includes(e.defi)) faits.push(e.defi);
      try { localStorage.setItem(CLE, JSON.stringify(faits)); } catch (err) { /* stockage indisponible */ }
      const tous = DEFIS.every((d, i) => faits.includes(i)), suiv = e.defi < DEFIS.length - 1 ? e.defi + 1 : DEFIS.findIndex((d, i) => !faits.includes(i));
      if (tous) window.SOM.marquer({ fait: true });
      bande();
      C.message(`<b class="er-ok">Réussi !</b> ${DEFIS[e.defi].fin} ${tous ? '<b>Tous les défis sont réussis.</b>' : `<button type="button" class="btn-small" data-suiv>Défi ${suiv + 1} →</button>`}`, 'ok');
      const b = zone.querySelector('[data-suiv]'); if (b) b.onclick = () => defi(suiv);
    }

    /* ---------- Figure : histogramme, puis moyenne et barre sous l'axe ---------- */
    function dessin() {
      const k = window.PROJ ? PROJ.k() : 1, W = Math.max(260, C.fig.clientWidth / k), H = Math.max(140, C.fig.clientHeight / k), S = e.S, g = 34, d = 16, barre = e.st && e.n >= 5;
      const base = H - 82, haut = 30, X = v => g + (v - S.min) / (S.max - S.min) * (W - g - d), nc = Math.round((S.max - S.min) / S.cl), eff = Array(nc).fill(0);
      e.L.forEach(v => { eff[Math.min(nc - 1, Math.max(0, Math.floor((v - S.min) / S.cl + 1e-6)))]++; });
      const max = Math.max(5, ...eff), sy = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(s => max / s <= 5) || 2000, Y = v => base - v / max * (base - haut - 4);
      let c = '';
      for (let v = 0; v <= max; v += sy) c += `<line x1="${g}" y1="${f1(Y(v))}" x2="${f1(W - d)}" y2="${f1(Y(v))}" stroke="${COUL.grille}"/>` + txt(g - 6, Y(v) + 4, v, { t: 11, a: 'end' });
      eff.forEach((n, i) => { if (n) c += `<rect x="${f1(X(S.min + i * S.cl) + .5)}" y="${f1(Y(n))}" width="${f1(X(S.min + S.cl) - X(S.min) - 1)}" height="${f1(base - Y(n))}" fill="${COUL.bande}" stroke="${COUL.x}" stroke-width="1.2"/>`; });
      c += fl(g, base, W - 4, base, ENCRE, { ep: 1.5 });
      const nx = Math.round((S.max - S.min) / S.dx), lx = (W - g - d) / nx, saut = Math.ceil(44 / lx);
      for (let v = Math.ceil(S.min / S.dx - 1e-9), i = 0; v * S.dx <= S.max + 1e-9; v++, i++) { const x = X(v * S.dx); c += `<line x1="${f1(x)}" y1="${f1(base)}" x2="${f1(x)}" y2="${f1(base + 6)}" stroke="${ENCRE}" stroke-width="1.3"/>`; if (i % saut === 0) c += txt(x, base + 19, fmt(v * S.dx, S.dec > 1 ? 1 : 0), { t: 12, a: 'middle' }); }
      c += txt(4, 13, 'Nombre de mesures', { t: 12, g: 700 }) + txt(W - 4, base + 34, svgTxt(`${S.gr} (${S.unite})`, 12), { t: 12, g: 700, a: 'end' });
      // valeur de référence
      c += `<line x1="${f1(X(S.ref))}" y1="20" x2="${f1(X(S.ref))}" y2="${f1(barre ? H - 6 : base)}" stroke="${COUL.ref}" stroke-width="2.4" stroke-dasharray="6 4"/>` + halo(X(S.ref) + 6, 26, svgTxt(`${S.gr}<sub>ref</sub>`, 13), { t: 13, g: 800, c: COUL.ref });
      // dernière mesure : seulement quand on mesure une par une (sinon on la prendrait pour la moyenne)
      if (e.dernier != null && e.n < 5) c += `<circle cx="${f1(X(e.dernier))}" cy="${f1(base)}" r="4.5" fill="${COUL.x}"/>`;
      if (barre) {
        const y = H - 28, a = X(e.st.moy - 2 * e.st.u), b = X(e.st.moy + 2 * e.st.u), m = X(e.st.moy), xr = X(S.ref), lt = 106,
          // l'étiquette se place du côté où elle ne croise pas la ligne de référence
          droite = W - b > lt + 8 && !(xr > b && xr < b + lt), libre = a > lt + 8 && !(xr < a && xr > a - lt), gauche = droite ? false : libre || m > W * .5;
        c += `<rect x="${f1(a)}" y="${f1(y - 9)}" width="${f1(b - a)}" height="18" fill="${COUL.bande}" fill-opacity=".7"/><path d="M${f1(a)},${f1(y - 9)} v18 M${f1(b)},${f1(y - 9)} v18 M${f1(a)},${f1(y)} H${f1(b)}" stroke="${COUL.x}" stroke-width="2.2" fill="none"/><circle cx="${f1(m)}" cy="${f1(y)}" r="${b - a < 14 ? 3 : 4.5}" fill="${COUL.x}"/>`
          + halo(gauche ? a - 8 : b + 8, y + 4, svgTxt(`moyenne et 2 u(${S.moy})`, 12), { t: 12, g: 800, c: COUL.xTexte, a: gauche ? 'end' : 'start' });
      }
      C.fig.innerHTML = `<svg viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="Histogramme de ${e.n} mesures">${c}</svg>`;
      const u = S.unite, D = S.dec + 1;
      $('res').innerHTML = !e.n ? 'Aucune mesure pour l\'instant.' : `<span>n = <b>${e.n}</b></span>${e.n < 5 ? `<span>dernière mesure : <b>${fmt(e.dernier, S.dec)} ${u}</b></span>` : ''}${barre ? `<span>moyenne ${S.moy} = <b>${fmt(e.st.moy, D)} ${u}</b></span><span>écart-type = <b>${cs(e.st.s, 2)} ${u}</b></span><span>u(${S.moy}) = <b>${cs(e.st.u, 2)} ${u}</b></span>` : ''}`;
      $('leg').textContent = barre ? `Barre sous l'axe : si on refaisait toute la série, environ ${P95} des moyennes se trouveraient dans un intervalle de cette largeur.` : 'La barre apparaît à partir de 5 mesures.';
    }
    zone.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => mesurer(+b.dataset.n); });
    zone.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { e.S = SITU.find(s => s.id === b.dataset.g); e.p = 0; e.biais = false; vider(); reglages(); }; });
    $('vider').onclick = vider;
    $('biais').onchange = () => { e.biais = $('biais').checked; vider(); };
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C.fig); else addEventListener('resize', dessin);
    e.pret = true;
    const premier = DEFIS.findIndex((d, i) => !faits.includes(i));
    defi(premier < 0 ? 0 : premier);
  }
  INC.simRepeter = simRepeter;
})();
