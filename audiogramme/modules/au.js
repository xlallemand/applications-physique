/* ============================================================
   Application « Passer un audiogramme » (simulateur d'un seul écran,
   physique : 1re spécialité, terminale spécialité et STI2D).
   1. Déroulé du test chez l'ORL (illustration : cabine insonorisée,
      casque, bouton, audiomètre).
   2. Réglage du son : un son pur de 1 000 Hz joué en continu ; l'élève
      règle le curseur pour qu'il soit faible mais bien audible. Ce
      réglage sert de référence : le test marche de la même façon quel
      que soit le volume de l'appareil.
   3. Le test : 8 sons purs (50 Hz → 8 000 Hz). Pour chaque son, le
      niveau AFFICHÉ part de −10 dB et monte de 7 dB par seconde ;
      « J'entends » (ou la barre d'espace) inscrit un point (f, L)
      sur l'audiogramme, puis le son suivant, plus aigu, commence.
      Le premier son est affiché à 50 Hz mais joué à 80 Hz : un son
      de 50 Hz passe mal sur la plupart des haut-parleurs et casques.
      À la fin, la courbe du seuil d'audibilité se trace en passant
      par les points, puis son nom apparaît.
   4. Lire la courbe (après le test) : le seuil habituel est tracé en
      gris, puis trois questions à choix, avec correction.
   Son ÉMIS (sans rapport avec le niveau affiché) : silence tant que
   le niveau affiché est à plus de 4 dB sous le seuil d'audibilité
   habituel S(f) (seuil) ; ensuite le son apparaît faiblement et
   augmente vite : gain (dB) = réglage + correction(f) + 2,2 × (L − S),
   soit le niveau du réglage quand L = S. La correction(f) = S(fs) − S(1 000 Hz),
   où fs est la fréquence du son joué (80 Hz pour 50 Hz affichés), compense la moindre sensibilité de l'oreille aux graves et aux
   aigus. Gain plafonné à 30 dB au-dessus de ce niveau et à une
   amplitude de 0,5. Appui pendant le silence : « trop tôt », pas de
   point. Pas de réponse 40 dB après l'apparition du son : pas de
   point, son suivant.
   Durée : environ 40 s (montées silencieuses ≈ 19 s, plus une
   seconde de réaction et 1,6 s de pauses par son).
   ============================================================ */
(function () {
'use strict';

/* ============================================================
   OUTILS (repris de ondes-sonores/modules/os.js)
   ============================================================ */
const MOINS = '−';
// nombre écrit à la française : 2,3 ; −0,30 ; 1 000
function fmt(v, dec) {
  if (dec == null) {
    const r = Math.round(v * 1e9) / 1e9;
    let s = String(+r.toPrecision(6));
    const neg = s[0] === '-';
    if (neg) s = s.slice(1);
    let [e, d] = s.split('.');
    // milliers séparés par une espace insécable : 1 000 ne se coupe pas en fin de ligne
    e = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return (neg ? MOINS : '') + (d ? e + ',' + d : e);
  }
  let s = (Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : v).toFixed(dec);
  return s.replace('-', MOINS).replace('.', ',');
}

/* ---------- graphique à axe des fréquences logarithmique ---------- */
const dans = (l, v) => l.some(x => Math.abs(x - v) < 1e-6 * Math.max(1, Math.abs(v)));
// traits verticaux : 1, 2, … 9 × 10ᵏ entre fmin et fmax
function lignesF(fmin, fmax) {
  const l = [];
  for (let k = 0; k <= 5; k++) for (let m = 1; m <= 9; m++) { const f = m * Math.pow(10, k); if (f >= fmin * .999 && f <= fmax * 1.001) l.push(f); }
  return l;
}
function geomLog(o) {
  const x0 = o.ml || 50, x1 = o.W - 18, y0 = 30, y1 = o.H - 46;
  const a = Math.log10(o.fmin), b = Math.log10(o.fmax), kY = (y1 - y0) / (o.ymax - o.ymin);
  return {
    W: o.W, H: o.H, x0, x1, y0, y1,
    X: f => x0 + (Math.log10(f) - a) / (b - a) * (x1 - x0),
    Fx: x => Math.pow(10, a + (x - x0) / (x1 - x0) * (b - a)),
    Y: v => (o.inverse ? y0 + (v - o.ymin) * kY : y1 - (v - o.ymin) * kY),
    Vy: y => (o.inverse ? o.ymin + (y - y0) / kY : o.ymin + (y1 - y) / kY),
    decade: (x1 - x0) / (b - a),
  };
}
// interpolation linéaire en log f dans une table [[f, y]…]
function interpLog(t, f) {
  if (f <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (f <= t[i][0]) {
      const u = (Math.log10(f) - Math.log10(t[i - 1][0])) / (Math.log10(t[i][0]) - Math.log10(t[i - 1][0]));
      return t[i - 1][1] + u * (t[i][1] - t[i - 1][1]);
    }
  }
  return t[t.length - 1][1];
}
// courbe lisse (Catmull-Rom) passant par des points de l'écran
function lisse(p) {
  const r = v => v.toFixed(1);
  let d = `M${r(p[0][0])},${r(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += `C${r(p1[0] + (p2[0] - p0[0]) / 6)},${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)},${r(p2[1] - (p3[1] - p1[1]) / 6)} ${r(p2[0])},${r(p2[1])}`;
  }
  return d;
}
let nClipLog = 0;
function svgLog(o) {
  o = Object.assign({ H: 280, ml: 50 }, o);
  const g = geomLog(o), s = [], id = 'au-clip-' + (++nClipLog);
  const fmtF = f => fmt(f);
  // traits verticaux (décades en trait plein) et fréquences écrites
  const etiqF = o.etiqF || (g.decade >= 150 ? lignesF(o.fmin, o.fmax).filter(f => [1, 2, 5].indexOf(Math.round(f / Math.pow(10, Math.floor(Math.log10(f) + 1e-9)))) !== -1)
    : lignesF(o.fmin, o.fmax).filter(f => Math.round(f / Math.pow(10, Math.floor(Math.log10(f) + 1e-9))) === 1));
  lignesF(o.fmin, o.fmax).forEach(f => {
    const x = g.X(f), dec = Math.abs(Math.log10(f) - Math.round(Math.log10(f))) < 1e-9;
    if (x > g.x0 + .5) s.push(`<line class="${dec ? 'au-grille-dec' : 'fo-grille'}" x1="${x}" y1="${g.y0}" x2="${x}" y2="${g.y1}"/>`);
    s.push(`<line class="fo-axe" x1="${x}" y1="${g.y1}" x2="${x}" y2="${g.y1 + 4}"/>`);
  });
  // sur un écran étroit (décades seules), la première fréquence est écrite aussi
  if (!o.etiqF && g.decade < 150 && lignesF(o.fmin, o.fmin).length && !dans(etiqF, o.fmin)) etiqF.unshift(o.fmin);
  etiqF.forEach(f => s.push(`<text class="fo-txt" x="${g.X(f)}" y="${g.y1 + 17}" text-anchor="middle">${fmtF(f)}</text>`));
  // traits horizontaux
  for (let v = o.ymin; v <= o.ymax + 1e-9; v += o.pasY) {
    const y = g.Y(v);
    if (Math.abs(v - (o.inverse ? o.ymax : o.ymin)) > 1e-9) s.push(`<line class="fo-grille" x1="${g.x0}" y1="${y}" x2="${g.x1}" y2="${y}"/>`);
    if (!o.etiqY || dans(o.etiqY, v)) s.push(`<text class="fo-txt" x="${g.x0 - 6}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`);
  }
  // axes et titres
  s.push(`<line class="fo-axe" x1="${g.x0}" y1="${g.y1}" x2="${g.x1 + 4}" y2="${g.y1}"/><path class="fo-pointe" d="M${g.x1 + 12},${g.y1}L${g.x1 + 3},${g.y1 - 4.5}L${g.x1 + 3},${g.y1 + 4.5}Z"/>`);
  s.push(o.inverse
    ? `<line class="fo-axe" x1="${g.x0}" y1="${g.y0 - 10}" x2="${g.x0}" y2="${g.y1 + 6}"/><path class="fo-pointe" d="M${g.x0},${g.y1 + 14}L${g.x0 - 4.5},${g.y1 + 5}L${g.x0 + 4.5},${g.y1 + 5}Z"/>`
    : `<line class="fo-axe" x1="${g.x0}" y1="${g.y1}" x2="${g.x0}" y2="${g.y0 - 14}"/><path class="fo-pointe" d="M${g.x0},${g.y0 - 22}L${g.x0 - 4.5},${g.y0 - 13}L${g.x0 + 4.5},${g.y0 - 13}Z"/>`);
  s.push(`<text class="fo-titre" x="${g.x0 + 9}" y="${g.y0 - 12}">${o.titreY || ''}</text>`);
  s.push(`<text class="fo-titre" x="${g.x1 + 4}" y="${g.y1 + 36}" text-anchor="end">${o.titreF || 'f (en Hz) · échelle logarithmique'}</text>`);
  // contenu limité à la zone du graphique
  s.push(`<clipPath id="${id}"><rect x="${g.x0}" y="${g.y0 - 2}" width="${g.x1 - g.x0}" height="${g.y1 - g.y0 + 4}"/></clipPath><g clip-path="url(#${id})">`);
  (o.ellipses || []).forEach(e => {
    const p = [];
    for (let k = 0; k < 64; k++) { const t = k / 64 * 2 * Math.PI; p.push([g.X(Math.pow(10, e.lf + e.rf * Math.cos(t))), g.Y(e.y + e.ry * Math.sin(t))]); }
    s.push(`<path class="${e.cls || 'au-zone'}" d="M${p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L')}Z"/>`);
  });
  (o.reperes || []).forEach(r => {
    if (r.f != null) s.push(`<line class="au-repere" x1="${g.X(r.f)}" y1="${g.y0}" x2="${g.X(r.f)}" y2="${g.y1}"/>`);
    if (r.y != null) s.push(`<line class="au-repere" x1="${g.x0}" y1="${g.Y(r.y)}" x2="${g.x1}" y2="${g.Y(r.y)}"/>`);
  });
  // courbe lisse, ou ligne brisée (c.droit) comme sur un audiogramme médical
  (o.courbes || []).forEach(c => {
    const p = c.pts.map(([f, v]) => [g.X(f), g.Y(v)]);
    s.push(`<path class="${c.cls || 'au-c-seuil'}" d="${c.droit ? 'M' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') : lisse(p)}"/>`);
  });
  s.push('</g>');
  // étiquettes des zones, des courbes, textes et points
  (o.ellipses || []).forEach(e => { if (e.label) s.push(`<text class="au-txt-zone" x="${g.X(Math.pow(10, e.lf + (e.dlf || 0)))}" y="${g.Y(e.y + (e.dy || 0)) + 4}" text-anchor="middle">${e.label}</text>`); });
  (o.courbes || []).forEach(c => {
    if (!c.label) return;
    const y = c.ly != null ? c.ly : interpLog(c.pts, c.lf);
    s.push(`<text class="au-txt-courbe${c.clsT ? ' ' + c.clsT : ''}" x="${g.X(c.lf)}" y="${g.Y(y) + (c.dy || -6)}" text-anchor="${c.ancre || 'middle'}">${c.label}</text>`);
  });
  (o.textes || []).forEach(t => s.push(`<text class="${t.cls || 'au-txt-zone'}" x="${g.X(t.f)}" y="${g.Y(t.y)}" text-anchor="${t.ancre || 'middle'}">${t.t}</text>`));
  (o.points || []).forEach(p => {
    const x = g.X(p.f), y = g.Y(p.y);
    s.push(`<circle class="${p.cls || 'au-pt'}" cx="${x}" cy="${y}" r="6"/>`);
    if (p.label) s.push(`<text class="au-txt-pt" x="${x + (p.dx != null ? p.dx : 10)}" y="${y + (p.dy != null ? p.dy : -8)}" text-anchor="${p.ancre || 'start'}">${p.label}</text>`);
  });
  if (o.extra) s.push(o.extra(g));
  return `<svg class="fo-svg au-log" viewBox="0 0 ${o.W} ${o.H}" width="${o.W}" height="${o.H}" role="img" aria-label="${o.aria || 'Graphique en fonction de la fréquence (échelle logarithmique)'}">${s.join('')}</svg>`;
}

/* ---------- seuil d'audibilité habituel (0 dB à 1 000 Hz) ---------- */
const SEUIL = [[20, 74], [30, 59], [50, 43], [70, 34], [100, 27], [150, 20], [200, 15], [300, 10], [500, 5], [700, 2], [1000, 0], [1500, -1],
  [2000, -2], [3000, -5], [4000, -5], [5000, -3], [6000, 0], [8000, 9], [10000, 13], [12000, 17], [15000, 28], [18000, 52], [20000, 72]];
const seuil = f => interpLog(SEUIL, f);


/* ---------- réglages du test ---------- */
const FREQS = [50, 125, 250, 500, 1000, 2000, 4000, 8000];   // fréquences affichées, du plus grave au plus aigu (Hz)
// fréquence du son réellement joué : 80 Hz pour 50 Hz affichés (50 Hz passe mal sur les haut-parleurs et casques)
const JOUEE = f => (f === 50 ? 80 : f);
const L_DEPART = -10;          // niveau affiché au début de chaque son (dB)
const VITESSE = 7;             // montée du niveau affiché (dB par seconde)
const ATTENTE = 600;           // durée (ms) au niveau de départ avant la montée
const PAUSE = 1000;            // pause (ms) entre un appui et le son suivant
const PAUSE_SANS = 2200;       // pause (ms) après un son resté sans réponse (le temps de lire le message)
const APPARITION = 4;          // le son apparaît 4 dB (affichés) sous le seuil habituel
const PENTE = 2.2;             // dB réels par dB affiché, une fois le son apparu
const MARGE = 30;              // gain maximal : 30 dB au-dessus du niveau du réglage (corrigé)
const AMP_MAX = .5;            // amplitude maximale du son (protection des oreilles)
const MONTEE_MAX = 40;         // dB affichés sans réponse après l'apparition du son : son suivant
// axes de l'audiogramme : fréquence de 20 Hz à 20 kHz (échelle logarithmique), niveau de −10 à 80 dB
const AXES = { fmin: 20, fmax: 20000, ymin: -10, ymax: 80, pasY: 10, ml: 50, titreY: 'L (en dB)', titreF: 'f (en Hz) · échelle logarithmique' };
// curseur de réglage (0 à 100) → niveau du son de référence, de −75 dB à −5 dB (pleine échelle)
const curseur = document.getElementById('reg-curseur');
const reglageDB = () => -75 + .7 * (+curseur.value);
const amp = dB => Math.min(AMP_MAX, Math.pow(10, dB / 20));
const bougerMoins = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   SON (Web Audio API) : sons purs, démarrés par un geste de l'élève
   (fonctionne en file://)
   ============================================================ */
const AUDIO = (function () {
  let ctx = null, indispo = !(window.AudioContext || window.webkitAudioContext);
  function contexte() {
    if (indispo) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return ctx;
    } catch (e) { indispo = true; return null; }
  }
  // son pur de fréquence f, muet au départ ; regler(a) change son amplitude en douceur
  function sonPur(f) {
    const c = contexte();
    if (!c) return null;
    try {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.value = 0;
      osc.connect(g);
      g.connect(c.destination);
      osc.start();
      let fini = false;
      return {
        regler(a) { if (!fini) g.gain.setTargetAtTime(Math.min(AMP_MAX, Math.max(0, a)), c.currentTime, .03); },
        arreter() {
          if (fini) return;
          fini = true;
          try { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .015); osc.stop(t + .15); } catch (e) { /* déjà arrêté */ }
        },
      };
    } catch (e) { return null; }
  }
  return { sonPur, disponible: () => !indispo };
})();

/* ============================================================
   ILLUSTRATION : cabine insonorisée, casque, bouton, audiomètre
   ============================================================ */
(function () {
  // mousse anti-bruit : dents le long des parois intérieures de la cabine
  const dents = (x0, y0, x1, y1, n, sens) => {
    let d = `M${x0},${y0}`;
    for (let i = 1; i <= n; i++) {
      const u = (i - .5) / n, v = i / n;
      const xm = x0 + (x1 - x0) * u + (sens === 'h' ? 0 : 7 * (sens === 'd' ? -1 : 1)), ym = y0 + (y1 - y0) * u + (sens === 'h' ? 7 : 0);
      d += `L${xm.toFixed(1)},${ym.toFixed(1)}L${(x0 + (x1 - x0) * v).toFixed(1)},${(y0 + (y1 - y0) * v).toFixed(1)}`;
    }
    return `<path class="au-mousse" d="${d}"/>`;
  };
  document.getElementById('illus').innerHTML = `<svg class="au-svg" viewBox="0 0 520 250" role="img" aria-label="Test chez l'ORL : la personne est assise dans une cabine insonorisée, un casque sur les oreilles et un bouton à la main ; l'ORL est derrière la vitre avec l'audiomètre">
    <!-- cabine : parois épaisses, mousse, vitre -->
    <rect class="au-paroi" x="16" y="30" width="300" height="200" rx="10"/>
    <rect class="au-interieur" x="30" y="44" width="272" height="186"/>
    <rect class="au-paroi-bord" x="16" y="30" width="300" height="200" rx="10"/>
    ${dents(30, 44, 302, 44, 17, 'h')}${dents(30, 44, 30, 230, 12, 'g')}${dents(302, 44, 302, 120, 5, 'd')}${dents(302, 176, 302, 230, 3, 'd')}
    <rect class="au-vitre" x="300" y="120" width="18" height="56"/>
    <line class="au-paroi-bord" x1="16" y1="230" x2="510" y2="230"/>
    <!-- tabouret -->
    <path class="au-pers" style="stroke-width:5" d="M120,182 L170,182 M132,182 L124,230 M158,182 L166,230"/>
    <!-- personne assise de profil, tournée vers la vitre -->
    <path class="au-pers" style="stroke-width:16" d="M142,122 L146,176 L196,178 L198,224"/>
    <path class="au-pers" style="stroke-width:10" d="M146,132 L176,152 L200,146"/>
    <circle class="au-tete" cx="146" cy="96" r="22"/>
    <!-- casque et son pur dans l'écouteur -->
    <path class="au-casque" d="M124,94 A23,26 0 0 1 168,92"/>
    <rect class="au-ecouteur" x="137" y="84" width="16" height="26" rx="7"/>
    <path class="au-ondule" style="stroke-width:2" d="M118,90 a8,8 0 0 0 0,14 M110,84 a14,14 0 0 0 0,26"/>
    <!-- bouton tenu en main -->
    <rect class="au-appareil" x="198" y="138" width="22" height="16" rx="4"/>
    <circle class="au-bouton" cx="209" cy="138" r="6"/>
    <!-- audiomètre de l'ORL, relié au casque et au bouton -->
    <path class="au-fil" d="M145,110 C150,130 136,200 100,226 L330,226 L420,206 M220,148 C250,170 300,200 330,226"/>
    <rect class="au-appareil" x="360" y="160" width="130" height="50" rx="8"/>
    <rect class="au-ecran" x="372" y="170" width="58" height="30" rx="4"/>
    <circle class="au-bouton" cx="448" cy="185" r="7"/><circle class="au-tete" cx="472" cy="185" r="7"/>
    <!-- légendes -->
    <text class="au-leg" x="166" y="20" text-anchor="middle">cabine insonorisée</text>
    <text class="au-leg" x="62" y="74" text-anchor="middle">casque</text><line class="au-trait" x1="80" y1="78" x2="130" y2="88"/>
    <text class="au-leg" x="250" y="112" text-anchor="middle">bouton</text><line class="au-trait" x1="246" y1="117" x2="214" y2="134"/>
    <text class="au-leg" x="425" y="148" text-anchor="middle">audiomètre (l'ORL)</text>
  </svg>`;
})();

/* ============================================================
   2. RÉGLAGE DU SON (son de référence à 1 000 Hz, en continu)
   ============================================================ */
const $ = id => document.getElementById(id);
const bJouer = $('reg-jouer'), bOk = $('reg-ok'), bMoins = $('reg-moins'), bPlus = $('reg-plus');
let sonReglage = null, regle = false;
function majReglage() {
  bJouer.textContent = sonReglage ? '■ Arrêter le son de réglage' : '▶ Lancer le son de réglage';
  bOk.hidden = regle && !sonReglage;
  $('reg-fait').hidden = !bOk.hidden;
}
function arreterReglage() {
  if (sonReglage) { sonReglage.arreter(); sonReglage = null; }
  majReglage();
}
bJouer.addEventListener('click', () => {
  if (sonReglage) { arreterReglage(); return; }
  sonReglage = AUDIO.sonPur(1000);
  if (!sonReglage) { sansSon(); return; }
  sonReglage.regler(amp(reglageDB()));
  bOk.disabled = false;                                   // on ne valide qu'après avoir écouté
  majReglage();
});
// curseur et boutons − / + : le son de réglage suit en direct
const appliquer = () => { if (sonReglage) sonReglage.regler(amp(reglageDB())); };
curseur.addEventListener('input', appliquer);
const pas = d => { curseur.value = Math.max(0, Math.min(100, +curseur.value + d)); appliquer(); };
bMoins.addEventListener('click', () => pas(-3));
bPlus.addEventListener('click', () => pas(3));
bOk.addEventListener('click', () => {
  regle = true;
  arreterReglage();
  bDemarrer.disabled = false;
  if (etat.phase === 'pret') message('');
});
// navigateur sans Web Audio : test impossible, on le dit
function sansSon() {
  $('reg-indispo').hidden = false;
  [bJouer, bOk, bMoins, bPlus, curseur].forEach(b => { b.disabled = true; });
  bDemarrer.disabled = true;
  message('Ton navigateur ne peut pas jouer de sons.');
}

/* ============================================================
   3. LE TEST
   ============================================================ */
const zoneG = $('au-graphe'), bDemarrer = $('au-demarrer'), bEntends = $('au-entends');
const etat = {
  phase: 'pret',          // 'pret' (avant le test), 'test', 'fin'
  k: 0,                   // rang du son en cours dans FREQS
  t0: 0,                  // début du son en cours (performance.now)
  L: L_DEPART,            // niveau affiché
  pause: false,           // entre deux sons : l'appui ne compte pas
  son: null,              // son pur en cours
  points: [],             // points inscrits : { f, L }
  minuteur: null,
  boucle: 0,              // image d'animation demandée
  trace: false,           // courbe finale déjà animée
};
let geo = null, rond = null, largeur = 0;
const message = h => { $('au-msg').innerHTML = h; };
const MSG_TEST = 'Appuie dès que tu entends le son.';

// audiogramme à la largeur disponible : points inscrits, trait de la fréquence en cours
// et cercle du niveau en cours (pendant le test), courbe du seuil (à la fin)
function tracer() {
  const W = Math.round(zoneG.clientWidth);
  if (!W) return;
  largeur = W;
  const o = Object.assign({ W: Math.min(W, 680), H: W < 480 ? 290 : 330 }, AXES);
  geo = geomLog(o);
  const enTest = etat.phase === 'test', f = FREQS[etat.k];
  let courbes = [];
  // après le test : seuil habituel en gris, nommé dans les graves sous la courbe
  if (etat.phase === 'fin') courbes.push({ pts: SEUIL.filter(p => p[0] <= 12000), cls: 'au-c-habituel', label: 'seuil habituel', lf: W < 480 ? 90 : 60, ly: 4, dy: 0, clsT: 'au-txt-gris' });
  if (etat.phase === 'fin' && etat.points.length >= 2) {
    const pts = etat.points.map(p => [p.f, p.L]);
    // nom écrit au-dessus de la courbe, autour de 1 400 Hz, sans toucher la courbe sur toute sa largeur
    const lf = 1400, demi = Math.pow(10, 70 / geo.decade);
    let haut = -Infinity;
    for (let i = 0; i <= 20; i++) haut = Math.max(haut, interpLog(pts, lf / demi * Math.pow(demi * demi, i / 20)));
    const parDB = (geo.y1 - geo.y0) / (AXES.ymax - AXES.ymin);
    courbes.push({ pts, cls: 'au-c-seuil au-trace', label: 'seuil d\'audibilité', lf, ly: Math.min(AXES.ymax - 4, haut + 9 / parDB), dy: 0, clsT: 'au-nom' + (etat.trace ? ' visible' : '') });
  }
  zoneG.innerHTML = svgLog(Object.assign(o, {
    points: etat.points.map(p => ({ f: p.f, y: p.L })),
    courbes,
    reperes: enTest ? [{ f }] : [],
    extra: g => enTest && !etat.pause ? `<circle class="au-curseur" cx="${g.X(f)}" cy="${g.Y(etat.L)}" r="8"/>` : '',
    aria: 'Audiogramme : niveau sonore L (en dB) en fonction de la fréquence f (en Hz, échelle logarithmique)' +
      (etat.points.length ? ' ; points inscrits : ' + etat.points.map(p => `${fmt(p.f)} Hz et ${fmt(p.L)} dB`).join(', ') : ''),
  }));
  rond = zoneG.querySelector('.au-curseur');
}
if (window.ResizeObserver) new ResizeObserver(() => { if (Math.round(zoneG.clientWidth) !== largeur) tracer(); }).observe(zoneG);
else addEventListener('resize', tracer);

// affichage de l'avancement, de la fréquence et du niveau
function afficherSon() {
  const f = FREQS[etat.k];
  $('au-avance').textContent = `Son ${etat.k + 1} / ${FREQS.length}`;
  $('au-barre').style.width = (100 * etat.k / FREQS.length) + '%';
  $('au-f').textContent = `${fmt(f)} Hz`;
}
function afficherNiveau(monte) {
  $('au-L').textContent = `${fmt(Math.round(etat.L))} dB${monte ? ' ↑' : ''}`;
}
// état de l'écran : 'pret', 'test' ou 'fin'
function ecran(phase) {
  etat.phase = phase;
  $('au-intro').hidden = phase !== 'pret';
  $('au-tete').hidden = phase === 'pret';
  $('au-mesures').hidden = phase !== 'test';
  bDemarrer.hidden = phase !== 'pret';
  bEntends.hidden = phase !== 'test';
  $('au-fin').hidden = phase !== 'fin';
  $('lire').hidden = phase !== 'fin';
  // pas de son de réglage pendant le test
  bJouer.disabled = phase === 'test' || !AUDIO.disponible();
}

// gain du son émis pour la fréquence f quand le niveau affiché vaut L (voir l'en-tête)
function amplitudeTest(f, L) {
  const S = seuil(f);
  if (L < S - APPARITION) return 0;                                 // silence : niveaux trop faibles
  const base = reglageDB() + (seuil(JOUEE(f)) - seuil(1000));       // niveau du réglage, corrigé selon la fréquence jouée
  return amp(Math.min(base + MARGE, base + PENTE * (L - S)));
}

// début du test (ou « Refaire le test »)
function demarrer() {
  if (!AUDIO.disponible()) { sansSon(); return; }
  arreterReglage();
  clearTimeout(etat.minuteur);
  etat.points = [];
  etat.trace = false;
  ecran('test');
  lancerSon(0);
  cancelAnimationFrame(etat.boucle);
  etat.boucle = requestAnimationFrame(boucle);
  if (matchMedia('(hover: hover)').matches) bEntends.focus({ preventScroll: true });
  $('test').scrollIntoView({ block: 'nearest', behavior: bougerMoins ? 'auto' : 'smooth' });
}
// son de rang k : niveau affiché à −10 dB, son muet, puis montée
function lancerSon(k) {
  etat.k = k;
  etat.t0 = performance.now();
  etat.L = L_DEPART;
  etat.pause = false;
  if (etat.son) etat.son.arreter();
  etat.son = AUDIO.sonPur(JOUEE(FREQS[k]));
  if (!etat.son) { sansSon(); interrompre(); return; }
  afficherSon();
  afficherNiveau(false);
  message(MSG_TEST);
  tracer();
}
// à chaque image : niveau affiché, son émis, cercle sur l'audiogramme
function boucle(t) {
  if (etat.phase !== 'test') return;
  if (!etat.pause) {
    const f = FREQS[etat.k], dt = Math.max(0, (t - etat.t0 - ATTENTE) / 1000);
    etat.L = L_DEPART + VITESSE * dt;
    if (etat.L >= seuil(f) - APPARITION + MONTEE_MAX) { sansReponse(); }
    else {
      etat.son.regler(amplitudeTest(f, etat.L));
      afficherNiveau(dt > 0);
      if (rond && geo) rond.setAttribute('cy', geo.Y(etat.L).toFixed(1));
    }
  }
  etat.boucle = requestAnimationFrame(boucle);
}
// « J'entends » : un point si le son est émis, sinon « trop tôt »
function entendre() {
  if (etat.phase !== 'test' || etat.pause) return;
  const f = FREQS[etat.k];
  if (etat.L < seuil(f) - APPARITION) { message('Tu as appuyé trop tôt : appuie seulement quand tu entends le son.'); return; }
  etat.son.arreter();
  etat.pause = true;
  etat.points.push({ f, L: Math.round(etat.L) });
  afficherNiveau(false);
  $('au-barre').style.width = (100 * (etat.k + 1) / FREQS.length) + '%';
  message(MSG_TEST);
  tracer();
  etat.minuteur = setTimeout(suivant, PAUSE);
}
// pas de réponse 40 dB après l'apparition du son : pas de point, son suivant
function sansReponse() {
  etat.son.arreter();
  etat.pause = true;
  afficherNiveau(false);
  $('au-barre').style.width = (100 * (etat.k + 1) / FREQS.length) + '%';
  message(`Pas de réponse à ${fmt(FREQS[etat.k])} Hz : vérifie le réglage du son.`);
  tracer();
  etat.minuteur = setTimeout(suivant, PAUSE_SANS);
}
function suivant() {
  if (etat.phase !== 'test') return;
  if (etat.k + 1 < FREQS.length) lancerSon(etat.k + 1);
  else terminer();
}
// fin : la courbe se trace de gauche à droite en passant par les points, puis son nom apparaît
function terminer() {
  if (etat.son) { etat.son.arreter(); etat.son = null; }
  ecran('fin');
  const n = etat.points.length;
  $('au-avance').textContent = `Test terminé : ${n} / ${FREQS.length}`;
  $('au-barre').style.width = '100%';
  message(n >= 2 ? `Ta courbe du seuil d'audibilité passe par tes ${n} points.`
    : 'Trop peu de réponses pour tracer la courbe : vérifie le réglage du son, puis refais le test.');
  tracer();
  poserQuestions();
  if (n < 2) return;
  const chemin = zoneG.querySelector('.au-trace');
  const montrerNom = () => { etat.trace = true; const x = zoneG.querySelector('.au-nom'); if (x) x.classList.add('visible'); };
  if (bougerMoins || !chemin || !chemin.getTotalLength) montrerNom();
  else {
    const lg = chemin.getTotalLength();
    chemin.style.strokeDasharray = lg;
    chemin.style.strokeDashoffset = lg;
    void chemin.getBoundingClientRect();
    chemin.style.transition = 'stroke-dashoffset 1.6s ease-in-out';
    chemin.style.strokeDashoffset = '0';
    setTimeout(montrerNom, 1600);
  }
}
/* ============================================================
   4. LIRE LA COURBE : trois questions à choix, avec correction
   ============================================================ */
const QUESTIONS = [
  { q: 'À quelle fréquence l\'oreille est-elle la plus sensible ?', ordre: true,          // fréquences laissées dans l'ordre
    choix: ['50 Hz', '500 Hz', 'environ 4 000 Hz', '8 000 Hz'], bonne: 2,
    indices: ['À 50 Hz, le seuil est très haut : il faut un niveau élevé pour entendre. Cherche le point le plus <b>bas</b> de la courbe grise.',
      'Le seuil est encore plus bas ailleurs : cherche le point le plus <b>bas</b> de la courbe grise.', '',
      'À 8 000 Hz, la courbe est déjà remontée : cherche son point le plus <b>bas</b>.'],
    sol: '<p>La courbe grise est la plus basse entre 3 000 et 4 000 Hz.</p><p>À ces fréquences, un niveau très faible suffit pour entendre : l\'oreille y est la plus sensible.</p>' },
  { q: 'Un son de 50 Hz a un niveau de 20 dB. Est-il entendu, d\'après la courbe grise ?',
    choix: ['Oui, car 20 dB est supérieur à 0 dB', 'Non, car il est sous la courbe', 'Oui, car il est au-dessus de la courbe'], bonne: 1,
    indices: ['0 dB est le seuil à 1 000 Hz seulement. Lis le seuil à <b>50 Hz</b> sur la courbe.', '',
      'Place le point (50 Hz ; 20 dB) et compare avec la courbe à 50 Hz.'],
    sol: '<p>À 50 Hz, le seuil habituel est d\'environ 43 dB.</p><p>20 dB < 43 dB : le point est sous la courbe.</p><p>Le son n\'est pas entendu.</p>' },
  { q: 'Sur l\'audiogramme d\'une personne, le seuil remonte nettement vers 4 000 Hz seulement. Que montre cette remontée ?',
    choix: ['Une oreille plus sensible à 4 000 Hz', 'Une perte d\'audition, souvent due au bruit', 'Une audition habituelle'], bonne: 1,
    indices: ['Seuil plus haut = il faut un niveau <b>plus élevé</b> pour entendre.', '', 'Compare avec la courbe grise : à 4 000 Hz, elle est au plus bas.'],
    sol: '<p>Le seuil est plus haut : il faut un niveau plus élevé pour entendre, c\'est une perte d\'audition.</p><p>Vers 4 000 Hz, elle est souvent due à une exposition au bruit (concerts, écouteurs trop forts, machines).</p><p>Avec l\'âge, c\'est tout le côté des aigus qui remonte.</p>' },
];
function poserQuestions() {
  const z = $('au-questions');
  z.innerHTML = '';
  QUESTIONS.forEach((q, n) => {
    const bloc = document.createElement('div');
    bloc.className = 'au-q';
    // ordre au hasard, sauf pour une liste ordonnée
    const rangs = q.choix.map((c, i) => i);
    if (!q.ordre) for (let i = rangs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rangs[i], rangs[j]] = [rangs[j], rangs[i]]; }
    bloc.innerHTML = `<p><b>Question ${n + 1}.</b> ${q.q}</p><div class="au-q-choix">${rangs.map(i => `<button type="button" data-i="${i}">${q.choix[i]}</button>`).join('')}</div><div class="au-q-retour" aria-live="polite"></div>`;
    const retour = bloc.querySelector('.au-q-retour'), bs = bloc.querySelectorAll('[data-i]');
    bs.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i, juste = i === q.bonne;
      b.classList.add(juste ? 'bon' : 'faux');
      retour.innerHTML = juste ? `<div class="callout-success"><p><b>C'est juste.</b></p>${q.sol}</div>` : `<div class="callout-danger"><p><b>Ce n'est pas ça.</b> ${q.indices[i]}</p></div>`;
      if (juste) bs.forEach(x => { x.disabled = true; });
      // la correction, et la question suivante si la réponse est juste, viennent à l'écran
      const cible = juste && bloc.nextElementSibling ? bloc.nextElementSibling : retour;
      cible.scrollIntoView({ block: 'nearest', behavior: bougerMoins ? 'auto' : 'smooth' });
    }));
    z.appendChild(bloc);
  });
}

// test interrompu (page cachée, son impossible) : retour à l'écran de départ
function interrompre() {
  clearTimeout(etat.minuteur);
  if (etat.son) { etat.son.arreter(); etat.son = null; }
  etat.points = [];
  ecran('pret');
  tracer();
}

bDemarrer.addEventListener('click', demarrer);
$('au-refaire').addEventListener('click', demarrer);
// « J'entends » dès l'appui (souris, doigt) ; le clic qui suit est ignoré, celui du clavier compte
let parPointeur = false;
bEntends.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  parPointeur = true;
  setTimeout(() => { parPointeur = false; }, 1000);
  entendre();
});
bEntends.addEventListener('click', () => { if (parPointeur) { parPointeur = false; return; } entendre(); });
// barre d'espace = « J'entends » pendant le test (sur le bouton lui-même, son clic suffit)
document.addEventListener('keydown', e => {
  if (etat.phase !== 'test' || e.key !== ' ' || e.target === bEntends) return;
  e.preventDefault();
  if (!e.repeat) entendre();
});
// page cachée (autre onglet, téléphone en veille) : plus aucun son
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  arreterReglage();
  if (etat.phase === 'test') { interrompre(); message('Test interrompu : recommence-le.'); if (regle) bDemarrer.disabled = false; }
});

ecran('pret');
tracer();
if (!AUDIO.disponible()) sansSon();
// bandeau vers le portail (application sans plan : marquée « faite » dès son ouverture)
SOM.init({ nom: 'Passer un audiogramme', id: 'audiogramme', plan: [] });
SOM.menu('accueil');
PLEIN.bouton();   // bouton plein écran commun (assets/plein-ecran.js), dans le bandeau du haut
})();
