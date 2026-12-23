/* ============================================================
   Simulateur « effet photoélectrique » (module 1), sur un écran.
   Trois scènes, choisies au-dessus de la figure (toujours accessibles) :
     Hallwachs        lame de zinc sur un électroscope, éclairée par une lampe (vapeur de mercure,
                      lumière visible ou UV-C), plaque de verre facultative (elle absorbe les UV,
                      λ < 330 nm) ; lame chargée négativement ou positivement ; les feuilles
                      retombent quand des électrons quittent la lame ; lame positive : les électrons
                      arrachés sont rattirés, rien ne change.
     Plaque de métal  métal au choix (W_ext du tableau PHO.METAUX), rayonnement réglé par sa fréquence ν
                      ou sa longueur d'onde λ (curseur coloré : IR, visible, UV) et son intensité (nombre
                      de photons par seconde) ; photons dessinés en paquets ondulés (PHO.ondule), électrons
                      arrachés avec un vecteur vitesse de longueur proportionnelle à v ; compteurs en continu :
                      hν (J et eV), W_ext, E_c = hν − W_ext, v, nombre d'électrons par seconde.
     Graphique        E_c en fonction de ν pour le métal choisi (droite de pente h, qui coupe l'axe des ν
                      en ν_s, prolongée en tirets jusqu'à −W_ext), autres métaux superposés (droites parallèles).
   Option « W_ext et ν_s : montrés / à trouver ».
   Défis « À essayer » (cochés tout seuls, dans n'importe quel ordre) : décharge de l'électroscope ;
   plaque de verre (avec une question) ; les quatre observations du cours ; fréquence seuil du zinc ;
   W_ext = hν_s lu sur le graphique (avec une réponse à écrire).
   Onglet « Questions » : modèle ondulatoire contre observations, interprétation d'Einstein, un calcul.
   Animation : Pause / Lecture, vitesse × 0,5, × 1, × 2, « Pas à pas » à l'arrêt ;
   prefers-reduced-motion : à l'arrêt, le flux est figé et recalculé à chaque réglage.
   PHO.simPhotons(zone)   construit la page (cadre PHO.cadre, défis PHO.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const PHO = window.PHO;
  const NB = '\u00a0';
  const { fmt, cs, sci, fr, COUL, f1, ENCRE, ENCRE2, ENCRE3, POLICE, svgTxt, fl, lire, proche, H, C, EV, ME, METAUX, teinte, nomDomaine, ondule, EC, WEXT, MS, NUS } = PHO;

  // texte SVG (contour blanc pour rester lisible sur les photons)
  const tg = (x, y, s, o) => { o = o || {}; const t = o.t || 12;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${svgTxt(s, t)}</text>`; };

  /* ---------- physique ---------- */
  const NU_MIN = 0.25e15, NU_MAX = 2.5e15;               // 1 200 nm à 120 nm
  const lambdaNm = nu => C / nu * 1e9;
  const eV = nu => H * nu / EV;                          // énergie d'un photon (eV)
  const metal = id => METAUX.find(m => m.id === id);
  // vitesse d'un électron d'énergie cinétique e (eV)
  const vitesse = e => Math.sqrt(2 * e * EV / ME);
  const V_REF = vitesse(8);                              // vitesse de référence du dessin (≈ 1,7 × 10⁶ m·s⁻¹)
  // raies de la lampe à vapeur de mercure (nm) et leur poids ; le verre absorbe λ < 330 nm
  const RAIES_HG = [[254, 4], [313, 1], [365, 2], [405, 2], [436, 2], [546, 2], [577, 1]];
  const VERRE = 330;
  const W_ZN = metal('zn').w;
  const LAMPES = { hg: 'Lampe à vapeur de mercure', vis: 'Lumière visible', uvc: 'Lampe UV-C' };
  function tirerLambda(lampe) {
    if (lampe === 'uvc') return 254;
    if (lampe === 'vis') return 420 + Math.random() * 280;
    const tot = RAIES_HG.reduce((s, r) => s + r[1], 0);
    let x = Math.random() * tot;
    for (const [l, p] of RAIES_HG) { if ((x -= p) < 0) return l; }
    return 577;
  }
  // écritures
  const sci2 = (v, c) => sci(v, c || 3);
  const eVtxt = e => `${fmt(+e.toFixed(2), 2)}${NB}eV`;

  function simPhotons(zone) {
    const etat = {
      scene: 'plaque', metal: 'zn', nu: 1.2e15, regler: 'nu', I: 4, wTrouver: false, autres: {},
      lampe: 'hg', verre: false, signe: -1, charge: 1, Ih: 5,
      // défis
      verreVu: false, repVerre: false, wTrouve: false,
    };
    const reduit = PHO.reduit();
    let pause = reduit, vit = 1;
    const bilan = `<div class="cle"><p><b>Effet photoélectrique</b> : un rayonnement électromagnétique arrache des électrons à un métal.</p></div>
      <div class="cle"><p><b>1.</b> ν < ν<sub>s</sub> (λ > λ<sub>s</sub>) : aucun électron, même avec une lumière très intense.</p>
        <p><b>2.</b> ν > ν<sub>s</sub> : des électrons sont arrachés, tous avec la même vitesse.</p>
        <p><b>3.</b> ν augmente : leur vitesse (E<sub>c</sub>) augmente, leur nombre ne change pas.</p>
        <p><b>4.</b> L'intensité augmente : ils sont plus nombreux, avec la même vitesse.</p></div>
      <div class="cle"><p><b>Einstein (1905)</b> : la lumière est faite de photons d'énergie E = hν = hc / λ. Un photon arrache un électron s'il a assez d'énergie.</p></div>
      <div class="cle"><p><b>Bilan</b> : hν = ${WEXT} + ${EC}, avec ${WEXT} = hν<sub>s</sub> ; ${EC} = ½ m v<sup>2</sup>.</p></div>`;
    const C_ = PHO.cadre(zone, {
      badge: 'MODULE 1 · SIMULATEUR', titre: 'Effet photoélectrique', cls: 'pho-simpe',
      bande: `<div class="pho-bande">
          <div class="pho-seg pho-scenes" role="group" aria-label="Expérience">
            <button type="button" data-sc="hallwachs" aria-pressed="false">Hallwachs</button>
            <button type="button" data-sc="plaque" aria-pressed="false">Plaque de métal</button>
            <button type="button" data-sc="graphe" aria-pressed="false">Graphique</button></div>
          <div class="pho-anim" data-a="anim">
            <button type="button" class="btn-small" data-a="pause"></button>
            <span class="pho-seg pho-vit" role="group" aria-label="Vitesse de l'animation">${[0.5, 1, 2].map(v => `<button type="button" data-vit="${v}" aria-pressed="false">× ${fmt(v)}</button>`).join('')}</span>
            <button type="button" class="btn-small" data-a="pas">Pas à pas</button></div></div>`,
      bas: '<div class="pho-valeurs" data-a="valeurs" aria-live="polite"></div>',
      onglets: [{ id: 'reg', nom: 'Réglages', sections: ['reg'] }, { id: 'defis', nom: 'À essayer', sections: ['defis'] },
        { id: 'q', nom: 'Questions', sections: ['q'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'reg', html: `
          <div data-r="hallwachs">
            <div><span class="pho-lab">Lampe</span><div class="pho-seg" data-a="lampe">${Object.keys(LAMPES).map(k => `<button type="button" data-l="${k}" aria-pressed="false">${{ hg: 'Vapeur de mercure', vis: 'Lumière visible', uvc: 'UV-C (254 nm)' }[k]}</button>`).join('')}</div></div>
            <label class="pho-cocher"><input type="checkbox" data-a="verre"> <span>Plaque de verre devant la lampe</span></label>
            ${PHO.reglage({ id: 'Ih', nom: 'Intensité de la lampe', min: 1, max: 10, pas: 1, val: etat.Ih })}
            <div><span class="pho-lab">Charger la lame de zinc</span><div class="pho-seg" data-a="charger">
              <button type="button" data-ch="-1">Négativement (−)</button><button type="button" data-ch="1">Positivement (+)</button></div></div>
            <p class="pho-p">W<sub>ext</sub>(zinc) = ${fmt(W_ZN)} eV : seuls les photons de λ < ${Math.round(H * C / (W_ZN * EV) * 1e9)} nm (UV) arrachent des électrons au zinc. ${window.BULLE ? BULLE.info('Wilhelm <b>Hallwachs</b> (1888) : une lame de zinc chargée négativement se décharge quand on l\'éclaire avec une lampe riche en ultraviolets ; une plaque de verre, qui absorbe les UV, arrête l\'effet. Chargée positivement, elle ne se décharge pas.', 'L\'expérience de Hallwachs') : ''}</p>
          </div>
          <div data-r="plaque">
            <div><span class="pho-lab">Métal</span><div class="pho-seg pho-metaux" data-a="metal">${METAUX.map(m => `<button type="button" data-m="${m.id}" aria-pressed="false"></button>`).join('')}</div></div>
            <div class="pho-ligne"><span class="pho-lab">Régler</span><div class="pho-seg" data-a="regler">
              <button type="button" data-rg="nu" aria-pressed="false">la fréquence ν</button><button type="button" data-rg="lambda" aria-pressed="false">la longueur d'onde λ</button></div></div>
            <div class="pho-curseur">
              <label class="pho-reglage"><span class="pho-reglage-l"><span data-a="nomCurseur"></span><b data-a="valCurseur"></b></span>
                <span class="pho-spectre" data-a="spectre" aria-hidden="true"></span>
                <input type="range" data-a="curseur" aria-label="Fréquence du rayonnement">
                <span class="pho-p" data-a="autreCurseur"></span></label>
              <span class="pho-pm"><button type="button" class="btn-secondary" data-a="moins" aria-label="Diminuer un peu">◀</button><button type="button" class="btn-secondary" data-a="plus" aria-label="Augmenter un peu">▶</button></span>
            </div>
            ${PHO.reglage({ id: 'I', nom: 'Intensité (nombre de photons par seconde)', min: 1, max: 10, pas: 1, val: etat.I })}
            <label class="pho-cocher"><input type="checkbox" data-a="wt"> <span>W<sub>ext</sub> et ν<sub>s</sub> à trouver</span></label>
            <div data-r="graphe">
              <span class="pho-lab">Superposer les droites de</span>
              <div class="pho-autres" data-a="autres">${METAUX.map(m => `<label class="pho-cocher"><input type="checkbox" data-au="${m.id}"> ${m.nom}</label>`).join('')}</div>
              <p class="pho-p">Pente de chaque droite : h. ${window.BULLE ? BULLE.info('Robert <b>Millikan</b> (1916) a mesuré l\'énergie cinétique des électrons pour plusieurs fréquences : les points sont alignés, la pente de la droite donne la constante de Planck h et son intersection avec l\'axe des fréquences la fréquence seuil ν<sub>s</sub>. Il voulait réfuter Einstein… il a confirmé sa théorie.', 'L\'expérience de Millikan') : ''}</p>
            </div>
          </div>` },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'q', html: '<div class="pho-questions" data-a="questions"></div>' },
        { id: 'bilan', html: `<div class="pho-bilan">${bilan}</div>` },
      ],
      surOnglet(id) { if (id === 'bilan') window.SOM.marquer({ fait: true }); },
    });
    const $ = C_.$, fig = C_.fig;

    /* ============================================================
       ÉTAT DES PARTICULES ET MODÈLE
       ============================================================ */
    let photons = [], electrons = [], eclats = [], attente = 0;
    let compte = { photons: 0, electrons: 0 };            // depuis le dernier réglage (défis)
    const histo = [];                                    // états stables de la plaque (défis 5 et 6)
    let W = 600, Hh = 400;
    const ecPlaque = () => eV(etat.nu) - metal(etat.metal).w;

    // géométrie de chaque scène (px dans la figure)
    function geo() {
      if (etat.scene === 'hallwachs') {
        const s = Math.min(1.25, Math.max(.7, Math.min(W / 640, Hh / 400)));
        const zx = W * .7, zy = Hh * .36;
        return { s, lampe: [W * .13, Hh * .2], zinc: [zx, zy], lz: 110 * s, verreX: W * .42,
          jarH: Hh * .52, jarB: Hh * .94, pivot: [zx, Hh * .66], feuille: Math.min(70 * s, Hh * .2) };
      }
      const x0 = W * .2, x1 = W * .94, ep = Math.max(12, Math.min(22, Hh * .05)), y0 = Math.min(Hh * .74, Hh - ep - 16 - 22);
      return { source: [Math.max(26, W * .09), Math.max(22, Hh * .1)], x0, x1, y0, ep };
    }

    // un photon de plus (vers la plaque ou vers la lame de zinc)
    function lancer() {
      const g = geo();
      if (etat.scene === 'hallwachs') {
        const l = tirerLambda(etat.lampe), d = [g.lampe[0] + 34 * g.s, g.lampe[1]];
        const cible = [g.zinc[0] + (Math.random() - .5) * g.lz * .8, g.zinc[1] - 4];
        photons.push({ l, a: d, b: cible, t: 0, L: Math.hypot(cible[0] - d[0], cible[1] - d[1]) });
        return;
      }
      const l = lambdaNm(etat.nu), cible = [g.x0 + (g.x1 - g.x0) * (.18 + Math.random() * .72), g.y0 + 6];
      photons.push({ l, a: g.source, b: cible, t: 0, L: Math.hypot(cible[0] - g.source[0], cible[1] - g.source[1]) });
    }
    const VPH = 300;                                     // vitesse dessinée des photons (px/s), la même pour tous : c

    // un pas de simulation de dt secondes ; garder : faux pendant le pré-calcul d'une image figée
    function avancer(dt, garder) {
      if (etat.scene === 'graphe') return;
      const g = geo(), hall = etat.scene === 'hallwachs';
      // nouveaux photons : 1,5 par seconde et par unité d'intensité
      attente += dt * 1.5 * (hall ? etat.Ih : etat.I);
      while (attente >= 1) { attente -= 1; lancer(); }
      // photons
      photons = photons.filter(p => {
        p.t += dt * VPH;
        const xg = g.verreX;
        // plaque de verre : les UV (λ < 330 nm) y sont absorbés
        if (hall && etat.verre && p.l < VERRE && p.a[0] + (p.b[0] - p.a[0]) * p.t / p.L >= xg - 5) {
          eclats.push({ x: xg - 5, y: p.a[1] + (p.b[1] - p.a[1]) * (xg - 5 - p.a[0]) / (p.b[0] - p.a[0]), t: 0, l: p.l });
          return false;
        }
        if (p.t < p.L) return true;
        arrivee(p, g, garder);
        return false;
      });
      // électrons
      electrons = electrons.filter(e => {
        e.t += dt;
        if (e.retour) {
          // lame positive : l'électron remonte un peu puis retombe sur la lame
          const k = e.t / 0.9;
          e.x = e.x0 + e.vx * e.t; e.y = e.y0 - 4 * 34 * k * (1 - k);
          return k < 1;
        }
        e.x += e.vx * dt; e.y += e.vy * dt;
        return e.y > -30 && e.x < W + 30 && e.x > -30;
      });
      eclats = eclats.filter(e => (e.t += dt) < .35);
    }

    // un photon arrive sur le métal
    function arrivee(p, g, garder) {
      const hall = etat.scene === 'hallwachs';
      const e = H * C / (p.l * 1e-9) / EV, w = hall ? W_ZN : metal(etat.metal).w;
      if (!hall) compte.photons++;
      if (e <= w) { eclats.push({ x: p.b[0], y: p.b[1], t: 0, l: p.l }); return; }
      const v = vitesse(e - w), ang = (hall ? -60 : -90) * Math.PI / 180 + (Math.random() - .5) * .5;
      const vd = 60 + 230 * v / V_REF;                                // vitesse dessinée (px/s)
      if (hall && (etat.signe > 0 || etat.charge <= 0)) {
        electrons.push({ x: p.b[0], y: p.b[1], x0: p.b[0], y0: p.b[1], vx: 25, vy: 0, t: 0, v, retour: true });
        return;
      }
      electrons.push({ x: p.b[0], y: p.b[1], vx: vd * Math.cos(ang), vy: vd * Math.sin(ang), t: 0, v });
      if (hall) { if (garder) etat.charge = Math.max(0, etat.charge - 1 / 30); }
      else compte.electrons++;
    }

    /* ============================================================
       DESSIN
       ============================================================ */
    let svgEl = null, gFond = null, gDyn = null;
    function construireSvg() {
      W = Math.max(200, fig.clientWidth); Hh = Math.max(140, fig.clientHeight);
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" class="pho-sim-svg" role="img" aria-label=""><g data-g="fond"></g><g data-g="dyn"></g></svg>`;
      svgEl = fig.firstChild; gFond = svgEl.querySelector('[data-g="fond"]'); gDyn = svgEl.querySelector('[data-g="dyn"]');
      dessinerFond();
      dessinerDyn();
    }

    function dessinerFond() {
      if (!gFond) return;
      const sc = etat.scene;
      svgEl.setAttribute('aria-label', sc === 'hallwachs' ? 'Expérience de Hallwachs : une lampe éclaire une lame de zinc posée sur un électroscope'
        : sc === 'plaque' ? 'Des photons arrivent sur une plaque de métal ; les électrons arrachés partent avec leur vecteur vitesse'
          : 'Graphique de l\'énergie cinétique des électrons en fonction de la fréquence du rayonnement');
      gFond.innerHTML = sc === 'hallwachs' ? fondHallwachs() : sc === 'plaque' ? fondPlaque() : fondGraphe();
    }

    // plaque de métal vue en légère perspective
    function fondPlaque() {
      const g = geo(), m = metal(etat.metal), l = lambdaNm(etat.nu), d = 16;
      const [sx, sy] = g.source;
      let h = `<path d="M${f1(g.x0)},${f1(g.y0)} L${f1(g.x1)},${f1(g.y0)} L${f1(g.x1 - d)},${f1(g.y0 + d)} L${f1(g.x0 - d)},${f1(g.y0 + d)} Z" fill="${COUL.metalC}" stroke="${COUL.metalF}" stroke-width="1.2"/>` +
        `<rect x="${f1(g.x0 - d)}" y="${f1(g.y0 + d)}" width="${f1(g.x1 - g.x0)}" height="${f1(g.ep)}" fill="${COUL.metal}" stroke="${COUL.metalF}" stroke-width="1.2"/>` +
        tg((g.x0 + g.x1) / 2 - d, g.y0 + d + g.ep + 16, `Plaque de ${m.nom} (${m.sym})${etat.wTrouver ? '' : ` : W<sub>ext</sub> = ${fmt(m.w)} eV`}`, { t: 13, c: ENCRE });
      // source du rayonnement
      h += `<rect x="${f1(sx - 22)}" y="${f1(sy - 14)}" width="44" height="28" rx="8" fill="${ENCRE}"/>` +
        `<rect x="${f1(sx + 14)}" y="${f1(sy - 9)}" width="10" height="18" rx="3" fill="${teinte(l)}" stroke="${ENCRE}" stroke-width="1.5"/>` +
        tg(sx - 22, sy + 30, `λ = ${Math.round(l)} nm · ${nomDomaine(l)}`, { a: 'start', t: 12, c: ENCRE });
      // légende du vecteur vitesse
      h += fl(W - 8, 24, W - 8, 4, COUL.electronF, { ep: 2, lt: 7 }) + tg(W - 16, 18, 'vecteur vitesse d\'un électron', { a: 'end', t: 11 });
      return h;
    }

    function fondHallwachs() {
      const g = geo(), s = g.s, [lx, ly] = g.lampe, [zx, zy] = g.zinc;
      let h = '';
      // lampe sur son pied
      h += `<line x1="${f1(lx)}" y1="${f1(ly + 20 * s)}" x2="${f1(lx)}" y2="${f1(Hh * .94)}" stroke="${ENCRE3}" stroke-width="${f1(5 * s)}"/>` +
        `<rect x="${f1(lx - 40 * s)}" y="${f1(Hh * .94)}" width="${f1(80 * s)}" height="${f1(6 * s)}" rx="3" fill="${ENCRE3}"/>` +
        `<rect x="${f1(lx - 30 * s)}" y="${f1(ly - 20 * s)}" width="${f1(60 * s)}" height="${f1(40 * s)}" rx="${f1(8 * s)}" fill="${ENCRE}"/>` +
        `<rect x="${f1(lx + 26 * s)}" y="${f1(ly - 13 * s)}" width="${f1(9 * s)}" height="${f1(26 * s)}" rx="3" fill="${etat.lampe === 'vis' ? teinte(560) : teinte(300)}" stroke="${ENCRE}" stroke-width="1.5"/>` +
        tg(lx - 30 * s, ly - 28 * s, LAMPES[etat.lampe], { a: 'start', t: 12, c: ENCRE });
      // plaque de verre
      if (etat.verre) {
        h += `<rect x="${f1(g.verreX - 5)}" y="${f1(Hh * .06)}" width="10" height="${f1(Hh * .42)}" rx="2" fill="${COUL.verre}" fill-opacity=".45" stroke="${COUL.verre}" stroke-width="1.5"/>` +
          tg(g.verreX, Hh * .52, 'verre', { t: 12 });
      }
      // électroscope : cloche, tige, lame de zinc, feuilles
      const jw = 84 * s, jt = g.jarH, jb = g.jarB;
      h += `<path d="M${f1(zx - jw)},${f1(jb)} L${f1(zx - jw)},${f1(jt + jw * .6)} Q${f1(zx - jw)},${f1(jt)} ${f1(zx)},${f1(jt)} Q${f1(zx + jw)},${f1(jt)} ${f1(zx + jw)},${f1(jt + jw * .6)} L${f1(zx + jw)},${f1(jb)}" fill="${COUL.verre}" fill-opacity=".12" stroke="${COUL.verre}" stroke-width="2"/>` +
        `<rect x="${f1(zx - jw - 8)}" y="${f1(jb)}" width="${f1(2 * jw + 16)}" height="${f1(7 * s)}" rx="3" fill="${ENCRE3}"/>` +
        `<rect x="${f1(zx - 9 * s)}" y="${f1(jt - 6 * s)}" width="${f1(18 * s)}" height="${f1(12 * s)}" rx="3" fill="${ENCRE2}"/>` +
        `<line x1="${f1(zx)}" y1="${f1(zy + 6)}" x2="${f1(zx)}" y2="${f1(g.pivot[1])}" stroke="${COUL.metalF}" stroke-width="${f1(4 * s)}" stroke-linecap="round"/>` +
        `<rect x="${f1(zx - g.lz / 2)}" y="${f1(zy - 5)}" width="${f1(g.lz)}" height="11" rx="2" fill="${COUL.metal}" stroke="${COUL.metalF}" stroke-width="1.2"/>` +
        tg(zx - g.lz / 2 - 6, zy + 20, 'Lame de zinc', { a: 'end', t: 12, c: ENCRE });
      return h;
    }

    // feuilles et charges de l'électroscope (changent pendant l'animation)
    function dynHallwachs() {
      const g = geo(), s = g.s, [zx, zy] = g.zinc, [px, py] = g.pivot, q = etat.charge;
      const th = (4 + 36 * q) * Math.PI / 180, L = g.feuille;
      let h = '';
      [-1, 1].forEach(k => {
        const x2 = px + k * L * Math.sin(th), y2 = py + L * Math.cos(th);
        h += `<line x1="${f1(px)}" y1="${f1(py)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${COUL.metalF}" stroke-width="${f1(5 * s)}" stroke-linecap="round"/>`;
        // signes des charges sur chaque feuille
        const n = Math.round(2 * q);
        for (let i = 0; i < n; i++) {
          const u = .45 + .3 * i, x = px + k * L * u * Math.sin(th) + k * 11, y = py + L * u * Math.cos(th);
          h += tg(x, y + 4, etat.signe < 0 ? '−' : '+', { t: 14, c: COUL.charge, g: 800 });
        }
      });
      const n = Math.round(6 * q);
      for (let i = 0; i < n; i++) h += tg(zx - g.lz / 2 + g.lz * (i + .5) / 6, zy + 24, etat.signe < 0 ? '−' : '+', { t: 14, c: COUL.charge, g: 800 });
      h += tg(px, Math.min(Hh - 4, g.jarB + 22 * s), `Électroscope ${q < .05 ? 'déchargé' : `chargé ${etat.signe < 0 ? 'négativement' : 'positivement'}`}`, { t: 11 });
      return h;
    }

    function dessinerDyn() {
      if (!gDyn) return;
      if (etat.scene === 'graphe') { gDyn.innerHTML = ''; return; }
      let h = etat.scene === 'hallwachs' ? dynHallwachs() : '';
      photons.forEach(p => {
        const u = Math.min(p.t, p.L), lg = Math.min(44, u);
        if (lg < 6) return;
        const ux = (p.b[0] - p.a[0]) / p.L, uy = (p.b[1] - p.a[1]) / p.L;
        const xb = p.a[0] + ux * u, yb = p.a[1] + uy * u;
        h += ondule(xb - ux * lg, yb - uy * lg, xb, yb, { coul: teinte(p.l), lo: Math.max(5, Math.min(22, p.l / 42)), amp: 4.5, ep: 2.2, lt: 8 });
      });
      eclats.forEach(e => { h += `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="${f1(3 + 14 * e.t)}" fill="none" stroke="${teinte(e.l)}" stroke-width="2" opacity="${f1(1 - e.t / .35)}"/>`; });
      electrons.forEach(e => {
        // vecteur vitesse : longueur proportionnelle à v (même longueur pour des électrons de même vitesse)
        if (!e.retour) {
          const n = Math.hypot(e.vx, e.vy), Lv = 12 + 70 * e.v / V_REF;
          h += fl(e.x, e.y, e.x + e.vx / n * Lv, e.y + e.vy / n * Lv, COUL.electronF, { ep: 2, lt: 8 });
        }
        h += `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="6" fill="${COUL.electron}"/><line x1="${f1(e.x - 3)}" y1="${f1(e.y)}" x2="${f1(e.x + 3)}" y2="${f1(e.y)}" stroke="#fff" stroke-width="1.6"/>`;
      });
      gDyn.innerHTML = h;
    }

    /* ---------- graphique E_c = f(ν) ---------- */
    function fondGraphe() {
      const m = metal(etat.metal), mg = { g: 56, d: 18, h: 26, b: 40 };
      const X0 = mg.g, X1 = W - mg.d, Y0 = mg.h, Y1 = Hh - mg.b;
      const NX = 2.5, EMIN = -5, EMAX = 9;                    // ν en 10¹⁵ Hz ; E_c en eV
      const X = n => X0 + (X1 - X0) * n / NX, Y = e => Y1 - (Y1 - Y0) * (e - EMIN) / (EMAX - EMIN);
      let h = '';
      // quadrillage
      for (let n = 0; n <= NX + 1e-9; n += .25) h += `<line x1="${f1(X(n))}" y1="${f1(Y0)}" x2="${f1(X(n))}" y2="${f1(Y1)}" stroke="${COUL.grille}" stroke-dasharray="${Math.abs(n * 2 - Math.round(n * 2)) < 1e-6 ? '' : '3 3'}"/>`;
      for (let e = EMIN; e <= EMAX; e++) h += `<line x1="${f1(X0)}" y1="${f1(Y(e))}" x2="${f1(X1)}" y2="${f1(Y(e))}" stroke="${COUL.grille}"/>`;
      // axes
      h += fl(X0, Y(0), X1 + 8, Y(0), ENCRE, { ep: 1.6, lt: 8 }) + fl(X0, Y1, X0, Y0 - 10, ENCRE, { ep: 1.6, lt: 8 });
      for (let n = 0.5; n <= NX + 1e-9; n += .5) h += tg(X(n), Y(0) + 15, fmt(n), { t: 11, g: 600 });
      for (let e = EMIN; e <= EMAX; e += 2) if (e) h += tg(X0 - 6, Y(e) + 4, fmt(e), { t: 11, g: 600, a: 'end' });
      h += tg(X1, Y(0) - 8, 'ν (× 10<sup>15</sup> Hz)', { a: 'end', t: 12, c: ENCRE }) + tg(X0 + 6, Y0 + 4, 'E<sub>c</sub> (eV)', { a: 'start', t: 12, c: ENCRE });
      // une droite par métal : pleine au-dessus du seuil, en tirets en dessous (jusqu'à −W_ext en ν = 0)
      const poses = [];
      const droite = (mm, ep, coul, nom) => {
        const nus = mm.w * EV / H / 1e15, eMax = eV(NX * 1e15) - mm.w;
        let d = `<line x1="${f1(X(0))}" y1="${f1(Y(-mm.w))}" x2="${f1(X(nus))}" y2="${f1(Y(0))}" stroke="${coul}" stroke-width="${ep * .8}" stroke-dasharray="5 4"/>` +
          `<line x1="${f1(X(nus))}" y1="${f1(Y(0))}" x2="${f1(X(NX))}" y2="${f1(Y(eMax))}" stroke="${coul}" stroke-width="${ep}"/>`;
        if (nom) {
          // étiquette au bout de la droite, décalée si elle en chevauche une autre
          let y = Y(eMax) - 7;
          while (poses.some(q => Math.abs(q - y) < 13)) y += 13;
          poses.push(y);
          d += tg(X(NX) - 4, y, mm.nom, { a: 'end', t: 11, c: coul });
        }
        return d;
      };
      const principale = droite(m, 3, COUL.electron, true);
      METAUX.forEach(mm => { if (mm.id !== m.id && etat.autres[mm.id]) h += droite(mm, 1.6, ENCRE3, true); });
      h += principale;
      const nus = m.w * EV / H / 1e15;
      if (!etat.wTrouver) {
        h += `<circle cx="${f1(X(nus))}" cy="${f1(Y(0))}" r="4" fill="${COUL.electronF}"/>` + tg(X(nus) + 4, Y(0) + 30, `ν<sub>s</sub> = ${fmt(+nus.toFixed(2))} × 10<sup>15</sup> Hz`, { a: 'start', t: 12, c: COUL.electronF }) +
          tg(X(0) + 6, Y(-m.w) + 4, `−W<sub>ext</sub> = −${fmt(m.w)} eV`, { a: 'start', t: 12, c: COUL.electronF });
      }
      // le rayonnement réglé : son point sur la droite (ou sur l'axe s'il n'arrache aucun électron)
      const n = etat.nu / 1e15, ec = eV(etat.nu) - m.w;
      h += `<line x1="${f1(X(n))}" y1="${f1(Y(0))}" x2="${f1(X(n))}" y2="${f1(Y(Math.max(0, ec)))}" stroke="${COUL.electronF}" stroke-dasharray="3 3"/>` +
        (ec > 0 ? `<circle cx="${f1(X(n))}" cy="${f1(Y(ec))}" r="6" fill="${COUL.electron}" stroke="#fff" stroke-width="2"/>`
          : `<circle cx="${f1(X(n))}" cy="${f1(Y(0))}" r="6" fill="#fff" stroke="${COUL.electron}" stroke-width="2.5"/>`) +
        tg(X(n), Y(Math.max(0, ec)) - 12, ec > 0 ? 'rayonnement réglé' : 'pas d\'électron', { t: 11, c: COUL.electronF });
      return h;
    }

    /* ============================================================
       VALEURS AFFICHÉES ET MESSAGES
       ============================================================ */
    function valeurs() {
      const v = $('valeurs');
      if (etat.scene === 'hallwachs') {
        const effet = etat.lampe !== 'vis' && !(etat.verre && etat.lampe === 'hg');
        v.innerHTML = `<p>Photons qui atteignent le zinc : <b>${etat.lampe === 'vis' ? 'visibles seulement' : etat.lampe === 'uvc' ? (etat.verre ? 'aucun (le verre arrête les UV)' : 'UV, λ = 254 nm : hν = 4,89 eV') : etat.verre ? 'visibles et UV proches (λ ≥ 365 nm)' : 'UV (dont λ = 254 nm : hν = 4,89 eV) et visibles'}</b></p>
          <p>W<sub>ext</sub>(zinc) = ${fmt(W_ZN)} eV : ${effet ? '<b>des photons ont une énergie supérieure : ils arrachent des électrons</b>' : 'aucun photon n\'a une énergie suffisante'} · charge de l'électroscope : <b>${Math.round(etat.charge * 100)} %</b></p>`;
        return;
      }
      const m = metal(etat.metal), e = eV(etat.nu), ec = e - m.w, J = e * EV;
      const w = etat.wTrouver ? '<b>?</b> (à trouver)' : `<b>${fmt(m.w)} eV</b>`;
      v.innerHTML = `<p>Photon : E = hν = <b>${sci2(J)} J</b> = <b>${eVtxt(e)}</b> · ${WEXT}(${m.nom}) = ${w}</p>
        <p>${ec > 0 ? `${EC} = hν − ${WEXT} = <b>${eVtxt(ec)}</b> = ${sci2(ec * EV)} J · v = <b>${sci2(vitesse(ec), 2)} ${MS}</b> (la même pour tous)`
          : `hν < ${WEXT} : <b>aucun électron arraché</b>`}</p>
        <p>Électrons arrachés par seconde : <b>${ec > 0 ? `${etat.I} × 10<sup>15</sup>` : '0'}</b> ${ec > 0 ? '(un par photon)' : ''} ${window.BULLE ? BULLE.info('Dans le simulateur, chaque photon assez énergétique arrache un électron. En réalité, seule une partie des photons en arrache un, mais le nombre d\'électrons arrachés reste proportionnel au nombre de photons reçus.', 'Un électron par photon ?') : ''}</p>`;
    }
    function message() {
      if (etat.scene === 'hallwachs') {
        const uv = etat.lampe !== 'vis';
        if (etat.verre && etat.lampe !== 'vis') return C_.message('La plaque de verre absorbe les UV : les photons qui atteignent le zinc n\'ont pas assez d\'énergie, l\'électroscope reste chargé.');
        if (!uv) return C_.message('Lumière visible : aucun électron n\'est arraché, même avec une forte intensité. L\'électroscope reste chargé.');
        if (etat.signe > 0) return C_.message('Des électrons sont arrachés, mais la lame chargée positivement les rattire : l\'électroscope reste chargé.');
        if (etat.charge <= 0.02) return C_.message('L\'électroscope est déchargé : ses feuilles sont retombées. Recharge la lame pour recommencer.');
        return C_.message('Les photons UV arrachent des électrons à la lame de zinc : elle se décharge, les feuilles retombent.');
      }
      const ec = ecPlaque(), m = metal(etat.metal);
      if (etat.scene === 'graphe') return C_.message(`Droite de pente h : ${EC} = hν − ${WEXT}. Elle coupe l'axe des fréquences en ν<sub>s</sub> ; prolongée, l'axe des ${EC} en −${WEXT}.`);
      if (ec <= 0) return C_.message(`hν < ${WEXT} : un photon n'a pas assez d'énergie pour arracher un électron au ${m.nom}, quel que soit le nombre de photons.`);
      return C_.message('Chaque photon arrache un électron : tous les électrons ont la même énergie cinétique, donc la même vitesse.');
    }

    /* ============================================================
       RÉGLAGES
       ============================================================ */
    const curseur = $('curseur');
    function regler() {
      if (etat.regler === 'nu') {
        Object.assign(curseur, { min: NU_MIN / 1e15, max: NU_MAX / 1e15, step: 0.005 });
        curseur.value = etat.nu / 1e15;
        curseur.setAttribute('aria-label', 'Fréquence ν du rayonnement, en 10 puissance 15 hertz');
      } else {
        Object.assign(curseur, { min: 120, max: 1200, step: 1 });
        curseur.value = Math.round(lambdaNm(etat.nu));
        curseur.setAttribute('aria-label', 'Longueur d\'onde λ du rayonnement, en nanomètres');
      }
      spectre();
    }
    // bande de couleurs sous le curseur : IR, visible, UV dans le sens du curseur
    function spectre() {
      const n = 90, ls = [];
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n, l = etat.regler === 'nu' ? lambdaNm((NU_MIN + u * (NU_MAX - NU_MIN))) : 120 + u * 1080;
        ls.push(`<rect x="${f1(i / n * 100)}" y="0" width="${f1(100 / n + .3)}" height="10" fill="${teinte(l)}"/>`);
      }
      // le domaine de chaque bout du curseur (le visible se voit à ses couleurs)
      const [g, d] = etat.regler === 'nu' ? ['IR', 'UV'] : ['UV', 'IR'];
      $('spectre').innerHTML = `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${ls.join('')}</svg><span class="pho-spectre-z"><span>◀ ${g}</span><span>${d} ▶</span></span>`;
    }
    function lireCurseur() {
      const x = Number(curseur.value);
      etat.nu = etat.regler === 'nu' ? x * 1e15 : C / (x * 1e-9);
      etat.nu = Math.min(NU_MAX, Math.max(NU_MIN, etat.nu));
    }
    function majTextes() {
      // métaux : W_ext écrit seulement s'il est montré
      zone.querySelectorAll('[data-m]').forEach(b => {
        const m = metal(b.dataset.m);
        b.innerHTML = `${m.nom}${etat.wTrouver ? '' : `<small> ${fmt(m.w)} eV</small>`}`;
        b.setAttribute('aria-pressed', String(m.id === etat.metal));
      });
      zone.querySelectorAll('[data-rg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rg === etat.regler)));
      zone.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === etat.lampe)));
      zone.querySelectorAll('[data-sc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sc === etat.scene)));
      zone.querySelectorAll('[data-vit]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.vit === vit)));
      zone.querySelectorAll('[data-au]').forEach(c => { c.checked = !!etat.autres[c.dataset.au]; });
      $('verre').checked = etat.verre; $('wt').checked = etat.wTrouver;
      zone.querySelector('[data-r="hallwachs"]').hidden = etat.scene !== 'hallwachs';
      zone.querySelector('[data-r="plaque"]').hidden = etat.scene === 'hallwachs';
      zone.querySelector('[data-r="graphe"]').hidden = etat.scene !== 'graphe';
      $('anim').hidden = etat.scene === 'graphe';
      $('pause').textContent = pause ? '▶ Lecture' : '⏸ Pause';
      $('pas').hidden = !pause;
      const l = lambdaNm(etat.nu);
      $('nomCurseur').innerHTML = etat.regler === 'nu' ? 'Fréquence' : 'Longueur d\'onde';
      const nuT = `ν = ${fmt(+(etat.nu / 1e15).toFixed(3))} × 10<sup>15</sup> Hz`, lT = `λ = ${Math.round(l)} nm`;
      $('valCurseur').innerHTML = etat.regler === 'nu' ? nuT : lT;
      $('autreCurseur').innerHTML = `soit ${etat.regler === 'nu' ? lT : nuT} · ${nomDomaine(l)}`;
      const vI = zone.querySelector('[data-v="I"]'); if (vI) vI.innerHTML = `${etat.I} × 10<sup>15</sup> par seconde`;
      const vIh = zone.querySelector('[data-v="Ih"]'); if (vIh) vIh.textContent = String(etat.Ih);
    }

    // après chaque réglage : textes, figure, valeurs, défis
    function maj(o) {
      o = o || {};
      if (o.reinit) { photons = []; electrons = []; eclats = []; attente = 0; }
      compte = { photons: 0, electrons: 0 };
      majTextes();
      if (o.fond !== false) dessinerFond();
      if (pause) figer(); else dessinerDyn();
      valeurs(); message();
      if (o.stable) noterStable();
      verifier();
    }
    // à l'arrêt (ou moins d'animations) : le flux est recalculé et figé
    function figer() {
      photons = []; electrons = []; eclats = []; attente = 0;
      for (let i = 0; i < 24; i++) avancer(0.05, false);
      dessinerDyn();
    }
    // un état stable de la plaque (fin d'un geste) : pour les observations 3 et 4
    function noterStable() {
      if (etat.scene !== 'plaque') return;
      histo.push({ metal: etat.metal, nu: etat.nu, I: etat.I, ec: ecPlaque() });
      if (histo.length > 60) histo.shift();
    }

    curseur.addEventListener('input', () => { lireCurseur(); maj({ fond: true }); });
    curseur.addEventListener('change', () => { noterStable(); verifier(); });
    const pas = sens => {
      if (etat.regler === 'nu') etat.nu = Math.min(NU_MAX, Math.max(NU_MIN, etat.nu + sens * 0.005e15));
      else etat.nu = C / (Math.min(1200, Math.max(120, Math.round(lambdaNm(etat.nu)) - sens)) * 1e-9);
      regler(); maj({ stable: true });
    };
    PHO.repeter($('moins'), () => pas(-1));
    PHO.repeter($('plus'), () => pas(1));
    const regs = PHO.lierReglages(zone, { I: { aff: v => `${v} × 10<sup>15</sup> par seconde` }, Ih: { aff: v => String(v) } }, v => { etat.I = v.I; etat.Ih = v.Ih; maj({ fond: false }); });
    zone.querySelector('[data-r="I"]').addEventListener('change', () => { noterStable(); verifier(); });
    zone.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { etat.metal = b.dataset.m; maj({ reinit: true, stable: true }); }; });
    zone.querySelectorAll('[data-rg]').forEach(b => { b.onclick = () => { etat.regler = b.dataset.rg; regler(); maj({ fond: false }); }; });
    zone.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { etat.lampe = b.dataset.l; maj({ reinit: true }); }; });
    zone.querySelectorAll('[data-a="charger"] button').forEach(b => { b.onclick = () => { etat.signe = +b.dataset.ch; etat.charge = 1; maj({ reinit: true }); }; });
    zone.querySelectorAll('[data-sc]').forEach(b => { b.onclick = () => scene(b.dataset.sc); });
    zone.querySelectorAll('[data-vit]').forEach(b => { b.onclick = () => { vit = +b.dataset.vit; majTextes(); }; });
    zone.querySelectorAll('[data-au]').forEach(c => { c.onchange = () => { etat.autres[c.dataset.au] = c.checked; maj(); }; });
    $('verre').onchange = () => { etat.verre = $('verre').checked; maj({ reinit: true }); };
    $('wt').onchange = () => { etat.wTrouver = $('wt').checked; maj(); };
    $('pause').onclick = () => { pause = !pause; majTextes(); if (!pause) dernier = 0; };
    $('pas').onclick = () => { for (let i = 0; i < 10; i++) avancer(0.04, true); dessinerDyn(); valeurs(); message(); verifier(); };
    function scene(sc) {
      etat.scene = sc;
      if (sc === 'hallwachs' || sc === 'plaque') C_.onglet('reg');
      maj({ reinit: true, stable: true });
    }

    /* ============================================================
       DÉFIS « À ESSAYER »
       ============================================================ */
    const mettre = o => {
      Object.assign(etat, o);
      if (o.I != null) regs.mettre('I', o.I);
      if (o.Ih != null) regs.mettre('Ih', o.Ih);
      regler();
      maj({ reinit: true, stable: true });
    };
    const ilYa = f => histo.slice(0, -1).some(f);
    const LISTE = [
      { t: 'Expérience de Hallwachs : décharge l\'électroscope en éclairant la lame de zinc chargée négativement.',
        ok: () => etat.signe < 0 && etat.charge < .25,
        preparer: () => mettre({ scene: 'hallwachs', lampe: 'vis', verre: false, signe: -1, charge: 1 }) },
      { t: 'Interpose une plaque de verre devant la lampe à vapeur de mercure. Que se passe-t-il ? Pourquoi ?',
        ok: () => etat.verreVu && etat.repVerre,
        preparer: () => mettre({ scene: 'hallwachs', lampe: 'hg', verre: false, signe: -1, charge: 1 }) },
      { t: 'Observation 1 : sous la fréquence seuil, aucun électron n\'est arraché, même avec l\'intensité maximale.',
        ok: () => etat.scene === 'plaque' && ecPlaque() <= 0 && etat.I === 10 && compte.photons >= 6,
        preparer: () => mettre({ scene: 'plaque', metal: 'zn', nu: 0.6e15, I: 3 }) },
      { t: 'Observation 2 : au-dessus de la fréquence seuil, des électrons sont arrachés, tous avec la même vitesse.',
        ok: () => etat.scene === 'plaque' && ecPlaque() > 0 && compte.electrons >= 5,
        preparer: () => mettre({ scene: 'plaque', metal: 'cs', nu: 0.4e15, I: 5 }) },
      { t: 'Observation 3 : au-dessus du seuil, augmente la fréquence sans changer l\'intensité : la vitesse des électrons augmente, leur nombre ne change pas.',
        ok: () => { const c = histo[histo.length - 1]; return etat.scene === 'plaque' && c && c.ec > 0 && ilYa(p => p.metal === c.metal && p.I === c.I && p.ec > 0 && c.nu >= p.nu * 1.08); },
        preparer: () => mettre({ scene: 'plaque', metal: 'zn', nu: 1.2e15, I: 5 }) },
      { t: 'Observation 4 : au-dessus du seuil, augmente l\'intensité sans changer la fréquence : les électrons sont plus nombreux, leur vitesse ne change pas.',
        ok: () => { const c = histo[histo.length - 1]; return etat.scene === 'plaque' && c && c.ec > 0 && ilYa(p => p.metal === c.metal && Math.abs(p.nu - c.nu) < 1e-3 * c.nu && p.ec > 0 && c.I >= p.I + 2); },
        preparer: () => mettre({ scene: 'plaque', metal: 'zn', nu: 1.3e15, I: 2 }) },
      { t: `Trouve la fréquence seuil du zinc : règle le rayonnement pour que les électrons sortent presque sans vitesse (${EC} < 0,10 eV).`,
        ok: () => etat.scene !== 'hallwachs' && etat.metal === 'zn' && ecPlaque() > 0 && ecPlaque() < .1,
        preparer: () => mettre({ scene: 'plaque', metal: 'zn', nu: 0.75e15, I: 5, wTrouver: true }) },
      { t: `Retrouve ${WEXT} = hν<sub>s</sub> : sur le graphique du zinc (${WEXT} à trouver), lis ν<sub>s</sub>, puis calcule ${WEXT} en eV (h = 6,63 × 10<sup>−34</sup> J·s ; 1 eV = 1,60 × 10<sup>−19</sup> J).`,
        ok: () => etat.wTrouve,
        preparer: () => mettre({ scene: 'graphe', metal: 'zn', nu: 1.6e15, wTrouver: true }) },
    ];
    let D = null;
    D = PHO.defis($('defis'), LISTE, {
      bilan: '<p><b>Tous les défis sont réussis.</b> Ouvre le Bilan pour retenir l\'essentiel.</p>',
      apres(i, z) {
        // défi 2 : la question sur la plaque de verre
        if (i === 1 && !etat.repVerre) {
          const q = PHO.el('div', 'pho-defi-q');
          z.appendChild(q);
          PHO.question(q, { parties: [{ type: 'choix', q: 'Pourquoi la plaque de verre arrête-t-elle l\'effet ?', melanger: false, colonne: true,
            options: [PHO.o('uv', 'Le verre absorbe les UV : les photons visibles qui passent n\'ont pas assez d\'énergie pour arracher un électron au zinc.'),
              PHO.o('int', 'Le verre diminue l\'intensité de la lumière : il n\'y a plus assez de photons.'),
              PHO.o('el', 'Le verre arrête les électrons arrachés au zinc.')], bonne: 'uv',
            indices: { int: 'Même une lumière visible très intense ne décharge pas l\'électroscope : ce n\'est pas une question de nombre de photons.', el: 'Le verre est entre la lampe et le zinc : il agit sur la lumière, pas sur les électrons.' },
            solution: '<p>Seuls les photons UV ont une énergie supérieure à W<sub>ext</sub>(zinc) ; le verre les absorbe.</p>' }] },
          { fin(p) { etat.repVerre = true; verifier(); } }, 'cours');
        }
        // défi 8 : W_ext du zinc, à calculer
        if (i === 7 && !etat.wTrouve) {
          const q = PHO.el('div', 'pho-defi-q');
          z.appendChild(q);
          PHO.question(q, { parties: [{ type: 'nombre', q: '', label: `${WEXT}(zinc) =`, valeur: W_ZN, unite: 'eV', rel: .03, calc: true, signe: false,
            diag: v => (proche(v, W_ZN * EV, .05) ? 'Tu as la valeur en joules : divise par 1,60 × 10<sup>−19</sup> pour l\'avoir en eV.'
              : v > 5e14 ? 'C\'est une fréquence : multiplie ν<sub>s</sub> par h pour avoir W<sub>ext</sub> en J, puis convertis en eV.'
                : `Lis ν<sub>s</sub> à l'intersection de la droite et de l'axe des fréquences (≈ 1,04 × 10<sup>15</sup> Hz), puis ${WEXT} = h × ν<sub>s</sub>.`),
            solution: PHO.demo([`${WEXT} = h × ν<sub>s</sub>`, '= 6,63 × 10<sup>−34</sup> × 1,04 × 10<sup>15</sup>', '≈ 6,9 × 10<sup>−19</sup> J', `= ${fr('6,9 × 10<sup>−19</sup>', '1,60 × 10<sup>−19</sup>')} eV ≈ 4,3 eV`]) }] },
          { fin() { etat.wTrouve = true; verifier(); } }, 'cours');
        }
        // défi 7 réussi : la valeur trouvée
        if (i === 6 && D && D.faits[6]) z.insertAdjacentHTML('beforeend', `<p class="pho-p">ν<sub>s</sub>(zinc) = ${WEXT} / h ≈ 1,04 × 10<sup>15</sup> Hz (λ<sub>s</sub> ≈ 288 nm, dans les UV).</p>`);
      },
    });
    function verifier() {
      if (etat.scene === 'hallwachs' && etat.lampe === 'hg' && etat.verre && etat.signe < 0 && etat.charge > .3) etat.verreVu = true;
      D.verifier(etat);
    }

    /* ============================================================
       QUESTIONS : le modèle ondulatoire face aux observations
       ============================================================ */
    const QUESTIONS = [
      { parties: [
        { type: 'choix', q: 'Pour le modèle ondulatoire, une onde lumineuse apporte une énergie qui augmente avec son <b>intensité</b>. Que prévoyait ce modèle pour une lumière rouge <b>très intense</b> sur du zinc ?', melanger: false, colonne: true,
          options: [PHO.o('oui', 'Des électrons finissent par être arrachés : l\'énergie apportée devient suffisante.'), PHO.o('non', 'Aucun électron n\'est arraché.')], bonne: 'oui',
          indice: 'Dans le modèle ondulatoire, il suffit d\'apporter assez d\'énergie, quelle que soit la couleur de la lumière.', solution: '<p>Le modèle ondulatoire prévoit des électrons arrachés si la lumière est assez intense.</p>' },
        { type: 'choix', q: 'Essaie dans le simulateur (plaque de zinc, lumière rouge, intensité maximale). Qu\'observe-t-on ?', melanger: false, colonne: true,
          options: [PHO.o('rien', 'Aucun électron, quelle que soit l\'intensité.'), PHO.o('peu', 'Quelques électrons, lents.'), PHO.o('bcp', 'Beaucoup d\'électrons.')], bonne: 'rien',
          indice: 'Règle λ ≈ 650 nm et l\'intensité à 10 : regarde la plaque.', solution: '<p>Sous la fréquence seuil, aucun électron : le modèle ondulatoire est en échec.</p>' }] },
      { parties: [
        { type: 'choix', q: 'Pour le modèle ondulatoire, une lumière plus intense devrait arracher des électrons <b>plus rapides</b>. Qu\'observe-t-on quand on augmente l\'intensité (au-dessus du seuil) ?', melanger: false, colonne: true,
          options: [PHO.o('nb', 'Les électrons sont plus nombreux, leur vitesse ne change pas.'), PHO.o('v', 'Les électrons sont plus rapides.'), PHO.o('les2', 'Ils sont plus nombreux et plus rapides.')], bonne: 'nb',
          indices: { v: 'Regarde la longueur des vecteurs vitesse quand tu changes l\'intensité : elle ne change pas.', les2: 'La longueur des vecteurs vitesse (et v affichée) ne change pas.' },
          solution: '<p>Seul le nombre d\'électrons augmente (observation 4).</p>' }] },
      { parties: [
        { type: 'choix', q: 'Comment Einstein (1905) explique-t-il ces observations ?', melanger: false, colonne: true,
          options: [PHO.o('ph', 'La lumière est faite de photons d\'énergie hν ; un photon arrache un électron si son énergie est suffisante.'),
            PHO.o('acc', 'L\'électron accumule l\'énergie de l\'onde jusqu\'à pouvoir s\'échapper.'),
            PHO.o('int', 'L\'énergie d\'un photon augmente avec l\'intensité de la lumière.')], bonne: 'ph',
          indices: { acc: 'C\'est l\'idée du modèle ondulatoire : elle ne marche pas sous le seuil.', int: 'L\'intensité fixe le nombre de photons ; l\'énergie d\'un photon, hν, ne dépend que de la fréquence.' },
          solution: '<p>L\'énergie arrive par paquets hν (photons) : sous le seuil, aucun photon n\'a assez d\'énergie, quel que soit leur nombre.</p>' }] },
      { parties: [
        { type: 'choix', q: 'Pourquoi le nombre d\'électrons arrachés ne dépend-il pas de la fréquence (au-dessus du seuil) ?', melanger: false, colonne: true,
          options: [PHO.o('un', 'Un photon arrache au plus un électron : ce nombre est fixé par le nombre de photons, donc par l\'intensité.'),
            PHO.o('lent', 'Les électrons rapides sont moins nombreux.'), PHO.o('nu', 'La fréquence ne change pas l\'énergie des photons.')], bonne: 'un',
          indices: { nu: 'E = hν : l\'énergie d\'un photon augmente avec la fréquence (c\'est la vitesse des électrons qui change).', lent: 'Le simulateur montre le même nombre d\'électrons, quelle que soit leur vitesse.' },
          solution: '<p>Le surplus d\'énergie hν − W<sub>ext</sub> devient de l\'énergie cinétique : la fréquence change la vitesse, pas le nombre.</p>' }] },
      { parties: [
        { type: 'nombre', q: 'Du potassium (W<sub>ext</sub> = 2,29 eV) est éclairé à λ = 400 nm, soit hν = 3,11 eV. Calcule E<sub>c</sub>, puis vérifie avec le simulateur.', label: 'E<sub>c</sub> =', valeur: 3.11 - 2.29, unite: 'eV', tol: .02, signe: false,
          diag: v => (proche(v, 3.11 + 2.29, .02) ? 'E<sub>c</sub> = hν − W<sub>ext</sub> : on soustrait.' : 'E<sub>c</sub> = hν − W<sub>ext</sub>.'),
          solution: PHO.demo(['E<sub>c</sub> = hν − W<sub>ext</sub>', '= 3,11 − 2,29', '= 0,82 eV']) }] },
    ];
    let iq = 0;
    function poserQuestion() {
      const z = $('questions');
      z.innerHTML = `<p class="pho-lab">Question ${iq + 1} / ${QUESTIONS.length}</p><div data-a="qz"></div><div class="er-actions" data-a="qs"></div>`;
      PHO.question(z.querySelector('[data-a="qz"]'), QUESTIONS[iq], { fin() {
        const s = z.querySelector('[data-a="qs"]');
        s.innerHTML = iq < QUESTIONS.length - 1 ? '<button type="button" class="btn-primary">Question suivante →</button>' : '<p class="pho-p"><b>Toutes les questions sont faites.</b></p><button type="button" class="btn-secondary">↺ Recommencer</button>';
        s.querySelector('button').onclick = () => { iq = iq < QUESTIONS.length - 1 ? iq + 1 : 0; poserQuestion(); };
        setTimeout(() => s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80);
      } }, 'cours');
    }
    poserQuestion();

    /* ============================================================
       ANIMATION
       ============================================================ */
    let dernier = 0;
    function boucle(t) {
      requestAnimationFrame(boucle);
      if (pause || etat.scene === 'graphe' || document.hidden) { dernier = 0; return; }
      const dt = dernier ? Math.min(.05, (t - dernier) / 1000) : 0;
      dernier = t;
      if (!dt) return;
      const q0 = etat.charge;
      avancer(dt * vit, true);
      dessinerDyn();
      // valeurs : seulement quand elles changent (charge de l'électroscope) ou de temps en temps
      if (Math.round(q0 * 100) !== Math.round(etat.charge * 100)) { valeurs(); message(); }
      verifier();
    }

    // la figure suit la taille de son cadre
    let tailleW = 0, tailleH = 0;
    const suivre = () => {
      if (fig.clientWidth === tailleW && fig.clientHeight === tailleH) return;
      tailleW = fig.clientWidth; tailleH = fig.clientHeight;
      photons = []; electrons = []; eclats = [];
      construireSvg();
      if (pause) figer();
    };
    if (window.ResizeObserver) new ResizeObserver(suivre).observe(fig); else addEventListener('resize', suivre);
    regler();
    suivre();
    maj({ stable: true });
    requestAnimationFrame(boucle);
    // pour vérifier l'application (tests)
    PHO.simEtat = etat; PHO.simMettre = mettre; PHO.simDefis = D;
  }

  PHO.simPhotons = simPhotons;
})();
