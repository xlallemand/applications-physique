/* ============================================================
   SYNTHESE : montage à reflux et ampoule à décanter (SVG, gestes, animation)
   Outil partagé (docs/prompts-tspe/00-commun.md §9) : application de Terminale
   « Synthèse organique » (synthese-organique/, mode 'tle') et application de
   Seconde « Synthèse et montage à reflux » (synthese/, mode '2de').
   S'appuie sur ETAPES (assets/etapes.js : gestes dans l'ordre, refus expliqués) ;
   même style que PAILLASSE (contours --ink-2, verre --sheet, liquide --cle-bg).
   Aucun texte propre à une application : les espèces, les réactifs et les
   textes particuliers sont passés en options. Styles : assets/synthese.css
   (classes synth-). Plusieurs exemplaires par page, aucun état global.

   FIGURES FIXES (cours, fiches, questions)
     SYNTHESE.figure(type, o) → code HTML d'un <svg>
       type 'reflux'   montage à reflux complet ; o = { bicol, ampouleCoulee, legendes: [id] | true,
                       textes: { id: texte } (légendes), chauffage, eau, aria }
       type 'air'      réfrigérant à air sur un erlenmeyer, agitateur magnétique chauffant
       type 'deanStark' montage Dean-Stark (le produit eau est piégé dans le tube gradué)
       type 'ampoule'  ampoule à décanter : o = { haut: { nom, teinte }, bas: { nom }, legendes }
       Identifiants des légendes du reflux : refrigerant, entree, sortie, ballon, melange, grains,
       chauffe, support, potence, ampouleCoulee.

   MONTAGE À REFLUX INTERACTIF
     SYNTHESE.reflux(zone, o) → contrôleur
       zone : conteneur de la figure (SVG recalculé à sa taille)
       o.niveau      '2de' | 'tle' (textes par défaut ; 'tle' propose ballon bicol et ampoule de coulée
                     si o.bicol / o.ampouleCoulee)
       o.palette     élément où placer le matériel et les actions (sinon sous la figure)
       o.reactifs    [{ id, nom }] réactifs versés dans le ballon, dans l'ordre du protocole
       o.grains      nom de ce qui régularise l'ébullition ('billes de verre' en 2de, 'grains de pierre ponce' en Tle)
       o.ballonMouille   texte du refus si l'on prend le ballon mouillé (sinon il n'est pas proposé)
       o.verifier(geste, etat) → message de refus propre à l'application (ou null)
       o.aide        vrai : la consigne de l'étape en cours est écrite (sinon seulement les étapes faites)
       o.textes      { etape-id: consigne } pour remplacer une consigne
       o.onEtat(etat), o.onAvance(etape), o.onRefus(message), o.onFin(), o.onTemps(t_min, avancement)
     Contrôleur : { etat, assembler(), recommencer(), proposer(geste), moteur (ETAPES),
                    anim: { lecture(), pause(), enCours(), vitesse(v), chauffer(b), eau(b), pas(), zero() },
                    legender(liste, opts), finLegendes(), redessiner(), detruire() }
     Gestes : { type: 'poser', objet, cible } (matériel glissé ou touché puis cible touchée),
              { type: 'action', nom: 'fixer' | 'eau' | 'chauffage' }.
     Animation (une fois monté) : ébullition, vapeurs qui montent et se condensent dans le
       réfrigérant, gouttes qui retombent ; eau qui circule de bas en haut ; sans eau, les
       vapeurs s'échappent par le haut. Horloge en minutes, avancement x / x_max modèle
       (montée exponentielle, bien plus rapide à chaud). prefers-reduced-motion : pas
       d'animation automatique, anim.pas() avance de 2 min.
     legender(liste, { etiquettes: [{ id, texte }], onJuste(id), onFaux(message), onFin() }) :
       cibles numérotées sur la figure, étiquettes dans liste (toucher l'étiquette puis la cible,
       ou glisser l'étiquette sur la cible).

   AMPOULE À DÉCANTER INTERACTIVE
     SYNTHESE.ampoule(zone, o) → contrôleur
       o.especes   [{ id, nom, densite, soluble (vrai : très soluble dans la phase aqueuse) }]
                   (l'eau et le solvant de la phase aqueuse compris, avec soluble: true)
       o.aqueuse   { nom ('phase aqueuse'), densite } ; o.organique { nom }
       o.relargage vrai : la phase aqueuse est de l'eau salée (d = 1,2 par défaut), versée avec le mélange
       o.sechage   vrai : séchage de la phase organique au sulfate de magnésium anhydre, puis filtration
       o.palette, o.onAvance, o.onRefus, o.onFin, o.onEtat, o.textes, o.aide
     Étapes : verser, boucher, agiter (en dégazant), décanter, placer les phases, placer les espèces,
       ôter le bouchon, éliminer la phase aqueuse (robinet), (sécher, filtrer).
     Contrôleur : { etat, moteur, recommencer(),
                    phaseDe(id) ('organique' | 'aqueuse'), organiqueEnHaut(), redessiner() }
   ============================================================ */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const r1 = v => Math.round(v * 10) / 10;
  const virg = v => String(v).replace('.', ',');
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = t => String(t).replace(/</g, '&lt;');
  const txt = (x, y, t, cls, ancre) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'synth-txt'}" text-anchor="${ancre || 'middle'}">${t}</text>`;

  /* ============================================================
     GÉOMÉTRIE DU MONTAGE À REFLUX (viewBox 0 0 320 540)
     ============================================================ */
  const G = {
    W: 320, H: 540, sol: 525, tige: 36, cx: 175,
    ballon: { y: 378, r: 34 }, col: 312,
    ref: { bas: 300, haut: 96, sommet: 74, entree: 280, sortie: 108, boules: [130, 170, 210, 250] },
    support: { haut: 414, bas: 470 },
    robinet: { x: 298, y: 446 }, evier: { x1: 250, x2: 318, y: 505 },
  };
  // points d'ancrage des légendes et des cibles (coordonnées de la figure)
  const ANCRES = {
    refrigerant: [189, 190], entree: [206, 280], sortie: [206, 108], ballon: [141, 368], melange: [175, 396],
    grains: [168, 405], chauffe: [127, 400], support: [125, 470], potence: [36, 260], ampouleCoulee: [250, 262],
    pince: [100, 330],
  };
  const LEGENDES = {
    refrigerant: 'réfrigérant à boules', entree: 'entrée d\'eau', sortie: 'sortie d\'eau', ballon: 'ballon', melange: 'mélange réactionnel',
    grains: 'grains de pierre ponce', chauffe: 'chauffe-ballon', support: 'support élévateur', potence: 'potence', ampouleCoulee: 'ampoule de coulée',
  };

  // ----- éléments dessinés -----
  function potence() {
    return `<rect x="16" y="${G.sol - 12}" width="120" height="12" rx="2" class="synth-metal"/><rect x="${G.tige - 3}" y="30" width="6" height="${G.sol - 42}" class="synth-metal"/>`;
  }
  function support(yP) {
    const x1 = 120, x2 = 230, b = G.sol - 6;
    return `<g class="synth-support"><rect x="${x1}" y="${b}" width="${x2 - x1}" height="6" class="synth-metal"/>` +
      `<path d="M${x1 + 8},${b} L${x2 - 8},${yP + 8} M${x2 - 8},${b} L${x1 + 8},${yP + 8}" class="synth-ciseaux"/>` +
      `<rect x="${x1}" y="${yP}" width="${x2 - x1}" height="8" class="synth-metal"/>` +
      `<rect x="${x2}" y="${r1((b + yP) / 2 - 5)}" width="12" height="10" rx="2" class="synth-metal"/></g>`;
  }
  function chauffeBallon(yP, allume) {
    const yh = yP - 52, c = G.ballon.y, r = G.ballon.r + 4;
    const dy = Math.sqrt(Math.max(0, r * r - (yh - c) * (yh - c)));
    return `<g class="synth-chauffe"><path d="M126,${yh} L126,${yP} L224,${yP} L224,${yh} L${r1(G.cx + dy)},${yh} A${r},${r} 0 0 1 ${r1(G.cx - dy)},${yh} Z" class="synth-boitier"/>` +
      `<circle cx="140" cy="${yP - 12}" r="4.5" class="synth-voyant${allume ? ' allume' : ''}"/>` +
      (allume ? `<path d="M${r1(G.cx - 26)},${yP - 8} q4,-5 8,0 t8,0 t8,0 t8,0 t8,0 t8,0" class="synth-chaleur"/>` : '') + '</g>';
  }
  // contour du ballon (col compris) ; bicol : second col incliné à 40°
  function ballon(o) {
    const { y, r } = G.ballon, cx = G.cx, xg = cx - 7, xd = cx + 7, dy = Math.sqrt(r * r - 49);
    const chemin = `M${xg},${G.col} L${xg},${r1(y - dy)} A${r},${r} 0 1 0 ${xd},${r1(y - dy)} L${xd},${G.col}`;
    const fond = `M${xg},${G.col} L${xg},${r1(y - dy)} A${r},${r} 0 1 0 ${xd},${r1(y - dy)} L${xd},${G.col} Z`;
    let s = `<path d="${fond}" class="synth-verre"/>`;
    if (o.niveau) {
      const hl = y + r - o.niveau * r * 1.25;
      s += `<clipPath id="${o.id}-l"><circle cx="${cx}" cy="${y}" r="${r - 1}"/></clipPath><rect x="${cx - r}" y="${r1(hl)}" width="${2 * r}" height="${r1(y + r - hl)}" class="synth-liquide" clip-path="url(#${o.id}-l)"/>` +
        `<line x1="${cx - r}" y1="${r1(hl)}" x2="${cx + r}" y2="${r1(hl)}" class="synth-surface" clip-path="url(#${o.id}-l)"/>`;
    }
    if (o.grains) for (let k = 0; k < 5; k++) s += `<circle cx="${cx - 14 + k * 7}" cy="${y + r - 5 - (k % 2) * 3}" r="2.6" class="synth-grain"/>`;
    s += `<path d="${chemin}" class="synth-trait"/>`;
    if (o.bicol) s += `<g transform="translate(${cx},${y}) rotate(40)"><rect x="-6" y="${-r - 34}" width="12" height="36" class="synth-verre"/><path d="M-6,${-r + 2} L-6,${-r - 34} M6,${-r + 2} L6,${-r - 34}" class="synth-trait"/></g>`;
    return s;
  }
  function ampouleCoulee() {
    const r = G.ballon.r;
    return `<g transform="translate(${G.cx},${G.ballon.y}) rotate(40)"><rect x="-3" y="${-r - 60}" width="6" height="30" class="synth-verre"/><path d="M-3,${-r - 32} L-3,${-r - 60} M3,${-r - 32} L3,${-r - 60}" class="synth-trait"/>` +
      `<rect x="-9" y="${-r - 52}" width="18" height="6" rx="2" class="synth-robinet"/>` +
      `<path d="M-3,${-r - 60} L-16,${-r - 82} Q-18,${-r - 112} 0,${-r - 118} Q18,${-r - 112} 16,${-r - 82} L3,${-r - 60}" class="synth-verre"/>` +
      `<path d="M-3,${-r - 60} L-16,${-r - 82} Q-18,${-r - 112} 0,${-r - 118} Q18,${-r - 112} 16,${-r - 82} L3,${-r - 60}" class="synth-trait"/>` +
      `<path d="M-14,${-r - 80} L14,${-r - 80} L16,${-r - 82} Q18,${-r - 98} 13,${-r - 104} L-13,${-r - 104} Q-18,${-r - 98} -16,${-r - 82} Z" class="synth-liquide"/></g>`;
  }
  function refrigerant(o) {
    const R = G.ref, cx = G.cx;
    let s = `<rect x="161" y="${R.haut}" width="28" height="${R.bas - R.haut - 8}" rx="9" class="synth-${o.eau ? 'eau' : 'verre'}"/>`;
    // tube intérieur à boules
    s += `<rect x="171" y="${R.sommet}" width="8" height="${G.col - R.sommet}" class="synth-verre"/>`;
    R.boules.forEach(y => { s += `<circle cx="${cx}" cy="${y}" r="10" class="synth-verre"/>`; });
    let g = `M171,${R.sommet} `, d = `M179,${R.sommet} `;
    R.boules.forEach(y => { g += `L171,${y - 9} A10,10 0 0 0 171,${y + 9} `; d += `L179,${y - 9} A10,10 0 0 1 179,${y + 9} `; });
    g += `L171,${G.col}`; d += `L179,${G.col}`;
    s += `<path d="${g}" class="synth-trait"/><path d="${d}" class="synth-trait"/>`;
    s += `<rect x="161" y="${R.haut}" width="28" height="${R.bas - R.haut - 8}" rx="9" class="synth-trait"/>`;
    // embouts d'entrée et de sortie de l'eau
    [R.entree, R.sortie].forEach(y => { s += `<rect x="189" y="${y - 4}" width="17" height="8" class="synth-verre"/><path d="M189,${y - 4} L206,${y - 4} M189,${y + 4} L206,${y + 4}" class="synth-trait"/>`; });
    // rodage sous le réfrigérant
    s += `<rect x="169" y="${R.bas - 8}" width="12" height="${G.col - R.bas + 8}" class="synth-rodage"/>`;
    return s;
  }
  function pince(y, x2) { return `<path d="M${G.tige},${y} L${x2 - 4},${y}" class="synth-pince"/><rect x="${x2 - 6}" y="${y - 5}" width="${2 * (G.cx - x2) + 12}" height="10" rx="3" class="synth-pince-m"/>`; }
  function robinetEvier() {
    const R = G.robinet, E = G.evier;
    return `<path d="M${E.x1},${E.y} L${E.x1 + 4},${G.sol} L${E.x2 - 4},${G.sol} L${E.x2},${E.y}" class="synth-evier"/>` +
      `<path d="M${R.x + 14},${R.y - 30} L${R.x + 14},${R.y - 6} L${R.x},${R.y - 6} L${R.x},${R.y + 4}" class="synth-tuyau-metal"/>` +
      `<circle cx="${R.x + 14}" cy="${R.y - 20}" r="5" class="synth-metal"/>` + txt(E.x1 + 22, E.y + 14, 'évier', 'synth-txt-p');
  }
  // tuyau de l'eau : de (x1, y1) à (x2, y2)
  const tuyau = (x1, y1, x2, y2, cls) => `<path d="M${x1},${y1} C${x1 + 60},${y1} ${x2},${(y1 + y2) / 2} ${x2},${y2}" class="${cls}"/>`;
  function tuyaux(e) {
    let s = '';
    const R = G.ref;
    const yA = e.arrivee === 'haut' ? R.sortie : R.entree, yS = e.sortie === 'bas' ? R.entree : R.sortie;
    if (e.arrivee) s += tuyau(206, yA, G.robinet.x, G.robinet.y + 4, 'synth-tuyau') + (e.eau ? tuyau(206, yA, G.robinet.x, G.robinet.y + 4, 'synth-flux synth-flux-inv') : '');
    if (e.sortie) s += tuyau(206, yS, 286, G.evier.y - 2, 'synth-tuyau') + (e.eau ? tuyau(206, yS, 286, G.evier.y - 2, 'synth-flux') : '');
    return s;
  }
  function bouchon(x, y) { return `<path d="M${x - 7},${y} L${x - 8},${y - 12} Q${x},${y - 17} ${x + 8},${y - 12} L${x + 7},${y} Z" class="synth-bouchon"/>`; }

  // dessin complet du montage d'après l'état e
  function dessinReflux(e, id) {
    const yP = e.supportBas ? G.support.bas : G.support.haut;
    let s = potence() + robinetEvier();
    if (e.support) s += support(yP);
    if (e.chauffe) s += chauffeBallon(yP, e.chauffage);
    if (e.ballon) {
      s += ballon({ id, niveau: e.niveau || 0, grains: e.grains, bicol: e.bicol });
      if (e.fixe) s += pince(330, 168);
    }
    if (e.ampouleCoulee) s += ampouleCoulee();
    if (e.refrigerant) { s += refrigerant(e) + pince(190, 161); }
    s += tuyaux(e);
    if (e.bouchonHaut) s += bouchon(G.cx, G.ref.sommet);
    return s;
  }

  // légendes fixes : étiquette à gauche ou à droite, trait vers le point d'ancrage
  function legendes(ids, textes) {
    const gauche = ['potence', 'ballon', 'chauffe', 'support', 'grains'];
    const yL = { refrigerant: 170, sortie: 92, entree: 300, melange: 430, ampouleCoulee: 236, potence: 236, ballon: 350, grains: 412, chauffe: 440, support: 500 };
    return ids.map(k => {
      const [x, y] = ANCRES[k], g = gauche.indexOf(k) >= 0, xt = g ? 70 : 322, yt = yL[k] || y;
      return `<line x1="${x}" y1="${y}" x2="${xt}" y2="${yt}" class="synth-fil"/>` + txt(xt + (g ? 0 : 4), yt + 4, esc((textes && textes[k]) || LEGENDES[k]), 'synth-leg', g ? 'end' : 'start');
    }).join('');
  }

  /* Petit écran (téléphone) : les légendes, trop petites dans le dessin, sont remplacées par des numéros,
     expliqués sous la figure dans une liste en taille normale.
     reperes(l, vb) : l = [[x1, y1, x2, y2, texte]…] (trait de l'objet au numéro) ; vb : largeur de la figure */
  const petit = () => window.innerWidth < 520;
  function reperes(l, vb) {
    const k = vb / 310;
    return l.map(([x1, y1, x2, y2], i) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="synth-fil"/><circle cx="${x2}" cy="${y2}" r="${r1(11 * k)}" class="synth-num"/>` +
      `<text x="${x2}" y="${r1(y2 + 4.5 * k)}" text-anchor="middle" class="synth-num-t" style="font-size:${r1(13 * k)}px">${i + 1}</text>`).join('');
  }
  const avecListe = (svg, textes) => `<div class="synth-etroit">${svg}<ol class="synth-legende">${textes.map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ol></div>`;
  // place des numéros du montage à reflux : point visé, puis centre du numéro
  const REP_REFLUX = { refrigerant: [161, 222, 98, 226], sortie: [206, 108, 246, 72], entree: [206, 280, 250, 244], ballon: [141, 368, 84, 352], melange: [180, 396, 258, 392],
    chauffe: [127, 400, 84, 392], support: [125, 470, 84, 470], potence: [36, 270, 72, 284], grains: [168, 405, 240, 425], ampouleCoulee: [250, 262, 268, 214] };

  // figure fixe : montage à reflux, réfrigérant à air, Dean-Stark, ampoule
  let nFig = 0;
  function figure(type, o) {
    o = o || {};
    const id = 'synth-f' + (++nFig);
    if (type === 'air') return figureAir(o);
    if (type === 'deanStark') return figureDeanStark(o);
    if (type === 'ampoule') return figureAmpoule(o, id);
    const e = { support: true, chauffe: true, ballon: true, niveau: .55, grains: true, fixe: true, refrigerant: true, arrivee: 'bas', sortie: 'haut',
      eau: o.eau !== false, chauffage: o.chauffage, bicol: o.bicol || o.ampouleCoulee, ampouleCoulee: o.ampouleCoulee };
    let leg = o.legendes === true ? ['refrigerant', 'sortie', 'entree', 'ballon', 'melange', 'chauffe', 'support', 'potence'].concat(o.ampouleCoulee ? ['ampouleCoulee'] : []) : (o.legendes || []);
    if (leg.length && petit()) {
      const l = leg.map(k => REP_REFLUX[k].concat([esc((o.textes && o.textes[k]) || LEGENDES[k])]));
      return avecListe(`<svg viewBox="0 20 320 515" class="synth-figure" role="img" aria-label="${esc(o.aria || 'Montage de chauffage à reflux')}">${dessinReflux(e, id)}${reperes(l, 320)}</svg>`, l.map(x => x[4]));
    }
    return `<svg viewBox="${leg.length ? -80 : 0} 20 ${leg.length ? 530 : 320} 515" class="synth-figure" role="img" aria-label="${esc(o.aria || 'Montage de chauffage à reflux')}">${dessinReflux(e, id)}${legendes(leg, o.textes)}</svg>`;
  }
  function figureAir(o) {
    const leg = o.legendes !== false, et = leg && petit();
    const l = [[171, 70, 212, 62, 'réfrigérant à air'], [186, 212, 232, 192, 'erlenmeyer'], [172, 226, 232, 222, 'réactifs'], [236, 262, 268, 262, 'agitateur magnétique chauffant']];
    const s = `<svg viewBox="${et ? '10 22 280 276' : '0 0 380 300'}" class="synth-figure" role="img" aria-label="Chauffage avec un réfrigérant à air">
      <rect x="20" y="284" width="${et ? 260 : 340}" height="6" class="synth-metal"/><rect x="40" y="30" width="6" height="254" class="synth-metal"/>
      <rect x="90" y="246" width="150" height="38" rx="8" class="synth-boitier"/><circle cx="112" cy="265" r="6" class="synth-metal"/><circle cx="218" cy="265" r="6" class="synth-metal"/>
      <path d="M140,246 L148,180 L148,150 L182,150 L182,180 L190,246 Z" class="synth-verre"/>
      <path d="M143,246 L149,200 L181,200 L187,246 Z" class="synth-liquide"/><rect x="157" y="236" width="16" height="5" rx="2.5" class="synth-grain"/>
      <path d="M140,246 L148,180 L148,150 M182,150 L182,180 L190,246 Z" class="synth-trait"/>
      <rect x="159" y="40" width="12" height="118" class="synth-verre"/><path d="M159,40 L159,158 M171,40 L171,158" class="synth-trait"/>
      ${bouchon(165, 158)}<path d="M46,120 L160,120" class="synth-pince"/>
      ${et ? reperes(l, 280) : leg ? `<line x1="171" y1="70" x2="250" y2="60" class="synth-fil"/>${txt(254, 64, 'réfrigérant à air', 'synth-leg', 'start')}
      <line x1="186" y1="220" x2="250" y2="200" class="synth-fil"/>${txt(254, 204, 'erlenmeyer', 'synth-leg', 'start')}
      <line x1="165" y1="232" x2="250" y2="228" class="synth-fil"/>${txt(254, 232, 'réactifs', 'synth-leg', 'start')}
      <line x1="236" y1="262" x2="250" y2="262" class="synth-fil"/>${txt(254, 260, 'agitateur magnétique', 'synth-leg', 'start')}${txt(254, 274, 'chauffant', 'synth-leg', 'start')}` : ''}
    </svg>`;
    return et ? avecListe(s, l.map(x => x[4])) : s;
  }
  function figureDeanStark(o) {
    const leg = o.legendes !== false, et = leg && petit();
    const l = [[213, 80, 252, 80, 'réfrigérant'], [208, 232, 252, 222, 'phase organique (retombe dans le ballon)'], [208, 290, 252, 280, 'eau piégée (plus dense, au fond)'], [212, 330, 252, 334, 'tube gradué à robinet'], [62, 318, 36, 284, 'mélange réactionnel']];
    // ballon à gauche, bras latéral, tube gradué (piège) sous le réfrigérant
    const s = `<svg viewBox="${et ? '-5 5 300 412' : '0 0 380 420'}" class="synth-figure" role="img" aria-label="Montage Dean-Stark">
      <circle cx="90" cy="330" r="40" class="synth-verre"/><clipPath id="ds-cl"><circle cx="90" cy="330" r="39"/></clipPath>
      <rect x="40" y="335" width="100" height="40" class="synth-liquide" clip-path="url(#ds-cl)"/>
      <circle cx="90" cy="330" r="40" class="synth-trait" fill="none"/>
      <rect x="83" y="240" width="14" height="54" class="synth-verre"/><path d="M83,292 L83,240 M97,292 L97,252" class="synth-trait"/>
      <path d="M83,240 L83,226 L190,190 L190,204 L97,236 L97,252" class="synth-verre"/><path d="M83,240 L83,226 L190,190 M97,252 L97,236 L190,204" class="synth-trait"/>
      <rect x="190" y="160" width="18" height="160" class="synth-verre"/>
      <rect x="191" y="250" width="16" height="70" class="synth-eau-piege"/><rect x="191" y="214" width="16" height="36" class="synth-liquide"/>
      <path d="M190,160 L190,190 M190,204 L190,320 L208,320 L208,160" class="synth-trait"/>
      ${[0, 1, 2, 3, 4, 5].map(k => `<line x1="208" y1="${300 - k * 16}" x2="202" y2="${300 - k * 16}" class="synth-grad"/>`).join('')}
      <rect x="190" y="320" width="18" height="8" class="synth-verre"/><rect x="186" y="326" width="26" height="7" rx="2" class="synth-robinet"/><path d="M199,333 L199,350" class="synth-trait"/>
      <rect x="185" y="30" width="28" height="122" rx="9" class="synth-eau"/><rect x="195" y="16" width="8" height="150" class="synth-verre"/>
      <path d="M195,16 L195,166 M203,16 L203,166" class="synth-trait"/><rect x="185" y="30" width="28" height="122" rx="9" class="synth-trait"/>
      <rect x="50" y="370" width="80" height="40" rx="6" class="synth-boitier"/>
      ${et ? reperes(l, 300) : leg ? `<line x1="213" y1="80" x2="250" y2="80" class="synth-fil"/>${txt(254, 84, 'réfrigérant', 'synth-leg', 'start')}
      <line x1="208" y1="232" x2="250" y2="214" class="synth-fil"/>${txt(254, 210, 'phase organique', 'synth-leg', 'start')}${txt(254, 224, '(retombe dans le ballon)', 'synth-txt-p', 'start')}
      <line x1="208" y1="290" x2="250" y2="290" class="synth-fil"/>${txt(254, 286, 'eau piégée', 'synth-leg', 'start')}${txt(254, 300, '(plus dense, au fond)', 'synth-txt-p', 'start')}
      <line x1="212" y1="330" x2="250" y2="340" class="synth-fil"/>${txt(254, 344, 'tube gradué à robinet', 'synth-leg', 'start')}
      <line x1="50" y1="345" x2="20" y2="300" class="synth-fil"/>${txt(10, 294, 'mélange réactionnel', 'synth-leg', 'start')}` : ''}
    </svg>`;
    return et ? avecListe(s, l.map(x => x[4])) : s;
  }

  /* ============================================================
     AMPOULE À DÉCANTER (viewBox 0 0 300 480)
     ============================================================ */
  const A = { cx: 150, haut: 70, bas: 320, robinet: 336, pointe: 390 };
  // demi-largeur du corps de l'ampoule (poire) à la hauteur y
  function largeurA(y) {
    const t = (y - A.haut) / (A.bas - A.haut);           // 0 en haut, 1 en bas
    if (t < 0) return 9;
    if (t < .12) return 9 + (60 - 9) * Math.sin(Math.PI / 2 * t / .12) * .6;
    if (t < .55) return 39 + (60 - 39) * Math.sin(Math.PI / 2 * (t - .12) / .43);
    return 60 - (60 - 6) * Math.pow((t - .55) / .45, 1.15);
  }
  function contourA() {
    const g = [], d = [];
    for (let y = A.haut; y <= A.bas; y += 4) { g.push(`${r1(A.cx - largeurA(y))},${y}`); d.push(`${r1(A.cx + largeurA(y))},${y}`); }
    return 'M' + g.join(' L') + ' L' + d.reverse().join(' L') + ' Z';
  }
  // hauteur d'une phase : fraction f du volume total (depuis le bas)
  function hauteurA(f) {
    const N = 120, cum = [0];
    for (let k = 1; k <= N; k++) { const y = A.bas - (A.bas - A.haut) * (k - .5) / N, w = largeurA(y); cum.push(cum[k - 1] + w * w); }
    const cible = f * cum[N];
    for (let k = 1; k <= N; k++) if (cum[k] >= cible) return A.bas - (A.bas - A.haut) * (k - 1 + (cible - cum[k - 1]) / (cum[k] - cum[k - 1])) / N;
    return A.haut;
  }
  function dessinAmpoule(e, id) {
    const ch = contourA(), yLiq = hauteurA(e.volume || 0), yInt = hauteurA((e.volume || 0) * .55);
    let s = `<rect x="20" y="460" width="260" height="8" class="synth-metal"/><rect x="40" y="40" width="6" height="420" class="synth-metal"/>` +
      `<path d="M46,${A.bas - 70} L${A.cx - 44},${A.bas - 70}" class="synth-pince"/><ellipse cx="${A.cx}" cy="${A.bas - 70}" rx="46" ry="5" class="synth-anneau"/>`;
    s += `<path d="${ch}" class="synth-verre"/><clipPath id="${id}-a"><path d="${ch}"/></clipPath>`;
    if (e.volume) {
      if (!e.decante) s += `<rect x="${A.cx - 70}" y="${r1(yLiq)}" width="140" height="${r1(A.bas - yLiq)}" class="synth-trouble" clip-path="url(#${id}-a)"/>`;
      else {
        if (!e.elimine) s += `<rect x="${A.cx - 70}" y="${r1(yInt)}" width="140" height="${r1(A.bas - yInt)}" class="synth-aqueuse" clip-path="url(#${id}-a)"/>`;
        if (!e.recupere) {
          const yo = e.elimine ? hauteurA((e.volume || 0) * .45) : yLiq, yb = e.elimine ? A.bas : yInt;
          s += `<rect x="${A.cx - 70}" y="${r1(yo)}" width="140" height="${r1(yb - yo)}" class="synth-organique" clip-path="url(#${id}-a)"/>`;
          s += `<line x1="${A.cx - 70}" y1="${r1(yo)}" x2="${A.cx + 70}" y2="${r1(yo)}" class="synth-surface" clip-path="url(#${id}-a)"/>`;
        }
        if (!e.elimine) s += `<line x1="${A.cx - 70}" y1="${r1(yInt)}" x2="${A.cx + 70}" y2="${r1(yInt)}" class="synth-interface" clip-path="url(#${id}-a)"/>`;
      }
    }
    s += `<path d="${ch}" class="synth-trait"/>`;
    // col, bouchon, robinet, tube
    s += `<rect x="${A.cx - 9}" y="${A.haut - 26}" width="18" height="28" class="synth-verre"/><path d="M${A.cx - 9},${A.haut + 2} L${A.cx - 9},${A.haut - 26} M${A.cx + 9},${A.haut + 2} L${A.cx + 9},${A.haut - 26}" class="synth-trait"/>`;
    if (e.bouchon) s += bouchon(A.cx, A.haut - 22).replace(/class="synth-bouchon"/, 'class="synth-bouchon"');
    s += `<rect x="${A.cx - 4}" y="${A.bas}" width="8" height="${A.pointe - A.bas}" class="synth-verre"/><path d="M${A.cx - 4},${A.bas} L${A.cx - 4},${A.pointe} M${A.cx + 4},${A.bas} L${A.cx + 4},${A.pointe}" class="synth-trait"/>`;
    s += `<rect x="${A.cx - 16}" y="${A.robinet - 5}" width="32" height="10" rx="3" class="synth-robinet${e.ouvert ? ' ouvert' : ''}"/>` +
      `<rect x="${A.cx + (e.ouvert ? -2 : -13)}" y="${A.robinet - (e.ouvert ? 13 : 2)}" width="${e.ouvert ? 4 : 26}" height="${e.ouvert ? 26 : 4}" rx="2" class="synth-cle"/>`;
    // récipient sous l'ampoule
    s += `<path d="M${A.cx - 34},404 L${A.cx - 34},456 Q${A.cx - 34},460 ${A.cx - 30},460 L${A.cx + 30},460 Q${A.cx + 34},460 ${A.cx + 34},456 L${A.cx + 34},404" class="synth-trait"/>`;
    if (e.elimine) s += `<rect x="${A.cx - 33}" y="430" width="66" height="29" class="synth-aqueuse"/>`;
    if (e.ouvert && e.ecoule) s += `<line x1="${A.cx}" y1="${A.pointe}" x2="${A.cx}" y2="430" class="synth-filet"/>`;
    if (e.agite) s = `<g class="synth-agite">${s}</g>`;
    return s;
  }
  function figureAmpoule(o, id) {
    const e = { volume: .8, decante: true };
    const lg = o.legendes !== false;
    if (lg && petit()) {
      const l = [[A.cx + 50, 200, 246, 186, esc((o.haut && o.haut.nom) || 'phase la moins dense')], [A.cx + 30, 285, 236, 282, esc((o.bas && o.bas.nom) || 'phase la plus dense')], [A.cx + 16, A.robinet, 216, A.robinet + 4, 'robinet']];
      return avecListe(`<svg viewBox="0 25 300 450" class="synth-figure" role="img" aria-label="${esc(o.aria || 'Ampoule à décanter : deux phases non miscibles')}">${dessinAmpoule(e, id)}${reperes(l, 300)}</svg>`, l.map(x => x[4]));
    }
    return `<svg viewBox="0 0 ${lg ? 420 : 300} 480" class="synth-figure" role="img" aria-label="${esc(o.aria || 'Ampoule à décanter : deux phases non miscibles')}">${dessinAmpoule(e, id)}
      ${lg ? `<line x1="${A.cx + 50}" y1="200" x2="240" y2="190" class="synth-fil"/>${txt(244, 186, esc((o.haut && o.haut.nom) || 'phase la moins dense'), 'synth-leg', 'start')}
      <line x1="${A.cx + 30}" y1="285" x2="240" y2="290" class="synth-fil"/>${txt(244, 294, esc((o.bas && o.bas.nom) || 'phase la plus dense'), 'synth-leg', 'start')}
      <line x1="${A.cx + 16}" y1="${A.robinet}" x2="240" y2="${A.robinet}" class="synth-fil"/>${txt(244, A.robinet + 4, 'robinet', 'synth-leg', 'start')}` : ''}</svg>`;
  }

  /* ============================================================
     OUTILS COMMUNS AUX DEUX MANIPULATIONS
     ============================================================ */
  // SVG recalculé à la taille du conteneur (le dessin garde ses proportions)
  function scene(zone, vb, aria) {
    zone.innerHTML = '';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', vb);
    svg.setAttribute('class', 'synth-scene');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', aria);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    zone.appendChild(svg);
    return svg;
  }
  // point du pointeur dans le repère du SVG
  function point(svg, ev) {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const m = svg.getScreenCTM();
    return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  /* Palette : boutons de matériel (toucher puis cible, ou glisser sur la cible) et d'action.
     cfg = { materiel: [{ id, nom }], actions: [{ id, nom }], cibles(svg) → [{ id, x, y, w, h }],
             poser(objet, cible), agir(action), svg } */
  function palette(el, cfg) {
    el.innerHTML = `${cfg.materiel.length ? `<p class="synth-pal-t">Matériel <span class="synth-pal-aide">(touche-le, puis touche sa place sur le dessin, ou glisse-le)</span></p>
      <div class="synth-pal">${cfg.materiel.map(m => `<button type="button" class="synth-obj" data-m="${m.id}" aria-pressed="false">${m.nom}</button>`).join('')}</div>` : ''}
      ${cfg.actions.length ? `<p class="synth-pal-t">Gestes</p><div class="synth-pal">${cfg.actions.map(a => `<button type="button" class="synth-act" data-act="${a.id}">${a.nom}</button>`).join('')}</div>` : ''}`;
    let pris = null, fantome = null;
    const marquer = () => el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === pris)));
    const montrerCibles = b => { cfg.svg.classList.toggle('synth-vise', b); };
    el.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => cfg.agir(b.dataset.act); });
    el.querySelectorAll('[data-m]').forEach(b => {
      b.addEventListener('click', () => { if (b.dataset.glisse) { delete b.dataset.glisse; return; } pris = pris === b.dataset.m ? null : b.dataset.m; marquer(); montrerCibles(!!pris); });
      // glisser le bouton sur la figure
      b.addEventListener('pointerdown', ev => {
        const x0 = ev.clientX, y0 = ev.clientY;
        let parti = false;
        const bouger = e2 => {
          if (!parti && Math.hypot(e2.clientX - x0, e2.clientY - y0) > 8) {
            parti = true; pris = b.dataset.m; marquer(); montrerCibles(true);
            fantome = document.createElement('div'); fantome.className = 'synth-fantome'; fantome.textContent = b.textContent; document.body.appendChild(fantome);
            try { b.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
          }
          if (parti) { fantome.style.left = e2.clientX + 'px'; fantome.style.top = e2.clientY + 'px'; }
        };
        const finir = e2 => {
          b.removeEventListener('pointermove', bouger); b.removeEventListener('pointerup', finir); b.removeEventListener('pointercancel', finir);
          if (!parti) return;
          b.dataset.glisse = '1';
          if (fantome) { fantome.remove(); fantome = null; }
          const p = point(cfg.svg, e2), c = cibleSous(p);
          if (c) { const o = pris; pris = null; marquer(); montrerCibles(false); cfg.poser(o, c.id); }
        };
        b.addEventListener('pointermove', bouger); b.addEventListener('pointerup', finir); b.addEventListener('pointercancel', finir);
      });
    });
    function cibleSous(p) { return cfg.cibles().find(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h) || null; }
    // toucher une cible quand un objet est pris
    cfg.svg.addEventListener('click', ev => {
      if (!pris) return;
      const c = cibleSous(point(cfg.svg, ev));
      if (!c) return;
      const o = pris; pris = null; marquer(); montrerCibles(false);
      cfg.poser(o, c.id);
    });
    return { lacher() { pris = null; marquer(); montrerCibles(false); } };
  }
  const dessinCibles = cs => cs.map(c => `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="8" class="synth-cible" data-cible="${c.id}"><title>${esc(c.nom || '')}</title></rect>`).join('');

  /* ============================================================
     MONTAGE À REFLUX INTERACTIF
     ============================================================ */
  let nReflux = 0;
  function reflux(zone, o) {
    o = o || {};
    const id = 'synth-r' + (++nReflux);
    const tle = o.niveau === 'tle';
    const grains = o.grains || (tle ? 'grains de pierre ponce' : 'billes de verre');
    const reactifs = o.reactifs || [];
    const bicol = !!(o.bicol || o.ampouleCoulee);
    const T = Object.assign({
      support: 'Pose le support élévateur sur la paillasse.',
      chauffe: 'Pose le chauffe-ballon sur le support élévateur.',
      ballon: `Place le ballon${o.ballonMouille ? ' sec' : ''}${bicol ? ' bicol' : ''} dans le chauffe-ballon.`,
      grains: `Ajoute quelques ${grains}.`,
      fixer: 'Fixe le col du ballon à la potence avec une pince.',
      refrigerant: 'Adapte le réfrigérant à boules sur le ballon.',
      ampouleCoulee: 'Place l\'ampoule de coulée sur le second col.',
      arrivee: 'Branche le tuyau d\'arrivée d\'eau (relié au robinet).',
      sortie: 'Branche le tuyau de sortie d\'eau (vers l\'évier).',
      eau: 'Ouvre la circulation d\'eau.',
      chauffage: 'Allume le chauffage.',
      // refus
      eauParLeHaut: 'L\'eau entre par le bas du réfrigérant : il se remplit entièrement et refroidit bien les vapeurs.',
      sortieParLeBas: 'L\'eau sort par le haut : elle entre par le bas pour remplir entièrement le réfrigérant.',
      bouche: 'Le haut du réfrigérant reste ouvert : sinon la pression monterait dans le ballon.',
      sansGrains: `Les ${grains} régularisent l'ébullition : ajoute-les avant de fermer le montage.`,
      sansSupport: 'Le support élévateur permet de retirer le chauffage rapidement : pose-le d\'abord, puis le chauffe-ballon dessus.',
      chauffageAvantEau: 'Sans eau dans le réfrigérant, les vapeurs s\'échapperaient : ouvre d\'abord l\'eau.',
      sansBallon: 'Il faut d\'abord placer le ballon dans le chauffe-ballon.',
      pasEncore: c => 'Pas encore. ' + c,
    }, o.textes || {});
    reactifs.forEach(r => { if (!T['reactif-' + r.id]) T['reactif-' + r.id] = `Verse ${r.nom} dans le ballon.`; });

    const etat = { reactifs: [] };
    const svg = scene(zone, '0 20 320 515', 'Montage de chauffage à reflux en cours d\'assemblage');
    const pal = o.palette || (() => { const d = document.createElement('div'); zone.parentNode.insertBefore(d, zone.nextSibling); return d; })();

    // ----- étapes (ETAPES) -----
    const est = (g, objet, cible) => g.type === 'poser' && g.objet === objet && (!cible || g.cible === cible);
    const act = (g, nom) => g.type === 'action' && g.nom === nom;
    const ext = g => (o.verifier ? o.verifier(g, etat) : null);
    // refus communs à toutes les étapes
    function refusCommun(g) {
      if (est(g, 'bouchon')) return T.bouche;
      if (est(g, 'tuyauArrivee', 'emboutHaut')) return T.eauParLeHaut;
      if (est(g, 'tuyauSortie', 'emboutBas')) return T.sortieParLeBas;
      if (est(g, 'chauffeBallon', 'paillasse')) return T.sansSupport;
      if (est(g, 'ballonMouille')) return o.ballonMouille;
      if (etat.ballon && !etat.grains && (est(g, 'refrigerant') || act(g, 'fixer'))) return T.sansGrains;
      if (act(g, 'chauffage') && !etat.eau) return T.chauffageAvantEau;
      return ext(g);
    }
    const E = (eid, accepte, faire) => ({ id: eid, consigne: T[eid], accepte(g) { if (g.type === 'etat') return false; const ok = accepte(g) && !ext(g); if (ok) faire(); return ok; },
      refus(g) { if (g.type === 'etat') return null; return refusCommun(g) || T.pasEncore(T[eid]); } });
    const etapes = [
      E('support', g => est(g, 'supportElevateur', 'paillasse'), () => { etat.support = true; }),
      E('chauffe', g => est(g, 'chauffeBallon', 'support'), () => { etat.chauffe = true; }),
      E('ballon', g => est(g, 'ballon', 'chauffe'), () => { etat.ballon = true; etat.bicol = bicol; }),
    ];
    reactifs.forEach((r, k) => etapes.push(E('reactif-' + r.id, g => est(g, 'reactif-' + r.id, 'ballon'), () => { etat.reactifs.push(r.id); etat.niveau = .3 + .3 * (k + 1) / reactifs.length; })));
    etapes.push(
      E('grains', g => est(g, 'grains', 'ballon'), () => { etat.grains = true; }),
      E('fixer', g => act(g, 'fixer'), () => { etat.fixe = true; }),
      E('refrigerant', g => est(g, 'refrigerant', 'col'), () => { etat.refrigerant = true; }));
    if (o.ampouleCoulee) etapes.push(E('ampouleCoulee', g => est(g, 'ampouleCoulee', 'col2'), () => { etat.ampouleCoulee = true; }));
    etapes.push(
      E('arrivee', g => est(g, 'tuyauArrivee', 'emboutBas'), () => { etat.arrivee = 'bas'; }),
      E('sortie', g => est(g, 'tuyauSortie', 'emboutHaut'), () => { etat.sortie = 'haut'; }),
      E('eau', g => act(g, 'eau'), () => { etat.eau = true; }),
      E('chauffage', g => act(g, 'chauffage'), () => { etat.chauffage = true; }));
    // refus propres à certaines étapes
    const parId = {};
    etapes.forEach(e => { parId[e.id] = e; });
    const refusBase = e => e.refus;
    reactifs.forEach(r => { const e = parId['reactif-' + r.id], r0 = refusBase(e); e.refus = g => (!etat.ballon && g.type === 'poser' && g.cible === 'ballon' ? T.sansBallon : r0(g)); });
    const moteur = window.ETAPES.creer({ etapes, ordreStrict: true,
      onAvance: e => { majListe(); redessiner(); if (o.onAvance) o.onAvance(e); },
      onRefus: m => { if (o.onRefus) o.onRefus(m); },
      onFin: () => { majListe(); if (o.onFin) o.onFin(); } });

    // ----- matériel et actions -----
    const materiel = [{ id: 'supportElevateur', nom: 'Support élévateur' }, { id: 'chauffeBallon', nom: 'Chauffe-ballon' },
      { id: 'ballon', nom: o.ballonMouille ? `Ballon sec${bicol ? ' bicol' : ''}` : `Ballon${bicol ? ' bicol' : ''}` }]
      .concat(o.ballonMouille ? [{ id: 'ballonMouille', nom: 'Ballon mouillé' }] : [])
      .concat(reactifs.map(r => ({ id: 'reactif-' + r.id, nom: r.nom.charAt(0).toUpperCase() + r.nom.slice(1) })))
      .concat([{ id: 'grains', nom: grains.charAt(0).toUpperCase() + grains.slice(1) }, { id: 'refrigerant', nom: 'Réfrigérant à boules' }])
      .concat(o.ampouleCoulee ? [{ id: 'ampouleCoulee', nom: 'Ampoule de coulée' }] : [])
      .concat([{ id: 'tuyauArrivee', nom: 'Tuyau d\'arrivée d\'eau' }, { id: 'tuyauSortie', nom: 'Tuyau de sortie d\'eau' }, { id: 'bouchon', nom: 'Bouchon' }]);
    const actions = [{ id: 'fixer', nom: 'Fixer avec la pince' }, { id: 'eau', nom: 'Ouvrir l\'eau' }, { id: 'chauffage', nom: 'Allumer le chauffage' }];
    // cibles du dessin, selon l'état
    function cibles() {
      const yP = etat.supportBas ? G.support.bas : G.support.haut;
      const l = [{ id: 'paillasse', nom: 'paillasse', x: 104, y: G.sol - 40, w: 140, h: 44 }];
      if (etat.support) l.push({ id: 'support', nom: 'support élévateur', x: 116, y: yP - 34, w: 118, h: 40 });
      if (etat.chauffe) l.push({ id: 'chauffe', nom: 'chauffe-ballon', x: 130, y: yP - 96, w: 90, h: 46 });
      if (etat.ballon) l.push({ id: 'ballon', nom: 'ballon', x: 141, y: 344, w: 68, h: 54 });
      if (etat.ballon) l.push({ id: 'col', nom: 'col du ballon', x: 158, y: 280, w: 34, h: 40 });
      if (etat.ballon && bicol) l.push({ id: 'col2', nom: 'second col', x: 196, y: 300, w: 34, h: 40 });
      if (etat.refrigerant) {
        l.push({ id: 'emboutBas', nom: 'embout du bas', x: 196, y: G.ref.entree - 16, w: 30, h: 32 },
          { id: 'emboutHaut', nom: 'embout du haut', x: 196, y: G.ref.sortie - 16, w: 30, h: 32 },
          { id: 'haut', nom: 'haut du réfrigérant', x: 158, y: G.ref.sommet - 26, w: 34, h: 34 });
      }
      return l;
    }
    const poser = (objet, cible) => proposer({ type: 'poser', objet, cible });
    function proposer(g) {
      const r = moteur.proposer(g);
      if (!r.accepte && !r.refus && o.onRefus) o.onRefus(T.pasEncore(moteur.courante() ? moteur.courante().consigne : ''));
      if (o.onEtat) o.onEtat(etat);
      return r;
    }
    const zonePal = document.createElement('div');
    const zoneListe = document.createElement('div');
    zoneListe.className = 'synth-liste';
    pal.innerHTML = '';
    pal.appendChild(zoneListe); pal.appendChild(zonePal);
    palette(zonePal, { svg, materiel, actions, cibles, poser, agir: nom => proposer({ type: 'action', nom }) });
    function majListe() {
      const faites = moteur.faites(), c = moteur.courante();
      zoneListe.innerHTML = `<ol class="synth-etapes">${etapes.filter(e => faites.indexOf(e.id) >= 0).map(e => `<li class="fait">✓ ${e.consigne}</li>`).join('')}
        ${c ? (o.aide ? `<li class="encours">${c.consigne}</li>` : `<li class="encours">Étape ${faites.length + 1} sur ${etapes.length} : quel geste ?</li>`) : ''}</ol>`;
      const l = zoneListe.querySelector('ol');
      l.scrollTop = l.scrollHeight;
    }

    // ----- dessin et animation -----
    const gFixe = document.createElementNS(NS, 'g'), gAnim = document.createElementNS(NS, 'g'), gCibles = document.createElementNS(NS, 'g'), gLeg = document.createElementNS(NS, 'g');
    gAnim.setAttribute('class', 'synth-anim'); gCibles.setAttribute('class', 'synth-cibles');
    svg.appendChild(gFixe); svg.appendChild(gAnim); svg.appendChild(gCibles); svg.appendChild(gLeg);
    function redessiner() {
      gFixe.innerHTML = dessinReflux(etat, id);
      gCibles.innerHTML = moteur.fini() ? '' : dessinCibles(cibles());
      svg.classList.toggle('synth-eau-on', !!etat.eau);
      dessinerAnim();
    }
    // particules de l'animation : ébullition, vapeurs, gouttes
    const anim = { t: 0, v: 1, joue: false, raf: 0, dernier: 0, phase: 0, x: 0 };
    function dessinerAnim() {
      const chaud = etat.chauffage && etat.ballon && etat.niveau, f = anim.phase;
      if (!chaud) { gAnim.innerHTML = ''; return; }
      const cy = G.ballon.y, r = G.ballon.r, hl = cy + r - etat.niveau * r * 1.25;
      let s = '';
      // bulles régulières (grains) dans le liquide
      for (let k = 0; k < 7; k++) {
        const u = (f * .9 + k / 7) % 1, y = cy + r - 6 - u * (cy + r - 6 - hl - 2), x = G.cx - 18 + ((k * 37) % 36);
        s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.6 + u * 1.4)}" class="synth-bulle"/>`;
      }
      // vapeurs : montent dans le col et le réfrigérant jusqu'à la zone de condensation
      const yMax = etat.eau && etat.refrigerant ? G.ref.boules[2] - 8 : (etat.refrigerant ? 40 : G.col - 50);
      for (let k = 0; k < 9; k++) {
        const u = (f * .6 + k / 9) % 1, y = hl - 4 - u * (hl - 4 - yMax), x = G.cx + Math.sin((u * 6 + k) * 2) * 2.2;
        s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.1" class="synth-vapeur" opacity="${r1(1 - u * .8)}"/>`;
      }
      if (etat.eau && etat.refrigerant) {
        // gouttes : se forment sur les boules puis retombent dans le ballon
        for (let k = 0; k < 5; k++) {
          const u = (f * .5 + k / 5) % 1, y = G.ref.boules[2] + 10 + u * (hl - G.ref.boules[2] - 10), x = G.cx + (k % 2 ? 3 : -3);
          s += `<path d="M${r1(x)},${r1(y - 3)} q2.4,3.4 0,5 q-2.4,-1.6 0,-5 Z" class="synth-goutte"/>`;
        }
      } else if (etat.refrigerant) {
        // sans eau : les vapeurs sortent par le haut
        for (let k = 0; k < 4; k++) { const u = (f * .6 + k / 4) % 1; s += `<circle cx="${r1(G.cx + Math.sin(u * 9 + k) * 6)}" cy="${r1(G.ref.sommet - 4 - u * 40)}" r="${r1(2 + u * 3)}" class="synth-fuite" opacity="${r1(1 - u)}"/>`; }
      }
      gAnim.innerHTML = s;
    }
    const tau = () => (etat.chauffage ? 6 : 60);                    // minutes (modèle)
    function temps() { if (o.onTemps) o.onTemps(anim.t, anim.x); }
    function avancer(dtMin) {
      anim.x = 1 - (1 - anim.x) * Math.exp(-dtMin / tau());
      anim.t += dtMin;
    }
    function boucle(ts) {
      if (!anim.joue) return;
      const dt = Math.min(.1, (ts - (anim.dernier || ts)) / 1000);
      anim.dernier = ts;
      anim.phase += dt * anim.v * .8;
      avancer(dt * anim.v * 1.2);                                    // 1 s ≈ 1,2 min à × 1
      dessinerAnim(); temps();
      anim.raf = requestAnimationFrame(boucle);
    }
    const ctrl = {
      lecture() { if (anim.joue || reduit()) return; anim.joue = true; anim.dernier = 0; anim.raf = requestAnimationFrame(boucle); },
      pause() { anim.joue = false; cancelAnimationFrame(anim.raf); },
      enCours: () => anim.joue,
      vitesse(v) { anim.v = v; },
      chauffer(b) { etat.chauffage = !!b; redessiner(); temps(); },
      eau(b) { etat.eau = !!b; redessiner(); },
      pas() { anim.phase += .35; avancer(2); dessinerAnim(); temps(); },
      zero() { anim.t = 0; anim.x = 0; anim.phase = 0; temps(); },
      temps: () => ({ t: anim.t, x: anim.x }),
    };

    // ----- légendes à placer -----
    let leg = null;
    function legender(liste, lo) {
      const restants = lo.etiquettes.map(x => x.id), places = {};
      // cibles numérotées dans un ordre mélangé (le numéro ne trahit pas l'étiquette)
      const ordre = lo.etiquettes.map(x => x.id).sort(() => Math.random() - .5);
      leg = { lo, places };
      function dessinerLeg() {
        gLeg.innerHTML = ordre.map((k, i) => {
          const [x, y] = ANCRES[k];
          if (places[k]) return `<circle cx="${x}" cy="${y}" r="5" class="synth-leg-pt"/>` + txt(x + (x < 160 ? -9 : 9), y + 4, esc(lo.etiquettes.find(e => e.id === k).texte), 'synth-leg-ok', x < 160 ? 'end' : 'start');
          return `<g class="synth-leg-cible" data-leg="${k}" tabindex="0" role="button" aria-label="Emplacement ${i + 1}"><circle cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${i + 1}</text></g>`;
        }).join('');
      }
      liste.innerHTML = `<div class="synth-pal">${lo.etiquettes.map(e => `<button type="button" class="synth-obj" data-e="${e.id}" aria-pressed="false">${e.texte}</button>`).join('')}</div>`;
      let pris = null;
      const marquer = () => liste.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.e === pris)));
      function poserLeg(e, cible) {
        pris = null; marquer();
        if (e === cible) {
          places[e] = true; restants.splice(restants.indexOf(e), 1);
          const b = liste.querySelector(`[data-e="${e}"]`); if (b) b.remove();
          dessinerLeg();
          if (lo.onJuste) lo.onJuste(e);
          if (!restants.length && lo.onFin) lo.onFin();
        } else if (lo.onFaux) lo.onFaux(`« ${lo.etiquettes.find(x => x.id === e).texte} » ne va pas à l'emplacement ${ordre.indexOf(cible) + 1}.`);
      }
      liste.querySelectorAll('[data-e]').forEach(b => {
        b.onclick = () => { pris = pris === b.dataset.e ? null : b.dataset.e; marquer(); };
        b.addEventListener('pointerdown', ev => {
          const x0 = ev.clientX, y0 = ev.clientY; let parti = false, fa = null;
          const bouger = e2 => {
            if (!parti && Math.hypot(e2.clientX - x0, e2.clientY - y0) > 8) { parti = true; fa = document.createElement('div'); fa.className = 'synth-fantome'; fa.textContent = b.textContent; document.body.appendChild(fa); try { b.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ } }
            if (fa) { fa.style.left = e2.clientX + 'px'; fa.style.top = e2.clientY + 'px'; }
          };
          const finir = e2 => {
            b.removeEventListener('pointermove', bouger); b.removeEventListener('pointerup', finir); b.removeEventListener('pointercancel', finir);
            if (!parti) return;
            if (fa) fa.remove();
            b.onclick = null; setTimeout(() => { b.onclick = () => { pris = pris === b.dataset.e ? null : b.dataset.e; marquer(); }; }, 0);
            const p = point(svg, e2);
            const k = ordre.find(c => !places[c] && Math.hypot(ANCRES[c][0] - p.x, ANCRES[c][1] - p.y) < 22);
            if (k) poserLeg(b.dataset.e, k);
          };
          b.addEventListener('pointermove', bouger); b.addEventListener('pointerup', finir); b.addEventListener('pointercancel', finir);
        });
      });
      gLeg.onclick = ev => { const c = ev.target.closest('[data-leg]'); if (c && pris) poserLeg(pris, c.dataset.leg); };
      gLeg.onkeydown = ev => { const c = ev.target.closest('[data-leg]'); if (c && pris && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); poserLeg(pris, c.dataset.leg); } };
      dessinerLeg();
    }

    // monte tout d'un coup (onglets « reflux » et « légendes » ouverts directement)
    function assembler() {
      etapes.forEach(e => { if (moteur.faites().indexOf(e.id) < 0) { const g = gesteDe(e.id); if (g) moteur.proposer(g); } });
      majListe(); redessiner();
    }
    function gesteDe(eid) {
      const P = (objet, cible) => ({ type: 'poser', objet, cible });
      const m = { support: P('supportElevateur', 'paillasse'), chauffe: P('chauffeBallon', 'support'), ballon: P('ballon', 'chauffe'), grains: P('grains', 'ballon'),
        fixer: { type: 'action', nom: 'fixer' }, refrigerant: P('refrigerant', 'col'), ampouleCoulee: P('ampouleCoulee', 'col2'), arrivee: P('tuyauArrivee', 'emboutBas'),
        sortie: P('tuyauSortie', 'emboutHaut'), eau: { type: 'action', nom: 'eau' }, chauffage: { type: 'action', nom: 'chauffage' } };
      if (eid.indexOf('reactif-') === 0) return P(eid, 'ballon');
      return m[eid];
    }
    function recommencer() {
      ctrl.pause();
      Object.keys(etat).forEach(k => { delete etat[k]; });
      etat.reactifs = [];
      moteur.recommencer(); ctrl.zero(); gLeg.innerHTML = '';
      majListe(); redessiner();
    }
    majListe(); redessiner();
    return { etat, moteur, assembler, recommencer, proposer, anim: ctrl, legender, redessiner, svg,
      abaisser(b) { etat.supportBas = !!b; redessiner(); },
      retirerChauffe() { etat.chauffe = false; etat.chauffage = false; redessiner(); },
      finLegendes() { gLeg.innerHTML = ''; leg = null; },
      detruire() { ctrl.pause(); zone.innerHTML = ''; pal.innerHTML = ''; } };
  }

  /* ============================================================
     AMPOULE À DÉCANTER INTERACTIVE
     ============================================================ */
  let nAmp = 0;
  function ampoule(zone, o) {
    o = o || {};
    const id = 'synth-a' + (++nAmp);
    const especes = o.especes || [];
    // relargage : la phase aqueuse est de l'eau salée, plus dense
    const aq = Object.assign(o.relargage ? { nom: 'phase aqueuse (eau salée)', densite: 1.2 } : { nom: 'phase aqueuse', densite: 1.0 }, o.aqueuse || {});
    const org = Object.assign({ nom: 'phase organique' }, o.organique || {});
    // densité de la phase organique : celle de l'espèce organique majoritaire (la première peu soluble)
    const dOrg = (especes.find(e => !e.soluble) || { densite: .9 }).densite;
    const orgHaut = dOrg < aq.densite;
    const phaseDe = eid => ((especes.find(e => e.id === eid) || {}).soluble ? 'aqueuse' : 'organique');
    const posDe = ph => ((ph === 'organique') === orgHaut ? 'haut' : 'bas');
    const T = Object.assign({
      verser: o.relargage ? 'Verse le mélange et l\'eau salée dans l\'ampoule (robinet fermé).' : 'Verse le mélange dans l\'ampoule (robinet fermé).',
      boucher: 'Bouche l\'ampoule.',
      agiter: 'Agite en dégazant (ampoule retournée, ouvre le robinet de temps en temps).',
      decanter: 'Pose l\'ampoule sur son support et laisse décanter.',
      phases: 'Place les deux phases (étiquettes ci-dessous).',
      especes: 'Place chaque espèce dans sa phase.',
      deboucher: 'Ôte le bouchon.',
      eliminer: 'Ouvre le robinet : élimine la phase du bas.',
      secher: 'Ajoute du sulfate de magnésium anhydre à la phase organique, jusqu\'à ce qu\'il reste de la poudre libre.',
      filtrer: 'Filtre pour retirer le solide.',
      // refus
      robinetOuvert: 'Ferme d\'abord le robinet : sinon le mélange s\'écoule tout de suite.',
      agiterSansBouchon: 'Bouche l\'ampoule avant d\'agiter : sinon le liquide se renverse.',
      degazer: 'Pendant l\'agitation, ouvre le robinet de temps en temps (ampoule retournée) : la pression monte à l\'intérieur.',
      tropTot: 'Attends que les deux phases soient bien séparées (décantation).',
      bouchonPose: 'Ôte le bouchon : sinon l\'air ne peut pas entrer et le liquide ne s\'écoule pas.',
      garder: 'Le produit est dans la phase organique : on la garde.',
      pasEncore: c => 'Pas encore. ' + c,
    }, o.textes || {});
    const etat = { volume: 0, phases: {}, especes: {} };
    const svg = scene(zone, '0 30 300 445', 'Ampoule à décanter');
    const pal = o.palette || (() => { const d = document.createElement('div'); zone.parentNode.insertBefore(d, zone.nextSibling); return d; })();
    const ext = g => (o.verifier ? o.verifier(g, etat) : null);
    const E = (eid, accepte, faire, refus) => ({ id: eid, consigne: T[eid], accepte(g) { if (g.type === 'etat') return false; const ok = accepte(g) && !ext(g); if (ok) faire(g); return ok; },
      refus(g) { if (g.type === 'etat') return null; return (refus && refus(g)) || ext(g) || T.pasEncore(T[eid]); } });
    const a = (g, nom) => g.type === 'action' && g.nom === nom;
    const etapes = [
      E('verser', g => a(g, 'verser') && !etat.ouvert, () => { etat.volume = .8; }, g => (a(g, 'verser') && etat.ouvert ? T.robinetOuvert : null)),
      E('boucher', g => a(g, 'boucher'), () => { etat.bouchon = true; }),
      E('agiter', g => a(g, 'degazer'), () => { etat.agite = false; }, g => (a(g, 'agiter') ? T.degazer : null)),
      E('decanter', g => a(g, 'decanter'), () => { etat.decante = true; }),
      E('phases', g => g.type === 'phases', () => {}),
      E('especes', g => g.type === 'especes', () => {}),
      E('deboucher', g => a(g, 'deboucher'), () => { etat.bouchon = false; }, g => (a(g, 'ouvrir') ? T.bouchonPose : null)),
      E('eliminer', g => a(g, 'ouvrir'), () => { etat.ouvert = true; etat.ecoule = true; etat.elimine = true; setTimeout(() => { etat.ouvert = false; etat.ecoule = false; redessiner(); }, 900); },
        g => (a(g, 'garderBas') ? T.garder : null)),
    ];
    if (o.sechage) etapes.push(E('secher', g => a(g, 'secher'), () => { etat.recupere = true; etat.seche = true; }), E('filtrer', g => a(g, 'filtrer'), () => { etat.filtre = true; }));
    // refus communs : agiter sans bouchon, ouvrir le robinet trop tôt
    etapes.forEach(e => { const r0 = e.refus; e.refus = g => {
      if (g.type === 'etat') return null;
      if (a(g, 'agiter') && !etat.bouchon) return T.agiterSansBouchon;
      if (a(g, 'ouvrir') && etat.volume && !etat.decante) return T.tropTot;
      return r0(g);
    }; });
    const moteur = window.ETAPES.creer({ etapes, ordreStrict: true,
      onAvance: e => { majListe(); redessiner(); if (o.onAvance) o.onAvance(e); },
      onRefus: m => { if (o.onRefus) o.onRefus(m); },
      onFin: () => { majListe(); if (o.onFin) o.onFin(); } });

    const gFixe = document.createElementNS(NS, 'g'), gTxt = document.createElementNS(NS, 'g');
    svg.appendChild(gFixe); svg.appendChild(gTxt);
    function redessiner() {
      gFixe.innerHTML = dessinAmpoule(etat, id);
      // noms des phases et des espèces placées, et zones à toucher
      const yLiq = hauteurA(etat.volume || 0), yInt = hauteurA((etat.volume || 0) * .55);
      let s = '';
      if (etat.decante && !etat.elimine) {
        const zones = { haut: [yLiq, yInt], bas: [yInt, A.bas] };
        ['haut', 'bas'].forEach(p => {
          const [y1, y2] = zones[p], ym = (y1 + y2) / 2;
          s += `<rect x="${A.cx - 62}" y="${r1(y1)}" width="124" height="${r1(y2 - y1)}" class="synth-zone-phase" data-phase="${p}"/>`;
          const ph = etat.phases[p];
          const noms = Object.keys(etat.especes).filter(k => etat.especes[k] === p).map(k => especes.find(e => e.id === k).nom);
          if (ph) s += txt(A.cx, ym - 4 - noms.length * 6, esc(ph === 'organique' ? org.nom : aq.nom), 'synth-phase-nom');
          noms.forEach((n, i) => { s += txt(A.cx, ym + 9 + i * 12 - noms.length * 6, esc(n), 'synth-esp-nom'); });
        });
      }
      gTxt.innerHTML = s;
    }
    // ----- palette : gestes, étiquettes des phases et des espèces -----
    const zoneListe = document.createElement('div'), zoneG = document.createElement('div'), zoneE = document.createElement('div');
    zoneListe.className = 'synth-liste';
    pal.innerHTML = ''; pal.appendChild(zoneListe); pal.appendChild(zoneG); pal.appendChild(zoneE);
    const gestes = [['verser', 'Verser le mélange'], ['boucher', 'Boucher'], ['agiter', 'Agiter'], ['degazer', 'Agiter en dégazant'], ['decanter', 'Laisser décanter'],
      ['deboucher', 'Ôter le bouchon'], ['ouvrir', 'Ouvrir le robinet'], ['garderBas', 'Garder la phase du bas']].concat(o.sechage ? [['secher', 'Sécher (MgSO₄ anhydre)'], ['filtrer', 'Filtrer']] : []);
    zoneG.innerHTML = `<p class="synth-pal-t">Gestes</p><div class="synth-pal">${gestes.map(([k, n]) => `<button type="button" class="synth-act" data-act="${k}">${n}</button>`).join('')}</div>`;
    zoneG.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => {
      if (b.dataset.act === 'agiter' && etat.bouchon) { etat.agite = true; redessiner(); setTimeout(() => { etat.agite = false; redessiner(); }, 800); }
      proposer({ type: 'action', nom: b.dataset.act });
    }; });
    let pris = null;
    function etiquettes() {
      const c = moteur.courante(), id0 = c && c.id;
      if (id0 === 'phases') {
        zoneE.innerHTML = `<p class="synth-pal-t">Étiquettes <span class="synth-pal-aide">(touche une étiquette, puis la phase sur le dessin)</span></p><div class="synth-pal">${['organique', 'aqueuse'].filter(p => !Object.values(etat.phases).includes(p)).map(p => `<button type="button" class="synth-obj" data-lab="ph:${p}" aria-pressed="false">${p === 'organique' ? org.nom : aq.nom}</button>`).join('')}</div>`;
      } else if (id0 === 'especes') {
        zoneE.innerHTML = `<p class="synth-pal-t">Espèces <span class="synth-pal-aide">(touche une espèce, puis la phase où elle se trouve)</span></p><div class="synth-pal">${especes.filter(e => !etat.especes[e.id]).map(e => `<button type="button" class="synth-obj" data-lab="es:${e.id}" aria-pressed="false">${e.nom}</button>`).join('')}</div>`;
      } else zoneE.innerHTML = '';
      zoneE.querySelectorAll('[data-lab]').forEach(b => { b.onclick = () => { pris = pris === b.dataset.lab ? null : b.dataset.lab; zoneE.querySelectorAll('[data-lab]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lab === pris))); }; });
    }
    svg.addEventListener('click', ev => {
      const z = ev.target.closest && ev.target.closest('[data-phase]');
      if (!z || !pris) return;
      const [type, val] = pris.split(':'), p = z.dataset.phase;
      pris = null;
      if (type === 'ph') {
        if (posDe(val) !== p) {
          const dEsp = especes.find(e => !e.soluble) || {};
          if (o.onRefus) o.onRefus(val === 'organique'
            ? `La phase organique a une densité d'environ ${virg(dOrg)}, ${orgHaut ? 'plus petite' : 'plus grande'} que celle de la phase aqueuse (${virg(aq.densite)}) : elle est ${orgHaut ? 'au-dessus' : 'en dessous'}.`
            : `La phase aqueuse a une densité d'environ ${virg(aq.densite)}, ${orgHaut ? 'plus grande' : 'plus petite'} que celle de la phase organique (${dEsp.nom ? dEsp.nom + ' : ' : ''}${virg(dOrg)}) : elle est ${orgHaut ? 'en dessous' : 'au-dessus'}.`);
        } else {
          etat.phases[p] = val;
          if (Object.keys(etat.phases).length === 2) proposer({ type: 'phases' });
        }
      } else {
        const e = especes.find(x => x.id === val), ph = phaseDe(val);
        if (posDe(ph) !== p) {
          if (o.onRefus) o.onRefus(e.raison || (e.soluble ? `${cap(e.nom)} est très soluble dans l'eau : il est dans la phase aqueuse.` : `${cap(e.nom)} est très peu soluble dans l'eau : il est dans la phase organique.`));
        } else {
          etat.especes[val] = p;
          if (especes.every(x => etat.especes[x.id])) proposer({ type: 'especes' });
        }
      }
      etiquettes(); redessiner();
      if (o.onEtat) o.onEtat(etat);
    });
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    function proposer(g) {
      const r = moteur.proposer(g);
      etiquettes(); redessiner();
      if (o.onEtat) o.onEtat(etat);
      return r;
    }
    function majListe() {
      const faites = moteur.faites(), c = moteur.courante();
      zoneListe.innerHTML = `<ol class="synth-etapes">${etapes.filter(e => faites.indexOf(e.id) >= 0).map(e => `<li class="fait">✓ ${e.consigne}</li>`).join('')}
        ${c ? (o.aide ? `<li class="encours">${c.consigne}</li>` : `<li class="encours">Étape ${faites.length + 1} sur ${etapes.length} : quel geste ?</li>`) : ''}</ol>`;
      const l = zoneListe.querySelector('ol'); l.scrollTop = l.scrollHeight;
    }
    function recommencer() {
      Object.keys(etat).forEach(k => { delete etat[k]; });
      Object.assign(etat, { volume: 0, phases: {}, especes: {} });
      moteur.recommencer(); majListe(); etiquettes(); redessiner();
    }
    majListe(); etiquettes(); redessiner();
    return { etat, moteur, recommencer, redessiner, phaseDe, organiqueEnHaut: () => orgHaut, svg,
      detruire() { zone.innerHTML = ''; pal.innerHTML = ''; } };
  }

  window.SYNTHESE = { figure, reflux, ampoule, LEGENDES, ANCRES };
})();
