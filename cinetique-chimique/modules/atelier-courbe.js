/* ============================================================
   Atelier « lire une courbe cinétique » (module 2), sur un écran.
   Une courbe de la banque CCH.COURBES (courbes.js : exercices de la feuille) sur un graphique quadrillé
   (SVG propre à l'application, comme le graphique quadrillé des cours), avec trois outils qu'on glisse
   au doigt ou à la souris :
     asymptote   droite horizontale à placer sur la valeur finale (poignée à droite) ;
     moitié      droite horizontale à placer à mi-chemin entre la valeur initiale et la valeur finale
                 (poignée à gauche) ; son intersection avec la courbe est reportée sur l'axe des temps (tirets) ;
     tangente    un seul point, qu'on glisse le long de la courbe : la droite reste toujours tangente à la courbe ;
                 les coordonnées du point de contact M et d'un second point N de la tangente sont affichées
                 (coefficient directeur).
   Les valeurs des droites horizontales sont affichées ; le temps lu sur l'axe ne l'est pas (lecture).
   Mesures (à la place de défis), sur chaque courbe : t½ (lu sur l'axe) ; sur les courbes de concentration,
   vitesse volumique à une date tirée au hasard (souvent t = 0, une autre date avec « Autre date »), à 5 % près,
   avec le signe : v_app = coefficient directeur, v_disp = −coefficient directeur.
   L'atelier est fait (sommaire) avec t½ sur 3 courbes et 3 vitesses volumiques.
   CCH.atelierCourbe(zone)
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH;
  const NB = ' ';
  const { fmt, cs, COUL, ENCRE, ENCRE2, POLICE, f1, el2 } = CCH;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const nomHTML = s => String(s).replace(/_(\w)/g, '<sub>$1</sub>').replace(/\^(\S+?)(?=\)| |$)/, '<sup>$1</sup>');
  const nomSVG = s => String(s).replace(/_(\w)/g, '<tspan font-size="9" dy="3">$1</tspan><tspan dy="-3">​</tspan>').replace(/\^\+/, '<tspan font-size="9" dy="-5">+</tspan><tspan dy="5">​</tspan>');
  const nombre = v => (Math.abs(v) < 1e-9 ? '0' : Math.abs(v) >= 100 ? fmt(Math.round(v)) : cs(v, 3));

  function atelierCourbe(zone) {
    const bilanHTML = `<div class="cch-bilan">
      <div class="cle"><p><b>t<sub>1/2</sub></b>${NB}: durée au bout de laquelle l'avancement atteint la moitié de sa valeur finale. On trace l'asymptote (valeur finale), on place la moitié du chemin parcouru, on lit le temps sur l'axe.</p></div>
      <div class="cle"><p><b>Vitesse volumique</b> à une date${NB}: coefficient directeur de la tangente à la courbe de concentration, <span class="cch-nobr">v<sub>app</sub>${NB}=${NB}d[P]/dt</span> pour un produit, <span class="cch-nobr">v<sub>disp</sub>${NB}=${NB}−d[R]/dt</span> pour un réactif (positive).</p></div>
      <div class="cle"><p>Absorbance${NB}: A${NB}=${NB}k${NB}c${NB}; conductivité${NB}: proportionnelle à l'avancement quand les ions sont formés. On convertit la mesure en concentration ou en quantité avant de calculer une vitesse.</p></div></div>`;
    const C_ = CCH.cadre(zone, {
      badge: 'MODULE 2 · ATELIER', titre: 'Lire une courbe cinétique', cls: 'cch-lc',
      bande: '<div class="cch-bande" data-a="titre"></div>',
      bas: '<div class="cch-bande" data-a="lectures" aria-live="polite"></div>',
      onglets: [
        { id: 'courbe', nom: 'Courbes', sections: ['courbe'] },
        { id: 'outils', nom: 'Outils', sections: ['outils'] },
        { id: 'mesures', nom: 'Mesures', sections: ['mesures'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'courbe', html: `<div class="cch-lc-liste" data-a="liste" role="group" aria-label="Courbe">${CCH.COURBES.map(c => `<button type="button" data-c="${c.id}" aria-pressed="false"><b>Ex.${NB}${c.ex}</b> ${nomHTML(c.grandeur.replace(/ \(.*\)/, ''))}${NB}(t) <small>${c.nom}</small></button>`).join('')}</div>
          <p class="cch-p cch-petit">Absorbance, conductivité${NB}: <a href="../../analyse-physique/index.html" target="_blank" rel="noopener">Méthodes physiques d'analyse ↗</a></p>` },
        { id: 'outils', html: `<label class="cch-cocher"><input type="checkbox" data-o="asy"> Asymptote (poignée à droite)</label>
          <label class="cch-cocher"><input type="checkbox" data-o="moi"> Moitié et report sur l'axe (poignée à gauche)</label>
          <label class="cch-cocher"><input type="checkbox" data-o="tan"> Tangente (glisse son point le long de la courbe)</label>
          <p class="cch-p cch-petit">Les poignées se glissent au doigt ou à la souris. Les valeurs des droites sont affichées sous le graphique.</p>` },
        { id: 'mesures', html: '<div data-a="zoneMesures"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;
    C_.fig.innerHTML = '<svg class="cch-sim-svg cch-lc-svg" data-a="svg" role="img" aria-label="Courbe cinétique et outils de lecture"></svg>';
    const svg = $('svg');

    const concentration = c => c.type === 'P' || c.type === 'R';

    /* ---------- état ---------- */
    const st = { c: null, asy: null, moi: null, tan: null, outils: { asy: false, moi: false, tan: false }, date: null,
      t12Faits: new Set(), vFaites: 0, marque: false };
    let G = null;                                     // géométrie du dessin
    function choisir(id) {
      const c = CCH.COURBES.find(x => x.id === id) || CCH.COURBES[0];
      st.c = c;
      const f = CCH.fonctionCourbe(c), y0 = f(c.x[0]), yf = CCH.finale(c), dy = c.y[1] - c.y[0];
      // outils à des positions de départ volontairement fausses
      st.asy = c.y[0] + dy * (yf > y0 ? .55 : .3);
      st.moi = c.y[0] + dy * (yf > y0 ? .25 : .7);
      st.tan = { t: c.x[0] + (c.x[1] - c.x[0]) * .3 };
      st.date = concentration(c) ? nouvelleDate(c, null) : null;
      $('liste').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c.id)));
      $('titre').innerHTML = `<span><b>Ex.${NB}${c.ex}</b> · ${c.eq}</span><span>${c.texte}</span>`;
      dessiner(); mesures();
    }
    $('liste').querySelectorAll('button').forEach(b => { b.onclick = () => choisir(b.dataset.c); });
    zone.querySelectorAll('[data-o]').forEach(i => { i.onchange = () => { st.outils[i.dataset.o] = i.checked; dessiner(); }; });

    /* ---------- dessin ---------- */
    function dessiner() {
      const c = st.c, r = C_.fig.getBoundingClientRect(), W = Math.max(200, Math.round(r.width)), H = Math.max(140, Math.round(r.height));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const [x0, x1, xp] = c.x, [y0, y1, yp] = c.y, [sx, sy] = c.sous;
      const mg = 52, md = 16, mh = 22, mb = 30;
      const X = v => mg + (v - x0) / (x1 - x0) * (W - mg - md), Y = v => H - mb - (v - y0) / (y1 - y0) * (H - mb - mh);
      const Xi = px => x0 + (px - mg) / (W - mg - md) * (x1 - x0), Yi = py => y0 + (H - mb - py) / (H - mb - mh) * (y1 - y0);
      G = { X, Y, Xi, Yi, W, H, mg, md, mh, mb };
      const f = CCH.fonctionCourbe(c);
      let g = '';
      const nxs = Math.round((x1 - x0) / xp * sx), nys = Math.round((y1 - y0) / yp * sy);
      for (let k = 0; k <= nxs; k++) { const x = X(x0 + k * xp / sx); g += `<line x1="${f1(x)}" y1="${f1(Y(y0))}" x2="${f1(x)}" y2="${f1(Y(y1))}" stroke="${COUL.grille}" stroke-width="${k % sx ? .6 : 1.1}"/>`; }
      for (let k = 0; k <= nys; k++) { const y = Y(y0 + k * yp / sy); g += `<line x1="${f1(X(x0))}" y1="${f1(y)}" x2="${f1(X(x1))}" y2="${f1(y)}" stroke="${COUL.grille}" stroke-width="${k % sy ? .6 : 1.1}"/>`; }
      g += CCH.fl(X(x0), Y(y0), X(x1) + 12, Y(y0), ENCRE, { ep: 1.4, lt: 8 }) + CCH.fl(X(x0), Y(y0), X(x0), Y(y1) - 12, ENCRE, { ep: 1.4, lt: 8 });
      const t = (x, y, s, o) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${(o && o.t) || 11}" font-weight="${(o && o.g) || 600}" fill="${(o && o.c) || ENCRE2}" text-anchor="${(o && o.a) || 'middle'}" font-family="${POLICE}">${s}</text>`;
      for (let v = x0; v <= x1 + 1e-9; v += xp) g += t(X(v), Y(y0) + 15, fmt(+v.toFixed(6)));
      for (let v = y0 + yp; v <= y1 + 1e-9; v += yp) g += t(X(x0) - 5, Y(v) + 4, fmt(+v.toFixed(6)), { a: 'end' });
      g += t(X(x1) + 4, Y(y0) - 7, `t (${c.ut})`, { a: 'end', t: 12, c: ENCRE, g: 700 }) + t(X(x0) + 7, Y(y1) - 6, nomSVG(c.grandeur), { a: 'start', t: 12, c: ENCRE, g: 700 });
      // courbe et mesures
      const coul = c.type === 'R' ? COUL.R : c.type === 'P' ? COUL.P : COUL.mesure;
      let p = '';
      for (let j = 0; j <= 300; j++) { const x = x0 + (x1 - x0) * j / 300; p += (j ? ' L' : 'M') + f1(X(x)) + ' ' + f1(Y(Math.max(y0, Math.min(y1, f(x))))); }
      g += `<path d="${p}" fill="none" stroke="${coul}" stroke-width="2.4"/>`;
      if (c.pts) c.pts.forEach(([a, b]) => { g += `<path d="M${f1(X(a) - 4)} ${f1(Y(b))} H${f1(X(a) + 4)} M${f1(X(a))} ${f1(Y(b) - 4)} V${f1(Y(b) + 4)}" stroke="${ENCRE}" stroke-width="1.6"/>`; });
      // outils
      const poignee = (x, y, nom, lab) => `<g data-p="${nom}" class="cch-lc-poignee" aria-label="${lab}"><circle cx="${f1(x)}" cy="${f1(y)}" r="22" fill="transparent"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="${COUL.fond}" stroke="${COUL.repere}" stroke-width="2.4"/></g>`;
      let lect = [];
      if (st.outils.asy) {
        g += `<line x1="${f1(X(x0))}" y1="${f1(Y(st.asy))}" x2="${f1(X(x1))}" y2="${f1(Y(st.asy))}" stroke="${ENCRE}" stroke-width="1.6" stroke-dasharray="7 4"/>`;
        g += poignee(X(x1) - 14, Y(st.asy), 'asy', 'Poignée de l\'asymptote');
        lect.push(`Asymptote${NB}: <b>${nombre(st.asy)}</b>${c.uy ? NB + c.uy : ''}`);
      }
      if (st.outils.moi) {
        const tm = intersection(st.moi);
        g += `<line x1="${f1(X(x0))}" y1="${f1(Y(st.moi))}" x2="${f1(X(x1))}" y2="${f1(Y(st.moi))}" stroke="${COUL.repere}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
        if (tm != null) g += `<line x1="${f1(X(tm))}" y1="${f1(Y(st.moi))}" x2="${f1(X(tm))}" y2="${f1(Y(y0))}" stroke="${COUL.repere}" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="${f1(X(tm))}" cy="${f1(Y(st.moi))}" r="4.5" fill="${COUL.repere}"/>`;
        g += poignee(X(x0) + 14, Y(st.moi), 'moi', 'Poignée de la droite de la moitié');
        lect.push(`Moitié${NB}: <b>${nombre(st.moi)}</b>${c.uy ? NB + c.uy : ''}`);
      }
      if (st.outils.tan) {
        // tangente au point de contact M : pente = dérivée de la courbe ; N = l'extrémité du tracé la plus éloignée de M
        const T = st.tan, yc = f(T.t), pente = CCH.deriveeCourbe(c)(T.t), D = 3 * (x1 - x0);
        const k = CCH.couper(T.t - D, yc - D * pente, T.t + D, yc + D * pente, x0, x1, y0, y1);
        if (k) {
          g += `<line x1="${f1(X(k[0]))}" y1="${f1(Y(k[1]))}" x2="${f1(X(k[2]))}" y2="${f1(Y(k[3]))}" stroke="${COUL.tangente}" stroke-width="1.8"/>`;
          const N = Math.hypot(X(k[0]) - X(T.t), Y(k[1]) - Y(yc)) > Math.hypot(X(k[2]) - X(T.t), Y(k[3]) - Y(yc)) ? [k[0], k[1]] : [k[2], k[3]];
          g += `<circle cx="${f1(X(N[0]))}" cy="${f1(Y(N[1]))}" r="4.5" fill="${COUL.tangente}"/>`;
          g += t(X(N[0]) + (X(N[0]) > X(T.t) ? -8 : 8), Y(N[1]) + (Y(N[1]) > Y(yc) ? -8 : 16), 'N', { a: X(N[0]) > X(T.t) ? 'end' : 'start', t: 12, c: ENCRE, g: 700 });
          g += t(X(T.t) + 12, Y(yc) - 12, 'M', { a: 'start', t: 12, c: ENCRE, g: 700 });
          lect.push(`Tangente${NB}: M(${nombre(T.t)}${NB};${NB}${nombre(yc)}) et N(${nombre(N[0])}${NB};${NB}${nombre(N[1])})`);
        }
        g += poignee(X(T.t), Y(yc), 'tanP', 'Point de contact de la tangente');
      }
      svg.innerHTML = g;
      $('lectures').innerHTML = lect.length ? lect.map(s => `<span>${s}</span>`).join('') : '<span>Coche un outil dans l\'onglet « Outils ».</span>';
    }
    // date où la courbe vaut y (courbe monotone : dichotomie)
    function intersection(y) {
      const c = st.c, f = CCH.fonctionCourbe(c);
      let a = c.x[0], b = c.x[1];
      const fa = f(a) - y, fb = f(b) - y;
      if (fa * fb > 0) return null;
      for (let i = 0; i < 60; i++) { const m = (a + b) / 2, fm = f(m) - y; if ((fa < 0) === (fm < 0)) a = m; else b = m; }
      return (a + b) / 2;
    }

    /* ---------- glisser les poignées ---------- */
    CCH.glisser(C_.fig, pt => {
      if (!G) return null;
      const proche = [['asy', st.outils.asy && [G.X(st.c.x[1]) - 14, G.Y(st.asy)]], ['moi', st.outils.moi && [G.X(st.c.x[0]) + 14, G.Y(st.moi)]],
        ['tanP', st.outils.tan && [G.X(st.tan.t), G.Y(CCH.fonctionCourbe(st.c)(st.tan.t))]]]
        .filter(x => x[1]).map(([n, [x, y]]) => [n, Math.hypot(pt.x - x, pt.y - y)]).sort((a, b) => a[1] - b[1]);
      if (!proche.length || proche[0][1] > 26) return null;
      const nom = proche[0][0], c = st.c;
      const borneY = v => Math.max(c.y[0], Math.min(c.y[1], v)), borneX = v => Math.max(c.x[0], Math.min(c.x[1], v));
      return {
        move(p) {
          if (nom === 'asy') st.asy = borneY(G.Yi(p.y));
          else if (nom === 'moi') st.moi = borneY(G.Yi(p.y));
          else st.tan.t = borneX(G.Xi(p.x));     // le point glisse le long de la courbe
          dessiner();
        },
      };
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (st.c) dessiner(); }).observe(C_.fig);

    /* ---------- mesures ---------- */
    const uv = c => `${c.uy}·${c.ut}<sup>−1</sup>`;
    // date de la vitesse à calculer : souvent t = 0, sinon une graduation de la première moitié de l'axe (jamais la même deux fois de suite)
    function nouvelleDate(c, avant) {
      const dates = [c.x[0], c.x[0]];
      for (let v = c.x[0] + c.x[2] / 2; v <= c.x[0] + (c.x[1] - c.x[0]) * .55 + 1e-9; v += c.x[2] / 2) dates.push(+v.toFixed(6));
      let d;
      do { d = CCH.hasard(dates); } while (d === avant && dates.some(x => x !== avant));
      return d;
    }
    const vrai = c => (c.type === 'P' ? 1 : -1) * CCH.deriveeCourbe(c)(st.date);
    // champ de réponse dans le texte d'une mesure
    function champ(zt, nom, lab, unite, valider, calc) {
      const d = document.createElement('div');
      d.className = 'cch-at-champs';
      const ch = CCH.champ({ petit: true, signe: nom === 'v', aria: lab.replace(/<[^>]+>/g, '') });
      d.innerHTML = `<span>${lab}</span>`;
      d.appendChild(ch.el);
      d.insertAdjacentHTML('beforeend', `<span>${unite}</span>${calc ? CCH.CALC : ''}<button type="button" class="btn-small">Valider</button>`);
      zt.appendChild(d);
      const go = () => { const v = CCH.lire(ch.input.value); if (isNaN(v)) { C_.message('Écris un nombre.', 'refus'); return; } valider(v); };
      d.querySelector('.btn-small').onclick = go;
      ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    }
    function bilan() {
      const n = st.t12Faits.size, v = st.vFaites;
      if (!st.marque && n >= 3 && v >= 3) { st.marque = true; window.SOM.marquer({ fait: true }); }
      $('liste').querySelectorAll('button').forEach(b => b.classList.toggle('cch-lc-fait', st.t12Faits.has(b.dataset.c)));
      return `<p class="cch-p cch-petit">Mesures réussies${NB}: t<sub>1/2</sub> sur <b>${n}</b> courbe${n > 1 ? 's' : ''}, <b>${v}</b> vitesse${v > 1 ? 's' : ''} volumique${v > 1 ? 's' : ''}${st.marque ? `${NB}: atelier terminé, bravo${NB}!` : ` (atelier terminé avec t<sub>1/2</sub> sur 3 courbes et 3 vitesses).`}</p>`;
    }
    function mesures() {
      const c = st.c, z = $('zoneMesures');
      z.innerHTML = `<div class="cch-lc-mes" data-m="t12"><p class="cch-p"><b>Temps de demi-réaction.</b> ${st.t12Faits.has(c.id) ? '<b class="cch-ok">✓</b> ' : ''}Trace l'asymptote, place la moitié, puis lis t<sub>1/2</sub> sur l'axe des temps.</p></div>
        <div class="cch-lc-mes" data-m="v"></div><div data-m="bilan">${bilan()}</div>`;
      champ(z.querySelector('[data-m="t12"]'), 't12', `t<sub>1/2</sub>${NB}=`, c.ut, v => {
        const ok = Math.abs(v - c.t12) <= Math.max(.05 * c.t12, (c.x[2] / c.sous[0]) * .6);
        if (ok) { st.t12Faits.add(c.id); C_.message(`Oui${NB}: t<sub>1/2</sub>${NB}≈${NB}${fmt(c.t12)}${NB}${c.ut} pour cette courbe (ex.${NB}${c.ex}).`, 'ok'); mesures(); }
        else C_.message('Pas tout à fait. Place la droite de la moitié à mi-chemin entre la valeur initiale et la valeur finale, puis lis la date au pied des tirets.', 'refus');
      });
      const zv = z.querySelector('[data-m="v"]');
      if (!concentration(c)) { zv.innerHTML = '<p class="cch-p"><b>Vitesse volumique.</b> Choisis une courbe de concentration (onglet «${NB}Courbes${NB}») pour calculer une vitesse volumique.</p>'; return; }
      const nomV = c.type === 'P' ? 'app' : 'disp';
      zv.innerHTML = `<p class="cch-p"><b>Vitesse volumique.</b> Trace la tangente à la courbe à <b>t${NB}=${NB}${fmt(st.date)}${NB}${c.ut}</b>, puis calcule la vitesse volumique ${c.type === 'P' ? 'd\'apparition' : 'de disparition'} à cette date.</p>`;
      champ(zv, 'v', `v<sub>${nomV}</sub>(${fmt(st.date)}${NB}${c.ut})${NB}=`, uv(c), v => {
        const a = vrai(c);
        if (Math.abs(v - a) <= .05 * Math.abs(a)) {
          st.vFaites++;
          C_.message(`Juste${NB}: ${c.type === 'P' ? 'v<sub>app</sub> = coefficient directeur de la tangente' : 'v<sub>disp</sub> = − coefficient directeur de la tangente (positive)'}${NB}≈${NB}${nombre(a)}${NB}${uv(c)}. Nouvelle date proposée.`, 'ok');
          st.date = nouvelleDate(c, st.date); mesures();
        } else if (Math.abs(v + a) <= .05 * Math.abs(a)) C_.message('Attention au signe : une vitesse volumique de disparition est positive, v<sub>disp</sub> = −d[R]/dt.', 'refus');
        else if (st.outils.tan && Math.abs(st.tan.t - st.date) > (c.x[1] - c.x[0]) * .015) C_.message(`Ta tangente n'est pas à la bonne date${NB}: glisse son point jusqu'à t${NB}=${NB}${fmt(st.date)}${NB}${c.ut}.`, 'refus');
        else C_.message('Calcule le coefficient directeur de la tangente avec ses deux points M et N (affichés sous le graphique) : (y<sub>N</sub> − y<sub>M</sub>) / (t<sub>N</sub> − t<sub>M</sub>).', 'refus');
      }, true);
      zv.insertAdjacentHTML('beforeend', '<div class="er-actions" style="margin-top:6px"><button type="button" class="btn-small" data-m="autre">Autre date</button></div>');
      zv.querySelector('[data-m="autre"]').onclick = () => { st.date = nouvelleDate(c, st.date); mesures(); };
    }

    choisir('ex16');
    CCH.atelierEtat = () => ({ st, G, vrai: () => vrai(st.c) });             // pour vérifier l'application
  }

  Object.assign(CCH, { atelierCourbe });
})();
