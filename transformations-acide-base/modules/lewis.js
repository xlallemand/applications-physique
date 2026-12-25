/* ============================================================
   Schémas de Lewis et polarisation (application « Transformations acide-base »)
   À charger après tab.js ; styles tab-lw… de tab.css.

   Le moteur partagé ORGA (assets/orga-dessin.js) ne dessine pas les charges des
   ions (⊕, ⊖) ni les δ⁺ / δ⁻ : les schémas de ce chapitre sont dessinés ici.

   TAB.lewis(m, o) → code SVG
     m = { atomes: [{ t, x, y, d: [angles des doublets non liants, en degrés, 0 = droite, 90 = haut],
                      q: '+' | '−' (charge formelle ⊕ / ⊖, angle qa), delta: '+' | '−' (angle da), c: classe }],
           liaisons: [[a, b, ordre]], fleches: [{ de: [a, b] (milieu de la liaison), vers: a, cote }] }
       t : texte de l'atome ('C', 'O', 'CH3', '(CH2)14') : les chiffres sont écrits en indice ;
       x, y : position en unités de liaison (y vers le haut).
     o = { u (px par unité, 52), label (aria-label), touche: true (les H se touchent : data-at),
           toucheTout: true (tous les atomes se touchent) }
   TAB.LEWIS     schémas du cours (eau, ammoniac, CO₂, acide propanoïque, acide éthanoïque, ion éthanoate,
                 méthylamine, ion méthylammonium, HCl, éthanol, Br–Mg–CH₂, pyridine, ion pyridinium, acide palmitique…)
   TAB.partieLewis(cle, o)    partie 'perso' : placer les doublets non liants et la charge en touchant les atomes
   TAB.partieHAcide(cle, o)   partie 'perso' : toucher le H responsable du caractère acide
   ============================================================ */
(function () {
  'use strict';
  const TAB = window.TAB;
  const RAD = Math.PI / 180;

  // texte d'un atome : chiffres en indice (tspan décalé)
  function texte(t) {
    return String(t).replace(/(\d+)/g, '<tspan class="tab-lw-ind" dy="5">$1</tspan><tspan dy="-5"></tspan>');
  }
  // largeur du texte d'un atome (px, police du thème : 20 px, indices 13 px), mesurée sur un canevas
  let ctx = null;
  function largeur(t) {
    const prin = String(t).replace(/\d/g, ''), ind = String(t).replace(/\D/g, '');
    try {
      if (!ctx) ctx = document.createElement('canvas').getContext('2d');
      const pol = (getComputedStyle(document.documentElement).getPropertyValue('--font-sans') || '').trim() || 'sans-serif';
      ctx.font = '700 20px ' + pol;
      let w = ctx.measureText(prin).width;
      ctx.font = '700 13px ' + pol;
      return w + ctx.measureText(ind).width;
    } catch (e) {
      return prin.length * 12 + ind.length * 7;       // sans canevas : estimation
    }
  }

  function lewis(m, o) {
    o = o || {};
    const u = o.u || 52, R = 13;
    const xs = m.atomes.map(a => a.x), ys = m.atomes.map(a => a.y);
    const x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const marge = 34 + (o.marge || 0);
    const W = (x1 - x0) * u + 2 * marge + 30, H = (y1 - y0) * u + 2 * marge;
    const P = a => ({ x: marge + 15 + (a.x - x0) * u, y: marge + (y1 - a.y) * u });
    const demi = a => Math.max(6, largeur(a.t) / 2 + 1);    // demi-largeur du texte de l'atome
    const HT = 9;                                             // demi-hauteur des lettres
    // distance du centre de l'atome au bord de son texte, dans la direction (ux, uy) : la liaison s'arrête là
    const bord = (a, ux, uy) => Math.min(Math.abs(ux) > 1e-6 ? demi(a) / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? HT / Math.abs(uy) : 1e9) + 3;
    // point autour de l'atome dans la direction ang (degrés), à l'écart e du texte
    const autour = (p, a, ang, e) => ({ x: p.x + Math.cos(ang * RAD) * (demi(a) + e), y: p.y - Math.sin(ang * RAD) * (HT + e) });
    let s = '';
    // liaisons : raccourcies au bord du texte de chaque atome
    m.liaisons.forEach(([i, j, n]) => {
      const a = P(m.atomes[i]), b = P(m.atomes[j]);
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const ra = bord(m.atomes[i], ux, uy), rb = bord(m.atomes[j], ux, uy);
      const ax = a.x + ux * ra, ay = a.y + uy * ra, bx = b.x - ux * rb, by = b.y - uy * rb;
      const off = n === 2 ? [-3.5, 3.5] : n === 3 ? [-6, 0, 6] : [0];
      off.forEach(k => { s += `<line x1="${ax - uy * k}" y1="${ay + ux * k}" x2="${bx - uy * k}" y2="${by + ux * k}" class="tab-lw-l"/>`; });
    });
    // atomes, doublets non liants, charges, δ
    m.atomes.forEach((a, i) => {
      const p = P(a);
      const touche = o.toucheTout || (o.touche && /^H$/.test(a.t));
      s += `<g class="tab-lw-at${a.c ? ' ' + a.c : ''}${touche ? ' tab-lw-touche' : ''}"${touche ? ` data-at="${i}" role="button" tabindex="0" aria-label="atome ${a.t} n° ${i}"` : ''}>
        ${touche ? `<circle cx="${p.x}" cy="${p.y}" r="${o.toucheTout ? Math.max(15, demi(a) + 3) : 17}" class="tab-lw-cible"/>` : ''}
        <text x="${p.x}" y="${p.y + 6}" text-anchor="middle" class="tab-lw-t">${texte(a.t)}</text></g>`;
      (a.d || []).forEach(ang => {
        const { x: cx, y: cy } = autour(p, a, ang, 6);
        const tx = -Math.sin(ang * RAD), ty = -Math.cos(ang * RAD);
        s += `<line x1="${cx - tx * 7}" y1="${cy - ty * 7}" x2="${cx + tx * 7}" y2="${cy + ty * 7}" class="tab-lw-d"/>`;
      });
      if (a.q) {
        const ang = a.qa == null ? 45 : a.qa, { x: cx, y: cy } = autour(p, a, ang, 17);
        s += `<circle cx="${cx}" cy="${cy}" r="8" class="tab-lw-q"/><line x1="${cx - 4.5}" y1="${cy}" x2="${cx + 4.5}" y2="${cy}" class="tab-lw-qs"/>${a.q === '+' ? `<line x1="${cx}" y1="${cy - 4.5}" x2="${cx}" y2="${cy + 4.5}" class="tab-lw-qs"/>` : ''}`;
      }
      if (a.delta) {
        const ang = a.da == null ? 90 : a.da, pt = autour(p, a, ang, 19), cx = pt.x, cy = pt.y + 5;
        s += `<text x="${cx}" y="${cy}" text-anchor="middle" class="tab-lw-delta">δ<tspan dy="-6" class="tab-lw-ind">${a.delta === '+' ? '+' : '−'}</tspan></text>`;
      }
    });
    // flèche courbe : le doublet de la liaison part vers l'atome le plus électronégatif ;
    // la pointe (triangle plein) suit la direction de la courbe à son extrémité
    (m.fleches || []).forEach(f => {
      const a = P(m.atomes[f.de[0]]), b = P(m.atomes[f.de[1]]), c = P(m.atomes[f.vers]);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const k = f.cote || 1, L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = -(b.y - a.y) / L * k, ny = (b.x - a.x) / L * k;          // normale à la liaison, du côté de la flèche
      const vx = (mx - c.x) / L, vy = (my - c.y) / L;                       // de l'atome vers le milieu de la liaison
      const sx = mx + nx * 6, sy = my + ny * 6;                             // départ : sur la liaison
      const ex = c.x + vx * 10 + nx * 20, ey = c.y + vy * 10 + ny * 20;     // arrivée : contre l'atome
      const qx = (sx + ex) / 2 + nx * 28, qy = (sy + ey) / 2 + ny * 28;     // point de contrôle
      // pointe pleine alignée sur la fin du trait (TAB.flecheCourbe)
      const fl = TAB.flecheCourbe([{ x: sx, y: sy }, { x: qx, y: qy }, { x: ex, y: ey }], { L: 11, w: 5.5, plein: true });
      s += `<path d="${fl.trait}" class="tab-lw-fl"/>`;
      s += `<path d="${fl.pointe}" class="tab-lw-flp"/>`;
    });
    const lab = String(o.label || 'Schéma de Lewis').replace(/<[^>]+>/g, '');   // sans balises : texte lu à voix haute
    return `<svg viewBox="0 0 ${W} ${H}" class="tab-lw${o.classe ? ' ' + o.classe : ''}" role="img" aria-label="${lab}" style="max-width:${Math.round(W * (o.echelle || 1))}px">${s}</svg>`;
  }

  /* ---------- Schémas du cours ---------- */
  // fabrique d'atome
  const A = (t, x, y, d, extra) => Object.assign({ t, x, y, d: d || [] }, extra);
  const LEWIS = {
    eau: { atomes: [A('O', 0, 0, [90, -90]), A('H', -1, 0), A('H', 1, 0)], liaisons: [[0, 1, 1], [0, 2, 1]] },
    ammoniac: { atomes: [A('N', 0, 0, [90]), A('H', -1, 0), A('H', 1, 0), A('H', 0, -1)], liaisons: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
    ammonium: { atomes: [A('N', 0, 0, [], { q: '+', qa: 45 }), A('H', -1, 0), A('H', 1, 0), A('H', 0, -1), A('H', 0, 1)], liaisons: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    co2: { atomes: [A('O', -1, 0, [135, 225]), A('C', 0, 0), A('O', 1, 0, [45, -45])], liaisons: [[0, 1, 2], [1, 2, 2]] },
    hcl: { atomes: [A('H', 0, 0), A('Cl', 1, 0, [90, 0, -90])], liaisons: [[0, 1, 1]] },
    // CH3–CH2–COOH, développée
    propanoique: { atomes: [A('C', 0, 0), A('C', 1, 0), A('C', 2, 0), A('O', 2, 1, [45, 135]), A('O', 3, 0, [90, -90]), A('H', 4, 0),
      A('H', -1, 0), A('H', 0, 1), A('H', 0, -1), A('H', 1, 1), A('H', 1, -1)],
    liaisons: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [0, 6, 1], [0, 7, 1], [0, 8, 1], [1, 9, 1], [1, 10, 1]] },
    // CH3–C(=O)–O–H, semi-développée avec doublets (cours)
    ethanoique: { atomes: [A('CH3', 0, 0), A('C', 1, 0), A('O', 1, 1, [45, 135]), A('O', 2, 0, [90, -90]), A('H', 3, 0)], liaisons: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1]] },
    ethanoate: { atomes: [A('CH3', 0, 0), A('C', 1, 0), A('O', 1, 1, [45, 135]), A('O', 2, 0, [90, 0, -90], { q: '−', qa: 50 })], liaisons: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] },
    // CH3–C(=O)–O–H : le doublet de la liaison O–H part vers O (O plus électronégatif que H)
    ethanoiqueFleche: { atomes: [A('CH3', 0, 0), A('C', 1, 0), A('O', 1, 1, [45, 135]), A('O', 2, 0, [90, -90], { delta: '−', da: -140 }), A('H', 3, 0, [], { delta: '+', da: -90 })],
      liaisons: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1]], fleches: [{ de: [3, 4], vers: 3, cote: -1 }] },
    methylamine: { atomes: [A('CH3', 0, 0), A('N', 1, 0, [90]), A('H', 2, 0), A('H', 1, -1)], liaisons: [[0, 1, 1], [1, 2, 1], [1, 3, 1]] },
    methylammonium: { atomes: [A('CH3', 0, 0), A('N', 1, 0, [], { q: '+', qa: 50 }), A('H', 2, 0), A('H', 1, -1), A('H', 1, 1)], liaisons: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [1, 4, 1]] },
    // R–NH2 + H⁺ : le doublet non liant de N capte H⁺
    amineFleche: { atomes: [A('R', 0, 0), A('N', 1, 0, [90]), A('H', 2, 0), A('H', 1, -1), A('H+', 2.4, 1)], liaisons: [[0, 1, 1], [1, 2, 1], [1, 3, 1]] },
    hclDelta: { atomes: [A('H', 0, 0, [], { delta: '+' }), A('Cl', 1, 0, [90, 0, -90], { delta: '−', da: 135 })], liaisons: [[0, 1, 1]] },
    // H–O–CH2–CH3
    ethanol: { atomes: [A('H', 0, 0, [], { delta: '+' }), A('O', 1, 0, [90, -90], { delta: '−', da: 135 }), A('CH2', 2.2, 0, [], { delta: '+' }), A('CH3', 3.4, 0)], liaisons: [[0, 1, 1], [1, 2, 1], [2, 3, 1]] },
    // Br–Mg–CH2–
    grignard: { atomes: [A('Br', 0, 0, [90, 180, -90], { delta: '−', da: 60 }), A('Mg', 1.2, 0, [], { delta: '+' }), A('CH2', 2.4, 0, [], { delta: '−' }), A('R', 3.5, 0)], liaisons: [[0, 1, 1], [1, 2, 1], [2, 3, 1]] },
    // pyridine C5H5N (cycle à six atomes : cinq C et un N)
    pyridine: { atomes: [A('N', 0, 0, [180]), A('C', .87, .5), A('C', 1.73, 0), A('C', 1.73, -1), A('C', .87, -1.5), A('C', 0, -1),
      A('H', .87, 1.5), A('H', 2.6, .5), A('H', 2.6, -1.5), A('H', .87, -2.5), A('H', -.87, -1.5)],
    liaisons: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [1, 6, 1], [2, 7, 1], [3, 8, 1], [4, 9, 1], [5, 10, 1]] },
    pyridinium: { atomes: [A('N', 0, 0, [], { q: '+', qa: 135 }), A('C', .87, .5), A('C', 1.73, 0), A('C', 1.73, -1), A('C', .87, -1.5), A('C', 0, -1),
      A('H', .87, 1.5), A('H', 2.6, .5), A('H', 2.6, -1.5), A('H', .87, -2.5), A('H', -.87, -1.5), A('H', -.87, .5)],
    liaisons: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [1, 6, 1], [2, 7, 1], [3, 8, 1], [4, 9, 1], [5, 10, 1], [0, 11, 1]] },
    // CH3–(CH2)14–COOH et sa base conjuguée
    palmitique: { atomes: [A('CH3–(CH2)14', 0, 0), A('C', 1.6, 0), A('O', 1.6, 1, [45, 135]), A('O', 2.6, 0, [90, -90]), A('H', 3.6, 0)], liaisons: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1]] },
    palmitate: { atomes: [A('CH3–(CH2)14', 0, 0), A('C', 1.6, 0), A('O', 1.6, 1, [45, 135]), A('O', 2.6, 0, [90, 0, -90], { q: '−', qa: 50 })], liaisons: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] },
    // ion hydrogénoxalate (ex. 8)
    hydrogenoxalate: { atomes: [A('O', 0, 1, [45, 135]), A('C', 0, 0), A('C', 1.2, 0), A('O', 1.2, 1, [45, 135]), A('O', -.8, -.8, [90, -90]), A('H', -1.8, -.8), A('O', 2, -.8, [45, -45, -135], { q: '−', qa: 0 })],
      liaisons: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [1, 4, 1], [4, 5, 1], [2, 6, 1]] },
    // acide lactique : un H d'alcool et un H acide
    lactique: { atomes: [A('CH3', 0, 0), A('C', 1, 0), A('O', 1, -1, [180, -90]), A('H', 2, -1), A('C', 2, 0), A('O', 2, 1, [45, 135]), A('O', 3, 0, [90, -90]), A('H', 4, 0), A('H', 1, 1)],
      liaisons: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [1, 4, 1], [4, 5, 2], [4, 6, 1], [6, 7, 1], [1, 8, 1]] },
  };
  // le H+ du schéma de l'amine est écrit à part (pas d'indice)
  LEWIS.amineFleche.atomes[4].t = 'H⁺';

  /* ---------- Toucher le H acide d'une molécule ---------- */
  // o = { bon: indice de l'atome H acide, diag: { indice: message }, q, solution, label }
  function partieHAcide(cle, o) {
    o = o || {};
    return {
      type: 'perso', q: o.q || 'Touche l\'atome H responsable du caractère acide.', solution: o.solution,
      monter(zone, api) {
        const d = TAB.el('div', 'tab-lw-zone', lewis(LEWIS[cle], { touche: true, label: o.label }));
        zone.appendChild(d);
        let fini = false;
        const choisir = g => {
          if (fini || (api.fini && api.fini())) return;
          const i = +g.dataset.at;
          if (i === o.bon) { fini = true; g.classList.add('juste'); api.reussi(); return; }
          g.classList.add('faux');
          setTimeout(() => g.classList.remove('faux'), 900);
          const m = LEWIS[cle], voisin = m.liaisons.find(l => l[0] === i || l[1] === i), v = voisin ? m.atomes[voisin[0] === i ? voisin[1] : voisin[0]].t : '';
          api.erreur((o.diag && o.diag[i]) || (/^C/.test(v)
            ? 'Ce H est lié à un atome de carbone : la liaison C–H n\'est pas polarisée (C et H ont des électronégativités proches), ce H ne part pas.'
            : 'Ce H est lié à un O, mais ce n\'est pas celui du groupe qui donne le caractère acide.'));
        };
        d.addEventListener('click', ev => { const g = ev.target.closest('[data-at]'); if (g) choisir(g); });
        d.addEventListener('keydown', ev => { const g = ev.target.closest('[data-at]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); choisir(g); } });
        return { montrer() { fini = true; const g = d.querySelector(`[data-at="${o.bon}"]`); if (g) g.classList.add('juste'); } };
      },
    };
  }

  /* ---------- Compléter un schéma de Lewis : doublets non liants et charge ---------- */
  // o = { q, solution, nom (nom de l'espèce), charge: false pour une molécule }
  const ANGLES = [90, -90, 0, 180, 45, 135, -45, -135];
  const ecart = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  function partieLewis(cle, o) {
    o = o || {};
    const M = LEWIS[cle], nd = M.atomes.map(a => a.d.length);
    // directions libres autour d'un atome (pas sur une liaison), celles du schéma attendu en premier
    const libres = M.atomes.map((a, i) => {
      const pris = M.liaisons.filter(l => l[0] === i || l[1] === i).map(l => { const b = M.atomes[l[0] === i ? l[1] : l[0]]; return Math.atan2(b.y - a.y, b.x - a.x) / RAD; });
      const l = a.d.slice();
      ANGLES.forEach(g => { if (pris.every(x => ecart(x, g) > 40) && l.every(x => ecart(x, g) > 60)) l.push(g); });
      return l;
    });
    return {
      type: 'perso', q: o.q, solution: o.solution, aide: false,
      monter(zone, api) {
        const etat = M.atomes.map(() => ({ d: 0, q: null }));
        const outils = [['d', 'Doublet non liant'], ['+', 'Charge ⊕'], ['−', 'Charge ⊖'], ['x', 'Effacer']];
        let outil = 'd', fini = false;
        const bloc = TAB.el('div', 'tab-lw-place', `<p class="er-petit">Choisis un outil, puis touche un atome.</p>
          <div class="tab-lw-outils">${outils.map(([k, t]) => `<button type="button" class="btn-small" data-o="${k}" aria-pressed="${k === 'd'}">${t}</button>`).join('')}</div>
          <div class="tab-lw-zone"></div><div class="er-actions"><button type="button" class="btn-primary" data-a="ok">Valider</button></div>`);
        zone.appendChild(bloc);
        const zs = bloc.querySelector('.tab-lw-zone');
        const dessiner = () => {
          zs.innerHTML = lewis({ atomes: M.atomes.map((a, i) => {
            const d = libres[i].slice(0, etat[i].d);
            // charge : direction du schéma attendu, sinon la première qui ne touche pas un doublet
            const qa = a.q ? a.qa : ANGLES.slice(4).find(g => d.every(x => ecart(x, g) > 30));
            return Object.assign({}, a, { d, q: etat[i].q, qa: qa == null ? 45 : qa });
          }), liaisons: M.liaisons }, { toucheTout: !fini, label: 'Schéma de Lewis à compléter' });
        };
        const appliquer = g => {
          if (fini || (api.fini && api.fini())) return;
          const e = etat[+g.dataset.at], i = +g.dataset.at;
          if (outil === 'd') e.d = e.d < Math.min(4, libres[i].length) ? e.d + 1 : 0;
          else if (outil === 'x') { e.d = 0; e.q = null; } else e.q = e.q === outil ? null : outil;
          api.effacer();
          const auClavier = g === document.activeElement;      // à lire avant de redessiner : l'atome touché est remplacé
          dessiner();
          const s = zs.querySelector(`[data-at="${i}"]`);
          if (s && auClavier) s.focus();
        };
        zs.addEventListener('click', ev => { const g = ev.target.closest('[data-at]'); if (g) appliquer(g); });
        zs.addEventListener('keydown', ev => { const g = ev.target.closest('[data-at]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); appliquer(g); } });
        bloc.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { outil = b.dataset.o; bloc.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
        // premier défaut trouvé, ou '' si le schéma est juste
        const defaut = () => {
          const nl = i => M.liaisons.reduce((s, l) => s + (l[0] === i || l[1] === i ? l[2] : 0), 0);
          for (let i = 0; i < etat.length; i++) {
            const t = M.atomes[i].t, a = etat[i].d, b = nd[i];
            if (a === b) continue;
            if (/^H$/.test(t)) return 'H n\'a que deux électrons, ceux de sa liaison : il ne porte jamais de doublet non liant.';
            if (/^C/.test(t)) return 'C forme déjà quatre liaisons : il ne porte pas de doublet non liant.';
            return `Compte les doublets autour de ${t} : ${nl(i)} liaison${nl(i) > 1 ? 's' : ''} et ${a} doublet${a > 1 ? 's' : ''} non liant${a > 1 ? 's' : ''}, soit ${nl(i) + a} doublets. Il en faut quatre en tout.`;
          }
          const mal = etat.findIndex((e, i) => (e.q || null) !== (M.atomes[i].q || null));
          if (mal < 0) return '';
          const bon = M.atomes.find(a => a.q);
          if (!bon) return 'C\'est une molécule : elle ne porte pas de charge.';
          if (etat.every(e => !e.q)) return 'Les doublets sont justes, mais c\'est un ion : place aussi sa charge.';
          if (etat.filter(e => e.q).length > 1) return 'Une seule charge : l\'ion porte une charge élémentaire.';
          return etat.find(e => e.q).q !== bon.q ? 'Le signe de la charge ne correspond pas à l\'ion.' : `La charge n'est pas sur le bon atome : ${bon.q === '−' ? 'c\'est l\'atome qui a gardé le doublet de la liaison rompue.' : 'c\'est l\'atome qui a partagé son doublet avec H<sup>+</sup>.'}`;
        };
        const terminer = () => { fini = true; bloc.querySelector('.tab-lw-outils').remove(); bloc.querySelector('.er-petit').remove(); bloc.querySelector('.er-actions').remove(); dessiner(); };
        bloc.querySelector('[data-a="ok"]').onclick = () => { const d = defaut(); if (d) api.erreur(d); else { terminer(); api.reussi(); } };
        dessiner();
        return { montrer() { M.atomes.forEach((a, i) => { etat[i] = { d: nd[i], q: a.q || null }; }); terminer(); } };
      },
    };
  }
  LEWIS.hi = { atomes: [A('H', 0, 0), A('I', 1, 0, [90, 0, -90])], liaisons: [[0, 1, 1]] };

  Object.assign(TAB, { lewis, LEWIS, partieHAcide, partieLewis });
})();
