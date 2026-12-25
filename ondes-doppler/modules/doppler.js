/* ============================================================
   Simulateur « Effet Doppler » (module 3), sur un écran.
   OD.simDoppler(zone)

   Onglets :
   - Réglages (+ Valeurs sur téléphone) : vue de dessus, la source se déplace
     à v_E et émet un front d'onde circulaire à chaque période (le temps est
     ralenti et les fronts sont espacés pour être visibles : seul le rapport
     entre les périodes compte). Deux observateurs A et B, placés au doigt.
     La fréquence reçue est calculée à partir des fronts eux-mêmes :
     f_R = f_E × (durée entre deux émissions) / (durée entre deux réceptions),
     ce qui redonne f_R = f_E × v / (v − v_E) devant, v / (v + v_E) derrière,
     et la vitesse radiale sur le côté. Le son (coupé par défaut) joue
     exactement cette fréquence f_R, plus fort quand la source est proche.
     Mode « Passage » : la source passe une fois près de l'observateur écouté,
     à la vitesse réelle, et f_R(t) est tracée.
     Mode « À trouver » : v_E et Δf sont masqués, l'élève calcule v_E.
   - Défis (dans n'importe quel ordre).
   - Démonstration : le schéma du professeur animé pas à pas.
   - Doppler-Fizeau : raies de l'hydrogène d'un astre dont la vitesse radiale
     se règle, curseur de mesure de λ, calcul de v_r.
   - Bilan.
   ============================================================ */
(function () {
  'use strict';
  const OD = window.OD;
  const NB = ' ', M = OD.MOINS;
  const V = 340;                       // célérité du son dans l'air (m/s)
  const C_LUM = 3.00e8;                // célérité de la lumière (m/s)
  const TV = .04;                      // durée entre deux fronts dessinés (s, temps simulé) : une « période » visible
  const LX = 400;                      // largeur du monde affiché (m)
  const SOURCES = {
    voiture: { nom: 'Voiture', fE: 480, vE: 30 },
    ambulance: { nom: 'Ambulance', fE: 600, vE: 25 },
    tgv: { nom: 'TGV', fE: 350, vE: 80 },
    avion: { nom: 'Avion', fE: 200, vE: 250 },
  };
  const HA = 656.3;                    // raie Hα de l'hydrogène (nm)
  const L0 = 380, L1 = 720;            // domaine des spectres (nm)
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function simDoppler(zone) {
    const fmt = OD.fmt;
    const hz = f => fmt(Math.round(f)).replace(/ /g, NB);          // fréquence arrondi au hertz
    const sg = x => (x >= 0 ? '+' : M) + NB;                         // signe écrit devant une variation

    /* ---------- État ---------- */
    const E = {
      src: 'tgv', fE: 350, vE: 80, mur: false,
      joue: !reduit, facteur: .25, son: false, ecoute: 'A',
      trouver: false, vCache: 0,       // mode « À trouver » : v_E réelle, masquée
      passage: false, courbe: [],      // mode « Passage » : f_R(t) de l'observateur écouté
      // défis
      tPlus: 0, tMoins: 0, memo: {}, dbl: null, qDouble: false, okVoiture: false, okGalaxie: false,
      // Doppler-Fizeau
      vr: 1.2e7, mystere: null, curseur: HA, rep: null,
      // démonstration
      etape: 0,
    };
    const vE = () => (E.trouver ? E.vCache : E.vE);
    const obs = { A: { x: 330, y: 0, nom: 'A' }, B: { x: 25, y: 0, nom: 'B' } };
    let t = 0, tNext = 0, passe = 0, xs = 60, fronts = [];
    let vue = 'doppler';              // ce que montre la figure : doppler, demo, fizeau
    let marque = false, pret = false;  // bilan vu ; figures construites

    const C = OD.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Effet Doppler',
      bande: '<span data-a="bande"></span>',
      bas: '<div class="od-valeurs od-dop-bas" data-a="valBas" aria-live="off"></div>',
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['ctrl', 'reg'], sectionsOrdi: ['tr', 'ctrl', 'reg'] },
        { id: 'val', nom: 'Valeurs', sections: ['tr', 'val'], tel: true },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'demo', nom: 'Démonstration', sections: ['demo'] },
        { id: 'fizeau', nom: 'Doppler-Fizeau', sections: ['fizeau'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'tr', html: '<div data-a="trouverZone"></div>' },
        { id: 'ctrl', html: `<div class="od-anim-ctrl"><button type="button" class="btn-primary od-lire" data-a="lire"></button>
            <button type="button" class="btn-secondary" data-a="pas">Pas à pas</button>
            <button type="button" class="btn-secondary" data-a="re" aria-label="Recommencer">↺</button>
            <button type="button" class="btn-secondary od-son" data-a="son" aria-pressed="false"></button></div>
            <div class="od-seg" role="group" aria-label="Vitesse de l'animation">${[[.1, 'ralenti × 0,1'], [.25, '× 0,25'], [1, 'temps réel']].map(([f, n]) => `<button type="button" data-f="${f}" aria-pressed="false">${n}</button>`).join('')}</div>` },
        { id: 'reg', html: `<div class="od-lab">Source</div>
            <div class="od-seg od-dop-srcs" role="group" aria-label="Source">${Object.keys(SOURCES).map(k => `<button type="button" data-src="${k}" aria-pressed="false">${SOURCES[k].nom}</button>`).join('')}</div>
            <div data-a="regV"></div>
            <label class="od-cocher"><input type="checkbox" data-a="mur"> Dépasser v (mur du son)</label>
            <div class="od-lab">Observateur écouté (fais-le glisser sur la figure)</div>
            <div class="od-seg" role="group" aria-label="Observateur écouté">${['A', 'B'].map(n => `<button type="button" data-ec="${n}" aria-pressed="false">${n}</button>`).join('')}</div>
            <div class="od-seg" role="group" aria-label="Placer l'observateur écouté">${[['devant', 'Devant'], ['derriere', 'Derrière'], ['cote', 'Sur le côté']].map(([id, n]) => `<button type="button" data-pl="${id}">${n}</button>`).join('')}</div>
            <div class="od-seg" role="group" aria-label="Modes"><button type="button" data-a="passage">Passage</button><button type="button" data-a="trouver" aria-pressed="false">À trouver</button></div>` },
        { id: 'val', html: '<div class="od-valeurs" data-a="val"></div>' },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'demo', html: `<div class="od-anim-ctrl"><button type="button" class="btn-secondary" data-a="dPrec">◀ Précédente</button>
            <button type="button" class="btn-primary" data-a="dSuiv">Suivante ▶</button>
            <button type="button" class="btn-secondary" data-a="dRejouer" aria-label="Rejouer l'étape">↺</button></div>
            <div class="od-eqs od-dop-demo" data-a="demoTexte" aria-live="polite"></div>` },
        { id: 'fizeau', html: `<div data-a="fizReg"></div>
            <div class="od-lab">Curseur de mesure (ou fais-le glisser sur les spectres)</div>
            <div class="od-son-l"><span class="od-pm"><button type="button" class="btn-secondary" data-a="cMoins" aria-label="Déplacer le curseur vers le bleu">◀</button><b data-a="cVal"></b><button type="button" class="btn-secondary" data-a="cPlus" aria-label="Déplacer le curseur vers le rouge">▶</button></span></div>
            <div class="od-valeurs" data-a="fizVal" aria-live="polite"></div>
            <div data-a="fizRep"></div>` },
        { id: 'bilan', html: `<div class="od-bilan">
            <div class="cle"><p><b>Effet Doppler.</b> Quand l'émetteur et le récepteur se rapprochent, la fréquence reçue est plus grande que la fréquence émise (son plus aigu) ; quand ils s'éloignent, elle est plus petite (son plus grave).</p></div>
            <div class="cle"><p><b>Émetteur qui s'approche</b> d'un récepteur immobile : f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>) ; qui s'éloigne : f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}+${NB}v<sub>E</sub>). Décalage Doppler : Δf${NB}=${NB}f<sub>R</sub>${NB}−${NB}f<sub>E</sub>.</p></div>
            <div class="cle"><p><b>Longueur d'onde :</b> devant la source, les fronts se resserrent, λ${NB}=${NB}(v${NB}−${NB}v<sub>E</sub>)${NB}/${NB}f<sub>E</sub> ; derrière, ils s'écartent, λ${NB}=${NB}(v${NB}+${NB}v<sub>E</sub>)${NB}/${NB}f<sub>E</sub>.</p></div>
            <div class="cle"><p><b>Sur le côté,</b> seule compte la vitesse radiale (la composante de la vitesse dirigée vers le récepteur) : quand elle est nulle, Δf${NB}=${NB}0.</p></div>
            <div class="cle"><p><b>Doppler-Fizeau :</b> les raies d'un astre qui s'éloigne sont décalées vers le rouge (redshift), celles d'un astre qui s'approche vers le bleu (blueshift) ; λ<sub>R</sub>${NB}=${NB}λ<sub>E</sub>(1${NB}+${NB}v<sub>r</sub>${NB}/${NB}c), donc v<sub>r</sub>${NB}=${NB}c${NB}×${NB}Δλ${NB}/${NB}λ<sub>E</sub>.</p></div></div>` },
      ],
      surOnglet(id) {
        vue = id === 'demo' ? 'demo' : id === 'fizeau' ? 'fizeau' : 'doppler';
        if (id === 'bilan' && !marque) { marque = true; window.SOM.marquer({ fait: true }); }
        if (pret) montrerVue();
      },
    });
    const $ = C.$;
    zone.querySelector('.od-sim').classList.add('od-dop');

    /* ---------- Les trois figures ---------- */
    const cv = document.createElement('canvas');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Une source sonore émet des ondes circulaires ; les observateurs A et B les reçoivent. Quand la source se déplace, les ondes sont plus serrées devant elle et plus espacées derrière.');
    cv.style.touchAction = 'none';                    // glisser les observateurs sans faire défiler la page
    const demoFig = document.createElement('div'), fizFig = document.createElement('div');
    demoFig.className = fizFig.className = 'od-dop-svg';
    C.fig.append(cv, demoFig, fizFig);
    const ctx = cv.getContext('2d');
    pret = true;
    let W = 0, H = 0, dpr = 1, police = 'sans-serif', K = 1;
    let kp = 1;                                         // projection (assets/projection.js) : dessin agrandi de kp
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    let FOND = '#fff', PAPIER = '#eee';
    function taille() {
      const r = C.fig.getBoundingClientRect();
      kp = window.PROJ ? PROJ.k() : 1;
      W = Math.max(50, r.width / kp); H = Math.max(50, r.height / kp); dpr = Math.min(2, window.devicePixelRatio || 1) * kp;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W * kp + 'px'; cv.style.height = H * kp + 'px';
      police = getComputedStyle(document.body).fontFamily || 'sans-serif';
      FOND = css('--sheet') || FOND; PAPIER = css('--paper-2') || PAPIER;
      K = W / LX;
      montrerVue();
    }
    if (window.ResizeObserver) new ResizeObserver(taille).observe(C.fig); else addEventListener('resize', taille);
    // monde (m) → pixels : x de 0 à LX, y = 0 au milieu (route)
    const X = x => x * K, Y = y => H / 2 - y * K;
    const monde = (px, py) => ({ x: px / K, y: (H / 2 - py) / K });

    function montrerVue() {
      zone.querySelector('.od-sim-bas').hidden = vue !== 'doppler';
      cv.hidden = vue !== 'doppler'; demoFig.hidden = vue !== 'demo'; fizFig.hidden = vue !== 'fizeau';
      const bande = {
        doppler: `Vue de dessus : la source se déplace à <b>v<sub>E</sub></b> et émet un front d'onde à chaque période (temps ralenti, fronts espacés pour être visibles). Fais glisser les observateurs <b>A</b> et <b>B</b>.`,
        demo: `Démonstration (comme la correction de l'exercice 13) : E émet le 1<sup>er</sup> bip à t${NB}=${NB}0, le 2<sup>e</sup> à t${NB}=${NB}t<sub>2</sub>${NB}=${NB}T<sub>E</sub> ; R les reçoit à t<sub>1</sub> et t<sub>3</sub>, donc T<sub>R</sub>${NB}=${NB}t<sub>3</sub>${NB}−${NB}t<sub>1</sub>.`,
        fizeau: `Spectre d'absorption d'un astre comparé au spectre de l'hydrogène au laboratoire. Approximation non relativiste : λ<sub>R</sub>${NB}=${NB}λ<sub>E</sub>(1${NB}+${NB}v<sub>r</sub>${NB}/${NB}c), valable si v<sub>r</sub> est petite devant c.`,
      }[vue];
      $('bande').innerHTML = bande;
      if (vue !== 'doppler') sonVolume(0);
      if (vue === 'demo') demoDessiner(true);
      if (vue === 'fizeau') fizDessiner();
      if (vue === 'doppler') dessiner();
    }

    /* ============================================================
       PHYSIQUE : fronts, fréquence reçue
       ============================================================ */
    function recommencer(x) {
      passe++; xs = x == null ? 60 : x; tNext = t;
      E.courbe = [];
    }
    function avancer(dt) {
      const v = vE();
      const t1 = t + dt;
      // fronts émis pendant dt, à la position de la source à cet instant
      while (tNext <= t1) {
        fronts.push({ te: tNext, x: xs + v * (tNext - t), p: passe });
        tNext += TV;
      }
      xs += v * dt; t = t1;
      // fronts trop grands oubliés (le plus grand rayon utile : la diagonale du monde)
      const rmax = 2.2 * Math.hypot(LX, H / K);
      while (fronts.length && V * (t - fronts[0].te) > rmax) fronts.shift();
      // la source sort de la figure : elle repart de la gauche (sauf en mode passage, qui s'arrête)
      if (xs > LX + 40) {
        if (E.passage) { E.passage = false; E.joue = false; E.facteur = E.facteurAvant || .25; sonVolume(0); majBoutons(); }
        else recommencer(-20);
      }
    }
    // fréquence reçue par l'observateur o : les deux derniers fronts (de la même traversée) arrivés en o
    function recue(o) {
      let k = -1, tauK = -Infinity;
      for (let i = 0; i < fronts.length; i++) {
        const f = fronts[i], tau = f.te + Math.hypot(o.x - f.x, o.y) / V;
        if (tau <= t && tau > tauK) { tauK = tau; k = i; }
      }
      if (k < 0) return null;
      const f = fronts[k];
      // voisin émis juste avant (ou juste après, au-delà du mur du son), arrivé lui aussi
      for (const j of [k - 1, k + 1]) {
        const g = fronts[j];
        if (!g || g.p !== f.p) continue;
        const tau = g.te + Math.hypot(o.x - g.x, o.y) / V;
        if (tau > t) continue;
        const dtau = Math.abs(tauK - tau);
        if (dtau < 1e-9) continue;
        const fR = E.fE * TV / dtau;
        // vitesse radiale (comptée positive vers l'observateur) : f_R = f_E × v / (v − v_r)
        const vr = V * (1 - E.fE / fR) * (tauK > tau === (k > j) ? 1 : -1);
        return { fR, vr, r: Math.max(1, Math.hypot(o.x - f.x, o.y)), xe: f.x };
      }
      return null;
    }

    /* ============================================================
       SON (Web Audio) : rien ne se joue sans un geste de l'élève
       ============================================================ */
    let ac = null, osc = null, gain = null, fJouee = 0;
    function sonDemarrer() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        if (!ac) ac = new AC();
        if (ac.state === 'suspended' && ac.resume) ac.resume();
        osc = ac.createOscillator(); gain = ac.createGain();
        osc.type = 'triangle'; gain.gain.value = 0;
        osc.connect(gain); gain.connect(ac.destination); osc.start();
        return true;
      } catch (e) { return false; }
    }
    function sonArreter() {
      if (!osc) return;
      try { const tt = ac.currentTime; gain.gain.cancelScheduledValues(tt); gain.gain.setTargetAtTime(0, tt, .02); osc.stop(tt + .15); } catch (e) { /* déjà arrêté */ }
      osc = null; gain = null;
    }
    // volume plafonné à 0,2 ; la fréquence jouée est exactement f_R
    function sonVolume(vol, f) {
      if (!osc) return;
      const tt = ac.currentTime;
      if (f) { osc.frequency.setValueAtTime(f, tt); fJouee = f; }
      gain.gain.setTargetAtTime(Math.min(.2, vol), tt, .04);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) sonVolume(0); });

    /* ============================================================
       DESSIN DE LA VUE DE DESSUS (canvas)
       ============================================================ */
    const fonte = (tl, g) => `${g || 700} ${tl}px ${police}`;
    function texte(s, x, y, o) {
      o = o || {};
      ctx.font = fonte(o.t || 12, o.g); ctx.fillStyle = o.c || OD.ENCRE; ctx.textAlign = o.a === 'middle' ? 'center' : (o.a || 'left'); ctx.textBaseline = o.b || 'alphabetic';
      ctx.fillText(s, x, y);
    }
    // flèche : pointe dans l'axe du trait
    function fleche(x1, y1, x2, y2, c, ep, double) {
      const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, lt = Math.min(9, L / 2.2), lw = lt * .45;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = ep || 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1 + (double ? ux * (lt - 1) : 0), y1 + (double ? uy * (lt - 1) : 0)); ctx.lineTo(x2 - ux * (lt - 1), y2 - uy * (lt - 1)); ctx.stroke();
      const pointe = (px, py, sx, sy) => {
        ctx.beginPath(); ctx.moveTo(px, py);
        ctx.lineTo(px - sx * lt - sy * lw, py - sy * lt + sx * lw); ctx.lineTo(px - sx * lt + sy * lw, py - sy * lt - sx * lw); ctx.closePath(); ctx.fill();
      };
      pointe(x2, y2, ux, uy);
      if (double) pointe(x1, y1, -ux, -uy);
    }
    function dessiner() {
      if (vue !== 'doppler' || !W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H);
      const tel = W < 520, tl = tel ? 11 : 13;
      // route
      ctx.fillStyle = PAPIER; ctx.fillRect(0, Y(7), W, 14 * K);
      ctx.strokeStyle = OD.ENCRE3; ctx.lineWidth = 1; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke(); ctx.setLineDash([]);
      // fronts d'onde : de plus en plus pâles en s'éloignant
      const rmax = Math.hypot(W, H) / K;
      ctx.strokeStyle = OD.COUL.onde; ctx.lineWidth = 1.6;
      for (const f of fronts) {
        const r = V * (t - f.te);
        if (r <= 0 || r > rmax * 1.2) continue;
        ctx.globalAlpha = Math.max(.12, .85 - .7 * r / rmax);
        ctx.beginPath(); ctx.arc(X(f.x), Y(0), r * K, 0, 2 * Math.PI); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // λ devant et derrière, entre les deux derniers fronts, sur l'axe (subsonique)
      const v = vE();
      const ders = fronts.filter(f => f.p === passe && t - f.te > TV * .5).slice(-2);
      if (ders.length === 2 && v < V - 1 && !E.trouver) {
        const [a, b] = ders, ra = V * (t - a.te), rb = V * (t - b.te), yl = Y(0) - (tel ? 22 : 28);
        const xd1 = X(b.x + rb), xd2 = X(a.x + ra), xr1 = X(a.x - ra), xr2 = X(b.x - rb);
        if (xd2 - xd1 > 5) { fleche(xd1, yl, xd2, yl, OD.COUL.dist, 1.6, true); texte('λ devant', xd1, yl - 6, { t: tl - 1, a: 'left', c: OD.COUL.dist }); }
        if (xr2 - xr1 > 5) { fleche(xr1, yl, xr2, yl, OD.COUL.dist, 1.6, true); texte('λ derrière', xr2, yl - 6, { t: tl - 1, a: 'right', c: OD.COUL.dist }); }
      }
      // source : un véhicule vu de dessus et sa vitesse
      const sx = X(xs), sy = Y(0), lv = tel ? 26 : 34, hv = tel ? 13 : 16;
      ctx.fillStyle = OD.COUL.E;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(sx - lv / 2, sy - hv / 2, lv, hv, 5); else ctx.rect(sx - lv / 2, sy - hv / 2, lv, hv); ctx.fill();
      ctx.fillStyle = FOND; ctx.fillRect(sx + lv * .12, sy - hv / 2 + 3, lv * .2, hv - 6);
      texte('E', sx, sy - hv / 2 - 5, { t: tl, a: 'middle', c: OD.COUL.E, g: 800 });
      if (v > 0) {
        const lf = Math.min(90, 18 + v * .25);
        fleche(sx + lv / 2 + 3, sy, sx + lv / 2 + 3 + lf, sy, OD.COUL.E, 2.4);
        texte(E.trouver ? 'v' : `v${NB}=${NB}${fmt(v)}${NB}m/s`, sx + lv / 2 + 3 + lf / 2, sy + (tel ? 18 : 22), { t: tl - 1, a: 'middle', c: OD.COUL.E });
      }
      // observateurs : le cercle épais est celui qu'on écoute
      for (const n of ['A', 'B']) {
        const o = obs[n], ox = X(o.x), oy = Y(o.y), ec = E.ecoute === n, r = tel ? 9 : 11;
        ctx.fillStyle = OD.COUL.R; ctx.beginPath(); ctx.arc(ox, oy, r, 0, 2 * Math.PI); ctx.fill();
        if (ec) { ctx.strokeStyle = OD.COUL.R; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ox, oy, r + 5, 0, 2 * Math.PI); ctx.stroke(); }
        texte(n, ox, oy + 1, { t: tl, a: 'middle', b: 'middle', c: FOND, g: 800 });
        const m = recue(o);
        const lab = m ? `${hz(m.fR)}${NB}Hz` : '…';
        const haut = oy - r - 10 > 14;
        texte(lab, ox, haut ? oy - r - 8 : oy + r + 16, { t: tl, a: 'middle', c: OD.COUL.R, g: 800 });
      }
      // mode passage : f_R(t) de l'observateur écouté
      if (E.courbe.length > 1) courbe();
    }
    function courbe() {
      const tel = W < 520, h = tel ? 70 : 86, y0 = H - h - 4, x0 = 34, x1 = W - 10;
      ctx.fillStyle = FOND; ctx.globalAlpha = .92; ctx.fillRect(0, y0 - 14, W, h + 18); ctx.globalAlpha = 1;
      const c = E.courbe, tMin = c[0][0], tMax = Math.max(tMin + 1, c[c.length - 1][0]);
      const fs = c.map(p => p[1]).concat([E.fE]), fMin = Math.min(...fs) * .97, fMax = Math.max(...fs) * 1.03;
      const PX = tt => x0 + (x1 - x0) * (tt - tMin) / (tMax - tMin), PY = f => y0 + h - h * (f - fMin) / (fMax - fMin);
      ctx.strokeStyle = OD.ENCRE3; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x0, PY(E.fE)); ctx.lineTo(x1, PY(E.fE)); ctx.stroke(); ctx.setLineDash([]);
      texte(`f${NB}E`, x1, PY(E.fE) - 4, { t: 11, a: 'end', c: OD.ENCRE2 });
      ctx.strokeStyle = OD.COUL.R; ctx.lineWidth = 2.2; ctx.beginPath();
      c.forEach((p, i) => (i ? ctx.lineTo(PX(p[0]), PY(p[1])) : ctx.moveTo(PX(p[0]), PY(p[1])))); ctx.stroke();
      texte('f_R (Hz)'.replace('_', NB), 4, y0 - 2, { t: 11, c: OD.COUL.R });
      texte(hz(fMax), x0 - 3, y0 + 9, { t: 10, a: 'end', c: OD.ENCRE2 }); texte(hz(fMin), x0 - 3, y0 + h, { t: 10, a: 'end', c: OD.ENCRE2 });
      texte('t', x1, y0 + h + 12, { t: 11, a: 'end', c: OD.ENCRE2 });
    }

    /* ---------- Glisser les observateurs ---------- */
    let prise = null;
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / kp, py = (e.clientY - r.top) / kp;
      let best = null, dmin = 34;
      for (const n of ['A', 'B']) { const d = Math.hypot(X(obs[n].x) - px, Y(obs[n].y) - py); if (d < dmin) { dmin = d; best = n; } }
      if (!best) return;
      prise = best; E.ecoute = best; cv.setPointerCapture(e.pointerId); e.preventDefault(); majBoutons();
    });
    cv.addEventListener('pointermove', e => {
      if (!prise) return;
      const r = cv.getBoundingClientRect(), m = monde((e.clientX - r.left) / kp, (e.clientY - r.top) / kp);
      const ymax = H / 2 / K - 8;
      obs[prise].x = Math.max(5, Math.min(LX - 5, m.x));
      obs[prise].y = Math.max(-ymax, Math.min(ymax, m.y));
      if (Math.abs(obs[prise].y) < 6) obs[prise].y = 0;           // aimanté sur la route
      if (!E.joue) { dessiner(); valeurs(); }
    });
    const lacher = () => { prise = null; };
    cv.addEventListener('pointerup', lacher); cv.addEventListener('pointercancel', lacher);

    /* ============================================================
       VALEURS AFFICHÉES
       ============================================================ */
    let derVal = '', derCible = null;
    function valeurs() {
      const v = vE(), o = obs[E.ecoute], m = recue(o), fE = E.fE;
      let h = `<div><p>Célérité du son : v${NB}=${NB}${V}${NB}m/s ; f<sub>E</sub>${NB}=${NB}${hz(fE)}${NB}Hz</p>`;
      h += E.trouver ? `<p>v<sub>E</sub>${NB}=${NB}<b>?</b></p>` : `<p>v<sub>E</sub>${NB}=${NB}${fmt(v)}${NB}m/s (${fmt(Math.round(v * 3.6))}${NB}km/h)</p>`;
      if (!E.trouver && v < V) {
        h += `<p>λ devant${NB}=${NB}(v${NB}−${NB}v<sub>E</sub>)${NB}/${NB}f<sub>E</sub>${NB}=${NB}<b>${OD.cs((V - v) / fE, 3)}${NB}m</b></p>`
          + `<p>λ derrière${NB}=${NB}(v${NB}+${NB}v<sub>E</sub>)${NB}/${NB}f<sub>E</sub>${NB}=${NB}<b>${OD.cs((V + v) / fE, 3)}${NB}m</b></p>`;
      } else if (!E.trouver) h += `<p>v<sub>E</sub>${NB}≥${NB}v : les fronts s'accumulent en un cône (onde de choc, « mur du son ») ; devant la source, rien n'est encore arrivé.</p>`;
      h += `</div><div><p class="od-dop-obs"><b>Observateur ${E.ecoute}</b> (écouté) : `;
      let formule = '';
      if (!m) h += 'l\'onde ne l\'a pas encore atteint.</p>';
      else {
        const df = m.fR - fE, sens = Math.abs(m.vr) < .5 ? 'vitesse radiale nulle' : m.vr > 0 ? 'la source s\'approche' : 'la source s\'éloigne';
        h += `${sens}</p><p>f<sub>R</sub>${NB}=${NB}<b>${hz(m.fR)}${NB}Hz</b>${E.trouver ? '' : ` ; Δf${NB}=${NB}f<sub>R</sub>${NB}−${NB}f<sub>E</sub>${NB}=${NB}<b>${sg(df)}${hz(Math.abs(df))}${NB}Hz</b>`}</p>`;
        if (!E.trouver && v < V) {
          // formule avec les valeurs : v_E sur l'axe, sinon la vitesse radiale v_r
          let den, nomDen;
          if (Math.abs(m.vr - v) < .6) { den = V - v; nomDen = `v${NB}−${NB}v<sub>E</sub>`; }
          else if (Math.abs(m.vr + v) < .6) { den = V + v; nomDen = `v${NB}+${NB}v<sub>E</sub>`; }
          else { den = V - m.vr; nomDen = `v${NB}−${NB}v<sub>r</sub>`; h += `<p>Vitesse radiale : v<sub>r</sub>${NB}≈${NB}${fmt(m.vr, 1)}${NB}m/s</p>`; }
          const vals = nomDen.indexOf('v<sub>r') >= 0 ? `${V}${NB}${m.vr >= 0 ? '−' : '+'}${NB}${fmt(Math.abs(m.vr), 1)}` : `${V}${NB}${nomDen.indexOf('+') >= 0 ? '+' : '−'}${NB}${fmt(v)}`;
          formule = `<div class="od-dop-formule"><p>f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(${nomDen})</p><p>f<sub>R</sub>${NB}=${NB}${hz(fE)}${NB}×${NB}${V}${NB}/${NB}(${vals})</p><p>f<sub>R</sub>${NB}=${NB}${hz(fE * V / den)}${NB}Hz</p></div>`;
        }
      }
      const autre = E.ecoute === 'A' ? 'B' : 'A', ma = recue(obs[autre]);
      h += `<p class="od-petit">Observateur ${autre} : ${ma ? `f<sub>R</sub>${NB}=${NB}${hz(ma.fR)}${NB}Hz` : 'pas encore atteint'}</p></div>` + formule;
      // sur ordinateur, sous la figure ; sur téléphone, dans l'onglet « Valeurs »
      const cible = C.tel() ? $('val') : $('valBas');
      if (h !== derVal || cible !== derCible) { derVal = h; derCible = cible; ($('val') === cible ? $('valBas') : $('val')).innerHTML = ''; cible.innerHTML = h; }
    }
    // mode « À trouver » : champ de réponse (construit une fois, pas à chaque image)
    function trouverZone() {
      const z = $('trouverZone');
      if (!E.trouver) { z.innerHTML = ''; return; }
      z.innerHTML = `<div class="callout-accent od-sim-msg-in od-dop-trouver"><p><b>À trouver :</b> la vitesse v<sub>E</sub> de la source. Écoute devant (observateur sur la route, la source s'approche), lis f<sub>R</sub>, puis calcule.</p>
        <p>Donnée (source qui se rapproche) : f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>), avec v${NB}=${NB}340${NB}m/s. Isole v<sub>E</sub>.</p>
        <div class="ph-valeur"><span class="ph-lab">v<sub>E</sub>${NB}=</span><span data-a="trCh"></span><span class="ph-unite">m/s</span>${OD.CALC}<button type="button" class="btn-small" data-a="trOk">Vérifier</button></div><div data-a="trMsg" aria-live="polite"></div></div>`;
      const ch = OD.champ({ signe: false, aria: 'Vitesse de la source en m/s' });
      $('trCh').appendChild(ch.el);
      $('trOk').onclick = () => {
        const x = OD.lire(ch.input.value), ok = OD.proche(x, E.vCache, .03);
        $('trMsg').innerHTML = isNaN(x) ? '<p>Écris un nombre.</p>'
          : ok ? `<p class="od-ok"><b>Juste :</b> v<sub>E</sub>${NB}=${NB}${fmt(E.vCache, 1)}${NB}m/s, soit ${fmt(E.vCache * 3.6, 1)}${NB}km/h.</p>`
            : `<p><b>Pas tout à fait.</b> Isole v<sub>E</sub> dans f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>) : multiplie par (v${NB}−${NB}v<sub>E</sub>), développe, regroupe, puis divise par f<sub>R</sub>.</p>`;
        if (ok && Math.abs(E.vCache - 340 * 28 / 508) < .01 && E.fE === 480) { E.okVoiture = true; verifier(); }
      };
    }

    /* ============================================================
       DÉFIS
       ============================================================ */
    const D = OD.defis($('defis'), [
      { t: '<b>Devant, derrière.</b> Active le son et écoute un observateur dont la source s\'approche, puis un dont elle s\'éloigne (une seconde au moins chacun).',
        ok: () => E.tPlus >= 1 && E.tMoins >= 1, preparer: () => { aller('reg'); regler({ src: 'tgv' }); placer('A', 'devant'); placer('B', 'derriere'); if (!E.joue) basculer(); } },
      { t: '<b>Δf nul.</b> Trouve deux façons d\'obtenir un décalage Doppler nul.',
        ok: () => E.nul0 && E.nulCote, preparer: () => { aller('reg'); if (E.vE === 0) regler({ vE: 80 }); } },
      { t: `<b>Doubler v<sub>E</sub>.</b> Avec un observateur devant, note Δf, puis double v<sub>E</sub> : comment Δf change-t-il ?`,
        ok: () => E.qDouble, preparer: () => { aller('reg'); regler({ src: 'voiture', vE: 40 }); placer('A', 'devant'); E.ecoute = 'A'; majBoutons(); } },
      { t: `<b>La voiture.</b> Un klaxon émet à 480${NB}Hz ; devant la voiture, on entend 508${NB}Hz. Trouve sa vitesse (mode « À trouver »), avec la formule donnée f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>).`,
        ok: () => E.okVoiture, preparer: () => { aller('val'); voiture508(); } },
      { t: '<b>Une galaxie.</b> Dans l\'onglet « Doppler-Fizeau », mesure le décalage des raies d\'une galaxie inconnue : s\'éloigne-t-elle ? À quelle vitesse ?',
        ok: () => E.okGalaxie, preparer: () => { C.onglet('fizeau'); mystere(); } },
    ], {
      bilan: 'Tous les défis sont réussis ! Ouvre l\'onglet « Bilan ».',
      apres(i, z) {
        if (i === 1) {
          z.insertAdjacentHTML('beforeend', `<p class="od-petit">${E.nul0 ? '✓' : '○'} Source immobile${NB}; ${E.nulCote ? '✓' : '○'} source en mouvement, observateur sur le côté.</p>`);
        }
        if (i !== 2 || E.qDouble || !E.dbl) return;
        const d = E.dbl;
        z.insertAdjacentHTML('beforeend', `<p>v<sub>E</sub>${NB}=${NB}${d.v1}${NB}m/s : Δf${NB}=${NB}${hz(d.d1)}${NB}Hz ; v<sub>E</sub>${NB}=${NB}${d.v2}${NB}m/s : Δf${NB}=${NB}${hz(d.d2)}${NB}Hz. Δf est :</p>`);
        const q = document.createElement('div');
        q.className = 'od-seg od-q';
        q.innerHTML = [['egal', 'exactement doublé'], ['plus', 'un peu plus que doublé'], ['moins', 'un peu moins que doublé']].map(([id, n]) => `<button type="button" data-r="${id}">${n}</button>`).join('');
        z.appendChild(q);
        const msg = document.createElement('div');
        z.appendChild(msg);
        q.querySelectorAll('button').forEach(b => {
          b.onclick = () => {
            if (b.dataset.r === 'plus') { E.qDouble = true; verifier(); return; }
            msg.innerHTML = `<div class="callout-danger od-sim-msg-in"><b>Ce n'est pas ça.</b> Compare ${hz(d.d2)} et 2${NB}×${NB}${hz(d.d1)}${NB}=${NB}${hz(2 * d.d1)}${NB}Hz.</div>`;
          };
        });
      },
      surReussite(nouveaux) {
        const msgs = ['Devant, la source s\'approche : f<sub>R</sub>${NB}>${NB}f<sub>E</sub>, le son est plus aigu ; derrière, elle s\'éloigne : f<sub>R</sub>${NB}<${NB}f<sub>E</sub>, le son est plus grave.',
          'Δf${NB}=${NB}0 si la source est immobile, ou si l\'observateur est sur le côté : la vitesse radiale y est nulle.',
          'Avec f<sub>R</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>), Δf${NB}=${NB}f<sub>R</sub>${NB}−${NB}f<sub>E</sub>${NB}=${NB}f<sub>E</sub>${NB}×${NB}v<sub>E</sub>${NB}/${NB}(v${NB}−${NB}v<sub>E</sub>) : quand v<sub>E</sub> double, le dénominateur diminue aussi, Δf fait un peu plus que doubler.',
          'f<sub>R</sub>${NB}×${NB}(v${NB}−${NB}v<sub>E</sub>)${NB}=${NB}f<sub>E</sub>${NB}×${NB}v, donc v<sub>E</sub>${NB}=${NB}v${NB}×${NB}(f<sub>R</sub>${NB}−${NB}f<sub>E</sub>)${NB}/${NB}f<sub>R</sub>${NB}=${NB}340${NB}×${NB}28${NB}/${NB}508${NB}≈${NB}18,7${NB}m/s, soit 67,5${NB}km/h.',
          'Raies décalées vers le rouge (λ<sub>R</sub>${NB}>${NB}λ<sub>E</sub>) : la galaxie s\'éloigne ; vers le bleu : elle s\'approche. v<sub>r</sub>${NB}=${NB}c${NB}×${NB}Δλ${NB}/${NB}λ<sub>E</sub>.'];
        C.message('<b>Réussi :</b> ' + msgs[nouveaux[nouveaux.length - 1]].replace(/\$\{NB\}/g, NB), 'ok');
      },
    });
    const verifier = () => D.verifier(E);
    const aller = id => C.onglet(C.tel() ? id : (id === 'val' ? 'reg' : id));

    // suivi continu des défis (appelé à chaque image), sur l'observateur écouté
    function suivreDefis(dtReel) {
      const v = vE(), m = recue(obs[E.ecoute]);
      if (!m) return;
      const df = m.fR - E.fE;
      if (osc && E.joue) { if (df > 1) E.tPlus += dtReel; if (df < -1) E.tMoins += dtReel; }
      if (Math.abs(df) < .5) {
        if (v === 0 && !E.nul0) { E.nul0 = true; rafraichirDefi(1); }
      }
      // sur le côté, Δf change vite de signe au passage : un changement de signe compte aussi
      const cote = v > 0 && Math.abs(obs[E.ecoute].y) > 10, prec = E.dfPrec && E.dfPrec.n === E.ecoute ? E.dfPrec.df : null;
      if (cote && !E.nulCote && (Math.abs(df) < .5 || (prec != null && df * prec < 0 && Math.abs(df - prec) < 40))) { E.nulCote = true; rafraichirDefi(1); }
      E.dfPrec = { n: E.ecoute, df };
      // Δf sur l'axe, source qui s'approche, régime établi : mémorisé pour le défi « doubler v_E »
      if (!E.trouver && v > 0 && v < V && obs[E.ecoute].y === 0 && m.vr > 0 && Math.abs(m.fR - E.fE * V / (V - v)) < .3) {
        const cle = Math.round(v);
        E.memo[E.fE + ':' + cle] = df;
        const moitie = E.memo[E.fE + ':' + cle / 2];
        if (!E.dbl && cle % 2 === 0 && moitie != null) { E.dbl = { v1: cle / 2, d1: moitie, v2: cle, d2: df }; rafraichirDefi(2); }
      }
      verifier();
    }
    // réaffiche le texte du défi i s'il est montré (nouvelle question, coches)
    function rafraichirDefi(i) {
      if (D.choisi() === i) { const p = zone.querySelector(`.od-puce[data-p="${i}"]`); if (p) p.click(); }
    }

    /* ============================================================
       RÉGLAGES
       ============================================================ */
    function regV() {
      const max = E.mur ? 500 : 330;
      $('regV').innerHTML = E.trouver ? `<p class="od-petit">v<sub>E</sub> est masquée (mode « À trouver »).</p>` : OD.reglage({ id: 'vE', nom: 'Vitesse de la source v<sub>E</sub>', min: 0, max, pas: 1, val: Math.min(max, E.vE), aria: 'Vitesse de la source' });
      const r = zone.querySelector('[data-r="vE"]');
      if (!r) return;
      const aff = () => { zone.querySelector('[data-v="vE"]').textContent = `${fmt(E.vE)}${NB}m/s`; };
      aff();
      r.oninput = () => { regler({ vE: +r.value }, true); aff(); };
    }
    function regler(chg, curseur) {
      if (chg.src) Object.assign(E, { src: chg.src, fE: SOURCES[chg.src].fE, vE: SOURCES[chg.src].vE });
      if (chg.vE != null) E.vE = Math.min(E.mur ? 500 : 330, chg.vE);
      if (chg.src && E.trouver) { E.trouver = false; trouverZone(); }
      if (!curseur) regV();
      majBoutons();
      if (!E.joue) { dessiner(); valeurs(); }
    }
    function placer(n, ou) {
      const o = obs[n], d = 110;
      // devant : si la source est trop près du bord droit, elle repart de la gauche
      if (ou === 'devant') { if (xs < 0 || xs + d > LX - 10) recommencer(40); o.x = xs + d; o.y = 0; }
      if (ou === 'derriere') { o.x = Math.max(5, xs - d); o.y = 0; }
      if (ou === 'cote') { o.x = Math.max(10, Math.min(LX - 10, xs)); o.y = Math.min(70, H / 2 / K - 12); }
      if (!E.joue) { dessiner(); valeurs(); }
    }
    function majBoutons() {
      zone.querySelectorAll('[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === E.src)));
      zone.querySelectorAll('[data-ec]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ec === E.ecoute)));
      zone.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.f === E.facteur)));
      $('trouver').setAttribute('aria-pressed', String(E.trouver));
      $('lire').textContent = E.joue ? '⏸ Pause' : '▶ Lecture';
      $('son').textContent = osc ? '🔊 Son activé' : '🔇 Son coupé';
      $('son').setAttribute('aria-pressed', String(!!osc));
      $('passage').disabled = E.passage;
      $('mur').checked = E.mur;
    }
    function basculer() { E.joue = !E.joue; if (!E.joue) sonVolume(0); majBoutons(); }
    zone.querySelectorAll('[data-src]').forEach(b => { b.onclick = () => regler({ src: b.dataset.src }); });
    zone.querySelectorAll('[data-ec]').forEach(b => { b.onclick = () => { E.ecoute = b.dataset.ec; majBoutons(); if (!E.joue) { dessiner(); valeurs(); } }; });
    zone.querySelectorAll('[data-pl]').forEach(b => { b.onclick = () => placer(E.ecoute, b.dataset.pl); });
    zone.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { E.facteur = +b.dataset.f; majBoutons(); }; });
    $('mur').onchange = () => { E.mur = $('mur').checked; if (!E.mur && E.vE > 330) E.vE = 330; regV(); };
    $('lire').onclick = basculer;
    $('pas').onclick = () => { E.joue = false; sonVolume(0); for (let k = 0; k < 4; k++) avancer(TV / 4); majBoutons(); dessiner(); valeurs(); };
    $('re').onclick = () => { fronts = []; recommencer(60); E.passage = false; dessiner(); valeurs(); majBoutons(); };
    $('son').onclick = () => { if (osc) sonArreter(); else if (!sonDemarrer()) C.message('Le son n\'est pas disponible dans ce navigateur.', 'refus'); majBoutons(); };
    $('trouver').onclick = () => {
      E.trouver = !E.trouver;
      if (E.trouver) { E.vCache = [12, 15, 20, 24, 28, 32, 36][Math.floor(Math.random() * 7)]; fronts = []; recommencer(40); placer(E.ecoute, 'devant'); }
      else { fronts = []; recommencer(60); }
      regV(); trouverZone(); majBoutons(); aller('val');
      zone.querySelector('.od-sim-blocs').scrollTop = 0;
    };
    // défi 4 : klaxon à 480 Hz, 508 Hz entendus devant
    function voiture508() {
      E.src = 'voiture'; E.fE = 480; E.trouver = true; E.vCache = 340 * 28 / 508;
      fronts = []; recommencer(40); E.ecoute = 'A'; placer('A', 'devant');
      if (!E.joue) basculer();
      regV(); trouverZone(); majBoutons();
      zone.querySelector('.od-sim-blocs').scrollTop = 0;
    }
    // mode passage : l'observateur écouté au bord de la route, la source passe une fois, en temps réel
    $('passage').onclick = () => {
      if (vE() === 0) { C.message('La source est immobile : donne-lui une vitesse v<sub>E</sub> pour qu\'elle passe.', 'refus'); return; }
      E.passage = true; E.facteurAvant = E.facteur; E.facteur = 1; E.joue = true;
      fronts = []; recommencer(-30);
      const o = obs[E.ecoute]; o.x = LX / 2; o.y = 12;
      E.courbe = [];
      majBoutons();
      if (!osc) C.message('Active le son pour entendre le passage : le son « tombe » quand la source passe devant l\'observateur.');
    };

    /* ============================================================
       BOUCLE D'ANIMATION
       ============================================================ */
    let tPrec = 0;
    function image(ts) {
      const dtReel = tPrec ? Math.min(.05, (ts - tPrec) / 1000) : 0;
      tPrec = ts;
      if (E.joue && vue === 'doppler') {
        avancer(dtReel * E.facteur);
        const m = recue(obs[E.ecoute]);
        if (E.passage && m) E.courbe.push([t, m.fR]);
        if (osc) { if (m && m.fR > 20 && m.fR < 4000) sonVolume(.2 * Math.min(1, 25 / m.r), m.fR); else sonVolume(0); }
        suivreDefis(dtReel);
        dessiner(); valeurs();
      }
      requestAnimationFrame(image);
    }

    /* ============================================================
       DÉMONSTRATION : schéma du professeur, pas à pas
       ============================================================ */
    // mêmes étapes que la correction de l'exercice 13 (question 1) et le cours 3b :
    // instants t = 0 (1er bip émis), t₁ (1er bip reçu), t₂ = T_E (2e bip émis), t₃ (2e bip reçu)
    const sb = i => `<sub>${i}</sub>`, eg = `${NB}=${NB}`, moins = `${NB}−${NB}`, fois = `${NB}×${NB}`;
    const vT = `v${sb('E')}${fois}T${sb('E')}`;
    const ETAPES = [
      { tA: 0, tB: 0, txt: [`À t${eg}0, l'émetteur E émet le 1<sup>er</sup> bip (un maximum de l'onde). Le récepteur R est immobile, à la distance d.`] },
      { tA: 0, tB: 1, txt: [`Le 1<sup>er</sup> bip parcourt d à la célérité v. Il arrive en R à l'instant :`, `t${sb(1)}${eg}d${NB}/${NB}v`] },
      { tA: 0, tB: 2, txt: [`Deux bips successifs sont émis à une période d'intervalle ; le 1<sup>er</sup> est émis à t${eg}0, donc le 2<sup>e</sup> à :`, `t${sb(2)}${eg}T${sb('E')}`,
        `Pendant cette période, E s'est rapproché de R de ${vT}.`] },
      { tA: 2, tB: 3, txt: [`Le 2<sup>e</sup> bip n'a plus que d${moins}${vT} à parcourir. Il arrive en R à l'instant (moment d'émission + durée du trajet) :`,
        `t${sb(3)}${eg}T${sb('E')}${NB}+${NB}(d${moins}${vT})${NB}/${NB}v`] },
      { tA: 3, tB: 3, txt: [`R reçoit les bips à t${sb(1)} et t${sb(3)} : la période reçue est la durée entre deux réceptions.`,
        `T${sb('R')}${eg}t${sb(3)}${moins}t${sb(1)}`, `T${sb('R')}${eg}T${sb('E')}${NB}+${NB}(d${moins}${vT})${NB}/${NB}v${moins}d${NB}/${NB}v`,
        `T${sb('R')}${eg}T${sb('E')}${moins}${vT}${NB}/${NB}v`, `T${sb('R')}${eg}T${sb('E')}${fois}(v${moins}v${sb('E')})${NB}/${NB}v`] },
      { tA: 3, tB: 3, txt: [`La fréquence reçue est l'inverse de la période reçue :`,
        `f${sb('R')}${eg}1${NB}/${NB}T${sb('R')}${eg}(1${NB}/${NB}T${sb('E')})${fois}v${NB}/${NB}(v${moins}v${sb('E')})`,
        `<span class="od-encadre">f${sb('R')}${eg}f${sb('E')}${fois}v${NB}/${NB}(v${moins}v${sb('E')})</span>`,
        `v${moins}v${sb('E')}${NB}<${NB}v, donc f${sb('R')}${NB}>${NB}f${sb('E')} : le son reçu est plus aigu.`] },
    ];
    // instants de la démonstration (unités du dessin : v = 1 px par unité de temps)
    const DM = { vR: .35 };          // v_E / v
    let demoTau = 0, demoAnim = null;
    function demoInstants(w) {
      const x0 = 50, xr = w - 50, d = xr - x0, t1 = d, t2 = .45 * d, t3 = t2 + (d - DM.vR * t2);
      return { x0, xr, d, t: [0, t1, t2, t3] };
    }
    function demoDessiner(rejouer) {
      const e = ETAPES[E.etape];
      const lignes = [];
      for (let k = 0; k <= E.etape; k++) ETAPES[k].txt.forEach((l, j) => lignes.push(`<p${k === E.etape ? '' : ' class="od-petit"'}>${j === 0 ? `<b>${k + 1}.</b> ` : ''}${l}</p>`));
      $('demoTexte').innerHTML = lignes.join('');
      $('dPrec').disabled = E.etape === 0; $('dSuiv').disabled = E.etape === ETAPES.length - 1;
      const w = Math.max(320, Math.min(760, W || 600)), ins = demoInstants(w);
      const tA = ins.t[e.tA], tB = ins.t[e.tB];
      cancelAnimationFrame(demoAnim);
      if (!rejouer || reduit || tA === tB) { demoTau = tB; demoSvg(w, ins); return; }
      const debut = performance.now(), duree = 1600;
      const pas = now => {
        const a = Math.min(1, (now - debut) / duree);
        demoTau = tA + (tB - tA) * a; demoSvg(w, ins);
        if (a < 1) demoAnim = requestAnimationFrame(pas);
      };
      demoAnim = requestAnimationFrame(pas);
    }
    function demoSvg(w, ins) {
      const { x0, xr, d } = ins, [, t1, t2, t3] = ins.t, tau = demoTau, et = E.etape, fl = OD.fl, txt = OD.txt, C2 = OD.COUL;
      const h = 300, y1 = 90, y2 = 220;
      const sub = (b, i) => `${b}<tspan dy="4" font-size="10">${i}</tspan><tspan dy="-4"> </tspan>`;
      const boite = (x, y, c, n) => `<rect x="${x - 9}" y="${y - 20}" width="18" height="20" rx="3" fill="#fff" stroke="${c}" stroke-width="2.2"/>` + txt(x, y - 26, n, { a: 'middle', t: 14, g: 800, c });
      // morceau du front d'onde (hauteur limitée à ± 30 px autour de la ligne)
      const arc = (cx, cy, r, c) => {
        if (r <= 1) return '';
        const a = Math.min(1.2, Math.asin(Math.min(1, 30 / r)));
        return `<path d="M${OD.f1(cx + r * Math.cos(a))},${OD.f1(cy - r * Math.sin(a))} A${OD.f1(r)},${OD.f1(r)} 0 0 1 ${OD.f1(cx + r * Math.cos(a))},${OD.f1(cy + r * Math.sin(a))}" fill="none" stroke="${c}" stroke-width="2.4"/>`;
      };
      const T = (x, y, t, o) => txt(x, y, OD.ecr(t), o);
      let s = '';
      // ligne du haut : t = 0 et le premier bip
      s += T(8, y1 - 52, 't = 0', { t: 13, g: 800, c: OD.ENCRE });
      s += `<line x1="20" y1="${y1}" x2="${w - 10}" y2="${y1}" stroke="${OD.ENCRE2}" stroke-width="1.4"/>` + boite(xr, y1, C2.R, 'R');
      s += boite(x0, y1, C2.E, 'E');
      // premier front : de x0, rayon tau (jusqu'à t1)
      if (et === 1 && tau < t1 - .5) s += arc(x0, y1 - 10, tau, C2.onde);
      if (et >= 1 && tau >= t1 - .5) {
        s += fl(x0 + 12, y1 - 40, xr - 12, y1 - 40, C2.onde, { double: true, ep: 1.6, lt: 8 }) + T((x0 + xr) / 2, y1 - 46, 'd', { a: 'middle', t: 14, g: 800, c: C2.onde });
        s += T(xr + 12, y1 + 20, '1^{er} bip reçu : t_1 = d / v', { a: 'end', t: 12, g: 700, c: C2.R });
      }
      // ligne du bas : t = t2 = T_E, E a avancé, second bip
      if (et >= 2) {
        const xE2 = x0 + DM.vR * Math.min(tau, t2), x2f = x0 + DM.vR * t2;
        s += T(8, y2 - 52, 't = t_2 = T_E', { t: 13, g: 800, c: OD.ENCRE });
        s += `<line x1="20" y1="${y2}" x2="${w - 10}" y2="${y2}" stroke="${OD.ENCRE2}" stroke-width="1.4"/>` + boite(xr, y2, C2.R, 'R') + boite(et === 2 ? xE2 : x2f, y2, C2.E, 'E');
        s += `<line x1="${x0}" y1="${y1}" x2="${x0}" y2="${y2 + 34}" stroke="${OD.ENCRE3}" stroke-dasharray="4 4"/>`;
        if (et > 2 || tau >= t2 - .5) {
          s += `<line x1="${OD.f1(x2f)}" y1="${y2}" x2="${OD.f1(x2f)}" y2="${y2 + 34}" stroke="${OD.ENCRE3}" stroke-dasharray="4 4"/>`;
          s += fl(x0, y2 + 30, x2f, y2 + 30, C2.E, { double: true, ep: 1.8, lt: 7 }) + T((x0 + x2f) / 2, y2 + 48, 'v_E × T_E', { a: 'middle', t: 12, g: 700, c: C2.E });
        }
        if (et >= 3) {
          if (et === 3 && tau < t3 - .5) s += arc(x2f, y2 - 10, Math.max(0, tau - t2), C2.onde);
          if (tau >= t3 - .5) {
            s += fl(x2f + 12, y2 - 40, xr - 12, y2 - 40, C2.dist, { double: true, ep: 1.8, lt: 8 }) + T((x2f + xr) / 2, y2 - 46, 'd − v_E × T_E', { a: 'middle', t: 13, g: 800, c: C2.dist });
            s += T(xr + 12, y2 + 20, '2^{e} bip reçu : t_3 = T_E + (d − v_E × T_E) / v', { a: 'end', t: 12, g: 700, c: C2.R });
          }
        }
        if (et >= 4) s += T(w / 2, y2 + 72, 'période reçue : T_R = t_3 − t_1', { a: 'middle', t: 14, g: 800, c: OD.ENCRE });
      }
      demoFig.innerHTML = `<svg class="od-sim-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Schéma de la démonstration, étape ${et + 1} sur ${ETAPES.length}">${s}</svg>`;
    }
    $('dPrec').onclick = () => { E.etape = Math.max(0, E.etape - 1); demoDessiner(false); };
    $('dSuiv').onclick = () => {
      E.etape = Math.min(ETAPES.length - 1, E.etape + 1); demoDessiner(true);
      // la nouvelle étape, écrite en bas du panneau, reste visible
      const b = zone.querySelector('.od-sim-blocs'); b.scrollTop = b.scrollHeight;
    };
    $('dRejouer').onclick = () => demoDessiner(true);

    /* ============================================================
       DOPPLER-FIZEAU
       ============================================================ */
    const vrAstre = () => (E.mystere != null ? E.mystere : E.vr);
    function fizReg() {
      const z = $('fizReg');
      if (E.mystere != null) {
        z.innerHTML = `<div class="callout-accent od-sim-msg-in"><p><b>Galaxie inconnue.</b> Mesure λ de la raie Hα (656,3${NB}nm au laboratoire) avec le curseur.</p><p>Donnée : v<sub>r</sub>${NB}=${NB}c${NB}×${NB}Δλ${NB}/${NB}λ<sub>E</sub>, avec Δλ${NB}=${NB}λ<sub>R</sub>${NB}−${NB}λ<sub>E</sub> et c${NB}=${NB}3,00${NB}×${NB}10<sup>5</sup>${NB}km/s.</p></div>
          <button type="button" class="btn-small" data-a="fizRetour">Revenir au réglage libre</button>`;
        $('fizRetour').onclick = () => { E.mystere = null; fizReg(); fizRep(); fizDessiner(); };
      } else {
        z.innerHTML = OD.reglage({ id: 'vr', nom: 'Vitesse radiale v<sub>r</sub> (km/s)', min: -20000, max: 20000, pas: 500, val: E.vr / 1000, aria: 'Vitesse radiale en km/s' })
          + `<p class="od-petit">v<sub>r</sub>${NB}>${NB}0 : l'astre s'éloigne ; v<sub>r</sub>${NB}<${NB}0 : il s'approche.</p><button type="button" class="btn-small" data-a="fizMyst">Galaxie inconnue</button>`;
        const r = zone.querySelector('[data-r="vr"]');
        const aff = () => { zone.querySelector('[data-v="vr"]').textContent = fmt(+r.value).replace(/ /g, NB); };
        aff();
        r.oninput = () => { E.vr = +r.value * 1000; aff(); fizDessiner(); };
        $('fizMyst').onclick = mystere;
      }
    }
    function mystere() {
      E.mystere = [6.4e6, 9.1e6, 1.24e7, -4.1e6, 1.55e7, -7.2e6][Math.floor(Math.random() * 6)];
      E.curseur = HA; E.rep = null;
      fizReg(); fizRep(); fizDessiner();
    }
    function fizRep() {
      const z = $('fizRep');
      if (E.mystere == null) { z.innerHTML = ''; return; }
      z.innerHTML = `<div class="od-lab">La galaxie :</div><div class="od-seg" role="group" aria-label="Sens du mouvement"><button type="button" data-sens="1" aria-pressed="false">s'éloigne</button><button type="button" data-sens="-1" aria-pressed="false">s'approche</button></div>
        <div class="ph-valeur"><span class="ph-lab">|v<sub>r</sub>|${NB}=</span><span data-a="fzCh"></span><span class="ph-unite">km/s</span>${OD.CALC}<button type="button" class="btn-small" data-a="fzOk">Vérifier</button></div><div data-a="fzMsg" aria-live="polite"></div>`;
      let sens = 0;
      z.querySelectorAll('[data-sens]').forEach(b => { b.onclick = () => { sens = +b.dataset.sens; z.querySelectorAll('[data-sens]').forEach(c => c.setAttribute('aria-pressed', String(c === b))); }; });
      const ch = OD.champ({ signe: false, aria: 'Vitesse radiale en km/s' });
      $('fzCh').appendChild(ch.el);
      $('fzOk').onclick = () => {
        const x = OD.lire(ch.input.value), vrai = E.mystere, bonSens = sens === Math.sign(vrai), bonneV = OD.proche(x * 1000, Math.abs(vrai), .05);
        let h;
        if (!sens) h = '<p>Choisis d\'abord le sens du mouvement.</p>';
        else if (isNaN(x)) h = '<p>Écris un nombre.</p>';
        else if (bonSens && bonneV) {
          h = `<p class="od-ok"><b>Juste :</b> la galaxie ${vrai > 0 ? 's\'éloigne (redshift)' : 's\'approche (blueshift)'}, |v<sub>r</sub>|${NB}≈${NB}${fmt(Math.abs(vrai) / 1000)}${NB}km/s.</p>`;
          E.okGalaxie = true; verifier();
        } else if (!bonSens) h = `<p><b>Pas le bon sens.</b> Compare λ<sub>R</sub> et λ<sub>E</sub> : λ<sub>R</sub>${NB}>${NB}λ<sub>E</sub>, décalage vers le rouge, l'astre s'éloigne.</p>`;
        else h = `<p><b>Pas tout à fait.</b> v<sub>r</sub>${NB}=${NB}c${NB}×${NB}Δλ${NB}/${NB}λ<sub>E</sub>, avec c${NB}=${NB}3,00${NB}×${NB}10<sup>5</sup>${NB}km/s.</p>`;
        $('fzMsg').innerHTML = h;
      };
    }
    function fizVal() {
      const lr = E.curseur, dl = lr - HA, vr = C_LUM * dl / HA;
      $('cVal').textContent = `λ${NB}=${NB}${fmt(lr, 1)}${NB}nm`;
      let h = `<p>Hα au laboratoire : λ<sub>E</sub>${NB}=${NB}656,3${NB}nm</p><p>Curseur : λ<sub>R</sub>${NB}=${NB}${fmt(lr, 1)}${NB}nm</p>`
        + `<p>Δλ${NB}=${NB}λ<sub>R</sub>${NB}−${NB}λ<sub>E</sub>${NB}=${NB}<b>${sg(dl)}${fmt(Math.abs(dl), 1)}${NB}nm</b></p>`
        + `<p>v<sub>r</sub>${NB}=${NB}c${NB}×${NB}Δλ${NB}/${NB}λ<sub>E</sub>${NB}=${NB}<b>${sg(vr)}${fmt(Math.round(Math.abs(vr) / 1000))}${NB}km/s</b></p>`;
      if (E.mystere == null) h += `<p class="od-petit">Réglage : v<sub>r</sub>${NB}=${NB}${fmt(E.vr / 1000)}${NB}km/s, la raie Hα est à ${fmt(HA * (1 + E.vr / C_LUM), 1)}${NB}nm.</p>`;
      $('fizVal').innerHTML = h;
    }
    let fizGeo = null;
    function fizDessiner() {
      if (vue !== 'fizeau') return;
      const w = Math.max(320, W || 600), hh = Math.max(220, H || 300), tel = w < 520;
      const x = 16, lw = w - 32, hb = tel ? 34 : 44, k = 1 + vrAstre() / C_LUM;
      const y1 = tel ? 40 : 50, y2 = y1 + hb + (tel ? 46 : 56);
      const XL = l => x + (l - L0) / (L1 - L0) * lw;
      let s = OD.txt(x, y1 - 8, 'Spectre de l\'hydrogène au laboratoire (référence)', { t: tel ? 11 : 13, c: OD.ENCRE });
      s += OD.bandeSpectre(x, y1, lw, hb, OD.RAIES_H, L0, L1);
      s += OD.txt(x, y2 - 8, E.mystere != null ? 'Spectre de la galaxie inconnue' : `Spectre de l'astre (v${NB}r${NB}=${NB}${fmt(E.vr / 1000)}${NB}km/s)`.replace(`v${NB}r`, 'vr'), { t: tel ? 11 : 13, c: OD.ENCRE });
      s += OD.bandeSpectre(x, y2, lw, hb, OD.RAIES_H.map(l => l * k), L0, L1);
      // graduations (nm)
      const yg = y2 + hb;
      for (let l = 380; l <= 720; l += 10) {
        const gr = l % 50 === 0;
        s += `<line x1="${OD.f1(XL(l))}" y1="${yg}" x2="${OD.f1(XL(l))}" y2="${yg + (gr ? 8 : 4)}" stroke="${OD.ENCRE2}"/>`;
        if (gr && (!tel || l % 100 === 0)) s += OD.txt(XL(l), yg + 21, String(l), { a: 'middle', t: tel ? 10 : 11 });
      }
      s += OD.txt(x + lw, yg + 36, 'λ (nm)', { a: 'end', t: tel ? 10 : 11 });
      // curseur de mesure
      const xc = XL(E.curseur);
      s += `<line x1="${OD.f1(xc)}" y1="${y1 - 4}" x2="${OD.f1(xc)}" y2="${yg + 2}" stroke="${OD.ENCRE}" stroke-width="2" stroke-dasharray="5 3"/>`
        + `<rect x="${OD.f1(xc - 7)}" y="${yg - hb - 10}" width="14" height="14" rx="3" fill="${OD.ENCRE}"/>`
        + OD.txt(Math.min(x + lw - 2, Math.max(x + 2, xc)), yg + 52, `${fmt(E.curseur, 1)}${NB}nm`, { a: xc > x + lw - 40 ? 'end' : xc < x + 40 ? 'start' : 'middle', t: tel ? 12 : 13, g: 800, c: OD.ENCRE });
      // Hα de référence repérée
      s += OD.txt(XL(HA), y1 + hb + 14, 'Hα', { a: 'middle', t: 11, c: OD.ENCRE2 });
      const hT = Math.max(hh, yg + 62);
      fizFig.innerHTML = `<svg class="od-sim-svg" viewBox="0 0 ${OD.f1(w)} ${OD.f1(hT)}" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Spectre de référence et spectre de l'astre, curseur à ${fmt(E.curseur, 1)} nanomètres">${s}</svg>`;
      fizGeo = { XL, x, lw, w, hT };
      fizVal();
    }
    // glisser le curseur sur les spectres
    let fPrise = false;
    const curseurDe = e => {
      if (!fizGeo) return;
      const svg = fizFig.querySelector('svg'), r = svg.getBoundingClientRect();
      const sc = Math.min(r.width / fizGeo.w, r.height / fizGeo.hT), ox = (r.width - fizGeo.w * sc) / 2;
      const px = (e.clientX - r.left - ox) / sc;
      E.curseur = Math.round(Math.max(L0, Math.min(L1, L0 + (px - fizGeo.x) / fizGeo.lw * (L1 - L0))) * 10) / 10;
      fizDessiner();
    };
    fizFig.style.touchAction = 'none';
    fizFig.addEventListener('pointerdown', e => { fPrise = true; fizFig.setPointerCapture(e.pointerId); curseurDe(e); });
    fizFig.addEventListener('pointermove', e => { if (fPrise) curseurDe(e); });
    fizFig.addEventListener('pointerup', () => { fPrise = false; });
    fizFig.addEventListener('pointercancel', () => { fPrise = false; });
    $('cMoins').onclick = () => { E.curseur = Math.max(L0, Math.round((E.curseur - .5) * 10) / 10); fizDessiner(); };
    $('cPlus').onclick = () => { E.curseur = Math.min(L1, Math.round((E.curseur + .5) * 10) / 10); fizDessiner(); };

    /* ---------- Départ ---------- */
    regV(); fizReg(); majBoutons();
    taille();
    // quelques fronts déjà émis, pour que la figure ne soit pas vide au départ (et sans animation)
    for (let k = 0; k < 40; k++) avancer(TV);
    dessiner(); valeurs();
    requestAnimationFrame(image);
    // pour les vérifications automatiques : fréquence calculée et fréquence jouée
    OD._doppler = { E, obs, recue: n => recue(obs[n]), jouee: () => (osc ? osc.frequency.value : null) };
  }

  OD.simDoppler = simDoppler;
})();
