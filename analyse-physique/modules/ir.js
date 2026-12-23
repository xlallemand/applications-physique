/* ============================================================
   Spectroscopie infrarouge de l'application « Méthodes physiques d'analyse ».
   À charger après ap.js.

   TABLE IR (celle du cours, toujours fournie au bac)
     AP.TABLE_IR        [{ id, liaison, de, a, largeur, intensite, remarque }]
     AP.tableIRHTML(o)  tableau HTML (o.boutons : lignes à toucher, classe ap-tir)

   SPECTRES GÉNÉRÉS (sans prétendre reproduire des spectres réels)
     Une bande : { s (centre, cm⁻¹), w (demi-largeur à mi-hauteur), a (profondeur : T min = T0 × e^−a),
                   row (ligne de la table, ou 'empreinte'), lien (clé de la liaison dans la molécule) }
     AP.bandes(groupes, empreinte)   bandes d'une molécule à partir de ses groupes (positions, largeurs et
                                      intensités de la table) et de quelques bandes d'empreinte [[s, a], …]
     AP.T(bandes, s)                  transmittance (en %) au nombre d'onde s
     AP.diagLecture(x, s)             diagnostic d'un nombre d'onde lu x pour une bande en s (axe lu dans le mauvais sens…)
     AP.decrire(b)                    { largeur: 'large' | 'fine', intensite: 'forte' | 'moyenne' | 'faible', tmin }
     AP.MOLS                          molécules du cours et de l'atelier : { nom, smiles, phase, bandes, liens }
                                      liens : { clé: [[atomes acceptés], …] } (liaison à entourer dans le dessin ORGA)

   DESSIN
     AP.geomIR(W, H, o)               repère : x(s), s(x), y(T), cadre ; o.smin, o.smax (400 → 4000), o.fraction
                                      (transmittance de 0 à 1 au lieu de %)
     AP.svgIR(W, courbes, o)          code SVG d'un spectre IR à la largeur W
                                      courbes [{ bandes, coul, tirets, ep }] ; o.etiq [{ s, t, dy }],
                                      o.zones [{ de, a, coul }], o.repere s, o.H, o.titre (aria-label)
     AP.figIR(courbes, o)             emplacement AP.fig (dessiné à la largeur disponible)
   ============================================================ */
(function () {
  'use strict';
  const AP = window.AP;
  const { f1, fmt, POLICE, ENCRE, ENCRE2, COUL } = AP;

  /* ---------- Table de spectroscopie IR du cours ---------- */
  const TABLE_IR = [
    { id: 'oh-gaz', liaison: 'O–H d\'un groupe hydroxyle en phase gazeuse', court: 'O–H (gaz)', de: 3590, a: 3650, largeur: 'fine', intensite: 'moyenne', remarque: '' },
    { id: 'oh-cond', liaison: 'O–H d\'un groupe hydroxyle en phase condensée', court: 'O–H (condensée)', de: 3200, a: 3400, largeur: 'large', intensite: 'forte', remarque: 'se superpose à la précédente' },
    { id: 'nh-gaz', liaison: 'N–H en phase gazeuse', court: 'N–H (gaz)', de: 3300, a: 3500, largeur: 'fine', intensite: '(très) faible', remarque: 'double bande si l\'atome d\'azote est lié à deux atomes d\'hydrogène' },
    { id: 'nh-cond', liaison: 'N–H en phase condensée', court: 'N–H (condensée)', de: 3100, a: 3300, largeur: 'large', intensite: 'forte', remarque: '' },
    { id: 'ch', liaison: 'C–H', court: 'C–H', de: 2900, a: 3100, largeur: 'variable (bandes multiples)', intensite: 'moyenne à forte', remarque: 'jusqu\'à 2 700 cm<sup>−1</sup> pour le C(=O)–H d\'un aldéhyde (ligne suivante)' },
    { id: 'ch-ald', liaison: 'C–H d\'un aldéhyde : C(=O)–H<br><span class="ap-tir-note">absente pour une cétone</span>', court: 'C–H (aldéhyde)', de: 2700, a: 2850, largeur: 'fine (souvent 2 bandes)', intensite: 'moyenne', remarque: '<b>Aldéhyde ou cétone ?</b> La bande C=O est au même endroit pour les deux : c\'est cette bande C–H qui les distingue. Une cétone n\'a pas d\'atome H sur le carbone du C=O, donc pas de bande entre 2 700 et 2 850 cm<sup>−1</sup>.' },
    { id: 'oh-acide', liaison: 'O–H du groupe carboxyle', court: 'O–H (acide)', de: 2500, a: 3200, largeur: 'large', intensite: 'moyenne à forte', remarque: 'se superpose aux C–H' },
    { id: 'co-ester', liaison: 'C=O d\'un ester', court: 'C=O (ester)', de: 1735, a: 1750, largeur: 'fine', intensite: 'forte', remarque: '' },
    { id: 'co-carbonyle', liaison: 'C=O d\'un groupe carbonyle', court: 'C=O (carbonyle)', de: 1700, a: 1740, largeur: 'fine', intensite: 'forte', remarque: 'bande abaissée d\'environ 20 cm<sup>−1</sup> si la double liaison C=O est conjuguée à une autre double liaison' },
    { id: 'co-acide', liaison: 'C=O d\'un acide carboxylique', court: 'C=O (acide)', de: 1700, a: 1725, largeur: 'fine', intensite: 'forte', remarque: '' },
    { id: 'co-amide', liaison: 'C=O d\'un amide', court: 'C=O (amide)', de: 1650, a: 1700, largeur: 'fine', intensite: 'forte', remarque: '' },
    { id: 'cc', liaison: 'C=C', court: 'C=C', de: 1620, a: 1690, largeur: 'fine', intensite: 'moyenne', remarque: 'bande abaissée d\'environ 20 cm<sup>−1</sup> si la double liaison C=C est conjuguée à une autre double liaison' },
    { id: 'nh-def', liaison: 'N–H', court: 'N–H', de: 1560, a: 1640, largeur: 'fine', intensite: 'forte', remarque: 'pour un amide, cette bande se superpose presque à celle de la liaison C=O' },
    { id: 'empreinte', liaison: 'empreinte de la molécule', court: 'empreinte', de: 400, a: 1500, largeur: '', intensite: '', remarque: 'nombreuses bandes dont l\'interprétation est complexe' },
  ];
  const ligneIR = id => TABLE_IR.find(r => r.id === id);
  const nb = v => fmt(v);    // 3 590 (espace insécable des milliers)
  const intervalle = r => (r.id === 'empreinte' ? '< 1 500' : `${nb(r.de)} – ${nb(r.a)}`);

  // tableau HTML de la table IR ; o.boutons : chaque ligne est un bouton (atelier), o.compact : sans remarques
  function tableIRHTML(o) {
    o = o || {};
    const lignes = TABLE_IR.map(r => {
      const cells = `<td>${r.liaison}</td><td class="ap-tir-n">${intervalle(r)}</td><td>${r.largeur}</td><td>${r.intensite}</td>${o.compact ? '' : `<td class="ap-tir-r">${r.remarque}</td>`}`;
      const cl = r.id === 'ch-ald' ? ' class="ap-tir-ald"' : '';   // aldéhyde / cétone : ligne mise en évidence
      return o.boutons ? `<tr${cl} data-row="${r.id}" tabindex="0" role="button" aria-label="${r.liaison.replace(/<[^>]+>/g, ' ')}, ${intervalle(r).replace(/<[^>]+>/g, '')} cm−1">${cells}</tr>` : `<tr${cl}>${cells}</tr>`;
    }).join('');
    return `<div class="ap-defile"><table class="ap-tir${o.boutons ? ' ap-tir-b' : ''}${o.compact ? ' ap-tir-c' : ''}">
      <thead><tr><th>Liaison</th><th>Nombre d'onde (cm<sup>−1</sup>)</th><th>Largeur</th><th>Intensité</th>${o.compact ? '' : '<th>Remarques</th>'}</tr></thead>
      <tbody>${lignes}</tbody></table></div>`;
  }

  // bouton « Afficher la table IR » et table cachée (questions qui demandent d'analyser un spectre)
  const boutonTableIR = () => `<div class="ap-tir-bouton"><button type="button" class="btn-secondary" data-tir-bouton aria-expanded="false">Afficher la table IR</button><div hidden>${tableIRHTML({ compact: true })}</div></div>`;
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-tir-bouton]');
    if (!b) return;
    const t = b.nextElementSibling;
    t.hidden = !t.hidden;
    b.textContent = t.hidden ? 'Afficher la table IR' : 'Masquer la table IR';
    b.setAttribute('aria-expanded', String(!t.hidden));
  });

  /* ---------- Modèle des bandes ---------- */
  // profondeurs : forte (T min ≈ 10 %), moyenne (≈ 40 %), faible (≈ 80 %)
  const A = { forte: 2.3, moyenne: .9, faible: .22 };
  /* bandes d'un groupe (positions, largeurs et intensités de la table) */
  const MODELES = {
    'oh-gaz': () => [{ s: 3640, w: 18, a: .55, row: 'oh-gaz', lien: 'OH' }],
    'oh-cond': () => [{ s: 3330, w: 170, a: 2.6, row: 'oh-cond', lien: 'OH' }],
    'oh-acide': () => [{ s: 2980, w: 330, a: 1.3, row: 'oh-acide', lien: 'OH' }],
    'ch': () => [{ s: 2965, w: 16, a: 1.1, row: 'ch', lien: 'CH' }, { s: 2935, w: 14, a: .8, row: 'ch', lien: 'CH' }, { s: 2880, w: 14, a: .7, row: 'ch', lien: 'CH' }],
    'ch-ald': () => [{ s: 2815, w: 14, a: .5, row: 'ch-ald', lien: 'CHO' }, { s: 2720, w: 14, a: .5, row: 'ch-ald', lien: 'CHO' }],
    'co-cetone': () => [{ s: 1715, w: 14, a: A.forte + .3, row: 'co-carbonyle', lien: 'CO' }],
    'co-ald': () => [{ s: 1730, w: 14, a: A.forte + .3, row: 'co-carbonyle', lien: 'CO' }],
    'co-ester': () => [{ s: 1743, w: 13, a: A.forte + .3, row: 'co-ester', lien: 'CO' }],
    'co-acide': () => [{ s: 1712, w: 15, a: A.forte + .2, row: 'co-acide', lien: 'CO' }],
    'co-amide': () => [{ s: 1670, w: 16, a: A.forte, row: 'co-amide', lien: 'CO' }],
    'cc': () => [{ s: 1645, w: 10, a: A.moyenne * .8, row: 'cc', lien: 'CC' }],
    'nh2-cond': () => [{ s: 3290, w: 62, a: 1.6, row: 'nh-cond', lien: 'NH' }, { s: 3150, w: 70, a: 1.4, row: 'nh-cond', lien: 'NH' }, { s: 1620, w: 14, a: 1.6, row: 'nh-def', lien: 'NH' }],
  };
  // générateur pseudo-aléatoire reproductible (même spectre à chaque affichage)
  function graine(n) { let x = n || 1; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
  // bandes d'une molécule : groupes de la table + bandes d'empreinte [[s, a, w]] + petites bandes
  // d'empreinte tirées au hasard (graine fixe : o.graine) pour que le spectre ressemble à un vrai
  function bandes(groupes, empreinte, o) {
    o = o || {};
    const l = [];
    groupes.forEach(g => MODELES[g]().forEach(b => l.push(b)));
    (empreinte || []).forEach(([s, a, w]) => l.push({ s, w: w || 12, a, row: 'empreinte' }));
    if (o.graine !== 0) {
      const r = graine(o.graine || (empreinte || []).reduce((t, e) => t + e[0], 7));
      for (let i = 0; i < 9; i++) l.push({ s: 620 + r() * 860, w: 5 + r() * 7, a: .06 + r() * .28, row: 'empreinte' });
    }
    return l;
  }
  const T0 = 96;   // ligne de base (en %)
  function T(bs, s) {
    let k = 0;
    bs.forEach(b => { const u = (s - b.s) / b.w; k += b.a * Math.exp(-.6931 * u * u); });
    return T0 * Math.exp(-k);
  }
  function decrire(b) {
    const tmin = T0 * Math.exp(-b.a);
    return { largeur: b.w >= 60 ? 'large' : 'fine', intensite: tmin < 32 ? 'forte' : tmin < 72 ? 'moyenne' : 'faible', tmin };
  }

  /* ---------- Molécules du cours et de l'atelier ----------
     SMILES simplifié (ORGA.lire) : les indices des atomes suivent l'ordre d'écriture.
     liens : atomes à entourer pour chaque liaison (plusieurs choix acceptés) */
  const MOLS = {
    'propanone-g': { nom: 'propanone', phase: 'gaz', smiles: 'CC(=O)C', bandes: bandes(['co-cetone'], [[1365, 1.4], [1218, 1.9, 16], [1090, .35], [890, .25], [530, .35]])
      .concat([{ s: 3005, w: 22, a: .35, row: 'ch', lien: 'CH' }, { s: 2940, w: 20, a: .28, row: 'ch', lien: 'CH' }]).map(b => (b.row === 'co-carbonyle' ? Object.assign({}, b, { s: 1738 }) : b)),
      liens: { CO: [[1, 2]], CH: [[0], [3]] } },
    'butanol-g': { nom: 'butan-1-ol', phase: 'gaz', smiles: 'CCCCO', bandes: bandes(['oh-gaz', 'ch'], [[1460, .35], [1385, .25], [1060, 1.1, 14], [900, .2]]), liens: { OH: [[4]], CH: [[0], [1], [2], [3]] } },
    'butanol-l': { nom: 'butan-1-ol', phase: 'liquide', smiles: 'CCCCO', bandes: bandes(['oh-cond', 'ch'], [[1460, .5], [1380, .35], [1070, 1.3, 16], [1030, 1.0], [960, .3]]), liens: { OH: [[4]], CH: [[0], [1], [2], [3]] } },
    'acide': { nom: 'acide propanoïque', phase: 'liquide', smiles: 'CCC(=O)O', bandes: bandes(['oh-acide', 'co-acide'], [[1465, .5], [1420, .7], [1240, 1.2, 16], [1080, .4], [935, .6, 20]])
      .concat([{ s: 2985, w: 14, a: .6, row: 'ch', lien: 'CH' }, { s: 2945, w: 13, a: .45, row: 'ch', lien: 'CH' }]), liens: { OH: [[4]], CO: [[2, 3]], CH: [[0], [1]] } },
    'propanal': { nom: 'propanal', phase: 'liquide', smiles: 'CCC=O', bandes: bandes(['ch', 'ch-ald', 'co-ald'], [[1460, .6], [1390, .5], [1110, .5], [850, .4]]), liens: { CO: [[2, 3]], CH: [[0], [1]], CHO: [[2]] } },
    'propanone-l': { nom: 'propanone', phase: 'liquide', smiles: 'CC(=O)C', bandes: bandes(['co-cetone'], [[1420, .9], [1360, 1.4], [1222, 1.8, 15], [1092, .4], [530, .5]])
      .concat([{ s: 3005, w: 16, a: .55, row: 'ch', lien: 'CH' }, { s: 2925, w: 14, a: .45, row: 'ch', lien: 'CH' }]), liens: { CO: [[1, 2]], CH: [[0], [3]] } },
    'ester': { nom: 'éthanoate de méthyle', phase: 'liquide', smiles: 'CC(=O)OC', bandes: bandes(['co-ester'], [[1440, .7], [1372, .8], [1245, 2.2, 18], [1050, 1.0], [845, .4]])
      .concat([{ s: 3000, w: 14, a: .6, row: 'ch', lien: 'CH' }, { s: 2955, w: 13, a: .5, row: 'ch', lien: 'CH' }]), liens: { CO: [[1, 2]], CH: [[0], [4]] } },
    'hydroxycetone': { nom: '1-hydroxypropan-2-one', phase: 'liquide', smiles: 'CC(=O)CO', bandes: bandes(['co-cetone'], [[1420, .6], [1360, .8], [1060, 1.0], [880, .3]])
      .concat([{ s: 3390, w: 150, a: 1.9, row: 'oh-cond', lien: 'OH' }, { s: 2935, w: 16, a: .55, row: 'ch', lien: 'CH' }, { s: 2890, w: 14, a: .4, row: 'ch', lien: 'CH' }])
      .map(b => (b.row === 'co-carbonyle' ? Object.assign({}, b, { s: 1722 }) : b)), liens: { OH: [[4]], CO: [[1, 2]], CH: [[0], [3]] } },
    'amine': { nom: 'propan-1-amine', phase: 'liquide', smiles: 'CCCN', bandes: bandes(['nh2-cond', 'ch'], [[1460, .6], [1385, .4], [1070, .7, 14], [850, 1.0, 40]]), liens: { NH: [[3]], CH: [[0], [1], [2]] } },
    'amide': { nom: 'propanamide', phase: 'solide', smiles: 'CCC(=O)N', bandes: bandes(['nh2-cond', 'ch', 'co-amide'], [[1465, .7], [1410, 1.1], [1300, .5], [1145, .4], [810, .5, 30]]), liens: { NH: [[4]], CO: [[2, 3]], CH: [[0], [1]] } },
    'alcene': { nom: 'hex-1-ène', phase: 'liquide', smiles: 'C=CCCCC', bandes: bandes(['ch', 'cc'], [[1465, .7], [1380, .4], [992, .9], [910, 1.7]])
      .concat([{ s: 3080, w: 14, a: .6, row: 'ch', lien: 'CH' }]), liens: { CC: [[0, 1]], CH: [[0], [1], [2], [3], [4], [5]] } },
  };

  /* ---------- Repère d'un spectre IR ---------- */
  function geomIR(W, H, o) {
    o = o || {};
    const smin = o.smin || 400, smax = o.smax || 4000;
    const g = { W, H, smin, smax, gx: 40, dx: 14, hy: 28, by: 36 };
    g.x = s => g.gx + (smax - s) / (smax - smin) * (W - g.gx - g.dx);
    g.s = x => smax - (x - g.gx) / (W - g.gx - g.dx) * (smax - smin);
    g.y = t => g.hy + (100 - t) / 100 * (H - g.hy - g.by);
    return g;
  }
  // chemin d'une courbe de transmittance
  function chemin(g, bs) {
    let d = '';
    const pas = (g.smax - g.smin) / Math.max(200, Math.round(g.W * 1.5));
    for (let s = g.smax; s >= g.smin - 1e-6; s -= pas) d += (d ? 'L' : 'M') + f1(g.x(s)) + ',' + f1(g.y(T(bs, s)));
    return d;
  }
  /* code SVG d'un spectre IR à la largeur W */
  function svgIR(W, courbes, o) {
    o = o || {};
    const H = o.H || Math.max(204, Math.min(314, Math.round(W * .42) + 14));
    const g = geomIR(W, H, o);
    const frac = o.fraction;
    let s = '';
    // zones colorées (lecture du cours)
    (o.zones || []).forEach(z => { s += `<rect x="${f1(g.x(z.a))}" y="${g.hy}" width="${f1(g.x(z.de) - g.x(z.a))}" height="${f1(H - g.hy - g.by)}" fill="${z.coul}" opacity=".13"/>`; });
    // quadrillage
    const pasS = (g.smax - g.smin) > 2000 ? 500 : 250;
    for (let x = Math.ceil(g.smin / pasS) * pasS; x <= g.smax; x += pasS) s += `<line x1="${f1(g.x(x))}" y1="${g.hy}" x2="${f1(g.x(x))}" y2="${H - g.by}" stroke="${COUL.grille}" stroke-width="1"/>`;
    for (let t = 0; t <= 100; t += 20) s += `<line x1="${g.gx}" y1="${f1(g.y(t))}" x2="${W - g.dx}" y2="${f1(g.y(t))}" stroke="${COUL.grille}" stroke-width="1"/>`;
    // axes (nombre d'onde décroissant vers la droite)
    s += `<line x1="${g.gx}" y1="${H - g.by}" x2="${W - g.dx}" y2="${H - g.by}" stroke="${ENCRE}" stroke-width="1.4"/><line x1="${g.gx}" y1="${g.hy - 12}" x2="${g.gx}" y2="${H - g.by}" stroke="${ENCRE}" stroke-width="1.4"/>`;
    s += AP.fl(g.gx, g.hy + 6, g.gx, g.hy - 18, ENCRE, { ep: 1.4, lt: 7 });
    const etiqS = W < 420 ? 1000 : 500;
    for (let x = Math.ceil(g.smin / etiqS) * etiqS; x <= g.smax; x += etiqS) s += `<text x="${f1(g.x(x))}" y="${H - g.by + 15}" font-size="11" fill="${ENCRE2}" text-anchor="middle" font-family="${POLICE}">${nb(x)}</text>`;
    for (let t = 0; t <= 100; t += (H < 230 ? 50 : 20)) s += `<text x="${g.gx - 5}" y="${f1(g.y(t) + 4)}" font-size="11" fill="${ENCRE2}" text-anchor="end" font-family="${POLICE}">${frac ? fmt(t / 100) : t}</text>`;
    s += `<text x="${W - g.dx}" y="${H - 6}" font-size="11.5" font-weight="700" fill="${ENCRE}" text-anchor="end" font-family="${POLICE}">nombre d'onde σ (cm<tspan dy="-4" font-size="8">−1</tspan><tspan dy="4">)</tspan></text>`;
    s += `<text x="${g.gx + 8}" y="${g.hy - 9}" font-size="11.5" font-weight="700" fill="${ENCRE}" font-family="${POLICE}">${frac ? 'transmittance' : 'transmittance T (%)'}</text>`;
    // courbes
    courbes.forEach(c => { s += `<path d="${chemin(g, c.bandes)}" fill="none" stroke="${c.coul || COUL.spectre}" stroke-width="${c.ep || 1.8}" stroke-linejoin="round"${c.tirets ? ' stroke-dasharray="6 4"' : ''}${c.op ? ` opacity="${c.op}"` : ''}/>`; });
    // repère vertical
    if (o.repere != null) s += `<line x1="${f1(g.x(o.repere))}" y1="${g.hy}" x2="${f1(g.x(o.repere))}" y2="${H - g.by}" stroke="${COUL.inc}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    // étiquettes de bandes
    // (au-dessous du bas de la bande, ou à sa droite si elle descend trop bas ; halo blanc pour rester lisible)
    const mises = [];   // étiquettes déjà placées : celle qui en recouvrirait une autre est remontée d'une ligne
    (o.etiq || []).forEach(e => {
      const t = T(courbes[e.c || 0].bandes, e.s), bas = g.y(t) + 18 > H - g.by - 2;
      const x = bas ? g.x(e.s) + 7 : g.x(e.s), l = e.t.replace(/<[^>]+>/g, '').length * 6.4, x0 = bas ? x : x - l / 2;
      let y = bas ? g.y(t) + 2 : g.y(t) + (e.dy == null ? 16 : e.dy);
      while (mises.some(m => Math.abs(m.y - y) < 13 && x0 < m.x1 && x0 + l > m.x0)) y -= 14;
      mises.push({ x0, x1: x0 + l, y });
      s += `<text x="${f1(x)}" y="${f1(y)}" font-size="11.5" font-weight="800" fill="${e.coul || COUL.bande}" text-anchor="${bas ? 'start' : 'middle'}" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="${POLICE}">${e.t}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="ap-figure ap-ir" role="img" aria-label="${(o.titre || 'Spectre infrarouge').replace(/"/g, '')}">${s}</svg>`;
  }
  /* diagnostic d'une lecture de nombre d'onde x pour une bande en s (axe décroissant) */
  function diagLecture(x, s) {
    if (Math.abs(x - (4400 - s)) < 90 && Math.abs(x - s) > 150) return 'L\'axe des nombres d\'onde est gradué <b>de droite à gauche</b> : 4 000 cm<sup>−1</sup> à gauche, 400 cm<sup>−1</sup> à droite. Relis la graduation sous la bande.';
    if (Math.abs(x * 100 - s) < 60 || Math.abs(x * 1000 - s) < 60) return 'Écris le nombre d\'onde en cm<sup>−1</sup>, tel qu\'il est gradué (en milliers : 3 000, 1 500…).';
    return 'Descends verticalement depuis le bas de la bande jusqu\'à l\'axe, puis lis entre les deux graduations voisines.';
  }
  const figIR = (courbes, o) => AP.fig(W => svgIR(Math.min(W, 720), courbes, o));

  Object.assign(AP, { boutonTableIR, graine, diagLecture, TABLE_IR, ligneIR, intervalle, tableIRHTML, MODELES, bandes, T, T0, decrire, MOLS, geomIR, svgIR, figIR });
})();
