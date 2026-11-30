/* ============================================================
   PAILLASSE : verrerie de chimie dessinée (SVG) et gestes de laboratoire
   Outil partagé (docs/prompts-tspe/00-commun.md §9) : dilution (assets/dilution.js),
   applications de Seconde (solutions, identification d'espèces, synthèse) et de
   Terminale (synthèse organique). Aucun texte propre à une application.

   Dessins (vue de face, sobres : contours --ink-2, verre --sheet, liquide --cle-bg
   ou teinte de la solution en attribut de présentation) :
     PAILLASSE.dessin(type, o) → { g (HTML d'un <g>), w, h }
       origine au milieu du bas de l'objet, dessin vers le haut (y négatifs)
       types : 'pipette' (jaugée à deux traits), 'fiole' (jaugée), 'becher', 'eprouvette',
               'erlenmeyer', 'pissette', 'flacon', 'bouchon', 'propipette'
       o = { volume (mL), niveau (0 à 1 : 1 = au trait de jauge, ou plein pour un bécher),
             teinte (couleur du liquide, attribut SVG ; par défaut classe pa-liquide),
             bouchon (fiole bouchée), etiquette (texte écrit sur l'objet), sansVolume }
       Types prévus pour les autres applications (à ajouter ici, même forme) :
       'balance', 'coupelle', 'spatule', 'entonnoir', 'tube', 'portoir', 'compteGouttes',
       'ballon', 'refrigerant', 'chauffeBallon', 'supportElevateur', 'ampoule', 'thermometre', 'potence'.
     PAILLASSE.icone(type, o, hauteur) → <svg> autonome d'un objet (choix du matériel, listes)

   Paillasse interactive (plusieurs exemplaires par page, aucun état global) :
     PAILLASSE.monter(zone, {
       objets: [{ id, type, x (0 à 1 : position sur la paillasse), volume, niveau, teinte, etiquette, nom (lecteurs d'écran) }],
       etapes: [...],          facultatif : étapes de ETAPES (assets/etapes.js) ; les gestes leur sont proposés
       ordreStrict: true,      (voir ETAPES.creer)
       onGeste(geste, res),    chaque geste (et la réponse de ETAPES s'il y en a)
       onAvance(etape), onRefus(message, geste, etape), onFin()
     }) → { maj(id, props), objet(id), proposer(geste), etapes (moteur ETAPES ou null),
            secouer(id), redessiner(), detruire() }
     Gestes émis : { type: 'verser', source: id, cible: id } quand un objet est glissé sur un autre,
       ou touché puis l'autre touché (deux appuis) ; { type: 'action', nom, objet } par proposer().
     Les objets se glissent à la souris et au doigt ; au clavier : Tab puis Entrée (deux appuis).
   Styles : assets/paillasse.css
   ============================================================ */
(function () {
  'use strict';

  let compteur = 0;                                   // identifiants uniques (clipPath) dans la page
  const r1 = v => Math.round(v * 10) / 10;
  const fmt = v => String(v).replace('.', ',');

  /* ---------- profils des récipients de révolution : demi-largeur w(y), y de 0 (fond) à h ---------- */
  function profilFiole(V) {
    const k = Math.cbrt(V / 100);
    const R = 30 * k, c = 5 + 1.5 * k, yb = 1.65 * R, H = yb + 70 + 18 * k;
    const w = y => {
      if (y <= .45 * R) return .74 * R + .26 * R * Math.sin(Math.PI / 2 * y / (.45 * R));
      if (y <= yb) { const t = (y - .45 * R) / (yb - .45 * R); return c + (R - c) * Math.pow(Math.cos(Math.PI / 2 * t), 1.25); }
      return c;
    };
    const jauge = yb + (H - yb) * .38;
    return { w, H, jauge, R, c };
  }
  // hauteur atteinte par une fraction du volume jusqu'à la hauteur ymax (récipient de révolution)
  function hauteurPour(frac, w, ymax) {
    if (frac <= 0) return 0;
    const N = 160, cum = [0];
    for (let k = 1; k <= N; k++) { const y = ymax * (k - .5) / N; cum.push(cum[k - 1] + w(y) * w(y)); }
    const cible = Math.min(frac, 1.2) * cum[N];
    for (let k = 1; k <= N; k++) if (cum[k] >= cible) return ymax * (k - 1 + (cible - cum[k - 1]) / (cum[k] - cum[k - 1])) / N;
    return ymax * frac;
  }
  // contour fermé d'un profil (gauche de haut en bas, puis droite de bas en haut)
  function contour(w, H, pas) {
    const g = [], d = [];
    for (let y = H; y >= 0; y -= pas) g.push(`${r1(-w(y))},${r1(-y)}`);
    g.push(`${r1(-w(0))},0`);
    for (let y = 0; y <= H; y += pas) d.push(`${r1(w(y))},${r1(-y)}`);
    d.push(`${r1(w(H))},${r1(-H)}`);
    return 'M' + g.concat(d).join(' L');
  }
  // liquide : rectangle de hauteur hl découpé par le contour (clipPath propre à l'objet)
  function liquide(chemin, hl, largeur, o) {
    if (!(hl > 0)) return '';
    const id = 'pa-clip-' + (++compteur);
    const remplir = o.teinte ? `fill="${o.teinte}"` : 'class="pa-liquide"';
    return `<clipPath id="${id}"><path d="${chemin}"/></clipPath><rect x="${-largeur}" y="${r1(-hl)}" width="${2 * largeur}" height="${r1(hl + 1)}" ${remplir} clip-path="url(#${id})"/>` +
      `<line x1="${-largeur}" y1="${r1(-hl)}" x2="${largeur}" y2="${r1(-hl)}" class="pa-surface" clip-path="url(#${id})"/>`;
  }
  const texte = (x, y, t, cls) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'pa-txt'}" text-anchor="middle">${t}</text>`;

  /* ---------- dessins ---------- */
  const DESSINS = {
    fiole(o) {
      const p = profilFiole(o.volume || 100), ch = contour(p.w, p.H, 2);
      const hl = o.niveau > 0 ? (o.niveau >= 1 ? p.jauge : hauteurPour(o.niveau, p.w, p.jauge)) : 0;
      let g = `<path d="${ch}" class="pa-verre"/>` + liquide(ch, hl, p.R + 2, o) + `<path d="${ch}" class="pa-trait"/>`;
      g += `<line x1="${r1(-p.c - 4)}" y1="${r1(-p.jauge)}" x2="${r1(p.c + 4)}" y2="${r1(-p.jauge)}" class="pa-jauge"/>`;
      if (o.bouchon) g += `<path d="M${r1(-p.c - 3)},${r1(-p.H + 3)} L${r1(-p.c - 3)},${r1(-p.H - 9)} Q0,${r1(-p.H - 14)} ${r1(p.c + 3)},${r1(-p.H - 9)} L${r1(p.c + 3)},${r1(-p.H + 3)} Z" class="pa-bouchon"/>`;
      if (!o.sansVolume) g += texte(0, -p.R * .55, `${fmt(o.volume)} mL`);
      return { g, w: 2 * p.R + 4, h: p.H + (o.bouchon ? 14 : 0) };
    },
    pipette(o) {
      const V = o.volume || 10, H = 150 + 22 * Math.cbrt(V / 10), b = 6 + 3 * Math.cbrt(V / 10);
      const yb0 = H * .32, yb1 = H * .62, t1 = H * .2, t2 = H * .8;      // renflement, traits de jauge (bas, haut)
      const w = y => {
        if (y < 3) return 1.2;
        if (y < yb0 - 10) return 2.2;
        if (y < yb0) return 2.2 + (b - 2.2) * (y - yb0 + 10) / 10;
        if (y < yb1) return b;
        if (y < yb1 + 12) return b - (b - 2.6) * (y - yb1) / 12;
        return 2.6;
      };
      const ch = contour(w, H, 1.5);
      const hl = o.niveau > 0 ? (o.niveau >= 1 ? t2 : t2 * o.niveau) : 0;
      let g = `<path d="${ch}" class="pa-verre"/>` + liquide(ch, hl, b + 2, o) + `<path d="${ch}" class="pa-trait"/>`;
      g += `<line x1="-6" y1="${r1(-t1)}" x2="6" y2="${r1(-t1)}" class="pa-jauge"/><line x1="-6" y1="${r1(-t2)}" x2="6" y2="${r1(-t2)}" class="pa-jauge"/>`;
      if (!o.sansVolume) g += `<text x="${r1(b + 4)}" y="${r1(-(yb0 + yb1) / 2 + 4)}" class="pa-txt">${fmt(V)} mL</text>`;
      return { g, w: 2 * b + 4, h: H };
    },
    becher(o) {
      const V = o.volume || 100, W = 40 + 16 * Math.cbrt(V / 100), H = W * 1.15;
      const ch = `M${r1(-W / 2)},${r1(-H)} L${r1(-W / 2)},-3 Q${r1(-W / 2)},0 ${r1(-W / 2 + 3)},0 L${r1(W / 2 - 3)},0 Q${r1(W / 2)},0 ${r1(W / 2)},-3 L${r1(W / 2)},${r1(-H)} Z`;
      let g = `<path d="${ch}" class="pa-verre"/>` + liquide(ch, (o.niveau || 0) * H * .85, W, o);
      g += `<path d="M${r1(-W / 2 - 6)},${r1(-H - 3)} Q${r1(-W / 2)},${r1(-H)} ${r1(-W / 2)},${r1(-H + 6)} L${r1(-W / 2)},-3 Q${r1(-W / 2)},0 ${r1(-W / 2 + 3)},0 L${r1(W / 2 - 3)},0 Q${r1(W / 2)},0 ${r1(W / 2)},-3 L${r1(W / 2)},${r1(-H)}" class="pa-trait"/>`;
      for (let k = 1; k <= 3; k++) g += `<line x1="${r1(-W / 2 + 4)}" y1="${r1(-H * k * .22)}" x2="${r1(-W / 2 + 10)}" y2="${r1(-H * k * .22)}" class="pa-grad"/>`;
      if (o.etiquette) g += texte(0, -H * .5, o.etiquette);
      else if (!o.sansVolume) g += texte(0, -H * .5, `${fmt(V)} mL`);
      return { g, w: W + 12, h: H + 3 };
    },
    eprouvette(o) {
      const V = o.volume || 50, W = 12 + 6 * Math.cbrt(V / 10), H = 120 + 40 * Math.cbrt(V / 10);
      const ch = `M${r1(-W / 2)},${r1(-H)} L${r1(-W / 2)},-10 L${r1(W / 2)},-10 L${r1(W / 2)},${r1(-H)} Z`;
      let g = `<path d="${ch}" class="pa-verre"/>` + liquide(ch, 10 + (o.niveau || 0) * (H - 25), W, o) + `<path d="${ch}" class="pa-trait"/>`;
      g += `<path d="M${r1(-W / 2 - 8)},0 L${r1(W / 2 + 8)},0 L${r1(W / 2 + 4)},-10 L${r1(-W / 2 - 4)},-10 Z" class="pa-pied"/>`;
      for (let k = 1; k <= 8; k++) { const y = -10 - k * (H - 25) / 8; g += `<line x1="${r1(-W / 2)}" y1="${r1(y)}" x2="${r1(-W / 2 + (k % 2 ? 4 : 7))}" y2="${r1(y)}" class="pa-grad"/>`; }
      if (!o.sansVolume) g += `<text x="${r1(W / 2 + 4)}" y="${r1(-H * .55)}" class="pa-txt">${fmt(V)} mL</text>`;
      return { g, w: W + 16, h: H };
    },
    erlenmeyer(o) {
      const V = o.volume || 100, R = 24 * Math.cbrt(V / 100) + 6, c = 7, H = R * 2.3, yc = H * .62;
      const w = y => (y <= yc ? R - (R - c) * y / yc : c);
      const ch = contour(w, H, 2);
      let g = `<path d="${ch}" class="pa-verre"/>` + liquide(ch, (o.niveau || 0) * yc * .8, R, o) + `<path d="${ch}" class="pa-trait"/>`;
      if (!o.sansVolume) g += texte(0, -R * .45, `${fmt(V)} mL`);
      return { g, w: 2 * R + 2, h: H };
    },
    pissette(o) {
      const W = 40, H = 78;
      const corps = `M${-W / 2},-4 Q${-W / 2},0 ${-W / 2 + 4},0 L${W / 2 - 4},0 Q${W / 2},0 ${W / 2},-4 L${W / 2},${-H + 16} Q${W / 2},${-H + 6} 8,${-H + 4} L-8,${-H + 4} Q${-W / 2},${-H + 6} ${-W / 2},${-H + 16} Z`;
      let g = `<path d="${corps}" class="pa-verre"/>` + liquide(corps, H * .55, W, o) + `<path d="${corps}" class="pa-trait"/>`;
      g += `<rect x="-9" y="${-H - 6}" width="18" height="10" rx="2" class="pa-bouchon"/>`;
      g += `<path d="M2,${-H - 6} L2,${-H - 22} Q2,${-H - 30} 12,${-H - 30} L${W / 2 + 12},${-H - 30} L${W / 2 + 18},${-H - 22}" class="pa-tube"/>`;
      g += texte(0, -H * .45, o.etiquette || 'eau');
      return { g, w: W + 40, h: H + 32 };
    },
    flacon(o) {
      const W = 46, H = 80;
      const corps = `M${-W / 2},-4 Q${-W / 2},0 ${-W / 2 + 4},0 L${W / 2 - 4},0 Q${W / 2},0 ${W / 2},-4 L${W / 2},${-H + 18} Q${W / 2},${-H + 8} 9,${-H + 6} L-9,${-H + 6} Q${-W / 2},${-H + 8} ${-W / 2},${-H + 18} Z`;
      let g = `<path d="${corps}" class="pa-verre"/>` + liquide(corps, H * .62, W, o) + `<path d="${corps}" class="pa-trait"/>`;
      g += `<rect x="-11" y="${-H - 8}" width="22" height="14" rx="2" class="pa-bouchon"/>`;
      g += `<rect x="${-W / 2 + 5}" y="${-H * .58}" width="${W - 10}" height="22" rx="3" class="pa-etiquette"/>` + texte(0, -H * .58 + 15, o.etiquette || '');
      return { g, w: W + 2, h: H + 8 };
    },
    bouchon() {
      return { g: '<path d="M-9,0 L-10,-14 Q0,-20 10,-14 L9,0 Z" class="pa-bouchon"/>', w: 22, h: 20 };
    },
    propipette() {
      return { g: '<path d="M-3,0 L-3,-14 Q-14,-18 -14,-32 Q-14,-48 0,-48 Q14,-48 14,-32 Q14,-18 3,-14 L3,0 Z" class="pa-poire"/>', w: 30, h: 48 };
    },
  };
  function dessin(type, o) {
    const d = DESSINS[type];
    if (!d) return { g: texte(0, -10, type), w: 40, h: 20 };
    return d(o || {});
  }
  // <svg> autonome d'un objet, à la hauteur donnée (px)
  function icone(type, o, hauteur) {
    const d = dessin(type, Object.assign({ sansVolume: true }, o));
    const marge = 4, h = d.h + 2 * marge, w = Math.max(d.w, 20) + 2 * marge;
    const H = hauteur || 70;
    return `<svg class="pa-icone" viewBox="${r1(-w / 2)} ${r1(-d.h - marge)} ${r1(w)} ${r1(h)}" width="${r1(w * H / h)}" height="${H}" aria-hidden="true" focusable="false">${d.g}</svg>`;
  }

  /* ============================================================
     PAILLASSE INTERACTIVE
     ============================================================ */
  function monter(zone, cfg) {
    const objets = cfg.objets.map(x => Object.assign({}, x));
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'pa-scene');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Paillasse : glisse un objet sur un autre, ou touche un objet puis un autre');
    zone.innerHTML = '';
    zone.appendChild(svg);
    const moteur = cfg.etapes && window.ETAPES ? window.ETAPES.creer({
      etapes: cfg.etapes, ordreStrict: cfg.ordreStrict !== false,
      onAvance: e => { if (cfg.onAvance) cfg.onAvance(e); },
      onRefus: (m, g, e) => { if (cfg.onRefus) cfg.onRefus(m, g, e); },
      onFin: () => { if (cfg.onFin) cfg.onFin(); },
    }) : null;
    let W = 600, H = 300, s = 1, choisi = null;
    const pos = {};                                   // position de chaque objet { x, y } (bas-milieu, coordonnées SVG)

    function mesurer() {
      const r = zone.getBoundingClientRect();
      W = Math.max(240, r.width || 600); H = Math.max(160, r.height || 300);
      svg.setAttribute('viewBox', `0 0 ${r1(W)} ${r1(H)}`);
    }
    function redessiner() {
      mesurer();
      const ds = objets.map(o => dessin(o.type, o));
      const hmax = Math.max(...ds.map(d => d.h)) + 30, lsom = ds.reduce((t, d) => t + d.w, 0) + 18 * objets.length;
      s = Math.min(1.6, (H - 16) / hmax, (W - 10) / lsom);
      const sol = H - 10;
      let h = `<line x1="0" y1="${r1(sol)}" x2="${r1(W)}" y2="${r1(sol)}" class="pa-sol"/>`;
      objets.forEach((o, k) => {
        const d = ds[k], x = 8 + (W - 16) * (o.x != null ? o.x : (k + .5) / objets.length);
        pos[o.id] = { x, y: sol, w: d.w * s, h: d.h * s };
        h += `<g class="pa-objet${choisi === o.id ? ' choisi' : ''}" data-id="${o.id}" tabindex="0" role="button" aria-label="${o.nom || o.type}${choisi === o.id ? ', choisi' : ''}" transform="translate(${r1(x)},${r1(sol)}) scale(${r1(s * 100) / 100})">
          <g class="pa-in"><rect x="${r1(-d.w / 2 - 6)}" y="${r1(-d.h - 6)}" width="${r1(d.w + 12)}" height="${r1(d.h + 10)}" class="pa-cible" rx="8"/>${d.g}</g></g>`;
      });
      svg.innerHTML = h;
      svg.querySelectorAll('.pa-objet').forEach(brancher);
    }

    // objet sous le point (coordonnées SVG), autre que celui qu'on déplace
    function objetSous(x, y, sauf) {
      let meilleur = null;
      objets.forEach(o => {
        if (o.id === sauf) return;
        const p = pos[o.id];
        const dx = Math.abs(x - p.x), dy = p.y - y;
        if (dx <= p.w / 2 + 14 && dy >= -10 && dy <= p.h + 16 && (!meilleur || dx < meilleur.dx)) meilleur = { id: o.id, dx };
      });
      return meilleur && meilleur.id;
    }
    function versSVG(ev) {
      const pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      const m = svg.getScreenCTM();
      return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
    }
    function emettre(source, cible) {
      const geste = { type: 'verser', source, cible };
      proposer(geste);
    }
    function proposer(geste) {
      const res = moteur ? moteur.proposer(geste) : null;
      if (cfg.onGeste) cfg.onGeste(geste, res);
      return res;
    }
    // deux appuis : toucher un objet (choisi), puis un autre
    function toucher(id) {
      if (choisi && choisi !== id) { const src = choisi; choisi = null; redessiner(); emettre(src, id); return; }
      choisi = choisi === id ? null : id;
      redessiner();
      const g = svg.querySelector(`[data-id="${id}"]`);
      if (g && choisi) g.focus({ preventScroll: true });
    }
    function brancher(g) {
      const id = g.dataset.id;
      let depart = null, bouge = false, survol = null;
      g.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return;
        depart = versSVG(ev); bouge = false;
        try { g.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
        ev.preventDefault();
      });
      g.addEventListener('pointermove', ev => {
        if (!depart) return;
        const p = versSVG(ev), dx = p.x - depart.x, dy = p.y - depart.y;
        if (!bouge && Math.hypot(dx, dy) < 6) return;
        bouge = true;
        g.classList.add('glisse');
        const o = pos[id];
        g.setAttribute('transform', `translate(${r1(o.x + dx)},${r1(o.y + dy)}) scale(${r1(s * 100) / 100})`);
        const sous = objetSous(p.x, p.y, id);
        if (sous !== survol) {
          if (survol) { const a = svg.querySelector(`[data-id="${survol}"]`); if (a) a.classList.remove('survol'); }
          survol = sous;
          if (survol) { const a = svg.querySelector(`[data-id="${survol}"]`); if (a) a.classList.add('survol'); }
        }
      });
      const fin = ev => {
        if (!depart) return;
        const p = versSVG(ev);
        depart = null;
        if (!bouge) { toucher(id); return; }
        const cible = objetSous(p.x, p.y, id);
        choisi = null;
        redessiner();
        if (cible) emettre(id, cible);
      };
      g.addEventListener('pointerup', fin);
      g.addEventListener('pointercancel', () => { depart = null; redessiner(); });
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toucher(id); } });
    }

    redessiner();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => redessiner()); ro.observe(zone); }
    return {
      maj(id, props) { const o = objets.find(x => x.id === id); if (o) { Object.assign(o, props); redessiner(); } },
      objet: id => objets.find(x => x.id === id),
      proposer,
      etapes: moteur,
      // agiter un objet : il oscille un instant (rien si l'utilisateur demande moins d'animations)
      secouer(id) {
        const grp = svg.querySelector(`[data-id="${id}"] .pa-in`);
        if (!grp) return;
        grp.classList.remove('pa-agite'); void grp.getBoundingClientRect(); grp.classList.add('pa-agite');
        setTimeout(() => grp.classList.remove('pa-agite'), 700);
      },
      redessiner,
      detruire() { if (ro) ro.disconnect(); zone.innerHTML = ''; },
    };
  }

  window.PAILLASSE = { dessin, icone, monter, profilFiole };
})();
