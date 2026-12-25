/* ============================================================
   Figures de l'application « Thermodynamique » (cours, séries, fiches, exercices).
   Toutes en SVG, dessinées à la largeur disponible (TH.fig) ; couleurs : TH.COUL
   (attributs de présentation, comme VEC.C) ; jamais le vert ni le rouge du juste / faux.

   GAZ
   TH.echelles(o)        échelles Kelvin et Celsius côte à côte (T = θ + 273,15) ; o.marque : θ mis en valeur
   TH.enceinte(o)        une ou deux enceintes de gaz (particules, flèches de vitesse, chocs sur la paroi)
                         o = { cas: [{ titre, n (particules), v (longueur des flèches), choc }], aria }
   TRANSFERTS
   TH.modes()            les trois modes de transfert (repris de transferts-thermiques/, mis à niveau)
   TH.bilan(o)           schéma du système et de l'extérieur, flèches des transferts W et Q
                         o = { systeme, echanges: [{ nom (HTML), type 'W' | 'Q', avec (partenaire), recu (vrai : vers
                               le système), signe (texte écrit : '> 0', '< 0', '') }], aria }
   TH.paroiExplo(zone, o, api), TH.outilParoi(o), TH.partieParoi(o)
                         paroi réglable (e, matériau, S, températures), R_th = e / (λS) et Φ = (T_c − T_f) / R_th
                         (reprise de transferts-thermiques/modules/tt.js, mise à niveau : notations du cours de Tle)
   TH.paroiCouches(o)    paroi en couches accolées (exercices) : o = { couches: [{ nom, motif, R }], chaud, froid, sens }
   TERRE
   TH.disque()           la Terre intercepte le rayonnement solaire sur un disque de rayon R_T
   TH.sphere()           le même rayonnement réparti sur la sphère 4πR_T²
   TH.spectre()          spectre du rayonnement d'un corps noir à deux températures
   TH.bilanRadiatif()    bilan radiatif du système {Terre + atmosphère} (100 %, 30 %, 20 %, 50 %, 70 %)
   NEWTON
   TH.courbeNewton(o)    T(t) = (T0 − Tth) e^(−t/τ) + Tth en unités réduites : o = { rechauffe, tangente, pourcent }
   TH.courbeT(o)         courbe chiffrée : o = { T0, Tth, tau, tMax, pasT, pasY, yMin, yMax, tangente, unite }
   TH.tasse(T, Tth)      petite tasse (couleur selon la température, vapeur si chaude)
   ============================================================ */
(function () {
  'use strict';
  const TH = window.TH;
  const { fmt, cs, fig, outil, el, fr, f1, fl, COUL, ENCRE, ENCRE2, ENCRE3, POLICE, boutonValider, secouer, graphe, ex } = TH;
  const t = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${s}</text>`; };

  /* ============================================================
     ÉCHELLES DE TEMPÉRATURE (reprises de transferts-thermiques, T = θ + 273,15)
     ============================================================ */
  function echelles(o) {
    o = o || {};
    const reperes = [[-273.15, 'zéro absolu'], [0, 'l\'eau gèle'], [20, 'température ambiante'], [100, 'l\'eau bout']];
    if (o.marque != null && !reperes.some(r => r[0] === o.marque)) reperes.push([o.marque, o.nomMarque || '', true]);
    return fig(W => {
      const L = Math.min(W, 460), x0 = (W - L) / 2, xK = x0 + 82, xC = x0 + L - 96, h = 300, haut = 46, bas = 20;
      const y = v => haut + (100 - v) / 373.15 * (h - haut - bas);
      let s = `<text x="${xK}" y="22" text-anchor="middle" class="th-ech-titre">T (K)</text><text x="${xC}" y="22" text-anchor="middle" class="th-ech-titre">θ (°C)</text>`;
      s += `<line x1="${xK}" y1="${haut - 12}" x2="${xK}" y2="${h - bas + 6}" class="th-ech-axe"/><line x1="${xC}" y1="${haut - 12}" x2="${xC}" y2="${h - bas + 6}" class="th-ech-axe"/>`;
      s += `<path d="M${xK - 5},${haut - 6} L${xK},${haut - 16} L${xK + 5},${haut - 6} Z M${xC - 5},${haut - 6} L${xC},${haut - 16} L${xC + 5},${haut - 6} Z" class="th-ech-pointe"/>`;
      reperes.forEach(([v, nom, fort]) => {
        const yy = y(v);
        s += `<line x1="${xK}" y1="${yy}" x2="${xC}" y2="${yy}" class="${fort ? 'th-ech-marque' : 'th-ech-lien'}"/>`;
        s += `<line x1="${xK - 6}" y1="${yy}" x2="${xK + 6}" y2="${yy}" class="th-ech-axe"/><line x1="${xC - 6}" y1="${yy}" x2="${xC + 6}" y2="${yy}" class="th-ech-axe"/>`;
        s += `<text x="${xK - 10}" y="${yy + 5}" text-anchor="end" class="th-ech-val${fort ? ' fort' : ''}">${fmt(+(v + 273.15).toFixed(2))} K</text>`;
        s += `<text x="${xC + 10}" y="${yy + 5}" class="th-ech-val${fort ? ' fort' : ''}">${fmt(v)} °C</text>`;
        if (nom) s += `<text x="${(xK + xC) / 2}" y="${yy - 6}" text-anchor="middle" class="th-ech-nom">${nom}</text>`;
      });
      return `<svg viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="Échelles Kelvin et Celsius côte à côte : 0 K = −273,15 °C ; 273,15 K = 0 °C ; 373,15 K = 100 °C">${s}</svg>`;
    });
  }

  /* ============================================================
     ENCEINTE DE GAZ : particules et flèches de vitesse (tirage fixe)
     ============================================================ */
  // tirage pseudo-aléatoire reproductible (la figure ne change pas à chaque dessin)
  function aleas(graine) { let a = graine; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
  function enceinte(o) {
    o = o || {};
    const cas = o.cas || [{ titre: '', n: 18, v: 14 }];
    return fig(W => {
      const n = cas.length, larg = Math.min(W, n * 250), w = larg / n, H = 210 + (cas.some(c => /, /.test(c.legende || '')) ? 14 : 0);
      let s = '';
      cas.forEach((c, k) => {
        const x0 = k * w + 14, bw = w - 28, y0 = 30, bh = 140, al = aleas(7 + k * 13);
        s += `<rect x="${f1(x0)}" y="${y0}" width="${f1(bw)}" height="${bh}" rx="6" fill="${COUL.fond}" stroke="${ENCRE}" stroke-width="2.2"/>`;
        if (c.titre) s += t(x0 + bw / 2, 20, c.titre, { a: 'middle', t: 13, c: ENCRE, g: 800 });
        for (let i = 0; i < c.n; i++) {
          const x = x0 + 12 + al() * (bw - 24), y = y0 + 12 + al() * (bh - 24), a = al() * 2 * Math.PI, L = c.v * (.6 + .8 * al());
          s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${c.r || 4.2}" fill="${COUL.T}"/>`;
          if (L > 2) s += fl(x + 5 * Math.cos(a), y + 5 * Math.sin(a), x + (5 + L) * Math.cos(a), y + (5 + L) * Math.sin(a), ENCRE2, { ep: 1.3, lt: 6 });
        }
        // chocs sur la paroi : petites étoiles sur le bord
        (c.chocs || []).forEach(([u, cote]) => {
          const px = cote === 'g' ? x0 : cote === 'd' ? x0 + bw : x0 + u * bw, py = cote === 'h' ? y0 : cote === 'b' ? y0 + bh : y0 + u * bh;
          s += `<g stroke="${COUL.Tth}" stroke-width="2" stroke-linecap="round">${[0, 1, 2, 3].map(j => { const b = j * Math.PI / 4; return `<line x1="${f1(px - 6 * Math.cos(b))}" y1="${f1(py - 6 * Math.sin(b))}" x2="${f1(px + 6 * Math.cos(b))}" y2="${f1(py + 6 * Math.sin(b))}"/>`; }).join('')}</g>`;
        });
        // légende : une ligne par information (sinon elle est coupée au bord de la figure)
        if (c.legende) c.legende.split(/(?<=,) /).forEach((l, j) => { s += t(x0 + bw / 2, y0 + bh + 22 + 15 * j, l, { a: 'middle', t: 12 }); });
      });
      return `<svg viewBox="0 0 ${f1(larg)} ${H}" width="${f1(larg)}" height="${H}" class="th-figure th-fig-nat" role="img" aria-label="${o.aria || 'Gaz dans une enceinte : particules en mouvement désordonné'}">${s}</svg>`;
    });
  }

  /* ============================================================
     LES TROIS MODES DE TRANSFERT THERMIQUE (repris de transferts-thermiques/modules/tt.js)
     Mise à niveau : feu de camp (exemple du cours) en légende, onde amortie du rayonnement.
     ============================================================ */
  function pointe(x, y, a, cls) {
    const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), L = 9, l = 4.5;
    const p = [[x, y], [x - L * c - l * s, y - L * s + l * c], [x - L * c + l * s, y - L * s - l * c]];
    return `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" class="${cls || 'th-md-pointe'}"/>`;
  }
  const main = (x, y) => `<g class="th-md-main"><rect x="${x}" y="${y}" width="34" height="26" rx="11"/><ellipse cx="${x + 13}" cy="${y + 2}" rx="11" ry="5"/>` +
    `<path d="M${x + 14},${y + 10} h16 M${x + 14},${y + 15} h17 M${x + 14},${y + 20} h15"/></g><text x="${x + 17}" y="${y + 42}" text-anchor="middle" class="th-md-mot">main</text>`;
  const flamme = (x, y) => `<path d="M${x},${y} C${x - 13},${y - 14} ${x - 6},${y - 26} ${x},${y - 38} C${x + 6},${y - 26} ${x + 13},${y - 14} ${x},${y} Z" class="th-md-flamme"/><path d="M${x},${y - 3} C${x - 6},${y - 10} ${x - 3},${y - 17} ${x},${y - 22} C${x + 3},${y - 17} ${x + 6},${y - 10} ${x},${y - 3} Z" class="th-md-flamme2"/>`;
  function modes() {
    const cases = [
      { t: 'Conduction', d: ['par contact, de proche en proche,', 'sans transport de matière'], s:
        `<rect x="26" y="62" width="128" height="10" rx="3" class="th-md-tige"/>${flamme(40, 112)}<rect x="31" y="112" width="18" height="14" rx="2" class="th-md-bloc"/>${main(148, 54)}` +
        [62, 92, 122].map(x => `<line x1="${x}" y1="48" x2="${x + 20}" y2="48" class="th-md-fl"/>${pointe(x + 22, 48, 0)}`).join('') },
      { t: 'Convection', d: ['mouvement d\'ensemble', 'du fluide (l\'air chaud monte)'], s:
        `<rect x="34" y="100" width="66" height="30" rx="4" class="th-md-bloc"/>${[44, 56, 68, 80, 90].map(x => `<line x1="${x}" y1="104" x2="${x}" y2="126" class="th-md-trait"/>`).join('')}` +
        `<path d="M58,94 C54,60 62,34 96,30 C130,26 152,46 150,82" class="th-md-fl"/>${pointe(149.9, 86, 91)}` +
        `<path d="M150,96 C148,122 128,134 108,130" class="th-md-fl tirets"/>${pointe(104, 130.5, 186.5)}` +
        `<text x="96" y="22" text-anchor="middle" class="th-md-mot">air chaud</text><text x="160" y="118" class="th-md-mot">froid</text>` },
      { t: 'Rayonnement', d: ['onde électromagnétique,', 'même dans le vide'], s:
        `<circle cx="42" cy="66" r="17" class="th-md-soleil"/>${Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return `<line x1="${f1(42 + 22 * Math.cos(a))}" y1="${f1(66 + 22 * Math.sin(a))}" x2="${f1(42 + 30 * Math.cos(a))}" y2="${f1(66 + 30 * Math.sin(a))}" class="th-md-trait"/>`; }).join('')}` +
        // onde amortie sur sa fin : le trait arrive horizontal, dans l'axe de la pointe
        [44, 66, 88].map(y => { let d = `M80,${y}`; for (let x = 80; x < 136; x += 4) d += ` L${x + 4},${(y + 4 * Math.min(1, (132 - x) / 10) * Math.sin((x + 4 - 80) / 28 * 2 * Math.PI)).toFixed(1)}`; return `<path d="${d}" class="th-md-fl"/>${pointe(142, y, 0)}`; }).join('') + main(150, 54) },
    ];
    return fig(W => {
      const large = W >= 540;
      const vw = large ? 600 : 200, vh = large ? 196 : 588;
      const larg = large ? W : Math.min(W, 300), haut = Math.round(larg * vh / vw);
      const g = cases.map((c, k) => `<g transform="translate(${large ? k * 200 : 0},${large ? 0 : k * 196})">${c.s}` +
        `<text x="100" y="156" text-anchor="middle" class="th-md-t">${c.t}</text>${c.d.map((l, i) => `<text x="100" y="${173 + i * 14}" text-anchor="middle" class="th-md-d">${l}</text>`).join('')}</g>`).join('');
      return `<svg viewBox="0 0 ${vw} ${vh}" width="${larg}" height="${haut}" role="img" aria-label="Les trois modes de transfert thermique : conduction dans une tige chauffée, convection de l'air au-dessus d'un radiateur, rayonnement du Soleil">${g}</svg>`;
    }, 'th-fig-modes');
  }

  /* ============================================================
     SYSTÈME ET EXTÉRIEUR : flèches des transferts W et Q
     Le système au centre ; chaque partenaire dans une case autour (gauche, droite, haut, bas) ;
     la flèche va du partenaire vers le système (énergie reçue, comptée > 0) ou l'inverse.
     ============================================================ */
  function bilan(o) {
    return fig(W => bilanSVG(Math.min(W, 520), o));
  }
  function bilanSVG(L, o) {
    const ech = o.echanges || [], places = o.places || ['g', 'd', 'b', 'h'];
    // hauteur ajustée : de la place au-dessus / en dessous seulement s'il y a un partenaire en haut / en bas
    const pl0 = ech.map((e, k) => e.place || places[k]), sh = 58;
    const haut = pl0.indexOf('h') !== -1 ? 88 : 24, bas = pl0.indexOf('b') !== -1 ? 88 : 24;
    // largeur étroite (téléphone, correction) : système plus étroit, étiquettes au-dessus des flèches
    const etroit = L < 380;
    const cx = L / 2, cy = haut + sh / 2, H = haut + sh + bas, sw = etroit ? Math.max(76, L * .27) : Math.min(150, L * .34);
    let s = `<rect x="${f1(cx - sw / 2)}" y="${f1(cy - sh / 2)}" width="${f1(sw)}" height="${sh}" rx="14" fill="${COUL.systeme}" stroke="${COUL.T}" stroke-width="2.4"/>`;
    s += t(cx, cy - 4, 'système', { a: 'middle', t: 11, c: ENCRE2 }) + t(cx, cy + 14, o.systeme || '', { a: 'middle', t: 13, c: ENCRE, g: 800 });
    ech.forEach((e, k) => {
      const pl = e.place || places[k];
      const pw = Math.min(118, (L - sw) / 2 - (etroit ? 26 : 34)), ph = 40;
      let px, py, a1, a2;
      if (pl === 'g') { px = 4; py = cy - ph / 2; a1 = [px + pw, cy]; a2 = [cx - sw / 2, cy]; }
      else if (pl === 'd') { px = L - 4 - pw; py = cy - ph / 2; a1 = [px, cy]; a2 = [cx + sw / 2, cy]; }
      else if (pl === 'b') { px = cx - pw / 2; py = H - ph - 4; a1 = [cx, py]; a2 = [cx, cy + sh / 2]; }
      else { px = cx - pw / 2; py = 4; a1 = [cx, py + ph]; a2 = [cx, cy - sh / 2]; }
      s += `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${ph}" rx="10" fill="#ffffff" stroke="${ENCRE3}" stroke-width="1.4"/>`;
      // taille du nom du partenaire réduite s'il ne tient pas dans sa boîte
      const tp = Math.min(11.5, (pw - 6) / (String(e.avec).length * .56));
      s += t(px + pw / 2, py + ph / 2 + 4, e.avec, { a: 'middle', t: f1(tp), c: ENCRE, g: 700 });
      const coul = e.type === 'W' ? COUL.W : COUL.Q;
      const [d, f] = e.recu ? [a1, a2] : [a2, a1];
      if (e.recu != null) s += fl(d[0], d[1], f[0], f[1], coul, { ep: 2.6, lt: 11 });
      else s += `<line x1="${f1(a1[0])}" y1="${f1(a1[1])}" x2="${f1(a2[0])}" y2="${f1(a2[1])}" stroke="${ENCRE3}" stroke-width="1.4" stroke-dasharray="4 4"/>`;
      const mx = (a1[0] + a2[0]) / 2, my = (a1[1] + a2[1]) / 2, vert = pl === 'h' || pl === 'b';
      s += t(mx + (vert ? 10 : 0), my + (vert ? 4 : etroit ? -26 : -9), `${e.nom}${e.signe ? ' ' + e.signe : ''}`, { a: vert ? 'start' : 'middle', t: 13, c: coul, g: 800 });
    });
    return `<svg viewBox="0 0 ${f1(L)} ${H}" width="${f1(L)}" height="${H}" class="th-figure th-fig-nat" role="img" aria-label="${o.aria || 'Système et extérieur : transferts d\'énergie'}">${s}</svg>`;
  }

  /* ============================================================
     PAROI RÉGLABLE (reprise de transferts-thermiques/modules/tt.js, paroiExplo)
     Mise à niveau : notations du cours de Terminale (T_c, T_f, R_th), températures en °C
     et écart en K ; plusieurs exemplaires possibles dans la page.
     o = { e (m), mat, S (m²), Tc, Tf (°C), mats: [clés de MATERIAUX], fixe: ['e', 'mat', 'S', 'T'],
           cible(etat) → vrai si l'objectif est atteint, diag(etat), montre: { … } (état de la réponse) }
     ============================================================ */
  const MATERIAUX = {
    beton: { nom: 'béton', lam: 1.75, motif: 'beton' },
    brique: { nom: 'brique', lam: 0.84, motif: 'brique' },
    verre: { nom: 'verre', lam: 1.0, motif: 'verre' },
    bois: { nom: 'bois', lam: 0.15, motif: 'bois' },
    laine: { nom: 'laine de verre', lam: 0.035, motif: 'isolant' },
    poly: { nom: 'polystyrène extrudé', lam: 0.033, motif: 'isolant' },
    liege: { nom: 'liège expansé', lam: 0.042, motif: 'isolant' },
  };
  function paroiExplo(zone, o, api) {
    const mats = o.mats || ['beton', 'brique', 'bois', 'laine', 'poly'];
    const fixe = o.fixe || [];
    const et = { e: o.e || 0.2, mat: o.mat || mats[0], S: o.S || 10, Tc: o.Tc == null ? 19 : o.Tc, Tf: o.Tf == null ? 5 : o.Tf };
    let fige = false, largeur = 0;
    const calc = () => {
      const lam = MATERIAUX[et.mat].lam, R = et.e / (lam * et.S), dT = et.Tc - et.Tf;
      return { lam, R, dT, phi: dT / R };
    };
    const k0 = 14 / Math.max(Math.abs(calc().phi), 1e-9);      // épaisseur de la flèche au départ : 14 px
    const d = el('div', 'th-ex');
    const reglage = (cle, nom) => fixe.indexOf(cle === 'Tc' || cle === 'Tf' ? 'T' : cle) !== -1 ? '' : `<div class="th-ex-b"><span class="th-ex-nom">${nom}</span>
      <button type="button" class="th-ex-pas" data-k="${cle}" data-p="-1" aria-label="${nom} : diminuer">−</button>
      <output class="th-ex-v" data-v="${cle}"></output>
      <button type="button" class="th-ex-pas" data-k="${cle}" data-p="1" aria-label="${nom} : augmenter">+</button></div>`;
    d.innerHTML = `<div class="th-ex-fig"></div><div class="th-ex-res" aria-live="polite"></div>
      <div class="th-ex-cmd">${reglage('e', 'Épaisseur e')}${reglage('S', 'Surface S')}${reglage('Tc', 'Côté chaud')}${reglage('Tf', 'Côté froid')}</div>
      ${fixe.indexOf('mat') !== -1 ? '' : `<div class="th-ex-mats" role="group" aria-label="Matériau de la paroi">${mats.map(m => `<button type="button" class="th-ex-mat" data-m="${m}">${MATERIAUX[m].nom}<small>λ = ${fmt(MATERIAUX[m].lam)}</small></button>`).join('')}</div>`}`;
    zone.appendChild(d);
    const figZ = d.querySelector('.th-ex-fig'), res = d.querySelector('.th-ex-res');
    const bVal = api && o.cible ? boutonValider(zone) : null;
    // pas des réglages (e en cm de 1 à 50 cm ; S de 1 à 40 m² ; températures de −20 à 40 °C, côté chaud au-dessus du côté froid)
    const pas = {
      e: p => { const cm = Math.round(et.e * 100); et.e = Math.max(1, Math.min(50, cm + p)) / 100; },
      S: p => { et.S = Math.max(1, Math.min(40, et.S + p)); },
      Tc: p => { et.Tc = Math.max(et.Tf + 1, Math.min(40, et.Tc + p)); },
      Tf: p => { et.Tf = Math.max(-20, Math.min(et.Tc - 1, et.Tf + p)); },
    };
    function dessiner() {
      const W = Math.round(figZ.clientWidth) || 320;
      largeur = W;
      const c = calc(), H = 156, mid = 82;
      const ep = 10 + et.e * 100 / 50 * Math.max(60, W - 210);       // largeur du mur à l'écran (proportionnelle à e)
      const xm = (W - ep) / 2;
      const mur = `<rect x="${f1(xm)}" y="18" width="${f1(ep)}" height="${H - 46}" class="th-ex-mur m-${MATERIAUX[et.mat].motif}"/>`;
      let s = `<text x="${f1(xm + ep / 2)}" y="${H - 12}" text-anchor="middle" class="th-ex-t">${MATERIAUX[et.mat].nom} · e = ${fmt(Math.round(et.e * 100))} cm</text>`;
      s += `<text x="10" y="30" class="th-ex-t">côté chaud</text><text x="10" y="50" class="th-ex-tv">${fmt(et.Tc)} °C</text>`;
      s += `<text x="${W - 10}" y="30" text-anchor="end" class="th-ex-t">côté froid</text><text x="${W - 10}" y="50" text-anchor="end" class="th-ex-tv">${fmt(et.Tf)} °C</text>`;
      const w = c.phi * k0, trop = w > 44, ww = Math.max(1.5, Math.min(44, w));
      const x1 = 16, x2 = W - 16 - ww;
      s += `<line x1="${x1}" y1="${mid}" x2="${f1(x2)}" y2="${mid}" class="th-ex-flux" stroke-width="${f1(ww)}"/>`;
      const lp = Math.max(14, ww * 1.2), hp = Math.max(9, ww * .95 + 6);
      s += `<polygon points="${f1(x2)},${f1(mid - hp)} ${f1(x2 + lp)},${mid} ${f1(x2)},${f1(mid + hp)}" class="th-ex-pointe"/>`;
      s += `<text x="10" y="${f1(mid + Math.max(ww / 2, 8) + 18)}" class="th-ex-t2">Φ${trop ? ' (flèche limitée)' : ''}</text>`;
      s += mur;
      figZ.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Paroi de ${MATERIAUX[et.mat].nom}, épaisseur ${fmt(Math.round(et.e * 100))} cm ; flux thermique du côté chaud vers le côté froid">${s}</svg>`;
      const v = (cle, x) => { const y = d.querySelector(`[data-v="${cle}"]`); if (y) y.innerHTML = x; };
      v('e', `${fmt(Math.round(et.e * 100))} cm`); v('S', `${fmt(et.S)} m<sup>2</sup>`); v('Tc', `${fmt(et.Tc)} °C`); v('Tf', `${fmt(et.Tf)} °C`);
      d.querySelectorAll('.th-ex-mat').forEach(b => { const on = b.dataset.m === et.mat; b.classList.toggle('actif', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      res.innerHTML = `<span>λ = <b>${fmt(c.lam)}</b> W·m<sup>−1</sup>·K<sup>−1</sup></span><span>R<sub>th</sub> = ${fr('e', 'λ S')} = <b>${cs(c.R, 3)}</b> K·W<sup>−1</sup></span>` +
        `<span>T<sub>c</sub> − T<sub>f</sub> = <b>${fmt(c.dT)}</b> K</span><span>Φ = ${fr('T<sub>c</sub> − T<sub>f</sub>', 'R<sub>th</sub>')} = <b>${cs(c.phi, 3)}</b> W</span>`;
    }
    d.querySelectorAll('.th-ex-pas').forEach(b => {
      b.onclick = () => {
        if (fige || (api && api.fini())) return;
        pas[b.dataset.k](+b.dataset.p);
        if (api) api.effacer();
        dessiner();
      };
    });
    d.querySelectorAll('.th-ex-mat').forEach(b => {
      b.onclick = () => {
        if (fige || (api && api.fini())) return;
        et.mat = b.dataset.m;
        if (api) api.effacer();
        dessiner();
      };
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (Math.round(figZ.clientWidth) !== largeur) dessiner(); }).observe(figZ);
    dessiner();
    function figer() {
      fige = true;
      d.querySelectorAll('button').forEach(b => { b.disabled = true; });
      if (bVal) bVal.fermer();
      dessiner();
    }
    if (bVal) {
      bVal.onclick = () => {
        if (fige || api.fini()) return;
        const c = Object.assign({}, et, calc());
        if (o.cible(c)) { figer(); api.reussi(); return; }
        api.erreur(o.diag ? o.diag(c) : 'Ce n\'est pas encore le résultat demandé.');
        secouer(figZ);
      };
    }
    return { montrer() { if (o.montre) Object.assign(et, o.montre); figer(); }, etat: et };
  }
  const partieParoi = o => ({ type: 'perso', q: o.q, solution: o.solution, monter: (zone, api) => paroiExplo(zone, o, api) });
  const outilParoi = o => outil(div => paroiExplo(div, o || {}, null));

  /* Paroi en couches accolées (schéma de l'exercice) : côté chaud à droite ou à gauche, flèche Φ */
  function paroiCouches(o) {
    return fig(W => {
      const L = Math.min(W, 460), H = 170, n = o.couches.length, cw = 62, x0 = (L - n * cw) / 2;
      const fond = { beton: '#dfdbd2', isolant: '#f3e6a6', platre: '#ebe8e1', verre: '#e2eef3', bois: '#e8d9b8' };
      let s = '';
      o.couches.forEach((c, k) => {
        const x = x0 + k * cw;
        s += `<rect x="${f1(x)}" y="22" width="${cw}" height="110" fill="${fond[c.motif] || '#ebe8e1'}" stroke="${ENCRE}" stroke-width="1.6"/>`;
        s += t(x + cw / 2, 16, c.nom, { a: 'middle', t: 11, c: ENCRE, g: 700 });
        if (c.R) s += t(x + cw / 2, 80, c.R, { a: 'middle', t: 12, c: ENCRE, g: 800 });
      });
      const gauche = o.chaud === 'g';
      s += t(8, 62, gauche ? o.nomChaud || 'intérieur' : o.nomFroid || 'extérieur', { t: 12, c: ENCRE, g: 700 });
      s += t(8, 80, gauche ? o.Tc : o.Tf, { t: 13, c: gauche ? COUL.chaud : COUL.froid, g: 800 });
      s += t(L - 8, 62, gauche ? o.nomFroid || 'extérieur' : o.nomChaud || 'intérieur', { a: 'end', t: 12, c: ENCRE, g: 700 });
      s += t(L - 8, 80, gauche ? o.Tf : o.Tc, { a: 'end', t: 13, c: gauche ? COUL.froid : COUL.chaud, g: 800 });
      const xa = gauche ? x0 - 30 : x0 + n * cw + 30, xb = gauche ? x0 + n * cw + 30 : x0 - 30;
      s += fl(xa, 150, xb, 150, COUL.Q, { ep: 2.6, lt: 11 }) + t((xa + xb) / 2, 166, 'Φ', { a: 'middle', t: 13, c: COUL.Q, g: 800 });
      return `<svg viewBox="0 0 ${L} ${H + 4}" width="${L}" height="${H + 4}" class="th-figure th-fig-nat" role="img" aria-label="${o.aria || 'Paroi en couches accolées, flux thermique du côté chaud vers le côté froid'}">${s}</svg>`;
    });
  }

  /* ============================================================
     TERRE : disque intercepteur, sphère, spectre du corps noir, bilan radiatif
     ============================================================ */
  function rayons(x1, x2, ys, coul) { return ys.map(y => fl(x1, y, x2, y, coul, { ep: 1.8, lt: 8 })).join(''); }
  function disque() {
    return fig(W => {
      const L = Math.min(W, 460), H = 200, cx = L * .32, cy = 100, r = 62;
      let s = `<circle cx="${f1(cx)}" cy="${cy}" r="${r}" fill="#cfe3ea" stroke="${ENCRE}" stroke-width="1.6"/>`;
      s += `<path d="M${f1(cx - 40)},${cy - 30} q18,-14 34,-2 q12,10 2,22 q-14,10 -30,-4 Z M${f1(cx + 6)},${cy + 18} q16,-6 26,6 q-6,18 -24,10 Z" fill="#b9d3a6"/>`;
      // disque de rayon R_T, vu de biais (ellipse), entre la Terre et le Soleil
      const xd = L * .62;
      s += `<ellipse cx="${f1(xd)}" cy="${cy}" rx="14" ry="${r}" fill="#f3f1ec" stroke="${ENCRE2}" stroke-width="1.4"/>`;
      s += fl(xd, cy, xd, cy - r + 2, ENCRE, { ep: 1.4, lt: 7 }) + t(xd + 18, cy - r / 2, 'R<tspan font-size="9" dy="3">T</tspan>', { t: 13, c: ENCRE, g: 800 });
      s += rayons(L - 6, xd + 18, [cy - 50, cy - 25, cy, cy + 25, cy + 50], COUL.soleil);
      s += t(L - 6, 20, 'rayonnement solaire', { a: 'end', t: 11.5, c: ENCRE2 }) + t(L - 6, 36, 'p<tspan font-size="9" dy="3">s</tspan><tspan dy="-3"> = 1,36 × 10³ W·m⁻²</tspan>', { a: 'end', t: 12, c: ENCRE, g: 700 });
      s += t(xd, H - 6, 'disque S = πR<tspan font-size="9" dy="3">T</tspan><tspan dy="-3">²</tspan>', { a: 'middle', t: 12, c: ENCRE, g: 700 }) + t(cx, H - 6, 'Terre', { a: 'middle', t: 12, c: ENCRE, g: 700 });
      return `<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="th-figure th-fig-nat" class="th-figure th-fig-nat" role="img" aria-label="Le rayonnement solaire arrive sur la Terre comme sur un disque de rayon R_T perpendiculaire aux rayons">${s}</svg>`;
    });
  }
  function sphere() {
    return fig(W => {
      const L = Math.min(W, 420), H = 190, cx = L * .38, cy = 95, r = 62;
      let s = `<circle cx="${f1(cx)}" cy="${cy}" r="${r}" fill="#cfe3ea" stroke="${ENCRE}" stroke-width="1.6"/>`;
      s += `<path d="M${f1(cx - r)},${cy} a${r},18 0 0,0 ${2 * r},0" fill="none" stroke="${ENCRE2}" stroke-width="1" stroke-dasharray="4 3"/>`;
      // la Terre tourne : la puissance reçue se répartit sur toute la sphère
      s += `<path d="M${f1(cx - 22)},${cy - r - 10} q22,-14 44,0" fill="none" stroke="${ENCRE}" stroke-width="1.6"/>` + fl(cx + 18, cy - r - 12, cx + 24, cy - r - 8, ENCRE, { ep: 1.6, lt: 7 });
      s += t(cx, H - 4, 'surface S = 4πR<tspan font-size="9" dy="3">T</tspan><tspan dy="-3">²</tspan>', { a: 'middle', t: 12, c: ENCRE, g: 700 });
      s += rayons(L - 6, cx + r + 14, [cy - 40, cy, cy + 40], COUL.soleil) + t(L - 6, 22, 'P<tspan font-size="9" dy="3">T</tspan>', { a: 'end', t: 13, c: ENCRE, g: 800 });
      return `<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="th-figure th-fig-nat" class="th-figure th-fig-nat" role="img" aria-label="La Terre tourne sur elle-même : la puissance reçue se répartit sur toute la surface de la sphère, 4πR_T²">${s}</svg>`;
    });
  }
  // loi de Planck en unités arbitraires (forme seulement) : λ en µm
  const planck = (lam, T) => 1 / (Math.pow(lam, 5) * (Math.exp(14388 / (lam * T)) - 1));
  function spectre() {
    return fig(W => {
      const k = 1 / planck(2897.8 / 5800, 5800);
      return graphe(W, { x: [0, 3, .5, 'λ (µm)'], y: [0, 1.15, .25, 'puissance'], sous: [1, 1], ratio: .55, largeur: 440, fmtY: () => '',
        courbes: [{ f: x => (x > .05 ? planck(x, 5800) * k : 0), coul: COUL.Tth }, { f: x => (x > .05 ? planck(x, 4500) * k : 0), coul: COUL.T, tirets: true }],
        traits: [{ x1: .5, y1: 0, x2: .5, y2: 1, coul: ENCRE2, tirets: true, ep: 1 }],
        textes: [{ x: .62, y: 1.03, t: 'T<tspan font-size="9" dy="3">1</tspan>', coul: COUL.Tth }, { x: .95, y: .42, t: 'T<tspan font-size="9" dy="3">2</tspan><tspan dy="-3"> &lt; T</tspan><tspan font-size="9" dy="3">1</tspan>', coul: COUL.T }, { x: .5, y: 0, t: 'λ max', a: 'middle', dy: -6, dx: 26, taille: 11 }],
        aria: 'Spectre du rayonnement d\'un corps noir : plus le corps est chaud, plus il rayonne, et plus son maximum est à courte longueur d\'onde' });
    });
  }
  function bilanRadiatif() {
    return fig(W => {
      const L = Math.min(W, 520), H = 250;
      let s = `<rect x="0" y="0" width="${L}" height="${H}" fill="#f3f1ec"/>`;
      s += `<path d="M0,96 Q${L / 2},70 ${L},96" fill="none" stroke="${ENCRE3}" stroke-width="1.4" stroke-dasharray="6 4"/>` + t(L * .45, 74, 'atmosphère', { a: 'middle', t: 11, c: ENCRE2 });
      s += `<path d="M0,210 Q${L / 2},196 ${L},210 L${L},${H} L0,${H} Z" fill="#d9e6c8" stroke="${ENCRE3}"/>` + t(L / 2, 236, 'sol', { a: 'middle', t: 11, c: ENCRE2 });
      s += `<circle cx="36" cy="30" r="20" fill="#f6dc8a" stroke="${COUL.soleil}" stroke-width="2"/>`;
      // rayonnement solaire : 100 % → 30 % réfléchi, 20 % absorbé par l'atmosphère, 50 % par le sol
      s += fl(60, 40, L * .3, 196, COUL.soleil, { ep: 6, lt: 14 }) + t(L * .16, 98, '100 %', { t: 12, c: ENCRE, g: 800 });
      s += fl(L * .24, 150, L * .4, 30, COUL.soleil, { ep: 3, lt: 11 }) + t(L * .41, 24, '30 % réfléchi', { t: 11.5, c: ENCRE, g: 700 });
      s += t(8, 128, '20 % absorbé', { t: 11, c: ENCRE2 }) + t(8, 142, 'par l\'atmosphère', { t: 11, c: ENCRE2 }) + t(L * .31, 188, '50 %', { t: 11.5, c: ENCRE, g: 800, a: 'end' });
      // infrarouge : émis par le sol, absorbé en partie par les gaz à effet de serre, renvoyé vers le sol
      s += fl(L * .62, 204, L * .72, 18, COUL.ir, { ep: 6, lt: 14 }) + t(L * .74, 22, '70 % émis vers', { t: 11.5, c: ENCRE, g: 700 }) + t(L * .74, 37, 'l\'espace (IR)', { t: 11.5, c: ENCRE, g: 700 });
      s += `<ellipse cx="${f1(L * .82)}" cy="118" rx="58" ry="18" fill="#ffffff" stroke="${ENCRE3}"/>` + t(L * .82, 122, 'gaz à effet de serre', { a: 'middle', t: 10.5, c: ENCRE, g: 700 });
      s += fl(L * .79, 138, L * .84, 202, COUL.ir, { ep: 4, lt: 12 }) + t(L - 6, 176, 'renvoyé', { a: 'end', t: 10.5, c: ENCRE2 }) + t(L - 6, 190, 'vers le sol', { a: 'end', t: 10.5, c: ENCRE2 });
      return `<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="th-figure th-fig-nat" class="th-figure th-fig-nat" role="img" aria-label="Bilan radiatif du système Terre et atmosphère : 100 % reçu du Soleil, 30 % réfléchi, 20 % absorbé par l'atmosphère, 50 % absorbé par le sol ; 70 % réémis vers l'espace en infrarouge ; les gaz à effet de serre renvoient une partie de l'infrarouge vers le sol">${s}</svg>`;
    });
  }

  /* ============================================================
     LOI DE NEWTON : courbes T(t)
     ============================================================ */
  // allure en unités réduites (τ = 1) : refroidissement de T0 vers Tth, ou réchauffement
  function courbeNewton(o) {
    o = o || {};
    return fig(W => {
      const r = !!o.rechauffe, T0v = r ? .2 : 1, Tthv = r ? 1 : .2;
      const f = x => (T0v - Tthv) * Math.exp(-x) + Tthv;
      const d = { x: [0, 6, 1, 't'], y: [0, 1.2, .2, 'T'], sous: [1, 1], ratio: .55, largeur: 440, fmtX: () => '', fmtY: () => '',
        courbes: [{ f, coul: COUL.T }], traits: [{ x1: 0, y1: Tthv, x2: 6, y2: Tthv, coul: COUL.Tth, tirets: true, ep: 1.3 }], textes: [],
        aria: r ? 'Réchauffement : T croît de T0 vers Tth' : 'Refroidissement : T décroît de T0 vers Tth' };
      d.textes.push({ x: 0, y: T0v, t: 'T<tspan font-size="9" dy="3">0</tspan>', a: 'end', dx: -6, dy: 4, coul: COUL.T });
      d.textes.push({ x: 0, y: Tthv, t: 'T<tspan font-size="9" dy="3">th</tspan>', a: 'end', dx: -6, dy: 4, coul: COUL.Tth });
      if (o.tangente) {
        d.traits.push({ x1: 0, y1: T0v, x2: 1.1, y2: T0v + (Tthv - T0v) * 1.1 });
        d.traits.push({ x1: 1, y1: 0, x2: 1, y2: Math.max(T0v, Tthv), coul: ENCRE2, tirets: true, ep: 1 });
        d.textes.push({ x: 1, y: 0, t: 'τ', a: 'middle', dy: 16 });
      }
      if (o.pourcent) {
        const v = f(1);
        d.traits.push({ x1: 0, y1: v, x2: 1, y2: v, coul: ENCRE2, tirets: true, ep: 1 });
        d.traits.push({ x1: 1, y1: v, x2: 1, y2: 0, coul: ENCRE2, tirets: true, ep: 1 });
        if (!o.tangente) d.textes.push({ x: 1, y: 0, t: 'τ', a: 'middle', dy: 16 });
        d.textes.push({ x: 1.08, y: v, t: '63 % de l\'écart parcouru', dy: r ? 14 : -6, taille: 11, coul: ENCRE2 });
      }
      return graphe(W, d);
    });
  }
  // courbe chiffrée T(t) en °C : o = { T0, Tth, tau, tMax, pasT, pasY, yMin, yMax, tangente, unite ('min' ou 's'), points }
  function courbeT(o) {
    return fig(W => {
      const f = x => (o.T0 - o.Tth) * Math.exp(-x / o.tau) + o.Tth;
      const d = { x: [0, o.tMax, o.pasT, `t (${o.unite || 'min'})`], y: [o.yMin, o.yMax, o.pasY, 'θ (°C)'], sous: o.sous || [2, 2], ratio: .6, largeur: 520,
        courbes: [{ f, coul: COUL.T }], traits: [{ x1: 0, y1: o.Tth, x2: o.tMax, y2: o.Tth, coul: COUL.Tth, tirets: true, ep: 1.2 }], textes: [],
        aria: o.aria || `Évolution de la température θ en fonction du temps : de ${fmt(o.T0)} °C vers ${fmt(o.Tth)} °C` };
      if (o.tangente) d.traits.push({ x1: 0, y1: o.T0, x2: o.tau * 1.15, y2: o.T0 + (o.Tth - o.T0) * 1.15 });
      return graphe(W, d);
    });
  }
  // petite tasse : liquide coloré du bleu (froid) au fuchsia (chaud), vapeur au-dessus de 45 °C
  function tasse(T) {
    const u = Math.max(0, Math.min(1, (T - 0) / 90));
    const coul = `rgb(${Math.round(41 + u * (176 - 41))},${Math.round(82 + u * (23 - 82))},${Math.round(200 + u * (127 - 200))})`;
    let s = `<path d="M20,40 L28,110 Q30,120 42,120 L88,120 Q100,120 102,110 L110,40 Z" fill="#ffffff" stroke="${ENCRE}" stroke-width="2.4"/>`;
    s += `<path d="M23,52 L29,108 Q31,116 42,116 L88,116 Q99,116 101,108 L107,52 Z" fill="${coul}" opacity=".75"/>`;
    s += `<path d="M110,56 q22,4 18,26 q-4,18 -24,18" fill="none" stroke="${ENCRE}" stroke-width="2.4"/>`;
    if (T > 45) s += [42, 64, 86].map(x => `<path d="M${x},34 q-8,-10 0,-18 q8,-8 0,-18" fill="none" stroke="${ENCRE3}" stroke-width="2" opacity="${Math.min(1, (T - 45) / 30).toFixed(2)}"/>`).join('');
    return s;
  }

  Object.assign(TH, { echelles, enceinte, modes, bilan, bilanSVG, MATERIAUX, paroiExplo, partieParoi, outilParoi, paroiCouches,
    disque, sphere, spectre, bilanRadiatif, courbeNewton, courbeT, tasse });
})();
