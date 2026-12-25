/* ============================================================
   Montages du simulateur de Monte-Carlo : l'élève modifie le protocole sur le schéma pour réduire
   l'incertitude de la grandeur la moins précise (défis 5 à 8, montecarlo.js).
   INC.MONTAGES = [{
     id, titre, G, unite, formule, calc(v)     grandeur calculée (comme INC.COMPOSEES)
     but, consigne                             écart-type à ne pas dépasser, texte du défi
     faible                                    id de la grandeur la moins précise au départ
     reg: [{ id, type: 'curseur', nom, min, max, pas, val, aff(v) } | { id, type: 'choix', nom, val, options: [{ v, nom }] }]
     gr: [{ id, nom, e, v(r), u(r), aff(v, u) }]   grandeurs mesurées, selon les réglages r
     bloque(r)                                 message si l'expérience est impossible
     schema(W, H, r)                           contenu SVG du montage
     glisser(x, W) → { id, val }               réglage au doigt sur le schéma (option)
     aide(r), succes }]                        message tant que le but n'est pas atteint, puis à la réussite
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fmt, fr, COUL, ENCRE, ENCRE2, f1, txt, svgTxt, fl, MOLL, MS } = INC;
  const GRIS = '#f3f1ec';
  const boite = (x, y, l, h, o) => { o = o || {}; return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(l)}" height="${f1(h)}" rx="${o.r == null ? 4 : o.r}" fill="${o.f || '#ffffff'}" stroke="${o.c || ENCRE}" stroke-width="${o.e || 1.4}"/>`; };
  const trait = (x1, y1, x2, y2, c, e, t) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c || ENCRE}" stroke-width="${e || 1.4}"${t ? ' stroke-dasharray="4 3"' : ''}/>`;
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));
  const arrondi = (x, pas) => +(Math.round(x / pas) * pas).toFixed(4);
  // repère « à faire glisser » : poignée ronde avec deux flèches
  const poignee = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#ffffff" stroke="${COUL.x}" stroke-width="2"/>` + fl(x - 7.5, y, x + 7.5, y, COUL.x, { double: true, ep: 1.6, lt: 5 });

  /* ---------- Célérité du son : écarter les micros ---------- */
  const XSON = W => { const a = 62, b = W - 26; return { X: d => a + d / 3 * (b - a), D: x => (x - a) / (b - a) * 3 }; };
  const son = {
    id: 'son', titre: 'Célérité du son', G: 'v', unite: MS, formule: `v = ${fr('d', 'Δt')}`, calc: v => v.d / v.dt,
    but: 2, consigne: `Modifie le montage pour que u(v) passe sous 2 ${MS}.`, faible: 'dt',
    reg: [
      { id: 'd', type: 'curseur', nom: 'Distance entre les micros', min: 1.2, max: 3, pas: .05, val: 1.2, aff: v => `${fmt(v, 2)} m` },
      { id: 'ud', type: 'choix', nom: 'Mesure de d', val: .002, options: [{ v: .002, nom: 'mètre ruban' }, { v: .001, nom: 'télémètre laser' }] }],
    gr: [
      { id: 'd', nom: 'd', e: 1, v: r => r.d, u: r => r.ud, aff: (v, u) => [`${fmt(v, 2)} m`, `${fmt(u)} m`] },
      { id: 'dt', nom: 'Δt', e: -1, v: r => r.d / 343, u: () => 4e-5, aff: (v, u) => [`${fmt(v * 1000, 2)} ms`, `${fmt(u * 1000, 2)} ms`] }],
    schema(W, H, r) {
      const { X } = XSON(W), y = H - 24, a = X(0), b = X(r.d);
      let c = boite(a - 6, y, X(3) - a + 12, 9, { f: GRIS, c: ENCRE2, e: 1, r: 2 });
      for (let i = 0; i <= 30; i++) c += trait(X(i / 10), y, X(i / 10), y + (i % 5 ? 3 : 6), ENCRE, i % 5 ? .7 : 1.2);
      for (let i = 0; i <= 3; i++) c += txt(X(i), y + 21, `${i} m`, { t: 12, a: 'middle' });
      // haut-parleur et onde sonore
      c += boite(6, y - 34, 13, 24, { f: GRIS }) + `<path d="M19,${y - 28} L31,${y - 38} V${y - 6} L19,${y - 16} Z" fill="${GRIS}" stroke="${ENCRE}" stroke-width="1.4"/>`;
      [8, 14].forEach(k => { c += `<path d="M${31 + k * .6},${y - 22 - k * .8} Q${31 + k * 1.3},${y - 22} ${31 + k * .6},${y - 22 + k * .8}" fill="none" stroke="${COUL.x}" stroke-width="1.8"/>`; });
      [[a, '1'], [b, '2']].forEach(([x, n]) => { c += trait(x, y, x, y - 18, ENCRE, 2) + boite(x - 9, y - 36, 18, 20, { f: COUL.bande, r: 8 }) + txt(x, y - 22, n, { t: 12, g: 800, c: COUL.xTexte, a: 'middle' }); });
      const h = y - 48;
      c += fl(a, h, b - 13, h, COUL.x, { double: true, ep: 1.8, lt: 8 }) + txt((a + b) / 2, h - 7, `d\u00a0=\u00a0${fmt(r.d, 2)}\u00a0m`, { t: 13, g: 800, c: COUL.xTexte, a: 'middle' }) + poignee(b, h);
      // chronomètre
      c += boite(W - 122, 3, 118, 24, { f: COUL.refFond, c: COUL.ref, r: 8 }) + txt(W - 63, 20, `Δt\u00a0=\u00a0${fmt(r.d / .343, 2)}\u00a0ms`, { t: 13, g: 800, c: COUL.ref, a: 'middle' });
      return c;
    },
    glisser: (x, W) => ({ id: 'd', val: arrondi(borne(XSON(W).D(x), 1.2, 3), .05) }),
    aide: r => (r.ud < .002 && r.d < 1.4 ? 'Mesurer d plus finement ne change presque rien : c\'est Δt la moins précise. Comment la rendre plus grande ?' : r.d > 1.2 ? 'C\'est mieux. Continue.' : 'u(Δt) ne change pas : il faut une durée Δt plus grande.'),
    succes: 'Même chronomètre, mais Δt est plus grande : son incertitude relative diminue.',
  };

  /* ---------- Pendule : chronométrer plus d'oscillations ---------- */
  const pendule = {
    id: 'pendule', titre: 'Mesurer g avec un pendule', G: 'g', unite: 'N·kg<sup>−1</sup>', formule: `g = ${fr('4π<sup>2</sup> × L', 'T<sup>2</sup>')} avec T = ${fr('Δt', 'n')}`, calc: v => 4 * Math.PI ** 2 * v.L * v.n * v.n / (v.dt * v.dt),
    but: .2, consigne: 'On chronomètre n oscillations. Modifie le protocole pour que u(g) passe sous 0,20 N·kg<sup>−1</sup>.', faible: 'dt',
    reg: [
      { id: 'n', type: 'curseur', nom: 'Nombre d\'oscillations n', min: 5, max: 30, pas: 1, val: 5, aff: v => String(v) },
      { id: 'uL', type: 'choix', nom: 'Mesure de L', val: .0006, options: [{ v: .0006, nom: 'règle au mm' }, { v: .0003, nom: 'règle au demi-mm' }] }],
    gr: [
      { id: 'L', nom: 'L', e: 1, v: () => .5, u: r => r.uL, aff: (v, u) => [`${fmt(v, 3)} m`, `${fmt(u)} m`] },
      { id: 'dt', nom: 'Δt', e: -2, v: r => 1.42 * r.n, u: () => .2, aff: (v, u) => [`${fmt(v, 1)} s`, `${fmt(u)} s`] }],
    constantes: r => ({ n: r.n }),
    schema(W, H, r) {
      const x = 46, l = H - 40, th = .36, px = x + l * Math.sin(th), py = 10 + l * Math.cos(th);
      let c = trait(x - 26, 10, x + 26, 10, ENCRE, 3);
      c += trait(x, 10, x, 10 + l, ENCRE2, 1.2, true) + trait(x, 10, 2 * x - px, py, ENCRE2, 1.2, true) + `<circle cx="${f1(2 * x - px)}" cy="${f1(py)}" r="7" fill="#ffffff" stroke="${ENCRE2}" stroke-width="1.2" stroke-dasharray="3 2"/>`;
      c += trait(x, 10, px, py, ENCRE, 1.6) + `<circle cx="${f1(px)}" cy="${f1(py)}" r="8" fill="${COUL.x}"/>` + txt((x + px) / 2 + 9, (10 + py) / 2, 'L', { t: 14, g: 800, c: ENCRE });
      // position du pendule au cours du temps : une période garde la même largeur
      const x0 = 104, lp = (W - x0 - 30) / 30, m = H * .36, am = H * .19, fin = x0 + r.n * lp;
      let d = ''; for (let i = 0; i <= r.n * 16; i++) d += `${d ? 'L' : 'M'}${f1(x0 + i * lp / 16)},${f1(m - am * Math.cos(i * Math.PI / 8))} `;
      c += fl(x0 - 6, m, W - 4, m, ENCRE2, { ep: 1, lt: 7 }) + txt(W - 6, m - 6, 't', { t: 12, a: 'end' });
      const lu = Math.max(6, .4 / 1.42 * lp), yb = m + am + 14;
      c += `<rect x="${f1(fin - lu / 2)}" y="${f1(m - am - 4)}" width="${f1(lu)}" height="${f1(2 * am + 24)}" fill="${COUL.ref}" fill-opacity=".45"/><path d="${d}" fill="none" stroke="${COUL.x}" stroke-width="${lp < 10 ? 1.4 : 2}"/>`;
      c += trait(x0, m - am, x0, yb + 5, ENCRE2, 1, true) + fl(x0, yb, fin, yb, COUL.x, { double: true, ep: 1.8, lt: 8 });
      c += txt(x0, yb + 19, `Δt\u00a0=\u00a0${fmt(1.42 * r.n, 1)}\u00a0s pour ${r.n} oscillations`, { t: 13, g: 800, c: COUL.xTexte }) + (H > 120 ? txt(x0, yb + 36, 'Toujours ±\u00a00,2\u00a0s au chronomètre', { t: 12, g: 700, c: COUL.ref }) : '');
      return c;
    },
    aide: r => (r.uL < .0006 && r.n < 7 ? 'La longueur est déjà bien plus précise que la durée : agis sur Δt.' : r.n > 5 ? 'C\'est mieux. Continue.' : 'Le chronomètre donne toujours ± 0,2 s : il faut une durée Δt plus grande.'),
    succes: 'Les 0,2 s portent sur plus d\'oscillations : u(T) = 0,2 ÷ n diminue.',
  };

  /* ---------- Longueur d'onde d'un laser : éloigner l'écran ---------- */
  const XLAS = W => { const a = 62, b = W * .64 - 14; return { X: D => a + D / 4 * (b - a), D: x => (x - a) / (b - a) * 4 }; };
  const laser = {
    id: 'laser', titre: 'Longueur d\'onde d\'un laser', G: 'λ', unite: 'nm', formule: `λ = ${fr('a × L', '2 × D')}`, calc: v => v.a * v.L / (2 * v.D),
    but: 10, consigne: 'Une fente de largeur a diffracte un laser. On mesure la largeur L de la tache centrale. Modifie le montage pour que u(λ) passe sous 10 nm.', faible: 'L',
    reg: [
      { id: 'D', type: 'curseur', nom: 'Distance fente-écran', min: 1, max: 4, pas: .1, val: 1, aff: v => `${fmt(v, 2)} m` },
      { id: 'uD', type: 'choix', nom: 'Mesure de D', val: .005, options: [{ v: .005, nom: 'mètre ruban' }, { v: .001, nom: 'télémètre laser' }] }],
    // a en µm, L en mm, D en m : λ en nm
    gr: [
      { id: 'a', nom: 'a', e: 1, v: () => 100, u: () => .5, aff: (v, u) => [`${fmt(v)} µm`, `${fmt(u)} µm`] },
      { id: 'D', nom: 'D', e: -1, v: r => r.D, u: r => r.uD, aff: (v, u) => [`${fmt(v, 2)} m`, `${fmt(u)} m`] },
      { id: 'L', nom: 'L', e: 1, v: r => 13 * r.D, u: () => .5, aff: (v, u) => [`${fmt(v, 1)} mm`, `${fmt(u)} mm`] }],
    schema(W, H, r) {
      const { X } = XLAS(W), y = H * .42, a = X(0), b = X(r.D), h = r.D / 4 * H * .3, ROSE = COUL.sources[1];
      let c = boite(4, y - 9, 38, 18, { f: GRIS }) + txt(23, y - 15, 'laser', { t: 12, a: 'middle' }) + trait(42, y, a, y, ROSE, 2);
      c += `<path d="M${a},${f1(y)} L${f1(b)},${f1(y - h)} V${f1(y + h)} Z" fill="${ROSE}" fill-opacity=".25"/>` + trait(a, y - 24, a, y - 2, ENCRE, 3) + trait(a, y + 2, a, y + 24, ENCRE, 3) + txt(a, y - 30, 'fente', { t: 12, a: 'middle' });
      c += trait(b, y - H * .34, b, y + H * .34, ENCRE, 3) + trait(b, y - h, b, y + h, ROSE, 4);
      const yd = H - 22;
      c += trait(a, y + 24, a, yd + 5, ENCRE2, 1, true) + fl(a, yd, b - 12, yd, COUL.x, { double: true, ep: 1.8, lt: 8 }) + txt((a + b) / 2, yd + 17, `D\u00a0=\u00a0${fmt(r.D, 2)}\u00a0m`, { t: 13, g: 800, c: COUL.xTexte, a: 'middle' }) + poignee(b, yd);
      // écran vu de face, avec une règle : 60 mm sur la largeur
      const x0 = W * .64 + 8, l = W - x0 - 4, m = x0 + l / 2, k = l / 60, L = 13 * r.D * k, id = 'mc-ecran';
      c += txt(m, 13, W < 420 ? 'vu de face' : 'écran vu de face', { t: 12, a: 'middle' }) + `<clipPath id="${id}"><rect x="${f1(x0)}" y="18" width="${f1(l)}" height="${f1(H - 40)}"/></clipPath>` + boite(x0, 18, l, H - 40, { f: '#ffffff', c: ENCRE2, e: 1 });
      const yt = 18 + (H - 40) * .33;
      c += `<g clip-path="url(#${id})"><ellipse cx="${f1(m)}" cy="${f1(yt)}" rx="${f1(L / 2)}" ry="7" fill="${ROSE}"/>${[-1, 1].map(s => `<ellipse cx="${f1(m + s * L * .75)}" cy="${f1(yt)}" rx="${f1(L / 4)}" ry="4.5" fill="${ROSE}" fill-opacity=".45"/>`).join('')}</g>`;
      c += trait(m - L / 2, yt, m - L / 2, yt + 21, ENCRE2, 1, true) + trait(m + L / 2, yt, m + L / 2, yt + 21, ENCRE2, 1, true) + fl(m - L / 2, yt + 17, m + L / 2, yt + 17, COUL.ref, { double: true, ep: 1.6, lt: 6 }) + txt(m, yt + 33, `L\u00a0=\u00a0${fmt(13 * r.D, 1)}\u00a0mm`, { t: 12, g: 800, c: COUL.ref, a: 'middle' });
      return c;
    },
    glisser: (x, W) => ({ id: 'D', val: arrondi(borne(XLAS(W).D(x), 1, 4), .1) }),
    aide: r => (r.uD < .005 && r.D < 1.3 ? 'D est déjà bien connue. C\'est la tache, trop petite, qui est mal mesurée.' : r.D > 1 ? 'C\'est mieux. Continue.' : 'La règle donne toujours u(L) = 0,5 mm : il faut une tache plus large.'),
    succes: 'La tache est plus large : les 0,5 mm pèsent moins lourd.',
  };

  /* ---------- Titrage : diluer la solution titrante ---------- */
  const titrage = {
    id: 'titrage2', titre: 'Volume à l\'équivalence trop petit', G: 'c<sub>A</sub>', unite: MOLL, formule: `c<sub>A</sub> = ${fr('c<sub>B</sub> × V<sub>E</sub>', 'V<sub>A</sub>')}`, calc: v => v.cB * v.VE / v.VA,
    but: .0005, consigne: `Modifie le protocole du titrage pour que u(c<sub>A</sub>) passe sous 0,00050 ${MOLL}.`, faible: 'VE',
    reg: [
      { id: 'k', type: 'choix', nom: 'Solution titrante c<sub>B</sub>', val: 1, options: [{ v: 1, nom: 'non diluée' }, { v: 2, nom: 'diluée 2 fois' }, { v: 4, nom: '4 fois' }, { v: 10, nom: '10 fois' }] },
      { id: 't', type: 'choix', nom: 'Pipette pour V<sub>A</sub>, tolérance', val: .04, options: [{ v: .04, nom: '0,04 mL' }, { v: .02, nom: '0,02 mL' }] }],
    gr: [
      { id: 'cB', nom: 'c<sub>B</sub>', e: 1, v: r => .1 / r.k, u: r => .0005 / r.k, aff: (v, u) => [`${fmt(v)} ${MOLL}`, `${fmt(u)} ${MOLL}`] },
      { id: 'VE', nom: 'V<sub>E</sub>', e: 1, v: r => 4.2 * r.k, u: () => .1, aff: (v, u) => [`${fmt(v, 1)} mL`, `${fmt(u)} mL`] },
      { id: 'VA', nom: 'V<sub>A</sub>', e: -1, v: () => 10, u: r => r.t / Math.sqrt(3), aff: (v, u) => [`${fmt(v, 1)} mL`, `${INC.cs(u, 2)} mL`] }],
    bloque: r => (r.k === 10 ? 'Il faudrait verser 42 mL : la burette de 25 mL est vide avant l\'équivalence. Dilue moins.' : ''),
    schema(W, H, r) {
      const x = Math.max(70, W * .24), l = 20, y0 = 8, y1 = H - 46, Y = v => y0 + 6 + v / 25 * (y1 - y0 - 12), ve = 4.2 * r.k, vide = ve > 25, n = Math.min(25, ve);
      // burette graduée de 0 à 25 mL
      let c = boite(x, y0, l, y1 - y0, { r: 2 }) + `<rect x="${x + 1}" y="${f1(Y(n))}" width="${l - 2}" height="${f1(y1 - 1 - Y(n))}" fill="${COUL.bande}"/>`;
      for (let i = 0; i <= 25; i++) c += trait(x, Y(i), x + (i % 5 ? 5 : 10), Y(i), ENCRE, i % 5 ? .7 : 1.2);
      [0, 5, 10, 15, 20, 25].forEach(i => { if (H > 150 || i % 10 === 0) c += txt(x - 5, Y(i) + 4, String(i), { t: 11, a: 'end' }); });
      c += trait(x + l / 2, y1, x + l / 2, y1 + 11, ENCRE, 2) + trait(x + l / 2 - 7, y1 + 5, x + l / 2 + 7, y1 + 5, ENCRE, 3);
      // erlenmeyer
      const e = x + l / 2, b = H - 4;
      c += `<path d="M${e - 13},${b - 10} H${e + 13} L${e + 18},${b} H${e - 18} Z" fill="${COUL.refFond}"/><path d="M${e - 6},${b - 28} V${b - 21} L${e - 18},${b} H${e + 18} L${e + 6},${b - 21} V${b - 28}" fill="none" stroke="${ENCRE}" stroke-width="1.4"/>` + txt(e + 26, b - 4, svgTxt('V<sub>A</sub>\u00a0=\u00a010,0\u00a0mL', 13), { t: 13, g: 700, c: COUL.ref });
      // volume versé
      const xv = x + l + 12;
      c += trait(x + l, Y(0), xv + 5, Y(0), ENCRE2, 1, true) + trait(x + l, Y(n), xv + 5, Y(n), ENCRE2, 1, true) + fl(xv, Y(0), xv, Y(n), COUL.x, { double: true, ep: 1.8, lt: 7 });
      c += txt(xv + 10, Y(n / 2) + 5, vide ? 'burette vide\u00a0!' : svgTxt(`V<sub>E</sub>\u00a0=\u00a0${fmt(ve, 1)}\u00a0mL versés`, 13), { t: 13, g: 800, c: COUL.xTexte });
      const xt = W < 420 ? xv + 10 : W * .6, yt = W < 420 ? H - 40 : H * .55;
      if (W >= 420) c += txt(xt, yt, 'Solution titrante', { t: 13, g: 700 }) + (r.k > 1 ? txt(xt, yt + 38, `diluée ${r.k} fois`, { t: 13, g: 700 }) : '') + txt(xt, yt + 19, svgTxt(`c<sub>B</sub>\u00a0=\u00a0${fmt(.1 / r.k)}\u00a0${MOLL}`, 13), { t: 13, g: 800, c: ENCRE });
      return c;
    },
    aide: r => (r.t < .04 && r.k === 1 ? 'La pipette est déjà très précise : agis sur V<sub>E</sub>.' : r.k > 1 ? 'C\'est mieux. Continue.' : 'La burette donne toujours u(V<sub>E</sub>) = 0,1 mL : il faut verser un volume plus grand.'),
    succes: 'On verse un plus grand volume V<sub>E</sub> avec la même burette. 10 fois serait trop : la burette ne suffirait pas.',
  };

  INC.MONTAGES = [son, pendule, laser, titrage];
})();
