/* ============================================================
   Simulateur « lunette afocale » (module 3), sur un écran.
   Réglages : distance focale f′₁ de l'objectif (400 à 1 000 mm), oculaire (10, 20, 25, 35
   ou 40 mm), position de l'oculaire (écart Δ au réglage afocal, de −20 à +20 mm),
   inclinaison α du faisceau (0,5 à 2,0 × 10⁻³ rad), position de l'œil. Objectif de
   diamètre D = 70 mm.
   Figure SCHÉMATIQUE (pas à l'échelle : longueurs et angles dilatés, mais dans le même
   ordre) : trois rayons du faisceau issu du point B de l'astre, image intermédiaire A₁B₁
   dans le plan focal image de l'objectif, rayons émergents (parallèles seulement si la
   lunette est afocale), angles α et α′, cercle oculaire (image de l'objectif par l'oculaire),
   œil à glisser. Tracé des rayons : lentilles minces, en optique paraxiale
   (pente après une lentille : u′ = u − y / f′).
   Valeurs affichées : celles de la vraie lunette (mm, rad) : A₁B₁ = f′₁ × tan α,
   α′ (lunette afocale), G = α′ / α, f′₁ / f′₂, cercle oculaire : O₂C′ = e f′₂ / (e − f′₂),
   D′ = D f′₂ / (e − f′₂), avec e = O₁O₂.
   Option « G à trouver » : G et f′₁ / f′₂ sont cachés, l'élève calcule G = α′ / α.
   Défis (dans n'importe quel ordre) : lunette afocale ; G = 20 avec la 70/700 (oculaire 35 mm) ;
   œil sur le cercle oculaire ; image renversée ; G calculé en mode « à trouver ».
   LA.simLunette(zone)   construit la page (cadre LA.cadre, défis LA.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA;
  const NB = '\u00a0';
  const { fmt, cs, sci, fr, COUL, f1, ENCRE, ENCRE2, ENCRE3, POLICE, svgTxt, fl, lire, proche } = LA;
  const D = 70;                                       // diamètre de l'objectif (mm)
  const OCULAIRES = [10, 20, 25, 35, 40];

  /* ---------- correspondance vraie lunette → figure schématique (unités u) ---------- */
  const vf1 = F1 => 4 + (F1 - 400) / 600 * 4;          // 400 à 1 000 mm → 4 à 8 u
  const vf2 = F2 => 0.8 + (F2 - 10) / 30 * 1.4;        // 10 à 40 mm → 0,8 à 2,2 u
  const vDelta = d => d / 20;                          // ±20 mm → ±1 u
  const vPente = a => 60 * a;                          // tan α dessiné
  const RD = 1.6;                                      // demi-diamètre dessiné de l'objectif (u)

  // texte SVG (contour blanc pour rester lisible sur les rayons)
  const tg = (x, y, s, o) => { o = o || {}; const t = o.t || 13;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${svgTxt(s, t)}</text>`; };

  function simLunette(zone) {
    const etat = { F1: 700, F2: 25, delta: 12, a: 1.0e-3, oeil: 3.2, gTrouver: false, renv: false, gTrouve: false };
    const bilan = `<div class="cle"><p><b>Lunette afocale</b> : F′<sub>1</sub> = F<sub>2</sub>, O<sub>1</sub>O<sub>2</sub> = f′<sub>1</sub> + f′<sub>2</sub> ; les rayons issus d'un point de l'astre sortent parallèles (image à l'infini).</p></div>
      <div class="cle"><p><b>Image intermédiaire</b> A<sub>1</sub>B<sub>1</sub> dans le plan focal image de l'objectif : A<sub>1</sub>B<sub>1</sub> = f′<sub>1</sub> × tan α.</p></div>
      <div class="cle"><p><b>Grossissement</b> : G = α′ / α = f′<sub>1</sub> / f′<sub>2</sub> ; l'image est renversée.</p></div>
      <div class="cle"><p><b>Cercle oculaire</b> : image de l'objectif par l'oculaire, diamètre D′ = D / G ; on y place l'œil.</p></div>`;
    const C = LA.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Lunette afocale', cls: 'la-simlu',
      bande: 'Figure <b>pas à l\'échelle</b> (longueurs et angles dilatés) ; les valeurs sont celles de la vraie lunette, objectif de diamètre D = 70 mm. Glisse l\'œil sur l\'axe.',
      bas: '<div class="la-valeurs" data-a="valeurs"></div>',
      onglets: [{ id: 'reg', nom: 'Réglages', sections: ['reg'] }, { id: 'defis', nom: 'À essayer', sections: ['defis'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'reg', html: `${LA.reglage({ id: 'F1', nom: 'Objectif : f′<sub>1</sub>', min: 400, max: 1000, pas: 50, val: etat.F1, aria: 'Distance focale de l\'objectif' })}
          <div><span class="la-lab">Oculaire : f′<sub>2</sub></span><div class="la-seg" data-a="ocu">${OCULAIRES.map(v => `<button type="button" data-f2="${v}" aria-pressed="false">${v} mm</button>`).join('')}</div></div>
          ${LA.reglage({ id: 'delta', nom: 'Position de l\'oculaire', min: -20, max: 20, pas: 1, val: etat.delta, aria: 'Écart de la position de l\'oculaire au réglage afocal' })}
          ${LA.reglage({ id: 'a', nom: 'Inclinaison du faisceau : α', min: 0.5, max: 2, pas: 0.1, val: etat.a * 1000, aria: 'Angle α en milliradians' })}
          <div class="la-ligne"><span class="la-lab">Œil</span><span class="la-pm"><button type="button" class="btn-secondary" data-a="oeilM" aria-label="Rapprocher l'œil de l'oculaire">◀</button><button type="button" class="btn-secondary" data-a="oeilP" aria-label="Éloigner l'œil de l'oculaire">▶</button></span></div>
          <label class="la-cocher"><input type="checkbox" data-a="gt"> G à trouver</label>` },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'bilan', html: `<div class="la-bilan">${bilan}</div>` },
      ],
    });

    /* ---------- modèle ---------- */
    function calculer() {
      const e = etat.F1 + etat.F2 + etat.delta, afocal = etat.delta === 0;
      const ta = Math.tan(etat.a), A1B1 = etat.F1 * ta;
      // pente du rayon central après l'oculaire (vraie lunette) : u′ = u − y / f′₂
      const y2 = -ta * e, up = -ta - y2 / etat.F2;
      const ap = Math.abs(up);                              // petits angles, comme dans le cours : tan α′ ≈ α′ (donc G = f′₁ / f′₂)
      const xc = e * etat.F2 / (e - etat.F2), Dp = D * etat.F2 / (e - etat.F2);
      return { e, afocal, A1B1, ap, G: ap / etat.a, Gth: etat.F1 / etat.F2, xc, Dp };
    }
    // figure : géométrie schématique (u)
    function geometrie() {
      const g = { f1: vf1(etat.F1), f2: vf2(etat.F2) };
      g.e = g.f1 + g.f2 + vDelta(etat.delta);
      g.t = vPente(etat.a);                                   // le faisceau descend : pente −t
      g.B1 = [g.f1, -g.t * g.f1];
      // trois rayons : hauteurs sur l'objectif ; après l'objectif, ils passent par B₁ ; après l'oculaire, u′ = u − y / f₂
      g.rayons = [RD * 0.85, 0, -RD * 0.85].map(y0 => {
        const u1 = (g.B1[1] - y0) / g.f1, y2 = y0 + u1 * g.e, u2 = u1 - y2 / g.f2;
        return { y0, u1, y2, u2 };
      });
      g.xc = g.e * g.f2 / (g.e - g.f2);                        // cercle oculaire (depuis O₂)
      g.rc = RD * g.f2 / (g.e - g.f2);
      g.h2 = Math.max(0.6, Math.max.apply(null, g.rayons.map(r => Math.abs(r.y2))) + 0.25);
      return g;
    }

    /* ---------- dessin ---------- */
    let W = 0, H = 0;
    function dessiner() {
      W = C.fig.clientWidth; H = C.fig.clientHeight;
      if (!W || !H) return;
      const g = geometrie();
      const xmin = -2.2, xmax = g.f1 + g.f2 + 1 + 3.6, ymax = 2.4;
      const sx = (W - 16) / (xmax - xmin), sy = Math.min(sx * 2.2, (H - 16) / (2 * ymax));
      const X = x => 8 + (x - xmin) * sx, Y = y => H / 2 - y * sy;
      const col = COUL.rayon, colO = COUL.rayonF;
      let s = `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#fff"/>`;
      s += `<line x1="${X(xmin)}" y1="${Y(0)}" x2="${X(xmax)}" y2="${Y(0)}" stroke="${ENCRE3}" stroke-width="1.2"/>`;
      // faisceaux (fonds)
      const xd = xmin, yd = r => r.y0 + g.t * (0 - xd);
      const R = g.rayons;
      s += `<polygon points="${X(xd)},${Y(yd(R[0]))} ${X(0)},${Y(R[0].y0)} ${X(0)},${Y(R[2].y0)} ${X(xd)},${Y(yd(R[2]))}" fill="${COUL.faisceau}" opacity=".8"/>`;
      // plan focal image de l'objectif
      s += `<line x1="${X(g.f1)}" y1="${Y(ymax - 0.1)}" x2="${X(g.f1)}" y2="${Y(-ymax + 0.1)}" stroke="${ENCRE3}" stroke-width="1.2" stroke-dasharray="5 5"/>`;
      // rayons
      const xfin = xmax;
      R.forEach((r, k) => {
        const c = k === 1 ? colO : col, ep = k === 1 ? 2.4 : 2;
        const y1 = yd(r), yfin = r.y2 + r.u2 * (xfin - g.e);
        s += `<line x1="${X(xd)}" y1="${Y(y1)}" x2="${X(0)}" y2="${Y(r.y0)}" stroke="${c}" stroke-width="${ep}"/>`;
        s += fl(X(xd + 0.6), Y(y1 - g.t * 0.6), X(xd + 1.2), Y(y1 - g.t * 1.2), c, { ep, lt: 9 });
        s += `<line x1="${X(0)}" y1="${Y(r.y0)}" x2="${X(g.e)}" y2="${Y(r.y2)}" stroke="${c}" stroke-width="${ep}"/>`;
        const xm = g.f1 * 0.45;
        s += fl(X(xm - 0.3), Y(r.y0 + r.u1 * (xm - 0.3)), X(xm), Y(r.y0 + r.u1 * xm), c, { ep, lt: 9 });
        s += `<line x1="${X(g.e)}" y1="${Y(r.y2)}" x2="${X(xfin)}" y2="${Y(yfin)}" stroke="${c}" stroke-width="${ep}"/>`;
        const xa = g.e + 2.6;
        s += fl(X(xa - 0.3), Y(r.y2 + r.u2 * (xa - 0.3 - g.e)), X(xa), Y(r.y2 + r.u2 * (xa - g.e)), c, { ep, lt: 9 });
      });
      // lentilles (doubles flèches : convergentes)
      s += fl(X(0), Y(-RD - 0.25), X(0), Y(RD + 0.25), ENCRE, { ep: 3, double: true, lt: 11 });
      s += fl(X(g.e), Y(-g.h2), X(g.e), Y(g.h2), ENCRE, { ep: 3, double: true, lt: 10 });
      s += tg(X(0) + 6, Y(RD + 0.25) - 4, 'Objectif', { a: 'start', c: ENCRE, g: 800 });
      s += tg(X(g.e) + 6, Y(g.h2) - 4, 'Oculaire', { a: 'start', c: ENCRE, g: 800 });
      s += tg(X(0) + 12, Y(0) - 8, 'O<sub>1</sub>', { c: ENCRE });
      s += tg(X(g.e) + 12, Y(0) - 8, 'O<sub>2</sub>', { c: ENCRE });
      // foyers F′₁, F₂, F′₂
      const foy = (x, nom, dessous) => `<line x1="${X(x)}" y1="${Y(0) - 6}" x2="${X(x)}" y2="${Y(0) + 6}" stroke="${ENCRE}" stroke-width="2"/>` + tg(X(x), Y(0) + (dessous ? 20 : -10), nom, { c: ENCRE, t: 12 });
      const xF2 = g.e - g.f2;
      if (etat.delta === 0) s += foy(g.f1, 'F′<sub>1</sub> = F<sub>2</sub>', false);
      else s += foy(g.f1, 'F′<sub>1</sub>', false) + foy(xF2, 'F<sub>2</sub>', true);
      s += foy(g.e + g.f2, 'F′<sub>2</sub>', true);
      // image intermédiaire A₁B₁
      s += fl(X(g.f1), Y(0), X(g.f1), Y(g.B1[1]), COUL.image, { ep: 2.6, lt: 8 });
      s += `<circle cx="${X(g.B1[0])}" cy="${Y(g.B1[1])}" r="3.5" fill="${COUL.image}"/>`;
      s += tg(X(g.f1) - 12, Y(g.B1[1]) + 12, 'B<sub>1</sub>', { c: COUL.image });
      // angle α (en O₁, entre l'axe et le rayon central) et α′ (au centre du cercle oculaire)
      const arc = (cx, cy, r, a, coul, nom) => {
        const x2 = cx + r * Math.cos(a), y2 = cy - r * Math.sin(a);
        return `<path d="M${f1(cx + r)},${f1(cy)} A${r},${r} 0 0 ${a > 0 ? 0 : 1} ${f1(x2)},${f1(y2)}" fill="none" stroke="${coul}" stroke-width="2.2"/>` +
          tg(cx + (r + 12) * Math.cos(a / 2), cy - (r + 12) * Math.sin(a / 2) + 4, nom, { c: coul, t: 15, g: 800 });
      };
      const aVis = Math.atan2(-g.t * sy, sx);
      s += arc(X(0), Y(0), Math.min(90, X(g.f1) - X(0) - 20), aVis, COUL.alpha, 'α');
      if (etat.delta === 0) {
        const r1 = R[1], aP = Math.atan2(r1.u2 * sy, sx);
        s += arc(X(g.e + g.xc), Y(0), 40, aP, COUL.alphaP, 'α′');
        // cercle oculaire
        s += `<line x1="${X(g.e + g.xc)}" y1="${Y(g.rc)}" x2="${X(g.e + g.xc)}" y2="${Y(-g.rc)}" stroke="${COUL.image}" stroke-width="6" stroke-linecap="round"/>`;
        s += tg(X(g.e + g.xc), Y(-g.rc) + 34, 'cercle oculaire', { c: COUL.image, t: 12 });
      }
      // œil (pupille sur l'axe, regarde vers la gauche)
      const xo = X(g.e + etat.oeil), yo = Y(0);
      s += `<g class="la-oeil"><path d="M${f1(xo)},${f1(yo)} L${f1(xo + 26)},${f1(yo - 15)} Q${f1(xo + 36)},${f1(yo)} ${f1(xo + 26)},${f1(yo + 15)} Z" fill="#fff" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="${f1(xo + 5)}" cy="${f1(yo)}" rx="3" ry="7" fill="${ENCRE}"/><circle cx="${f1(xo + 14)}" cy="${f1(yo)}" r="22" fill="transparent"/></g>`;
      s += tg(X(xmin) + 4, Y(ymax) + 16, 'B ∞', { a: 'start', c: COUL.rayon, t: 14, g: 800 });
      C.fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="la-sim-svg" role="img" aria-label="Lunette astronomique : faisceau issu d'un point de l'astre, image intermédiaire, rayons qui sortent de l'oculaire, cercle oculaire et œil">${s}</svg>`;
      etat.g = g; etat.X = X;
    }

    /* ---------- valeurs ---------- */
    function valeurs() {
      const m = calculer(), aTxt = `${fmt(etat.a * 1000, 1)} × 10<sup>−3</sup>${NB}rad`;
      let h = `<p>α = ${aTxt} · A<sub>1</sub>B<sub>1</sub> = f′<sub>1</sub> × tan α = <b>${cs(m.A1B1, 2)}${NB}mm</b> · O<sub>1</sub>O<sub>2</sub> = ${m.e}${NB}mm</p>`;
      if (m.afocal) {
        h += `<p>Rayons émergents parallèles : <b>lunette afocale</b>, image à l'infini · α′ = <b>${sci(m.ap, 2)}${NB}rad</b>`;
        h += etat.gTrouver ? ' · G = ?</p>' : ` · G = α′ / α = <b>${cs(m.G, 2)}</b> · f′<sub>1</sub> / f′<sub>2</sub> = ${fmt(+m.Gth.toFixed(1))}</p>`;
        h += `<p>Cercle oculaire : à ${cs(m.xc, 3)}${NB}mm après l'oculaire, D′ = ${cs(m.Dp, 2)}${NB}mm · œil : à ${cs(oeilMm(m), 2)}${NB}mm de l'oculaire</p>`;
      } else {
        h += `<p>Les rayons ne sortent pas parallèles : <b>pas afocale</b> (F′<sub>1</sub> et F<sub>2</sub> séparés de ${Math.abs(etat.delta)}${NB}mm), l'image n'est pas à l'infini.</p>`;
      }
      C.$('valeurs').innerHTML = h;
    }
    // position de l'œil en mm (proportionnelle à la position du cercle oculaire)
    const oeilMm = m => (etat.g ? etat.oeil / etat.g.xc * m.xc : 0);
    const oeilOk = () => etat.g && etat.delta === 0 && Math.abs(etat.oeil - etat.g.xc) < 0.15;

    /* ---------- réglages ---------- */
    const regs = LA.lierReglages(zone, {
      F1: { aff: v => `${v}${NB}mm` },
      delta: { aff: v => (v === 0 ? 'afocale' : `${v > 0 ? '+' : '−'}${Math.abs(v)}${NB}mm`) },
      a: { aff: v => `${fmt(v, 1)} × 10<sup>−3</sup>${NB}rad` },
    }, v => { etat.F1 = v.F1; etat.delta = v.delta; etat.a = v.a / 1000; maj(); });
    regs.lire();
    function majOcu() { zone.querySelectorAll('[data-f2]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.f2 === etat.F2))); }
    zone.querySelectorAll('[data-f2]').forEach(b => { b.onclick = () => { etat.F2 = +b.dataset.f2; majOcu(); maj(); }; });
    majOcu();
    const bougerOeil = d => { etat.oeil = Math.max(0.2, Math.min(3.4, etat.oeil + d)); maj(); };
    LA.repeter(C.$('oeilM'), () => bougerOeil(-0.05));
    LA.repeter(C.$('oeilP'), () => bougerOeil(0.05));
    // œil glissé sur la figure
    LA.glisser(C.fig, p => {
      if (!etat.g) return null;
      const xo = etat.X(etat.g.e + etat.oeil);
      if (Math.abs(p.x - (xo + 14)) > 34 || Math.abs(p.y - H / 2) > 34) return null;
      const dx = p.x - xo;
      return { move(q) { const u = (q.x - dx - etat.X(etat.g.e)) / (etat.X(1) - etat.X(0)); etat.oeil = Math.max(0.2, Math.min(3.4, u)); maj(); } };
    });
    // G à trouver
    C.$('gt').addEventListener('change', e => { etat.gTrouver = e.target.checked; maj(); majDefiG(); });

    /* ---------- défis ---------- */
    let zoneDefi = null, defiCourant = -1;
    const DF = LA.defis(C.$('defis'), [
      { t: 'Règle la position de l\'oculaire pour que les rayons sortent <b>parallèles</b> : la lunette est alors afocale (F′<sub>1</sub> = F<sub>2</sub>).',
        ok: e => e.delta === 0, preparer() { regs.mettre('delta', 14); etat.delta = 14; maj(); C.onglet('reg'); } },
      { t: 'Lunette 70/700 (f′<sub>1</sub> = 700 mm) : obtiens un grossissement <b>G = 20</b>. Choisis l\'oculaire, et la lunette doit être afocale.',
        ok: e => e.F1 === 700 && e.F2 === 35 && e.delta === 0, preparer() { etat.F1 = 700; regs.mettre('F1', 700); etat.F2 = 10; majOcu(); maj(); C.onglet('reg'); } },
      { t: 'Lunette afocale : place l\'œil sur le <b>cercle oculaire</b>, là où passent tous les rayons qui sortent de la lunette.',
        ok: () => oeilOk(), preparer() { regs.mettre('delta', 0); etat.delta = 0; etat.oeil = 3.2; maj(); } },
      { t: 'Le point B de l\'astre est <b>au-dessus</b> de l\'axe (le faisceau descend). À travers la lunette, l\'image est-elle droite ou renversée ? Regarde B<sub>1</sub> et le sens des rayons qui sortent.',
        ok: e => e.renv },
      { t: 'Coche « G à trouver », lunette afocale : calcule G = α′ / α avec les valeurs affichées, puis écris-le.',
        ok: e => e.gTrouve },
    ], {
      bilan: '<b>Tous les défis sont réussis.</b> Lunette afocale : F′<sub>1</sub> = F<sub>2</sub> ; G = α′ / α = f′<sub>1</sub> / f′<sub>2</sub> ; image renversée ; l\'œil se place sur le cercle oculaire.',
      apres(i, z) {
        zoneDefi = z; defiCourant = i;
        if (i === 3 && !etat.renv) {
          z.insertAdjacentHTML('beforeend', '<div class="la-seg" data-a="renv"><button type="button" data-r="d">droite</button><button type="button" data-r="r">renversée</button></div><p class="la-petit" data-a="renvMsg"></p>');
          z.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => {
            if (b.dataset.r === 'r') { etat.renv = true; verifier(); }
            else z.querySelector('[data-a="renvMsg"]').innerHTML = 'Non : B est au-dessus de l\'axe, mais B<sub>1</sub> est en dessous, et les rayons sortent en montant : le haut et le bas sont échangés.';
          }; });
        }
        if (i === 4) majDefiG();
      },
    });
    // champ du défi « G à trouver »
    function majDefiG() {
      if (defiCourant !== 4 || !zoneDefi || etat.gTrouve) return;
      const anc = zoneDefi.querySelector('[data-a="gChamp"]');
      if (anc) anc.remove();
      if (!etat.gTrouver) return;
      const d = LA.el('div', 'la-ligne');
      d.dataset.a = 'gChamp';
      const ch = LA.champ({ petit: true, signe: false, aria: 'Grossissement G' });
      d.innerHTML = '<span class="la-lab">G =</span>';
      d.appendChild(ch.el);
      d.insertAdjacentHTML('beforeend', `${LA.CALC}<button type="button" class="btn-small">Vérifier</button><span class="la-petit" data-a="gMsg"></span>`);
      zoneDefi.appendChild(d);
      d.querySelector('button').onclick = () => {
        const m = calculer(), v = lire(ch.input.value), msg = d.querySelector('[data-a="gMsg"]');
        if (!m.afocal) { msg.textContent = 'Rends d\'abord la lunette afocale : α′ n\'est défini que si les rayons sortent parallèles.'; return; }
        if (isNaN(v)) { msg.textContent = 'Écris un nombre.'; return; }
        if (proche(v, m.G, 0.03)) { etat.gTrouve = true; verifier(); }
        else msg.innerHTML = proche(v, 1 / m.G, 0.05) ? 'C\'est l\'inverse : G = α′ / α > 1.' : 'G = α′ / α : divise α′ par α (même unité, le radian).';
      };
    }

    function verifier() { DF.verifier(etat); }
    function maj() {
      dessiner();
      valeurs();
      verifier();
    }
    if (window.ResizeObserver) new ResizeObserver(() => { if (C.fig.clientWidth !== W || C.fig.clientHeight !== H) dessiner(); }).observe(C.fig);
    else addEventListener('resize', dessiner);
    maj();
  }

  LA.simLunette = simLunette;
})();
