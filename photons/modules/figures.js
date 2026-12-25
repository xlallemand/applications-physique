/* ============================================================
   Figures SVG de l'application « Photons et effet photoélectrique »
   (couleurs : attributs de présentation PHO.COUL, comme VEC.C ; photons : PHO.ondule, couleur de la
   radiation PHO.teinte, domaine toujours écrit).
   PHO.figHallwachs(etape)        expérience de Hallwachs : 'avant' (lame chargée, feuilles écartées) ou
                                  'apres' (éclairée aux UV : feuilles retombées)
   PHO.figTroisCas()              les trois cas du cours : ν < ν_s, ν > ν_s, ν ≫ ν_s (plaque, photons, électrons)
   PHO.figNiveaux(o)              diagramme de niveaux d'énergie : o = { niveaux: [{ nom, e, t (texte de e, facultatif) }], de, vers,
                                  sorte: 'absorption' | 'emission', titre }
   PHO.figBilan()                 bilan énergétique hν = W_ext + E_c (barres)
   PHO.figLenard()                dispositif de Lenard (exercice 5) : tube à vide, métal, collecteur, A, V
   PHO.figChargeur()              chargeur solaire (exercice B) : Soleil, panneau, ampèremètre, voltmètre, téléphone
   PHO.figPanneau()               dimensions du panneau (exercice B)
   ============================================================ */
(function () {
  'use strict';
  const PHO = window.PHO;
  const { COUL, ENCRE, ENCRE2, ENCRE3, POLICE, f1, fl, svg, svgTxt, ondule, teinte, fmt } = PHO;
  // texte SVG (contour blanc pour rester lisible)
  const tg = (x, y, s, o) => { o = o || {}; const t = o.t || 13;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${svgTxt(s, t)}</text>`; };
  // électron : disque et signe −
  const electron = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${COUL.electron}"/><line x1="${f1(x - 3)}" y1="${f1(y)}" x2="${f1(x + 3)}" y2="${f1(y)}" stroke="#fff" stroke-width="1.6"/>`;
  // plaque de métal en perspective
  const plaque = (x0, x1, y0, d, ep) => `<path d="M${x0},${y0} L${x1},${y0} L${x1 - d},${y0 + d} L${x0 - d},${y0 + d} Z" fill="${COUL.metalC}" stroke="${COUL.metalF}" stroke-width="1.2"/>` +
    `<rect x="${x0 - d}" y="${y0 + d}" width="${x1 - x0}" height="${ep}" fill="${COUL.metal}" stroke="${COUL.metalF}" stroke-width="1.2"/>`;

  /* ---------- expérience de Hallwachs ---------- */
  function figHallwachs(etape) {
    const apres = etape === 'apres', zx = 250, zy = 62, th = (apres ? 5 : 38) * Math.PI / 180, L = 52, px = zx, py = 140;
    let h = '';
    // lampe
    h += `<line x1="52" y1="56" x2="52" y2="212" stroke="${ENCRE3}" stroke-width="5"/><rect x="22" y="212" width="60" height="6" rx="3" fill="${ENCRE3}"/>` +
      `<rect x="26" y="26" width="52" height="34" rx="7" fill="${ENCRE}"/><rect x="75" y="32" width="8" height="22" rx="3" fill="${teinte(300)}" stroke="${ENCRE}" stroke-width="1.5"/>` +
      tg(52, 18, 'Lampe (UV)', { t: 12, c: ENCRE });
    if (apres) {
      [[0, 36], [10, 40], [-6, 52]].forEach(([dx, dy], k) => { h += ondule(92 + k * 14, 40 + dy * .1, zx - 40 + dx + k * 22, zy - 8, { coul: teinte(254), lo: 7, amp: 3.5, lt: 8 }); });
      h += electron(zx + 34, 30) + fl(zx + 34, 30, zx + 50, 14, COUL.electronF, { ep: 1.8, lt: 7 }) + electron(zx + 6, 22) + fl(zx + 6, 22, zx + 18, 6, COUL.electronF, { ep: 1.8, lt: 7 });
    }
    // électroscope
    const jw = 58, jt = 100, jb = 214;
    h += `<path d="M${zx - jw},${jb} L${zx - jw},${jt + 34} Q${zx - jw},${jt} ${zx},${jt} Q${zx + jw},${jt} ${zx + jw},${jt + 34} L${zx + jw},${jb}" fill="${COUL.verre}" fill-opacity=".12" stroke="${COUL.verre}" stroke-width="2"/>` +
      `<rect x="${zx - jw - 8}" y="${jb}" width="${2 * jw + 16}" height="6" rx="3" fill="${ENCRE3}"/>` +
      `<line x1="${zx}" y1="${zy + 6}" x2="${zx}" y2="${py}" stroke="${COUL.metalF}" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="${zx - 40}" y="${zy - 5}" width="80" height="10" rx="2" fill="${COUL.metal}" stroke="${COUL.metalF}" stroke-width="1.2"/>`;
    [-1, 1].forEach(k => {
      h += `<line x1="${px}" y1="${py}" x2="${f1(px + k * L * Math.sin(th))}" y2="${f1(py + L * Math.cos(th))}" stroke="${COUL.metalF}" stroke-width="5" stroke-linecap="round"/>`;
      if (!apres) h += tg(px + k * (L * .6 * Math.sin(th) + 12), py + L * .6 * Math.cos(th) + 4, '−', { t: 15, c: COUL.charge, g: 800 });
    });
    if (!apres) for (let i = 0; i < 5; i++) h += tg(zx - 32 + i * 16, zy + 22, '−', { t: 15, c: COUL.charge, g: 800 });
    h += tg(zx + 46, zy + 4, 'Lame de zinc', { a: 'start', t: 12, c: ENCRE }) + tg(zx, 238, apres ? 'feuilles retombées : électroscope déchargé' : 'feuilles écartées : électroscope chargé', { t: 12 });
    return svg(400, 246, h, apres ? 'Lame de zinc éclairée par des UV : des électrons sont arrachés, les feuilles de l\'électroscope retombent'
      : 'Lame de zinc chargée négativement sur un électroscope, feuilles écartées, et une lampe');
  }

  /* ---------- les trois cas du cours ---------- */
  function figTroisCas() {
    const cas = [['ν < ν<sub>s</sub> (λ > λ<sub>s</sub>)', 650, 0, 0], ['ν > ν<sub>s</sub> (λ < λ<sub>s</sub>)', 430, 3, 22], ['ν ≫ ν<sub>s</sub> (λ ≪ λ<sub>s</sub>)', 300, 3, 44]];
    let h = '';
    const aria = 'Trois cas : sous le seuil aucun électron ; au-dessus, des électrons tous à la même vitesse ; bien au-dessus, même nombre d\'électrons mais plus rapides';
    if (window.innerWidth < 520) {   // téléphone : les trois cas l'un sous l'autre, textes de 13 px au moins
      cas.forEach(([t, l, n, lv], k) => {
        const oy = k * 158;
        if (k) h += `<line x1="10" y1="${oy}" x2="300" y2="${oy}" stroke="${ENCRE3}" stroke-width=".8" stroke-dasharray="3 4"/>`;
        h += plaque(56, 280, oy + 124, 14, 12) + tg(155, oy + 22, t, { t: 15, c: ENCRE }) + ondule(36, oy + 36, 88, oy + 116, { coul: teinte(l), lo: Math.max(6, l / 42), amp: 4, lt: 8 });
        if (!n) h += tg(186, oy + 96, 'aucun électron', { t: 14 });
        for (let i = 0; i < n; i++) {
          const x = 140 + i * 42, y = oy + 108;
          h += fl(x, y, x, y - 12 - lv, COUL.electronF, { ep: 2, lt: 7 }) + electron(x, y);
        }
      });
      h += tg(155, 494, 'Plaque de métal de fréquence seuil ν<sub>s</sub>', { t: 13 }) + tg(155, 514, 'Flèche : vecteur vitesse des électrons', { t: 13 });
      return svg(310, 524, h, aria);
    }
    cas.forEach(([t, l, n, lv], k) => {
      const ox = k * 200;
      h += plaque(ox + 34, ox + 190, 120, 14, 12);
      h += tg(ox + 100, 18, t, { t: 13, c: ENCRE });
      h += ondule(ox + 20, 36, ox + 66, 112, { coul: teinte(l), lo: Math.max(6, l / 42), amp: 4, lt: 8 });
      if (!n) h += tg(ox + 120, 92, 'aucun électron', { t: 12 });
      for (let i = 0; i < n; i++) {
        const x = ox + 98 + i * 30, y = 104;
        h += fl(x, y, x, y - 10 - lv, COUL.electronF, { ep: 2, lt: 7 }) + electron(x, y);
      }
    });
    h += tg(300, 164, 'Plaque de métal de fréquence seuil ν<sub>s</sub> ; flèche : vecteur vitesse des électrons libérés', { t: 12 });
    return svg(600, 172, h, aria);
  }

  /* ---------- diagramme de niveaux d'énergie ---------- */
  function figNiveaux(o) {
    const ns = o.niveaux, emin = ns[0].e, emax = Math.max(0, ns[ns.length - 1].e);
    const Y = e => 28 + (emax - e) / (emax - emin) * 190, x0 = 70, x1 = 230;
    // étiquettes : écartées d'au moins 16 px quand des niveaux sont proches (les traits restent à leur place)
    const avecZero = emax === 0 && ns[ns.length - 1].e < 0;
    const etiq = ns.map(n => ({ y: Y(n.e), nom: n.nom, val: `${n.t || fmt(n.e)} eV` }));
    if (avecZero) etiq.push({ y: Y(0), nom: '', val: '0 eV (ion)' });
    for (let k = 0; k < etiq.length - 1; k++) if (etiq[k].y - etiq[k + 1].y < 16) etiq[k + 1].y = etiq[k].y - 16;
    const decal = Math.max(0, 18 - Math.min(...etiq.map(t => t.y)));   // place en haut si on a remonté des étiquettes
    let h = '';
    ns.forEach(n => { h += `<line x1="${x0}" y1="${f1(Y(n.e) + decal)}" x2="${x1}" y2="${f1(Y(n.e) + decal)}" stroke="${COUL.niveau}" stroke-width="2.5"/>`; });
    if (avecZero) h += `<line x1="${x0}" y1="${f1(Y(0) + decal)}" x2="${x1}" y2="${f1(Y(0) + decal)}" stroke="${ENCRE3}" stroke-dasharray="5 4"/>`;
    etiq.forEach((t, k) => {
      const yr = (k < ns.length ? Y(ns[k].e) : Y(0)) + decal, ye = t.y + decal;
      // petit trait de rappel quand l'étiquette a été déplacée
      if (Math.abs(ye - yr) > 1) h += `<polyline points="${x1},${f1(yr)} ${x1 + 5},${f1(ye)} ${x1 + 8},${f1(ye)}" fill="none" stroke="${ENCRE3}" stroke-width="1"/>`;
      if (t.nom) h += tg(x0 - 8, ye + 4, t.nom, { a: 'end', t: 13, c: ENCRE });
      h += tg(x1 + 10, ye + 4, t.val, { a: 'start', t: 12 });
    });
    h += tg(x0 + 2, Y(emin) + decal + 18, 'niveau fondamental', { a: 'start', t: 11 });
    if (o.de != null && o.vers != null) {
      const a = ns[o.de], b = ns[o.vers], x = 140, l = o.lambda || 500, ym = (Y(a.e) + Y(b.e)) / 2 + decal;
      const op = { coul: teinte(l), lo: Math.max(6, l / 42), amp: 4, lt: 8 };
      h += fl(x, Y(a.e) + decal, x, Y(b.e) + decal, ENCRE, { ep: 2.2, lt: 9 });
      if (o.sorte === 'emission') h += ondule(x + 4, ym, x + 72, ym + 16, op) + tg(x + 40, ym - 8, 'photon émis', { t: 11 });
      else h += ondule(x - 72, ym + 16, x - 4, ym, op) + tg(x + 8, ym + 4, 'photon absorbé', { a: 'start', t: 11 });
    }
    h += fl(30, 224 + decal, 30, 18, ENCRE2, { ep: 1.5, lt: 8 }) + tg(36, 14, 'E', { a: 'start', t: 13, c: ENCRE });
    return svg(320, 244 + decal, h, o.titre || 'Diagramme des niveaux d\'énergie d\'un atome');
  }

  /* ---------- bilan énergétique hν = W_ext + E_c ---------- */
  function figBilan() {
    let h = `<rect x="20" y="30" width="300" height="30" rx="6" fill="${COUL.fond}" stroke="${COUL.electron}" stroke-width="1.5"/>` + tg(170, 50, 'énergie du photon : hν', { t: 13, c: ENCRE }) +
      `<rect x="20" y="74" width="190" height="30" rx="6" fill="${COUL.metalC}" stroke="${COUL.metalF}" stroke-width="1.5"/>` + tg(115, 94, 'W<sub>ext</sub> : arracher l\'électron', { t: 12, c: ENCRE }) +
      `<rect x="214" y="74" width="106" height="30" rx="6" fill="#fff" stroke="${COUL.electron}" stroke-width="1.5"/>` + tg(267, 94, 'E<sub>c</sub> : le reste', { t: 12, c: ENCRE });
    return svg(340, 112, h, 'L\'énergie du photon se partage entre le travail d\'extraction et l\'énergie cinétique de l\'électron');
  }

  /* ---------- dispositif de Lenard (exercice 5) ---------- */
  function figLenard() {
    let h = '';
    // tube à vide
    h += `<rect x="60" y="40" width="250" height="70" rx="35" fill="${COUL.verre}" fill-opacity=".12" stroke="${COUL.verre}" stroke-width="2"/>` +
      `<rect x="80" y="52" width="10" height="46" fill="${COUL.metal}" stroke="${COUL.metalF}"/><rect x="282" y="56" width="8" height="38" fill="${COUL.metal}" stroke="${COUL.metalF}"/>` +
      tg(85, 128, 'Métal', { t: 12, c: ENCRE }) + tg(286, 128, 'Collecteur', { t: 12, c: ENCRE }) + tg(185, 32, 'Tube à vide', { t: 12 });
    h += ondule(40, 6, 84, 60, { coul: teinte(171), lo: 6, amp: 3.5, lt: 8 }) + tg(10, 16, 'radiation ν', { a: 'start', t: 11 });
    [[130, 66], [180, 82], [225, 70]].forEach(([x, y]) => { h += electron(x, y); });
    // circuit : métal — générateur réglable (V en parallèle) — ampèremètre — collecteur
    h += `<polyline points="85,98 85,190 150,190" fill="none" stroke="${ENCRE}" stroke-width="1.8"/><polyline points="190,190 286,190 286,94" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>` +
      `<line x1="158" y1="178" x2="158" y2="202" stroke="${ENCRE}" stroke-width="2"/><line x1="166" y1="184" x2="166" y2="196" stroke="${ENCRE}" stroke-width="4"/>` +
      `<line x1="150" y1="190" x2="158" y2="190" stroke="${ENCRE}" stroke-width="1.8"/><line x1="166" y1="190" x2="190" y2="190" stroke="${ENCRE}" stroke-width="1.8"/>` +
      fl(146, 206, 178, 172, ENCRE2, { ep: 1.4, lt: 7 }) +
      `<polyline points="120,190 120,232 210,232 210,190" fill="none" stroke="${ENCRE}" stroke-width="1.8"/><circle cx="165" cy="232" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>` + tg(165, 237, 'V', { t: 13, c: ENCRE }) +
      `<circle cx="286" cy="150" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>` + tg(286, 155, 'A', { t: 13, c: ENCRE }) +
      tg(304, 155, 'intensité du courant', { a: 'start', t: 11 }) + tg(165, 166, 'tension réglable', { t: 11 });
    return svg(430, 250, h, 'Dispositif de Lenard : radiation sur un métal dans un tube à vide, collecteur, ampèremètre, générateur de tension réglable et voltmètre');
  }

  /* ---------- chargeur solaire (exercice B) ---------- */
  function figChargeur() {
    let h = '';
    // Soleil
    h += `<circle cx="44" cy="70" r="18" fill="${teinte(575)}"/>`;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; h += `<line x1="${f1(44 + 22 * Math.cos(a))}" y1="${f1(70 + 22 * Math.sin(a))}" x2="${f1(44 + 30 * Math.cos(a))}" y2="${f1(70 + 30 * Math.sin(a))}" stroke="${teinte(575)}" stroke-width="3" stroke-linecap="round"/>`; }
    [[40, 40], [70, 64], [100, 92]].forEach(([dy, y2], k) => { h += ondule(80, 60 + k * 10, 160, y2 - 8 + k * 6, { coul: teinte(560), lo: 12, amp: 3.5, lt: 8 }); });
    h += tg(44, 118, 'Soleil', { t: 12, c: ENCRE });
    // panneau
    h += `<rect x="168" y="24" width="46" height="100" rx="4" fill="${ENCRE}"/>` + tg(191, 140, 'Panneau', { t: 12, c: ENCRE });
    // circuit : ampèremètre en série, voltmètre en parallèle sur le téléphone
    h += `<polyline points="214,40 330,40 330,52" fill="none" stroke="${ENCRE}" stroke-width="1.8"/><polyline points="214,108 250,108" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>` +
      `<circle cx="263" cy="108" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>` + tg(263, 113, 'A', { t: 13, c: ENCRE }) +
      `<polyline points="276,108 330,108 330,96" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>` +
      `<polyline points="300,40 300,62" fill="none" stroke="${ENCRE}" stroke-width="1.8"/><polyline points="300,88 300,108" fill="none" stroke="${ENCRE}" stroke-width="1.8"/>` +
      `<circle cx="300" cy="75" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>` + tg(300, 80, 'V', { t: 13, c: ENCRE }) +
      `<rect x="322" y="50" width="34" height="58" rx="6" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + tg(339, 128, 'Téléphone', { t: 12, c: ENCRE });
    return svg(400, 146, h, 'Le panneau éclairé par le Soleil charge le téléphone ; ampèremètre en série, voltmètre aux bornes du téléphone');
  }

  /* ---------- panneau et ses dimensions (exercice B) ---------- */
  function figPanneau() {
    const h = `<rect x="90" y="14" width="110" height="150" rx="6" fill="${ENCRE}"/>` +
      fl(70, 14, 70, 164, ENCRE2, { ep: 1.4, lt: 7, double: true }) + tg(62, 94, '24,2 cm', { a: 'end', t: 12, c: ENCRE }) +
      fl(90, 182, 200, 182, ENCRE2, { ep: 1.4, lt: 7, double: true }) + tg(145, 200, '17,8 cm', { t: 12, c: ENCRE }) +
      tg(214, 60, 'cellules : 22,4 % d\'efficacité', { a: 'start', t: 12 }) + tg(214, 80, 'puissance : 5 W', { a: 'start', t: 12 }) + tg(214, 100, 'masse : 158 g', { a: 'start', t: 12 });
    return svg(400, 210, h, 'Panneau photovoltaïque de 24,2 cm sur 17,8 cm');
  }

  Object.assign(PHO, { figHallwachs, figTroisCas, figNiveaux, figBilan, figLenard, figChargeur, figPanneau, electron });
})();
