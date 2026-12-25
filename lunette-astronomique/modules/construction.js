/* ============================================================
   Constructions sur quadrillage (application « Lunette astronomique »),
   sur l'outil partagé OPT (assets/optique.js). Tracé d'un rayon au doigt
   repris de lentilles/modules/figure.js (LT.tracer).

   Coordonnées en CARREAUX : axe optique horizontal (y = 0), la lumière va
   de gauche à droite ; chaque lentille k : { x (position du centre optique),
   f (distance focale), h (demi-hauteur dessinée), nom ('', '1', '2'), etiquette }.

   FIGURES
   LA.grille(zone, o)     figure : o = { xmin, xmax, ymax, ymin, pas (px par carreau), lentilles: [...],
                          quadrillage (true), sens (flèche « sens de la lumière »), nomsBas (foyers confondus
                          nommés sous l'axe), aria }
     → F = { S, c(p) carreaux → scène, k(q) scène → carreaux, bord(P, d) sortie du cadre, L,
             rayon(cal, a, b, o), fleche(cal, a, b, cls), point(cal, p, nom, o), texte(cal, p, html, o),
             poly(cal, pts, attrs), tirets(a, b), toucher(evt), remarquables() }
   LA.dessin(o, f)        la même figure, dessinée hors de la page (f(F) y trace les rayons) → code HTML
                          (figures des cours, des fiches, des choix de figure)
   LA.tracer(F, cmd, o)   tracé d'un rayon au doigt (point rond à glisser, ◀ ▶ ▲ ▼ ; aimant aux demi-nœuds, au bon
                          rayon et aux erreurs courantes : OPT.aimantRayon) ;
                          o = { I, incident (direction du rayon qui arrive en I), juste (direction attendue), diag(P), surJuste(), surErreur(diag), surChange(P) }

   SITUATIONS (une lentille, ou une lunette à deux lentilles)
   LA.situation(type, o) type : 'foyer' (point source au foyer objet), 'axe' (faisceau parallèle à l'axe),
                          'plan' (point source du plan focal objet, hors de l'axe), 'incline' (faisceau parallèle
                          incliné), 'lunette' (faisceau incliné sur une lunette afocale) ; tirée au hasard,
                          ou fixée par o = { f, x, t (pente du faisceau), h (hauteur du point source), ys,
                          f2 (lunette), cadre, noms }
     → sit = { type, L: [lentilles], src (lumière qui arrive sur la première lentille),
               cadre: { xmin, xmax, ymax }, resoudre: [indices des lentilles à construire] }
   Situation écrite à la main (exercices) : { L, src, cadre, resoudre, nomImage, nomSource, nomInfini } ; un point
   du plan focal objet de la première lentille donne un faisceau parallèle qui arrive sur la suivante (système afocal).
   LA.construction(sit, o) → { monter(zone) (la figure), parties: [p…] (parties 'perso' successives),
                               F() (la figure, une fois montée), ctx }
     o = { pas, sansFigure (la figure est montée ailleurs : appeler monter), deja (lentilles déjà construites) }
     Étapes : faisceau incliné → ① rayon par O non dévié, ② image dans le plan focal image ;
              faisceau parallèle à l'axe → image au foyer image ;
              point du plan focal objet → ① rayon par O non dévié, ② faisceau émergent parallèle à ce rayon ;
              foyer objet → faisceau émergent parallèle à l'axe.
     Les parties s'activent l'une après l'autre (« Afficher tout le cours » les montre toutes : la
     suivante attend que la précédente soit finie).
   LA.CAS                 noms et méthodes des quatre cas (atelier, cours)
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, V = OPT.V, COUL = LA.COUL;

  /* ---------- noms des points (indice de la lentille) ---------- */
  const ind = n => (n ? `<sub>${n}</sub>` : '');
  const nomO = L => 'O' + ind(L.nom), nomF = L => 'F' + ind(L.nom), nomFp = L => 'F′' + ind(L.nom);

  /* ============================================================
     FIGURE SUR QUADRILLAGE
     ============================================================ */
  function grille(zone, o) {
    const pas = o.pas || 26;
    const xmin = o.xmin, xmax = o.xmax, ymax = o.ymax, ymin = o.ymin != null ? o.ymin : -o.ymax;
    const W = (xmax - xmin) * pas, H = (ymax - ymin) * pas, cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2;
    const S = OPT.scene(zone, { largeur: W, hauteur: H, aria: o.aria || 'Lentille convergente sur un quadrillage' });
    const c = p => [(p[0] - cx) * pas, (p[1] - cy) * pas];
    const k = q => [q[0] / pas + cx, q[1] / pas + cy];
    if (o.quadrillage !== false) S.quadrillage({ pas, origine: c([0, 0]) });
    S.ligne('deco', c([xmin, 0]), c([xmax, 0]), 'opt-axe');
    const L = o.lentilles || [];
    // foyers : un trait sur l'axe et son nom ; deux foyers confondus (lunette afocale) : un seul nom
    const foyers = [];
    L.forEach(l => {
      S.lentille({ O: c([l.x, 0]), f: l.f * pas, h: l.h * pas, axe: false, noms: false, foyers: false });
      S.texte('deco', c([l.x + 0.42, 0.42]), nomO(l), { cls: 'opt-nom-pt' });
      if (l.etiquette) S.texte('deco', c([l.x + 0.3, l.h + 0.45]), l.etiquette, { cls: 'la-opt-etiq', ancre: 'start' });
      if (l.foyers !== false) {
        foyers.push({ x: l.x - l.f, nom: nomF(l) });
        foyers.push({ x: l.x + l.f, nom: nomFp(l) });
      }
    });
    const vus = [];
    foyers.forEach(fy => {
      const deja = vus.find(v => Math.abs(v.x - fy.x) < 1e-6);
      if (deja) { deja.noms.push(fy.nom); return; }
      vus.push({ x: fy.x, noms: [fy.nom] });
    });
    vus.forEach(v => {
      if (v.x < xmin || v.x > xmax) return;
      S.ligne('deco', c([v.x, -0.2]), c([v.x, 0.2]), 'opt-foyer');
      // deux foyers confondus (F′₁ et F₂) : nom écrit au-dessus de l'axe, à gauche du foyer
      if (v.noms.length > 1) S.texte('deco', c([v.x - 0.15, o.nomsBas ? -0.55 : 0.45]), v.noms.sort((a, b) => (a.includes('′') ? -1 : 1)).join(' et '), { cls: 'opt-nom-pt', ancre: 'end' });
      // o.places : place choisie pour un nom (figures étroites), sinon sous le foyer
      else S.texte('deco', c((o.places && o.places[v.noms[0]]) || [v.x, -0.62]), v.noms[0], { cls: 'opt-nom-pt' });
    });
    if (o.sens) {
      const y = o.sens === 'bas' ? ymin + 0.5 : ymax - 0.55, x = xmin + 0.35;
      S.fleche('textes', c([x, y]), c([x + 1.8, y]), 'opt-objet la-sens');
      S.texte('textes', c([x + 2.05, y]), 'sens de la lumière', { ancre: 'start', taille: 12, cls: 'la-opt-petit' });
    }
    // sortie du cadre d'une demi-droite (P, d), en carreaux
    function bord(P, d) {
      let t = Infinity;
      if (d[0] > 1e-9) t = Math.min(t, (xmax - P[0]) / d[0]);
      if (d[0] < -1e-9) t = Math.min(t, (xmin - P[0]) / d[0]);
      if (d[1] > 1e-9) t = Math.min(t, (ymax - P[1]) / d[1]);
      if (d[1] < -1e-9) t = Math.min(t, (ymin - P[1]) / d[1]);
      return V.add(P, V.mul(d, Math.max(0, t)));
    }
    const F = {
      S, c, k, bord, pas, xmin, xmax, ymin, ymax, L,
      rayon(cal, a, b, ro) { return S.rayon(cal, c(a), c(b), Object.assign({ fleche: 1, cls: 'opt-fin' }, ro || {})); },
      fleche(cal, a, b, cls) { return S.fleche(cal, c(a), c(b), cls); },
      point(cal, p, nom, po) {
        po = po || {};
        S.cercle(cal, c(p), 3.5, po.cls || 'opt-point');
        if (nom) S.texte('textes', c(V.add(p, [po.dx != null ? po.dx : -0.45, po.dy != null ? po.dy : 0.45])), nom, { cls: 'opt-nom-pt' });
      },
      texte(cal, p, html, to) { return S.texte(cal, c(p), html, to); },
      poly(cal, pts, attrs) { return S.poly(cal, pts.map(c), 'la-faisceau', attrs); },
      tirets(a, b, cls) { return S.ligne('arcs', c(a), c(b), cls || 'la-plan-focal'); },
      toucher: evt => k(S.point(evt)),
      remarquables: () => {
        const r = [];
        L.forEach(l => { r.push([l.x, 0], [l.x - l.f, 0], [l.x + l.f, 0]); });
        return r;
      },
    };
    return F;
  }

  // la même figure, dessinée hors de la page : code HTML (cours, fiches, choix de figure)
  function dessin(o, f) {
    const d = document.createElement('div');
    const F = grille(d, o);
    if (f) f(F);
    return `<div class="la-dessin${o.cls ? ' ' + o.cls : ''}"${o.largeurMax ? ` style="max-width:${o.largeurMax}px"` : ''}>${d.innerHTML}</div>`;
  }

  /* ============================================================
     TRACÉ D'UN RAYON AU DOIGT (repris de lentilles/modules/figure.js)
     ============================================================ */
  function tracer(F, cmd, o) {
    const S = F.S, I = o.I, juste = V.norm(o.juste);
    const g = OPT.svgEl('g', { class: 'la-essai' }, S.calque('rayons'));
    // aimant : le bon rayon, et les erreurs courantes (pas dévié, parallèle à l'axe, par un foyer, symétrique)
    const am = OPT.aimantRayon({
      I, juste, points: F.remarquables(), xmin: F.xmin, xmax: F.xmax, ymin: F.ymin, ymax: F.ymax,
      leurres: [o.incident || [1, 0], [1, 0], [juste[0], -juste[1]]].concat(F.L.map(l => [l.x + l.f, 0]).filter(p => p[0] > I[0] + 0.05).map(p => V.sub(p, I))),
    });
    // point de départ : sur le quadrillage, après la lentille, mais pas sur le bon rayon
    let P0 = o.depart;
    if (!P0) {
      const x = Math.min(F.xmax - 0.5, I[0] + 2.5);
      const cand = [1.5, -1.5, 1, -1, 2, -2, 0.5, -0.5].map(dy => [x, Math.round(I[1] * 2) / 2 + dy]).filter(p => p[1] < F.ymax - 0.5 && p[1] > F.ymin + 0.5);
      const dist = p => Math.abs(V.cross(V.sub(p, I), juste));
      P0 = cand.find(p => dist(p) > 0.8) || cand.find(p => am.loin(p)) || cand.find(p => !estJuste(p)) || cand[0];
    }
    function estJuste(P) {
      const v = V.sub(P, I);
      if (V.len(v) < 0.9 || v[0] <= 0.05) return false;
      return Math.abs(V.cross(v, juste)) <= 0.15 && V.dot(v, juste) > 0;
    }
    let P = P0.slice();
    function dessiner() {
      while (g.firstChild) g.removeChild(g.firstChild);
      const v = V.sub(P, I);
      if (V.len(v) < 1e-6) return;
      F.rayon(g, I, F.bord(I, V.norm(v)), { cls: 'opt-fin opt-essai' });
    }
    const aimant = q => F.c(am.aimanter(F.k(q)));
    const voisin = (q, sx, sy) => F.c(am.voisin(F.k(q), sx, sy));
    const pg = OPT.poignee(S, {
      p: F.c(P), aimant, voisin, pas: F.pas * 0.5, aria: 'Point par où passe le rayon qui sort de la lentille',
      surChange(q) { P = F.k(q); dessiner(); if (o.surChange) o.surChange(P); },
    });
    dessiner();
    cmd.innerHTML = `<p class="la-aide-t">Glisse le point rond par où passe le rayon qui sort de la lentille, ou utilise ◀ ▶ ▲ ▼ (environ un demi-carreau par appui).</p>
      <div class="la-trace-cmd"><span data-a="pave"></span><button type="button" class="btn-primary" data-a="ok">${o.libelle || 'Valider le rayon'}</button></div>`;
    const bouger = (sx, sy) => pg.poser(voisin(F.c(P), sx, sy));
    OPT.pave(cmd.querySelector('[data-a="pave"]'), {
      gauche: () => bouger(-1, 0), droite: () => bouger(1, 0), haut: () => bouger(0, 1), bas: () => bouger(0, -1),
      aria: ['Déplacer le point d\'un demi-carreau vers la gauche', 'Déplacer le point d\'un demi-carreau vers la droite', 'Déplacer le point d\'un demi-carreau vers le haut', 'Déplacer le point d\'un demi-carreau vers le bas'],
    });
    let fini = false;
    function terminer() { fini = true; pg.retirer(); g.remove(); cmd.innerHTML = ''; }
    cmd.querySelector('[data-a="ok"]').onclick = () => {
      if (fini) return;
      if (estJuste(P)) { terminer(); o.surJuste(); return; }
      const v = V.sub(P, I);
      let diag;
      if (V.len(v) < 0.9) diag = 'Éloigne le point de la lentille pour bien choisir la direction du rayon.';
      else if (v[0] <= 0.05) diag = 'Le rayon qui sort de la lentille part vers la droite (sens de la lumière).';
      else diag = o.diag(P);
      o.surErreur(diag);
    };
    return {
      montrer() { if (!fini) terminer(); },
      quitter() { if (!fini) { fini = true; pg.retirer(); g.remove(); } },
      P: () => P.slice(),
      regler: p => pg.regler(F.c(p)),
    };
  }

  /* ============================================================
     LES QUATRE CAS (textes communs : atelier, cours, séries)
     ============================================================ */
  const CAS = {
    foyer: { nom: 'Point au foyer objet', court: 'foyer objet', regle: 'L\'image du foyer objet est un faisceau parallèle à l\'axe optique (image à l\'infini).' },
    axe: { nom: 'Faisceau parallèle à l\'axe', court: 'faisceau ∥ axe', regle: 'L\'image d\'un faisceau parallèle à l\'axe optique est le foyer image F′.' },
    plan: { nom: 'Point du plan focal objet', court: 'plan focal objet', regle: 'L\'image d\'un point du plan focal objet est un faisceau parallèle, parallèle au rayon qui passe par O (non dévié).' },
    incline: { nom: 'Faisceau parallèle incliné', court: 'faisceau incliné', regle: 'L\'image d\'un faisceau parallèle incliné est dans le plan focal image, à la verticale de F′, sur le rayon qui passe par O (non dévié).' },
    lunette: { nom: 'Deux lentilles : la lunette', court: 'deux lentilles', regle: 'Objectif : l\'image intermédiaire B₁ est dans son plan focal image. Oculaire : B₁ est dans son plan focal objet, le faisceau sort parallèle au rayon B₁O₂.' },
  };

  /* ============================================================
     SITUATIONS
     ============================================================ */
  const hasard = LA.hasard;
  const demi = v => Math.round(v * 2) / 2;
  const surDemi = v => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9;

  function situation(type, o) {
    o = o || {};
    const sit = { type };
    if (type === 'lunette') {
      let f1, f2, x1, x2, y1, t, hL1, ys;
      for (let essai = 0; essai < 60; essai++) {
        f1 = o.f || hasard([6, 8]); f2 = o.f2 || hasard([2, 3]);
        x1 = o.x != null ? o.x : 0; x2 = x1 + f1 + f2;
        y1 = o.yB1 != null ? o.yB1 : hasard([-1.5, -1, 1, 1.5]);         // ordonnée de B₁ (t × f′₁)
        t = y1 / f1; hL1 = o.h1 || 3;
        ys = o.ys;
        if (ys) break;
        // rayons du faisceau : hauteurs sur l'objectif telles qu'ils arrivent sur l'oculaire sur un demi-nœud
        const cand = [];
        for (let y = -hL1 + 0.5; y <= hL1 - 0.5 + 1e-9; y += 0.5) {
          const y2 = y1 + (y1 - y) * f2 / f1;
          if (surDemi(y2) && Math.abs(y) > 0.9 && Math.abs(y2) < 2.6) cand.push(y);
        }
        const haut = cand.filter(y => y > 0), bas = cand.filter(y => y < 0);
        if (haut.length && bas.length) { ys = [haut[haut.length - 1], bas[0]]; break; }
      }
      if (!ys) ys = [2, -2];
      const yL2 = ys.map(y => y1 + (y1 - y) * f2 / f1);
      const h2 = Math.max(1.5, Math.max.apply(null, yL2.map(Math.abs)) + 0.5);
      sit.L = [{ x: x1, f: f1, h: hL1, nom: '1', etiquette: o.etiquettes === false ? '' : 'Objectif' },
               { x: x2, f: f2, h: h2, nom: '2', etiquette: o.etiquettes === false ? '' : 'Oculaire' }];
      sit.src = { type: 'faisceau', t, ys };
      const ymax = Math.max(hL1, h2) + (o.etiquettes === false ? 0.5 : 1);
      sit.cadre = o.cadre || { xmin: x1 - 3, xmax: x2 + f2 + 3, ymax };
      sit.resoudre = o.resoudre || [0, 1];
      sit.nomImage = ['B<sub>1</sub>'];
      return sit;
    }
    const f = o.f || hasard([2, 3, 4]);
    const xmin = o.cadre ? o.cadre.xmin : -8, xmax = o.cadre ? o.cadre.xmax : 8;
    const x = o.x != null ? o.x : hasard([-1.5, -1, -0.5, 0, 0.5, 1, 1.5].filter(v => v - f - 1.5 >= xmin && v + f + 2.5 <= xmax));
    const h = o.hL || 3;
    sit.L = [{ x, f, h, nom: o.nom || '' }];
    const a = o.a || hasard([1.5, 2, 2.5]);
    if (type === 'axe') sit.src = { type: 'faisceau', t: 0, ys: o.ys || [a, -a] };
    else if (type === 'incline') {
      const yp = o.yp != null ? o.yp : hasard([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2].filter(v => Math.abs(v / f) <= 0.75 && Math.abs(v) <= h - 0.5));
      sit.src = { type: 'faisceau', t: o.t != null ? o.t : yp / f, ys: o.ys || [a, -a] };
    } else if (type === 'foyer') sit.src = { type: 'point', B: [x - f, 0], ys: o.ys || [a, -a] };
    else {
      const hb = o.hb != null ? o.hb : hasard([-2, -1.5, -1, 1, 1.5, 2]);
      sit.src = { type: 'point', B: [x - f, hb], ys: o.ys || [a, -a] };
    }
    sit.cadre = o.cadre || { xmin, xmax, ymax: h + 1 };
    sit.resoudre = o.resoudre || [0];
    sit.nomImage = [o.nomImage || (type === 'axe' ? 'A′' : 'B′')];
    sit.nomSource = o.nomSource || (type === 'foyer' || type === 'axe' ? 'A' : 'B');
    sit.nomInfini = o.nomInfini || (type === 'foyer' || type === 'axe' ? 'A′' : 'B′');
    return sit;
  }

  /* ---------- lumière qui arrive sur chaque lentille ---------- */
  // inc[k] : { type: 'faisceau', t, ys } (rayons parallèles de pente t, hauteurs ys sur la lentille)
  //          ou { type: 'point', B, ys } (rayons issus de B, hauteurs ys sur la lentille)
  function incidences(sit) {
    const inc = [sit.src];
    for (let k = 1; k < sit.L.length; k++) {
      const p = inc[k - 1], L0 = sit.L[k - 1], L1 = sit.L[k];
      if (p.type !== 'faisceau') {
        // point du plan focal objet de la lentille précédente : un faisceau parallèle arrive sur la suivante
        if (Math.abs(p.B[0] - (L0.x - L0.f)) > 1e-6) break;
        const t = -p.B[1] / L0.f;
        inc.push({ type: 'faisceau', t, ys: p.ys.map(y => y + t * (L1.x - L0.x)) });
        continue;
      }
      // lunette : un faisceau parallèle arrive sur l'objectif, l'image intermédiaire éclaire l'oculaire
      const B = [L0.x + L0.f, p.t * L0.f];
      inc.push({ type: 'point', B, ys: p.ys.map(y => B[1] + (B[1] - y) / L0.f * (L1.x - B[0])) });
    }
    return inc;
  }
  // image par la lentille k : point (faisceau) ou direction du faisceau émergent (point du plan focal objet)
  function image(L, inc) {
    if (inc.type === 'faisceau') return { point: [L.x + L.f, inc.t * L.f] };
    return { dir: V.norm([L.f, -inc.B[1]]) };
  }

  /* ============================================================
     CONSTRUCTION : figure et parties successives
     ============================================================ */
  let nCons = 0;
  function construction(sit, o) {
    o = o || {};
    const id = 'la-cons-' + (++nCons);
    const inc = incidences(sit);
    const ctx = { sit, inc, F: null, faits: 0, attente: [], internes: [], id };
    const nomImg = k => sit.nomImage[k] || 'B′';

    /* ---------- la figure ---------- */
    function monter(zone) {
      if (ctx.F) return ctx.F;
      const div = document.createElement('div');
      div.className = 'la-cons-fig';
      zone.appendChild(div);
      ctx.F = grille(div, Object.assign({ lentilles: sit.L, pas: o.pas || 26, sens: o.sens != null ? o.sens : sit.L.length > 1 ? 'bas' : false, aria: o.aria || 'Construction des rayons sur un quadrillage' }, sit.cadre));
      ctx.zoneFig = div;
      dessinerDepart();
      (o.deja || []).forEach(k => resultat(k, true));
      return ctx.F;
    }
    // la figure : déjà montée, ou montée dans son emplacement de la page (énoncé d'un « À toi »)
    function F() {
      if (ctx.F) return ctx.F;
      const place = document.querySelector(`[data-cons="${id}"]`);
      if (place) return monter(place);
      return null;
    }

    // lumière qui arrive sur la lentille k (faisceau ou rayons issus d'un point)
    function dessinerIncident(k) {
      const Fg = ctx.F, L = sit.L[k], p = inc[k];
      const sur = p.ys.map(y => [L.x, y]);
      // faisceau qui vient de la lentille précédente : déjà dessiné avec elle
      if (p.type === 'faisceau' && k > 0) return;
      if (p.type === 'faisceau') {
        const d = V.norm([1, p.t]), dep = sur.map(I => Fg.bord(I, V.mul(d, -1)));
        if (k === 0) Fg.poly('fond', [dep[0], sur[0], sur[sur.length - 1], dep[dep.length - 1]]);
        sur.forEach((I, i) => Fg.rayon('rayons', dep[i], I));
        if (k === 0 && o.infini !== false) {
          const n = [-d[1], d[0]], q = V.add(V.add(dep[0], V.mul(d, 1.4)), V.mul(n, 0.55));
          Fg.texte('textes', [Math.max(Fg.xmin + 0.6, Math.min(Fg.xmax - 0.6, q[0])), Math.max(Fg.ymin + 0.4, Math.min(Fg.ymax - 0.4, q[1]))], (sit.nomSource || 'B') + ' ∞', { cls: 'la-opt-inf' });
        }
      } else {
        if (k === 0) Fg.poly('fond', [p.B, sur[0], sur[sur.length - 1]]);
        sur.forEach(I => Fg.rayon('rayons', p.B, I));
        if (k === 0) Fg.point('textes', p.B, sit.nomSource || 'B', { dx: -0.45, dy: p.B[1] >= 0 ? 0.45 : -0.45 });
      }
    }
    function dessinerDepart() { dessinerIncident(0); }

    // résultat de la lentille k dessiné (après réussite ou « Afficher la réponse ») : étape e ('O' ou 'image')
    // départ du rayon qui passe par O : bord du cadre, point source, ou (faisceau qui vient de la
    // lentille précédente) un peu avant O
    function departO(k, d) {
      const L = sit.L[k], p = inc[k], O = [L.x, 0];
      if (p.type === 'point') return p.B;
      if (k === 0) return ctx.F.bord(O, V.mul(d, -1));
      return V.sub(O, V.mul(d, Math.min(3, L.x - sit.L[k - 1].x) / d[0]));
    }
    function dessinerRayonO(k) {
      const Fg = ctx.F, L = sit.L[k], p = inc[k], O = [L.x, 0];
      const d = p.type === 'faisceau' ? V.norm([1, p.t]) : V.norm(V.sub(O, p.B));
      const dep = departO(k, d);
      if (dep) Fg.rayon('rayons', dep, O, { cls: 'opt-fin la-rayon-o' });
      const suiv = sit.L[k + 1];
      const fin = suiv ? V.add(O, V.mul(d, (suiv.x - O[0]) / d[0])) : Fg.bord(O, d);
      Fg.rayon('rayons', O, fin, { cls: 'opt-fin la-rayon-o' });
    }
    function dessinerImage(k) {
      const Fg = ctx.F, L = sit.L[k], p = inc[k], im = image(L, p), suiv = sit.L[k + 1];
      const Bp = im.point;
      Fg.tirets([Bp[0], Fg.ymin + 0.2], [Bp[0], Fg.ymax - 0.2]);
      // les rayons convergent en l'image, puis continuent (jusqu'à la lentille suivante : dessinerIncident)
      p.ys.forEach(y => {
        const I = [L.x, y], d = V.norm(V.sub(Bp, I));
        Fg.rayon('rayons', I, Bp);
        if (!suiv) Fg.rayon('rayons', Bp, Fg.bord(I, d), { fleche: 0 });
      });
      Fg.S.cercle('textes', Fg.c(Bp), 4.5, 'opt-pose');
      Fg.texte('textes', V.add(Bp, sit.placeImage || [-0.5, Bp[1] > -0.01 ? 0.5 : -0.55]), nomImg(k), { cls: 'opt-nom-pt la-opt-image' });
      if (suiv) dessinerIncident(k + 1);
    }
    function dessinerFaisceau(k) {
      const Fg = ctx.F, L = sit.L[k], p = inc[k], d = image(L, p).dir, suiv = sit.L[k + 1];
      // le faisceau va jusqu'à la lentille suivante, ou jusqu'au bord du cadre
      const sur = p.ys.map(y => [L.x, y]), fins = sur.map(I => (suiv ? V.add(I, V.mul(d, (suiv.x - I[0]) / d[0])) : Fg.bord(I, d)));
      Fg.poly('fond', [sur[0], fins[0], fins[fins.length - 1], sur[sur.length - 1]], { class: 'la-faisceau la-faisceau-sortie' });
      sur.forEach((I, i) => Fg.rayon('rayons', I, fins[i]));
      if (suiv) return;
      if (o.infini !== false) {
        // B′ ∞ : près de la fin du rayon du haut, du côté extérieur du faisceau
        const n = [-d[1], d[0]], q = V.add(V.sub(fins[0], V.mul(d, 1.3)), V.mul(n, 0.55));
        Fg.texte('textes', sit.placeInfini || [Math.max(Fg.xmin + 0.6, Math.min(Fg.xmax - 0.7, q[0])), Math.max(Fg.ymin + 0.4, Math.min(Fg.ymax - 0.4, q[1]))], (sit.nomInfini || 'B′') + ' ∞', { cls: 'la-opt-inf' });
      }
    }
    // tout le résultat d'une lentille (lentilles déjà construites dans l'énoncé)
    function resultat(k) {
      const p = inc[k];
      if (p.type === 'faisceau') { if (Math.abs(p.t) > 1e-9) dessinerRayonO(k); dessinerImage(k); }
      else { if (Math.abs(p.B[1]) > 1e-9) dessinerRayonO(k); dessinerFaisceau(k); }
    }

    /* ---------- enchaînement des parties ---------- */
    // chaque partie s'active quand les précédentes sont finies
    function enregistrer(n, activer) {
      if (ctx.faits === n) activer(); else ctx.attente[n] = activer;
    }
    function avancer(n) {
      ctx.faits = Math.max(ctx.faits, n + 1);
      const a = ctx.attente[ctx.faits];
      if (a) { ctx.attente[ctx.faits] = null; a(); }
    }
    // « Afficher la réponse » sur une partie : les parties précédentes sont d'abord terminées
    function montrerJusqua(n) {
      for (let i = ctx.faits; i <= n; i++) if (ctx.internes[i]) ctx.internes[i].finir();
    }

    // une partie « perso » : n (rang), q, etape.monter(zone, api, F) → { finir() } (finir : dessine la réponse)
    function partie(n, q, solution, etape) {
      return {
        type: 'perso', q, solution,
        monter(zone, api) {
          const Fg = F();
          const attente = LA.el('p', 'la-aide-t', 'Termine d\'abord l\'étape précédente sur la figure.');
          let interne = null, fini = false;
          ctx.internes[n] = {
            finir() {
              if (fini) return;
              fini = true;
              if (interne) interne.finir(); else { attente.remove(); etape.reponse(); }
              avancer(n);
            },
          };
          if (ctx.faits !== n) zone.appendChild(attente);
          enregistrer(n, () => {
            attente.remove();
            if (fini) return;
            interne = etape.monter(zone, {
              reussi() { if (fini) return; fini = true; avancer(n); api.reussi(); },
              erreur: d => api.erreur(d),
            }, Fg);
          });
          return { montrer() { montrerJusqua(n); } };
        },
      };
    }

    /* ---------- les étapes ---------- */
    // ① le rayon qui passe par O n'est pas dévié
    function etapeRayonO(k) {
      const L = sit.L[k], p = inc[k], O = [L.x, 0], nO = nomO(L);
      const d = p.type === 'faisceau' ? V.norm([1, p.t]) : V.norm(V.sub(O, p.B));
      const src = p.type === 'point' ? (k === 0 ? (sit.nomSource || 'B') : nomImg(k - 1)) : null;
      return {
        q: p.type === 'faisceau' ? `① Trace le rayon du faisceau qui passe par le centre optique ${nO}.`
          : `① Trace le rayon issu de ${src} qui passe par le centre optique ${nO} : prolonge-le après la lentille.`,
        solution: `<p>Le rayon qui passe par ${nO} n'est pas dévié.</p>`,
        reponse: () => dessinerRayonO(k),
        monter(zone, api, Fg) {
          const g = OPT.svgEl('g', null, Fg.S.calque('rayons'));
          // faisceau : le rayon qui arrive en O, dessiné en tirets jusqu'à O ; point : de la source à O
          Fg.rayon(g, departO(k, d), O, { cls: 'opt-fin opt-essai' });
          const cmd = LA.el('div');
          zone.appendChild(cmd);
          const tr = tracer(Fg, cmd, {
            I: O, juste: d,
            diag(P) {
              const v = V.norm(V.sub(P, O));
              if (Math.abs(v[1]) < 0.05 && Math.abs(d[1]) > 0.05) return `Le rayon qui passe par ${nO} n'est pas dévié : il ne suit pas l'axe optique, il garde sa direction.`;
              if (Math.abs(d[1]) > 0.05 && Math.abs(v[1]) > 0.05 && Math.sign(v[1]) !== Math.sign(d[1])) return `Le rayon ne change pas de sens en passant par ${nO} : il continue tout droit, dans le prolongement du rayon incident.`;
              return p.type === 'faisceau' ? `Le rayon qui passe par ${nO} n'est pas dévié : il continue tout droit, parallèle aux rayons du faisceau incident.`
                : `Le rayon issu de ${src} qui passe par ${nO} n'est pas dévié : il continue tout droit, dans le prolongement de ${src}${nO}.`;
            },
            surJuste() { g.remove(); dessinerRayonO(k); api.reussi(); },
            surErreur: diag => api.erreur(diag),
          });
          return { finir() { tr.montrer(); g.remove(); dessinerRayonO(k); } };
        },
      };
    }
    // ② l'image d'un faisceau parallèle est dans le plan focal image
    function etapeImage(k) {
      const L = sit.L[k], p = inc[k], Bp = image(L, p).point, nom = nomImg(k), axe = Math.abs(p.t) < 1e-9;
      const nF = nomF(L), nFp = nomFp(L), nO = nomO(L);
      return {
        q: axe ? `Touche la figure à l'endroit de l'image ${nom} : le point où se croisent les rayons qui sortent de la lentille.`
          : `② Touche la figure à l'endroit de l'image ${nom} du point à l'infini.`,
        solution: axe ? `<p>Un faisceau parallèle à l'axe optique converge au foyer image ${nFp} : ${nom} est en ${nFp}.</p>`
          : `<p>Image de l'infini = foyer : ${nom} est dans le plan focal image (à la verticale de ${nFp}), sur le rayon qui passe par ${nO}. Les autres rayons du faisceau convergent aussi en ${nom}.</p>`,
        reponse: () => dessinerImage(k),
        monter(zone, api, Fg) {
          let actif = true;
          zone.appendChild(LA.el('p', 'la-aide-t', axe ? 'Touche le point de la figure où va l\'image.' : `${nom} est sur le rayon qui passe par ${nO}.`));
          const toucher = evt => {
            if (!actif) return;
            const P = Fg.toucher(evt);
            if (V.len(V.sub(P, Bp)) <= 0.5) { actif = false; dessinerImage(k); api.reussi(); return; }
            const xFp = L.x + L.f, xF = L.x - L.f;
            let diag;
            if (Math.abs(P[0] - xF) <= 0.5) diag = `Tu as placé l'image dans le plan focal objet (à la verticale de ${nF}) : l'image d'un faisceau parallèle est dans le plan focal <b>image</b>, après la lentille.`;
            else if (P[0] < L.x) diag = 'L\'image est après la lentille, du côté où va la lumière.';
            else if (axe) diag = Math.abs(P[1]) <= 0.5 ? `Un faisceau parallèle à l'axe optique converge au foyer image ${nFp}.` : `L'image d'un faisceau parallèle à l'axe est sur l'axe optique, au foyer image ${nFp}.`;
            else if (Math.abs(P[0] - xFp) <= 0.5 && Math.abs(P[1]) <= 0.5) diag = `L'image d'un faisceau parallèle n'est au foyer ${nFp} que s'il est parallèle à l'axe. Incliné, il donne une image dans le plan focal, à la verticale de ${nFp}, sur le rayon qui passe par ${nO}.`;
            else if (Math.abs(P[0] - xFp) <= 0.5) diag = `${nom} est bien dans le plan focal image, mais pas à la bonne hauteur : il est sur le rayon qui passe par ${nO} (non dévié).`;
            else {
              const dist = Math.abs(V.cross(V.sub(P, [L.x, 0]), V.norm([1, p.t])));
              diag = dist <= 0.5 ? `${nom} est sur le rayon qui passe par ${nO}, mais dans le plan focal image : à la verticale de ${nFp}.`
                : `Image de l'infini = foyer : ${nom} est dans le plan focal image (à la verticale de ${nFp}), sur le rayon qui passe par ${nO}.`;
            }
            api.erreur(diag);
          };
          OPT.surAppui(Fg.S.svg, toucher);
          return { finir() { if (actif) { actif = false; dessinerImage(k); } } };
        },
      };
    }
    // ② le faisceau qui sort est parallèle au rayon qui passe par O
    function etapeFaisceau(k) {
      const L = sit.L[k], p = inc[k], d = image(L, p).dir, foyer = Math.abs(p.B[1]) < 1e-9;
      const src = k === 0 ? (sit.nomSource || 'B') : nomImg(k - 1), nO = nomO(L), nFp = nomFp(L), nF = nomF(L);
      const I = [L.x, p.ys[0]];
      return {
        q: foyer ? `Trace le faisceau qui sort de la lentille : oriente le rayon du haut, les autres font comme lui.`
          : `② Trace le faisceau qui sort de la lentille : oriente le rayon du haut, les autres font comme lui.`,
        solution: foyer ? `<p>${src} est au foyer objet ${nF} : l'image est à l'infini, le faisceau sort parallèle à l'axe optique.</p>`
          : `<p>${src} est dans le plan focal objet : son image est à l'infini. Le faisceau sort parallèle au rayon ${src}${nO}, qui n'est pas dévié.</p>`,
        reponse: () => dessinerFaisceau(k),
        monter(zone, api, Fg) {
          const cmd = LA.el('div');
          zone.appendChild(cmd);
          const tr = tracer(Fg, cmd, {
            I, juste: d, incident: V.sub(I, p.B), libelle: 'Valider le faisceau',
            diag(P) {
              const v = V.norm(V.sub(P, I)), versFp = V.norm(V.sub([L.x + L.f, 0], I));
              if (Math.abs(V.cross(v, versFp)) < 0.06) return foyer ? `Un rayon issu du foyer objet ${nF} ressort parallèle à l'axe optique (ce sont les rayons parallèles à l'axe qui passent par ${nFp}).`
                : `Le faisceau ne converge pas en ${nFp} : seul un faisceau parallèle à l'axe converge au foyer image. ${src} est dans le plan focal objet : le faisceau sort parallèle au rayon ${src}${nO}.`;
              if (!foyer && Math.abs(v[1]) < 0.05) return `Le faisceau ne sort pas parallèle à l'axe : ${src} n'est pas sur l'axe. Il sort parallèle au rayon ${src}${nO} (non dévié).`;
              return foyer ? `${src} est au foyer objet : l'image est à l'infini, les rayons sortent parallèles entre eux et à l'axe optique.`
                : `Le faisceau sort parallèle au rayon qui passe par ${nO} : ${src} est dans le plan focal objet, son image est à l'infini.`;
            },
            surJuste() { dessinerFaisceau(k); api.reussi(); },
            surErreur: diag => api.erreur(diag),
          });
          return { finir() { tr.montrer(); dessinerFaisceau(k); } };
        },
      };
    }

    // parties de la construction, lentille par lentille
    const etapes = [];
    sit.resoudre.forEach(k => {
      const p = inc[k];
      if (p.type === 'faisceau') { if (Math.abs(p.t) > 1e-9) etapes.push(etapeRayonO(k)); etapes.push(etapeImage(k)); }
      else { if (Math.abs(p.B[1]) > 1e-9) etapes.push(etapeRayonO(k)); etapes.push(etapeFaisceau(k)); }
    });
    // lentilles déjà construites dans l'énoncé (o.deja) : dessinées au montage
    const parties = etapes.map((e, n) => partie(n, e.q, e.solution, e));
    return {
      id, ctx, parties, monter, F,
      // emplacement de la figure dans un énoncé (HTML) : la figure s'y monte toute seule
      place: () => LA.outil(div => monter(div)) .replace('<div class="la-outil"', `<div class="la-outil" data-cons="${id}"`),
    };
  }

  // situation dessinée avec sa construction complète, hors de la page → code HTML (cours, fiches, choix)
  // o.extra(F, ctx) : tracés ajoutés (angles, noms) ; o.largeurMax (px)
  function dessinSituation(sit, o) {
    o = o || {};
    const c = construction(sit, Object.assign({}, o, { deja: o.deja || sit.resoudre }));
    const d = document.createElement('div');
    const F = c.monter(d);
    if (o.extra) o.extra(F, c.ctx);
    return `<div class="la-dessin${o.cls ? ' ' + o.cls : ''}"${o.largeurMax ? ` style="max-width:${o.largeurMax}px"` : ''}>${d.firstChild.innerHTML}</div>`;
  }

  Object.assign(LA, { grille, dessin, dessinSituation, tracer, situation, incidences, image, construction, CAS, nomO, nomF, nomFp });
})();
