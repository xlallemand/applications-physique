/* ============================================================
   Figures des cours et des fiches (application « Lunette astronomique ») :
   figures d'optique sur quadrillage (outil OPT, modules/construction.js) et
   petites figures SVG (œil, diamètre apparent).
   Toutes renvoient du code HTML (figure dessinée hors de la page).

   LA.figImageLentille()       exemple du cours : f′ = 3,0 cm, AB = 2,0 cm à 8,0 cm de la lentille
   LA.figInfini(cote)          'objet' (rayons parallèles qui arrivent : objet à l'infini),
                               'image' (rayons parallèles qui sortent : image à l'infini)
   LA.figCas(type, place)      un des quatre cas construit ('foyer', 'axe', 'plan', 'incline') ;
                               place (facultatif) : décalage du nom de l'image, en carreaux
   LA.figOeil()                œil au repos : rayons parallèles, image sur la rétine
   LA.figDiametre(mode)        diamètre apparent : 'objet' (AB vu sous l'angle α), 'infini' (rayons
                               parallèles inclinés de α sur l'axe : objet à l'infini)
   LA.figLunette(o)            lunette afocale construite (f′₁ = 8, f′₂ = 2 carreaux) ;
                               o.angles : α et α′, image intermédiaire A₁B₁ ;
                               o.sansConstruction : les deux lentilles et le faisceau qui arrive
   LA.figAfocal()              faisceau parallèle à l'axe qui traverse une lunette afocale
   LA.figCercle()              construction du cercle oculaire (image de l'objectif par l'oculaire)
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, V = OPT.V, COUL = LA.COUL;
  const { fl, txt, f1, ENCRE, ENCRE3 } = LA;

  /* ---------- angle marqué d'un arc et de son nom (figure sur quadrillage) ---------- */
  // C : sommet (carreaux) ; a1, a2 : directions (degrés) ; r : rayon (carreaux) ; cls : 'la-alpha' ou 'la-alphap'
  function angle(F, C, a1, a2, r, nom, cls, ecart) {
    F.S.arc('arcs', F.c(C), a1, a2, r * F.pas, 'la-arc ' + cls);
    const am = (a1 + a2) / 2 * Math.PI / 180, R = r + (ecart || 0.5);
    F.texte('textes', [C[0] + R * Math.cos(am), C[1] + R * Math.sin(am)], nom, { cls: 'la-opt-angle ' + cls });
  }

  /* ---------- exemple du cours : image d'un objet par une lentille convergente ---------- */
  function figImageLentille() {
    const B = [-8, 2], Ai = [4.8, 0], Bi = [4.8, -1.2];
    return LA.dessin({ lentilles: [{ x: 0, f: 3, h: 3 }], xmin: -9.5, xmax: 8, ymax: 3.6, pas: petit() ? 18 : 24, largeurMax: 640, places: { 'F′': [3.55, 0.6] },
      aria: 'Construction de l\'image A′B′ d\'un objet AB par une lentille convergente de distance focale 3,0 cm' }, F => {
      F.fleche('textes', [-8, 0], B, 'opt-objet');
      F.texte('textes', [-8.45, -0.45], 'A', { cls: 'opt-nom-pt' });
      F.texte('textes', [-8.45, 2.4], 'B', { cls: 'opt-nom-pt' });
      // parallèle à l'axe → passe par F′ ; par O → non dévié ; par F → ressort parallèle à l'axe
      const yI = B[1] + (0 - B[0]) * (0 - B[1]) / (-3 - B[0]);
      [[0, 2], [0, 0], [0, yI]].forEach(I => {
        F.rayon('rayons', B, I);
        const d = I[1] === yI ? [1, 0] : V.norm(V.sub(Bi, I));
        F.rayon('rayons', I, F.bord(I, d));
      });
      F.fleche('textes', Ai, Bi, 'opt-image');
      F.texte('textes', [5.2, 0.45], 'A′', { cls: 'opt-nom-pt la-opt-image' });
      F.texte('textes', [5.45, -0.7], 'B′', { cls: 'opt-nom-pt la-opt-image' });
    });
  }

  /* ---------- l'infini en optique ---------- */
  function figInfini(cote) {
    const image = cote === 'image';
    return LA.dessin({ lentilles: [{ x: 0, f: 2.5, h: 2.5, foyers: false }], xmin: -5, xmax: 5, ymax: 3, pas: 22, quadrillage: false, largeurMax: 300,
      aria: image ? 'Rayons parallèles qui sortent de la lentille : image à l\'infini' : 'Rayons parallèles qui arrivent sur la lentille : objet à l\'infini' }, F => {
      if (image) {
        const e = V.norm([1, 0.45]);
        [-1.8, -0.8, 0.2].forEach(y => { const I = [0, y]; F.rayon('rayons', I, F.bord(I, e)); });
        F.texte('textes', [-2.6, 2.4], 'image à l\'infini', { cls: 'la-opt-petit', taille: 12 });
      } else {
        const d = V.norm([1, -0.45]);
        [1.8, 0.8, -0.2].forEach(y => { const I = [0, y]; F.rayon('rayons', F.bord(I, V.mul(d, -1)), I); });
        F.texte('textes', [2.6, 2.4], 'objet à l\'infini', { cls: 'la-opt-petit', taille: 12 });
      }
    });
  }

  /* ---------- les quatre cas ---------- */
  const CAS_FIG = {
    foyer: { f: 3, x: 0, a: 2 },
    axe: { f: 3, x: 0, a: 2 },
    plan: { f: 3, x: 0, a: 2, hb: 1.5 },
    incline: { f: 3, x: 0, a: 2, yp: -1.5 },
  };
  function figCas(type, placeImage) {
    const sit = LA.situation(type, Object.assign({ cadre: { xmin: -6, xmax: 6, ymax: 3.6 }, hL: 3 }, CAS_FIG[type]));
    if (placeImage) sit.placeImage = placeImage;
    return LA.dessinSituation(sit, { pas: 22, sens: false, largeurMax: 360, aria: LA.CAS[type].regle });
  }

  /* ---------- l'œil au repos ---------- */
  function figOeil() {
    const w = 380, h = 180, cx = 270, cy = 88, R = 62, xl = cx - R + 14, xr = cx + R;
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>`;
    // rétine (fond de l'œil) et cristallin (lentille)
    s += `<path d="M${f1(cx + R * Math.cos(.7))},${f1(cy - R * Math.sin(.7))} A${R},${R} 0 0 1 ${f1(cx + R * Math.cos(.7))},${f1(cy + R * Math.sin(.7))}" fill="none" stroke="${COUL.alphaP}" stroke-width="4"/>`;
    s += `<ellipse cx="${xl}" cy="${cy}" rx="8" ry="27" fill="${COUL.faisceau}" stroke="${ENCRE}" stroke-width="1.6"/>`;
    [-18, 0, 18].forEach(y => {
      s += `<line x1="16" y1="${cy + y}" x2="${xl}" y2="${cy + y}" stroke="${COUL.rayon}" stroke-width="2"/>` + fl(70, cy + y, 96, cy + y, COUL.rayon, { ep: 2 });
      s += `<line x1="${xl}" y1="${cy + y}" x2="${xr - 1}" y2="${cy}" stroke="${COUL.rayon}" stroke-width="2"/>`;
    });
    s += txt(16, cy - 34, 'rayons parallèles', { t: 13 });
    s += txt(xl, cy + R + 22, 'cristallin', { a: 'middle', t: 13 });
    s += txt(xr + 6, cy - 44, 'rétine', { c: COUL.alphaP, t: 13 });
    return LA.svg(w, h, s, 'Œil au repos qui reçoit des rayons parallèles : l\'image se forme sur la rétine sans accommoder');
  }

  /* ---------- diamètre apparent ---------- */
  // œil schématique, ouvert vers la gauche, pupille en (x, y)
  const oeil = (x, y) => `<path d="M${x},${y} L${x + 24},${y - 13} Q${x + 33},${y} ${x + 24},${y + 13} Z" fill="#fff" stroke="${ENCRE}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<ellipse cx="${x + 5}" cy="${y}" rx="2.5" ry="6" fill="${ENCRE}"/>`;
  // arc de centre (xc, yc) entre les directions a1 et a2 (degrés, comptés vers le haut, y du SVG vers le bas)
  function arc(xc, yc, r, a1, a2, coul) {
    const p = a => [xc + r * Math.cos(a * Math.PI / 180), yc - r * Math.sin(a * Math.PI / 180)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `<path d="M${f1(x1)},${f1(y1)} A${r},${r} 0 0 ${a2 > a1 ? 0 : 1} ${f1(x2)},${f1(y2)}" fill="none" stroke="${coul}" stroke-width="2.2"/>`;
  }
  function figDiametre(mode) {
    const w = 400, a = COUL.alpha;
    if (mode === 'objet') {
      const h = 130, xo = 320, yo = 104, xa = 50, yb = 26;
      const ang = Math.atan2(yo - yb, xo - xa) * 180 / Math.PI;
      let s = `<line x1="${xa}" y1="${yo}" x2="${xo}" y2="${yo}" stroke="${ENCRE3}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
      s += fl(xa, yo, xa, yb, ENCRE, { ep: 2.4 }) + txt(xa - 16, yb + 4, 'B', { c: ENCRE, t: 15, g: 800 }) + txt(xa - 16, yo + 5, 'A', { c: ENCRE, t: 15, g: 800 });
      s += `<line x1="${xa}" y1="${yb}" x2="${xo}" y2="${yo}" stroke="${COUL.rayon}" stroke-width="2"/>`;
      s += arc(xo, yo, 80, 180 - ang, 180, a) + txt(xo - 100, yo - 8, 'α', { c: a, t: 17, g: 800 });
      s += txt((xa + xo) / 2, yo + 20, 'distance d', { a: 'middle', t: 13 });
      s += oeil(xo, yo);
      return LA.svg(w, h, s, 'Objet AB vu par l\'œil sous l\'angle α : le diamètre apparent');
    }
    // objet à l'infini : les rayons issus d'un même point arrivent parallèles, inclinés de α sur l'axe
    const h = 140, xo = 320, yo = 100, ang = 13, x0 = 30, t = Math.tan(ang * Math.PI / 180);
    let s = `<line x1="${x0}" y1="${yo}" x2="${xo}" y2="${yo}" stroke="${ENCRE3}" stroke-width="1.4" stroke-dasharray="5 4"/>` + txt(x0, yo + 22, 'axe optique de l\'œil', { t: 12 });
    [-7, 0, 7].forEach(dy => {
      const ys = yo + dy - (xo - x0) * t;
      s += `<line x1="${x0}" y1="${f1(ys)}" x2="${xo}" y2="${yo + dy}" stroke="${COUL.rayon}" stroke-width="2"/>`;
    });
    s += fl(120, yo - (xo - 120) * t, 146, yo - (xo - 146) * t, COUL.rayon, { ep: 2 });
    s += arc(xo, yo, 90, 180 - ang, 180, a) + txt(xo - 112, yo - 8, 'α', { c: a, t: 17, g: 800 });
    s += txt(x0, 22, 'rayons issus d\'un bord de l\'astre (à l\'infini)', { t: 12 });
    s += oeil(xo, yo);
    return LA.svg(w, h, s, 'Rayons parallèles issus d\'un point d\'un astre, inclinés de l\'angle α sur l\'axe de l\'œil');
  }

  /* ---------- la lunette afocale ---------- */
  const LUN = { f: 8, f2: 2, yB1: -1, ys: [2.5, -1.5], cadre: { xmin: -3, xmax: 15, ymax: 4 } };
  // téléphone : lunette plus courte (f′₁ = 6 carreaux) et carreaux plus grands, pour une figure plus haute aux textes lisibles
  const petit = () => window.innerWidth < 520;
  const LUN_PETIT = { f: 6, f2: 2, yB1: -1.5, ys: [2, -2], cadre: { xmin: -2.2, xmax: 11.6, ymax: 4.6, places: { 'F′<sub>2</sub>': [10.1, -0.62] } } };
  function figLunette(o) {
    o = o || {};
    const court = petit() && !o.sit;
    const sit = LA.situation('lunette', Object.assign({}, court ? LUN_PETIT : LUN, o.angles && !court ? { cadre: { xmin: -3, xmax: 17, ymax: 4 } } : {}, o.sit || {}));
    if (court) sit.placeInfini = [10.6, -2.3];
    return LA.dessinSituation(sit, { pas: o.pas || (court ? 22 : 24), largeurMax: o.largeurMax || 640, deja: o.sansConstruction ? [] : undefined,
      aria: o.sansConstruction ? 'Lunette afocale : objectif et oculaire, le foyer image F′₁ de l\'objectif confondu avec le foyer objet F₂ de l\'oculaire'
        : 'Lunette afocale : l\'objectif donne l\'image intermédiaire B₁ dans son plan focal image, l\'oculaire en donne une image à l\'infini',
      extra(F, ctx) {
        if (!o.angles) return;
        const L1 = sit.L[0], L2 = sit.L[1], t = ctx.inc[0].t, B1 = [L1.x + L1.f, t * L1.f];
        // image intermédiaire A₁B₁
        F.fleche('textes', [B1[0], 0], B1, 'opt-image');
        F.texte('textes', [B1[0] + 0.45, 0.42], 'A<sub>1</sub>', { cls: 'opt-nom-pt la-opt-image' });
        // α : entre l'axe et le rayon qui passe par O₁ ; α′ : entre l'axe et le rayon B₁O₂ qui sort de l'oculaire
        if (court) {
          // figure étroite : α écrit sous le rayon qui passe par O₁, hors de l'angle trop étroit
          F.S.arc('arcs', F.c([L1.x, 0]), 0, Math.atan(t) * 180 / Math.PI, 2.9 * F.pas, 'la-arc la-alpha');
          F.texte('textes', [2.5, -1.22], 'α', { cls: 'la-opt-angle la-alpha' });
        } else angle(F, [L1.x, 0], 0, Math.atan(t) * 180 / Math.PI, 3.2, 'α', 'la-alpha');
        const a2 = Math.atan2(-B1[1], L2.f) * 180 / Math.PI;
        angle(F, [L2.x, 0], 0, a2, court ? 1.1 : 1.4, 'α′', 'la-alphap', court ? 0.5 : 0.55);
      } });
  }

  /* ---------- faisceau parallèle à l'axe dans une lunette afocale ---------- */
  function figAfocal() {
    const base = petit() ? LUN_PETIT : LUN;
    const sit = LA.situation('lunette', Object.assign({}, base, { yB1: 0, ys: petit() ? [-1, -2.5] : [2.5, 1], cadre: Object.assign({ nomsBas: !petit() }, base.cadre, { places: null }) }));
    sit.nomSource = 'A';
    sit.nomImage = ['A<sub>1</sub>'];
    sit.nomInfini = 'A′';
    if (petit()) { sit.placeInfini = [10.6, 1.4]; sit.placeImage = [0.45, -0.6]; sit.L[1].h = 2.4; }
    return LA.dessinSituation(sit, { pas: petit() ? 22 : 24, largeurMax: 640, aria: 'Faisceau parallèle à l\'axe : il converge en F′₁ et F₂ confondus, puis ressort de l\'oculaire parallèle à l\'axe' });
  }

  /* ---------- cercle oculaire ---------- */
  function figCercle() {
    const fo = petit() ? 6 : 8, fe = 2, x2 = fo + fe, hC = 2.5, k = fe / (x2 - fe);      // k : taille du cercle oculaire / taille de l'objectif
    const xc = x2 + x2 * k;                                                 // position du cercle oculaire
    return LA.dessin({ lentilles: [{ x: 0, f: fo, h: hC, nom: '1', etiquette: 'Objectif' }, { x: x2, f: fe, h: 2.5, nom: '2', etiquette: 'Oculaire' }],
      xmin: petit() ? -1.3 : -1.5, xmax: petit() ? 12.6 : 15.5, ymax: petit() ? 4 : 3.6, places: petit() ? { 'F′<sub>2</sub>': [10, -1.35] } : null, pas: petit() ? 22 : 26, largeurMax: 660,
      aria: 'Construction du cercle oculaire : images C′₁ et C′₂ des bords C₁ et C₂ de l\'objectif données par l\'oculaire' }, F => {
      [[hC, '1'], [-hC, '2']].forEach(([y, n]) => {
        const C = [0, y], Cp = [xc, -y * k], O2 = [x2, 0];
        // rayon parallèle à l'axe → ressort en passant par F′₂ ; rayon par O₂ → non dévié
        F.rayon('rayons', C, [x2, y]);
        // les rayons s'arrêtent un peu après le cercle oculaire (x = xc + 1,2)
        const fin = (P, d) => V.add(P, V.mul(d, (xc + 1.2 - P[0]) / d[0]));
        F.rayon('rayons', [x2, y], fin([x2, y], V.norm(V.sub(Cp, [x2, y]))));
        F.rayon('rayons', C, O2, { cls: 'opt-fin la-rayon-o' });
        F.rayon('rayons', O2, fin(O2, V.norm(V.sub(O2, C))), { cls: 'opt-fin la-rayon-o' });
        F.point('textes', C, `C<sub>${n}</sub>`, { dx: -0.6, dy: y > 0 ? 0.35 : -0.35 });
        F.S.cercle('textes', F.c(Cp), 3.5, 'opt-point');
        F.texte('textes', petit() ? [Cp[0] + 0.85, y > 0 ? -0.42 : 0.42] : [Cp[0] + 0.6, Cp[1] + (y > 0 ? -0.4 : 0.4)], `C′<sub>${n}</sub>`, { cls: 'opt-nom-pt la-opt-image' });
      });
      // le cercle oculaire, vu de profil : segment C′₁C′₂
      F.S.ligne('arcs', F.c([xc, hC * k]), F.c([xc, -hC * k]), 'la-cercle-oc');
      F.texte('textes', petit() ? [10, -3.3] : [xc, -3.1], 'cercle oculaire', { cls: 'la-opt-inf' });
    });
  }

  Object.assign(LA, { angleFig: angle, figImageLentille, figInfini, figCas, figOeil, figDiametre, figLunette, figAfocal, figCercle, LUN });
})();
