/* ============================================================
   Simulateur « Q_r et K » (module 1), sur un écran.
   On choisit une réaction (acide éthanoïque et eau, ions argent et fer(II), nickel et ions plomb,
   ions cuivre et zinc) et les concentrations initiales des espèces dissoutes (échelle 1-2-5 de
   10⁻⁷ à 1 mol·L⁻¹, ou 0) ; V = 100 mL, solides en excès, eau solvant.
   Jauge logarithmique : Q_r (fuchsia) et K (ocre) ; « Laisser évoluer » amène Q_r jusqu'à K
   (sens direct ou indirect) ; « Repartir de cet état » prend l'état atteint comme état initial.
   Tableau d'avancement en direct (quantités de matière en mol) et taux d'avancement final τ.
   Résolution de Q_r(x) = cible : dichotomie sur le logarithme de la distance à la borne
   (x = x_max − d ou x = x_min + d) pour garder la précision quand K est très grand ou très petit
   (Cu²⁺ restant ≈ 10⁻³⁸ mol·L⁻¹ avec K = 2 × 10³⁷).
   Défis (dans n'importe quel ordre) : sens direct ; sens indirect ; partir de l'équilibre ;
   K indépendant de l'état initial ; τ > 0,5 avec l'acide dilué ; τ ≈ 1 avec Cu²⁺/Zn.
   Mouvement réduit : passage direct à l'équilibre.
   EP.simQr(zone)   construit la page (cadre EP.cadre, défis EP.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const EP = window.EP;
  const NB = '\u00a0';
  const { fmt, sci, fr, COUL, f1, ENCRE, ENCRE2, ENCRE3, POLICE, svgTxt, fl, MOLL, QR, QRI, REACTIONS, equation, qr, dansQr, kf, tableau } = EP;
  const V = 0.100;                                   // volume de la solution (L)
  const LISTE = ['acide', 'agfe', 'nipb', 'cuzn'];
  const NOMS = { acide: 'CH<sub>3</sub>COOH / eau', agfe: 'Ag<sup>+</sup> / Fe<sup>2+</sup>', nipb: 'Ni / Pb<sup>2+</sup>', cuzn: 'Cu<sup>2+</sup> / Zn' };
  // concentrations proposées : 0 puis 1, 2, 5 × 10ⁿ de 10⁻⁷ à 1 mol·L⁻¹
  const VALS = [0];
  for (let e = -7; e < 0; e++) [1, 2, 5].forEach(m => VALS.push(+(m * Math.pow(10, e)).toPrecision(2)));
  VALS.push(1);
  const indice = v => { let k = 0; VALS.forEach((x, i) => { if (Math.abs(Math.log((x || 1e-99) / (v || 1e-99))) < Math.abs(Math.log((VALS[k] || 1e-99) / (v || 1e-99)))) k = i; }); return k; };
  // concentrations initiales par défaut (mol·L⁻¹)
  const DEFAUT = {
    acide: { AH: 1e-2, 'A-': 0, 'H3O+': 1e-7 },
    agfe: { 'Ag+': 0.1, 'Fe2+': 0.1, 'Fe3+': 0 },
    nipb: { 'Pb2+': 0.1, 'Ni2+': 0 },
    cuzn: { 'Cu2+': 0.1, 'Zn2+': 0.1 },
  };
  const concTxt = v => (v === 0 ? '0' : v >= 0.1 ? fmt(v) : sci(v, 1)) + NB + MOLL;
  const tg = (x, y, s, o) => { o = o || {}; const t = o.t || 12;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${svgTxt(s, t)}</text>`; };
  const p10 = n => `10<sup>${String(n).replace('-', '−')}</sup>`;

  /* ---------- Modèle : avancement volumique x (mol·L⁻¹) ---------- */
  // espèces dissoutes (celles de Q_r) d'une réaction
  const solutes = r => ({ R: r.r.filter(dansQr), P: r.p.filter(dansQr) });
  // ln Q_r pour des concentrations c (ln 0 = −∞ ; 0/0 → NaN)
  function lnQ(r, c) {
    const S = solutes(r);
    let h = 0, b = 0;
    S.P.forEach(x => { h += x.k * Math.log(c[x.id]); });
    S.R.forEach(x => { b += x.k * Math.log(c[x.id]); });
    return h - b;
  }
  // bornes de x : x_max (réactif dissous limitant), x_min (produit dissous limitant, sens indirect)
  function bornes(r, c0) {
    const S = solutes(r);
    let hi = Infinity, iHi = null, lo = -Infinity, iLo = null;
    S.R.forEach(x => { const v = c0[x.id] / x.k; if (v < hi) { hi = v; iHi = x.id; } });
    S.P.forEach(x => { const v = -c0[x.id] / x.k; if (v > lo) { lo = v; iLo = x.id; } });
    return { hi, iHi, lo, iLo };
  }
  // concentrations pour x = x_max − d (cote 'hi') ou x = x_min + d (cote 'lo') : la borne est atteinte
  // exactement par l'espèce limitante, sans perte de précision quand d est minuscule
  function conc(r, c0, B, cote, d) {
    const S = solutes(r), c = {};
    if (cote === 'hi') {
      S.R.forEach(x => { c[x.id] = x.id === B.iHi ? x.k * d : Math.max(0, c0[x.id] - x.k * B.hi) + x.k * d; });
      S.P.forEach(x => { c[x.id] = c0[x.id] + x.k * (B.hi - d); });
    } else {
      S.P.forEach(x => { c[x.id] = x.id === B.iLo ? x.k * d : Math.max(0, c0[x.id] + x.k * B.lo) + x.k * d; });
      S.R.forEach(x => { c[x.id] = c0[x.id] - x.k * (B.lo + d); });
    }
    return c;
  }
  /* État où ln Q_r vaut lnT : { x, c, tau } ; null si rien ne peut réagir (Q_r = 0/0).
     Q_r augmente avec x : la racine est du côté de x_max si Q_r(milieu) < cible, sinon du côté de x_min. */
  function resoudre(r, c0, lnT) {
    const B = bornes(r, c0);
    if (!(B.hi > B.lo)) return null;
    const m = (B.lo + B.hi) / 2, cm = {};
    const S = solutes(r);
    S.R.forEach(x => { cm[x.id] = c0[x.id] - x.k * m; });
    S.P.forEach(x => { cm[x.id] = c0[x.id] + x.k * m; });
    const cote = lnQ(r, cm) < lnT ? 'hi' : 'lo', L = (B.hi - B.lo) / 2;
    // g(d) = ln Q_r − lnT : décroît avec d côté 'hi', croît avec d côté 'lo'
    let a = -720, b = Math.log(L);
    for (let k = 0; k < 120; k++) {
      const u = (a + b) / 2, g = lnQ(r, conc(r, c0, B, cote, Math.exp(u))) - lnT;
      if ((cote === 'hi') === (g < 0)) b = u; else a = u;
    }
    const d = Math.exp((a + b) / 2), c = conc(r, c0, B, cote, d);
    const x = cote === 'hi' ? B.hi - d : B.lo + d;
    // τ : avancement atteint rapporté à l'avancement possible dans le sens de l'évolution
    let tau = 0;
    if (x > 0 && isFinite(B.hi)) tau = cote === 'hi' ? 1 - d / B.hi : x / B.hi;
    if (x < 0 && isFinite(B.lo)) tau = cote === 'lo' ? 1 - d / -B.lo : x / B.lo;
    return { x, c, tau };
  }

  function simQr(zone) {
    const bilan = `<div class="ep-bilan">
      <div class="cle"><p>${QR} = produits / réactifs (espèces dissoutes, concentrations élevées à la puissance du nombre stœchiométrique). Il varie au cours de l'évolution.</p></div>
      <div class="cle"><p>${QRI} < K : sens direct, ${QR} augmente jusqu'à K. ${QRI} > K : sens indirect, ${QR} diminue jusqu'à K. ${QRI} = K : rien ne change.</p></div>
      <div class="cle"><p>À l'équilibre, ${QR} = K quel que soit l'état initial. K très grand : transformation quasi totale (τ ≈ 1) ; une solution d'acide plus diluée a un τ plus grand.</p></div></div>`;
    const C_ = EP.cadre(zone, {
      badge: 'MODULE 1 · SIMULATEUR', titre: 'Quotient de réaction et constante d\'équilibre',
      bande: '<div class="ep-bande" data-a="valeurs" aria-live="polite"></div>',
      bas: `<div data-a="tab"></div>
        <div class="ep-anim-ctrl"><button type="button" class="btn-primary" data-a="evoluer">▶ Laisser évoluer</button><button type="button" class="btn-secondary" data-a="initial">↺ État initial</button><button type="button" class="btn-secondary" data-a="repartir">Repartir de cet état</button></div>`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<span class="ep-lab">Réaction</span><div class="ep-seg" data-a="reac" role="group" aria-label="Réaction">${LISTE.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 'acide'}">${NOMS[k]}</button>`).join('')}</div>
          <p class="ep-p" data-a="eq"></p><div class="ep-reglages" data-a="curseurs"></div>
          <p class="ep-p ep-petit">V = 100 mL ; les solides sont en excès ; l'eau est le solvant.</p>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$;
    // état : réaction, concentrations initiales, état courant (concentrations, x), phase
    const st = { r: 'acide', c0: Object.assign({}, DEFAUT.acide), c: null, x: 0, tau: 0, phase: 'initial', sensEvol: null, anim: null, depart: {} };
    const R = () => REACTIONS[st.r];
    const lnK = () => Math.log(R().K);

    /* ---------- curseurs des concentrations initiales ---------- */
    function curseurs() {
      const S = solutes(R());
      $('eq').innerHTML = `${equation(R())}<br>${QR} = ${qr(R())} ; K = ${R().Ktxt}`;
      $('curseurs').innerHTML = S.R.concat(S.P).map(x => EP.reglage({ id: x.id, nom: `[${x.f}]<sub>i</sub>`, min: 0, max: VALS.length - 1, pas: 1, val: indice(st.c0[x.id]), aria: `Concentration initiale de ${x.f.replace(/<[^>]+>/g, '')}` })).join('');
      S.R.concat(S.P).forEach(x => {
        const inp = $('curseurs').querySelector(`[data-r="${x.id}"]`), aff = $('curseurs').querySelector(`[data-v="${x.id}"]`);
        aff.innerHTML = concTxt(st.c0[x.id]);
        inp.addEventListener('input', () => {
          st.c0[x.id] = VALS[+inp.value]; aff.innerHTML = concTxt(st.c0[x.id]);
          initial();
        });
      });
    }
    $('reac').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        st.r = b.dataset.k; st.c0 = Object.assign({}, DEFAUT[st.r]);
        $('reac').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        curseurs(); initial();
      };
    });

    /* ---------- évolution ---------- */
    function arreter() { if (st.anim) cancelAnimationFrame(st.anim); st.anim = null; }
    function initial() { arreter(); st.c = Object.assign({}, st.c0); st.x = 0; st.tau = 0; st.phase = 'initial'; st.sensEvol = null; C_.message(''); maj(); }
    const eq = () => resoudre(R(), st.c0, lnK());
    // fin de l'évolution : état d'équilibre exact
    function finir() {
      const e = eq();
      st.anim = null;
      if (e) { st.c = e.c; st.x = e.x; st.tau = e.tau; }
      st.phase = 'equilibre';
      // défi 4 : états initiaux différents qui mènent à l'équilibre, pour chaque réaction
      const cle = JSON.stringify(st.c0);
      (st.depart[st.r] = st.depart[st.r] || new Set()).add(cle);
      maj();
    }
    $('evoluer').onclick = () => {
      if (st.phase !== 'initial') { C_.message('Reviens à l\'état initial (↺) ou repars de cet état.'); return; }
      const lq = lnQ(R(), st.c0);
      if (isNaN(lq)) { C_.message(`Ni réactif ni produit dissous ne peut réagir : ${QR} n'est pas défini. Ajoute des espèces.`, 'refus'); return; }
      const s = Math.abs(lq - lnK()) < 0.02 ? 'equilibre' : lq < lnK() ? 'direct' : 'indirect';
      st.sensEvol = s;
      if (s === 'equilibre') { st.phase = 'equilibre'; st.depart.repos = true; C_.message(`${QRI} = K : le système est déjà à l'équilibre, il n'évolue pas.`, 'ok'); maj(); return; }
      C_.message(s === 'direct' ? `${QRI} < K : évolution dans le sens direct, ${QR} augmente jusqu'à K.` : `${QRI} > K : évolution dans le sens indirect, ${QR} diminue jusqu'à K.`);
      if (EP.reduit()) { finir(); return; }
      // Q_r passe de Q_r,i à K en 2,5 s (en échelle logarithmique) ; un Q_r,i nul ou infini part du bord de la jauge
      const G = gamme(), l10 = Math.LN10;
      const l0 = Math.min(G.hi * l10, Math.max(G.lo * l10, lq));
      st.phase = 'evolution';
      let t0 = null;
      const pas = ts => {
        if (t0 == null) t0 = ts;
        const u = Math.min(1, (ts - t0) / 2500), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        if (u >= 1) { finir(); return; }
        const z = resoudre(R(), st.c0, l0 + (lnK() - l0) * e);
        if (z) { st.c = z.c; st.x = z.x; st.tau = z.tau; }
        maj();
        st.anim = requestAnimationFrame(pas);
      };
      st.anim = requestAnimationFrame(pas);
    };
    $('initial').onclick = initial;
    $('repartir').onclick = () => {
      if (st.phase === 'initial') { C_.message('Laisse d\'abord évoluer le système.'); return; }
      arreter();
      // l'état atteint devient l'état initial (les curseurs n'ont pas forcément cette valeur exacte)
      st.c0 = Object.assign({}, st.c);
      st.c = Object.assign({}, st.c0); st.x = 0; st.tau = 0; st.phase = 'initial'; st.sensEvol = null; st.repris = true;
      const S = solutes(R());
      S.R.concat(S.P).forEach(x => {
        $('curseurs').querySelector(`[data-r="${x.id}"]`).value = indice(st.c0[x.id]);
        $('curseurs').querySelector(`[data-v="${x.id}"]`).innerHTML = st.c0[x.id] === 0 ? '0' : sci(st.c0[x.id], 2) + NB + MOLL;
      });
      C_.message(`Nouvel état initial : l'état atteint. Que donne « Laisser évoluer » ?`);
      maj();
    };

    /* ---------- jauge logarithmique de Q_r ---------- */
    // gamme des puissances de 10 affichées : autour de K et de Q_r,i usuels
    function gamme() {
      const lk = Math.log10(R().K);
      return { lo: Math.min(-8, Math.floor(lk) - 4), hi: Math.max(8, Math.ceil(lk) + 4) };
    }
    function dessin() {
      const fig = C_.fig, W = Math.max(280, fig.clientWidth), H = Math.max(130, fig.clientHeight);
      const G = gamme(), mx = 26, X = l => mx + (l - G.lo) / (G.hi - G.lo) * (W - 2 * mx), y = Math.min(H - 34, Math.max(78, H * .58));
      let s = '';
      // axe et graduations (une étiquette tous les p décades)
      const n = G.hi - G.lo, p = [1, 2, 5, 10].find(q => n / q <= (W < 500 ? 6 : 11)) || 10;
      s += fl(mx - 8, y, W - mx + 14, y, ENCRE, { ep: 1.6, lt: 9 });
      for (let l = Math.ceil(G.lo / p) * p; l <= G.hi; l += p) s += `<line x1="${f1(X(l))}" y1="${y - 5}" x2="${f1(X(l))}" y2="${y + 5}" stroke="${ENCRE}" stroke-width="1.2"/>` + tg(X(l), y + 22, p10(l), { a: 'middle', t: 12, g: 600 });
      s += tg(W - 6, y - 10, QR, { a: 'end', t: 13, c: ENCRE });
      // K
      const xK = X(Math.log10(R().K));
      s += `<line x1="${f1(xK)}" y1="${y - 30}" x2="${f1(xK)}" y2="${y + 8}" stroke="${COUL.K}" stroke-width="3"/>` + tg(xK, y - 36, `K = ${R().Ktxt}`, { a: 'middle', t: 13, c: COUL.K, g: 800 });
      // Q_r (bornée au bord de la jauge)
      const lq = lnQ(R(), st.c) / Math.LN10;
      if (!isNaN(lq)) {
        const lc = Math.min(G.hi, Math.max(G.lo, lq)), xQ = X(lc), hors = lq < G.lo ? '≪ ' : lq > G.hi ? '≫ ' : '';
        const lab = st.phase === 'initial' ? QRI : st.phase === 'equilibre' ? 'Q<sub>r,éq</sub>' : QR;
        // sens d'évolution prévu : flèche de Q_r vers K
        if (st.phase !== 'equilibre' && Math.abs(xQ - xK) > 24) {
          const dir = xQ < xK ? 1 : -1;
          s += fl(xQ + dir * 12, y - 58, xK - dir * 8, y - 58, COUL.Q, { ep: 2.4, lt: 10 });
          s += tg((xQ + xK) / 2, y - 66, dir > 0 ? 'sens direct' : 'sens indirect', { a: 'middle', t: 12, c: COUL.Q });
        }
        s += `<circle cx="${f1(xQ)}" cy="${y}" r="8" fill="${COUL.Q}" stroke="#fff" stroke-width="2"/>`;
        s += tg(Math.min(W - 40, Math.max(40, xQ)), y + 42, `${lab} ${hors}`, { a: 'middle', t: 13, c: COUL.Q, g: 800 });
      }
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="ep-sim-svg" role="img" aria-label="Jauge logarithmique des valeurs de ${QR.replace(/<[^>]+>/g, '')} : K = ${R().Ktxt.replace(/<sup>/g, '^').replace(/<[^>]+>/g, '')} ; ${isNaN(lq) ? 'Q_r non défini' : lq === -Infinity ? 'Q_r = 0' : lq === Infinity ? 'Q_r infini' : 'Q_r = 10^' + fmt(lq, 1)}">${s}</svg>`;
    }

    /* ---------- bande des valeurs et tableau d'avancement ---------- */
    const valQ = c => { const l = lnQ(R(), c); return isNaN(l) ? 'non défini' : l === -Infinity ? '0' : l === Infinity ? 'infini' : sci(Math.exp(l), 2); };
    // quantité de matière affichée
    // sur téléphone, « 3,9 » et « × 10⁻⁵ » peuvent passer sur deux lignes dans leur case
    const nTxt = v => (v === 0 ? '0' : `<span class="ep-nobr">${sci(v, 2).replace(/\s(?=×)/, '</span> <span class="ep-nobr">')}</span>`);
    function tab() {
      const r = R();
      const cel = (x, c) => (x.etat === 's' ? 'excès' : x.etat === 'l' ? '<span class="av-long">solvant</span><span class="av-court">solv.</span>' : nTxt(c[x.id] * V));
      const lignes = [{ etat: 'initial', x: '0', cases: r.r.concat(r.p).map(x => cel(x, st.c0)) }];
      if (st.phase !== 'initial') lignes.push({ etat: st.phase === 'equilibre' ? '<span class="av-long">équilibre</span><span class="av-court">équil.</span>' : 'en cours', x: nTxt(st.x * V), cases: r.r.concat(r.p).map(x => cel(x, st.c)) });
      $('tab').innerHTML = tableau({ r: r.r.map(x => kf(x.k, x.f)), p: r.p.map(x => kf(x.k, x.f)), fleche: '⇄', lignes });
    }
    function maj() {
      const etats = { initial: 'état initial', evolution: 'évolution…', equilibre: 'équilibre' };
      const lab = st.phase === 'initial' ? QRI : st.phase === 'equilibre' ? 'Q<sub>r,éq</sub>' : QR;
      $('valeurs').innerHTML = `<span class="ep-etat">${etats[st.phase]}</span><span>${lab} = <b style="color:${COUL.Q}">${valQ(st.c)}</b></span><span>K = <b style="color:${COUL.K}">${R().Ktxt}</b></span>` +
        (st.phase === 'equilibre' && st.sensEvol && st.sensEvol !== 'equilibre' ? `<span>τ = <b>${st.tau > .9995 ? '1,000' : st.tau < .01 ? sci(st.tau, 2) : fmt(st.tau, 3)}</b></span>` : '');
      tab();
      dessin();
      D.verifier(etatDefis());
    }
    const etatDefis = () => ({ r: st.r, phase: st.phase, sens: st.sensEvol, tau: st.tau, c0: st.c0, nDep: st.depart[st.r] ? st.depart[st.r].size : 0, repos: !!st.depart.repos && st.repris });

    /* ---------- défis ---------- */
    const choisir = k => { const b = $('reac').querySelector(`[data-k="${k}"]`); if (st.r !== k) b.click(); C_.onglet('reg'); };
    const DEFIS = [
      { t: `Prépare un état initial qui évolue dans le <b>sens direct</b> (${QRI} < K), puis laisse-le évoluer jusqu'à l'équilibre.`, ok: e => e.phase === 'equilibre' && e.sens === 'direct',
        preparer: () => { choisir('agfe'); C_.message('Avec Fe<sup>3+</sup> absent, Q<sub>r,i</sub> = 0 : ▶ Laisser évoluer.'); } },
      { t: `Prépare un état initial qui évolue dans le <b>sens indirect</b> (${QRI} > K) et laisse-le évoluer.`, ok: e => e.phase === 'equilibre' && e.sens === 'indirect',
        preparer: () => { choisir('nipb'); C_.message('Mets beaucoup de Ni<sup>2+</sup> et très peu de Pb<sup>2+</sup>, pour que Q<sub>r,i</sub> dépasse K.'); } },
      { t: 'Après une évolution, <b>repars de l\'état d\'équilibre</b> (« Repartir de cet état ») et laisse évoluer : que se passe-t-il ?', ok: e => e.repos,
        preparer: () => { C_.message('▶ Laisser évoluer, puis « Repartir de cet état », puis ▶ Laisser évoluer.'); } },
      { t: 'Avec la même réaction, atteins l\'équilibre à partir de <b>deux états initiaux différents</b> : la valeur finale de Q<sub>r</sub> change-t-elle ?', ok: e => e.nDep >= 2,
        preparer: () => { C_.onglet('reg'); C_.message('Laisse évoluer, reviens à l\'état initial (↺), change une concentration, puis laisse évoluer à nouveau.'); } },
      { t: 'Acide éthanoïque seul dans l\'eau : obtiens un <b>taux d\'avancement final τ > 0,5</b>.', ok: e => e.r === 'acide' && e.phase === 'equilibre' && e.sens === 'direct' && e.tau > .5,
        preparer: () => { choisir('acide'); C_.message('Dilue l\'acide : [CH<sub>3</sub>COOH]<sub>i</sub> très petite, sans ions éthanoate au départ.'); } },
      { t: 'Ions cuivre et zinc (K = 2 × 10<sup>37</sup>) : vérifie que la transformation dans le sens direct est <b>quasi totale</b> (τ ≈ 1).', ok: e => e.r === 'cuzn' && e.phase === 'equilibre' && e.sens === 'direct' && e.tau > .999,
        preparer: () => { choisir('cuzn'); C_.message('▶ Laisser évoluer, puis regarde τ et la quantité de Cu<sup>2+</sup> restante dans le tableau.'); } },
    ];
    const D = EP.defis($('zoneDefis'), DEFIS, {
      bilan: 'Tous les défis sont réussis : le système évolue toujours de sorte que Q<sub>r</sub> atteigne K, qui ne dépend pas de l\'état initial.',
    });
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
    curseurs();
    initial();
  }

  EP.simQr = simQr;
})();
