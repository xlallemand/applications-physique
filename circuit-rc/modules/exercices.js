/* ============================================================
   Exercices du module 4 (application « Circuit RC ») : les exercices 1 à 17
   de la feuille, même ordre, même numérotation, puis le sujet de bac
   « L'airbag » (Amérique du Sud 2022, jour 2, exercice 1), lettre A, guidé
   partie par partie (sous) avec la correction officielle.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de CRC.PARTIES (modules/crc.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « établir », « montrer », « représenter » deviennent des choix entre plusieurs
   relations, expressions ou allures ; l'exercice 16 (énoncé compact) est une
   question complexe : un champ, et « Je ne sais pas par où commencer » qui
   donne le réflexe puis les étapes (l'énoncé détaillé).

   Figures redessinées à partir des données de la feuille et du sujet (photos
   du crash-test remplacées par un schéma portant les mesures de la correction).
   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 2 : les trois schémas sont redessinés (charges sur les faces en regard) ;
     ex. 10 Q4 : l'énoncé écrit « lorsque le condensateur est totalement déchargé » :
       c'est « totalement chargé » (u_C = E), comme à la question 2 b ;
     ex. 13 : la courbe du livre n'est pas une exponentielle (37 % lu à 2,1 ms,
       tangente à 1,7 ms) : elle est retracée avec τ = 2,0 ms, d'où C = 2,0 µF
       (la correction donnait 1,7 µF) ;
     ex. 17 : r = τ / C = 0,5 / 470 × 10⁻⁶ ≈ 1,1 kΩ (la correction écrit 1,0 kΩ) et
       i₀ = E / R = 1 400 / 50 = 28 A (la correction écrit 1 500 / 50 = 30 A).
   ============================================================ */
(function () {
  'use strict';
  const CRC = window.CRC;
  const { o, fmt, sci, fr, demo, CALC, uC, uR, TAU, dd, ex, COUL, ENCRE, ENCRE2, ENCRE3, POLICE, f1 } = CRC;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  // réponse affichée dans la case : la valeur écrite dans la correction (la dernière à moins de 5 % de la valeur exacte)
  const ecrite = (valeur, correction) => {
    const t = String(correction || '').replace(/<sup>/g, '^').replace(/<[^>]+>|\u202f/g, '').replace(/\u00a0/g, ' ').replace(/−/g, '-');
    const L = [...t.matchAll(/(\d{1,3}(?: \d{3})+|\d+)(,\d+)?(?: × 10\^(-?\d+))?/g)].map(m => ({ x: +(m[1].replace(/ /g, '') + (m[2] || '').replace(',', '.') + 'e' + (m[3] || 0)), t: m[3] ? null : (m[1] + (m[2] || '')) }));
    const v = L.filter(a => valeur > 0 && Math.abs(a.x / valeur - 1) <= .05).pop();
    return v ? { affiche: v.t || fmt(+v.x.toPrecision(3)) } : {};
  };
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, ecrite(valeur, correction), opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const grille = (q, lignes, options, correction, opts) => Object.assign({ type: 'grille', q, lignes, options: options.map(x => o(x[0], x[1])), correction }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  // écritures qui reviennent
  const EXP = ex('−t/(RC)'), EXPT = ex('−t/τ');
  const EQ_C = `${dd(uC)} + ${fr(uC, 'RC')} = ${fr('E', 'RC')}`;
  const EQ_D = `${dd(uC)} + ${fr(uC, 'RC')} = 0`;
  // établir l'équation différentielle : 1. loi des mailles (maille orientée dans le sens de i) ;
  // 2. loi d'Ohm et relation du condensateur ; 3. mise en forme
  const ETAPES_C = ['> 1. Loi des mailles (maille orientée dans le sens de i) : E est dans le sens de la boucle (+), ' + uR + ' et ' + uC + ' sont dans le sens inverse (−).',
    `E − ${uR} − ${uC} = 0`, '> 2. Loi d\'Ohm et relation du condensateur :', `${uR} = R i`, `i = C ${dd(uC)}`, '> donc :', `E − RC ${dd(uC)} − ${uC} = 0`,
    '> 3. On divise par RC et on regroupe les termes en ' + uC + ' à gauche :', EQ_C];
  const ETAPES_D = ['> 1. Loi des mailles (maille orientée dans le sens de i) : ' + uR + ' et ' + uC + ' sont dans le sens inverse de la boucle (−).',
    `−${uR} − ${uC} = 0`, `⟺ ${uC} + ${uR} = 0`, '> 2. Loi d\'Ohm et relation du condensateur :', `${uR} = R i`, `i = C ${dd(uC)}`, '> donc :', `${uC} + RC ${dd(uC)} = 0`,
    '> 3. On divise par RC :', EQ_D];
  const P = (v, u) => `${v} ${u}`;

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de satellites-planetes/modules/exercices.js) */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'crc-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="crc-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const c = CRC.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(c.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.crc-complexe-etapes');
      const finir = () => { c.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = CRC.lire(c.input.value);
        if (isNaN(v)) { api.message('Écris un nombre (avec une virgule si besoin).'); return; }
        if (proche(v, p.valeur, p.rel)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bV.onclick = valider;
      c.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      c.input.addEventListener('input', () => api.effacer());
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe :</b> ${p.reflexe}</p><div></div>`;
        CRC.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { c.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  const GROUPES_EX = [
    { id: 'feuille', titre: 'Exercices de la feuille' },
    { id: 'bac', titre: 'Sujet de bac' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const E4 = { U: 42, C: 330e-6, I: 2.0e-3 }; E4.Q = E4.C * E4.U; E4.dt = E4.Q / E4.I;
  const E5 = { C: 150e-6, U: 200 }; E5.Q = E5.C * E5.U;
  const E6 = { D: .10, e: 1e-3, k: 8.85e-12 }; E6.S = Math.PI * E6.D * E6.D / 4; E6.C = E6.k * E6.S / E6.e;
  const E12 = { K: 8, tau: 2.9 };                                   // ms
  const E13 = { U0: 4.0, tau: 2.0e-3, R: 1.0e3 }; E13.u37 = Math.exp(-1) * E13.U0; E13.C = E13.tau / E13.R;
  const E14 = { E: 9.0, R: 2.2e3, C: 470e-6 }; E14.tau = E14.R * E14.C; E14.t5 = 5 * E14.tau;
  const E15 = { R: 2.2e3, E: 3.8, C: 2.2e-3, dt: .1 }; E15.RL = E15.dt / (5 * E15.C);
  const E16 = { R: 1.0e6, C: 22e-6, E: 6.0, u: 5.0 }; E16.tau = E16.R * E16.C; E16.dt = -E16.tau * Math.log(1 - E16.u / E16.E);
  const E17 = { C: 470e-6, E: 1400, tau: .5, R: 50 }; E17.r = E17.tau / E17.C; E17.i0 = E17.E / E17.R;
  const EA = { E: 5.0, T: 1.0, C: 1e-6, tau: .1, S: 27e-3, a: 40, photo: 9.7, reel: 2.50, avance: 1.6, dt: 24e-3,
    vA: 18, tA: 80e-3, tB: 115e-3, g: 9.81, P0: 101e3, V: 60e-3, theta: 20, Rgp: 8.31, MNaN3: 65.0, MKNO3: 101.1 };
  EA.f = 1 / EA.T; EA.u63 = (1 - Math.exp(-1)) * EA.E; EA.R = EA.tau / EA.C; EA.dV = EA.S * EA.a;
  EA.d = EA.avance * EA.reel / EA.photo; EA.v = EA.d / EA.dt; EA.kmh = EA.v * 3.6;
  EA.amax = EA.vA / (EA.tB - EA.tA); EA.ag = EA.amax / EA.g;
  EA.n = EA.P0 * EA.V / (EA.Rgp * (EA.theta + 273)); EA.mNaN3 = EA.n * 10 / 16 * EA.MNaN3; EA.mKNO3 = 101 / EA.MNaN3 / 5 * EA.MKNO3;
  EA.V100 = EA.n * EA.Rgp * (EA.theta + 273) / (100 * EA.P0);

  /* ============================================================
     FIGURES
     ============================================================ */
  const T = (x, y, s, o2) => { o2 = o2 || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o2.t || 12}" font-weight="${o2.g || 700}" fill="${o2.c || ENCRE}" text-anchor="${o2.a || 'middle'}" font-family="${POLICE}">${s}</text>`; };
  const svgFig = (w, h, s, aria, max) => `<div class="crc-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="crc-figure" style="max-width:${max || Math.round(w * 1.25)}px" role="img" aria-label="${aria}">${s}</svg></div>`;
  const signes = (x, y, n, pas, s, c, vertical) => { let r = ''; for (let k = 0; k < n; k++) r += T(vertical ? x : x + k * pas, vertical ? y + k * pas : y, s, { c, t: 13, g: 800 }); return r; };

  // ex. 1 : nuage d'orage et sol
  function figEclair() {
    const nuage = (x, y, s) => `<g fill="#e7e6ec" stroke="${ENCRE3}" stroke-width="1"><ellipse cx="${x}" cy="${y}" rx="${70 * s}" ry="${26 * s}"/><ellipse cx="${x - 30 * s}" cy="${y - 16 * s}" rx="${34 * s}" ry="${22 * s}"/><ellipse cx="${x + 26 * s}" cy="${y - 20 * s}" rx="${38 * s}" ry="${24 * s}"/></g>`;
    let s = nuage(110, 62, 1) + nuage(240, 70, .7);
    s += signes(70, 40, 7, 13, '+', COUL.plus) + signes(68, 82, 7, 13, '−', COUL.moins);
    s += signes(225, 54, 3, 12, '+', COUL.plus) + signes(222, 84, 3, 12, '−', COUL.moins);
    s += `<line x1="10" y1="160" x2="310" y2="160" stroke="${ENCRE}" stroke-width="2"/>` + signes(30, 175, 12, 24, '+', COUL.plus);
    s += `<path d="M118 90 L104 118 L116 118 L100 152" fill="none" stroke="#e0b100" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path d="M162 48 L196 64 L188 70 L222 80" fill="none" stroke="#e0b100" stroke-width="3" stroke-linejoin="round"/>`;
    s += T(300, 152, 'sol', { a: 'end', t: 11, c: ENCRE2 });
    return svgFig(320, 185, s, 'Nuage d\'orage : haut du nuage chargé +, bas du nuage chargé −, sol chargé +, éclairs entre les charges', 420);
  }
  // ex. 2 : armatures A et B et leurs charges
  function figArmatures(sa, sb, nom) {
    const ca = sa === '+' ? COUL.plus : COUL.moins, cb = sb === '+' ? COUL.plus : COUL.moins;
    let s = `<line x1="4" y1="50" x2="36" y2="50" stroke="${ENCRE}" stroke-width="2"/><line x1="84" y1="50" x2="116" y2="50" stroke="${ENCRE}" stroke-width="2"/>`;
    s += `<rect x="36" y="10" width="6" height="80" fill="${ENCRE2}"/><rect x="78" y="10" width="6" height="80" fill="${ENCRE2}"/>`;
    // charges de A le long de sa face droite, de B le long de sa face gauche (faces en regard)
    s += signes(50, 24, 5, 15, sa, ca, true) + signes(70, 24, 5, 15, sb, cb, true);
    s += T(22, 40, 'A', { t: 13 }) + T(98, 40, 'B', { t: 13 }) + (nom ? T(60, 108, nom, { t: 13, c: ENCRE2 }) : '');
    return `<svg viewBox="0 0 120 ${nom ? 114 : 98}" width="110" class="crc-figure" role="img" aria-label="Armature A chargée ${sa === '+' ? 'positivement' : 'négativement'}, armature B chargée ${sb === '+' ? 'positivement' : 'négativement'}">${s}</svg>`;
  }
  // ex. 3 : trois objets
  function figObjets() {
    const C = '#9aa0a8', I = '#f2b27f';
    let s = `<rect x="20" y="30" width="16" height="40" fill="${C}"/><rect x="36" y="30" width="12" height="40" fill="${I}"/><rect x="48" y="30" width="16" height="40" fill="${C}"/>` + T(42, 20, 'a', { t: 14 });
    s += `<rect x="130" y="30" width="16" height="40" fill="${C}"/><rect x="146" y="30" width="12" height="40" fill="${I}"/>` + T(144, 20, 'b', { t: 14 });
    s += `<circle cx="250" cy="50" r="34" fill="${C}"/><circle cx="250" cy="50" r="24" fill="${I}"/><circle cx="250" cy="50" r="12" fill="${C}"/>` + T(250, 102, 'c (vu en coupe)', { t: 12 });
    s += `<rect x="20" y="104" width="14" height="10" fill="${C}"/>` + T(40, 113, 'conducteur', { a: 'start', t: 11, g: 600, c: ENCRE2 });
    s += `<rect x="120" y="104" width="14" height="10" fill="${I}"/>` + T(140, 113, 'isolant', { a: 'start', t: 11, g: 600, c: ENCRE2 });
    return svgFig(300, 122, s, 'a : conducteur, isolant, conducteur ; b : conducteur, isolant ; c : câble vu en coupe, conducteur central, isolant, conducteur extérieur', 420);
  }
  // ex. 5 : condensateur électrolytique
  function figElectro() {
    let s = `<rect x="40" y="10" width="70" height="120" rx="10" fill="#2b2f36"/><rect x="40" y="10" width="16" height="120" rx="6" fill="#6b7078"/>`;
    s += `<line x1="62" y1="130" x2="62" y2="160" stroke="#9aa0a8" stroke-width="3"/><line x1="88" y1="130" x2="88" y2="160" stroke="#9aa0a8" stroke-width="3"/>`;
    s += `<text x="0" y="0" transform="translate(92 70) rotate(-90)" font-size="15" font-weight="800" fill="#fff" text-anchor="middle" font-family="${POLICE}">150 µF 200 V</text>`;
    return svgFig(150, 165, s, 'Condensateur portant les indications 150 µF et 200 V', 150);
  }
  // ex. 6 : capteur capacitif de pression relative
  function figPression() {
    let s = '';
    const bloc = (x0, enfonce, titre) => {
      let r = `<rect x="${x0}" y="40" width="150" height="70" fill="none" stroke="${ENCRE2}" stroke-width="1.5"/>`;
      r += `<rect x="${x0 + 20}" y="44" width="110" height="7" fill="#9aa0a8"/>` + T(x0 + 75, 66, 'armature rigide', { t: 10, g: 600, c: ENCRE2 });
      const y = 84, f = enfonce ? -12 : 0;
      r += `<path d="M${x0} ${y} Q${x0 + 75} ${y + 2 * f} ${x0 + 150} ${y}" fill="none" stroke="#4b6cb7" stroke-width="3"/>` + T(x0 + 75, 102, 'armature souple', { t: 10, g: 600, c: ENCRE2 });
      r += CRC.fl(x0 + 30, 10, x0 + 30, 36, COUL.E, { ep: 2.4, lt: 8 }) + T(x0 + 34, 22, 'P<tspan font-size="8" dy="3">atm</tspan>', { a: 'start', t: 11, c: COUL.E });
      r += CRC.fl(x0 + 75, 140, x0 + 75, enfonce ? 108 : 120, COUL.E, { ep: enfonce ? 4 : 2.4, lt: enfonce ? 11 : 8 });
      r += T(x0 + 75, 158, titre, { t: 11, c: COUL.E });
      return r;
    };
    s += bloc(10, false, 'P = P<tspan font-size="8" dy="3">atm</tspan>') + bloc(200, true, 'P > P<tspan font-size="8" dy="3">atm</tspan>');
    return svgFig(360, 166, s, 'Capteur de pression : armature rigide en haut, armature souple en bas ; si P > Patm, l\'armature souple se rapproche de l\'armature rigide', 480);
  }

  // schémas dessinés par MONTAGE
  const schema = (c, aria, etats) => CRC.schema(c, { aria, etats });
  const charge = o2 => CRC.circuit('charge', o2);
  const decharge = o2 => CRC.circuit('decharge', o2);
  // ex. 8 : même schéma, flèche de u_R dans le sens de i (faux)
  function dechargeFaux() { const c = decharge({ i: true, uR: true, uC: true }); const t = c.tensions.find(x => x.nom === 'u_R'); [t.x1, t.x2] = [t.x2, t.x1]; return c; }
  // ex. 15 : flash (inverseur : 1 vers la batterie et R, 2 vers la lampe)
  function circuitFlash() {
    const c = { vb: [325, 190], dipoles: [], fils: [], noeuds: [], intensites: [], tensions: [], textes: [] };
    c.dipoles.push({ id: 'K', type: 'inverseur', x: 150, y: 40, rot: 90 });
    c.dipoles.push({ id: 'R', type: 'resistance', x: 240, y: 71, rot: 90, valeur: 'R' });
    c.dipoles.push({ id: 'G', type: 'source', x: 240, y: 135, rot: 90 });
    c.dipoles.push({ id: 'C', type: 'condensateur', x: 150, y: 110, rot: 90 });
    c.dipoles.push({ id: 'L', type: 'lampe', x: 60, y: 92, rot: 90 });
    c.etats = { K: { position: 1 } };
    c.fils.push({ id: 'f1', pts: [[160, 28], [160, 14], [240, 14], [240, 50]] });
    c.fils.push({ id: 'f2', pts: [[240, 92], [240, 123]] });
    c.fils.push({ id: 'f3', pts: [[240, 147], [240, 172], [60, 172], [60, 102]] });
    c.fils.push({ id: 'f4', pts: [[150, 56], [150, 96]] });
    c.fils.push({ id: 'f5', pts: [[150, 124], [150, 172]] });
    c.fils.push({ id: 'f6', pts: [[140, 28], [140, 14], [60, 14], [60, 82]] });
    c.noeuds.push({ id: 'n1', x: 150, y: 172 });
    c.textes.push({ x: 222, y: 71, t: 'R = 2,2 kΩ', a: 'end' }, { x: 170, y: 110, t: 'C = 2,2 mF', a: 'start' }, { x: 44, y: 92, t: 'L', a: 'end' });
    c.intensites.push({ nom: 'i', x: 150, y: 76, dir: 'bas', cote: 'droite', coul: COUL.i });
    c.tensions.push({ nom: 'u_C', x1: 128, y1: 126, x2: 128, y2: 94, cote: 'gauche', coul: COUL.uC });
    c.tensions.push({ nom: 'E = 3,8 V', x1: 266, y1: 153, x2: 266, y2: 117, cote: 'droite', coul: COUL.E });
    return c;
  }
  // ex. 16 : alarme (K en parallèle sur C, montage comparateur à droite)
  function circuitAlarme() {
    const c = { vb: [390, 200], dipoles: [], fils: [], noeuds: [], intensites: [], tensions: [], textes: [] };
    c.dipoles.push({ id: 'R', type: 'resistance', x: 70, y: 66, rot: 90, valeur: 'R' });
    c.dipoles.push({ id: 'G', type: 'source', x: 70, y: 140, rot: 90 });
    c.dipoles.push({ id: 'K', type: 'interrupteur', x: 140, y: 100, rot: 90 });
    c.dipoles.push({ id: 'C', type: 'condensateur', x: 190, y: 100, rot: 90 });
    c.etats = { K: { ouvert: true } };
    c.fils.push({ id: 'f1', pts: [[70, 45], [70, 25], [270, 25]] });
    c.fils.push({ id: 'f2', pts: [[70, 87], [70, 128]] });
    c.fils.push({ id: 'f3', pts: [[70, 152], [70, 175], [270, 175]] });
    c.fils.push({ id: 'f4', pts: [[140, 25], [140, 86]] }, { id: 'f5', pts: [[140, 114], [140, 175]] });
    c.fils.push({ id: 'f6', pts: [[190, 25], [190, 86]] }, { id: 'f7', pts: [[190, 114], [190, 175]] });
    c.noeuds.push({ id: 'n1', x: 140, y: 25 }, { id: 'n2', x: 140, y: 175 }, { id: 'n3', x: 190, y: 25 }, { id: 'n4', x: 190, y: 175 });
    c.textes.push({ x: 52, y: 66, t: 'R = 1,0 MΩ', a: 'end' }, { x: 126, y: 100, t: 'K', a: 'end' }, { x: 206, y: 112, t: 'C = 22 µF', a: 'start' });
    c.intensites.push({ nom: 'i', x: 100, y: 25, dir: 'droite', cote: 'haut', coul: COUL.i });
    c.tensions.push({ nom: 'u_C', x1: 212, y1: 92, x2: 212, y2: 62, cote: 'droite', coul: COUL.uC });
    c.tensions.push({ nom: 'E = 6,0 V', x1: 46, y1: 158, x2: 46, y2: 122, cote: 'gauche', coul: COUL.E });
    return c;
  }
  // ex. 17 : défibrillateur (source de tension E et r dans le cadre pointillé)
  function circuitDefib() {
    const c = { vb: [365, 195], dipoles: [], fils: [], noeuds: [], intensites: [], tensions: [], textes: [] };
    c.dipoles.push({ id: 'r', type: 'resistance', x: 60, y: 75, rot: 90, valeur: 'r' });
    c.dipoles.push({ id: 'G', type: 'source', x: 60, y: 140, rot: 90 });
    c.dipoles.push({ id: 'K1', type: 'interrupteur', x: 125, y: 25 });
    c.dipoles.push({ id: 'C', type: 'condensateur', x: 180, y: 100, rot: 90 });
    c.dipoles.push({ id: 'K2', type: 'interrupteur', x: 245, y: 25 });
    c.dipoles.push({ id: 'Rt', type: 'resistance', x: 305, y: 100, rot: 90, valeur: 'R' });
    c.etats = { K1: { ouvert: false }, K2: { ouvert: true } };
    c.fils.push({ id: 'f1', pts: [[60, 54], [60, 25], [111, 25]] }, { id: 'f2', pts: [[60, 96], [60, 128]] });
    c.fils.push({ id: 'f3', pts: [[139, 25], [231, 25]] }, { id: 'f4', pts: [[259, 25], [305, 25], [305, 79]] });
    c.fils.push({ id: 'f5', pts: [[305, 121], [305, 178], [60, 178], [60, 152]] });
    c.fils.push({ id: 'f6', pts: [[180, 25], [180, 86]] }, { id: 'f7', pts: [[180, 114], [180, 178]] });
    c.noeuds.push({ id: 'n1', x: 180, y: 25 }, { id: 'n2', x: 180, y: 178 });
    c.textes.push({ x: 125, y: 8, t: 'K_1' }, { x: 245, y: 8, t: 'K_2' }, { x: 196, y: 112, t: 'C = 470 µF', a: 'start' }, { x: 318, y: 100, t: 'thorax', a: 'start' });
    c.intensites.push({ nom: 'i', x: 180, y: 52, dir: 'bas', cote: 'droite', coul: COUL.i });
    c.tensions.push({ nom: 'u_C', x1: 158, y1: 116, x2: 158, y2: 84, cote: 'gauche', coul: COUL.uC });
    c.tensions.push({ nom: 'E', x1: 38, y1: 158, x2: 38, y2: 122, cote: 'gauche', coul: COUL.E });
    return c;
  }
  // schéma MONTAGE complété d'éléments SVG (cadre pointillé, boîte du comparateur)
  function schemaPlus(c, aria, ajout) {
    return CRC.outil(div => {
      div.classList.add('crc-schema');
      MONTAGE.schema(div, c, { etats: c.etats || {} });
      const svg = div.querySelector('svg');
      if (!svg) return;
      svg.setAttribute('aria-label', aria);
      svg.insertAdjacentHTML('beforeend', ajout);
    });
  }
  const FIG15 = () => schema(circuitFlash(), 'Flash : batterie E et résistance R reliées au plot 1 de l\'interrupteur, condensateur C sur la borne commune, lampe L sur le plot 2');
  const FIG16 = () => schemaPlus(circuitAlarme(), 'Alarme : générateur E, résistance R, interrupteur K en parallèle sur le condensateur C, montage comparateur et alarme',
    `<rect x="270" y="12" width="112" height="176" rx="6" fill="${COUL.fond}" stroke="${ENCRE2}" stroke-width="1.4"/>
     <text x="326" y="92" font-size="12" font-weight="700" fill="${ENCRE}" text-anchor="middle" font-family="${POLICE}">Montage</text>
     <text x="326" y="107" font-size="12" font-weight="700" fill="${ENCRE}" text-anchor="middle" font-family="${POLICE}">comparateur</text>
     <text x="326" y="122" font-size="12" font-weight="700" fill="${ENCRE}" text-anchor="middle" font-family="${POLICE}">et alarme</text>`);
  const FIG17 = () => schemaPlus(circuitDefib(), 'Défibrillateur : source de tension (E et r), interrupteur K1, condensateur C, interrupteur K2, thorax du patient de résistance R',
    `<rect x="22" y="44" width="78" height="122" rx="4" fill="none" stroke="${COUL.E}" stroke-width="1.3" stroke-dasharray="5 4"/>
     <text x="61" y="190" font-size="11" font-weight="700" fill="${COUL.E}" text-anchor="middle" font-family="${POLICE}">source de tension</text>`);

  // graphiques
  const gr = (def, max) => CRC.fig(W => CRC.graphe(W, Object.assign({ largeur: max || 480 }, def)));
  const FIG12 = () => gr({ x: [0, 7, 1, 't (ms)'], y: [0, 9, 1, 'u_C (V)'], sous: [2, 1], ratio: .6, courbes: [{ f: t => E12.K * Math.exp(-t / E12.tau), coul: COUL.uC, de: 0, a: 6.2 }], aria: 'Décharge : u_C part de 8 V à t = 0 et décroît' });
  const FIG13 = () => gr({ x: [0, 12, 1, 't (ms)'], y: [0, 4.5, .5, 'u_C (V)'], sous: [2, 1], ratio: .6, courbes: [{ f: t => E13.U0 * Math.exp(-t / 2), coul: COUL.uC }], aria: 'Décharge : u_C part de 4,0 V à t = 0 et décroît vers 0', fmtY: v => fmt(v, 1) });
  const FIG17G = () => gr({ x: [0, 3, .5, 't (s)'], y: [0, 1600, 200, 'u_C (V)'], sous: [2, 2], ratio: .6, courbes: [{ f: t => E17.E * (1 - Math.exp(-t / E17.tau)), coul: COUL.uC }], aria: 'Charge : u_C croît de 0 vers 1 400 V' });
  const FIG11 = () => `<div class="crc-schemas"><div><p class="crc-legende">Graphique a</p>${gr({ x: [0, 10, 2, 't (ms)'], y: [0, 6, 1, 'u_C (V)'], ratio: .7, fmtX: () => '', fmtY: () => '', courbes: [{ f: t => 5 * Math.exp(-t / 1.2), coul: COUL.uC }], aria: 'Graphique a : u_C décroît' }, 300)}</div>
    <div><p class="crc-legende">Graphique b</p>${gr({ x: [0, 10, 2, 't (ms)'], y: [0, 6, 1, 'u_C (V)'], ratio: .7, fmtX: () => '', fmtY: () => '', courbes: [{ f: t => 5 * (1 - Math.exp(-t / 1.2)), coul: COUL.uC }], aria: 'Graphique b : u_C croît' }, 300)}</div></div>`;

  /* ---------- sujet de bac « L'airbag » ---------- */
  // figure 1 : tension en créneaux et circuit
  function figCreneau() {
    const X = t => 30 + t * 110, Y = u => 90 - u * 12;
    let s = CRC.fl(X(0), Y(0), X(1.35), Y(0), ENCRE, { ep: 1.3, lt: 7 }) + CRC.fl(X(0), Y(0) + 8, X(0), Y(6.2), ENCRE, { ep: 1.3, lt: 7 });
    s += `<path d="M${X(0)} ${Y(5)} H${X(.5)} V${Y(0)} H${X(1)} V${Y(5)} H${X(1.25)}" fill="none" stroke="${COUL.E}" stroke-width="2.2"/>`;
    s += T(X(0) - 6, Y(5) + 4, 'E', { a: 'end' }) + T(X(0) - 6, Y(0) + 4, '0', { a: 'end' }) + T(X(.5), Y(0) + 16, 'T/2') + T(X(1), Y(0) + 16, 'T') + T(X(1.33), Y(0) - 6, 't', { a: 'end' });
    s += T(X(0) + 6, Y(6.2) + 2, 'u<tspan font-size="9" dy="3">G</tspan><tspan dy="-3">(t)</tspan>', { a: 'start' });
    return svgFig(190, 112, s, 'Tension en créneaux u_G(t) : E de 0 à T/2, 0 de T/2 à T, et ainsi de suite', 240);
  }
  function circuitAirbag() {
    const c = CRC.circuit('creneau', { E: true, i: true, uR: true, uC: true });
    c.tensions.forEach(t => { if (t.nom === 'e(t)') t.nom = 'u_G(t)'; });
    return c;
  }
  // figure 2 : u_G, u_C (courbe 2) et u_R (courbe 1), E = 5 V, T = 1 s, τ = 0,1 s
  function uCreneau(t) {
    let u = 0, d = 0; const h = EA.T / 2;
    for (let k = 0; ; k++) {
      const uf = k % 2 ? 0 : EA.E;
      if (t <= d + h) return uf + (u - uf) * Math.exp(-(t - d) / EA.tau);
      u = uf + (u - uf) * Math.exp(-h / EA.tau); d += h;
    }
  }
  const uGc = t => (Math.floor(t / (EA.T / 2) + 1e-9) % 2 ? 0 : EA.E);
  const FIGA2 = () => gr({ x: [0, 1.6, .2, 't (s)'], y: [-6, 6, 2, 'tensions (V)'], sous: [2, 4], ratio: .55, largeur: 560,
    courbes: [{ f: uGc, coul: COUL.E, ep: 2 }, { f: t => uGc(t) - uCreneau(t), coul: COUL.uR, tirets: '6 4', ep: 2 }, { f: uCreneau, coul: COUL.uC, tirets: '2 3', ep: 2.4 }],
    textes: [{ x: .02, y: 5.6, t: 'u_G(t)'.replace('_G', '<tspan font-size="9" dy="3">G</tspan><tspan dy="-3"></tspan>'), a: 'start', coul: COUL.E },
      { x: .17, y: 2.0, t: '1', a: 'middle', coul: COUL.uR, taille: 14 }, { x: .12, y: 4.2, t: '2', a: 'middle', coul: COUL.uC, taille: 14 }],
    fmtX: v => (Math.abs(v) < 1e-9 ? '' : fmt(+v.toFixed(1), 1)), fmtY: v => fmt(+v.toFixed(1), 1), aria: 'Tensions u_G (créneaux), courbe 1 (décroît de 5 V à 0 pendant la première demi-période) et courbe 2 (croît de 0 à 5 V)' });
  // figure 3 : accéléromètre MEMS, immobile puis accéléré
  function figMEMS() {
    const bloc = (x0, e1, e2, titre, fleche) => {
      let s = `<rect x="${x0}" y="96" width="150" height="16" rx="3" fill="#cfd2d8"/>` + T(x0 + 75, 108, 'partie fixe', { t: 10 });
      s += `<rect x="${x0 + 10}" y="14" width="130" height="14" rx="3" fill="#cfd2d8"/>` + T(x0 + 75, 25, 'partie mobile', { t: 10 });
      const xc = x0 + 75 - (e2 - e1) / 2;              // armature commune plus près de la gauche si e1 < e2
      // armatures fixes (gauche, droite) et armature commune (mobile)
      s += `<rect x="${x0 + 40}" y="44" width="6" height="52" fill="${ENCRE2}"/><rect x="${x0 + 104}" y="44" width="6" height="52" fill="${ENCRE2}"/>`;
      s += `<rect x="${xc - 3}" y="28" width="6" height="56" fill="${ENCRE}"/>`;
      s += T((x0 + 46 + xc - 3) / 2, 60, e1 === e2 ? 'e' : 'e<tspan font-size="8" dy="3">1</tspan>', { t: 11 }) + T((xc + 3 + x0 + 104) / 2, 60, e1 === e2 ? 'e' : 'e<tspan font-size="8" dy="3">2</tspan>', { t: 11 });
      s += T((x0 + 46 + xc - 3) / 2, 80, e1 === e2 ? 'C' : 'C<tspan font-size="8" dy="3">1</tspan>', { t: 11, c: COUL.uC }) + T((xc + 3 + x0 + 104) / 2, 80, e1 === e2 ? 'C' : 'C<tspan font-size="8" dy="3">2</tspan>', { t: 11, c: COUL.uC });
      s += T(x0 + 75, 130, titre, { t: 11 });
      // axe Ox au-dessus de chaque MEMS, flèche de l'accélération à droite
      s += CRC.fl(x0 + 10, 6, x0 + 140, 6, ENCRE2, { ep: 1, lt: 6 }) + T(x0 + 146, 10, 'x', { a: 'start', t: 11 });
      if (fleche) s += CRC.fl(x0 + 152, 60, x0 + 190, 60, COUL.E, { ep: 2.4, lt: 8 }) + T(x0 + 171, 50, 'accélération', { t: 10, c: COUL.E });
      return s;
    };
    let s = bloc(10, 26, 26, 'MEMS immobile', false) + bloc(185, 16, 36, 'MEMS accéléré', true);
    return svgFig(400, 138, s, 'MEMS immobile : deux condensateurs identiques, écart e ; MEMS accéléré vers la droite : armature commune déplacée, e1 plus petit que e2', 500);
  }
  // figure 4 (photos remplacées) : mesures sur les photos
  function figCrash() {
    const car = (x, y) => `<path d="M${x} ${y + 30} L${x} ${y + 14} Q${x + 4} ${y + 6} ${x + 30} ${y + 4} L${x + 60} ${y - 10} L${x + 130} ${y - 10} L${x + 150} ${y + 4} L${x + 150} ${y + 30} Z" fill="#f4f4f6" stroke="${ENCRE2}" stroke-width="1.4"/>
      <circle cx="${x + 30}" cy="${y + 30}" r="9" fill="${ENCRE2}"/><circle cx="${x + 120}" cy="${y + 30}" r="9" fill="${ENCRE2}"/>`;
    const k = 16;                                                   // px par cm sur la photo (schéma)
    let s = `<rect x="6" y="14" width="22" height="120" fill="#8db3e2"/>` + T(4, 9, 'obstacle', { a: 'start', t: 10, c: ENCRE2 });
    const x0 = 28 + 1.6 * k;
    s += T(200, 14, 't = −24 ms', { t: 11 }) + car(x0, 34) + T(200, 98, 't = 0 ms', { t: 11 }) + car(28, 118);
    s += `<line x1="${x0}" y1="40" x2="${x0}" y2="160" stroke="${ENCRE3}" stroke-dasharray="3 3"/><line x1="28" y1="124" x2="28" y2="160" stroke="${ENCRE3}" stroke-dasharray="3 3"/>`;
    s += CRC.fl(28, 166, x0, 166, COUL.E, { ep: 1.6, lt: 6, double: true }) + T((28 + x0) / 2, 180, '1,6 cm', { t: 11, c: COUL.E });
    // mires de la portière : 11 mires, 10 intervalles mesurent 9,7 cm sur la photo
    const L = 9.7 * k / 10 * .9;
    for (let j = 0; j <= 10; j++) s += `<circle cx="${f1(200 + j * L)}" cy="190" r="3.5" fill="#e0b100" stroke="${ENCRE}" stroke-width=".8"/>`;
    s += CRC.fl(200, 202, 200 + 10 * L, 202, ENCRE2, { ep: 1.4, lt: 6, double: true }) + T(200 + 5 * L, 216, '10 intervalles : 9,7 cm sur la photo', { t: 11, c: ENCRE2 });
    return svgFig(370, 222, s, 'Mesures sur les photos : entre t = −24 ms et t = 0, l\'avant de la voiture avance de 1,6 cm sur la photo ; dix intervalles entre mires mesurent 9,7 cm sur la photo', 470);
  }
  // figure 5 : vitesses de la voiture (+) et de la tête (o)
  const VOIT = [[-25, 17.7], [-19, 17.7], [-12, 17.7], [-6, 17.7], [3, 17.3], [9, 16.5], [16, 15.9], [23, 15.2], [29, 14.7], [36, 14.1], [43, 12.8], [49, 11.8], [56, 11], [63, 9.5], [69, 7.9], [76, 6.1], [83, 4.1], [89, 1.9], [96, 0]];
  const TETE = [[-25, 17.6], [-19, 17.6], [-12, 17.6], [-6, 17.6], [3, 17.5], [9, 17.5], [16, 17.6], [23, 17.6], [29, 17.1], [36, 16.8], [43, 16.7], [49, 17], [56, 16.4], [63, 15.2], [69, 14.9], [76, 13.8], [83, 12.6], [89, 11.4], [96, 9.5], [103, 6.6], [109, 4.5], [116, 3.6], [122, 2.2], [129, 1.5], [136, .8], [142, .3]];
  const FIGA5 = () => gr({ x: [-25, 150, 25, 'temps (ms)'], y: [0, 20, 2, 'vitesse (m·s⁻¹)'], sous: [1, 1], ratio: .6, largeur: 560,
    courbes: [{ pts: VOIT, marque: '+', coul: ENCRE }, { pts: TETE, marque: 'o', coul: COUL.i }],
    textes: [{ x: 100, y: 18.6, t: '+ voiture', a: 'start', coul: ENCRE }, { x: 100, y: 16.8, t: 'o tête', a: 'start', coul: COUL.i }], aria: 'Vitesses de la voiture et de la tête en fonction du temps' });
  // figure 6 : zone de forte probabilité de commotion cérébrale
  const COMMO = [[1, 210], [2, 170], [3, 145], [5, 115], [7, 95], [10, 78], [15, 65], [20, 58], [25, 54], [30, 52], [35, 50], [40, 49], [50, 48], [60, 47], [70, 46], [80, 45], [90, 44], [100, 43]];
  const interp = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let k = 1; k < tab.length; k++) if (x <= tab[k][0]) { const [a, b] = tab[k - 1], [c, d] = tab[k]; return b + (d - b) * (x - a) / (c - a); } return tab[tab.length - 1][1]; };
  const FIGA6 = () => gr({ x: [0, 100, 10, 'temps (ms)'], y: [0, 200, 20, 'accélération (en g)'], sous: [2, 1], ratio: .55, largeur: 520,
    courbes: [{ f: x => interp(COMMO, x), coul: ENCRE, de: 1 }], textes: [{ x: 55, y: 110, t: 'zone de forte probabilité', a: 'middle', coul: COUL.i }, { x: 55, y: 95, t: 'de commotion cérébrale', a: 'middle', coul: COUL.i }],
    aria: 'Seuil de commotion cérébrale : environ 80 g pendant 10 ms, 54 g pendant 25 ms, 50 g pendant 35 ms, 43 g pendant 100 ms' });

  /* ============================================================
     LES EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- Exercice 1 ---------- */
    { id: '1', groupe: 'feuille', titre: 'Formation des éclairs', desc: 'Signes + et −, accumulation de charges, condensateur géant',
      contexte: `<p>Pour expliquer la formation des éclairs, il est courant de s'appuyer sur le schéma ci-dessous.</p>${figEclair()}`,
      parties: [
        grille('1. Préciser la signification des signes + et − représentés sur ce schéma.',
          [{ id: 'p', label: 'Signe +', bonne: 'def' }, { id: 'm', label: 'Signe −', bonne: 'exc' }], [['exc', 'excès d\'électrons'], ['def', 'défaut d\'électrons']],
          '<p>Un signe − marque une zone qui porte un <b>excès d\'électrons</b> (charge négative), un signe + une zone qui a un <b>défaut d\'électrons</b> (charge positive).</p>'),
        choix('2. Quelle explication de l\'apparition d\'un éclair, en termes d\'accumulation de charges, est correcte ?',
          [['a', 'Le bas du nuage se charge négativement ; par influence, le sol se charge positivement. Nuage et sol forment un condensateur géant (l\'air est l\'isolant). Quand la tension devient trop grande, l\'air devient conducteur : les charges passent brutalement, c\'est l\'éclair.'],
            ['b', 'Le nuage et le sol portent des charges de même signe : ils se repoussent et l\'éclair apparaît quand le nuage s\'éloigne.'],
            ['c', 'L\'air est un bon conducteur : les charges circulent en permanence entre le nuage et le sol, et l\'éclair est ce courant permanent.']], 'a',
          '<p>Le bas du nuage (chargé −) et le sol (chargé + par influence) sont deux « armatures » séparées par un isolant, l\'air : c\'est un condensateur géant. Quand les charges accumulées sont trop grandes, l\'air devient conducteur (il s\'ionise) et le condensateur se décharge brutalement : c\'est l\'éclair. Réponse <b>a</b>.</p>', { indices: { b: 'Des charges de même signe se repoussent : rien ne ferait passer la foudre de l\'un à l\'autre. Le bas du nuage est négatif, le sol positif.', c: 'L\'air est un isolant : il ne devient conducteur qu\'un bref instant, quand les charges accumulées sont trop grandes.' }, colonne: true }),
      ] },

    /* ---------- Exercice 2 ---------- */
    { id: '2', groupe: 'feuille', titre: 'Les charges des armatures', desc: 'q<sub>B</sub> = −q<sub>A</sub>, excès d\'électrons, signe de u<sub>AB</sub>',
      contexte: `<p>Un condensateur possède deux armatures A et B. L'armature A porte une charge électrique q<sub>A</sub> = 4,8 µC.</p>`,
      parties: [
        nombre('1. Que vaut la charge électrique portée par l\'armature B ?', `q<sub>B</sub> =`, -4.8, 'µC',
          '<p>Les deux armatures portent des charges opposées :</p>' + demo([`q<sub>B</sub> = −q<sub>A</sub>`, '= −4,8 µC']), { signe: true, rel: .001, calc: false, cs: 2,
            diag: v => (proche(v, 4.8, .01) ? 'Les charges des deux armatures sont <b>opposées</b>.' : '') }),
        choix('2. a. L\'armature B possède-t-elle un excès ou un défaut d\'électrons ?', [['exc', 'un excès d\'électrons'], ['def', 'un défaut d\'électrons']], 'exc',
          '<p>q<sub>B</sub> < 0 : l\'armature B porte des charges négatives, elle a un <b>excès d\'électrons</b>.</p>', { indices: { def: 'Un défaut d\'électrons donne une charge positive. Ici q<sub>B</sub> < 0.' } }),
        choix(`2. b. Lequel de ces schémas représente correctement l'état électrique de ce condensateur ?`,
          [['A', figArmatures('−', '+', 'schéma A')], ['B', figArmatures('+', '+', 'schéma B')], ['C', figArmatures('+', '−', 'schéma C')]], 'C',
          '<p>A porte une charge positive (q<sub>A</sub> > 0), B une charge négative opposée : schéma <b>C</b>.</p>', { indices: { A: 'Ici, A est chargée négativement. L\'énoncé donne q<sub>A</sub> > 0.', B: 'Les deux armatures portent des charges opposées, jamais de même signe.' }, melanger: false, colonne: false }),
        choix('3. Déterminer le signe de la tension u<sub>AB</sub> entre les deux armatures.', [['pos', 'u<sub>AB</sub> > 0'], ['neg', 'u<sub>AB</sub> < 0'], ['nul', 'u<sub>AB</sub> = 0']], 'pos',
          '<p>q<sub>A</sub> = C u<sub>AB</sub>, avec C > 0 et q<sub>A</sub> > 0 : <b>u<sub>AB</sub> > 0</b>.</p>', { indices: { neg: 'q<sub>A</sub> = C u<sub>AB</sub> et C est positive : u<sub>AB</sub> a le signe de q<sub>A</sub>.', nul: 'Une tension nulle voudrait dire que le condensateur est déchargé.' } }),
      ] },

    /* ---------- Exercice 3 ---------- */
    { id: '3', groupe: 'feuille', titre: 'Reconnaître un condensateur', desc: 'Deux conducteurs séparés par un isolant',
      contexte: `<p>Parmi les schémas ci-dessous, le(s)quel(s) représente(nt) un condensateur ?</p>${figObjets()}`,
      parties: [
        grille('Pour chaque objet, indique s\'il représente un condensateur.',
          [{ id: 'a', label: 'a', bonne: 'oui' }, { id: 'b', label: 'b', bonne: 'non', indices: { oui: 'En b, il n\'y a qu\'un seul conducteur.' } }, { id: 'c', label: 'c', bonne: 'oui', indices: { non: 'En c, le conducteur central et le conducteur extérieur sont séparés par l\'isolant.' } }],
          [['oui', 'condensateur'], ['non', 'pas un condensateur']],
          '<p>Un condensateur est formé de <b>deux conducteurs</b> (les armatures) <b>séparés par un isolant</b>. C\'est le cas de <b>a</b> et de <b>c</b> (câble coaxial) ; <b>b</b> n\'a qu\'un conducteur.</p>'),
      ] },

    /* ---------- Exercice 4 ---------- */
    { id: '4', groupe: 'feuille', titre: 'Durée de charge maximale', desc: 'q = Cu, puis Δt = Q / I',
      contexte: `<p>Un condensateur porte les indications suivantes : <b>tension de service 42 V, capacité 330 µF</b>.</p>
        <p>Il est chargé par un générateur de courant qui délivre une intensité de 2,0 mA.</p><p>Que vaut la durée de charge maximale qui permet de rester dans la limite de fonctionnement du composant ?</p>`,
      parties: [
        scient('1. Calcule la charge maximale Q que peut porter le condensateur (tension 42 V).', 'Q =', E4.Q, 'C',
          demo(['Q = C × U', '= 330 × 10<sup>−6</sup> × 42', `= ${sci(E4.Q, 3)} C`, `≈ ${sci(E4.Q, 2)} C`]), { diag: v => (proche(v, 330 * 42, .05) ? 'Convertis C en farads : 330 µF = 330 × 10<sup>−6</sup> F.' : '') }),
        nombre('2. Le courant est constant : Q = I × Δt. Calcule la durée de charge maximale Δt.', 'Δt =', E4.dt, 's',
          demo(['Δt = Q / I', `= ${sci(E4.Q, 3)} / (2,0 × 10<sup>−3</sup>)`, `= ${fmt(E4.dt, 1)} s`]) + '<p>Au-delà, la tension dépasserait 42 V.</p>',
          { diag: v => (proche(v, E4.dt * 1e3, .05) ? 'Convertis I en ampères : 2,0 mA = 2,0 × 10<sup>−3</sup> A.' : '') }),
      ] },

    /* ---------- Exercice 5 ---------- */
    { id: '5', groupe: 'feuille', titre: 'Le condensateur d\'un flash', desc: 'Lire les indications, Q = C U',
      contexte: `<p>Les flashs d'appareil photographique contiennent des condensateurs. La décharge rapide du condensateur dans une lampe permet l'émission du flash.</p>${figElectro()}`,
      parties: [
        choix('1. Que signifient les indications portées sur le condensateur ?', [['a', 'capacité C = 150 µF ; tension maximale 200 V'], ['b', 'charge Q = 150 µF ; intensité 200 V'], ['c', 'capacité C = 200 V ; tension 150 µF']], 'a',
          '<p>Le farad (F) est l\'unité de la capacité, le volt (V) celle de la tension : C = 150 µF, tension maximale (de service) 200 V.</p>', { indices: { b: 'Le farad (F) est l\'unité de la capacité, le volt (V) celle de la tension.', c: 'Regarde les unités : une capacité est en farads, une tension en volts.' }, colonne: true }),
        scient('2. Déterminer la charge électrique maximale que peut stocker ce condensateur.', 'Q =', E5.Q, 'C',
          demo(['Q = C × U', '= 150 × 10<sup>−6</sup> × 200', `= ${sci(E5.Q, 2)} C`]), { diag: v => (proche(v, 150 * 200, .05) ? 'Convertis C en farads.' : '') }),
      ] },

    /* ---------- Exercice 6 ---------- */
    { id: '6', groupe: 'feuille', titre: 'Capteur capacitif de pression', desc: 'Condensateur plan, C = 8,85 × 10<sup>−12</sup> S/e',
      contexte: `<p>Les capteurs capacitifs de pression sont utilisés dans de nombreux dispositifs industriels visant à déterminer, par exemple, le taux de remplissage d'une cuve fermée hermétiquement.</p>
        <p><b>A. Capteur capacitif de pression relative.</b> Il est constitué de deux armatures métalliques, l'une fixe et rigide, l'autre souple, placées face à face. Il mesure une pression relative ΔP par rapport à la pression atmosphérique P<sub>atm</sub> : ΔP = P − P<sub>atm</sub>.</p>${figPression()}
        <p><b>B. Capacité d'un condensateur plan.</b> La capacité (en F) d'un condensateur plan de surface S (en m²) et dont le diélectrique, d'épaisseur e (en m), est constitué d'air, est donnée par : <span class="crc-nobr">C = 8,85 × 10<sup>−12</sup> × ${fr('S', 'e')}</span>.</p>`,
      parties: [
        nombre('1. Quelle est la pression relative mesurée par le capteur lorsque la pression P est égale à la pression atmosphérique ?', 'ΔP =', 0, 'Pa',
          demo(['ΔP = P − P<sub>atm</sub>', '= P<sub>atm</sub> − P<sub>atm</sub>', '= 0']), { tol: 1e-9, rel: null, calc: false, signe: true, cs: null, affiche: '0' }),
        choix('2. Ce capteur peut-il être assimilé à un condensateur plan ?', [['oui', 'Oui : deux armatures métalliques planes face à face, séparées par de l\'air (isolant).'], ['non', 'Non : une armature souple ne peut pas former un condensateur.']], 'oui',
          '<p>Oui : deux conducteurs (les armatures) séparés par un isolant (l\'air).</p>', { indices: { non: 'La forme ou la souplesse ne compte pas : il faut deux conducteurs séparés par un isolant.' }, melanger: false, colonne: true }),
        choix('3. Comment la capacité de ce capteur évolue-t-elle lorsque la pression augmente du côté de l\'armature souple ?', [['aug', 'Elle augmente.'], ['dim', 'Elle diminue.'], ['cst', 'Elle ne change pas.']], 'aug',
          '<p>L\'armature souple se rapproche de l\'armature rigide : e diminue. Comme C est inversement proportionnelle à e, <b>C augmente</b>.</p>', { indices: { dim: 'Les armatures se rapprochent : e diminue, et e est au dénominateur de C.', cst: 'La distance e entre les armatures change : C aussi.' } }),
        scient('4. a. Le capteur a des armatures de diamètre D = 10 cm et une épaisseur e = 1 mm. Calcule la surface S des armatures.', 'S =', E6.S, 'm²',
          demo(['S = π × (D / 2)<sup>2</sup>', '= π × (0,05)<sup>2</sup>', `= ${sci(E6.S, 2)} m<sup>2</sup>`]), { diag: v => (proche(v, Math.PI * .01, .05) ? 'Le rayon vaut D / 2 = 0,05 m.' : proche(v, 78.5, .05) ? 'Exprime S en m² : D = 0,10 m.' : '') }),
        scient('4. a. (suite) Calculer la capacité de ce capteur.', 'C =', E6.C, 'F',
          demo(['C = 8,85 × 10<sup>−12</sup> × S / e', `= 8,85 × 10<sup>−12</sup> × ${sci(E6.S, 2)} / (1 × 10<sup>−3</sup>)`, `= ${sci(E6.C, 2)} F`, `≈ ${fmt(E6.C * 1e9, 2)} nF`]),
          { diag: v => (proche(v, E6.C * 1e3, .05) ? 'Convertis e en mètres : 1 mm = 1 × 10<sup>−3</sup> m.' : '') }),
        choix('4. b. Son ordre de grandeur est-il usuel ?', [['faible', 'Non : il est très faible (moins de 1 nF), les capacités usuelles vont du nF au µF.'], ['usuel', 'Oui : c\'est l\'ordre de grandeur habituel des condensateurs.'], ['grand', 'Non : il est beaucoup plus grand que les capacités usuelles.']], 'faible',
          `<p>C ≈ 0,07 nF : c'est très faible devant les capacités usuelles (du nF au µF).</p>`, { indices: { usuel: 'Les capacités usuelles vont du nF au µF : compare à 0,07 nF.', grand: '0,07 nF est plus petit que 1 nF, pas plus grand que 1 µF.' }, colonne: true }),
      ] },

    /* ---------- Exercice 7 ---------- */
    { id: '7', groupe: 'feuille', titre: 'Équation différentielle de la charge', desc: 'Loi des mailles, loi d\'Ohm, i = C du<sub>C</sub>/dt',
      contexte: `<p>Un condensateur préalablement déchargé est placé en série avec un conducteur ohmique. À t = 0 s, l'interrupteur est fermé.</p>${schema(charge({ E: true, i: true, uR: true, uC: true }), 'Circuit de charge : générateur E, résistance R, condensateur C, interrupteur K')}`,
      parties: [
        choix(`1. Utiliser la loi des mailles pour établir une relation entre les tensions ${uC}, ${uR} et E.`, [['a', `E = ${uC} + ${uR}`], ['b', `E = ${uC} − ${uR}`], ['c', `${uC} + ${uR} + E = 0`]], 'a',
          `${schema(charge({ E: true, i: true, uR: true, uC: true, ferme: true, maille: true }), 'Circuit de charge fléché, maille orientée dans le sens horaire')}${demo([`> On fait le tour de la maille : E est dans le sens de la boucle (+), ${uR} et ${uC} sont dans le sens inverse (−).`, `E − ${uR} − ${uC} = 0`, `⟺ E = ${uC} + ${uR}`])}`, { indices: { b: 'u<sub>C</sub> et u<sub>R</sub> sont toutes les deux dans le sens inverse de la boucle : elles ont le même signe.', c: 'E est dans le sens de la boucle, u<sub>C</sub> et u<sub>R</sub> dans le sens inverse : E n\'a pas le même signe.' } }),
        choix(`2. Remplacer la tension ${uR} en utilisant la loi d'Ohm.`, [['a', `E = ${uC} + R i`], ['b', `E = ${uC} + ${fr('R', 'i')}`], ['c', `E = ${uC} + R ${uC}`]], 'a',
          demo([`${uR} = R i`, `donc E = ${uC} + R i`]), { indices: { b: 'Loi d\'Ohm : u<sub>R</sub> = R × i, un produit et non un quotient.', c: 'La loi d\'Ohm relie u<sub>R</sub> à l\'intensité i, pas à u<sub>C</sub>.' } }),
        choix(`3. Sachant que i = C × ${dd(uC)}, trouver l'équation différentielle vérifiée par la tension ${uC}.`, [['a', EQ_C], ['b', EQ_D], ['c', `${dd(uC)} + RC ${uC} = E`]], 'a',
          demo([`E = ${uC} + RC ${dd(uC)}`, `> on divise par RC :`, `${dd(uC)} + ${fr(uC, 'RC')} = ${fr('E', 'RC')}`]), { indices: { b: 'C\'est l\'équation de la décharge. Ici, le générateur (E) est dans la maille.', c: 'En divisant E = RC du<sub>C</sub>/dt + u<sub>C</sub> par RC, c\'est u<sub>C</sub> qui se retrouve divisée par RC.' } }),
      ] },

    /* ---------- Exercice 8 ---------- */
    { id: '8', groupe: 'feuille', titre: 'Équation différentielle de la décharge', desc: 'Schéma fléché, u<sub>C</sub> + u<sub>R</sub> = 0',
      contexte: `<p>Un circuit est constitué d'un condensateur chargé de capacité C et d'un conducteur ohmique de résistance R.</p>`,
      parties: [
        choix('1. Représenter le circuit correspondant et flécher les tensions : quel schéma est correct (convention récepteur pour R et pour C) ?',
          [['a', `<span style="display:block;width:220px"><b>Schéma a</b>${schema(decharge({ i: true, uR: true, uC: true }), 'Décharge : u_R et u_C fléchées en sens opposé de i')}</span>`],
            ['b', `<span style="display:block;width:220px"><b>Schéma b</b>${schema(dechargeFaux(), 'Décharge : u_R fléchée dans le sens de i')}</span>`]], 'a',
          '<p>En convention récepteur, la flèche de la tension est opposée au sens de i, pour R comme pour C : schéma <b>a</b>.</p>', { indices: { b: 'La flèche de u<sub>R</sub> y est dans le sens de i : c\'est la convention générateur.' }, melanger: false, colonne: false }),
        choix(`2. Établir une relation entre la tension ${uC} aux bornes du condensateur et la tension ${uR} aux bornes du conducteur ohmique.`, [['a', `${uC} + ${uR} = 0`], ['b', `${uC} = ${uR}`], ['c', `${uC} + ${uR} = E`]], 'a',
          schema(decharge({ i: true, uR: true, uC: true, ferme: true, maille: true }), 'Circuit de décharge fléché, maille orientée dans le sens horaire') + demo([`> On fait le tour de la maille : ${uR} et ${uC} sont dans le sens inverse de la boucle (−).`, `−${uR} − ${uC} = 0`, `⟺ ${uC} + ${uR} = 0`]), { indices: { b: 'Les deux tensions sont dans le même sens par rapport à la boucle : leur somme est nulle.', c: 'Pendant la décharge, il n\'y a pas de générateur dans la maille.' } }),
        choix(`3. En déduire l'équation différentielle vérifiée par la tension ${uC}.`, [['a', EQ_D], ['b', EQ_C], ['c', `${dd(uC)} − ${fr(uC, 'RC')} = 0`]], 'a',
          demo(ETAPES_D), { indices: { b: 'C\'est l\'équation de la charge : pendant la décharge, il n\'y a pas de générateur dans la maille.', c: 'u<sub>C</sub> + RC du<sub>C</sub>/dt = 0 : après division par RC, les deux termes gardent le signe +.' } }),
      ] },

    /* ---------- Exercice 9 ---------- */
    { id: '9', groupe: 'feuille', titre: 'Lire l\'expression de u<sub>C</sub>(t)', desc: 'Termes, unités, valeurs en 0 et à l\'infini',
      contexte: `<p>La tension aux bornes d'un condensateur dans un circuit RC série s'écrit :</p><p style="text-align:center"><span class="crc-nobr">${uC}(t) = E × (1 − ${EXP})</span></p>`,
      parties: [
        grille('1. Expliquer la signification de chacun des termes présents dans cette équation et leur unité : choisis l\'unité de chaque grandeur.',
          [{ id: 'u', label: `${uC} : tension aux bornes du condensateur`, bonne: 'V' }, { id: 'E', label: 'E : tension du générateur', bonne: 'V' }, { id: 't', label: 't : temps', bonne: 's' },
            { id: 'R', label: 'R : résistance', bonne: 'O' }, { id: 'C', label: 'C : capacité', bonne: 'F' }, { id: 'RC', label: 'RC : temps caractéristique τ', bonne: 's' }],
          [['V', 'V'], ['s', 's'], ['O', 'Ω'], ['F', 'F'], ['A', 'A']],
          '<p>Le produit RC est le temps caractéristique τ : il s\'exprime en secondes, ce qui rend t / (RC) sans unité (un exposant n\'a pas d\'unité).</p>'),
        choix(`2. a. Pourquoi peut-on dire que ${uC} est une fonction du temps ?`, [['a', `Sa valeur dépend de t : ${uC} varie au cours du temps.`], ['b', 'Parce que E dépend du temps.'], ['c', 'Parce qu\'elle s\'exprime en secondes.']], 'a',
          `<p>t apparaît dans l'expression : à chaque date correspond une valeur de ${uC}.</p>`, { indices: { b: 'E est la tension du générateur : elle est constante.', c: 'Une tension s\'exprime en volts. C\'est t qui est en secondes.' }, colonne: true }),
        choix(`2. b. Que vaut ${uC} lorsque t = 0 ? lorsque t devient très grand ?`, [['a', `${uC}(0) = 0 et ${uC} tend vers E`], ['b', `${uC}(0) = E et ${uC} tend vers 0`], ['c', `${uC}(0) = E et ${uC} tend vers E`]], 'a',
          demo([`${uC}(0) = E × (1 − e<sup>0</sup>)`, '= E × (1 − 1)', '= 0', `> quand t → ∞, ${EXP} → 0, donc ${uC} → E`]), { indices: { b: 'À t = 0, l\'exponentielle vaut 1 : 1 − 1 = 0. Quand t est très grand, elle tend vers 0.', c: 'À t = 0, l\'exponentielle vaut 1 : calcule E × (1 − 1).' } }),
        choix(`3. Cette expression de ${uC}(t) correspond-elle à la charge ou à la décharge du condensateur ?`, [['ch', 'à la charge'], ['de', 'à la décharge']], 'ch',
          `<p>${uC} passe de 0 à E : c'est la <b>charge</b>.</p>`, { indices: { de: 'Pendant une décharge, u<sub>C</sub> part de E et tend vers 0. Ici, elle part de 0.' } }),
      ] },

    /* ---------- Exercice 10 ---------- */
    { id: '10', groupe: 'feuille', titre: 'Charge : constantes A et B', desc: 'Conditions initiales et finales, vérifier une solution',
      contexte: `<p>On considère le circuit schématisé ci-dessous où le condensateur est déchargé. À l'instant initial, on ferme l'interrupteur.</p>${schema(charge({}), 'Circuit : générateur, résistance R, condensateur C, interrupteur K ouvert')}`,
      parties: [
        choix(`1. Reproduire le schéma en indiquant le sens du courant et en représentant les tensions E, ${uR} et ${uC} : quelle description est correcte ?`,
          [['a', `i sort par la borne + du générateur ; E fléchée dans le même sens que i (convention générateur), ${uR} et ${uC} fléchées en sens opposé de i (convention récepteur).`],
            ['b', `i sort par la borne − du générateur ; toutes les tensions sont fléchées dans le sens de i.`]], 'a',
          `${schema(charge({ E: true, i: true, uR: true, uC: true, ferme: true }), 'Circuit de charge fléché')}<p>Générateur en convention générateur, R et C en convention récepteur.</p>`, { indices: { b: 'Le courant sort par la borne + du générateur, et la tension d\'un récepteur est fléchée en sens opposé de i.' }, colonne: true }),
        nombre(`2. a. Que vaut la tension ${uC}(t = 0) à l'instant initial ?`, `${uC}(0) =`, 0, 'V', '<p>Le condensateur est déchargé : q = 0, donc u<sub>C</sub>(0) = q / C = 0.</p>', { tol: 1e-9, rel: null, calc: false, cs: null, affiche: '0' }),
        choix('2. b. Même question lorsque le condensateur sera totalement chargé.', [['E', `${uC} = E`], ['0', `${uC} = 0`], ['2E', `${uC} = 2E`]], 'E',
          `<p>Totalement chargé, i = 0, donc ${uR} = Ri = 0 et ${uC} = E − ${uR} = E.</p>`, { indices: { '0': 'C\'est la valeur au début de la charge. Totalement chargé, i = 0, donc u<sub>R</sub> = 0.', '2E': 'Loi des mailles : u<sub>C</sub> = E − u<sub>R</sub>. u<sub>C</sub> ne peut pas dépasser E.' } }),
        choix(`3. Établir l'équation différentielle vérifiée par ${uC}(t).`, [['a', EQ_C], ['b', EQ_D], ['c', `${dd(uC)} + RC ${uC} = E`]], 'a',
          demo(ETAPES_C), { indices: { b: 'C\'est l\'équation de la décharge. Ici, le générateur (E) est dans la maille.', c: 'En divisant E = RC du<sub>C</sub>/dt + u<sub>C</sub> par RC, c\'est u<sub>C</sub> qui se retrouve divisée par RC.' } }),
        choix(`4. La solution s'écrit ${uC}(t) = A + B ${EXP}. Déterminer A et B avec les valeurs de ${uC} à l'instant initial et lorsque le condensateur est totalement chargé.`,
          [['a', 'A = E et B = −E'], ['b', 'A = −E et B = E'], ['c', 'A = E et B = E'], ['d', 'A = 0 et B = E']], 'a',
          demo([`> quand t → ∞, ${EXP} → 0 :`, `${uC} → A`, 'donc A = E', `> à t = 0, e<sup>0</sup> = 1 :`, `${uC}(0) = A + B = 0`, 'donc B = −A = −E', `${uC}(t) = E − E ${EXP}`]), { indices: { b: 'Quand t est très grand, u<sub>C</sub> tend vers A : ce doit être E, pas −E.', c: 'À t = 0, u<sub>C</sub> = A + B : cela ferait 2E au lieu de 0.', d: 'Quand t est très grand, u<sub>C</sub> tendrait vers 0 : c\'est une décharge.' } }),
        choix(`5. Vérifier que l'expression de ${uC} ainsi obtenue est bien solution de l'équation différentielle de la question 3. Que vaut ${dd(uC)} ?`,
          [['a', `${fr('E', 'RC')} ${EXP}`], ['b', `−${fr('E', 'RC')} ${EXP}`], ['c', `−E ${EXP}`]], 'a',
          demo([`${dd(uC)} = 0 − E × (−${fr('1', 'RC')}) ${EXP}`, `= ${fr('E', 'RC')} ${EXP}`, `> on remplace dans le membre de gauche :`, `${fr('E', 'RC')} ${EXP} + ${fr('E − E ' + EXP, 'RC')}`, `= ${fr('E', 'RC')} ${EXP} + ${fr('E', 'RC')} − ${fr('E', 'RC')} ${EXP}`, `= ${fr('E', 'RC')}`]) + '<p>On retrouve le membre de droite : l\'expression est bien solution.</p>', { indices: { b: 'Il y a deux signes − : celui devant E et celui de l\'exposant.', c: 'La dérivée de e<sup>−t/(RC)</sup> fait sortir −1/(RC) : il manque ce facteur.' } }),
      ] },

    /* ---------- Exercice 11 ---------- */
    { id: '11', groupe: 'feuille', titre: 'Interrupteur trois voies', desc: 'Position 1 : charge ; position 2 : décharge',
      contexte: `<p>Dans le circuit ci-dessous, l'interrupteur a deux positions 1 et 2.</p>${schema(CRC.circuit('inverseur', { E: true, i: true, uR: true, uC: true, position: 2 }), 'Interrupteur trois voies : position 1 avec le générateur, position 2 sans le générateur')}${FIG11()}`,
      parties: [
        grille('1. Associer, à chaque position 1 ou 2 de l\'interrupteur, le graphique représentant la tension u<sub>C</sub> en fonction du temps.',
          [{ id: '1', label: 'Position 1', bonne: 'b' }, { id: '2', label: 'Position 2', bonne: 'a' }], [['a', 'graphique a'], ['b', 'graphique b']],
          '<p>Position 1 : le générateur est dans la maille, le condensateur se <b>charge</b>, u<sub>C</sub> croît (graphique <b>b</b>). Position 2 : le générateur est hors du circuit, le condensateur se <b>décharge</b> dans R, u<sub>C</sub> décroît (graphique <b>a</b>).</p>'),
        choix('2. L\'interrupteur est placé en position 2 alors qu\'il était en position 1 depuis longtemps. Le condensateur se charge-t-il ou se décharge-t-il ?', [['de', 'Il se décharge.'], ['ch', 'Il se charge.']], 'de',
          '<p>Chargé depuis longtemps, u<sub>C</sub> = E ; en position 2, il se décharge dans R.</p>', { indices: { ch: 'En position 2, le générateur n\'est plus dans la maille : rien ne peut charger le condensateur.' } }),
        choix('Représenter, sans souci d\'échelle, l\'évolution de la tension u<sub>C</sub> : quelle allure ?', [['a', 'u<sub>C</sub> part de E et décroît vers 0 (exponentielle décroissante)'], ['b', 'u<sub>C</sub> part de 0 et croît vers E'], ['c', 'u<sub>C</sub> passe brusquement de E à 0']], 'a',
          `${CRC.courbeDecharge({ tangente: true })}<p>u<sub>C</sub>(0) = E, puis u<sub>C</sub> tend vers 0, sans saut (la tension d'un condensateur est continue).</p>`, { indices: { b: 'C\'est la courbe de la charge. En position 2, le condensateur déjà chargé se décharge.', c: 'La tension aux bornes d\'un condensateur ne change jamais brusquement.' }, colonne: true }),
      ] },

    /* ---------- Exercice 12 ---------- */
    { id: '12', groupe: 'feuille', titre: 'Constante d\'intégration K', desc: 'Lire u<sub>C</sub>(0) sur une courbe de décharge',
      contexte: `<p>La tension u<sub>C</sub> aux bornes d'un condensateur est représentée ci-dessous en fonction du temps t.</p>${FIG12()}
        <p>Lors de la décharge d'un condensateur, cette tension a pour expression <span class="crc-nobr">u<sub>C</sub> = K × ${EXP}</span> où K est une constante d'intégration réelle.</p>`,
      parties: [
        choix('Exploiter cette représentation pour déterminer K. Que vaut l\'expression à t = 0 ?', [['K', 'u<sub>C</sub>(0) = K'], ['0', 'u<sub>C</sub>(0) = 0'], ['Ke', 'u<sub>C</sub>(0) = K × e']], 'K',
          demo(['u<sub>C</sub>(0) = K × e<sup>0</sup>', '= K × 1', '= K']), { indices: { '0': 'e<sup>0</sup> = 1, pas 0.', Ke: 'e<sup>0</sup> = 1 : l\'exposant est nul.' } }),
        nombre('Lis u<sub>C</sub>(0) sur le graphique : en déduire K.', 'K =', E12.K, 'V', '<p>À t = 0, la courbe part de 8 V : <b>K = 8 V</b>.</p>', { rel: .04, calc: false }),
      ] },

    /* ---------- Exercice 13 ---------- */
    { id: '13', groupe: 'feuille', titre: 'Capacité inconnue', desc: 'τ lu sur la courbe (37 %), puis C = τ / R',
      contexte: `<p>Un condensateur de capacité C inconnue est associé à un conducteur ohmique de résistance R = 1,0 kΩ. La courbe ci-dessous représente la tension aux bornes du condensateur en fonction du temps lors de sa décharge.</p>${FIG13()}`,
      parties: [
        nombre('1. Déterminer graphiquement le temps caractéristique de la décharge. Calcule d\'abord la tension à t = τ (37 % de u<sub>C</sub>(0)).', 'u<sub>C</sub>(τ) =', E13.u37, 'V',
          demo(['u<sub>C</sub>(τ) = 0,37 × u<sub>C</sub>(0)', '= 0,37 × 4,0', `≈ ${fmt(E13.u37, 1)} V`]), { rel: .04 }),
        nombre('1. (suite) Lis la date à laquelle u<sub>C</sub> vaut cette tension : c\'est τ.', 'τ =', E13.tau * 1e3, 'ms',
          `<p>La courbe passe à ${fmt(E13.u37, 1)} V vers t = 2,0 ms : <b>τ ≈ 2,0 ms</b>. (La tangente à l'origine coupe l'axe des temps au même endroit.)</p>`, { rel: .1, calc: false }),
        nombre('2. En déduire la capacité C du condensateur.', 'C =', E13.C * 1e6, 'µF',
          demo(['τ = RC', 'donc C = τ / R', '= 2,0 × 10<sup>−3</sup> / (1,0 × 10<sup>3</sup>)', '= 2,0 × 10<sup>−6</sup> F', '= 2,0 µF']), { rel: .1, diag: v => (proche(v, 2e-3, .1) ? 'Exprime C en µF.' : proche(v, 2, .1) ? '' : 'C = τ / R, avec τ en s et R en Ω.') }),
      ] },

    /* ---------- Exercice 14 ---------- */
    { id: '14', groupe: 'feuille', titre: 'Décharge : τ et 5τ', desc: 'Équation, vérifier la solution, limite, durée de la décharge',
      contexte: `<p>On considère le circuit schématisé ci-dessous où le condensateur est initialement chargé tel que la tension à ses bornes vaut E. À l'instant initial, on ferme l'interrupteur et on étudie la décharge du condensateur.</p>${schema(decharge({ i: true, uR: true, uC: true }), 'Circuit de décharge : condensateur C, résistance R, interrupteur K')}
        <p><b>Données :</b> E = 9,0 V ; R = 2,2 kΩ ; C = 470 µF.</p>`,
      parties: [
        choix('1. a. Rappeler les relations entre u<sub>C</sub> et i et entre u<sub>R</sub> et i.', [['a', `i = C ${dd(uC)} et ${uR} = R i`], ['b', `i = C ${uC} et ${uR} = ${fr('i', 'R')}`], ['c', `i = ${fr('1', 'C')} ${dd(uC)} et ${uR} = R i`]], 'a',
          demo(['i = dq/dt', `= C ${dd(uC)}`, `${uR} = R i`]), { indices: { b: 'L\'intensité dépend de la variation de u<sub>C</sub>, pas de sa valeur ; et u<sub>R</sub> est le produit R × i.', c: 'i = dq/dt avec q = C u<sub>C</sub> : C est au numérateur.' } }),
        choix('1. b. En déduire l\'équation différentielle vérifiée par u<sub>C</sub>(t).', [['a', EQ_D], ['b', EQ_C], ['c', `${dd(uC)} − ${fr(uC, 'RC')} = 0`]], 'a',
          demo(ETAPES_D), { indices: { b: 'C\'est l\'équation de la charge : pendant la décharge, il n\'y a pas de générateur dans la maille.', c: 'u<sub>C</sub> + RC du<sub>C</sub>/dt = 0 : après division par RC, les deux termes gardent le signe +.' } }),
        choix(`2. Montrer que u<sub>C</sub>(t) = E ${EXP} est solution : que vaut ${dd(uC)} ?`, [['a', `−${fr('E', 'RC')} ${EXP}`], ['b', `${fr('E', 'RC')} ${EXP}`], ['c', `−E ${EXP}`]], 'a',
          demo([`${dd(uC)} = −${fr('E', 'RC')} ${EXP}`, '> dans l\'équation :', `−${fr('E', 'RC')} ${EXP} + ${fr('E ' + EXP, 'RC')}`, '= 0']) + '<p>L\'équation est vérifiée : c\'est bien une solution.</p>', { indices: { b: 'L\'exposant est négatif : la dérivée fait sortir −1/(RC).', c: 'La dérivée de e<sup>−t/(RC)</sup> fait sortir −1/(RC) : il manque 1/(RC).' } }),
        choix('3. a. Vers quelle limite tend u<sub>C</sub>(t) lorsque t tend vers l\'infini ?', [['0', '0'], ['E', 'E'], ['inf', 'l\'infini']], '0',
          `<p>${EXP} → 0, donc u<sub>C</sub> → 0 : le condensateur se décharge complètement.</p>`, { indices: { E: 'E est la valeur à t = 0. Quand t augmente, l\'exponentielle diminue.', inf: 'L\'exposant est négatif : l\'exponentielle tend vers 0.' } }),
        nombre('3. b. Calcule la valeur du temps caractéristique τ.', 'τ =', E14.tau, 's', demo(['τ = RC', '= 2,2 × 10<sup>3</sup> × 470 × 10<sup>−6</sup>', `= ${fmt(E14.tau, 2)} s`, '≈ 1,0 s']), { rel: .04 }),
        nombre('3. b. (suite) Estimer la durée nécessaire pour atteindre cette valeur limite.', 'Δt ≈', E14.t5, 's', demo(['Δt ≈ 5τ', `≈ 5 × ${fmt(E14.tau, 2)}`, '≈ 5 s']) + '<p>Au bout de 5τ, la décharge est faite à plus de 99 %.</p>', { rel: .06 }),
        choix('3. c. Représenter l\'allure de la courbe u<sub>C</sub>(t) : quelle allure ?', [['a', 'part de 9,0 V et décroît vers 0 en environ 5 s'], ['b', 'part de 0 et croît vers 9,0 V en environ 5 s'], ['c', 'part de 9,0 V et décroît vers 0 en environ 1 s']], 'a',
          demo(['> à t = 0 :', 'u<sub>C</sub>(0) = E', '= 9,0 V', '> à t = τ ≈ 1,0 s, il reste 37 % de E :', 'u<sub>C</sub>(τ) = 0,37 × 9,0', '≈ 3,3 V', '> à t = 5τ ≈ 5 s, u<sub>C</sub> ≈ 0.']) + '<p>La courbe décroît vers 0. Sa tangente à l\'origine coupe l\'axe des temps à t = τ.</p>' + CRC.fig(W => CRC.graphe(W, { x: [0, 6, 1, 't (s)'], y: [0, 10, 1, 'u_C (V)'], largeur: 420, ratio: .55, courbes: [{ f: t => 9 * Math.exp(-t / E14.tau), coul: COUL.uC }], traits: [{ x1: 0, y1: 9, x2: E14.tau, y2: 0, coul: ENCRE }], aria: 'Décharge de 9 V vers 0, tangente à l\'origine coupant l\'axe à τ ≈ 1 s' })), { indices: { b: 'C\'est une charge. À t = 0, u<sub>C</sub> = E = 9,0 V.', c: 'τ ≈ 1,0 s : la décharge dure environ 5τ, soit 5 s.' }, colonne: true }),
      ] },

    /* ---------- Exercice 15 ---------- */
    { id: '15', groupe: 'feuille', titre: 'Le flash d\'un appareil photo', desc: 'Charge par une batterie, décharge dans une lampe à 99 % en 0,1 s',
      contexte: `<p>Un appareil photographique est équipé d'un flash alimenté par une batterie. Il comporte un circuit électronique dont une partie est schématisée ci-dessous.</p>${FIG15()}
        <p>Lors de la prise d'une photographie avec flash, le condensateur emmagasine de l'énergie fournie par la batterie pendant quelques secondes, puis la restitue dans une lampe en 0,1 s. La lampe L émet alors un éclair lumineux intense.</p>`,
      parties: [
        choix('1. Sur quelle position faut-il placer l\'interrupteur pour que le condensateur se charge ?', [['1', 'position 1'], ['2', 'position 2']], '1',
          '<p>En position 1, la batterie (E) et R sont en série avec le condensateur : il se charge.</p>', { indices: { '2': 'En position 2, le condensateur est relié à la lampe : il se décharge.' } }),
        choix('2. Établir l\'équation différentielle vérifiée par la tension u<sub>C</sub> aux bornes du condensateur lors de sa charge.', [['a', EQ_C], ['b', EQ_D], ['c', `${dd(uC)} + RC ${uC} = E`]], 'a',
          demo(ETAPES_C), { indices: { b: 'C\'est l\'équation de la décharge. Lors de la charge, la batterie (E) est dans la maille.', c: 'En divisant E = RC du<sub>C</sub>/dt + u<sub>C</sub> par RC, c\'est u<sub>C</sub> qui se retrouve divisée par RC.' } }),
        choix(`3. Résoudre l'équation : la solution s'écrit ${uC} = A ${EXPT} + E, avec ${uC}(0) = 0. Que vaut A ?`, [['a', 'A = −E'], ['b', 'A = E'], ['c', 'A = 0']], 'a',
          demo([`${uC}(0) = A × e<sup>0</sup> + E`, '= A + E', '= 0', 'donc A = −E', `${uC} = E × (1 − ${EXPT})`]), { indices: { b: 'À t = 0, on aurait u<sub>C</sub> = E + E = 2E au lieu de 0.', c: 'u<sub>C</sub> serait toujours égale à E, même à t = 0.' } }),
        choix('4. Schématiser le circuit correspondant à la décharge du condensateur : quels dipôles forment la maille ?', [['a', 'le condensateur et la lampe L (position 2)'], ['b', 'le condensateur, la batterie et R'], ['c', 'la batterie et la lampe']], 'a',
          '<p>En position 2, le condensateur se décharge dans la lampe : la maille ne contient que C et L.</p>', { indices: { b: 'C\'est la maille de la charge (position 1).', c: 'En position 2, la batterie n\'est reliée à rien.' }, colonne: true }),
        nombre('5. Calculer la résistance de la lampe si la durée Δt nécessaire pour que le condensateur soit déchargé à 99 % est 0,1 s.', 'R<sub>L</sub> =', E15.RL, 'Ω',
          demo(['> déchargé à 99 % : Δt = 5τ', 'τ = R<sub>L</sub> C', 'donc Δt = 5 R<sub>L</sub> C', 'R<sub>L</sub> = Δt / (5 C)', '= 0,1 / (5 × 2,2 × 10<sup>−3</sup>)', `≈ ${fmt(E15.RL, 1)} Ω`]),
          { rel: .05, diag: v => (proche(v, E15.dt / E15.C, .05) ? 'À 99 %, la durée vaut 5τ, pas τ.' : '') }),
      ] },

    /* ---------- Exercice 16 ---------- */
    { id: '16', groupe: 'feuille', titre: 'Alarme d\'appartement', desc: 'Question complexe : durée pour atteindre u<sub>ref</sub> (ln)',
      contexte: `<p>Lorsque l'utilisateur d'une alarme d'appartement rentre chez lui, après l'ouverture de la porte d'entrée, il doit disposer d'une durée suffisante pour désactiver le dispositif. Sinon, cette durée écoulée, l'alarme se déclenche.</p>
        <p>Lorsque l'alarme est sous tension et que l'utilisateur entre, l'interrupteur K du dispositif s'ouvre, et le condensateur se charge.</p>${FIG16()}
        <p>Le montage comparateur mesure la tension aux bornes du condensateur et la compare à une tension de référence u<sub>ref</sub> = 5,0 V. Aucun courant ne circule dans la branche de ce montage comparateur. L'alarme sonore se déclenche si u<sub>C</sub> > u<sub>ref</sub>.</p>`,
      parties: [
        complexe({ q: '<b>Énoncé compact.</b> De combien de temps l\'utilisateur dispose-t-il pour désactiver l\'alarme ?', label: 'Δt =', unite: 's', valeur: E16.dt, rel: .03, affiche: fmt(E16.dt, 0),
          diag: v => (proche(v, E16.tau, .05) ? 'Ce n\'est que τ : u<sub>C</sub>(τ) = 0,63 E = 3,8 V, moins que 5,0 V.' : proche(v, 5 * E16.tau, .05) ? '5τ, c\'est la fin de la charge (6,0 V), pas 5,0 V.' : ''),
          reflexe: 'établir l\'équation différentielle de la charge, écrire sa solution, puis chercher la date t où u<sub>C</sub>(t) = u<sub>ref</sub> en isolant t avec ln.',
          correction: demo(['τ = RC', '= 1,0 × 10<sup>6</sup> × 22 × 10<sup>−6</sup>', '= 22 s', `u<sub>ref</sub> = E (1 − ${EXPT})`, `${EXPT} = 1 − u<sub>ref</sub> / E`, '−t / τ = ln(1 − u<sub>ref</sub> / E)', 't = −τ ln(1 − u<sub>ref</sub> / E)', '= −22 × ln(1 − 5,0 / 6,0)', `≈ ${fmt(E16.dt, 0)} s`]),
          etapes: [
            choix('<b>Énoncé détaillé.</b> 1. Déterminer l\'équation différentielle vérifiée par la tension u<sub>C</sub> aux bornes du condensateur.', [['a', EQ_C], ['b', EQ_D]], 'a',
              demo(ETAPES_C), { indices: { b: 'C\'est l\'équation de la décharge. Ici, le générateur (E) est dans la maille.' } }),
            choix(`2. Montrer que la tension u<sub>C</sub> vérifie u<sub>C</sub> = E × (1 − ${EXPT}) : quelle condition initiale utilise-t-on ?`, [['a', 'u<sub>C</sub>(0) = 0 : K était fermé, le condensateur est déchargé'], ['b', 'u<sub>C</sub>(0) = E']], 'a',
              demo([`> solution : ${uC} = A ${EXPT} + E`, `${uC}(0) = A + E = 0`, 'donc A = −E', `${uC} = E × (1 − ${EXPT})`]), { indices: { b: 'K était fermé en parallèle sur C : la tension aux bornes du condensateur était nulle.' }, colonne: true }),
            nombre('3. Calcule le temps caractéristique τ.', 'τ =', E16.tau, 's', demo(['τ = RC', '= 1,0 × 10<sup>6</sup> × 22 × 10<sup>−6</sup>', '= 22 s'])),
            choix('3. (suite) Isole t dans u<sub>ref</sub> = E × (1 − e<sup>−t/τ</sup>).', [['a', 't = −τ ln(1 − u<sub>ref</sub> / E)'], ['b', 't = τ ln(1 − u<sub>ref</sub> / E)'], ['c', 't = −τ ln(u<sub>ref</sub> / E)']], 'a',
              demo([`${EXPT} = 1 − u<sub>ref</sub> / E`, '> on prend le ln des deux membres :', '−t / τ = ln(1 − u<sub>ref</sub> / E)', 't = −τ ln(1 − u<sub>ref</sub> / E)']), { indices: { b: '−t / τ = ln(1 − u<sub>ref</sub> / E) : en isolant t, le signe − reste. Sans lui, t serait négative.', c: 'Isole d\'abord l\'exponentielle : e<sup>−t/τ</sup> = 1 − u<sub>ref</sub> / E.' } }),
            nombre('3. (fin) De combien de temps l\'utilisateur dispose-t-il pour désactiver l\'alarme ?', 'Δt =', E16.dt, 's', demo(['Δt = −22 × ln(1 − 5,0 / 6,0)', '= 22 × ln 6', `≈ ${fmt(E16.dt, 0)} s`]), { cs: 2 }),
          ] }),
      ] },

    /* ---------- Exercice 17 ---------- */
    { id: '17', groupe: 'feuille', titre: 'Défibrillateur cardiaque', desc: 'Charge par une source (E, r), τ lu, r, intensité dans le thorax',
      contexte: `<p><b>A. Défibrillateur cardiaque.</b> Un défibrillateur cardiaque permet d'appliquer un choc électrique sur le thorax d'un patient, dont les fibres musculaires du cœur se contractent de façon désordonnée (fibrillation).</p>
        <p><b>B. Schéma simplifié du circuit électrique d'un défibrillateur cardiaque.</b></p>${FIG17()}
        <p>Avant d'appliquer le choc électrique au patient, la source de tension charge le condensateur (K<sub>1</sub> fermé, K<sub>2</sub> ouvert). Le graphique ci-dessous représente la tension u<sub>C</sub> aux bornes du condensateur au cours de cette charge en fonction du temps t.</p>${FIG17G()}`,
      parties: [
        choix(`1. Montrer que l'équation différentielle vérifiée par la tension aux bornes du condensateur peut s'écrire r × C × ${dd(uC)} + ${uC} = E : quelle loi des mailles faut-il écrire ?`,
          [['a', `E = r i + ${uC}`], ['b', `E = ${uC} − r i`], ['c', `E = r i`]], 'a',
          demo(['> 1. Loi des mailles (maille orientée dans le sens de i) : E est dans le sens de la boucle (+) ; la tension r i de la résistance interne et ' + uC + ' sont dans le sens inverse (−).', `E − r i − ${uC} = 0`, `⟺ E = r i + ${uC}`, `> 2. Relation du condensateur : i = C ${dd(uC)}`, `E = r C ${dd(uC)} + ${uC}`]), { indices: { b: 'Les tensions r i et u<sub>C</sub> sont toutes les deux dans le sens inverse de la boucle : elles s\'ajoutent.', c: 'Il manque la tension aux bornes du condensateur, qui est dans la maille.' } }),
        nombre(`2. La solution de cette équation différentielle est ${uC} = E × (1 − ${EXPT}). En déduire graphiquement E.`, 'E =', E17.E, 'V',
          `<p>Quand t → ∞, ${uC} → E : E est la valeur de l'asymptote, <b>E = 1 400 V</b>.</p>`, { rel: .03, calc: false, cs: null, affiche: '1 400' }),
        nombre('3. Déterminer le temps caractéristique de cette charge.', 'τ =', E17.tau, 's',
          demo(['u<sub>C</sub>(τ) = 0,63 × E', '= 0,63 × 1 400', '≈ 880 V', '> la courbe atteint 880 V à t ≈ 0,5 s']) + '<p>On trouve la même valeur avec la tangente à l\'origine : <b>τ ≈ 0,5 s</b>.</p>', { rel: .12, calc: false, cs: 1 }),
        nombre('4. En déduire la résistance interne r de la source de tension.', 'r =', E17.r, 'Ω',
          demo(['τ = r C', 'donc r = τ / C', '= 0,5 / (470 × 10<sup>−6</sup>)', `≈ ${fmt(Math.round(E17.r / 10) * 10)} Ω`, '≈ 1,1 kΩ']), { rel: .12, diag: v => (proche(v, E17.r / 1e3, .12) ? 'Exprime r en ohms (pas en kΩ).' : '') }),
        nombre('5. Le thorax du patient est assimilé à un conducteur ohmique de résistance R = 50 Ω. Calculer l\'intensité du courant circulant dans le thorax au début de la décharge.', 'i<sub>0</sub> =', E17.i0, 'A',
          demo(['> au début de la décharge, u<sub>C</sub> = E', 'i<sub>0</sub> = E / R', '= 1 400 / 50', '= 28 A']), { rel: .04 }),
      ] },

    /* ---------- A : sujet de bac « L'airbag » ---------- */
    { id: 'A', groupe: 'bac', titre: 'L\'airbag (bac 2022, Amérique du Sud)', desc: 'Circuit RC en créneaux, accéléromètre MEMS, crash-test, charge explosive',
      contexte: `<p>Un airbag, ou coussin gonflable de sécurité, est une membrane ou enveloppe flexible dans laquelle un gaz est très rapidement injecté par une transformation chimique explosive pour gonfler l'enveloppe et ainsi amortir un choc.</p>
        <p>Les airbags sont principalement utilisés dans les automobiles pour protéger les passagers lors d'une collision et ainsi leur éviter une décélération excessive en percutant certains accessoires de la voiture.</p>
        <p><b>Donnée :</b> dans les expériences de laboratoire, l'accélération est souvent exprimée en g, correspondant à la valeur g = 9,81 m·s<sup>−2</sup>.</p>`,
      // trois parties indépendantes, ouvertes séparément
      sous: [
        { k: '1', titre: 'Étude d\'un circuit RC et application à un détecteur de choc', desc: 'Tension en créneaux, constante de temps, accéléromètre MEMS', parties: [
        nombre(`<p>Les airbags sont déclenchés par une chaîne électronique utilisant un capteur d'accélération, tel que l'accéléromètre MEMS (Micro-Electro-Mechanical-System). Le but de cette partie est de montrer qu'un MEMS se comporte comme un circuit RC.</p>
          <p>On s'intéresse à la réponse d'un circuit RC soumis à un signal d'entrée u<sub>G</sub>(t) ayant la forme d'une tension en créneaux. Cette tension prend alternativement les valeurs E et 0 V, sa période est notée T.</p>
          <div class="crc-schemas"><div>${figCreneau()}</div><div>${schema(circuitAirbag(), 'Circuit RC soumis à la tension en créneaux u_G(t)')}</div></div><p class="crc-legende" style="text-align:center">Figure 1. Signal d'entrée u<sub>G</sub>(t) et schéma électrique du circuit</p>
          ${FIGA2()}<p class="crc-legende" style="text-align:center">Figure 2. Représentation temporelle simulée des tensions u<sub>G</sub>(t), u<sub>C</sub>(t) et u<sub>R</sub>(t)</p>
          <p>1.1. À l'aide de la figure 2, déterminer la valeur de E ainsi que celle de la fréquence f de la tension en créneaux u<sub>G</sub>(t).</p>`, 'E =', EA.E, 'V',
          '<p>Graphiquement, à t = 0, u<sub>G</sub> = E = 5,0 V.</p>', { rel: .03, calc: false }),
        nombre('1.1. (suite) Fréquence f de la tension en créneaux :', 'f =', EA.f, 'Hz', demo(['T = 1,0 s (u<sub>G</sub> reprend la même valeur à t = 1,0 s)', 'f = 1 / T', '= 1 / 1,0', '= 1,0 Hz']), { rel: .03 }),
        choix(`1.2. Établir l'expression de l'intensité i(t) du courant circulant dans le circuit en fonction de C et de ${dd(uC)}.`, [['a', `i(t) = C ${dd(uC)}`], ['b', `i(t) = ${fr('1', 'C')} ${dd(uC)}`], ['c', `i(t) = C ${uC}`]], 'a',
          demo([`i(t) = ${fr('dq', 'dt')}`, `= ${fr('d(C ' + uC + ')', 'dt')}`, `= C ${dd(uC)}`, '> car C est une constante']), { indices: { b: 'i = dq/dt avec q = C u<sub>C</sub> : C est au numérateur.', c: 'C u<sub>C</sub>, c\'est la charge q. L\'intensité est sa dérivée.' } }),
        choix(`1.3.1. À t = 0, u<sub>G</sub>(t) passe de 0 V à E ; le condensateur est initialement déchargé. Établir l'équation différentielle vérifiée par ${uC}(t) lorsque u<sub>G</sub>(t) = E.`, [['a', EQ_C], ['b', EQ_D], ['c', `${dd(uC)} + RC ${uC} = E`]], 'a',
          demo(ETAPES_C), { indices: { b: 'C\'est l\'équation de la décharge. Ici, u<sub>G</sub>(t) = E.', c: 'En divisant E = RC du<sub>C</sub>/dt + u<sub>C</sub> par RC, c\'est u<sub>C</sub> qui se retrouve divisée par RC.' } }),
        choix(`1.3.2. Vérifier que ${uC}(t) = E (1 − ${EXP}) est solution de l'équation différentielle. Que vaut ${dd(uC)} + ${fr(uC, 'RC')} ?`, [['a', fr('E', 'RC')], ['b', '0'], ['c', `${fr('E', 'RC')} ${EXP}`]], 'a',
          demo([`${dd(uC)} = ${fr('E', 'RC')} ${EXP}`, `${fr(uC, 'RC')} = ${fr('E', 'RC')} − ${fr('E', 'RC')} ${EXP}`, `${dd(uC)} + ${fr(uC, 'RC')} = ${fr('E', 'RC')}`]) + '<p>On retrouve l\'équation différentielle : c\'est bien une solution.</p>', { indices: { b: 'Ce serait la décharge. Additionne les deux termes : seules les exponentielles se simplifient.', c: 'Les deux termes en exponentielle ont des signes opposés : ils se simplifient.' } }),
        choix(`1.3.3. À partir de l'expression de ${uC}(t), montrer que ${uR}(t) = E ${EXP}. Quelle relation utilise-t-on ?`, [['a', `${uR} = E − ${uC}`], ['b', `${uR} = ${uC} − E`], ['c', `${uR} = R C ${uC}`]], 'a',
          demo(['> Loi des mailles :', `E − ${uR} − ${uC} = 0`, `⟺ ${uR} = E − ${uC}`, `= E − E (1 − ${EXP})`, `= E ${EXP}`]), { indices: { b: 'Loi des mailles : E − u<sub>R</sub> − u<sub>C</sub> = 0. Isole u<sub>R</sub>.', c: 'La loi d\'Ohm relie u<sub>R</sub> à i : u<sub>R</sub> = R i. R C u<sub>C</sub> n\'est même pas une tension.' } }),
        grille('1.4. Associer les courbes 1 et 2 de la figure 2 aux tensions u<sub>C</sub>(t) et u<sub>R</sub>(t).', [{ id: '1', label: 'Courbe 1', bonne: 'R' }, { id: '2', label: 'Courbe 2', bonne: 'C' }], [['C', 'u<sub>C</sub>(t)'], ['R', 'u<sub>R</sub>(t)']],
          '<p>La courbe 1 décroît de 5 V à 0 : u<sub>R</sub>(0) = E et u<sub>R</sub>(∞) = 0, c\'est <b>u<sub>R</sub></b>. La courbe 2 croît de 0 à 5 V : u<sub>C</sub>(0) = 0 et u<sub>C</sub>(∞) = E, c\'est <b>u<sub>C</sub></b>.</p>'),
        nombre('1.5. Les tensions ont été simulées avec C = 1 µF. Estimer la valeur de la résistance R. Calcule d\'abord la tension u<sub>C</sub>(τ).', 'u<sub>C</sub>(τ) =', EA.u63, 'V',
          demo(['u<sub>C</sub>(τ) = E (1 − e<sup>−1</sup>)', '= 0,632 × 5,0', `≈ ${fmt(EA.u63, 2)} V`]), { rel: .02, cs: 3 }),
        nombre('1.5. (suite) La droite horizontale d\'ordonnée 3,15 V coupe la courbe u<sub>C</sub>(t) à la date τ : lis τ.', 'τ =', EA.tau, 's', '<p>La courbe 2 atteint 3,15 V vers <b>τ = 0,1 s</b>.</p>', { rel: .15, calc: false, cs: 1 }),
        scient('1.5. (fin) En déduire R.', 'R =', EA.R, 'Ω', demo(['τ = R C', 'donc R = τ / C', '= 0,1 / (1 × 10<sup>−6</sup>)', '= 1 × 10<sup>5</sup> Ω', '= 100 kΩ']), { rel: .15, cs: 1 }),
        choix(`2. L'accéléromètre MEMS est constitué d'une partie mobile qui, soumise à une accélération, entraîne le déplacement de l'armature commune aux deux condensateurs. En l'absence d'accélération, chaque condensateur a une capacité C. Soumis à une accélération suivant Ox, leurs capacités prennent les valeurs C<sub>1</sub> et C<sub>2</sub> (figure 3).
          ${figMEMS()}<p class="crc-legende" style="text-align:center">Figure 3. Schéma de principe de l'accéléromètre MEMS</p>
          <p>2.1. La capacité d'un condensateur plan dont les armatures ont une surface S et sont séparées d'une distance e est <span class="crc-nobr">C = ε ${fr('S', 'e')}</span>, où ε est une constante. Comparer C<sub>1</sub> et C<sub>2</sub>.</p>`,
          [['a', 'C<sub>1</sub> > C<sub>2</sub>'], ['b', 'C<sub>1</sub> < C<sub>2</sub>'], ['c', 'C<sub>1</sub> = C<sub>2</sub>']], 'a',
          '<p>ε S est la même pour les deux condensateurs et e<sub>1</sub> < e<sub>2</sub> : <b>C<sub>1</sub> > C<sub>2</sub></b> (C est inversement proportionnelle à e).</p>', { indices: { b: 'C est inversement proportionnelle à e : le plus petit écart donne la plus grande capacité.', c: 'Les écarts e<sub>1</sub> et e<sub>2</sub> sont différents : les capacités aussi.' } }),
        choix('2.2. On suppose C<sub>1</sub> = C (1 + k a<sub>x</sub>) et C<sub>2</sub> = C (1 − k a<sub>x</sub>), où k est une constante positive et a<sub>x</sub> la composante de l\'accélération suivant Ox. Quel est le signe de a<sub>x</sub> dans la situation de la figure 3 ?', [['pos', 'a<sub>x</sub> > 0'], ['neg', 'a<sub>x</sub> < 0']], 'pos',
          '<p>L\'accélération est orientée dans le sens de l\'axe Ox : a<sub>x</sub> > 0. Alors k a<sub>x</sub> > 0, donc C<sub>1</sub> > C et C<sub>2</sub> < C : on retrouve C<sub>1</sub> > C<sub>2</sub>.</p>', { indices: { neg: 'Avec a<sub>x</sub> < 0, C<sub>1</sub> serait plus petite que C. On a trouvé C<sub>1</sub> > C<sub>2</sub>.' } }),
        choix('2.3. Un circuit délivre une tension de sortie V<sub>out</sub> = V<sub>0</sub> + S a<sub>x</sub>, où V<sub>0</sub> est une tension continue et S la sensibilité du capteur. Que représente V<sub>0</sub> ?', [['a', 'la tension de sortie sans accélération (a<sub>x</sub> = 0, voiture immobile ou en mouvement rectiligne uniforme)'], ['b', 'la tension de sortie pour une accélération de 1 g'], ['c', 'la tension maximale que peut délivrer le capteur']], 'a',
          '<p>Si a<sub>x</sub> = 0, V<sub>out</sub> = V<sub>0</sub> : c\'est la tension de sortie en l\'absence d\'accélération.</p>', { indices: { b: 'Pour 1 g, il faut ajouter S × 9,81. V<sub>0</sub> est la valeur quand a<sub>x</sub> = 0.', c: 'V<sub>out</sub> augmente avec a<sub>x</sub> : V<sub>0</sub> n\'est pas un maximum.' }, colonne: true }),
        nombre('2.3. (suite) Pour un accéléromètre dédié à la détection d\'un accident frontal, S = 27 mV/g. Calculer la variation de la tension de sortie pour une accélération de 40 g.', 'ΔV<sub>out</sub> =', EA.dV, 'V',
          demo(['ΔV<sub>out</sub> = S × a<sub>x</sub>', '= 27 mV/g × 40 g', '= 1 080 mV', '= 1,08 V']) + '<p>Pour une accélération de l\'ordre de g, la variation n\'est que de quelques dizaines de mV ; lors d\'un choc (40 g), elle est de l\'ordre du volt : le système peut déclencher l\'airbag.</p>',
          { rel: .03, cs: 3, diag: v => (proche(v, 1080, .03) ? 'Exprime la variation en volts.' : '') }),
        ] },
        { k: '2', titre: 'Étude d\'un crash-test', desc: 'Vitesse à l\'impact, accélération de la tête', parties: [
        nombre(`<p>Un essai de choc (crash-test) consiste à projeter le véhicule testé à une vitesse donnée sur un obstacle massif, pour reconstituer les conditions d'un choc et mesurer les déformations du véhicule et les dommages causés aux passagers (remplacés par des mannequins).</p>
          <p>Trois images issues de la vidéo d'un crash-test sont prises aux dates −24 ms, 0 et 96 ms ; l'impact a lieu à t = 0 et toutes les photos sont à la même échelle. Deux mires consécutives de la portière sont distantes de 25 cm. Les mesures faites sur les photos sont reportées ci-dessous.</p>${figCrash()}
          <p>1. Évaluer la vitesse de la voiture à son arrivée sur l'obstacle. Calcule d'abord la distance réelle d parcourue par l'avant de la voiture entre −24 ms et 0.</p>`, 'd =', EA.d, 'm',
          demo(['> échelle : 9,7 cm sur la photo ↔ 10 × 25 cm = 2,50 m', 'd = 1,6 × 2,50 / 9,7', `≈ ${fmt(EA.d, 3)} m`]), { rel: .04 }),
        nombre('1. (suite) Vitesse de la voiture :', 'v =', EA.v, MS_(), demo(['v = d / Δt', `= ${fmt(EA.d, 3)} / (24 × 10<sup>−3</sup>)`, `≈ ${fmt(EA.v, 1)} m·s<sup>−1</sup>`]) + '<p>Cohérent avec la figure 5 (entre 17 et 18 m·s<sup>−1</sup> avant t = 0).</p>', { rel: .05 }),
        nombre('1. (fin) Vitesse en km·h<sup>−1</sup> :', 'v =', EA.kmh, 'km·h<sup>−1</sup>', demo([`v = ${fmt(EA.v, 1)} × 3,6`, `≈ ${fmt(EA.kmh, 0)} km·h<sup>−1</sup>`]), { rel: .05 }),
        choix(`2. L'analyse de la vidéo donne les vitesses d'une mire de la portière arrière de la voiture et de la tête du mannequin simulant le conducteur.
          ${FIGA5()}<p class="crc-legende" style="text-align:center">Figure 5. Évolutions au cours du temps des vitesses de la voiture et de la tête</p>
          <p>2.1. Caractériser le mouvement de la tête pendant les 25 ms suivant l'impact.</p>`, [['a', 'rectiligne uniforme'], ['b', 'rectiligne ralenti'], ['c', 'rectiligne accéléré']], 'a',
          '<p>Pendant les 25 premières ms, la vitesse de la tête reste constante (≈ 17,5 m·s<sup>−1</sup>) : le mouvement est <b>rectiligne uniforme</b>.</p>', { indices: { b: 'Sur ces 25 premières ms, la vitesse de la tête ne diminue pas encore.', c: 'La vitesse de la tête n\'augmente pas : elle reste à environ 17,5 m·s<sup>−1</sup>.' } }),
        choix('2.2. À la date t = 75 ms, comment sont les vecteurs vitesse et accélération de la voiture ?', [['a', 'colinéaires et de sens opposés'], ['b', 'colinéaires et de même sens'], ['c', 'perpendiculaires']], 'a',
          '<p>La vitesse de la voiture diminue : le mouvement est rectiligne ralenti, les vecteurs vitesse et accélération sont colinéaires et de <b>sens opposés</b> (vitesse vers l\'obstacle, accélération vers l\'arrière).</p>', { indices: { b: 'De même sens, la vitesse augmenterait. Ici, la voiture freine.', c: 'Perpendiculaires, la trajectoire tournerait. Ici, elle est rectiligne.' } }),
        nombre('2.3. Estimer la valeur maximale de l\'accélération subie par la tête : la vitesse varie le plus vite entre A (80 ms ; 18 m·s<sup>−1</sup>) et B (115 ms ; 0) sur la tangente. Calcule a.', 'a ≈', EA.amax, MS2_(),
          demo(['a = |Δv / Δt|', '= |(0 − 18) / ((115 − 80) × 10<sup>−3</sup>)|', `≈ ${fmt(Math.round(EA.amax / 10) * 10)} m·s<sup>−2</sup>`]), { rel: .15, cs: 2 }),
        nombre('2.3. (suite) Exprime cette accélération en g.', 'a ≈', EA.ag, 'g', demo([`a = ${fmt(Math.round(EA.amax))} / 9,81`, `≈ ${fmt(EA.ag, 0)} g`]), { rel: .15 }),
        choix(`La courbe suivante délimite la zone de forte probabilité d'apparition d'une commotion cérébrale en fonction de la valeur et de la durée de l'accélération subie par la tête.
          ${FIGA6()}<p class="crc-legende" style="text-align:center">Figure 6. Probabilité d'apparition d'une commotion cérébrale (d'après la FISITA et la SAE)</p>
          <p>2.4. La probabilité d'apparition d'une commotion cérébrale est-elle importante pour un conducteur lors d'un choc similaire ?</p>`,
          [['oui', 'Oui : environ 52 g pendant environ 35 ms, c\'est dans la zone de forte probabilité.'], ['non', 'Non : 52 g pendant 35 ms est sous la courbe.']], 'oui',
          '<p>La forte accélération (≈ 52 g) dure de 80 à 115 ms, soit 35 ms. D\'après la figure 6, 52 g pendant 35 ms (le seuil est d\'environ 50 g pour cette durée) est dans la zone de forte probabilité de commotion cérébrale.</p>', { indices: { non: 'Pour une durée de 35 ms, le seuil lu sur la courbe est d\'environ 50 g : compare à 52 g.' }, colonne: true }),
        ] },
        { k: '3', titre: 'Charge explosive', desc: 'Équations, quantités de matière et masses des réactifs', parties: [
        grille(`<p><b>Données :</b> M(NaN<sub>3</sub>) = 65,0 g·mol<sup>−1</sup> ; M(KNO<sub>3</sub>) = 101,1 g·mol<sup>−1</sup> ; P<sub>0</sub> = 101 kPa ; R = 8,31 J·mol<sup>−1</sup>·K<sup>−1</sup> ; T(K) = θ(°C) + 273.</p>
          <p>Lorsqu'une accélération excessive est détectée, un mélange d'azoture de sodium (NaN<sub>3</sub>) et de nitrate de potassium (KNO<sub>3</sub>) contenu dans une cartouche est mis à feu. Il produit du diazote, gaz nécessaire au gonflage de l'airbag. La transformation, supposée totale, est modélisée par :</p>
          <p style="text-align:center">10 NaN<sub>3</sub>(s) + 2 KNO<sub>3</sub>(s) → 16 N<sub>2</sub>(g) + K<sub>2</sub>O(s) + 5 Na<sub>2</sub>O(s)</p>
          <p>1. L'équation d'état du gaz parfait s'écrit P V = n R T. Préciser l'unité de chaque grandeur.</p>`,
          [{ id: 'P', label: 'P (pression)', bonne: 'Pa' }, { id: 'V', label: 'V (volume)', bonne: 'm3' }, { id: 'n', label: 'n (quantité de matière)', bonne: 'mol' }, { id: 'T', label: 'T (température)', bonne: 'K' }],
          [['Pa', 'Pa'], ['m3', 'm³'], ['L', 'L'], ['mol', 'mol'], ['K', 'K'], ['C', '°C']],
          '<p>P en pascals (Pa), V en m³, n en mol, R en J·mol<sup>−1</sup>·K<sup>−1</sup>, T en kelvins (K).</p>'),
        nombre('2. Déterminer la quantité de matière de diazote permettant, à 20 °C et à la pression atmosphérique, le gonflement d\'un airbag de 60 L.', 'n(N<sub>2</sub>) =', EA.n, 'mol',
          demo(['n = P<sub>0</sub> V / (R T)', '= 101 × 10<sup>3</sup> × 60 × 10<sup>−3</sup> / (8,31 × (273 + 20))', `≈ ${fmt(EA.n, 1)} mol`]),
          { rel: .03, diag: v => (proche(v, EA.n * 1e3, .05) ? 'Convertis V en m³ : 60 L = 60 × 10<sup>−3</sup> m³.' : proche(v, EA.P0 * EA.V / (EA.Rgp * 20), .05) ? 'T en kelvins : 20 + 273 = 293 K.' : '') }),
        nombre('3. Montrer que la masse minimale d\'azoture de sodium nécessaire est de 101 g : calcule-la.', 'm(NaN<sub>3</sub>) =', EA.mNaN3, 'g',
          demo(['> 10 NaN<sub>3</sub> donnent 16 N<sub>2</sub> :', 'n(NaN<sub>3</sub>) = n(N<sub>2</sub>) × 10 / 16', 'm = n(NaN<sub>3</sub>) × M(NaN<sub>3</sub>)', `= ${fmt(EA.n, 3)} × 10 / 16 × 65,0`, `≈ ${fmt(EA.mNaN3, 0)} g`]), { rel: .03, cs: 3 }),
        nombre('3. (suite) En déduire la masse minimale de nitrate de potassium que doit contenir la cartouche (mélange stœchiométrique).', 'm(KNO<sub>3</sub>) =', EA.mKNO3, 'g',
          demo(['n(KNO<sub>3</sub>) = n(NaN<sub>3</sub>) × 2 / 10', 'm(KNO<sub>3</sub>) = m(NaN<sub>3</sub>) / M(NaN<sub>3</sub>) / 5 × M(KNO<sub>3</sub>)', '= 101 / 65,0 / 5 × 101,1', `≈ ${fmt(EA.mKNO3, 1)} g`]), { rel: .03, cs: 3 }),
        nombre('4. Le volume des réactifs solides est 70 cm³. Calcule le volume qu\'occuperait le diazote stocké à 20 °C sous une pression 100 P<sub>0</sub>.', 'V =', EA.V100 * 1e6, 'cm³',
          demo(['V = n R T / (100 P<sub>0</sub>)', `= ${fmt(EA.n, 2)} × 8,31 × 293 / (100 × 101 × 10<sup>3</sup>)`, `≈ ${sci(EA.V100, 1)} m³`, `≈ ${fmt(Math.round(EA.V100 * 1e6 / 10) * 10)} cm³`]) +
          '<p>Même à 100 fois la pression atmosphérique, le diazote occuperait environ 600 cm³, près de 10 fois plus que les 70 cm³ de réactifs solides : la cartouche de solides tient dans le volant, un réservoir sous pression serait bien plus encombrant.</p>', { rel: .05, cs: 2 }),
        ] },
      ] },
  ];
  function MS_() { return 'm·s<sup>−1</sup>'; }
  function MS2_() { return 'm·s<sup>−2</sup>'; }

  Object.assign(CRC, { EXERCICES, GROUPES_EX, VALEURS_EX: { E4, E5, E6, E12, E13, E14, E15, E16, E17, EA } });
})();
