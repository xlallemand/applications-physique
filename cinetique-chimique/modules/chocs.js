/* ============================================================
   Simulateur « chocs efficaces » (module 1), sur un écran.
   Boîte vue de dessus : des entités A (orange) et B (fuchsia) s'agitent (agitation thermique, disques durs
   en 2D). Chaque choc entre deux entités qui peuvent réagir s'allume : petit cercle gris s'il n'est pas
   efficace (les entités rebondissent), éclat violet s'il est efficace : l'énergie de choc (le long de la
   ligne des centres, ½ μ v_n²) dépasse le seuil E₀ ; A et B forment alors un produit P (AB).
   Catalyseur (facultatif, 10 entités K, faible quantité) : mécanisme en deux étapes de seuil plus bas,
     A + K → AK, puis AK + B → P + K (le catalyseur est consommé puis régénéré ; AK peut aussi se défaire).
   Température : thermostat (les vitesses sont remises à l'échelle peu à peu pour que l'énergie cinétique
     moyenne reste kT ; la distribution de Maxwell est entretenue par les chocs) ; un changement de T met
     aussi à l'échelle toutes les vitesses (refroidissement brutal possible : trempe).
   Modèle : fraction des chocs dont l'énergie dépasse E₀ = exp(−E₀/kT), fréquence des chocs ∝ √T, d'où
     une vitesse au départ ∝ n(A) × n(B) × √T × exp(−E₀/kT) / aire, comparée à la référence
     (20 A, 40 B, 300 K) et affichée dans les réglages. E₀ = 3 kT à 300 K (seuil avec catalyseur : 0,8 kT).
   Trempe : T ramenée à 200 K et dilution (la boîte double d'aire : les entités paraissent plus petites).
   Chocs avec le solvant (non dessiné) : une entité reçoit de temps en temps une vitesse de Maxwell à T (la
     transformation ralentit peu à peu au lieu de caler quand les entités rapides ont réagi).
   Courbe x(t) en direct : x = nombre d'entités P formées (marches en trait fin) et courbe du modèle
     (vitesse ∝ n(A) × n(B)) ajustée aux mesures, phase par phase (allure exponentielle) ;
     x_max = min(n(A), n(B)) en tirets ;
     la courbe précédente reste en tirets pour comparer (couleur du catalyseur si elle en avait un).
   Défis (dans n'importe quel ordre) : doubler la vitesse avec une concentration, avec la température ;
     état final avec et sans catalyseur ; trempe ; proportion de chocs efficaces à deux températures.
   CCH.simChocs(zone)   construit la page (cadre CCH.cadre, défis CCH.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH;
  const NB = ' ';
  const { fmt, COUL, ENCRE, ENCRE2 } = CCH;

  /* ---------- constantes du modèle (unités de la boîte) ---------- */
  const L0 = 100, H0 = 64;                  // boîte de départ
  const KT300 = 800;                        // kT à 300 K (énergie ½ m v², m = 1)
  const kT = T => KT300 * T / 300;
  const E0 = 3 * KT300, E0CAT = .8 * KT300; // seuils sans et avec catalyseur
  const NK = 10;                            // entités de catalyseur
  const VIE_AK = 3;                         // durée de vie moyenne de AK (s) avant de se défaire
  const NU_SOLV = 2;                        // fréquence des chocs d'une entité avec le solvant (s⁻¹)
  // types : rayon (collisions), masse
  const TYPES = { A: { r: 2.2, m: 1 }, B: { r: 2.2, m: 1 }, K: { r: 2.2, m: 1 }, P: { r: 3, m: 2 }, AK: { r: 3, m: 2 } };
  const REF = { nA: 20, nB: 40, T: 300 };
  // vitesse au départ, relative à la référence (même boîte)
  const vitesseRel = (nA, nB, T, aire) => (nA * nB * Math.sqrt(T) * Math.exp(-E0 / kT(T)) / (aire || L0 * H0)) /
    (REF.nA * REF.nB * Math.sqrt(REF.T) * Math.exp(-E0 / kT(REF.T)) / (L0 * H0));
  const rayleigh = s => s * Math.sqrt(-2 * Math.log(1 - Math.random()));   // module d'une vitesse 2D

  function simChocs(zone) {
    const bilanHTML = `<div class="cch-bilan">
      <div class="cle"><p>Les entités s'agitent et se heurtent${NB}: seuls les <b>chocs efficaces</b> (énergie suffisante) forment des produits.</p></div>
      <div class="cle"><p>Concentrations ↗${NB}: <b>fréquence des chocs</b> ↗. Température ↗${NB}: fréquence des chocs ↗ et <b>proportion de chocs efficaces</b> ↗.</p></div>
      <div class="cle"><p>Le <b>catalyseur</b> ouvre un autre chemin, de seuil plus bas${NB}: la transformation est plus rapide, l'état final ne change pas, le catalyseur est régénéré.</p></div>
      <div class="cle"><p><b>Trempe</b>${NB}: refroidir brutalement et diluer${NB}; la transformation est presque bloquée.</p></div></div>`;
    const C_ = CCH.cadre(zone, {
      badge: 'MODULE 1 · SIMULATEUR', titre: 'Chocs efficaces', cls: 'cch-chocs',
      bande: '<div class="cch-bande" data-a="valeurs" aria-live="off"></div>',
      bas: `<div class="cch-ch-leg"><span><i class="cch-pt cch-pt-A"></i>A</span><span><i class="cch-pt cch-pt-B"></i>B</span><span><i class="cch-pt cch-pt-A"></i><i class="cch-pt cch-pt-B cch-pt-colle"></i>P${NB}(AB)</span><span data-a="legK" hidden><i class="cch-pt cch-pt-K"></i>catalyseur K</span><span><i class="cch-pt cch-pt-eff"></i>choc efficace</span><span><i class="cch-pt cch-pt-non"></i>choc non efficace</span></div>
        <div class="cch-anim-ctrl"><button type="button" class="btn-primary cch-lire" data-a="lire">Pause</button>
        <button type="button" class="btn-secondary" data-a="trempe">Trempe</button>
        <button type="button" class="btn-secondary" data-a="zero" aria-label="Recommencer">↺<span class="cch-pas-tel"> Recommencer</span></button></div>`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<div class="cch-reglages">
            ${CCH.reglage({ id: 'nA', nom: 'Entités A', min: 10, max: 60, pas: 5, val: REF.nA })}
            ${CCH.reglage({ id: 'nB', nom: 'Entités B', min: 10, max: 60, pas: 5, val: REF.nB })}</div>
          ${CCH.reglage({ id: 'T', nom: 'Température', min: 200, max: 450, pas: 10, val: REF.T })}
          <span class="cch-lab">Catalyseur</span>
          <div class="cch-seg" data-a="cat" role="group" aria-label="Catalyseur">${[['0', 'Sans'], ['1', 'Avec (10 entités K)']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === '0'}">${n}</button>`).join('')}</div>
          <p class="cch-p cch-valeurs" data-a="vrel" aria-live="polite"></p>
          <p class="cch-p cch-petit">Changer A, B ou le catalyseur recommence la transformation (la courbe précédente reste en tirets). La température peut changer en cours de route.</p>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;
    C_.fig.innerHTML = `<div class="cch-ch"><div class="cch-ch-boite"><canvas data-a="boite" role="img" aria-label="Boîte : les entités A et B s'agitent et se heurtent ; les chocs s'allument"></canvas></div>
      <div class="cch-ch-gr"><canvas data-a="gr" role="img" aria-label="Courbe x(t) : nombre d'entités P formées en fonction du temps"></canvas></div></div>`;
    const cvB = $('boite'), cvG = $('gr');

    /* ---------- état ---------- */
    const st = { nA: REF.nA, nB: REF.nB, T: REF.T, cat: false, enMarche: true, Lx: L0, Ly: H0, dilue: false };
    let ents = [], eclairs = [], t = 0, courbe = [], ruptures = [], ancienne = null, fini = false, idSuiv = 1;
    let chocsFen = [];                     // dates des chocs entre réactifs (fenêtre de 2 s)
    let palier = { T: st.T, chocs: 0, eff: 0 };      // chocs A–B depuis le dernier changement de température
    const paliers = {};                    // T → { chocs, eff } (sans catalyseur, chocs A–B)
    const finies = [];                     // transformations terminées : { nA, nB, cat, xf }
    let trempe = null;                     // { t, effApres: [dates] }

    function entite(type, x, y, vx, vy) {
      const e = { id: idSuiv++, type, x, y, vx, vy, r: TYPES[type].r, m: TYPES[type].m, ne: t };
      return e;
    }
    function vitesseAuHasard(m) {
      const s = Math.sqrt(kT(st.T) / m), v = rayleigh(s), a = Math.random() * 2 * Math.PI;
      return [v * Math.cos(a), v * Math.sin(a)];
    }
    // place n entités sans chevauchement
    function placer(type, n) {
      for (let k = 0; k < n; k++) {
        const r = TYPES[type].r;
        let x, y, essais = 0;
        do {
          x = r + Math.random() * (st.Lx - 2 * r); y = r + Math.random() * (st.Ly - 2 * r); essais++;
        } while (essais < 200 && ents.some(e => Math.hypot(e.x - x, e.y - y) < e.r + r + .3));
        const [vx, vy] = vitesseAuHasard(TYPES[type].m);
        ents.push(entite(type, x, y, vx, vy));
      }
    }
    function nouvelle(garder) {
      if (garder && courbe.length > 1) ancienne = { pts: courbe.slice(), ruptures: ruptures.slice(), nA0: st.nA0, nB0: st.nB0, cat: st.cat0, xmax: Math.min(st.nA0, st.nB0) };
      st.Lx = L0; st.Ly = H0; st.dilue = false;
      ents = []; eclairs = []; t = 0; courbe = [[0, 0]]; ruptures = []; fini = false; chocsFen = []; trempe = null;
      st.nA0 = st.nA; st.nB0 = st.nB; st.cat0 = st.cat;
      placer('A', st.nA); placer('B', st.nB);
      if (st.cat) placer('K', NK);
      nouveauPalier();
      $('legK').hidden = !st.cat;
      C_.message('');
    }
    function nouveauPalier() { palier = { T: st.T, chocs: 0, eff: 0 }; }

    /* ---------- réglages ---------- */
    const R_ = CCH.lierReglages(zone, {
      nA: { aff: v => String(v) }, nB: { aff: v => String(v) },
      T: { aff: v => `${v}${NB}K (${fmt(v - 273)}${NB}°C)` },
    }, v => {
      const recommencer = v.nA !== st.nA || v.nB !== st.nB;
      if (v.T !== st.T) changerT(v.T);
      st.nA = v.nA; st.nB = v.nB;
      if (recommencer) nouvelle(true);
      majVrel(); verifier();
    });
    function changerT(T) {
      const f = Math.sqrt(T / st.T);
      ents.forEach(e => { e.vx *= f; e.vy *= f; });
      st.T = T; nouveauPalier();
      if (t > 0) ruptures.push(t);          // la vitesse change d'un coup : nouvelle phase pour le tracé lissé
    }
    $('cat').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        const c = b.dataset.k === '1';
        if (c === st.cat) return;
        st.cat = c;
        $('cat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        nouvelle(true); majVrel(); verifier();
      };
    });
    function majVrel() {
      const r = vitesseRel(st.nA, st.nB, st.T);
      $('vrel').innerHTML = `Vitesse au départ (sans catalyseur), par rapport à la référence (20${NB}A, 40${NB}B, 300${NB}K)${NB}: <b>×${NB}${fmt(r < 10 ? +r.toFixed(2) : Math.round(r))}</b>`;
    }
    $('lire').onclick = () => { st.enMarche = !st.enMarche; $('lire').textContent = st.enMarche ? 'Pause' : 'Lecture'; };
    $('zero').onclick = () => { nouvelle(true); verifier(); };
    $('trempe').onclick = () => {
      if (fini) { C_.message('La transformation est terminée : la trempe se fait pendant la transformation. Recommence.', 'refus'); return; }
      if (st.dilue) { C_.message('Trempe déjà faite.'); return; }
      const xf = Math.min(st.nA0, st.nB0), x = nP();
      // dilution : la boîte double d'aire ; refroidissement brutal à 200 K
      const f = Math.SQRT2;
      ents.forEach(e => { e.x *= f; e.y *= f; });
      st.Lx = L0 * f; st.Ly = H0 * f; st.dilue = true;
      R_.mettre('T', 200); changerT(200);
      trempe = { t, x0: x, milieu: x >= .15 * xf && x <= .85 * xf, eff: [] };
      C_.message('Trempe : mélange refroidi à 200 K et dilué (boîte deux fois plus grande).');
      majVrel(); verifier();
    };

    /* ---------- un pas de calcul ---------- */
    const nP = () => ents.reduce((s, e) => s + (e.type === 'P' ? 1 : 0), 0);
    const paire = (a, b, x, y) => (a.type === x && b.type === y) || (a.type === y && b.type === x);
    function pas(dt) {
      const Lx = st.Lx, Ly = st.Ly;
      ents.forEach(e => { e.x += e.vx * dt; e.y += e.vy * dt; });
      // parois : réflexion
      ents.forEach(e => {
        if (e.x < e.r) { e.x = e.r; e.vx = Math.abs(e.vx); } else if (e.x > Lx - e.r) { e.x = Lx - e.r; e.vx = -Math.abs(e.vx); }
        if (e.y < e.r) { e.y = e.r; e.vy = Math.abs(e.vy); } else if (e.y > Ly - e.r) { e.y = Ly - e.r; e.vy = -Math.abs(e.vy); }
      });
      // thermostat : en 2D, énergie cinétique moyenne = kT ; remise à l'échelle douce (constante de temps 0,5 s)
      if (ents.length) {
        const ec = ents.reduce((s, e) => s + .5 * e.m * (e.vx * e.vx + e.vy * e.vy), 0) / ents.length;
        const lam = Math.sqrt(Math.max(.5, Math.min(2, 1 + dt / .5 * (kT(st.T) / Math.max(ec, 1) - 1))));
        ents.forEach(e => { e.vx *= lam; e.vy *= lam; });
      }
      /* chocs avec le solvant (non dessiné) : de temps en temps, une entité reçoit une vitesse tirée au hasard
         selon la distribution de Maxwell à la température T. Sans cela, les entités les plus rapides, qui
         réagissent les premières, ne seraient pas remplacées : la transformation calerait au lieu de ralentir
         peu à peu (courbe x(t) d'allure exponentielle). */
      ents.forEach(e => {
        if (Math.random() < NU_SOLV * dt) { const [vx, vy] = vitesseAuHasard(e.m); e.vx = vx; e.vy = vy; }
      });
      // AK se défait parfois (adsorption réversible) : A + K
      if (st.cat0) {
        ents.slice().forEach(e => {
          if (e.type !== 'AK' || Math.random() > dt / VIE_AK) return;
          const a = Math.random() * 2 * Math.PI, d = 2.4;
          const [v1x, v1y] = vitesseAuHasard(1), [v2x, v2y] = vitesseAuHasard(1);
          ents.splice(ents.indexOf(e), 1);
          ents.push(entite('A', e.x + d * Math.cos(a), e.y + d * Math.sin(a), v1x, v1y), entite('K', e.x - d * Math.cos(a), e.y - d * Math.sin(a), v2x, v2y));
        });
      }
      // chocs
      const retirer = new Set(), ajouter = [];
      for (let i = 0; i < ents.length; i++) {
        const a = ents[i];
        if (retirer.has(a)) continue;
        for (let j = i + 1; j < ents.length; j++) {
          const b = ents[j];
          if (retirer.has(b)) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), s = a.r + b.r;
          if (d >= s || d === 0) continue;
          const nx = dx / d, ny = dy / d, vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn >= 0) { const c = (s - d) / 2; a.x -= nx * c; a.y -= ny * c; b.x += nx * c; b.y += ny * c; continue; }
          const mu = a.m * b.m / (a.m + b.m), En = .5 * mu * vn * vn;
          // couple de réactifs ? seuil
          let seuil = null, produit = null;
          if (paire(a, b, 'A', 'B')) { seuil = E0; produit = 'P'; }
          else if (st.cat0 && paire(a, b, 'A', 'K')) { seuil = E0CAT; produit = 'AK'; }
          else if (st.cat0 && paire(a, b, 'AK', 'B')) { seuil = E0CAT; produit = 'P+K'; }
          const xc = a.x + nx * a.r, yc = a.y + ny * a.r;
          if (seuil != null) {
            const eff = En >= seuil;
            chocsFen.push(t);
            if (paire(a, b, 'A', 'B')) {
              palier.chocs++; if (eff) palier.eff++;
              if (!st.cat0) { const p = paliers[palier.T] || (paliers[palier.T] = { chocs: 0, eff: 0 }); p.chocs++; if (eff) p.eff++; }
            }
            eclairs.push({ x: xc, y: yc, t, eff });
            if (eff) {
              retirer.add(a); retirer.add(b);
              const M = a.m + b.m, vx = (a.m * a.vx + b.m * b.vx) / M, vy = (a.m * a.vy + b.m * b.vy) / M;
              const xm = (a.m * a.x + b.m * b.x) / M, ym = (a.m * a.y + b.m * b.y) / M;
              if (produit === 'P+K') {
                // AK + B → P + K : le catalyseur est régénéré
                const [kx, ky] = vitesseAuHasard(1);
                ajouter.push(entite('P', xm + nx * 1.5, ym + ny * 1.5, vx, vy), entite('K', xm - nx * 3.2, ym - ny * 3.2, kx, ky));
              } else {
                const e = entite(produit, xm, ym, vx, vy);
                if (produit === 'P') e.ang = Math.atan2(ny, nx);
                ajouter.push(e);
              }
              if (trempe) trempe.eff.push(t);
              break;
            }
          }
          // choc élastique
          const J = 2 * mu * vn;
          a.vx += J / a.m * nx; a.vy += J / a.m * ny; b.vx -= J / b.m * nx; b.vy -= J / b.m * ny;
          const c = (s - d) / 2; a.x -= nx * c; a.y -= ny * c; b.x += nx * c; b.y += ny * c;
        }
      }
      if (retirer.size) ents = ents.filter(e => !retirer.has(e)).concat(ajouter);
      t += dt;
    }

    /* ---------- dessin ---------- */
    function taille(cv) {
      // projection (assets/projection.js) : repère réduit de kp, textes et traits agrandis de kp
      const kp = window.PROJ ? PROJ.k() : 1;
      const r = cv.parentNode.getBoundingClientRect(), dpr = (window.devicePixelRatio || 1) * kp;
      const w = Math.max(10, Math.round(r.width / kp)), h = Math.max(10, Math.round(r.height / kp));
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w * kp + 'px'; cv.style.height = h * kp + 'px'; }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    }
    const POL = '600 11px ' + CCH.POLICE;
    function dessinBoite() {
      const { ctx, w, h } = taille(cvB);
      ctx.clearRect(0, 0, w, h);
      // échelle : la boîte de départ remplit le cadre ; diluée, elle a la même taille à l'écran (entités plus petites)
      const k = Math.min((w - 8) / st.Lx, (h - 8) / st.Ly), ox = (w - st.Lx * k) / 2, oy = (h - st.Ly * k) / 2;
      ctx.fillStyle = COUL.fond; ctx.strokeStyle = ENCRE2; ctx.lineWidth = 1.5;
      ctx.fillRect(ox, oy, st.Lx * k, st.Ly * k); ctx.strokeRect(ox, oy, st.Lx * k, st.Ly * k);
      const X = x => ox + x * k, Y = y => oy + y * k;
      const disque = (x, y, r, coul, lettre) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = coul; ctx.fill();
        // lettre si le rayon réel à l'écran (agrandi en projection) le permet
        if (lettre && r * (window.PROJ ? PROJ.k() : 1) >= 7) { ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(r * 1.1)}px ${CCH.POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lettre, x, y + .5); }
      };
      ents.forEach(e => {
        const x = X(e.x), y = Y(e.y);
        if (e.type === 'A') disque(x, y, 2.2 * k, COUL.R, 'A');
        else if (e.type === 'B') disque(x, y, 2.2 * k, COUL.B, 'B');
        else if (e.type === 'K') disque(x, y, 2.2 * k, COUL.mesure, 'K');
        else {
          // P = A collé à B ; AK = A collé à K
          const a = e.ang == null ? (e.ang = Math.random() * 2 * Math.PI) : e.ang, d = 1.5 * k;
          disque(x - d * Math.cos(a), y - d * Math.sin(a), 1.9 * k, COUL.R);
          disque(x + d * Math.cos(a), y + d * Math.sin(a), 1.9 * k, e.type === 'P' ? COUL.B : COUL.mesure);
        }
      });
      // chocs qui s'allument (0,45 s)
      const vie = .45;
      eclairs = eclairs.filter(c => t - c.t < vie);
      eclairs.forEach(c => {
        const u = (t - c.t) / vie, x = X(c.x), y = Y(c.y);
        ctx.globalAlpha = 1 - u;
        if (c.eff) {
          ctx.strokeStyle = COUL.repere; ctx.lineWidth = 2.5;
          const R = (4 + 14 * u) * Math.max(.6, k / 5);
          for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + .4 * R * Math.cos(an), y + .4 * R * Math.sin(an)); ctx.lineTo(x + R * Math.cos(an), y + R * Math.sin(an)); ctx.stroke(); }
        } else {
          ctx.strokeStyle = ENCRE2; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(x, y, (2 + 5 * u) * Math.max(.6, k / 5), 0, 2 * Math.PI); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });
    }
    function dessinGraphe() {
      const { ctx, w, h } = taille(cvG);
      ctx.clearRect(0, 0, w, h);
      const xmax = Math.min(st.nA0, st.nB0), ymax = Math.ceil(Math.max(xmax, ancienne ? ancienne.xmax : 0) * 1.15 / 10) * 10;
      let tmax = 30;
      const tFin = Math.max(t, ancienne ? ancienne.pts[ancienne.pts.length - 1][0] : 0);
      while (tFin > tmax) tmax *= 2;
      const mg = 34, md = 10, mh = 18, mb = 26;
      const X = v => mg + v / tmax * (w - mg - md), Y = v => h - mb - v / ymax * (h - mb - mh);
      ctx.font = POL; ctx.lineWidth = 1;
      // quadrillage et graduations
      ctx.strokeStyle = COUL.grille; ctx.fillStyle = ENCRE2; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const pt = tmax / 6;
      for (let v = 0; v <= tmax + 1e-9; v += pt) { ctx.beginPath(); ctx.moveTo(X(v), Y(0)); ctx.lineTo(X(v), Y(ymax)); ctx.stroke(); ctx.fillText(fmt(v), X(v), Y(0) + 4); }
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (let v = 0; v <= ymax; v += 10) { ctx.beginPath(); ctx.moveTo(X(0), Y(v)); ctx.lineTo(X(tmax), Y(v)); ctx.stroke(); ctx.fillText(String(v), X(0) - 4, Y(v)); }
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(X(0), Y(ymax)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(tmax), Y(0)); ctx.stroke();
      ctx.fillStyle = ENCRE; ctx.font = '700 12px ' + CCH.POLICE; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('x (entités P)', X(0) + 6, Y(ymax) - 4);
      ctx.textAlign = 'right'; ctx.fillText('t (s)', X(tmax), Y(0) - 6);
      // x_max en tirets
      ctx.setLineDash([5, 4]); ctx.strokeStyle = ENCRE2; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(X(0), Y(xmax)); ctx.lineTo(X(tmax), Y(xmax)); ctx.stroke();
      ctx.fillStyle = ENCRE2; ctx.font = POL; ctx.textAlign = 'right'; ctx.fillText('x max = ' + xmax, X(tmax) - 2, Y(xmax) - 4);
      // courbes : précédente en tirets, puis l'actuelle
      const trace = (pts, coul, tirets, rup, nA0, nB0) => {
        const f = ajustee(pts, rup, nA0, nB0), tb = pts[pts.length - 1][0];
        // marches réelles en trait fin (courbe en cours seulement)
        if (!tirets || !f) {
          ctx.setLineDash(tirets ? [6, 4] : []); ctx.strokeStyle = coul; ctx.lineWidth = f ? 1 : (tirets ? 1.6 : 2.4); ctx.globalAlpha = f ? .35 : (tirets ? .6 : 1);
          ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)))); ctx.stroke();
        }
        // courbe du modèle ajustée
        if (f) {
          ctx.setLineDash(tirets ? [6, 4] : []); ctx.strokeStyle = coul; ctx.lineWidth = tirets ? 1.6 : 2.4; ctx.globalAlpha = tirets ? .6 : 1;
          ctx.beginPath();
          for (let i = 0; i <= 240; i++) { const u = tb * i / 240; i ? ctx.lineTo(X(u), Y(f(u))) : ctx.moveTo(X(u), Y(f(u))); }
          ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.setLineDash([]);
      };
      if (ancienne) trace(ancienne.pts, ancienne.cat ? COUL.cat : COUL.x, true, ancienne.ruptures, ancienne.nA0, ancienne.nB0);
      trace(courbe.concat([[t, nP()]]), st.cat0 ? COUL.cat : COUL.x, false, ruptures, st.nA0, st.nB0);
    }
    /* Le nombre d'entités P monte par sauts d'une unité (marches d'escalier), à des dates en partie dues au
       hasard : avec si peu d'entités, la courbe brute est faite de marches et de segments. On trace donc, par-dessus
       les marches (trait fin), la courbe du modèle ajustée aux mesures : vitesse ∝ (entités A restantes) ×
       (entités B restantes), soit, en notant a et b les entités A et B restantes au début d'une phase et y les
       entités P formées depuis :  y(τ) = a b (e^((b − a)kτ) − 1) / (b e^((b − a)kτ) − a)  (y = a² kτ / (1 + a kτ) si a = b).
       Une phase dure tant que la température ne change pas (rup : dates des changements, trempe comprise) ;
       dans chaque phase, k est choisi pour que la courbe passe au plus près du milieu de chaque saut
       (moindres carrés). La courbe monte vite au début, puis de moins en moins vite (allure exponentielle). */
    function modele(a, b, k, tau) {
      if (tau <= 0 || a <= 0 || b <= 0) return 0;
      if (Math.abs(a - b) < 1e-9) return a * a * k * tau / (1 + a * k * tau);
      const e = Math.exp(Math.max(-60, Math.min(60, (b - a) * k * tau)));
      return a * b * (e - 1) / (b * e - a);
    }
    // milieux des sauts (et point de départ, point actuel)
    function milieux(pts) {
      const q = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        if (pts[i][1] !== pts[i - 1][1]) q.push([(pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2]);
      }
      const der = pts[pts.length - 1];
      if (der[0] > q[q.length - 1][0] + 1e-6) q.push(der);
      return q;
    }
    // k qui rend la courbe la plus proche des points d'une phase (recherche sur ln k : grille puis section dorée)
    function ajuster(a, b, t0, y0, pts) {
      const cout = lk => { const k = Math.exp(lk); return pts.reduce((s, [u, n]) => s + Math.pow(y0 + modele(a, b, k, u - t0) - n, 2), 0); };
      let best = -20, cb = Infinity;
      for (let lk = -20; lk <= 3; lk += .25) { const c = cout(lk); if (c < cb) { cb = c; best = lk; } }
      let g = best - .25, d = best + .25;
      const r = (Math.sqrt(5) - 1) / 2;
      for (let i = 0; i < 30; i++) { const m1 = d - r * (d - g), m2 = g + r * (d - g); if (cout(m1) < cout(m2)) d = m2; else g = m1; }
      return Math.exp((g + d) / 2);
    }
    // fonction x(t) du modèle ajusté (null s'il n'y a pas encore assez de sauts)
    function ajustee(pts, rup, nA0, nB0) {
      const q = milieux(pts), tFin = pts[pts.length - 1][0];
      if (q.length < 3) return null;
      const bornes = (rup || []).filter(u => u > 0 && u < tFin).concat([Infinity]);
      const phases = [];
      let t0 = 0, y0 = 0;
      for (const u of bornes) {
        const dans = q.filter(p => p[0] > t0 && p[0] <= Math.min(u, tFin));
        const a = nA0 - y0, b = nB0 - y0;
        // phase trop courte pour ajuster : on garde le k de la phase précédente
        const k = dans.length >= 2 ? ajuster(a, b, t0, y0, dans) : (phases.length ? phases[phases.length - 1].k : ajuster(a, b, t0, y0, dans.length ? dans : [[tFin, pts[pts.length - 1][1]]]));
        phases.push({ t0, y0, a, b, k, t1: u });
        if (u === Infinity) break;
        y0 = y0 + modele(a, b, k, u - t0); t0 = u;
      }
      return u => { const ph = phases.find(p => u <= p.t1) || phases[phases.length - 1]; return ph.y0 + modele(ph.a, ph.b, ph.k, u - ph.t0); };
    }
    function bande() {
      while (chocsFen.length && t - chocsFen[0] > 2) chocsFen.shift();
      const freq = t > .5 ? chocsFen.length / Math.min(2, t) : 0;
      const prop = palier.chocs ? 100 * palier.eff / palier.chocs : 0;
      const nK = ents.filter(e => e.type === 'K').length, nAK = ents.filter(e => e.type === 'AK').length;
      $('valeurs').innerHTML = `<span>T${NB}=${NB}<b>${st.T}${NB}K</b></span><span>Chocs entre réactifs${NB}: <b>${Math.round(freq)}</b> par seconde</span>
        <span>Chocs A–B efficaces${NB}: <b>${fmt(+prop.toFixed(1))}${NB}%</b>${palier.chocs < 40 ? ' (trop peu de chocs : attends)' : ''}</span>
        <span>x${NB}=${NB}<b>${nP()}</b> / ${Math.min(st.nA0, st.nB0)}</span><span>t${NB}=${NB}<b>${fmt(Math.floor(t))}${NB}s</b></span>
        ${st.cat0 ? `<span>Catalyseur${NB}: <b>${nK}</b> K libres${nAK ? `, ${nAK} liés (AK)` : ''}</span>` : ''}`;
    }

    /* ---------- boucle ---------- */
    let tPrec = null, tBande = 0, tCourbe = 0;
    function boucle(ts) {
      const dtr = tPrec == null ? 0 : Math.min(.05, (ts - tPrec) / 1000);
      tPrec = ts;
      if (st.enMarche && !fini && dtr > 0) {
        const n = Math.ceil(dtr / .006);
        for (let i = 0; i < n; i++) pas(dtr / n);
        if (t - tCourbe > .25 || t < tCourbe) { courbe.push([t, nP()]); tCourbe = t; }   // t < tCourbe : la transformation a recommencé
        const xf = Math.min(st.nA0, st.nB0);
        if (nP() >= xf && !ents.some(e => e.type === 'AK')) {
          fini = true; courbe.push([t, nP()]);
          finies.push({ nA: st.nA0, nB: st.nB0, cat: st.cat0, xf: nP(), t });
          const nK = ents.filter(e => e.type === 'K').length;
          C_.message(`Transformation terminée en ${fmt(Math.round(t))}${NB}s${NB}: x${NB}=${NB}x<sub>max</sub>${NB}=${NB}${xf}.${st.cat0 ? ` Les ${nK} entités de catalyseur sont toutes là${NB}: il est régénéré.` : ''}`, 'ok');
          bande(); verifier();
        }
        if (ts - tBande > 200) { bande(); tBande = ts; verifier(); }
      }
      dessinBoite(); dessinGraphe();
      requestAnimationFrame(boucle);
    }

    /* ---------- défis ---------- */
    const D = CCH.defis($('zoneDefis'), [
      { t: `<b>Double la vitesse en changeant une concentration.</b> Sans catalyseur et à 300${NB}K, change le nombre d'entités A <i>ou</i> B pour que la vitesse au départ soit multipliée par 2 (affichée dans les réglages).`,
        ok: e => !e.cat && e.T === 300 && (e.nA === REF.nA) !== (e.nB === REF.nB) && Math.abs(vitesseRel(e.nA, e.nB, e.T) - 2) < .05 },
      { t: `<b>Double la vitesse en changeant la température.</b> Avec 20 A et 40 B, sans catalyseur, choisis la température pour que la vitesse au départ soit environ multipliée par 2.`,
        ok: e => !e.cat && e.nA === REF.nA && e.nB === REF.nB && Math.abs(vitesseRel(e.nA, e.nB, e.T) - 2) < .16 },
      { t: '<b>Le catalyseur et l\'état final.</b> Mène la même transformation (mêmes nombres de A et de B) jusqu\'au bout sans catalyseur, puis avec : compare les avancements finals.',
        ok: () => finies.some(a => !a.cat && finies.some(b => b.cat && b.nA === a.nA && b.nB === a.nB)) },
      { t: '<b>La trempe.</b> Pendant la transformation (x entre 15 % et 85 % de x<sub>max</sub>), fais une trempe : vérifie que x n\'augmente presque plus (au plus un choc efficace en 5 s).',
        ok: () => trempe && trempe.milieu && t - trempe.t >= 5 && fenetreCalme() },
      { t: `<b>Proportion de chocs efficaces.</b> Sans catalyseur, laisse tourner à deux températures distantes d'au moins 100${NB}K (au moins 150 chocs A–B à chacune) : compare les proportions de chocs efficaces.`,
        ok: () => deuxTemperatures() != null },
    ], {
      bilan: 'Tous les défis sont réussis. Relis le bilan : chocs efficaces, facteurs cinétiques, catalyseur, trempe.',
      surReussite: ns => {
        if (ns.indexOf(2) >= 0) { const a = finies.find(x => !x.cat), b = finies.find(x => x.cat && x.nA === a.nA && x.nB === a.nB) || finies.find(x => x.cat); C_.message(`Même avancement final (${b.xf}) avec et sans catalyseur${NB}: le catalyseur ne change pas l'état final, seulement la durée.`, 'ok'); }
        if (ns.indexOf(4) >= 0) { const [t1, t2] = deuxTemperatures(); const p = T => fmt(+(100 * paliers[T].eff / paliers[T].chocs).toFixed(1)); C_.message(`À ${t1}${NB}K${NB}: ${p(t1)}${NB}% de chocs efficaces${NB}; à ${t2}${NB}K${NB}: ${p(t2)}${NB}%. Plus chaud, les entités ont plus d'énergie${NB}: la proportion de chocs efficaces augmente.`, 'ok'); }
        if (ns.indexOf(3) >= 0) C_.message('Refroidi et dilué, le mélange n\'évolue presque plus : on peut doser tranquillement.', 'ok');
      },
    });
    function fenetreCalme() {
      // une fenêtre de 5 s depuis la trempe avec au plus un choc efficace
      for (let d = trempe.t; d + 5 <= t; d += .5) if (trempe.eff.filter(x => x >= d && x < d + 5).length <= 1) return true;
      return false;
    }
    function deuxTemperatures() {
      const Ts = Object.keys(paliers).map(Number).filter(T => paliers[T].chocs >= 150).sort((a, b) => a - b);
      for (let i = 0; i < Ts.length; i++) for (let j = Ts.length - 1; j > i; j--) if (Ts[j] - Ts[i] >= 100) return [Ts[i], Ts[j]];
      return null;
    }
    function verifier() { D.verifier({ nA: st.nA, nB: st.nB, T: st.T, cat: st.cat }); }

    R_.lire(); nouvelle(false); majVrel(); bande(); verifier();
    requestAnimationFrame(boucle);
    CCH.simChocsEtat = () => ({ st, t, nP: nP(), finies, paliers, trempe, ents: ents.length, courbe });   // pour vérifier l'application
  }

  Object.assign(CCH, { simChocs, vitesseRelChocs: vitesseRel });
})();
