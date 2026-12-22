/* ============================================================
   Simulateur « satellite en orbite » (module 1), sur un écran.
   Vue de dessus (depuis le pôle Nord) d'un satellite en orbite circulaire autour de la Terre,
   de Mars, de Jupiter ou du Soleil :
     - altitude h réglable (curseur logarithmique + boutons ±, pas de 10 km, 100 km ou 1 000 km) ;
     - masse m du satellite réglable : seule la force F⃗ change ;
     - vecteurs v⃗ (tangent), a⃗ et F⃗ (vers le centre), repère de Frenet, cotes R et h ;
     - orbite équatoriale ou inclinée (50°, avec une vue de côté) ;
     - Terre : référentiel géocentrique (la Terre tourne en 24 h) ou terrestre (la Terre est fixe,
       trace du satellite) : un satellite géostationnaire reste à la verticale du même point ;
       dans le référentiel terrestre, les vecteurs (ceux du référentiel géocentrique) tournent avec la vue ;
     - temps accéléré : 1 s ↔ 30 min (5 jours autour du Soleil) à × 1 ; mouvement réduit : départ à l'arrêt ;
     - valeurs montrées ou « à trouver » (v et T à calculer).
   SPL.simOrbite(zone)   construit la page (cadre SPL.cadre, défis SPL.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const SPL = window.SPL;
  const NB = ' ';
  const { fmt, cs, sci, fr, rac, V, COUL, ASTRES, duree, fl, txt, vnom, arcFl, f1, POLICE, MS, MS2, CALC } = SPL;
  const G = SPL.G;
  // rotation propre des astres (en s ; Terre : 24 h, comme dans le cours)
  const ROT = { terre: 86400, mars: 88643, jupiter: 35730, soleil: 2.19e6 };
  // altitudes réglables (km) et secondes simulées par seconde réelle à × 1
  const PLAGE = { terre: [200, 400000], mars: [100, 30000], jupiter: [1000, 3e6], soleil: [1e6, 6e9] };
  const ECH = { terre: 1800, mars: 1800, jupiter: 1800, soleil: 432000 };
  const FOND = { terre: ['#cfe3e8', '#0e7490'], mars: ['#f1d2c0', '#c2570c'], jupiter: ['#eedfc8', '#9a6a2f'], soleil: ['#f3d27a', '#d9a21b'] };
  const INCL = 50 * Math.PI / 180, POS = 1000;
  const GEO = { terre: 'géocentrique', mars: 'centré sur Mars', jupiter: 'centré sur Jupiter', soleil: 'héliocentrique' };

  // pas de réglage de l'altitude (km)
  function pas(h) {
    if (h < 2000) return 10;
    if (h < 1e5) return 100;
    if (h < 1e6) return 1000;
    return Math.pow(10, Math.floor(Math.log10(h)) - 2);
  }
  const arrondir = h => { const p = pas(h); return Math.round(h / p) * p; };

  function simOrbite(zone) {
    const bilanHTML = `<div class="sp-bilan">
      <div class="cle"><p>Le mouvement circulaire d'un satellite est <b>uniforme</b>${NB}: ${V('v')} est tangent à l'orbite, ${V('a')} et ${V('F')} sont dirigés vers le centre de l'astre.</p></div>
      <div class="cle"><p><span class="sp-nobr">a${NB}=${NB}${fr('G M', 'r<sup>2</sup>')}</span>, <span class="sp-nobr">v${NB}=${NB}${rac(fr('G M', 'r'))}</span> et <span class="sp-nobr">T${NB}=${NB}2π${rac(fr('r<sup>3</sup>', 'G M'))}</span> ne dépendent pas de la masse m du satellite${NB}; seule <span class="sp-nobr">F${NB}=${NB}m${NB}a</span> en dépend.</p></div>
      <div class="cle"><p>Plus l'orbite est grande, plus le satellite est lent et plus sa période est grande${NB}: r multiplié par 2, T multipliée par <span class="sp-nobr">2${rac('2')}${NB}≈${NB}2,83</span>.</p></div>
      <div class="cle"><p>Satellite <b>géostationnaire</b>${NB}: orbite circulaire dans le plan de l'équateur, parcourue dans le sens de rotation de la Terre, en <span class="sp-nobr">T${NB}=${NB}24${NB}h</span>${NB}: <span class="sp-nobr">h${NB}≈${NB}36${NB}000${NB}km</span>.</p></div></div>`;
    const C = SPL.cadre(zone, {
      badge: 'MODULE 1 · SIMULATEUR', titre: 'Satellite en orbite', cls: 'sp-orb',
      bande: '<div class="sp-bande" data-a="bande" aria-live="polite"></div>',
      bas: `<div class="sp-anim-ctrl"><button type="button" class="btn-primary sp-lire" data-a="lire">Pause</button>
        <span class="sp-seg" data-a="vit">${[['0.5', '×' + NB + '0,5'], ['1', '×' + NB + '1'], ['2', '×' + NB + '2'], ['10', '×' + NB + '10']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === '1'}">${n}</button>`).join('')}</span>
        <span class="sp-anim-mvt" data-a="horloge"></span></div>`,
      onglets: [
        { id: 'regl', nom: 'Réglages', sections: ['astre', 'alt', 'masse'] },
        { id: 'vue', nom: 'Vue', sections: ['orbite', 'aff'] },
        { id: 'val', nom: 'Valeurs', sections: ['val'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }
      ],
      sections: [
        { id: 'astre', html: `<span class="sp-lab">Astre attracteur</span><div class="sp-seg sp-objets" data-a="astre">${Object.keys(ASTRES).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 'terre'}">${ASTRES[k].nom}</button>`).join('')}</div>` },
        { id: 'alt', html: `<label class="sp-reglage"><span class="sp-reglage-l"><span>Altitude h</span><b data-a="hAff"></b></span>
            <input type="range" data-a="hR" min="0" max="${POS}" step="1" aria-label="Altitude du satellite"></label>
          <div class="sp-ligne"><span class="sp-lab">Réglage fin</span><span class="sp-pm"><button type="button" class="btn-secondary" data-a="hMoins" aria-label="Diminuer l'altitude">−</button><b data-a="hPas"></b><button type="button" class="btn-secondary" data-a="hPlus" aria-label="Augmenter l'altitude">+</button></span></div>` },
        { id: 'masse', html: SPL.reglage({ id: 'm', nom: 'Masse du satellite m', min: 0.5, max: 5, pas: 0.1, val: 1 }) },
        { id: 'orbite', html: `<span class="sp-lab">Orbite</span><div class="sp-seg" data-a="orb"><button type="button" data-k="equat" aria-pressed="true">Équatoriale</button><button type="button" data-k="incl" aria-pressed="false">Inclinée (50°)</button></div>
          <div data-a="refBloc"><span class="sp-lab">Référentiel</span><div class="sp-seg" data-a="ref"><button type="button" data-k="geo" aria-pressed="true">Géocentrique</button><button type="button" data-k="terre" aria-pressed="false">Terrestre</button></div>
          <p class="sp-p sp-petit" data-a="refTxt"></p></div>` },
        { id: 'aff', html: `<span class="sp-lab">Afficher</span>
          ${[['v', `Vitesse ${V('v')}`, true], ['a', `Accélération ${V('a')}`, true], ['F', `Force ${V('F')}`, true], ['frenet', 'Repère de Frenet', false], ['cotes', 'Rayon R et altitude h', false]].map(([k, n, c]) => `<label class="sp-cocher"><input type="checkbox" data-c="${k}"${c ? ' checked' : ''}> ${n}</label>`).join('')}
          <p class="sp-p sp-petit">Longueurs des vecteurs${NB}: échelle adaptée à chaque orbite${NB}; ${V('F')} est proportionnelle à m.</p>` },
        { id: 'val', html: `<span class="sp-lab">Vitesse et période</span><div class="sp-seg" data-a="mode"><button type="button" data-k="vus" aria-pressed="true">Montrées</button><button type="button" data-k="cache" aria-pressed="false">À trouver</button></div>
          <div data-a="trouver"></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML }
      ]
    });
    const $ = C.$, bande = $('bande');

    /* ---------- état ---------- */
    let astre = 'terre', h = 800, m = 1, orbite = 'equat', ref = 'geo', mode = 'vus';
    let t = 0, enMarche = !SPL.reduit(), vit = 1, trace = [];
    const vus = { masses: new Set(), r: [], h1000: new Set(), trouve: false };
    const A = () => ASTRES[astre];
    const grandeurs = () => {
      const r = A().R + h * 1e3, a = G * A().M / (r * r);
      return { r, a, v: Math.sqrt(a * r), T: 2 * Math.PI * Math.sqrt(r * r * r / (G * A().M)), F: m * 1e3 * a };
    };
    const opt = k => zone.querySelector(`[data-c="${k}"]`).checked;
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));

    /* ---------- altitude : curseur logarithmique et boutons ± ---------- */
    const versCurseur = x => { const [a, b] = PLAGE[astre]; return Math.round(POS * Math.log(x / a) / Math.log(b / a)); };
    const depuisCurseur = s => { const [a, b] = PLAGE[astre]; return arrondir(a * Math.pow(b / a, s / POS)); };
    function majAltitude(nouvelle, garder) {
      const [a, b] = PLAGE[astre];
      h = Math.min(b, Math.max(a, nouvelle));
      if (!garder) $('hR').value = versCurseur(h);
      $('hAff').innerHTML = fmtKm(h);
      $('hPas').textContent = '±' + NB + fmt(pas(h)) + NB + 'km';
      changement();
    }
    const fmtKm = x => (x >= 1e6 ? sci(x, 3) : fmt(x)) + NB + 'km';
    $('hR').addEventListener('input', () => majAltitude(depuisCurseur(+$('hR').value), true));
    $('hR').addEventListener('change', noterR);
    SPL.repeter($('hPlus'), () => { majAltitude(arrondir(h + pas(h))); noterR(); });
    SPL.repeter($('hMoins'), () => { majAltitude(arrondir(h - pas(h * 0.999))); noterR(); });
    // rayons d'orbite retenus (curseur relâché, boutons ±) : défi « r multiplié par 2 »
    function noterR() { vus.r.push([astre, grandeurs().r, grandeurs().T]); if (vus.r.length > 60) vus.r.shift(); verifier(); }

    /* ---------- masse ---------- */
    const RM = SPL.lierReglages(zone, { m: { aff: x => fmt(x, 1) + NB + 't' } }, v => { m = v.m; vus.masses.add(cle() + '|' + m); dessiner(); verifier(); });
    const cle = () => astre + '|' + h + '|' + orbite;

    /* ---------- astre, orbite, référentiel, affichage ---------- */
    $('astre').querySelectorAll('button').forEach(b => { b.onclick = () => choisirAstre(b.dataset.k); });
    function choisirAstre(k) {
      astre = k; presser('astre', k);
      $('refBloc').hidden = k !== 'terre';
      if (k !== 'terre') choisirRef('geo');
      const [a, b] = PLAGE[k];
      majAltitude(k === 'soleil' ? 1.5e8 : Math.min(b, Math.max(a, h)));
      noterR();
    }
    $('orb').querySelectorAll('button').forEach(b => { b.onclick = () => { orbite = b.dataset.k; presser('orb', orbite); changement(); }; });
    $('ref').querySelectorAll('button').forEach(b => { b.onclick = () => choisirRef(b.dataset.k); });
    function choisirRef(k) {
      ref = k; presser('ref', k);
      $('refTxt').innerHTML = k === 'geo' ? `La Terre tourne sur elle-même en 24${NB}h${NB}; le point marqué est fixe sur l'équateur.` : `Vue liée à la Terre${NB}: la Terre ne tourne plus, on suit la trace du satellite au-dessus d'elle.`;
      trace = []; dessiner(); verifier();
    }
    zone.querySelectorAll('[data-c]').forEach(c => c.addEventListener('change', dessiner));
    $('vit').querySelectorAll('button').forEach(b => { b.onclick = () => { vit = +b.dataset.k; presser('vit', b.dataset.k); }; });
    $('lire').onclick = () => { enMarche = !enMarche; majLire(); };
    const majLire = () => { $('lire').textContent = enMarche ? 'Pause' : 'Lecture'; };

    function changement() { t = 0; trace = []; C.message(''); trouverMaj(); dessiner(); verifier(); }

    /* ---------- dessin ---------- */
    const etiq = (x, y, s, o) => txt(x, y, s, o).replace('<text ', `<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" `);
    function dessiner() {
      // projection (assets/projection.js) : repère réduit de kp, textes et traits agrandis de kp
      const kp = window.PROJ ? PROJ.k() : 1;
      const W = C.fig.clientWidth / kp, H = C.fig.clientHeight / kp;
      if (!W || !H) return;
      const q = grandeurs(), tel = W * kp < 560, k = tel ? 0.85 : 1, mn = Math.min(W, H);
      const incl = orbite === 'incl' ? INCL : 0, terrestre = ref === 'terre' && astre === 'terre';
      const cx = W / 2, cy = H / 2 + (tel ? 6 : 10), Ro = 0.36 * mn, s = Ro / q.r;
      const Ra = Math.max(A().R * s, 7), [fond, bord] = FOND[astre];
      const phi = 2 * Math.PI * t / ROT[astre], th = Math.PI / 2 + 2 * Math.PI * t / q.T;
      const off = terrestre ? -phi : 0, rotA = terrestre ? 0 : phi;
      // position et directions du satellite (3D, puis vue de dessus tournée de off)
      const rot = (x, y) => [x * Math.cos(off) - y * Math.sin(off), x * Math.sin(off) + y * Math.cos(off)];
      const P3 = [q.r * Math.cos(th), q.r * Math.sin(th) * Math.cos(incl), q.r * Math.sin(th) * Math.sin(incl)];
      const [X, Y] = rot(P3[0], P3[1]), Sx = cx + X * s, Sy = cy - Y * s;
      let g = '';
      // titre de la vue
      g += etiq(8, 16 * k, terrestre ? 'Vue de dessus, référentiel terrestre' : `Vue de dessus (depuis le pôle Nord), référentiel ${GEO[astre]}`, { t: 12 * k, c: '#55585f' });
      if (terrestre && ['v', 'a', 'F', 'frenet'].some(opt)) g += etiq(8, 32 * k, 'Vecteurs du référentiel géocentrique', { t: 12 * k, c: '#55585f' });
      // orbite (pointillés) ou trace du satellite dans le référentiel terrestre
      if (!terrestre) g += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(Ro)}" ry="${f1(Ro * Math.cos(incl))}" fill="none" stroke="${COUL.orbite}" stroke-width="1.8" stroke-dasharray="6 5"/>`;
      else if (trace.length > 1) g += `<polyline points="${trace.map(([x, y]) => f1(cx + x * Ro) + ',' + f1(cy - y * Ro)).join(' ')}" fill="none" stroke="${COUL.orbite}" stroke-width="2" stroke-dasharray="2 4"/>`;
      // astre : disque, méridiens qui tournent avec lui, point fixe de l'équateur
      g += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Ra)}" fill="${fond}" stroke="${bord}" stroke-width="1.6"/>`;
      if (Ra > 14) for (let i = 0; i < 4; i++) { const b = rotA + i * Math.PI / 2; g += `<line x1="${f1(cx)}" y1="${f1(cy)}" x2="${f1(cx + Ra * Math.cos(b))}" y2="${f1(cy - Ra * Math.sin(b))}" stroke="${bord}" stroke-width="1" opacity=".45"/>`; }
      const bS = rotA + Math.PI / 2, stx = cx + Ra * Math.cos(bS), sty = cy - Ra * Math.sin(bS);
      if (astre === 'terre') {
        if (terrestre) g += `<line x1="${f1(cx)}" y1="${f1(cy)}" x2="${f1(cx + (Ro + 16) * Math.cos(bS))}" y2="${f1(cy - (Ro + 16) * Math.sin(bS))}" stroke="${COUL.a}" stroke-width="1.2" stroke-dasharray="3 4"/>`;
        g += `<circle cx="${f1(stx)}" cy="${f1(sty)}" r="${f1(5 * k)}" fill="${COUL.a}" stroke="#fff" stroke-width="1.5"/>`;
      }
      if (Ra > 26) g += etiq(cx, cy + 4, A().nom, { t: 13 * k, g: 800, c: '#16181d', a: 'middle' });
      else g += etiq(cx, cy + Ra + 16 * k, A().nom, { t: 13 * k, g: 800, c: '#16181d', a: 'middle' });
      // sens de rotation de l'astre (géocentrique)
      if (!terrestre && Ra > 20) g += arcFl(cx, cy, Ra + 8, 200, 250, bord, { lt: 7, ep: 1.5 });
      // cotes R et h (le long du rayon, du côté opposé au satellite)
      if (opt('cotes')) {
        const b = Math.atan2(cy - Sy, Sx - cx) + Math.PI + 0.5, ux = Math.cos(b), uy = -Math.sin(b), rr = Ro;   // cote h : orbite équatoriale seulement
        g += fl(cx, cy, cx + Ra * ux, cy + Ra * uy, '#16181d', { ep: 1.5, lt: 7 }) + etiq(cx + Ra * .5 * ux + 10, cy + Ra * .5 * uy + 14, 'R', { t: 13 * k, g: 800, c: '#16181d' });
        if (Ro - Ra > 24 && orbite === 'equat') g += fl(cx + Ra * ux, cy + Ra * uy, cx + rr * ux, cy + rr * uy, '#16181d', { ep: 1.5, lt: 7, double: true }) + etiq(cx + (Ra + rr) / 2 * ux - 14, cy + (Ra + rr) / 2 * uy + 4, 'h', { t: 14 * k, g: 800, c: '#16181d' });
      }
      // vecteurs (référentiel géocentrique) : directions projetées dans la vue de dessus,
      // tournées de off dans le référentiel terrestre (comme le satellite)
      {
        const tx3 = rot(-Math.sin(th), Math.cos(th) * Math.cos(incl)), nx3 = rot(-P3[0] / q.r, -P3[1] / q.r);
        const L = { v: 0.24 * mn, a: 0.15 * mn, F: 0.2 * mn * m / 5, u: 0.08 * mn };
        const vect = (d, long, coul, nom, ind, ep, cote, dec) => {
          // dec : décalage du point de départ le long de la vitesse (F⃗ et a⃗ ont la même direction)
          const x0 = Sx + (dec || 0) * tx3[0], y0 = Sy - (dec || 0) * tx3[1];
          const ex = x0 + d[0] * long, ey = y0 - d[1] * long, n = Math.hypot(d[0], d[1]) || 1;
          // nom à côté de la pointe, décalé perpendiculairement au trait (côté choisi)
          const px = -d[1] / n * cote, py = -d[0] / n * cote;
          return fl(x0, y0, ex, ey, coul, { ep, lt: 10 * k }) + vnom(ex + px * 16 * k, ey + py * 16 * k + 6, nom, ind, coul, (ind ? 14 : 17) * k, 'middle');
        };
        if (opt('frenet')) g += vect(tx3, L.u, '#16181d', 'u', 't', 2, -1) + vect(nx3, L.u, '#16181d', 'u', 'n', 2, -1);
        if (opt('F')) g += vect(nx3, L.F, COUL.F, 'F', '', 3, 1, opt('a') ? 5 : 0);
        if (opt('a')) g += vect(nx3, L.a, COUL.a, 'a', '', 3, -1, opt('F') ? -5 : 0);
        if (opt('v')) g += vect(tx3, L.v, COUL.v, 'v', '', 3, 1);
      }
      // satellite (orienté selon la vitesse)
      const ang = Math.atan2(-Math.cos(th) * Math.cos(incl), -Math.sin(th)) * 180 / Math.PI;
      g += `<g transform="translate(${f1(Sx)},${f1(Sy)}) rotate(${f1(ang + (terrestre ? -off * 180 / Math.PI : 0))})"><rect x="-13" y="-3.5" width="8" height="7" fill="#55585f"/><rect x="5" y="-3.5" width="8" height="7" fill="#55585f"/><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#16181d"/></g>`;
      // vue de côté (orbite inclinée) : y horizontal, z vertical
      if (orbite === 'incl') {
        const w = 130 * k, hh = 86 * k, x0 = W - w - 6, y0 = 26 * k, c2x = x0 + w / 2, c2y = y0 + hh / 2 + 6, s2 = (w / 2 - 12) / q.r;
        g += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(hh + 10)}" rx="8" fill="#fff" stroke="#dcd7e8"/>` + txt(x0 + 8, y0 + 14 * k, 'Vue de côté', { t: 11 * k, c: '#55585f', g: 700 });
        g += `<line x1="${f1(x0 + 6)}" y1="${f1(c2y)}" x2="${f1(x0 + w - 6)}" y2="${f1(c2y)}" stroke="${bord}" stroke-width="1" stroke-dasharray="3 3"/>`;
        g += `<line x1="${f1(c2x - (w / 2 - 12) * Math.cos(INCL))}" y1="${f1(c2y + (w / 2 - 12) * Math.sin(INCL))}" x2="${f1(c2x + (w / 2 - 12) * Math.cos(INCL))}" y2="${f1(c2y - (w / 2 - 12) * Math.sin(INCL))}" stroke="${COUL.orbite}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
        g += `<circle cx="${f1(c2x)}" cy="${f1(c2y)}" r="${f1(Math.max(4, A().R * s2))}" fill="${fond}" stroke="${bord}"/>`;
        g += `<circle cx="${f1(c2x + P3[1] * s2)}" cy="${f1(c2y - P3[2] * s2)}" r="4" fill="#16181d"/>` + txt(x0 + w - 8, c2y - 3, 'équateur', { t: 9 * k, c: bord, a: 'end' });
      }
      C.fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vue de dessus d'un satellite en orbite circulaire autour de ${A().nom === 'Soleil' ? 'du Soleil' : A().nom === 'Terre' ? 'la Terre' : A().nom} : la vitesse est tangente à l'orbite, l'accélération et la force de gravitation sont dirigées vers le centre de l'astre." font-family="${POLICE}">${g}</svg>`;
      valeurs(q);
    }

    /* ---------- bandeau de valeurs et horloge ---------- */
    function valeurs(q) {
      const cache = mode === 'cache';
      const T = q.T, Ttxt = cache ? '?' : duree(T);
      bande.innerHTML = `<span>h${NB}=${NB}<b>${fmtKm(h)}</b></span><span>r${NB}=${NB}R${NB}+${NB}h${NB}=${NB}<b>${q.r >= 1e9 ? sci(q.r / 1e3, 3) : fmt(Math.round(q.r / 1e3))}${NB}km</b></span>
        <span>v${NB}=${NB}<b>${cache ? '?' : cs(q.v / 1e3, 3) + NB + 'km·s<sup>−1</sup>'}</b></span><span>a${NB}=${NB}<b>${q.a >= 0.01 ? cs(q.a, 3) : sci(q.a, 3)}${NB}${MS2}</b></span>
        <span>F${NB}=${NB}<b>${q.F >= 1e4 ? sci(q.F, 3) : cs(q.F, 3)}${NB}N</b></span><span>T${NB}=${NB}<b>${Ttxt}</b></span>`;
      $('horloge').innerHTML = `t${NB}=${NB}<b>${t < 60 ? '0' + NB + 'min' : duree(t)}</b> <span class="sp-petit">(${astre === 'soleil' ? '1' + NB + 's' + NB + '↔' + NB + '5' + NB + 'jours' : '1' + NB + 's' + NB + '↔' + NB + '30' + NB + 'min'} à${NB}×${NB}1)</span>`;
    }

    /* ---------- v et T à trouver ---------- */
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => { mode = b.dataset.k; presser('mode', mode); trouverMaj(); dessiner(); }; });
    function trouverMaj() {
      const z = $('trouver');
      if (mode !== 'cache') { z.innerHTML = `<p class="sp-p">Passe en «${NB}À trouver${NB}»${NB}: v et T sont cachés, calcule-les avec les données du bandeau, v${NB}=${NB}${rac(fr('G M', 'r'))} et T${NB}=${NB}${fr('2π r', 'v')}.</p>`; return; }
      const q = grandeurs(), jours = astre === 'soleil', uT = jours ? 'jours' : 'h';
      z.innerHTML = `<div class="callout-accent sp-trouver"><p class="sp-p">${A().nom}${NB}: M${NB}=${NB}${sci(A().M, 3)}${NB}kg, <span class="sp-nobr">R${NB}=${NB}${fmtKm(A().R / 1e3)}</span>${NB}; G${NB}=${NB}6,67${NB}×${NB}10<sup>−11</sup>${NB}SI. On donne${NB}: v${NB}=${NB}${rac(fr('G M', 'r'))} et T${NB}=${NB}${fr('2π r', 'v')}.</p>
        <div class="ph-valeur"><span class="ph-lab">v${NB}=</span><span data-c="v"></span><span class="ph-unite">km·s<sup>−1</sup></span>${CALC}</div>
        <div class="ph-valeur"><span class="ph-lab">T${NB}=</span><span data-c="T"></span><span class="ph-unite">${uT}</span>${CALC}</div>
        <button type="button" class="btn-small" data-a="valT">Valider</button>
        <div data-a="retour" aria-live="polite"></div></div>`;
      const cv = SPL.champ({ signe: false, aria: 'Vitesse en kilomètres par seconde' }), cT = SPL.champ({ signe: false, aria: 'Période en ' + (jours ? 'jours' : 'heures') });
      z.querySelector('[data-c="v"]').appendChild(cv.el); z.querySelector('[data-c="T"]').appendChild(cT.el);
      const ret = z.querySelector('[data-a="retour"]');
      const dire = (hh, ok) => { ret.innerHTML = `<div class="${ok ? 'callout-success' : 'callout-danger'} sp-sim-msg-in">${hh}</div>`; ret.scrollIntoView({ block: 'nearest' }); };
      z.querySelector('[data-a="valT"]').onclick = () => {
        const v = SPL.lire(cv.input.value), T = SPL.lire(cT.input.value), vV = q.v / 1e3, TV = q.T / (jours ? 86400 : 3600);
        if (isNaN(v) || isNaN(T)) { dire('Écris deux nombres (avec une virgule si besoin).'); return; }
        const okv = SPL.proche(v, vV, .01), okT = SPL.proche(T, TV, .01);
        if (okv && okT) { vus.trouve = true; cv.desactiver(true); cT.desactiver(true); dire(`Juste${NB}! v${NB}=${NB}${cs(vV, 3)}${NB}km·s<sup>−1</sup> et T${NB}=${NB}${cs(TV, 3)}${NB}${uT}.`, true); verifier(); return; }
        const d = [];
        const hm = h * 1e3, vSansR = Math.sqrt(G * A().M / hm) / 1e3;
        if (!okv) d.push(SPL.proche(v, vSansR, .02) ? `v${NB}: r${NB}=${NB}R${NB}+${NB}h, la distance au centre de l'astre.` : SPL.proche(v, vV * vV, .03) || SPL.proche(v, vV * vV * 1e3, .03) ? `v${NB}: n'oublie pas la racine carrée.` : SPL.proche(v, vV * 1e3, .02) || SPL.proche(v, vV / Math.sqrt(1e3), .02) ? `v${NB}: calcule en m·s<sup>−1</sup> avec r en m, puis divise par 1${NB}000.` : `v${NB}=${NB}${rac(fr('G M', 'r'))}, r en m.`);
        if (!okT) d.push(SPL.proche(T, TV / (2 * Math.PI), .02) ? `T${NB}: n'oublie pas le facteur 2π.` : SPL.proche(T, q.T, .02) ? `T${NB}: tu as la valeur en secondes, convertis en ${uT}.` : `T${NB}=${NB}${fr('2π r', 'v')} en s (r en m, v en m·s<sup>−1</sup>), puis convertis en ${uT}.`);
        dire('<b>Pas encore.</b> ' + d.join(' '));
      };
    }

    /* ---------- animation ---------- */
    let tPrec = performance.now();
    function boucle(tt) {
      const dt = Math.min(0.05, (tt - tPrec) / 1000); tPrec = tt;
      if (enMarche) {
        t += dt * ECH[astre] * vit;
        if (ref === 'terre' && astre === 'terre') {
          // trace du satellite dans le référentiel terrestre (en unités du rayon de l'orbite)
          const q = grandeurs(), th = Math.PI / 2 + 2 * Math.PI * t / q.T, phi = 2 * Math.PI * t / ROT.terre, incl = orbite === 'incl' ? INCL : 0;
          const x = Math.cos(th), y = Math.sin(th) * Math.cos(incl);
          trace.push([x * Math.cos(-phi) - y * Math.sin(-phi), x * Math.sin(-phi) + y * Math.cos(-phi)]);
          if (trace.length > 900) trace.shift();
        }
        dessiner();
      }
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);

    /* ---------- défis ---------- */
    const terreGeo = () => astre === 'terre' && Math.abs(grandeurs().T - ROT.terre) < 600;
    const defis = SPL.defis($('zoneDefis'), [
      { t: `Change la masse m du satellite sans toucher à l'orbite. Les vecteurs ${V('v')} et ${V('a')}, la vitesse et la période changent-ils${NB}? Et ${V('F')}${NB}?`, ok: () => { const c = cle(); return Array.from(vus.masses).filter(x => x.startsWith(c + '|')).length >= 2; }, preparer: () => C.onglet('regl') },
      { t: `L'ISS est à h${NB}=${NB}400${NB}km au-dessus de la Terre. Règle cette altitude${NB}: combien de temps met-elle pour faire le tour de la Terre${NB}?`, ok: () => astre === 'terre' && h === 400, preparer: () => { if (astre !== 'terre') choisirAstre('terre'); C.onglet('regl'); } },
      { t: `Passe dans le référentiel terrestre et trouve l'altitude d'un satellite qui reste toujours au-dessus du point marqué de l'équateur (orbite équatoriale).`, ok: () => terreGeo() && orbite === 'equat' && ref === 'terre', preparer: () => { if (astre !== 'terre') choisirAstre('terre'); orbite = 'equat'; presser('orb', 'equat'); choisirRef('terre'); C.onglet('regl'); } },
      { t: `Note la période T, puis double le rayon r de l'orbite (r${NB}=${NB}R${NB}+${NB}h, pas l'altitude). Par combien T est-elle multipliée${NB}?`, ok: () => { const n = vus.r.length; if (!n) return false; const [as, r2] = vus.r[n - 1]; return vus.r.some(([a1, r1]) => a1 === as && Math.abs(r2 / r1 - 2) < 0.01); }, preparer: () => C.onglet('regl') },
      { t: `Avec la même période qu'au défi 3, incline toi-même l'orbite (onglet Vue), puis observe la trace du satellite dans le référentiel terrestre.`, ok: () => terreGeo() && orbite === 'incl' && ref === 'terre', preparer: () => { if (astre !== 'terre') choisirAstre('terre'); choisirRef('terre'); changement(); C.onglet('vue'); },
        question: { q: `Laisse le satellite faire au moins un tour. Reste-t-il au-dessus du même point de la Terre${NB}?`, choix: [{ id: 'oui', t: 'oui' }, { id: 'non', t: 'non' }], bonne: 'non', indice: `Sa période est bien de 24${NB}h, mais regarde la trace et la vue de côté${NB}: le satellite passe-t-il au nord et au sud de l'équateur${NB}?` } },
      { t: `À la même altitude h${NB}=${NB}1${NB}000${NB}km, compare la vitesse d'un satellite autour de la Terre et autour de Jupiter. Pourquoi est-elle plus grande autour de Jupiter${NB}?`, ok: () => vus.h1000.has('terre') && vus.h1000.has('jupiter'), preparer: () => C.onglet('regl') },
      { t: `Onglet Valeurs${NB}: passe en «${NB}À trouver${NB}» et calcule la vitesse et la période du satellite.`, ok: () => vus.trouve, preparer: () => C.onglet('val') }
    ], {
      bilan: `Tous les défis sont réussis${NB}! Ouvre le Bilan.`,
      cle: 'satellites-planetes-defis-1',
      surChangement: (l, ouverts) => {
        if (!l.length) { C.message(`Orbite inclinée${NB}: observe la trace pendant un tour, puis réponds à la question du défi ${ouverts[0] + 1} (onglet Défis).`, 'ok'); return; }
        const q = grandeurs(), msg = {
          0: `Seule la force F${NB}=${NB}m${NB}a change${NB}: a, v et T ne dépendent pas de la masse du satellite.`,
          1: `T${NB}≈${NB}${duree(q.T)}${NB}: l'ISS fait environ 16 tours de la Terre par jour, à ${cs(q.v / 1e3, 3)}${NB}km·s<sup>−1</sup>.`,
          2: `Satellite géostationnaire${NB}: T${NB}=${NB}${duree(q.T)}, la période de rotation de la Terre, à h${NB}≈${NB}${fmtKm(h)}.`,
          3: `T est multipliée par 2${rac('2')}${NB}≈${NB}2,83${NB}: T${NB}<sup>2</sup> est proportionnelle à r${NB}<sup>3</sup>.`,
          4: `Non${NB}: sur une orbite inclinée, il passe au nord puis au sud de l'équateur. Un satellite géostationnaire est forcément dans le plan de l'équateur.`,
          5: `Jupiter est beaucoup plus massive (et plus grosse)${NB}: v${NB}=${NB}${rac(fr('G M', 'r'))} est plus grande.`,
          6: 'Bravo, tu sais calculer v et T.'
        };
        C.message(msg[l[l.length - 1]], 'ok');
      }
    });
    function verifier() {
      if (h === 1000) vus.h1000.add(astre);
      vus.masses.add(cle() + '|' + m);
      defis.verifier({});
    }
    const ong = C.onglet;
    C.onglet = id => { ong(id); setTimeout(dessiner, 0); };
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => C.onglet(b.dataset.o); });
    addEventListener('resize', dessiner);
    majLire(); choisirRef('geo'); trouverMaj(); RM.lire();
    majAltitude(800);
  }

  SPL.simOrbite = simOrbite;
})();
