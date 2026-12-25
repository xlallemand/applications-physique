/* ============================================================
   Moteur de l'application « Mouvement des satellites et des planètes »
   (Terminale spécialité). Moteur de questions repris de « Diffraction et
   interférences » (diffraction-interferences/modules/di.js, issu de
   ondes-doppler et de cinematique/modules/cin.js) ; navigation commune
   assets/sommaire.js, cours avec assets/cours.js.

   NOMBRES ET QUESTIONS
   SPL.fmt, SPL.cs, SPL.sci, SPL.lire, SPL.proche  écriture et lecture des nombres (virgule)
   SPL.o, SPL.fq.choix, SPL.fq.nombre             fabriques d'options et de parties de question
   SPL.PARTIES                                    parties : 'choix', 'nombre' (p.calc : icône calculatrice),
                                                  'gabarit' (expression à trous), 'sci', 'grille' (un choix
                                                  par ligne), 'perso'
   SPL.versCours(p)                               une de ces parties dans un cours (assets/cours.js)
   SPL.question(zone, q, cb, mode)                question en plusieurs parties (série, exercice)
   SPL.serie(opts)                                série de 10 questions notée sur 20
   SPL.fig(dessin), SPL.outil(monter)             figure dessinée à la largeur disponible, outil placé dans du HTML

   ÉCRITURES
   SPL.fr(h, b)               fraction sur deux étages (trait de la longueur du plus long terme)
   SPL.rac(x)                 racine carrée dessinée, signe relié à la barre (comme CU.rac)
   SPL.V(nom, ind)            nom de vecteur surmonté d'une flèche (indice hors de la flèche)
   SPL.demo(lignes)           démonstration, une étape par ligne (suites « = », « ⟺ », « ⟹ » décalées, « > » commentaire)
   SPL.CALC                   icône calculatrice (après l'unité d'un champ)
   SPL.fenetre(lib, titre, h) bouton qui ouvre une fenêtre flottante
   SPL.newton(systeme, ref)   phrase de la seconde loi de Newton du cours
   SPL.MS, SPL.MS2, SPL.GU    unités m·s⁻¹, m·s⁻² et unité de G (N·m²·kg⁻²)

   PHYSIQUE
   SPL.G                      constante de gravitation universelle (6,67 × 10⁻¹¹ N·m²·kg⁻²)
   SPL.ASTRES                 astres attracteurs : { nom, M (kg), R (m) } (Terre, Mars, Jupiter, Soleil…)
   SPL.vitesse(M, r), SPL.periode(M, r), SPL.rayon(M, T)   orbite circulaire (unités SI)
   SPL.duree(s)               durée écrite en j, h, min (« 1 h 32 min »)

   FIGURES SVG (couleurs : attributs de présentation, comme VEC.C)
   SPL.COUL, SPL.fl, SPL.txt, SPL.svg

   NAVIGATION
   SPL.PLAN, SPL.menu(cle), SPL.accueil(zone)
   ============================================================ */
(function () {
  'use strict';

  const MOINS = '−';

  /* ============================================================
     NOMBRES
     ============================================================ */
  // nombre écrit à la française : 2,3 ; −0,30 ; 1 000
  // milliers séparés par une espace insécable : un nombre ne se coupe pas en fin de ligne
  function fmt(v, dec) {
    if (dec == null) {
      const r = Math.round(v * 1e9) / 1e9;
      let s = String(+r.toPrecision(6));
      if (/e/.test(s)) return sci(v, 3);
      const neg = s[0] === '-';
      if (neg) s = s.slice(1);
      let [e, d] = s.split('.');
      e = e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      return (neg ? MOINS : '') + (d ? e + ',' + d : e);
    }
    const [e, d] = (Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : v).toFixed(dec).replace('-', MOINS).split('.');
    return e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? ',' + d : '');
  }
  // « de » devant un nom tiré au hasard : de(Jupiter), d'Uranus, d'un satellite, de l'ISS
  const de = nom => (/^[aeéèiouyh]/i.test(nom) && nom !== 'Hubble' ? 'd\'' : 'de ') + nom;
  // n chiffres significatifs, zéros finaux gardés : 4,70 ; −0,107
  function cs(v, n) {
    const e = Math.floor(Math.log10(Math.abs(v) || 1));
    if (e >= n) return fmt(Math.round(v));
    return v.toPrecision(n).replace('-', MOINS).replace('.', ',');
  }
  function sci(v, c) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = +(v / Math.pow(10, e)).toFixed((c || 2) - 1);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return `${fmt(m, (c || 2) - 1)} × 10<sup>${String(e).replace('-', MOINS)}</sup>`;
  }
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
  const demo = lignes => `<div class="sp-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="sp-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="sp-demo-suite">${t}</p>` : `<p>${t}</p>`;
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
  /* Arrondi écrit dans la correction : dernier résultat (nombre qui suit = ou ≈) qui est un arrondi de la valeur,
     avec au moins 2 chiffres, et que la question accepte ; '' si la valeur y est écrite en entier ou s'il n'y en a pas */
  function commeCorrection(p) {
    if (!p.valeur || p.entier || Number.isInteger(p.valeur) && Math.abs(p.valeur) < 100) return '';
    const txt = String(p.solution || p.correction || '').replace(/<sup>/g, '^').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    const re = /[=≈:]\s*[−-]?((?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:,\d+)?)(?:\s*×\s*10\^([−-]?\d+))?(?![\d,]*\s*(?:×|\^|\/|\+|−\s))/g, v = Math.abs(p.valeur);
    let m, r = '';
    while ((m = re.exec(txt))) {
      if (m[2]) {                                              // a × 10ⁿ : écrit en entier dans la case
        const n = +m[2].replace('−', '-'), y = lire(m[1]) * Math.pow(10, n);
        if (/^\d(,\d+)?$/.test(m[1]) && n > 0 && n < 7 && Math.abs(y - v) <= .5 * Math.pow(10, n - (m[1].split(',')[1] || '').length) * (1 + 1e-6) && Math.abs(y - v) <= tolere(p, v)) r = fmt(y);
        continue;
      }
      const t = m[1].replace(/\s/g, ''), x = lire(t), d = (t.split(',')[1] || '').length;
      if (Math.abs(x - v) < 1e-9 * v) { r = m[1]; continue; }
      const z = d ? 0 : /0*$/.exec(t)[0].length;               // 2 900 : arrondi à la centaine
      if (t.replace(/^[0,]+|,/g, '').length - z >= 2 && Math.abs(x - v) <= .5 * Math.pow(10, z - d) * (1 + 1e-6) && Math.abs(x - v) <= tolere(p, v)) r = m[1];
    }
    return r && (p.valeur < 0 ? '−' : '') + r;
  }
  // plus grand écart accepté par la question
  const tolere = (p, v) => (p.tol != null ? p.tol : v * (p.rel == null ? .005 : p.rel)) + 1e-12;

  // valeur affichée par « Afficher la réponse »
  function affichage(p) {
    if (p.affiche) return p.affiche;
    if (p.cs) return cs(p.valeur, p.cs);
    if (p.dec != null) return fmt(p.valeur, p.dec);
    const arrondi = commeCorrection(p);                        // sinon : arrondie comme dans la correction
    if (arrondi) return arrondi;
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
      if (juste(v, p)) { ch.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { ch.input.value = affichage(p); ch.desactiver(true); bVal.fermer(); } };
  }

  // Expression à trous : p.label, p.morceaux = [texte HTML | { v, tol, rel, aria }], p.diag(valeurs)
  function pGabarit(zone, p, api) {
    const d = el('div', 'ph-valeur sp-gab');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    // chaque case forme un groupe insécable avec le texte qui la suit (et le texte d'ouverture
    // avec la première case) : sur un petit écran, la ligne ne se coupe qu'entre deux groupes
    const champs = [];
    let grp = el('span', 'sp-gab-grp');
    d.appendChild(grp);
    p.morceaux.forEach(m => {
      if (typeof m === 'string') { grp.appendChild(el('span', 'sp-gab-txt', m)); return; }
      if (champs.length) { grp = el('span', 'sp-gab-grp'); d.appendChild(grp); }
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
      if (proche(v, p.valeur, p.rel == null ? .03 : p.rel)) { a.desactiver(true); n.desactiver(true); bVal.fermer(); api.reussi(); return; }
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
    const g = el('div', 'sp-grille');
    g.innerHTML = p.lignes.map(l => `<div class="sp-grille-l" data-l="${l.id}">
        <div class="sp-grille-nom">${l.label}</div>
        <div class="sp-grille-ch" role="group" aria-label="${String(l.label).replace(/<[^>]+>/g, '').replace(/"/g, '')}">
          ${p.options.map(o => `<button type="button" class="sp-grille-b" data-o="${o.id}" aria-pressed="false">${o.label}</button>`).join('')}</div>
        <div class="sp-grille-apres" hidden></div></div>`).join('');
    zone.appendChild(g);
    const lignes = Array.from(g.querySelectorAll('.sp-grille-l'));
    const choisi = {};
    lignes.forEach(L => {
      L.querySelectorAll('.sp-grille-b').forEach(b => {
        b.onclick = () => {
          if (api.fini() || b.disabled) return;
          choisi[L.dataset.l] = b.dataset.o;
          L.querySelectorAll('.sp-grille-b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          L.classList.remove('ok', 'ko');
          api.effacer();
        };
      });
    });
    const bVal = boutonValider(zone);
    function terminer() {
      lignes.forEach((L, k) => {
        L.classList.remove('ko'); L.classList.add('ok');
        L.querySelectorAll('.sp-grille-b').forEach(b => { b.disabled = true; });
        const a = L.querySelector('.sp-grille-apres');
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
        lignes.forEach((L, k) => L.querySelectorAll('.sp-grille-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === p.lignes[k].bonne))));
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
     réponse » disponible tout de suite. SPL.tout reste vrai ensuite :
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
      window.SPL.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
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
        const p = q.parties[rendues++], c = el('div', 'ph-partie', `${p.q ? `<div class="ph-partie-q">${p.q}</div>` : ''}<div class="ph-partie-fig"></div><div class="callout er-retour ph-solution"><p><b>Correction</b></p><div>${p.solution || p.correction || ''}</div></div>`);
        d.appendChild(c);
        if (p.figure) p.figure(c.querySelector('.ph-partie-fig'));
        finies++; etat.erreurs += x.erreurs; etat.vue = etat.vue || x.vue; etat.details.push(x);
      });
    }
    partie();
    if (deja.length) setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    if (mode === 'cours' && window.SPL.tout) inst.deplier();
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
      window.SPL.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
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
          score += p; recap.push({ n: idx + 1, p, theme: q.theme });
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

    // écran de fin : thèmes des questions ratées (après une erreur, ou réponse affichée), avec le cours à revoir
    function aRevoir() {
      const themes = [];
      recap.filter(r => r.p < 2 && r.theme).forEach(r => {
        const t = themes.find(x => x.nom === r.theme);
        if (t) t.qs.push(r.n); else themes.push({ nom: r.theme, qs: [r.n] });
      });
      if (!themes.length) return '';
      return `<div class="sp-revoir"><p><b>À revoir</b></p><ul>${themes.map(t => {
        const c = (opts.cours || {})[t.nom];
        return `<li><span>${t.nom} <span class="er-petit">(${t.qs.map(n => 'Q' + n).join(', ')})</span></span>${c ? `<a href="${c[0]}">${c[1]} →</a>` : ''}</li>`;
      }).join('')}</ul></div>`;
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
        ${aRevoir()}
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
     SPL.fig(dessin) renvoie un emplacement HTML ; dès qu'il est dans la
     page, dessin(W) y est appelé avec la largeur disponible W (et de
     nouveau quand la largeur change) : les textes gardent leur taille
     et restent lisibles sur un téléphone. Plusieurs figures par page.
     ============================================================ */
  const DESSINS = new Map();
  let nFig = 0, nMotif = 0;
  function fig(dessin, cls) {
    const k = String(++nFig);
    DESSINS.set(k, dessin);
    return `<div class="sp-fig${cls ? ' ' + cls : ''}" data-fig="${k}"></div>`;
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
    const l = racine.matches && racine.matches('.sp-fig[data-fig]') ? [racine] : [];
    racine.querySelectorAll('.sp-fig[data-fig]').forEach(x => l.push(x));
    l.forEach(x => { const f = DESSINS.get(x.dataset.fig); if (f) monter(x, f); });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercher))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercher(document.body));

  /* ============================================================
     OUTILS INTERACTIFS PLACÉS DANS DU HTML
     SPL.outil(monter) renvoie un emplacement HTML ; dès qu'il est dans la
     page, monter(div) y construit l'outil, une seule fois.
     ============================================================ */
  const OUTILS = new Map();
  let nOutil = 0;
  function outil(f) {
    const k = String(++nOutil);
    OUTILS.set(k, f);
    return `<div class="sp-outil" data-outil="${k}"></div>`;
  }
  function chercherOutils(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.sp-outil[data-outil]') ? [racine] : [];
    racine.querySelectorAll('.sp-outil[data-outil]').forEach(x => l.push(x));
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
  // racine cubique : même dessin, avec un petit 3 au-dessus du signe
  const rac3 = x => rac(x).replace('class="racine"', 'class="racine racine-3"').replace('√</span>', '∛</span><span class="racine-ind" aria-hidden="true">3</span>');
  // nom de vecteur surmonté d'une flèche, indice hors de la flèche : V('u', 'n') → u⃗ₙ
  const V = (nom, ind) => `<span class="vec-nom">${nom}</span>${ind ? `<sub>${ind}</sub>` : ''}`;
  const MS = 'm·s<sup>−1</sup>', MS2 = 'm·s<sup>−2</sup>', GU = 'N·m<sup>2</sup>·kg<sup>−2</sup>';
  // phrase de la seconde loi de Newton, toujours la même (cours, corrections)
  const newton = (systeme, ref) => `Dans le référentiel ${ref || 'géocentrique'} supposé galiléen, pour ${systeme} de masse constante, d'après la seconde loi de Newton${'\u00a0'}:`;

  /* ============================================================
     PHYSIQUE : orbites circulaires
     ============================================================ */
  const G = 6.67e-11;
  // astres attracteurs (masse en kg, rayon moyen en m) ; Terre : valeurs du cours (bac 2013)
  const ASTRES = {
    terre: { nom: 'Terre', de: 'de la Terre', M: 5.97e24, R: 6.37e6 },
    mars: { nom: 'Mars', de: 'de Mars', M: 6.42e23, R: 3.39e6 },
    jupiter: { nom: 'Jupiter', de: 'de Jupiter', M: 1.90e27, R: 6.99e7 },
    soleil: { nom: 'Soleil', de: 'du Soleil', M: 1.99e30, R: 6.96e8 },
  };
  const vitesse = (M, r) => Math.sqrt(G * M / r);
  const periode = (M, r) => 2 * Math.PI * Math.sqrt(r * r * r / (G * M));
  const rayon = (M, T) => Math.cbrt(G * M * T * T / (4 * Math.PI * Math.PI));
  // durée en s écrite en jours, heures, minutes : 5 520 s → « 1 h 32 min » ; 2,36 × 10⁶ s → « 27 j 8 h »
  function duree(s) {
    const NB = '\u00a0';
    if (s < 3600) return Math.round(s / 60) + NB + 'min';
    if (s < 86400 * 3) {
      let h = Math.floor(s / 3600), m = Math.round((s - h * 3600) / 60);
      if (m === 60) { h++; m = 0; }
      return h + NB + 'h' + (m ? ' ' + m + NB + 'min' : '');
    }
    if (s < 86400 * 365.25 * 2) {
      let j = Math.floor(s / 86400), h = Math.round((s - j * 86400) / 3600);
      if (h === 24) { j++; h = 0; }
      return fmt(j) + NB + 'j' + (h && j < 100 ? ' ' + h + NB + 'h' : '');
    }
    return fmt(+(s / (86400 * 365.25)).toPrecision(3)) + NB + 'ans';
  }

  /* ============================================================
     PETITES FIGURES SVG
     ============================================================ */
  const ENCRE = '#16181d', ENCRE2 = '#55585f', ENCRE3 = '#8d8f94';
  /* couleurs des figures (attributs de présentation, comme VEC.C) : un objet et sa grandeur gardent
     leur couleur partout (figures, simulateur, animation) ; jamais le vert ni le rouge du juste / faux
     v : vitesse (bleu pétrole) ; a : accélération (accent de la physique) ; F : force de gravitation (fuchsia) ;
     u : vecteurs unitaires du repère de Frenet (encre) ; astre : astre attracteur (ocre) ; orbite : trajectoire ;
     aire : secteurs balayés (loi des aires) ; grille : quadrillage */
  const COUL = { v: '#0e7490', a: '#5a3fc4', F: '#b0177f', u: '#16181d', astre: '#c2570c', soleil: '#d9a21b', orbite: '#8d8f94', aire: '#5a3fc4', aire2: '#0e7490', grille: '#dcd7e8', fond: '#ebe7f8' };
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
  const svg = (w, h, contenu, aria, cls) => `<div class="sp-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="sp-figure${cls ? ' ' + cls : ''}" style="max-width:${Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${contenu}</svg></div>`;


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
     SPL.fenetre(libelle, titre, html) → code HTML d'un bouton ; un appui ouvre une
     fenêtre (<dialog>) par-dessus la page. ✕, la touche Échap ou un appui en
     dehors la ferment. Styles : sp.css (.sp-fen).
     ============================================================ */
  function fenetre(libelle, titre, html) {
    return `<button type="button" class="btn-small sp-fen-b">${libelle}</button><template class="sp-fen-t"><h3 class="sp-fen-titre">${titre}</h3>${html}</template>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.sp-fen-b');
    if (!b) return;
    const t = b.nextElementSibling;
    const d = document.createElement('dialog');
    d.className = 'sp-fen';
    d.setAttribute('aria-label', b.textContent);
    d.innerHTML = `<div class="sp-fen-corps"><button type="button" class="sp-fen-x" aria-label="Fermer">✕</button></div>`;
    d.firstChild.appendChild(t.content.cloneNode(true));
    document.body.appendChild(d);
    d.addEventListener('close', () => { d.remove(); b.focus(); });
    // appui en dehors de la fenêtre (sur le fond) : fermer
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.sp-fen-x')) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  });

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Satellite en orbite circulaire', desc: 'Repère de Frenet, gravitation universelle, mouvement circulaire uniforme d\'un satellite, vitesse et période de révolution, masse d\'un astre', fiche: 'fiche_1',
      // quatre sous-modules de cours, le simulateur, puis les questions et la fiche
      sousModules: true,
      parties: [
        { nom: 'Repère de Frenet', slug: 'frenet', cours: 'module_1a_cours', noms: { cours: 'Cours : rappels sur le repère de Frenet' } },
        { nom: 'Gravitation universelle', slug: 'gravitation', cours: 'module_1b_cours', noms: { cours: 'Cours : gravitation universelle' } },
        { nom: 'Mouvement uniforme', slug: 'uniforme', cours: 'module_1c_cours', noms: { cours: 'Cours : un mouvement circulaire uniforme' } },
        { nom: 'Vitesse et période', slug: 'vitesse', cours: 'module_1d_cours', noms: { cours: 'Cours : vitesse et période' } },
        { nom: 'Simulateur', simulation: 'module_1_simulation', noms: { simulation: 'Simulateur : satellite en orbite' } },
        { nom: 'Satellite en orbite circulaire', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Lois de Kepler', desc: '1re loi de Kepler, loi des orbites (ellipse, foyers, demi-grand axe), 2e loi, loi des aires (vitesse au périhélie et à l\'aphélie), 3e loi, loi des périodes T² / a³ = k, régression, masse de l\'astre central, satellite géostationnaire', fiche: 'fiche_2',
      // l'animation en tête (découverte), trois sous-modules de cours, puis les questions et la fiche
      sousModules: true,
      parties: [
        { nom: 'Animation', simulation: 'module_2_simulation', noms: { simulation: 'Animation : lois de Kepler' } },
        { nom: '1re et 2e lois de Kepler', slug: 'orbites', cours: 'module_2a_cours', noms: { cours: 'Cours : 1re et 2e lois de Kepler (loi des orbites, loi des aires)' } },
        { nom: '3e loi de Kepler', slug: 'periodes', cours: 'module_2b_cours', noms: { cours: 'Cours : 3e loi de Kepler (loi des périodes)' } },
        { nom: 'Satellite géostationnaire', slug: 'geostationnaire', cours: 'module_2c_cours', noms: { cours: 'Cours : satellite géostationnaire' } },
        { nom: 'Lois de Kepler', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Exercices', desc: 'Les exercices 1 à 10 de la feuille, guidés pas à pas, puis le sujet de bac 2013 et deux contextes de bac : masse d\'un astre par deux méthodes, transit d\'une exoplanète, et la démonstration complète à reconstruire', exercices: 'module_3', exNom: 'Exercices 1 à 10, A à D', nbEx: 14 },
  ];
  window.SOM.init({ nom: 'Mouvement des satellites et des planètes', id: 'satellites-planetes', cleEx: 'satellites-planetes-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  window.SPL = Object.assign(window.SPL || {}, {
    MOINS, fmt, de, cs, sci, lire, proche, fr, rac, rac3, V, demo, unite, o, fq, el, secouer, melanger, hasard, entre, champ, PARTIES, versCours, boutonValider, CALC,
    question, serie, confettis, fig, monter, outil, cap, fenetre, newton, MS, MS2, GU,
    G, ASTRES, vitesse, periode, rayon, duree,
    ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1, fl, txt, svg,
    PLAN, menu, accueil,
  });
})();
