/* ============================================================
   Figures du cours et de la fiche, et construction du vecteur Δv
   (application « Somme des forces et variation de la vitesse »).
   Chargé après cinematique/modules/vecteurs.js (VEC) et bilan-forces/modules/bf.js (BF).
     FV.fig.opposees(), .perpendiculaires(), .skieur(), .variation()   figures (SVG)
     FV.MVTS                      mouvements dont la vitesse change de direction ou de valeur
     FV.mouvement(m)              trajectoire avec v₁ et v₂ dessinés à leur place (SVG)
     FV.partieDeltaV(m)           l'élève trace Δv de la pointe de v₁ à la pointe de v₂
     FV.partieSens(m)             il en déduit la direction et le sens de Σ F
   Couleurs du dessin : celles de VEC (repère quadrillé).
   ============================================================ */
(function () {
  'use strict';
  const { fleche, nomSVG, texte, trait, pointille, C } = window.VEC;
  const F1 = '#d9480f', F2 = '#1971c2', DV = C.vert;             // mêmes couleurs que les forces dans le quadrillage
  const vec = n => `<span class="vec-nom">${n}</span>`;
  const NB = '\u00a0', SOM = `<span class="fv-nb">Σ${NB}${vec('F')}</span>`;
  const v1 = `<span class="fv-nb">${vec('v')}<sub>1</sub></span>`, v2 = `<span class="fv-nb">${vec('v')}<sub>2</sub></span>`;
  const svg = (w, h, aria, s) => `<svg viewBox="0 0 ${w} ${h}" class="fv-fig" role="img" aria-label="${aria}">${s}</svg>`;
  const quad = (x, y, nx, ny, u) => {
    let s = '';
    for (let i = 0; i <= nx; i++) s += trait(x + i * u, y, x + i * u, y + ny * u, C.grille, 1);
    for (let j = 0; j <= ny; j++) s += trait(x, y + j * u, x + nx * u, y + j * u, C.grille, 1);
    return s;
  };
  const point = (x, y, n, dx, dy) => trait(x - 4, y - 4, x + 4, y + 4, C.encre, 2) + trait(x - 4, y + 4, x + 4, y - 4, C.encre, 2) + (n ? texte(x + dx, y + dy, n, 13, C.encre) : '');
  const SF = (x, y) => texte(x - 11, y, 'Σ', 14, C.encre) + nomSVG('F', x + 3, y, 14, C.encre);

  // F₁ = 4 N vers la gauche, F₂ = 1 N vers la droite
  function opposees() {
    const u = 30, X = 20, G = X + 5 * u;
    let s = quad(X, 24, 7, 5, u);
    s += fleche(G, 24 + u, G - 4 * u, 24 + u, F1, 3) + nomSVG('F_1', G - 2 * u, 24 + u - 8, 14, F1) + fleche(G, 24 + u, G + u, 24 + u, F2, 3, 10) + nomSVG('F_2', G + u * .6, 24 + u - 8, 14, F2) + point(G, 24 + u, 'G', 0, 19);
    // bout à bout : F₂ part de la pointe de F₁ (dessinée juste en dessous pour rester lisible)
    const y = 24 + 3 * u;
    s += fleche(G, y - 6, G - 4 * u, y - 6, F1, 3) + fleche(G - 4 * u, y + 2, G - 3 * u, y + 2, F2, 3, 10) + fleche(G, y + 12, G - 3 * u, y + 12, C.encre, 3) + point(G, y, 'G', 14, 5) + SF(G - 1.2 * u, y + 32);
    return `<figure class="fv-f">${svg(250, 182, 'Deux forces opposées, puis les mêmes mises bout à bout', s)}<figcaption>En haut${NB}: les forces depuis G. En bas${NB}: bout à bout, 4${NB}−${NB}1${NB}=${NB}3${NB}N vers la gauche.</figcaption></figure>`;
  }
  // F₁ = 3 N vers la droite, F₂ = 2 N vers le haut : bout à bout, puis rectangle
  function perpendiculaires() {
    const u = 30, dessin = (X, rect) => {
      const Y = 24, gx = X + u / 2, gy = Y + 2.5 * u + 0, bx = gx + 3 * u, hy = gy - 2 * u;
      let s = fleche(gx, gy, bx, gy, F1, 3) + nomSVG('F_1', gx + 1.5 * u, gy + 20, 14, F1);
      if (rect) s += pointille(gx, hy, bx, hy) + pointille(bx, gy, bx, hy) + fleche(gx, gy, gx, hy, F2, 3) + nomSVG('F_2', gx - 13, gy - u, 14, F2);
      else s += fleche(bx, gy, bx, hy, F2, 3) + nomSVG('F_2', bx + 14, gy - u + 4, 14, F2);
      return s + fleche(gx, gy, bx, hy, C.encre, 3) + SF(gx + 1.1 * u, gy - 1.3 * u) + point(gx, gy, 'G', -2, 19);
    };
    return `<figure class="fv-f">${svg(300, 130, 'Deux forces perpendiculaires : bout à bout à gauche, diagonale du rectangle à droite', dessin(6, false) + dessin(170, true))}<figcaption>À gauche${NB}: bout à bout. À droite${NB}: la diagonale du rectangle. La somme est la même.</figcaption></figure>`;
  }
  // skieur sans frottement (dessin de « Bilan des forces ») : P et R_N mis bout à bout, Σ F et Δv le long de la pente
  function skieur() {
    const s = BF.SITUATIONS.skieurSans, a = 25 * Math.PI / 180, G = [178.6, 116.2], P = 116, ux = Math.cos(a), uy = Math.sin(a), L = P * uy;
    const f = [G[0] + L * ux, G[1] + L * uy], d = [262, 122];
    const d2 = pointille(G[0], G[1] + P, f[0], f[1], F2, 2) + fleche(G[0], G[1], f[0], f[1], C.encre, 3.4) + SF(f[0] + 14, f[1] - 6) + fleche(d[0], d[1], d[0] + 58 * ux, d[1] + 58 * uy, DV, 3.4) + nomSVG('Δv', d[0] + 40, d[1] - 2, 15, DV);
    return `<figure class="fv-f">${BF.sceneRemplie(s, { dessus: d2 })}<figcaption>En pointillés${NB}: ${vec('R')}<sub>N</sub> reportée au bout de ${vec('P')}. ${SOM} et ${vec('Δv')} sont parallèles à la pente, vers le bas.</figcaption></figure>`;
  }

  // ── mouvements : v₁ et v₂ en carreaux ; dessin 320 × h px ──
  // pts : positions (px) et i : rangs de v₁ et v₂ ; ou cercle [cx, cy, r] : arc parcouru dans le sens direct
  const para = (x0, y0, vx, vy, n, g) => Array.from({ length: n }, (_, i) => [x0 + vx * i, y0 - vy * i + g * i * i / 2]);
  const MVTS = [
    { id: 'virage', enonce: `Une voiture prend un virage à gauche, à vitesse constante (vue de dessus).`, v1: [4, 2], v2: [2, 4], h: 190, cercle: [130, 40, 125], bon: 'vers l\'intérieur du virage', faux: 'vers l\'extérieur du virage',
      fin: `La valeur de la vitesse ne change pas, mais sa direction change${NB}: ${vec('Δv')} n'est pas nul.` },
    { id: 'fil', enonce: `Une bille attachée à un fil tourne en rond sur une table, à vitesse constante (vue de dessus).`, v1: [-2, 4], v2: [-4, 2], h: 200, cercle: [165, 168, 118], bon: 'vers le centre du cercle', faux: 'vers l\'extérieur du cercle',
      fin: `C'est le fil qui tire la bille vers le centre.` },
    { id: 'montee', enonce: `Un ballon est lancé en l'air${NB}; on néglige la force de l'air. Il monte encore.`, v1: [3, 4], v2: [3, 2], h: 200,
      pts: para(26, 170, 26, 130 / 3, 11, 26 / 3), i: [1, 3], bon: 'verticale, vers le bas', faux: 'verticale, vers le haut',
      fin: `Seul le poids s'exerce${NB}: ${SOM}${NB}=${NB}${vec('P')}.` },
    { id: 'descente', enonce: `Un ballon est lancé en l'air${NB}; on néglige la force de l'air. Il redescend.`, v1: [3, -1], v2: [3, -4], h: 200,
      pts: para(26, 170, 26, 130 / 3, 11, 26 / 3), i: [6, 9], bon: 'verticale, vers le bas', faux: 'verticale, vers le haut',
      fin: `Seul le poids s'exerce${NB}: ${SOM}${NB}=${NB}${vec('P')}.` },
    { id: 'rebond', enonce: `Une balle rebondit sur le sol${NB}: ${v1} juste avant le choc, ${v2} juste après.`, v1: [3, -3], v2: [3, 2], h: 185, k: 9,
      pts: [[52, 53], [76, 75], [100, 98], [124, 122], [148, 146], [172, 130], [196, 115], [220, 103], [244, 94]], i: [3, 5], sol: 152, bon: 'verticale, vers le haut', faux: 'verticale, vers le bas',
      fin: `Pendant le choc, le sol pousse la balle vers le haut, plus fort que le poids.` },
  ];
  function mouvement(m) {
    const k = m.k || 13;                           // px par carreau de vitesse
    let pts = m.pts, I = m.i, s = '';
    if (m.cercle) {
      // arc de cercle : positions régulières, v₁ et v₂ tangents aux points 2 et 4
      const [cx, cy, r] = m.cercle, ang = v => Math.atan2(v[1], v[0]) - Math.PI / 2, a1 = ang(m.v1), pas = (ang(m.v2) - a1) / 2;
      pts = [-2, -1, 0, 1, 2, 3, 4].map(n => [cx + r * Math.cos(a1 + n * pas), cy - r * Math.sin(a1 + n * pas)]);
      I = [2, 4];
      const f = z => z.toFixed(1);
      s += `<path d="M${pts[0].map(f)} A${r},${r} 0 0 0 ${pts[6].map(f)}" fill="none" stroke="${C.grille}" stroke-width="${m.id === 'virage' ? 26 : 3}" stroke-linecap="round"/>`;
      if (m.id === 'fil') s += pointille(cx, cy, pts[2][0], pts[2][1]) + pointille(cx, cy, pts[4][0], pts[4][1]) + point(cx, cy, 'centre', -4, 20);
    }
    const P = I.map(q => pts[q]);
    if (m.sol) s += trait(20, m.sol + 6, 300, m.sol + 6, C.encre2, 2) + texte(292, m.sol + 24, 'sol', 13, C.encre2, 'end');
    pts.forEach(p => { s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${C.encre3}"/>`; });
    P.forEach((p, j) => {
      const v = j ? m.v2 : m.v1, c = j ? F2 : F1, L = Math.hypot(v[0], v[1]), x = p[0] + v[0] * k, y = p[1] - v[1] * k;
      const cote = m.cercle ? 1 : -1;   // nom de l'autre côté de la trajectoire
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${c}"/>` + fleche(p[0], p[1], x, y, c, 3, 11) + nomSVG('v_' + (j + 1), x + cote * v[1] / L * 14 + v[0] / L * 6, y + cote * v[0] / L * 14 - v[1] / L * 6 + 6, 15, c);
    });
    return `<div class="bf-sc-cadre fv-mvt">${svg(320, m.h, 'Positions successives du système, avec les vecteurs vitesse v1 et v2', s)}</div>`;
  }

  // repère où v₁ et v₂ partent du même point O ; dv : true, Δv déjà tracé (figure)
  function repere(zone, m, dv) {
    const D = [m.v2[0] - m.v1[0], m.v2[1] - m.v1[1]], xs = [0, m.v1[0], m.v2[0]], ys = [0, m.v1[1], m.v2[1]];
    const marge = dv ? 1 : 2;
    // noms à l'extérieur du triangle : du côté opposé au troisième sommet (en carreaux)
    const dehors = (a, b, autre) => { const L = Math.hypot(a, b), n = [-b / L, a / L], s = n[0] * autre[0] + n[1] * autre[1] > 0 ? -.62 : .62; return [n[0] * s, n[1] * s]; };
    const v = { nom: 'Δv', dep: m.v1, coord: D };
    return new window.VEC.Repere(zone, { xmin: Math.min(...xs) - marge, xmax: Math.max(...xs) + marge, ymin: Math.min(...ys) - marge, ymax: Math.max(...ys) + marge, axes: false, unitaires: false, mode: dv ? 'aucun' : 'mixte',
      largeurMax: dv ? 230 : 340, points: [{ nom: 'O', x: 0, y: 0, dx: -10, dy: 14 }], aria: 'Quadrillage : v1 et v2 dessinés depuis le même point O',
      vecteurs: [{ nom: 'v_1', dep: [0, 0], coord: m.v1, fixe: true, coul: F1, nomPos: dehors(...m.v1, m.v2) }, { nom: 'v_2', dep: [0, 0], coord: m.v2, fixe: true, coul: F2, nomPos: dehors(...m.v2, m.v1) }, dv ? Object.assign(v, { fixe: true, coul: DV, nomPos: dehors(...D, [-m.v1[0], -m.v1[1]]) }) : v] });
  }
  function partieDeltaV(m) {
    const D = [m.v2[0] - m.v1[0], m.v2[1] - m.v1[1]];
    return { type: 'perso', q: `Les deux vecteurs vitesse sont reportés depuis un même point O. Trace ${vec('Δv')}${NB}=${NB}${v2} − ${v1} depuis la pointe de ${v1}, puis valide.`,
      solution: `<p>${vec('Δv')} va de la pointe de ${v1} à la pointe de ${v2}${NB}:<br>${v1} + ${vec('Δv')}${NB}=${NB}${v2}.</p>`,
      monter(zone, api) {
        const rep = repere(zone, m), b = document.createElement('div');
        b.className = 'er-actions ph-actions-partie';
        b.innerHTML = '<button type="button" class="btn-primary">Valider</button>';
        zone.appendChild(b);
        const fermer = () => b.remove();
        b.firstChild.onclick = () => {
          if (api.fini()) return;
          const v = rep.vs[2];
          if (!v.fin || (v.fin[0] === m.v1[0] && v.fin[1] === m.v1[1])) { api.message(`Trace d'abord ${vec('Δv')} depuis la pointe de ${v1}.`); return; }
          const d = [v.fin[0] - m.v1[0], v.fin[1] - m.v1[1]];
          if (d[0] === D[0] && d[1] === D[1]) { v.etat = 'ok'; v.bloque = true; rep.verrou = true; rep.dessiner(); fermer(); api.reussi(); return; }
          v.etat = 'ko'; rep.dessiner();
          api.erreur(d[0] === m.v2[0] && d[1] === m.v2[1] ? `Tu as tracé ${v1} + ${v2}. Ici on cherche ce qu'il faut <b>ajouter</b> à ${v1} pour obtenir ${v2}.`
            : d[0] === -m.v1[0] && d[1] === -m.v1[1] ? `Tu es revenu en O${NB}: ${vec('Δv')} se termine à la pointe de ${v2}.`
              : d[0] * D[1] === d[1] * D[0] && d[0] * D[0] + d[1] * D[1] > 0 ? `La direction et le sens sont justes, pas la longueur${NB}: arrête-toi à la pointe de ${v2}.`
                : d[0] === -D[0] && d[1] === -D[1] ? `Le sens est inversé${NB}: ${vec('Δv')} va de ${v1} <b>vers</b> ${v2}.`
                  : `${vec('Δv')} va de la pointe de ${v1} à la pointe de ${v2}.`);
        };
        return { montrer() { rep.montrer(); fermer(); } };
      } };
  }
  const MVT = `La force n'indique pas le sens du mouvement, mais celui de la <b>variation</b> de vitesse ${vec('Δv')}.`;
  function partieSens(m) {
    const { o } = BF;
    return { type: 'choix', q: `Comment est dirigée la somme des forces ${SOM}${NB}?`, bonne: 'bon', colonne: true,
      options: BF.melanger([o('bon', m.bon), o('avant', 'dans le sens du mouvement'), o('faux', m.faux)]).concat([o('nulle', 'elle est nulle')]),
      indices: { avant: MVT, faux: `Regarde ${vec('Δv')} que tu viens de tracer${NB}: ${SOM} a le même sens.`,
        nulle: `${vec('Δv')} n'est pas nul${NB}: la vitesse change, donc ${SOM} n'est pas nulle.` },
      solution: `<p>${SOM} a la même direction et le même sens que ${vec('Δv')}${NB}: ${m.bon}.<br>${m.fin}</p>` };
  }
  // figure : construction de Δv pour le virage (élément à remplir après insertion dans la page)
  function variation() {
    const m = MVTS[0];
    return `<figure class="fv-f fv-dv">${mouvement(m)}<div data-fv-dv></div><figcaption>${v1} et ${v2} reportés depuis un même point O${NB}: ${vec('Δv')} va de la pointe de ${v1} à celle de ${v2}. Ici, vers l'intérieur du virage.</figcaption></figure>`;
  }
  const poser = racine => racine.querySelectorAll('[data-fv-dv]').forEach(z => { if (!z.firstChild) repere(z, MVTS[0], true); });

  Object.assign(window.FV, { fig: { opposees, perpendiculaires, skieur, variation }, poser, MVTS, MVT, mouvement, partieDeltaV, partieSens });
})();
