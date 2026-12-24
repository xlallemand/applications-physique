/* ============================================================
   Animation « lois de Kepler » (module 2), sur un écran, trois onglets :
     - Orbites : ellipse, Soleil à un foyer F, second foyer F′, demi-grand axe a ; excentricité e de 0 à 0,97
       (préréglages : Terre, Mars, Mercure, comète de Halley) ; méthode du jardinier (MF + MF′ = 2a) ;
     - Aires : mouvement képlérien (équation de Kepler E − e sin E = 2π t / T), secteurs balayés pendant
       des durées égales (T / 8, T / 12 ou T / 16), aires affichées en % de l'ellipse, vecteur vitesse
       (longueur proportionnelle à v) ; vitesse maximale au périhélie, minimale à l'aphélie ;
     - Périodes : données réelles (les huit planètes du Système solaire, satellites de Jupiter),
       tableau a, T, T² / a³, graphique T² = f(a³) et modélisation par une droite passant par l'origine
       (régression), zoom sur les planètes telluriques, planète fictive (Cérès) et masse de l'astre central à partir du coefficient directeur.
   Mouvement réduit : l'animation démarre à l'arrêt.
   SPL.simKepler(zone)   construit la page (cadre SPL.cadre, défis SPL.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const SPL = window.SPL;
  const NB = ' ';
  const { fmt, cs, sci, fr, V, COUL, fl, txt, f1, POLICE, CALC, positionKepler } = SPL;
  const G = SPL.G, J = 86400;
  // données réelles : demi-grand axe a (m), période T (jours)
  const SYSTEMES = {
    sol: { nom: 'Système solaire', centre: 'Soleil', M: 1.99e30, astres: [['Mercure', 57.91e9, 87.969], ['Vénus', 108.21e9, 224.701], ['Terre', 149.60e9, 365.256], ['Mars', 227.92e9, 686.980],
      ['Jupiter', 778.57e9, 4332.59], ['Saturne', 1426.7e9, 10759.22], ['Uranus', 2872.46e9, 30688.5], ['Neptune', 4495.06e9, 60182]] },
    jup: { nom: 'Satellites de Jupiter', centre: 'Jupiter', M: 1.90e27, astres: [['Io', 421.7e6, 1.769], ['Europe', 671.0e6, 3.551], ['Ganymède', 1070.4e6, 7.155], ['Callisto', 1882.7e6, 16.689]] }
  };
  const PRESETS = [['Terre', 0.017], ['Mars', 0.093], ['Mercure', 0.206], ['Halley', 0.967]];
  const CERES = 4.14e11;                                       // demi-grand axe de Cérès (m), planète « fictive »
  const TELLURIQUES = ['Mercure', 'Vénus', 'Terre', 'Mars'];
  const SUP = n => String(n).replace('-', '−');
  // pas « joli » pour des graduations : 1, 2 ou 5 × 10ⁿ
  function pasJoli(max) {
    const brut = max / 5, p = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / p;
    return (r < 1.5 ? 1 : r < 3.5 ? 2 : 5) * p;
  }

  function simKepler(zone) {
    const bilanHTML = `<div class="sp-bilan">
      <div class="cle"><p><b>1<sup>re</sup> loi de Kepler, loi des orbites</b>${NB}: dans le référentiel héliocentrique, l'orbite de chaque planète est une <b>ellipse</b> dont le Soleil occupe l'un des <b>foyers</b>.</p></div>
      <div class="cle"><p><b>2<sup>e</sup> loi de Kepler, loi des aires</b>${NB}: le segment Soleil-planète balaie des <b>aires égales</b> pendant des <b>durées égales</b>${NB}: la planète va plus vite au périhélie qu'à l'aphélie.</p></div>
      <div class="cle"><p><b>3<sup>e</sup> loi de Kepler, loi des périodes</b>${NB}: <span class="sp-nobr">${fr('T<sup>2</sup>', 'a<sup>3</sup>')}${NB}=${NB}k</span>, la même constante pour tous les astres qui tournent autour du même astre central. Orbite circulaire${NB}: <span class="sp-nobr">k${NB}=${NB}${fr('4π<sup>2</sup>', 'G M')}</span>, à retrouver à partir de <span class="sp-nobr">T${NB}=${NB}2π${NB}${SPL.rac(fr('r<sup>3</sup>', 'G M'))}</span>.</p></div></div>`;
    const C = SPL.cadre(zone, {
      badge: 'MODULE 2 · ANIMATION', titre: 'Lois de Kepler', cls: 'sp-kep',
      bande: '<div class="sp-bande" data-a="bande" aria-live="polite"></div>',
      bas: `<div class="sp-anim-ctrl" data-a="ctrl"><button type="button" class="btn-primary sp-lire" data-a="lire">Pause</button>
        <span class="sp-seg" data-a="vit">${[['0.5', '×' + NB + '0,5'], ['1', '×' + NB + '1'], ['2', '×' + NB + '2']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === '1'}">${n}</button>`).join('')}</span>
        <button type="button" class="btn-secondary" data-a="zero">↺ Recommencer</button></div>`,
      onglets: [
        { id: 'orb', nom: 'Orbites', sections: ['exc', 'orb'] },
        { id: 'aires', nom: 'Aires', sections: ['exc', 'aires'] },
        { id: 'per', nom: 'Périodes', sections: ['per'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'exc', html: `${SPL.reglage({ id: 'e', nom: 'Excentricité e', min: 0, max: 0.97, pas: 0.01, val: 0.5 })}
          <div class="sp-seg" data-a="presets">${PRESETS.map(([n, e]) => `<button type="button" data-e="${e}" aria-pressed="false">${n}</button>`).join('')}</div>` },
        { id: 'orb', html: `<p class="sp-p">Méthode du jardinier${NB}: une corde de longueur 2a est attachée aux deux foyers F et F′${NB}; on la garde tendue avec un crayon M.</p>
          <button type="button" class="btn-primary" data-a="jardin">Tracer l'ellipse</button>
          <label class="sp-cocher"><input type="checkbox" data-c="b"> Demi-petit axe b</label>` },
        { id: 'aires', html: `<span class="sp-lab">Durée Δt de chaque secteur</span><div class="sp-seg" data-a="nsec">${[8, 12, 16].map(n => `<button type="button" data-k="${n}" aria-pressed="${n === 12}">T${NB}/${NB}${n}</button>`).join('')}</div>
          <label class="sp-cocher"><input type="checkbox" data-c="vit" checked> Vecteur vitesse ${V('v')}</label>
          <p class="sp-p sp-petit">Les aires sont données en pourcentage de l'aire de l'ellipse.</p>` },
        { id: 'per', html: `<div class="sp-seg" data-a="sys">${Object.keys(SYSTEMES).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 'sol'}">${SYSTEMES[k].nom}</button>`).join('')}</div>
          <span class="sp-lab">Ajouter au tableau</span><div class="sp-seg" data-a="astres"></div>
          <div class="sp-anim-ctrl"><button type="button" class="btn-secondary" data-a="tout">Tout ajouter</button><button type="button" class="btn-secondary" data-a="vider">Vider</button><button type="button" class="btn-primary" data-a="modele">Modéliser</button></div>
          <button type="button" class="btn-secondary" data-a="zoom" aria-pressed="false"></button>
          <div data-a="modTxt"></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML }
      ]
    });
    const $ = C.$, bande = $('bande');

    /* ---------- état ---------- */
    let ong = 'orb', e = 0.5, enMarche = !SPL.reduit(), vit = 1, t = 0;     // t : en périodes (aires) ou en tours (jardinier)
    let jardin = null, N = 12, sys = 'sol', zoom = false;     // zoom : graphique des périodes limité aux planètes telluriques
    const ajoutes = { sol: new Set(), jup: new Set() }, modeles = {};
    const vus = { cercle: false, jardin: false, secteurs: 0, peri: false, aph: false, ceres: false, msol: false, mjup: false };
    const R = SPL.lierReglages(zone, { e: { aff: x => fmt(x, 2) } }, v => { e = v.e; majPresets(); reinit(); });
    const opt = k => zone.querySelector(`[data-c="${k}"]`).checked;
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k) ? 'true' : 'false'));
    function majPresets() { $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.e - e) < 1e-9 ? 'true' : 'false')); }
    $('presets').querySelectorAll('button').forEach(b => { b.onclick = () => { R.mettre('e', b.dataset.e); e = +b.dataset.e; majPresets(); reinit(); }; });
    function reinit() { t = 0; jardin = null; vus.secteurs = 0; C.message(''); dessiner(); verifier(); }
    $('jardin').onclick = () => { jardin = 0; if (!enMarche) { enMarche = true; majLire(); } dessiner(); };
    zone.querySelector('[data-c="b"]').addEventListener('change', dessiner);
    zone.querySelector('[data-c="vit"]').addEventListener('change', dessiner);
    $('nsec').querySelectorAll('button').forEach(b => { b.onclick = () => { N = +b.dataset.k; presser('nsec', N); reinit(); }; });
    $('vit').querySelectorAll('button').forEach(b => { b.onclick = () => { vit = +b.dataset.k; presser('vit', b.dataset.k); }; });
    $('lire').onclick = () => { enMarche = !enMarche; majLire(); verifier(); };
    $('zero').onclick = () => { reinit(); if (ong === 'orb') jardin = 0; };
    const majLire = () => { $('lire').textContent = enMarche ? 'Pause' : 'Lecture'; };

    /* ---------- géométrie de l'ellipse dans la figure ---------- */
    function geo() {
      // projection (assets/projection.js) : repère réduit de kp, textes et traits agrandis de kp
      const kp = window.PROJ ? PROJ.k() : 1;
      const W = C.fig.clientWidth / kp, H = C.fig.clientHeight / kp, k = W * kp < 560 ? 0.85 : 1, q = Math.sqrt(1 - e * e);
      const a = Math.min(0.42 * W, 0.4 * (H - 30) / q), b = a * q, cx = W / 2, cy = H / 2 + 10 * k;
      return { W, H, k, a, b, cx, cy, xF: cx - a * e, xF2: cx + a * e, X: E => cx - a * Math.cos(E), Y: E => cy - b * Math.sin(E) };
    }
    const etiq = (x, y, s, o) => txt(x, y, s, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ');
    function soleil(x, y, r) {
      let s = '';
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; s += `<line x1="${f1(x + (r + 2) * Math.cos(an))}" y1="${f1(y + (r + 2) * Math.sin(an))}" x2="${f1(x + (r + 6) * Math.cos(an))}" y2="${f1(y + (r + 6) * Math.sin(an))}" stroke="${COUL.soleil}" stroke-width="2" stroke-linecap="round"/>`; }
      return s + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#f3d27a" stroke="${COUL.soleil}" stroke-width="1.5"/>`;
    }
    const croix = (x, y) => `<path d="M${f1(x - 5)},${f1(y - 5)} L${f1(x + 5)},${f1(y + 5)} M${f1(x - 5)},${f1(y + 5)} L${f1(x + 5)},${f1(y - 5)}" stroke="#55585f" stroke-width="2"/>`;
    // ellipse, foyers, axes et repères communs aux onglets Orbites et Aires
    function base(g, avecA) {
      let s = `<line x1="${f1(g.cx - g.a - 14)}" y1="${f1(g.cy)}" x2="${f1(g.cx + g.a + 14)}" y2="${f1(g.cy)}" stroke="#8d8f94" stroke-dasharray="4 4"/>`;
      s += `<ellipse cx="${f1(g.cx)}" cy="${f1(g.cy)}" rx="${f1(g.a)}" ry="${f1(g.b)}" fill="none" stroke="#55585f" stroke-width="2"${jardin != null && ong === 'orb' && jardin < 1 ? ' stroke-dasharray="3 5" opacity=".5"' : ''}/>`;
      if (avecA) {
        s += fl(g.cx, g.cy - 8, g.cx + g.a, g.cy - 8, COUL.a, { ep: 2, lt: 9, double: true }) + etiq(g.cx + g.a / 2, g.cy - 15, 'a', { t: 17 * g.k, g: 800, c: COUL.a, a: 'middle' });
        s += `<circle cx="${f1(g.cx)}" cy="${f1(g.cy)}" r="2.5" fill="#55585f"/>` + etiq(g.cx, g.cy + 17, 'C', { t: 12 * g.k, c: '#55585f', a: 'middle' });
        if (opt('b') && g.b > 30) s += fl(g.cx - 10, g.cy, g.cx - 10, g.cy - g.b, COUL.v, { ep: 2, lt: 9, double: true }) + etiq(g.cx - 18, g.cy - g.b / 2, 'b', { t: 16 * g.k, g: 800, c: COUL.v, a: 'end' });
      }
      s += soleil(g.xF, g.cy, 10 * g.k) + etiq(g.xF, g.cy + 30 * g.k, 'F (Soleil)', { t: 12 * g.k, g: 700, c: '#16181d', a: 'middle' });
      if (e > 0.02) s += croix(g.xF2, g.cy) + etiq(g.xF2, g.cy + 22 * g.k, 'F′', { t: 13 * g.k, g: 700, c: '#55585f', a: 'middle' });
      s += `<circle cx="${f1(g.cx - g.a)}" cy="${f1(g.cy)}" r="3.5" fill="#16181d"/>` + etiq(g.cx - g.a - 6, g.cy - 8, 'P', { t: 14 * g.k, g: 800, c: '#16181d', a: 'end' });
      s += `<circle cx="${f1(g.cx + g.a)}" cy="${f1(g.cy)}" r="3.5" fill="#16181d"/>` + etiq(g.cx + g.a + 6, g.cy - 8, 'A', { t: 14 * g.k, g: 800, c: '#16181d' });
      return s;
    }

    /* ---------- onglet Orbites : méthode du jardinier ---------- */
    function dessinOrbites(g) {
      let s = base(g, true);
      const fin = jardin == null ? 2 * Math.PI * 0.32 : Math.min(1, jardin) * 2 * Math.PI;
      if (jardin != null) {
        let d = `M${f1(g.X(0))},${f1(g.Y(0))}`;
        for (let i = 1; i <= 120; i++) { const E = fin * i / 120; d += ` L${f1(g.X(E))},${f1(g.Y(E))}`; }
        s += `<path d="${d}" fill="none" stroke="${COUL.a}" stroke-width="3"/>`;
      }
      // corde F–M–F′ tendue par le crayon M
      const mx = g.X(fin), my = g.Y(fin), d1 = Math.hypot(mx - g.xF, my - g.cy) / g.a, d2 = Math.hypot(mx - g.xF2, my - g.cy) / g.a;
      s += `<polyline points="${f1(g.xF)},${f1(g.cy)} ${f1(mx)},${f1(my)} ${f1(g.xF2)},${f1(g.cy)}" fill="none" stroke="${COUL.astre}" stroke-width="2"/>`;
      s += `<circle cx="${f1(mx)}" cy="${f1(my)}" r="5" fill="${COUL.astre}"/>` + etiq(mx, my + (my < g.cy ? -10 : 22), 'M', { t: 15 * g.k, g: 800, c: COUL.astre, a: 'middle' });
      C.fig.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="Ellipse de demi-grand axe a et d'excentricité ${fmt(e, 2)} : le Soleil est à un foyer F, le second foyer F′ est vide ; méthode du jardinier : la corde F M F′ garde la longueur 2a." font-family="${POLICE}">${s}</svg>`;
      // corde de 2a = 10,0 cm (crayon sur une feuille)
      const unite = 5 / 1;
      bande.innerHTML = `<span>e${NB}=${NB}<b>${fmt(e, 2)}</b></span><span>MF${NB}=${NB}<b>${fmt(d1 * unite, 1)}${NB}cm</b></span><span>MF′${NB}=${NB}<b>${fmt(d2 * unite, 1)}${NB}cm</b></span><span>MF${NB}+${NB}MF′${NB}=${NB}<b>${fmt((d1 + d2) * unite, 1)}${NB}cm${NB}=${NB}2a</b></span>
        <span class="sp-etat">${e === 0 ? 'e = 0 : les deux foyers sont confondus, l\'ellipse est un cercle' : e < 0.1 ? 'Ellipse presque circulaire (orbites des planètes)' : e > 0.8 ? 'Ellipse très allongée (orbite d\'une comète)' : 'Ellipse'}</span>`.replace(/ : /g, NB + ': ');
    }

    /* ---------- onglet Aires : loi des aires ---------- */
    const aireSecteur = (t1, t2) => {
      // aire (polygone de 80 côtés) du secteur Soleil-planète, en fraction de l'aire π a b (a = 1)
      const q = Math.sqrt(1 - e * e), P = [[-e, 0]];
      for (let i = 0; i <= 80; i++) { const E = positionKepler(e, 2 * Math.PI * (t1 + (t2 - t1) * i / 80)); P.push([-Math.cos(E), q * Math.sin(E)]); }
      let s = 0;
      for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; s += x1 * y2 - x2 * y1; }
      return Math.abs(s) / 2 / (Math.PI * q);
    };
    function dessinAires(g) {
      let s = '';
      const k = Math.floor(t * N), cols = [COUL.aire, COUL.aire2];
      const chemin = (t1, t2) => {
        let d = `M${f1(g.xF)},${f1(g.cy)}`;
        for (let i = 0; i <= 40; i++) { const E = positionKepler(e, 2 * Math.PI * (t1 + (t2 - t1) * i / 40)); d += ` L${f1(g.X(E))},${f1(g.Y(E))}`; }
        return d + ' Z';
      };
      const etiquettes = [];
      // secteurs terminés pendant le dernier tour, puis le secteur en cours
      for (let j = Math.max(0, k - N + 1); j <= k; j++) {
        const t1 = j / N, t2 = Math.min(t, (j + 1) / N), c = cols[j % 2];
        s += `<path d="${chemin(t1, t2)}" fill="${c}" fill-opacity="${j < k ? 0.26 : 0.14}" stroke="${c}" stroke-width="1.2"/>`;
        if (j < k) {
          const Em = positionKepler(e, 2 * Math.PI * (t1 + t2) / 2), mx = g.X(Em), my = g.Y(Em), dx = mx - g.cx, dy = my - g.cy, n = Math.hypot(dx, dy) || 1;
          etiquettes.push(etiq(mx + dx / n * 22 * g.k, my + dy / n * 18 * g.k + 4, fmt(aireSecteur(t1, t2) * 100, 1) + NB + '%', { t: 12 * g.k, g: 800, c, a: 'middle' }));
        }
      }
      s += base(g, false) + etiquettes.join('');
      // planète et vecteur vitesse (v ∝ √(2/r − 1/a), a = 1)
      const E = positionKepler(e, 2 * Math.PI * t), px = g.X(E), py = g.Y(E), rr = 1 - e * Math.cos(E), v = Math.sqrt(2 / rr - 1);
      if (opt('vit')) {
        const dx = g.a * Math.sin(E), dy = -g.b * Math.cos(E), n = Math.hypot(dx, dy) || 1, L = 0.12 * Math.min(g.W, g.H) * v;
        s += fl(px, py, px + dx / n * L, py + dy / n * L, COUL.v, { ep: 3, lt: 11 }) + SPL.vnom(px + dx / n * L + 6, py + dy / n * L - 8, 'v', '', COUL.v, 17 * g.k);
      }
      s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(8 * g.k)}" fill="#cfe3e8" stroke="#0e7490" stroke-width="1.5"/>`;
      C.fig.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="Loi des aires : secteurs balayés par le segment Soleil-planète pendant des durées égales T / ${N} ; leurs aires sont égales (${fmt(100 / N, 1)} % de l'ellipse chacun)." font-family="${POLICE}">${s}</svg>`;
      const vp = Math.sqrt((1 + e) / (1 - e)), va = Math.sqrt((1 - e) / (1 + e));
      bande.innerHTML = `<span>e${NB}=${NB}<b>${fmt(e, 2)}</b></span><span>Δt${NB}=${NB}<b>T${NB}/${NB}${N}</b></span><span>chaque secteur${NB}: <b>${fmt(100 / N, 1)}${NB}%</b> de l'ellipse</span>
        <span>${fr('v', 'v<sub>moy</sub>')}${NB}=${NB}<b>${fmt(v, 2)}</b></span><span>${fr('v<sub>P</sub>', 'v<sub>A</sub>')}${NB}=${NB}<b>${e > 0.95 ? sci(vp / va, 2) : fmt(vp / va, 2)}</b></span>`;
    }

    /* ---------- onglet Périodes : tableau, graphique T² = f(a³), modélisation ---------- */
    function majAstres() {
      const S = SYSTEMES[sys];
      majZoom();
      $('astres').innerHTML = S.astres.map(([n]) => `<button type="button" data-n="${n}" aria-pressed="${ajoutes[sys].has(n)}">${n}</button>`).join('');
      $('astres').querySelectorAll('button').forEach(b => { b.onclick = () => { ajoutes[sys].add(b.dataset.n); delete modeles[sys]; majAstres(); dessiner(); verifier(); }; });
      const m = modeles[sys];
      $('modTxt').innerHTML = m ? `<div class="callout-accent sp-trouver"><p class="sp-p">Droite passant par l'origine${NB}: <b>T<sup>2</sup>${NB}=${NB}k${NB}×${NB}a<sup>3</sup></b> avec <b>k${NB}=${NB}${sci(m.k, 3)}${NB}s<sup>2</sup>·m<sup>−3</sup></b>.</p><p class="sp-p">${fr('T<sup>2</sup>', 'a<sup>3</sup>')} varie de moins de ${fmt(Math.ceil(m.ecart * 10) / 10, 1)}${NB}% d'un astre à l'autre${NB}: troisième loi de Kepler.</p></div>`
        : `<p class="sp-p sp-petit">Ajoute au moins trois astres, puis «${NB}Modéliser${NB}».</p>`;
    }
    $('sys').querySelectorAll('button').forEach(b => { b.onclick = () => { sys = b.dataset.k; presser('sys', sys); majAstres(); dessiner(); }; });
    $('tout').onclick = () => { SYSTEMES[sys].astres.forEach(([n]) => ajoutes[sys].add(n)); delete modeles[sys]; majAstres(); dessiner(); verifier(); };
    $('vider').onclick = () => { ajoutes[sys].clear(); delete modeles[sys]; majAstres(); dessiner(); };
    $('modele').onclick = () => {
      const pts = points();
      if (pts.length < 3) { C.message('Ajoute au moins trois astres au tableau avant de modéliser.'); return; }
      // régression linéaire par une droite passant par l'origine : k = Σ x y / Σ x²
      const k = pts.reduce((s, p) => s + p.x * p.y, 0) / pts.reduce((s, p) => s + p.x * p.x, 0);
      const rap = pts.map(p => p.y / p.x), ecart = (Math.max(...rap) - Math.min(...rap)) / k * 100;
      modeles[sys] = { k, ecart, n: pts.length };
      C.message(''); majAstres(); dessiner(); verifier();
    };
    /* zoom sur les planètes telluriques, sinon confondues avec l'origine (Neptune impose l'échelle) */
    const zoome = () => zoom && sys === 'sol';
    function majZoom() {
      $('zoom').hidden = sys !== 'sol';
      $('zoom').setAttribute('aria-pressed', String(zoome()));
      $('zoom').textContent = zoome() ? 'Revoir les huit planètes' : `Zoom${NB}: planètes telluriques`;
    }
    $('zoom').onclick = () => {
      zoom = !zoom; majZoom(); dessiner();
      const manque = TELLURIQUES.filter(n => !ajoutes.sol.has(n));
      C.message(!zoom ? '' : manque.length ? `Zoom sur les planètes telluriques${NB}: ajoute encore ${manque.join(', ')} au tableau.`
        : modeles.sol ? `Mercure, Vénus, la Terre et Mars sont sur la même droite que les planètes géantes${NB}: même k.` : `Mercure, Vénus, la Terre et Mars semblent alignées avec l'origine${NB}: clique sur «${NB}Modéliser${NB}» pour tracer la droite.`);
    };
    const points = () => SYSTEMES[sys].astres.filter(([n]) => ajoutes[sys].has(n)).map(([n, a, Tj]) => ({ n, a, Tj, x: a ** 3, y: (Tj * J) ** 2 }));
    function dessinPeriodes() {
      const S = SYSTEMES[sys], pts = points(), m = modeles[sys], vues = S.astres.filter(x => !zoome() || TELLURIQUES.includes(x[0]));      // vues : astres qui fixent l'échelle
      const W = C.fig.clientWidth, H = C.fig.clientHeight, tel = W < 560;
      const xmax0 = Math.max(...vues.map(x => x[1] ** 3)) * 1.08, ymax0 = Math.max(...vues.map(x => (x[2] * J) ** 2)) * 1.08;
      const px = Math.floor(Math.log10(xmax0)), py = Math.floor(Math.log10(ymax0));
      const xs = Math.pow(10, px), ys = Math.pow(10, py), xmax = xmax0 / xs, ymax = ymax0 / ys, dxp = pasJoli(xmax);
      let dyp = pasJoli(ymax);
      const lignes = pts.filter(p => vues.some(x => x[0] === p.n)).map(p => `<tr><th scope="row">${p.n}</th><td>${sci(p.a, 4)}</td><td>${fmt(p.Tj)}</td><td>${sci(p.y / p.x, 3)}</td></tr>`).join('');
      const tab = `<table class="ph-tableau sp-kep-tab"><thead><tr><th scope="col">${S.centre === 'Soleil' ? 'Planète' : 'Satellite'}</th><th scope="col">a (m)</th><th scope="col">T (jours)</th><th scope="col">${fr('T<sup>2</sup>', 'a<sup>3</sup>')} (s<sup>2</sup>·m<sup>−3</sup>)</th></tr></thead>
        <tbody>${lignes || `<tr><td colspan="4">Ajoute des ${S.centre === 'Soleil' ? 'planètes' : 'satellites'} avec le panneau (onglet Périodes).</td></tr>`}</tbody></table>`;
      C.fig.innerHTML = `<div class="sp-kep-per">${tab}<div class="sp-kep-graphe"></div></div>`;
      const kp = window.PROJ ? PROJ.k() : 1;          // projection : voir geo()
      const zg = C.fig.querySelector('.sp-kep-graphe'), Wg = zg.clientWidth / kp, Hg = zg.clientHeight / kp;
      if (!Wg || !Hg) return;
      const gx = tel ? 44 : 56, d = 14, h = 22, bas = 40, X = x => gx + x / xmax * (Wg - gx - d), Y = y => Hg - bas - y / ymax * (Hg - bas - h);
      // graphique bas (téléphone, tableau des huit planètes) : graduations de l'axe vertical espacées d'au moins 16 px
      while (dyp < ymax && dyp / ymax * (Hg - bas - h) < 16) dyp = pasJoli(dyp * 10);
      let s = '';
      for (let x = 0; x <= xmax + 1e-9; x += dxp) s += `<line x1="${f1(X(x))}" y1="${h}" x2="${f1(X(x))}" y2="${Hg - bas}" stroke="${COUL.grille}"/>` + txt(X(x), Hg - bas + 15, fmt(+x.toPrecision(6)), { t: 11, a: 'middle' });
      for (let y = 0; y <= ymax + 1e-9; y += dyp) s += `<line x1="${gx}" y1="${f1(Y(y))}" x2="${Wg - d}" y2="${f1(Y(y))}" stroke="${COUL.grille}"/>` + txt(gx - 5, Y(y) + 4, fmt(+y.toPrecision(6)), { t: 11, a: 'end' });
      s += fl(gx, Hg - bas, Wg - 4, Hg - bas, '#16181d', { ep: 1.5, lt: 8 }) + fl(gx, Hg - bas, gx, 6, '#16181d', { ep: 1.5, lt: 8 });
      s += `<text x="${Wg - 6}" y="${Hg - 6}" font-size="12" font-weight="700" fill="#16181d" text-anchor="end">a<tspan dy="-5" font-size="9">3</tspan><tspan dy="5"> (× 10</tspan><tspan dy="-5" font-size="9">${SUP(px)}</tspan><tspan dy="5"> m</tspan><tspan dy="-5" font-size="9">3</tspan><tspan dy="5">)</tspan></text>`;
      s += `<text x="${gx + 6}" y="${h - 6}" font-size="12" font-weight="700" fill="#16181d">T<tspan dy="-5" font-size="9">2</tspan><tspan dy="5"> (× 10</tspan><tspan dy="-5" font-size="9">${SUP(py)}</tspan><tspan dy="5"> s</tspan><tspan dy="-5" font-size="9">2</tspan><tspan dy="5">)</tspan></text>`;
      if (m) { const xm = Math.min(xmax, ymax * ys / (m.k * xs)); s += `<line x1="${f1(X(0))}" y1="${f1(Y(0))}" x2="${f1(X(xm))}" y2="${f1(Y(m.k * xm * xs / ys))}" stroke="${COUL.a}" stroke-width="2.4"/>`; }
      // points ; les noms de points trop proches (planètes près de l'origine) sont regroupés : « Mercure à Jupiter »
      const groupes = [];
      pts.filter(p => vues.some(x => x[0] === p.n)).map(p => ({ n: p.n, x: X(p.x / xs), y: Y(p.y / ys) })).sort((u, w) => u.x - w.x).forEach(p => {
        s += `<path d="M${f1(p.x - 6)},${f1(p.y)} L${f1(p.x + 6)},${f1(p.y)} M${f1(p.x)},${f1(p.y - 6)} L${f1(p.x)},${f1(p.y + 6)}" stroke="#16181d" stroke-width="2.2"/>`;
        const g = groupes[groupes.length - 1], d = g && g[g.length - 1];
        if (d && Math.hypot(p.x - d.x, p.y - d.y) < (zoome() ? 34 : 16)) g.push(p); else groupes.push([p]);
      });
      groupes.forEach(g => {
        const d = g[g.length - 1], nom = g.length > 2 ? `${g[0].n} à ${d.n}` : g.map(p => p.n).join(' et ');
        // zoom : pas de place à gauche du point, le nom va sous la droite, à l'endroit où elle est assez haute
        if (zoome() && d.x - 7 - 5.8 * nom.length < gx - 3) {
          const pente = (Hg - bas - d.y) / (d.x - gx);
          s += etiq(Math.max(gx + 18 / pente, g[0].x + 8), Hg - bas - 5, nom, { t: 11, g: 700, c: '#55585f' });
          return;
        }
        s += etiq(d.x - 7, d.y - 8, nom, { t: 11, g: 700, c: '#55585f', a: g.length > 1 && d.x < Wg / 3 ? 'start' : 'end' });
      });
      zg.innerHTML = `<svg viewBox="0 0 ${Wg} ${Hg}" role="img" aria-label="Graphique T² en fonction de a³ : les points sont alignés sur une droite passant par l'origine${zoome() ? ' (zoom sur les planètes telluriques)' : ''}." font-family="${POLICE}">${s}</svg>`;
      bande.innerHTML = `<span>${S.nom}${NB}: astre central <b>${S.centre}</b></span><span>${pts.length} point${pts.length > 1 ? 's' : ''}</span>${m ? `<span>k${NB}=${NB}<b>${sci(m.k, 3)}${NB}s<sup>2</sup>·m<sup>−3</sup></b></span>` : ''}`;
    }

    /* ---------- dessin selon l'onglet ---------- */
    function dessiner() {
      if (!C.fig.clientWidth || !C.fig.clientHeight) return;
      $('ctrl').style.visibility = ong === 'per' ? 'hidden' : '';
      if (ong === 'per') dessinPeriodes();
      else if (ong === 'aires') dessinAires(geo());
      else dessinOrbites(geo());
    }

    /* ---------- animation ---------- */
    let tPrec = performance.now();
    function boucle(tt) {
      const dt = Math.min(0.05, (tt - tPrec) / 1000); tPrec = tt;
      if (enMarche && ong === 'aires') {
        t += dt * vit / 12;                                   // un tour en 12 s à × 1
        const k = Math.floor(t * N);
        if (k > vus.secteurs) { vus.secteurs = k; verifier(); }
        dessiner();
      } else if (enMarche && ong === 'orb' && jardin != null && jardin < 1) {
        jardin = Math.min(1, jardin + dt * vit / 5);
        if (jardin >= 1) verifier();
        dessiner();
      }
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- défis ---------- */
    const pause = cible => { if (ong !== 'aires' || enMarche || e < 0.3) return false; const E = positionKepler(e, 2 * Math.PI * t) % (2 * Math.PI); return Math.abs(Math.atan2(Math.sin(E - cible), Math.cos(E - cible))) < 0.2; };
    const kVrai = s => { const A = SYSTEMES[s].astres; return A.reduce((x, p) => x + p[1] ** 3 * (p[2] * J) ** 2, 0) / A.reduce((x, p) => x + p[1] ** 6, 0); };
    const aller = id => () => { C.onglet(id); };
    const defis = SPL.defis($('zoneDefis'), [
      { t: `Orbites${NB}: règle l'excentricité à e${NB}=${NB}0. Où sont les deux foyers${NB}? Quelle est la forme de l'orbite${NB}?`, ok: () => ong === 'orb' && e === 0, preparer: aller('orb') },
      { t: `Orbites${NB}: avec e au moins égale à 0,6, trace une ellipse entière par la méthode du jardinier. Que vaut MF${NB}+${NB}MF′${NB}?`, ok: () => vus.jardin, preparer: () => { C.onglet('orb'); if (e < 0.6) { R.mettre('e', 0.7); e = 0.7; majPresets(); } reinit(); jardin = 0; } },
      { t: `Aires${NB}: avec e au moins égale à 0,5, laisse la planète balayer au moins six secteurs. Compare leurs aires et la longueur des arcs.`, ok: () => ong === 'aires' && e >= 0.5 && vus.secteurs >= 6, preparer: () => { C.onglet('aires'); if (e < 0.5) { R.mettre('e', 0.6); e = 0.6; majPresets(); } reinit(); } },
      { t: `Aires${NB}: mets en pause quand la planète passe au <b>périhélie</b> P (avec e${NB}≥${NB}0,3). Que dire de sa vitesse${NB}?`, ok: () => vus.peri, preparer: aller('aires') },
      { t: `Aires${NB}: mets en pause quand la planète passe à l'<b>aphélie</b> A (avec e${NB}≥${NB}0,3). Que dire de sa vitesse${NB}?`, ok: () => vus.aph, preparer: aller('aires') },
      { t: `Périodes${NB}: ajoute les huit planètes du Système solaire, puis modélise. Les points sont-ils alignés sur une droite passant par l'origine${NB}?`, ok: () => modeles.sol && modeles.sol.n === 8, preparer: () => { sys = 'sol'; presser('sys', sys); majAstres(); C.onglet('per'); } },
      { t: `Cérès, planète naine, a un demi-grand axe a${NB}=${NB}4,14${NB}×${NB}10<sup>11</sup>${NB}m. Avec la valeur de k du Système solaire, prévois sa période de révolution, en jours.`, ok: () => vus.ceres, preparer: aller('per') },
      { t: `Pour une orbite circulaire, k${NB}=${NB}${fr('4π<sup>2</sup>', 'G M')}. Avec la valeur de k du Système solaire, calcule la masse M du Soleil (G${NB}=${NB}6,67${NB}×${NB}10<sup>−11</sup>${NB}SI).`, ok: () => vus.msol, preparer: aller('per') },
      { t: `Même méthode avec les satellites de Jupiter${NB}: modélise, puis calcule la masse de Jupiter.`, ok: () => vus.mjup, preparer: () => { sys = 'jup'; presser('sys', sys); majAstres(); C.onglet('per'); } }
    ], {
      bilan: `Tous les défis sont réussis${NB}! Ouvre le Bilan.`,
      apres: (i, z, fait) => {
        const champs = { 6: ['ceres', 'T', 'jours', () => Math.sqrt(kVrai('sol') * CERES ** 3) / J, .02], 7: ['msol', 'M', 'kg', () => 4 * Math.PI ** 2 / (G * kVrai('sol')), .03], 8: ['mjup', 'M', 'kg', () => 4 * Math.PI ** 2 / (G * kVrai('jup')), .03] };
        const c = champs[i];
        if (!c || fait || vus[c[0]]) return;
        const sciM = c[2] === 'kg';
        const div = document.createElement('div');
        div.className = 'sp-trouver';
        div.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${c[1]}${NB}=</span><span data-c="m"></span>${sciM ? `<span class="ph-x10">×${NB}10</span><span data-c="p"></span>` : ''}<span class="ph-unite">${c[2]}</span>${CALC}</div>
          <button type="button" class="btn-small" data-a="ok">Valider</button><div data-a="ret" aria-live="polite"></div>`;
        z.appendChild(div);
        const cm = SPL.champ({ signe: false, petit: sciM, aria: c[1] }), cp = sciM ? SPL.champ({ petit: true, aria: 'Exposant de 10' }) : null;
        div.querySelector('[data-c="m"]').appendChild(cm.el); if (cp) div.querySelector('[data-c="p"]').appendChild(cp.el);
        const ret = div.querySelector('[data-a="ret"]');
        div.querySelector('[data-a="ok"]').onclick = () => {
          const v = SPL.lire(cm.input.value) * (cp ? Math.pow(10, SPL.lire(cp.input.value)) : 1), vrai = c[3]();
          const dire = (h, ok) => { ret.innerHTML = `<div class="${ok ? 'callout-success' : 'callout-danger'} sp-sim-msg-in">${h}</div>`; };
          if (isNaN(v)) { dire('Écris un nombre (avec une virgule si besoin).'); return; }
          if (SPL.proche(v, vrai, c[4])) { vus[c[0]] = true; dire(`Juste${NB}! ${c[1]}${NB}≈${NB}${c[2] === 'kg' ? sci(vrai, 3) : fmt(Math.round(vrai))}${NB}${c[2]}.`, true); verifier(); return; }
          let diag;
          if (i === 6) diag = SPL.proche(v, vrai * J, .03) ? 'Ce résultat est en secondes : divise par 86 400.' : SPL.proche(v, vrai * vrai * J, .05) ? 'Tu as T² : prends la racine carrée.' : `T${NB}=${NB}${SPL.rac('k a<sup>3</sup>')} en s, puis convertis en jours.`;
          else diag = SPL.proche(v, 1 / vrai, .05) || SPL.proche(v, G * kVrai(i === 7 ? 'sol' : 'jup') / (4 * Math.PI ** 2), .05) ? `M${NB}=${NB}${fr('4π<sup>2</sup>', 'G k')}.` : SPL.proche(v, vrai * 4 * Math.PI ** 2, .05) || SPL.proche(v, vrai / (4 * Math.PI ** 2), .05) ? 'Vérifie le facteur 4π² (au numérateur).' : `M${NB}=${NB}${fr('4π<sup>2</sup>', 'G k')}${NB}: modélise d'abord pour lire k.`;
          dire(`<b>Pas encore.</b> ${diag}`.replace(' : ', NB + ': '));
        };
      },
      cle: 'satellites-planetes-defis-2',
      surChangement: (l, ouverts) => {
        if (!l.length) { C.message(`Situation obtenue${NB}: réponds à la question du défi ${ouverts[0] + 1} (onglet Défis).`, 'ok'); return; }
        const msg = {
          0: `e${NB}=${NB}0${NB}: les deux foyers sont confondus au centre, l'ellipse est un cercle. Les orbites des planètes sont presque circulaires (e${NB}=${NB}0,017 pour la Terre).`,
          1: `MF${NB}+${NB}MF′${NB}=${NB}2a en tout point M de l'ellipse.`,
          2: `Les secteurs ont tous la même aire (à moins de 1${NB}% près)${NB}: les arcs sont plus longs près du Soleil.`,
          3: `Au périhélie, la planète est au plus près du Soleil et va le plus vite.`,
          4: `À l'aphélie, la planète est au plus loin du Soleil et va le moins vite.`,
          5: `Les huit points sont alignés sur une droite passant par l'origine${NB}: même k${NB}≈${NB}${sci(kVrai('sol'), 3)}${NB}s<sup>2</sup>·m<sup>−3</sup> pour toutes les planètes, il ne dépend que de l'astre central, le Soleil.`,
          6: `T${NB}=${NB}${SPL.rac('k a<sup>3</sup>')}${NB}≈${NB}4,6 ans.`,
          7: `M${NB}=${NB}${fr('4π<sup>2</sup>', 'G k')}${NB}≈${NB}${sci(4 * Math.PI ** 2 / (G * kVrai('sol')), 3)}${NB}kg.`,
          8: `Le coefficient k dépend de l'astre central${NB}: Jupiter est environ 1${NB}000 fois moins massive que le Soleil.`
        };
        C.message(msg[l[l.length - 1]], 'ok');
      }
    });
    function verifier() {
      if (ong === 'orb' && jardin != null && jardin >= 1 && e >= 0.6) vus.jardin = true;
      if (pause(0)) vus.peri = true;
      if (pause(Math.PI)) vus.aph = true;
      defis.verifier({});
    }
    const ongC = C.onglet;
    C.onglet = id => {
      ongC(id);
      if (['orb', 'aires', 'per'].includes(id)) { ong = id; if (id === 'per') majAstres(); }
      setTimeout(() => { dessiner(); verifier(); }, 0);
    };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', dessiner);
    majLire(); majPresets(); majAstres(); R.lire();
    jardin = 0;
    dessiner();
  }

  SPL.simKepler = simKepler;
})();
