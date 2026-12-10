/* ============================================================
   Atelier « lire une courbe cinétique » (module 2), sur un écran.
   Une courbe de la banque CCH.COURBES (courbes.js : exercices de la feuille) sur un graphique quadrillé
   (SVG propre à l'application, comme le graphique quadrillé des cours), avec trois outils qu'on glisse
   au doigt ou à la souris :
     asymptote   droite horizontale à placer sur la valeur finale (poignée à droite) ;
     moitié      droite horizontale à placer à mi-chemin entre la valeur initiale et la valeur finale
                 (poignée à gauche) ; son intersection avec la courbe est reportée sur l'axe des temps (tirets) ;
     tangente    point de contact qu'on glisse le long de la courbe, droite qu'on fait tourner avec sa
                 seconde poignée ; les coordonnées de ses deux poignées sont affichées (coefficient directeur).
   Les valeurs des droites horizontales sont affichées ; le temps lu sur l'axe ne l'est pas (lecture).
   Défis, dans n'importe quel ordre, sur la courbe choisie : asymptote, moitié, t½ (saisi), tangente à la date
   demandée (pente à 12 % près), vitesse volumique calculée avec SA tangente (4 % près, avec le signe :
   v_app = coefficient directeur, v_disp = −coefficient directeur), conversion A ou σ → quantité ou concentration.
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
  const nombre = v => (Math.abs(v) >= 100 ? fmt(Math.round(v)) : cs(v, 3));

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
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'courbe', html: `<div class="cch-lc-liste" data-a="liste" role="group" aria-label="Courbe">${CCH.COURBES.map(c => `<button type="button" data-c="${c.id}" aria-pressed="false"><b>Ex.${NB}${c.ex}</b> ${nomHTML(c.grandeur.replace(/ \(.*\)/, ''))}${NB}(t) <small>${c.nom}</small></button>`).join('')}</div>
          <p class="cch-p cch-petit">Absorbance, conductivité${NB}: <a href="../../analyse-physique/index.html">Méthodes physiques d'analyse ↗</a></p>` },
        { id: 'outils', html: `<label class="cch-cocher"><input type="checkbox" data-o="asy"> Asymptote (poignée à droite)</label>
          <label class="cch-cocher"><input type="checkbox" data-o="moi"> Moitié et report sur l'axe (poignée à gauche)</label>
          <label class="cch-cocher"><input type="checkbox" data-o="tan"> Tangente (glisse le point, tourne la droite)</label>
          <p class="cch-p cch-petit">Les poignées se glissent au doigt ou à la souris. Les valeurs des droites sont affichées sous le graphique.</p>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;
    C_.fig.innerHTML = '<svg class="cch-sim-svg cch-lc-svg" data-a="svg" role="img" aria-label="Courbe cinétique et outils de lecture"></svg>';
    const svg = $('svg');

    /* ---------- état ---------- */
    const st = { c: null, asy: null, moi: null, tan: null, outils: { asy: false, moi: false, tan: false }, t12: null, v: null, conv: null };
    let G = null;                                     // géométrie du dessin
    function choisir(id) {
      const c = CCH.COURBES.find(x => x.id === id) || CCH.COURBES[0];
      st.c = c;
      const f = CCH.fonctionCourbe(c), y0 = f(c.x[0]), yf = CCH.finale(c), dy = c.y[1] - c.y[0];
      // outils à des positions de départ volontairement fausses
      st.asy = c.y[0] + dy * (yf > y0 ? .55 : .3);
      st.moi = c.y[0] + dy * (yf > y0 ? .25 : .7);
      const tt = c.tTan;
      st.tan = { t: c.x[0] + (c.x[1] - c.x[0]) * .3, pente: CCH.deriveeCourbe(c)(tt) * .45, L: (c.x[1] - c.x[0]) * .22 };
      st.t12 = null; st.v = null; st.conv = null;
      $('liste').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c.id)));
      $('titre').innerHTML = `<span><b>Ex.${NB}${c.ex}</b> · ${c.eq}</span><span>${c.texte}</span>`;
      dessiner(); verifier(); D.rafraichir();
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
        const T = st.tan, yc = f(T.t), A = [T.t, yc], B = [T.t + T.L, yc + T.pente * T.L];
        const k = CCH.couper(T.t - 3 * (x1 - x0), yc - 3 * (x1 - x0) * T.pente, T.t + 3 * (x1 - x0), yc + 3 * (x1 - x0) * T.pente, x0, x1, y0, y1);
        if (k) g += `<line x1="${f1(X(k[0]))}" y1="${f1(Y(k[1]))}" x2="${f1(X(k[2]))}" y2="${f1(Y(k[3]))}" stroke="${COUL.tangente}" stroke-width="1.8"/>`;
        g += poignee(X(A[0]), Y(A[1]), 'tanP', 'Point de contact de la tangente') + poignee(X(B[0]), Y(B[1]), 'tanR', 'Poignée pour tourner la tangente');
        lect.push(`Tangente${NB}: M<sub>1</sub>(${nombre(A[0])}${NB};${NB}${nombre(A[1])}) et M<sub>2</sub>(${nombre(B[0])}${NB};${NB}${nombre(B[1])})`);
      }
      svg.innerHTML = g;
      $('lectures').innerHTML = lect.length ? lect.map(s => `<span>${s}</span>`).join('') : '<span>Coche un outil dans l\'onglet « Outils ».</span>';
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
        ['tanR', st.outils.tan && [G.X(st.tan.t + st.tan.L), G.Y(CCH.fonctionCourbe(st.c)(st.tan.t) + st.tan.pente * st.tan.L)]],
        ['tanP', st.outils.tan && [G.X(st.tan.t), G.Y(CCH.fonctionCourbe(st.c)(st.tan.t))]]]
        .filter(x => x[1]).map(([n, [x, y]]) => [n, Math.hypot(pt.x - x, pt.y - y)]).sort((a, b) => a[1] - b[1]);
      if (!proche.length || proche[0][1] > 26) return null;
      const nom = proche[0][0], c = st.c;
      const borneY = v => Math.max(c.y[0], Math.min(c.y[1], v)), borneX = v => Math.max(c.x[0], Math.min(c.x[1], v));
      return {
        move(p) {
          if (nom === 'asy') st.asy = borneY(G.Yi(p.y));
          else if (nom === 'moi') st.moi = borneY(G.Yi(p.y));
          else if (nom === 'tanP') st.tan.t = borneX(G.Xi(p.x));
          else {
            // la seconde poignée fixe la pente (et la longueur, au moins un dixième de l'axe)
            const tx = G.Xi(p.x) - st.tan.t, ty = G.Yi(p.y) - CCH.fonctionCourbe(c)(st.tan.t);
            if (Math.abs(tx) > (c.x[1] - c.x[0]) * .05) { st.tan.pente = ty / tx; st.tan.L = tx; }
          }
          dessiner();
        },
        fin() { verifier(); },
      };
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (st.c) dessiner(); }).observe(C_.fig);

    /* ---------- défis ---------- */
    const yInit = c => CCH.fonctionCourbe(c)(c.x[0]);
    const cible = c => (yInit(c) + CCH.finale(c)) / 2;
    const ech = c => c.y[1] - c.y[0];
    const tanOk = () => st.outils.tan && Math.abs(st.tan.t - st.c.tTan) <= (st.c.x[1] - st.c.x[0]) * .015 &&
      Math.abs(st.tan.pente - CCH.deriveeCourbe(st.c)(st.c.tTan)) <= .12 * Math.abs(CCH.deriveeCourbe(st.c)(st.c.tTan));
    const concentration = c => c.type === 'P' || c.type === 'R';
    const uv = c => `${c.uy}·${c.ut}<sup>−1</sup>`;
    // champ de réponse dans le texte d'un défi
    function champDefi(zt, nom, lab, unite, valider, calc) {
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
    const D = CCH.defis($('zoneDefis'), [
      { t: '<b>Asymptote.</b> Coche l\'outil « Asymptote » et place la droite sur la valeur finale de la courbe.',
        ok: () => st.outils.asy && Math.abs(st.asy - CCH.finale(st.c)) <= .02 * ech(st.c) },
      { t: '<b>Moitié.</b> Place la droite de la moitié à mi-chemin entre la valeur initiale et la valeur finale (pour un produit formé à partir de 0 : la moitié de la valeur finale).',
        ok: () => st.outils.moi && Math.abs(st.moi - cible(st.c)) <= .02 * ech(st.c) },
      { t: '<b>Temps de demi-réaction.</b> Lis t<sub>1/2</sub> sur l\'axe des temps, au pied des tirets du report.',
        ok: () => st.t12 != null },
      { t: '<b>Tangente.</b> Sur une courbe de concentration, place la tangente à la date demandée (affichée ici quand la courbe est choisie).',
        ok: () => concentration(st.c) && tanOk() },
      { t: '<b>Vitesse volumique.</b> Avec ta tangente, calcule la vitesse volumique à cette date (d\'apparition pour un produit, de disparition pour un réactif).',
        ok: () => st.v != null },
      { t: '<b>Conversion.</b> Sur une courbe d\'absorbance ou de conductivité, convertis la mesure (formule dans la présentation de la courbe).',
        ok: () => st.conv != null },
    ], {
      bilan: 'Tous les défis sont réussis : asymptote, moitié, t<sub>1/2</sub>, tangente, vitesse volumique, conversion.',
      apres: (i, zt) => {
        const c = st.c;
        if (!c) return;
        if (i === 2) champDefi(zt, 't12', `t<sub>1/2</sub>${NB}=`, c.ut, v => {
          const ok = Math.abs(v - c.t12) <= Math.max(.05 * c.t12, (c.x[2] / c.sous[0]) * .6);
          if (ok) { st.t12 = v; C_.message(`Oui${NB}: t<sub>1/2</sub>${NB}≈${NB}${fmt(c.t12)}${NB}${c.ut} pour cette courbe (ex.${NB}${c.ex}).`, 'ok'); verifier(); }
          else C_.message('Pas tout à fait. Place la droite de la moitié à mi-chemin entre la valeur initiale et la valeur finale, puis lis la date au pied des tirets.', 'refus');
        });
        if (i === 3) zt.insertAdjacentHTML('beforeend', concentration(c) ? `<p class="cch-p">Date demandée pour cette courbe${NB}: <b>t${NB}=${NB}${fmt(c.tTan)}${NB}${c.ut}</b>.</p>` : '<p class="cch-p">Choisis une courbe de concentration (onglet « Courbes »).</p>');
        if (i === 4) {
          if (!concentration(c)) { zt.insertAdjacentHTML('beforeend', '<p class="cch-p">Choisis une courbe de concentration (onglet « Courbes »).</p>'); return; }
          champDefi(zt, 'v', `v<sub>${c.type === 'P' ? 'app' : 'disp'}</sub>(${fmt(c.tTan)}${NB}${c.ut})${NB}=`, uv(c), v => {
            if (!tanOk()) { C_.message(`Place d'abord la tangente à t${NB}=${NB}${fmt(c.tTan)}${NB}${c.ut} (défi «${NB}Tangente${NB}»).`, 'refus'); return; }
            const pente = st.tan.pente, attendu = c.type === 'P' ? pente : -pente;
            if (Math.abs(v - attendu) <= .04 * Math.abs(attendu)) { st.v = v; C_.message(`Juste${NB}: ${c.type === 'P' ? 'v<sub>app</sub> = coefficient directeur' : 'v<sub>disp</sub> = − coefficient directeur (positive)'}${NB}≈${NB}${nombre(attendu)}${NB}${uv(c)}.`, 'ok'); verifier(); }
            else if (Math.abs(v + attendu) <= .04 * Math.abs(attendu)) C_.message('Attention au signe : une vitesse volumique de disparition est positive, v<sub>disp</sub> = −d[R]/dt.', 'refus');
            else C_.message('Calcule le coefficient directeur de ta tangente avec ses deux points M<sub>1</sub> et M<sub>2</sub> (affichés sous le graphique) : (y<sub>2</sub> − y<sub>1</sub>) / (t<sub>2</sub> − t<sub>1</sub>).', 'refus');
          }, true);
        }
        if (i === 5) {
          if (!c.conv) { zt.insertAdjacentHTML('beforeend', '<p class="cch-p">Choisis une courbe d\'absorbance (ex. 8) ou de conductivité (ex. 9).</p>'); return; }
          zt.insertAdjacentHTML('beforeend', `<p class="cch-p">${c.conv.q}</p>`);
          champDefi(zt, 'conv', 'Résultat', c.conv.unite, v => {
            if (Math.abs(v - c.conv.valeur) <= c.conv.rel * c.conv.valeur) { st.conv = v; C_.message(c.conv.solution.join('<br>'), 'ok'); verifier(); }
            else C_.message('Vérifie la valeur lue sur la courbe et les unités (V en L).', 'refus');
          }, true);
        }
      },
    });
    function verifier() { D.verifier({}); }
    D.rafraichir = () => { const i = D.choisi(); $('zoneDefis').querySelector(`[data-p="${i}"]`).click(); };

    choisir('ex16');
    CCH.atelierEtat = () => ({ st, G });             // pour vérifier l'application
  }

  Object.assign(CCH, { atelierCourbe });
})();
