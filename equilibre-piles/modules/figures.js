/* ============================================================
   Figures de l'application « Équilibre chimique et piles » (SVG, couleurs
   en attributs de présentation : EP.COUL, comme VEC.C). À charger après ep.js.

   EP.figPile(o)          schéma d'une pile (deux demi-piles, pont salin, fils, appareil)
     o.g, o.d             demi-piles gauche et droite : { electrode (texte de l'électrode : 'Cu', 'Pt'),
                          sol (HTML des espèces en solution), couleur (fond de la solution), metal (couleur de l'électrode) }
     o.anode              'g' ou 'd' : électrode où a lieu l'oxydation (borne −) ; null : inconnue
     o.appareil           'V', 'A' ou 'mA' (dans le cercle) ; o.com : 'g' ou 'd' (côté de la borne COM)
     o.R                  résistance dessinée sur le fil de droite
     o.voir               ce qui est dessiné : { pol, e, I, ions, roles, demi } (rien par défaut)
     o.demiG, o.demiD     demi-équations écrites sous les demi-piles (HTML) ; o.aria
   EP.figExperience(fin)  lames de cuivre et de zinc dans le mélange Cu²⁺ + Zn²⁺ (fin : dépôt de cuivre)
   EP.figEquilibre()      équilibre dynamique : sens direct et sens indirect
   EP.figAxe(o)           axe des valeurs de Q_r : K, sens d'évolution de part et d'autre ;
                          o.Q = [{ v (position 0..1), t (HTML) }] facultatif
   EP.outilBlocS()        classification interactive : toucher un élément du bloc s → ion formé
   ============================================================ */
(function () {
  'use strict';
  const EP = window.EP;
  const { COUL, ENCRE, ENCRE2, ENCRE3, POLICE, fl, f1, svgTxt, E } = EP;

  // texte SVG à partir d'un HTML court (indices et exposants en tspan)
  const T = (x, y, h, o) => { o = o || {}; const t = o.t || 14;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${svgTxt(h, t)}</text>`; };
  const cadre = (w, h, s, aria, max) => `<div class="ep-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="ep-figure" style="max-width:${max || Math.round(w * 1.2)}px" role="img" aria-label="${String(aria).replace(/"/g, '&quot;')}">${s}</svg></div>`;
  const sansBalises = h => String(h).replace(/<[^>]+>/g, '');

  /* ---------- Schéma d'une pile ---------- */
  function figPile(o) {
    const v = Object.assign({ pol: false, e: false, I: false, ions: false, roles: false }, o.voir || {});
    const G = o.g, D = o.d, anG = o.anode === 'g', connu = o.anode === 'g' || o.anode === 'd';
    const demi = o.demiG || o.demiD;
    const H = demi ? 360 : (v.roles ? 318 : 296);
    const xg = 150, xd = 490, yFil = 46;
    let s = '';
    // béchers et solutions
    [[70, G], [410, D]].forEach(([x, c]) => {
      s += `<rect x="${x}" y="186" width="160" height="96" fill="${c.couleur || COUL.solution}"/>`;
      s += `<path d="M${x} 150 V282 H${x + 160} V150" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    });
    // pont salin (tube en U rempli d'ions mobiles)
    s += `<path d="M212 236 V128 H428 V236" fill="none" stroke="${COUL.pont}" stroke-width="14"/>
      <path d="M205 236 V121 H435 V236 M219 236 V135 H421 V236" fill="none" stroke="${ENCRE3}" stroke-width="1.5"/>`;
    s += T(320, 158, 'pont salin', { t: 12, g: 600, c: ENCRE2 });
    // électrodes et fils
    [[xg, G], [xd, D]].forEach(([x, c]) => { s += `<rect x="${x - 9}" y="96" width="18" height="150" rx="2" fill="${c.metal || COUL.metal}" stroke="${ENCRE}" stroke-width="1.5"/>`; });
    s += `<path d="M${xg} 96 V${yFil} H296 M344 ${yFil} H${xd} V96" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    if (o.R) s += `<rect x="398" y="${yFil - 10}" width="44" height="20" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + T(420, yFil + 5, 'R', { t: 13 });
    s += `<circle cx="320" cy="${yFil}" r="24" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + T(320, yFil + 6, o.appareil || 'V', { t: (o.appareil || 'V').length > 1 ? 15 : 18, g: 800 });
    if (o.com) s += T(o.com === 'g' ? 290 : 350, yFil + 18, 'COM', { t: 11, c: ENCRE2, a: o.com === 'g' ? 'end' : 'start' });
    // espèces : électrode et solution
    s += T(xg - 18, 128, G.electrode, { a: 'end' }) + T(xd + 18, 128, D.electrode, { a: 'start' });
    // solutions : étiquette centrée sous l'électrode, dans le bécher
    s += T(xg, 270, G.sol, { t: 13 }) + T(xd, 270, D.sol, { t: 13 });
    if (connu) {
      const signe = (x, y, t) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${ENCRE}" stroke-width="1.5"/>` + T(x, y + 5, t, { t: 16, g: 800 });
      if (v.pol) s += signe(xg - 30, 86, anG ? '−' : '+') + signe(xd + 30, 86, anG ? '+' : '−');
      // électrons : ils partent de l'anode (−) et arrivent à la cathode (+)
      if (v.e) {
        const xa = anG ? xg : xd, xc = anG ? xd : xg;
        s += fl(xa, 90, xa, 56, COUL.e, { ep: 2.5, lt: 10 }) + fl(xc, 56, xc, 90, COUL.e, { ep: 2.5, lt: 10 });
        s += T(xa + (anG ? 16 : -16), 80, E, { a: anG ? 'start' : 'end', c: COUL.eTexte }) + T(xc + (anG ? -16 : 16), 80, E, { a: anG ? 'end' : 'start', c: COUL.eTexte });
      }
      // courant : de la borne + vers la borne −, dans le circuit extérieur
      if (v.I) {
        const seg = anG ? [[262, 232], [476, 446]] : [[232, 262], [446, 476]];
        seg.forEach(([a, b]) => { s += fl(a, yFil, b, yFil, COUL.I, { ep: 2.5, lt: 10 }); });
        s += T(247, yFil - 10, 'I', { t: 14, g: 800 }) + T(461, yFil - 10, 'I', { t: 14, g: 800 });
      }
      // ions du pont salin : anions vers l'anode, cations vers la cathode
      if (v.ions) {
        s += fl(300, 106, 240, 106, COUL.ions, { ep: 2.2, lt: 9 }) + fl(340, 106, 400, 106, COUL.ions, { ep: 2.2, lt: 9 });
        s += T(270, 98, anG ? 'anions' : 'cations', { t: 12, c: ENCRE2 }) + T(370, 98, anG ? 'cations' : 'anions', { t: 12, c: ENCRE2 });
      }
      if (v.roles) {
        s += T(xg, 304, anG ? 'anode (−) : oxydation' : 'cathode (+) : réduction', { t: 13, c: COUL.eTexte });
        s += T(xd, 304, anG ? 'cathode (+) : réduction' : 'anode (−) : oxydation', { t: 13, c: COUL.eTexte });
      }
    }
    if (o.demiG) s += T(xg, 340, o.demiG, { t: 13, g: 600 });
    if (o.demiD) s += T(xd, 340, o.demiD, { t: 13, g: 600 });
    const aria = o.aria || `Schéma d'une pile : à gauche, électrode ${sansBalises(G.electrode)} dans une solution de ${sansBalises(G.sol)} ; à droite, électrode ${sansBalises(D.electrode)} dans une solution de ${sansBalises(D.sol)} ; pont salin entre les deux béchers ; ${o.appareil === 'V' ? 'voltmètre' : 'ampèremètre'} relié aux électrodes` +
      (connu && v.pol ? ` ; borne − à ${anG ? 'gauche' : 'droite'}, borne + à ${anG ? 'droite' : 'gauche'}` : '') +
      (connu && v.e ? ` ; électrons de l'électrode ${anG ? 'de gauche vers celle de droite' : 'de droite vers celle de gauche'} dans les fils` : '') +
      (connu && v.I ? ', courant en sens inverse' : '') + (connu && v.ions ? ' ; dans le pont salin, anions vers l\'anode, cations vers la cathode' : '') + '.';
    return cadre(640, H, s, aria, 620);
  }

  /* ---------- Expérience initiale : lames de cuivre et de zinc dans le mélange ---------- */
  function figExperience(fin) {
    let s = `<rect x="40" y="70" width="180" height="110" fill="${COUL.bleu}"/><path d="M40 30 V180 H220 V30" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    s += `<rect x="86" y="20" width="22" height="140" fill="${COUL.cuivre}" stroke="${ENCRE}" stroke-width="1.4"/>`;
    s += `<rect x="152" y="20" width="22" height="140" fill="${COUL.zinc}" stroke="${ENCRE}" stroke-width="1.4"/>`;
    if (fin) {
      // dépôt rouge de cuivre sur la partie immergée de la lame de zinc
      s += `<rect x="149" y="72" width="28" height="88" rx="3" fill="${COUL.cuivre}" opacity=".85"/>`;
      for (let y = 78; y < 158; y += 9) s += `<circle cx="${149 + (y % 3) * 6 + 5}" cy="${y}" r="2.4" fill="#7a3d0e"/><circle cx="${168 - (y % 2) * 5}" cy="${y + 4}" r="2" fill="#7a3d0e"/>`;
    }
    s += T(97, 14, 'Cu', { t: 13 }) + T(163, 14, 'Zn', { t: 13 });
    s += T(130, 200, fin ? 'état final' : 'état initial', { t: 13, c: ENCRE2 });
    if (fin) s += fl(250, 100, 182, 110, ENCRE2, { ep: 1.5, lt: 8 }) + T(254, 92, 'dépôt de cuivre', { t: 12, a: 'start', c: ENCRE2 }) + T(254, 108, 'sur le zinc', { t: 12, a: 'start', c: ENCRE2 });
    else s += T(130, 172, 'Cu<sup>2+</sup> + Zn<sup>2+</sup>', { t: 12, c: ENCRE2 });
    return s;
  }
  function figExperiences() {
    const s = figExperience(false) + `<g transform="translate(330 0)">${figExperience(true)}</g>`;
    return cadre(680, 212, s, 'Expérience : une lame de cuivre et une lame de zinc plongent dans un mélange de solutions d\'ions cuivre(II) et zinc(II). État final : rien sur le cuivre, un dépôt rouge de cuivre sur la lame de zinc.', 640);
  }

  /* ---------- Équilibre dynamique : deux réactions opposées ---------- */
  function figEquilibre() {
    let s = `<rect x="10" y="40" width="150" height="64" rx="14" fill="${COUL.fond}"/><rect x="380" y="40" width="150" height="64" rx="14" fill="${COUL.fond}"/>`;
    s += T(85, 68, 'réactifs', { t: 14, c: ENCRE2 }) + T(85, 90, 'a A + b B', { t: 15 });
    s += T(455, 68, 'produits', { t: 14, c: ENCRE2 }) + T(455, 90, 'c C + d D', { t: 15 });
    s += fl(172, 56, 368, 56, ENCRE, { ep: 2.6, lt: 11 }) + fl(368, 88, 172, 88, ENCRE2, { ep: 2.6, lt: 11 });
    s += T(270, 30, 'sens direct (→)', { t: 13 }) + T(270, 46, 'consomme A et B, forme C et D', { t: 11, g: 600, c: ENCRE2 });
    s += T(270, 112, 'sens indirect (←)', { t: 13, c: ENCRE2 }) + T(270, 128, 'consomme C et D, reforme A et B', { t: 11, g: 600, c: ENCRE2 });
    return cadre(540, 140, s, 'Équilibre dynamique : la réaction dans le sens direct consomme A et B et forme C et D ; la réaction dans le sens indirect consomme C et D et reforme A et B.', 560);
  }

  /* ---------- Axe des valeurs de Q_r : sens d'évolution de part et d'autre de K ---------- */
  function figAxe(o) {
    o = o || {};
    const x0 = 30, x1 = 610, xK = 320, y = 70;
    let s = fl(x0, y, x1, y, ENCRE, { ep: 1.6, lt: 9 }) + T(x1 - 2, y + 22, 'Q<sub>r</sub>', { t: 14, a: 'end' });
    s += `<line x1="${xK}" y1="${y - 16}" x2="${xK}" y2="${y + 16}" stroke="${COUL.K}" stroke-width="3"/>` + T(xK, y + 34, 'K', { t: 15, c: COUL.K, g: 800 });
    s += T(x0, y + 22, '0', { t: 13, a: 'start' });
    // à gauche de K : Q_r augmente jusqu'à K (sens direct) ; à droite : Q_r diminue (sens indirect)
    s += fl(120, y - 26, xK - 14, y - 26, COUL.Q, { ep: 2.6, lt: 10 }) + fl(520, y - 26, xK + 14, y - 26, COUL.Q, { ep: 2.6, lt: 10 });
    s += T(175, y - 48, 'Q<sub>r,i</sub> < K', { t: 13, c: COUL.Q }) + T(175, y + 54, 'évolution dans le sens direct (→)', { t: 12, c: ENCRE2 });
    s += T(465, y - 48, 'Q<sub>r,i</sub> > K', { t: 13, c: COUL.Q }) + T(465, y + 54, 'évolution dans le sens indirect (←)', { t: 12, c: ENCRE2 });
    (o.Q || []).forEach(q => { const x = x0 + q.v * (x1 - x0); s += `<circle cx="${f1(x)}" cy="${y}" r="5" fill="${COUL.Q}"/>` + T(x, y - 10, q.t, { t: 11, c: COUL.Q }); });
    return cadre(640, 140, s, 'Axe des valeurs du quotient de réaction : à gauche de K (Q_r,i < K), le système évolue dans le sens direct et Q_r augmente jusqu\'à K ; à droite de K (Q_r,i > K), il évolue dans le sens indirect et Q_r diminue jusqu\'à K ; si Q_r,i = K, il est à l\'équilibre.', 620);
  }

  /* ---------- Classification interactive : métaux du bloc s ----------
     Toucher un élément : électrons de la couche externe, ion formé, gaz noble dont il prend la structure. */
  const ELEMENTS = [
    { s: 'H', z: 1, p: 1, c: 1, conf: '1s<sup>1</sup>', non: 'H n\'est pas un métal : c\'est le seul élément du bloc s qui n\'en est pas un.' },
    { s: 'He', z: 2, p: 1, c: 18, gaz: true },
    { s: 'Li', z: 3, p: 2, c: 1, conf: '1s<sup>2</sup> 2s<sup>1</sup>', ion: 'Li<sup>+</sup>', n: 1, gn: 'He' },
    { s: 'Be', z: 4, p: 2, c: 2, conf: '1s<sup>2</sup> 2s<sup>2</sup>', ion: 'Be<sup>2+</sup>', n: 2, gn: 'He' },
    { s: 'Ne', z: 10, p: 2, c: 18, gaz: true },
    { s: 'Na', z: 11, p: 3, c: 1, conf: '1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>1</sup>', ion: 'Na<sup>+</sup>', n: 1, gn: 'Ne' },
    { s: 'Mg', z: 12, p: 3, c: 2, conf: '1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>2</sup>', ion: 'Mg<sup>2+</sup>', n: 2, gn: 'Ne' },
    { s: 'Ar', z: 18, p: 3, c: 18, gaz: true },
    { s: 'K', z: 19, p: 4, c: 1, conf: '1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>2</sup> 3p<sup>6</sup> 4s<sup>1</sup>', ion: 'K<sup>+</sup>', n: 1, gn: 'Ar' },
    { s: 'Ca', z: 20, p: 4, c: 2, conf: '1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>2</sup> 3p<sup>6</sup> 4s<sup>2</sup>', ion: 'Ca<sup>2+</sup>', n: 2, gn: 'Ar' },
    { s: 'Kr', z: 36, p: 4, c: 18, gaz: true },
  ];
  function outilBlocS() {
    return EP.outil(div => {
      const cases = ELEMENTS.map(e => {
        const col = e.c === 1 ? 1 : e.c === 2 ? 2 : 4;
        return `<button type="button" class="ep-elt${e.gaz ? ' gaz' : e.non ? ' non' : ''}" style="grid-row:${e.p};grid-column:${col}" data-s="${e.s}" aria-pressed="false"${e.gaz ? ' disabled' : ''}>
          <span class="ep-elt-z">${e.z}</span><span class="ep-elt-s">${e.s}</span></button>`;
      }).join('');
      div.innerHTML = `<div class="ep-bloc">
        <div class="ep-classif" role="group" aria-label="Extrait de la classification périodique : colonnes 1, 2 et 18, lignes 1 à 4">
          <span class="ep-classif-t" style="grid-row:5;grid-column:1">col. 1</span><span class="ep-classif-t" style="grid-row:5;grid-column:2">col. 2</span>
          <span class="ep-classif-gap" style="grid-row:1 / 5;grid-column:3">…</span><span class="ep-classif-t" style="grid-row:5;grid-column:4">col. 18</span>${cases}</div>
        <div class="ep-bloc-info" aria-live="polite"><p class="er-petit">Touche un élément des colonnes 1 et 2 (bloc s).</p></div></div>`;
      const info = div.querySelector('.ep-bloc-info');
      div.querySelectorAll('.ep-elt:not(.gaz)').forEach(b => {
        b.onclick = () => {
          const e = ELEMENTS.find(x => x.s === b.dataset.s);
          div.querySelectorAll('.ep-elt').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          if (e.non) { info.innerHTML = `<p><b>${e.s}</b> (Z = ${e.z}) : ${e.conf}.</p><p>${e.non}</p>`; return; }
          const fam = e.c === 1 ? 'alcalin' : 'alcalino-terreux';
          info.innerHTML = `<p><b>${e.s}</b> (Z = ${e.z}, ${fam}) : ${e.conf}.</p>
            <p>${e.n === 1 ? '1 électron' : '2 électrons'} sur la couche externe. Il ${e.n === 1 ? 'le' : 'les'} perd et devient l'ion <b>${e.ion}</b>, avec la structure électronique de <b>${e.gn}</b>.</p>
            <p class="ep-bloc-demi">${e.s} = ${e.ion} + ${e.n === 1 ? '' : '2 '}${E}</p><p>Il cède des électrons : c'est un <b>réducteur</b>.</p>`;
        };
      });
    });
  }

  Object.assign(EP, { figPile, figExperience, figExperiences, figEquilibre, figAxe, outilBlocS, ELEMENTS_S: ELEMENTS });
})();
