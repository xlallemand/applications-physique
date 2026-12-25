/* ============================================================
   Figures SVG de l'application « Diffraction et interférences »
   (cours, séries, fiches, exercices). Chargé après di.js.
   Couleurs : DI.COUL (attributs de présentation, comme VEC.C) ;
   onde issue de S1 en encre, onde issue de S2 et différence de marche δ
   en violet (accent), angle θ en fuchsia ; la lumière garde sa couleur
   (DI.rgbLambda), comme sur un vrai écran.

   DIFFRACTION
   DI.figMontage(o)      montage du cours : laser, fente ou fil de largeur a, écran à D, θ et d (ou ℓ)
                         o = { ell: true (largeur ℓ de la tache au lieu de d), objet: 'fente' | 'fil' | 'cheveu' }
   DI.figTriangle(o)     triangle rectangle θ, D, d (tan θ = d / D) ; o.ell : côté ℓ / 2
   DI.figTache(type, o)  figure sur l'écran, vue de face : 'fente' (taches alignées), 'trou' (anneaux) ;
                         o = { nm (couleur), blanche (lumière blanche), largeur (px) }
   DI.figDroite(o)       graphique y = f(1/a) : points et droite passant par l'origine ;
                         o.lu = [x, y] : point de la droite choisi pour lire le coefficient directeur
                         (jamais un point de mesure), repéré par un rond et ses pointillés vers les axes
                         o = { pts: [[x, y]], k (coefficient), xmax, ymax, nomY, uniteY, xlab, ylab, eq }
   DI.figPort()          houle diffractée par l'entrée d'un port (ex. 2)
   DI.figOnde(o)         cuve à ondes : ondes planes qui passent par une ouverture (a ≫ λ ou a ≈ λ)

   INTERFÉRENCES
   DI.figChemins(r, o)   S1, S2 et M, les deux ondes le long de S1M et S2M, δ surligné (cours, page 5)
                         r = δ / λ
   DI.figTemporel(r)     onde reçue de S1 en M, onde reçue de S2 en M, superposition (r = δ / λ)
   DI.figCuve(o)         deux sources synchrones à la surface de l'eau (cercles de crête), flotteurs A et B
   DI.figYoung()         montage des fentes d'Young (laser, fentes distantes de a, écran à D)
   DI.figFranges(o)      franges vues de face (fentes d'Young : interférences dans la tache de diffraction)
                         o = { nm, n (interfranges visibles), env (enveloppe), marque: 'i' | 'plusieurs' }
   DI.figDeuxFentes(o)   zoom sur la plaque des fentes d'Young : largeur d'une fente et distance entre les fentes
                         o = { larg: 'b', ecart: 'a' } (lettres de l'énoncé, HTML permis pour l'écart : DI.a12)
   DI.figDiffInter(o)    écran vu de face, diffraction + interférences, avec une règle en mm pour mesurer ℓ et i
                         o = { nm, D (m), b (largeur d'une fente, mm), a (distance entre les fentes, mm),
                               marques: true (ℓ et n interfranges cotés), n (interfranges cotés), larg (lettre de la largeur) }
   DI.figTrous()         trous d'Young : franges dans une tache ronde
   DI.figCote(o)         vue de côté S1, S2 (a), écran à D, M d'abscisse x, O ; o.a12 : notation a₁₋₂
   DI.figImportant(o)    la figure « TRÈS IMPORTANT » : franges sur l'axe x, δ et k, i et i / 2
   DI.figProfil()        profil d'intensité d'une photo de franges (ex. 10)
   DI.figCorde(cas)      deux perturbations sur une corde (ex. 7) : cas 1 (même sens), 2 (sens opposés)
   DI.figEx12(), DI.figEx13(), DI.figAntireflet(), DI.figBulle()   figures des exercices
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const { fl, txt, svg, COUL, ENCRE, ENCRE2, ENCRE3, f1, POLICE, rgbLambda, sinc2, airy, eclat, eclatFranges } = DI;
  const NB = '\u00a0';
  const path = (pts, o) => `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ',' + f1(p[1])).join('')}" fill="${o.fill || 'none'}" stroke="${o.c || ENCRE}" stroke-width="${o.ep || 2}"${o.tirets ? ' stroke-dasharray="5 4"' : ''}${o.op ? ` opacity="${o.op}"` : ''} stroke-linejoin="round"/>`;
  // nom avec indice (texte SVG)
  const nomI = (x, y, n, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 15}" font-weight="${o.g || 800}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${n}<tspan dy="4" font-size="${f1((o.t || 15) * .72)}">${s}</tspan></text>`; };
  const ligne = (x1, y1, x2, y2, c, ep, tir) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c || ENCRE}" stroke-width="${ep || 1.5}"${tir ? ` stroke-dasharray="${tir}"` : ''}/>`;
  const coulL = nm => `rgb(${rgbLambda(nm).join(',')})`;
  const ROUGE = coulL(650);

  /* ------------------------------------------------------------
     VERSIONS TÉLÉPHONE : mêmes figures sur 300 unités de large environ,
     pour des textes à 12 px au moins sur un écran de 390 px.
     ------------------------------------------------------------ */
  const petit = () => window.innerWidth < 520;
  const LE = 300;
  // montage : laser, fente ou fil, écran
  function figMontageEtroite(o, aria) {
    const H = 212, yc = 92, xF = 96, xE = 240, d = 52;
    let s = `<rect x="4" y="${yc - 16}" width="48" height="32" rx="6" fill="${ENCRE}"/>` + txt(28, yc + 5, 'laser', { a: 'middle', c: '#fff', t: 14, g: 700 });
    s += ligne(52, yc, xF, yc, ROUGE, 4);
    if (o.objet === 'fente') s += ligne(xF, 22, xF, yc - 6, ENCRE, 5) + ligne(xF, yc + 6, xF, 160, ENCRE, 5);
    else s += ligne(xF, yc - 6, xF, yc + 6, ENCRE, 5) + `<circle cx="${xF}" cy="${yc}" r="3" fill="${ENCRE}"/>`;
    s += txt(xF, 204, o.objet === 'fente' ? 'fente de largeur a' : o.objet === 'fil' ? 'fil de largeur a' : 'cheveu (a)', { a: 'middle', t: 13, c: ENCRE });
    s += `<path d="M${xF},${yc} L${xE},${yc - d} L${xE},${yc + d} Z" fill="${ROUGE}" opacity=".14"/>`;
    s += ligne(xF, yc, xE, yc - d, ROUGE, 1.6) + ligne(xF, yc, xE, yc + d, ROUGE, 1.6) + ligne(xF, yc, xE, yc, ENCRE3, 1.2, '6 4');
    const r = 52, a = Math.atan2(d, xE - xF);
    s += `<path d="M${xF + r},${yc} A${r},${r} 0 0 0 ${f1(xF + r * Math.cos(a))},${f1(yc - r * Math.sin(a))}" fill="none" stroke="${COUL.angle}" stroke-width="2.2"/>` + txt(xF + r + 8, yc - 6, 'θ', { t: 17, g: 800, c: COUL.angle });
    s += ligne(xE, 22, xE, 160, ENCRE, 4) + txt(xE, 15, 'écran', { a: 'middle', t: 13, c: ENCRE });
    s += fl(xF, 176, xE, 176, ENCRE2, { double: true, ep: 1.5, lt: 9 }) + `<rect x="${(xF + xE) / 2 - 12}" y="165" width="24" height="20" fill="#fff"/>` + txt((xF + xE) / 2, 181, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    if (o.ell) s += fl(xE + 20, yc - d, xE + 20, yc + d, ENCRE, { double: true, ep: 1.8, lt: 9 }) + txt(xE + 28, yc + 5, 'ℓ', { t: 18, g: 800, c: ENCRE });
    else s += fl(xE + 20, yc, xE + 20, yc - d, ENCRE, { double: true, ep: 1.8, lt: 9 }) + txt(xE + 28, yc - d / 2 + 6, 'd', { t: 18, g: 800, c: ENCRE });
    return svg(LE, H, s, aria, 'di-fig-large');
  }
  // fentes d'Young : laser, deux fentes, écran
  function figYoungEtroite(aria) {
    const H = 214, yc = 98, xF = 112, xE = 256, a = 52;
    let s = `<rect x="4" y="${yc - 26}" width="46" height="52" rx="6" fill="${ENCRE}"/>` + txt(27, yc + 5, 'laser', { a: 'middle', c: '#fff', t: 14, g: 700 });
    s += `<rect x="50" y="${yc - a / 2 - 10}" width="${xF - 50}" height="${a + 20}" fill="${ROUGE}" opacity=".28"/>`;
    s += ligne(xF, 22, xF, yc - a / 2 - 4, ENCRE, 5) + ligne(xF, yc - a / 2 + 4, xF, yc + a / 2 - 4, ENCRE, 5) + ligne(xF, yc + a / 2 + 4, xF, 180, ENCRE, 5);
    s += nomI(xF - 12, yc - a / 2 + 5, 'F', '1', { a: 'end', t: 16 }) + nomI(xF - 12, yc + a / 2 + 5, 'F', '2', { a: 'end', t: 16 });
    [yc - a / 2, yc + a / 2].forEach(y => { s += `<path d="M${xF},${y} L${xE},${y - 48} L${xE},${y + 48} Z" fill="${ROUGE}" opacity=".12"/>`; });
    s += ligne(xE, 20, xE, 180, ENCRE, 4) + txt(xE, 14, 'écran', { a: 'middle', t: 13, c: ENCRE });
    for (let k = -4; k <= 4; k++) s += ligne(xE + 6, yc + k * 15, xE + 18, yc + k * 15, ROUGE, 5);
    s += fl(xF + 13, yc - a / 2, xF + 13, yc + a / 2, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xF + 20, yc + 5, 'a', { t: 16, g: 800, c: ENCRE });
    s += fl(xF, 198, xE, 198, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + `<rect x="${(xF + xE) / 2 - 12}" y="186" width="24" height="22" fill="#fff"/>` + txt((xF + xE) / 2, 204, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    return svg(LE, H, s, aria, 'di-fig-large');
  }
  // plaque des fentes d'Young : textes à droite de la plaque, sur plusieurs lignes
  function figDeuxFentesEtroite(o, aria) {
    const H = 280, xP = 40, ep = 18, y1 = 78, y2 = 214, h = 24, xl = xP + ep + 14, xa = xP + ep + 40;
    let s = `<rect x="${xP}" y="8" width="${ep}" height="${y1 - h / 2 - 8}" fill="${ENCRE}"/><rect x="${xP}" y="${y1 + h / 2}" width="${ep}" height="${y2 - y1 - h}" fill="${ENCRE}"/><rect x="${xP}" y="${y2 + h / 2}" width="${ep}" height="${252 - y2 - h / 2}" fill="${ENCRE}"/>`;
    [y1, y2].forEach(y => { s += `<rect x="4" y="${y - h / 2}" width="${xP - 4}" height="${h}" fill="${ROUGE}" opacity=".25"/>`; });
    // largeur d'une fente (diffraction)
    s += ligne(xP + ep, y1 - h / 2, xl + 6, y1 - h / 2, ENCRE2, 1.1, '3 3') + ligne(xP + ep, y1 + h / 2, xl + 6, y1 + h / 2, ENCRE2, 1.1, '3 3');
    s += fl(xl, y1 - h / 2, xl, y1 + h / 2, COUL.angle, { double: true, ep: 1.6, lt: 7 }) + txt(xl + 8, y1 - h / 2 - 8, o.larg, { t: 17, g: 800, c: COUL.angle });
    s += txt(xl + 30, 18, 'largeur d’une fente', { t: 13, c: ENCRE }) + txt(xl + 30, 36, '→ diffraction', { t: 13, g: 700, c: COUL.angle }) + txt(xl + 30, 54, '(tache centrale ℓ)', { t: 13, g: 700, c: COUL.angle });
    // distance entre les fentes, de centre à centre (interférences)
    s += ligne(xP - 8, y1, xa + 8, y1, ENCRE2, 1.1, '3 3') + ligne(xP - 8, y2, xa + 8, y2, ENCRE2, 1.1, '3 3');
    s += fl(xa, y1, xa, y2, COUL.s2, { double: true, ep: 1.6, lt: 8 });
    const a12 = o.ecart === DI.a12, xt = xa + (a12 ? 44 : 28), ym = (y1 + y2) / 2;
    s += a12 ? nomI(xa + 8, ym + 5, 'a', '1−2', { a: 'start', t: 17, c: COUL.s2 }) : txt(xa + 10, ym + 5, o.ecart, { t: 17, g: 800, c: COUL.s2 });
    [['distance entre les fentes', ENCRE, 500], ['(de centre à centre)', ENCRE2, 500], ['→ interférences', COUL.s2, 700], ['(interfrange i)', COUL.s2, 700]]
      .forEach(([t, c, g], j) => { s += txt(xt, ym - 22 + 18 * j, t, { t: 13, g, c }); });
    s += txt(4, H - 6, 'plaque vue de côté (très agrandie)', { t: 13, c: ENCRE3 });
    return svg(LE, H, s, aria, 'di-fig-large');
  }
  // vue de côté : S1, S2, écran, M d'abscisse x
  function figCoteEtroite(o, aria) {
    const H = 262, xS = o.a12 ? 88 : 72, xE = 248, yc = 120, a = 76, yM = 46, nA = o.a12 ? 'a₁₋₂' : 'a';
    let s = ligne(xS, 14, xS, yc - a / 2 - 4, ENCRE, 4) + ligne(xS, yc - a / 2 + 4, xS, yc + a / 2 - 4, ENCRE, 4) + ligne(xS, yc + a / 2 + 4, xS, 206, ENCRE, 4);
    s += `<path d="M${xS},${yc - a / 2} L${xE},${yM} L${xS},${yc + a / 2} Z" fill="${COUL.fond}" opacity=".8"/>`;
    s += ligne(xS, yc - a / 2, xE, yM, ENCRE, 2) + ligne(xS, yc + a / 2, xE, yM, COUL.s2, 2) + ligne(xS, yc, xE, yc, ENCRE3, 1.2, '6 4');
    s += ligne(xE, 14, xE, 206, ENCRE, 4) + fl(xE + 28, yc, xE + 28, 12, ENCRE, { ep: 1.5, lt: 9 }) + txt(xE + 35, 22, 'x', { t: 16, g: 800, c: ENCRE });
    s += `<circle cx="${xE}" cy="${yM}" r="6" fill="${COUL.s2}"/>` + txt(xE - 8, yM - 10, 'M', { a: 'end', t: 16, g: 800, c: ENCRE }) + txt(xE + 8, yc + 18, 'O', { t: 15, g: 700, c: ENCRE2 });
    s += fl(xE + 11, yc, xE + 11, yM, COUL.s2, { double: true, ep: 1.6, lt: 7 }) + txt(xE + 16, (yc + yM) / 2 + 5, 'x', { t: 14, g: 800, c: COUL.s2 });
    s += nomI(xS - 9, yc - a / 2 + 5, 'S', '1', { a: 'end', t: 16 }) + nomI(xS - 9, yc + a / 2 + 5, 'S', '2', { a: 'end', t: 16, c: COUL.s2 });
    s += fl(xS - 42, yc - a / 2, xS - 42, yc + a / 2, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xS - 49, yc + 5, nA, { a: 'end', t: 15, g: 800, c: ENCRE });
    s += fl(xS, 222, xE, 222, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + `<rect x="${(xS + xE) / 2 - 12}" y="210" width="24" height="22" fill="#fff"/>` + txt((xS + xE) / 2, 228, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    s += txt(4, H - 6, 'schéma : ' + nA + ' et x très agrandis', { t: 13, c: ENCRE3 });
    return svg(LE, H, s, aria, 'di-fig-moyenne');
  }
  // figure « très importante » : axe x tracé de haut en bas, franges brillantes à gauche, sombres à droite
  function figImportantEtroite(o, aria) {
    const i = 68, y0 = 100, xa = 134, H = 384, X = k => y0 + k * i;
    let s = fl(xa, 8, xa, 336, ENCRE, { ep: 1.6, lt: 10 }) + txt(xa + 12, 336, 'x', { t: 16, g: 800, c: ENCRE });
    for (let k = -1; k <= 3; k++) s += `<rect x="${xa - 5}" y="${X(k) - 9}" width="10" height="18" rx="3" fill="${ROUGE}"/>`;
    // cotes : pointillés jusqu'à la droite de la figure
    if (!o.sansCotes) {
      const xc = 284;
      [0, 1].forEach(k => { s += ligne(xa + 9, X(k), xc + 6, X(k), ENCRE3, 1.1, '3 3'); });
      s += ligne(246, X(1.5), xc + 6, X(1.5), ENCRE3, 1.1, '3 3');
      s += fl(xc, X(0), xc, X(1), ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xc - 7, X(0.5) + 5, 'i', { a: 'end', t: 16, g: 800, c: ENCRE });
      s += fl(xc, X(1), xc, X(1.5), ENCRE, { double: true, ep: 1.4, lt: 6 }) + txt(xc - 7, X(1.25) + 5, 'i / 2', { a: 'end', t: 14, g: 800, c: ENCRE });
    }
    [[-1, 'δ = −λ', 'k = −1'], [0, 'δ = 0', 'k = 0'], [1, 'δ = λ', 'k = 1'], [2, 'δ = 2λ', 'k = 2']].forEach(([k, d, kk]) => {
      s += txt(8, X(k) - 1, d, { t: 15, g: 800, c: COUL.s2 }) + txt(8, X(k) + 16, kk, { t: 13, c: ENCRE2 }) + fl(74, X(k), xa - 9, X(k), COUL.s2, { ep: 1.4, lt: 7 }); });
    [[-0.5, 'δ = −0,5λ'], [0.5, 'δ = 0,5λ'], [1.5, 'δ = 1,5λ']].forEach(([k, d]) => { s += fl(172, X(k), xa + 6, X(k), ENCRE2, { ep: 1.4, lt: 7 }) + txt(178, X(k) + 5, d, { t: 14, g: 700, c: ENCRE }); });
    s += txt(4, H - 24, 'à gauche, franges brillantes : δ = kλ', { t: 13, c: ENCRE2 }) + txt(4, H - 6, 'à droite, franges sombres : δ = (k + ½)λ', { t: 13, c: ENCRE2 });
    return svg(LE, H, s, aria, 'di-fig-large');
  }

  // image (data URL) d'une bande de franges : f(u) donne [r, g, b] (0 à 255) pour u de −1 à 1
  function bande(larg, f) {
    const cv = document.createElement('canvas'); cv.width = larg; cv.height = 1;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(larg, 1);
    for (let i = 0; i < larg; i++) { const c = f(-1 + 2 * (i + .5) / larg); img.data.set([c[0], c[1], c[2], 255], 4 * i); }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }
  // image d'une figure à symétrie de révolution (anneaux) : f(r) pour r de 0 à 1
  function disque(n, f) {
    const cv = document.createElement('canvas'); cv.width = n; cv.height = n;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const r = Math.hypot(i - n / 2 + .5, j - n / 2 + .5) / (n / 2), c = f(r, (i - n / 2) / (n / 2), (j - n / 2) / (n / 2));
      img.data.set([c[0], c[1], c[2], 255], 4 * (j * n + i));
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }
  // lumière blanche : somme des couleurs de 400 à 700 nm, figure f(u, nm) (intensité 0 à 1)
  function blanc(f, u) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let nm = 410; nm <= 690; nm += 20) { const I = f(u, nm), c = rgbLambda(nm); r += c[0] * I; g += c[1] * I; b += c[2] * I; n++; }
    const k = 2.4 / n;
    return [Math.min(255, r * k), Math.min(255, g * k), Math.min(255, b * k)];
  }

  /* ---------- Montage de la diffraction (cours, page 2) ---------- */
  function figMontage(o) {
    o = Object.assign({ ell: false, objet: 'fente' }, o);
    const aria = `Montage${NB}: un laser éclaire ${o.objet === 'fente' ? 'une fente' : 'un fil'} de largeur a${NB}; sur l’écran à la distance D, la tache centrale${o.ell ? ' a une largeur ℓ' : ' a une demi-largeur d'}${NB}; θ est l’angle de diffraction.`;
    if (petit()) return figMontageEtroite(o, aria);   // version téléphone
    const W = 540, H = 230, yc = 115, xF = 190, xE = 470, d = 62;
    let s = `<rect x="16" y="${yc - 18}" width="92" height="36" rx="6" fill="${ENCRE}"/>` + txt(62, yc + 5, 'laser', { a: 'middle', c: '#fff', t: 14, g: 700 });
    s += ligne(108, yc, xF, yc, ROUGE, 4);
    // fente (deux traits) ou fil (un trait)
    if (o.objet === 'fente') s += ligne(xF, 30, xF, yc - 6, ENCRE, 5) + ligne(xF, yc + 6, xF, 200, ENCRE, 5);
    else s += ligne(xF, yc - 6, xF, yc + 6, ENCRE, 5) + `<circle cx="${xF}" cy="${yc}" r="3" fill="${ENCRE}"/>`;
    s += txt(xF, 220, o.objet === 'fente' ? 'fente de largeur a' : o.objet === 'fil' ? 'fil de largeur a' : 'cheveu (a)', { a: 'middle', t: 13, c: ENCRE });
    // faisceau diffracté (angle agrandi)
    s += `<path d="M${xF},${yc} L${xE},${yc - d} L${xE},${yc + d} Z" fill="${ROUGE}" opacity=".14"/>`;
    s += ligne(xF, yc, xE, yc - d, ROUGE, 1.6) + ligne(xF, yc, xE, yc + d, ROUGE, 1.6) + ligne(xF, yc, xE, yc, ENCRE3, 1.2, '6 4');
    // angle θ
    const r = 70, a = Math.atan2(d, xE - xF);
    s += `<path d="M${xF + r},${yc} A${r},${r} 0 0 0 ${f1(xF + r * Math.cos(a))},${f1(yc - r * Math.sin(a))}" fill="none" stroke="${COUL.angle}" stroke-width="2.2"/>` + txt(xF + r + 10, yc - 9, 'θ', { t: 17, g: 800, c: COUL.angle });
    // écran
    s += ligne(xE, 24, xE, 206, ENCRE, 4) + txt(xE, 18, 'écran', { a: 'middle', t: 13, c: ENCRE });
    // D
    s += fl(xF, 200, xE, 200, ENCRE2, { double: true, ep: 1.5, lt: 9 }) + `<rect x="${(xF + xE) / 2 - 12}" y="186" width="24" height="18" fill="#fff"/>` + txt((xF + xE) / 2, 200, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    if (o.ell) s += fl(xE + 22, yc - d, xE + 22, yc + d, ENCRE, { double: true, ep: 1.8, lt: 9 }) + txt(xE + 30, yc + 5, 'ℓ', { t: 18, g: 800, c: ENCRE });
    else s += fl(xE + 22, yc, xE + 22, yc - d, ENCRE, { double: true, ep: 1.8, lt: 9 }) + txt(xE + 30, yc - d / 2 + 6, 'd', { t: 18, g: 800, c: ENCRE });
    return svg(W, H, s, aria, 'di-fig-large');
  }

  /* ---------- Triangle : tan θ = d / D ---------- */
  function figTriangle(o) {
    o = o || {};
    const p = petit(), W = p ? 300 : 380, H = 150, x0 = p ? 10 : 30, x1 = p ? 232 : 330, y0 = 120, h = 80;
    let s = `<path d="M${x0},${y0} L${x1},${y0} L${x1},${y0 - h} Z" fill="${COUL.fond}" stroke="${ENCRE}" stroke-width="2"/>`;
    s += `<path d="M${x1 - 12},${y0} L${x1 - 12},${y0 - 12} L${x1},${y0 - 12}" fill="none" stroke="${ENCRE}" stroke-width="1.3"/>`;
    const a = Math.atan2(h, x1 - x0);
    s += `<path d="M${x0 + 60},${y0} A60,60 0 0 0 ${f1(x0 + 60 * Math.cos(a))},${f1(y0 - 60 * Math.sin(a))}" fill="none" stroke="${COUL.angle}" stroke-width="2.2"/>` + txt(x0 + 70, y0 - 8, 'θ', { t: 17, g: 800, c: COUL.angle });
    s += txt((x0 + x1) / 2, y0 + 22, 'D (côté adjacent)', { a: 'middle', t: 14, c: ENCRE });
    s += txt(x1 + 8, y0 - h / 2 + 5, o.ell ? 'ℓ / 2' : 'd', { t: 16, g: 800, c: ENCRE }) + txt(x1 + 8, y0 - h / 2 + 22, '(opposé)', { t: p ? 13 : 11, c: ENCRE2 });
    return svg(W, H, s, `Triangle rectangle${NB}: angle θ, côté adjacent D, côté opposé ${o.ell ? 'ℓ / 2' : 'd'}.`, 'di-fig-moyenne');
  }

  /* ---------- Figure sur l'écran, vue de face ---------- */
  function figTache(type, o) {
    o = Object.assign({ nm: 650, blanche: false, largeur: 420 }, o);
    const W = o.largeur, rgb = rgbLambda(o.nm);
    const I = (u, nm) => type === 'trou' ? airy(u * 12 * 650 / nm) : sinc2(u * 14 * 650 / nm);
    let s, aria;
    if (type === 'trou') {
      const n = Math.min(220, W), url = disque(n, r => { const v = o.blanche ? blanc((u, nm) => eclat(I(u, nm)), r) : rgb.map(c => c * eclat(I(r, o.nm))); return v; });
      s = `<rect x="0" y="0" width="${W}" height="${n}" rx="10" fill="#111"/><image href="${url}" x="${(W - n) / 2}" y="0" width="${n}" height="${n}"/>`;
      return svg(W, n, s, 'Écran vu de face : tache centrale ronde entourée d’anneaux (diffraction par une ouverture circulaire).', 'di-fig-moyenne');
    }
    const url = bande(W, u => (o.blanche ? blanc((x, nm) => eclat(I(x, nm)), u) : rgb.map(c => c * eclat(I(u, o.nm)))));
    s = `<rect x="0" y="0" width="${W}" height="60" rx="10" fill="#111"/><image href="${url}" x="0" y="18" width="${W}" height="24" preserveAspectRatio="none"/>`;
    aria = 'Écran vu de face : tache centrale allongée, deux fois plus large que les taches secondaires, alignées de part et d’autre (fente ou fil).';
    return svg(W, 60, s, aria, 'di-fig-moyenne');
  }

  /* ---------- Graphique y = f(1/a) ---------- */
  function figDroite(o) {
    const W = 460, H = 280, X0 = 70, Y0 = 230, LX = 360, LY = 200;
    const px = x => X0 + x / o.xmax * LX, py = y => Y0 - y / o.ymax * LY;
    let s = '';
    for (let i = 0; i <= 5; i++) { s += ligne(px(o.xmax * i / 5), Y0, px(o.xmax * i / 5), Y0 - LY, COUL.grille, 1, '3 3') + txt(px(o.xmax * i / 5), Y0 + 18, o.fx(o.xmax * i / 5), { a: 'middle', t: 12 }); }
    for (let j = 0; j <= 4; j++) { s += ligne(X0, py(o.ymax * j / 4), X0 + LX, py(o.ymax * j / 4), COUL.grille, 1, '3 3') + txt(X0 - 6, py(o.ymax * j / 4) + 4, o.fy(o.ymax * j / 4), { a: 'end', t: 12 }); }
    s += fl(X0, Y0, X0 + LX + 18, Y0, ENCRE, { ep: 1.6, lt: 9 }) + fl(X0, Y0, X0, Y0 - LY - 16, ENCRE, { ep: 1.6, lt: 9 });
    s += txt(X0 + LX + 14, Y0 + 34, o.xlab, { a: 'end', t: 13, c: ENCRE }) + txt(X0 + 6, Y0 - LY - 8, o.ylab, { t: 13, c: ENCRE });
    if (o.k) s += ligne(px(0), py(0), px(o.xmax), py(o.k * o.xmax), COUL.s2, 2.2);
    o.pts.forEach(p => { s += `<path d="M${f1(px(p[0]) - 5)},${f1(py(p[1]) - 5)} l10,10 m0,-10 l-10,10" stroke="${ENCRE}" stroke-width="2"/>`; });
    // point lu sur la droite : pointillés vers les deux axes, rond, nom
    if (o.lu) {
      const [xl, yl] = o.lu;
      s += ligne(px(xl), Y0, px(xl), py(yl), COUL.angle, 1.6, '5 4') + ligne(X0, py(yl), px(xl), py(yl), COUL.angle, 1.6, '5 4');
      s += `<circle cx="${f1(px(xl))}" cy="${f1(py(yl))}" r="6" fill="#fff" stroke="${COUL.angle}" stroke-width="2.6"/>` + txt(px(xl) - 10, py(yl) - 10, 'P', { a: 'end', t: 15, g: 800, c: COUL.angle });
    }
    if (o.eq) s += `<rect x="${X0 + 14}" y="${Y0 - LY + 4}" width="${o.eq.length * 7.6 + 16}" height="24" rx="6" fill="#fff" stroke="${COUL.s2}"/>` + txt(X0 + 22, Y0 - LY + 21, o.eq, { t: 14, g: 700, c: COUL.s2 });
    return svg(W, H, s, o.aria || 'Points de mesure alignés sur une droite qui passe par l’origine.', 'di-fig-moyenne');
  }

  /* ---------- Houle et port (ex. 2) ---------- */
  function figPort() {
    const W = 420, H = 220, xd = 170, y1 = 95, y2 = 125;
    let s = `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#eef1f8"/>`;
    for (let x = 20; x < xd - 10; x += 22) s += ligne(x, 16, x, H - 16, '#5a6b9a', 2);
    s += `<rect x="${xd}" y="10" width="14" height="${y1 - 10}" fill="${ENCRE2}"/><rect x="${xd}" y="${y2}" width="14" height="${H - 10 - y2}" fill="${ENCRE2}"/>`;
    for (let r = 22; r < 240; r += 22) s += `<path d="M${xd + 14},${(y1 + y2) / 2 - r} A${r},${r} 0 0 1 ${xd + 14},${(y1 + y2) / 2 + r}" fill="none" stroke="#5a6b9a" stroke-width="2" opacity="${Math.max(.2, 1 - r / 260)}"/>`;
    s += fl(xd - 10, y1, xd - 10, y2, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xd - 16, (y1 + y2) / 2 + 5, 'ℓ', { a: 'end', t: 16, g: 800, c: ENCRE });
    s += txt(60, H - 4, 'houle (large)', { a: 'middle', t: 12, c: ENCRE }) + txt(320, H - 4, 'port', { a: 'middle', t: 12, c: ENCRE });
    [[260, 60], [300, 160], [340, 110]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="${ENCRE}"/>`; });
    return svg(W, H, s, 'La houle arrive par la gauche sur l’entrée du port, large de ℓ = 25 m ; après l’entrée, les vagues deviennent circulaires et atteignent les bateaux.', 'di-fig-moyenne');
  }

  /* ---------- Ondes planes qui passent par une ouverture ---------- */
  function figOnde(o) {
    o = Object.assign({ cas: 'large' }, o);
    // H : hauteur de la cuve ; la légende est écrite dessous (HT)
    const W = 300, H = 200, HT = 226, xo = 120, yc = 100, a = o.cas === 'large' ? 120 : 20, lam = 20;
    let s = `<clipPath id="cuve-${o.cas}"><rect x="0" y="0" width="${W}" height="${H}" rx="10"/></clipPath><rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#eef1f8"/><g clip-path="url(#cuve-${o.cas})">`;
    for (let x = 12; x < xo; x += lam) s += ligne(x, 8, x, H - 8, '#5a6b9a', 2);
    s += `<rect x="${xo}" y="0" width="10" height="${yc - a / 2}" fill="${ENCRE2}"/><rect x="${xo}" y="${yc + a / 2}" width="10" height="${H - yc - a / 2}" fill="${ENCRE2}"/>`;
    if (o.cas === 'large') {
      for (let x = xo + 10 + lam; x < W - 6; x += lam) { s += ligne(x, yc - a / 2 + 4, x, yc + a / 2 - 4, '#5a6b9a', 2); s += `<path d="M${x},${yc - a / 2 + 4} q-6,-10 -10,-16 M${x},${yc + a / 2 - 4} q-6,10 -10,16" fill="none" stroke="#5a6b9a" stroke-width="1.5" opacity=".5"/>`; }
    } else for (let r = lam; r < 190; r += lam) s += `<path d="M${xo + 10},${yc - r} A${r},${r} 0 0 1 ${xo + 10},${yc + r}" fill="none" stroke="#5a6b9a" stroke-width="2" opacity="${Math.max(.25, 1 - r / 200)}"/>`;
    s += '</g>' + txt(W / 2, HT - 6, o.cas === 'large' ? 'a ≫ λ : peu de diffraction' : 'a proche de λ : diffraction', { a: 'middle', t: 13, g: 700, c: ENCRE });
    return svg(W, HT, s, o.cas === 'large' ? 'Ouverture bien plus large que la longueur d’onde : l’onde passe presque sans changer de direction.' : 'Ouverture de l’ordre de la longueur d’onde : l’onde ressort en cercles, dans toutes les directions.', 'di-fig-petite');
  }

  /* ---------- Les deux ondes le long des chemins (cours, page 5) ---------- */
  function figChemins(r, o) {
    o = o || {};
    const p = petit(), W = p ? 300 : 460, H = p ? 212 : 270, S1 = p ? [38, 44] : [60, 70], S2 = p ? [38, 170] : [60, 230], M = p ? [264, 76] : [410, 110], lam = p ? 30 : 46, amp = p ? 10 : 14;
    const L1 = Math.hypot(M[0] - S1[0], M[1] - S1[1]), L2 = Math.hypot(M[0] - S2[0], M[1] - S2[1]);
    // longueur d'onde dessinée : S1M contient n1 longueurs d'onde (entier : l'onde de S1 arrive en M
    // avec la même phase qu'au départ), S2M en contient n1 + r
    const n1 = Math.round(L1 / lam), l1 = L1 / n1, l2 = L2 / (n1 + r);
    // élongation comptée depuis la source : les deux sources émettent en phase (même départ),
    // les ondes arrivent en M décalées de r longueurs d'onde
    const onde = (A, L, l, c) => { const ux = (M[0] - A[0]) / L, uy = (M[1] - A[1]) / L, pts = []; for (let k = 0; k <= 200; k++) { const u = L * k / 200, v = amp * Math.sin(2 * Math.PI * u / l); pts.push([A[0] + ux * u - uy * v, A[1] + uy * u + ux * v]); } return path(pts, { c, ep: 2.4 }); };
    let s = ligne(S1[0], S1[1], M[0], M[1], ENCRE3, 1.2, '4 4') + ligne(S2[0], S2[1], M[0], M[1], ENCRE3, 1.2, '4 4');
    // δ : la portion en plus sur S2M, depuis S2
    if (Math.abs(r) > .01) {
      const ux = (M[0] - S2[0]) / L2, uy = (M[1] - S2[1]) / L2, d = r * l2;
      s += `<line x1="${S2[0]}" y1="${S2[1]}" x2="${f1(S2[0] + ux * d)}" y2="${f1(S2[1] + uy * d)}" stroke="var(--med-or)" stroke-width="20" opacity=".75"/>`;   // même couleur que dans l'animation
      s += txt(S2[0] + ux * d / 2 + 6, S2[1] + uy * d / 2 + 32, `δ${NB}=${NB}${DI.rLambda(r)}`, { t: 17, g: 800, c: COUL.s2 });
    }
    s += onde(S1, L1, l1, COUL.s1) + onde(S2, L2, l2, COUL.s2);
    s += `<circle cx="${S1[0]}" cy="${S1[1]}" r="6" fill="${ENCRE}"/><circle cx="${S2[0]}" cy="${S2[1]}" r="6" fill="${COUL.s2}"/><circle cx="${M[0]}" cy="${M[1]}" r="6" fill="${ENCRE}"/>`;
    s += nomI(S1[0] - 18, S1[1] + 6, 'S', '1', { t: p ? 16 : 15 }) + nomI(S2[0] - 18, S2[1] + 6, 'S', '2', { t: p ? 16 : 15, c: COUL.s2 }) + txt(M[0] + 12, M[1] + 6, 'M', { t: 16, g: 800, c: ENCRE });
    return svg(W, H, s, `Les deux ondes le long de S₁M et de S₂M${NB}; sur S₂M, une portion d’onde en plus${NB}: la différence de marche δ${NB}=${NB}${DI.rLambda(r)}.`, 'di-fig-moyenne');
  }

  /* ---------- Graphiques temporels en M ---------- */
  function figTemporel(r) {
    const e = petit(), W = e ? 300 : 440, H = 300, x0 = e ? 12 : 40, x1 = e ? 284 : 420, A = 22, per = e ? 84 : 120;
    const ph = 2 * Math.PI * r;
    let s = '';
    [['onde reçue de S₁ en M', 0, COUL.s1, 1], ['onde reçue de S₂ en M', ph, COUL.s2, 1], ['superposition des deux ondes en M', null, COUL.somme, 2]].forEach(([nom, p, c, k], j) => {
      const yc = 50 + j * 95;
      s += fl(x0, yc, x1 + 8, yc, ENCRE2, { ep: 1.2, lt: 7 }) + ligne(x0, yc - 40, x0, yc + 40, ENCRE2, 1.2) + txt(x0 + 6, yc - 32, nom, { t: e ? 13.5 : 13, c: ENCRE }) + txt(x1 + 4, yc + (e ? 34 : 16), 'temps', { a: 'end', t: e ? 13.5 : 11, c: ENCRE2 });
      const pts = [];
      for (let x = x0; x <= x1; x += 2) { const t = 2 * Math.PI * (x - x0) / per; pts.push([x, yc - (p === null ? A * (Math.sin(t) + Math.sin(t - ph)) : A * Math.sin(t - p))]); }
      s += path(pts, { c, ep: 2.4 });
    });
    return svg(W, H, s, `Onde reçue de S₁, onde reçue de S₂ et leur somme en M, pour δ${NB}=${NB}${DI.rLambda(r)}.`, 'di-fig-moyenne');
  }

  /* ---------- Cuve à ondes : deux sources synchrones ---------- */
  function figCuve(o) {
    o = Object.assign({ flotteurs: false }, o);
    const W = 420, H = 260, S1 = [40, 105], S2 = [40, 155], lam = 22, t = petit() ? 20 : 15;   // lettres plus grandes sur téléphone
    const n = 140, cv = document.createElement('canvas'); cv.width = n * W / H | 0; cv.height = n;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(cv.width, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < cv.width; i++) {
      const x = (i + .5) * W / cv.width, y = (j + .5) * H / n, r1 = Math.hypot(x - S1[0], y - S1[1]), r2 = Math.hypot(x - S2[0], y - S2[1]);
      const v = (Math.cos(2 * Math.PI * r1 / lam) + Math.cos(2 * Math.PI * r2 / lam)) / 2;
      const l = 128 + 110 * v * Math.min(1, 40 / Math.sqrt(r1 + r2 + 1));
      img.data.set([l * .55, l * .62, Math.min(255, l * .95), 255], 4 * (j * cv.width + i));
    }
    ctx.putImageData(img, 0, 0);
    let s = `<image href="${cv.toDataURL()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
    s += `<circle cx="${S1[0]}" cy="${S1[1]}" r="6" fill="#fff"/><circle cx="${S2[0]}" cy="${S2[1]}" r="6" fill="#fff"/>` + nomI(S1[0] - 4, S1[1] - 12, 'S', '1', { c: '#fff', t }) + nomI(S2[0] - 4, S2[1] + 30, 'S', '2', { c: '#fff', t });
    if (o.flotteurs) {
      // A sur une ligne d'interférences constructives (δ = 0), B sur une ligne destructive (δ = λ / 2)
      const A = [250, 130], yB = (() => { let best = 0, by = 0; for (let y = 140; y < 250; y += .5) { const d = Math.hypot(250 - S2[0], y - S2[1]) - Math.hypot(250 - S1[0], y - S1[1]); const e = Math.abs(Math.abs(d) - lam / 2); if (!best || e < best) { best = e; by = y; } } return by; })();
      s += `<circle cx="${A[0]}" cy="${A[1]}" r="8" fill="#fff" stroke="${ENCRE}" stroke-width="2"/><circle cx="250" cy="${f1(yB)}" r="8" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>`;
      s += txt(A[0] + 14, A[1] + 5, '(A)', { t, g: 800, c: '#fff' }) + txt(264, yB + 5, '(B)', { t, g: 800, c: '#fff' });
    }
    return svg(W, H, s, 'Surface de l’eau éclairée par dessus : deux sources synchrones S₁ et S₂ ; les ondes se superposent, avec des lignes où l’eau ne bouge presque pas.', 'di-fig-moyenne');
  }

  /* ---------- Montage des fentes d'Young ---------- */
  function figYoung() {
    const aria = 'Fentes d’Young : un laser éclaire deux fentes fines F₁ et F₂ distantes de a ; chaque fente diffracte la lumière ; là où les deux faisceaux se recouvrent, des franges d’interférences apparaissent sur l’écran à la distance D.';
    if (petit()) return figYoungEtroite(aria);   // version téléphone
    const W = 520, H = 230, yc = 115, xF = 200, xE = 470, a = 60;
    let s = `<rect x="16" y="${yc - 30}" width="80" height="60" rx="6" fill="${ENCRE}"/>` + txt(56, yc + 5, 'laser', { a: 'middle', c: '#fff', t: 14, g: 700 });
    s += `<rect x="96" y="${yc - a / 2 - 10}" width="${xF - 96}" height="${a + 20}" fill="${ROUGE}" opacity=".28"/>`;
    s += ligne(xF, 18, xF, yc - a / 2 - 4, ENCRE, 5) + ligne(xF, yc - a / 2 + 4, xF, yc + a / 2 - 4, ENCRE, 5) + ligne(xF, yc + a / 2 + 4, xF, 212, ENCRE, 5);
    s += nomI(xF - 14, yc - a / 2 + 5, 'F', '1', { a: 'end' }) + nomI(xF - 14, yc + a / 2 + 5, 'F', '2', { a: 'end' });
    // cônes de diffraction des deux fentes, qui se recouvrent
    [yc - a / 2, yc + a / 2].forEach(y => { s += `<path d="M${xF},${y} L${xE},${y - 80} L${xE},${y + 80} Z" fill="${ROUGE}" opacity=".12"/>`; });
    s += ligne(xE, 18, xE, 212, ENCRE, 4) + txt(xE, 14, 'écran', { a: 'middle', t: 13, c: ENCRE });
    // franges sur l'écran
    for (let k = -4; k <= 4; k++) s += ligne(xE + 6, yc + k * 16, xE + 18, yc + k * 16, ROUGE, 5);
    s += fl(xF + 14, yc - a / 2, xF + 14, yc + a / 2, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xF + 22, yc + 5, 'a', { t: 16, g: 800, c: ENCRE });
    s += fl(xF, 220, xE, 220, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + `<rect x="${(xF + xE) / 2 - 12}" y="207" width="24" height="18" fill="#fff"/>` + txt((xF + xE) / 2, 221, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    return svg(W, H, s, aria, 'di-fig-large');
  }

  /* ---------- Franges vues de face (fentes d'Young) ---------- */
  function figFranges(o) {
    // n : interfranges sur toute la largeur ; env : enveloppe de diffraction (π / env : premier zéro, en unités de demi-largeur)
    o = Object.assign({ nm: 650, n: 20, env: 7, marque: null, largeur: 460 }, o);
    // téléphone, avec les deux cotes et leurs textes : même figure, moins large et moins de franges
    const e = petit() && o.marque === 'ii';
    if (e) { o.env *= 12 / o.n; o.n = 12; o.largeur = 300; }
    const W = o.largeur, rgb = rgbLambda(o.nm), H = o.marque ? 100 : 60;
    // u de −1 à 1 couvre n interfranges ; enveloppe de diffraction : sinc²
    const k = u => eclatFranges(Math.pow(Math.cos(Math.PI * u * o.n / 2), 2), sinc2(u * o.env));
    const url = bande(W, u => rgb.map(c => c * k(u)));
    let s = `<rect x="0" y="0" width="${W}" height="60" rx="10" fill="#111"/><image href="${url}" x="0" y="14" width="${W}" height="32" preserveAspectRatio="none"/>`;
    const iPx = W / o.n, xk = k => W / 2 + k * iPx;
    if (o.marque === 'i') s += ligne(xk(1), 50, xk(1), 72, ENCRE2, 1.2, '3 3') + ligne(xk(2), 50, xk(2), 72, ENCRE2, 1.2, '3 3') + fl(xk(1), 70, xk(2), 70, ENCRE, { double: true, ep: 1.6, lt: 7 }) + txt((xk(1) + xk(2)) / 2, 92, 'i', { a: 'middle', t: 17, g: 800, c: ENCRE });
    if (o.marque === 'plusieurs') s += ligne(xk(-3), 50, xk(-3), 72, ENCRE2, 1.2, '3 3') + ligne(xk(2), 50, xk(2), 72, ENCRE2, 1.2, '3 3') + fl(xk(-3), 70, xk(2), 70, ENCRE, { double: true, ep: 1.6, lt: 7 }) + txt((xk(-3) + xk(2)) / 2, 92, '5 i', { a: 'middle', t: 17, g: 800, c: ENCRE });
    if (o.marque === 'ii') {
      // i au-dessus entre deux franges brillantes (k = 1 et 2), au-dessous entre deux franges sombres
      const h = 50, b = `<g transform="translate(0 ${h})">${s}</g>`;
      let m = ligne(xk(1), 14, xk(1), h + 14, ENCRE2, 1.2, '3 3') + ligne(xk(2), 14, xk(2), h + 14, ENCRE2, 1.2, '3 3') + fl(xk(1), 22, xk(2), 22, ENCRE, { double: true, ep: 1.6, lt: 7 });
      m += txt((xk(1) + xk(2)) / 2, 14, 'i', { a: 'middle', t: 17, g: 800, c: ENCRE }) + (e ? txt(xk(1) - 8, 17, 'entre deux', { a: 'end', t: 12.5, c: ENCRE }) + txt(xk(1) - 8, 32, 'franges brillantes', { a: 'end', t: 12.5, c: ENCRE }) : txt(xk(2) + 10, 27, 'entre deux franges brillantes', { t: 12, c: ENCRE }));
      m += ligne(xk(-2.5), h + 46, xk(-2.5), h + 86, ENCRE2, 1.2, '3 3') + ligne(xk(-1.5), h + 46, xk(-1.5), h + 86, ENCRE2, 1.2, '3 3') + fl(xk(-2.5), h + 78, xk(-1.5), h + 78, ENCRE, { double: true, ep: 1.6, lt: 7 });
      m += txt((xk(-2.5) + xk(-1.5)) / 2, h + 100, 'i', { a: 'middle', t: 17, g: 800, c: ENCRE }) + txt(xk(-1.5) + 10, h + 83, 'entre deux franges sombres', { t: e ? 12.5 : 12, c: ENCRE });
      return svg(W, h + 106, b + m, 'Écran vu de face : franges brillantes et sombres régulièrement espacées, à l’intérieur de la tache de diffraction (taches latérales plus faibles de part et d’autre) ; l’interfrange i sépare deux franges brillantes consécutives, et aussi deux franges sombres consécutives.', 'di-fig-large');
    }
    return svg(W, H, s, 'Écran vu de face : franges brillantes et sombres régulièrement espacées, à l’intérieur de la tache de diffraction.', 'di-fig-large');
  }

  /* ---------- Zoom sur les deux fentes : largeur d'une fente et distance entre les fentes ---------- */
  function figDeuxFentes(o) {
    o = Object.assign({ larg: 'b', ecart: 'a' }, o);
    const aria = `Plaque percée de deux fentes, très agrandie${NB}: chaque fente a une largeur ${o.larg} (elle fixe la diffraction, donc la largeur ℓ de la tache centrale)${NB}; les centres des deux fentes sont distants de ${o.ecart.replace(/<[^>]+>/g, '')} (cette distance fixe les interférences, donc l’interfrange i).`;
    if (petit()) return figDeuxFentesEtroite(o, aria);   // version téléphone
    const W = 520, H = 230, xP = 120, ep = 22, y1 = 84, y2 = 174, h = 24;
    // lettre de l'écart : texte SVG (a₁₋₂ écrit avec un indice)
    const ecart = (x, y, c) => o.ecart === DI.a12 ? nomI(x, y, 'a', '1−2', { a: 'start', t: 16, c }) : txt(x, y, o.ecart, { t: 16, g: 800, c });
    let s = `<rect x="${xP}" y="14" width="${ep}" height="${y1 - h / 2 - 14}" fill="${ENCRE}"/><rect x="${xP}" y="${y1 + h / 2}" width="${ep}" height="${y2 - y1 - h}" fill="${ENCRE}"/><rect x="${xP}" y="${y2 + h / 2}" width="${ep}" height="${H - 14 - y2 - h / 2}" fill="${ENCRE}"/>`;
    s += `<rect x="30" y="${y1 - h / 2}" width="${xP - 30}" height="${h}" fill="${ROUGE}" opacity=".25"/><rect x="30" y="${y2 - h / 2}" width="${xP - 30}" height="${h}" fill="${ROUGE}" opacity=".25"/>`;
    s += txt(10, H - 4, 'plaque vue de côté (très agrandie)', { t: 11, c: ENCRE3 });
    // largeur d'une fente (diffraction) : textes au-dessus de la fente, pour laisser libre l'axe de la fente
    const xl = xP + ep + 22;
    s += ligne(xP + ep, y1 - h / 2, xl + 8, y1 - h / 2, ENCRE2, 1.1, '3 3') + ligne(xP + ep, y1 + h / 2, xl + 8, y1 + h / 2, ENCRE2, 1.1, '3 3');
    s += fl(xl, y1 - h / 2, xl, y1 + h / 2, COUL.angle, { double: true, ep: 1.6, lt: 7 });
    s += txt(xl + 10, y1 + 6, o.larg, { t: 17, g: 800, c: COUL.angle }) + txt(xl + 30, y1 - h / 2 - 24, 'largeur d’une fente', { t: 13, c: ENCRE }) + txt(xl + 30, y1 - h / 2 - 7, '→ diffraction (tache centrale ℓ)', { t: 13, g: 700, c: COUL.angle });
    // distance entre les fentes, de centre à centre (interférences) : axes des deux fentes
    const xa = xP + ep + 150;
    s += ligne(xP - 8, y1, xP + ep + 8, y1, ENCRE2, 1.1, '3 3') + ligne(xl + 28, y1, xa + 8, y1, ENCRE2, 1.1, '3 3') + ligne(xP - 8, y2, xa + 8, y2, ENCRE2, 1.1, '3 3');
    s += fl(xa, y1, xa, y2, COUL.s2, { double: true, ep: 1.6, lt: 8 });
    s += ecart(xa + 10, (y1 + y2) / 2 + 22, COUL.s2) + txt(xa + 34, (y1 + y2) / 2 + 6, 'distance entre les fentes', { t: 13, c: ENCRE }) + txt(xa + 34, (y1 + y2) / 2 + 23, '(de centre à centre)', { t: 12, c: ENCRE2 }) + txt(xa + 34, (y1 + y2) / 2 + 40, '→ interférences (interfrange i)', { t: 13, g: 700, c: COUL.s2 });
    return svg(W, H, s, aria, 'di-fig-large');
  }

  /* ---------- Diffraction + interférences vues de face, avec une règle (mm) ---------- */
  function figDiffInter(o) {
    o = Object.assign({ nm: 650, D: 2, b: 0.10, a: 0.50, marques: false, n: 5, larg: 'b' }, o);
    const lam = o.nm * 1e-9, ell = 2 * lam * o.D / (o.b * 1e-3) * 1e3, i = lam * o.D / (o.a * 1e-3) * 1e3;   // mm
    const W = 560, P = 16, Lb = W - 2 * P, demi = Math.ceil(ell / 2 * 1.55 / 5) * 5, pxmm = Lb / (2 * demi), X = mm => W / 2 + mm * pxmm;
    const yH = o.marques ? 34 : 6, hB = 58, yR = yH + hB + 4, H = yR + 34 + (o.marques ? 40 : 0), rgb = rgbLambda(o.nm);
    // intensité : franges (distance a entre les fentes) dans l'enveloppe de diffraction (largeur b d'une fente)
    const I = u => { const x = u * demi * 1e-3; return eclatFranges(Math.pow(Math.cos(Math.PI * o.a * 1e-3 * x / (lam * o.D)), 2), sinc2(Math.PI * o.b * 1e-3 * x / (lam * o.D))); };
    const url = bande(Lb, u => rgb.map(c => c * I(u)));
    let s = `<rect x="${P - 6}" y="${yH}" width="${Lb + 12}" height="${hB}" rx="8" fill="#111"/><image href="${url}" x="${P}" y="${yH + 6}" width="${Lb}" height="${hB - 12}" preserveAspectRatio="none"/>`;
    // règle : 0 au bord gauche, une graduation par mm, un nombre tous les 5 mm
    s += `<rect x="${P - 6}" y="${yR}" width="${Lb + 12}" height="30" rx="4" fill="${COUL.fond}" stroke="${ENCRE3}" stroke-width="1"/>`;
    for (let m = 0; m <= 2 * demi; m++) {
      const x = P + m * pxmm, g = m % 5 === 0;
      s += ligne(x, yR, x, yR + (g ? 11 : m % 5 === 0 ? 8 : 6), ENCRE, g ? 1.4 : 0.9);
      // dernier nombre suivi de l'unité, aligné à droite pour rester dans la règle
      if (m === 2 * demi) s += txt(x, yR + 25, m + NB + 'mm', { a: 'end', t: 11, g: 700, c: ENCRE });
      else if (m % 10 === 0 || (pxmm > 9 && g)) s += txt(x, yR + 25, String(m), { a: m === 0 ? 'start' : 'middle', t: 11, c: ENCRE });
    }
    if (o.marques) {
      // ℓ : entre les deux extinctions qui bordent la tache centrale (au-dessus)
      s += ligne(X(-ell / 2), 12, X(-ell / 2), yH + hB, ENCRE2, 1.2, '3 3') + ligne(X(ell / 2), 12, X(ell / 2), yH + hB, ENCRE2, 1.2, '3 3');
      s += fl(X(-ell / 2), 20, X(ell / 2), 20, COUL.angle, { double: true, ep: 1.8, lt: 8 }) + `<rect x="${X(0) - 12}" y="6" width="24" height="22" fill="#fff"/>` + txt(X(0), 25, 'ℓ', { a: 'middle', t: 18, g: 800, c: COUL.angle });
      // n interfranges au centre (au-dessous de la règle), entre deux milieux de franges brillantes
      const k0 = -Math.floor(o.n / 2), x0 = X(k0 * i), x1 = X((k0 + o.n) * i), yI = yR + 52;
      s += ligne(x0, yH + hB - 6, x0, yI + 6, COUL.s2, 1.2, '3 3') + ligne(x1, yH + hB - 6, x1, yI + 6, COUL.s2, 1.2, '3 3');
      s += fl(x0, yI, x1, yI, COUL.s2, { double: true, ep: 1.8, lt: 8 }) + `<rect x="${(x0 + x1) / 2 - 18}" y="${yI - 11}" width="36" height="22" fill="#fff"/>` + txt((x0 + x1) / 2, yI + 6, o.n + NB + 'i', { a: 'middle', t: 16, g: 800, c: COUL.s2 });
    }
    // sur téléphone, la figure défile ; le bouton l'affiche entière, en paysage plein écran (DI.agrandir)
    return '<div class="di-regle">' + svg(W, H, s, `Écran vu de face${NB}: des franges d’interférences régulièrement espacées à l’intérieur de la tache centrale de diffraction, bordée de deux zones sombres${NB}; une règle graduée en millimètres est posée dessous${o.marques ? `${NB}; ℓ est coté entre les deux zones sombres qui bordent la tache centrale, et ${o.n} interfranges au centre` : ''}.`, 'di-fig-large di-fig-regle') + '<button type="button" class="btn btn-secondary di-agrandir">Agrandir la figure</button></div>';
  }

  /* ---------- Trous d'Young ---------- */
  function figTrous() {
    const n = 220, rgb = rgbLambda(650);
    const url = disque(n, (r, x) => { const k = eclatFranges(Math.pow(Math.cos(Math.PI * x * 3.5), 2), airy(r * 9)); return rgb.map(c => c * k); });
    return svg(260, n, `<rect x="0" y="0" width="260" height="${n}" rx="10" fill="#111"/><image href="${url}" x="20" y="0" width="${n}" height="${n}"/>`, 'Trous d’Young : des franges rectilignes à l’intérieur d’une tache ronde (diffraction par chaque trou).', 'di-fig-petite');
  }

  /* ---------- Vue de côté : δ = a x / D ---------- */
  function figCote(o) {
    o = o || {};
    const nA = o.a12 ? 'a₁₋₂' : 'a';
    const aria = `Vue de côté${NB}: les sources S₁ et S₂ distantes de ${nA}, l’écran à la distance D, le point M d’abscisse x repérée depuis O.`;
    if (petit()) return figCoteEtroite(o, aria);   // version téléphone
    const W = 480, H = 260, xS = 90, xE = 430, yc = 140, a = 90, yM = 50;
    let s = ligne(xS, 20, xS, yc - a / 2 - 4, ENCRE, 4) + ligne(xS, yc - a / 2 + 4, xS, yc + a / 2 - 4, ENCRE, 4) + ligne(xS, yc + a / 2 + 4, xS, 240, ENCRE, 4);
    s += `<path d="M${xS},${yc - a / 2} L${xE},${yM} L${xS},${yc + a / 2} Z" fill="${COUL.fond}" opacity=".8"/>`;
    s += ligne(xS, yc - a / 2, xE, yM, ENCRE, 2) + ligne(xS, yc + a / 2, xE, yM, COUL.s2, 2) + ligne(xS, yc, xE, yc, ENCRE3, 1.2, '6 4');
    s += ligne(xE, 16, xE, 244, ENCRE, 4) + fl(xE + 24, yc, xE + 24, 20, ENCRE, { ep: 1.5, lt: 9 }) + txt(xE + 32, 30, 'x', { t: 16, g: 800, c: ENCRE });
    s += `<circle cx="${xE}" cy="${yM}" r="6" fill="${COUL.s2}"/>` + txt(xE - 10, yM - 8, 'M', { a: 'end', t: 16, g: 800, c: ENCRE }) + txt(xE + 8, yc + 18, 'O', { t: 15, g: 700, c: ENCRE2 });
    s += fl(xE + 12, yc, xE + 12, yM, COUL.s2, { double: true, ep: 1.6, lt: 7 }) + txt(xE + 16, (yc + yM) / 2 + 20, 'x', { t: 14, g: 800, c: COUL.s2 });
    s += nomI(xS - 12, yc - a / 2 + 5, 'S', '1', { a: 'end' }) + nomI(xS - 12, yc + a / 2 + 5, 'S', '2', { a: 'end', c: COUL.s2 });
    s += fl(xS - 46, yc - a / 2, xS - 46, yc + a / 2, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(xS - 52, yc + 5, nA, { a: 'end', t: 15, g: 800, c: ENCRE });
    s += fl(xS, 250, xE, 250, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + `<rect x="${(xS + xE) / 2 - 12}" y="238" width="24" height="18" fill="#fff"/>` + txt((xS + xE) / 2, 252, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    s += txt(xS + 20, 20, 'schéma : ' + nA + ' et x très agrandis', { t: 11, c: ENCRE3 });
    return svg(W, H, s, aria, 'di-fig-moyenne');
  }

  /* ---------- La figure « TRÈS IMPORTANT » ---------- */
  function figImportant(o) {
    o = o || {};
    const aria = 'Sur l’axe x de l’écran : les franges brillantes où δ = −λ, 0, λ, 2λ (k = −1, 0, 1, 2), les franges sombres où δ = −0,5λ, 0,5λ, 1,5λ ; i entre deux franges brillantes, i / 2 entre une frange brillante et la frange sombre voisine.';
    if (petit()) return figImportantEtroite(o, aria);   // version téléphone
    const W = 560, H = 210, xc = 250, i = 96, y = 110;
    const X = k => xc + k * i;
    let s = fl(14, y, W - 10, y, ENCRE, { ep: 1.6, lt: 10 }) + txt(W - 12, y + 22, 'x', { a: 'end', t: 16, g: 800, c: ENCRE });
    for (let k = -2; k <= 3; k++) { if (X(k) < 20 || X(k) > W - 30) continue; s += `<rect x="${X(k) - 9}" y="${y - 5}" width="18" height="10" rx="3" fill="${ROUGE}"/>`; }
    const etb = [[-1, 'δ = −λ', 'k = −1'], [0, 'δ = 0', 'k = 0'], [1, 'δ = λ', 'k = 1'], [2, 'δ = 2λ', 'k = 2']];
    etb.forEach(([k, d, kk]) => { s += txt(X(k), 30, d, { a: 'middle', t: 15, g: 800, c: COUL.s2 }) + txt(X(k), 50, kk, { a: 'middle', t: 13, c: ENCRE2 }) + fl(X(k), 56, X(k), y - 9, COUL.s2, { ep: 1.4, lt: 7 }); });
    [[-0.5, 'δ = −0,5λ'], [0.5, 'δ = 0,5λ'], [1.5, 'δ = 1,5λ']].forEach(([k, d]) => { s += fl(X(k), 170, X(k), y + 6, ENCRE2, { ep: 1.4, lt: 7 }) + txt(X(k), 188, d, { a: 'middle', t: 14, g: 700, c: ENCRE }); });
    if (!o.sansCotes) {
      s += fl(X(0), y + 26, X(1), y + 26, ENCRE, { double: true, ep: 1.4, lt: 7 }) + txt(X(0.75), y + 42, 'i', { a: 'middle', t: 16, g: 800, c: ENCRE });
      s += fl(X(1), y - 22, X(1.5), y - 22, ENCRE, { double: true, ep: 1.4, lt: 6 }) + txt(X(1.25), y - 28, 'i / 2', { a: 'middle', t: 13, g: 800, c: ENCRE });
    }
    s += txt(14, H - 4, 'franges brillantes : δ = kλ (en haut) ; franges sombres : δ = (k + ½)λ (en bas)', { t: 12, c: ENCRE2 });
    return svg(W, H, s, aria, 'di-fig-large');
  }

  /* ---------- Profil d'intensité (ex. 10) ---------- */
  function figProfil() {
    const W = 460, H = 240, X0 = 50, Y0 = 200, LX = 400, LY = 170;
    const px = p => X0 + p / 800 * LX, py = v => Y0 - v / 80 * LY;
    let s = '';
    for (let p = 0; p <= 800; p += 200) s += ligne(px(p), Y0, px(p), Y0 - LY, COUL.grille, 1, '3 3') + txt(px(p), Y0 + 16, String(p), { a: 'middle', t: 12 });
    for (let v = 0; v <= 80; v += 20) s += ligne(X0, py(v), X0 + LX, py(v), COUL.grille, 1, '3 3') + txt(X0 - 6, py(v) + 4, String(v), { a: 'end', t: 12 });
    // 9 interfranges sur 800 pixels, minimums aux bords
    const pts = [];
    for (let p = 0; p <= 800; p += 2) { const u = (p - 400) / 400; pts.push([px(p), py(80 * Math.pow(Math.sin(Math.PI * p / (800 / 9)), 2) * (1 - .62 * u * u) + 1.5 * Math.sin(p * 1.7))]); }
    s += path(pts, { c: ENCRE, ep: 1.6 });
    s += ligne(X0, Y0, X0 + LX, Y0, ENCRE, 1.6) + ligne(X0, Y0, X0, Y0 - LY, ENCRE, 1.6);
    s += txt(X0 + LX / 2, Y0 + 34, 'Distance (pixels)', { a: 'middle', t: 13, c: ENCRE }) + txt(14, Y0 - LY / 2, 'Intensité', { t: 12, c: ENCRE, a: 'middle' }).replace('<text', `<text transform="rotate(-90 14 ${Y0 - LY / 2})"`);
    return svg(W, H, s, 'Intensité lumineuse le long de la photo, de 0 à 800 pixels : neuf bosses (franges brillantes) séparées par des creux (franges sombres) ; les creux sont aux deux bords.', 'di-fig-moyenne');
  }

  /* ---------- Corde (ex. 7) ---------- */
  function figCorde(cas) {
    const W = 420, H = 70, y = 40;
    const bosse = (xc, s) => { const p = []; for (let x = xc - 40; x <= xc + 40; x += 2) { const u = (x - xc) / 14; p.push([x, y - s * 26 * Math.exp(-u * u)]); } return p; };
    let s = ligne(10, y, 410, y, '#b08a4a', 4) + path(bosse(80, 1), { c: '#b08a4a', ep: 4 }) + path(bosse(340, cas === 1 ? 1 : -1), { c: '#b08a4a', ep: 4 });
    s += fl(130, y - 18, 170, y - 18, ENCRE2, { ep: 3, lt: 10 }) + fl(290, y - 18 * (cas === 1 ? 1 : -1), 250, y - 18 * (cas === 1 ? 1 : -1), ENCRE2, { ep: 3, lt: 10 });
    return svg(W, H, s, `Corde${NB}: deux bosses ${cas === 1 ? 'du même côté' : 'de côtés opposés'} qui avancent l’une vers l’autre.`, 'di-fig-moyenne');
  }

  /* ---------- Ex. 12 : fentes S1 S2 distantes de b, écran, P ---------- */
  function figEx12() {
    const W = 460, H = 230, xS = 30, xF = 150, xE = 420, yc = 110, b = 70;
    let s = `<circle cx="${xS}" cy="${yc}" r="4" fill="${ENCRE}"/>` + txt(xS - 6, yc - 8, 'S', { t: 15, g: 800, c: ENCRE });
    s += ligne(xS, yc, xE, yc, ENCRE3, 1.2, '6 4');
    s += ligne(xF, 14, xF, yc - b / 2 - 4, ENCRE, 4) + ligne(xF, yc - b / 2 + 4, xF, yc + b / 2 - 4, ENCRE, 4) + ligne(xF, yc + b / 2 + 4, xF, 206, ENCRE, 4);
    s += nomI(xF - 12, yc - b / 2 + 5, 'S', '1', { a: 'end' }) + nomI(xF - 12, yc + b / 2 + 5, 'S', '2', { a: 'end' });
    s += fl(xF + 14, yc - b / 2, xF + 14, yc + b / 2, COUL.s2, { double: true, ep: 1.4, lt: 7 }) + txt(xF + 22, yc + 22, 'b', { t: 16, g: 800, c: COUL.s2 });
    s += ligne(xE, 10, xE, 210, ENCRE, 4) + fl(xE + 18, yc, xE + 18, 14, ENCRE, { ep: 1.4, lt: 8 }) + txt(xE + 26, 26, 'x', { t: 15, g: 800, c: ENCRE });
    s += `<circle cx="${xE}" cy="60" r="5" fill="${ENCRE}"/>` + txt(xE - 8, 56, 'P', { a: 'end', t: 15, g: 800, c: ENCRE }) + txt(xE + 8, yc + 18, 'O', { t: 14, c: ENCRE2 });
    s += fl(xF, 218, xE, 218, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + `<rect x="${(xF + xE) / 2 - 12}" y="206" width="24" height="18" fill="#fff"/>` + txt((xF + xE) / 2, 220, 'D', { a: 'middle', t: 16, g: 800, c: ENCRE });
    return svg(W, H, s, 'Une source S éclaire deux fentes S₁ et S₂ distantes de b ; P est un point de l’écran d’abscisse x, l’écran est à la distance D des fentes.', 'di-fig-moyenne');
  }

  /* ---------- Ex. 13 : fente source déplacée vers le haut ---------- */
  function figEx13() {
    const W = 460, H = 200, xS = 30, xF = 160, xE = 420, yc = 110, b = 70, yS = 92, yM = 40;
    let s = ligne(xS, yc, xE, yc, ENCRE3, 1.2, '6 4');
    s += `<circle cx="${xS}" cy="${yS}" r="4" fill="${ENCRE}"/>` + txt(xS - 4, yS - 8, 'S', { t: 15, g: 800, c: ENCRE });
    s += ligne(xF, 14, xF, yc - b / 2 - 4, ENCRE, 4) + ligne(xF, yc - b / 2 + 4, xF, yc + b / 2 - 4, ENCRE, 4) + ligne(xF, yc + b / 2 + 4, xF, 190, ENCRE, 4);
    s += ligne(xS, yS, xF, yc - b / 2, COUL.s2, 1.6) + ligne(xS, yS, xF, yc + b / 2, COUL.s2, 1.6) + ligne(xF, yc - b / 2, xE, yM, COUL.s2, 1.6) + ligne(xF, yc + b / 2, xE, yM, COUL.s2, 1.6);
    s += nomI(xF + 8, yc - b / 2 - 8, 'S', '1', { a: 'start' }) + nomI(xF + 8, yc + b / 2 + 18, 'S', '2', { a: 'start' });
    s += ligne(xE, 10, xE, 190, ENCRE, 4) + txt(xE + 8, yM + 5, 'M', { t: 15, g: 800, c: ENCRE }) + txt(xE + 8, yc + 18, 'O', { t: 14, c: ENCRE2 });
    s += fl(xF, 194, xE, 194, ENCRE2, { double: true, ep: 1.4, lt: 8 }) + txt((xF + xE) / 2, 188, 'D', { a: 'middle', t: 15, g: 800, c: ENCRE });
    return svg(W, H, s, 'La fente source S est déplacée vers le haut : elle est plus près de S₁ que de S₂.', 'di-fig-moyenne');
  }

  /* ---------- Ex. 15 : couche antireflet ---------- */
  function figAntireflet() {
    const g = petit() ? 1.36 : 1;   // textes agrandis sur téléphone
    const W = 420, H = 210, x1 = 220, x2 = 260;
    let s = `<rect x="${x1}" y="10" width="${x2 - x1}" height="190" fill="#d8eef0"/><rect x="${x2}" y="10" width="140" height="190" fill="#e6ecf9"/>`;
    s += txt((x1 + x2) / 2, 30, 'n', { a: 'middle', t: 15 * g, g: 800, c: ENCRE }) + txt(330, 30, 'verre N', { a: 'middle', t: 14 * g, g: 700, c: ENCRE });
    s += fl(30, 70, x1, 100, ROUGE, { ep: 2, lt: 9 }) + ligne(x1, 100, x2, 106, ROUGE, 2) + fl(x2, 106, 400, 130, ROUGE, { ep: 2, lt: 9 });
    s += fl(x1, 100, 40, 130, ROUGE, { ep: 2, lt: 9 }) + txt(32, 140, '1', { t: 15 * g, g: 800, c: ENCRE });
    s += ligne(x2, 106, x1, 114, ROUGE, 2) + fl(x1, 114, 40, 150, ROUGE, { ep: 2, lt: 9 }) + txt(32, 166, '2', { t: 15 * g, g: 800, c: ENCRE });
    s += fl(x1, 186, x2, 186, ENCRE, { double: true, ep: 1.4, lt: 6 }) + txt((x1 + x2) / 2, 180, 'e', { a: 'middle', t: 15 * g, g: 800, c: ENCRE });
    return svg(W, H, s, 'Couche antireflet d’indice n et d’épaisseur e sur le verre d’indice N : le rayon 1 est réfléchi sur la face d’entrée de la couche, le rayon 2 sur le verre, après un aller-retour dans la couche.', 'di-fig-moyenne');
  }

  /* ---------- Ex. 16 : film de savon ---------- */
  function figBulle() {
    // portion du film (plane), épaisseur très agrandie ; réfraction calculée (incidence 48°, n = 1,33)
    const g = petit() ? 1.36 : 1;   // textes agrandis sur téléphone
    const W = 400, H = 200, y1 = 104, y2 = 154, e = y2 - y1, n = 1.33;
    const ai = 48 * Math.PI / 180, ar = Math.asin(Math.sin(ai) / n), L = 120;
    const A = [150, y1], B = [A[0] + e * Math.tan(ar), y2], C = [B[0] + e * Math.tan(ar), y1];
    const dx = L * Math.sin(ai), dy = L * Math.cos(ai);                     // direction des rayons dans l'air
    let s = `<rect x="14" y="${y1}" width="${W - 28}" height="${e}" fill="#e6ecf9" stroke="${ENCRE2}" stroke-width="1.5"/>`;
    s += txt(20, g > 1 ? 60 : 40, 'air', { t: 13 * g, c: ENCRE }) + txt(20, H - 10, 'air', { t: 13 * g, c: ENCRE }) + txt(22, y1 + 30, 'film d’indice n', { t: 13 * g, c: ENCRE });
    s += ligne(A[0], y1 - 46, A[0], y1 + 20, ENCRE3, 1.2, '4 4');                               // normale en A
    s += fl(A[0] - dx, y1 - dy, A[0], A[1], ENCRE, { ep: 2, lt: 9 });                            // rayon incident
    s += fl(A[0], A[1], A[0] + dx, y1 - dy, ENCRE, { ep: 2, lt: 9 });                            // rayon 1 : réfléchi en A
    s += ligne(A[0], A[1], B[0], B[1], ENCRE, 2) + ligne(B[0], B[1], C[0], C[1], ENCRE, 2);       // aller-retour dans le film
    s += fl(C[0], C[1], C[0] + dx, y1 - dy, ENCRE, { ep: 2, lt: 9 });                            // rayon 2 : réfracté en sortie, parallèle au rayon 1
    // numéros à droite des rayons, sous la légende « rayons réfléchis »
    s += txt(A[0] + dx * .72 + 9, y1 - dy * .72 + 7, '1', { t: 15 * g, g: 800, c: ENCRE }) + txt(C[0] + dx * .72 + 9, y1 - dy * .72 + 7, '2', { t: 15 * g, g: 800, c: ENCRE });
    s += txt(A[0] - dx - 4, y1 - dy - 8, 'lumière incidente', { t: 12 * g, c: ENCRE2 }) + txt((A[0] + C[0]) / 2 + dx, g > 1 ? 14 : 12, g > 1 ? 'rayons réfléchis' : 'rayons réfléchis parallèles', { a: 'middle', t: 12 * g, c: ENCRE2 });
    s += fl(W - 40, y1, W - 40, y2, ENCRE, { double: true, ep: 1.4, lt: 6 }) + txt(W - 32, (y1 + y2) / 2 + 6, 'e', { t: 16 * g, g: 800, c: ENCRE });
    return svg(W, H, s, 'Film de savon d’épaisseur e et d’indice n entre deux couches d’air : le rayon 1 est réfléchi sur la face supérieure ; le rayon 2 entre dans le film, se réfléchit sur la face inférieure et ressort par réfraction, parallèle au rayon 1. Le rayon 2 a parcouru un chemin plus long : les deux rayons interfèrent.', 'di-fig-moyenne');
  }

  Object.assign(DI, { figMontage, figTriangle, figTache, figDroite, figPort, figOnde, figChemins, figTemporel, figCuve, figYoung, figFranges, figDeuxFentes, figDiffInter, figTrous, figCote, figImportant, figProfil, figCorde, figEx12, figEx13, figAntireflet, figBulle });
})();
