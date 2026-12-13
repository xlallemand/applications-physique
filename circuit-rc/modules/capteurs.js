/* ============================================================
   Animation « capteurs capacitifs » (module 2), sur un écran.
   Quatre capteurs (boutons au-dessus de la figure) ; pour chacun, S, ℓ, ε et C = εS/ℓ en direct,
   et ce que « voit » le circuit de mesure : la charge de C à travers R = 1,0 MΩ, de durée
   caractéristique τ = RC (comparée à celle du capteur au repos).
     - Remplissage : deux plaques verticales dans une cuve (hauteur 1,0 m, largeur 10 cm, écart 1,0 cm) ;
       le liquide (eau, éthanol, huile) remplace l'air sur la hauteur x : deux condensateurs en parallèle,
       C = ε₀ w [εr x + (H − x)] / ℓ ; graphique C = f(x) ; le niveau se règle au doigt ou au curseur ;
     - Écran tactile : grille de 4 lignes × 6 colonnes ; le doigt (surface S, à travers le verre
       d'épaisseur ℓ, εr = 7) ajoute la capacité ε S / ℓ au nœud touché (et un peu aux voisins) ;
       un appui est détecté si l'écart dépasse 0,5 pF ; un gant épais ajoute 3 mm (ε moyenne : 3 ε₀) ;
     - Clavier : armature mobile sous la touche, écart ℓ = 3,0 mm au repos, enfoncement jusqu'à 2,5 mm,
       surface S réglable ; graphique C = f(ℓ) ; touche détectée si C dépasse 1,5 fois la valeur au repos ;
     - Humidité du sol : deux électrodes (S = 4,0 cm², ℓ = 5,0 mm) dans la terre, εr = 3 + 0,55 θ
       (θ : teneur en eau en %, modèle linéaire simplifié) ; graphique C = f(θ) ;
     - Accéléromètre MEMS d'un smartphone : un capteur par axe du téléphone (x : petit côté, y : grand côté) ;
       une masse mobile, tenue par des ressorts, porte des doigts placés entre deux électrodes fixes
       (S = 0,20 mm², écart ℓ0 = 2,0 µm au repos) ; la composante de g le long de l'axe déplace la masse de
       D = 0,80 µm × (composante / g) : ℓ1 = ℓ0 + D, ℓ2 = ℓ0 − D, C1 et C2 changent en sens opposés ;
       le téléphone compare C2 − C1 sur les deux axes : affichage portrait ou paysage. On incline le
       téléphone au doigt (ou au curseur, ou bouton « Basculer ») : la masse et les doigts mobiles bougent.
   Graphiques de la charge vue par le circuit de mesure : l'échelle des temps est fixe pour chaque capteur
   (4 τ de la plus grande capacité possible), la courbe du capteur au repos (tirets) ne bouge pas, celle de
   la mesure se déplace. Remplissage : même échelle de C pour les trois liquides (celle de l'eau).
   Défis (dans n'importe quel ordre) : doubler C en changeant seulement S, seulement ℓ, seulement ε ;
   trouver la hauteur de liquide à partir de C ; faire détecter un appui à un nœud donné ;
   l'appui avec un gant épais n'est pas détecté.
   Mouvement réduit : le remplissage automatique va directement à la valeur finale.
   CRC.simCapteurs(zone)   construit la page (cadre CRC.cadre, défis CRC.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const CRC = window.CRC;
  const NB = '\u00a0';
  const { fmt, cs, fr, COUL, txt, f1, POLICE, ENCRE, ENCRE2, ENCRE3 } = CRC;
  const E0 = 8.85e-12, RMES = 1e6;
  const LIQ = { eau: ['eau', 80], ethanol: ['éthanol', 25], huile: ['huile', 3] };
  const CUVE = { H: 1.0, w: 0.10, l: 0.010 };
  const TACT = { L: 4, Cc: 6, C0: 1.0e-12, er: 7, seuil: 0.5e-12 };
  const CLAV = { l0: 3e-3 };
  const HUM = { S: 4e-4, l: 5e-3 };
  const MEMS = { S: 2e-7, l0: 2e-6, D: .8e-6 };
  // capacité écrite avec le préfixe qui convient : pF ou nF
  const capa = C => (C < 1e-9 ? `${cs(C * 1e12, 3)}${NB}pF` : `${cs(C * 1e9, 3)}${NB}nF`);
  const duree = t => (t < 1e-3 ? `${cs(t * 1e6, 3)}${NB}µs` : `${cs(t * 1e3, 3)}${NB}ms`);
  const etiq = (x, y, s, o) => txt(x, y, s, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ');
  const fleche = (x1, y1, x2, y2, c, o) => CRC.fl(x1, y1, x2, y2, c, o);

  function simCapteurs(zone) {
    const bilanHTML = `<div class="crc-bilan">
      <div class="cle"><p>Capacité d'un condensateur plan (relation fournie)${NB}: <span class="crc-nobr">C${NB}=${NB}${fr('ε S', 'ℓ')}</span>. C augmente avec la surface S des armatures et avec la permittivité ε de l'isolant ; elle diminue quand la distance ℓ augmente.</p></div>
      <div class="cle"><p>Un <b>capteur capacitif</b> traduit une grandeur en variation de C${NB}: niveau d'un liquide et humidité (ε), toucher sur un écran (le doigt ajoute une capacité au nœud), touche de clavier, déplacement, pression, accéléromètre MEMS (ℓ).</p></div>
      <div class="cle"><p>Le <b>circuit de mesure</b> charge le condensateur à travers une résistance R et mesure la durée de la charge, liée à <span class="crc-nobr">τ${NB}=${NB}RC</span>${NB}: il en déduit C, donc la grandeur mesurée.</p></div></div>`;
    const C_ = CRC.cadre(zone, {
      badge: 'MODULE 2 · ANIMATION', titre: 'Capteurs capacitifs', cls: 'crc-capt',
      bande: `<div class="crc-seg" data-a="capteurs" role="group" aria-label="Capteur">${[['cuve', 'Remplissage'], ['tact', 'Écran tactile'], ['clav', 'Clavier'], ['hum', 'Humidité'], ['mems', 'Accéléromètre']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'cuve'}">${n}</button>`).join('')}</div>`,
      bas: '<div class="crc-bande" data-a="valeurs" aria-live="polite"></div><div class="crc-bande" data-a="mesure"></div>',
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<div data-c="cuve">
            ${CRC.reglage({ id: 'x', nom: 'Hauteur de liquide x', min: 0, max: 1, pas: .01, val: .3 })}
            <span class="crc-lab">Liquide</span><div class="crc-seg" data-a="liq">${Object.keys(LIQ).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 'eau'}">${LIQ[k][0]} (ε<sub>r</sub>${NB}=${NB}${LIQ[k][1]})</button>`).join('')}</div>
            <div class="crc-anim-ctrl"><button type="button" class="btn-secondary" data-a="remplir">Remplir</button><button type="button" class="btn-secondary" data-a="vider">Vider</button></div>
            <p class="crc-p crc-petit">Glisse le doigt sur la cuve pour régler le niveau. Le liquide remplace l'air entre les plaques : deux condensateurs côte à côte.</p></div>
          <div data-c="tact">
            ${CRC.reglage({ id: 'sd', nom: 'Surface de contact du doigt S', min: 20, max: 100, pas: 5, val: 50 })}
            ${CRC.reglage({ id: 'lv', nom: 'Épaisseur du verre ℓ', min: .3, max: 2, pas: .1, val: 1 })}
            <label class="crc-cocher"><input type="checkbox" data-a="gant"> Gant épais (3 mm de tissu en plus)</label>
            <p class="crc-p crc-petit">Touche l'écran sur la figure. Le doigt, conducteur, forme un condensateur avec l'électrode du nœud, à travers le verre.</p></div>
          <div data-c="clav">
            ${CRC.reglage({ id: 'd', nom: 'Enfoncement de la touche', min: 0, max: 2.5, pas: .1, val: 0 })}
            ${CRC.reglage({ id: 'sc', nom: 'Surface des armatures S', min: .5, max: 2, pas: .1, val: 1 })}
            <p class="crc-p crc-petit">Appuie sur la touche (glisse-la vers le bas) : l'armature mobile se rapproche de l'armature fixe.</p></div>
          <div data-c="hum">
            ${CRC.reglage({ id: 'th', nom: 'Teneur en eau du sol θ', min: 0, max: 40, pas: 1, val: 10 })}
            <p class="crc-p crc-petit">L'eau a une grande permittivité (ε<sub>r</sub>${NB}≈${NB}80) : plus la terre est humide, plus la permittivité de l'isolant entre les électrodes est grande.</p></div>
          <div data-c="mems">
            ${CRC.reglage({ id: 'al', nom: 'Inclinaison du téléphone α', min: -90, max: 90, pas: 1, val: 0 })}
            <div class="crc-anim-ctrl"><button type="button" class="btn-secondary" data-a="basculer">Basculer</button></div>
            <p class="crc-p crc-petit">Fais tourner le téléphone au doigt. Dans chaque accéléromètre, une masse mobile, tenue par des ressorts, porte des doigts placés entre deux électrodes fixes : deux condensateurs C<sub>1</sub> et C<sub>2</sub>. Le poids déplace la masse le long de l'axe : un écart ℓ diminue, l'autre augmente.</p></div>
          <p class="crc-p"><b>Relation fournie :</b> C${NB}=${NB}εS${NB}/${NB}ℓ, avec ε${NB}=${NB}ε<sub>r</sub>${NB}ε<sub>0</sub> et ε<sub>0</sub>${NB}=${NB}8,85${NB}×${NB}10<sup>−12</sup>${NB}F·m<sup>−1</sup>.</p>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;

    /* ---------- état ---------- */
    const st = { capt: 'cuve', x: .3, liq: 'eau', sd: 50, lv: 1, gant: false, doigt: null, d: 0, sc: 1, th: 10, al: 0, anim: null, rep: null };
    const R = CRC.lierReglages(zone, {
      x: { aff: v => `${fmt(v, 2)}${NB}m` }, sd: { aff: v => `${fmt(v)}${NB}mm<sup>2</sup>` }, lv: { aff: v => `${fmt(v, 1)}${NB}mm` },
      d: { aff: v => `${fmt(v, 1)}${NB}mm` }, sc: { aff: v => `${fmt(v, 1)}${NB}cm<sup>2</sup>` }, th: { aff: v => `${fmt(v)}${NB}%` },
      al: { aff: v => `${fmt(v)}°` },
    }, v => { Object.assign(st, v); arreter(); maj(); });
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
    function choisirCapteur(k) {
      st.capt = k; presser('capteurs', k);
      zone.querySelectorAll('[data-c]').forEach(d => { d.hidden = d.dataset.c !== k; });
      C_.message('');                    // le message du capteur précédent (gant…) ne le concerne plus
      arreter(); maj();
    }
    $('capteurs').querySelectorAll('button').forEach(b => { b.onclick = () => choisirCapteur(b.dataset.k); });
    $('liq').querySelectorAll('button').forEach(b => { b.onclick = () => { st.liq = b.dataset.k; presser('liq', st.liq); maj(); }; });
    zone.querySelector('[data-a="gant"]').addEventListener('change', e => { st.gant = e.target.checked; maj(); });
    // remplir ou vider la cuve en quelques secondes (mouvement réduit : tout de suite)
    function versNiveau(cible) {
      arreter();
      if (CRC.reduit()) { st.x = cible; R.mettre('x', cible); maj(); return; }
      let t0 = null; const x0 = st.x;
      const pas = t => {
        if (t0 == null) t0 = t;
        const k = Math.min(1, (t - t0) / (Math.abs(cible - x0) * 4000 + 1));
        st.x = x0 + (cible - x0) * k; R.mettre('x', +st.x.toFixed(2)); st.x = x0 + (cible - x0) * k; maj();
        if (k < 1) st.anim = requestAnimationFrame(pas); else st.anim = null;
      };
      st.anim = requestAnimationFrame(pas);
    }
    function arreter() { if (st.anim) cancelAnimationFrame(st.anim); st.anim = null; }
    $('remplir').onclick = () => versNiveau(1);
    $('vider').onclick = () => versNiveau(0);
    // téléphone : basculer de portrait à paysage (ou l'inverse) en une seconde
    $('basculer').onclick = () => {
      arreter();
      const a0 = st.al, cible = Math.abs(a0) < 45 ? 90 : 0;
      if (CRC.reduit()) { st.al = cible; R.mettre('al', cible); maj(); return; }
      let t0 = null;
      const pas = t => {
        if (t0 == null) t0 = t;
        const k = Math.min(1, (t - t0) / 1000), e = k * k * (3 - 2 * k);
        st.al = Math.round(a0 + (cible - a0) * e); R.mettre('al', st.al); maj();
        if (k < 1) st.anim = requestAnimationFrame(pas); else st.anim = null;
      };
      st.anim = requestAnimationFrame(pas);
    };

    /* ---------- physique : S, ℓ, ε et C du capteur choisi (et C au repos) ---------- */
    function grandeurs() {
      if (st.capt === 'cuve') {
        const er = LIQ[st.liq][1], S = CUVE.w * CUVE.H;
        const C = E0 * CUVE.w * (er * st.x + (CUVE.H - st.x)) / CUVE.l;
        return { S, l: CUVE.l, er: (er * st.x + (CUVE.H - st.x)) / CUVE.H, C, C0: E0 * S / CUVE.l, moy: true };
      }
      if (st.capt === 'tact') {
        const S = st.sd * 1e-6, l = (st.lv + (st.gant ? 3 : 0)) * 1e-3, er = st.gant ? 3 : TACT.er;
        // C : nœud le plus touché (capacité au repos + part de la capacité du doigt)
        const g = { S, l, er, C0: TACT.C0, Cd: E0 * er * S / l };
        let m = 0;
        for (let i = 0; i < TACT.L; i++) for (let j = 0; j < TACT.Cc; j++) m = Math.max(m, ecartNoeud(i, j, g));
        g.C = TACT.C0 + m;
        return g;
      }
      if (st.capt === 'clav') {
        const S = st.sc * 1e-4, l = CLAV.l0 - st.d * 1e-3;
        return { S, l, er: 1, C: E0 * S / l, C0: E0 * S / CLAV.l0 };
      }
      if (st.capt === 'mems') {
        // composantes de g dans le repère du téléphone (x : petit côté, y : grand côté, vers le bas du téléphone)
        const a = st.al * Math.PI / 180, mx = axeMems(Math.sin(a)), my = axeMems(Math.cos(a));
        return { S: MEMS.S, l: MEMS.l0, er: 1, C: my.C2, C0: E0 * MEMS.S / MEMS.l0, mx, my, portrait: Math.abs(my.d) >= Math.abs(mx.d) };
      }
      const er = 3 + .55 * st.th;
      return { S: HUM.S, l: HUM.l, er, C: E0 * er * HUM.S / HUM.l, C0: E0 * 3 * HUM.S / HUM.l };
    }
    // un axe de l'accéléromètre : la masse avance de D vers l'électrode 2 (k : composante de g / g)
    function axeMems(k) {
      const D = MEMS.D * k, l1 = MEMS.l0 + D, l2 = MEMS.l0 - D, C1 = E0 * MEMS.S / l1, C2 = E0 * MEMS.S / l2;
      return { k, D, l1, l2, C1, C2, d: C2 - C1 };
    }
    // plus grande capacité possible du capteur : fixe l'échelle des temps du graphique de la mesure
    function cMax() {
      if (st.capt === 'cuve') return E0 * CUVE.w * LIQ.eau[1] * CUVE.H / CUVE.l;
      if (st.capt === 'tact') return TACT.C0 + E0 * TACT.er * 100e-6 / .3e-3;
      if (st.capt === 'clav') return E0 * 2e-4 / .5e-3;
      return E0 * (3 + .55 * 40) * HUM.S / HUM.l;
    }
    // écart de capacité de chaque nœud de l'écran tactile
    function ecartNoeud(i, j, g) {
      if (!st.doigt) return 0;
      const d2 = (st.doigt.fl - i) ** 2 + (st.doigt.fc - j) ** 2;
      return g.Cd * Math.exp(-d2 / .35);
    }
    function detecte(g) {
      if (!st.doigt) return null;
      let best = null;
      for (let i = 0; i < TACT.L; i++) for (let j = 0; j < TACT.Cc; j++) {
        const e = ecartNoeud(i, j, g);
        if (!best || e > best.e) best = { i, j, e };
      }
      return best && best.e >= TACT.seuil ? best : null;
    }

    /* ---------- petit graphique dans la figure ---------- */
    function mini(x, y, w, h, o) {
      const X = v => x + 34 + (v - o.x0) / (o.x1 - o.x0) * (w - 44), Y = v => y + h - 22 - v / o.y1 * (h - 58);
      let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="10" fill="#fff" stroke="${COUL.grille}"/>`;
      s += txt(x + 10, y + 15, o.titre, { t: 11.5, g: 800, c: ENCRE });
      for (let k = 0; k <= 4; k++) { const yy = Y(o.y1 * k / 4); s += `<line x1="${f1(X(o.x0))}" y1="${f1(yy)}" x2="${f1(X(o.x1))}" y2="${f1(yy)}" stroke="${COUL.grille}" stroke-width=".8"/>`; }
      s += fleche(X(o.x0), Y(0), X(o.x1) + 6, Y(0), ENCRE, { ep: 1.2, lt: 6 }) + fleche(X(o.x0), Y(0), X(o.x0), Y(o.y1) - 8, ENCRE, { ep: 1.2, lt: 6 });
      s += txt(X(o.x1), Y(0) + 15, o.xn, { t: 10.5, a: 'end' }) + txt(X(o.x0) + 6, Y(o.y1) - 8, o.yn, { t: 10.5 });
      if (o.legende) s += txt(x + w - 10, Y(o.y1) - 8, o.legende, { t: 10, a: 'end', c: ENCRE3 });
      s += txt(X(o.x0) - 4, Y(o.y1 / 2) + 4, o.fy(o.y1 / 2), { t: 9.5, a: 'end' }) + txt(X(o.x0) - 4, Y(o.y1) + 4, o.fy(o.y1), { t: 9.5, a: 'end' });
      (o.courbes || []).forEach(k => {
        let d = '';
        for (let i = 0; i <= 120; i++) { const v = o.x0 + (o.x1 - o.x0) * i / 120; d += (i ? ' L' : 'M') + f1(X(v)) + ' ' + f1(Y(Math.min(o.y1, k.f(v)))); }
        s += `<path d="${d}" fill="none" stroke="${k.coul}" stroke-width="${k.ep || 2.2}"${k.tirets ? ' stroke-dasharray="5 4"' : ''}/>`;
      });
      (o.reperes || []).forEach(r => { s += `<line x1="${f1(X(r.x))}" y1="${f1(Y(0))}" x2="${f1(X(r.x))}" y2="${f1(Y(o.y1))}" stroke="${r.coul || ENCRE2}" stroke-dasharray="3 3"/>` + txt(X(r.x), Y(0) + 15, r.t, { t: 10, a: 'middle', c: r.coul || ENCRE2, g: 800 }); });
      if (o.pt) s += `<circle cx="${f1(X(o.pt[0]))}" cy="${f1(Y(Math.min(o.y1, o.pt[1])))}" r="5" fill="${COUL.uC}" stroke="#fff" stroke-width="1.5"/>`;
      return s;
    }
    // ce que voit le circuit de mesure : u_C(t) pendant la charge à travers R, pour C et pour C au repos
    function grapheMesure(x, y, w, h, g) {
      // échelle des temps fixe : la courbe au repos (tirets) ne bouge pas, celle de la mesure se déplace
      const t1 = RMES * cMax() * 4;
      const ech = t1 < 1e-3 ? 1e6 : 1e3, un = t1 < 1e-3 ? 'µs' : 'ms';
      return mini(x, y, w, h, { titre: 'Circuit de mesure : charge à travers R', x0: 0, x1: t1 * ech, y1: 1.05, xn: `t (${un})`, yn: 'u/E', fy: v => fmt(+v.toFixed(2)),
        courbes: [{ f: t => 1 - Math.exp(-t / (RMES * g.C0 * ech)), coul: ENCRE3, tirets: true, ep: 1.6 }, { f: t => 1 - Math.exp(-t / (RMES * g.C * ech)), coul: COUL.uC }],
        reperes: [{ x: RMES * g.C * ech, t: 'τ', coul: COUL.uC }], legende: 'tirets : capteur au repos' });
    }

    /* ---------- dessins ---------- */
    let geo = null;
    function dessiner() {
      // projection (assets/projection.js) : repère réduit de k, textes et traits agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      const W = C_.fig.clientWidth / k, H = C_.fig.clientHeight / k;
      if (!W || !H) return;
      const large = W * k >= 600, g = grandeurs();
      // zone du capteur et zone des graphiques
      const zc = large ? { x: 0, y: 0, w: W * .5, h: H } : { x: 0, y: 0, w: W, h: H * .56 };
      const zg = large ? { x: W * .52, y: 0, w: W * .48, h: H } : { x: 0, y: H * .58, w: W, h: H * .42 };
      geo = { W, H, zc };
      let s = '';
      if (st.capt === 'mems') {
        s += dessinTelephone(zc, g) + dessinMems(zg, g, large);
        C_.fig.innerHTML = `<svg class="crc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria(g)}" font-family="${POLICE}">${s}</svg>`;
        return;
      }
      if (st.capt === 'cuve') s += dessinCuve(zc, g);
      else if (st.capt === 'tact') s += dessinTactile(zc, g);
      else if (st.capt === 'clav') s += dessinClavier(zc, g);
      else s += dessinHumidite(zc, g);
      // graphiques : C = f(grandeur) (sauf écran tactile), puis la charge vue par le circuit de mesure
      const deux = large && st.capt !== 'tact', hh = deux ? (zg.h - 8) / 2 : zg.h;
      if (st.capt !== 'tact') s += grapheC(zg.x, zg.y, zg.w, hh, g);
      if (st.capt === 'tact' || deux) s += grapheMesure(zg.x, deux ? zg.y + hh + 8 : zg.y, zg.w, hh, g);
      C_.fig.innerHTML = `<svg class="crc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria(g)}" font-family="${POLICE}">${s}</svg>`;
    }
    function aria(g) {
      if (st.capt === 'mems') return `Téléphone incliné de ${st.al} degrés, affichage ${g.portrait ? 'portrait' : 'paysage'} ; accéléromètres des axes x et y`;
      return `Capteur ${{ cuve: 'de niveau', tact: 'tactile', clav: 'de clavier', hum: 'd\'humidité' }[st.capt]} : C = ${capa(g.C).replace(NB, ' ')}`;
    }
    function grapheC(x, y, w, h, g) {
      if (st.capt === 'cuve') {
        // même échelle pour les trois liquides : celle de l'eau, la plus grande capacité
        const er = LIQ[st.liq][1], f = v => E0 * CUVE.w * (er * v + (CUVE.H - v)) / CUVE.l * 1e9, y1 = E0 * CUVE.w * LIQ.eau[1] * CUVE.H / CUVE.l * 1e9 * 1.08;
        return mini(x, y, w, h, { titre: `C = f(x) (${LIQ[st.liq][0]})`, x0: 0, x1: 1, y1, xn: 'x (m)', yn: 'C (nF)', fy: v => cs(v, 2), courbes: [{ f, coul: COUL.uC }], pt: [st.x, f(st.x)] });
      }
      if (st.capt === 'clav') {
        const f = l => E0 * st.sc * 1e-4 / (l * 1e-3) * 1e12, y1 = E0 * 2e-4 / .5e-3 * 1e12 * 1.05;
        return mini(x, y, w, h, { titre: 'C = f(ℓ)', x0: .5, x1: 3, y1, xn: 'ℓ (mm)', yn: 'C (pF)', fy: v => cs(v, 2), courbes: [{ f, coul: COUL.uC }], pt: [3 - st.d, f(3 - st.d)] });
      }
      const f = th => E0 * (3 + .55 * th) * HUM.S / HUM.l * 1e12, y1 = f(40) * 1.08;
      return mini(x, y, w, h, { titre: 'C = f(θ)', x0: 0, x1: 40, y1, xn: 'θ (%)', yn: 'C (pF)', fy: v => cs(v, 2), courbes: [{ f, coul: COUL.uC }], pt: [st.th, f(st.th)] });
    }
    // cuve : deux plaques verticales, liquide sur la hauteur x
    function dessinCuve(z, g) {
      const hC = Math.min(z.h - 70, 420), wC = Math.min(z.w - 120, hC * .75), x0 = z.x + Math.max(100, (z.w - wC) / 2 + 30), y0 = z.y + (z.h - hC) / 2 + 6;
      const yl = y0 + hC * (1 - st.x / CUVE.H), cx = x0 + wC / 2, ep = 10, gap = Math.max(26, wC * .16);
      geo.cuve = { x0, y0, wC, hC };
      let s = `<rect x="${f1(x0)}" y="${f1(yl)}" width="${f1(wC)}" height="${f1(y0 + hC - yl)}" fill="${COUL.liquide}" opacity=".75"/>`;
      s += `<path d="M${f1(x0)} ${f1(y0 - 8)} V${f1(y0 + hC)} H${f1(x0 + wC)} V${f1(y0 - 8)}" fill="none" stroke="${ENCRE}" stroke-width="3"/>`;
      // plaques (armatures) et fils vers le circuit de mesure
      [cx - gap / 2 - ep, cx + gap / 2].forEach((px, k) => {
        s += `<rect x="${f1(px)}" y="${f1(y0 + 6)}" width="${ep}" height="${f1(hC - 14)}" rx="2" fill="#8d8f94"/>`;
        s += `<path d="M${f1(px + ep / 2)} ${f1(y0 + 6)} V${f1(y0 - 22)} H${f1(k ? px + ep / 2 + 30 : px + ep / 2 - 30)}" fill="none" stroke="${ENCRE2}" stroke-width="2"/>`;
      });
      s += etiq(cx, y0 - 28, 'vers le circuit de mesure', { t: 11, a: 'middle', c: ENCRE2 });
      // hauteur x
      if (st.x > .03) s += fleche(x0 - 16, y0 + hC, x0 - 16, yl, COUL.E, { ep: 2, lt: 8, double: true }) + etiq(x0 - 22, (yl + y0 + hC) / 2 + 4, `x${NB}=${NB}${fmt(st.x, 2)}${NB}m`, { t: 12, a: 'end', c: COUL.E, g: 800 });
      if (st.x < .93) s += etiq(x0 + 8, Math.max(y0 + 16, yl - 8), 'air', { t: 11, c: ENCRE2 });
      if (st.x > .08) s += etiq(x0 + 8, y0 + hC - 8, LIQ[st.liq][0], { t: 11, c: ENCRE });
      return s;
    }
    // écran tactile : grille d'électrodes (lignes et colonnes), un nœud par croisement
    function dessinTactile(z, g) {
      const wE = Math.min(z.w - 30, (z.h - 40) * 1.45), hE = wE / 1.45, x0 = z.x + (z.w - wE) / 2, y0 = z.y + (z.h - hE) / 2;
      const px = j => x0 + wE * (j + .5) / TACT.Cc, py = i => y0 + hE * (i + .5) / TACT.L;
      geo.tact = { x0, y0, wE, hE, px, py };
      let s = `<rect x="${f1(x0 - 10)}" y="${f1(y0 - 10)}" width="${f1(wE + 20)}" height="${f1(hE + 20)}" rx="18" fill="#16181d"/><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(wE)}" height="${f1(hE)}" rx="8" fill="#eef1f6"/>`;
      for (let i = 0; i < TACT.L; i++) s += `<line x1="${f1(x0 + 6)}" y1="${f1(py(i))}" x2="${f1(x0 + wE - 6)}" y2="${f1(py(i))}" stroke="${COUL.moins}" stroke-width="3" opacity=".5"/>` + txt(x0 - 16, py(i) + 4, String(i + 1), { t: 11, a: 'middle', c: '#fff', g: 800 });
      for (let j = 0; j < TACT.Cc; j++) s += `<line x1="${f1(px(j))}" y1="${f1(y0 + 6)}" x2="${f1(px(j))}" y2="${f1(y0 + hE - 6)}" stroke="${COUL.plus}" stroke-width="3" opacity=".5"/>` + txt(px(j), y0 - 14, String(j + 1), { t: 11, a: 'middle', c: '#fff', g: 800 });
      const det = detecte(g);
      for (let i = 0; i < TACT.L; i++) for (let j = 0; j < TACT.Cc; j++) {
        const e = ecartNoeud(i, j, g), k = Math.min(1, e / 3e-12);
        s += `<circle cx="${f1(px(j))}" cy="${f1(py(i))}" r="${f1(7 + 9 * k)}" fill="${COUL.uC}" opacity="${f1(.18 + .7 * k)}"/>`;
        if (det && det.i === i && det.j === j) s += `<circle cx="${f1(px(j))}" cy="${f1(py(i))}" r="20" fill="none" stroke="${COUL.uC}" stroke-width="3"/>`;
      }
      if (st.doigt) {
        const fx = x0 + wE * (st.doigt.fc + .5) / TACT.Cc, fy = y0 + hE * (st.doigt.fl + .5) / TACT.L, r = 8 + Math.sqrt(st.sd) * 1.6;
        s += `<ellipse cx="${f1(fx)}" cy="${f1(fy)}" rx="${f1(r)}" ry="${f1(r * 1.2)}" fill="${st.gant ? '#6b5b4b' : '#e9b99a'}" opacity=".55" stroke="${st.gant ? '#3d3127' : '#b9805f'}" stroke-width="2"/>`;
      }
      s += etiq(x0 + wE / 2, y0 + hE + 34, st.doigt ? (det ? `Appui détecté : ligne ${det.i + 1}, colonne ${det.j + 1}` : 'Aucun appui détecté (écart de capacité trop petit)') : 'Touche l\'écran', { t: 13, a: 'middle', g: 800, c: det ? COUL.uC : ENCRE2 });
      return s;
    }
    // touche de clavier : armature mobile sous la touche, armature fixe en dessous
    function dessinClavier(z, g) {
      // k : px par mm ; de haut en bas : touche (46 px), tige (16), armature mobile, écart ℓ, armature fixe, socle, texte
      const w = Math.min(z.w * .62, 260), cx = z.x + z.w / 2, k = Math.max(12, Math.min(36, (z.h - 150) / 3)), base = z.y + Math.max(8, (z.h - 150 - 3 * k) / 2) + 78 + 3 * k;
      const yFixe = base, yMob = base - (CLAV.l0 * 1e3 - st.d) * k, ep = 8, larg = w * (.45 + .5 * (st.sc - .5) / 1.5);
      geo.clav = { cx, w, yMob, k, base };
      let s = `<rect x="${f1(cx - w / 2 - 20)}" y="${f1(base + ep)}" width="${f1(w + 40)}" height="18" rx="4" fill="#d9d4c7"/>`;
      s += `<rect x="${f1(cx - larg / 2)}" y="${f1(yFixe)}" width="${f1(larg)}" height="${ep}" rx="2" fill="#8d8f94"/>`;
      s += `<rect x="${f1(cx - larg / 2)}" y="${f1(yMob - ep)}" width="${f1(larg)}" height="${ep}" rx="2" fill="#8d8f94"/>`;
      // touche (capuchon) et ressort
      const hT = 46;
      s += `<path d="M${f1(cx - 6)} ${f1(yMob - ep)} V${f1(yMob - ep - 16)} M${f1(cx + 6)} ${f1(yMob - ep)} V${f1(yMob - ep - 16)}" stroke="${ENCRE2}" stroke-width="3"/>`;
      s += `<rect x="${f1(cx - w / 2)}" y="${f1(yMob - ep - 16 - hT)}" width="${f1(w)}" height="${hT}" rx="10" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/>` + txt(cx, yMob - ep - 16 - hT / 2 + 6, 'A', { t: 20, g: 800, a: 'middle', c: ENCRE });
      s += fleche(cx + larg / 2 + 18, yMob, cx + larg / 2 + 18, yFixe, COUL.E, { ep: 2, lt: 7, double: true }) + etiq(cx + larg / 2 + 26, (yMob + yFixe) / 2 + 4, `ℓ${NB}=${NB}${fmt(CLAV.l0 * 1e3 - st.d, 1)}${NB}mm`, { t: 12, g: 800, c: COUL.E });
      s += etiq(cx - larg / 2 - 8, yFixe + 7, 'armature fixe', { t: 10.5, a: 'end' }) + etiq(cx - larg / 2 - 8, yMob - 1, 'armature mobile', { t: 10.5, a: 'end' });
      const appui = g.C >= 1.5 * g.C0;
      s += etiq(cx, base + 46, appui ? 'Touche détectée (C > 1,5 × C au repos)' : 'Touche au repos', { t: 13, a: 'middle', g: 800, c: appui ? COUL.uC : ENCRE2 });
      return s;
    }
    // capteur d'humidité : deux électrodes plantées dans la terre
    function dessinHumidite(z, g) {
      const w = Math.min(z.w * .8, 320), h = Math.min(z.h * .62, 260, z.h - 110), x0 = z.x + (z.w - w) / 2, y0 = z.y + Math.max(80, (z.h - h) / 2 + 20);
      let s = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="8" fill="${st.th > 20 ? '#8a6a4a' : '#b08b62'}"/>`;
      s += `<path d="M${f1(x0)} ${f1(y0)} q${f1(w / 8)} -10 ${f1(w / 4)} 0 t${f1(w / 4)} 0 t${f1(w / 4)} 0 t${f1(w / 4)} 0" fill="#7aa35a"/>`;
      // gouttes d'eau : leur nombre suit θ (positions fixes, pseudo-aléatoires)
      const n = Math.round(st.th * 1.5);
      for (let i = 0; i < n; i++) { const a = (i * 97.13) % 1, b = (i * 57.71 + .3) % 1; s += `<circle cx="${f1(x0 + 10 + a * (w - 20))}" cy="${f1(y0 + 14 + b * (h - 24))}" r="3.2" fill="${COUL.liquide}"/>`; }
      const cx = x0 + w / 2, gap = 46;
      [cx - gap / 2 - 10, cx + gap / 2].forEach(px => { s += `<rect x="${f1(px)}" y="${f1(y0 - 50)}" width="10" height="${f1(h * .8 + 50)}" rx="3" fill="#8d8f94" stroke="${ENCRE2}"/>`; });
      s += `<rect x="${f1(cx - gap / 2 - 22)}" y="${f1(y0 - 74)}" width="${f1(gap + 44)}" height="26" rx="6" fill="#2f6f4f"/>` + txt(cx, y0 - 57, 'capteur', { t: 11, a: 'middle', c: '#fff', g: 800 });
      s += etiq(cx, y0 + h + 20, `θ${NB}=${NB}${fmt(st.th)}${NB}% d'eau : ε<tspan font-size="9" dy="3">r</tspan><tspan dy="-3">${NB}≈${NB}${fmt(g.er, 1)}</tspan>`, { t: 13, a: 'middle', g: 800, c: ENCRE });
      return s;
    }

    // téléphone incliné de α (repère du téléphone : x le long du petit côté, y le long du grand côté)
    function dessinTelephone(z, g) {
      const cx = z.x + z.w / 2 + 10, cy = z.y + z.h / 2 - 10;
      const ph = Math.max(100, Math.min(z.h - 110, z.w - 100, 330)), pw = ph * .52;
      geo.tel = { cx, cy, r: ph / 2 + 24 };
      const a = st.al * Math.PI / 180;
      // le poids : vertical, vers le bas, quelle que soit l'inclinaison
      const gx = z.x + 24;
      let s = fleche(gx, cy - 34, gx, cy + 34, COUL.E, { ep: 2.4, lt: 9 }) + etiq(gx + 9, cy - 20, 'g', { t: 14, g: 800, c: COUL.E });
      s += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${st.al})">`;
      s += `<rect x="${f1(-pw / 2)}" y="${f1(-ph / 2)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(pw * .16)}" fill="#16181d"/>`;
      const sw = pw - 14, sh = ph - 40;
      s += `<rect x="${f1(-sw / 2)}" y="${f1(-sh / 2)}" width="${f1(sw)}" height="${f1(sh)}" rx="6" fill="#eef1f6"/><circle cx="0" cy="${f1(-ph / 2 + 10)}" r="2.6" fill="${ENCRE2}"/>`;
      // contenu de l'écran : en paysage, il tourne d'un quart de tour pour rester droit
      const r = g.portrait ? 0 : (st.al > 0 ? -90 : 90), [cw, ch] = g.portrait ? [sw, sh] : [sh, sw];
      s += `<g transform="rotate(${r})"><rect x="${f1(-cw / 2 + 6)}" y="${f1(-ch / 2 + 6)}" width="${f1(cw - 12)}" height="12" rx="3" fill="${COUL.uC}" opacity=".85"/>`;
      // lignes de texte factices : seulement celles qui tiennent au-dessus du mot « Portrait » ou « Paysage »
      for (let k = 0; k < 3 && 26 + k * 13 + 6 < ch - 24; k++) s += `<rect x="${f1(-cw / 2 + 8)}" y="${f1(-ch / 2 + 26 + k * 13)}" width="${f1((cw - 16) * (k % 2 ? .65 : .9))}" height="6" rx="3" fill="#c9ccd3"/>`;
      s += txt(0, ch / 2 - 10, g.portrait ? 'Portrait' : 'Paysage', { t: Math.min(12, cw / 5.2), g: 800, a: 'middle', c: ENCRE }) + '</g>';
      s += '</g>';
      // axes x et y du téléphone : ils tournent avec lui, mais les lettres restent droites
      const ox = pw / 2 + 10, oy = -ph / 2 + 4;
      const P = (px, py) => [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)];
      const [o1, o2] = P(ox, oy), [x1, x2] = P(ox + 26, oy), [y1, y2] = P(ox, oy + 26), [lx1, lx2] = P(ox + 34, oy), [ly1, ly2] = P(ox, oy + 34);
      s += fleche(o1, o2, x1, x2, ENCRE2, { ep: 1.6, lt: 6 }) + fleche(o1, o2, y1, y2, ENCRE2, { ep: 1.6, lt: 6 });
      s += txt(lx1, lx2 + 4, 'x', { t: 11, g: 800, a: 'middle', c: ENCRE2 }) + txt(ly1, ly2 + 4, 'y', { t: 11, g: 800, a: 'middle', c: ENCRE2 });
      // légende sous le téléphone (demi-hauteur du téléphone incliné)
      // (et sous le repère x, y, qui descend sous le téléphone quand celui-ci est couché)
      let dy = ph / 2 * Math.abs(Math.cos(a)) + pw / 2 * Math.abs(Math.sin(a));
      [[ox + 34, oy], [ox, oy + 34], [ox, oy]].forEach(([px, py]) => { dy = Math.max(dy, px * Math.sin(a) + py * Math.cos(a) + 4); });
      s += etiq(cx, Math.min(z.y + z.h - 8, cy + dy + 26), `α${NB}=${NB}${fmt(st.al)}° : affichage ${g.portrait ? 'portrait' : 'paysage'}`, { t: 13, a: 'middle', g: 800, c: COUL.uC });
      return s;
    }
    // les deux accéléromètres (axes x et y du téléphone), chacun dans un cadre
    function dessinMems(z, g, large) {
      const b = large ? [{ x: z.x, y: z.y, w: z.w, h: (z.h - 8) / 2 }, { x: z.x, y: z.y + (z.h + 8) / 2, w: z.w, h: (z.h - 8) / 2 }]
        : [{ x: z.x, y: z.y, w: (z.w - 8) / 2, h: z.h }, { x: z.x + (z.w + 8) / 2, y: z.y, w: (z.w - 8) / 2, h: z.h }];
      return zoomAxe(b[0], 'x', g.mx, false, large) + zoomAxe(b[1], 'y', g.my, true, large);
    }
    // un accéléromètre : masse mobile sur ressorts, doigts mobiles entre les électrodes fixes 1 et 2.
    // Dessin dans un repère local (axe de mesure horizontal), tourné d'un quart de tour pour l'axe y.
    function zoomAxe(b, nom, m, vertical, large) {
      const t = large ? 11 : 10, lh = large ? 16 : 14;
      let s = `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" rx="10" fill="#fff" stroke="${COUL.grille}"/>`;
      s += txt(b.x + 10, b.y + 16, large ? `Accéléromètre de l'axe ${nom} (${nom === 'x' ? 'petit' : 'grand'} côté)` : `Axe ${nom}`, { t: 11.5, g: 800, c: ENCRE });
      // place du dessin : entre le titre et les trois lignes de texte du bas
      const hT = 3 * lh + 8, zx = b.x + 8, zy = b.y + 24, zw = b.w - 16, zh = b.h - 24 - hT;
      const Lx = 250, Ly = 130, sc = Math.max(.2, vertical ? Math.min(zh / Lx, zw / Ly) : Math.min(zw / Lx, zh / Ly));
      const G0 = 16, Dv = m.D / MEMS.l0 * G0;                 // écart au repos et déplacement de la masse (px du repère local)
      let d = '';
      // ancrages et ressorts (zigzags qui s'étirent ou se compriment)
      const ressort = (xa, xb) => { let p = `M${f1(xa)} -32`; const n = 8; for (let i = 1; i < n; i++) p += ` L${f1(xa + (xb - xa) * i / n)} ${i % 2 ? -40 : -24}`; return `<path d="${p} L${f1(xb)} -32" fill="none" stroke="${ENCRE2}" stroke-width="2"/>`; };
      d += `<rect x="-124" y="-52" width="12" height="40" fill="${ENCRE2}"/><rect x="112" y="-52" width="12" height="40" fill="${ENCRE2}"/>`;
      d += ressort(-112, -74 + Dv) + ressort(74 + Dv, 112);
      // masse mobile et ses doigts
      d += `<rect x="${f1(-74 + Dv)}" y="-46" width="148" height="26" rx="3" fill="#8d8f94"/>`;
      [-46, 0, 46].forEach(xf => {
        d += `<rect x="${f1(xf + Dv - 3)}" y="-20" width="6" height="62" fill="#8d8f94"/>`;
        // doigts fixes : électrode 1 (côté −) et électrode 2 (côté +)
        d += `<rect x="${f1(xf - G0 - 6)}" y="-8" width="6" height="58" fill="${COUL.plus}"/><rect x="${f1(xf + G0)}" y="-8" width="6" height="58" fill="${COUL.moins}"/>`;
      });
      d += `<rect x="-90" y="50" width="180" height="6" fill="${ENCRE2}" opacity=".5"/>`;
      // composante de g le long de l'axe
      if (Math.abs(m.k) > .04) d += CRC.fl(Dv, -58, Dv + 44 * m.k, -58, COUL.E, { ep: 2.2, lt: 7 });
      const cx = zx + zw / 2, cy = zy + zh / 2 + (vertical ? 0 : 6 * sc);
      s += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${vertical ? 90 : 0}) scale(${sc.toFixed(3)})">${d}</g>`;
      // valeurs : électrode 1 (orange) et 2 (bleue)
      const ind = (l, i) => `${l}<tspan font-size="${t - 2}" dy="3">${i}</tspan><tspan dy="-3">`;
      const y0 = b.y + b.h - hT + lh;
      const p1 = vertical ? 'en haut' : 'à gauche', p2 = vertical ? 'en bas' : 'à droite';
      s += txt(b.x + 10, y0, `${ind('g', nom)}${NB}=${NB}${fmt(+m.k.toFixed(2))}${NB}g (flèche)</tspan>`, { t, c: COUL.E, g: 700 });
      s += txt(b.x + 10, y0 + lh, `${ind('C', '1')}${NB}=${NB}${capa(m.C1)}</tspan>${large ? ` (électrode 1, ${p1}) ; ${ind('ℓ', '1')}${NB}=${NB}${fmt(m.l1 * 1e6, 2)}${NB}µm</tspan>` : ''}`, { t, c: COUL.plus, g: 800 });
      s += txt(b.x + 10, y0 + 2 * lh, `${ind('C', '2')}${NB}=${NB}${capa(m.C2)}</tspan>${large ? ` (électrode 2, ${p2}) ; ${ind('ℓ', '2')}${NB}=${NB}${fmt(m.l2 * 1e6, 2)}${NB}µm</tspan>` : ''}`, { t, c: COUL.moins, g: 800 });
      return s;
    }

    /* ---------- au doigt : niveau de la cuve, appui sur l'écran, enfoncement de la touche, inclinaison du téléphone ---------- */
    CRC.glisser(C_.fig, p => {
      if (!geo) return null;
      if (st.capt === 'cuve' && geo.cuve) {
        const c = geo.cuve;
        if (p.x < c.x0 - 40 || p.x > c.x0 + c.wC + 20) return null;
        arreter();
        return { move: q => { const v = Math.max(0, Math.min(1, (c.y0 + c.hC - q.y) / c.hC)); st.x = +v.toFixed(2); R.mettre('x', st.x); maj(); } };
      }
      if (st.capt === 'tact' && geo.tact) {
        const t = geo.tact;
        if (p.x < t.x0 - 10 || p.x > t.x0 + t.wE + 10 || p.y < t.y0 - 10 || p.y > t.y0 + t.hE + 10) return null;
        const placer = q => {
          const fc = Math.max(0, Math.min(TACT.Cc - 1, (q.x - t.x0) / t.wE * TACT.Cc - .5)), fl_ = Math.max(0, Math.min(TACT.L - 1, (q.y - t.y0) / t.hE * TACT.L - .5));
          st.doigt = { fc, fl: fl_ }; maj();
        };
        return { move: placer, fin: () => {} };
      }
      if (st.capt === 'mems' && geo.tel) {
        // on fait tourner le téléphone autour de son centre
        const t = geo.tel, ang = q => Math.atan2(q.x - t.cx, -(q.y - t.cy)) * 180 / Math.PI;
        if (Math.hypot(p.x - t.cx, p.y - t.cy) > t.r) return null;
        arreter();
        const a0 = st.al, b0 = ang(p);
        return { move: q => { let d = ang(q) - b0; d = ((d + 540) % 360) - 180; st.al = Math.round(Math.max(-90, Math.min(90, a0 + d))); R.mettre('al', st.al); maj(); } };
      }
      if (st.capt === 'clav' && geo.clav) {
        const c = geo.clav;
        if (Math.abs(p.x - c.cx) > c.w / 2 + 10) return null;
        const y0 = p.y, d0 = st.d;
        return { move: q => { const d = Math.max(0, Math.min(2.5, d0 + (q.y - y0) / c.k)); st.d = Math.round(d * 10) / 10; R.mettre('d', st.d); maj(); } };
      }
      return null;
    });

    /* ---------- défis ---------- */
    const ref = { S: null };
    const presque = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-30);
    let reponseX = null, cibleX = null, cibleNoeud = null;
    function fixerRef(capt, reglages) {
      choisirCapteur(capt);
      Object.keys(reglages).forEach(k => { st[k] = reglages[k]; R.mettre(k, reglages[k]); });
      const g = grandeurs();
      ref.capt = capt; ref.S = g.S; ref.l = g.l; ref.er = g.er; ref.C = g.C;
      C_.message(`Valeur de départ : C${NB}=${NB}${capa(g.C)}. Double-la.`);
      maj();
    }
    const double = (g, garde) => ref.C && st.capt === ref.capt && g.C / ref.C >= 1.9 && g.C / ref.C <= 2.1 && garde.every(k => presque(g[k], ref[k]));
    const liste = [
      { t: `Clavier : double la capacité en changeant <b>seulement la surface S</b> des armatures.`, preparer: () => { ref.defi = 0; fixerRef('clav', { d: 0, sc: 1 }); },
        ok: e => ref.defi === 0 && double(e.g, ['l', 'er']) },
      { t: `Clavier : double la capacité en changeant <b>seulement la distance ℓ</b> entre les armatures.`, preparer: () => { ref.defi = 1; fixerRef('clav', { d: 0, sc: 1 }); },
        ok: e => ref.defi === 1 && double(e.g, ['S', 'er']) },
      { t: `Humidité : double la capacité en changeant <b>seulement la permittivité ε</b> de l'isolant.`, preparer: () => { ref.defi = 2; fixerRef('hum', { th: 10 }); },
        ok: e => ref.defi === 2 && double(e.g, ['S', 'l']) },
      { t: 'Remplissage : le capteur d\'une cuve d\'eau mesure la capacité indiquée. Trouve la hauteur de liquide x.', ok: () => reponseX != null && cibleX != null && Math.abs(reponseX - cibleX) <= .03 * cibleX },
      { t: 'Écran tactile : fais détecter un appui au nœud indiqué.', ok: e => cibleNoeud && e.det && e.det.i === cibleNoeud[0] && e.det.j === cibleNoeud[1] && !st.gant },
      { t: 'Écran tactile : mets un gant épais et touche l\'écran. L\'appui est-il détecté ? Explique-le avec C = εS/ℓ.', preparer: () => { choisirCapteur('tact'); },
        ok: e => st.capt === 'tact' && st.gant && st.doigt && !e.det },
    ];
    const D = CRC.defis($('zoneDefis'), liste, {
      bilan: 'Tous les défis sont réussis. Relis le <b>Bilan</b>.',
      surReussite: l => {
        if (l.includes(5)) C_.message(`Avec le gant, ℓ augmente (3 mm de plus) et ε diminue : C${NB}=${NB}εS${NB}/${NB}ℓ devient trop petite, l'écart reste sous le seuil de 0,5 pF.`, 'ok');
        else if (l.includes(3)) C_.message(`Bravo : x${NB}≈${NB}${fmt(cibleX, 2)}${NB}m.`, 'ok');
        else C_.message('Défi réussi !', 'ok');
      },
      apres: (i, el) => {
        if (i === 3) {
          // hauteur à retrouver : une capacité mesurée (eau), un champ pour x
          if (cibleX == null) cibleX = Math.round((.2 + Math.random() * .7) * 100) / 100;
          const Cm = E0 * CUVE.w * (80 * cibleX + (CUVE.H - cibleX)) / CUVE.l;
          if (D && D.faits[3]) return;
          el.insertAdjacentHTML('beforeend', `<p class="crc-p">Eau (ε<sub>r</sub>${NB}=${NB}80) ; cuve de 1,0 m, plaques de 10 cm de large, écart 1,0 cm. Mesure : <b>C${NB}=${NB}${capa(Cm)}</b>. Aide : place la mesure sur le graphique C${NB}=${NB}f(x).</p>
            <div class="crc-champs">x${NB}=${NB}<span data-a="champX"></span>m <button type="button" class="btn-small" data-a="okX">Valider</button></div>`);
          const ch = CRC.champ({ signe: false, petit: true, aria: 'Hauteur x en mètres' });
          el.querySelector('[data-a="champX"]').appendChild(ch.el);
          el.querySelector('[data-a="okX"]').onclick = () => {
            const v = CRC.lire(ch.input.value);
            if (isNaN(v)) { C_.message('Écris un nombre.', 'refus'); return; }
            reponseX = v; verifier();
            if (!D.faits[3]) C_.message(v > cibleX ? 'Trop haut : compare ta valeur au graphique C = f(x).' : 'Trop bas : compare ta valeur au graphique C = f(x).', 'refus');
          };
          if (st.capt !== 'cuve') { choisirCapteur('cuve'); presser('liq', 'eau'); st.liq = 'eau'; maj(); }
        }
        if (i === 4) {
          if (!cibleNoeud) cibleNoeud = [Math.floor(Math.random() * TACT.L), Math.floor(Math.random() * TACT.Cc)];
          if (D && D.faits[4]) return;
          el.insertAdjacentHTML('beforeend', `<p class="crc-p">Nœud : <b>ligne ${cibleNoeud[0] + 1}, colonne ${cibleNoeud[1] + 1}</b>.</p>`);
          if (st.capt !== 'tact') choisirCapteur('tact');
        }
      },
    });

    /* ---------- mise à jour ---------- */
    function verifier() {
      const g = grandeurs();
      D.verifier({ g, det: st.capt === 'tact' ? detecte(g) : null });
    }
    function maj() {
      const g = grandeurs();
      if (st.capt === 'mems') {
        const ax = (n, m) => `<span>Axe ${n} : C<sub>1</sub>${NB}=${NB}<b>${capa(m.C1)}</b> ; C<sub>2</sub>${NB}=${NB}<b>${capa(m.C2)}</b></span>`;
        $('valeurs').innerHTML = `<span>S${NB}=${NB}<b>0,20${NB}mm<sup>2</sup></b></span><span>ℓ<sub>0</sub>${NB}=${NB}<b>2,0${NB}µm</b> (au repos)</span><span>ε${NB}=${NB}<b>ε<sub>0</sub></b></span><span>C<sub>0</sub>${NB}=${NB}<b>${capa(g.C0)}</b></span>`;
        $('mesure').innerHTML = `${ax('x', g.mx)}${ax('y', g.my)}<span>Affichage : <b>${g.portrait ? 'portrait' : 'paysage'}</b></span>`;
        dessiner(); verifier();
        return;
      }
      const S = st.capt === 'tact' ? `${fmt(st.sd)}${NB}mm<sup>2</sup>` : st.capt === 'clav' ? `${fmt(st.sc, 1)}${NB}cm<sup>2</sup>` : st.capt === 'hum' ? `4,0${NB}cm<sup>2</sup>` : `${fmt(CUVE.w * CUVE.H, 2)}${NB}m<sup>2</sup>`;
      const l = `${fmt(+(g.l * 1e3).toFixed(2))}${NB}mm`;
      const eps = `${g.moy ? 'moyenne ' : ''}${fmt(+g.er.toFixed(1))}${NB}ε<sub>0</sub>`;
      const Cn = st.capt === 'tact' ? `C<sub>doigt</sub>${NB}=${NB}<b>${capa(g.Cd)}</b>` : `C${NB}=${NB}<b>${capa(g.C)}</b>`;
      $('valeurs').innerHTML = `<span>S${NB}=${NB}<b>${S}</b></span><span>ℓ${NB}=${NB}<b>${l}</b></span><span>ε${NB}=${NB}<b>${eps}</b></span><span>${Cn}</span>`;
      const Cm = g.C;
      $('mesure').innerHTML = `<span>Circuit de mesure : R${NB}=${NB}1,0${NB}MΩ, τ${NB}=${NB}RC${NB}=${NB}<b>${duree(RMES * Cm)}</b></span><span class="crc-petit">(au repos : ${duree(RMES * g.C0)})</span>`;
      dessiner();
      verifier();
    }
    if (window.ResizeObserver) new ResizeObserver(() => dessiner()).observe(C_.fig);
    choisirCapteur('cuve');
  }

  CRC.simCapteurs = simCapteurs;
})();
