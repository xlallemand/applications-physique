/* ============================================================
   Simulateur « effet Venturi » (module 3 de l'application « Mouvements
   d'un fluide »), page sur un écran. Chargé après mf.js, sim.js, assets/bulle.js.

   MF.simVenturi(zone) : quatre situations (boutons au-dessus de la figure,
   adresse #venturi, #pulverisateur, #trompe ou #aile pour en ouvrir une) :
   - Tube de Venturi : conduite horizontale, section du rétrécissement S_B
     réglable, vitesse v_A réglable ; particules qui suivent les lignes de
     courant (resserrées et rapides dans le rétrécissement) ; tubes
     verticaux dont le niveau baisse en B ; vitesses et pressions en continu.
   - Pulvérisateur de parfum : on appuie sur la poire avec le doigt (on le
     fait glisser vers le bas, plus ou moins fort) : la poire s'écrase de
     haut en bas et s'allonge vers l'arrière, l'air passe vite en B,
     au-dessus du tube plongeur ; P_B < P_atm, le liquide monte
     (h = (P_atm − P_B) / (ρ g)) et, s'il atteint B, il est pulvérisé.
   - Trompe à eau : on lève plus ou moins la manette du robinet ; l'eau
     accélère dans le rétrécissement B ; si P_B est plus faible que la
     pression de la fiole à vide (entonnoir Büchner dessus, sortie latérale
     reliée à la trompe), l'air de la fiole est aspiré (bulles) et sa
     pression baisse ; le liquide de l'entonnoir est alors aspiré lentement
     dans la fiole (gouttes).
   Poire et manette : à la souris ou au doigt sur la figure, ou au clavier
   (curseurs invisibles qui reçoivent le focus, cadre pointillé sur la figure).
   - Aile d'avion : écoulement potentiel autour d'un profil de
     Kármán-Trefftz (transformation conforme qui généralise celle de
     Joukowski : bord d'attaque arrondi, bord de fuite en angle et non
     effilé ; circulation fixée par la condition de Kutta) ; incidence et vitesse de l'avion réglables ;
     à l'écran l'air arrive toujours à l'horizontale et c'est l'aile qui tourne
     avec l'incidence (calculs dans le repère de l'aile, changement de repère par rotation) ;
     lignes de marqueurs lâchées ensemble en amont (comme en soufflerie) :
     celles qui passent au-dessus arrivent avant ; vitesses et pressions
     dessus / dessous ; portance F = ½ ρ V² S C_L (C_L du profil),
     comparée au poids de l'avion. Quand l'incidence change, les marqueurs
     sont reclassés (dessus / dessous) et un marqueur ne peut pas entrer
     dans l'aile.
   La chaîne « débit constant + section ↘ → v ↗ (conservation du débit)
   → P ↘ (Bernoulli) » s'allume étape par étape sous la figure.
   Particules dessinées dans un canvas (≈ 60 images par seconde, moins de
   particules sur téléphone). Lecture / Pause, Pas à pas, vitesse × 0,5
   × 1 × 2, ↺ Recommencer ; prefers-reduced-motion : en pause au départ,
   avance par « Pas à pas ».
   Défis « À essayer », dans n'importe quel ordre (cochés tout seuls) :
   doubler la vitesse dans le rétrécissement ; pulvériser ; aspirer avec la
   trompe ; qui arrive en premier au bord de fuite (question) ; portance
   égale au poids. Bilan ouvrable à tout moment.
   ============================================================ */
(function () {
  'use strict';
  const MF = window.MF;
  const { fmt, COUL } = MF;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NB = '\u00a0';                         // espace insécable (autour de = et /, avant : ; ? !)
  const g = 9.81, RHO_EAU = 1000, RHO_AIR = 1.2, PATM = 101300;
  const n3 = v => fmt(+v.toPrecision(3));
  const kPa = P => fmt(P / 1000, 1);
  const DESSUS = '#c2570c', DESSOUS = '#0e7490';     // marqueurs de l'aile : au-dessus / au-dessous

  /* ============================================================
     NOMBRES COMPLEXES (écoulement autour de l'aile)
     ============================================================ */
  const cx = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    exp: t => [Math.cos(t), Math.sin(t)], abs: a => Math.hypot(a[0], a[1]),
    // puissance réelle p de a, l'argument de a étant imposé (choix de la branche)
    pw: (a, p, arg) => { const r = Math.pow(Math.hypot(a[0], a[1]), p); return [r * Math.cos(arg * p), r * Math.sin(arg * p)]; },
  };
  // profil de Kármán-Trefftz : cercle de centre MU passant par ζ = 1 (bord de fuite en z = KN) ;
  // z = KN × (1 + t^KN) / (1 − t^KN), avec t = (ζ − 1) / (ζ + 1) ; KN = 2 redonne Joukowski (z = ζ + 1/ζ),
  // KN < 2 donne un bord de fuite en angle (180° × (2 − KN)) et un profil plus épais
  const MU = [-0.10, 0.09], KN = 1.92, RC = cx.abs(cx.sub([1, 0], MU)), BETA = Math.atan2(MU[1], 1 - MU[0]);
  // à l'extérieur du cercle, l'argument de t reste à moins de π/2 de −β : c'est la branche choisie
  const TH0 = -BETA;
  const argT = t => { let a = Math.atan2(t[1], t[0]); while (a > TH0 + Math.PI) a -= 2 * Math.PI; while (a <= TH0 - Math.PI) a += 2 * Math.PI; return a; };
  const tDe = zt => cx.div(cx.sub(zt, [1, 0]), cx.add(zt, [1, 0]));
  function versZ(zt) { const t = tDe(zt), tk = cx.pw(t, KN, argT(t)); return cx.mul([KN, 0], cx.div(cx.add([1, 0], tk), cx.sub([1, 0], tk))); }
  // z → ζ à l'extérieur du cercle : (z − KN) / (z + KN) = t^KN, puis ζ = (1 + t) / (1 − t)
  function versZeta(z) {
    const w = cx.div(cx.sub(z, [KN, 0]), cx.add(z, [KN, 0])), aw = Math.atan2(w[1], w[0]), r = Math.pow(cx.abs(w), 1 / KN);
    let a = aw / KN;
    for (const m of [-1, 1]) { const b = (aw + 2 * Math.PI * m) / KN; if (Math.abs(b - TH0) < Math.abs(a - TH0)) a = b; }
    const t = [r * Math.cos(a), r * Math.sin(a)];
    return cx.div(cx.add([1, 0], t), cx.sub([1, 0], t));
  }
  // dz/dζ = 4 KN² t^(KN−1) / ((1 − t^KN)² (ζ + 1)²)
  function derivee(zt) {
    const t = tDe(zt), a = argT(t), u = cx.sub([1, 0], cx.pw(t, KN, a)), zp = cx.add(zt, [1, 0]);
    return cx.div(cx.mul([4 * KN * KN, 0], cx.pw(t, KN - 1, a)), cx.mul(cx.mul(u, u), cx.mul(zp, zp)));
  }
  // un point z est-il dans l'aile ? (son image ζ est alors dans le cercle)
  const dansAile = z => cx.abs(cx.sub(versZeta(z), MU)) < RC;
  // ramène un point entré dans l'aile juste à l'extérieur, du même côté (projection dans le plan ζ)
  function horsAile(z) {
    const d = cx.sub(versZeta(z), MU), n = cx.abs(d) || 1;
    return versZ(cx.add(MU, cx.mul(d, [RC * 1.01 / n, 0])));
  }
  // vitesse (vitesse loin de l'aile = 1, incidence al en radians) au point z du plan de l'aile
  function vitesse(z, al) {
    const zt = versZeta(z), d = cx.sub(zt, MU), G = 4 * Math.PI * RC * Math.sin(al + BETA);
    const W = cx.add(cx.sub(cx.exp(-al), cx.div(cx.mul([RC * RC, 0], cx.exp(al)), cx.mul(d, d))), cx.div([0, G / (2 * Math.PI)], d));
    const J = derivee(zt);
    if (cx.abs(J) < 1e-3) return [0, 0];
    const w = cx.div(W, J);
    let u = w[0], v = -w[1];
    const n = Math.hypot(u, v);
    if (n > 3) { u *= 3 / n; v *= 3 / n; }         // près du bord de fuite : vitesse bornée
    return [u, v];
  }
  // fonction de courant : sert à savoir si un marqueur passe au-dessus ou au-dessous de l'aile
  function psi(z, al) {
    const zt = versZeta(z), d = cx.sub(zt, MU), G = 4 * Math.PI * RC * Math.sin(al + BETA);
    const w = cx.add(cx.mul(d, cx.exp(-al)), cx.div(cx.mul([RC * RC, 0], cx.exp(al)), d));
    return w[1] + G / (2 * Math.PI) * Math.log(cx.abs(d));
  }
  // valeur de la fonction de courant sur l'aile (|ζ − MU| = RC) : ligne qui sépare le dessus du dessous
  const psiAile = al => 2 * RC * Math.sin(al + BETA) * Math.log(RC);
  /* repère de l'écran (air horizontal, aile tournée de l'incidence) ↔ repère de l'aile (air incliné de al) :
     rotation d'angle al autour de l'origine ; les fonctions « …E » prennent et rendent des points de l'écran */
  const rot = (z, a) => [z[0] * Math.cos(a) - z[1] * Math.sin(a), z[0] * Math.sin(a) + z[1] * Math.cos(a)];
  const vitesseE = (z, al) => rot(vitesse(rot(z, al), al), -al);
  const psiE = (z, al) => psi(rot(z, al), al);
  const dansAileE = (z, al) => dansAile(rot(z, al));
  const horsAileE = (z, al) => rot(horsAile(rot(z, al)), -al);
  const PROFIL = [];
  for (let k = 0; k <= 180; k++) PROFIL.push(versZ(cx.add(MU, cx.mul([RC, 0], cx.exp(k * Math.PI / 90)))));
  const XS = PROFIL.map(p => p[0]), CORDE = Math.max(...XS) - Math.min(...XS);
  const S_AILE = 16, MASSE = 1000;                 // surface des ailes (m²), masse de l'avion (kg)
  // positions des particules d'air dans la fiole (tirées une fois pour toutes)
  const AIR_FIOLE = Array.from({ length: 40 }, () => [Math.random(), Math.random()]);

  /* ============================================================
     SITUATIONS : géométrie (unités du dessin, y vers le haut) et modèle
     ============================================================ */
  // profil en cosinus entre deux demi-hauteurs
  const trans = (x, a, b, ha, hb) => (x <= a ? ha : x >= b ? hb : ha + (hb - ha) * (1 - Math.cos(Math.PI * (x - a) / (b - a))) / 2);

  /* ---------- Tube de Venturi (unités : cm du dessin ; S_A = 12 cm²) ---------- */
  const VT = { SA: 12, hA: 1.0, rA: 9, monde: [-4, 104, -16, 60] };
  VT.r = (x, SB) => { const rB = VT.rA * Math.sqrt(SB / VT.SA); return x < 50 ? trans(x, 32, 44, VT.rA, rB) : trans(x, 56, 70, rB, VT.rA); };
  /* ---------- Pulvérisateur ---------- */
  // poire : raccord au tube en xj, demi-axes rx et ry au repos, a0 : angle où commence le raccord ;
  // yLiq : surface du liquide dans le flacon ; vMax : vitesse de l'air en B quand on appuie à fond
  const PV = { rA: 4, rB: 2, Ht: 0.04, RHO: 1000, vMax: 40, yLiq: -30, poire: { xj: 24, a0: .55, rx: 13, ry: 11 }, monde: [-18, 126, -46, 46] };
  PV.r = x => (x < 60 ? trans(x, 52, 60, PV.rA, PV.rB) : x < 68 ? PV.rB : trans(x, 68, 84, PV.rB, PV.rA));
  /* ---------- Trompe à eau (axe vertical) ---------- */
  // pivot et longueur de la manette du robinet ; fiole : abscisse de l'axe de la fiole à vide ; vMax : v_A robinet ouvert en grand
  const TR = { rA: 6, rB: 2.5, rS: 5, vMax: 2, pivot: [11, 106], manette: 9, fiole: 80, monde: [-6, 104, -6, 117] };
  TR.r = y => (y > 56 ? trans(-y, -74, -62, TR.rA, TR.rB) : trans(-y, -52, -40, TR.rB, TR.rS));   // y vers le haut : on parcourt l'axe de haut en bas
  /* ---------- Aile (plan de l'aile, corde ≈ 4) ---------- */
  const AI = { monde: [-4.2, 4.2, -1.9, 1.9] };

  /* ============================================================
     LE SIMULATEUR
     ============================================================ */
  function simVenturi(zone) {
    const tel0 = matchMedia('(max-width: 899px)').matches;
    const SITS = [['venturi', 'Tube de Venturi'], ['pulverisateur', 'Pulvérisateur'], ['trompe', 'Trompe à eau'], ['aile', 'Aile d\'avion']];
    const COURTS = { venturi: 'Venturi', pulverisateur: 'Pulvérisateur', trompe: 'Trompe', aile: 'Aile' };
    const CHAINES = {
      venturi: ['Débit constant', 'Section ↘', 'v ↗ (conservation du débit)', 'P ↘ (Bernoulli)'],
      pulverisateur: ['On presse : débit d\'air', 'Section ↘ en B', 'v ↗ (conservation du débit)', 'P ↘ (Bernoulli) : le liquide monte'],
      trompe: ['Débit d\'eau', 'Section ↘ en B', 'v ↗ (conservation du débit)', 'P ↘ (Bernoulli) : l\'air est aspiré'],
      aile: ['Débit constant entre deux lignes de courant', 'Lignes resserrées au-dessus', 'v ↗ au-dessus', 'P ↘ au-dessus (Bernoulli) : portance'],
    };
    const E = {
      sit: 'venturi', joue: !reduit, facteur: 1,
      vA: 0.5, SB: 12,                              // tube de Venturi
      pr: 0, liq: 0, pulverise: false,              // pulvérisateur (pr : appui sur la poire, de 0 à 1 ; liq : hauteur atteinte, m)
      vT: 0, Pf: PATM, aspire: false,               // trompe
      filtre: 1, goutte: 0,                         // trompe : liquide restant dans l'entonnoir (de 1 à 0), phase des gouttes
      alpha: 4, V: 30,                              // aile
      carte: false,                                 // aile : carte de pression affichée
      qAile: false,                                 // défi 4 : bonne réponse donnée
    };
    const C = MF.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Effet Venturi',
      bande: `<div class="mf-seg mf-sits" role="group" aria-label="Situation">${SITS.map(([id, n]) => `<button type="button" data-sit="${id}" aria-pressed="false"><span class="mf-long">${n}</span><span class="mf-court" aria-hidden="true">${COURTS[id]}</span></button>`).join('')}</div>`,
      bas: '<div class="mf-chaine" data-a="chaine" aria-live="polite"></div>',
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['ctrl', 'reg'], sectionsOrdi: ['ctrl', 'reg', 'val'] },
        { id: 'val', nom: 'Valeurs', sections: ['val'], tel: true },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'ctrl', html: `<div class="mf-anim-ctrl"><button type="button" class="btn-primary mf-lire" data-a="lire"></button>
            <button type="button" class="btn-secondary" data-a="pas">Pas à pas</button>
            <div class="mf-seg" role="group" aria-label="Vitesse de l'animation">${[[.5, '× 0,5'], [1, '× 1'], [2, '× 2']].map(([f, n]) => `<button type="button" data-f="${f}" aria-pressed="${f === 1}">${n}</button>`).join('')}</div>
            <button type="button" class="btn-secondary" data-a="re" aria-label="Recommencer">↺</button>
            ${window.BULLE ? window.BULLE.info(`<b>Un modèle.</b> Fluide parfait (sans frottements) et incompressible, en régime permanent. Dans les conduites, la vitesse est la même dans toute une section : D<sub>V</sub>${NB}=${NB}S${NB}×${NB}v. Pour l'aile, l'écoulement est calculé autour d'un profil de Kármán-Trefftz (transformation conforme, circulation fixée pour que l'air quitte l'aile par le bord de fuite) : la forme du profil et les valeurs sont simplifiées, mais le modèle montre correctement que l'air va plus vite au-dessus et que la pression y est plus faible.`, 'Le modèle utilisé') : ''}</div>` },
        { id: 'reg', html: '<div class="mf-reg" data-a="reg"></div>' },
        { id: 'val', html: '<div class="mf-valeurs" data-a="val"></div>' },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'bilan', html: `<div class="mf-bilan">
            <div class="cle"><p><b>Effet Venturi.</b> Dans une conduite horizontale, là où la section diminue, la vitesse du fluide augmente et sa pression diminue.</p></div>
            <div class="cle"><p><b>La chaîne à retenir :</b> débit constant + section ↘ → v ↗ (conservation du débit : S<sub>A</sub>${NB}v<sub>A</sub>${NB}=${NB}S<sub>B</sub>${NB}v<sub>B</sub>) → P ↘ (relation de Bernoulli à altitude constante).</p></div>
            <div class="cle"><p><b>Pulvérisateur :</b> l'air passe vite au-dessus du tube plongeur, P<sub>B</sub>${NB}<${NB}P<sub>atm</sub> : le liquide, poussé par P<sub>atm</sub>, monte et est pulvérisé.</p></div>
            <div class="cle"><p><b>Trompe à eau :</b> l'eau accélère dans le rétrécissement, sa pression devient plus faible que celle de la fiole : l'air de la fiole est aspiré.</p></div>
            <div class="cle"><p><b>Aile d'avion :</b> l'air va plus vite au-dessus (lignes de courant resserrées), la pression y est plus faible qu'en dessous : la différence de pression donne la portance, qui augmente avec la vitesse et l'incidence.</p></div></div>` },
      ],
      surOnglet(id) { if (id === 'bilan' && !marque) { marque = true; window.SOM.marquer({ fait: true }); } },
    });
    let marque = false;
    const $ = C.$;

    /* ---------- Canvas ---------- */
    const cv = document.createElement('canvas');
    cv.setAttribute('role', 'img');
    C.fig.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, police = 'sans-serif';
    let kp = 1;                                     // projection (assets/projection.js) : dessin agrandi de kp
    let prise = null, focus = null;                 // poire ou manette en cours de glissement ; commande qui a le focus clavier
    function taille() {
      const r = C.fig.getBoundingClientRect();
      kp = window.PROJ ? PROJ.k() : 1;
      W = Math.max(50, r.width / kp); H = Math.max(50, r.height / kp); dpr = Math.min(2, window.devicePixelRatio || 1) * kp;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W * kp + 'px'; cv.style.height = H * kp + 'px';
      police = getComputedStyle(document.body).fontFamily || 'sans-serif';
      dessiner();
    }
    if (window.ResizeObserver) new ResizeObserver(taille).observe(C.fig); else addEventListener('resize', taille);

    // passage du monde (unités de la situation) aux pixels
    let T = { k: 1, ox: 0, oy: 0 };
    function cadrer(m, miroir) {
      const k = Math.min(W / (m[1] - m[0]), H / (m[3] - m[2]));
      T = { k, ox: (W - k * (m[1] - m[0])) / 2, oy: (H - k * (m[3] - m[2])) / 2, m, miroir };
    }
    const px = (x, y) => [T.miroir ? T.ox + (T.m[1] - x) * T.k : T.ox + (x - T.m[0]) * T.k, T.oy + (T.m[3] - y) * T.k];

    /* ---------- Petits outils de dessin ---------- */
    const fonte = (t, gr) => `${gr || 700} ${t}px ${police}`;
    function texte(t, x, y, o) {
      o = o || {};
      ctx.font = fonte(o.t || 12, o.g); ctx.fillStyle = o.c || MF.ENCRE; ctx.textAlign = o.a || 'left'; ctx.textBaseline = o.b || 'alphabetic';
      ctx.fillText(t, x, y);
    }
    // texte en morceaux, certains en indice : texteM([['P'], ['B', 1], [' < P'], ['atm', 1]], x, y, o)
    function texteM(m, x, y, o) {
      o = o || {};
      const t = o.t || 12, a = o.a || 'left';
      const larg = m.map(([s, ind]) => { ctx.font = fonte(ind ? t * .72 : t, o.g); return ctx.measureText(s).width; });
      const tot = larg.reduce((u, v) => u + v, 0);
      let x0 = a === 'center' ? x - tot / 2 : a === 'right' ? x - tot : x;
      m.forEach(([s, ind], i) => { texte(s, x0, y + (ind ? t * .28 : 0), { t: ind ? t * .72 : t, c: o.c, g: o.g }); x0 += larg[i]; });
    }
    // grandeur avec indice : texteI('v', 'B', ' = 3 m/s', x, y)
    function texteI(b, s, suite, x, y, o) {
      o = o || {};
      const t = o.t || 12, a = o.a || 'left';
      ctx.font = fonte(t, o.g); const w1 = ctx.measureText(b).width;
      ctx.font = fonte(t * .72, o.g); const w2 = ctx.measureText(s).width;
      ctx.font = fonte(t, o.g); const w3 = ctx.measureText(suite || '').width;
      let x0 = a === 'center' ? x - (w1 + w2 + w3) / 2 : a === 'right' ? x - (w1 + w2 + w3) : x;
      texte(b, x0, y, { t, c: o.c, g: o.g });
      texte(s, x0 + w1, y + t * .28, { t: t * .72, c: o.c, g: o.g });
      if (suite) texte(suite, x0 + w1 + w2, y, { t, c: o.c, g: o.g });
    }
    // flèche droite : la pointe est dans l'axe du trait
    function fleche(x1, y1, x2, y2, coul, ep, lt) {
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
      if (L < 2) return;
      lt = Math.min(lt || 10, L * .6);
      const ux = dx / L, uy = dy / L, bx = x2 - ux * lt, by = y2 - uy * lt, lw = lt * .45;
      ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = ep || 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(bx + ux, by + uy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(bx - uy * lw, by + ux * lw); ctx.lineTo(bx + uy * lw, by - ux * lw); ctx.closePath(); ctx.fill();
    }
    // conduite horizontale ou verticale : remplissage et parois
    function conduite(x0, x1, r, vertical, rempl, axe) {
      axe = axe || 0;
      const pts = [];
      for (let s = x0; s <= x1 + 1e-9; s += (x1 - x0) / 120) pts.push(s);
      const P = (s, e) => (vertical ? px(axe + e, s) : px(s, axe + e));
      ctx.beginPath();
      pts.forEach((s, i) => { const p = P(s, r(s)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
      pts.slice().reverse().forEach(s => { const p = P(s, -r(s)); ctx.lineTo(p[0], p[1]); });
      ctx.closePath(); ctx.fillStyle = rempl || COUL.eau; ctx.fill();
      ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
      [1, -1].forEach(sg => { ctx.beginPath(); pts.forEach((s, i) => { const p = P(s, sg * r(s)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); });
    }
    function point(x, y, n, o) {
      o = o || {};
      const [a, b] = px(x, y);
      ctx.strokeStyle = MF.ENCRE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a - 4, b - 4); ctx.lineTo(a + 4, b + 4); ctx.moveTo(a - 4, b + 4); ctx.lineTo(a + 4, b - 4); ctx.stroke();
      if (n) texte(n, a + (o.dx || 0), b + (o.dy == null ? -9 : o.dy), { t: 13, g: 800, a: o.a || 'center' });
    }
    function rond(x, y, r, coul, plein) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      if (plein === false) { ctx.strokeStyle = coul; ctx.lineWidth = 1.2; ctx.stroke(); } else { ctx.fillStyle = coul; ctx.fill(); }
    }

    /* ============================================================
       PARTICULES
       ============================================================ */
    const N_TUBE = tel0 ? 90 : 150;
    let parts = [], bulles = [], gouttes = [], marqueurs = [], tRel = 0, lignesAile = null;
    const hasardE = () => (Math.random() * 2 - 1) * .9;
    function initParticules() {
      parts = []; bulles = []; gouttes = []; marqueurs = []; tRel = 0;
      if (E.sit === 'venturi') for (let i = 0; i < N_TUBE; i++) parts.push({ x: Math.random() * 100, e: hasardE() });
      if (E.sit === 'pulverisateur') for (let i = 0; i < N_TUBE * .6; i++) parts.push({ x: 30 + Math.random() * 54, e: hasardE() });
      if (E.sit === 'trompe') for (let i = 0; i < N_TUBE * .7; i++) parts.push({ y: 8 + Math.random() * 80, e: hasardE() });
      if (E.sit === 'aile') { lignesAile = null; lacher(); }
    }

    /* ---------- Modèles : grandeurs de chaque situation ---------- */
    const al = () => E.alpha * Math.PI / 180;
    function grandeurs() {
      if (E.sit === 'venturi') {
        const vB = E.vA * VT.SA / E.SB, PA = PATM + RHO_EAU * g * VT.hA, PB = PA - .5 * RHO_EAU * (vB * vB - E.vA * E.vA);
        return { vB, PA, PB, DV: VT.SA * 1e-4 * E.vA, hB: (PB - PATM) / (RHO_EAU * g) };
      }
      if (E.sit === 'pulverisateur') {
        const vB = E.pr * PV.vMax, vA = vB * Math.pow(PV.rB / PV.rA, 2), dP = .5 * RHO_AIR * (vB * vB - vA * vA);
        return { vB, vA, dP, h: dP / (PV.RHO * g) };
      }
      if (E.sit === 'trompe') {
        const vA = E.vT, vB = vA * Math.pow(TR.rA / TR.rB, 2), vS = vA * Math.pow(TR.rA / TR.rS, 2), PB = PATM - .5 * RHO_EAU * (vB * vB - vS * vS);
        return { vA, vB, vS, PB };
      }
      const a = al(), top = vitesse([0, .56], a), bot = vitesse([0, -.18], a);
      const vD = Math.hypot(...top) * E.V, vBb = Math.hypot(...bot) * E.V, CL = 8 * Math.PI * RC * Math.sin(a + BETA) / CORDE;
      return { vD, vBb, dP: .5 * RHO_AIR * (vD * vD - vBb * vBb), CL, F: .5 * RHO_AIR * E.V * E.V * S_AILE * CL, P: MASSE * g };
    }

    // lâcher d'une ligne de marqueurs (aile), en amont
    function lacher() {
      const a = al(), ps = psiAile(a), ligne = [];
      for (let k = 0; k <= 26; k++) {
        const y = -1.7 + 3.4 * k / 26, z = [-4.1, y];
        ligne.push({ z, dessus: psiE(z, a) > ps, vivant: true });
      }
      marqueurs.push(ligne);
    }
    // l'incidence a changé : l'aile a tourné ; un marqueur recouvert par l'aile est ramené juste à l'extérieur,
    // puis chaque marqueur est reclassé (dessus / dessous) dans le nouvel écoulement
    function reclasser() {
      const a = al(), ps = psiAile(a);
      marqueurs.forEach(l => l.forEach(m => { if (!m.vivant) return; if (dansAileE(m.z, a)) m.z = horsAileE(m.z, a); m.dessus = psiE(m.z, a) > ps; }));
    }
    // lignes de courant de fond (aile), recalculées quand l'incidence change
    function tracerLignes() {
      const a = al(), L = [];
      for (let k = 0; k < 13; k++) {
        let z = [-4.2, -1.8 + 3.6 * k / 12];
        const pts = [z];
        for (let i = 0; i < 700 && z[0] < 4.3 && Math.abs(z[1]) < 2.2; i++) {
          const v1 = vitesseE(z, a), zm = [z[0] + v1[0] * .007, z[1] + v1[1] * .007], v2 = vitesseE(zm, a);
          z = [z[0] + v2[0] * .014, z[1] + v2[1] * .014];
          if (i % 3 === 0) pts.push(z);
        }
        L.push(pts);
      }
      lignesAile = { a: E.alpha, L };
    }

    /* ---------- Un pas de simulation (dt en secondes de simulation) ---------- */
    function pas(dt) {
      const G = grandeurs();
      if (E.sit === 'venturi') {
        parts.forEach(p => {
          const r = VT.r(p.x, E.SB), v = E.vA * Math.pow(VT.rA / r, 2);
          p.x += 20 * v * dt;
          if (p.x > 104) { p.x -= 108; p.e = hasardE(); }
        });
      } else if (E.sit === 'pulverisateur') {
        parts.forEach(p => {
          const v = G.vB * Math.pow(PV.rB / PV.r(p.x), 2);
          p.x += 1.3 * v * dt;
          if (p.x > 84) { p.x = 30 + (p.x - 84) % 4; p.e = hasardE(); }
        });
        // le liquide monte dans le tube plongeur (ou redescend) vers la hauteur d'équilibre
        const cible = Math.min(PV.Ht * 1.02, G.h);
        E.liq += (cible - E.liq) * Math.min(1, dt * 3);
        E.pulverise = E.pr > 0 && G.h >= PV.Ht && E.liq >= PV.Ht * .99;
        if (E.pulverise && Math.random() < dt * 40) for (let k = 0; k < 2; k++) gouttes.push({ x: 64, y: 18, vx: 1.3 * G.vB * (.25 + Math.random() * .2), vy: (Math.random() - .5) * 8, t: 0 });
        gouttes.forEach(d => {
          // la goutte suit l'air dans le tube, puis s'étale en sortant
          if (d.x < 84) { d.x += d.vx * dt * (PV.rB / PV.r(d.x)) * 2; d.y = 20 + (d.y - 20) * .98; } else { d.x += d.vx * dt; d.y += d.vy * dt; d.vy -= 4 * dt; }
          d.t += dt;
        });
        gouttes = gouttes.filter(d => d.x < 130 && d.t < 4);
      } else if (E.sit === 'trompe') {
        parts.forEach(p => {
          const v = G.vA * Math.pow(TR.rA / TR.r(p.y), 2);
          p.y -= 6 * v * dt;
          if (p.y < -4) { p.y = 90 + Math.random() * 2; p.e = hasardE(); }
        });
        // aspiration de l'air de la fiole tant que P_B < P_fiole
        E.aspire = G.vA > 0 && G.PB < E.Pf - 300;
        if (E.aspire) {
          E.Pf -= (E.Pf - G.PB) * Math.min(1, dt / 5);
          if (Math.random() < dt * Math.min(30, (E.Pf - G.PB) / 1500)) bulles.push({ x: 50, y: 56, etape: 0 });
        }
        bulles.forEach(b => {
          if (b.etape === 0) { b.x -= 30 * dt; if (b.x <= 22) { b.etape = 1; b.x = 20 + (Math.random() - .5) * 2; } }
          else b.y -= 6 * G.vA * Math.pow(TR.rA / TR.r(b.y), 2) * dt;
        });
        bulles = bulles.filter(b => b.y > -4);
        // le liquide de l'entonnoir est aspiré dans la fiole, d'autant plus vite que la fiole est en dépression
        const vide = (PATM - E.Pf) / PATM;
        if (vide > .01 && E.filtre > 0) {
          E.filtre = Math.max(0, E.filtre - dt * vide / 25);
          E.goutte = (E.goutte + dt * (.6 + 3 * vide)) % 1;
        }
      } else {
        // aile : temps du modèle proportionnel à la vitesse de l'avion
        const a = al(), dtm = dt * E.V / 30;
        tRel += dtm;
        if (tRel > 1.6) { tRel = 0; lacher(); }
        marqueurs.forEach(l => l.forEach(m => {
          if (!m.vivant) return;
          for (let s = 0; s < 3; s++) {
            const h = dtm / 3, v1 = vitesseE(m.z, a), zm = [m.z[0] + v1[0] * h / 2, m.z[1] + v1[1] * h / 2], v2 = vitesseE(zm, a);
            m.z = [m.z[0] + v2[0] * h, m.z[1] + v2[1] * h];
            if (dansAileE(m.z, a)) m.z = horsAileE(m.z, a);       // jamais à l'intérieur de l'aile
          }
          if (m.z[0] > 4.4 || Math.abs(m.z[1]) > 2.3) m.vivant = false;
        }));
        marqueurs = marqueurs.filter(l => l.some(m => m.vivant));
      }
    }

    /* ============================================================
       DESSIN
       ============================================================ */
    function dessiner() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const G = grandeurs();
      if (E.sit === 'venturi') dessinVenturi(G);
      else if (E.sit === 'pulverisateur') dessinPulve(G);
      else if (E.sit === 'trompe') dessinTrompe(G);
      else dessinAile(G);
    }

    function dessinVenturi(G) {
      cadrer(VT.monde);
      const r = x => VT.r(x, E.SB);
      conduite(0, 100, r);
      // tubes verticaux en A et B : hauteur de la colonne d'eau au-dessus de l'axe (1 m ↔ 45 unités)
      [[16, VT.hA, 'A'], [50, G.hB, 'B']].forEach(([x, h, n]) => {
        const haut = 58, yEau = Math.max(r(x), h * 45);
        const [a1, b1] = px(x - 2.2, haut), [a2, b2] = px(x + 2.2, r(x)), [, bE] = px(x, yEau);
        ctx.fillStyle = COUL.eau; ctx.fillRect(a1, bE, a2 - a1, b2 - bE + 1);
        ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(a1, b2); ctx.moveTo(a2, b1); ctx.lineTo(a2, b2); ctx.stroke();
        ctx.strokeStyle = COUL.eauBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a1, bE); ctx.lineTo(a2, bE); ctx.stroke();
        texteI('P', n, '', a2 + 5, bE + 4, { c: COUL.pres, g: 800, t: 13 });
      });
      // particules
      ctx.fillStyle = COUL.eauBord;
      parts.forEach(p => { if (p.x < 0 || p.x > 100) return; const [a, b] = px(p.x, p.e * r(p.x)); ctx.fillRect(a - 1.6, b - 1.6, 3.2, 3.2); });
      // vitesses en A et B (longueur proportionnelle, 1 m/s ↔ 7 unités)
      [[16, E.vA, 'A'], [50, G.vB, 'B']].forEach(([x, v, n]) => {
        const [a, b] = px(x, 0), [a2] = px(x + Math.min(30, 7 * v), 0);
        fleche(a, b, a2, b, COUL.v, 3, 11);
        texteI('v', n, '', (a + a2) / 2, b - 8, { c: COUL.v, g: 800, t: 13, a: 'center' });
      });
      point(16, 0, 'A', { dy: 22 }); point(50, 0, 'B', { dy: 22 });
      const [sa, sb] = px(4, -VT.rA - 4), [sc, sd] = px(50, -VT.rA - 4);
      texteI('S', 'A', `${NB}=${NB}12 cm²`, sa, sb + 10, { t: 12 });
      texteI('S', 'B', `${NB}=${NB}${fmt(E.SB, 1)} cm²`, sc, sd + 10, { t: 12, a: 'center' });
      cv.setAttribute('aria-label', `Tube de Venturi : v_A = ${n3(E.vA)} m/s, v_B = ${n3(G.vB)} m/s ; le niveau du tube vertical est plus bas en B qu'en A`);
    }

    /* ---------- Petits outils de dessin en unités du monde ---------- */
    // rectangle aux coins arrondis (r en unités du monde)
    function boite(x0, y0, x1, y1, r, rempl, trait, ep) {
      const [a, b] = px(x0, y1), [c, d] = px(x1, y0), rr = Math.min(r * T.k, (c - a) / 2, (d - b) / 2);
      ctx.beginPath();
      ctx.moveTo(a + rr, b); ctx.lineTo(c - rr, b); ctx.quadraticCurveTo(c, b, c, b + rr); ctx.lineTo(c, d - rr); ctx.quadraticCurveTo(c, d, c - rr, d);
      ctx.lineTo(a + rr, d); ctx.quadraticCurveTo(a, d, a, d - rr); ctx.lineTo(a, b + rr); ctx.quadraticCurveTo(a, b, a + rr, b); ctx.closePath();
      if (rempl) { ctx.fillStyle = rempl; ctx.fill(); }
      if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = ep || 2; ctx.stroke(); }
    }
    // tuyau épais (bordé) le long d'un chemin du monde : pts = [[x, y], …], e = épaisseur en unités du monde
    function tuyauCourbe(pts, e, coul) {
      const trace = () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...px(...p)) : ctx.moveTo(...px(...p)))); };
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      trace(); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = e * T.k + 3; ctx.stroke();
      trace(); ctx.strokeStyle = coul; ctx.lineWidth = e * T.k; ctx.stroke();
    }
    // points d'une courbe de Bézier quadratique (pour les tuyaux)
    const bez = (a, c, b, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => { const t = i / (n || 16); return [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]; });
    // cadre pointillé autour d'une commande qui a le focus clavier
    function cadreFocus(x0, y0, x1, y1) {
      const [a, b] = px(x0, y1), [c, d] = px(x1, y0);
      ctx.setLineDash([5, 4]); ctx.strokeStyle = COUL.pi; ctx.lineWidth = 2; ctx.strokeRect(a, b, c - a, d - b); ctx.setLineDash([]);
    }

    /* ---------- Pulvérisateur de parfum ---------- */
    // poire : écrasée de haut en bas et allongée vers l'arrière quand on appuie (s de 0 à 1) ;
    // son raccord au tube d'air (à droite) ne bouge pas
    function formePoire(s) {
      const rx = PV.poire.rx * (1 + .35 * s), ry = PV.poire.ry * (1 - .42 * s);
      return { rx, ry, cx: PV.poire.xj - rx * Math.cos(PV.poire.a0) };
    }
    function dessinPulve(G) {
      cadrer(PV.monde);
      const s = E.pr, k = T.k, yl = PV.yLiq + (20 - PV.rB - PV.yLiq) * Math.min(1, E.liq / PV.Ht);
      // flacon de parfum rond à fond plat (centre (64 ; −28), rayon 20), col court
      const FLACON = MF.flaconRond(64, 28, 20, 5, 6, 44).map(([x, y]) => [x, -y]);
      const flacon = () => { ctx.beginPath(); FLACON.forEach((p, i) => (i ? ctx.lineTo(...px(...p)) : ctx.moveTo(...px(...p)))); };
      flacon(); ctx.fillStyle = COUL.air; ctx.fill();
      ctx.save(); flacon(); ctx.clip();
      const [lx1, ly1] = px(40, PV.yLiq), [lx2, ly2] = px(90, -46);
      ctx.fillStyle = COUL.eau; ctx.fillRect(lx1, ly1, lx2 - lx1, ly2 - ly1);
      ctx.restore();
      ctx.strokeStyle = COUL.eauBord; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(...px(44.7, PV.yLiq)); ctx.lineTo(...px(83.3, PV.yLiq)); ctx.stroke();
      flacon(); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
      // fond épais et reflet du verre
      ctx.strokeStyle = COUL.paroi; ctx.globalAlpha = .45; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(...px(52.5, -41.5)); ctx.lineTo(...px(75.5, -41.5)); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); for (let a = 2.6; a <= 3.75; a += .05) { const p = px(64 + 16.5 * Math.cos(a), -28 + 16.5 * Math.sin(a)); a > 2.6 ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
      // bague métallique et tête du vaporisateur (le tube plongeur la traverse)
      boite(56, -7, 72, -1, 1.2, '#cfcac0', COUL.paroi, 1.8);
      boite(60.2, -1, 67.8, 16.5, .8, '#e8e5df', COUL.paroi, 1.6);
      // tube plongeur et liquide qui y monte
      const [t1x, tb] = px(62.6, -42), [t2x, th] = px(65.4, 20 - PV.rB), [, tl] = px(0, yl);
      ctx.fillStyle = COUL.eau; ctx.fillRect(t1x, tl, t2x - t1x, tb - tl);
      ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 1.6; ctx.strokeRect(t1x, th, t2x - t1x, tb - th);
      ctx.strokeStyle = COUL.eauBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t1x, tl); ctx.lineTo(t2x, tl); ctx.stroke();
      // tube d'air (axe y = 20), qui se resserre en B, au-dessus du tube plongeur
      const r = PV.r, pts = [];
      for (let x = 28; x <= 84; x += .5) pts.push(x);
      ctx.beginPath(); pts.forEach((x, i) => { const p = px(x, 20 + r(x)); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); pts.slice().reverse().forEach(x => ctx.lineTo(...px(x, 20 - r(x)))); ctx.closePath();
      ctx.fillStyle = COUL.air; ctx.fill();
      ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2.2;
      [1, -1].forEach(sg => { ctx.beginPath(); pts.forEach((x, i) => { const p = px(x, 20 + sg * r(x)); if (sg < 0 && x > 62.6 && x < 65.4) { ctx.moveTo(...p); return; } i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke(); });
      // poire, raccordée au tube d'air
      const f = formePoire(s), a0 = PV.poire.a0;
      ctx.beginPath(); ctx.moveTo(...px(28.5, 20 + PV.rA));
      for (let i = 0; i <= 48; i++) { const a = a0 + (2 * Math.PI - 2 * a0) * i / 48; ctx.lineTo(...px(f.cx + f.rx * Math.cos(a), 20 + f.ry * Math.sin(a))); }
      ctx.lineTo(...px(28.5, 20 - PV.rA));
      ctx.fillStyle = '#e7e2ef'; ctx.fill(); ctx.strokeStyle = MF.ENCRE2; ctx.lineWidth = 2; ctx.stroke();
      texte('poire', ...px(f.cx, 18.6), { t: 12, c: MF.ENCRE2, a: 'center' });
      // doigt qui appuie sur le haut de la poire (on le fait glisser vers le bas)
      const yd = 20 + f.ry;
      boite(f.cx - 4.2, yd, f.cx + 4.2, yd + 15, 4, '#efd5bd', MF.ENCRE2, 1.6);
      boite(f.cx - 2.4, yd + 1.4, f.cx + 2.4, yd + 5.4, 1.6, '#f8ebdf', MF.ENCRE3, 1);
      if (s < .02 && !prise) texte('appuie ↓', ...px(f.cx - 6, yd + 9), { t: 12, c: COUL.pi, g: 800, a: 'right' });
      else if (s > 0) {
        fleche(...px(f.cx - 7.5, yd + 12), ...px(f.cx - 7.5, yd + 4), MF.ENCRE2, 1.8, 7);      // on appuie vers le bas
        fleche(...px(f.cx - f.rx - 1, 20), ...px(f.cx - f.rx - 7, 20), MF.ENCRE3, 1.6, 6);       // la poire s'allonge vers l'arrière
      }
      if (focus === 'poire') cadreFocus(f.cx - f.rx - 2, 20 - f.ry - 2, PV.poire.xj + 5, yd + 16);
      // air et gouttes
      ctx.fillStyle = MF.ENCRE3;
      parts.forEach(p => { const [a, b] = px(p.x, 20 + p.e * r(p.x)); ctx.fillRect(a - 1.3, b - 1.3, 2.6, 2.6); });
      gouttes.forEach(d => { const [a, b] = px(d.x, d.y); rond(a, b, d.x > 84 ? 2.2 : 1.6, COUL.eauBord); });
      // vitesses en A et B, pressions
      if (G.vB > 0) {
        const [a, b] = px(36, 20), [b2x] = px(36 + Math.min(14, G.vA * .9), 20), [c1, c2] = px(64, 20), [c3] = px(64 + Math.min(20, G.vB * .5), 20);
        fleche(a, b, b2x, b, COUL.v, 2.6, 9); texteI('v', 'A', '', a, b - 12, { c: COUL.v, g: 800, t: 12 });
        fleche(c1, c2, c3, c2, COUL.v, 3, 11); texteI('v', 'B', '', c1 + 10, c2 - 14, { c: COUL.v, g: 800, t: 12 });
      }
      point(64, 20, 'B', { dx: -12, dy: 24 });
      const [ta, tb2] = px(86, -16);
      texteI('P', 'atm', '', ta + 4, tb2, { c: COUL.pres, g: 800, t: 12 });
      texteM([['P'], ['B', 1], [s > 0 && G.dP > 1 ? `${NB}<${NB}P` : `${NB}=${NB}P`], ['atm', 1]], ...px(64, 31), { c: COUL.pres, g: 800, t: 12, a: 'center' });
      cv.setAttribute('aria-label', `Pulvérisateur de parfum : ${s > 0 ? `on appuie sur la poire, l'air passe en B à ${n3(G.vB)} m/s` : 'on n\'appuie pas sur la poire'} ; le liquide monte de ${fmt(E.liq * 100, 1)} cm dans le tube plongeur${E.pulverise ? ' et il est pulvérisé' : ''}`);
    }

    /* ---------- Trompe à eau ---------- */
    function dessinTrompe(G) {
      cadrer(TR.monde);
      const ouv = E.vT / TR.vMax, METAL = '#cfcac0', TUYAU = '#b9b3a8';
      // robinet : arrivée d'eau (à gauche), corps, bec recourbé vers le bas
      tuyauCourbe([[-6, 100.5], [7, 100.5]], 4, METAL);
      tuyauCourbe([[15, 100.5], [17.5, 100.5]].concat(bez([17.5, 100.5], [20, 100.5], [20, 97.5], 8)).concat([[20, 93.5]]), 4, METAL);
      boite(5.5, 96.5, 16.5, 104.5, 2, METAL, COUL.paroi, 2);
      boite(9.6, 104.2, 12.4, 106, .4, METAL, COUL.paroi, 1.6);
      // manette : couchée vers la gauche (fermé), levée à la verticale (ouvert)
      const phi = Math.PI - ouv * Math.PI / 2, [pa, pb] = px(...TR.pivot), L = TR.manette;
      const [ma, mb] = px(TR.pivot[0] + L * Math.cos(phi), TR.pivot[1] + L * Math.sin(phi));
      ctx.strokeStyle = MF.ENCRE2; ctx.lineWidth = 2.2 * T.k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pa, pb); ctx.lineTo(ma, mb); ctx.stroke();
      rond(ma, mb, 2.2 * T.k, COUL.P); rond(pa, pb, 1.5 * T.k, MF.ENCRE2);
      if (ouv < .02 && !prise) texte('lève la manette ↑', ...px(18, 108), { t: 12, c: COUL.pi, g: 800 });
      else texte('robinet', ...px(23, 101.5), { t: 12, c: MF.ENCRE2 });
      if (focus === 'robinet') cadreFocus(TR.pivot[0] - L - 3, 95, 18, TR.pivot[1] + L + 3);
      // raccord en caoutchouc entre le bec et la trompe
      const [k1, k2] = px(20 - 2.6, 93.8), [k3, k4] = px(20 + 2.6, 89.5);
      ctx.beginPath(); ctx.moveTo(k1, k2); ctx.lineTo(k3, k2); ctx.lineTo(...px(20 + 6.8, 89.5)); ctx.lineTo(...px(20 - 6.8, 89.5)); ctx.closePath();
      ctx.fillStyle = TUYAU; ctx.fill(); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 1.6; ctx.stroke();
      // corps vertical de la trompe
      conduite(4, 89.5, TR.r, true, null, 20);
      // bras latéral vers la fiole
      const [b1x, b1y] = px(22, 57.6), [b2x, b2y] = px(50, 54.4);
      ctx.fillStyle = COUL.air; ctx.fillRect(b1x, b1y, b2x - b1x, b2y - b1y);
      ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b1x, b1y); ctx.lineTo(b2x, b1y); ctx.moveTo(b1x, b2y); ctx.lineTo(b2x, b2y); ctx.stroke();
      // fiole à vide : fond large, paroi conique, col, sortie latérale à gauche
      const FX = TR.fiole;
      const contour = () => {
        ctx.beginPath(); ctx.moveTo(...px(FX - 4.5, 42)); ctx.lineTo(...px(FX - 4.5, 32)); ctx.lineTo(...px(FX - 15, 11));
        ctx.quadraticCurveTo(...px(FX - 16.5, 8), ...px(FX - 13, 8)); ctx.lineTo(...px(FX + 13, 8)); ctx.quadraticCurveTo(...px(FX + 16.5, 8), ...px(FX + 15, 11));
        ctx.lineTo(...px(FX + 4.5, 32)); ctx.lineTo(...px(FX + 4.5, 42));
      };
      const vide = (PATM - E.Pf) / PATM;
      // sortie latérale horizontale (verre), puis tuyau à vide enfilé dessus (bout renforcé)
      tuyauCourbe([[FX - 4.5, 38], [FX - 13, 38]], 2.2, '#f3f1ec');
      tuyauCourbe(bez([50, 56], [58, 56], [58, 47], 10).concat(bez([58, 47], [58, 38], [66, 38], 10)).concat([[FX - 8, 38]]), 3, TUYAU);
      tuyauCourbe([[FX - 11.5, 38], [FX - 8, 38]], 3.8, TUYAU);
      // niveau du liquide déjà passé dans la fiole
      const yF = 8 + 8 * (1 - E.filtre);
      contour(); ctx.fillStyle = `rgba(243, 241, 236, ${1 - vide * .9})`; ctx.fill();
      if (E.filtre < 1) { ctx.save(); contour(); ctx.clip(); const [l1, l2] = px(FX - 16, yF), [l3, l4] = px(FX + 16, 6); ctx.fillStyle = COUL.eauFonce; ctx.fillRect(l1, l2, l3 - l1, l4 - l2);
        ctx.strokeStyle = COUL.eauBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(l1, l2); ctx.lineTo(l3, l2); ctx.stroke(); ctx.restore(); }
      contour(); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
      // particules d'air dans la fiole, au-dessus du liquide (moins nombreuses quand la pression baisse)
      ctx.fillStyle = MF.ENCRE3;
      const nAir = Math.round(40 * E.Pf / PATM);
      for (let i = 0; i < nAir; i++) { const u = AIR_FIOLE[i][0], v = AIR_FIOLE[i][1], y = yF + 2.5 + v * (30.5 - yF), demi = 15 - 10.5 * (y - 8) / 24 - 2; const [a, b] = px(FX + (u * 2 - 1) * demi, y); ctx.fillRect(a - 1.2, b - 1.2, 2.4, 2.4); }
      // entonnoir Büchner sur un bouchon conique, sa tige dans le col
      const [s1, s2] = px(FX - 1.3, 50), [s3, s4] = px(FX + 1.3, 36);
      ctx.fillStyle = '#fdfcf9'; ctx.fillRect(s1, s2, s3 - s1, s4 - s2); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 1.6; ctx.strokeRect(s1, s2, s3 - s1, s4 - s2);
      ctx.beginPath(); ctx.moveTo(...px(FX - 4.2, 41)); ctx.lineTo(...px(FX + 4.2, 41)); ctx.lineTo(...px(FX + 5.8, 46.5)); ctx.lineTo(...px(FX - 5.8, 46.5)); ctx.closePath();
      ctx.fillStyle = '#6f6a62'; ctx.fill();
      const corpsB = () => { ctx.beginPath(); ctx.moveTo(...px(FX - 1.3, 50)); ctx.lineTo(...px(FX - 10.5, 54)); ctx.lineTo(...px(FX - 10.5, 64)); ctx.lineTo(...px(FX + 10.5, 64)); ctx.lineTo(...px(FX + 10.5, 54)); ctx.lineTo(...px(FX + 1.3, 50)); ctx.closePath(); };
      corpsB(); ctx.fillStyle = '#fdfcf9'; ctx.fill();
      // liquide au-dessus du filtre, qui baisse à mesure qu'il est aspiré
      if (E.filtre > 0) { const [q1, q2] = px(FX - 10.5, 55.6 + 7 * E.filtre), [q3, q4] = px(FX + 10.5, 55.6); ctx.fillStyle = COUL.eauFonce; ctx.fillRect(q1, q2, q3 - q1, q4 - q2);
        ctx.strokeStyle = COUL.eauBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q1, q2); ctx.lineTo(q3, q2); ctx.stroke(); }
      corpsB(); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 2; ctx.stroke();
      // gouttes qui tombent de la tige dans la fiole pendant l'aspiration
      if (E.filtre > 0 && vide > .01) for (let k = 0; k < 3; k++) { const u = (E.goutte + k / 3) % 1; rond(...px(FX, 36 - u * (36 - yF - .8)), 2.2, COUL.eauBord); }
      ctx.beginPath(); ctx.moveTo(...px(FX - 10.5, 55.6)); ctx.lineTo(...px(FX + 10.5, 55.6)); ctx.strokeStyle = COUL.paroi; ctx.lineWidth = 1.4; ctx.stroke();
      for (let i = -4; i <= 4; i++) rond(...px(FX + i * 2.1, 54.8), 1, MF.ENCRE3);
      texte('entonnoir Büchner', ...px(FX, 67), { t: 11, c: MF.ENCRE2, a: 'center' });
      texte('fiole à vide', ...px(FX, 3), { t: 12, c: MF.ENCRE2, a: 'center' });
      texteI('P', 'fiole', `${NB}=${NB}${kPa(E.Pf)} kPa`, ...px(FX, -2.5), { t: 12, c: COUL.pres, g: 800, a: 'center' });
      // eau qui tombe dans l'évier sous la trompe
      if (G.vA > 0) {
        const [, e2] = px(0, 4), [, e4] = px(0, -6);
        ctx.fillStyle = COUL.eau; ctx.fillRect(px(20 - 4, 4)[0], e2, px(20 + 4, 4)[0] - px(20 - 4, 4)[0], e4 - e2);
      }
      // particules d'eau, bulles d'air aspirées
      ctx.fillStyle = COUL.eauBord;
      parts.forEach(p => { const [a, b] = px(20 + p.e * TR.r(p.y), p.y); ctx.fillRect(a - 1.5, b - 1.5, 3, 3); });
      bulles.forEach(b => { const [a, c] = px(b.x, b.y); rond(a, c, 3.2, '#ffffff'); rond(a, c, 3.2, COUL.eauBord, false); });
      // vitesses en A et B
      if (G.vA > 0) {
        const [a, b] = px(20, 84), [, b2] = px(20, 84 - Math.min(10, G.vA * 4)), [c, d] = px(20, 56), [, d2] = px(20, 56 - Math.min(26, G.vB * 2.2));
        fleche(a, b, a, b2, COUL.v, 2.6, 9); texteI('v', 'A', '', a - 14, b + 6, { c: COUL.v, g: 800, t: 12, a: 'right' });
        fleche(c, d, c, d2, COUL.v, 3, 11); texteI('v', 'B', '', c - 14, (d + d2) / 2 + 12, { c: COUL.v, g: 800, t: 12, a: 'right' });
      }
      point(20, 56, 'B', { dx: -14, dy: -6, a: 'right' });
      texteI('P', 'B', `${NB}=${NB}${kPa(G.PB)} kPa`, ...px(30, 62), { t: 12, c: COUL.pres, g: 800 });
      if (E.aspire) texte('air aspiré ←', ...px(30, 49), { t: 12, c: MF.ENCRE2 });
      cv.setAttribute('aria-label', `Trompe à eau : robinet ouvert à ${Math.round(ouv * 100)} %, P_B = ${kPa(G.PB)} kPa, pression dans la fiole à vide ${kPa(E.Pf)} kPa${E.aspire ? ', l\'air de la fiole est aspiré' : ''}, liquide de l'entonnoir aspiré dans la fiole à ${Math.round((1 - E.filtre) * 100)} %`);
    }

    /* ---------- Carte de pression autour de l'aile ----------
       P − P_loin = ½ ρ V² (1 − (v / V)²) : on colore chaque point selon 1 − (v / V)²,
       en bleu là où la pression est plus faible que loin de l'aile, en orange là où elle est plus forte.
       Calcul sur une grille grossière (une case = PAS_CARTE pixels) dans une image hors écran,
       agrandie avec lissage ; recalculée seulement quand l'incidence ou la taille changent. */
    const PAS_CARTE = 4;
    const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const C_NEUTRE = rvb(COUL.air), C_FAIBLE = rvb('#2952c8'), C_FORTE = rvb(COUL.P);
    // couleur d'un point : mélange du fond et de la couleur extrême, d'autant plus que l'écart de pression est grand
    function couleurCarte(cp) {
      const fin = cp < 0 ? C_FAIBLE : C_FORTE, m = .78 * Math.min(1, cp < 0 ? -cp / 1.6 : cp);
      return C_NEUTRE.map((c, i) => Math.round(c + (fin[i] - c) * m));
    }
    let carte = null;                               // { cle, img } : image de la carte déjà calculée
    function calculerCarte() {
      const cle = `${E.alpha}|${W}|${H}`;
      if (carte && carte.cle === cle) return carte.img;
      const a = al(), nx = Math.ceil(W / PAS_CARTE) + 1, ny = Math.ceil(H / PAS_CARTE) + 1;
      const img = document.createElement('canvas'); img.width = nx; img.height = ny;
      const c2 = img.getContext('2d'), d = c2.createImageData(nx, ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        // pixel de l'écran → point du monde (repère de l'écran, avec le miroir de l'aile)
        // (centre de la case, l'image étant agrandie de PAS_CARTE)
        let z = [T.m[1] - ((i + .5) * PAS_CARTE - T.ox) / T.k, T.m[3] - ((j + .5) * PAS_CARTE - T.oy) / T.k];
        // dans l'aile : couleur du point voisin juste à l'extérieur (sinon le lissage laisse un liseré clair au bord de l'aile)
        if (dansAileE(z, a)) z = horsAileE(z, a);
        const o = 4 * (j * nx + i), v = vitesseE(z, a), col = couleurCarte(1 - (v[0] * v[0] + v[1] * v[1]));
        d.data[o] = col[0]; d.data[o + 1] = col[1]; d.data[o + 2] = col[2]; d.data[o + 3] = 255;
      }
      c2.putImageData(d, 0, 0);
      carte = { cle, img };
      return img;
    }
    // légende de la carte, en haut à gauche
    function legendeCarte() {
      const x0 = 14, y0 = 22, L = Math.min(150, W * .32), h = 9;
      texte('Pression de l\'air', x0, y0, { t: 12, c: MF.ENCRE2 });
      const gr = ctx.createLinearGradient(x0, 0, x0 + L, 0);
      [[0, -1.6], [.5, 0], [1, 1]].forEach(([t, cp]) => gr.addColorStop(t, `rgb(${couleurCarte(cp).join(',')})`));
      ctx.fillStyle = gr; ctx.fillRect(x0, y0 + 6, L, h);
      ctx.strokeStyle = MF.ENCRE3; ctx.lineWidth = 1; ctx.strokeRect(x0 + .5, y0 + 6.5, L - 1, h - 1);
      texte('plus faible', x0, y0 + h + 20, { t: 11, c: MF.ENCRE2 });
      texte('plus forte', x0 + L, y0 + h + 20, { t: 11, c: MF.ENCRE2, a: 'right' });
    }

    function dessinAile(G) {
      cadrer(AI.monde, true);
      if (!lignesAile || lignesAile.a !== E.alpha) tracerLignes();
      // carte de pression (sous tout le reste)
      if (E.carte) {
        ctx.imageSmoothingEnabled = true;
        const img = calculerCarte();
        ctx.drawImage(img, 0, 0, img.width * PAS_CARTE, img.height * PAS_CARTE);
        legendeCarte();
      }
      // lignes de courant de fond
      ctx.strokeStyle = 'rgba(141,143,148,.45)'; ctx.lineWidth = 1.2;
      lignesAile.L.forEach(l => { ctx.beginPath(); l.forEach((z, i) => (i ? ctx.lineTo(...px(...z)) : ctx.moveTo(...px(...z)))); ctx.stroke(); });
      // profil, tourné de l'incidence (bord d'attaque relevé quand l'incidence est positive)
      const a = al(), dans = z => dansAileE(z, a);
      ctx.beginPath(); PROFIL.forEach((z, i) => { const p = px(...rot(z, -a)); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.closePath();
      ctx.fillStyle = '#d7d3cc'; ctx.fill(); ctx.strokeStyle = MF.ENCRE2; ctx.lineWidth = 2; ctx.stroke();
      // lignes de marqueurs : traits entre marqueurs voisins d'un même groupe, puis les points
      marqueurs.forEach(l => {
        [true, false].forEach(dessus => {
          const g2 = l.filter(m => m.dessus === dessus && m.vivant);
          ctx.strokeStyle = dessus ? DESSUS : DESSOUS; ctx.globalAlpha = .55; ctx.lineWidth = 1.4;
          // pas de trait entre deux marqueurs voisins si ce trait traverse l'aile
          ctx.beginPath();
          g2.forEach((m, i) => {
            const p = px(...m.z), q = i ? g2[i - 1].z : null;
            if (q && !dans([(q[0] + m.z[0]) / 2, (q[1] + m.z[1]) / 2]) && !dans([(3 * q[0] + m.z[0]) / 4, (3 * q[1] + m.z[1]) / 4]) && !dans([(q[0] + 3 * m.z[0]) / 4, (q[1] + 3 * m.z[1]) / 4])) ctx.lineTo(...p);
            else ctx.moveTo(...p);
          });
          ctx.stroke(); ctx.globalAlpha = 1;
          g2.forEach(m => { const [a, b] = px(...m.z); rond(a, b, 2.8, dessus ? DESSUS : DESSOUS); });
        });
      });
      // flèche du vent relatif (l'air arrive de droite), portance et poids
      const [va, vb] = px(-3.4, -1.55);
      fleche(va + 46, vb, va, vb, COUL.v, 2.6, 10);
      texte('air', va + 23, vb - 8, { t: 12, c: COUL.v, a: 'center' });
      const [qa, qb] = px(-.9, .2), Lp = Math.min(1.5, 1.1 * G.F / G.P) * T.k, Lw = 1.1 * T.k;
      fleche(qa, qb, qa, qb - Lp, COUL.pi, 3.2, 12);
      texte('portance', qa + 8, Math.min(qb - Lp + 12, px(0, .7)[1]), { t: 13, c: COUL.pi, g: 800 });   // toujours au-dessus de l'aile
      const [, qb2] = px(-.9, -.05);
      ctx.setLineDash([6, 4]); fleche(qa, qb2, qa, qb2 + Lw, COUL.P, 2.4, 10); ctx.setLineDash([]);
      texte('poids de l\'avion', qa + 8, qb2 + Lw - 2, { t: 12, c: COUL.P });
      texte('bord de fuite', ...px(...rot([KN + .05, -.42], -a)), { t: 11, c: MF.ENCRE2, a: 'center' });
      texte('dessus', ...px(0, 1.0), { t: 12, c: DESSUS, g: 800, a: 'center' });
      texte('dessous', ...px(0, -.75), { t: 12, c: DESSOUS, g: 800, a: 'center' });
      cv.setAttribute('aria-label', `Aile d'avion : vitesse de l'air ${n3(G.vD)} m/s au-dessus et ${n3(G.vBb)} m/s en dessous ; portance ${n3(G.F)} N pour un poids de ${n3(G.P)} N${E.carte ? ' ; carte de pression affichée : pression plus faible au-dessus de l\'aile, plus forte en dessous et devant le bord d\'attaque' : ''}`);
    }

    /* ============================================================
       PANNEAU : réglages et valeurs
       ============================================================ */
    const champ = (id, nom, min, max, pas, val) => MF.reglage({ id, nom, min, max, pas, val });
    function construireReglages() {
      const r = $('reg');
      if (E.sit === 'venturi') r.innerHTML = `<div class="mf-reglages">${champ('vA', 'Vitesse en A : v<sub>A</sub>', .2, 1, .05, E.vA)}${champ('SB', 'Section en B : S<sub>B</sub>', 3, 12, .5, E.SB)}</div>
        <p class="mf-petit">S<sub>A</sub>${NB}=${NB}12 cm² : resserre le tube en diminuant S<sub>B</sub>.</p>`;
      else if (E.sit === 'pulverisateur') r.innerHTML = '<p class="mf-petit">Appuie sur la poire : fais glisser le doigt vers le bas, sur la figure. Plus tu appuies fort, plus l\'air va vite. Remonte le doigt pour relâcher.</p>';
      else if (E.sit === 'trompe') r.innerHTML = `<p class="mf-petit">Ouvre le robinet : lève plus ou moins sa manette, sur la figure.</p>`;
      else r.innerHTML = `<div class="mf-reglages">${champ('V', 'Vitesse de l\'avion : V', 10, 60, 1, E.V)}${champ('alpha', 'Incidence de l\'aile', -4, 12, 1, E.alpha)}</div>
        <p><button type="button" class="btn-secondary" data-a="carte" aria-pressed="${E.carte}">${E.carte ? 'Masquer' : 'Afficher'} la carte de pression</button></p>
        <p class="mf-petit">Les points sont lâchés ensemble, en ligne, à droite (en amont) : regarde lesquels arrivent les premiers au bord de fuite.</p>`;
      r.querySelectorAll('input[type="range"]').forEach(inp => {
        inp.addEventListener('input', () => { E[inp.dataset.r] = +inp.value; if (inp.dataset.r === 'alpha') { lignesAile = null; reclasser(); } maj(); });
      });
      const bc = r.querySelector('[data-a="carte"]');
      if (bc) bc.addEventListener('click', () => {
        E.carte = !E.carte;
        bc.setAttribute('aria-pressed', String(E.carte)); bc.textContent = `${E.carte ? 'Masquer' : 'Afficher'} la carte de pression`;
        maj();
      });
      afficherReglages();
    }
    function afficherReglages() {
      const v = (id, t) => { const b = zone.querySelector(`[data-v="${id}"]`); if (b) b.textContent = t; };
      v('vA', `${fmt(E.vA, 2)} m/s`); v('SB', `${fmt(E.SB, 1)} cm²`);
      v('V', `${fmt(E.V)} m/s (${fmt(Math.round(E.V * 3.6))} km/h)`); v('alpha', `${fmt(E.alpha)}°`);
    }
    const ligneV = (n, val) => `<p>${n}${NB}=${NB}<b>${val}</b></p>`;
    function valeurs() {
      const G = grandeurs(), z = $('val');
      if (E.sit === 'venturi') z.innerHTML = ligneV(`D<sub>V</sub>${NB}=${NB}S<sub>A</sub>${NB}×${NB}v<sub>A</sub>`, `${fmt(G.DV * 1000, 2)} L/s`) +
        ligneV('v<sub>A</sub>', `${fmt(E.vA, 2)} m/s`) + ligneV(`v<sub>B</sub>${NB}=${NB}v<sub>A</sub>${NB}×${NB}S<sub>A</sub>${NB}/${NB}S<sub>B</sub>`, `${n3(G.vB)} m/s`) +
        ligneV('P<sub>A</sub>', `${kPa(G.PA)} kPa`) + ligneV('P<sub>B</sub>', `${kPa(G.PB)} kPa`) + ligneV(`P<sub>A</sub>${NB}−${NB}P<sub>B</sub>`, `${fmt(Math.round(G.PA - G.PB))} Pa`);
      else if (E.sit === 'pulverisateur') z.innerHTML = ligneV('v<sub>B</sub> (air)', `${fmt(Math.round(G.vB))} m/s`) + ligneV(`P<sub>atm</sub>${NB}−${NB}P<sub>B</sub>`, `${fmt(Math.round(G.dP))} Pa`) +
        ligneV('Hauteur atteinte par le liquide', `${fmt(Math.min(G.h, PV.Ht) * 100, 1)} cm`) + `<p class="mf-petit">Le tube plongeur dépasse de 4,0 cm au-dessus du liquide${E.pulverise ? ' : le liquide arrive en B, il est <b>pulvérisé</b>.' : '.'}</p>`;
      else if (E.sit === 'trompe') z.innerHTML = ligneV('v<sub>A</sub>', `${fmt(G.vA, 1)} m/s`) + ligneV('v<sub>B</sub>', `${n3(G.vB)} m/s`) + ligneV('P<sub>B</sub>', `${kPa(G.PB)} kPa`) +
        ligneV('P<sub>fiole</sub>', `${kPa(E.Pf)} kPa`) + `<p class="mf-petit">${E.aspire ? 'P<sub>B</sub> < P<sub>fiole</sub> : l\'air de la fiole est <b>aspiré</b>.' : G.vA > 0 ? 'P<sub>B</sub> n\'est pas plus faible que la pression de la fiole : rien n\'est aspiré.' : 'Ouvre le robinet.'}</p>`;
      else z.innerHTML = ligneV('v au-dessus', `${n3(G.vD)} m/s`) + ligneV('v au-dessous', `${n3(G.vBb)} m/s`) + ligneV(`P<sub>dessous</sub>${NB}−${NB}P<sub>dessus</sub>`, `${fmt(Math.round(G.dP))} Pa`) +
        ligneV('Portance F', `${n3(G.F)} N`) + ligneV('Poids de l\'avion (1 000 kg)', `${n3(G.P)} N`);
    }

    /* ---------- Chaîne « débit constant + section ↘ → v ↗ → P ↘ » ---------- */
    let allumees = 0, minuteur = null, chaineSit = null;
    function chaineActive() {
      if (E.sit === 'venturi') return E.SB < VT.SA - .01;
      if (E.sit === 'pulverisateur') return E.pr > 0;
      if (E.sit === 'trompe') return E.vT > 0;
      return grandeurs().F > 0;
    }
    function chaine() {
      const c = $('chaine'), et = CHAINES[E.sit];
      if (chaineSit !== E.sit) { chaineSit = E.sit; allumees = 0; clearInterval(minuteur); minuteur = null; }
      const actif = chaineActive();
      if (!actif) { allumees = 0; clearInterval(minuteur); minuteur = null; }
      else if (allumees < et.length && !minuteur) {
        if (reduit) allumees = et.length;
        else minuteur = setInterval(() => { allumees++; rendreChaine(); if (allumees >= et.length) { clearInterval(minuteur); minuteur = null; } }, 450);
      }
      rendreChaine();
      function rendreChaine() {
        c.innerHTML = et.map((t, i) => `${i ? `<span class="mf-ch-f${i < allumees ? ' on' : ''}" aria-hidden="true">${i === 1 ? '+' : '→'}</span>` : ''}<span class="mf-ch-e${i < allumees ? ' on' : ''}">${t}</span>`).join('');
      }
    }

    /* ---------- Défis ---------- */
    const D = MF.defis($('defis'), [
      { t: `<b>Tube de Venturi.</b> Fais passer la vitesse dans le rétrécissement au <b>double</b> de v<sub>A</sub> : quelle section S<sub>B</sub> faut-il ?`,
        ok: () => E.sit === 'venturi' && Math.abs(E.SB - VT.SA / 2) < .01, preparer: () => { choisir('venturi'); E.SB = 12; construireReglages(); maj(); } },
      { t: '<b>Pulvérisateur.</b> Appuie sur la poire assez fort pour que le liquide monte jusqu\'en B et soit pulvérisé.',
        ok: () => E.pulverise, preparer: () => { choisir('pulverisateur'); E.pr = 0; E.liq = 0; construireReglages(); maj(); } },
      { t: '<b>Trompe à eau.</b> Ouvre le robinet et fais baisser la pression de la fiole sous 80 kPa.',
        ok: () => E.Pf < 80000, preparer: () => { choisir('trompe'); E.vT = 0; E.Pf = PATM; E.filtre = 1; construireReglages(); maj(); } },
      { t: '<b>Aile d\'avion.</b> Les points d\'une même ligne sont lâchés ensemble. Lesquels arrivent les premiers au bord de fuite ?',
        ok: () => E.qAile, preparer: () => { choisir('aile'); } },
      { t: '<b>Aile d\'avion.</b> Règle la vitesse et l\'incidence pour que la portance compense le poids de l\'avion (1 000 kg).',
        ok: () => E.sit === 'aile' && grandeurs().F >= MASSE * g, preparer: () => { choisir('aile'); E.V = 20; E.alpha = 2; lignesAile = null; reclasser(); construireReglages(); maj(); } },
    ], {
      bilan: 'Tous les défis sont réussis ! Ouvre l\'onglet « Bilan ».',
      apres(i, z) {
        if (i !== 3 || E.qAile) return;
        // question du défi 4, dans le panneau
        const q = document.createElement('div');
        q.className = 'mf-seg mf-q';
        q.innerHTML = [['dessus', 'Ceux du dessus'], ['dessous', 'Ceux du dessous'], ['ensemble', 'En même temps']].map(([id, n]) => `<button type="button" data-r="${id}">${n}</button>`).join('');
        z.appendChild(q);
        const msg = document.createElement('div');
        z.appendChild(msg);
        q.querySelectorAll('button').forEach(b => {
          b.onclick = () => {
            if (b.dataset.r === 'dessus') { E.qAile = true; D.verifier(E); return; }
            msg.innerHTML = `<div class="callout-danger mf-sim-msg-in"><b>Ce n'est pas ça.</b> ${b.dataset.r === 'ensemble' ? 'Regarde bien une ligne de points : elle se coupe en deux autour de l\'aile, et les deux morceaux ne se rejoignent pas au bord de fuite.' : 'Suis une ligne de points : la partie orange (dessus) est en avance sur la partie bleue (dessous).'}</div>`;
          };
        });
      },
      surReussite(nouveaux) {
        const msgs = ['S<sub>B</sub> = S<sub>A</sub> / 2 : le débit étant constant, v<sub>B</sub> = 2 v<sub>A</sub>.', 'L\'air rapide en B a une pression plus faible que P<sub>atm</sub> : le liquide est poussé vers le haut.',
          'L\'eau rapide en B a une pression plus faible que celle de la fiole : l\'air est aspiré.', 'Les points du dessus arrivent les premiers : l\'air va plus vite au-dessus de l\'aile (et pas « pour rejoindre » ceux du dessous).',
          'La portance augmente avec la vitesse (comme v²) et avec l\'incidence.'];
        C.message('<b>Réussi :</b> ' + msgs[nouveaux[nouveaux.length - 1]], 'ok');
      },
    });

    /* ---------- Situation, mise à jour ---------- */
    function choisir(sit) {
      if (E.sit !== sit) { E.sit = sit; initParticules(); construireReglages(); }
      zone.querySelectorAll('[data-sit]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sit === sit)));
      C.message('');
      try { history.replaceState(null, '', '#' + sit); } catch (e) { /* adresse inchangée */ }
      maj();
    }
    function maj() {
      acces.poire.hidden = E.sit !== 'pulverisateur'; acces.robinet.hidden = E.sit !== 'trompe';
      acces.poire.value = Math.round(E.pr * 100); acces.robinet.value = Math.round(E.vT / TR.vMax * 100);
      // glisser sur la figure ne doit pas faire défiler la page (poire, manette)
      cv.style.touchAction = E.sit === 'pulverisateur' || E.sit === 'trompe' ? 'none' : '';
      afficherReglages(); valeurs(); chaine(); D.verifier(E); dessiner();
      const bl = $('lire'); bl.textContent = E.joue ? '⏸ Pause' : '▶ Lecture';
    }
    zone.querySelectorAll('[data-sit]').forEach(b => { b.onclick = () => choisir(b.dataset.sit); });
    $('lire').onclick = () => { E.joue = !E.joue; maj(); };
    $('pas').onclick = () => { for (let k = 0; k < 15; k++) pas(.02 * E.facteur); maj(); };
    $('re').onclick = () => {
      Object.assign(E, { vA: .5, SB: 12, pr: 0, liq: 0, pulverise: false, vT: 0, Pf: PATM, aspire: false, filtre: 1, alpha: 4, V: 30 });
      initParticules(); construireReglages(); C.message(''); maj();
    };
    zone.querySelectorAll('[data-f]').forEach(b => {
      b.onclick = () => { E.facteur = +b.dataset.f; zone.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
    });
    /* ---------- Poire et manette du robinet : glisser sur la figure ---------- */
    // pixels du canvas → unités du monde (sans miroir : pulvérisateur et trompe)
    const monde = (a, b) => [T.m[0] + (a - T.ox) / T.k, T.m[3] - (b - T.oy) / T.k];
    // commande sous le pointeur : 'poire', 'robinet' ou null
    function cible(a, b) {
      const [x, y] = monde(a, b);
      if (E.sit === 'pulverisateur') { const f = formePoire(E.pr); return x > f.cx - f.rx - 3 && x < PV.poire.xj + 3 && y > 20 - f.ry - 2 && y < 20 + f.ry + 17 ? 'poire' : null; }
      if (E.sit === 'trompe') { const [px0, py0] = TR.pivot; return Math.hypot(x - px0, y - py0) < TR.manette + 4 && y > py0 - 4 ? 'robinet' : null; }
      return null;
    }
    const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / kp, (ev.clientY - r.top) / kp]; };
    function bouger(a, b) {
      if (prise.quoi === 'poire') E.pr = Math.max(0, Math.min(1, prise.v0 + (b - prise.b0) / 70));   // 70 px vers le bas : appui à fond
      else {
        const [x, y] = monde(a, b), phi = Math.atan2(Math.max(0, y - TR.pivot[1]), x - TR.pivot[0]);
        E.vT = TR.vMax * Math.max(0, Math.min(1, (Math.PI - phi) / (Math.PI / 2)));
      }
      maj();
    }
    cv.addEventListener('pointerdown', ev => {
      const [a, b] = pos(ev), q = cible(a, b);
      if (!q) return;
      ev.preventDefault();
      try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* capture impossible : sans effet */ }
      prise = { quoi: q, b0: b, v0: E.pr };
      cv.style.cursor = 'grabbing';
      if (q === 'robinet') bouger(a, b); else dessiner();
    });
    cv.addEventListener('pointermove', ev => {
      const [a, b] = pos(ev);
      if (prise) bouger(a, b); else cv.style.cursor = cible(a, b) ? 'grab' : '';
    });
    const lacherPrise = () => { if (!prise) return; prise = null; cv.style.cursor = ''; dessiner(); };
    cv.addEventListener('pointerup', lacherPrise);
    cv.addEventListener('pointercancel', lacherPrise);
    // au clavier : curseurs invisibles, un par commande (flèches pour régler)
    const acces = {};
    [['poire', 'Appuyer sur la poire du pulvérisateur'], ['robinet', 'Ouvrir le robinet de la trompe à eau']].forEach(([id, n]) => {
      const i = document.createElement('input');
      Object.assign(i, { type: 'range', min: 0, max: 100, step: 5, className: 'mf-cache' });
      i.setAttribute('aria-label', n);
      i.addEventListener('input', () => { if (id === 'poire') E.pr = i.value / 100; else E.vT = TR.vMax * i.value / 100; maj(); });
      i.addEventListener('focus', () => { focus = id; dessiner(); });
      i.addEventListener('blur', () => { focus = null; dessiner(); });
      C.fig.appendChild(i); acces[id] = i;
    });

    /* ---------- Boucle d'animation ---------- */
    let avant = 0, compteur = 0;
    function boucle(now) {
      const dt = Math.min(.05, (now - (avant || now)) / 1000);
      avant = now;
      if (E.joue && document.visibilityState !== 'hidden') {
        pas(dt * E.facteur);
        dessiner();
        // valeurs qui évoluent seules (pulvérisateur, trompe) : panneau rafraîchi 5 fois par seconde
        if (++compteur % 12 === 0) { valeurs(); D.verifier(E); }
      }
      requestAnimationFrame(boucle);
    }

    const h = (location.hash || '').slice(1);
    E.sit = SITS.some(s => s[0] === h) ? h : 'venturi';
    initParticules(); construireReglages();
    choisir(E.sit);
    taille();
    requestAnimationFrame(boucle);
  }

  MF.simVenturi = simVenturi;
})();
