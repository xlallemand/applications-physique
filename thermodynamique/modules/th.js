/* ============================================================
   Moteur de l'application « Thermodynamique » (Terminale spécialité).
   Moteur de questions repris de « Circuit RC » (circuit-rc/modules/crc.js, issu de
   satellites-planetes, diffraction-interferences et cinematique/modules/cin.js) ;
   navigation commune assets/sommaire.js, cours avec assets/cours.js, éditeur
   d'équations commun EQ (assets/equations.js).

   NOMBRES ET QUESTIONS
   TH.fmt, TH.cs, TH.sci, TH.lire, TH.proche    écriture et lecture des nombres (virgule)
   TH.unite(v, u, n)                            valeur avec préfixe : 14 400 J → « 14,4 kJ »
   TH.o, TH.fq.choix, TH.fq.nombre              fabriques d'options et de parties de question
   TH.PARTIES                                   parties : 'choix', 'nombre' (p.calc : icône calculatrice),
                                                'gabarit' (expression à trous), 'sci', 'grille' (un choix
                                                par ligne), 'perso'
   TH.versCours(p)                              une de ces parties dans un cours (assets/cours.js)
   TH.question(zone, q, cb, mode)               question en plusieurs parties (série, exercice)
   TH.serie(opts)                               série de 10 questions notée sur 20
   TH.fig(dessin), TH.outil(monter)             figure dessinée à la largeur disponible, outil placé dans du HTML

   ÉCRITURES
   TH.fr(h, b)               fraction sur deux étages (trait de la longueur du plus long terme)
   TH.dd(x)                  dérivée d(x)/dt écrite en fraction : TH.dd('T')
   TH.ex(p)                  exponentielle e^p écrite en exposant : TH.ex('−t/τ')
   TH.rac(x), TH.rac4(x)     racine carrée et racine quatrième (signe relié à la barre)
   TH.demo(lignes)           démonstration, une étape par ligne (suites « = », « ⟺ », « ⟹ » décalées, « > » commentaire)
   TH.CALC                   icône calculatrice (après l'unité d'un champ)
   TH.fenetre(lib, titre, h) bouton qui ouvre une fenêtre flottante
   TH.Tth, TH.T0, TH.Rth, TH.DU, TH.DT    écritures T_th, T_0, R_th, ΔU, ΔT
   TH.UNITES                 unités écrites : J·K⁻¹·kg⁻¹, W·m⁻²…

   PHYSIQUE (unités SI)
   TH.R = 8,31 ; TH.SIGMA = 5,67 × 10⁻⁸ ; TH.K0 = 273,15
   TH.newton(T0, Tth, tau, t)   T(t) = (T0 − Tth) e^(−t/τ) + Tth
   TH.tTerre(p)                 température d'équilibre (K) d'un corps noir qui émet p (W·m⁻²) : (p / σ)^(1/4)

   FIGURES SVG (couleurs : attributs de présentation, comme VEC.C)
   TH.COUL, TH.fl, TH.txt, TH.svg, TH.graphe(W, d) (graphique quadrillé, repris de circuit-rc/modules/figures.js)

   NAVIGATION
   TH.PLAN, TH.menu(cle), TH.accueil(zone)
   ============================================================ */
(function () {
  'use strict';

  const MOINS = '−';

  /* ============================================================
     NOMBRES
     ============================================================ */
  // nombre écrit à la française : 2,3 ; −0,30 ; 1 000
  function fmt(v, dec) {
    if (dec == null) {
      const r = Math.round(v * 1e9) / 1e9;
      let s = String(+r.toPrecision(6));
      if (/e/.test(s)) return sci(v, 3);
      const neg = s[0] === '-';
      if (neg) s = s.slice(1);
      let [e, d] = s.split('.');
      e = e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      return (neg ? MOINS : '') + (d ? e + ',' + d : e);
    }
    let s = (Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : v).toFixed(dec);
    return s.replace('-', MOINS).replace('.', ',');
  }
  // n chiffres significatifs, zéros finaux gardés : 4,70 ; −0,107
  function cs(v, n) {
    const e = Math.floor(Math.log10(Math.abs(v) || 1));
    if (e >= n) return sci(v, n);      // jamais plus de n chiffres significatifs : 385 → 3,9 × 10²
    return (v * (1 + 1e-12)).toPrecision(n).replace('-', MOINS).replace('.', ',');
  }
  function sci(v, c) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = +(v / Math.pow(10, e) * (1 + 1e-12)).toFixed((c || 2) - 1);   // 1,15 s'arrondit à 1,2 malgré l'écriture binaire
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return `${fmt(m, (c || 2) - 1)} × 10<sup>${String(e).replace('-', MOINS)}</sup>`;
  }
  // donnée écrite avec 2 chiffres significatifs au moins : 0.05 → 0,050 ; 2 → 2,0 ; 1.013 → 1,013 ; 200 → 200
  const donnee = v => (v !== 0 && Math.abs(v) < 100 && +v.toPrecision(2) === v ? cs(v, 2) : fmt(v));
  // nombre négatif entre parenthèses après une opération : « 21 − (−1) » ; terme ajouté : « + 20 » ou « − 18 »
  const par = v => (v < 0 ? `(${fmt(v)})` : fmt(v)), plus = v => (v < 0 ? `− ${fmt(-v)}` : `+ ${fmt(v)}`);
  // lecture d'une saisie : « 2,3 », « −0,5 »
  function lire(s) {
    const t = String(s == null ? '' : s).trim().replace(/[\s  ]/g, '').replace(',', '.').replace(/[−–]/g, '-');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  }
  const proche = (a, b, rel) => Math.abs(a - b) <= (rel == null ? .01 : rel) * Math.abs(b) + (b === 0 ? 1e-12 : Math.abs(b) * 1e-12);

  // valeur avec un préfixe d'unité : unite(20000, 'V') → « 20 kV » ; unite(0.0065, 'A') → « 6,5 mA »
  // n : nombre de chiffres significatifs au plus (3 par défaut)
  function unite(v, u, n) {
    const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm']];
    const a = Math.abs(v), [f, pre] = P.find(([x]) => a >= x * .9995) || P[P.length - 1];
    return `${fmt(+(v / f).toPrecision(n || 3))} ${pre}${u}`;
  }
  // fabriques de parties de question (cours, séries, exercices)
  const o = (id, label) => ({ id, label });
  const fq = {
    choix: (q, options, bonne, opts) => Object.assign({ type: 'choix', q, options, bonne, colonne: options.some(x => x.label.length > 24) }, opts),
    nombre: (q, label, valeur, unite, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite }, opts),
  };

  // fraction écrite sur deux étages
  const fr = (h, b) => `<span class="fr"><span>${h}</span><span>${b}</span></span>`;
  /* Démonstration ou résolution d'équation : une étape par ligne.
     lignes : tableau de chaînes HTML ; une ligne qui commence par « = », « ⟺ » ou « ⟹ » est décalée
     (suite du calcul) ; une ligne qui commence par « > » est un commentaire (« donc », « avec … ») */
  // une phrase (au moins 4 mots) passe à la ligne ; une équation ne se coupe qu'avant sa flèche → ; une égalité reste entière
  const phrase = t => ((t.replace(/<[^>]+>/g, '').match(/[a-zàâéèêîôûç]{2,}/gi) || []).length >= 4);
  const demo = lignes => `<div class="th-demo">${lignes.filter(Boolean).map(l => {
    let t = String(l).trim();
    const f = t.indexOf(' → ');
    if (t[0] !== '>' && f > 0) {
      // la mise en valeur éventuelle (<span class="c">…</span>) est refermée puis rouverte autour de la coupure
      const m = /^<span class="c">/.test(t) ? ['</span>', '<span class="c">'] : ['', ''];
      t = `<span class="th-moitie">${t.slice(0, f)}${m[0]}</span> <span class="th-moitie">${m[1]}${t.slice(f + 1)}</span>`;
      return `<p class="th-demo-eq">${t}</p>`;
    }
    if (t[0] !== '>' && phrase(t)) return `<p class="th-demo-ph">${t}</p>`;
    if (t[0] === '>') return `<p class="th-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="th-demo-suite">${t}</p>` : `<p>${t}</p>`;
  }).join('')}</div>`;

  /* ============================================================
     OUTILS
     ============================================================ */
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function secouer(e) { if (!e) return; e.classList.remove('er-secoue'); void e.offsetWidth; e.classList.add('er-secoue'); }
  function melanger(t) {
    const a = t.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const surOrdi = () => matchMedia('(hover: hover)').matches;

  // Champ de saisie d'un nombre, avec un bouton ± (le pavé numérique
  // des smartphones n'a pas toujours de touche « − »)
  function champ(opts) {
    opts = opts || {};
    const d = el('span', 'ph-champ-box' + (opts.petit ? ' petit' : ''));
    d.innerHTML = `${opts.signe === false ? '' : `<button type="button" class="ph-pm" aria-label="Changer le signe" title="Changer le signe">±</button>`}
      <input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${opts.aria || 'Réponse'}">`;
    const input = d.querySelector('input'), pm = d.querySelector('.ph-pm');
    if (pm) {
      pm.addEventListener('click', () => {
        if (input.disabled) return;
        const v = input.value.trim();
        input.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : MOINS + v;
        input.dispatchEvent(new Event('input'));
        // pas de focus sur smartphone : le clavier masquerait la question
        if (surOrdi()) input.focus();
      });
    }
    return { el: d, input, desactiver(b) { input.disabled = b; if (pm) pm.disabled = b; } };
  }

  /* ============================================================
     PARTIES DE QUESTION
     Chaque partie reçoit (zone, p, api) et renvoie { montrer() }.
     api.reussi(silencieux, note) · api.erreur(indice) · api.effacer() · api.message(h) · api.fini()
     ============================================================ */

  // Choix parmi des boutons : p.options [{ id, label }], p.bonne, p.indice ou p.indices[id], p.colonne
  function pChoix(zone, p, api) {
    const box = el('div', 'ph-choix' + (p.colonne ? ' ph-choix-col' : ''));
    zone.appendChild(box);
    const opts = p.melanger === false ? p.options : melanger(p.options);
    const bs = opts.map(o => {
      const b = el('button', 'btn-secondary', o.label);
      b.type = 'button';
      b.dataset.id = o.id;
      box.appendChild(b);
      b.onclick = () => {
        if (api.fini() || b.disabled) return;
        if (o.id === p.bonne) {
          b.classList.add('juste');
          bs.forEach(x => { x.b.disabled = true; });
          api.reussi();
        } else {
          b.classList.add('faux'); b.disabled = true;
          api.erreur((p.indices && p.indices[o.id]) || p.indice || '');
        }
      };
      return { b, o };
    });
    return { montrer() { bs.forEach(({ b, o }) => { b.disabled = true; if (o.id === p.bonne) b.classList.add('juste'); }); } };
  }

  // Bouton « Valider » d'une partie
  function boutonValider(zone) {
    const a = el('div', 'er-actions ph-actions-partie', '<button type="button" class="btn-primary">Valider</button>');
    zone.appendChild(a);
    const b = a.querySelector('button');
    // une fois la partie terminée, le bouton disparaît
    b.fermer = () => { b.disabled = true; a.remove(); };
    return b;
  }
  function juste(v, p) {
    if (p.tol != null) return Math.abs(v - p.valeur) <= p.tol + 1e-12;
    return proche(v, p.valeur, p.rel == null ? .005 : p.rel);
  }
  /* Arrondi correct : la saisie s est la valeur attendue arrondie au même rang qu'elle, avec au moins
     2 chiffres significatifs (3 si la question les demande), ou la réponse telle qu'on l'affiche.
     Elle est alors juste, même si l'arrondi l'éloigne de plus de p.rel de la valeur exacte
     (sauf calcul exact : p.rel < 1 %). */
  function bienArrondi(s, valeur, p, affichee) {
    if (p.tol != null || p.rel == null && affichee != null || p.rel < .01) return false;
    const v = lire(s);
    if (isNaN(v)) return false;
    if (affichee != null && v === lire(affichee)) return true;
    const t = String(s).replace(/[^\d.,]/g, '').replace(',', '.'), d = (t.split('.')[1] || '').length;
    const chiffres = t.replace('.', '').replace(/^0+/, '').length;
    return chiffres >= (/(3|trois) chiffres/.test(p.q || '') ? 3 : 2) && Math.abs(v - valeur) <= .5 * Math.pow(10, -d) * (1 + 1e-6);
  }
  // valeur affichée par « Afficher la réponse »
  function affichage(p) {
    if (p.affiche) return p.affiche;
    if (p.cs) return Math.abs(p.valeur) >= Math.pow(10, p.cs) ? fmt(+p.valeur.toPrecision(p.cs)) : cs(p.valeur, p.cs);
    if (p.dec != null) return fmt(p.valeur, p.dec);
    if (p.tol != null && p.tol >= 1e-4) return fmt(p.valeur, Math.max(0, Math.ceil(-Math.log10(2 * p.tol) - 1e-9)));
    return fmt(p.valeur);
  }

  // icône calculatrice après l'unité (p.calc : valeur qui se calcule à la calculatrice, charte §7)
  const CALC = '<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>';
  // Valeur numérique : p.label, p.valeur, p.tol (écart absolu) ou p.rel (écart relatif), p.unite, p.calc, p.diag(v), p.indice
  function pNombre(zone, p, api) {
    const d = el('div', 'ph-valeur');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const ch = champ({ signe: p.signe });
    d.appendChild(ch.el);
    if (p.unite) d.appendChild(el('span', 'ph-unite', p.unite));
    if (p.calc) d.insertAdjacentHTML('beforeend', CALC);
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    ch.input.addEventListener('input', () => api.effacer());
    ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
    function valider() {
      if (api.fini()) return;
      const v = lire(ch.input.value);
      if (isNaN(v)) { secouer(d); api.message('Écris un nombre (avec une virgule si besoin).'); return; }
      if (juste(v, p) || bienArrondi(ch.input.value, p.valeur, p, affichage(p))) { ch.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { ch.input.value = affichage(p); ch.desactiver(true); bVal.fermer(); } };
  }

  // Expression à trous : p.label, p.morceaux = [texte HTML | { v, tol, rel, aria }], p.diag(valeurs)
  function pGabarit(zone, p, api) {
    const d = el('div', 'ph-valeur th-gab');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    // chaque case forme un groupe insécable avec le texte qui la suit (et le texte d'ouverture
    // avec la première case) : sur un petit écran, la ligne ne se coupe qu'entre deux groupes
    const champs = [];
    let grp = el('span', 'th-gab-grp');
    d.appendChild(grp);
    p.morceaux.forEach(m => {
      if (typeof m === 'string') { grp.appendChild(el('span', 'th-gab-txt', m)); return; }
      if (champs.length) { grp = el('span', 'th-gab-grp'); d.appendChild(grp); }
      const c = champ({ petit: true, aria: m.aria || 'Nombre à compléter' });
      c.m = m; champs.push(c); grp.appendChild(c.el);
    });
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    champs.forEach((c, k) => {
      c.input.addEventListener('input', () => { api.effacer(); c.el.classList.remove('ko'); });
      c.input.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const vide = champs.find(x => x.input.value.trim() === '');
        if (vide) vide.input.focus(); else valider();
      });
    });
    function valider() {
      if (api.fini()) return;
      const vals = champs.map(c => lire(c.input.value));
      if (vals.some(isNaN)) { secouer(d); api.message('Complète toutes les cases (écris 0 si le terme n\'existe pas).'); return; }
      const oks = champs.map((c, k) => juste(vals[k], { valeur: c.m.v, tol: c.m.tol == null ? (c.m.rel == null ? 1e-9 : null) : c.m.tol, rel: c.m.rel }));
      if (oks.every(Boolean)) { champs.forEach(c => c.desactiver(true)); bVal.fermer(); api.reussi(); return; }
      champs.forEach((c, k) => c.el.classList.toggle('ko', !oks[k]));
      api.erreur((p.diag && p.diag(vals)) || p.indice || (oks.filter(x => !x).length > 1 ? 'Les cases en rouge sont fausses.' : 'La case en rouge est fausse.'));
      secouer(d);
    }
    bVal.onclick = valider;
    return {
      montrer() {
        champs.forEach(c => { c.input.value = c.m.affiche || fmt(c.m.v); c.el.classList.remove('ko'); c.desactiver(true); });
        bVal.fermer();
      },
    };
  }

  // Écriture scientifique a × 10ⁿ : p.label, p.valeur, p.unite, p.calc, p.rel (écart relatif, 3 % par défaut), p.cs, p.diag(v)
  function pSci(zone, p, api) {
    const d = el('div', 'ph-valeur');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const s = el('span', 'ph-sci'), a = champ({ petit: true, aria: 'Nombre devant la puissance de 10' }), n = champ({ petit: true, aria: 'Exposant de la puissance de 10' });
    n.el.classList.add('ph-exposant');
    s.appendChild(a.el); s.appendChild(el('span', 'ph-x10', '× 10')); s.appendChild(n.el);
    d.appendChild(s);
    if (p.unite) d.appendChild(el('span', 'ph-unite', p.unite));
    if (p.calc) d.insertAdjacentHTML('beforeend', CALC);
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    [a, n].forEach(c => {
      c.input.addEventListener('input', () => api.effacer());
      c.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
    });
    function valider() {
      if (api.fini()) return;
      const va = lire(a.input.value), vn = lire(n.input.value);
      if (isNaN(va)) { secouer(d); api.message('Écris le nombre devant la puissance de 10.'); return; }
      if (isNaN(vn) || !Number.isInteger(vn)) { secouer(d); api.message('Écris l\'exposant de la puissance de 10 (un nombre entier).'); return; }
      const v = va * Math.pow(10, vn);
      if (proche(v, p.valeur, p.rel == null ? .03 : p.rel) || bienArrondi(a.input.value, p.valeur / Math.pow(10, vn), p)) { a.desactiver(true); n.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return {
      montrer() {
        let e = Math.floor(Math.log10(Math.abs(p.valeur)) + 1e-12), m = +(p.valeur / Math.pow(10, e)).toFixed((p.cs || 2) - 1);
        if (Math.abs(m) >= 10) { m /= 10; e++; }
        a.input.value = fmt(m, (p.cs || 2) - 1); n.input.value = String(e).replace('-', MOINS);
        a.desactiver(true); n.desactiver(true); bVal.fermer();
      },
    };
  }

    // Outil propre à l'application : p.monter(zone, api) → { montrer() }
  function pPerso(zone, p, api) {
    const ctx = p.monter(zone, api) || {};
    return { montrer() { if (ctx.montrer) ctx.montrer(); } };
  }

  /* Grille de choix : une ligne par élément, un choix par ligne, toutes validées ensemble
     (« Entoure l'adjectif qui convient », angle α de chaque force…)
     p.lignes [{ id, label (HTML), bonne (id d'option), indices { id d'option: diagnostic }, apres (HTML affiché une fois réussi) }]
     p.options [{ id, label }] : les mêmes pour chaque ligne ; p.diag(fausses) → diagnostic d'ensemble (facultatif) */
  function pGrille(zone, p, api) {
    const g = el('div', 'th-grille');
    g.innerHTML = p.lignes.map(l => `<div class="th-grille-l" data-l="${l.id}">
        <div class="th-grille-nom">${l.label}</div>
        <div class="th-grille-ch" role="group" aria-label="${String(l.label).replace(/<[^>]+>/g, '').replace(/"/g, '')}">
          ${p.options.map(o => `<button type="button" class="th-grille-b" data-o="${o.id}" aria-pressed="false">${o.label}</button>`).join('')}</div>
        <div class="th-grille-apres" hidden></div></div>`).join('');
    zone.appendChild(g);
    const lignes = Array.from(g.querySelectorAll('.th-grille-l'));
    const choisi = {};
    lignes.forEach(L => {
      L.querySelectorAll('.th-grille-b').forEach(b => {
        b.onclick = () => {
          if (api.fini() || b.disabled) return;
          choisi[L.dataset.l] = b.dataset.o;
          L.querySelectorAll('.th-grille-b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          L.classList.remove('ok', 'ko');
          api.effacer();
        };
      });
    });
    const bVal = boutonValider(zone);
    function terminer() {
      lignes.forEach((L, k) => {
        L.classList.remove('ko'); L.classList.add('ok');
        L.querySelectorAll('.th-grille-b').forEach(b => { b.disabled = true; });
        const a = L.querySelector('.th-grille-apres');
        if (p.lignes[k].apres) { a.innerHTML = p.lignes[k].apres; a.hidden = false; }
      });
      bVal.fermer();
    }
    bVal.onclick = () => {
      if (api.fini()) return;
      const manque = p.lignes.filter(l => !choisi[l.id]).length;
      if (manque) { secouer(g); api.message(`Fais un choix sur chaque ligne (il en manque ${manque}).`); return; }
      const fausses = p.lignes.filter(l => choisi[l.id] !== l.bonne);
      lignes.forEach((L, k) => { const ok = choisi[p.lignes[k].id] === p.lignes[k].bonne; L.classList.toggle('ok', ok); L.classList.toggle('ko', !ok); });
      if (!fausses.length) { terminer(); api.reussi(); return; }
      const ind = fausses.map(l => (l.indices && l.indices[choisi[l.id]]) || l.indice).filter(Boolean);
      api.erreur(`${fausses.length > 1 ? `${fausses.length} lignes sont fausses` : 'Une ligne est fausse'} (en rouge).` +
        ((p.diag && p.diag(fausses)) ? ' ' + p.diag(fausses) : '') + (ind.length ? '<br>' + ind.map(t => '☛ ' + t).join('<br>') : ''));
      secouer(g);
    };
    return {
      montrer() {
        lignes.forEach((L, k) => L.querySelectorAll('.th-grille-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === p.lignes[k].bonne))));
        terminer();
      },
    };
  }

  const PARTIES = { choix: pChoix, nombre: pNombre, gabarit: pGabarit, sci: pSci, grille: pGrille, perso: pPerso };
  // une partie de ce moteur dans un cours (assets/cours.js) : elle y devient un outil « perso »
  const versCours = p => ({ type: 'perso', q: p.q, solution: p.solution || p.correction, aide: p.aide, monter: (zone, api) => PARTIES[p.type](zone, p, api) });

  /* ============================================================
     « AFFICHER TOUT LE COURS »
     Les questions et les « À toi » en cours s'inscrivent ici. Quand
     l'élève demande tout le cours, chacun « se déplie » : toutes ses
     parties sont affichées d'un coup, avec le bouton « Afficher la
     réponse » disponible tout de suite. TH.tout reste vrai ensuite :
     les nouvelles questions s'affichent directement dépliées.
     ============================================================ */
  const vivants = new Set();

  /* ============================================================
     UNE QUESTION : parties successives
     q = { parties: [p] } ; p = { type, q (texte), figure(zone), solution (HTML affiché après), … }
     mode : 'serie'    bouton « Afficher la réponse » (0 point pour la question)
            'exercice' bouton « Voir la correction » toujours disponible
            'cours'    « Afficher la réponse » proposé après une erreur
                       (ou tout de suite quand tout le cours est affiché)
     cb.fin(points) : 2 sans erreur, 1 après au moins une erreur, 0 si une réponse est affichée
     ============================================================ */
  function question(zone, q, cb, mode) {
    mode = mode || 'serie';
    const etat = { erreurs: 0, vue: false, fini: false, details: [] };
    const n = q.parties.length, aides = [];
    let rendues = 0, finies = 0, deplie = false;
    const libAide = mode === 'exercice' ? 'Voir la correction' : 'Afficher la réponse';
    // « Afficher tout le cours » : les parties restantes apparaissent d'un coup
    const inst = {
      deplier() {
        if (deplie) return;
        deplie = true;
        aides.forEach(a => a.classList.remove('hidden'));
        while (rendues < n) partie();
      },
    };
    function partie() {
      const p = q.parties[rendues++];
      window.TH.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
      const d = el('div', 'ph-partie', `${p.q ? `<div class="ph-partie-q">${p.q}</div>` : ''}<div class="ph-partie-fig"></div><div class="ph-partie-zone"></div><div class="ph-partie-retour"></div>
        <div class="ph-partie-aide${mode === 'cours' && !deplie ? ' hidden' : ''}"><button type="button" class="btn-small">${libAide}</button></div>`);
      zone.appendChild(d);
      if (p.figure) p.figure(d.querySelector('.ph-partie-fig'));
      const ret = d.querySelector('.ph-partie-retour'), aide = d.querySelector('.ph-partie-aide'), bRep = aide.querySelector('button');
      aides.push(aide);
      let finie = false, erreursIci = 0;
      const api = {
        fini: () => finie || etat.fini,
        effacer() { if (!finie) ret.innerHTML = ''; },
        message(h) { if (!finie) ret.innerHTML = `<p class="ph-msg">${h}</p>`; },
        compterErreur() { etat.erreurs++; erreursIci++; aide.classList.remove('hidden'); },
        erreur(h) {
          api.compterErreur();
          ret.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h || ''}</p>${erreursIci >= 2 && mode !== 'cours' ? `<p class="er-petit">Corrige ta réponse, ou ${mode === 'exercice' ? 'regarde la correction' : 'affiche la réponse'} (0 point pour cette ${mode === 'exercice' ? 'partie' : 'question'}).</p>` : ''}</div>`;
        },
        reussi(silencieux, note) { terminer(false, silencieux, note); },
      };
      const ctx = PARTIES[p.type](d.querySelector('.ph-partie-zone'), p, api);
      p.ctx = ctx;
      bRep.onclick = () => { if (finie) return; ctx.montrer(); etat.vue = true; terminer(true); };
      function terminer(vue, silencieux, note) {
        finie = true;
        aide.remove();
        etat.details.push({ vue, erreurs: erreursIci });
        const titre = vue ? (mode === 'exercice' ? 'Correction' : 'Réponse') : (erreursIci ? 'C\'est juste.' : 'Juste !');
        const sol = p.solution || p.correction;
        if (sol || vue || note) {
          ret.innerHTML = `<div class="${vue ? 'callout' : 'callout-success'} er-retour ph-solution"><p><b class="${vue ? '' : 'er-ok'}">${titre}</b>${note ? ' ' + note : ''}</p>${sol ? `<div>${sol}</div>` : ''}</div>`;
        } else if (!silencieux) {
          ret.innerHTML = '<p class="ph-ok">✓ Juste</p>';
        } else ret.innerHTML = '';
        finies++;
        if (cb.apres) cb.apres(etat);      // exercices : garde les questions déjà faites
        if (finies < n) {
          // partie suivante (déjà affichée si tout le cours est déplié)
          if (!deplie && rendues < n) {
            partie();
            const s = zone.lastElementChild;
            setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
          }
        } else {
          etat.fini = true;
          vivants.delete(inst);
          cb.fin(etat.vue ? 0 : etat.erreurs ? 1 : 2, etat);
        }
      }
    }
    if (mode === 'cours') vivants.add(inst);
    // exercice repris en route (q.reprise : détails des questions déjà faites) : elles sont repliées, avec leur correction
    const deja = (q.reprise || []).slice(0, n - 1);
    if (deja.length) {
      const d = el('details', 'ph-faites', `<summary>${deja.length > 1 ? `Questions 1 ${deja.length > 2 ? 'à' : 'et'} ${deja.length}` : 'Question 1'} : déjà fait (revoir)</summary>`);
      zone.appendChild(d);
      deja.forEach(x => {
        const p = q.parties[rendues++], bon = p.options && p.options.find(y => y.id === p.bonne);
        const c = el('div', 'ph-partie', `${p.q ? `<div class="ph-partie-q">${p.q}</div>` : ''}<div class="ph-partie-fig"></div><div class="callout er-retour ph-solution"><p><b>Correction</b></p><div>${p.solution || p.correction || (bon ? `<p>${bon.label}</p>` : '<p>Question déjà faite.</p>')}</div></div>`);
        d.appendChild(c);
        if (p.figure) p.figure(c.querySelector('.ph-partie-fig'));
        finies++; etat.erreurs += x.erreurs; etat.vue = etat.vue || x.vue; etat.details.push(x);
      });
    }
    partie();
    if (deja.length) setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    if (mode === 'cours' && window.TH.tout) inst.deplier();
  }

  /* ============================================================
     SÉRIE DE QUESTIONS NOTÉE SUR 20
     opts = { app, badge, titre, intro, questions: niv => [q], revoir, suite, niveaux }
     q = { theme, consigne, enonce, figure(zone), parties, bilan }
     opts.niveaux = [{ id, nom }] (facultatif) : un bouton par niveau à la place
     de « Commencer » ; questions(niv) reçoit l'id du niveau choisi.
     ============================================================ */
  function serie(opts) {
    const app = opts.app;
    let qs = [], idx = 0, score = 0, recap = [], niv = null;
    const nomNiv = () => (opts.niveaux.find(n => n.id === niv) || {}).nom;
    const pts = v => `${v} pt${v > 1 ? 's' : ''}`;

    function intro() {
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>${opts.intro || ''}
        <div class="cle" style="margin:14px 0"><p><b class="cle-titre">Barème</b> · ${opts.nombre || 10} questions, notées sur 20 :</p>
          <ul class="er-liste"><li><b>2 points</b> si tout est juste du premier coup ;</li><li><b>1 point</b> si tu y arrives après au moins une erreur ;</li><li><b>0 point</b> si tu affiches la réponse.</li></ul></div>
        ${opts.niveaux ? `<p><b>Choisis ton niveau :</b></p><div class="er-actions bf-niveaux">${opts.niveaux.map(n => `<button type="button" class="btn-primary" data-niv="${n.id}">${n.nom} →</button>`).join('')}</div>`
          : '<button type="button" class="btn-primary" data-a="go">Commencer →</button>'}</div>`;
      if (opts.niveaux) app.querySelectorAll('[data-niv]').forEach(b => { b.onclick = () => { niv = b.dataset.niv; demarrer(); }; });
      else app.querySelector('[data-a="go"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    function demarrer() { qs = SOM.sansDoublon(() => opts.questions(niv)); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (idx >= qs.length) return fin();
      const q = qs[idx];
      window.TH.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>
          <p class="er-meta">Question ${idx + 1}/${qs.length}${niv ? ` · Niveau ${nomNiv()}` : ''} · Score : <b data-a="score">${pts(score)}</b></p>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(idx / qs.length * 100)}%"></div></div></div>
        <div class="er-card ph-question">
          ${q.theme ? `<p class="er-q-nom">${q.theme}</p>` : ''}
          ${q.consigne ? `<div class="er-consigne">${q.consigne}</div>` : ''}
          ${q.enonce ? `<div class="ph-enonce">${q.enonce}</div>` : ''}
          <div data-a="fig"></div>
          <div data-a="parties"></div>
          <div data-a="retour"></div>
          <div class="er-actions" data-a="suite"></div>
        </div>`;
      window.scrollTo(0, 0);
      if (q.figure) q.figure(app.querySelector('[data-a="fig"]'));
      // évite qu'un double appui sur « Question suivante » réponde à la nouvelle question
      app.style.pointerEvents = 'none';
      setTimeout(() => { app.style.pointerEvents = ''; }, 350);
      question(app.querySelector('[data-a="parties"]'), q, {
        fin(p) {
          score += p; recap.push({ n: idx + 1, p });
          app.querySelector('[data-a="score"]').textContent = pts(score);
          const titre = p === 2 ? 'Bravo, juste du premier coup !' : p === 1 ? 'C\'est juste, après au moins une erreur.' : 'La réponse a été affichée.';
          app.querySelector('[data-a="retour"]').innerHTML = `<div class="${p ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${p ? 'er-ok' : ''}">${titre}</b> +${pts(p)}</p>${q.bilan ? `<p>${q.bilan}</p>` : ''}</div>`;
          const s = app.querySelector('[data-a="suite"]'), der = idx === qs.length - 1;
          s.innerHTML = `<button type="button" class="btn-primary" disabled>${der ? 'Voir mon score →' : 'Question suivante →'}</button>`;
          const b = s.querySelector('button');
          setTimeout(() => { b.disabled = false; }, 450);
          b.onclick = () => { idx++; afficher(); };
          setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
        },
      }, 'serie');
    }

    function fin() {
      const max = qs.length * 2, note = Math.round(score / max * 20 * 2) / 2, pct = Math.round(score / max * 100);
      window.SOM.marquer({ note });                                 // meilleure note sur 20 (sommaire, accueil)
      const msg = score === max ? 'Tout est juste : bravo !' : pct >= 70 ? 'Très bien ! Encore un peu d\'entraînement pour le sans-faute.'
        : pct >= 50 ? 'Pas mal ! Recommence pour progresser : les questions changent à chaque fois.' : 'Continue à t\'entraîner : relis le cours, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">Série terminée !</h2>${niv ? `<p class="er-meta">Niveau ${nomNiv()}</p>` : ''}
        ${score === max ? '<p class="er-trophee">🏆 Sans-faute !</p>' : ''}
        <div class="er-score">${fmt(note)} / 20</div><p class="er-score-pct">${pct} %</p><p class="er-contexte">${msg}</p>
        <div class="er-recap">${recap.map(r => `<div class="${r.p === 2 ? 'ok' : r.p === 1 ? 'moyen' : 'ko'}">Q${r.n}<b>${r.p}/2</b></div>`).join('')}</div>
        <div class="er-actions" style="justify-content:center"><button type="button" class="btn-secondary" data-a="re">↺ Recommencer avec d'autres questions</button>
        ${niv ? '<button type="button" class="btn-secondary" data-a="niv">Changer de niveau</button>' : ''}
        ${opts.revoir ? `<a class="btn-secondary" style="text-decoration:none" href="${opts.revoir.href}">${opts.revoir.label}</a>` : ''}
        ${opts.suite ? `<a class="btn-primary" style="text-decoration:none" href="${opts.suite.href}">${opts.suite.label}</a>` : ''}</div></div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      if (niv) app.querySelector('[data-a="niv"]').onclick = intro;
      window.scrollTo(0, 0);
      if (score === max) confettis();
    }
    intro();
  }


  /* ---------- Confettis (sans-faute) ---------- */
  function confettis() {
    const col = ['#5a3fc4', '#16a34a', '#e8890c', '#d61f69', '#2952c8'];
    for (let i = 0; i < 70; i++) {
      const e = document.createElement('div');
      e.className = 'er-confetti';
      e.style.left = (Math.random() * 100) + 'vw';
      e.style.background = col[i % col.length];
      e.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      e.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(e);
      setTimeout(() => e.remove(), 4800);
    }
  }


  /* ============================================================
     FIGURES À LA LARGEUR DISPONIBLE
     TH.fig(dessin) renvoie un emplacement HTML ; dès qu'il est dans la
     page, dessin(W) y est appelé avec la largeur disponible W (et de
     nouveau quand la largeur change) : les textes gardent leur taille
     et restent lisibles sur un téléphone. Plusieurs figures par page.
     ============================================================ */
  const DESSINS = new Map();
  let nFig = 0, nMotif = 0;
  function fig(dessin, cls) {
    const k = String(++nFig);
    DESSINS.set(k, dessin);
    return `<div class="th-fig${cls ? ' ' + cls : ''}" data-fig="${k}"></div>`;
  }
  // dessine dans div et suit les changements de largeur (rotation du téléphone…)
  function monter(div, dessin) {
    if (div.dataset.monte) return;
    div.dataset.monte = '1';
    let largeur = 0;
    const tracerIci = () => {
      const W = Math.round(div.clientWidth);
      if (!W || W === largeur) return;
      largeur = W;
      div.innerHTML = dessin(W);
    };
    if (window.ResizeObserver) new ResizeObserver(tracerIci).observe(div); else addEventListener('resize', tracerIci);
    tracerIci();
  }
  // les emplacements ajoutés à la page (cours, questions, exercices) sont dessinés tout seuls
  function chercher(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.th-fig[data-fig]') ? [racine] : [];
    racine.querySelectorAll('.th-fig[data-fig]').forEach(x => l.push(x));
    l.forEach(x => { const f = DESSINS.get(x.dataset.fig); if (f) monter(x, f); });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercher))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercher(document.body));

  /* ============================================================
     OUTILS INTERACTIFS PLACÉS DANS DU HTML
     TH.outil(monter) renvoie un emplacement HTML ; dès qu'il est dans la
     page, monter(div) y construit l'outil, une seule fois.
     ============================================================ */
  const OUTILS = new Map();
  let nOutil = 0;
  function outil(f) {
    const k = String(++nOutil);
    OUTILS.set(k, f);
    return `<div class="th-outil" data-outil="${k}"></div>`;
  }
  function chercherOutils(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.th-outil[data-outil]') ? [racine] : [];
    racine.querySelectorAll('.th-outil[data-outil]').forEach(x => l.push(x));
    l.forEach(x => {
      if (x.dataset.monte) return;
      const f = OUTILS.get(x.dataset.outil);
      if (f) { x.dataset.monte = '1'; f(x); }
    });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercherOutils))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercherOutils(document.body));
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);


  /* ============================================================
     ÉCRITURES ET UNITÉS
     ============================================================ */
  // racine carrée écrite avec sa barre : le signe (SVG étiré) prend la hauteur du contenu (une fraction
  // comprise) et rejoint la barre posée juste au-dessus du contenu (même dessin que energie-cinetique)
  const rac = x => '<span class="racine"><span class="racine-signe"><span class="racine-lu">√</span>' +
    '<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0,62 L2.6,55 L5.6,99 L10,0" vector-effect="non-scaling-stroke"/></svg></span>' +
    `<span class="racine-sous">${x}</span></span>`;
  // nom de vecteur surmonté d'une flèche, indice hors de la flèche : V('u', 'n') → u⃗ₙ
  const V = (nom, ind) => `<span class="vec-nom">${nom}</span>${ind ? `<sub>${ind}</sub>` : ''}`;
  const MS = 'm·s<sup>−1</sup>', MS2 = 'm·s<sup>−2</sup>';
  // écritures du chapitre : T_th, T_0, R_th, ΔU, ΔT ; dérivée d(x)/dt ; exponentielle e^(p) en exposant
  const Tth = 'T<sub>th</sub>', T0 = 'T<sub>0</sub>', Rth = 'R<sub>th</sub>', DU = 'ΔU', DT = 'ΔT';
  const dd = x => fr('d' + x, 'dt');
  const ex = p => `e<sup class="th-exp">${p}</sup>`;
  // racine quatrième : le petit 4 écrit au-dessus du crochet du signe
  const rac4 = x => `<span class="th-rac4"><span class="th-rac4-n">4</span>${rac(x)}</span>`;
  const UNITES = { c: 'J·K<sup>−1</sup>·kg<sup>−1</sup>', C: 'J·K<sup>−1</sup>', R: 'J·K<sup>−1</sup>·mol<sup>−1</sup>', Rth: 'K·W<sup>−1</sup>',
    lam: 'W·m<sup>−1</sup>·K<sup>−1</sup>', h: 'W·m<sup>−2</sup>·K<sup>−1</sup>', p: 'W·m<sup>−2</sup>', sigma: 'W·m<sup>−2</sup>·K<sup>−4</sup>',
    rho: 'kg·m<sup>−3</sup>', M: 'g·mol<sup>−1</sup>', Vm: 'L·mol<sup>−1</sup>' };

  /* ============================================================
     PHYSIQUE (unités SI)
     ============================================================ */
  const R = 8.31, SIGMA = 5.67e-8, K0 = 273.15;
  const newton = (T0v, Tthv, tau, t) => (T0v - Tthv) * Math.exp(-t / tau) + Tthv;
  const tTerre = p => Math.pow(p / SIGMA, .25);

  /* ============================================================
     PETITES FIGURES SVG
     ============================================================ */
  const ENCRE = '#16181d', ENCRE2 = '#55585f', ENCRE3 = '#8d8f94';
  /* couleurs des figures (attributs de présentation, comme VEC.C) : une grandeur garde sa couleur partout
     (schémas, graphiques, simulateurs) ; jamais le vert ni le rouge du juste / faux
     T : température du système (accent de la physique) ; Tth : thermostat, asymptote (ocre) ;
     W : travail (bleu pétrole) ; Q : transfert thermique (fuchsia) ; soleil : rayonnement solaire (jaune ocre) ;
     ir : rayonnement infrarouge (brun) ; chaud / froid : côtés d'une paroi (ocre / bleu) ; grille : quadrillage */
  const COUL = { T: '#5a3fc4', Tth: '#c2570c', W: '#0e7490', Q: '#b0177f', soleil: '#d9a21b', ir: '#a2461b', chaud: '#c2570c', froid: '#2952c8',
    tangente: '#16181d', grille: '#dcd7e8', fond: '#ebe7f8', systeme: '#ebe7f8', paroi: '#d7d2c6' };
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const POLICE = 'Hanken Grotesk, Arial, sans-serif';
  // flèche de (x1, y1) à (x2, y2) ; o.ep (épaisseur), o.lt (longueur de la pointe), o.tirets, o.double (pointe aux deux bouts)
  function fl(x1, y1, x2, y2, coul, o) {
    o = o || {};
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1) return '';
    const ux = dx / L, uy = dy / L, lt = Math.min(o.lt || 10, L * (o.double ? .4 : .6)), lw = lt * .45;
    const pointe = (xp, yp, sx, sy) => { const bx = xp - sx * lt, by = yp - sy * lt;
      return `<path d="M${f1(xp)},${f1(yp)} L${f1(bx - sy * lw)},${f1(by + sx * lw)} L${f1(bx + sy * lw)},${f1(by - sx * lw)} Z" fill="${coul || ENCRE}"/>`; };
    const xa = o.double ? x1 + ux * (lt - 1) : x1, ya = o.double ? y1 + uy * (lt - 1) : y1;
    return `<line x1="${f1(xa)}" y1="${f1(ya)}" x2="${f1(x2 - ux * (lt - 1))}" y2="${f1(y2 - uy * (lt - 1))}" stroke="${coul || ENCRE}" stroke-width="${o.ep || 2}" stroke-linecap="round"${o.tirets ? ' stroke-dasharray="5 4"' : ''}/>` +
      pointe(x2, y2, ux, uy) + (o.double ? pointe(x1, y1, -ux, -uy) : '');
  }
  const txt = (x, y, t, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${t}</text>`; };
  const svg = (w, h, contenu, aria, cls) => `<div class="th-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="th-figure${cls ? ' ' + cls : ''}" style="max-width:${Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${contenu}</svg></div>`;


  /* ============================================================
     PAS DE RETOUR À LA LIGNE AUTOUR DE « = » ET DE « / »
     (comme transformations-acide-base/modules/tab.js) : les espaces qui entourent
     = et / dans les textes affichés (y compris ceux produits pendant les réponses,
     et les textes des figures SVG) deviennent des espaces insécables.
     ============================================================ */
  const R_TEST = / [=\/]|[=\/] /;
  const corriger = t => t.replace(/ (?=[=\/])/g, '\u00a0').replace(/([=\/]) /g, '$1\u00a0');
  function insecables(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) {
      const t = racine.nodeValue;
      if (R_TEST.test(t)) racine.nodeValue = corriger(t);
      return;
    }
    if (racine.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(racine.nodeName)) return;
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (R_TEST.test(n.nodeValue) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.nodeValue = corriger(n.nodeValue);
    }
  }
  if (window.MutationObserver) {
    const surveiller = () => {
      insecables(document.body);
      new MutationObserver(ms => ms.forEach(m => {
        if (m.type === 'characterData') insecables(m.target);
        else m.addedNodes.forEach(insecables);
      })).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.body) surveiller(); else document.addEventListener('DOMContentLoaded', surveiller);
  }

  /* ============================================================
     FENÊTRE FLOTTANTE (encadré « pour en savoir plus » au-dessus de la page)
     TH.fenetre(libelle, titre, html) → code HTML d'un bouton ; un appui ouvre une
     fenêtre (<dialog>) par-dessus la page. ✕, la touche Échap ou un appui en
     dehors la ferment. Styles : th.css (.th-fen).
     ============================================================ */
  function fenetre(libelle, titre, html) {
    return `<button type="button" class="btn-small th-fen-b">${libelle}</button><template class="th-fen-t"><h3 class="th-fen-titre">${titre}</h3>${html}</template>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.th-fen-b');
    if (!b) return;
    const t = b.nextElementSibling;
    const d = document.createElement('dialog');
    d.className = 'th-fen';
    d.setAttribute('aria-label', b.textContent);
    d.innerHTML = `<div class="th-fen-corps"><button type="button" class="th-fen-x" aria-label="Fermer">✕</button></div>`;
    d.firstChild.appendChild(t.content.cloneNode(true));
    document.body.appendChild(d);
    d.addEventListener('close', () => { d.remove(); b.focus(); });
    // appui en dehors de la fenêtre (sur le fond) : fermer
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.th-fen-x')) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  });

  /* ============================================================
     GRAPHIQUES QUADRILLÉS (repris de circuit-rc/modules/figures.js)
     TH.graphe(W, d) → SVG à la largeur W (à appeler dans TH.fig(W => …))
     d = { x: [x0, x1, pas, nom], y: [y0, y1, pas, nom], sous: [sx, sy] (petits carreaux par graduation),
           ratio, largeur (px au plus), fmtX, fmtY, courbes: [{ f(x), coul, ep, tirets, de, a } | { pts: [[x, y]], marque, coul }],
           traits: [{ x1, y1, x2, y2, coul, ep, tirets }], textes: [{ x, y, t, a, dx, dy, coul, taille }], aria }
     Dans un nom d'axe, « _xx » s'écrit en indice : 'T_th'.
     ============================================================ */
  const tg = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${s}</text>`; };
  const nomAxe = s => String(s).replace(/_(\w+)/, '<tspan font-size="9" dy="3">$1</tspan><tspan dy="-3"></tspan>');
  function graphe(W, d) {
    const L = Math.min(W, d.largeur || 520), H = Math.round(L * (d.ratio || .6));
    const [x0, x1, xp, xn] = d.x, [y0, y1, yp, yn] = d.y, [sx, sy] = d.sous || [1, 1];
    const mg = d.mg || 46, md = 18, mh = 22, mb = 34;
    const X = v => mg + (v - x0) / (x1 - x0) * (L - mg - md), Y = v => H - mb - (v - y0) / (y1 - y0) * (H - mb - mh);
    const fx = d.fmtX || (v => fmt(+v.toFixed(6))), fy = d.fmtY || (v => fmt(+v.toFixed(6)));
    let g = '';
    // quadrillage : petits carreaux, puis graduations
    const nxs = Math.round((x1 - x0) / xp * sx), nys = Math.round((y1 - y0) / yp * sy);
    for (let k = 0; k <= nxs; k++) { const x = X(x0 + k * xp / sx); g += `<line x1="${f1(x)}" y1="${f1(Y(y0))}" x2="${f1(x)}" y2="${f1(Y(y1))}" stroke="${COUL.grille}" stroke-width="${k % sx ? .6 : 1.1}"/>`; }
    for (let k = 0; k <= nys; k++) { const y = Y(y0 + k * yp / sy); g += `<line x1="${f1(X(x0))}" y1="${f1(y)}" x2="${f1(X(x1))}" y2="${f1(y)}" stroke="${COUL.grille}" stroke-width="${k % sy ? .6 : 1.1}"/>`; }
    // axes (l'axe des abscisses est en bas du graphique quand y0 > 0)
    const ya = Y(y0 > 0 ? y0 : Math.max(y0, 0)), xa = X(x0 > 0 ? x0 : Math.max(x0, 0));
    g += fl(X(x0), ya, X(x1) + 12, ya, ENCRE, { ep: 1.4, lt: 8 });
    g += fl(xa, Y(y0), xa, Y(y1) - 12, ENCRE, { ep: 1.4, lt: 8 });
    for (let v = x0; v <= x1 + 1e-9; v += xp) if (Math.abs(v) > 1e-12 || y0 < 0) g += tg(X(v), ya + 15, fx(v), { a: 'middle', t: 11 });
    for (let v = y0; v <= y1 + 1e-9; v += yp) if (Math.abs(v) > 1e-12 && (v > y0 + 1e-9 || y0 <= 0)) g += tg(xa - 5, Y(v) + 4, fy(v), { a: 'end', t: 11 });
    if (x0 <= 0 && y0 <= 0) g += tg(xa - 5, ya + 15, '0', { a: 'end', t: 11 });
    else if (y0 > 0) g += tg(xa - 5, ya + 4, fy(y0), { a: 'end', t: 11 });
    g += tg(X(x1) + 4, ya - 7, nomAxe(xn), { a: 'end', t: 12, c: ENCRE, g: 700 });
    g += tg(xa + 7, Y(y1) - 6, nomAxe(yn), { t: 12, c: ENCRE, g: 700 });
    // traits (tangentes, asymptotes, repères)
    (d.traits || []).forEach(s => {
      g += `<line x1="${f1(X(s.x1))}" y1="${f1(Y(s.y1))}" x2="${f1(X(s.x2))}" y2="${f1(Y(s.y2))}" stroke="${s.coul || ENCRE}" stroke-width="${s.ep || 1.4}"${s.tirets ? ' stroke-dasharray="5 4"' : ''}/>`;
    });
    // courbes : fonction échantillonnée, ou points de mesure
    (d.courbes || []).forEach(k => {
      if (k.pts) {
        k.pts.forEach(([a, b]) => {
          const x = X(a), y = Y(b);
          g += k.marque === 'o' ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="none" stroke="${k.coul || ENCRE}" stroke-width="1.4"/>`
            : `<path d="M${f1(x - 4)} ${f1(y)} H${f1(x + 4)} M${f1(x)} ${f1(y - 4)} V${f1(y + 4)}" stroke="${k.coul || ENCRE}" stroke-width="1.6"/>`;
        });
        return;
      }
      const a = k.de == null ? x0 : k.de, b = k.a == null ? x1 : k.a, n = 240;
      let p = '';
      for (let j = 0; j <= n; j++) {
        const x = a + (b - a) * j / n, y = Math.max(y0, Math.min(y1, k.f(x)));
        p += (j ? ' L' : 'M') + f1(X(x)) + ' ' + f1(Y(y));
      }
      g += `<path d="${p}" fill="none" stroke="${k.coul || COUL.T}" stroke-width="${k.ep || 2.2}" stroke-linejoin="round"${k.tirets ? ` stroke-dasharray="${k.tirets === true ? '6 4' : k.tirets}"` : ''}/>`;
    });
    (d.textes || []).forEach(s => { g += tg(X(s.x) + (s.dx || 0), Y(s.y) + (s.dy || 0), s.t, { a: s.a, c: s.coul || ENCRE, g: 700, t: s.taille || 12 }); });
    return `<div class="th-fig-cadre"><svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="th-figure th-graphe-svg" role="img" aria-label="${d.aria || 'Graphique'}">${g}</svg></div>`;
  }

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Le gaz parfait', desc: 'À savoir faire : dire comment évoluent P, V, n et T quand on en change une, et relier pression et température aux chocs et à l\'agitation des particules. Puis : échelles macroscopique et microscopique, T = θ + 273,15, PV = nRT, limites du modèle, volume molaire, masse volumique ρ = PM/(RT)', fiche: 'fiche_1',
      sousModules: true,
      parties: [
        { nom: 'Simulateur', externe: { app: 'gaz-parfait', page: 'index', nom: 'Simulateur : gaz parfait', appNom: 'Gaz parfait : PV = nRT' } },
        { nom: 'Deux échelles', slug: 'echelles', cours: 'module_1a_cours', noms: { cours: 'Cours : échelles macroscopique et microscopique' } },
        { nom: 'Équation d\'état', slug: 'pvnrt', cours: 'module_1b_cours', noms: { cours: 'Cours : équation d\'état PV = nRT' } },
        { nom: 'Volume molaire, masse volumique', slug: 'vm', cours: 'module_1c_cours', noms: { cours: 'Cours : volume molaire et masse volumique d\'un gaz' } },
        { nom: 'Le gaz parfait', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Énergie interne et premier principe', desc: 'Énergie interne, ΔU = m c ΔT, sens et modes des transferts thermiques, premier principe ΔU = W + Q (signes), flux thermique Φ = Q / Δt', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Énergie interne', slug: 'energie-interne', cours: 'module_2a_cours', noms: { cours: 'Cours : énergie interne, ΔU = m c ΔT' } },
        { nom: 'Transferts thermiques', slug: 'transferts', cours: 'module_2b_cours', noms: { cours: 'Cours : sens et modes des transferts thermiques' } },
        { nom: 'Premier principe', slug: 'premier-principe', cours: 'module_2c_cours', noms: { cours: 'Cours : premier principe, ΔU = W + Q' } },
        { nom: 'Flux thermique', slug: 'flux', cours: 'module_2d_cours', noms: { cours: 'Cours : flux thermique' } },
        { nom: 'Atelier', simulation: 'module_2_simulation', noms: { simulation: 'Atelier : bilan d\'énergie' } },
        { nom: 'Énergie interne et premier principe', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Résistance thermique', desc: 'Φ = (T<sub>c</sub> − T<sub>f</sub>) / R<sub>th</sub>, R<sub>th</sub> = e / (λS), parois en couches, choisir un isolant', fiche: 'fiche_3',
      parties: [{ nom: 'Résistance thermique', cours: 'module_3_cours', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Température de la Terre', desc: 'Corps noir, loi de Stefan-Boltzmann P = σT⁴, albédo, bilan radiatif de la Terre (−18 °C), effet de serre', fiche: 'fiche_4',
      sousModules: true,
      parties: [
        { nom: 'Corps noir et albédo', slug: 'corps-noir', cours: 'module_4a_cours', noms: { cours: 'Cours : corps noir, Stefan-Boltzmann, albédo' } },
        { nom: 'Température de la Terre', slug: 'bilan', cours: 'module_4b_cours', noms: { cours: 'Cours : bilan radiatif et effet de serre' } },
        { nom: 'Simulateur', simulation: 'module_4_simulation', noms: { simulation: 'Simulateur : bilan radiatif de la Terre' } },
        { nom: 'Température de la Terre', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Loi de Newton (refroidissement)', desc: 'Thermostat, Φ = hS(T<sub>th</sub> − T), équation différentielle, T(t) = (T<sub>0</sub> − T<sub>th</sub>)e<sup>−t/τ</sup> + T<sub>th</sub>, τ = mc / (hS), durée pour atteindre une température (ln)', fiche: 'fiche_5',
      sousModules: true,
      parties: [
        { nom: 'Équation différentielle', slug: 'equation', cours: 'module_5a_cours', noms: { cours: 'Cours : loi de Newton et équation différentielle' } },
        { nom: 'Solution et τ', slug: 'solution', cours: 'module_5b_cours', noms: { cours: 'Cours : solution, courbes et temps caractéristique τ' } },
        { nom: 'Durée', slug: 'duree', cours: 'module_5c_cours', noms: { cours: 'Cours : durée pour atteindre une température (ln)' } },
        { nom: 'Simulateur', simulation: 'module_5_simulation', noms: { simulation: 'Simulateur : refroidissement d\'une tasse' } },
        { nom: 'Loi de Newton', questions: 'module_5_questions' }] },
    { n: 6, titre: 'Exercices', desc: 'Les exercices 1 à 14 de la feuille, guidés pas à pas (exercice 14 : bac 2021 Liban, le bac à glaçons)', exercices: 'module_6', exNom: 'Exercices 1 à 14', nbEx: 14 },
  ];
  window.SOM.init({ nom: 'Thermodynamique', id: 'thermodynamique', cleEx: 'thermodynamique-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  window.TH = Object.assign(window.TH || {}, {
    MOINS, fmt, cs, sci, donnee, par, plus, lire, proche, fr, rac, rac4, V, demo, unite, o, fq, el, secouer, melanger, hasard, entre, champ, PARTIES, versCours, boutonValider, CALC,
    question, serie, confettis, fig, monter, outil, cap, fenetre, MS, MS2, Tth, T0, Rth, DU, DT, dd, ex, UNITES,
    R, SIGMA, K0, newton, tTerre,
    ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1, fl, txt, svg, graphe,
  });
  window.TH.PLAN = PLAN; window.TH.menu = menu; window.TH.accueil = accueil;
})();
