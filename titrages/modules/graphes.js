/* ============================================================
   Courbes de titrage de l'application « Titrages » (espace de noms TI)

   TI.TITRAGES                   titrages types (configurations de TITRAGE.chimie.creer) :
                                 pH-métriques, conductimétriques et colorimétriques
   TI.nomTitrage(id)             nom du titrage pour un énoncé (HTML, avec les formules : TI.esp)
   TI.modele(id, o)              modèle TITRAGE.chimie du titrage id (o : veq, indicateur… à la place des valeurs du titrage)
   TI.points(f, V0, V1, pas)     [[V, f(V)]…]
   TI.graphe(o)                  emplacement HTML d'un graphique y = f(V) (TI.fig : redessiné à la largeur disponible)
     o = { xMax, xPas, y: { nom, min, max, pas, dec }, h (rapport hauteur / largeur), cle (true ou nom : TI.virage),
           courbes: [{ pts | f, coul, ep, tirets }], bandes: [{ de, a, coul, txt }] (zones horizontales : virage),
           droites: [{ x1, y1, x2, y2, coul, tirets }], verticales: [{ x, txt, coul }], points: [{ x, y, txt }],
           extra(X, Y, g) → SVG en plus (constructions qui dépendent de l'échelle), titre, aria }
   TI.virage(cle, ind)           ajoute (ou enlève : null) la zone de virage d'un indicateur sur le graphique cle
   TI.surChoixIndic(cle, liste)  p.surChoix d'une partie « choix de l'indicateur » : zone de virage du choix sur le graphique
   TI.saut(id, o)                { de, a, pHeq } : pH à V_éq − 0,2 mL et V_éq + 0,2 mL (rangés), pH à l'équivalence
   TI.INDIC                      indicateurs colorés : nom, zone de virage, noms des couleurs, couleurs (rgba)
   TI.indicateurAdapte(id)       indicateur dont la zone de virage est dans le saut et le plus près du pH à l'équivalence
   TI.mesures(f, veq, vFin)      mesures « comme en TP » pour TITRAGE.courbe : [[V en dixièmes de mL, y]…]
                                 (pas de 1 mL, 0,2 mL près du saut)
   TI.tangentesConstr(f, veq)    construction des tangentes : pente, ordonnées à l'origine, point E
   TI.partieOutil(f, veq, methode, o)  partie 'perso' de TI.question : méthode des tangentes ou dérivée
                                 de TITRAGE (methode : 'tangentes' | 'derivee'), sur la courbe y = f(V)
   TI.partieIntersection(pts, veq, o)  partie 'perso' : l'élève place deux droites (deux poignées chacune),
                                 vérifiées (alignement, croisement), puis lit V_éq à l'intersection (o : y, q)
   TI.droitesPoignees(o)         l'outil « deux droites à poignées » (aussi dans le simulateur)
   TI.droitesCond(pts, veq)      droites ajustées de part et d'autre de l'équivalence, intersection { x, y }
   TI.animDerivee(zone)          animation du cours : tangente déplacée le long de pH = f(V), dérivée reportée point par point
   TI.becher(coul, o)            petit bécher (SVG) rempli de la couleur { r, g, b, a } ; o = { txt, l (largeur) }
   ============================================================ */
(function () {
  'use strict';
  const T = window.TI;
  const { fig, fmt, txt, NB, ENCRE, ENCRE2, ENCRE3, COUL, POLICE } = T;
  const CH = window.TITRAGE && window.TITRAGE.chimie;

  /* ---------- titrages types ---------- */
  const SOUDE = c => ({ c, ions: { 'Na+': 1, 'HO-': 1 } }), HCL = c => ({ c, ions: { 'H3O+': 1, 'Cl-': 1 } });
  const fort = acide => ({ acide, fort: true }), faible = (acide, pKa) => ({ acide, pKa });
  const TITRAGES = {
    // pH-métriques (cours, page 4 : choix de l'indicateur coloré)
    'HCl-soude': { nom: 'acide chlorhydrique titré par la soude', bur: 'soude', bec: 'acide chlorhydrique',
      titrant: SOUDE(0.10), titre: { V: 10, ions: { 'H3O+': 1, 'Cl-': 1 } },
      reaction: { type: 'acide-base', A: 'HO-', B: 'H3O+', produits: { H2O: 2 }, titrant: fort(false), titreAB: fort(true) }, veq: 10 },
    'ethanoique-soude': { nom: 'acide éthanoïque titré par la soude', bur: 'soude', bec: 'acide éthanoïque',
      titrant: SOUDE(0.10), titre: { V: 10, ions: { CH3COOH: 1 } },
      reaction: { type: 'acide-base', A: 'HO-', B: 'CH3COOH', produits: { 'CH3COO-': 1, H2O: 1 }, titrant: fort(false), titreAB: faible(true, 4.76) }, veq: 10 },
    'soude-HCl': { nom: 'soude titrée par l\'acide chlorhydrique', bur: 'acide chlorhydrique', bec: 'soude',
      titrant: HCL(0.10), titre: { V: 10, ions: { 'Na+': 1, 'HO-': 1 } },
      reaction: { type: 'acide-base', A: 'H3O+', B: 'HO-', produits: { H2O: 2 }, titrant: fort(true), titreAB: fort(false) }, veq: 10 },
    'HCl-ammoniaque': { nom: 'acide chlorhydrique titré par l\'ammoniaque', bur: 'ammoniaque', bec: 'acide chlorhydrique',
      titrant: { c: 0.10, ions: { NH3: 1 } }, titre: { V: 10, ions: { 'H3O+': 1, 'Cl-': 1 } },
      reaction: { type: 'acide-base', A: 'NH3', B: 'H3O+', produits: { 'NH4+': 1, H2O: 1 }, titrant: faible(false, 9.25), titreAB: fort(true) }, veq: 10 },
    'ammoniaque-HCl': { nom: 'ammoniaque titrée par l\'acide chlorhydrique', bur: 'acide chlorhydrique', bec: 'ammoniaque',
      titrant: HCL(0.10), titre: { V: 10, ions: { NH3: 1 } },
      reaction: { type: 'acide-base', A: 'H3O+', B: 'NH3', produits: { 'NH4+': 1, H2O: 1 }, titrant: fort(true), titreAB: faible(false, 9.25) }, veq: 10 },
    // conductimétriques (cours et ex. 10 à 12)
    'ethanoique-soude-s': { nom: 'acide éthanoïque titré par la soude', bur: 'soude', bec: 'acide éthanoïque', tc: 'ethanoique',
      titrant: SOUDE(0.10), titre: { V: 10, ions: { CH3COOH: 1 } }, eauAjoutee: 190,
      reaction: { type: 'acide-base', A: 'HO-', B: 'CH3COOH', produits: { 'CH3COO-': 1, H2O: 1 }, titrant: fort(false), titreAB: faible(true, 4.76) }, veq: 10 },
    'nitrique-soude-s': { nom: 'acide nitrique titré par la soude', bur: 'soude', bec: 'acide nitrique', tc: 'nitrique',
      titrant: SOUDE(0.20), titre: { V: 200, ions: { 'H3O+': 1, 'NO3-': 1 } },
      reaction: { type: 'acide-base', A: 'HO-', B: 'H3O+', produits: { H2O: 2 }, titrant: fort(false), titreAB: fort(true) }, veq: 10 },
    'ammoniaque-HCl-s': { nom: 'ammoniaque titrée par l\'acide chlorhydrique', bur: 'acide chlorhydrique', bec: 'ammoniaque', tc: 'ammoniac',
      titrant: HCL(0.10), titre: { V: 10, ions: { NH3: 1 } }, eauAjoutee: 190,
      reaction: { type: 'acide-base', A: 'H3O+', B: 'NH3', produits: { 'NH4+': 1, H2O: 1 }, titrant: fort(true), titreAB: faible(false, 9.25) }, veq: 10 },
    'chlorure-argent-s': { nom: 'ions chlorure titrés par le nitrate d\'argent', bur: 'nitrate d\'argent', bec: 'chlorure de sodium', tc: 'chlorure',
      titrant: { c: 0.020, ions: { 'Ag+': 1, 'NO3-': 1 } }, titre: { V: 20, ions: { 'Na+': 1, 'Cl-': 1 } }, eauAjoutee: 200,
      reaction: { type: 'precipitation', A: 'Ag+', B: 'Cl-', produits: { AgCl: 1 } }, veq: 10 },
    // colorimétriques
    'peroxyde-permanganate': { nom: 'eau oxygénée titrée par le permanganate', bur: 'permanganate de potassium', bec: 'eau oxygénée',
      titrant: { c: 0.020, ions: { 'K+': 1, 'MnO4-': 1 } }, titre: { V: 10, ions: { H2O2: 1 } },
      reaction: { type: 'oxydoreduction', a: 2, b: 5, A: 'MnO4-', B: 'H2O2', produits: { 'Mn2+': 2, O2: 5, H2O: 8 } }, veq: 12 },
    'diiode-thiosulfate': { nom: 'diiode titré par le thiosulfate (empois d\'amidon)', bur: 'thiosulfate de sodium', bec: 'diiode', amidon: true,
      titrant: { c: 0.10, ions: { 'Na+': 2, 'S2O3 2-': 1 } }, titre: { V: 10, ions: { I2: 1 } },
      reaction: { type: 'oxydoreduction', a: 2, b: 1, A: 'S2O3 2-', B: 'I2', produits: { 'I-': 2, 'S4O6 2-': 1 } }, veq: 12 },
  };
  /* nom d'un titrage pour un énoncé (HTML, majuscule au début), avec les formules des espèces (TI.esp) */
  const NOMS = {
    'HCl-soude': ['acide chlorhydrique', 'titré par la ', 'soude'], 'ethanoique-soude': ['acide éthanoïque', 'titré par la ', 'soude'],
    'soude-HCl': ['soude', 'titrée par l\'', 'acide chlorhydrique'], 'HCl-ammoniaque': ['acide chlorhydrique', 'titré par l\'', 'ammoniaque'],
    'ammoniaque-HCl': ['ammoniaque', 'titrée par l\'', 'acide chlorhydrique'], 'ethanoique-soude-s': ['acide éthanoïque', 'titré par la ', 'soude'],
    'nitrique-soude-s': ['acide nitrique', 'titré par la ', 'soude'], 'ammoniaque-HCl-s': ['ammoniaque', 'titrée par l\'', 'acide chlorhydrique'],
    'chlorure-argent-s': ['ions chlorure', 'titrés par le ', 'nitrate d\'argent'], 'peroxyde-permanganate': ['eau oxygénée', 'titrée par le ', 'permanganate de potassium'],
    'diiode-thiosulfate': ['diiode', 'titré par le ', 'thiosulfate de sodium', ' (empois d\'amidon)'],
  };
  const nomTitrage = id => { const n = NOMS[id]; return `${T.esp(n[0], { texte: T.cap(n[0]) })} ${n[1]}${T.esp(n[2])}${n[3] || ''}`; };
  function modele(id, o) {
    const t = TITRAGES[id];
    return CH.creer(Object.assign({ titrant: t.titrant, titre: t.titre, reaction: t.reaction, veq: t.veq, eauAjoutee: t.eauAjoutee || 0 }, o || {}));
  }
  const points = (f, V0, V1, pas) => { const P = []; for (let V = V0; V <= V1 + 1e-9; V += pas) P.push([+V.toFixed(4), f(V)]); return P; };
  // saut de pH : de V_éq − 0,2 mL à V_éq + 0,2 mL
  function saut(id, o) {
    const m = modele(id, o), v = m.veq, p1 = m.pH(v - 0.2), p2 = m.pH(v + 0.2);
    return { de: Math.min(p1, p2), a: Math.max(p1, p2), pHeq: m.pH(v), monte: p2 > p1 };
  }
  /* ---------- indicateurs colorés (cours, chapitre 6 p. 4) ---------- */
  const IC = CH ? CH.INDICATEURS : {};
  const rgba = c => c[3] ? `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0.55, c[3])})` : '#ffffff';
  const INDIC = {
    heliantine: { nom: 'hélianthine', bas: 3.1, haut: 4.4, acide: 'rouge', base: 'jaune' },
    BBT: { nom: 'bleu de bromothymol (BBT)', court: 'BBT', bas: 6.0, haut: 7.6, acide: 'jaune', base: 'bleu' },
    phenolphtaleine: { nom: 'phénolphtaléine', bas: 8.2, haut: 10.0, acide: 'incolore', base: 'rose' },
  };
  // écritures avec l'article : « la phénolphtaléine », « la zone du BBT », « passe de l'incolore au rose »
  const leIndic = i => ({ heliantine: 'l\'', phenolphtaleine: 'la ' }[i.id] || 'le ') + i.court;
  const duIndic = i => ('de ' + leIndic(i)).replace('de le ', 'du ');
  const virageIndic = (de, a) => `${de === 'incolore' ? 'de l\'' : 'du '}${de} ${a === 'incolore' ? 'à l\'' : 'au '}${a}`;
  // tableau des indicateurs (cours 2a, fiche 2, série 2) : une bande colorée par indicateur, lisible sur téléphone
  const bandesIndicateurs = () => `<div class="ti-bandes"><div class="ti-bandes-l"><span>Forme acide<br>(pH bas)</span><span>Zone de<br>virage</span><span>Forme basique<br>(pH haut)</span></div>${Object.values(INDIC).map(i =>
    `<div><div class="ti-bande-n">${T.cap(i.nom)}</div><div class="ti-bande"><div><i style="background:${i.cA}"></i><span>${i.acide}</span></div><div><i style="background:linear-gradient(90deg,${i.cA},${i.cB})"></i><span><b>${i.zone}</b></span></div><div><i style="background:${i.cB}"></i><span>${i.base}</span></div></div></div>`).join('')}</div>`;
  // zone de virage écrite comme dans le cours : « 6,0 – 7,6 », « 8,2 – 10 »
  const zv = x => (x % 1 || x < 10 ? fmt(x, 1) : fmt(x));
  Object.keys(INDIC).forEach(k => { INDIC[k].id = k; INDIC[k].cA = IC[k] ? rgba(IC[k].acide) : '#fff'; INDIC[k].cB = IC[k] ? rgba(IC[k].base) : '#fff'; INDIC[k].court = INDIC[k].court || INDIC[k].nom; INDIC[k].zone = `${zv(INDIC[k].bas)} – ${zv(INDIC[k].haut)}`; });
  function indicateurAdapte(id, o) {
    const S = saut(id, o);
    const ok = Object.values(INDIC).filter(i => i.bas >= S.de && i.haut <= S.a);
    ok.sort((x, y) => Math.abs((x.bas + x.haut) / 2 - S.pHeq) - Math.abs((y.bas + y.haut) / 2 - S.pHeq));
    return ok[0] || null;
  }
  /* ---------- mesures et constructions ---------- */
  const mesures = (f, veq, vFin) => window.TITRAGE.outils.auto(veq, vFin || 20).map(v => [Math.round(v * 10), Math.round(f(v) * 100) / 100]);
  const derivee = (f, v) => (f(v + 0.01) - f(v - 0.01)) / 0.02;
  function tangentesConstr(f, veq) {
    /* points de contact dans les arrondis, de part et d'autre du saut : là où la tangente fait
       environ 25° sur le graphique (largeur 20 mL, hauteur 14 unités de pH ≈ 0,6 × la largeur) */
    const cible = 0.45 * (1 / 20) / (0.6 / 14);
    let v1 = veq - 0.3;
    while (v1 > 0.5 && Math.abs(derivee(f, v1)) > cible) v1 -= 0.01;
    const m = derivee(f, v1);
    // point après le saut où la pente est la même (tangente parallèle)
    let v2 = veq + 0.3, best = Infinity;
    for (let v = veq + 0.1; v <= Math.min(2 * veq, veq + 6); v += 0.01) { const d = Math.abs(derivee(f, v) - m); if (d < best) { best = d; v2 = v; } }
    const b1 = f(v1) - m * v1, b2 = f(v2) - m * v2, bm = (b1 + b2) / 2;
    // intersection de la droite du milieu avec la courbe (dichotomie autour du saut)
    let a = veq - 1.5, b = veq + 1.5;
    const g = v => f(v) - (m * v + bm);
    for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (g(a) * g(c) <= 0) b = c; else a = c; }
    const vE = (a + b) / 2;
    return { m, v1, v2, b1, b2, bm, vE, pE: f(vE) };
  }
  // partie « perso » : outil de repérage de TITRAGE sur la courbe y = f(V)
  function partieOutil(f, veq, methode, o) {
    o = o || {};
    const M = mesures(f, veq, o.vFin);
    return { type: 'perso', q: o.q || (methode === 'tangentes' ? 'Trouve V<sub>éq</sub> par la méthode des tangentes.' : 'Trouve V<sub>éq</sub> avec la courbe dérivée.'),
      correction: o.correction || `<p>V<sub>éq</sub> ≈ ${fmt(veq, 1)} mL.</p>`,
      monter(z, api) {
        z.innerHTML = '<div class="ti-ttr"><div class="ti-ttr-c"></div><div class="ti-ttr-p"></div></div>';
        const C = window.TITRAGE.courbe(z.querySelector('.ti-ttr-c'), { xMax: o.xMax || 20, y: o.y, derivee: methode === 'derivee' ? 'droite' : null });
        C.maj(M);
        const fini = () => { api.reussi(); };
        if (methode === 'tangentes') window.TITRAGE.tangentes(C, { panneau: z.querySelector('.ti-ttr-p'), deplacement: 'direct', aimant: true, etapes: 'consigne', fini });
        else window.TITRAGE.deriveeOutil(C, { panneau: z.querySelector('.ti-ttr-p'), pointer: 'reticule', fini });
        return {};
      } };
  }

  /* ---------- deux droites à poignées (conductimétrie) ----------
     Outil commun (cours, séries, exercices, simulateur) : deux segments, chacun avec une poignée
     à chaque extrémité, à glisser à la souris ou au doigt (flèches du clavier sur une poignée).
     Vérification : chaque droite passe au plus près des points de sa partie (tolérance faible
     loin de l'équivalence, plus large près de la cassure ; points à moins de 1 mL de V_éq ignorés),
     et les deux droites se croisent (chacune dépasse un peu le point d'intersection).
     o = { svg, couches() → { lignes, poignees } (éléments <g> à remplir), geo() → { X, Y, Xi, Yi, x0, x1, y0, y1 },
           pts() → [[V, y]…], veq, xMax, yMin, yMax, panneau (HTML), api { erreur, effacer, reussi }, apresIntersection }
     Renvoie { rendre(), montrer() }. */
  const NS = 'http://www.w3.org/2000/svg';
  function regression(P) {
    const n = P.length, sx = P.reduce((s, p) => s + p[0], 0), sy = P.reduce((s, p) => s + p[1], 0),
      sxx = P.reduce((s, p) => s + p[0] * p[0], 0), sxy = P.reduce((s, p) => s + p[0] * p[1], 0);
    const a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { a, b: (sy - a * sx) / n };
  }
  // droites ajustées de part et d'autre de l'équivalence et leur intersection
  function droitesCond(P, veq) {
    const d1 = regression(P.filter(p => p[0] <= veq - 1.5)), d2 = regression(P.filter(p => p[0] >= veq + 1.5));
    const x = (d2.b - d1.b) / (d1.a - d2.a);
    return { d1, d2, x, y: d1.a * x + d1.b };
  }
  // pour TI.graphe : les deux droites ajustées (chacune dépasse un peu l'intersection) et la verticale en V_éq
  function constrCond(P, veq, xMax) {
    const R = droitesCond(P, veq), xm = xMax || 20;
    return { x: R.x, droites: [{ x1: 0, y1: R.d1.b, x2: R.x + 2, y2: R.d1.a * (R.x + 2) + R.d1.b }, { x1: R.x - 2, y1: R.d2.a * (R.x - 2) + R.d2.b, x2: xm, y2: R.d2.a * xm + R.d2.b }],
      verticales: [{ x: R.x, txt: 'V<tspan font-size="8" dy="3">éq</tspan>' }], points: [{ x: R.x, y: R.y }] };
  }
  function droitesPoignees(o) {
    const { svg, panneau, api } = o;
    const yM = (o.yMin + o.yMax) / 2, e = o.yMax - o.yMin;
    // positions de départ : deux segments horizontaux, à corriger
    let D = [[[o.xMax * 0.04, yM + e * 0.18], [o.xMax * 0.42, yM + e * 0.18]], [[o.xMax * 0.58, yM - e * 0.18], [o.xMax * 0.96, yM - e * 0.18]]];
    let ok = false, inter = null, prise = null, fini = false;
    panneau.innerHTML = `<p class="ti-petit" data-dr="c">Fais glisser les poignées <b>●</b> au bout de chaque droite (souris ou doigt)${NB}: la droite 1 au plus près des points <b>avant</b> la cassure, la droite 2 au plus près des points <b>après</b>. Chaque droite doit dépasser un peu leur point d'intersection.</p>
      <div class="er-actions"><button type="button" class="btn-primary" data-dr="ver">Vérifier les droites</button></div>
      <div class="ti-inter-v" data-dr="v" hidden><span>V<sub>éq</sub> =</span> <input type="text" inputmode="decimal" class="ti-inter-in" aria-label="V éq en mL"> mL
        <button type="button" class="btn-primary" data-dr="val">Valider</button></div>`;
    const $ = k => panneau.querySelector(`[data-dr="${k}"]`);
    const mk = (n, at, p) => { const x = document.createElementNS(NS, n); for (const k in at) x.setAttribute(k, at[k]); p.appendChild(x); return x; };
    const droite = s => { const [[x1, y1], [x2, y2]] = s; const a = (y2 - y1) / ((x2 - x1) || 1e-9); return { a, b: y1 - a * x1 }; };
    function rendre() {
      const C = o.couches(), g = o.geo();
      if (!C || !g) return;
      C.lignes.innerHTML = ''; C.poignees.innerHTML = '';
      D.forEach((s, k) => mk('line', { class: 'ti-dr-l' + (ok ? ' ok' : ''), x1: g.X(s[0][0]), y1: g.Y(s[0][1]), x2: g.X(s[1][0]), y2: g.Y(s[1][1]) }, C.lignes));
      if (inter) {
        mk('line', { class: 'ti-dr-lect', x1: g.X(inter.x), x2: g.X(inter.x), y1: g.Y(inter.y), y2: g.y0 }, C.lignes);
        mk('circle', { class: 'ti-dr-E', cx: g.X(inter.x), cy: g.Y(inter.y), r: 5 }, C.lignes);
      }
      if (fini || ok) return;
      D.forEach((s, k) => s.forEach((q, j) => {
        const gr = mk('g', { class: 'ti-dr-p', 'data-k': k, 'data-j': j, tabindex: 0, role: 'slider', 'aria-label': `Droite ${k + 1}, extrémité ${j + 1} (flèches pour déplacer)` }, C.poignees);
        mk('circle', { class: 'ti-dr-zone', cx: g.X(q[0]), cy: g.Y(q[1]), r: 20 }, gr);
        mk('circle', { class: 'ti-dr-pt', cx: g.X(q[0]), cy: g.Y(q[1]), r: 8 }, gr);
        txtSvg(gr, j ? g.X(q[0]) + 11 : Math.max(g.X(q[0]) - 11, g.x0 + 12), g.Y(q[1]) - 11, String(k + 1), j ? 'start' : 'end');
      }));
    }
    function txtSvg(p, x, y, t, a) { const e = mk('text', { x, y, class: 'ti-dr-num', 'text-anchor': a }, p); e.textContent = t; }
    // coordonnées du pointeur dans le repère des données (bornées au cadre)
    function point(ev) {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse()), g = o.geo();
      const x = Math.min(g.x1, Math.max(g.x0, q.x)), y = Math.min(g.y0, Math.max(g.y1, q.y));
      return [g.Xi(x), g.Yi(y)];
    }
    const bouge = () => { ok = false; inter = null; $('v').hidden = true; api.effacer(); };
    svg.addEventListener('pointerdown', ev => {
      const p = ev.target.closest && ev.target.closest('.ti-dr-p');
      if (!p || fini || ok) return;
      ev.preventDefault();
      prise = [+p.dataset.k, +p.dataset.j];
      try { svg.setPointerCapture(ev.pointerId); } catch (er) { /* sans capture */ }
      svg.classList.add('ti-dr-glisse');
    });
    svg.addEventListener('pointermove', ev => {
      if (!prise) return;
      ev.preventDefault();
      D[prise[0]][prise[1]] = point(ev); bouge(); rendre();
    });
    // iOS : empêcher le défilement de la page quand le doigt prend une poignée
    svg.addEventListener('touchstart', ev => { if (ev.target.closest && ev.target.closest('.ti-dr-p') && !fini && !ok) ev.preventDefault(); }, { passive: false });
    const lacher = () => { if (!prise) return; prise = null; svg.classList.remove('ti-dr-glisse'); rendre(); };
    svg.addEventListener('pointerup', lacher);
    svg.addEventListener('pointercancel', lacher);
    svg.addEventListener('keydown', ev => {
      const p = ev.target.closest && ev.target.closest('.ti-dr-p');
      if (!p || fini || ok) return;
      const dx = { ArrowLeft: -1, ArrowRight: 1 }[ev.key] || 0, dy = { ArrowUp: 1, ArrowDown: -1 }[ev.key] || 0;
      if (!dx && !dy) return;
      ev.preventDefault();
      const k = +p.dataset.k, j = +p.dataset.j, q = D[k][j];
      q[0] = Math.min(o.xMax, Math.max(0, q[0] + dx * o.xMax / 100)); q[1] = Math.min(o.yMax, Math.max(o.yMin, q[1] + dy * e / 100));
      bouge(); rendre();
      const n = svg.querySelector(`.ti-dr-p[data-k="${k}"][data-j="${j}"]`); if (n) n.focus();
    });
    // vérification : alignement, puis croisement
    function verifier() {
      const P = o.pts(), g = o.geo(), H = g.y0 - g.y1;
      const S = D.map(s => s.slice().sort((u, v) => u[0] - v[0]));
      const ordre = (S[0][0][0] + S[0][1][0]) <= (S[1][0][0] + S[1][1][0]) ? [0, 1] : [1, 0];
      const [av, ap] = ordre.map(k => ({ k, s: S[k], d: droite(S[k]) }));
      for (const [L, cote] of [[av, 'avant'], [ap, 'apres']]) {
        const pts = P.filter(p => (cote === 'avant' ? p[0] < o.veq - 1 : p[0] > o.veq + 1));
        // écart vertical en pixels ; tolérance 2,5 % de la hauteur loin de la cassure, jusqu'à 6 % à 1 mL de V_éq
        const mauvais = pts.find(p => {
          const ecart = Math.abs(g.Y(p[1]) - g.Y(L.d.a * p[0] + L.d.b)), dist = Math.abs(p[0] - o.veq);
          return ecart > H * (dist >= 3 ? 0.025 : 0.025 + 0.035 * (3 - dist) / 2);
        });
        if (mauvais) {
          const loin = Math.abs(mauvais[0] - o.veq) >= 3;
          return `La droite ${L.k + 1} ne passe pas au plus près des points ${cote === 'avant' ? '<b>avant</b>' : '<b>après</b>'} la cassure${loin ? ` (regarde le point à V = ${fmt(mauvais[0])} mL${NB}: loin de l'équivalence, les points doivent être bien alignés sur la droite)` : ' (près de la cassure, les points peuvent s\'écarter un peu, mais pas autant)'}.`;
        }
      }
      if (Math.abs(av.d.a - ap.d.a) < 1e-9) return 'Les deux droites sont parallèles${NB}: elles ne se coupent pas.'.replace('${NB}', NB);
      const x = (ap.d.b - av.d.b) / (av.d.a - ap.d.a);
      if (av.s[1][0] < x + 0.2 || ap.s[0][0] > x - 0.2) return 'Les deux droites doivent se <b>croiser</b>${NB}: prolonge chacune un peu au-delà de leur point d\'intersection (fais glisser la poignée intérieure).'.replace('${NB}', NB);
      inter = { x, y: av.d.a * x + av.d.b };
      return null;
    }
    $('ver').onclick = () => {
      if (fini) return;
      const diag = verifier();
      if (diag) { api.erreur(diag); return; }
      ok = true; api.effacer(); rendre();
      $('ver').closest('.er-actions').hidden = true;
      $('c').innerHTML = `Les droites sont bien tracées. Lis l'abscisse de leur point d'intersection${NB}: c'est V<sub>éq</sub>.`;
      $('v').hidden = false;
      if (o.apresIntersection) o.apresIntersection(inter);
    };
    $('val').onclick = () => {
      if (fini || !inter) return;
      const v = T.lire(panneau.querySelector('.ti-inter-in').value);
      if (isNaN(v)) { api.erreur('Écris un nombre.'); return; }
      if (Math.abs(v - inter.x) <= 0.25 && Math.abs(v - o.veq) <= 0.5) { fini = true; panneau.querySelector('.ti-inter-in').disabled = true; $('val').disabled = true; rendre(); api.reussi(); return; }
      api.erreur(`Lis l'abscisse du point d'intersection (sur l'axe des V)${NB}: tu dois trouver ≈ ${fmt(+inter.x.toFixed(1))} mL.`);
    };
    panneau.querySelector('.ti-inter-in').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('val').click(); } });
    return {
      rendre,
      montrer() {
        const R = droitesCond(o.pts(), o.veq);
        D = [[[0.5, R.d1.a * 0.5 + R.d1.b], [R.x + 1.5, R.d1.a * (R.x + 1.5) + R.d1.b]], [[R.x - 1.5, R.d2.a * (R.x - 1.5) + R.d2.b], [o.xMax - 0.5, R.d2.a * (o.xMax - 0.5) + R.d2.b]]];
        inter = { x: R.x, y: R.y }; ok = true; fini = true;
        $('c').innerHTML = ''; $('ver').closest('.er-actions').hidden = true; rendre();
      },
    };
  }

  // partie « perso » de TI.question : nuage de points σ = f(V) et les deux droites à poignées
  function partieIntersection(P, veq, o) {
    o = o || {};
    const yMax0 = Math.max.apply(null, P.map(p => p[1]));
    const pas = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(k => yMax0 * 1.1 / k <= 10) || 1000;
    const Y = Object.assign({ nom: 'σ (mS·m<tspan font-size="8" dy="-4">−1</tspan><tspan dy="4">)</tspan>', min: 0, max: Math.ceil(yMax0 * 1.1 / pas) * pas, pas, dec: 0 }, o.y);
    const xMax = 20, g = {};
    let W = 600, H = 360;
    // taille du dessin : celle de l'écran sur téléphone (textes à 12 px), 600 × 360 sinon
    const taille = l => { if (l && l < 560) { W = Math.max(280, Math.round(l)); H = Math.round(W * .95); } Object.assign(g, { x0: W < 560 ? 40 : 56, x1: W - 16, y0: H - 40, y1: 16 }); };
    g.X = v => g.x0 + v / xMax * (g.x1 - g.x0); g.Y = y => g.y0 - (y - Y.min) / (Y.max - Y.min) * (g.y0 - g.y1);
    g.Xi = x => (x - g.x0) / (g.x1 - g.x0) * xMax; g.Yi = y => Y.min + (g.y0 - y) / (g.y0 - g.y1) * (Y.max - Y.min);
    return { type: 'perso', q: o.q || 'Place les deux droites (fais glisser leurs extrémités), puis lis V<sub>éq</sub> à leur intersection.',
      correction: `<p>Les deux droites se coupent à V<sub>éq</sub> ≈ ${fmt(veq, 1)} mL.</p>`,
      monter(z, api) {
        z.innerHTML = '<div class="ti-inter"></div>';
        taille(z.firstChild.clientWidth);
        z.innerHTML = `<div class="ti-inter"><svg viewBox="0 0 ${W} ${H}" class="ti-graphe ti-dr-svg" role="img" aria-label="σ en fonction de V : deux droites à placer"></svg><div data-a="p"></div></div>`;
        const svg = z.querySelector('svg');
        let s = '';
        for (let v = 0; v <= xMax; v += 2) s += `<line x1="${f1(g.X(v))}" x2="${f1(g.X(v))}" y1="${g.y1}" y2="${g.y0}" stroke="${COUL.grille}"/>` + txt(g.X(v), g.y0 + 16, fmt(v), { a: 'middle', t: 12 });
        for (let y = Y.min; y <= Y.max + 1e-9; y += Y.pas) s += `<line x1="${g.x0}" x2="${g.x1}" y1="${f1(g.Y(y))}" y2="${f1(g.Y(y))}" stroke="${COUL.grille}"/>` + txt(g.x0 - 6, g.Y(y) + 4, fmt(y), { a: 'end', t: 12 });
        s += `<line x1="${g.x0}" x2="${g.x1}" y1="${g.y0}" y2="${g.y0}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${g.x0}" x2="${g.x0}" y1="${g.y0}" y2="${g.y1}" stroke="${ENCRE}" stroke-width="1.5"/>`;
        s += txt(g.x1, g.y0 + 32, 'V (mL)', { a: 'end', t: 12, g: 700, c: ENCRE }) + txt(g.x0 + 6, g.y1 + 14, Y.nom, { t: 12, g: 700, c: ENCRE });
        const clip = 'ti-dr-clip' + Math.random().toString(36).slice(2, 8);
        s += `<clipPath id="${clip}"><rect x="${g.x0}" y="${g.y1}" width="${g.x1 - g.x0}" height="${g.y0 - g.y1}"/></clipPath>`;
        P.forEach(p => { s += `<circle cx="${f1(g.X(p[0]))}" cy="${f1(g.Y(p[1]))}" r="4" fill="${COUL.courbe}"/>`; });
        s += `<g clip-path="url(#${clip})" data-c="l"></g><g data-c="p"></g>`;
        svg.innerHTML = s;
        const C = { lignes: svg.querySelector('[data-c="l"]'), poignees: svg.querySelector('[data-c="p"]') };
        const outil = droitesPoignees({ svg, couches: () => C, geo: () => g, pts: () => P, veq, xMax, yMin: Y.min, yMax: Y.max, panneau: z.querySelector('[data-a="p"]'), api });
        outil.rendre();
        return { montrer: outil.montrer };
      } };
  }

  /* ---------- animation : pourquoi la dérivée a cette forme (cours 2b) ----------
     En haut : pH = f(V) et la tangente au point de la courbe d'abscisse V (curseur, ou glisser sur le graphique).
     En bas : dpH/dV = f(V) ; « Reporter » y place le point (V ; coefficient directeur de la tangente).
     Deux titrages : un acide (le pH augmente, maximum) ou une base (le pH diminue, minimum).
     Coefficient directeur calculé comme un logiciel sur des mesures tous les 0,2 mL : (pH(V + 0,1) − pH(V − 0,1)) / 0,2. */
  function animDerivee(zone) {
    const CAS = { acide: { id: 'HCl-soude', nom: 'Titrer un acide (le pH augmente)' }, base: { id: 'ammoniaque-HCl', nom: 'Titrer une base (le pH diminue)' } };
    let cas = 'acide', f = null, V = 4, pts = [], dMax = 30, prise = false, W = 0;
    zone.innerHTML = `<div class="ti-ad">
      <div class="ti-ts-ps" role="group" aria-label="Titrage">${Object.keys(CAS).map(k => `<button type="button" class="ti-ts-p" data-cas="${k}">${CAS[k].nom}</button>`).join('')}</div>
      <p class="ti-petit" data-a="titre"></p>
      <div class="ti-ad-fig"></div>
      <label class="ti-ad-curseur">V = <b data-a="v"></b> <input type="range" min="0" max="20" step="0.1" aria-label="Volume versé V (mL)"></label>
      <p class="ti-ad-val" data-a="d"></p>
      <div class="er-actions"><button type="button" class="btn-primary" data-a="rep">Reporter la dérivée sur le graphique du bas</button><button type="button" class="btn-small" data-a="eff">Effacer les points</button></div>
      <p class="ti-petit" data-a="msg"></p></div>`;
    const Q = k => zone.querySelector(`[data-a="${k}"]`), cadre = zone.querySelector('.ti-ad-fig'), curseur = zone.querySelector('input[type="range"]');
    const d = v => (f(Math.min(20, v + 0.1)) - f(Math.max(0, v - 0.1))) / (Math.min(20, v + 0.1) - Math.max(0, v - 0.1));
    let G = null;
    function dessiner() {
      W = Math.max(280, Math.min(640, Math.round(cadre.clientWidth || 600)));
      const h1 = Math.round(Math.min(260, W * 0.45)), h2 = Math.round(Math.min(220, W * 0.38)), H = h1 + h2 + 64;
      const x0 = 48, x1 = W - 14, X = v => x0 + v / 20 * (x1 - x0);
      const p1 = { y1: 14, y0: 14 + h1 }, p2 = { y1: h1 + 44, y0: h1 + 44 + h2 };
      const Yp = y => p1.y0 - y / 14 * (p1.y0 - p1.y1);
      const dmin = cas === 'acide' ? 0 : -dMax, dmax = cas === 'acide' ? dMax : 0;
      const Yd = y => p2.y0 - (y - dmin) / (dmax - dmin) * (p2.y0 - p2.y1);
      G = { X, Xi: x => (x - x0) / (x1 - x0) * 20, x0, x1, p1 };
      let s = '';
      // quadrillages
      for (let v = 0; v <= 20; v += 2) {
        s += `<line x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${p1.y1}" y2="${p1.y0}" stroke="${COUL.grille}"/><line x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${p2.y1}" y2="${p2.y0}" stroke="${COUL.grille}"/>`;
        s += txt(X(v), p2.y0 + 15, fmt(v), { a: 'middle', t: 11 });
      }
      for (let y = 0; y <= 14; y += 2) s += `<line x1="${x0}" x2="${x1}" y1="${f1(Yp(y))}" y2="${f1(Yp(y))}" stroke="${COUL.grille}"/>` + txt(x0 - 6, Yp(y) + 4, fmt(y), { a: 'end', t: 11 });
      const pasD = dMax / 5;
      for (let y = dmin; y <= dmax + 1e-9; y += pasD) s += `<line x1="${x0}" x2="${x1}" y1="${f1(Yd(y))}" y2="${f1(Yd(y))}" stroke="${COUL.grille}"/>` + txt(x0 - 6, Yd(y) + 4, fmt(Math.round(y)), { a: 'end', t: 11 });
      s += `<line x1="${x0}" x2="${x1}" y1="${p1.y0}" y2="${p1.y0}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${x0}" x2="${x0}" y1="${p1.y0}" y2="${p1.y1}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += `<line x1="${x0}" x2="${x1}" y1="${f1(Yd(0))}" y2="${f1(Yd(0))}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${x0}" x2="${x0}" y1="${p2.y0}" y2="${p2.y1}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += txt(x0 + 6, p1.y1 + 12, 'pH', { t: 11, g: 700, c: ENCRE }) + txt(x0 + 6, (cas === 'acide' ? p2.y1 : p2.y0 - 4) + 12 - (cas === 'acide' ? 0 : 12), 'dpH/dV (mL<tspan font-size="8" dy="-4">−1</tspan><tspan dy="4">)</tspan>', { t: 11, g: 700, c: ENCRE });
      s += txt(x1, p2.y0 + 30, 'V (mL)', { a: 'end', t: 11, g: 700, c: ENCRE });
      // courbe pH = f(V)
      const clip = 'ti-ad-c' + Math.random().toString(36).slice(2, 7);
      s += `<clipPath id="${clip}"><rect x="${x0}" y="${p1.y1}" width="${x1 - x0}" height="${p1.y0 - p1.y1}"/></clipPath>`;
      s += `<polyline points="${points(f, 0, 20, 0.05).map(p => `${f1(X(p[0]))},${f1(Yp(p[1]))}`).join(' ')}" fill="none" stroke="${COUL.courbe}" stroke-width="2.4"/>`;
      // tangente au point d'abscisse V (segment de longueur fixe à l'écran)
      const kx = (x1 - x0) / 20, ky = (p1.y0 - p1.y1) / 14, m = d(V);
      let ux = kx, uy = -m * ky; const n = Math.hypot(ux, uy); ux /= n; uy /= n;
      const cx = X(V), cy = Yp(f(V)), L = Math.min(170, W * 0.3);
      s += `<g clip-path="url(#${clip})"><line x1="${f1(cx - ux * L)}" y1="${f1(cy - uy * L)}" x2="${f1(cx + ux * L)}" y2="${f1(cy + uy * L)}" stroke="${COUL.constr}" stroke-width="2.4"/></g>`;
      s += `<line x1="${f1(cx)}" x2="${f1(cx)}" y1="${f1(cy)}" y2="${p2.y0}" stroke="${COUL.constr}" stroke-width="1" stroke-dasharray="3 4"/>`;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="18" fill="transparent" class="ti-ad-prise"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="7" fill="${COUL.constr}" stroke="#ffffff" stroke-width="2" pointer-events="none"/>`;
      // points reportés de la dérivée
      pts.slice().sort((a, b) => a[0] - b[0]).forEach(p => {
        const y = Math.max(dmin, Math.min(dmax, p[1]));
        s += `<circle cx="${f1(X(p[0]))}" cy="${f1(Yd(y))}" r="4.5" fill="${COUL.bur}"/>`;
      });
      if (pts.length >= 2) {
        const P = pts.slice().sort((a, b) => a[0] - b[0]);
        s += `<polyline points="${P.map(p => `${f1(X(p[0]))},${f1(Yd(p[1]))}`).join(' ')}" fill="none" stroke="${COUL.bur}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      }
      cadre.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:${W}px" class="ti-graphe ti-ad-svg" role="img" aria-label="Courbe pH = f(V) avec la tangente au point V, et courbe de la dérivée">${s}</svg>`;
      Q('v').textContent = `${fmt(V, 1)} mL`;
      Q('d').innerHTML = `Coefficient directeur de la tangente${NB}: <b>${fmt(+m.toFixed(m > -1 && m < 1 ? 2 : 1))} mL<sup>−1</sup></b> = valeur de la dérivée dpH/dV en V = ${fmt(V, 1)} mL.`;
    }
    function choisir(k) {
      cas = k; f = modele(CAS[k].id).pH; pts = [];
      dMax = Math.ceil(Math.max(...points(v => Math.abs(d(v)), 0, 20, 0.1).map(p => p[1])) / 5) * 5;
      zone.querySelectorAll('[data-cas]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cas === k)));
      Q('titre').innerHTML = `${nomTitrage(CAS[k].id)} (V<sub>éq</sub> = 10 mL).`;
      Q('msg').innerHTML = '';
      dessiner();
    }
    function aller(v) { V = Math.round(Math.min(20, Math.max(0, v)) * 10) / 10; curseur.value = V; dessiner(); }
    zone.querySelectorAll('[data-cas]').forEach(b => { b.onclick = () => choisir(b.dataset.cas); });
    curseur.addEventListener('input', () => aller(+curseur.value));
    // glisser le point le long de la courbe (souris ou doigt)
    cadre.addEventListener('pointerdown', ev => {
      if (!ev.target.closest('.ti-ad-prise')) return;
      prise = true; ev.preventDefault();
      try { cadre.setPointerCapture(ev.pointerId); } catch (e) { /* sans capture */ }
    });
    cadre.addEventListener('pointermove', ev => {
      if (!prise) return;
      const svg = cadre.querySelector('svg'), pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      aller(G.Xi(pt.matrixTransform(svg.getScreenCTM().inverse()).x));
    });
    const lacher = () => { prise = false; };
    cadre.addEventListener('pointerup', lacher); cadre.addEventListener('pointercancel', lacher);
    cadre.addEventListener('touchstart', ev => { if (ev.target.closest('.ti-ad-prise')) ev.preventDefault(); }, { passive: false });
    Q('rep').onclick = () => {
      const m = d(V);
      pts = pts.filter(p => Math.abs(p[0] - V) > 1e-9).concat([[V, m]]);
      const P = pts.slice().sort((a, b) => b[1] * (cas === 'acide' ? 1 : -1) - a[1] * (cas === 'acide' ? 1 : -1));
      Q('msg').innerHTML = pts.length < 5 ? `Point reporté. Déplace la tangente et reporte d'autres points, loin du saut puis dans le saut (au moins 5).`
        : `La dérivée est la plus ${cas === 'acide' ? 'grande (maximum)' : 'petite (minimum, valeur négative)'} là où la tangente est la plus raide${NB}: au milieu du saut de pH, en V ≈ ${fmt(P[0][0], 1)} mL. C'est pour cela que V<sub>éq</sub> est l'abscisse de l'extrémum de la dérivée.`;
      dessiner();
    };
    Q('eff').onclick = () => { pts = []; Q('msg').innerHTML = ''; dessiner(); };
    if (window.ResizeObserver) new ResizeObserver(() => { const w = Math.round(cadre.clientWidth); if (w && Math.abs(Math.min(640, w) - W) > 2) dessiner(); }).observe(cadre);
    curseur.value = V;
    choisir('acide');
  }

  /* ---------- petit bécher coloré ---------- */
  function becher(c, o) {
    o = o || {};
    const l = o.l || 70, col = c ? `rgba(${c.r},${c.g},${c.b},${c.a})` : 'rgba(220,236,245,.35)';
    return `<span class="ti-becher"><svg viewBox="0 0 70 70" width="${l}" height="${l}" aria-hidden="true">
      <path d="M12 26 V60 q0 4 4 4 h38 q4 0 4 -4 V26 Z" fill="${col}"/>
      <path d="M10 10 V60 q0 6 6 6 h38 q6 0 6 -6 V10" fill="none" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"/></svg>${o.txt ? `<span>${o.txt}</span>` : ''}</span>`;
  }

  /* ---------- graphique y = f(V) ---------- */
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const GRAPHES = {};
  let nGraphe = 0;
  /* zone de virage d'un indicateur ajoutée sur un graphique pH = f(V) déjà affiché (o.cle de TI.graphe) ;
     ind : indicateur de TI.INDIC ou { bas, haut, court, cB } ; null pour l'enlever */
  function virage(cle, ind) {
    const o = GRAPHES[cle];
    if (!o) return;
    o.virage = ind;
    document.querySelectorAll(`[data-graphe="${cle}"]`).forEach(d => { if (d._redessiner) d._redessiner(); });
  }
  // fabrique : partie « choix de l'indicateur » qui ajoute la zone de virage choisie sur le graphique cle
  const surChoixIndic = (cle, liste) => id => virage(cle, (liste || INDIC)[id]);
  function graphe(o) {
    o = Object.assign({ xMax: 20, xPas: 2, h: 0.6 }, o);
    const Y = Object.assign({ nom: 'pH', min: 0, max: 14, pas: 2 }, o.y);
    if (o.cle === true) o.cle = 'g' + (++nGraphe);
    if (o.cle) GRAPHES[o.cle] = o;
    const html = fig(W => {
      W = Math.min(W, 620);
      const H = Math.round(Math.max(200, Math.min(330, W * o.h)));
      const g = { x0: 50, x1: W - 14, y0: H - 38, y1: 14 };
      const X = v => g.x0 + (v / o.xMax) * (g.x1 - g.x0), Yp = y => g.y0 - (y - Y.min) / (Y.max - Y.min) * (g.y0 - g.y1);
      let s = '';
      // zones horizontales (zone de virage d'un indicateur…)
      (o.bandes || []).forEach(b => {
        s += `<rect x="${g.x0}" y="${f1(Yp(b.a))}" width="${f1(g.x1 - g.x0)}" height="${f1(Yp(b.de) - Yp(b.a))}" fill="${b.coul}" fill-opacity="${b.op || 0.28}"/>`;
        if (b.txt) s += txt(g.x1 - 4, Yp(b.a) + 13, b.txt, { a: 'end', t: 11, c: ENCRE });
      });
      // zone de virage de l'indicateur choisi
      if (o.virage) {
        const v = o.virage, ya = Yp(Math.min(v.haut, Y.max)), yb = Yp(Math.max(v.bas, Y.min));
        s += `<rect x="${g.x0}" y="${f1(ya)}" width="${f1(g.x1 - g.x0)}" height="${f1(yb - ya)}" fill="${v.cB || COUL.bande}" fill-opacity="0.4"/>`;
        s += `<line x1="${g.x0}" x2="${g.x1}" y1="${f1(ya)}" y2="${f1(ya)}" stroke="${COUL.bande}" stroke-width="1.4" stroke-dasharray="5 3"/><line x1="${g.x0}" x2="${g.x1}" y1="${f1(yb)}" y2="${f1(yb)}" stroke="${COUL.bande}" stroke-width="1.4" stroke-dasharray="5 3"/>`;
        s += txt(g.x0 + 6, ya - 4, `zone de virage${NB}: ${v.court} (${v.zone || `${fmt(v.bas, 1)} – ${fmt(v.haut, 1)}`})`, { t: 11, g: 700, c: COUL.bande });
      }
      // quadrillage et graduations
      for (let v = 0; v <= o.xMax + 1e-9; v += o.xPas) {
        s += `<line x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${g.y1}" y2="${g.y0}" stroke="${COUL.grille}" stroke-width="1"/>`;
        s += txt(X(v), g.y0 + 15, fmt(+v.toFixed(2)), { a: 'middle', t: 11 });
      }
      for (let y = Y.min; y <= Y.max + 1e-9; y += Y.pas) {
        s += `<line x1="${g.x0}" x2="${g.x1}" y1="${f1(Yp(y))}" y2="${f1(Yp(y))}" stroke="${COUL.grille}" stroke-width="1"/>`;
        s += txt(g.x0 - 6, Yp(y) + 4, fmt(+y.toFixed(Y.dec != null ? Y.dec : 3)), { a: 'end', t: 11 });
      }
      s += `<line x1="${g.x0}" x2="${g.x1}" y1="${g.y0}" y2="${g.y0}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${g.x0}" x2="${g.x0}" y1="${g.y0}" y2="${g.y1}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += txt(g.x1, g.y0 + 30, 'V (mL)', { a: 'end', t: 11, g: 700, c: ENCRE });
      s += txt(g.x0 + 6, g.y1 + 12, Y.nom, { t: 11, g: 700, c: ENCRE });
      // droites (constructions), coupées au cadre
      const clip = 'ti-gc' + Math.random().toString(36).slice(2, 8);
      s += `<clipPath id="${clip}"><rect x="${g.x0}" y="${g.y1}" width="${g.x1 - g.x0}" height="${g.y0 - g.y1}"/></clipPath><g clip-path="url(#${clip})">`;
      (o.courbes || []).forEach(c => {
        const P = c.pts || points(c.f, 0, o.xMax, o.xMax / 300);
        s += `<polyline points="${P.map(p => `${f1(X(p[0]))},${f1(Yp(p[1]))}`).join(' ')}" fill="none" stroke="${c.coul || COUL.courbe}" stroke-width="${c.ep || 2.4}" stroke-linejoin="round"${c.tirets ? ' stroke-dasharray="6 4"' : ''}/>`;
        if (c.marques) P.forEach(p => { s += `<path d="M${f1(X(p[0]) - 3.5)} ${f1(Yp(p[1]))} h7 M${f1(X(p[0]))} ${f1(Yp(p[1]) - 3.5)} v7" stroke="${c.coul || COUL.courbe}" stroke-width="1.6"/>`; });
      });
      (o.droites || []).forEach(d => { s += `<line x1="${f1(X(d.x1))}" y1="${f1(Yp(d.y1))}" x2="${f1(X(d.x2))}" y2="${f1(Yp(d.y2))}" stroke="${d.coul || COUL.constr}" stroke-width="${d.ep || 1.8}"${d.tirets ? ' stroke-dasharray="6 4"' : ''}/>`; });
      s += '</g>';
      if (o.extra) s += o.extra(X, Yp, g);
      (o.verticales || []).forEach(v => {
        s += `<line x1="${f1(X(v.x))}" x2="${f1(X(v.x))}" y1="${g.y1}" y2="${g.y0}" stroke="${v.coul || COUL.constr}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
        if (v.txt) s += txt(X(v.x) + 4, g.y0 - 6, v.txt, { t: 11, g: 700, c: v.coul || COUL.constr });
      });
      (o.points || []).forEach(p => {
        s += `<circle cx="${f1(X(p.x))}" cy="${f1(Yp(p.y))}" r="4" fill="${p.coul || COUL.constr}"/>`;
        if (p.txt) s += txt(X(p.x) + 7, Yp(p.y) - 6, p.txt, { t: 12, g: 700, c: p.coul || COUL.constr });
      });
      return `<div class="ti-graphe-cadre">${o.titre ? `<p class="ti-graphe-t">${o.titre}</p>` : ''}<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:${W}px" class="ti-graphe" role="img" aria-label="${(o.aria || o.titre || 'Courbe de titrage').replace(/<span class="ti-esp-i"[^>]*>\?<\/span>/g, '').replace(/<[^>]+>/g, '')}">${s}</svg></div>`;
    });
    return o.cle ? html.replace('<div class="ti-fig"', `<div data-graphe="${o.cle}" class="ti-fig"`) : html;
  }

  Object.assign(T, { TITRAGES, nomTitrage, modele, points, graphe, saut, INDIC, leIndic, duIndic, virageIndic, bandesIndicateurs, indicateurAdapte, becher, mesures, tangentesConstr, partieOutil, partieIntersection, droitesPoignees, droitesCond, constrCond, virage, surChoixIndic, animDerivee });
})();
