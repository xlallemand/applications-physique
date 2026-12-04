/* ============================================================
   Courbes de titrage de l'application « Titrages » (espace de noms TI)

   TI.TITRAGES                   titrages types (configurations de TITRAGE.chimie.creer) :
                                 pH-métriques, conductimétriques et colorimétriques
   TI.modele(id, o)              modèle TITRAGE.chimie du titrage id (o : veq, indicateur… à la place des valeurs du titrage)
   TI.points(f, V0, V1, pas)     [[V, f(V)]…]
   TI.graphe(o)                  emplacement HTML d'un graphique y = f(V) (TI.fig : redessiné à la largeur disponible)
     o = { xMax, xPas, y: { nom, min, max, pas, dec }, h (rapport hauteur / largeur),
           courbes: [{ pts | f, coul, ep, tirets }], bandes: [{ de, a, coul, txt }] (zones horizontales : virage),
           droites: [{ x1, y1, x2, y2, coul, tirets }], verticales: [{ x, txt, coul }], points: [{ x, y, txt }],
           extra(X, Y, g) → SVG en plus (constructions qui dépendent de l'échelle), titre, aria }
   TI.saut(id, o)                { de, a, pHeq } : pH à V_éq − 0,2 mL et V_éq + 0,2 mL (rangés), pH à l'équivalence
   TI.INDIC                      indicateurs colorés : nom, zone de virage, noms des couleurs, couleurs (rgba)
   TI.indicateurAdapte(id)       indicateur dont la zone de virage est dans le saut et le plus près du pH à l'équivalence
   TI.mesures(f, veq, vFin)      mesures « comme en TP » pour TITRAGE.courbe : [[V en dixièmes de mL, y]…]
                                 (pas de 1 mL, 0,2 mL près du saut)
   TI.tangentesConstr(f, veq)    construction des tangentes : pente, ordonnées à l'origine, point E
   TI.partieOutil(f, veq, methode, o)  partie 'perso' de TI.question : méthode des tangentes ou dérivée
                                 de TITRAGE (methode : 'tangentes' | 'derivee'), sur la courbe y = f(V)
   TI.partieIntersection(pts, veq, o)  partie 'perso' : l'élève touche deux points pour chaque droite,
                                 l'intersection est tracée, il lit V_éq (o : y, q)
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
    const v1 = Math.max(1, veq - 4), m = derivee(f, v1);
    // point après le saut où la pente est la même
    let v2 = veq + 1, best = Infinity;
    for (let v = veq + 0.5; v <= 2 * veq; v += 0.01) { const d = Math.abs(derivee(f, v) - m); if (d < best) { best = d; v2 = v; } }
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
      correction: o.correction || `<p>V<sub>éq</sub> ≈ ${fmt(veq, 1)} mL.</p>`,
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

  /* ---------- intersection de deux droites (conductimétrie) ---------- */
  function partieIntersection(P, veq, o) {
    o = o || {};
    const yMax0 = Math.max.apply(null, P.map(p => p[1]));
    const pas = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(k => yMax0 * 1.1 / k <= 10) || 1000;
    const Y = Object.assign({ nom: 'σ (mS·m<tspan font-size="8" dy="-4">−1</tspan><tspan dy="4">)</tspan>', min: 0, max: Math.ceil(yMax0 * 1.1 / pas) * pas, pas, dec: 0 }, o.y);
    const W = 600, H = 360, g = { x0: 56, x1: W - 16, y0: H - 40, y1: 16 }, xMax = 20;
    const X = v => g.x0 + v / xMax * (g.x1 - g.x0), Yp = y => g.y0 - (y - Y.min) / (Y.max - Y.min) * (g.y0 - g.y1);
    return { type: 'perso', q: o.q || 'Trace les deux droites (touche deux points pour chacune), puis lis V<sub>éq</sub> à leur intersection.',
      correction: `<p>Les deux droites se coupent à V<sub>éq</sub> ≈ ${fmt(veq, 1)} mL.</p>`,
      monter(z, api) {
        z.innerHTML = `<div class="ti-inter"><svg viewBox="0 0 ${W} ${H}" class="ti-graphe" role="img" aria-label="σ en fonction de V : touche deux points par droite"></svg>
          <p class="ti-petit" data-a="c">Droite 1${NB}: touche deux points <b>avant</b> la cassure.</p>
          <div class="ti-inter-v" hidden><span>V<sub>éq</sub> =</span> <input type="text" inputmode="decimal" class="ti-inter-in" aria-label="V éq en mL"> mL
            <button type="button" class="btn-primary">Valider</button> <button type="button" class="btn-small" data-a="raz">Recommencer les droites</button></div></div>`;
        const svg = z.querySelector('svg'), cons = z.querySelector('[data-a="c"]'), bloc = z.querySelector('.ti-inter-v');
        let choix = [], droites = [], inter = null, fini = false;
        function dessiner() {
          let s = '';
          for (let v = 0; v <= xMax; v += 2) s += `<line x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${g.y1}" y2="${g.y0}" stroke="${COUL.grille}"/>` + txt(X(v), g.y0 + 16, fmt(v), { a: 'middle', t: 12 });
          for (let y = Y.min; y <= Y.max + 1e-9; y += Y.pas) s += `<line x1="${g.x0}" x2="${g.x1}" y1="${f1(Yp(y))}" y2="${f1(Yp(y))}" stroke="${COUL.grille}"/>` + txt(g.x0 - 6, Yp(y) + 4, fmt(y), { a: 'end', t: 12 });
          s += `<line x1="${g.x0}" x2="${g.x1}" y1="${g.y0}" y2="${g.y0}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${g.x0}" x2="${g.x0}" y1="${g.y0}" y2="${g.y1}" stroke="${ENCRE}" stroke-width="1.5"/>`;
          s += txt(g.x1, g.y0 + 32, 'V (mL)', { a: 'end', t: 12, g: 700, c: ENCRE }) + txt(g.x0 + 6, g.y1 + 14, Y.nom, { t: 12, g: 700, c: ENCRE });
          s += `<clipPath id="ti-inter-clip"><rect x="${g.x0}" y="${g.y1}" width="${g.x1 - g.x0}" height="${g.y0 - g.y1}"/></clipPath><g clip-path="url(#ti-inter-clip)">`;
          droites.forEach(d => { s += `<line x1="${f1(X(0))}" y1="${f1(Yp(d.b))}" x2="${f1(X(xMax))}" y2="${f1(Yp(d.a * xMax + d.b))}" stroke="${COUL.constr}" stroke-width="2"/>`; });
          s += '</g>';
          if (inter) s += `<line x1="${f1(X(inter.x))}" x2="${f1(X(inter.x))}" y1="${f1(Yp(inter.y))}" y2="${g.y0}" stroke="${COUL.constr}" stroke-dasharray="5 4" stroke-width="1.6"/><circle cx="${f1(X(inter.x))}" cy="${f1(Yp(inter.y))}" r="5" fill="${COUL.constr}"/>`;
          P.forEach((p, i) => {
            const pris = choix.indexOf(i) >= 0;
            s += `<g data-i="${i}" style="cursor:pointer"><circle cx="${f1(X(p[0]))}" cy="${f1(Yp(p[1]))}" r="14" fill="transparent"/>
              <circle cx="${f1(X(p[0]))}" cy="${f1(Yp(p[1]))}" r="${pris ? 6 : 4}" fill="${pris ? COUL.constr : COUL.courbe}"/></g>`;
          });
          svg.innerHTML = s;
        }
        function droite(i, j) { const a = (P[j][1] - P[i][1]) / (P[j][0] - P[i][0]); return { a, b: P[i][1] - a * P[i][0] }; }
        svg.addEventListener('click', e => {
          if (fini || droites.length === 2) return;
          const gI = e.target.closest('[data-i]');
          if (!gI) return;
          const i = +gI.dataset.i;
          if (choix.indexOf(i) >= 0) return;
          const cote = P[i][0] < veq ? 'avant' : 'apres', voulu = droites.length ? 'apres' : 'avant';
          if (cote !== voulu) { api.erreur(voulu === 'avant' ? 'La première droite passe par les points <b>avant</b> la cassure (avant l\'équivalence).' : 'La deuxième droite passe par les points <b>après</b> la cassure.'); return; }
          if (Math.abs(P[i][0] - veq) < 1) { api.erreur('Ce point est trop près de l\'équivalence (zone arrondie)${NB}: choisis-en un plus loin, bien aligné avec les autres.'.replace('${NB}', NB)); return; }
          api.effacer();
          choix.push(i);
          if (choix.length === 2) {
            droites.push(droite(choix[0], choix[1])); choix = [];
            cons.innerHTML = droites.length === 1 ? `Droite 2${NB}: touche deux points <b>après</b> la cassure.` : `Lis l'abscisse du point d'intersection.`;
            if (droites.length === 2) {
              const [d1, d2] = droites, x = (d2.b - d1.b) / (d1.a - d2.a);
              inter = { x, y: d1.a * x + d1.b };
              bloc.hidden = false;
            }
          }
          dessiner();
        });
        z.querySelector('[data-a="raz"]').onclick = () => { if (fini) return; choix = []; droites = []; inter = null; bloc.hidden = true; cons.innerHTML = `Droite 1${NB}: touche deux points <b>avant</b> la cassure.`; api.effacer(); dessiner(); };
        z.querySelector('.btn-primary').onclick = () => {
          if (fini) return;
          const v = T.lire(z.querySelector('.ti-inter-in').value);
          if (isNaN(v)) { api.erreur('Écris un nombre.'); return; }
          if (Math.abs(v - inter.x) <= 0.25 && Math.abs(v - veq) <= 0.5) { fini = true; z.querySelector('.ti-inter-in').disabled = true; api.reussi(); return; }
          api.erreur(`Lis l'abscisse du point d'intersection (sur l'axe des V)${NB}: tu dois trouver ≈ ${fmt(+inter.x.toFixed(1))} mL.`);
        };
        dessiner();
        return { montrer() { fini = true; const [i1, i2] = [P.findIndex(p => p[0] >= 1), P.findIndex(p => p[0] >= veq - 3)], [j1, j2] = [P.findIndex(p => p[0] >= veq + 3), P.length - 1];
          droites = [droite(i1, i2), droite(j1, j2)]; const [d1, d2] = droites, x = (d2.b - d1.b) / (d1.a - d2.a); inter = { x, y: d1.a * x + d1.b }; choix = []; cons.innerHTML = ''; dessiner(); } };
      } };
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
  function graphe(o) {
    o = Object.assign({ xMax: 20, xPas: 2, h: 0.6 }, o);
    const Y = Object.assign({ nom: 'pH', min: 0, max: 14, pas: 2 }, o.y);
    return fig(W => {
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
      return `<div class="ti-graphe-cadre">${o.titre ? `<p class="ti-graphe-t">${o.titre}</p>` : ''}<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:${W}px" class="ti-graphe" role="img" aria-label="${o.aria || o.titre || 'Courbe de titrage'}">${s}</svg></div>`;
    });
  }

  Object.assign(T, { TITRAGES, modele, points, graphe, saut, INDIC, indicateurAdapte, becher, mesures, tangentesConstr, partieOutil, partieIntersection });
})();
