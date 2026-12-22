/* ============================================================
   Figures SVG de l'application « Mouvement des satellites et des planètes »
   (cours, fiches, questions, exercices). Couleurs : SPL.COUL (attributs de
   présentation) ; un objet et sa grandeur gardent la même couleur partout.
   Flèches : pointe alignée avec la fin visible du trait (SPL.fl pour un
   segment, arcFl pour un arc : pointe orientée selon la corde de la fin de l'arc).

   SPL.figFrenet(o)        trajectoire circulaire, point M, u⃗t et u⃗n, v⃗ et a⃗
                           o = { uniforme (a⃗ centripète, sinon a⃗ avec ses deux composantes), sansV, sansA, tracer }
   SPL.figGravitation(o)   deux corps A et B, d, forces F⃗A/B et F⃗B/A, vecteur unitaire u⃗BA
   SPL.figSatellite(o)     astre de rayon R, satellite à l'altitude h, r = R + h, F⃗ et repère de Frenet
                           o = { astre: 'T' (indice), v, a, F (vecteurs dessinés), sansCotes }
   SPL.figEllipse(o)       ellipse, Soleil sur un foyer F, second foyer F′, demi-grand axe a,
                           périhélie P et aphélie A ; o = { e, planete (angle), jardinier, lettres }
   SPL.figAires(o)         deux secteurs balayés pendant la même durée (périhélie, aphélie) : A₁ = A₂
   SPL.figGeo()            satellite géostationnaire : orbite dans le plan de l'équateur, T = 24 h
   SPL.graphe(o)           graphique (axes, quadrillage, points, droite passant par l'origine, point P)
   SPL.positionKepler(e, M) anomalie excentrique E (équation de Kepler E − e sin E = M)
   Figures des exercices : SPL.figMercure, figTrajectoires, figSolstices, figTransfert,
                           figBohr, figTransit, figForceChoix(cas)
   ============================================================ */
(function () {
  'use strict';
  const SPL = window.SPL;
  const { COUL, ENCRE, ENCRE2, ENCRE3, fl, txt, svg, f1 } = SPL;
  const NB = ' ';
  const POL = SPL.POLICE;
  const TERRE = '#cfe3e8', TERRE_BORD = '#0e7490', SOLEIL = '#f3d27a';

  /* ---------- petits éléments ---------- */
  // nom de vecteur dans un SVG : lettre, indice, petite flèche au-dessus (pointe alignée avec le trait)
  function vnom(x, y, lettre, ind, coul, t, ancre) {
    t = t || 15; coul = coul || ENCRE;
    const wL = t * .58 * lettre.length, wI = ind ? t * .5 * ind.length : 0, W = wL + wI;
    const x0 = ancre === 'end' ? x - W : ancre === 'middle' ? x - W / 2 : x;
    let s = `<text x="${f1(x0)}" y="${f1(y)}" font-size="${t}" font-weight="700" fill="${coul}" font-family="${POL}">${lettre}${ind ? `<tspan font-size="${f1(t * .7)}" dy="${f1(t * .28)}">${ind}</tspan>` : ''}</text>`;
    const ya = y - t * .92, xa1 = x0 + 1, xa2 = x0 + wL + 1;
    s += `<line x1="${f1(xa1)}" y1="${f1(ya)}" x2="${f1(xa2 - 2)}" y2="${f1(ya)}" stroke="${coul}" stroke-width="1.3"/>`;
    s += `<path d="M${f1(xa2 + 1)},${f1(ya)} L${f1(xa2 - 3.5)},${f1(ya - 2.6)} L${f1(xa2 - 3.5)},${f1(ya + 2.6)} Z" fill="${coul}"/>`;
    return s;
  }
  // arc de cercle (angles en degrés, sens trigonométrique, y vers le bas dans le SVG) terminé par une pointe
  // alignée avec la corde de la fin de l'arc (charte §7)
  function arcFl(cx, cy, r, a1, a2, coul, o) {
    o = o || {};
    const lt = o.lt || 9, ep = o.ep || 2, sens = a2 > a1 ? 1 : -1;
    const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const aRecul = a2 - sens * (lt / r) * 180 / Math.PI;           // point situé une longueur de pointe en arrière
    const [x2, y2] = P(a2), [xb, yb] = P(aRecul), [x1, y1] = P(a1);
    const ux = (x2 - xb) / Math.hypot(x2 - xb, y2 - yb), uy = (y2 - yb) / Math.hypot(x2 - xb, y2 - yb), lw = lt * .45;
    const grand = Math.abs(aRecul - a1) > 180 ? 1 : 0, balayage = sens > 0 ? 0 : 1;
    return `<path d="M${f1(x1)},${f1(y1)} A${r},${r} 0 ${grand} ${balayage} ${f1(xb)},${f1(yb)}" fill="none" stroke="${coul}" stroke-width="${ep}"/>` +
      `<path d="M${f1(x2)},${f1(y2)} L${f1(xb - uy * lw)},${f1(yb + ux * lw)} L${f1(xb + uy * lw)},${f1(yb - ux * lw)} Z" fill="${coul}"/>`;
  }
  const point = (x, y, coul, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r || 3.5}" fill="${coul || ENCRE}"/>`;
  const croix = (x, y, coul) => `<path d="M${f1(x - 5)},${f1(y - 5)} L${f1(x + 5)},${f1(y + 5)} M${f1(x - 5)},${f1(y + 5)} L${f1(x + 5)},${f1(y - 5)}" stroke="${coul || ENCRE}" stroke-width="2"/>`;
  // satellite : petit corps et deux panneaux
  const satellite = (x, y, ang) => `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang || 0)})"><rect x="-11" y="-3" width="7" height="6" fill="${ENCRE2}"/><rect x="4" y="-3" width="7" height="6" fill="${ENCRE2}"/><rect x="-4" y="-4.5" width="8" height="9" rx="1.5" fill="${ENCRE}"/></g>`;
  // soleil : disque et rayons courts
  function soleil(x, y, r) {
    let s = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      s += `<line x1="${f1(x + (r + 2) * Math.cos(a))}" y1="${f1(y + (r + 2) * Math.sin(a))}" x2="${f1(x + (r + 6) * Math.cos(a))}" y2="${f1(y + (r + 6) * Math.sin(a))}" stroke="${COUL.soleil}" stroke-width="2" stroke-linecap="round"/>`;
    }
    return s + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${SOLEIL}" stroke="${COUL.soleil}" stroke-width="1.5"/>`;
  }
  // astre de rayon r (Terre par défaut) avec son nom
  const astre = (x, y, r, nom, coul) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${coul || TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/>` +
    (nom ? txt(x, y + 5, nom, { t: 13, g: 700, c: ENCRE, a: 'middle' }) : '');

  /* ============================================================
     REPÈRE DE FRENET
     ============================================================ */
  function figFrenet(o) {
    o = o || {};
    const W = 340, H = 280, cx = 140, cy = 160, R = 100, th = 35 * Math.PI / 180;
    const Mx = cx + R * Math.cos(th), My = cy - R * Math.sin(th);
    const tx = -Math.sin(th), ty = -Math.cos(th), nx = -Math.cos(th), ny = Math.sin(th);   // u⃗t (sens trigonométrique), u⃗n (vers le centre)
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${COUL.orbite}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += arcFl(cx, cy, R + 12, 110, 150, ENCRE3, { lt: 8, ep: 1.6 });
    s += croix(cx, cy, ENCRE2) + txt(cx - 6, cy + 18, 'O', { t: 14, g: 700, c: ENCRE, a: 'end' });
    // rayon OM et sa longueur r (du côté opposé au mouvement)
    s += `<line x1="${cx}" y1="${cy}" x2="${f1(Mx)}" y2="${f1(My)}" stroke="${ENCRE3}" stroke-width="1.2" stroke-dasharray="4 4"/>` + txt(cx + .3 * (Mx - cx) + 14 * tx, cy + .3 * (My - cy) + 14 * ty + 5, 'r', { t: 14, g: 700, c: ENCRE2, a: 'middle' });
    // repère de Frenet ; le nom de u⃗t est écrit à l'extérieur du cercle (v⃗ est sur la même droite)
    s += fl(Mx, My, Mx + 34 * tx, My + 34 * ty, ENCRE, { ep: 2, lt: 8 }) + fl(Mx, My, Mx + 34 * nx, My + 34 * ny, ENCRE, { ep: 2, lt: 8 });
    s += vnom(Mx + 24 * tx - 16 * nx, My + 24 * ty - 16 * ny + 5, 'u', 't', ENCRE, 14) + vnom(Mx + 30 * nx + 14 * tx, My + 30 * ny + 14 * ty, 'u', 'n', ENCRE, 14, 'end');
    if (!o.sansV) { const L = 78; s += fl(Mx, My, Mx + L * tx, My + L * ty, COUL.v, { ep: 3, lt: 11 }) + vnom(Mx + L * tx - 14 * nx, My + L * ty - 14 * ny + 2, 'v', '', COUL.v, 17); }
    if (!o.sansA) {
      if (o.uniforme) { const L = 62; s += fl(Mx, My, Mx + L * nx, My + L * ny, COUL.a, { ep: 3, lt: 11 }) + vnom(Mx + L * nx - 12 * tx, My + L * ny - 12 * ty + 10, 'a', '', COUL.a, 17); }
      else {
        // mouvement ralenti (a_t < 0) : a⃗ s'écarte de v⃗ et de u⃗n, les noms restent lisibles
        const at = -30, an = 72, ax = Mx + at * tx + an * nx, ay = My + at * ty + an * ny;
        s += `<line x1="${f1(Mx + at * tx)}" y1="${f1(My + at * ty)}" x2="${f1(ax)}" y2="${f1(ay)}" stroke="${COUL.a}" stroke-width="1.2" stroke-dasharray="4 3"/><line x1="${f1(Mx + an * nx)}" y1="${f1(My + an * ny)}" x2="${f1(ax)}" y2="${f1(ay)}" stroke="${COUL.a}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
        s += fl(Mx, My, ax, ay, COUL.a, { ep: 3, lt: 11 }) + vnom(ax + 8, ay + 14, 'a', '', COUL.a, 17);
      }
    }
    s += point(Mx, My, ENCRE, 4) + txt(Mx + 8, My + 16, 'M', { t: 15, g: 800, c: ENCRE });
    return svg(W, H, s, o.uniforme ? 'Point M sur une trajectoire circulaire de centre O : u⃗t tangent dans le sens du mouvement, u⃗n vers le centre, v⃗ tangent, a⃗ dirigé vers le centre (mouvement uniforme).' : 'Point M sur une trajectoire circulaire de centre O : repère de Frenet (u⃗t tangent, u⃗n vers le centre), vitesse v⃗ tangente, accélération a⃗ avec ses deux composantes.', 'sp-fig-moyenne');
  }

  /* ============================================================
     GRAVITATION UNIVERSELLE : deux corps A et B
     ============================================================ */
  function figGravitation() {
    const W = 360, H = 170, xA = 80, xB = 280, y = 78, rA = 36, rB = 20;
    let s = astre(xA, y, rA, '', '#e7dcf6') + astre(xB, y, rB, '', TERRE);
    // noms des corps du côté opposé à la force, pour ne pas être barrés par la flèche
    s += txt(xA - 8, y + 5, 'A', { t: 15, g: 800, c: ENCRE, a: 'end' }) + txt(xB + 6, y + 5, 'B', { t: 14, g: 800, c: ENCRE });
    s += txt(xA, y - rA - 8, 'masse m', { t: 12, c: ENCRE2, a: 'middle' }).replace('masse m', 'masse m<tspan font-size="9" dy="3">A</tspan>');
    s += txt(xB, y - rB - 8, 'masse m', { t: 12, c: ENCRE2, a: 'middle' }).replace('masse m', 'masse m<tspan font-size="9" dy="3">B</tspan>');
    // forces : F⃗A/B appliquée en B vers A, F⃗B/A appliquée en A vers B (noms au-dessus, hors des disques)
    s += fl(xB, y, xB - 74, y, COUL.F, { ep: 3, lt: 11 }) + vnom(xB - rB - 8, y - 10, 'F', 'A/B', COUL.F, 15, 'end');
    s += fl(xA, y, xA + 74, y, COUL.F, { ep: 3, lt: 11 }) + vnom(xA + rA + 8, y - 10, 'F', 'B/A', COUL.F, 15);
    // vecteur unitaire u⃗BA, sous le corps B
    s += fl(xB, y + rB + 12, xB - 34, y + rB + 12, ENCRE, { ep: 2, lt: 8 }) + vnom(xB - 30, y + rB + 32, 'u', 'BA', ENCRE, 14, 'end');
    s += fl(xA, H - 26, xB, H - 26, ENCRE2, { ep: 1.5, lt: 8, double: true }) + txt((xA + xB) / 2, H - 32, 'd', { t: 15, g: 800, c: ENCRE, a: 'middle' });
    s += `<line x1="${xA}" y1="${y}" x2="${xA}" y2="${H - 20}" stroke="${ENCRE3}" stroke-dasharray="3 3"/><line x1="${xB}" y1="${y}" x2="${xB}" y2="${H - 20}" stroke="${ENCRE3}" stroke-dasharray="3 3"/>`;
    return svg(W, H, s, 'Deux corps A et B à la distance d de leurs centres : la force exercée par A sur B est appliquée en B et dirigée vers A, la force exercée par B sur A est appliquée en A et dirigée vers B, de même valeur ; le vecteur unitaire u⃗BA va de B vers A.', 'sp-fig-moyenne');
  }

  /* ============================================================
     SATELLITE EN ORBITE CIRCULAIRE AUTOUR D'UN ASTRE
     ============================================================ */
  function figSatellite(o) {
    o = o || {};
    const ind = o.astre || 'T', W = 340, H = 285, cx = 130, cy = 154, Ra = 48, r = 108, th = 38 * Math.PI / 180;
    const Sx = cx + r * Math.cos(th), Sy = cy - r * Math.sin(th);
    const tx = -Math.sin(th), ty = -Math.cos(th), nx = -Math.cos(th), ny = Math.sin(th);
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COUL.orbite}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += arcFl(cx, cy, r + 12, 120, 160, ENCRE3, { lt: 8, ep: 1.6 });
    s += astre(cx, cy, Ra, '') + txt(cx, cy - 14, o.nom || (ind === 'T' ? 'Terre' : ''), { t: 13, g: 700, c: ENCRE, a: 'middle' }) + croix(cx, cy, ENCRE2);
    if (!o.sansCotes) {
      const a = 225 * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a);
      s += fl(cx, cy, cx + Ra * ux, cy + Ra * uy, ENCRE, { ep: 1.5, lt: 7, double: false }) + `<text x="${f1(cx + Ra * .5 * ux + 8)}" y="${f1(cy + Ra * .5 * uy + 12)}" font-size="13" font-weight="700" fill="${ENCRE}" font-family="${POL}">R<tspan font-size="9" dy="3">${ind}</tspan></text>`;
      s += fl(cx + Ra * ux, cy + Ra * uy, cx + r * ux, cy + r * uy, ENCRE, { ep: 1.5, lt: 7, double: true }) + txt(cx + (Ra + r) / 2 * ux - 14, cy + (Ra + r) / 2 * uy + 4, 'h', { t: 14, g: 800, c: ENCRE });
      s += txt(W - 10, H - 12, `r${NB}=${NB}R`, { t: 14, g: 700, c: ENCRE, a: 'end' }).replace(`R</text>`, `R<tspan font-size="10" dy="3">${ind}</tspan><tspan dy="-3"> + h</tspan></text>`);
    }
    s += fl(Sx, Sy, Sx + 32 * tx, Sy + 32 * ty, ENCRE, { ep: 2, lt: 8 }) + vnom(Sx + 32 * tx - 14 * nx, Sy + 32 * ty - 14 * ny + 5, 'u', 't', ENCRE, 14, 'middle');
    if (o.v) s += fl(Sx, Sy, Sx + 72 * tx, Sy + 72 * ty, COUL.v, { ep: 3, lt: 11 }) + vnom(Sx + 72 * tx - 14 * nx, Sy + 72 * ty - 14 * ny + 6, 'v', '', COUL.v, 17, 'middle');
    if (o.F !== false) s += fl(Sx, Sy, Sx + 58 * nx, Sy + 58 * ny, COUL.F, { ep: 3, lt: 11 }) + vnom(Sx + 58 * nx - 14 * tx, Sy + 58 * ny - 14 * ty + 6, 'F', '', COUL.F, 17, 'middle');
    s += fl(Sx, Sy, Sx + 30 * nx, Sy + 30 * ny, ENCRE, { ep: 2, lt: 8 }) + vnom(Sx + 30 * nx - 14 * tx, Sy + 30 * ny - 14 * ty + 5, 'u', 'n', ENCRE, 14, 'middle');
    if (o.a) s += fl(Sx + 4 * tx, Sy + 4 * ty, Sx + 4 * tx + 44 * nx, Sy + 4 * ty + 44 * ny, COUL.a, { ep: 3, lt: 11 }) + vnom(Sx + 44 * nx + 16 * tx, Sy + 44 * ny + 16 * ty + 4, 'a', '', COUL.a, 17, 'middle');
    s += satellite(Sx, Sy, -52) + txt(Sx + 12, Sy - 10, 'satellite (m)', { t: 12, c: ENCRE2 });
    return svg(W, H, s, `Satellite de masse m en orbite circulaire de rayon r${NB}=${NB}R + h autour d'un astre de rayon R : la force de gravitation F⃗ est dirigée vers le centre de l'astre, comme u⃗n.`, 'sp-fig-moyenne');
  }

  /* ============================================================
     ELLIPSE (loi des orbites) et SECTEURS (loi des aires)
     Planète repérée par l'anomalie excentrique E : position par rapport au centre
     (−a cos E, b sin E) ; Soleil au foyer F (−ae, 0) ; périhélie à gauche.
     ============================================================ */
  function positionKepler(e, M) {
    // méthode de Newton, départ E = M + e sin M (converge pour 0 ≤ e < 1)
    let E = M + e * Math.sin(M);
    for (let k = 0; k < 50; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  }
  function figEllipse(o) {
    o = o || {};
    const e = o.e == null ? .55 : o.e, W = 330, H = o.lettres === false ? 236 : 262, a = 128, b = a * Math.sqrt(1 - e * e), cx = W / 2, cy = 116, c = a * e;      // textes : 12 px au moins sur téléphone
    const X = E => cx - a * Math.cos(E), Y = E => cy - b * Math.sin(E);
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${f1(b)}" fill="none" stroke="${ENCRE2}" stroke-width="2"/>`;
    s += `<line x1="${cx - a - 8}" y1="${cy}" x2="${cx + a + 8}" y2="${cy}" stroke="${ENCRE3}" stroke-width="1" stroke-dasharray="4 4"/>`;
    if (o.jardinier) {
      const E = -1.2, px = X(E), py = Y(E);   // crayon M sous le grand axe : la corde ne croise pas la cote a
      s += `<line x1="${f1(cx - c)}" y1="${cy}" x2="${f1(px)}" y2="${f1(py)}" stroke="${COUL.a}" stroke-width="2"/><line x1="${f1(cx + c)}" y1="${cy}" x2="${f1(px)}" y2="${f1(py)}" stroke="${COUL.a}" stroke-width="2"/>`;
      s += point(px, py, COUL.a, 4) + txt(px - 10, py + 6, 'M', { t: 15, g: 800, c: COUL.a, a: 'end' });
    }
    s += soleil(cx - c, cy, 11) + txt(cx - c, o.jardinier ? cy - 23 : cy + 30, o.lettres === false ? 'Soleil' : 'F (Soleil)', { t: 14, g: 700, c: ENCRE, a: 'middle' });
    if (e > 0.02) s += croix(cx + c, cy, ENCRE2) + txt(cx + c, cy + 22, 'F′', { t: 15, g: 700, c: ENCRE2, a: 'middle' });
    s += fl(cx, cy - 6, cx + a, cy - 6, COUL.a, { ep: 2, lt: 8, double: true }) + txt(cx + a / 2, cy - 12, 'a', { t: 16, g: 800, c: COUL.a, a: 'middle' });
    s += point(cx, cy, ENCRE2, 2.5) + txt(cx, cy + 18, 'C', { t: 14, c: ENCRE2, a: 'middle' });
    if (o.lettres !== false) {
      s += point(cx - a, cy, ENCRE, 3.5) + txt(cx - a - 6, cy - 6, 'P', { t: 16, g: 800, c: ENCRE, a: 'end' });
      s += point(cx + a, cy, ENCRE, 3.5) + txt(cx + a + 6, cy - 6, 'A', { t: 16, g: 800, c: ENCRE });
      s += txt(cx, H - 8, `P${NB}: périhélie ; A${NB}: aphélie`.replace(' ;', NB + ';'), { t: 15, g: 700, c: ENCRE, a: 'middle' });
    }
    if (o.planete != null) { const px = X(o.planete), py = Y(o.planete); s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="7" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/>`; }
    return svg(W, H, s, `Ellipse de demi-grand axe a : le Soleil occupe un foyer F, le second foyer F′ est vide ; périhélie P (point le plus proche du Soleil) et aphélie A (le plus éloigné).`, 'sp-fig-moyenne');
  }
  // contour d'un secteur balayé entre deux instants (fractions de période t1, t2)
  function secteur(cx, cy, a, b, e, t1, t2) {
    const X = E => cx - a * Math.cos(E), Y = E => cy - b * Math.sin(E), xF = cx - a * e;
    let d = `M${f1(xF)},${f1(cy)}`;
    for (let k = 0; k <= 30; k++) { const E = positionKepler(e, 2 * Math.PI * (t1 + (t2 - t1) * k / 30)); d += ` L${f1(X(E))},${f1(Y(E))}`; }
    return d + ' Z';
  }
  function figAires(o) {
    o = o || {};
    const e = o.e || .6, W = 360, H = 258, a = 140, b = a * Math.sqrt(1 - e * e), cx = W / 2 + 10, cy = 118, dt = 1 / 12;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${f1(b)}" fill="none" stroke="${ENCRE2}" stroke-width="2"/>`;
    s += `<path d="${secteur(cx, cy, a, b, e, -dt / 2, dt / 2)}" fill="${COUL.aire}" fill-opacity=".28" stroke="${COUL.aire}" stroke-width="1.5"/>`;
    s += `<path d="${secteur(cx, cy, a, b, e, .5 - dt / 2, .5 + dt / 2)}" fill="${COUL.aire2}" fill-opacity=".28" stroke="${COUL.aire2}" stroke-width="1.5"/>`;
    s += soleil(cx - a * e, cy, 10);
    s += txt(cx - a + 24, cy + 5, 'A₁', { t: 15, g: 800, c: COUL.aire, a: 'middle' }) + txt(cx + a * .55, cy + 5, 'A₂', { t: 15, g: 800, c: COUL.aire2, a: 'middle' });
    s += txt(cx - a - 8, cy - b * .55, 'Δt', { t: 15, g: 700, c: COUL.aire, a: 'end' }) + txt(cx + a + 8, cy - 14, 'Δt', { t: 15, g: 700, c: COUL.aire2 });
    s += txt(cx, H - 8, `Pendant la même durée Δt${NB}: A₁${NB}=${NB}A₂`, { t: 15, g: 700, c: ENCRE, a: 'middle' });
    return svg(W, H, s, 'Deux secteurs balayés par le segment Soleil-planète pendant la même durée Δt : près du périhélie (A₁, court et large) et près de l\'aphélie (A₂, long et étroit) ; leurs aires sont égales, l\'arc parcouru est plus long près du Soleil.', 'sp-fig-moyenne');
  }

  /* ============================================================
     SATELLITE GÉOSTATIONNAIRE (vue en perspective)
     ============================================================ */
  function figGeo(o) {
    o = o || {};
    const W = 360, H = 230, cx = 170, cy = 112, R = 46, rx = 150, ry = 40;
    // moitié arrière de l'orbite, Terre, moitié avant
    let s = `<path d="M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy}" fill="none" stroke="${COUL.orbite}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/>`;
    s += `<path d="M${cx - R},${cy} A${R},${R * .28} 0 0 0 ${cx + R},${cy}" fill="none" stroke="${TERRE_BORD}" stroke-width="1.5"/>` + txt(cx + R + 6, cy + 20, 'équateur', { t: 15, c: TERRE_BORD });
    s += `<line x1="${cx}" y1="${cy - R - 26}" x2="${cx}" y2="${cy + R + 26}" stroke="${ENCRE}" stroke-width="1.5" stroke-dasharray="6 4"/>` + txt(cx + 8, cy - R - 34, 'axe de rotation', { t: 15, c: ENCRE2 }) + txt(cx + 8, cy - R - 17, 'de la Terre', { t: 15, c: ENCRE2 });
    s += arcFl(cx, cy - R - 12, 14, 200, 340, ENCRE2, { lt: 6, ep: 1.4 });
    s += `<path d="M${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy}" fill="none" stroke="${COUL.orbite}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    // satellite à la verticale d'un point de l'équateur
    const a = 205 * Math.PI / 180, sx = cx + rx * Math.cos(a), sy = cy - ry * Math.sin(a), qx = cx + R * Math.cos(a), qy = cy - R * .28 * Math.sin(a);
    s += `<line x1="${f1(qx)}" y1="${f1(qy)}" x2="${f1(sx)}" y2="${f1(sy)}" stroke="${COUL.a}" stroke-width="1.4" stroke-dasharray="3 3"/>` + point(qx, qy, COUL.a, 3.5);
    s += satellite(sx, sy, 0) + txt(sx, sy + 26, 'satellite', { t: 15, g: 700, c: ENCRE, a: 'middle' });
    s += txt(W - 6, 18, `T${NB}=${NB}24${NB}h`, { t: 16, g: 800, c: COUL.a, a: 'end' });
    s += txt(6, H - 8, 'orbite dans le plan de l’équateur', { t: 15, c: ENCRE2 });
    return svg(W, H, s, 'Satellite géostationnaire : orbite circulaire dans le plan de l\'équateur, parcourue en 24 h dans le sens de rotation de la Terre ; il reste à la verticale du même point de l\'équateur.', 'sp-fig-moyenne');
  }

  /* ============================================================
     GRAPHIQUE (droite passant par l'origine, régression)
     o = { W, H, xmax, ymax, xpas, ypas, xlab, ylab, points: [[x, y]], k (droite y = k x), P: [x, y] (point de lecture),
           aria, nomsPoints: ['Io'…], nomsSous: [numéros] }
     ============================================================ */
  function graphe(o) {
    const W = o.W || 360, H = o.H || 250, g = 46, d = 16, h = 24, bas = 46;      // textes : 12 px au moins sur téléphone
    const px = x => g + x / o.xmax * (W - g - d), py = y => H - bas - y / o.ymax * (H - bas - h);
    let s = '';
    for (let x = 0; x <= o.xmax + 1e-9; x += o.xpas) s += `<line x1="${f1(px(x))}" y1="${h}" x2="${f1(px(x))}" y2="${H - bas}" stroke="${COUL.grille}" stroke-width="1"/>` + txt(px(x), H - bas + 16, SPL.fmt(+x.toFixed(6)), { t: 14, c: ENCRE2, a: 'middle', g: 600 });
    for (let y = 0; y <= o.ymax + 1e-9; y += o.ypas) s += `<line x1="${g}" y1="${f1(py(y))}" x2="${W - d}" y2="${f1(py(y))}" stroke="${COUL.grille}" stroke-width="1"/>` + txt(g - 5, py(y) + 5, SPL.fmt(+y.toFixed(6)), { t: 14, c: ENCRE2, a: 'end', g: 600 });
    s += fl(g, H - bas, W - 4, H - bas, ENCRE, { ep: 1.5, lt: 8 }) + fl(g, H - bas, g, 4, ENCRE, { ep: 1.5, lt: 8 });
    s += `<text x="${W - 6}" y="${H - 6}" font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="end" font-family="${POL}">${o.xlab}</text>`;
    s += `<text x="${g + 6}" y="${h - 6}" font-size="15" font-weight="700" fill="${ENCRE}" font-family="${POL}">${o.ylab}</text>`;
    if (o.k != null) {
      const xm = Math.min(o.xmax, o.ymax / o.k);
      s += `<line x1="${f1(px(0))}" y1="${f1(py(0))}" x2="${f1(px(xm))}" y2="${f1(py(o.k * xm))}" stroke="${COUL.a}" stroke-width="2.2"/>`;
    }
    (o.points || []).forEach((p, i) => {
      s += `<path d="M${f1(px(p[0]) - 5)},${f1(py(p[1]))} L${f1(px(p[0]) + 5)},${f1(py(p[1]))} M${f1(px(p[0]))},${f1(py(p[1]) - 5)} L${f1(px(p[0]))},${f1(py(p[1]) + 5)}" stroke="${ENCRE}" stroke-width="2"/>`;
      if (o.nomsPoints && o.nomsPoints[i]) {
        // nomsSous : numéros des points dont le nom va sous la droite (pas de place à gauche)
        s += (o.nomsSous || []).includes(i) ? txt(px(p[0]) + 6, H - bas - 5, o.nomsPoints[i], { t: 14, c: ENCRE2, g: 600 }) : txt(px(p[0]) - 6, py(p[1]) - 7, o.nomsPoints[i], { t: 14, c: ENCRE2, a: 'end', g: 600 });
      }
    });
    if (o.P) {
      const [x, y] = o.P;
      s += `<line x1="${f1(px(x))}" y1="${f1(py(y))}" x2="${f1(px(x))}" y2="${H - bas}" stroke="${COUL.a}" stroke-dasharray="4 3"/><line x1="${f1(px(x))}" y1="${f1(py(y))}" x2="${g}" y2="${f1(py(y))}" stroke="${COUL.a}" stroke-dasharray="4 3"/>`;
      s += point(px(x), py(y), COUL.a, 4) + txt(px(x) + 6, py(y) - 6, 'P', { t: 13, g: 800, c: COUL.a });
    }
    return svg(W, H, s, o.aria || 'Graphique', 'sp-fig-moyenne');
  }

  /* ============================================================
     FIGURES DES EXERCICES
     ============================================================ */
  // ex. 1, question 6 : orbite elliptique de Mercure, points A et B
  function figMercure() {
    const W = 260, H = 150, cx = 130, cy = 78, a = 100, e = .45, b = a * Math.sqrt(1 - e * e);
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${f1(b)}" fill="none" stroke="${COUL.v}" stroke-width="2"/>` + soleil(cx - a * e, cy, 11);
    const P = E => [cx - a * Math.cos(E), cy - b * Math.sin(E)], B = P(.75), A = P(2.4);
    s += point(B[0], B[1], ENCRE, 3.5) + txt(B[0] - 6, B[1] - 6, 'B', { t: 13, g: 800, c: ENCRE, a: 'end' });
    s += point(A[0], A[1], ENCRE, 3.5) + txt(A[0] + 6, A[1] - 6, 'A', { t: 13, g: 800, c: ENCRE });
    const M = P(1.6);
    s += `<circle cx="${f1(M[0])}" cy="${f1(M[1])}" r="6" fill="#b59a7a"/>`;
    return svg(W, H, s, 'Orbite elliptique de Mercure : le Soleil est à un foyer, à gauche ; le point B est plus proche du Soleil que le point A.', 'sp-fig-petite');
  }
  // ex. 4 : trois trajectoires autour de la Terre (perspective)
  function figTrajectoires() {
    const W = 450, H = 190;
    const terre = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="30" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/><path d="M${cx - 30},${cy} A30,8 0 0 0 ${cx + 30},${cy}" fill="none" stroke="${TERRE_BORD}" stroke-width="1.2"/>` +
      `<line x1="${cx - 12}" y1="${cy - 52}" x2="${cx + 12}" y2="${cy + 52}" stroke="${ENCRE}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    // ellipse tournée de ang degrés, centrée en (x, y)
    const orb = (x, y, rx, ry, ang) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${ang} ${x} ${y})" fill="none" stroke="${ENCRE2}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    let s = '';
    // 1 : orbite équatoriale (perpendiculaire à l'axe incliné)
    s += terre(75, 85) + orb(75, 85, 66, 16, 25) + satellite(75 - 66 * Math.cos(25 * Math.PI / 180) * .55, 85 + 14, 25);
    // 2 : orbite qui n'est pas centrée sur la Terre
    s += terre(225, 85) + orb(205, 56, 66, 18, -12) + satellite(258, 47, -12);
    // 3 : orbite inclinée centrée sur la Terre
    s += terre(375, 85) + orb(375, 85, 66, 18, -40) + satellite(420, 46, -40);
    [['1', 75], ['2', 225], ['3', 375]].forEach(([n, x]) => { s += `<circle cx="${x}" cy="${H - 18}" r="11" fill="none" stroke="${ENCRE}" stroke-width="1.4"/>` + txt(x, H - 13.5, n, { t: 13, g: 800, c: ENCRE, a: 'middle' }); });
    s += txt(75, 14, 'axe de rotation', { t: 11, c: ENCRE2, a: 'middle' });
    return svg(W, H, s, 'Trois trajectoires de satellites autour de la Terre : 1, orbite circulaire centrée sur la Terre dans le plan de l\'équateur ; 2, orbite qui n\'est pas centrée sur le centre de la Terre ; 3, orbite circulaire centrée sur la Terre mais inclinée par rapport à l\'équateur.', 'sp-fig-large');
  }
  // ex. 8 : orbite de la Terre, foyers F1 et F2, solstices
  function figSolstices(o) {
    o = o || {};
    const W = 330, H = 170, cx = 165, cy = 85, a = 110, b = 70;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="${COUL.v}" stroke-width="2.2"/>`;
    s += `<line x1="${cx - a}" y1="${cy}" x2="${cx + a}" y2="${cy}" stroke="${ENCRE3}" stroke-dasharray="4 4"/><line x1="${cx}" y1="${cy - b}" x2="${cx}" y2="${cy + b}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
    s += croix(cx - 16, cy, ENCRE2) + txt(cx - 16, cy - 9, 'F₁', { t: 12, g: 700, c: ENCRE, a: 'middle' });
    s += o.soleil ? soleil(cx + 16, cy, 8) + txt(cx + 16, cy - 16, 'F₂', { t: 12, g: 700, c: ENCRE, a: 'middle' }) : croix(cx + 16, cy, ENCRE2) + txt(cx + 16, cy - 9, 'F₂', { t: 12, g: 700, c: ENCRE, a: 'middle' });
    s += `<circle cx="${cx + a}" cy="${cy}" r="9" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/><circle cx="${cx - a}" cy="${cy}" r="9" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/>`;
    s += txt(cx + a + 14, cy - 14, 'Solstice', { t: 11, c: ENCRE2 }) + txt(cx + a + 14, cy - 1, 'd’hiver', { t: 11, c: ENCRE2 });
    s += txt(cx - a - 14, cy + 22, 'Solstice', { t: 11, c: ENCRE2, a: 'end' }) + txt(cx - a - 14, cy + 35, 'd’été', { t: 11, c: ENCRE2, a: 'end' });
    return svg(W, H, s, o.soleil ? 'Orbite elliptique de la Terre : le Soleil est au foyer F₂, du côté du solstice d\'hiver.' : 'Orbite elliptique de la Terre (excentricité très exagérée) : foyers F₁ et F₂ près du centre, F₂ du côté du solstice d\'hiver (à droite), solstice d\'été à gauche.', 'sp-fig-moyenne');
  }
  // ex. 9 : orbite initiale, orbite de transfert, orbite géostationnaire
  function figTransfert() {
    const W = 340, H = 300, cx = 170, cy = 150, RT = 36, r0 = 58, rG = 130;
    let s = `<circle cx="${cx}" cy="${cy}" r="${rG}" fill="none" stroke="${COUL.v}" stroke-width="1.8"/>` + `<circle cx="${cx}" cy="${cy}" r="${r0}" fill="none" stroke="${ENCRE2}" stroke-width="1.6"/>`;
    // demi-ellipse de transfert de P (à droite, sur l'orbite initiale) à A (à gauche, sur l'orbite géostationnaire)
    const aT = (r0 + rG) / 2, cT = cx + (r0 - rG) / 2, bT = Math.sqrt(r0 * rG);
    s += `<path d="M${cx + r0},${cy} A${f1(aT)},${f1(bT)} 0 0 0 ${cx - rG},${cy}" fill="none" stroke="${COUL.F}" stroke-width="2.2"/>`;
    s += `<path d="M${cx - rG},${cy} A${f1(aT)},${f1(bT)} 0 0 0 ${cx + r0},${cy}" fill="none" stroke="${COUL.F}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    void cT;
    // nom au-dessus du centre : la flèche R_T part du centre vers le bas
    s += astre(cx, cy, RT) + txt(cx, cy - 12, 'Terre', { t: 13, g: 700, c: ENCRE, a: 'middle' });
    s += `<line x1="${cx - rG - 12}" y1="${cy}" x2="${cx + r0 + 18}" y2="${cy}" stroke="${ENCRE3}" stroke-dasharray="3 3"/>`;
    s += point(cx + r0, cy, ENCRE, 3.5) + txt(cx + r0 + 6, cy - 6, 'P', { t: 14, g: 800, c: ENCRE });
    s += point(cx - rG, cy, ENCRE, 3.5) + txt(cx - rG - 6, cy - 6, 'A', { t: 14, g: 800, c: ENCRE, a: 'end' });
    // cotes : R_T, h, h_géo vers le bas
    const ang = -60 * Math.PI / 180, ux = Math.cos(ang), uy = -Math.sin(ang);
    s += fl(cx, cy, cx + RT * ux, cy + RT * uy, ENCRE, { ep: 1.4, lt: 6 }) + `<text x="${f1(cx + 10)}" y="${f1(cy + 18)}" font-size="12" font-weight="700" fill="${ENCRE}" font-family="${POL}">R<tspan font-size="9" dy="3">T</tspan></text>`;
    s += fl(cx + RT * ux, cy + RT * uy, cx + r0 * ux, cy + r0 * uy, ENCRE, { ep: 1.4, lt: 6, double: true }) + txt(cx + (RT + r0) / 2 * ux + 8, cy + (RT + r0) / 2 * uy + 4, 'h', { t: 13, g: 800, c: ENCRE });
    const ang2 = -125 * Math.PI / 180, vx = Math.cos(ang2), vy = -Math.sin(ang2);
    s += fl(cx + RT * vx, cy + RT * vy, cx + rG * vx, cy + rG * vy, ENCRE, { ep: 1.4, lt: 6, double: true }) + `<text x="${f1(cx + (RT + rG) / 2 * vx - 30)}" y="${f1(cy + (RT + rG) / 2 * vy)}" font-size="13" font-weight="800" fill="${ENCRE}" font-family="${POL}">h<tspan font-size="9" dy="3">géo</tspan></text>`;
    s += txt(cx - 70, cy - rG + 40, 'orbite de transfert', { t: 12, g: 700, c: COUL.F, a: 'middle' });
    s += txt(cx + r0 + 8, cy + 30, 'orbite', { t: 11, c: ENCRE2 }) + txt(cx + r0 + 8, cy + 43, 'initiale', { t: 11, c: ENCRE2 });
    s += txt(cx, H - 8, 'orbite géostationnaire', { t: 12, g: 700, c: COUL.v, a: 'middle' });
    return svg(W, H, s, 'Transfert d\'orbite : le satellite quitte l\'orbite circulaire basse (altitude h) au point P, parcourt une demi-ellipse dont la Terre est un foyer et arrive au point A sur l\'orbite géostationnaire (altitude h géo).', 'sp-fig-moyenne');
  }
  // ex. 10 : électron en orbite circulaire autour du proton
  function figBohr() {
    const W = 300, H = 220, cx = 140, cy = 112, r = 85, th = 40 * Math.PI / 180;
    const Mx = cx + r * Math.cos(th), My = cy - r * Math.sin(th), tx = -Math.sin(th), ty = -Math.cos(th), nx = -Math.cos(th), ny = Math.sin(th);
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COUL.orbite}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="9" fill="#e7dcf6" stroke="${ENCRE}" stroke-width="1.2"/>` + txt(cx, cy + 4.5, '+', { t: 13, g: 800, c: ENCRE, a: 'middle' }) + txt(cx, cy + 26, 'proton (O)', { t: 11, c: ENCRE2, a: 'middle' });
    s += `<line x1="${cx}" y1="${cy}" x2="${cx - r}" y2="${cy}" stroke="${ENCRE3}" stroke-dasharray="3 3"/>` + txt(cx - r / 2, cy - 6, 'r', { t: 13, g: 700, c: ENCRE2, a: 'middle' });
    s += fl(Mx, My, Mx + 50 * nx, My + 50 * ny, COUL.F, { ep: 3, lt: 10 }) + vnom(Mx + 50 * nx - 4, My + 50 * ny - 8, 'F', '', COUL.F, 16, 'end');
    s += fl(Mx, My, Mx + 30 * tx, My + 30 * ty, ENCRE, { ep: 2, lt: 8 }) + vnom(Mx + 30 * tx - 4, My + 30 * ty - 4, 'u', 't', ENCRE, 13, 'end');
    s += fl(Mx + 3, My + 3, Mx + 3 + 28 * nx, My + 3 + 28 * ny, ENCRE, { ep: 2, lt: 8 }) + vnom(Mx + 28 * nx + 14, My + 28 * ny + 20, 'u', 'n', ENCRE, 13);
    s += `<circle cx="${f1(Mx)}" cy="${f1(My)}" r="6" fill="${ENCRE}"/>` + txt(Mx + 10, My - 6, 'électron (M)', { t: 12, g: 700, c: ENCRE });
    return svg(W, H, s, 'Modèle de Bohr : l\'électron M décrit un cercle de rayon r autour du proton O ; la force électrostatique F⃗ est dirigée vers le proton, comme u⃗n.', 'sp-fig-moyenne');
  }
  // contexte C : courbe de lumière d'une étoile (transits), t en jours ; transits en t0 + kT
  function figTransit(o) {
    const W = 380, H = 210, g = 50, d = 14, h = 18, bas = 42, tmax = 12, T = o.T, t0 = o.t0, prof = .012, larg = .14;
    const px = t => g + t / tmax * (W - g - d), py = f => h + (1.004 - f) / (1.004 - .984) * (H - bas - h);
    let s = '';
    for (let t = 0; t <= tmax; t += 1) s += `<line x1="${f1(px(t))}" y1="${h}" x2="${f1(px(t))}" y2="${H - bas}" stroke="${COUL.grille}"/>` + (t % 2 === 0 ? txt(px(t), H - bas + 15, String(t), { t: 11, c: ENCRE2, a: 'middle', g: 600 }) : '');
    [1.000, .995, .990, .985].forEach(f => { s += `<line x1="${g}" y1="${f1(py(f))}" x2="${W - d}" y2="${f1(py(f))}" stroke="${COUL.grille}"/>` + txt(g - 5, py(f) + 4, SPL.fmt(f, 3), { t: 10, c: ENCRE2, a: 'end', g: 600 }); });
    s += fl(g, H - bas, W - 4, H - bas, ENCRE, { ep: 1.4, lt: 7 }) + fl(g, H - bas, g, 6, ENCRE, { ep: 1.4, lt: 7 });
    s += txt(W - 6, H - 8, 't (jours)', { t: 12, g: 700, c: ENCRE, a: 'end' }) + txt(g + 6, h - 4, 'luminosité relative', { t: 12, g: 700, c: ENCRE });
    let dd = '';
    for (let k = 0; k <= 600; k++) {
      const t = tmax * k / 600;
      let f = 1;
      for (let n = 0; n < 6; n++) { const u = Math.abs(t - (t0 + n * T)); if (u < larg) f -= prof * Math.min(1, (larg - u) / .04); }
      f += .0006 * Math.sin(37 * t) * Math.sin(5.3 * t);
      dd += (k ? 'L' : 'M') + f1(px(t)) + ',' + f1(py(f));
    }
    s += `<path d="${dd}" fill="none" stroke="${COUL.a}" stroke-width="1.8"/>`;
    return svg(W, H, s, `Courbe de lumière de l'étoile en fonction du temps (en jours) : la luminosité baisse brièvement à chaque passage de la planète devant l'étoile, aux dates ${[0, 1, 2].map(n => SPL.fmt(t0 + n * T)).join(' ; ')} jours.`, 'sp-fig-large');
  }
  // ex. 2, question 2 : force du Soleil sur la Terre dessinée de trois façons (cas : 'vers', 'oppose', 'tangent')
  function figForceChoix(cas) {
    const W = 170, H = 120, xs = 50, ys = 60, xt = 125, yt = 60;
    let s = soleil(xs, ys, 12) + `<circle cx="${xt}" cy="${yt}" r="7" fill="${TERRE}" stroke="${TERRE_BORD}" stroke-width="1.5"/>`;
    s += txt(xs, ys + 34, 'S', { t: 12, g: 700, c: ENCRE, a: 'middle' }) + txt(xt, yt + 24, 'T', { t: 12, g: 700, c: ENCRE, a: 'middle' });
    if (cas === 'vers') s += fl(xt, yt, xt - 50, yt, COUL.F, { ep: 3, lt: 10 });
    if (cas === 'oppose') s += fl(xt, yt, xt + 40, yt, COUL.F, { ep: 3, lt: 10 });
    if (cas === 'tangent') s += fl(xt, yt, xt, yt - 45, COUL.F, { ep: 3, lt: 10 });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Force dessinée ${cas === 'vers' ? 'de la Terre vers le Soleil' : cas === 'oppose' ? 'à l\'opposé du Soleil' : 'perpendiculairement à la droite Soleil-Terre'}">${s}</svg>`;
  }

  Object.assign(SPL, { vnom, arcFl, figFrenet, figGravitation, figSatellite, figEllipse, figAires, figGeo, graphe, positionKepler, secteur,
    figMercure, figTrajectoires, figSolstices, figTransfert, figBohr, figTransit, figForceChoix, TERRE, TERRE_BORD, SOLEIL });
})();
