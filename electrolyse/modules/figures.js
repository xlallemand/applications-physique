/* ============================================================
   Figures de l'application « Électrolyse » (SVG, couleurs en attributs de
   présentation : ELY.COUL, comme VEC.C). À charger après ely.js.

   ELY.figPile(o)        schéma d'une pile (même dessin que l'animation du module 1), deux demi-piles,
                         pont salin, fils ; dans le circuit : une résistance (o.R),
                         ou un générateur (o.gen : la pile se recharge, transformation forcée)
     o.g, o.d            demi-piles : { electrode, sol (HTML), couleur, metal }
     o.anode             'g' ou 'd' : électrode où a lieu l'oxydation ; null : inconnue
     o.voir              { pol, e, I, ions, roles } ; avec o.gen, la polarité est écrite sur le générateur
                         (sa borne + est reliée à l'anode), jamais sur les électrodes
     o.demiG, o.demiD    demi-équations écrites sous les demi-piles (HTML) ; o.aria
   ELY.CUVE              géométrie de l'électrolyseur (partagée avec l'outil modules/schema.js)
   ELY.cuveSVG(o)        contenu SVG d'un électrolyseur (sans cadre) → { s, h }
   ELY.figCuve(o)        électrolyseur : cuve, électrolyte, deux électrodes, générateur
     o.g, o.d            électrodes : { nom (HTML, écrit au-dessus), metal (couleur), depot (couleur du dépôt),
                         gaz (HTML du gaz : bulles), tube (tube à essai retourné sur l'électrode) }
     o.sol, o.couleur    espèces en solution (HTML) et couleur de la solution
     o.anode             'g' ou 'd' ; o.voir { pol, e, I, roles } ; o.demiG, o.demiD ; o.A (ampèremètre)
   ELY.figChaine(o)      chaîne énergétique : { entree, conv, sortie, pertes } (HTML courts)
   ELY.figTore()         bague assimilée à un tore : coupe et vue de dessus (D, a, b)
   ELY.figPiscine()      piscine et électrolyseur (ℓ, L, profondeur)
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;
  const { COUL, ENCRE, ENCRE2, ENCRE3, POLICE, fl, f1, svgTxt, E } = ELY;

  // texte SVG à partir d'un HTML court (indices et exposants en tspan)
  const T = (x, y, h, o) => { o = o || {}; const t = o.t || 14;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}"${o.fond ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : ''}>${svgTxt(h, t)}</text>`; };
  const cadre = (w, h, s, aria, max) => `<div class="ely-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="ely-figure" style="max-width:${max || Math.round(w * 1.2)}px" role="img" aria-label="${String(aria).replace(/"/g, '&quot;')}">${s}</svg></div>`;
  const sansBalises = h => String(h).replace(/<[^>]+>/g, '');
  // signe + ou − dans un petit cercle
  const signe = (x, y, t) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#fff" stroke="${ENCRE}" stroke-width="1.5"/>` + T(x, y + 5, t, { t: 16, g: 800 });
  // symbole du générateur : cercle avec un G (comme sur la feuille d'exercices)
  const generateur = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 22}" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + T(x, y + 6, 'G', { t: 17, g: 800 });

  /* ---------- Schéma d'une pile (ou d'une pile que l'on recharge) ---------- */
  function figPile(o) {
    // dessin resserré (380 de large, comme l'animation du module 1) : textes lisibles sur téléphone
    const v = Object.assign({ pol: false, e: false, I: false, ions: false, roles: false }, o.voir || {});
    const G = o.g, D = o.d, anG = o.anode === 'g', connu = o.anode === 'g' || o.anode === 'd';
    const demi = o.demiG || o.demiD;
    const H = demi ? 312 : (v.roles ? 284 : 262);
    const xg = 62, xd = 318, cg = 92, cd = 288, yFil = 40, yEl = 98;   // électrodes, milieux des béchers, fil, haut des électrodes
    let s = '';
    [[20, G], [216, D]].forEach(([x, c]) => {
      s += `<rect x="${x}" y="172" width="144" height="78" fill="${c.couleur || COUL.solution}"/>`;
      s += `<path d="M${x} 150 V250 H${x + 144} V150" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    });
    s += `<path d="M126 214 V136 H254 V214" fill="none" stroke="${COUL.pont}" stroke-width="13"/>
      <path d="M119.5 214 V129.5 H260.5 V214 M132.5 214 V142.5 H247.5 V214" fill="none" stroke="${ENCRE3}" stroke-width="1.5"/>`;
    s += T(190, 164, 'pont', { t: 14, g: 600, c: ENCRE2 }) + T(190, 180, 'salin', { t: 14, g: 600, c: ENCRE2 });
    [[xg, G], [xd, D]].forEach(([x, c]) => { s += `<rect x="${x - 8}" y="${yEl}" width="16" height="122" rx="2" fill="${c.metal || COUL.metal}" stroke="${ENCRE}" stroke-width="1.5"/>`; });
    s += `<path d="M${xg} ${yEl} V${yFil} H168 M212 ${yFil} H${xd} V${yEl}" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    if (o.gen) s += generateur(190, yFil, 22);
    else if (o.R) s += `<rect x="168" y="${yFil - 12}" width="44" height="24" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + T(190, yFil + 6, 'R', { t: 16 });
    else s += `<path d="M168 ${yFil} H212" stroke="${ENCRE}" stroke-width="2"/>`;
    s += T(xg - 14, 128, G.electrode, { a: 'end', t: 16 }) + T(xd + 14, 128, D.electrode, { a: 'start', t: 16 });
    s += T(cg, 238, G.sol, { t: 15 }) + T(cd, 238, D.sol, { t: 15 });
    if (connu) {
      if (v.pol) {
        // pile : polarité des électrodes ; recharge : polarité du générateur (+ du côté de l'anode)
        if (o.gen) s += signe(anG ? 156 : 224, yFil - 22, '+') + signe(anG ? 224 : 156, yFil - 22, '−');
        else s += signe(xg - 26, 98, anG ? '−' : '+') + signe(xd + 26, 98, anG ? '+' : '−');
      }
      if (v.e) {
        const xa = anG ? xg : xd, xc = anG ? xd : xg;
        s += fl(xa, yEl - 4, xa, yFil + 12, COUL.e, { ep: 2.8, lt: 11 }) + fl(xc, yFil + 12, xc, yEl - 4, COUL.e, { ep: 2.8, lt: 11 });
        s += T(xa + (anG ? 12 : -12), 78, E, { t: 16, a: anG ? 'start' : 'end', c: COUL.eTexte }) + T(xc + (anG ? -12 : 12), 78, E, { t: 16, a: anG ? 'end' : 'start', c: COUL.eTexte });
      }
      if (v.I) {
        (anG ? [[136, 100], [280, 244]] : [[100, 136], [244, 280]]).forEach(([a, b]) => { s += fl(a, yFil, b, yFil, COUL.I, { ep: 2.8, lt: 11 }); });
        s += T(118, yFil - 12, 'I', { t: 16, g: 800 }) + T(262, yFil - 12, 'I', { t: 16, g: 800 });
      }
      if (v.ions) {
        s += fl(182, 120, 126, 120, COUL.ions, { ep: 2.4, lt: 10 }) + fl(198, 120, 254, 120, COUL.ions, { ep: 2.4, lt: 10 });
        s += T(154, 111, anG ? 'anions' : 'cations', { t: 14, c: ENCRE2 }) + T(226, 111, anG ? 'cations' : 'anions', { t: 14, c: ENCRE2 });
      }
      if (v.roles) {
        const pa = o.gen ? '' : ' (−)', pc = o.gen ? '' : ' (+)';
        s += T(cg, 273, anG ? `anode${pa} : oxydation` : `cathode${pc} : réduction`, { t: 14.5, c: COUL.eTexte });
        s += T(cd, 273, anG ? `cathode${pc} : réduction` : `anode${pa} : oxydation`, { t: 14.5, c: COUL.eTexte });
      }
    }
    if (o.demiG) s += T(cg, 300, o.demiG, { t: 15, g: 600 });
    if (o.demiD) s += T(cd, 300, o.demiD, { t: 15, g: 600 });
    const aria = o.aria || `Schéma d'une pile${o.gen ? ' reliée à un générateur' : ''} : à gauche, électrode ${sansBalises(G.electrode)} dans une solution de ${sansBalises(G.sol)} ; à droite, électrode ${sansBalises(D.electrode)} dans une solution de ${sansBalises(D.sol)} ; pont salin entre les deux béchers` +
      (connu && v.pol ? (o.gen ? ` ; borne + du générateur reliée à l'électrode de ${anG ? 'gauche' : 'droite'}` : ` ; borne − à ${anG ? 'gauche' : 'droite'}, borne + à ${anG ? 'droite' : 'gauche'}`) : '') +
      (connu && v.e ? ` ; électrons de l'électrode ${anG ? 'de gauche vers celle de droite' : 'de droite vers celle de gauche'} dans les fils` : '') +
      (connu && v.roles ? ` ; anode à ${anG ? 'gauche' : 'droite'}, cathode à ${anG ? 'droite' : 'gauche'}` : '') + '.';
    return cadre(380, H, s, aria, 480);
  }

  /* ---------- Électrolyseur ----------
     Géométrie commune avec l'outil du schéma (modules/schema.js) : générateur en haut au centre,
     électrodes en xg et xd, fils verticaux de yFil à yElec. */
  const CUVE = { W: 440, x0: 40, x1: 400, xg: 125, xd: 315, xGen: 220, yFil: 50, yElec: 116, yHaut: 150, yLiq: 176, yBas: 292 };
  function cuveSVG(o) {
    const C = CUVE, v = Object.assign({ pol: false, e: false, I: false, roles: false }, o.voir || {});
    const anG = o.anode === 'g', connu = o.anode === 'g' || o.anode === 'd';
    const G = o.g || {}, D = o.d || {};
    let s = '';
    // cuve et électrolyte
    s += `<rect x="${C.x0}" y="${C.yLiq}" width="${C.x1 - C.x0}" height="${C.yBas - C.yLiq}" fill="${o.couleur || COUL.solution}"/>`;
    s += `<path d="M${C.x0} ${C.yHaut} V${C.yBas} H${C.x1} V${C.yHaut}" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    // tubes à essai retournés sur les électrodes (recueil des gaz)
    [[C.xg, G], [C.xd, D]].forEach(([x, c]) => {
      if (!c.tube) return;
      s += `<path d="M${x - 24} ${C.yBas - 26} V${C.yHaut - 34} A24 24 0 0 1 ${x + 24} ${C.yHaut - 34} V${C.yBas - 26}" fill="#fff" fill-opacity=".35" stroke="${ENCRE2}" stroke-width="1.6"/>`;
    });
    // électrodes (le fil arrive au sommet ; avec un tube, l'électrode entre par le bas)
    [[C.xg, G], [C.xd, D]].forEach(([x, c]) => {
      if (c.tube) s += `<rect x="${x - 7}" y="${C.yBas - 70}" width="14" height="70" fill="${c.metal || COUL.metal}" stroke="${ENCRE}" stroke-width="1.4"/>`;
      else s += `<rect x="${x - 9}" y="${C.yElec}" width="18" height="${C.yBas - 26 - C.yElec}" rx="2" fill="${c.metal || COUL.metal}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      // dépôt de métal sur la partie immergée
      if (c.depot) s += `<rect x="${x - 13}" y="${C.yLiq + 8}" width="26" height="${C.yBas - 38 - C.yLiq}" rx="4" fill="${c.depot}" opacity=".9" stroke="${ENCRE}" stroke-width="1"/>`;
      // bulles de gaz
      if (c.gaz) {
        const y0 = c.tube ? C.yBas - 74 : C.yBas - 40;
        for (let k = 0; k < 6; k++) s += `<circle cx="${f1(x + (k % 2 ? 15 : -15) + (k % 3) * 2)}" cy="${f1(y0 - k * 14)}" r="${3 + (k % 2)}" fill="#fff" stroke="${ENCRE2}" stroke-width="1.1"/>`;
        s += T(c.tube ? x : x + (x < C.xGen ? 46 : -46), c.tube ? C.yHaut - 40 : C.yLiq + 24, c.gaz, { t: 14, g: 800, c: ENCRE2, fond: true });
      }
    });
    // fils : avec un tube, le fil descend à côté de la cuve et entre par le fond
    const fil = (x, c) => (c.tube ? `M${C.xGen} ${C.yFil} H${x < C.xGen ? C.x0 - 22 : C.x1 + 22} V${C.yBas + 14} H${x} V${C.yBas}` : `M${C.xGen} ${C.yFil} H${x} V${C.yElec}`);
    s += `<path d="${fil(C.xg, G)}" fill="none" stroke="${ENCRE}" stroke-width="2"/><path d="${fil(C.xd, D)}" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    if (o.A) s += `<circle cx="${G.tube ? C.x1 + 22 : C.xd - 40}" cy="${G.tube ? 120 : C.yFil}" r="16" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>` + T(G.tube ? C.x1 + 22 : C.xd - 40, (G.tube ? 120 : C.yFil) + 5, 'A', { t: 14, g: 800 });
    s += generateur(C.xGen, C.yFil);
    // noms des électrodes et espèces en solution
    if (G.nom) s += T(C.xg - 16, C.yHaut - 8, G.nom, { a: 'end', t: 14 });
    if (D.nom) s += T(C.xd + 16, C.yHaut - 8, D.nom, { a: 'start', t: 14 });
    if (o.sol) s += T(C.xGen, C.yBas - 12, o.sol, { t: 15, g: 700 });
    if (connu) {
      if (v.pol) s += signe(C.xGen + (anG ? -36 : 36), C.yFil - 24, '+') + signe(C.xGen + (anG ? 36 : -36), C.yFil - 24, '−');
      const xa = anG ? C.xg : C.xd, xc = anG ? C.xd : C.xg, ya = G.tube ? 70 : 74;
      if (v.e && !G.tube) {
        // électrons : ils partent de l'anode vers la borne + et arrivent à la cathode depuis la borne −
        s += fl(xa, C.yElec - 6, xa, C.yFil + 12, COUL.e, { ep: 2.6, lt: 11 }) + fl(xc, C.yFil + 12, xc, C.yElec - 6, COUL.e, { ep: 2.6, lt: 11 });
        s += T(xa + (anG ? -14 : 14), ya + 14, E, { a: anG ? 'end' : 'start', c: COUL.eTexte }) + T(xc + (anG ? 14 : -14), ya + 14, E, { a: anG ? 'start' : 'end', c: COUL.eTexte });
      }
      if (v.e && G.tube) {
        // fils horizontaux en haut : flèches sur les deux tronçons
        const d = anG ? 1 : -1;
        s += fl(C.xGen - 120 * d - 30, C.yFil, C.xGen - 120 * d + 30, C.yFil, COUL.e, { ep: 2.6, lt: 11 }) + fl(C.xGen + 120 * d - 30, C.yFil, C.xGen + 120 * d + 30, C.yFil, COUL.e, { ep: 2.6, lt: 11 });
        s += T(C.xGen - 120, C.yFil - 10, E, { c: COUL.eTexte }) + T(C.xGen + 120, C.yFil - 10, E, { c: COUL.eTexte });
      }
      if (v.I && !G.tube) {
        // courant (sens inverse des électrons) : de la borne + vers l'anode, de la cathode vers la borne −
        const sa = anG ? -1 : 1, sc = -sa;
        s += fl(C.xGen + sa * 42, C.yFil, C.xGen + sa * 92, C.yFil, COUL.I, { ep: 2.4, lt: 10 }) + fl(C.xGen + sc * 92, C.yFil, C.xGen + sc * 42, C.yFil, COUL.I, { ep: 2.4, lt: 10 });
        s += T(C.xGen + sa * 67, C.yFil - 10, 'I', { t: 14, g: 800 }) + T(C.xGen + sc * 67, C.yFil - 10, 'I', { t: 14, g: 800 });
      }
      if (v.roles) {
        s += T(C.xg, C.yBas + 26, anG ? 'anode : oxydation' : 'cathode : réduction', { t: 14, c: COUL.eTexte });
        s += T(C.xd, C.yBas + 26, anG ? 'cathode : réduction' : 'anode : oxydation', { t: 14, c: COUL.eTexte });
      }
    }
    let h = C.yBas + 14;
    if (v.roles && connu) h = C.yBas + 38;
    if (G.tube || D.tube) h = Math.max(h, C.yBas + 24);
    if (o.casesRoles) h = Math.max(h, C.yBas + 50);      // schéma à compléter : demi-équations sous les cases anode / cathode
    if (o.demiG || o.demiD) {
      h += 28;
      if (o.demiG) s += T(C.xg, h - 8, o.demiG, { t: 13, g: 600 });
      if (o.demiD) s += T(C.xd, h - 8, o.demiD, { t: 13, g: 600 });
    }
    return { s, h };
  }
  function figCuve(o) {
    const r = cuveSVG(o), anG = o.anode === 'g';
    const v = o.voir || {};
    const aria = o.aria || `Électrolyseur : cuve contenant ${o.sol ? sansBalises(o.sol) : 'une solution électrolytique'}, deux électrodes${o.g && o.g.nom ? ` (à gauche : ${sansBalises(o.g.nom)}` : ''}${o.d && o.d.nom ? `, à droite : ${sansBalises(o.d.nom)})` : o.g && o.g.nom ? ')' : ''} reliées à un générateur` +
      (o.anode && v.pol ? ` ; borne + du générateur reliée à l'électrode de ${anG ? 'gauche' : 'droite'}` : '') +
      (o.anode && v.e ? ` ; les électrons partent de l'électrode de ${anG ? 'gauche' : 'droite'} et arrivent à celle de ${anG ? 'droite' : 'gauche'}` : '') +
      (o.anode && v.roles ? ` ; anode à ${anG ? 'gauche' : 'droite'}, cathode à ${anG ? 'droite' : 'gauche'}` : '') + '.';
    return cadre(CUVE.W, r.h, r.s, aria, 480);
  }

  /* ---------- Chaîne énergétique ---------- */
  function figChaine(o) {
    // format resserré (420 de large) et textes grands : lisible sur téléphone
    let s = `<ellipse cx="210" cy="56" rx="80" ry="34" fill="${COUL.fond}" stroke="${ENCRE}" stroke-width="2"/>` + T(210, 62, o.conv, { t: 17 });
    s += fl(4, 56, 128, 56, ENCRE, { ep: 2.6, lt: 12 }) + T(64, 42, o.entree, { t: 16, g: 700 });
    s += fl(292, 56, 416, 56, ENCRE, { ep: 2.6, lt: 12 }) + T(354, 42, o.sortie, { t: 16, g: 700 });
    s += fl(210, 92, 210, 136, ENCRE2, { ep: 2.2, lt: 11 }) + T(222, 124, o.pertes || 'E perdue (thermique)', { t: 15, g: 600, c: ENCRE2, a: 'start' });
    return cadre(420, 146, s, `Chaîne énergétique : ${sansBalises(o.entree)} entre dans ${sansBalises(o.conv)}, qui fournit ${sansBalises(o.sortie)} ; une partie est perdue, principalement sous forme thermique.`, 480);
  }

  /* ---------- Exercice 10 : bague assimilée à un tore ---------- */
  function figTore() {
    let s = '';
    // coupe : deux ellipses (largeur b, hauteur a), D entre leurs centres
    s += `<ellipse cx="70" cy="80" rx="22" ry="42" fill="#d9d5cc" stroke="${ENCRE}" stroke-width="1.8"/><ellipse cx="250" cy="80" rx="22" ry="42" fill="#d9d5cc" stroke="${ENCRE}" stroke-width="1.8"/>`;
    s += `<path d="M70 38 H250 M70 122 H250" stroke="${ENCRE2}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
    s += fl(70, 150, 250, 150, ENCRE, { ep: 1.4, lt: 8, double: true }) + T(160, 168, 'D', { t: 14 });
    s += fl(48, 18, 92, 18, ENCRE, { ep: 1.4, lt: 7, double: true }) + T(70, 12, 'b', { t: 14 });
    s += fl(30, 38, 30, 122, ENCRE, { ep: 1.4, lt: 7, double: true }) + T(20, 86, 'a', { t: 14, a: 'end' });
    s += T(160, 200, 'coupe', { t: 12, g: 600, c: ENCRE2 });
    // vue de dessus : anneau
    s += `<circle cx="420" cy="86" r="92" fill="#d9d5cc" stroke="${ENCRE}" stroke-width="1.8"/><circle cx="420" cy="86" r="48" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>`;
    s += fl(350, 170, 490, 170, ENCRE, { ep: 1.4, lt: 8, double: true }) + T(420, 188, 'D', { t: 14 });
    s += `<path d="M350 86 V160 M490 86 V160" stroke="${ENCRE2}" stroke-width="1" stroke-dasharray="4 3"/>`;
    s += fl(328, 14, 372, 14, ENCRE, { ep: 1.4, lt: 7, double: true }) + T(350, 8, 'b', { t: 14 }) + `<path d="M328 18 V80 M372 18 V80" stroke="${ENCRE2}" stroke-width="1" stroke-dasharray="4 3"/>`;
    s += T(420, 200, 'vue de dessus', { t: 12, g: 600, c: ENCRE2 });
    return cadre(540, 210, s, 'Tore : en coupe, deux ellipses de largeur b et de hauteur a dont les centres sont distants de D ; vue de dessus, un anneau de largeur b et de diamètre moyen D.', 520);
  }

  /* ---------- Exercice 11 : piscine et électrolyseur ---------- */
  function figPiscine() {
    let s = `<path d="M60 60 L150 30 H470 L380 60 Z" fill="${COUL.bleu}" stroke="${ENCRE}" stroke-width="1.6"/>`;
    s += `<path d="M60 60 V150 H380 V60 M380 150 L470 120 V30" fill="none" stroke="${ENCRE}" stroke-width="1.6"/><rect x="62" y="62" width="316" height="86" fill="${COUL.bleu}" opacity=".7"/>`;
    s += T(100, 38, 'ℓ = 15 m', { t: 13, a: 'end' }) + T(310, 24, 'L = 25 m', { t: 13 }) + T(482, 80, '2,5 m', { t: 13, a: 'start' });
    s += `<path d="M30 110 H58 M30 110 V210 H200 M382 110 H420 V210 H280" fill="none" stroke="${ENCRE2}" stroke-width="4"/>`;
    s += `<rect x="200" y="186" width="80" height="48" rx="6" fill="#fff" stroke="${ENCRE}" stroke-width="1.8"/>` + T(240, 214, 'électrolyseur', { t: 12, g: 700 });
    return cadre(520, 244, s, 'Piscine de largeur 15 m, de longueur 25 m et de profondeur 2,5 m ; l\'eau circule dans un électrolyseur.', 500);
  }

  Object.assign(ELY, { figPile, CUVE, cuveSVG, figCuve, figChaine, figTore, figPiscine, Tsvg: T, signeSvg: signe, generateurSvg: generateur });
})();
