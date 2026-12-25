/* ============================================================
   Bases communes aux applications « Incertitudes de mesure » de 2de (incertitudes-2de/) et de 1re spécialité
   (incertitudes-1re/) : pas de z-score, la comparaison à une valeur de référence se fait sur un graphique.
   Se charge après inc.js, figures.js, situations.js et calculatrices.js.

   INC.tolU(u)              tolérance sur une incertitude-type calculée (accepte l'arrondi à 2 chiffres significatifs)
   INC.P95, INC.CHANCES     « 95 % » et « environ 95 % de chances » : la barre de 2 u(x) de chaque côté d'une mesure a environ
                            95 % de chances de contenir la vraie valeur (loi normale) ; écrit une seule fois
   FIGURES (à la largeur disponible)
   INC.figBarre(o)          barre d'une mesure, 2 u(x) de chaque côté, avec la mention « environ 95 % de chances » :
                            o.x, o.u ou o.lignes = [{ x, u, nom }] ; o.ref ou o.refs = [{ v, nom }] ; o.nom, o.unite ;
                            o.pct (false : mention retirée) ; o.min, o.max, o.pas, o.dec facultatifs
   INC.figHisto(o)          histogramme : o.vals, o.eff (nombre de mesures), o.dec, o.nom, o.unite, o.moy, o.titre
   INC.figPoints(o)         mesures placées sur un axe : o.lignes = [{ nom, L }], o.ref, o.nom, o.unite, o.min, o.max, o.pas, o.dec ;
                            o.decL (décimales des mesures, si l'axe en a moins) ; les points trop proches s'empilent
   INC.compter(L, vals)     nombre de mesures de chaque valeur ; INC.etaler(vals, eff) : la liste des mesures
   QUESTIONS
   INC.partieHisto(o)       construire un histogramme : o.L, o.vals, o.dec, o.nom, o.unite
   INC.partieBarre(C)       placer les deux bouts de la barre (glisser, ou boutons ◀ ▶), puis la valeur de référence apparaît
   INC.partieConclure(C)    compatible ou non ; INC.figC(C) : figure de la situation C
     C = { id, t, n (symbole), x, r (référence, facultative), u, U (unité), d, oui, non,
           quoi : 'moyennes' quand x est la moyenne d'une série }
   PAGES
   INC.pageExercices(o)     liste des exercices, puis un exercice à la fois
   INC.pageCalculatrice(o)  mode d'emploi de la calculatrice, puis vérification
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fig, fmt, txt, svg, svgTxt, fl, COUL, ENCRE, ENCRE2, f1, el, o: opt, fq, demo, boutonValider, secouer } = INC;
  const P95 = '95 %', CHANCES = `environ ${P95} de chances`, sans = h => String(h).replace(/<[^>]+>/g, ''), net = v => +v.toFixed(9);
  // tolérance sur une incertitude-type à calculer : l'arrondi à 2 chiffres significatifs est toujours accepté
  const tolU = u => Math.pow(10, -INC.decimales(u)) * .51 + u * .01;
  // texte SVG avec un contour blanc : il reste lisible au-dessus d'un trait
  const halo = (x, y, t, o) => txt(x, y, t, o).replace('<text ', '<text paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round" ');

  /* ---------- Axe gradué qui contient les barres et les références ---------- */
  function axe(L, refs, k) {
    const lo = Math.min(...L.map(l => l.x - k * l.u), ...refs), hi = Math.max(...L.map(l => l.x + k * l.u), ...refs), brut = (hi - lo) * 1.24 / 6;
    const p10 = Math.pow(10, Math.floor(Math.log10(brut) + 1e-9)), pas = [1, 2, 5, 10].map(m => m * p10).find(p => p >= brut * .82), marge = (hi - lo) * .1;
    return { min: net(Math.floor((lo - marge) / pas) * pas), max: net(Math.ceil((hi + marge) / pas) * pas), pas: net(pas), dec: Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)) };
  }
  // trait, graduations et nom de l'axe
  function dessinerAxe(A, o, W, base, m) {
    const X = v => m + (v - A.min) / (A.max - A.min) * (W - 2 * m), n = Math.round((A.max - A.min) / A.pas), larg = Math.max(fmt(A.min, A.dec).length, fmt(A.max, A.dec).length) * 7 + 12;
    const saut = Math.max(1, Math.ceil(larg / ((W - 2 * m) / n)));
    let c = '';
    for (let i = 0; i <= n; i++) { const v = A.min + i * A.pas, gros = i % saut === 0; c += `<line x1="${f1(X(v))}" y1="${base}" x2="${f1(X(v))}" y2="${base + (gros ? 7 : 4)}" stroke="${ENCRE}" stroke-width="1.3"/>`; if (gros) c += txt(X(v), base + 21, fmt(v, A.dec), { t: 12, a: 'middle' }); }
    c += fl(m - 14, base, W - 4, base, ENCRE, { ep: 1.5 }) + halo(W - 4, base - 9, svgTxt(`${o.nom}${o.unite ? ` (${o.unite})` : ''}`, 12), { t: 12, g: 700, a: 'end' });
    return { c, X };
  }

  /* ---------- Barre : 2 u(x) de chaque côté de la mesure ---------- */
  function dessinerBarre(o, W, etat) {
    const L = o.lignes || [{ x: o.x, u: o.u, nom: '' }], R = o.refs || (o.ref != null ? [{ v: o.ref, nom: o.nomRef || `${o.nom}<sub>ref</sub>` }] : []);
    const A = o.min != null ? o : axe(L, R.map(r => r.v), o.k || 2), pct = o.pct !== false && !etat, noms = L.some(l => l.nom);
    // noms des valeurs de référence : un second étage si deux noms voisins se touchent
    const N = R.map(r => { const d = sans(r.nom).length * 4 + 4, X0 = 26 + (r.v - A.min) / (A.max - A.min) * (W - 52); return { r, d, x: Math.min(Math.max(X0, d), W - d), bas: false }; }).sort((p, q) => p.x - q.x);
    N.forEach((n, i) => { const p = N[i - 1]; n.bas = !!p && !p.bas && n.x - n.d < p.x + p.d; });
    const etage = N.some(n => n.bas) ? 18 : 0;
    const h = (pct ? 84 : 62) + (noms ? 22 : 0), haut = (R.length ? 30 : 6) + etage + (noms ? 32 : 18), base = haut + L.length * h - (pct ? 0 : 6) + 12, H = base + 28;
    const ax = dessinerAxe(A, o, W, base, 26), X = ax.X;
    let c = ax.c;
    N.forEach(({ r, bas }) => { c += `<line x1="${f1(X(r.v))}" y1="${bas ? 24 + etage : 24}" x2="${f1(X(r.v))}" y2="${base}" stroke="${COUL.ref}" stroke-width="2.5" stroke-dasharray="6 4"/>`; });
    L.forEach((l, i) => {
      const y = haut + i * h, bg = etat ? etat.g : l.x - 2 * l.u, bd = etat ? etat.d : l.x + 2 * l.u, a = X(bg), b = X(bd), xc = X(l.x), nu = svgTxt(`2\u00a0u(${l.gr || o.nom})`, 13), lu = sans(l.gr || o.nom).length * 8 + 36;
      c += `<rect x="${f1(a)}" y="${y - 10}" width="${f1(b - a)}" height="20" fill="${COUL.bande}" fill-opacity=".65"/><path d="M${f1(a)},${y - 10} V${y + 10} M${f1(b)},${y - 10} V${y + 10} M${f1(a)},${y} H${f1(b)}" stroke="${COUL.x}" stroke-width="2.2" fill="none"/><circle cx="${f1(xc)}" cy="${y}" r="5" fill="${COUL.x}"/>`;
      if (l.nom) c += halo(Math.min(Math.max(xc, 62), W - 62), y - 17, svgTxt(l.nom, 13), { t: 13, g: 700, c: COUL.xTexte, a: 'middle' });
      if (etat) { [a, b].forEach(x => { c += `<circle cx="${f1(x)}" cy="${y}" r="11" fill="#ffffff" stroke="${COUL.x}" stroke-width="2.5"/><path d="M${f1(x - 2.5)},${y - 4} l-4,4 l4,4 M${f1(x + 2.5)},${y - 4} l4,4 l-4,4" fill="none" stroke="${COUL.x}" stroke-width="2"/>`; }); return; }
      // 2 u(x) à gauche et à droite du point : sous la flèche s'il y a la place, à côté de la barre sinon
      const yf = y + 21, dedans = (b - a) / 2 >= lu;
      c += [a, xc, b].map(x => `<line x1="${f1(x)}" y1="${y + 6}" x2="${f1(x)}" y2="${yf + 4}" stroke="${COUL.xTexte}" stroke-width="1"/>`).join('') + fl(xc, yf, a, yf, COUL.xTexte, { double: true, ep: 1.6, lt: 7 }) + fl(xc, yf, b, yf, COUL.xTexte, { double: true, ep: 1.6, lt: 7 });
      if (dedans) c += halo((a + xc) / 2, yf + 16, nu, { t: 13, g: 800, c: COUL.xTexte, a: 'middle' }) + halo((b + xc) / 2, yf + 16, nu, { t: 13, g: 800, c: COUL.xTexte, a: 'middle' });
      else { if (a - lu > 0) c += halo(a - 6, yf + 4, nu, { t: 13, g: 800, c: COUL.xTexte, a: 'end' }); if (b + lu < W || a - lu <= 0) c += halo(Math.min(b + 6, W - lu + 6), yf + 4, nu, { t: 13, g: 800, c: COUL.xTexte }); }
      if (pct) {
        const yp = y + (dedans ? 47 : 34), t = CHANCES, lt = t.length * 6.9;
        c += fl(a, yp, b, yp, COUL.x, { double: true, ep: 2, lt: 9 }) + halo(Math.min(Math.max(xc, lt / 2 + 4), W - lt / 2 - 4), yp + 16, t, { t: 13, g: 800, c: COUL.x, a: 'middle' });
      }
    });
    N.forEach(({ r, x, bas }) => { c += halo(x, bas ? 17 + etage : 17, svgTxt(r.nom, 14), { t: 14, g: 800, c: COUL.ref, a: 'middle' }); });
    return { c, H, X, A, yLigne: haut };
  }
  const ariaBarre = o => `${(o.lignes || [{ x: o.x, u: o.u, nom: '' }]).map(l => `${sans(l.nom || 'Mesure')} : ${fmt(l.x)}, barre de ${fmt(net(l.x - 2 * l.u))} à ${fmt(net(l.x + 2 * l.u))}`).join(' ; ')}${o.ref != null ? `. Valeur de référence : ${fmt(o.ref)}` : ''}${o.pct === false ? '' : `. La barre a ${CHANCES} de contenir la vraie valeur`}`;
  const figBarre = o => fig(Wt => { const W = Math.min(Wt, 600), d = dessinerBarre(o, W); return svg(W, d.H, d.c, ariaBarre(o)); });

  /* ---------- Histogramme ---------- */
  const compter = (L, vals) => vals.map(v => L.filter(x => Math.abs(x - v) < 1e-9).length);
  const etaler = (vals, eff) => [].concat(...vals.map((v, i) => Array(eff[i]).fill(v)));
  function figHisto(o) {
    return fig(Wt => {
      const W = Math.min(Wt, o.large || 520), g = 34, d = 14, haut = o.titre ? 46 : 26, H = o.haut || 226, base = H - 44, n = o.vals.length, pas = (W - g - d) / n, max = Math.max(o.max || 0, ...o.eff), Y = v => base - v / max * (base - haut - 6);
      const sy = [1, 2, 5, 10, 20].find(s => max / s <= 6), larg = fmt(o.vals[n - 1], o.dec).length * 7.4 + 6, saut = Math.max(1, Math.ceil(larg / pas)), X = v => g + (v - o.vals[0]) / (o.vals[1] - o.vals[0]) * pas + pas / 2;
      let c = o.titre ? txt(W / 2, 16, svgTxt(o.titre, 14), { t: 14, g: 800, c: ENCRE, a: 'middle' }) : '';
      for (let v = 0; v <= max; v += sy) c += `<line x1="${g}" y1="${f1(Y(v))}" x2="${W - d}" y2="${f1(Y(v))}" stroke="${COUL.grille}" stroke-width="1"/>` + txt(g - 7, Y(v) + 4, v, { t: 12, a: 'end' });
      o.vals.forEach((v, i) => {
        const x = g + i * pas;
        if (o.eff[i]) c += `<rect x="${f1(x + .5)}" y="${f1(Y(o.eff[i]))}" width="${f1(pas - 1)}" height="${f1(base - Y(o.eff[i]))}" fill="${COUL.bande}" stroke="${COUL.x}" stroke-width="1.6"/>`;
        if (i % saut === 0) c += txt(x + pas / 2, base + 16, fmt(v, o.dec), { t: 12, a: 'middle' });
      });
      c += `<line x1="${g}" y1="${base}" x2="${W - d}" y2="${base}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${g}" y1="${haut - 6}" x2="${g}" y2="${base}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      c += txt(6, haut - 11, 'Nombre de mesures', { t: 12, g: 700 }) + txt(W - d, base + 35, svgTxt(`${o.nom} (${o.unite})`, 13), { t: 13, g: 700, a: 'end' });
      if (o.moy != null) c += `<line x1="${f1(X(o.moy))}" y1="${haut - 4}" x2="${f1(X(o.moy))}" y2="${base}" stroke="${ENCRE}" stroke-width="2" stroke-dasharray="6 4"/>` + halo(X(o.moy) + 6, haut + 6, 'moyenne', { t: 12, g: 800, c: ENCRE });
      return svg(W, H, c, `Histogramme : ${o.vals.map((v, i) => `${fmt(v, o.dec)} : ${o.eff[i]}`).join(', ')}`);
    });
  }

  /* ---------- Mesures placées sur un axe ---------- */
  function figPoints(o) {
    return fig(Wt => {
      const W = Math.min(Wt, 560), ech = (W - 52) / (o.max - o.min);
      // hauteur de chaque point (du plus éloigné de la moyenne au plus proche) : premier étage où il ne touche aucun point déjà posé
      const piles = l => { const P = [], m = l.L.reduce((a, b) => a + b, 0) / l.L.length; l.L.slice().sort((a, b) => Math.abs(b - m) - Math.abs(a - m) || a - b).forEach(v => { let k = 1; while (P.some(p => p[1] === k && Math.abs(p[0] - v) * ech < 9.6)) k++; P.push([v, k]); }); return P; };
      const hs = o.lignes.map(l => 40 + 10 * Math.max(...piles(l).map(p => p[1])));
      const haut = o.ref != null ? 26 : 6, base = haut + hs.reduce((a, b) => a + b, 0) + 28, ax = dessinerAxe(o, o, W, base, 26), X = ax.X;
      let c = ax.c, y = haut;
      if (o.ref != null) c += `<line x1="${f1(X(o.ref))}" y1="22" x2="${f1(X(o.ref))}" y2="${base}" stroke="${COUL.ref}" stroke-width="2.5" stroke-dasharray="6 4"/>` + txt(X(o.ref), 15, svgTxt(o.nomRef || `${o.nom}<sub>ref</sub>`, 14), { t: 14, g: 800, c: COUL.ref, a: 'middle' });
      o.lignes.forEach((l, i) => {
        c += halo(10, y + 15, svgTxt(l.nom, 13), { t: 13, g: 700, c: COUL.xTexte });
        y += hs[i];
        c += `<line x1="12" y1="${y}" x2="${W - 12}" y2="${y}" stroke="${COUL.grille}" stroke-width="1.4"/>` + piles(l).map(p => `<circle cx="${f1(X(p[0]))}" cy="${f1(y + 4 - 10 * p[1])}" r="4.6" fill="${COUL.x}"/>`).join('');
      });
      return svg(W, base + 28, c, o.lignes.map(l => `${sans(l.nom)} : ${l.L.map(v => fmt(v, o.decL == null ? o.dec : o.decL)).join(', ')}`).join('. ') + (o.ref != null ? `. Valeur de référence : ${fmt(o.ref)}` : ''));
    });
  }

  /* ============================================================
     CONSTRUIRE UN HISTOGRAMME : un carreau par mesure
     ============================================================ */
  function partieHisto(o) {
    const bon = compter(o.L, o.vals);
    return Object.assign({ type: 'perso', histo: true, q: 'Construis l\'histogramme : un carreau par mesure.', solution: `<p>${o.vals.map((v, i) => `${fmt(v, o.dec)} : ${bon[i]}`).join(' ; ')}</p>`, monter(zone, api) {
      const n = o.vals.map(() => 0), box = el('div', 'bas-histo');
      box.innerHTML = `<div class="bas-cols">${o.vals.map((v, i) => `<div class="bas-col" data-i="${i}"><div class="bas-pile" aria-live="polite"></div><b>${fmt(v, o.dec)}</b>
        <button type="button" class="bas-b" data-s="1" aria-label="Ajouter une mesure à ${fmt(v, o.dec)}">+</button><button type="button" class="bas-b" data-s="-1" aria-label="Enlever une mesure à ${fmt(v, o.dec)}">−</button></div>`).join('')}</div><p class="bas-axe">${o.nom} (${o.unite})</p>`;
      zone.appendChild(box);
      const cols = Array.from(box.querySelectorAll('.bas-col')), b = boutonValider(zone);
      const rendre = i => { cols[i].querySelector('.bas-pile').innerHTML = `<span>${n[i] || ''}</span>${'<i></i>'.repeat(n[i])}`; };
      cols.forEach((c, i) => c.querySelectorAll('.bas-b').forEach(x => { x.onclick = () => { if (api.fini()) return; n[i] = Math.min(9, Math.max(0, n[i] + (+x.dataset.s))); c.classList.remove('ko'); api.effacer(); rendre(i); }; }));
      const fin = () => { box.classList.add('fige'); box.querySelectorAll('.bas-b').forEach(x => { x.disabled = true; }); cols.forEach(c => c.classList.remove('ko')); b.fermer(); };
      b.onclick = () => {
        if (api.fini()) return;
        const tot = n.reduce((a, c) => a + c, 0), faux = n.map((v, i) => (v === bon[i] ? -1 : i)).filter(i => i >= 0);
        if (!tot) { secouer(box); api.message('Ajoute des carreaux avec les boutons +.'); return; }
        if (!faux.length) { fin(); api.reussi(); return; }
        faux.forEach(i => cols[i].classList.add('ko'));
        api.erreur(`${tot !== o.L.length ? `Tu as placé ${tot} mesure${tot > 1 ? 's' : ''}, il y en a ${o.L.length} dans la liste. ` : ''}Recompte les valeurs ${faux.map(i => fmt(o.vals[i], o.dec)).join(' ; ')}.`);
        secouer(box);
      };
      return { montrer() { bon.forEach((v, i) => { n[i] = v; rendre(i); }); fin(); } };
    } }, o.p);
  }

  /* ============================================================
     PLACER LA BARRE : 2 u(x) de chaque côté de la mesure
     Glisser les bouts (moitié gauche de la figure : bout gauche ; moitié droite : bout droit), ou boutons ◀ ▶.
     Les bouts se déplacent par pas de u(x) / 2.
     ============================================================ */
  function partieBarre(C, o) {
    o = o || {};
    const pas = C.u / 2, g0 = net(C.x - 2 * C.u), d0 = net(C.x + 2 * C.u);
    const lignes = [`2 × u(${C.n}) = 2 × ${fmt(C.u)}`, `= ${fmt(net(2 * C.u))} ${C.U}`, '> Bout gauche :', `${fmt(C.x, C.d)} − ${fmt(net(2 * C.u))} = ${fmt(g0, C.d)} ${C.U}`, '> Bout droit :', `${fmt(C.x, C.d)} + ${fmt(net(2 * C.u))} = ${fmt(d0, C.d)} ${C.U}`];
    return Object.assign({ type: 'perso', barre: true, q: `Place les deux bouts de la barre : <b>2 u(${C.n})</b> de chaque côté de la mesure.`, solution: demo(lignes) + `<p>La barre a ${CHANCES} de contenir la vraie valeur.</p>`, monter(zone, api) {
      const A = axe([C], C.r != null ? [C.r] : [], 3.1), e = { g: -1, d: 1 }, val = k => net(C.x + e[k] * pas);
      const box = el('div', 'bas-barre', `<div class="bas-barre-f"></div><div class="bas-barre-c">${[['g', 'Bout gauche'], ['d', 'Bout droit']].map(([k, n]) => `<div class="bas-bout" role="group" aria-label="${n}"><span>${n}</span><div><button type="button" class="bas-b" data-k="${k}" data-s="-1" aria-label="${n} : vers la gauche">◀</button><b data-v="${k}" aria-live="polite"></b><button type="button" class="bas-b" data-k="${k}" data-s="1" aria-label="${n} : vers la droite">▶</button></div></div>`).join('')}</div>`);
      zone.appendChild(box);
      const F = box.querySelector('.bas-barre-f'), b = boutonValider(zone);
      let X = null, W = 0, H = 0, fini = false;
      const base = { x: C.x, u: C.u, nom: C.n, unite: C.U, min: A.min, max: A.max, pas: A.pas, dec: A.dec };
      function rendre() {
        W = Math.min(Math.round(F.clientWidth), 600);
        if (!W) return;
        const d = fini ? dessinerBarre(Object.assign({}, base, C.r != null ? { ref: C.r } : {}), W) : dessinerBarre(base, W, { g: val('g'), d: val('d') });
        X = d.X; H = d.H;
        F.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Barre de ${fmt(val('g'))} à ${fmt(val('d'))}">${d.c}</svg>`;
        ['g', 'd'].forEach(k => { box.querySelector(`[data-v="${k}"]`).innerHTML = `${fmt(val(k))}\u00a0${C.U}`; });
      }
      const borner = (k, v) => (k === 'g' ? Math.max(Math.ceil((A.min - C.x) / pas - 1e-6), Math.min(-1, v)) : Math.min(Math.floor((A.max - C.x) / pas + 1e-6), Math.max(1, v)));
      const bouger = (k, v) => { v = borner(k, v); if (fini || v === e[k]) return; e[k] = v; api.effacer(); rendre(); };
      // glisser : la figure garde le pointeur
      let pris = null;
      const abscisse = ev => { const r = F.querySelector('svg').getBoundingClientRect(); return (ev.clientX - r.left) * W / r.width; };
      const versPas = x => Math.round((A.min + (x - X(A.min)) / (X(A.max) - X(A.min)) * (A.max - A.min) - C.x) / pas);
      F.addEventListener('pointerdown', ev => { if (fini) return; const x = abscisse(ev); pris = x < X(C.x) ? 'g' : 'd'; try { F.setPointerCapture(ev.pointerId); } catch (err) { /* rien */ } if (ev.pointerType === 'mouse') ev.preventDefault(); });
      F.addEventListener('pointermove', ev => { if (pris) bouger(pris, versPas(abscisse(ev))); });
      ['pointerup', 'pointercancel'].forEach(t => F.addEventListener(t, () => { pris = null; }));
      box.querySelectorAll('.bas-b').forEach(x => { x.onclick = () => bouger(x.dataset.k, e[x.dataset.k] + (+x.dataset.s)); });
      if (window.ResizeObserver) new ResizeObserver(() => { if (Math.min(Math.round(F.clientWidth), 600) !== W) rendre(); }).observe(F); else addEventListener('resize', rendre);
      rendre();
      const fin = () => { fini = true; e.g = -4; e.d = 4; box.classList.add('fige'); box.querySelectorAll('.bas-b').forEach(x => { x.disabled = true; }); b.fermer(); rendre(); };
      b.onclick = () => {
        if (api.fini()) return;
        if (e.g === -4 && e.d === 4) { fin(); api.reussi(); return; }
        api.erreur(e.g === -2 && e.d === 2 ? `Tu as placé une seule fois u(${C.n}) de chaque côté : il en faut <b>2</b>.` : e.g !== -e.d ? 'La barre doit être symétrique : la même longueur de chaque côté de la mesure.'
          : `2 u(${C.n}) = 2 × ${fmt(C.u)} ${C.U}. Enlève cette valeur à gauche, ajoute-la à droite.`);
        secouer(box);
      };
      return { montrer: fin };
    } }, o);
  }

  /* ---------- Conclure sur le graphique ---------- */
  const compatible = C => Math.abs(C.x - C.r) <= 2 * C.u;
  const figC = C => figBarre({ x: C.x, u: C.u, ref: C.r, nom: C.n, unite: C.U });
  function partieConclure(C, q) {
    const ok = compatible(C), R = `${C.n}<sub>ref</sub>`;
    return fq.choix(q || 'La mesure est-elle compatible avec la valeur de référence ?', [opt('oui', `Oui : ${R} est dans la barre.`), opt('non', `Non : ${R} est en dehors de la barre.`), opt('dif', 'Non : les deux valeurs sont différentes.')], ok ? 'oui' : 'non', { colonne: true, melanger: false,
      indices: { dif: 'Une mesure n\'est presque jamais égale à la valeur de référence. Regarde si la valeur de référence est dans la barre.', oui: 'Regarde le trait pointillé : il est en dehors de la barre.', non: 'Regarde le trait pointillé : il est dans la barre.' },
      solution: `<p>${ok ? 'La valeur de référence est dans la barre : elle est compatible avec la mesure.' : 'La valeur de référence est en dehors de la barre : elle n\'est pas compatible avec la mesure.'}</p><p>${ok ? C.oui : C.non}</p>` });
  }

  /* ============================================================
     PAGE D'EXERCICES (même présentation que incertitudes/modules/module_5.html)
     o = { app, page, cle (stockage), n (numéro du module), intro } ; contenu : INC.EXERCICES, INC.GROUPES_EX
     Barème par question : 2 points, 1 après une erreur, 0 si la correction est affichée.
     ============================================================ */
  function pageExercices(P) {
    const app = P.app, EX = INC.EXERCICES;
    const lireR = () => { try { return JSON.parse(localStorage.getItem(P.cle)) || {}; } catch (e) { return {}; } };
    const noter = (id, pts, max) => { try { const r = lireR(); if (!r[id] || pts / max > r[id].pts / r[id].max) r[id] = { pts, max }; localStorage.setItem(P.cle, JSON.stringify(r)); } catch (e) { /* stockage indisponible */ } };
    function liste() {
      const res = lireR();
      app.innerHTML = `<div class="er-card"><span class="er-badge">MODULE ${P.n} · EXERCICES</span><h2 class="er-titre">Exercices</h2><p class="er-contexte">${P.intro}</p>
          <p class="er-petit" style="margin-top:8px">Barème de chaque question : 2 points juste du premier coup, 1 point après une erreur, 0 point si tu regardes la correction.</p></div>
        ${INC.GROUPES_EX.map(g => `<div class="er-card ph-ex-groupe"><h3 class="cours-titre">${g.titre}</h3><div class="ph-ex-liste">${EX.filter(e => e.groupe === g.id).map(e => { const r = res[e.id];
          return `<button type="button" class="ph-ex-carte${r ? ' fait' : ''}" data-id="${e.id}"><span class="ph-ex-num">${r ? '✓' : e.id}</span><span><span class="ph-ex-titre" style="display:block">Exercice ${e.id} : ${e.titre}</span><span class="ph-ex-desc" style="display:block">${e.desc}</span>${r ? `<span class="ph-ex-score" style="display:block">Meilleur score : ${r.pts} / ${r.max}</span>` : ''}</span></button>`; }).join('')}</div></div>`).join('')}`;
      app.querySelectorAll('.ph-ex-carte').forEach(b => { b.onclick = () => exercice(EX.findIndex(e => e.id === b.dataset.id)); });
      window.scrollTo(0, 0);
    }
    function exercice(i) {
      const e = EX[i], ps = e.parties(), max = ps.length * 2, suivant = EX[i + 1];
      app.innerHTML = `<div class="er-card"><div class="ph-ex-nav"><span class="er-badge" style="margin:0">MODULE ${P.n} · EXERCICE ${e.id}</span><button type="button" class="ph-retour-liste" data-a="liste">← Liste des exercices</button></div><h2 class="er-titre" style="margin-top:8px">${e.titre}</h2></div>
        <div class="er-card ph-contexte">${e.contexte}</div><div class="er-card ph-question"><div data-a="parties"></div><div data-a="bilan"></div></div>`;
      window.scrollTo(0, 0);
      app.querySelector('[data-a="liste"]').onclick = liste;
      // évite qu'un double appui sur « Exercice suivant » réponde à la nouvelle question
      app.style.pointerEvents = 'none'; setTimeout(() => { app.style.pointerEvents = ''; }, 350);
      INC.question(app.querySelector('[data-a="parties"]'), { parties: ps }, { fin(_, etat) {
        const pts = etat.details.reduce((s, d) => s + (d.vue ? 0 : d.erreurs ? 1 : 2), 0), b = app.querySelector('[data-a="bilan"]');
        noter(e.id, pts, max);
        b.innerHTML = `<div class="${pts ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${pts ? 'er-ok' : ''}">Exercice terminé : ${pts} / ${max} points.</b></p>${pts === max ? '<p>Tout juste du premier coup, bravo !</p>' : '<p>Relis les corrections, puis refais l\'exercice plus tard pour vérifier.</p>'}</div>
          <div class="er-actions"><button type="button" class="btn-secondary" data-a="re">↺ Refaire</button><button type="button" class="btn-secondary" data-a="liste2">Liste des exercices</button>${suivant ? `<button type="button" class="btn-primary" data-a="suiv">Exercice ${suivant.id} →</button>` : ''}</div>`;
        b.querySelector('[data-a="re"]').onclick = () => exercice(i);
        b.querySelector('[data-a="liste2"]').onclick = liste;
        if (suivant) b.querySelector('[data-a="suiv"]').onclick = () => exercice(i + 1);
        if (pts === max) INC.confettis();
        setTimeout(() => b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      } }, 'exercice');
    }
    liste();
    INC.menu(P.page);
  }

  /* ============================================================
     PAGE « MA CALCULATRICE » (comme incertitudes/modules/module_2_calculatrice.html) : mode d'emploi, puis vérification
     o = { guide, verif (zones), suite [href, texte], tailles (nombres de mesures), nbParties (2 : moyenne et écart-type) }
     Page faite quand deux séries ont été traitées sans afficher la réponse.
     ============================================================ */
  function pageCalculatrice(P) {
    INC.modeEmploi(P.guide);
    let reussies = 0, num = 0; const ordre = INC.melanger(INC.SERIES_A), zone = P.verif;
    (function serie() {
      num++;
      const ex = num === 1, c = ex ? { gr: 'm', moy: 'm̄', unite: 'g', dec: 2 } : ordre[(num - 2) % ordre.length], t = ex ? { L: INC.SERIE_EX, st: INC.stats(INC.SERIE_EX) } : INC.tirerSerie(c, INC.hasard(P.tailles));
      zone.innerHTML = `<h3 class="cours-titre">${ex ? 'Vérifie : la série de l\'exemple' : 'Une autre série'}</h3><div class="ph-enonce"><p>${ex ? 'On pèse 5 fois le même objet :' : c.txt(t.L.length)}</p>${INC.ecrireSerie(t.L, c.dec)}<p class="er-petit">Valeurs en ${c.unite}. n = ${t.L.length}. ${ex ? '' : 'Efface d\'abord la série précédente !'}</p></div><div data-p></div><div data-b></div>`;
      INC.question(zone.querySelector('[data-p]'), { parties: INC.partiesSerie(t.st, { unite: c.unite, nom: c.gr, moy: c.moy, dec: c.dec }).slice(0, P.nbParties) }, { fin(p) {
        if (p) reussies++;
        const ok = reussies >= 2, b = zone.querySelector('[data-b]');
        if (ok) window.SOM.marquer({ fait: true });
        b.innerHTML = `<div class="${p ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${p ? 'er-ok' : ''}">${p ? (ok ? 'Tu maîtrises ta calculatrice.' : 'Série réussie. Encore une pour être sûr.') : 'Réponse affichée : refais une série.'}</b></p></div>
          <div class="er-actions"><button type="button" class="${ok ? 'btn-secondary' : 'btn-primary'}" data-re>Une autre série →</button>${ok ? `<a class="btn-primary" style="text-decoration:none" href="${P.suite[0]}">${P.suite[1]}</a>` : ''}</div>`;
        b.querySelector('[data-re]').onclick = () => { serie(); zone.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        setTimeout(() => b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      } }, 'cours');
    })();
  }

  Object.assign(INC, { P95, CHANCES, tolU, figBarre, dessinerBarre, figHisto, figPoints, compter, etaler, partieHisto, partieBarre, compatible, figC, partieConclure, pageExercices, pageCalculatrice, halo, sansBalises: sans });
})();
