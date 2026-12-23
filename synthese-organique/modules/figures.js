/* ============================================================
   Figures du module 2 (techniques de traitement et d'identification), en SVG,
   dans le style des montages de l'outil SYNTHESE (classes synth- de assets/synthese.css) :
   SOR.figDistillation()      distillation fractionnée (colonne de Vigreux, thermomètre, réfrigérant droit, distillat)
   SOR.figEvaporateur()       évaporateur rotatif (ballon tournant, bain, réfrigérant, pression réduite)
   SOR.figBuchner()           filtration sous pression réduite (büchner, fiole à vide, trompe à eau)
   SOR.figRecristallisation() les trois temps d'une recristallisation
   SOR.figColonne()           chromatographie sur colonne (silice, éluant, fractions)
   SOR.figKofler()            banc Kofler (gradient de température, curseur)
   ============================================================ */
(function () {
  'use strict';
  const SOR = window.SOR;
  const r1 = v => Math.round(v * 10) / 10;
  const T = (x, y, t, cls, a) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'synth-leg'}" text-anchor="${a || 'start'}">${t}</text>`;
  // légende : trait fin de l'objet (x1, y1) au texte (x2, y2)
  const L = (x1, y1, x2, y2, t, a) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="synth-fil"/>` + T(x2 + (a === 'end' ? -4 : 4), y2 + 4, t, 'synth-leg', a);
  const svg = (vb, aria, corps) => `<svg viewBox="${vb}" class="synth-figure sor-fig-tech" role="img" aria-label="${aria}">${corps}</svg>`;
  /* Petit écran (téléphone) : numéros sur le dessin et légendes dessous, en taille normale (comme dans assets/synthese.js).
     etroite(vb, aria, corps, l) : l = [[x1, y1, x2, y2, texte]…], trait de l'objet au numéro */
  const petit = () => window.innerWidth < 520;
  function etroite(vb, aria, corps, l) {
    const k = +vb.split(' ')[2] / 310;
    const num = l.map(([x1, y1, x2, y2], i) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="synth-fil"/><circle cx="${x2}" cy="${y2}" r="${r1(11 * k)}" class="synth-num"/>` +
      `<text x="${x2}" y="${r1(y2 + 4.5 * k)}" text-anchor="middle" class="synth-num-t" style="font-size:${r1(13 * k)}px">${i + 1}</text>`).join('');
    return `<div class="synth-etroit">${svg(vb, aria, corps + num)}<ol class="synth-legende">${l.map((x, i) => `<li><b>${i + 1}</b><span>${x[4]}</span></li>`).join('')}</ol></div>`;
  }
  // ballon rond (centre, rayon, niveau du liquide de 0 à 1)
  let nClip = 0;
  function ballon(cx, cy, r, niv) {
    const id = 'sorb' + (++nClip), y = cy + r - 2 * r * niv;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" class="synth-verre"/><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r - 1}"/></clipPath>` +
      `<rect x="${cx - r}" y="${y}" width="${2 * r}" height="${2 * r}" class="synth-liquide" clip-path="url(#${id})"/><circle cx="${cx}" cy="${cy}" r="${r}" class="synth-trait"/>`;
  }
  const chauffe = (cx, y, w) => `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="34" rx="6" class="synth-boitier"/><path d="M${cx - w / 2 + 8},${y + 4} Q${cx},${y + 22} ${cx + w / 2 - 8},${y + 4}" class="synth-chaleur"/>`;
  // erlenmeyer (base au sol y, centre cx)
  const erlen = (cx, y, niv, h) => {
    h = h || 60;
    const b = 26, c = 7;
    const yl = y - niv * h * .6;
    const xl = b - (b - c) * (y - yl) / (h - 14);
    return `<path d="M${cx - b},${y} L${cx - c},${y - h + 14} L${cx - c},${y - h} L${cx + c},${y - h} L${cx + c},${y - h + 14} L${cx + b},${y} Z" class="synth-verre"/>` +
      (niv ? `<path d="M${cx - b + 1},${y - 1} L${r1(cx - xl)},${r1(yl)} L${r1(cx + xl)},${r1(yl)} L${cx + b - 1},${y - 1} Z" class="synth-liquide"/>` : '') +
      `<path d="M${cx - c},${y - h} L${cx - c},${y - h + 14} L${cx - b},${y} L${cx + b},${y} L${cx + c},${y - h + 14} L${cx + c},${y - h}" class="synth-trait"/>`;
  };

  function figDistillation() {
    const dessin = `
      ${chauffe(90, 240, 100)}${ballon(90, 212, 32, .45)}
      <rect x="83" y="70" width="14" height="112" class="synth-verre"/><path d="M83,182 L83,70 M97,182 L97,70" class="synth-trait"/>
      ${[90, 110, 130, 150, 170].map(y => `<path d="M83,${y} l5,6 M97,${y + 8} l-5,6" class="synth-trait"/>`).join('')}
      <rect x="86" y="22" width="8" height="60" rx="4" class="synth-verre"/><path d="M86,82 L86,26 Q90,18 94,26 L94,82" class="synth-trait"/><circle cx="90" cy="80" r="4" class="synth-goutte"/>
      <path d="M97,78 L300,150 L300,162 L97,90 Z" class="synth-verre"/><path d="M97,78 L300,150 M97,90 L300,162" class="synth-trait"/>
      <path d="M140,80 L280,130 L274,150 L134,100 Z" class="synth-eau"/><path d="M140,80 L280,130 L274,150 L134,100 Z" class="synth-trait"/>
      <path d="M268,126 l0,-18 M146,104 l0,18" class="synth-tuyau"/>
      <path d="M300,150 L318,180" class="synth-trait"/>${erlen(330, 268, .4, 80)}`;
    if (petit()) return etroite('30 12 336 264', 'Montage de distillation fractionnée', dessin, [[97, 140, 126, 164, 'colonne de Vigreux'], [94, 40, 126, 34, 'thermomètre'], [220, 114, 236, 78, 'réfrigérant droit'], [322, 240, 288, 226, 'distillat'], [68, 200, 46, 178, 'mélange'], [146, 122, 164, 160, 'sortie d\'eau'], [268, 108, 288, 84, 'entrée d\'eau']]);
    return svg('0 0 460 300', 'Montage de distillation fractionnée', dessin + `
      ${L(97, 140, 130, 160, 'colonne de Vigreux')}${L(94, 40, 130, 34, 'thermomètre')}${L(220, 114, 250, 70, 'réfrigérant droit')}
      ${L(352, 252, 380, 230, 'distillat')}${L(70, 222, 20, 286, 'mélange', 'start')}${L(146, 122, 160, 196, 'sortie d\'eau')}${L(268, 108, 300, 100, 'entrée d\'eau')}`);
  }
  function figEvaporateur() {
    const dessin = `
      <rect x="40" y="200" width="120" height="50" rx="8" class="synth-boitier"/><rect x="44" y="204" width="112" height="30" rx="4" class="synth-eau"/>
      ${ballon(100, 196, 30, .4)}
      <path d="M118,172 L200,110 L208,120 L126,182 Z" class="synth-verre"/><path d="M118,172 L200,110 M126,182 L208,120" class="synth-trait"/>
      <rect x="196" y="92" width="44" height="40" rx="6" class="synth-metal"/>
      <path d="M232,96 L232,30 M250,96 L250,30" class="synth-trait"/><rect x="232" y="30" width="18" height="66" class="synth-eau"/><path d="M232,96 L232,30 L250,30 L250,96" class="synth-trait"/>
      <path d="M241,132 L241,170" class="synth-trait"/>${ballon(241, 196, 24, .3)}
      <path d="M250,40 L330,40" class="synth-tuyau"/>
      <path d="M172,140 a16,16 0 1,1 10,-26" class="synth-trait" fill="none"/><path d="M182,114 l-1,-9 l7,5 z" class="synth-cle"/>`;
    if (petit()) return etroite('32 18 316 236', 'Évaporateur rotatif', dessin, [[76, 180, 54, 158, 'ballon tournant'], [150, 232, 186, 240, 'bain d\'eau chaude'], [250, 70, 284, 82, 'réfrigérant'], [262, 206, 298, 214, 'solvant récupéré'], [320, 40, 332, 40, 'vers la pompe : pression réduite']]);
    return svg('0 0 460 290', 'Évaporateur rotatif', dessin + `
      ${L(70, 196, 20, 150, 'ballon tournant', 'start')}${L(150, 232, 180, 262, 'bain d\'eau chaude')}${L(250, 60, 290, 70, 'réfrigérant')}
      ${L(262, 206, 300, 220, 'solvant récupéré')}${T(334, 44, 'vers la pompe :')}${T(334, 58, 'pression réduite', 'synth-txt-p')}`);
  }
  function figBuchner() {
    const dessin = `
      <path d="M120,90 L240,90 L234,128 L126,128 Z" class="synth-verre"/><rect x="128" y="116" width="104" height="10" class="synth-grain"/>
      <path d="M120,90 L240,90 L234,128 L126,128 Z M126,128 L180,128" class="synth-trait"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(k => `<circle cx="${136 + k * 15}" cy="112" r="4" class="synth-rodage"/>`).join('')}
      <rect x="172" y="128" width="16" height="36" class="synth-verre"/><path d="M172,128 L172,164 M188,128 L188,164" class="synth-trait"/><rect x="166" y="148" width="28" height="14" rx="3" class="synth-bouchon"/>
      <path d="M140,262 L156,170 L204,170 L220,262 Z" class="synth-verre"/><path d="M146,262 L152,230 L208,230 L214,262 Z" class="synth-liquide"/>
      <path d="M140,262 L156,170 L204,170 L220,262 Z" class="synth-trait"/><path d="M200,186 L260,186" class="synth-tuyau"/>`;
    if (petit()) return etroite('95 66 210 204', 'Filtration sous pression réduite sur büchner', dessin, [[240, 98, 268, 82, 'entonnoir büchner'], [226, 112, 268, 112, 'cristaux sur papier filtre'], [212, 250, 246, 250, 'filtrat'], [208, 204, 246, 218, 'fiole à vide'], [256, 186, 268, 182, 'vers la trompe à eau']]);
    return svg('0 0 420 280', 'Filtration sous pression réduite sur büchner', dessin + `
      ${L(240, 98, 280, 80, 'entonnoir büchner')}${L(232, 112, 280, 112, 'cristaux sur papier filtre')}${L(214, 250, 260, 250, 'filtrat')}
      ${L(205, 200, 260, 212, 'fiole à vide')}${T(264, 190, 'vers la trompe à eau')}`);
  }
  function figRecristallisation() {
    const pas = [['1. À chaud', 'tout est dissous', 0], ['2. On refroidit', 'le produit cristallise', 1], ['3. On filtre', 'impuretés dans le filtrat', 2]];
    const et = petit(), larg = et ? 104 : 160;   // téléphone : colonnes rapprochées, textes sous la figure
    const dessin = pas.map(([t, s, k]) => {
      const cx = (et ? 52 : 80) + k * larg;
      const cristaux = k === 1 ? [0, 1, 2, 3, 4].map(i => `<rect x="${cx - 16 + i * 7}" y="${152 - (i % 2) * 5}" width="6" height="6" transform="rotate(30 ${cx - 13 + i * 7} ${155 - (i % 2) * 5})" class="synth-rodage"/>`).join('') : '';
      const imp = k !== 2 ? [0, 1, 2].map(i => `<circle cx="${cx - 10 + i * 10}" cy="${138 + (i % 2) * 6}" r="2.2" class="synth-goutte"/>`).join('') : [0, 1, 2].map(i => `<circle cx="${cx - 10 + i * 10}" cy="${150 + (i % 2) * 5}" r="2.2" class="synth-goutte"/>`).join('');
      return `${erlen(cx, 165, k === 2 ? .35 : .6, 70)}${cristaux}${imp}${k === 0 ? `<path d="M${cx - 22},178 q6,-8 12,0 q6,8 12,0 q6,-8 12,0 q6,8 12,0" class="synth-chaleur"/>` : ''}
        ${et ? '' : T(cx, 30, t, 'synth-leg', 'middle') + T(cx, 46, s, 'synth-txt-p', 'middle')}`;
    }).join('');
    if (et) return etroite('0 60 312 132', 'Les trois temps d\'une recristallisation', dessin, pas.map(([t, s, k]) => [52 + k * larg, 76, 52 + k * larg, 76, `<b class="synth-gras">${t.slice(3)}</b> : ${s}${k === 2 ? ' (points verts)' : ''}`]));
    return svg('0 0 480 200', 'Les trois temps d\'une recristallisation', dessin + T(400, 196, '• impuretés', 'synth-txt-p', 'middle'));
  }
  function figColonne() {
    const dessin = `
      <rect x="150" y="20" width="40" height="250" rx="4" class="synth-verre"/>
      <rect x="151" y="40" width="38" height="40" class="synth-eau"/><rect x="151" y="80" width="38" height="170" class="synth-grain"/>
      <rect x="151" y="112" width="38" height="16" class="synth-organique" opacity=".9"/><rect x="151" y="168" width="38" height="16" class="synth-goutte" opacity=".55"/>
      <path d="M150,20 L150,270 L165,290 L175,290 L190,270 L190,20" class="synth-trait"/>
      <rect x="160" y="290" width="20" height="8" rx="2" class="synth-robinet"/><circle cx="170" cy="312" r="3" class="synth-goutte"/>
      ${[0, 1, 2].map(k => `<rect x="${222 + k * 34}" y="270" width="18" height="48" rx="6" class="synth-verre"/><rect x="${223 + k * 34}" y="${296 - k * 6}" width="16" height="${20 + k * 6}" class="${k === 2 ? 'synth-eau' : 'synth-liquide'}"/><rect x="${222 + k * 34}" y="270" width="18" height="48" rx="6" class="synth-trait"/>`).join('')}`;
    if (petit()) return etroite('85 12 260 312', 'Chromatographie sur colonne', dessin, [[150, 56, 118, 44, 'éluant'], [150, 96, 118, 82, 'silice'], [150, 120, 118, 122, 'espèce 1 (descend vite)'], [150, 176, 118, 176, 'espèce 2'], [160, 294, 124, 290, 'robinet'], [265, 270, 265, 244, 'fractions recueillies']]);
    return svg('-50 0 450 330', 'Chromatographie sur colonne', dessin + `
      ${L(150, 56, 100, 46, 'éluant', 'end')}${L(150, 100, 100, 100, 'silice', 'end')}${L(150, 120, 100, 150, 'espèce 1 (descend vite)', 'end')}
      ${L(150, 176, 100, 196, 'espèce 2', 'end')}${L(160, 294, 100, 286, 'robinet', 'end')}${T(270, 262, 'fractions recueillies', 'synth-leg', 'middle')}`);
  }
  function figKofler() {
    if (petit()) {   // téléphone : banc sur 312 unités, graduations de 12 px
      const x = k => 18 + k * 38, gr = [50, 80, 110, 140, 170, 200, 230, 260].map((v, k) => `<line x1="${x(k)}" y1="76" x2="${x(k)}" y2="84" class="synth-grad"/><text x="${x(k)}" y="100" text-anchor="middle" class="synth-num-t" style="font-size:12px">${v}</text>`).join('');
      const xc = x(4) + 2;
      return etroite('0 0 312 160', 'Banc Kofler', `
        <defs><linearGradient id="sor-kof" x1="0" x2="1"><stop offset="0" stop-color="var(--paper-2)"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".45"/></linearGradient></defs>
        <rect x="6" y="40" width="300" height="36" rx="4" fill="url(#sor-kof)"/><rect x="6" y="40" width="300" height="36" rx="4" class="synth-trait"/>${gr}
        <rect x="62" y="50" width="${xc - 5 - 62}" height="10" rx="5" class="synth-rodage"/><path d="M${xc - 5},50 l14,0 l0,10 l-14,0" class="synth-liquide"/>
        <path d="M${xc},26 L${xc},84" class="synth-trait"/><path d="M${xc - 7},20 l14,0 l-7,8 z" class="synth-cle"/>
        <text x="306" y="118" text-anchor="end" class="synth-num-t" style="font-size:12px">°C</text>`,
        [[90, 56, 80, 134, 'solide (poudre)'], [xc + 6, 56, 206, 134, 'liquide : la substance a fondu'], [xc, 20, xc + 34, 16, 'curseur, à la limite poudre / liquide : on y lit T<sub>fus</sub>, à comparer à la valeur des tables']]);
    }
    const g = [50, 80, 110, 140, 170, 200, 230, 260].map((t, k) => `<line x1="${40 + k * 48}" y1="96" x2="${40 + k * 48}" y2="104" class="synth-grad"/>${T(40 + k * 48, 118, t, 'synth-txt-p', 'middle')}`).join('');
    return svg('0 0 440 200', 'Banc Kofler', `
      <defs><linearGradient id="sor-kof" x1="0" x2="1"><stop offset="0" stop-color="var(--paper-2)"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".45"/></linearGradient></defs>
      <rect x="30" y="60" width="356" height="36" rx="4" fill="url(#sor-kof)"/><rect x="30" y="60" width="356" height="36" rx="4" class="synth-trait"/>${g}${T(408, 118, '°C', 'synth-txt-p', 'middle')}
      <rect x="100" y="70" width="128" height="10" rx="5" class="synth-rodage"/><path d="M228,70 l14,0 l0,10 l-14,0" class="synth-liquide"/>
      <path d="M233,40 L233,104" class="synth-trait"/><path d="M226,34 l14,0 l-7,8 z" class="synth-cle"/>
      ${T(233, 26, 'curseur : limite poudre / liquide', 'synth-leg', 'middle')}${L(130, 80, 120, 150, 'solide (poudre)')}${L(238, 80, 260, 150, 'liquide : la substance a fondu')}
      ${T(220, 186, 'T<tspan baseline-shift="sub" font-size="8">fus</tspan> lue au curseur ; comparée à la valeur des tables', 'synth-txt-p', 'middle')}`);
  }

  Object.assign(SOR, { figDistillation, figEvaporateur, figBuchner, figRecristallisation, figColonne, figKofler });
})();
