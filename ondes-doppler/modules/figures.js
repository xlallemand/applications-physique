/* ============================================================
   Figures SVG de l'application « Ondes sonores et effet Doppler »
   (cours, séries, fiches, exercices). Chargé après od.js.
   Couleurs : OD.COUL (attributs de présentation, comme VEC.C) ;
   l'émetteur E et sa vitesse en orange, le récepteur R en bleu pétrole,
   les fronts d'onde en violet (accent).

   OD.figRetard()            signal reçu en M puis en M′ : le retard τ
   OD.figOscillo(o)          écran d'oscilloscope quadrillé et signal sinusoïdal
                             o = { nx, ny, per (divisions), amp (divisions), phase (0 à 1),
                                   sens (texte de la sensibilité), fleche (période marquée), coul }
   OD.figLambda()            onde sinusoïdale dans l'espace à un instant : λ entre deux points en phase
   OD.figSphere()            source et sphères de rayon d puis 2d : surface × 4, intensité ÷ 4
   OD.figAbsorption()        paroi : intensités incidente, réfléchie, transmise, absorbée
   OD.figFronts(cas)         fronts d'onde d'un émetteur E et récepteur R :
                             'immobile', 'approche' (E se rapproche de R), 'eloigne'
   OD.figDemo(etape)         schéma de la démonstration du décalage Doppler (comme la correction de l'ex. 13)
                             etape : 0 (t = 0 seul), 1 (t = t₂ = T_E, sans les distances), 2 (tout, t₃ et T_R)
   OD.figRadiale()           vitesse de l'émetteur et sa composante radiale vers R
   OD.figSpectre(o)          spectre de référence et spectre de l'astre (raies de l'hydrogène)
                             o = { k (λ_R / λ_E), ref (true : référence affichée) }
   OD.ecr(texte)             texte de figure SVG : a_1, a_{er} en indice, a^{er} en exposant, insécables autour de = et /
   OD.figSismo(), OD.figEx6(), OD.figEx8a(), OD.figEx8b(), OD.figEx15()   figures des exercices
   ============================================================ */
(function () {
  'use strict';
  const OD = window.OD;
  const { fl, txt, svg, COUL, ENCRE, ENCRE2, ENCRE3, f1, POLICE } = OD;
  const NB = ' ';                                   // espace insécable (avant : ; ? ! et autour de = et /)
  const path = (pts, o) => `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ',' + f1(p[1])).join('')}" fill="none" stroke="${o.c || ENCRE}" stroke-width="${o.ep || 2}"${o.tirets ? ' stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`;
  // nom écrit avec un indice (texte SVG)
  const nomI = (x, y, n, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 13}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${n}<tspan dy="3" font-size="${f1((o.t || 13) * .72)}">${s}</tspan></text>`; };

  /* ---------- Retard : la perturbation passe en M, puis en M′ ---------- */
  function figRetard() {
    const W = 460, H = 190, x0 = 60, x1 = 440, tau = 150;
    const bosse = (xc, y0) => { const p = []; for (let x = x0; x <= x1; x += 3) { const u = (x - xc) / 18; p.push([x, y0 - 34 * Math.exp(-u * u)]); } return p; };
    let s = '';
    [[70, 'M'], [150, 'M′']].forEach(([y0, n], k) => {
      s += fl(x0, y0, x1 + 8, y0, ENCRE2, { ep: 1.2, lt: 7 }) + txt(x1 + 4, y0 + 16, 't', { a: 'end', c: ENCRE2 });
      s += txt(x0 - 8, y0 - 6, `signal en ${n}`, { a: 'end', t: 12, c: ENCRE }) ;
      s += path(bosse(130 + k * tau, y0), { c: COUL.onde, ep: 2.4 });
    });
    s += `<line x1="130" y1="70" x2="130" y2="170" stroke="${ENCRE3}" stroke-dasharray="4 4"/><line x1="280" y1="150" x2="280" y2="170" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
    s += fl(130, 176, 280, 176, COUL.dist, { double: true, ep: 1.8, lt: 8 }) + txt(205, 172, 'τ', { a: 'middle', t: 15, g: 800, c: COUL.dist });
    s += txt(130, 92, 't<tspan dy="3" font-size="9">M</tspan>', { a: 'middle', t: 12, c: ENCRE2 });
    return svg(W + 40, H, `<g transform="translate(40,0)">${s}</g>`, `La perturbation arrive en M, puis en M′ un temps τ plus tard${NB}: c’est le retard.`, 'od-fig-moyenne');
  }

  /* ---------- Écran d'oscilloscope ---------- */
  function figOscillo(o) {
    o = Object.assign({ nx: 10, ny: 8, per: 4, amp: 3, phase: 0, sens: '', fleche: false, coul: COUL.onde }, o);
    const d = 34, W = o.nx * d + 20, H = o.ny * d + (o.sens ? 34 : 14), X = 10, Y = 6;
    let s = `<rect x="${X}" y="${Y}" width="${o.nx * d}" height="${o.ny * d}" rx="6" fill="#eef4f1" stroke="${ENCRE2}" stroke-width="1.5"/>`;
    for (let i = 1; i < o.nx; i++) s += `<line x1="${X + i * d}" y1="${Y}" x2="${X + i * d}" y2="${Y + o.ny * d}" stroke="#b9c9c2" stroke-width="1"/>`;
    for (let j = 1; j < o.ny; j++) s += `<line x1="${X}" y1="${Y + j * d}" x2="${X + o.nx * d}" y2="${Y + j * d}" stroke="#b9c9c2" stroke-width="1"/>`;
    // axes centraux gradués
    const yc = Y + o.ny * d / 2, xc = X + o.nx * d / 2;
    s += `<line x1="${X}" y1="${yc}" x2="${X + o.nx * d}" y2="${yc}" stroke="${ENCRE2}" stroke-width="1.2"/><line x1="${xc}" y1="${Y}" x2="${xc}" y2="${Y + o.ny * d}" stroke="${ENCRE2}" stroke-width="1.2"/>`;
    for (let i = 0; i <= o.nx * 5; i++) s += `<line x1="${X + i * d / 5}" y1="${yc - 3}" x2="${X + i * d / 5}" y2="${yc + 3}" stroke="${ENCRE2}"/>`;
    for (let j = 0; j <= o.ny * 5; j++) s += `<line x1="${xc - 3}" y1="${Y + j * d / 5}" x2="${xc + 3}" y2="${Y + j * d / 5}" stroke="${ENCRE2}"/>`;
    const p = [];
    for (let x = 0; x <= o.nx * d; x += 2) p.push([X + x, yc - o.amp * d * Math.cos(2 * Math.PI * (x / (o.per * d) - o.phase))]);
    s += path(p, { c: o.coul, ep: 2.6 });
    if (o.fleche) {
      // une période entre deux maximums successifs
      const xa = X + o.phase * o.per * d + (o.phase > 0 ? 0 : o.per * d), xb = xa + o.per * d, ya = yc - o.amp * d - 8;
      s += `<line x1="${f1(xa)}" y1="${ya + 4}" x2="${f1(xa)}" y2="${yc - o.amp * d}" stroke="${ENCRE2}" stroke-dasharray="3 3"/><line x1="${f1(xb)}" y1="${ya + 4}" x2="${f1(xb)}" y2="${yc - o.amp * d}" stroke="${ENCRE2}" stroke-dasharray="3 3"/>`;
      s += `<rect x="${f1((xa + xb) / 2 - 12)}" y="${ya - 16}" width="24" height="18" rx="4" fill="#eef4f1"/>` + fl(xa, ya, xb, ya, ENCRE, { double: true, ep: 1.8, lt: 8 }) + txt((xa + xb) / 2, ya - 4, 'T', { a: 'middle', t: 15, g: 800, c: ENCRE });
    }
    if (o.sens) s += txt(X, Y + o.ny * d + 22, o.sens, { t: 13, c: ENCRE });
    return svg(W, H, s, `Écran d’oscilloscope${NB}: signal sinusoïdal${o.sens ? ', ' + o.sens.replace(/<[^>]+>/g, '') : ''}.`, 'od-fig-moyenne');
  }

  // téléphone : les figures larges ont une version étroite, textes à 12 px au moins
  const petit = () => window.innerWidth < 640;

  /* ---------- Longueur d'onde : l'onde à un instant donné ---------- */
  function figLambda() {
    if (petit()) return figLambdaEtroite();
    const W = 470, H = 150, x0 = 40, lam = 120, yc = 80, A = 34;
    const p = [];
    for (let x = x0; x <= 450; x += 2) p.push([x, yc - A * Math.cos(2 * Math.PI * (x - x0 - 30) / lam)]);
    let s = `<rect x="14" y="${yc - 18}" width="22" height="36" rx="4" fill="${COUL.E}"/>` + txt(25, yc + 34, 'source', { a: 'middle', t: 11 });
    s += path(p, { c: COUL.onde, ep: 2.4 }) + fl(40, 140, 455, 140, ENCRE2, { ep: 1.2, lt: 7 }) + txt(452, 132, 'x', { a: 'end' });
    const xa = x0 + 30 + lam, xb = xa + lam;
    [xa, xb].forEach((x, i) => { s += `<circle cx="${x}" cy="${yc - A}" r="5" fill="${ENCRE}"/>` + txt(x, yc - A - 10, i ? 'B' : 'A', { a: 'middle', t: 13, g: 800, c: ENCRE }); });
    s += `<line x1="${xa}" y1="${yc - A}" x2="${xa}" y2="${yc + A + 14}" stroke="${ENCRE3}" stroke-dasharray="4 4"/><line x1="${xb}" y1="${yc - A}" x2="${xb}" y2="${yc + A + 14}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
    s += fl(xa, yc + A + 12, xb, yc + A + 12, ENCRE, { double: true, ep: 1.8, lt: 8 }) + `<rect x="${(xa + xb) / 2 - 11}" y="${yc + A - 2}" width="22" height="13" fill="#fff"/>` + txt((xa + xb) / 2, yc + A + 9, 'λ', { a: 'middle', t: 15, g: 800, c: ENCRE });
    return svg(W, H, s, `Onde sinusoïdale à un instant donné${NB}: A et B, en phase, sont distants d’une longueur d’onde λ.`, 'od-fig-moyenne');
  }

  // la même figure sur 300 px de large
  function figLambdaEtroite() {
    const W = 300, H = 158, x0 = 36, lam = 84, yc = 78, A = 34, p = [];
    for (let x = x0; x <= 284; x += 2) p.push([x, yc - A * Math.cos(2 * Math.PI * (x - x0 - 22) / lam)]);
    let s = `<rect x="12" y="${yc - 18}" width="20" height="36" rx="4" fill="${COUL.E}"/>` + txt(4, yc + 34, 'source', { t: 13 });
    s += path(p, { c: COUL.onde, ep: 2.4 }) + fl(36, 148, 290, 148, ENCRE2, { ep: 1.2, lt: 7 }) + txt(288, 141, 'x', { a: 'end', t: 13 });
    const xa = x0 + 22 + lam, xb = xa + lam;
    [xa, xb].forEach((x, i) => {
      s += `<circle cx="${x}" cy="${yc - A}" r="5" fill="${ENCRE}"/>` + txt(x, yc - A - 10, i ? 'B' : 'A', { a: 'middle', t: 14, g: 800, c: ENCRE });
      s += `<line x1="${x}" y1="${yc - A}" x2="${x}" y2="${yc + A + 22}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
    });
    s += fl(xa, yc + A + 20, xb, yc + A + 20, ENCRE, { double: true, ep: 1.8, lt: 8 }) + txt((xa + xb) / 2, yc + A + 15, 'λ', { a: 'middle', t: 16, g: 800, c: ENCRE });
    return svg(W, H, s, `Onde sinusoïdale à un instant donné${NB}: A et B, en phase, sont distants d’une longueur d’onde λ.`, 'od-fig-moyenne');
  }

  /* ---------- Atténuation géométrique : sphères de rayon d et 2d ---------- */
  function figSphere() {
    const W = 420, H = 210, xs = 100, ys = 105;
    let s = `<circle cx="${xs}" cy="${ys}" r="62" fill="none" stroke="${COUL.onde}" stroke-width="2"/><circle cx="${xs}" cy="${ys}" r="124" fill="none" stroke="${COUL.onde}" stroke-width="2" stroke-dasharray="6 4"/>`;
    s += `<circle cx="${xs}" cy="${ys}" r="8" fill="${COUL.E}"/>` + txt(xs, ys + 24, 'source', { a: 'middle', t: 11 });
    s += fl(xs, ys, xs + 62, ys, ENCRE, { ep: 1.6, lt: 7 }) + txt(xs + 31, ys - 6, 'd', { a: 'middle', t: 14, g: 800, c: ENCRE });
    s += fl(xs, ys, xs + 88, ys - 88, ENCRE2, { ep: 1.4, lt: 7 }) + txt(xs + 54, ys - 64, '2d', { a: 'middle', t: 14, g: 800, c: ENCRE2 });
    s += txt(250, 40, 'Surface d’une sphère', { t: 12, c: ENCRE }) + txt(250, 58, `S = 4π d²`, { t: 13, g: 700, c: ENCRE });
    s += txt(250, 92, `distance × 2`, { t: 12, c: ENCRE }) + txt(250, 110, `→ surface × 4`, { t: 12, c: ENCRE }) + txt(250, 128, `→ intensité ÷ 4`, { t: 12, g: 800, c: COUL.son });
    return `<div class="od-fig-cadre"><svg viewBox="0 0 ${W} ${H}" class="od-figure od-fig-moyenne" style="max-width:${W * 1.3}px" role="img" aria-label="La même puissance se répartit sur une sphère${NB}: à une distance double, la surface est 4 fois plus grande et l’intensité 4 fois plus petite."><clipPath id="od-clip-sph"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath><g clip-path="url(#od-clip-sph)">${s}</g></svg></div>`;
  }

  /* ---------- Atténuation par absorption : paroi ---------- */
  // paroi dessinée comme un pavé en perspective cavalière : face avant, dessus et face de gauche (côté du son incident)
  function figAbsorption() {
    const W = 440, H = 230, x0 = 196, ep = 30, y0 = 50, h = 140, dx = -26, dy = -18;
    const pts = a => a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
    const A = [x0, y0], B = [x0 + ep, y0], C = [x0 + ep, y0 + h], D = [x0, y0 + h];
    const b = p => [p[0] + dx, p[1] + dy];            // sommets de l'arrière
    let s = `<polygon points="${pts([A, b(A), b(D), D])}" fill="#cfcac0" stroke="${ENCRE2}" stroke-width="1.4" stroke-linejoin="round"/>`   // face de gauche
      + `<polygon points="${pts([A, B, b(B), b(A)])}" fill="#ebe7df" stroke="${ENCRE2}" stroke-width="1.4" stroke-linejoin="round"/>`          // dessus
      + `<polygon points="${pts([A, B, C, D])}" fill="#dfdbd2" stroke="${ENCRE2}" stroke-width="1.4" stroke-linejoin="round"/>`;               // face avant
    // le son arrive sur la face de gauche (milieu de la face : x0 + dx / 2)
    const xi = x0 + dx / 2, yi = 112;
    s += fl(36, 62, xi, yi, COUL.son, { ep: 4, lt: 14 }) + txt(36, 50, 'I<tspan dy="3" font-size="9">incidente</tspan>', { t: 13, g: 700, c: COUL.son });
    s += fl(xi, yi + 8, 70, 176, ENCRE2, { ep: 2.2, lt: 10 }) + txt(36, 200, 'I<tspan dy="3" font-size="9">réfléchie</tspan>', { t: 13, g: 700, c: ENCRE2 });
    s += fl(x0 + ep + 2, 120, 410, 120, COUL.son, { ep: 2, lt: 10 }) + txt(330, 110, 'I<tspan dy="3" font-size="9">transmise</tspan>', { t: 13, g: 700, c: COUL.son });
    // absorbée : flèche en tirets qui reste dans l'épaisseur de la paroi, nom sous la paroi
    s += fl(x0 + ep / 2, 136, x0 + ep / 2, 176, ENCRE3, { ep: 2.4, lt: 9, tirets: true }) + txt(x0 + ep / 2, y0 + h + 22, 'I<tspan dy="3" font-size="9">absorbée</tspan>', { a: 'middle', t: 13, g: 700, c: ENCRE2 });
    return svg(W, H, s, `Paroi${NB}: une partie de l’intensité incidente est réfléchie, une partie absorbée, le reste est transmis.`, 'od-fig-moyenne');
  }

  /* ---------- Fronts d'onde d'un émetteur E (immobile, qui s'approche ou qui s'éloigne de R) ---------- */
  // texte avec un liseré blanc : reste lisible même posé sur un front d'onde
  const halo = t => t.replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ');
  function figFronts(cas) {
    const W = 300, H = 254, yc = 112, k = cas === 'immobile' ? 0 : .45, sens = cas === 'eloigne' ? -1 : 1;
    // E placé pour que tous les fronts tiennent dans la figure ; R toujours hors des fronts
    const xe = { immobile: 112, approche: 158, eloigne: 70 }[cas], xr = 272, pas = 20;
    let s = '';
    for (let n = 5; n >= 1; n--) {
      const r = n * pas, xc = xe - sens * k * r;
      s += `<circle cx="${f1(xc)}" cy="${yc}" r="${r}" fill="none" stroke="${COUL.onde}" stroke-width="1.8" opacity="${f1(1 - n * .1)}"/>`;
    }
    // vecteur vitesse : il part du point E
    if (k) s += fl(xe, yc, xe + sens * 44, yc, COUL.E, { ep: 2.4, lt: 9 }) + halo(nomI(xe + sens * 30, yc - 10, 'v', 'E', { c: COUL.E, t: 13 }));
    s += `<circle cx="${xe}" cy="${yc}" r="5" fill="${COUL.E}" stroke="#fff" stroke-width="1.5"/>` + halo(txt(xe - sens * 4, yc + 21, 'E', { a: 'middle', t: 14, g: 800, c: COUL.E }));
    s += `<circle cx="${xr}" cy="${yc}" r="5" fill="${COUL.R}"/>` + halo(txt(xr, yc + 21, 'R', { a: 'middle', t: 14, g: 800, c: COUL.R }));
    const leg = { immobile: `E immobile${NB}: f<tspan dy="3" font-size="9">R</tspan><tspan dy="-3"> = f</tspan><tspan dy="3" font-size="9">E</tspan>`,
      approche: `E se rapproche de R${NB}: f<tspan dy="3" font-size="9">R</tspan><tspan dy="-3"> &gt; f</tspan><tspan dy="3" font-size="9">E</tspan>`,
      eloigne: `E s’éloigne de R${NB}: f<tspan dy="3" font-size="9">R</tspan><tspan dy="-3"> &lt; f</tspan><tspan dy="3" font-size="9">E</tspan>` }[cas];
    s += txt(W / 2, 244, leg.replace(/ = /g, `${NB}=${NB}`).replace(/ &gt; /g, `${NB}&gt;${NB}`).replace(/ &lt; /g, `${NB}&lt;${NB}`), { a: 'middle', t: 13, g: 700, c: ENCRE });
    const aria = { immobile: 'Émetteur immobile : fronts d’onde concentriques, la fréquence reçue est égale à la fréquence émise.',
      approche: 'Émetteur qui se rapproche de R : fronts d’onde resserrés devant lui, la fréquence reçue est plus grande.',
      eloigne: 'Émetteur qui s’éloigne de R : fronts d’onde écartés du côté de R, la fréquence reçue est plus petite.' }[cas];
    return svg(W, H, s, aria.replace(' :', NB + ':'), 'od-fig-petite');
  }

  /* ---------- Schéma de la démonstration (comme la correction de l'exercice 13) ---------- */
  // écriture compacte des textes du schéma : a_1 ou a_{er} en indice, a^{er} en exposant ;
  // espaces insécables autour de = et de /
  function ecr(t) {
    t = t.replace(/ = /g, `${NB}=${NB}`).replace(/ \/ /g, `${NB}/${NB}`);
    const m = t.split(/([_^])(\{[^}]*\}|.)/);
    let out = m[0];
    for (let i = 1; i < m.length; i += 3) {
      const v = m[i + 1].replace(/^\{|\}$/g, ''), dy = m[i] === '_' ? 3 : -5;
      out += `<tspan dy="${dy}" font-size="9">${v}</tspan><tspan dy="${-dy}">${m[i + 2] || '​'}</tspan>`;
    }
    return out;
  }
  // etape : 0 (t = 0 seul), 1 (t = t₂ = T_E, sans les distances), 2 (tout, avec t₃ et T_R)
  function figDemo(etape) {
    etape = etape == null ? 2 : etape;
    if (petit()) return figDemoEtroite(etape);
    const W = 580, xe0 = 110, xr = 500, xe2 = 220, y1 = 74, y2 = 214, H = etape ? (etape >= 2 ? 330 : 250) : 124;
    // émetteur et récepteur dessinés comme des petits boîtiers posés sur une ligne
    const boite = (x, y, c, n) => `<rect x="${x - 9}" y="${y - 20}" width="18" height="20" rx="3" fill="#fff" stroke="${c}" stroke-width="2.2"/>` + txt(x, y - 26, n, { a: 'middle', t: 14, g: 800, c });
    const T = (x, y, t, o) => txt(x, y, ecr(t), o);
    let s = '';
    // t = 0 : premier bip
    s += T(8, y1 - 4, 't = 0', { t: 13, g: 800, c: ENCRE });
    s += `<line x1="40" y1="${y1}" x2="${W - 10}" y2="${y1}" stroke="${ENCRE2}" stroke-width="1.4"/>` + boite(xe0, y1, COUL.E, 'E') + boite(xr, y1, COUL.R, 'R');
    s += fl(xe0 + 12, y1 - 38, xr - 12, y1 - 38, COUL.onde, { double: true, ep: 1.6, lt: 8 }) + T((xe0 + xr) / 2, y1 - 44, 'd', { a: 'middle', t: 14, g: 800, c: COUL.onde });
    s += T(xe0 + 16, y1 + 20, 'E émet le 1^{er} bip', { t: 12, c: ENCRE2 });
    s += T(xr + 10, y1 + 20, '1^{er} bip reçu en R à t_1 = d / v', { a: 'end', t: 12, g: 700, c: COUL.R });
    if (etape >= 1) {
      // t = t₂ = T_E : second bip, une période plus tard
      s += T(8, y2 - 4, 't = t_2 = T_E', { t: 13, g: 800, c: ENCRE });
      s += `<line x1="40" y1="${y2}" x2="${W - 10}" y2="${y2}" stroke="${ENCRE2}" stroke-width="1.4"/>` + boite(xe2, y2, COUL.E, 'E') + boite(xr, y2, COUL.R, 'R');
      s += `<line x1="${xe0}" y1="${y1}" x2="${xe0}" y2="${y2 + 30}" stroke="${ENCRE3}" stroke-dasharray="4 4"/><line x1="${xe2}" y1="${y2}" x2="${xe2}" y2="${y2 + 30}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
      s += T(xe2 + 16, y2 + 20, 'E émet le 2^{e} bip', { t: 12, c: ENCRE2 });
      if (etape >= 2) {
        s += fl(xe0, y2 + 28, xe2, y2 + 28, COUL.E, { double: true, ep: 1.8, lt: 7 }) + T((xe0 + xe2) / 2, y2 + 46, 'v_E × T_E', { a: 'middle', t: 13, g: 700, c: COUL.E });
        s += fl(xe2 + 12, y2 - 38, xr - 12, y2 - 38, COUL.dist, { double: true, ep: 1.8, lt: 8 }) + T((xe2 + xr) / 2, y2 - 44, 'd − v_E × T_E', { a: 'middle', t: 14, g: 800, c: COUL.dist });
        s += T(xr + 10, y2 + 46, '2^{e} bip reçu en R à t_3 = T_E + (d − v_E × T_E) / v', { a: 'end', t: 12, g: 700, c: COUL.R });
        s += T(xr + 10, y2 + 64, 'moment d’émission + durée du trajet', { a: 'end', t: 11, c: ENCRE2 });
        s += `<rect x="${W / 2 - 150}" y="${y2 + 80}" width="300" height="30" rx="8" fill="#f3f0fa"/>` + T(W / 2, y2 + 100, 'période reçue : T_R = t_3 − t_1', { a: 'middle', t: 14, g: 800, c: ENCRE });
      }
    }
    return svg(W, H, s, etape ? `Schéma de la démonstration${NB}: à t${NB}=${NB}0, E émet le premier bip, à la distance d de R, reçu à t₁${NB}=${NB}d${NB}/${NB}v${NB}; à t₂${NB}=${NB}T_E, E a avancé de v_E × T_E et émet le second bip, qui parcourt d − v_E × T_E et arrive à t₃${NB}=${NB}T_E + (d − v_E × T_E)${NB}/${NB}v${NB}; période reçue T_R${NB}=${NB}t₃ − t₁.` : `À t${NB}=${NB}0, E émet le premier bip, à la distance d de R${NB}; il arrive en R à t₁${NB}=${NB}d${NB}/${NB}v.`, 'od-fig-large');
  }

  // la même figure sur téléphone : les instants l'un sous l'autre (t = 0, t₂, t₃)
  function figDemoEtroite(etape) {
    const W = 312, xe0 = 34, xe2 = 104, xr = 284, y1 = 96, y2 = 236, y3 = 392, H = etape >= 2 ? 474 : etape ? 268 : 126;
    const boite = (x, y, c, n) => `<rect x="${x - 9}" y="${y - 20}" width="18" height="20" rx="3" fill="#fff" stroke="${c}" stroke-width="2.2"/>` + txt(x, y - 26, n, { a: 'middle', t: 14, g: 800, c });
    const T = (x, y, t, o) => txt(x, y, ecr(t), o);
    const axe = y => `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="${ENCRE2}" stroke-width="1.4"/>`;
    const titre = (y, a) => T(8, y, a, { t: 13, g: 800, c: ENCRE });
    // t = 0 : premier bip
    let s = titre(18, 't = 0 : E émet le 1^{er} bip') + axe(y1) + boite(xe0, y1, COUL.E, 'E') + boite(xr, y1, COUL.R, 'R');
    s += fl(xe0 + 14, y1 - 12, xr - 14, y1 - 12, COUL.onde, { double: true, ep: 1.6, lt: 8 }) + T((xe0 + xr) / 2, y1 - 20, 'd', { a: 'middle', t: 14, g: 800, c: COUL.onde });
    s += T(W - 8, y1 + 20, '1^{er} bip reçu en R à t_1 = d / v', { a: 'end', t: 13, g: 700, c: COUL.R });
    if (etape >= 1) {
      // t = t₂ = T_E : second bip, une période plus tard
      s += titre(y2 - 74, 't = t_2 = T_E : E émet le 2^{e} bip') + axe(y2) + boite(xe2, y2, COUL.E, 'E') + boite(xr, y2, COUL.R, 'R');
      s += `<line x1="${xe0}" y1="${y2 - 26}" x2="${xe0}" y2="${y2 + 18}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
      if (etape >= 2) {
        s += `<line x1="${xe2}" y1="${y2}" x2="${xe2}" y2="${y2 + 18}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>`;
        s += fl(xe0, y2 + 14, xe2, y2 + 14, COUL.E, { double: true, ep: 1.8, lt: 7 }) + T(xe0, y2 + 33, 'v_E × T_E', { t: 13, g: 700, c: COUL.E });
        s += fl(xe2 + 14, y2 - 12, xr - 14, y2 - 12, COUL.dist, { double: true, ep: 1.8, lt: 8 }) + T((xe2 + xr) / 2, y2 - 20, 'd − v_E × T_E', { a: 'middle', t: 14, g: 800, c: COUL.dist });
        // t = t₃ : le second bip a parcouru d − v_E T_E
        s += titre(y3 - 84, 't = t_3 : R reçoit le 2^{e} bip') + axe(y3) + boite(xr, y3, COUL.R, 'R');
        s += `<line x1="${xe2}" y1="${y3 - 26}" x2="${xe2}" y2="${y3}" stroke="${ENCRE3}" stroke-dasharray="4 4"/>` + fl(xe2, y3 - 12, xr - 12, y3 - 12, COUL.onde, { ep: 1.8, lt: 8 }) + T((xe2 + xr) / 2 - 6, y3 - 20, 'trajet du 2^{e} bip', { a: 'middle', t: 13, c: COUL.onde });
        s += T(W - 8, y3 + 20, 't_3 = T_E + (d − v_E × T_E) / v', { a: 'end', t: 13, g: 700, c: COUL.R });
        s += T(W - 8, y3 + 37, 'moment d’émission + durée du trajet', { a: 'end', t: 13, c: ENCRE2 });
        s += `<rect x="26" y="${y3 + 46}" width="260" height="30" rx="8" fill="#f3f0fa"/>` + T(W / 2, y3 + 66, 'période reçue : T_R = t_3 − t_1', { a: 'middle', t: 14, g: 800, c: ENCRE });
      }
    }
    return svg(W, H, s, `Schéma de la démonstration${NB}: ${etape ? `à t${NB}=${NB}0, E émet le premier bip, reçu à t₁${NB}=${NB}d${NB}/${NB}v${NB}; à t₂${NB}=${NB}T_E, E a avancé de v_E × T_E et émet le second bip, reçu à t₃${NB}=${NB}T_E + (d − v_E × T_E)${NB}/${NB}v${NB}; période reçue T_R${NB}=${NB}t₃ − t₁.` : `E émet le premier bip à la distance d de R${NB}; il arrive en R à t₁${NB}=${NB}d${NB}/${NB}v.`}`, 'od-fig-large');
  }

  /* ---------- Vitesse radiale ---------- */
  function figRadiale() {
    const W = 380, H = 200, xe = 70, ye = 150, xr = 320, yr = 50;
    const ux = (xr - xe) / Math.hypot(xr - xe, yr - ye), uy = (yr - ye) / Math.hypot(xr - xe, yr - ye);
    const vx = 120, vy = 0, pr = vx * ux + vy * uy;
    let s = `<line x1="${xe}" y1="${ye}" x2="${xr}" y2="${yr}" stroke="${ENCRE3}" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${xe}" cy="${ye}" r="6" fill="${COUL.E}"/>` + txt(xe - 6, ye + 22, 'E', { a: 'middle', t: 14, g: 800, c: COUL.E });
    s += `<circle cx="${xr}" cy="${yr}" r="6" fill="${COUL.R}"/>` + txt(xr + 14, yr + 4, 'R', { t: 14, g: 800, c: COUL.R });
    s += fl(xe, ye, xe + vx, ye + vy, COUL.E, { ep: 2.4, lt: 10 }) + nomI(xe + vx + 14, ye + 18, 'v', 'E', { c: COUL.E });
    s += `<line x1="${xe + vx}" y1="${ye}" x2="${f1(xe + pr * ux)}" y2="${f1(ye + pr * uy)}" stroke="${ENCRE3}" stroke-dasharray="3 3"/>`;
    s += fl(xe, ye, xe + pr * ux, ye + pr * uy, COUL.dist, { ep: 2.4, lt: 10 }) + txt(xe + pr * ux / 2 - 16, ye + pr * uy / 2 - 10, 'vitesse radiale', { a: 'end', t: 12, g: 700, c: COUL.dist });
    return svg(W, H, s, `Seule compte la composante de la vitesse de E dirigée vers R${NB}: la vitesse radiale.`, 'od-fig-moyenne');
  }

  /* ---------- Spectres (référence et astre) : raies de l'hydrogène dans le visible ---------- */
  // couleur d'une longueur d'onde (même approximation que spectres-etoiles/modules/sp.js)
  function rgb(l) {
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    let f = 1;
    if (l < 420) f = .45 + .55 * (l - 380) / 40; else if (l > 700) f = Math.max(.4, .4 + .6 * (780 - l) / 80);
    return 'rgb(' + [r, g, b].map(c => Math.round(255 * Math.pow(Math.max(0, c * f), .8))).join(',') + ')';
  }
  const RAIES_H = [410.2, 434.0, 486.1, 656.3];
  let nGrad = 0;
  function bandeSpectre(x, y, w, h, raies, L0, L1) {
    const id = 'od-spec-' + (++nGrad);
    let g = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">`;
    for (let l = L0; l <= L1; l += 10) g += `<stop offset="${f1((l - L0) / (L1 - L0) * 100)}%" stop-color="${rgb(l)}"/>`;
    g += `</linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})" stroke="${ENCRE2}" stroke-width="1"/>`;
    raies.forEach(l => { if (l > L0 && l < L1) g += `<rect x="${f1(x + (l - L0) / (L1 - L0) * w - 1.5)}" y="${y}" width="3" height="${h}" fill="#000"/>`; });
    return g;
  }
  function figSpectre(o) {
    o = Object.assign({ k: 1.05, ref: true }, o);
    const e = petit(), W = e ? 306 : 460, L0 = 400, L1 = 700, x = e ? 14 : 30, w = e ? 278 : 400, h = 30, tt = e ? 13 : 11;
    let s = '';
    let y = 18;
    if (o.ref) { s += txt(x, y - 4, 'Hydrogène au laboratoire', { t: tt, c: ENCRE }) + bandeSpectre(x, y, w, h, RAIES_H, L0, L1); y += h + 26; }
    s += txt(x, y - 4, 'Spectre de l’astre', { t: tt, c: ENCRE }) + bandeSpectre(x, y, w, h, RAIES_H.map(l => l * o.k), L0, L1);
    y += h;
    for (let l = L0; l <= L1; l += 50) s += `<line x1="${f1(x + (l - L0) / (L1 - L0) * w)}" y1="${y}" x2="${f1(x + (l - L0) / (L1 - L0) * w)}" y2="${y + 5}" stroke="${ENCRE2}"/>` + txt(x + (l - L0) / (L1 - L0) * w, y + 17, l === L1 ? '700 nm' : e && l === 650 ? '' : String(l), { a: l === L1 ? 'end' : 'middle', t: e ? 12.5 : 10 });
    return svg(W, y + 24, s, `Raies d’absorption de l’hydrogène${NB}: spectre de référence et spectre de l’astre, décalé vers ${o.k > 1 ? 'le rouge' : 'le bleu'}.`, 'od-fig-large');
  }

  /* ---------- Exercice 3 : sismogramme ---------- */
  function figSismo() {
    const W = 470, H = 150, X = t => 30 + t * 12.5, y0 = 80;
    let s = fl(20, 120, 460, 120, ENCRE2, { ep: 1.2, lt: 7 }) + txt(455, 112, 't (s)', { a: 'end', t: 11 });
    for (let t = 0; t <= 30; t += 5) s += `<line x1="${X(t)}" y1="117" x2="${X(t)}" y2="123" stroke="${ENCRE2}"/>` + txt(X(t), 137, String(t), { a: 'middle', t: 11 });
    // tracé : calme, puis ondes P (à 15 s), puis ondes S (à 20 s), qui s'amortissent
    let r = 12345;
    const al = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - .5; };
    const p = [[X(0), y0]];
    for (let t = 0; t <= 34; t += .08) {
      let a = 0;
      if (t >= 15) a += 9 * Math.exp(-(t - 15) / 6);
      if (t >= 20) a += 18 * Math.exp(-(t - 20) / 4);
      p.push([X(t), y0 + (t < 15 ? al() * 1 : al() * 2 * a)]);
    }
    s += path(p, { c: COUL.son, ep: 1 });
    s += `<line x1="${X(15)}" y1="34" x2="${X(15)}" y2="58" stroke="${ENCRE2}"/>` + txt(X(15), 28, 'ondes P', { a: 'middle', t: 12, c: ENCRE });
    s += `<line x1="${X(20)}" y1="34" x2="${X(20)}" y2="50" stroke="${ENCRE2}"/>` + txt(X(20) + 12, 28, 'ondes S', { a: 'middle', t: 12, c: ENCRE });
    s += txt(X(5), 104, '?', { a: 'middle', t: 34, g: 800, c: ENCRE });
    return svg(W, H, s, `Sismogramme${NB}: les ondes P arrivent à 15 s, les ondes S à 20 s${NB}; l’instant du séisme n’est pas connu.`, 'od-fig-large');
  }

  /* ---------- Exercice 6 : atténuation des bouchons ---------- */
  function figEx6() {
    const W = 470, H = 220, X0 = 50, Y0 = 180, fr = ['125', '250', '500', '1 000', '2 000', '4 000', '8 000'];
    const X = i => X0 + 20 + i * 52, Y = a => Y0 - a * 3.6;
    let s = fl(X0, Y0, X0, 20, ENCRE2, { ep: 1.2, lt: 7 }) + fl(X0, Y0, 440, Y0, ENCRE2, { ep: 1.2, lt: 7 });
    s += txt(X0 + 6, 18, 'Atténuation (dB)', { t: 11 }) + txt(440, Y0 + 32, 'Fréquence (Hz)', { a: 'end', t: 11 });
    [10, 20, 30, 40].forEach(a => { s += `<line x1="${X0 - 4}" y1="${Y(a)}" x2="${X0}" y2="${Y(a)}" stroke="${ENCRE2}"/>` + txt(X0 - 7, Y(a) + 4, String(a), { a: 'end', t: 10 }); });
    fr.forEach((f, i) => { s += txt(X(i), Y0 + 15, f, { a: 'middle', t: 10 }); });
    const mousse = [25, 30, 31, 31, 34, 41, 42], moule = [21, 22, 20, 21, 23, 24, 24];
    const lisse = v => path(v.map((a, i) => [X(i), Y(a)]), {});
    s += lisse(mousse).replace(`stroke="${ENCRE}"`, `stroke="${COUL.onde}"`) + lisse(moule).replace(`stroke="${ENCRE}"`, `stroke="${COUL.E}"`);
    s += `<line x1="330" y1="60" x2="350" y2="60" stroke="${COUL.onde}" stroke-width="2.4"/>` + txt(356, 64, 'bouchon en mousse', { t: 11, c: ENCRE });
    s += `<line x1="330" y1="80" x2="350" y2="80" stroke="${COUL.E}" stroke-width="2.4"/>` + txt(356, 84, 'bouchon moulé', { t: 11, c: ENCRE });
    return svg(W, H, s, `Courbes d’atténuation${NB}: le bouchon en mousse atténue de 25 dB dans les graves à plus de 40 dB dans les aigus${NB}; le bouchon moulé atténue d’environ 20 à 24 dB à toutes les fréquences.`, 'od-fig-large');
  }

  /* ---------- Exercice 8 : diagramme d'émission du haut-parleur (doc. A) ---------- */
  // diminution du niveau (dB) selon l'angle θ (degrés) : 15° → −2 dB, 30° → −6 dB, 45° → −12 dB, 60° → −20 dB
  const lobe = th => { const a = Math.abs(th); return -(a * a / 225 + a / 15); };
  function figEx8a() {
    const W = 420, H = 300, cx = 170, cy = 150, R = 130, Rd = dB => R * (dB + 20) / 20;
    let s = '';
    for (let dB = 0; dB >= -18; dB -= 2) s += `<circle cx="${cx}" cy="${cy}" r="${f1(Rd(dB))}" fill="none" stroke="${dB % 4 ? '#e3dff0' : '#c8c1e0'}" stroke-width="1"/>`;
    for (let a = -90; a <= 90; a += 15) { const t = a * Math.PI / 180; s += `<line x1="${cx}" y1="${cy}" x2="${f1(cx + R * Math.cos(t))}" y2="${f1(cy - R * Math.sin(t))}" stroke="#e3dff0"/>`; }
    s += `<line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="${ENCRE3}"/>`;
    [0, -4, -8, -12].forEach(dB => { s += txt(cx - 6, cy - Rd(dB) + 12, (dB ? '−' + Math.abs(dB) : '0') + ' dB', { a: 'end', t: 10, c: ENCRE }); });
    [[90, 0, -8], [60, 4, -4], [30, 8, 0], [0, 10, 4], [-30, 8, 10], [-60, 4, 14], [-90, 0, 18]].forEach(([a, dx, dy]) => {
      const t = a * Math.PI / 180; s += txt(cx + (R + 14) * Math.cos(t) + dx, cy - (R + 14) * Math.sin(t) + dy, (a < 0 ? '−' + (-a) : a) + '°', { a: 'middle', t: 11, g: 700, c: ENCRE });
    });
    const p = [];
    for (let a = -60; a <= 60; a += 1) { const t = a * Math.PI / 180, r = Rd(lobe(a)); p.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]); }
    s += path(p.concat([p[0]]), { c: COUL.onde, ep: 2.6 });
    s += fl(cx + R + 30, cy, cx + R + 70, cy, ENCRE2, { ep: 1.2, lt: 6 }) + txt(cx + R + 30, cy + 20, 'axe principal', { t: 11, c: ENCRE2 });
    s += txt(300, 40, 'Variation du niveau', { t: 11, c: COUL.onde, g: 700 }) + txt(300, 54, 'd’intensité sonore', { t: 11, c: COUL.onde, g: 700 }) + txt(300, 68, 'selon l’orientation,', { t: 11, c: COUL.onde, g: 700 }) + txt(300, 82, 'à distance constante', { t: 11, c: COUL.onde, g: 700 });
    return svg(W, H, s, `Diagramme d’émission du haut-parleur${NB}: 0 dB sur l’axe principal, −2 dB à 15°, −6 dB à 30°.`, 'od-fig-moyenne');
  }
  /* ---------- Exercice 8 : salle de concert (doc. B), à l'échelle ---------- */
  function figEx8b() {
    const W = 440, H = 270, hx = 220, hy = 46, k = 155 / 12.3 * 1.9 / 1.9;   // px par mètre : 12,3 m ↔ 155 px
    const m = 155 / 12.3;
    let s = `<rect x="130" y="10" width="180" height="30" fill="#e7d9c2" stroke="${ENCRE2}"/>` + txt(220, 30, 'Haut-parleur', { a: 'middle', t: 12, g: 700, c: ENCRE }) + `<rect x="210" y="40" width="20" height="7" fill="${ENCRE}"/>`;
    s += txt(20, 30, 'Scène', { t: 12, c: ENCRE });
    [-60, -45, -30, -15, 0, 15, 30, 45, 60].forEach(a => {
      const t = (90 + a) * Math.PI / 180;
      s += `<line x1="${hx}" y1="${hy}" x2="${f1(hx + 220 * Math.cos(t))}" y2="${f1(hy + 220 * Math.sin(t))}" stroke="${ENCRE3}" stroke-width="1"/>`;
      if (a >= 0) s += txt(hx + 175 * Math.cos(t) + (a ? 12 : 8), hy + 175 * Math.sin(t) + (a ? 4 : 10), a + '°', { a: 'middle', t: 11, g: 700, c: ENCRE });
    });
    // l'auditeur : à 30° de l'axe principal (côté gauche), à 12,3 m du haut-parleur
    const t = (90 + 30) * Math.PI / 180, xa = hx + 12.3 * m * Math.cos(t), ya = hy + 12.3 * m * Math.sin(t);
    s += `<circle cx="${f1(xa)}" cy="${f1(ya)}" r="6" fill="${COUL.R}"/>` + fl(30, ya + 34, xa - 8, ya + 4, ENCRE2, { ep: 1.2, lt: 7 }) + txt(20, ya + 50, 'Position de l’auditeur', { t: 11, c: ENCRE });
    // échelle : 10 m
    s += `<line x1="${f1(410 - 10 * m)}" y1="240" x2="410" y2="240" stroke="${ENCRE}" stroke-width="2"/><line x1="${f1(410 - 10 * m)}" y1="234" x2="${f1(410 - 10 * m)}" y2="246" stroke="${ENCRE}"/><line x1="410" y1="234" x2="410" y2="246" stroke="${ENCRE}"/>` + txt(410 - 5 * m, 230, '10 m', { a: 'middle', t: 11, c: ENCRE }) + txt(410 - 5 * m, 260, 'Échelle', { a: 'middle', t: 11, c: ENCRE });
    return svg(W, H, s, `Salle de concert${NB}: l’auditeur est sur la direction à 30° de l’axe principal du haut-parleur.`, 'od-fig-moyenne');
  }

  /* ---------- Exercice 15 : spectre de l'étoile HD45282 ---------- */
  function figEx15() {
    const W = 470, H = 230, X = l => 60 + (l - 4340) * 38, Y = I => 190 - (I - 2000) * 160 / 20000;
    let s = fl(60, 196, 60, 14, ENCRE2, { ep: 1.2, lt: 7 }) + fl(56, 190, 450, 190, ENCRE2, { ep: 1.2, lt: 7 });
    s += txt(66, 16, 'Intensité lumineuse', { t: 11, c: ENCRE }) + txt(446, 178, 'Longueur d’onde (Å)', { a: 'end', t: 11, c: ENCRE });
    [5000, 10000, 15000, 20000].forEach(I => { s += `<line x1="56" y1="${f1(Y(I))}" x2="60" y2="${f1(Y(I))}" stroke="${ENCRE2}"/>` + txt(52, Y(I) + 4, I.toLocaleString('fr-FR').replace(/\s/g, NB), { a: 'end', t: 10 }); });
    s += txt(52, 194, '2' + NB + '000', { a: 'end', t: 10 });
    for (let l = 4340; l <= 4350; l += 2) s += `<line x1="${X(l)}" y1="190" x2="${X(l)}" y2="194" stroke="${ENCRE2}"/>` + txt(X(l), 206, l.toLocaleString('fr-FR').replace(/\s/g, NB), { a: 'middle', t: 10 });
    // spectre : fond vers 19 000, raies fines, et la raie H_γ large et profonde à 4 344,5 Å
    let r = 777;
    const al = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const fines = [4340.6, 4341.2, 4342.0, 4342.4, 4343.0, 4343.4, 4345.6, 4346.1, 4346.6, 4347.2, 4347.9, 4348.5, 4349.2];
    const p = [];
    for (let l = 4340; l <= 4350; l += .02) {
      let I = 19000 + 900 * Math.sin(l * 7) + 500 * (al() - .5);
      fines.forEach((c, i) => { const u = (l - c) / .06; I -= (5000 + (i * 1900) % 6000) * Math.exp(-u * u); });
      const u = (l - 4344.5) / .22; I -= 15500 * Math.exp(-u * u * u * u / 2);
      p.push([X(l), Y(Math.max(2400, I))]);
    }
    s += path(p, { c: COUL.onde, ep: 1.3 });
    s += fl(X(4345.9), Y(4500), X(4344.65), Y(4500), COUL.E, { ep: 1.6, lt: 7 }) + txt(X(4346), Y(4500) + 4, 'H<tspan dy="3" font-size="9">γ</tspan>', { t: 13, g: 800, c: COUL.E });
    return svg(W, H, s, `Spectre de l’étoile HD45282 entre 4${NB}340 Å et 4${NB}350 Å${NB}: la raie H_γ de l’hydrogène est à 4${NB}344,5 Å.`, 'od-fig-large');
  }

  Object.assign(OD, { ecr, figRetard, figOscillo, figLambda, figSphere, figAbsorption, figFronts, figDemo, figRadiale, figSpectre, figSismo, figEx6, figEx8a, figEx8b, figEx15, rgb, RAIES_H, bandeSpectre, lobe });
})();
