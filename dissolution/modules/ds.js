/* ============================================================
   Dissolution d'un solide ionique : simulateur sur un écran (objet DS)
   À charger en fin de page (zone #ds-zone), après assets/sommaire.js.
   Styles : ds.css (préfixe ds-).

   Pensé pour la projection en classe : ions, équation et textes en grand.
   Trois difficultés d'élèves à lever :
     1. se représenter la dissolution : le solide (empilement d'ions immobiles,
        regroupés par unités de la formule) reste au fond, à part ; une unité après
        l'autre quitte le solide, ses ions encore côte à côte, puis ils se séparent et
        se dispersent dans l'eau, où ils s'agitent sans cesse ;
     2. CuCl₂ → Cu²⁺ + 2 Cl⁻ : UN seul CuCl₂ libère 1 Cu²⁺ et 2 Cl⁻ (des entités) :
        chaque unité est entourée dans le solide ; sous l'équation, les entités
        pour 1 unité, puis le compte des entités dissoutes ;
     3. automatiser [ion] = nombre stœchiométrique × c : les calculs se refont seuls
        à partir de c, de m et V, ou de la concentration d'un ion.

   Écran (ordinateur) : à gauche, la liste des solides, l'animation en haut, ses
   commandes, l'équation de dissolution en bas ; à droite, les onglets Calculs et
   Bilan. Téléphone : les deux cartes l'une sous l'autre.
   « Masquer les réponses » : la classe écrit l'équation (choix du cation et de l'anion
   dans des listes, nombres stœchiométriques avec ▲ ▼, puis vérification : ions, atomes,
   charges) et choisit chaque formule des calculs ; les calculs numériques se font seuls.
   prefers-reduced-motion : les ions vont directement à leur place, sans s'agiter.

   API de test : DS.solide(F), DS.dissoudre(), DS.etat()
   ============================================================ */
(function () {
  'use strict';
  const NB = ' ';   // espace insécable (U+00A0)
  const MOINS = '−';
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     NOMBRES (repris de rappels-chimie, RC.fmt et RC.cs)
     ============================================================ */
  // nombre écrit à la française : 2,3 ; 0,050 ; 1 000
  function fmt(v, dec) {
    if (dec == null) {
      let t = String(+(Math.round(v * 1e9) / 1e9).toPrecision(6));
      if (/e/.test(t)) return cs(v, 3);
      const [e, d] = t.replace('-', '').split('.');
      return (v < 0 ? MOINS : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (d ? ',' + d : '');
    }
    const t = v.toFixed(dec);
    const [e, d] = t.replace('-', '').split('.');
    return (v < 0 && +t !== 0 ? MOINS : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (d ? ',' + d : '');
  }
  // n chiffres significatifs : 0,149 ; 2,0 ; 4,0 × 10⁻³ (écriture scientifique si très petit)
  function cs(v, n) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    if (e < -2 || e >= 5) {
      let m = +(v / Math.pow(10, e)).toFixed(n - 1);
      if (Math.abs(m) >= 10) { m /= 10; e++; }
      return `${fmt(m, n - 1)}${NB}×${NB}10<sup>${String(e).replace('-', MOINS)}</sup>`;
    }
    return fmt(+v.toPrecision(n), Math.max(0, n - 1 - e));
  }

  // signe à écrire devant v arrondi à n chiffres significatifs : « ≈ » si l'arrondi change la valeur
  const egal = (v, n) => (Math.abs(+v.toPrecision(n) - v) > 1e-9 * Math.abs(v) ? '≈' : '=');
  /* ============================================================
     FORMULES CHIMIQUES
     ============================================================ */
  // masses atomiques (g/mol), valeurs des énoncés (comme rappels-chimie)
  const MA = { H: 1.0, N: 14.0, O: 16.0, Na: 23.0, Mg: 24.3, Al: 27.0, P: 31.0, S: 32.1, Cl: 35.5,
    K: 39.1, Ca: 40.1, Cr: 52.0, Mn: 54.9, Fe: 55.8, Cu: 63.5 };
  // atomes d'une formule, parenthèses comprises : 'Al2(SO4)3' → { Al: 2, S: 3, O: 12 }
  function atomes(formule) {
    const t = String(formule).split('^')[0];
    let i = 0;
    function groupe() {
      const r = {};
      while (i < t.length && t[i] !== ')') {
        let sous;
        if (t[i] === '(') { i++; sous = groupe(); i++; }
        else {
          const m = /^[A-Z][a-z]?/.exec(t.slice(i));
          if (!m) { i++; continue; }
          sous = { [m[0]]: 1 }; i += m[0].length;
        }
        const n = /^\d+/.exec(t.slice(i));
        const k = n ? +n[0] : 1;
        if (n) i += n[0].length;
        Object.keys(sous).forEach(e => { r[e] = (r[e] || 0) + sous[e] * k; });
      }
      return r;
    }
    return groupe();
  }
  const masseMolaire = F => { const a = atomes(F); return Object.keys(a).reduce((t, e) => t + a[e] * MA[e], 0); };
  // calcul écrit de M : « 63,5 + 2 × 35,5 »
  const detailM = F => { const a = atomes(F); return Object.keys(a).map(e => (a[e] > 1 ? `${a[e]}${NB}×${NB}` : '') + fmt(MA[e], 1)).join(' + '); };
  // charge d'un ion : 'SO4^2-' → −2 ; 'Na^+' → 1
  function charge(x) {
    const c = String(x).split('^')[1];
    if (!c) return 0;
    const n = parseInt(c, 10) || 1;
    return /-/.test(c) ? -n : n;
  }
  // formule en HTML : chiffres en indice, charge en exposant ('Cu^2+' → Cu²⁺)
  function f(x) {
    const [corps, ch] = String(x).split('^');
    return corps.replace(/(\d+)/g, '<sub>$1</sub>') + (ch ? `<sup>${ch.replace('-', MOINS)}</sup>` : '');
  }
  // formule en caractères Unicode (liste déroulante, textes SVG, lecteurs d'écran)
  const IND = '₀₁₂₃₄₅₆₇₈₉', EXP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
  function uni(x) {
    const [corps, ch] = String(x).split('^');
    return corps.replace(/\d/g, d => IND[d]) + (ch ? ch.replace(/./g, c => EXP[c] || c) : '');
  }
  // fraction : trait de la longueur du plus long des deux termes (classe som-fr de assets/sommaire.css)
  const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
  /* Calcul écrit une étape par ligne (repris de rappels-chimie, RC.demo) : une ligne qui commence
     par « = », « ⟺ » ou « ≈ » est décalée ; une ligne qui commence par « > » est un commentaire. */
  const demo = lignes => `<div class="ds-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="ds-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|≈)/.test(t) ? `<p class="ds-demo-suite">${t}</p>` : `<p>${t}</p>`;
  }).join('')}</div>`;

  /* ============================================================
     BANQUE DE SOLIDES IONIQUES : formule, nom, ions [formule, nombre stœchiométrique]
     (cation en premier ; rangés par nombres stœchiométriques pour la liste)
     ============================================================ */
  const SOLIDES = [
    ['NaCl', 'chlorure de sodium', [['Na^+', 1], ['Cl^-', 1]]],
    ['KCl', 'chlorure de potassium', [['K^+', 1], ['Cl^-', 1]]],
    ['NaOH', 'hydroxyde de sodium', [['Na^+', 1], ['HO^-', 1]]],
    ['KMnO4', 'permanganate de potassium', [['K^+', 1], ['MnO4^-', 1]]],
    ['CuSO4', 'sulfate de cuivre (II)', [['Cu^2+', 1], ['SO4^2-', 1]]],
    ['CuCl2', 'chlorure de cuivre (II)', [['Cu^2+', 1], ['Cl^-', 2]]],
    ['MgCl2', 'chlorure de magnésium', [['Mg^2+', 1], ['Cl^-', 2]]],
    ['CaCl2', 'chlorure de calcium', [['Ca^2+', 1], ['Cl^-', 2]]],
    ['FeCl2', 'chlorure de fer (II)', [['Fe^2+', 1], ['Cl^-', 2]]],
    ['Na2SO4', 'sulfate de sodium', [['Na^+', 2], ['SO4^2-', 1]]],
    ['(NH4)2SO4', 'sulfate d\'ammonium', [['NH4^+', 2], ['SO4^2-', 1]]],
    ['K2Cr2O7', 'dichromate de potassium', [['K^+', 2], ['Cr2O7^2-', 1]]],
    ['FeCl3', 'chlorure de fer (III)', [['Fe^3+', 1], ['Cl^-', 3]]],
    ['Na3PO4', 'phosphate de sodium', [['Na^+', 3], ['PO4^3-', 1]]],
    ['Al2(SO4)3', 'sulfate d\'aluminium', [['Al^3+', 2], ['SO4^2-', 3]]],
    ['Fe2(SO4)3', 'sulfate de fer (III)', [['Fe^3+', 2], ['SO4^2-', 3]]],
  ].map(([F, nom, ions]) => ({ F, nom, ions: ions.map(([x, n]) => ({ x, n })), M: +masseMolaire(F).toFixed(1) }));
  const trouver = F => SOLIDES.find(S => S.F === F) || SOLIDES[5];
  const pluriel = (n, mot) => `${mot}${n > 1 ? 's' : ''}`;
  // groupe de la liste : « 1 cation pour 2 anions »
  const groupe = S => `${S.ions[0].n} ${pluriel(S.ions[0].n, 'cation')} pour ${S.ions[1].n} ${pluriel(S.ions[1].n, 'anion')}`;
  // ion « mal formé » : le nombre d'ions écrit en indice (Cl₂⁻ au lieu de 2 Cl⁻)
  function malForme(ion) {
    const [corps, ch] = ion.x.split('^');
    return /\d/.test(corps) ? `(${corps})${ion.n}^${ch}` : `${corps}${ion.n}^${ch}`;
  }
  // flèche de la dissolution, H₂O écrit au-dessus (l'eau n'est pas un réactif)
  const FLECHE = '<span class="ds-fl"><small>H<sub>2</sub>O</small>→</span>';
  // équation de dissolution en HTML
  const equation = S => `${f(S.F)}(s) ${FLECHE} ${S.ions.map(i => `${i.n > 1 ? i.n + ' ' : ''}${f(i.x)}(aq)`).join(' + ')}`;
  // ions proposés quand la classe écrit l'équation : tous les cations, puis tous les anions de la banque (par charge)
  const parCharge = t => [...new Set(t)].sort((a, b) => Math.abs(charge(a)) - Math.abs(charge(b)));
  const CATIONS = parCharge(SOLIDES.map(S => S.ions[0].x));
  const ANIONS = parCharge(SOLIDES.map(S => S.ions[1].x));

  /* ============================================================
     IONS DESSINÉS (SVG) : nom en grand dans la boule, chiffres en indice,
     charge en exposant (tspan décalés, pas de caractères Unicode trop petits)
     ============================================================ */
  // largeur approchée du nom (en px) pour une taille de police T
  function largeurNom(x, T) {
    const [corps, ch] = x.split('^');
    let l = 0;
    corps.replace(/(\d+)|([^\d]+)/g, (m, d, lettres) => {
      if (d) l += d.length * .42 * T;
      else for (const c of lettres) l += (/[lI]/.test(c) ? .28 : /[A-Z]/.test(c) ? .68 : .55) * T;
    });
    return l + (ch ? ch.length * .42 * T : 0);
  }
  // taille de la police et rayon de la boule d'un ion (échelle e : 1 dans le bécher)
  function taille(x, e) {
    const T = largeurNom(x, 25) > 64 ? 21 : 25;
    return { T: T * e, r: Math.max(29, largeurNom(x, T) / 2 + 9) * e };
  }
  // nom d'un ion en tspan : indice décalé vers le bas, exposant vers le haut
  function texteIon(x, T) {
    const seg = [];
    const [corps, ch] = x.split('^');
    corps.replace(/(\d+)|([^\d]+)/g, (m, d, l) => { seg.push(d ? { t: d, k: 'ind' } : { t: l, k: '' }); });
    if (ch) seg.push({ t: ch.replace('-', MOINS), k: 'exp' });
    let pos = 0, h = '';
    seg.forEach(s => {
      const cible = s.k === 'ind' ? .3 * T : s.k === 'exp' ? -.45 * T : 0;
      const dy = cible - pos;
      pos = cible;
      h += `<tspan${dy ? ` dy="${dy.toFixed(1)}"` : ''}${s.k ? ` font-size="${(.7 * T).toFixed(1)}"` : ''}>${s.t}</tspan>`;
    });
    return h;
  }
  // une boule d'ion centrée en (0, 0)
  const bouleSVG = (x, t) => `<circle r="${t.r.toFixed(1)}"/><text text-anchor="middle" y="${(.36 * t.T).toFixed(1)}" font-size="${t.T.toFixed(1)}">${texteIon(x, t.T)}</text>`;
  const cl = x => (charge(x) > 0 ? 'pos' : 'neg');
  // ions d'une unité, dans l'ordre où ils sont côte à côte : l'ion le moins nombreux au milieu
  function sequenceUnite(S) {
    const [a, b] = S.ions[0].n >= S.ions[1].n ? [S.ions[0], S.ions[1]] : [S.ions[1], S.ions[0]];
    if (a.n === b.n) return S.ions.map(i => i.x);          // 1 et 1
    if (b.n === 1) {                                       // 2 ou 3 ions identiques autour d'un ion
      const t = Array(a.n).fill(a.x);
      t.splice(Math.floor(a.n / 2), 0, b.x);
      return t;
    }
    const t = [];                                          // 3 et 2 : alternés
    for (let k = 0; k < a.n; k++) { t.push(a.x); if (k < b.n) t.push(b.x); }
    return t;
  }
  // petite unité (ou petits ions) dessinée sous l'équation, en ligne, échelle e
  function pictoSVG(liste, e, entouree) {
    const ts = liste.map(x => taille(x, e)), ecart = entouree ? 0 : 8 * e;
    const l = ts.reduce((s, t) => s + 2 * t.r, 0) + ecart * (liste.length - 1), h = 2 * Math.max(...ts.map(t => t.r));
    let x = 6, g = '';
    liste.forEach((ion, k) => { x += ts[k].r; g += `<g class="ds-ion ${cl(ion)}" transform="translate(${x.toFixed(1)} ${(h / 2 + 6).toFixed(1)})">${bouleSVG(ion, ts[k])}</g>`; x += ts[k].r + ecart; });
    const cadre = entouree ? `<rect class="ds-u-cadre" x="2" y="2" width="${(l + 8).toFixed(1)}" height="${(h + 8).toFixed(1)}" rx="${(h / 2 + 4).toFixed(1)}"/>` : '';
    return `<svg class="ds-picto" viewBox="0 0 ${(l + 12).toFixed(1)} ${(h + 12).toFixed(1)}" width="${(l + 12).toFixed(1)}" height="${(h + 12).toFixed(1)}" aria-hidden="true">${cadre}${g}</svg>`;
  }

  /* ============================================================
     LE SIMULATEUR
     ============================================================ */
  const zone = document.getElementById('ds-zone');
  // valeurs proposées : concentrations (mol/L), masses (g), volumes de fiole jaugée (mL)
  const C_VALS = [0.010, 0.020, 0.025, 0.050, 0.10, 0.15, 0.20, 0.25, 0.30, 0.40, 0.50, 1.0];
  const M_VALS = [0.50, 1.00, 1.50, 2.00, 2.50, 3.00, 4.00, 5.00, 10.0];
  const V_VALS = [50.0, 100.0, 200.0, 250.0, 500.0, 1000.0];
  // durées (ms) : sortie d'une unité hors du solide, séparation des ions, décalage entre ions, pause entre unités
  const DA = 1100, DB = 2300, ECART = 180, PAUSE = 900;
  const AGIT = 7;                          // amplitude de l'agitation des ions en solution (unités du dessin)
  const tel = matchMedia('(max-width: 599px)');   // téléphone : dessin plus étroit, donc plus gros à l'écran
  let L = 1000, FOND = 486;                // largeur du dessin et bas intérieur du bécher (1000 × 500, téléphone : 600 × 470)

  let s = null;                            // solide choisi
  let ions = [], unites = [], faites = 0, enCours = null, lecture = false, prochain = 0;
  let haut = 0, box = null;                // haut du solide, cadre du solide restant
  let cache = true;                        // réponses masquées : la classe écrit l'équation et choisit les formules
  const eqm = { ions: [null, null], coefs: [1, 1], ok: false, msg: '' };   // équation en cours d'écriture
  const formules = {};                     // formules choisies dans les calculs (clé : mode et grandeur)
  /* Solides dont l'équation a été trouvée sans « Afficher la réponse » : gardés avec la progression de l'application
     (clé « dissolution-progression » de assets/sommaire.js, champ « solides ») */
  const CLE = 'dissolution-progression';
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
  let reussis = lire().solides || {};
  function noterReussi(F) {
    reussis[F] = true;
    const p = lire(); p.solides = Object.assign(p.solides || {}, reussis);
    try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (e) { /* stockage indisponible : compteur de la séance seulement */ }
    majCompteur();
  }
  // compteur et ✓ devant chaque solide réussi dans la liste
  function majCompteur() {
    const n = SOLIDES.filter(S => reussis[S.F]).length;
    $('compte').innerHTML = `Équations justes sans aide${NB}: <b>${n}${NB}/${NB}${SOLIDES.length}</b>`;
    $('sel').querySelectorAll('option').forEach(o => { o.textContent = (reussis[o.value] ? '✓ ' : '') + o.dataset.t; });
  }
  const donnee = { mode: 'c', c: 4, m: 3, V: 1, ion: 4 };   // indices dans les listes de valeurs

  zone.innerHTML = `<div class="ds-sim">
    <section class="er-card ds-scene" aria-label="Animation et équation de dissolution">
      <div class="ds-tete">
        <label class="ds-choix"><span class="ds-choix-t">Solide ionique</span>
          <select data-a="sel">${(() => {
            const g = [];
            SOLIDES.forEach(S => { let G = g.find(x => x.nom === groupe(S)); if (!G) g.push(G = { nom: groupe(S), liste: [] }); G.liste.push(S); });
            return g.map(G => `<optgroup label="${G.nom}">${G.liste.map(S => `<option value="${S.F}" data-t="${uni(S.F)}${NB}: ${S.nom}">${uni(S.F)}${NB}: ${S.nom}</option>`).join('')}</optgroup>`).join('');
          })()}</select></label>
        <button type="button" class="btn-small ds-masquer" data-a="masq" aria-pressed="true">Afficher les réponses</button>
        <p class="ds-compte" data-a="compte" aria-live="polite"></p>
      </div>
      <div class="ds-fig"><svg viewBox="0 0 1000 500" data-a="svg" role="img"></svg></div>
      <div class="ds-cmd">
        <button type="button" class="btn-primary" data-a="lire">▶ Lecture</button>
        <button type="button" class="btn-secondary" data-a="pas"></button>
        <button type="button" class="btn-small" data-a="zero">↺ Recommencer</button>
        <span class="ds-sr" data-a="annonce" aria-live="polite"></span>
      </div>
      <div class="ds-eq" data-a="eq"></div>
    </section>
    <aside class="er-card ds-panneau" aria-label="Calculs et bilan">
      <div class="ds-onglets" role="tablist">
        <button type="button" role="tab" data-o="calc" aria-selected="true">Calculs</button>
        <button type="button" role="tab" data-o="bilan" aria-selected="false">Bilan</button>
      </div>
      <div class="ds-p-corps">
        <section class="ds-sec" data-s="calc">
          <div class="ds-bloc"><p class="ds-lab">Donnée de départ</p><div class="ds-seg" role="group" aria-label="Donnée de départ" data-a="modes"></div><div data-a="donnees"></div></div>
          <div class="ds-bloc"><p class="ds-lab">Calcul</p><div data-a="calcul"></div></div>
          <div class="callout-accent ds-piege" data-a="piege"></div>
        </section>
        <section class="ds-sec ds-bilan" data-s="bilan" hidden></section>
      </div>
    </aside>
  </div>`;
  const $ = a => zone.querySelector(`[data-a="${a}"]`);
  const svg = $('svg');

  /* ---------- Préparation : le solide (unités côte à côte) et les places dans l'eau ---------- */
  function preparer() {
    const seq = sequenceUnite(s);
    const T = {};
    const grand = seq.length >= 5;                                // 5 ions par unité : ions un peu plus petits
    s.ions.forEach(i => { T[i.x] = taille(i.x, grand ? .88 : 1); });
    const petit = tel.matches;
    L = petit ? 600 : 1000; FOND = petit ? 456 : 486;
    const nbU = petit ? (seq.length === 2 ? 4 : 3) : grand ? 4 : seq.length === 4 ? 5 : 6;   // nombre d'unités du solide
    const lU = seq.reduce((t, x) => t + 2 * T[x].r, 0), hU = 2 * Math.max(...seq.map(x => T[x].r)), GAP = 8;
    const maxRang = Math.max(1, Math.floor((L - (petit ? 220 : 300) + GAP) / (lU + GAP)));
    const nbRangs = Math.ceil(nbU / maxRang), parRang = Math.ceil(nbU / nbRangs);
    unites = []; ions = []; faites = 0; enCours = null;
    // rangées du bas (pleines) vers le haut ; une rangée sur deux, l'unité est retournée (ions alternés)
    for (let r = 0, u = 0; u < nbU; r++) {
      const n = Math.min(parRang, nbU - u), lR = n * lU + (n - 1) * GAP, cy = FOND - hU / 2 - r * (hU + GAP);
      for (let k = 0; k < n; k++, u++) {
        let x = L / 2 - lR / 2 + k * (lU + GAP);
        const U = { n: u, rang: r, k, nb: n, x, y: cy - hU / 2, l: lU, h: hU, ions: [], etat: 'solide' };
        (r % 2 ? seq.slice().reverse() : seq).forEach(fx => {
          const t = T[fx], ion = { x: fx, t, r: t.r, u: U, cx: x + t.r, cy, etat: 'solide' };
          ion.px = ion.cx; ion.py = ion.cy; x += 2 * t.r;
          U.ions.push(ion); ions.push(ion);
        });
        unites.push(U);
      }
    }
    // ordre de dissolution : rangée du haut d'abord, en partant des bords
    const cleOrdre = U => (100 - U.rang) * 100 + Math.min(U.k, U.nb - 1 - U.k) * 2 + (U.k > (U.nb - 1) / 2 ? 1 : 0);
    unites.slice().sort((a, b) => cleOrdre(a) - cleOrdre(b)).forEach((U, o) => { U.ordre = o; });
    haut = Math.min(...unites.map(U => U.y));
    const gauche = Math.min(...unites.map(U => U.x)), droite = Math.max(...unites.map(U => U.x + U.l));
    // places dans l'eau : loin du solide (bien séparé), sans chevauchement, tirées au hasard
    const ex = petit ? { x1: gauche - 12, x2: droite + 12, y1: haut - 44 } : { x1: gauche - 60, x2: droite + 60, y1: haut - 70 };
    const placees = [];
    let marge = 30;
    const melange = ions.slice().sort(() => Math.random() - .5);
    for (let essai = 0; essai < 12; essai++) {
      placees.length = 0;
      const ok = melange.every(i => {
        for (let n = 0; n < 3000; n++) {
          const x = 44 + i.r + Math.random() * (L - 88 - 2 * i.r), y = 82 + i.r + Math.random() * (FOND - 8 - 82 - 2 * i.r);
          if (x + i.r > ex.x1 && x - i.r < ex.x2 && y + i.r > ex.y1) continue;
          if (placees.some(p => Math.hypot(p.x - x, p.y - y) < p.r + i.r + marge)) continue;
          placees.push({ x, y, r: i.r, ion: i });
          return true;
        }
        return false;
      });
      if (ok) break;
      marge -= 4;
    }
    placees.forEach(p => { p.ion.fx = p.x; p.ion.fy = p.y; });
    ions.forEach(i => {
      if (i.fx == null) { i.fx = 100 + Math.random() * (L - 200); i.fy = 120; }
      // agitation : deux sinusoïdes par direction, fréquences et phases au hasard
      i.ag = [0, 1, 2, 3].map(() => ({ w: .9 + Math.random() * 1.6, p: Math.random() * 6.3 }));
    });
    dessiner();
  }

  /* ---------- Dessin du bécher, du solide et des ions ---------- */
  function dessiner() {
    svg.setAttribute('aria-label', `Bécher d'eau : au fond, le solide ${uni(s.F)} ; ses ions se détachent et se dispersent dans l'eau`);
    const D = L - 28, B = FOND + 8;                               // bords droit et bas du bécher
    svg.setAttribute('viewBox', `0 0 ${L} ${FOND + 14}`);
    svg.innerHTML = `<path class="ds-becher" d="M28 6 L28 ${B - 14} Q28 ${B} 42 ${B} L${D - 14} ${B} Q${D} ${B} ${D} ${B - 14} L${D} 6"/>
      <rect class="ds-eau" x="30" y="62" width="${L - 60}" height="${B - 64}" rx="10"/><line class="ds-surface" x1="30" y1="62" x2="${L - 30}" y2="62"/>
      <text class="ds-leg" x="46" y="46">${L < 1000 ? "Dans l'eau (aq)" : "Solution : ions dispersés dans l'eau (aq)"}</text>
      <text class="ds-leg ds-leg-reste" x="${L - 46}" y="46" text-anchor="end" data-a="reste"></text>
      <rect class="ds-tas" data-a="tas" rx="18"/>
      <text class="ds-leg-sol" data-a="legSol" x="${L / 2}" text-anchor="middle">Solide ${uni(s.F)}(s)</text>
      ${unites.map(U => `<g class="ds-unite" data-u="${U.n}"><rect class="ds-u-cadre" x="${(U.x - 5).toFixed(1)}" y="${(U.y - 5).toFixed(1)}" width="${(U.l + 10).toFixed(1)}" height="${(U.h + 10).toFixed(1)}" rx="${(U.h / 2 + 5).toFixed(1)}"/>
        <text class="ds-u-lab" x="${(U.x + U.l / 2).toFixed(1)}" y="${(U.y - 14).toFixed(1)}" text-anchor="middle">1 ${uni(s.F)}</text></g>`).join('')}
      ${ions.map((i, n) => `<g class="ds-ion ${cl(i.x)}" data-i="${n}" transform="translate(${i.px.toFixed(1)} ${i.py.toFixed(1)})">${bouleSVG(i.x, i.t)}</g>`).join('')}`;
    ions.forEach((i, n) => { i.el = svg.querySelector(`[data-i="${n}"]`); });
    unites.forEach(U => { U.el = svg.querySelector(`[data-u="${U.n}"]`); });
    majSolide();
  }
  // cadre du solide restant, légende, unité suivante mise en valeur
  function majSolide() {
    const reste = unites.filter(U => U.etat === 'solide');
    const tas = $('tas'), leg = $('legSol');
    if (reste.length) {
      const x1 = Math.min(...reste.map(U => U.x)) - 14, x2 = Math.max(...reste.map(U => U.x + U.l)) + 14, y1 = Math.min(...reste.map(U => U.y)) - 14;
      tas.setAttribute('x', x1.toFixed(1)); tas.setAttribute('y', y1.toFixed(1));
      tas.setAttribute('width', (x2 - x1).toFixed(1)); tas.setAttribute('height', (FOND + 4 - y1).toFixed(1));
      leg.setAttribute('y', (y1 - 12).toFixed(1));
      tas.style.display = leg.style.display = '';
    } else tas.style.display = leg.style.display = 'none';
    const suiv = suivante();
    unites.forEach(U => U.el.classList.toggle('suivante', U === suiv && !enCours));
    $('reste').textContent = reste.length ? `Dans le solide${NB}: ${reste.length} ${uni(s.F)}` : 'Tout le solide est dissous';
  }
  const suivante = () => unites.filter(U => U.etat === 'solide').sort((a, b) => a.ordre - b.ordre)[0] || null;

  /* ---------- Animation : une unité quitte le solide, puis ses ions se séparent ---------- */
  const lisse = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const borne = t => Math.max(0, Math.min(1, t));
  // agitation d'un ion en solution à l'instant t (s)
  function agitation(i, t) {
    if (reduit()) return [0, 0];
    const a = i.ag;
    return [AGIT * (Math.sin(a[0].w * t + a[0].p) + .5 * Math.sin(a[1].w * 1.7 * t + a[1].p)) / 1.5,
      AGIT * (Math.sin(a[2].w * t + a[2].p) + .5 * Math.sin(a[3].w * 1.7 * t + a[3].p)) / 1.5];
  }
  function lancer(t) {
    const U = suivante();
    if (!U || enCours) return;
    U.etat = 'part';
    // l'unité monte au-dessus du solide, ses ions encore côte à côte
    enCours = { U, t0: t, monte: U.y - haut + U.h + 46 };
    U.el.classList.add('part');
    majSolide(); boutons();
  }
  function placer(i, x, y) { i.px = x; i.py = y; i.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  function boucle(ms) {
    const t = ms / 1000;
    // ions déjà dispersés : ils s'agitent sans cesse
    ions.forEach(i => {
      if (i.etat !== 'libre') return;
      const a = agitation(i, t), k = borne((ms - i.tArr) / 700);
      placer(i, i.fx + a[0] * k, i.fy + a[1] * k);
    });
    if (enCours) {
      const { U, t0, monte } = enCours, d = reduit() ? 1e9 : ms - t0;
      const eA = lisse(borne(d / DA)), dy = -monte * eA;
      U.el.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
      let fin = true;
      U.ions.forEach((i, k) => {
        const e = lisse(borne((d - DA - k * ECART) / DB));
        if (e < 1) fin = false;
        const a = agitation(i, t), x0 = i.cx, y0 = i.cy + dy;
        placer(i, x0 + (i.fx + a[0] * e - x0) * e, y0 + (i.fy + a[1] * e - y0) * e);
      });
      // le cadre de l'unité s'efface quand les ions se séparent
      U.el.style.opacity = (1 - borne((d - DA) / (DB * .45))).toFixed(3);
      if (fin) {
        U.etat = 'dissous';
        U.ions.forEach(i => { i.etat = 'libre'; i.tArr = ms - 700; });
        enCours = null; faites++;
        prochain = ms + PAUSE;
        if (faites >= unites.length) lecture = false;
        majSolide(); rendreEq(); boutons(); annoncer();
      }
    } else if (lecture && ms >= prochain) lancer(ms);
    requestAnimationFrame(boucle);
  }
  function annoncer() {
    $('annonce').textContent = `${faites} ${uni(s.F)} dissous${NB}: ` + s.ions.map(i => `${faites * i.n} ${pluriel(faites * i.n, 'ion')} ${uni(i.x)}`).join(' et ') + '.';
  }
  function boutons() {
    const fini = faites >= unites.length;
    $('lire').textContent = lecture ? '⏸ Pause' : fini ? '↺ Revoir' : '▶ Lecture';
    $('pas').innerHTML = `Dissoudre 1 ${f(s.F)}`;
    $('pas').disabled = fini || !!enCours;
  }
  $('lire').onclick = () => {
    if (faites >= unites.length) { preparer(); rendreEq(); lecture = true; prochain = performance.now() + 500; }
    else { lecture = !lecture; if (lecture) prochain = 0; }
    boutons();
  };
  $('pas').onclick = () => { lecture = false; lancer(performance.now()); boutons(); };
  $('zero').onclick = () => { lecture = false; preparer(); rendreEq(); boutons(); annoncer(); };

  /* ---------- Réponses masquées : la classe écrit l'équation et choisit les formules ---------- */
  // liste de choix (ions ou formules) qui s'ouvre près du « ? » touché
  const pop = document.createElement('div');
  pop.className = 'ds-pop'; pop.hidden = true; pop.setAttribute('role', 'dialog');
  zone.appendChild(pop);
  let popBouton = null, popRetour = null;
  function ouvrirListe(b, titre, options, retour) {
    popBouton = b; popRetour = retour;
    pop.innerHTML = `<p class="ds-pop-t">${titre}</p><div class="ds-pop-l">${options.map(o => `<button type="button" data-p="${o.v}">${o.h}</button>`).join('')}</div>`;
    pop.hidden = false;
    placerListe();
    pop.querySelector('button').focus({ preventScroll: true });
  }
  // sous le bouton, ou au-dessus s'il n'y a pas la place ; jamais hors de l'écran
  function placerListe() {
    if (pop.hidden || !popBouton) return;
    if (!popBouton.isConnected) { fermerListe(false); return; }
    const r = popBouton.getBoundingClientRect(), p = pop.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { fermerListe(false); return; }   // bouton sorti de l'écran
    const x = Math.max(8, Math.min(r.left + r.width / 2 - p.width / 2, innerWidth - p.width - 8));
    let y = r.bottom + 8;
    if (y + p.height > innerHeight - 8) y = Math.max(8, r.top - 8 - p.height);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function fermerListe(rendre) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (rendre && popBouton && popBouton.isConnected) popBouton.focus({ preventScroll: true });
    popBouton = popRetour = null;
  }
  pop.addEventListener('click', e => {
    const o = e.target.closest('[data-p]');
    if (!o) return;
    const r = popRetour;
    fermerListe(false); r(o.dataset.p);
  });
  // fermeture : toucher ailleurs, Échap, changement de taille ; la liste suit son bouton quand la page défile
  document.addEventListener('pointerdown', e => {
    if (!pop.hidden && !pop.contains(e.target) && !(popBouton && popBouton.contains(e.target))) fermerListe(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerListe(true); });
  addEventListener('scroll', placerListe, true);
  addEventListener('resize', () => fermerListe(false));
  // un même « ? » ouvre et ferme sa liste
  function basculerListe(b, titre, options, retour) {
    if (!pop.hidden && popBouton === b) fermerListe(false);
    else ouvrirListe(b, titre, options, retour);
  }

  // tout est à refaire : nouveau solide, réponses masquées ou affichées
  function remettre() {
    Object.assign(eqm, { ions: [null, null], coefs: [1, 1], ok: false, trouvee: false, msg: '' });
    Object.keys(formules).forEach(k => delete formules[k]);
    fermerListe(false);
  }
  $('masq').onclick = () => {
    cache = !cache; remettre();
    $('masq').setAttribute('aria-pressed', String(cache));
    $('masq').textContent = cache ? 'Afficher les réponses' : 'Masquer les réponses';
    rendreEq(); rendreCalc();
  };

  /* ---------- Équation écrite par la classe : contrôle des ions, des atomes et des charges ---------- */
  const corps = x => String(x).split('^')[0];
  const signe = n => (n > 0 ? '+' : MOINS) + Math.abs(n);
  function verifierEq() {
    const [a, b] = eqm.ions;
    if (!a || !b) return { ok: false, msg: `Choisis les deux ions${NB}: touche chaque «${NB}?${NB}».` };
    // les ions choisis sont-ils ceux du solide ?
    const faux = [];
    eqm.ions.forEach((x, k) => {
      const bon = s.ions[k].x;
      if (x === bon) return;
      if (corps(x) === corps(bon)) faux.push(`${f(x)}${NB}: les atomes conviennent, mais pas la charge. Le solide ${f(s.F)} est électriquement neutre${NB}: les charges de ses cations compensent celles de ses anions.`);
      else faux.push(`${f(x)} ne provient pas de ${f(s.F)}${NB}: ses atomes ne sont pas tous dans la formule du solide.`);
    });
    if (faux.length) return { ok: false, msg: faux.join('<br>') };
    // conservation des atomes, élément par élément
    const gauche = atomes(s.F), droite = {};
    s.ions.forEach((i, k) => { const t = atomes(i.x); Object.keys(t).forEach(e => { droite[e] = (droite[e] || 0) + eqm.coefs[k] * t[e]; }); });
    const diff = Object.keys(gauche).filter(e => gauche[e] !== droite[e]);
    if (!diff.length) return { ok: true, msg: '' };
    const q = s.ions.reduce((t, i, k) => t + eqm.coefs[k] * charge(i.x), 0);
    return { ok: false, msg: `Les atomes ne se conservent pas${NB}: ` + diff.map(e => `${e}, ${gauche[e]} à gauche et ${droite[e]} à droite`).join(NB + '; ') +
      `.<br>Charges à droite${NB}: ${s.ions.map((i, k) => `${eqm.coefs[k]} × (${signe(charge(i.x))})`).join(' + ')} = ${q === 0 ? '0' : signe(q)}${q ? ', au lieu de 0 pour le solide' : ''}.` };
  }
  $('eq').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ion != null) {
      const k = +b.dataset.ion, liste = k ? ANIONS : CATIONS;
      basculerListe(b, k ? 'Anion (ion négatif)' : 'Cation (ion positif)', liste.map(x => ({ v: x, h: f(x) })), v => {
        eqm.ions[k] = v; eqm.msg = '';
        rendreEq(); garderFocus($('eq'), `[data-ion="${k}"]`);
      });
    } else if (b.dataset.cf != null) {
      const k = +b.dataset.cf, d = +b.dataset.d;
      eqm.coefs[k] = Math.max(1, Math.min(4, eqm.coefs[k] + d)); eqm.msg = '';
      rendreEq(); garderFocus($('eq'), `[data-cf="${k}"][data-d="${d}"]`);
    } else if (b.dataset.e === 'verif') {
      const r = verifierEq();
      eqm.ok = r.ok; eqm.trouvee = r.ok; eqm.msg = r.msg;
      if (r.ok) noterReussi(s.F);
      rendreEq(); garderFocus($('eq'), '[data-e="verif"]');
    } else if (b.dataset.e === 'rep') {
      Object.assign(eqm, { ions: s.ions.map(i => i.x), coefs: s.ions.map(i => i.n), ok: true, trouvee: false, msg: '' });
      rendreEq();
    }
  });

  /* ---------- Équation en bas : équation, entités pour 1 unité, entités dissoutes ---------- */
  function rendreEq() {
    const coef = n => `<span class="ds-coef${n === 1 ? ' un' : ''}"${n === 1 ? ' title="Nombre stœchiométrique 1 : on ne l\'écrit pas d\'habitude"' : ''}>${n}</span>`;
    const ecrire = cache && !eqm.ok;                     // la classe écrit l'équation
    const ion = k => {
      const i = s.ions[k];
      if (ecrire) {
        const x = eqm.ions[k], n = eqm.coefs[k];
        return {
          eq: `<span class="ds-cf" role="group" aria-label="Nombre stœchiométrique ${k ? 'de l\'anion' : 'du cation'}">
              <button type="button" data-cf="${k}" data-d="1" aria-label="Augmenter"${n >= 4 ? ' disabled' : ''}>▲</button><b>${n}</b>
              <button type="button" data-cf="${k}" data-d="-1" aria-label="Diminuer"${n <= 1 ? ' disabled' : ''}>▼</button></span>
            <button type="button" class="ds-q${x ? ' rempli' : ''}" data-ion="${k}" aria-label="Choisir ${k ? 'l\'anion' : 'le cation'}">${x ? f(x) : '?'}</button><span class="ds-esp">(aq)</span>`,
          picto: '<span class="ds-cache">?</span>',
          nb: '<span class="ds-cache">?</span>',
        };
      }
      return {
        eq: `${coef(i.n)}<span class="ds-esp">${f(i.x)}(aq)</span>`,
        picto: pictoSVG(Array(i.n).fill(i.x), .62, false),
        nb: `<span><b>${faites * i.n}</b>${NB}${f(i.x)}${i.n > 1 && faites ? `<small> = ${i.n} × ${faites}</small>` : ''}</span>`,
      };
    };
    const a = ion(0), b = ion(1);
    $('eq').innerHTML = `<div class="ds-eq-g">
      <span class="ds-eq-lab">Équation</span>
      <span class="ds-eq-c"><span class="ds-esp">${f(s.F)}(s)</span></span>${FLECHE}
      <span class="ds-eq-c">${a.eq}</span><span class="ds-plus">+</span><span class="ds-eq-c">${b.eq}</span>
      <span class="ds-eq-lab">Pour 1 <span class="ds-nt">${f(s.F)}</span></span>
      <span class="ds-eq-c">${pictoSVG(sequenceUnite(s), .62, true)}</span><span class="ds-fl ds-fl-p">→</span>
      <span class="ds-eq-c">${a.picto}</span><span class="ds-plus">+</span><span class="ds-eq-c">${b.picto}</span>
      <span class="ds-eq-lab">Dissous</span>
      <span class="ds-eq-c ds-eq-nb"><span><b>${faites}</b>${NB}${f(s.F)}</span></span><span class="ds-fl ds-fl-p">→</span>
      <span class="ds-eq-c ds-eq-nb">${a.nb}</span><span class="ds-plus">+</span><span class="ds-eq-c ds-eq-nb">${b.nb}</span>
    </div>${ecrire ? `<div class="ds-eq-v">
      <button type="button" class="btn-primary" data-e="verif">Vérifier l'équation</button>
      <button type="button" class="btn-small" data-e="rep">Afficher la réponse</button>
      <p class="ds-eq-msg" aria-live="polite">${eqm.msg || 'Choisis les ions (touche les «' + NB + '?' + NB + '»), puis règle les nombres stœchiométriques avec ▲ et ▼.'}</p></div>`
      : cache && eqm.trouvee ? `<p class="ds-eq-msg ok" aria-live="polite">Équation juste${NB}: les atomes et les charges se conservent.</p>` : ''}`;
  }

  /* ---------- Calculs : à partir de c, de m et V, ou de la concentration d'un ion ---------- */
  function pas(cle, lab, valeur, unite) {
    return `<div class="ds-pas"><span class="ds-pas-lab">${lab}</span>
      <button type="button" data-g="${cle}" data-d="-1" aria-label="Diminuer">−</button>
      <span class="ds-pas-val"><b>${valeur}</b>${NB}${unite}</span>
      <button type="button" data-g="${cle}" data-d="1" aria-label="Augmenter">+</button></div>`;
  }
  // formule à choisir dans une liste (réponses masquées) ; diag : explication d'un mauvais choix
  let listes = {};
  function choix(cle, titre, options, juste, diag) {
    listes[cle] = { titre, options };
    const v = formules[cle], o = options.find(x => x.v === v);
    if (v === juste) return { ok: true, html: o.h, msg: '' };
    return {
      ok: false, msg: v ? diag(v) : '',
      html: `<button type="button" class="ds-q${o ? ' faux' : ''}" data-f="${cle}" aria-label="Choisir la formule">${o ? o.h : '?'}</button>`,
    };
  }
  function rendreCalc() {
    const cF = `c<sub>${f(s.F)}</sub>`, crochet = i => `[${f(i.x)}]`;
    const modes = [['c', cF], ['mV', 'm et V']].concat(s.ions.map((i, k) => ['i' + k, crochet(i)]));
    if (!modes.some(m => m[0] === donnee.mode)) donnee.mode = 'c';
    $('modes').innerHTML = modes.map(([id, nom]) => `<button type="button" data-m="${id}" aria-pressed="${donnee.mode === id}">${nom}</button>`).join('');
    listes = {};
    const L = [];
    let c, chiffres = 2, html, cTrouve = true, tout = true;
    // nombre stœchiométrique mis en valeur, comme dans l'équation
    const nb = i => `<span class="ds-coef${i.n === 1 ? ' un' : ''}">${i.n}</span>`;
    const res = v => `<span class="c">${v}${NB}mol/L</span>`;
    const diag = m => `> <span class="ds-diag">${m}</span>`;
    // question posée sur l'équation : un seul solide libère combien de ces ions ?
    const combien = i => `Regarde l'équation${NB}: un seul ${f(s.F)} libère combien d'ions ${f(i.x)}${NB}?`;
    if (donnee.mode === 'c') {
      c = C_VALS[donnee.c];
      html = pas('c', `${cF} =`, cs(c, 2), 'mol/L');
    } else if (donnee.mode === 'mV') {
      const m = M_VALS[donnee.m], V = V_VALS[donnee.V], Vl = V / 1000;
      chiffres = 3;
      c = +(m / (s.M * Vl)).toPrecision(3);
      html = pas('m', 'm =', fmt(m, m >= 10 ? 1 : 2), 'g') + pas('V', 'V =', fmt(V, 1), 'mL') +
        `<p class="ds-petit">M<sub>${f(s.F)}</sub> = ${detailM(s.F)} = ${fmt(s.M, 1)}${NB}g/mol</p>`;
      const ch = cache && choix('mV', `Formule de ${cF}`, [
        { v: 'mMV', h: fr('m', 'M × V') }, { v: 'mV', h: fr('m', 'V') }, { v: 'mxM', h: fr('m × M', 'V') }, { v: 'Mm', h: fr('M', 'm × V') },
      ], 'mMV', v => (v === 'mV'
        ? `${fr('m', 'V')} s'exprime en g/L${NB}: ce n'est pas une concentration en mol/L. Exprime d'abord la quantité de matière n<sub>${f(s.F)}</sub> à partir de m et de M.`
        : v === 'mxM' ? `Unités${NB}: g × g/mol / L ne donne pas des mol/L. Exprime d'abord la quantité de matière n<sub>${f(s.F)}</sub> à partir de m et de M.`
          : `Formule renversée${NB}: exprime d'abord la quantité de matière n<sub>${f(s.F)}</sub> à partir de m et de M, puis divise par le volume.`));
      if (ch && !ch.ok) {
        cTrouve = tout = false;
        L.push(`${cF} = ${ch.html}`, ch.msg && diag(ch.msg));
      } else L.push(`${cF} = ${fr(`n<sub>${f(s.F)}</sub>`, 'V<sub>solution</sub>')} = ${fr('m', 'M × V')}`,
        `= ${fr(fmt(m, m >= 10 ? 1 : 2), `${fmt(s.M, 1)} × ${fmt(Vl, 4)}`)}`, `≈ ${res(cs(c, 3))}`,
        `> V = ${fmt(V, 1)}${NB}mL = ${fmt(Vl, 4)}${NB}L (le volume en litres).`);
    } else {
      const k = +donnee.mode[1], i = s.ions[k], v = C_VALS[donnee.ion];
      c = +(v / i.n).toPrecision(2);
      html = pas('ion', `${crochet(i)} =`, cs(v, 2), 'mol/L');
      const ch = cache && choix('i' + k, `Formule de ${cF}`, [
        { v: '1', h: crochet(i) }, { v: '2', h: `2 × ${crochet(i)}` }, { v: '3', h: `3 × ${crochet(i)}` },
        { v: '/2', h: fr(crochet(i), 2) }, { v: '/3', h: fr(crochet(i), 3) },
      ], i.n === 1 ? '1' : '/' + i.n, x => (x === '2' || x === '3'
        ? `Il y a au moins autant d'ions ${f(i.x)} que de ${f(s.F)} dissous${NB}: ${cF} ne peut pas être plus grand que ${crochet(i)}.`
        : combien(i)));
      if (ch && !ch.ok) {
        cTrouve = tout = false;
        L.push(`${cF} = ${ch.html}`, ch.msg && diag(ch.msg));
      } else {
        L.push(`${crochet(i)} = ${nb(i)} × ${cF}`);
        if (i.n > 1) L.push(`⟺ ${cF} = ${fr(crochet(i), i.n)}`, `= ${fr(cs(v, 2), i.n)}`, `${egal(v / i.n, 2)} ${res(cs(c, 2))}`);
        else L.push(`⟺ ${cF} = ${crochet(i)}`, `= ${res(cs(c, 2))}`);
      }
    }
    $('donnees').innerHTML = html;
    // concentration de chaque ion : [ion] = nombre stœchiométrique × c
    s.ions.forEach((i, k) => {
      if (donnee.mode === 'i' + k) return;
      const ch = cache && choix(donnee.mode + ':i' + k, `Formule de ${crochet(i)}`, [
        { v: '1', h: cF }, { v: '2', h: `2 × ${cF}` }, { v: '3', h: `3 × ${cF}` }, { v: '/2', h: fr(cF, 2) }, { v: '/3', h: fr(cF, 3) },
      ], String(i.n), x => (x[0] === '/'
        ? `Il y a au moins autant d'ions ${f(i.x)} que de ${f(s.F)} dissous${NB}: ${crochet(i)} ne peut pas être plus petit que ${cF}.`
        : combien(i)));
      if (ch && !ch.ok) {
        tout = false;
        L.push(`${crochet(i)} = ${ch.html}`, ch.msg && diag(ch.msg));
      } else {
        L.push(`${crochet(i)} = ${nb(i)} × ${cF}`);
        // le calcul numérique se fait dès que la formule et la valeur de c sont connues
        if (cTrouve) L.push(`= ${i.n} × ${cs(c, chiffres)} ${egal(i.n * c, chiffres)} ${res(cs(i.n * c, chiffres))}`);
      }
    });
    // le lien avec l'animation : dans 1 L, des moles d'entités (ion donné au départ : sa valeur, pas celle recalculée avec c arrondie)
    if (tout)
      L.push(`> Dans 1${NB}L de solution${NB}: ${cs(c, chiffres)}${NB}mol de ${f(s.F)} dissous libèrent ${s.ions.map((i, k) => `${cs(donnee.mode === 'i' + k ? C_VALS[donnee.ion] : i.n * c, chiffres)}${NB}mol d'ions ${f(i.x)}`).join(' et ')}.`);
    $('calcul').innerHTML = demo(L);
    // à retenir : un seul solide libère tous ses ions (caché quand la classe cherche les formules)
    const plus = s.ions.find(i => i.n > 1);
    const libere = s.ions.map(i => `${i.n} ${pluriel(i.n, 'ion')} ${f(i.x)}`).join(' et ');
    $('piege').hidden = cache;
    $('piege').innerHTML = plus
      ? `<p><b class="cle-titre">Attention.</b> <b>Un seul</b> ${f(s.F)} libère ${libere}${NB}: les nombres de l'équation comptent des <b>entités</b> (ou des moles). Il y a ${plus.n} fois plus d'ions ${f(plus.x)} que de ${f(s.F)} dissous, donc ${crochet(plus)} = ${plus.n} × ${cF}.</p>`
      : `<p><b class="cle-titre">À remarquer.</b> Un seul ${f(s.F)} libère ${libere}${NB}: les deux ions ont la même concentration que le soluté apporté.</p>`;
  }
  $('modes').addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    donnee.mode = b.dataset.m;
    rendreCalc();
    garderFocus($('modes'), `[data-m="${donnee.mode}"]`);
  });
  $('donnees').addEventListener('click', e => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    const g = b.dataset.g, d = b.dataset.d, liste = g === 'm' ? M_VALS : g === 'V' ? V_VALS : C_VALS;
    donnee[g] = Math.max(0, Math.min(liste.length - 1, donnee[g] + (+d)));
    rendreCalc();                                      // les formules trouvées restent, les calculs suivent
    garderFocus($('donnees'), `[data-g="${g}"][data-d="${d}"]`);
  });
  // « ? » d'une formule : liste des formules possibles
  $('calcul').addEventListener('click', e => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    const cle = b.dataset.f, l = listes[cle];
    basculerListe(b, l.titre, l.options, v => {
      formules[cle] = v;
      rendreCalc(); garderFocus($('calcul'), `[data-f="${cle}"]`);
    });
  });
  // le bouton reconstruit reprend le focus (réglage au clavier)
  function garderFocus(z, sel) {
    const n = z.querySelector(sel);
    if (n && document.activeElement === document.body) n.focus({ preventScroll: true });
  }

  /* ---------- Bilan (avec le solide choisi) ---------- */
  function rendreBilan() {
    const [A, B] = s.ions, plus = s.ions.find(i => i.n > 1) || B, cF = `c<sub>${f(s.F)}</sub>`;
    const ionsDe = i => `${i.n} ${pluriel(i.n, 'ion')} ${f(i.x)}`;
    const nmol = i => (i.n > 1 ? `${i.n} n` : 'n');
    const charges = s.ions.map(i => `${i.n} × (${charge(i.x) > 0 ? '+' : MOINS}${Math.abs(charge(i.x))})`).join(' + ');
    zone.querySelector('[data-s="bilan"]').innerHTML = `
      <div class="cle"><p><b class="cle-titre">1. Le solide ionique.</b> C'est un empilement régulier d'ions positifs (cations) et d'ions négatifs (anions). La formule donne leurs proportions, celles qui rendent le solide électriquement neutre : ${f(s.F)} contient ${ionsDe(A)} pour ${ionsDe(B)}.</p></div>
      <div class="cle"><p><b class="cle-titre">2. La dissolution.</b> Dans l'eau, le solide se défait : ses ions se séparent les uns des autres et se dispersent dans toute la solution. Ce sont des ions en solution aqueuse, notés (aq). La solution ne contient plus de ${f(s.F)}, seulement des ions ${f(A.x)} et ${f(B.x)}.</p></div>
      <div class="cle"><p><b class="cle-titre">3. L'équation de dissolution.</b> À gauche le solide (s), à droite les ions (aq). L'eau n'est pas un réactif : on l'écrit au-dessus de la flèche. Les atomes et les charges électriques se conservent.</p>
        <p class="ds-formule">${equation(s)}</p>
        <p>Charges${NB}: ${charges} = 0.</p>
        ${s.ions.filter(i => i.n > 1).map(i => `<p>Les ${i.n} ions ${f(i.x)} s'écrivent avec le nombre ${i.n} <b>devant</b> l'ion : ${i.n} ${f(i.x)}, jamais ${f(malForme(i))}.</p>`).join('')}</div>
      <div class="cle"><p><b class="cle-titre">4. Les nombres de l'équation comptent des entités.</b> Un seul ${f(s.F)} qui se dissout libère ${ionsDe(A)} et ${ionsDe(B)}. À l'échelle des moles : n mol de ${f(s.F)} dissous libèrent ${nmol(A)} mol d'ions ${f(A.x)} et ${nmol(B)} mol d'ions ${f(B.x)}.</p></div>
      <div class="cle"><p><b class="cle-titre">5. Concentration en soluté apporté.</b> C'est la quantité de ${f(s.F)} dissoute par litre de solution (V en L) :</p>
        ${demo([`${cF} = ${fr(`n<sub>${f(s.F)}</sub>`, 'V<sub>solution</sub>')} = ${fr('m', 'M × V<sub>solution</sub>')}`])}
        <p>Le solide n'existe plus dans la solution : on écrit ${cF}, jamais [${f(s.F)}].</p></div>
      <div class="cle"><p><b class="cle-titre">6. Concentration d'un ion.</b> Tous les ions sont dans le même volume V de solution, donc :</p>
        ${demo([`[${f(plus.x)}] = ${fr(`n<sub>${f(plus.x)}</sub>`, 'V')}`, `= ${fr(`${plus.n > 1 ? plus.n + ' × ' : ''}n<sub>${f(s.F)}</sub>`, 'V')}`, `= ${plus.n > 1 ? plus.n + ' × ' : ''}${cF}`])}
        <p>[ion] = nombre stœchiométrique de l'ion × c ; dans l'autre sens, c = [ion] / nombre stœchiométrique. La concentration d'un ion s'écrit entre crochets : [${f(A.x)}], pas c<sub>${f(A.x)}</sub>.</p></div>`;
  }

  /* ---------- Onglets du panneau ---------- */
  function onglet(id) {
    zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.o === id)));
    zone.querySelectorAll('[data-s]').forEach(x => { x.hidden = x.dataset.s !== id; });
  }
  zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });

  /* ---------- Choix du solide ---------- */
  function choisir(F) {
    s = trouver(F);
    $('sel').value = s.F;
    lecture = false; remettre();
    preparer(); rendreEq(); rendreCalc(); rendreBilan(); boutons(); annoncer();
  }
  $('sel').onchange = () => choisir($('sel').value);

  /* ============================================================
     PAS DE RETOUR À LA LIGNE AUTOUR DE « = » ET DE « / »
     (repris de rappels-chimie) : les espaces qui les entourent deviennent insécables,
     y compris dans les textes produits pendant l'utilisation.
     ============================================================ */
  const R_TEST = / [=\/]|[=\/] /;
  const corriger = t => t.replace(/ (?=[=\/])/g, NB).replace(/([=\/]) /g, '$1' + NB);
  function insecables(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { if (R_TEST.test(racine.nodeValue)) racine.nodeValue = corriger(racine.nodeValue); return; }
    if (racine.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(racine.nodeName)) return;
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) if (R_TEST.test(n.nodeValue)) n.nodeValue = corriger(n.nodeValue);
  }
  insecables(zone);
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'characterData') insecables(m.target);
    else m.addedNodes.forEach(insecables);
  })).observe(zone, { childList: true, subtree: true, characterData: true });

  majCompteur();
  choisir('CuCl2');
  requestAnimationFrame(boucle);
  // passage téléphone ↔ grand écran (rotation) : le bécher est redessiné, l'équation en cours est gardée
  tel.addEventListener('change', () => { lecture = false; preparer(); rendreEq(); boutons(); });

  // API de test
  window.DS = {
    solide: choisir,
    dissoudre() { lecture = false; lancer(performance.now()); boutons(); },
    etat: () => ({ solide: s.F, unites: unites.length, faites, enCours: !!enCours, lecture }),
    SOLIDES,
  };
})();
