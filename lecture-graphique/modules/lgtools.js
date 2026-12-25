/* ============================================================
   Outils de l'application « Lecture graphique »

   Fournit :
   - le tracé des graphiques (SVG dont l'unité est le millimètre
     « papier » : la règle et le graphique sont dans le même SVG,
     les mesures sont donc identiques sur tous les écrans)
   - la règle virtuelle (on la fait glisser pour placer son 0,
     puis on fait glisser le curseur ; lecture au mm, loupe)
   - les étiquettes à glisser-déposer (mesures, valeurs, unités)
   - le déroulé d'une question : tableau de proportionnalité,
     calcul (produit en croix), division par le nombre de périodes

   API (window.LG) :
     LG.figure(def, regles, sansCible)    figure statique (code SVG)
     LG.bacASable(root, def)              graphique + règle, sans tableau
     LG.poserQuestion(root, def, opts)    déroulé d'une question (règle, tableau, calcul)
     LG.lancerQuiz(opts)                  enchaînement de questions notées (opts.bank : liste ou fonction de tirage)
     LG.solution(def)                     solution rédigée (code HTML) : règle bien placée, tableau, calcul
     LG.entre(a, b, pas), LG.melanger(t)  tirages au hasard
     LG.svgGraphique(def, R, A)           code du SVG interactif (scène, outil, loupe)
     LG.pointeur(svg, def, R, A, o)       toucher des points sur la courbe (voir plus bas)
     LG.accrocher(def, R, A, t)           date « aimantée » (sommet, creux, graduation) près de t
     LG.fmt, LG.fmtSig, LG.lireNombre, LG.repere, LG.analyser, LG.confettis, LG.FORMES

   def (graphique) : { type: 'periode' | 'max' | 'amplitude' | 'lectureY' | 'lectureX' | 'libre',
     contexte, cible (textes, facultatifs), grandeur: { symbole, nom, noms },
     axeX, axeY: { min, max, pas, nom, unite, libelle },
     signal: { forme, periode, ampl, phase, decal } ou f(t),
     formes : sinus, triangle, carre, dent, complexe, ecg, clarinette, trompette,
     unites, unitesCalcul (étiquettes),
     nImpose : 1 (une seule période mesurée) ou 'plusieurs' (au moins deux) — par défaut, toutes,
     caseNT : true → la case cherchée du tableau s'écrit « nT », puis « 4T » une fois la mesure reconnue,
     nMesure : k → mesure imposée de k périodes exactement : repère orange « kT », case « kT » (« T » si k = 1),
     caseN : true → la case cherchée contient un champ pour n devant le symbole (« [n] T ») ; vide → n = 1,
     sansReperage : true → pas de repère orange de la grandeur à mesurer sur le graphique,
     cadre : { x0, x1, yTop, yBot } (mm papier) — zone du graphique, par défaut celle de LG,
     graphe(R, A, def) : dessin propre à l'application (code SVG) à la place du quadrillage et de la courbe }

   opts (poserQuestion) : { onFini(points, max, { valeur, methode, n }), onSuivant(), onSolution() (solution affichée : 0 point),
     onErreur() : appelée à chaque vérification fausse (tableau, calcul, division, lecture directe),
     boutonSuivant : false → pas de bouton « Question suivante » à la fin,
     boutonSolution : false → pas de bouton « Afficher la solution »,
     sansPoints : true → le résultat n'affiche pas les points,
     frequence : true → rappel de f = 1 / T avec le résultat (question de période),
     choixMethode : true → option à cocher « Lecture directe » / « Règle et tableau » (question de période),
       methode : 'directe' | 'regle' (choix de départ, 'directe' par défaut),
       methodes : ['directe'] ou ['regle'] → seule cette méthode est sélectionnable (l'autre est grisée),
       lienRegle : code HTML placé sous le graphique de la règle (lien vers une fiche, par exemple).
       Lecture directe : l'élève touche le début et la fin de la mesure sur la courbe et écrit la durée
       Δt = t₂ − t₁ lue sur l'axe (les dates t₁ et t₂ sont données dans le message d'erreur). Elle n'est acceptée que si les deux points tombent sur des graduations
       écrites et que la durée lue vaut exactement n périodes ; sinon un message (sans erreur)
       renvoie vers la règle et le tableau. La règle et le tableau sont toujours acceptés. }
   Le résultat de poserQuestion : { detruire(), methode() }.
   ============================================================ */

(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 180, H = 112;                 // taille du graphique (mm papier)
  const L = 160;                          // longueur graduée de la règle (mm)
  const TOL = 1.5;                        // tolérance de mesure (mm)
  const ORANGE = '#e8890c', ROSE = '#d61f69';

  /* ---------- Nombres ---------- */
  function fmt(x, dec) {
    if (dec === undefined) dec = 2;
    let s = (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toFixed(dec);
    if (s.indexOf('.') !== -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',').replace('-', '−');
  }
  // arrondi à n chiffres significatifs
  function fmtSig(x, n) {
    if (!x) return '0';
    const dec = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x))));
    return fmt(x, dec);
  }
  function lireNombre(s) {
    const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
    if (!/^-?\d*\.?\d+$/.test(t)) return NaN;
    return parseFloat(t);
  }

  /* Symbole avec indice : « U_max » → U<sub>max</sub> (HTML) ou tspan (SVG) */
  function symH(s) { const i = s.indexOf('_'); return i < 0 ? s : s.slice(0, i) + '<sub>' + s.slice(i + 1) + '</sub>'; }
  function symS(s) { const i = s.indexOf('_'); return i < 0 ? s : s.slice(0, i) + `<tspan dy="1.2" font-size="3.9">${s.slice(i + 1)}</tspan>`; }

  /* ============================================================
     GRAPHIQUE
     ============================================================ */
  function repere(def) {
    const P = def.cadre || { x0: 16, x1: 170, yTop: 10, yBot: 96 };      // def.cadre : zone propre à l'application
    const ax = def.axeX, ay = def.axeY;
    const mmX = (P.x1 - P.x0) / (ax.max - ax.min);
    const mmY = (P.yBot - P.yTop) / (ay.max - ay.min);
    return {
      P: P, mmX: mmX, mmY: mmY,
      sx: function (v) { return P.x0 + (v - ax.min) * mmX; },
      sy: function (v) { return P.yBot - (v - ay.min) * mmY; },
    };
  }

  /* Formes de signaux périodiques (u : temps en nombre de périodes ;
     valeur entre -1 et 1) */
  const frac = u => u - Math.floor(u);
  const gauss = (v, c, l) => Math.exp(-Math.pow((v - c) / l, 2));
  const FORMES = {
    sinus: u => Math.sin(2 * Math.PI * u),
    triangle: u => 4 * Math.abs(frac(u - 0.25) - 0.5) - 1,
    carre: (u, s) => frac(u) < ((s && s.rc) || 0.5) ? 1 : -1,     // rc : rapport cyclique
    dent: u => 2 * frac(u) - 1,
    // son d'instrument : fondamental + harmoniques
    complexe: u => (Math.sin(2 * Math.PI * u) + 0.55 * Math.sin(4 * Math.PI * u + 0.9) + 0.3 * Math.sin(6 * Math.PI * u + 2.1)) / 1.45,
    // électrocardiogramme : ondes P, QRS et T
    ecg: u => { const v = frac(u); return 0.12 * gauss(v, 0.1, 0.03) - 0.12 * gauss(v, 0.265, 0.01) + gauss(v, 0.3, 0.013) - 0.2 * gauss(v, 0.335, 0.012) + 0.25 * gauss(v, 0.55, 0.05); },
  };
  /* Sons d'instruments (fondamental + harmoniques), ramenés entre −1 et 1 :
     clarinette : harmoniques impairs dominants, un sommet principal et des sommets secondaires ;
     trompette : nombreux harmoniques, une pointe étroite par période */
  function normaliser(g) {
    let a = 0;
    for (let i = 0; i < 2000; i++) a = Math.max(a, Math.abs(g(i / 2000)));
    return u => g(u) / a;
  }
  const P2 = 2 * Math.PI;
  FORMES.clarinette = normaliser(u => Math.sin(P2 * u) + 0.62 * Math.sin(3 * P2 * u + 0.5) + 0.38 * Math.sin(5 * P2 * u + 1.3)
    + 0.18 * Math.sin(2 * P2 * u + 2.2) + 0.12 * Math.sin(7 * P2 * u + 0.3));
  FORMES.trompette = normaliser(u => [1, .85, .7, .55, .42, .3, .2].reduce((s, a, i) => s + a * Math.sin((i + 1) * P2 * u - 0.6 * i), 0));
  /* Fonction tracée : signal périodique (def.signal) ou courbe quelconque (def.f) */
  function fonction(def) {
    if (def.f) return def.f;
    // plusieurs courbes (def.courbes) sans courbe principale : la première sert de référence
    if (!def.signal) return def.courbes && def.courbes.length ? def.courbes[0].f : () => 0;
    const s = def.signal, g = FORMES[s.forme] || FORMES.sinus;
    return t => (s.decal || 0) + s.ampl * g((t - (s.phase || 0)) / s.periode, s);
  }
  // extremums sur la zone visible (échantillonnage fin)
  function extremums(def, f) {
    const ax = def.axeX;
    let mx = -Infinity, mn = Infinity, tMx = ax.min;
    for (let i = 0; i <= 4000; i++) {
      const t = ax.min + (ax.max - ax.min) * i / 4000, v = f(t);
      if (v > mx) { mx = v; tMx = t; }
      if (v < mn) mn = v;
    }
    return { max: mx, min: mn, tMax: tMx };
  }
  // abscisse où la courbe (monotone) atteint y0, par dichotomie
  function abscissePour(def, f, y0) {
    let a = def.axeX.min, b = def.axeX.max;
    const croiss = f(b) > f(a);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      if ((f(m) < y0) === croiss) a = m; else b = m;
    }
    return (a + b) / 2;
  }
  // position (en fraction de période) du premier maximum (signe = 1) ou
  // minimum (signe = -1) d'un motif : points faciles à repérer
  function phaseMax(def, signe) {
    const g = FORMES[def.signal.forme] || FORMES.sinus, k = signe || 1;
    let best = -Infinity, uB = 0;
    for (let i = 0; i < 1000; i++) { const v = k * g(i / 1000, def.signal); if (v > best + 1e-9) { best = v; uB = i / 1000; } }
    return uB;
  }
  // première date ≥ min où se trouve ce point remarquable
  function premierPoint(def, u) {
    const s = def.signal;
    let t = (s.phase || 0) + u * s.periode;
    while (t - s.periode >= def.axeX.min) t -= s.periode;
    while (t < def.axeX.min + s.periode * 0.03) t += s.periode;
    return t;
  }

  /* ---------- Analyse de la question : axe mesuré, distances attendues ---------- */
  function analyser(def, R) {
    const f = fonction(def), g = def.grandeur || {};
    const A = { f: f, type: def.type, base: 0 };
    // valeur au départ de la mesure : 0, ou la première graduation quand l'axe ne passe pas par 0
    const origine = axe => (axe.min <= 0 && axe.max >= 0 ? 0 : axe.min);
    if (def.type === 'periode') {
      const T = def.signal.periode, Tmm = T * R.mmX;
      const dispo = Math.min(L, (def.axeX.max - def.axeX.min) * R.mmX);
      A.axe = def.axeX; A.mm = R.mmX; A.exact = T;
      // toutes les mesures de n périodes tenant sous la règle sont acceptées
      // (def.nImpose : une seule période, ou plusieurs)
      let nLim = Math.max(1, Math.floor((dispo - 1) / Tmm)), nMin = 1;
      if (def.nMesure) nLim = nMin = def.nMesure;
      else if (def.nImpose === 1) nLim = 1;
      else if (def.nImpose === 'plusieurs') nMin = Math.min(2, nLim);
      A.liste = [];
      for (let n = nMin; n <= nLim; n++) A.liste.push({ n: n, mm: n * Tmm });
      // nombre conseillé : le plus grand, entre deux maximums ou deux minimums
      A.nMax = nMin;
      [1, -1].forEach(k => {
        const t0 = premierPoint(def, phaseMax(def, k));
        const n = Math.min(nLim, Math.floor((def.axeX.max - t0) / T + 1e-9));
        if (n > A.nMax) { A.nMax = n; A.tDepart = t0; }
      });
      if (!A.tDepart) A.tDepart = premierPoint(def, phaseMax(def, 1));
      A.nLim = nLim;
    } else if (def.type === 'max') {
      const e = extremums(def, f);
      A.axe = def.axeY; A.mm = R.mmY; A.exact = e.max; A.tMax = e.tMax; A.base = origine(def.axeY);
      A.liste = [{ n: 1, mm: (e.max - A.base) * R.mmY }]; A.nMax = 1;
    } else if (def.type === 'amplitude') {
      const e = extremums(def, f), amp = (e.max - e.min) / 2;
      A.axe = def.axeY; A.mm = R.mmY; A.exact = amp; A.moy = (e.max + e.min) / 2; A.tMax = e.tMax; A.min = e.min;
      A.liste = [{ n: 1, mm: amp * R.mmY }, { n: 2, mm: 2 * amp * R.mmY }]; A.nMax = 2;
    } else if (def.type === 'lectureY') {
      A.axe = def.axeY; A.mm = R.mmY; A.exact = f(def.x0); A.base = origine(def.axeY);
      A.liste = [{ n: 1, mm: (A.exact - A.base) * R.mmY }]; A.nMax = 1;
    } else if (def.type === 'lectureX') {
      A.axe = def.axeX; A.mm = R.mmX; A.base = def.axeX.min;
      // point donné par son ordonnée y0 (courbe monotone) ou par son abscisse x0 (sommet d'un pic, par exemple)
      A.exact = def.x0 === undefined ? abscissePour(def, f, def.y0) : def.x0;
      A.y0 = def.x0 === undefined ? def.y0 : f(def.x0);
      A.liste = [{ n: 1, mm: (A.exact - def.axeX.min) * R.mmX }]; A.nMax = 1;
    }
    const orig = `${fmt(A.base, 4)}${A.base && A.axe ? ' ' + A.axe.unite : ''}`;     // valeur de départ, dans les messages
    // textes par défaut selon le type de question
    const D = {
      periode: { ligne: cap(g.noms || 'périodes').replace(/s$/, '(s)').replace(/s d'/, "(s) d'"),
        erreur: `Ta mesure ne correspond pas à ${def.nMesure ? (def.nMesure > 1 ? `${def.nMesure} ${g.noms || 'périodes'}` : `une seule ${g.nom || 'période'}`) : def.nImpose === 1 ? `une seule ${g.nom || 'période'}` : def.nImpose === 'plusieurs' ? `plusieurs ${g.noms || 'périodes'} (au moins deux)` : `une ou plusieurs ${g.noms || 'périodes'}`} : place le 0 de la règle et le curseur sur deux points équivalents du signal (par exemple deux maximums).` },
      max: { ligne: 'Maximum', erreur: `Ta mesure ne correspond pas à la valeur maximale : mesure verticalement la distance entre l'axe des abscisses (valeur ${orig}) et le point le plus haut de la courbe.` },
      amplitude: { ligne: 'Amplitude', erreur: "Ta mesure ne correspond pas à l'amplitude : mesure verticalement l'écart entre le minimum et le maximum du signal (crête à crête), ou entre la valeur moyenne et le maximum." },
      lectureY: { ligne: 'Point', erreur: `Ta mesure ne correspond pas au point repéré : mesure verticalement la distance entre l'axe des abscisses (valeur ${orig}) et le point.` },
      lectureX: { ligne: 'Point', erreur: `Ta mesure ne correspond pas au point repéré : mesure horizontalement la distance entre l'axe des ordonnées (valeur ${orig}) et le point.` },
    }[def.type] || { ligne: '', erreur: '' };     // type 'libre' : graphique seul, sans grandeur repérée
    A.ligne = g.ligne || D.ligne;
    A.erreur = g.erreurMesure || D.erreur;
    return A;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function dessinerGraphe(def, R, A) {
    // dessin propre à l'application (écran d'oscilloscope…), puis le repère orange
    if (def.graphe) return def.graphe(R, A, def) + (def.sansReperage ? '' : reperageCible(def, R, A));
    const P = R.P, ax = def.axeX, ay = def.axeY;
    const nX = Math.round((ax.max - ax.min) / ax.pas), nY = Math.round((ay.max - ay.min) / ay.pas);
    let h = '';
    // quadrillage aux graduations
    for (let i = 0; i <= nX; i++) { const x = R.sx(ax.min + i * ax.pas); h += `<line x1="${x}" y1="${P.yTop}" x2="${x}" y2="${P.yBot}" stroke="#e6e3dc" stroke-width=".3"/>`; }
    for (let i = 0; i <= nY; i++) { const y = R.sy(ay.min + i * ay.pas); h += `<line x1="${P.x0}" y1="${y}" x2="${P.x1}" y2="${y}" stroke="#e6e3dc" stroke-width=".3"/>`; }
    // axes (l'axe des abscisses passe par 0 s'il est visible)
    const yAxe = (ay.min <= 0 && ay.max >= 0) ? R.sy(0) : P.yBot;
    h += `<line x1="${P.x0}" y1="${yAxe}" x2="${P.x1 + 5}" y2="${yAxe}" stroke="#16181d" stroke-width=".5"/>`;
    h += `<path d="M${P.x1 + 6},${yAxe} l-2.4,-1.2 v2.4z" fill="#16181d"/>`;
    h += `<line x1="${P.x0}" y1="${P.yBot}" x2="${P.x0}" y2="${P.yTop - 5}" stroke="#16181d" stroke-width=".5"/>`;
    h += `<path d="M${P.x0},${P.yTop - 6} l-1.2,2.4 h2.4z" fill="#16181d"/>`;
    // graduations et valeurs
    for (let i = 0; i <= nX; i++) {
      const v = ax.min + i * ax.pas, x = R.sx(v);
      h += `<line x1="${x}" y1="${yAxe - 1.2}" x2="${x}" y2="${yAxe + 1.2}" stroke="#16181d" stroke-width=".4"/>`;
      // graduations serrées : une sur deux porte la classe « lg-impair », pour pouvoir la masquer sur téléphone
      h += `<text x="${x}" y="${P.yBot + 5.8}" font-size="4.4" text-anchor="middle" fill="#55585f"${nX > 12 && i % 2 ? ' class="lg-impair"' : ''}>${fmt(v, 4)}</text>`;
    }
    for (let i = 0; i <= nY; i++) {
      const v = ay.min + i * ay.pas, y = R.sy(v);
      h += `<line x1="${P.x0 - 1.2}" y1="${y}" x2="${P.x0 + 1.2}" y2="${y}" stroke="#16181d" stroke-width=".4"/>`;
      h += `<text x="${P.x0 - 2}" y="${y + 1.5}" font-size="4.4" text-anchor="end" fill="#55585f">${fmt(v, 4)}</text>`;
    }
    h += `<text x="${P.x1 + 6}" y="${P.yBot + 11.3}" font-size="4.6" text-anchor="end" font-weight="700" fill="#16181d">${ax.nom} (${ax.unite})</text>`;
    // nom de l'axe vertical (def.titreY : texte SVG libre, par exemple deux grandeurs de couleurs différentes)
    h += `<text x="${P.x0 + 2.5}" y="${P.yTop - 3}" font-size="4.6" font-weight="700" fill="#16181d">${def.titreY || `${ay.nom} (${ay.unite})`}</text>`;
    // courbe(s) rognée(s) au cadre : courbe principale, ou def.courbes [{ f, couleur, largeur }]
    const trace = (f, couleur, largeur) => {
      let d = '';
      for (let i = 0; i <= 1000; i++) {
        const t = ax.min + (ax.max - ax.min) * i / 1000;
        const y = Math.max(P.yTop - 4, Math.min(P.yBot, R.sy(f(t))));
        d += (i ? 'L' : 'M') + R.sx(t).toFixed(2) + ',' + y.toFixed(2);
      }
      return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${largeur || .75}" stroke-linejoin="round"/>`;
    };
    if (def.courbes) def.courbes.forEach(c => { h += trace(c.f, c.couleur || 'var(--accent)', c.largeur); });
    else h += trace(A.f, 'var(--accent)');
    // annotations propres à l'application (noms des courbes, repères…), en mm papier
    if (def.annotations) h += `<g pointer-events="none">${def.annotations(R, A)}</g>`;
    if (!def.sansReperage) h += reperageCible(def, R, A);
    return h;
  }

  /* ---------- Repère orange de la grandeur à mesurer ---------- */
  function fleche(x1, y1, x2, y2) {
    // double flèche orange entre deux points
    const lg = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / lg, uy = (y2 - y1) / lg, px = -uy, py = ux;
    const pointe = (x, y, s) => `M${x},${y} l${s * 2.2 * ux + 1.2 * px},${s * 2.2 * uy + 1.2 * py} l${-2.4 * px},${-2.4 * py}z`;
    return `<line x1="${x1 + ux * 1.5}" y1="${y1 + uy * 1.5}" x2="${x2 - ux * 1.5}" y2="${y2 - uy * 1.5}" stroke="${ORANGE}" stroke-width=".7"/>
      <path d="${pointe(x1, y1, 1)} ${pointe(x2, y2, -1)}" fill="${ORANGE}"/>`;
  }
  const tirets = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ORANGE}" stroke-width=".35" stroke-dasharray="1,.8"/>`;
  function etiq(x, y, txt, ancre) {
    const w = Math.max(6, txt.replace(/<[^>]+>/g, '').length * 2.9 + 2.4);
    const x0 = ancre === 'start' ? x : (ancre === 'end' ? x - w : x - w / 2);
    return `<rect x="${x0}" y="${y - 4.2}" width="${w}" height="5.4" rx="1" fill="#fff" opacity=".9"/>
      <text x="${x0 + w / 2}" y="${y}" font-size="4.7" font-weight="800" text-anchor="middle" fill="#9a5305">${txt}</text>`;
  }
  function reperageCible(def, R, A) {
    const P = R.P, f = A.f, sym = symS((def.grandeur && def.grandeur.symbole) || '');
    let h = '';
    if (def.type === 'periode') {
      const s = def.signal;
      // premier motif entier visible, repéré entre deux points équivalents
      const k = def.nMesure || 1;
      const tA = premierPoint(def, phaseMax(def)), tB = tA + k * s.periode;
      const yRef = R.sy(f(tA + 1e-6)), yF = Math.max(P.yTop - 2, yRef - 5);
      const xA = R.sx(tA), xB = R.sx(tB);
      h += tirets(xA, yRef, xA, yF - 2) + tirets(xB, yRef, xB, yF - 2) + fleche(xA, yF, xB, yF);
      h += etiq((xA + xB) / 2, yF - 1.4, (k > 1 ? k : '') + sym);
    } else if (def.type === 'max') {
      const x = R.sx(A.tMax), y0 = R.sy(A.base), y1 = R.sy(A.exact);
      h += tirets(P.x0, y1, x, y1) + fleche(x, y0, x, y1) + etiq(x + 2, (y0 + y1) / 2 + 1.5, sym, 'start');
    } else if (def.type === 'amplitude') {
      const x = R.sx(A.tMax), ym = R.sy(A.moy), y1 = R.sy(A.moy + A.exact);
      h += `<line x1="${P.x0}" y1="${ym}" x2="${P.x1}" y2="${ym}" stroke="${ORANGE}" stroke-width=".35" stroke-dasharray="2.5,1.5"/>`;
      // niveaux du maximum et du minimum, pour mesurer l'écart crête à crête
      h += tirets(P.x0, y1, P.x1, y1) + tirets(P.x0, R.sy(A.min), P.x1, R.sy(A.min));
      h += `<text x="${P.x1}" y="${ym - 1.2}" font-size="4.2" text-anchor="end" fill="#9a5305">valeur moyenne</text>`;
      h += fleche(x, ym, x, y1) + etiq(x + 2, (ym + y1) / 2 + 1.5, sym, 'start');
    } else if (def.type === 'lectureY') {
      const x = R.sx(def.x0), y0 = R.sy(A.base), y1 = R.sy(A.exact);
      h += tirets(x, y0, x, y1) + tirets(x, y1, P.x0, y1);
      h += `<circle cx="${x}" cy="${y1}" r="1.3" fill="${ORANGE}" stroke="#fff" stroke-width=".4"/>`;
      h += etiq(P.x0 + 1.5, y1 - 1.4, sym + ' = ?', 'start');
    } else if (def.type === 'lectureX') {
      const x = R.sx(A.exact), y = R.sy(A.y0), yAxe = (def.axeY.min <= 0) ? R.sy(0) : P.yBot;
      h += tirets(P.x0, y, x, y) + tirets(x, y, x, yAxe);
      h += `<circle cx="${x}" cy="${y}" r="1.3" fill="${ORANGE}" stroke="#fff" stroke-width=".4"/>`;
      h += etiq(x + 1.5, yAxe - 1.6, sym + ' = ?', 'start');
    }
    return `<g pointer-events="none">${h}</g>`;
  }

  /* Plus grande distance d'échelle mesurable sur l'axe utilisé */
  function echelleMax(axe, mm) {
    let k = Math.round((axe.max - axe.min) / axe.pas);
    while (k > 1 && k * axe.pas * mm > L) k--;
    return { mm: k * axe.pas * mm, de: axe.min, a: axe.min + k * axe.pas };
  }

  /* ============================================================
     RÈGLE VIRTUELLE
     ============================================================ */
  function corpsRegle() {
    let c = `<rect x="-4" y="0" width="${L + 8}" height="13" rx="1.2" fill="rgba(255,236,150,.6)" stroke="#b8a55a" stroke-width=".3"/>`;
    for (let mm = 0; mm <= L; mm++) {
      const l = mm % 10 === 0 ? 4.5 : (mm % 5 === 0 ? 3.2 : 2);
      c += `<line x1="${mm}" y1="0" x2="${mm}" y2="${l}" stroke="#3a3522" stroke-width="${mm % 10 ? .15 : .25}"/>`;
      if (mm % 10 === 0) c += `<text x="${mm}" y="8.9" font-size="4.6" text-anchor="middle" fill="#3a3522">${mm / 10}</text>`;
    }
    return c + `<text x="${L + 2}" y="12.6" font-size="4" text-anchor="end" fill="#8a7b3a">cm</text>`;
  }

  // règle touchée en dernier : la seule que déplacent les flèches du clavier
  // (utile quand plusieurs graphiques avec règle sont sur la même page)
  let regleActive = null;

  function creerRegle(svg, onChange, depart) {
    const st = Object.assign({ ox: 22, oy: 74, rot: 0, cur: 50 }, depart || {}, { sel: 'regle', drag: null });
    regleActive = st;
    // identifiants propres à ce graphique (scène reprise par la loupe, découpe de la loupe)
    const idScene = svg.querySelector('.lg-scene').id, idClip = svg.querySelector('.lg-clip-loupe').id;
    const outil = svg.querySelector('.lg-outil');
    const loupeG = svg.querySelector('.lg-loupe');

    const corps = corpsRegle();                       // construit une seule fois

    outil.innerHTML = `<g class="lg-r">
        <rect class="lg-r-bande" x="0" y="-1.8" width="0" height="1.8" fill="${ROSE}" opacity=".7"/>
        <g class="lg-r-corps lg-grip">${corps}<rect class="lg-r-sel" x="-4" y="0" width="${L + 8}" height="13" rx="1.2" fill="none" stroke="var(--accent)" stroke-width=".6"/></g>
        <g class="lg-r-cur lg-grip">
          <rect x="-5" y="-7" width="10" height="21" fill="transparent"/>
          <line x1="0" y1="-5" x2="0" y2="13" stroke="#16181d" stroke-width=".35"/>
          <path d="M0,-1.8 l-1.6,-2.6 h3.2z" fill="#16181d"/>
          <circle class="lg-r-bouton" cx="0" cy="10.2" r="2.4" fill="#16181d" stroke="#fff" stroke-width=".5"/>
        </g>
        <g class="lg-r-etiq" pointer-events="none"><g class="lg-mesure"><rect x="-10" y="-4.2" width="20" height="6" rx="1" fill="#fff" stroke="${ROSE}" stroke-width=".35"/>
          <text x="0" y=".6" font-size="4.6" font-weight="800" text-anchor="middle" fill="${ROSE}"></text></g></g>
      </g>`;
    const gR = outil.querySelector('.lg-r'), bande = outil.querySelector('.lg-r-bande');
    const gCorps = outil.querySelector('.lg-r-corps'), gCur = outil.querySelector('.lg-r-cur');
    const gEtiq = outil.querySelector('.lg-r-etiq'), tEtiq = gEtiq.querySelector('text');
    const selRect = outil.querySelector('.lg-r-sel'), bouton = outil.querySelector('.lg-r-bouton');

    // loupe (×3) : réutilise la scène avec <use>
    const K = 3, RL = 16;
    loupeG.innerHTML = `<g class="lg-l-pos"><g clip-path="url(#${idClip})">
        <rect x="${-RL}" y="${-RL}" width="${2 * RL}" height="${2 * RL}" fill="#fff"/>
        <use class="lg-l-use" href="#${idScene}" xlink:href="#${idScene}"/></g>
        <circle r="${RL}" fill="none" stroke="#16181d" stroke-width=".6"/>
        <line x1="-2" y1="0" x2="2" y2="0" stroke="${ROSE}" stroke-width=".2"/><line x1="0" y1="-2" x2="0" y2="2" stroke="${ROSE}" stroke-width=".2"/></g>`;
    const lPos = loupeG.querySelector('.lg-l-pos'), lUse = loupeG.querySelector('.lg-l-use');
    loupeG.style.display = 'none';

    function borner() {
      st.ox = Math.max(1, Math.min(W - 1, st.ox));
      st.oy = Math.max(1, Math.min(H - 1, st.oy));
    }
    function dessiner() {
      borner();
      // le curseur reste dans le graphique (sinon il deviendrait inattrapable)
      const curMax = st.rot === 0 ? W - 2 - st.ox : st.oy - 2;
      st.cur = Math.max(0, Math.min(st.cur, Math.floor(curMax)));
      gR.setAttribute('transform', `translate(${st.ox},${st.oy}) rotate(${st.rot})`);
      gCur.setAttribute('transform', `translate(${st.cur},0)`);
      bande.setAttribute('width', st.cur);
      gEtiq.setAttribute('transform', `translate(${Math.max(10, st.cur / 2)},-4.2) rotate(${-st.rot})`);
      tEtiq.textContent = fmt(st.cur / 10, 1) + ' cm';
      selRect.style.display = st.sel === 'regle' ? '' : 'none';
      bouton.setAttribute('fill', st.sel === 'curseur' ? 'var(--accent)' : '#16181d');
      if (onChange) onChange(st.cur);
    }
    const rad = () => st.rot * Math.PI / 180;
    function versSvg(e) {
      const m = svg.getScreenCTM();
      return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d };
    }
    function pointCurseur() { return { x: st.ox + st.cur * Math.cos(rad()), y: st.oy + st.cur * Math.sin(rad()) }; }
    function loupe(f) {
      let cx = f.x, cy = f.y - 27;
      if (cy < RL + 1) cy = f.y + 27;
      cx = Math.max(RL + 1, Math.min(W - RL - 1, cx));
      lPos.setAttribute('transform', `translate(${cx},${cy})`);
      lUse.setAttribute('transform', `scale(${K}) translate(${-f.x},${-f.y})`);
      loupeG.style.display = '';
    }

    function debut(e, quoi) {
      if (st.drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      regleActive = st;
      const p = versSvg(e);
      st.sel = quoi;
      st.drag = { quoi: quoi, pid: e.pointerId, dx: p.x - st.ox, dy: p.y - st.oy };
      dessiner();
      loupe(quoi === 'curseur' ? pointCurseur() : { x: st.ox, y: st.oy });
    }
    function bouger(e) {
      if (!st.drag || e.pointerId !== st.drag.pid) return;
      e.preventDefault();
      const p = versSvg(e);
      if (st.drag.quoi === 'curseur') {
        // le curseur se cale sur les graduations (1 mm) : lecture à la règle
        const proj = (p.x - st.ox) * Math.cos(rad()) + (p.y - st.oy) * Math.sin(rad());
        st.cur = Math.max(0, Math.min(L, Math.round(proj)));
      } else {
        st.ox = p.x - st.drag.dx; st.oy = p.y - st.drag.dy;
      }
      dessiner();
      loupe(st.drag.quoi === 'curseur' ? pointCurseur() : { x: st.ox, y: st.oy });
    }
    function fin(e) {
      if (!st.drag || e.pointerId !== st.drag.pid) return;
      st.drag = null;
      loupeG.style.display = 'none';
    }
    gCorps.addEventListener('pointerdown', e => debut(e, 'regle'));
    gCur.addEventListener('pointerdown', e => debut(e, 'curseur'));
    // empêche le défilement / zoom de la page quand le doigt est sur la règle
    // (touch-action n'est pas pris en compte partout sur les éléments SVG)
    [gCorps, gCur].forEach(g => {
      g.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
      g.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    });
    window.addEventListener('pointermove', bouger, { passive: false });
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);

    // réglage fin : la règle avance de 0,2 mm, le curseur de 1 mm
    function ajuster(dx, dy) {
      regleActive = st;
      if (st.sel === 'curseur') {
        const s = st.rot === 0 ? dx : -dy;
        st.cur = Math.max(0, Math.min(L, st.cur + s));
      } else {
        st.ox += dx * 0.2; st.oy += dy * 0.2;
      }
      dessiner();
    }
    function clavier(e) {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || !document.body.contains(svg) || regleActive !== st) return;
      if (!svg.getClientRects().length) return;          // graphique masqué (autre méthode choisie)
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir) return;
      // flèches actives seulement quand le graphique est visible à l'écran
      const r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      ajuster(dir[0], dir[1]);
    }
    window.addEventListener('keydown', clavier);

    function tourner() {
      // rotation autour du centre de la règle
      const c = st.rot === 0 ? { x: st.ox + L / 2, y: st.oy + 6.5 } : { x: st.ox + 6.5, y: st.oy - L / 2 };
      st.rot = st.rot === 0 ? -90 : 0;
      if (st.rot === 0) { st.ox = c.x - L / 2; st.oy = c.y - 6.5; } else { st.ox = c.x - 6.5; st.oy = c.y + L / 2; }
      st.sel = 'regle';
      dessiner();
    }
    // boutons ◀ ▶ : le long de la règle (▼ ▲ quand elle est verticale)
    function pas(s) { if (st.rot === 0) ajuster(s, 0); else ajuster(0, -s); }

    function detruire() {
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
      window.removeEventListener('keydown', clavier);
    }

    dessiner();
    return { st: st, tourner: tourner, pas: pas, lecture: () => st.cur, detruire: detruire, vertical: () => st.rot !== 0 };
  }

  // description lue par les lecteurs d'écran : grandeurs et étendue des axes, règles posées
  function decrire(def, regles) {
    const net = t => String(t == null ? '' : t).replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
    const axe = a => `${net(a.nom)}${a.unite ? ` (${net(a.unite)})` : ''}`, de = a => `de ${fmt(a.min, 4)} à ${fmt(a.max, 4)}`;
    if (!def.axeX || !def.axeY) return 'Graphique à lire';
    return `Graphique de ${def.titreY ? net(def.titreY) : axe(def.axeY)} en fonction de ${axe(def.axeX)} ; axe horizontal ${de(def.axeX)}, axe vertical ${de(def.axeY)}` +
      (regles && regles.length ? ` ; ${regles.length > 1 ? regles.length + ' règles posées' : 'règle posée'} sur le graphique, lecture : ${regles.map(r => fmt(r.cur / 10, 1) + ' cm').join(' et ')}` : '');
  }

  let nGraphe = 0;
  function svgGraphique(def, R, A) {
    const k = ++nGraphe;
    return `<svg class="lg-svg" role="img" aria-label="${decrire(def)}" viewBox="0 0 ${W} ${H}" xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink">
      <defs><clipPath id="lgClipLoupe${k}" class="lg-clip-loupe"><circle cx="0" cy="0" r="16"/></clipPath></defs>
      <g id="lgScene${k}" class="lg-scene"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
        <g class="lg-graphe">${dessinerGraphe(def, R, A)}</g>
        <g class="lg-outil"></g></g>
      <g class="lg-loupe" pointer-events="none"></g>
    </svg>`;
  }

  /* ============================================================
     POINTS TOUCHÉS SUR LA COURBE (lecture directe, motif élémentaire)
     ============================================================ */
  // étendue de la courbe sur l'axe visible (gardée dans A)
  function etendue(def, A) {
    if (A._etendue == null) { const e = extremums(def, A.f); A._etendue = (e.max - e.min) || 1; }
    return A._etendue;
  }
  /* Date « aimantée » près de t : sommet ou creux net à moins de 2 mm, sinon graduation
     écrite à moins de 1,2 mm, sinon t arrondie au dixième de millimètre */
  function accrocher(def, R, A, t) {
    const ax = def.axeX, f = A.f, mm = R.mmX, d = 2 / mm, N = 80, seuil = 0.03 * etendue(def, A);
    const vs = [];
    for (let i = 0; i <= N; i++) vs.push(f(t - d + 2 * d * i / N));
    const bords = Math.max(vs[0], vs[N]), bordsMin = Math.min(vs[0], vs[N]);
    let iMx = 0, iMn = 0;
    vs.forEach((v, i) => { if (v > vs[iMx]) iMx = i; if (v < vs[iMn]) iMn = i; });
    const cands = [];
    if (iMx > 1 && iMx < N - 1 && vs[iMx] - bords > seuil) cands.push(iMx);
    if (iMn > 1 && iMn < N - 1 && bordsMin - vs[iMn] > seuil) cands.push(iMn);
    let res = null;
    if (cands.length) {
      const i = cands.sort((a, b) => Math.abs(a - N / 2) - Math.abs(b - N / 2))[0], k = i === iMx ? 1 : -1;
      // affinage autour de l'échantillon retenu
      const t0 = t - d + 2 * d * i / N, h = 2 * d / N;
      let best = t0, bv = k * f(t0);
      for (let j = -40; j <= 40; j++) { const tt = t0 + h * j / 40, v = k * f(tt); if (v > bv) { bv = v; best = tt; } }
      res = best;
      // un sommet tout près d'une graduation est posé dessus (lecture nette)
      const g = ax.min + Math.round((res - ax.min) / ax.pas) * ax.pas;
      if (Math.abs(res - g) * mm < 0.05) res = g;
    } else {
      const g = ax.min + Math.round((t - ax.min) / ax.pas) * ax.pas;
      res = Math.abs(t - g) * mm <= 1.2 ? g : ax.min + Math.round((t - ax.min) * mm * 10) / (mm * 10);
    }
    return Math.max(ax.min, Math.min(ax.max, res));
  }

  /* Toucher des points sur la courbe d'un graphique (svg construit par svgGraphique).
     o = { max: 2, noms: ['début', 'fin'], onChange(points) }
     → { points() (dates triées), effacer(), deplacer(s) (◀ ▶ : ± 0,5 mm sur le dernier point touché),
         marquer(i, 'ko' | null), surligner(t1, t2, texte), verrouiller(), poser(dates) }
     Plusieurs exemplaires possibles sur une page (aucun identifiant, aucun état global). */
  function pointeur(svg, def, R, A, o) {
    o = Object.assign({ max: 2, noms: ['début', 'fin'] }, o || {});
    const P = R.P, ax = def.axeX, f = A.f;
    const yAxe = (def.axeY.min <= 0 && def.axeY.max >= 0) ? R.sy(0) : P.yBot;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<g class="lg-pt-motif" pointer-events="none"></g><g class="lg-pt-traces" pointer-events="none"></g>
      <rect class="lg-pt-zone" x="${P.x0 - 2}" y="${P.yTop - 6}" width="${P.x1 - P.x0 + 4}" height="${P.yBot - P.yTop + 12}" fill="transparent"/>`;
    svg.appendChild(g);
    const zone = g.querySelector('.lg-pt-zone'), traces = g.querySelector('.lg-pt-traces'), motif = g.querySelector('.lg-pt-motif');
    let pts = [], sel = -1, verrou = false, etats = [];
    const yC = t => Math.max(P.yTop - 4, Math.min(P.yBot, R.sy(f(t))));

    function dessiner() {
      let h = '';
      pts.forEach((t, i) => {
        const x = R.sx(t), y = yC(t), ko = etats[i] === 'ko';
        const c = ko ? 'var(--danger)' : 'var(--ink)';
        h += `<line x1="${x}" y1="${y}" x2="${x}" y2="${yAxe}" stroke="${c}" stroke-width=".35" stroke-dasharray="1.2,.9"/>`;
        h += `<line x1="${x}" y1="${yAxe - 1.8}" x2="${x}" y2="${yAxe + 1.8}" stroke="${c}" stroke-width=".6"/>`;
        if (i === sel && !verrou) h += `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="var(--accent)" stroke-width=".6"/>`;
        h += `<circle cx="${x}" cy="${y}" r="1.35" fill="${c}" stroke="#fff" stroke-width=".4"/>`;
        const nom = o.noms[i] || '', w = nom.length * 2.7 + 2.4, yt = Math.max(P.yTop - 1, y - 4);
        h += `<rect x="${x - w / 2}" y="${yt - 3.9}" width="${w}" height="5" rx="1" fill="#fff" opacity=".9"/>
          <text x="${x}" y="${yt}" font-size="4.4" font-weight="800" text-anchor="middle" fill="${c}">${nom}</text>`;
      });
      traces.innerHTML = h;
    }
    function changer() { dessiner(); if (o.onChange) o.onChange(trie()); }
    // points triés dans l'ordre des temps ; les noms (début, fin) suivent cet ordre
    function trie() { return pts.slice().sort((a, b) => a - b); }
    function ranger() {
      const t = pts[sel];
      pts.sort((a, b) => a - b);
      sel = pts.indexOf(t);
    }
    zone.addEventListener('click', e => {
      if (verrou) return;
      const m = svg.getScreenCTM();
      const x = (e.clientX - m.e) / m.a;
      const t = accrocher(def, R, A, ax.min + (x - P.x0) / R.mmX);
      if (pts.length < o.max) { pts.push(t); sel = pts.length - 1; }
      else {
        // remplace le point le plus proche
        let j = 0;
        pts.forEach((p, i) => { if (Math.abs(p - t) < Math.abs(pts[j] - t)) j = i; });
        pts[j] = t; sel = j;
      }
      etats = [];
      ranger();
      changer();
    });
    return {
      points: trie,
      effacer() { if (verrou) return; pts = []; sel = -1; etats = []; motif.innerHTML = ''; changer(); },
      deplacer(s) {
        if (verrou || sel < 0) return;
        let t = pts[sel] + s * 0.5 / R.mmX;
        const gr = ax.min + Math.round((t - ax.min) / ax.pas) * ax.pas;
        if (Math.abs(t - gr) * R.mmX <= 0.25) t = gr;
        pts[sel] = Math.max(ax.min, Math.min(ax.max, t));
        etats = [];
        ranger();
        changer();
      },
      marquer(i, etat) { etats[i] = etat; dessiner(); },
      poser(dates) { pts = dates.slice(); sel = pts.length - 1; etats = []; ranger(); changer(); },
      verrouiller() { verrou = true; zone.style.cursor = 'default'; dessiner(); },
      // motif surligné (accent épais, semi-transparent) et double flèche au-dessus
      surligner(t1, t2, texte) {
        let d = '', yMin = Infinity;
        for (let i = 0; i <= 240; i++) {
          const t = t1 + (t2 - t1) * i / 240, y = yC(t);
          yMin = Math.min(yMin, y);
          d += (i ? 'L' : 'M') + R.sx(t).toFixed(2) + ',' + y.toFixed(2);
        }
        // au-dessus des étiquettes « début » et « fin » des points touchés
        const x1 = R.sx(t1), x2 = R.sx(t2), yF = Math.max(P.yTop - 6, yMin - 9.5);
        const pointe = (x, s) => `M${x},${yF} l${s * 2.2},-1.2 v2.4z`;
        let h = `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-opacity=".35" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<line x1="${x1}" y1="${yF}" x2="${x1}" y2="${yC(t1)}" stroke="var(--accent-ink)" stroke-width=".3" stroke-dasharray="1,.8"/>
          <line x1="${x2}" y1="${yF}" x2="${x2}" y2="${yC(t2)}" stroke="var(--accent-ink)" stroke-width=".3" stroke-dasharray="1,.8"/>
          <line x1="${x1 + 1}" y1="${yF}" x2="${x2 - 1}" y2="${yF}" stroke="var(--accent-ink)" stroke-width=".6"/>
          <path d="${pointe(x1, 1)} ${pointe(x2, -1)}" fill="var(--accent-ink)"/>`;
        if (texte) {
          const w = texte.replace(/<[^>]+>/g, '').length * 2.9 + 3;
          h += `<rect x="${(x1 + x2) / 2 - w / 2}" y="${yF - 5.6}" width="${w}" height="5" rx="1" fill="#fff" opacity=".92"/>
            <text x="${(x1 + x2) / 2}" y="${yF - 1.7}" font-size="4.7" font-weight="800" text-anchor="middle" fill="var(--accent-ink)">${texte}</text>`;
        }
        motif.innerHTML = h;
      },
      effacerMotif() { motif.innerHTML = ''; },
    };
  }

  /* Barre de contrôle + graphique avec règle interactive (questions et bac à sable) */
  function htmlOutils() {
    return `<p class="lg-aide-regle">Fais glisser la <b>règle</b> (partie jaune) pour placer son <b>0</b> sur un repère, puis le <b>curseur</b> (●) jusqu'au second. ◀ ▶ (ou les flèches du clavier) affinent la position du dernier élément touché.<span class="lg-paysage"> 📱 Tourne ton téléphone pour agrandir le graphique.</span></p>
      <div class="lg-outils">
        <button type="button" class="btn-small" data-a="tourner">↻ Tourner</button>
        <button type="button" class="btn-small lg-fin" data-a="moins" aria-label="Reculer">◀</button>
        <button type="button" class="btn-small lg-fin" data-a="plus" aria-label="Avancer">▶</button>
        <span class="lg-lecture">Lecture : <span data-a="lecture"></span></span>
      </div>`;
  }
  function brancherOutils(root, depart) {
    const $ = a => root.querySelector(`[data-a="${a}"]`);
    const regle = creerRegle(root.querySelector('.lg-svg'), cur => { $('lecture').textContent = fmt(cur / 10, 1) + ' cm'; }, depart);
    const moins = $('moins'), plus = $('plus');
    $('tourner').onclick = () => {
      regle.tourner();
      moins.textContent = regle.vertical() ? '▼' : '◀'; plus.textContent = regle.vertical() ? '▲' : '▶';
    };
    moins.onclick = () => regle.pas(-1);
    plus.onclick = () => regle.pas(1);
    return regle;
  }

  /* Bac à sable (cours) : graphique + règle, sans tableau.
     def.regle : position de départ de la règle { ox, oy, rot, cur } (mm papier), facultative */
  function bacASable(root, def) {
    const R = repere(def), A = analyser(def, R);
    root.innerHTML = htmlOutils() + `<div class="lg-graph-box">${svgGraphique(def, R, A)}</div>`;
    return brancherOutils(root, def.regle);
  }

  /* Figure statique (cours) : graphique et règle(s) déjà placée(s).
     regles : [{ ox, oy, rot, cur }] en mm papier */
  function figure(def, regles, sansCible) {
    const R = repere(def), A = analyser(def, R);
    const graphe = sansCible ? dessinerGraphe(Object.assign({}, def, { type: '_' }), R, A) : dessinerGraphe(def, R, A);
    const rg = (regles || []).map(r => `<g transform="translate(${r.ox},${r.oy}) rotate(${r.rot || 0})">
        <rect x="0" y="-1.8" width="${r.cur}" height="1.8" fill="${ROSE}" opacity=".7"/>${corpsRegle()}
        <line x1="${r.cur}" y1="-5" x2="${r.cur}" y2="13" stroke="#16181d" stroke-width=".35"/>
        <path d="M${r.cur},-1.8 l-1.6,-2.6 h3.2z" fill="#16181d"/><circle cx="${r.cur}" cy="10.2" r="2.4" fill="#16181d" stroke="#fff" stroke-width=".5"/>
        <g transform="translate(${Math.max(10, r.cur / 2)},-4.2) rotate(${-(r.rot || 0)})"><g class="lg-mesure"><rect x="-10" y="-4.2" width="20" height="6" rx="1" fill="#fff" stroke="${ROSE}" stroke-width=".35"/>
        <text x="0" y=".6" font-size="4.6" font-weight="800" text-anchor="middle" fill="${ROSE}">${fmt(r.cur / 10, 1)} cm</text></g></g></g>`).join('');
    return `<div class="lg-graph-box lg-figure"><svg role="img" aria-label="${decrire(def, regles)}" viewBox="0 0 ${W} ${H}" xmlns="${NS}"><rect width="${W}" height="${H}" fill="#fff"/>${graphe}${rg}</svg></div>`;
  }

  /* ============================================================
     SOLUTION RÉDIGÉE : règle bien placée (l'échelle, puis la grandeur),
     tableau rempli, un calcul par ligne
     ============================================================ */
  function solution(def) {
    const R = repere(def), A = analyser(def, R), ax = A.axe, g = def.grandeur, sym = symH(g.symbole);
    const vertical = ax === def.axeY, un = ax.unite, fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
    const e = echelleMax(ax, A.mm), n = A.nMax, m = A.liste.find(x => x.n === n) || A.liste[0];
    const eD = Math.round(e.mm) / 10, eV = e.a - e.de, mD = Math.round(m.mm) / 10;       // distances lues au millimètre
    // position de la règle : le long de l'axe pour l'échelle, puis sur la grandeur
    const yAxe = (def.axeY.min <= 0 && def.axeY.max >= 0) ? 0 : def.axeY.min;
    const R1 = vertical ? { ox: R.P.x0, oy: R.sy(e.de), rot: -90 } : { ox: R.sx(e.de), oy: R.sy(yAxe), rot: 0 };
    const R2 = {
      periode: () => ({ ox: R.sx(A.tDepart), oy: R.sy(A.f(A.tDepart)), rot: 0 }),
      max: () => ({ ox: R.sx(A.tMax), oy: R.sy(A.base), rot: -90 }),
      amplitude: () => ({ ox: R.sx(A.tMax), oy: R.sy(A.min), rot: -90 }),
      lectureY: () => ({ ox: R.sx(def.x0), oy: R.sy(A.base), rot: -90 }),
      lectureX: () => ({ ox: R.P.x0, oy: R.sy(A.y0), rot: 0 }),
    }[def.type]();
    const noms = n > 1 ? `${n} ${g.noms || 'périodes'}` : g.nom || 'la grandeur';
    const quoi = {
      periode: `${cap(noms)} : ${fmt(mD, 1)} cm, entre deux points qui se correspondent`,
      max: `Le maximum : ${fmt(mD, 1)} cm au-dessus de ${fmt(A.base, 4)} ${un}`,
      amplitude: `Du minimum au maximum : ${fmt(mD, 1)} cm, soit deux amplitudes`,
      lectureY: `Le point : ${fmt(mD, 1)} cm au-dessus de ${fmt(A.base, 4)} ${un}`,
      lectureX: `Le point : ${fmt(mD, 1)} cm à droite de ${fmt(A.base, 4)} ${un}`,
    }[def.type];
    const v = mD * eV / eD, nom = A.base ? '?' : (n > 1 ? n : '') + sym;
    const c = [`${A.base ? 'Écart' : nom} = ${fr(`${fmt(mD, 1)} × ${fmt(eV, 4)}`, fmt(eD, 1))} ≈ ${n > 1 || A.base ? `${fmtSig(v, 3)} ${un}` : `<b>${fmtSig(v, 3)} ${un}</b>`}`];
    if (n > 1) c.push(`${sym} = ${fr(fmtSig(v, 3), n)} ≈ <b>${fmtSig(v / n, 3)} ${un}</b>`);
    if (A.base) c.push(`${sym} = ${fmt(A.base, 4)} + ${fmtSig(v, 3)} ≈ <b>${fmtSig(A.base + v, 3)} ${un}</b>`);
    const place = p => ({ ox: p.ox, oy: p.oy, rot: p.rot });
    return `<div class="lg-solution">
      <h3 class="lg-etape-titre">La solution</h3>
      <div class="lg-sol-figs">
        <div>${figure(def, [Object.assign(place(R1), { cur: Math.round(e.mm) })], true)}<p>L'échelle : ${fmt(eD, 1)} cm pour ${fmt(eV, 4)} ${un} (de ${fmt(e.de, 4)} à ${fmt(e.a, 4)} ${un})</p></div>
        <div>${figure(def, [Object.assign(place(R2), { cur: Math.round(m.mm) })])}<p>${quoi}</p></div>
      </div>
      <div class="lg-table-wrap"><table class="lg-table">
        <thead><tr><th>Distance (cm)</th><th>${ax.libelle || ax.nom} (${un})</th></tr></thead>
        <tbody><tr><td>${fmt(eD, 1)}</td><td>${fmt(eV, 4)}</td></tr><tr><td>${fmt(mD, 1)}</td><td class="lg-inconnue">${nom}</td></tr></tbody></table></div>
      ${A.base ? `<p>L'axe commence à ${fmt(A.base, 4)} ${un} : le tableau donne l'<b>écart</b> depuis cette valeur, il faut l'ajouter.</p>` : ''}
      ${c.map(l => `<p class="lg-sol-calc">${l}</p>`).join('')}
      <p class="lg-contexte">Valeur utilisée pour tracer le graphique : ${fmtSig(A.exact, 3)} ${un}.</p>
    </div>`;
  }

  /* ============================================================
     ÉTIQUETTES À GLISSER-DÉPOSER
     ============================================================ */
  let nChip = 0;
  function etiquette(label, data, cls) {
    const d = data || {};
    const attrs = Object.keys(d).map(k => `data-${k}="${String(d[k]).replace(/"/g, '&quot;')}"`).join(' ');
    return `<button type="button" class="lg-chip ${cls || ''}" data-cid="c${++nChip}" ${attrs}>${label}</button>`;
  }
  function caseVide(nom, cls) {
    return `<span class="lg-slot ${cls || ''}" data-slot="${nom}"><span class="lg-slot-ph">?</span></span>`;
  }

  /* Rend les étiquettes de root déplaçables entre cases et palettes.
     Une étiquette rendue à une palette retourne dans SA palette d'origine
     (data-home) ; une case déjà occupée renvoie son occupante chez elle. */
  /* Défilement vertical automatique pendant un glisser : quand le doigt
     (ou la souris) approche du haut ou du bas de l'écran, la page défile,
     pour atteindre une case qui n'est pas visible (utile sur smartphone). */
  const autoDefil = { y: -1, raf: null };
  function suivreY(e) { autoDefil.y = e.clientY; }
  function defilerTick() {
    const h = window.innerHeight, y = autoDefil.y, haut = 60 + 50, bas = 60;
    let dy = 0;
    if (y >= 0 && y < haut) dy = -Math.min(16, Math.ceil((haut - y) / 4));
    else if (y > h - bas) dy = Math.min(16, Math.ceil((y - (h - bas)) / 4));
    if (dy) window.scrollBy(0, dy);
    autoDefil.raf = requestAnimationFrame(defilerTick);
  }
  function debutDefil(e) {
    autoDefil.y = -1;
    window.addEventListener('pointermove', suivreY);
    if (!autoDefil.raf) autoDefil.raf = requestAnimationFrame(defilerTick);
  }
  function finDefil() {
    window.removeEventListener('pointermove', suivreY);
    if (autoDefil.raf) cancelAnimationFrame(autoDefil.raf);
    autoDefil.raf = null;
  }

  function moteurEtiquettes(root, onChange) {
    function chez(chip) { return root.querySelector('#' + chip.dataset.home) || root.querySelector('.lg-palette'); }
    function remettrePh(slot) {
      if (slot && slot.classList.contains('lg-slot') && !slot.querySelector('.lg-chip') && !slot.querySelector('.lg-slot-ph')) {
        slot.insertAdjacentHTML('afterbegin', '<span class="lg-slot-ph">?</span>');
      }
    }
    function brancher(chip) {
      if (chip.dataset.branche === '1') return;
      chip.dataset.branche = '1';
      DragDrop.enable(chip, {
        zoneSelector: '.lg-slot, .lg-palette',
        dragOverClass: 'lg-slot-over',
        onStart: debutDefil,
        onCancel: finDefil,
        onDrop: (item, zone) => {
          finDefil();
          if (!zone || !root.contains(zone)) return;
          const ancien = item.parentElement;
          if (zone === ancien) return;
          if (zone.classList.contains('lg-slot')) {
            const occ = zone.querySelector('.lg-chip');
            if (occ && occ !== item) chez(occ).appendChild(occ);
            const ph = zone.querySelector('.lg-slot-ph');
            if (ph) ph.remove();
            zone.appendChild(item);
          } else {
            chez(item).appendChild(item);
          }
          remettrePh(ancien);
          root.querySelectorAll('.lg-slot').forEach(s => s.classList.remove('lg-slot-ok', 'lg-slot-bad'));
          majVides();
          if (onChange) onChange();
        },
      });
    }
    function majVides() {
      root.querySelectorAll('.lg-palette').forEach(p => {
        const v = p.querySelector('.lg-palette-vide');
        if (v) v.style.display = p.querySelector('.lg-chip') ? 'none' : '';
      });
    }
    function tout() { root.querySelectorAll('.lg-chip').forEach(brancher); majVides(); }
    if (window.DragDrop) DragDrop.cleanupGhosts();
    tout();
    return {
      ajouter: tout,
      dans: nom => { const s = root.querySelector(`.lg-slot[data-slot="${nom}"]`); return s ? s.querySelector('.lg-chip') : null; },
      marquer: (nom, ok) => {
        const s = root.querySelector(`.lg-slot[data-slot="${nom}"]`);
        if (s) { s.classList.toggle('lg-slot-ok', ok); s.classList.toggle('lg-slot-bad', !ok); }
      },
    };
  }

  /* ============================================================
     DÉROULÉ D'UNE QUESTION
     opts : { onFini(points, max), onSuivant(), onSolution(), boutonSuivant, boutonSolution,
              sansPoints, frequence, choixMethode, methode } (voir l'en-tête)
     ============================================================ */
  let nQuestion = 0;
  const ORDINAUX = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième', 'onzième', 'douzième'];
  function poserQuestion(root, def, opts) {
    opts = opts || {};
    const R = repere(def);
    const A = analyser(def, R);
    const ax = A.axe, g = def.grandeur, sym = symH(g.symbole);
    const unitesAxe = def.unites || ['cm', 'mm', def.axeX.unite, def.axeY.unite].filter((u, i, t) => t.indexOf(u) === i);
    const pts = { tableau: 1, calcul: 1, unite: 1 };
    let res = {};                                     // résultats des étapes
    const u = 'lg' + (++nQuestion) + '_';             // identifiants propres à cette question
    // option à cocher : lecture directe ou règle et tableau (questions de période)
    const choix = !!(opts.choixMethode && def.type === 'periode');
    // opts.methodes : méthodes sélectionnables (les autres sont grisées)
    const permises = choix && opts.methodes && opts.methodes.length ? opts.methodes : ['directe', 'regle'];
    let methode = choix ? (opts.methode === 'regle' ? 'regle' : 'directe') : 'regle';
    if (permises.indexOf(methode) < 0) methode = permises[0];
    let errD = 0, fini = false;                       // erreurs de la lecture directe ; question terminée

    // case cherchée du tableau : « ? », « nT », « kT » (mesure imposée) ou champ n devant le symbole
    function caseCherchee() {
      if (def.caseN) return `<span class="lg-case-n"><input type="text" id="${u}N0" class="lg-input lg-cell lg-cell-n" inputmode="numeric" autocomplete="off" placeholder="n" aria-label="Nombre de ${g.noms || 'périodes'} mesurées" onfocus="numpadFocus(this.id)" ontouchstart="numpadFocus(this.id)">${sym}</span>`;
      if (def.nMesure) return (def.nMesure > 1 ? def.nMesure : '') + sym;
      return def.caseNT ? `<span data-a="nT">n${sym}</span>` : '?';
    }
    const btnSolution = opts.boutonSolution === false ? '' : '<button type="button" class="btn-small lg-voir-solution">Afficher la solution</button>';
    // case du tableau : saisie au clavier ou au pavé numérique
    const NOMS_CASES = { ED: 'Échelle : distance mesurée', EV: 'Échelle : valeur correspondante sur l\'axe', MD: 'Mesure : distance' };
    const saisie = (id, ph) => `<input type="text" id="${u + id}" aria-label="${NOMS_CASES[id] || ph}" class="lg-input lg-cell" inputmode="decimal" autocomplete="off" placeholder="${ph}" onfocus="numpadFocus(this.id)" ontouchstart="numpadFocus(this.id)">`;

    root.innerHTML = `
      ${def.contexte ? `<p class="lg-contexte">${def.contexte}</p>` : ''}
      ${def.cible ? `<div class="lg-cible"><span class="lg-cible-icone">?</span><div>${def.cible}</div></div>` : ''}
      ${choix ? `<div class="lg-methode" role="radiogroup" aria-label="Méthode de mesure"><span class="lg-methode-t">Méthode de mesure :</span>
          <button type="button" role="radio" class="lg-meth" data-m="directe" aria-checked="false"${permises.indexOf('directe') < 0 ? ' disabled' : ''}>Lecture directe sur l'axe</button>
          <button type="button" role="radio" class="lg-meth" data-m="regle" aria-checked="false"${permises.indexOf('regle') < 0 ? ' disabled' : ''}>Règle et tableau de proportionnalité</button></div>` : ''}
      ${choix ? '<div data-a="blocRegle">' : ''}
      ${htmlOutils()}
      <div class="lg-graph-box">${svgGraphique(def, R, A)}</div>
      ${choix && opts.lienRegle ? opts.lienRegle : ''}

      <div class="lg-etape" data-etape="1">
        <h3 class="lg-etape-titre">Étape 1 · Tableau de proportionnalité</h3>
        <div class="lg-palette lg-palette-ligne" id="${u}PalUni"><span class="lg-palette-titre">Unités :</span>${unitesAxe.map(x => etiquette(x, { type: 'unite', u: x, home: u + 'PalUni' }, 'lg-chip-unite')).join('')}</div>
        <div class="lg-table-wrap"><table class="lg-table">
          <thead><tr><th>Distance<br>${caseVide('uD', 'lg-slot-unite')}</th><th>${ax.libelle}<br>${caseVide('uV', 'lg-slot-unite')}</th></tr></thead>
          <tbody>
            <tr><td>${saisie('ED', 'échelle')}</td><td>${saisie('EV', 'échelle')}</td></tr>
            <tr><td>${saisie('MD', 'mesure')}</td><td class="lg-inconnue">${caseCherchee()}</td></tr>
          </tbody>
        </table></div>
        ${def.caseN ? `<p class="lg-note-n">Écris dans la case n le nombre de ${g.noms || 'périodes'} mesurées ; laisse-la vide si tu en mesures une seule.</p>` : ''}
        ${window.numpadWidget ? numpadWidget() : ''}
        <div class="lg-actions">
          ${btnSolution}
          <button type="button" class="btn-primary" data-a="verif1">Vérifier le tableau</button>
        </div>
        <div data-a="msg1"></div>
      </div>
      ${choix ? '</div><div data-a="blocDirecte" hidden></div>' : ''}
      <div data-a="suite"></div>`;

    const $ = a => root.querySelector(`[data-a="${a}"]`);
    const regle = brancherOutils(root);

    const eng1 = moteurEtiquettes(root.querySelector('[data-etape="1"]'));
    const cases = { eD: root.querySelector('#' + u + 'ED'), eV: root.querySelector('#' + u + 'EV'), mD: root.querySelector('#' + u + 'MD') };
    if (def.caseN) cases.n = root.querySelector('#' + u + 'N0');
    Object.keys(cases).forEach(k => {
      cases[k].addEventListener('input', () => cases[k].classList.remove('is-ok', 'is-ko'));
      cases[k].addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('verif1').click(); } });
    });
    function marquerCase(k, ok) { cases[k].classList.toggle('is-ok', ok); cases[k].classList.toggle('is-ko', !ok); }
    /* ----- « Afficher la solution » (proposé à chaque étape) : règle bien placée, tableau, calcul ; 0 point ----- */
    root.addEventListener('click', e => { if (e.target.closest('.lg-voir-solution') && !fini) montrerSolution(); });
    function montrerSolution() {
      fini = true;
      regle.detruire();
      // la question (contexte et grandeur cherchée) reste affichée, la solution remplace le travail en cours
      Array.from(root.children).forEach(x => { if (!x.matches('.lg-contexte, .lg-cible')) x.remove(); });
      root.insertAdjacentHTML('beforeend', solution(def) + (opts.sansPoints ? '' : '<p class="lg-sol-points">Points : 0 / 3</p>'));
      suivant(root);
      if (opts.onSolution) opts.onSolution();
      const s = root.querySelector('.lg-solution');
      setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
    // bouton « Question suivante »
    function suivant(zone) {
      if (opts.boutonSuivant === false) return;
      const act = document.createElement('div');
      act.className = 'lg-actions';
      act.innerHTML = `<button type="button" class="btn-primary">Question suivante →</button>`;
      act.querySelector('button').onclick = () => { if (opts.onSuivant) opts.onSuivant(); };
      zone.appendChild(act);
    }

    /* ----- Vérification du tableau ----- */
    let fait1 = false;
    $('verif1').onclick = () => {
      if (fait1) return;
      const u = { uD: eng1.dans('uD'), uV: eng1.dans('uV') };
      const v = { eD: lireNombre(cases.eD.value), eV: lireNombre(cases.eV.value), mD: lireNombre(cases.mD.value) };
      const err = [];
      const okUD = !!(u.uD && u.uD.dataset.u === 'cm');
      eng1.marquer('uD', okUD);
      if (!okUD) err.push('Unité des distances : dans quelle unité est graduée ta règle ?');
      const okUV = !!(u.uV && u.uV.dataset.u === ax.unite);
      eng1.marquer('uV', okUV);
      if (!okUV) err.push(`Unité de la 2<sup>e</sup> colonne : regarde l'unité indiquée au bout de l'axe « ${ax.nom} ».`);

      // échelle : la distance (cm) et la valeur doivent se correspondre
      let okED = v.eD > 0, okEV = v.eV > 0;
      if (!okED) err.push('Échelle, distance : écris la distance lue sur la règle, en cm (par exemple 12,5).');
      if (!okEV) err.push("Échelle, valeur : écris l'écart entre les deux graduations où tu as placé le 0 et le curseur.");
      if (okED && okEV && Math.abs(v.eD * 10 - v.eV * A.mm) > TOL) {
        okED = okEV = false;
        const p = ax.pas;
        err.push(`La distance et la valeur de l'échelle ne correspondent pas. Le 0 de la règle et le curseur doivent être sur deux graduations de l'axe, et la valeur est l'écart entre ces graduations (par exemple, de ${fmt(ax.min + p, 3)} à ${fmt(ax.min + 5 * p, 3)} ${ax.unite}, l'écart est ${fmt(4 * p, 3)} ${ax.unite}).`);
      }
      marquerCase('eD', okED); marquerCase('eV', okEV);

      // mesure de la grandeur
      let okMD = v.mD > 0, trouve = null;
      if (okMD) {
        trouve = A.liste.find(x => Math.abs(v.mD * 10 - x.mm) <= TOL) || null;
        if (!trouve) { okMD = false; err.push(A.erreur); }
      } else err.push('2<sup>e</sup> ligne (' + A.ligne.toLowerCase() + ') : écris la distance mesurée pour la grandeur recherchée, en cm.');
      marquerCase('mD', okMD);
      // case n (def.caseN) : vide → une seule période ; sinon le nombre de périodes de la mesure
      if (def.caseN) {
        const t = cases.n.value.trim(), nS = t === '' ? 1 : lireNombre(t);
        let okN = nS >= 1 && Math.round(nS) === nS;
        if (!okN) err.push(`Case n : écris un nombre entier de ${g.noms || 'périodes'} (ou laisse-la vide pour une seule ${g.nom || 'période'}).`);
        else if (trouve && trouve.n !== nS) {
          okN = false;
          err.push(nS === trouve.n + 1 && ORDINAUX[trouve.n]
            ? `Case n : entre le premier et le ${ORDINAUX[trouve.n]} sommet, il y a ${trouve.n} ${g.noms || 'périodes'}, pas ${nS}.`
            : `Case n : ${nS === 1 && t === '' ? `la case vide veut dire une seule ${g.nom || 'période'}, ` : ''}compte les ${g.noms || 'périodes'} entières entre le 0 de la règle et le curseur.`);
        }
        marquerCase('n', okN);
      }

      const msg = $('msg1');
      if (err.length) {
        pts.tableau = 0;
        if (opts.onErreur) opts.onErreur();
        msg.innerHTML = `<div class="lg-msg lg-msg-ko">Le tableau n'est pas encore correct :<ul>${err.map(e => `<li>${e}</li>`).join('')}</ul></div>`;
        return;
      }
      fait1 = true;
      $('verif1').disabled = true; masquerSolution();
      Object.keys(cases).forEach(k => { cases[k].readOnly = true; });
      root.querySelectorAll('[data-etape="1"] .np-section').forEach(n => n.remove());
      res = { a: v.eD, b: v.eV, c: v.mD, n: trouve.n };
      if ($('nT')) $('nT').innerHTML = (trouve.n > 1 ? trouve.n : '') + sym;     // case « nT » → « 4T »
      msg.innerHTML = `<div class="lg-msg lg-msg-ok">✓ Tableau correct !</div>` + conseils(v.eD * 10, trouve.n);
      etape2();
    };

    // étape réussie : le bouton de la solution passe à l'étape suivante
    function masquerSolution() { root.querySelectorAll('.lg-voir-solution').forEach(b => b.remove()); }

    /* Conseils de précision (informatifs, non bloquants) */
    function conseils(eMm, n) {
      const out = [];
      const em = echelleMax(ax, A.mm);
      if (eMm < 0.6 * em.mm) {
        out.push(`Pour l'échelle, tu as mesuré ${fmt(eMm / 10, 1)} cm. Tu pouvais mesurer jusqu'à ${fmt(em.mm / 10, 1)} cm (de ${fmt(em.de, 3)} à ${fmt(em.a, 3)} ${ax.unite}) : plus la distance mesurée est grande, moins l'erreur de lecture (environ 1 mm) compte.`);
      }
      if (def.type === 'periode' && n < A.nMax) {
        const nom = g.nom || 'période', noms = g.noms || 'périodes';
        out.push(`Tu as mesuré ${n === 1 ? 'une seule ' + nom : n + ' ' + noms}. On peut en mesurer jusqu'à ${A.nMax} sur ce graphique : en mesurant plusieurs ${noms} puis en divisant par leur nombre, l'erreur de lecture est divisée d'autant.`);
      }
      if (def.type === 'amplitude' && n === 1) {
        out.push("Mesure plutôt l'écart entre le minimum et le maximum (crête à crête), puis divise par 2 : la distance mesurée est deux fois plus grande, l'erreur de lecture compte deux fois moins.");
      }
      return out.map(t => `<div class="lg-info"><span class="lg-info-icone">💡</span><div><b>Pour être plus précis :</b> ${t}</div></div>`).join('');
    }

    /* ----- Étape 2 : le calcul ----- */
    function etape2() {
      const n = res.n;
      const nom = A.base ? 'Écart' : n > 1 ? `${n}${sym}` : sym;     // axe qui ne part pas de 0 : le tableau donne un écart
      const u2 = def.unitesCalcul || ['cm', ax.unite, `${ax.unite}/cm`, `cm/${ax.unite}`];
      const div = document.createElement('div');
      div.className = 'lg-etape';
      div.innerHTML = `
        <h3 class="lg-etape-titre">Étape 2 · Le calcul</h3>
        <p>Glisse les valeurs du tableau dans le produit en croix. Le résultat s'affiche automatiquement : choisis ensuite son unité.</p>
        <div class="lg-palettes">
          <div class="lg-palette" id="lgPal2"><span class="lg-palette-titre">Valeurs du tableau</span>
            ${etiquette(fmt(res.a, 2) + ' cm', { id: 'a', v: res.a, home: 'lgPal2' })}
            ${etiquette(fmt(res.b, 4) + ' ' + ax.unite, { id: 'b', v: res.b, home: 'lgPal2' })}
            ${etiquette(fmt(res.c, 2) + ' cm', { id: 'c', v: res.c, home: 'lgPal2' })}</div>
          <div class="lg-palette" id="lgPal2u"><span class="lg-palette-titre">Unités</span>
            ${u2.map(u => etiquette(u, { type: 'unite', u: u, home: 'lgPal2u' }, 'lg-chip-unite')).join('')}</div>
        </div>
        <div class="lg-formule"><span>${nom} =</span>
          <span class="lg-frac"><span class="lg-frac-haut">${caseVide('n1')} × ${caseVide('n2')}</span><span class="lg-frac-ligne"></span>${caseVide('d')}</span>
          <span class="lg-egal">= <span class="lg-live" data-a="live2">?</span>${caseVide('u', 'lg-slot-unite')}</span></div>
        <div class="lg-actions">${btnSolution}<button type="button" class="btn-primary" data-a="verif2">Vérifier le calcul</button></div>
        <div data-a="msg2"></div>`;
      $('suite').appendChild(div);
      const eng2 = moteurEtiquettes(div, () => {
        const v = ['n1', 'n2', 'd'].map(s => eng2.dans(s));
        const live = div.querySelector('[data-a="live2"]');
        if (v.every(x => x && x.dataset.v)) {
          live.textContent = fmtSig(+v[0].dataset.v * +v[1].dataset.v / +v[2].dataset.v, 3);
          live.classList.add('ok');
        } else { live.textContent = '?'; live.classList.remove('ok'); }
      });
      let fait2 = false;
      div.querySelector('[data-a="verif2"]').onclick = () => {
        if (fait2) return;
        const id = s => { const x = eng2.dans(s); return x ? x.dataset.id : null; };
        const num = [id('n1'), id('n2')];
        const okN = num.indexOf('b') !== -1 && num.indexOf('c') !== -1;
        eng2.marquer('n1', okN && (num[0] === 'b' || num[0] === 'c'));
        eng2.marquer('n2', okN && (num[1] === 'b' || num[1] === 'c'));
        const okD = id('d') === 'a';
        eng2.marquer('d', okD);
        const cu = eng2.dans('u');
        const okU = !!(cu && cu.dataset.u === ax.unite);
        eng2.marquer('u', okU);
        const err = [];
        if (!okN || !okD) { pts.calcul = 0; err.push('Produit en croix : on multiplie les deux valeurs reliées en diagonale à « ? », puis on divise par la troisième.'); }
        if (!okU) { pts.unite = 0; err.push(`Unité : le résultat est une valeur de la colonne « ${ax.libelle} ».`); }
        const msg = div.querySelector('[data-a="msg2"]');
        if (err.length) { if (opts.onErreur) opts.onErreur(); msg.innerHTML = `<div class="lg-msg lg-msg-ko">Pas encore :<ul>${err.map(e => `<li>${e}</li>`).join('')}</ul></div>`; return; }
        fait2 = true;
        div.querySelector('[data-a="verif2"]').disabled = true;
        masquerSolution();
        res.r2 = res.c * res.b / res.a;
        msg.innerHTML = `<div class="lg-msg lg-msg-ok">✓ Calcul correct : ${nom} = ${fmtSig(res.r2, 3)} ${ax.unite}</div>`;
        if (A.base) etapeDepart(); else if (res.n > 1) etape3(); else finir(res.r2);
      };
    }

    /* ----- Étape 3 : diviser par le nombre de périodes (saisi au pavé) ----- */
    function etape3() {
      const n = res.n;
      const amp = def.type === 'amplitude';
      const T3 = amp
        ? { titre: "Étape 3 · L'amplitude", texte: `Tu as mesuré l'écart entre le minimum et le maximum (crête à crête). Combien de fois contient-il l'amplitude ${sym} ? Divise par ce nombre.`,
            erreur: "Pas encore : l'écart crête à crête va du minimum au maximum, soit une amplitude sous la valeur moyenne et une au-dessus." }
        : { titre: `Étape 3 · Une seule ${g.nom || 'période'}`, texte: `Tu as mesuré plusieurs ${g.noms || 'périodes'}. Pour trouver ${sym}, divise par le nombre de ${g.noms || 'périodes'} mesurées.`,
            erreur: `Pas encore : combien de ${g.noms || 'périodes'} y a-t-il entre le 0 de ta règle et le curseur ?` };
      const div = document.createElement('div');
      div.className = 'lg-etape';
      div.innerHTML = `
        <h3 class="lg-etape-titre">${T3.titre}</h3>
        <p>${T3.texte}</p>
        <div class="lg-formule"><span>${sym} =</span>
          <span class="lg-frac"><span class="lg-frac-val">${fmtSig(res.r2, 3)} ${ax.unite}</span><span class="lg-frac-ligne" style="min-width:90px"></span>
            <input type="text" id="${u}N" aria-label="${amp ? 'Nombre d\'amplitudes dans l\'écart mesuré' : `Nombre de ${g.noms || 'périodes'} mesurées`}" class="lg-input lg-cell" inputmode="numeric" autocomplete="off" placeholder="?" onfocus="numpadFocus(this.id)" ontouchstart="numpadFocus(this.id)"></span>
          <span class="lg-egal">= <span class="lg-live" data-a="live3">?</span> ${ax.unite}</span></div>
        ${window.numpadWidget ? numpadWidget(false, { decimal: false }) : ''}
        <div class="lg-actions">${btnSolution}<button type="button" class="btn-primary" data-a="verif3">Vérifier</button></div>
        <div data-a="msg3"></div>`;
      $('suite').appendChild(div);
      const inN = div.querySelector('#' + u + 'N'), live = div.querySelector('[data-a="live3"]');
      inN.addEventListener('input', () => {
        inN.classList.remove('is-ok', 'is-ko');
        const k = lireNombre(inN.value);
        if (k > 0) { live.textContent = fmtSig(res.r2 / k, 3); live.classList.add('ok'); }
        else { live.textContent = '?'; live.classList.remove('ok'); }
      });
      let fait3 = false;
      function verifier3() {
        if (fait3) return;
        const ok = lireNombre(inN.value) === n;
        inN.classList.toggle('is-ok', ok); inN.classList.toggle('is-ko', !ok);
        const msg = div.querySelector('[data-a="msg3"]');
        if (!ok) {
          pts.calcul = 0;
          if (opts.onErreur) opts.onErreur();
          // erreur fréquente : diviser par le nombre de sommets au lieu du nombre de périodes
          const k = lireNombre(inN.value);
          const sommets = !amp && def.type === 'periode' && k === n + 1 && ORDINAUX[n]
            ? `Pas encore : entre le premier et le ${ORDINAUX[n]} sommet, il y a ${n} ${g.noms || 'périodes'}, pas ${n + 1}.` : null;
          msg.innerHTML = `<div class="lg-msg lg-msg-ko">${sommets || T3.erreur}</div>`;
          return;
        }
        fait3 = true;
        inN.readOnly = true;
        div.querySelectorAll('.np-section').forEach(x => x.remove());
        msg.innerHTML = `<div class="lg-msg lg-msg-ok">✓ Division correcte !</div>`;
        div.querySelector('[data-a="verif3"]').disabled = true;
        masquerSolution();
        finir(res.r2 / n);
      }
      div.querySelector('[data-a="verif3"]').onclick = verifier3;
      inN.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifier3(); } });
    }

    /* ----- Étape 3, axe qui ne part pas de 0 : passer de l'écart mesuré à la valeur lue sur l'axe ----- */
    function etapeDepart() {
      const un = ax.unite, attendu = A.base + res.r2, div = document.createElement('div');
      div.className = 'lg-etape';
      div.innerHTML = `
        <h3 class="lg-etape-titre">Étape 3 · La valeur sur l'axe</h3>
        <p>Regarde où commence l'axe « ${ax.nom} », puis déduis ${sym} de l'écart calculé.</p>
        <div class="lg-formule"><span>${sym} =</span>
          <input type="text" id="${u}V" class="lg-input lg-cell" inputmode="decimal" autocomplete="off" placeholder="?" onfocus="numpadFocus(this.id)" ontouchstart="numpadFocus(this.id)" aria-label="Valeur cherchée, en ${un}">
          <span>${un}</span></div>
        ${window.numpadWidget ? numpadWidget() : ''}
        <div class="lg-actions">${btnSolution}<button type="button" class="btn-primary" data-a="verif4">Vérifier</button></div>
        <div data-a="msg4" aria-live="polite"></div>`;
      $('suite').appendChild(div);
      const inV = div.querySelector('#' + u + 'V'), msg = div.querySelector('[data-a="msg4"]'), b = div.querySelector('[data-a="verif4"]');
      // le résultat affiché est arrondi : on accepte un petit écart (moins de 1 % de la longueur de l'axe)
      const pres = (v, w) => Math.abs(v - w) <= 0.01 * (ax.max - ax.min);
      inV.addEventListener('input', () => inV.classList.remove('is-ok', 'is-ko'));
      function verifier() {
        if (b.disabled) return;
        const v = lireNombre(inV.value);
        if (isNaN(v)) { msg.innerHTML = '<div class="lg-msg lg-msg-ko">Écris un nombre (avec une virgule si besoin).</div>'; return; }
        const ok = pres(v, attendu);
        inV.classList.toggle('is-ok', ok); inV.classList.toggle('is-ko', !ok);
        if (!ok) {
          pts.calcul = 0;
          if (opts.onErreur) opts.onErreur();
          msg.innerHTML = `<div class="lg-msg lg-msg-ko">${pres(v, res.r2)
            ? `Pas encore : c'est l'écart depuis le début de l'axe. Or l'axe ne commence pas à 0 : ajoute la valeur de sa première graduation.`
            : pres(v, res.r2 - A.base) || pres(v, A.base - res.r2)
              ? "Pas encore : le point est plus loin que le début de l'axe, il faut ajouter la valeur de départ, pas la soustraire."
              : "Pas encore : valeur cherchée = valeur de la première graduation + écart calculé."}</div>`;
          return;
        }
        inV.readOnly = true; b.disabled = true;
        div.querySelectorAll('.np-section').forEach(x => x.remove());
        masquerSolution();
        msg.innerHTML = `<div class="lg-msg lg-msg-ok">✓ ${sym} = ${fmt(A.base, 4)} + ${fmtSig(res.r2, 3)} ≈ ${fmtSig(attendu, 3)} ${un}</div>`;
        finir(attendu);
      }
      b.onclick = verifier;
      inV.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifier(); } });
    }

    /* ----- Résultat final (direct : lecture directe, valeur exacte) ----- */
    function finir(val, direct) {
      regle.detruire();
      fini = true;
      if (choix) root.querySelectorAll('.lg-meth').forEach(b => { b.disabled = true; });
      const exact = A.exact;
      const ecart = Math.abs(val - exact) / exact * 100;
      // lecture directe : 3 points sans erreur, 2 après une erreur, 1 ensuite ; avec le choix, la méthode la moins réussie compte
      const ptsD = 3 - Math.min(2, errD), ptsR = pts.tableau + pts.calcul + pts.unite;
      const total = choix ? Math.min(ptsD, ptsR) : ptsR;
      const div = document.createElement('div');
      div.className = 'lg-resultat';
      div.innerHTML = `<div>Résultat : <span class="lg-resultat-valeur">${sym} ${direct ? '=' : '≈'} ${fmtSig(val, 3)} ${ax.unite}</span></div>
        ${direct ? '' : `<div style="margin-top:4px;color:var(--ink-2);font-size:.92rem">Valeur utilisée pour tracer le graphique : ${fmtSig(exact, 3)} ${ax.unite} (écart : ${fmt(ecart, 1)} %).</div>`}
        ${opts.sansPoints ? '' : `<div style="margin-top:4px;font-weight:700">Points : ${total} / 3</div>`}`;
      $('suite').appendChild(div);
      if (opts.frequence && def.type === 'periode') {
        $('suite').insertAdjacentHTML('beforeend', `<div class="lg-info"><span class="lg-info-icone">💡</span><div><b>Pour la fréquence :</b> f = 1 / ${sym}, avec ${sym} en secondes (s) et f en hertz (Hz).</div></div>`);
      }
      suivant($('suite'));
      if (opts.onFini) opts.onFini(total, 3, { valeur: val, methode: direct ? 'directe' : 'regle', n: direct ? res.nD : res.n });
    }

    /* ============================================================
       LECTURE DIRECTE (option choixMethode, question de période)
       ============================================================ */
    let ptr = null;
    function choisir(m) {
      if (fini || permises.indexOf(m) < 0) return;
      methode = m;
      root.querySelectorAll('.lg-meth').forEach(b => b.setAttribute('aria-checked', String(b.dataset.m === m)));
      $('blocRegle').hidden = m !== 'regle';
      $('blocDirecte').hidden = m !== 'directe';
      if (m === 'directe' && !ptr) construireDirecte();
    }
    function construireDirecte() {
      const zone = $('blocDirecte'), T = def.signal.periode, mm = R.mmX;
      const nom = g.nom || 'période', noms = g.noms || 'périodes', un = ax.unite;
      const plusieurs = def.nImpose !== 1;
      const champ = (id, ph, lab, unite, entier) => `<label class="lg-dl"><span class="lg-dl-l">${lab}</span><input type="text" id="${u}d${id}" class="lg-input lg-cell" inputmode="${entier ? 'numeric' : 'decimal'}" autocomplete="off" placeholder="${ph}" onfocus="numpadFocus(this.id)" ontouchstart="numpadFocus(this.id)"><span class="lg-dl-u">${unite}</span></label>`;
      zone.innerHTML = `
        <p class="lg-aide-regle">Touche sur la courbe le <b>début</b>, puis la <b>fin</b> de ta mesure (deux points qui se correspondent) : des pointillés descendent jusqu'à l'axe des temps. ◀ ▶ déplacent le dernier point touché.</p>
        <div class="lg-outils">
          <button type="button" class="btn-small lg-fin" data-a="dMoins" aria-label="Reculer le point">◀</button>
          <button type="button" class="btn-small lg-fin" data-a="dPlus" aria-label="Avancer le point">▶</button>
          <button type="button" class="btn-small" data-a="dEffacer">Effacer les points</button>
        </div>
        <div class="lg-graph-box">${svgGraphique(Object.assign({}, def, { type: '_' }), R, A)}</div>
        <div class="lg-etape">
          <h3 class="lg-etape-titre">Lecture directe sur l'axe</h3>
          <p>Lis sur l'axe, à l'aplomb des points touchés, les dates t<sub>1</sub> (début) et t<sub>2</sub> (fin), puis écris ${plusieurs ? 'la durée Δt = t<sub>2</sub> − t<sub>1</sub>' : `${sym} = t<sub>2</sub> − t<sub>1</sub>`}.</p>
          ${plusieurs
            ? `<div class="lg-dl-ligne">${champ('dt', 'Δt', 'Δt = t<sub>2</sub> − t<sub>1</sub> =', un)}${champ('n', 'n', 'n =', noms, true)}</div>
               <div class="lg-dl-ligne">${champ('T', g.symbole, `${sym} = Δt / n =`, un)}</div>`
            : `<div class="lg-dl-ligne">${champ('T', g.symbole, `${sym} = t<sub>2</sub> − t<sub>1</sub> =`, un)}</div>`}
          ${window.numpadWidget ? numpadWidget() : ''}
          <div class="lg-actions"><button type="button" class="btn-primary" data-a="dVerif">Vérifier</button></div>
          <div data-a="dMsg" aria-live="polite"></div>
        </div>`;
      ptr = pointeur(zone.querySelector('.lg-svg'), def, R, A, { onChange() { $('dMsg').innerHTML = ''; } });
      $('dMoins').onclick = () => ptr.deplacer(-1);
      $('dPlus').onclick = () => ptr.deplacer(1);
      $('dEffacer').onclick = () => { ptr.effacer(); $('dMsg').innerHTML = ''; };
      const ch = {};
      ['dt', 'n', 'T'].forEach(k => {
        const e = zone.querySelector('#' + u + 'd' + k);
        if (!e) return;
        ch[k] = e;
        e.addEventListener('input', () => e.classList.remove('is-ok', 'is-ko'));
        e.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); verifier(); } });
      });
      const info = t => `<div class="lg-info"><span class="lg-info-icone">💡</span><div>${t}</div></div>`;
      const ko = l => `<div class="lg-msg lg-msg-ko">Pas encore :<ul>${l.map(e => `<li>${e}</li>`).join('')}</ul></div>`;
      const grad = t => ax.min + Math.round((t - ax.min) / ax.pas) * ax.pas;
      const surGrad = t => Math.abs(t - grad(t)) * mm <= 0.6;
      const proche = (a, b, r) => Math.abs(a - b) <= (r || 1e-6) * Math.max(1, Math.abs(b));
      // une lecture directe nette existe-t-elle sur ce graphique ? (n périodes = un nombre entier de graduations)
      const faisable = A.liste.some(x => { const q = x.n * T / ax.pas; return Math.abs(q - Math.round(q)) * ax.pas * mm <= 0.3; });
      let finiD = false;
      function verifier() {
        if (finiD) return;
        const msg = $('dMsg');
        const p = ptr.points();
        if (p.length < 2) { msg.innerHTML = info("Touche d'abord sur la courbe le <b>début</b>, puis la <b>fin</b> de ta mesure."); return; }
        const tA = p[0], tB = p[1], d = tB - tA, k = Math.round(d / T), tolM = Math.max(0.02 * T, 2 / mm);
        // 1. les deux points se correspondent-ils ?
        if (k < 1 || Math.abs(d - k * T) > tolM) {
          errD++; if (opts.onErreur) opts.onErreur(); ptr.marquer(1, 'ko');
          const meme = Math.abs(A.f(tB) - A.f(tA)) <= 0.06 * etendue(def, A);
          msg.innerHTML = ko([meme
            ? "Le signal repasse par la même valeur au second point, mais il ne repart pas de la même façon : ce n'est pas un point qui correspond au début. Déplace la fin."
            : 'Les deux points ne se correspondent pas : la fin doit être au même endroit du motif que le début, une ou plusieurs ' + noms + ' plus loin.']);
          return;
        }
        if (def.nImpose === 1 && k > 1) {
          errD++; if (opts.onErreur) opts.onErreur(); ptr.marquer(1, 'ko');
          msg.innerHTML = ko([`Tu as pris ${k} motifs : ici, mesure une seule ${nom} (le plus petit morceau qui se répète).`]);
          return;
        }
        // 2. précision : les deux points tombent-ils sur des graduations écrites, à exactement n périodes ?
        const gA = grad(tA), gB = grad(tB);
        if (!surGrad(tA) || !surGrad(tB) || Math.abs((gB - gA) - k * T) * mm > 0.3) {
          msg.innerHTML = info((faisable
            ? 'En lecture directe, cette valeur n\'est pas assez précise : choisis deux points qui tombent sur des graduations écrites (en prenant plusieurs ' + noms + ' si besoin), ou utilise la règle et le tableau de proportionnalité.'
            : 'En lecture directe, cette valeur n\'est pas assez précise : utilise la règle et le tableau de proportionnalité.')
            + '<br><button type="button" class="btn-small lg-vers-regle">Utiliser la règle et le tableau</button>');
          const b = msg.querySelector('.lg-vers-regle');
          if (b) b.onclick = () => choisir('regle');
          return;
        }
        // 3. les valeurs écrites
        const v = {};
        Object.keys(ch).forEach(c => { v[c] = lireNombre(ch[c].value); });
        if (Object.keys(v).some(c => isNaN(v[c]))) { msg.innerHTML = info('Écris un nombre dans chaque case (avec une virgule si besoin).'); return; }
        const err = [], marque = (c, ok) => { ch[c].classList.toggle('is-ok', ok); ch[c].classList.toggle('is-ko', !ok); };
        // durée lue fausse : on donne les deux dates lues sur l'axe
        const dates = `Les pointillés tombent sur t<sub>1</sub> = ${fmt(gA, 4)} ${un} et t<sub>2</sub> = ${fmt(gB, 4)} ${un}`;
        let delta = gB - gA;
        if (plusieurs) {
          const okDt = proche(v.dt, delta);
          marque('dt', okDt);
          if (!okDt) err.push(`${dates} : Δt = t<sub>2</sub> − t<sub>1</sub>.`);
          const okN = v.n === k;
          marque('n', okN);
          if (!okN) err.push(v.n === k + 1 && ORDINAUX[k] ? `Entre le premier et le ${ORDINAUX[k]} sommet, il y a ${k} ${noms}, pas ${k + 1}.` : 'n : compte les motifs entiers entre les deux points touchés.');
          delta = v.dt;
        }
        const nn = plusieurs ? (v.n > 0 ? v.n : k) : 1;
        const okT = proche(v.T, delta / nn, 0.01);
        marque('T', okT);
        if (!okT) {
          if (plusieurs && nn > 1 && proche(v.T, delta, 0.01)) err.push(`${sym} : tu as donné la durée de ${nn} ${noms}. Divise Δt par n.`);
          else if (plusieurs && proche(v.T, delta * nn, 0.01)) err.push(`${sym} = Δt / n : il faut diviser par n, pas multiplier.`);
          else err.push(plusieurs ? `${sym} = Δt / n.` : `${dates} : ${sym} = t<sub>2</sub> − t<sub>1</sub>.`);
        }
        if (err.length) { errD++; if (opts.onErreur) opts.onErreur(); msg.innerHTML = ko(err); return; }
        // lecture réussie : motif surligné, double flèche « T » ou « 4T »
        finiD = true;
        Object.keys(ch).forEach(c => { ch[c].readOnly = true; });
        zone.querySelectorAll('.np-section').forEach(n => n.remove());
        $('dVerif').disabled = true;
        ptr.surligner(tA, tB, (k > 1 ? k : '') + symS(g.symbole));
        ptr.verrouiller();
        msg.innerHTML = '<div class="lg-msg lg-msg-ok">✓ Lecture correcte !</div>';
        res.nD = k;
        finir(v.T, true);
      }
      $('dVerif').onclick = verifier;
    }
    if (choix) {
      root.querySelectorAll('.lg-meth').forEach(b => { b.onclick = () => choisir(b.dataset.m); });
      choisir(methode);
    }

    return { detruire: () => regle.detruire(), methode: () => methode };
  }

  /* ============================================================
     ENTRAÎNEMENT : enchaînement des questions, score, écran de fin
     opts : { app, badge, titre, intro, bank, suite: { href, label } }
     bank : liste de questions, ou fonction qui en tire une nouvelle à chaque partie
     ============================================================ */
  function lancerQuiz(opts) {
    const app = opts.app, tirer = typeof opts.bank === 'function' ? opts.bank : () => opts.bank, MAXQ = 3;
    let bank = tirer();
    let idx = 0, score = 0, recap = [], question = null;
    function entete() {
      const pct = Math.round(idx / bank.length * 100);
      return `<div class="lg-card">
          <span class="lg-badge">${opts.badge}</span>
          <h2 class="lg-titre">${opts.titre}</h2>
          <p class="lg-meta">Question ${idx + 1}/${bank.length} · Score : <b>${score} pt${score > 1 ? 's' : ''}</b></p>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div style="margin-top:12px">${window.numpadToggleBar ? numpadToggleBar() : ''}</div>
        </div>`;
    }
    function intro() {
      app.innerHTML = `<div class="lg-card">
          <span class="lg-badge">${opts.badge}</span>
          <h2 class="lg-titre">${opts.titre}</h2>
          ${opts.intro}
          <p class="lg-contexte">Chaque question rapporte <b>3 points</b> (tableau, calcul, unité) si tout est juste du premier coup. « Afficher la solution » montre la règle bien placée et le calcul, mais la question rapporte 0 point.</p>
          <button type="button" class="btn-primary" data-a="go">Commencer →</button>
        </div>`;
      app.querySelector('[data-a="go"]').onclick = demarrer;
    }
    function demarrer() { bank = tirer(); idx = 0; score = 0; recap = []; afficher(); }
    function afficher() {
      if (question) { question.detruire(); question = null; }
      if (idx >= bank.length) return fin();
      app.innerHTML = entete() + `<div class="lg-card" data-a="q"></div>`;
      window.scrollTo(0, 0);
      question = poserQuestion(app.querySelector('[data-a="q"]'), bank[idx], {
        onFini: p => { score += p; recap.push({ n: idx + 1, p: p }); app.querySelector('.lg-meta b').textContent = score + ' pt' + (score > 1 ? 's' : ''); },
        onSuivant: () => { idx++; afficher(); },
        onSolution: () => { recap.push({ n: idx + 1, p: 0 }); },
      });
    }
    function fin() {
      const max = bank.length * MAXQ, pct = Math.round(score / max * 100);
      const note = Math.round(score / max * 20 * 2) / 2;
      if (window.SOM) window.SOM.marquer({ note });                 // meilleure note sur 20 (sommaire, accueil)
      if (score === max) confettis();
      app.innerHTML = `<div class="lg-card" style="text-align:center">
          <h2 class="lg-titre">Entraînement terminé !</h2>
          ${score === max ? '<p style="font-weight:800;color:var(--accent-ink)">🏆 Sans-faute !</p>' : ''}
          <p class="lg-titre" style="font-size:2.4rem;color:var(--accent)">${fmt(note)} / 20</p>
          <p class="lg-contexte">Score : ${score} / ${max} points (${pct} %)</p>
          <div class="lg-actions" style="justify-content:center">
            <button type="button" class="btn-secondary" data-a="re">↺ Recommencer</button>
            ${opts.suite ? `<a class="btn-primary" style="text-decoration:none;margin-left:0" href="${opts.suite.href}">${opts.suite.label}</a>` : ''}
          </div>
          <div class="lg-recap">${recap.map(r => `<div>Q${r.n}<b>${r.p}/${MAXQ}</b></div>`).join('')}</div>
        </div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    intro();
  }

  /* ---------- Tirages au hasard ---------- */
  // nombre au hasard entre a et b, multiple de « pas » à partir de a
  const entre = (a, b, pas) => Math.round((a + pas * Math.floor(Math.random() * (Math.round((b - a) / pas) + 1))) * 1e6) / 1e6;
  function melanger(t) {
    const m = t.slice();
    for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
    return m;
  }

  /* ---------- Confettis (sans-faute) ---------- */
  function confettis() {
    const col = ['#2952c8', '#16a34a', '#e8890c', '#d61f69', '#06b6d4'];
    for (let i = 0; i < 70; i++) {
      const el = document.createElement('div');
      el.className = 'lg-confetti';
      el.style.left = (Math.random() * 100) + 'vw';
      el.style.background = col[i % col.length];
      el.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      el.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4800);
    }
  }

  window.LG = {
    fmt: fmt, fmtSig: fmtSig, lireNombre: lireNombre, repere: repere, analyser: analyser,
    poserQuestion: poserQuestion, lancerQuiz: lancerQuiz, bacASable: bacASable, figure: figure, confettis: confettis,
    solution: solution, entre: entre, melanger: melanger,
    svgGraphique: svgGraphique, pointeur: pointeur, accrocher: accrocher, FORMES: FORMES,
  };
})();
