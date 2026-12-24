/* ============================================================
   Moteur de l'application « Électrolyse » (Terminale spécialité).
   Repris de « Équilibre chimique et piles » (equilibre-piles/modules/ep.js : moteur de
   questions issu de thermodynamique, circuit-rc et cinematique/modules/cin.js, réactions,
   quotient de réaction, petites figures) ; navigation commune assets/sommaire.js,
   cours avec assets/cours.js. Figures de l'électrolyse : modules/figures.js ;
   outil « schéma d'un électrolyseur » : modules/schema.js.

   NOMBRES ET QUESTIONS
   ELY.fmt, ELY.cs, ELY.sci, ELY.lire, ELY.proche    écriture et lecture des nombres (virgule)
   ELY.o, ELY.fq.choix, ELY.fq.nombre              fabriques d'options et de parties de question
   ELY.PARTIES                                   parties : 'choix', 'nombre' (p.calc : icône calculatrice),
                                                'gabarit' (expression à trous), 'sci', 'grille' (un choix
                                                par ligne), 'perso'
   ELY.versCours(p)                              une de ces parties dans un cours (assets/cours.js)
   ELY.question(zone, q, cb, mode)               question en plusieurs parties (série, exercice)
   ELY.serie(opts)                               série de 10 questions notée sur 20
   ELY.fig(dessin), ELY.outil(monter)             figure dessinée à la largeur disponible, outil placé dans du HTML

   ÉCRITURES
   ELY.fr(h, b)               fraction sur deux étages (trait de la longueur du plus long terme)
   ELY.demo(lignes)           démonstration, une étape par ligne (suites « = », « ⟺ », « ⟹ » décalées, « > » commentaire)
   ELY.CALC                   icône calculatrice (après l'unité d'un champ)
   ELY.fenetre(lib, titre, h) bouton qui ouvre une fenêtre flottante
   ELY.E, ELY.MOLL             e⁻ ; mol·L⁻¹
   ELY.QR, ELY.QRI, ELY.QREQ    Q_r, Q_r,i, Q_r,éq
   ELY.cc(f), ELY.ci(f), ELY.ceq(f)   [X], [X]_i, [X]_éq
   ELY.puiss(f, k)            [X]^k (exposant omis pour 1)

   RÉACTIONS ET QUOTIENT DE RÉACTION
   ELY.REACTIONS              banque de réactions (cours, séries, simulateur) : espèces { f, k, etat },
                             état 'aq' (soluté), 'l' (solvant, eau), 's' (solide), 'g' ; K à 25 °C
   ELY.equation(r, fleche)    équation écrite avec les états
   ELY.qr(r, o)               expression de Q_r (écriture simplifiée : solides et eau absents) ;
                             o.indice : 'i' ou 'éq' ; o.faux : 'sansExp' | 'inverse' | 'avecSolides' | 'somme'
   ELY.valeurQr(r, c)         valeur de Q_r pour des concentrations c[f] (mol·L⁻¹)
   ELY.especesQr(r)           espèces qui apparaissent dans Q_r

   TABLEAU D'AVANCEMENT (présentation av-tab de avancement-reaction/modules/av.css, repris de
   force-acides-bases/modules/fab.js)
   ELY.tableau(o, cellule)    o = { r: [HTML], p: [HTML], fleche ('⇄' ou '→'), unite, lignes: [{ etat, x, cases }] }
   ELY.partieTableau(o)       partie 'perso' : cases { bonne: id } à remplir avec les étiquettes o.etiquettes

   FIGURES SVG (couleurs : attributs de présentation, comme VEC.C)
   ELY.COUL, ELY.fl, ELY.txt, ELY.svg, ELY.svgTxt
   (figures du chapitre : modules/figures.js)

   NAVIGATION
   ELY.PLAN, ELY.menu(cle), ELY.accueil(zone)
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
  // coupe une ligne de calcul avant chaque « = », « ≈ », « ⟹ », « → », « ⇄ » et après chaque « ; » (jamais à l'intérieur d'une balise ou d'une fraction)
  const morceaux = t => {
    const m = ['']; let p = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '<') {   // balise recopiée telle quelle ; un « < » de comparaison n'en est pas une
        const b = /^<(\/?)[a-z][^>]*>/i.exec(t.slice(i));
        if (b) { p += b[1] ? -1 : 1; m[m.length - 1] += b[0]; i += b[0].length - 1; continue; }
      }
      if (!p && m[m.length - 1].trim() && (/^[=≈⟹→⇄]$/.test(t[i]) || t[i - 1] === ';')) m.push('');
      m[m.length - 1] += t[i];
    }
    return m;
  };
  // une phrase (au moins 4 mots) passe à la ligne ; un calcul trop long pour l'écran ne se coupe qu'avant un signe = (ou une flèche →) ou après un « ; »
  const phrase = t => ((t.replace(/<su[bp]>.*?<\/su[bp]>|<[^>]+>/g, '').match(/[a-zàâéèêîôûç]{2,}/gi) || []).length >= 4);
  const demo = lignes => `<div class="ely-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="ely-demo-com">${t.slice(1).trim()}</p>`;
    if (phrase(t)) return `<p class="ely-demo-ph">${t}</p>`;
    const m = morceaux(t), h = m.length > 1 ? m.map(x => `<span class="ely-moitie">${x.trim()}</span>`).join(' ') : t;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="ely-demo-suite">${h}</p>` : `<p>${h}</p>`;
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
    if (p.cs) return cs(p.valeur, p.cs);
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
    const d = el('div', 'ph-valeur ely-gab');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    // chaque case forme un groupe insécable avec le texte qui la suit (et le texte d'ouverture
    // avec la première case) : sur un petit écran, la ligne ne se coupe qu'entre deux groupes
    const champs = [];
    let grp = el('span', 'ely-gab-grp');
    d.appendChild(grp);
    p.morceaux.forEach(m => {
      if (typeof m === 'string') { grp.appendChild(el('span', 'ely-gab-txt', m)); return; }
      if (champs.length) { grp = el('span', 'ely-gab-grp'); d.appendChild(grp); }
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
    const g = el('div', 'ely-grille');
    g.innerHTML = p.lignes.map(l => `<div class="ely-grille-l" data-l="${l.id}">
        <div class="ely-grille-nom">${l.label}</div>
        <div class="ely-grille-ch" role="group" aria-label="${String(l.label).replace(/<[^>]+>/g, '').replace(/"/g, '')}">
          ${p.options.map(o => `<button type="button" class="ely-grille-b" data-o="${o.id}" aria-pressed="false">${o.label}</button>`).join('')}</div>
        <div class="ely-grille-apres" hidden></div></div>`).join('');
    zone.appendChild(g);
    const lignes = Array.from(g.querySelectorAll('.ely-grille-l'));
    const choisi = {};
    lignes.forEach(L => {
      L.querySelectorAll('.ely-grille-b').forEach(b => {
        b.onclick = () => {
          if (api.fini() || b.disabled) return;
          choisi[L.dataset.l] = b.dataset.o;
          L.querySelectorAll('.ely-grille-b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          L.classList.remove('ok', 'ko');
          api.effacer();
        };
      });
    });
    const bVal = boutonValider(zone);
    function terminer() {
      lignes.forEach((L, k) => {
        L.classList.remove('ko'); L.classList.add('ok');
        L.querySelectorAll('.ely-grille-b').forEach(b => { b.disabled = true; });
        const a = L.querySelector('.ely-grille-apres');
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
        lignes.forEach((L, k) => L.querySelectorAll('.ely-grille-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === p.lignes[k].bonne))));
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
     réponse » disponible tout de suite. ELY.tout reste vrai ensuite :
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
      window.ELY.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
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
    if (mode === 'cours' && window.ELY.tout) inst.deplier();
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
      window.ELY.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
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
     ELY.fig(dessin) renvoie un emplacement HTML ; dès qu'il est dans la
     page, dessin(W) y est appelé avec la largeur disponible W (et de
     nouveau quand la largeur change) : les textes gardent leur taille
     et restent lisibles sur un téléphone. Plusieurs figures par page.
     ============================================================ */
  const DESSINS = new Map();
  let nFig = 0, nMotif = 0;
  function fig(dessin, cls) {
    const k = String(++nFig);
    DESSINS.set(k, dessin);
    return `<div class="ely-fig${cls ? ' ' + cls : ''}" data-fig="${k}"></div>`;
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
    const l = racine.matches && racine.matches('.ely-fig[data-fig]') ? [racine] : [];
    racine.querySelectorAll('.ely-fig[data-fig]').forEach(x => l.push(x));
    l.forEach(x => { const f = DESSINS.get(x.dataset.fig); if (f) monter(x, f); });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercher))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercher(document.body));

  /* ============================================================
     OUTILS INTERACTIFS PLACÉS DANS DU HTML
     ELY.outil(monter) renvoie un emplacement HTML ; dès qu'il est dans la
     page, monter(div) y construit l'outil, une seule fois.
     ============================================================ */
  const OUTILS = new Map();
  let nOutil = 0;
  function outil(f) {
    const k = String(++nOutil);
    OUTILS.set(k, f);
    return `<div class="ely-outil" data-outil="${k}"></div>`;
  }
  function chercherOutils(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.ely-outil[data-outil]') ? [racine] : [];
    racine.querySelectorAll('.ely-outil[data-outil]').forEach(x => l.push(x));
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
     ÉCRITURES DU CHAPITRE
     ============================================================ */
  const E = 'e<sup>−</sup>', MOLL = 'mol·L<sup>−1</sup>';
  const QR = 'Q<sub>r</sub>', QRI = 'Q<sub>r,i</sub>', QREQ = 'Q<sub>r,éq</sub>';
  // concentrations : [X], [X]_i, [X]_éq
  const cc = f => `[${f}]`, ci = f => `[${f}]<sub>i</sub>`, ceq = f => `[${f}]<sub>éq</sub>`;
  // [X]^k (exposant omis pour 1) ; ind : indice 'i' ou 'éq'
  const puiss = (f, k, ind) => `[${f}]${ind ? `<sub>${ind}</sub>` : ''}${k > 1 ? `<sup>${k}</sup>` : ''}`;
  // nombre stœchiométrique devant une formule (1 : rien d'écrit)
  const kf = (k, f) => (k > 1 ? k + ' ' : '') + f;

  /* ============================================================
     RÉACTIONS (banque commune : cours, séries, exercices, simulateur)
     Espèce : { id (texte), f (HTML), k (nombre stœchiométrique), etat : 'aq' soluté,
     'l' solvant (eau), 's' solide, 'g' gaz }. Seuls les solutés figurent dans Q_r
     (écriture simplifiée, c° = 1 mol·L⁻¹) ; le solvant et les solides ont une activité égale à 1.
     K : constante d'équilibre à 25 °C (null si l'énoncé n'en donne pas).
     ============================================================ */
  const X = (id, f, k, etat) => ({ id, f, k, etat: etat || 'aq' });
  const H2O = 'H<sub>2</sub>O', H3O = 'H<sub>3</sub>O<sup>+</sup>', HO = 'HO<sup>−</sup>';
  const REACTIONS = {
    acide: { nom: 'acide éthanoïque et eau', K: 1.6e-5, Ktxt: '1,6 × 10<sup>−5</sup>',
      r: [X('AH', 'CH<sub>3</sub>COOH', 1), X('H2O', H2O, 1, 'l')], p: [X('A-', 'CH<sub>3</sub>COO<sup>−</sup>', 1), X('H3O+', H3O, 1)] },
    ammoniac: { nom: 'ammoniac et eau', K: 1.8e-5, Ktxt: '1,8 × 10<sup>−5</sup>',
      r: [X('NH3', 'NH<sub>3</sub>', 1), X('H2O', H2O, 1, 'l')], p: [X('NH4+', 'NH<sub>4</sub><sup>+</sup>', 1), X('HO-', HO, 1)] },
    autoprotolyse: { nom: 'autoprotolyse de l\'eau', K: 1e-14, Ktxt: '1,0 × 10<sup>−14</sup>',
      r: [X('H2O', H2O, 2, 'l')], p: [X('H3O+', H3O, 1), X('HO-', HO, 1)] },
    nipb: { nom: 'nickel et ions plomb', K: 2.7e3, Ktxt: '2,7 × 10<sup>3</sup>',
      r: [X('Ni', 'Ni', 1, 's'), X('Pb2+', 'Pb<sup>2+</sup>', 1)], p: [X('Ni2+', 'Ni<sup>2+</sup>', 1), X('Pb', 'Pb', 1, 's')] },
    cuzn: { nom: 'ions cuivre et zinc', K: 2e37, Ktxt: '2 × 10<sup>37</sup>',
      r: [X('Cu2+', 'Cu<sup>2+</sup>', 1), X('Zn', 'Zn', 1, 's')], p: [X('Cu', 'Cu', 1, 's'), X('Zn2+', 'Zn<sup>2+</sup>', 1)] },
    agfe: { nom: 'ions argent et ions fer(II)', K: 3.2, Ktxt: '3,2',
      r: [X('Ag+', 'Ag<sup>+</sup>', 1), X('Fe2+', 'Fe<sup>2+</sup>', 1)], p: [X('Ag', 'Ag', 1, 's'), X('Fe3+', 'Fe<sup>3+</sup>', 1)] },
    cuag: { nom: 'cuivre et ions argent', K: 2.2e15, Ktxt: '2,2 × 10<sup>15</sup>',
      r: [X('Cu', 'Cu', 1, 's'), X('Ag+', 'Ag<sup>+</sup>', 2)], p: [X('Cu2+', 'Cu<sup>2+</sup>', 1), X('Ag', 'Ag', 2, 's')] },
    agpb: { nom: 'argent et ions plomb', K: 3.3e-32, Ktxt: '3,3 × 10<sup>−32</sup>',
      r: [X('Ag', 'Ag', 2, 's'), X('Pb2+', 'Pb<sup>2+</sup>', 1)], p: [X('Ag+', 'Ag<sup>+</sup>', 2), X('Pb', 'Pb', 1, 's')] },
    sncu: { nom: 'étain et ions cuivre', K: 1e16, Ktxt: '10<sup>16</sup>',
      r: [X('Sn', 'Sn', 1, 's'), X('Cu2+', 'Cu<sup>2+</sup>', 1)], p: [X('Sn2+', 'Sn<sup>2+</sup>', 1), X('Cu', 'Cu', 1, 's')] },
    i2al: { nom: 'diiode et aluminium', K: null,
      r: [X('I2', 'I<sub>2</sub>', 3), X('Al', 'Al', 2, 's')], p: [X('I-', 'I<sup>−</sup>', 6), X('Al3+', 'Al<sup>3+</sup>', 2)] },
    h2o2: { nom: 'eau oxygénée et ions iodure', K: null,
      r: [X('H2O2', 'H<sub>2</sub>O<sub>2</sub>', 1), X('I-', 'I<sup>−</sup>', 2), X('H+', 'H<sup>+</sup>', 2)], p: [X('I2', 'I<sub>2</sub>', 1), X('H2O', H2O, 2, 'l')] },
    javel: { nom: 'dismutation des ions hypochlorite', K: null,
      r: [X('ClO-', 'ClO<sup>−</sup>', 3)], p: [X('Cl-', 'Cl<sup>−</sup>', 2), X('ClO3-', 'ClO<sub>3</sub><sup>−</sup>', 1)] },
    ascorbique: { nom: 'diiode et acide ascorbique', K: 3.8e16, Ktxt: '3,8 × 10<sup>16</sup>',
      r: [X('I2', 'I<sub>2</sub>', 1), X('C6H8O6', 'C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>', 1)],
      p: [X('I-', 'I<sup>−</sup>', 2), X('C6H6O6', 'C<sub>6</sub>H<sub>6</sub>O<sub>6</sub>', 1), X('H+', 'H<sup>+</sup>', 2)] },
    alcu: { nom: 'ions cuivre et aluminium', K: 1e200, Ktxt: '10<sup>200</sup>',
      r: [X('Cu2+', 'Cu<sup>2+</sup>', 3), X('Al', 'Al', 2, 's')], p: [X('Cu', 'Cu', 3, 's'), X('Al3+', 'Al<sup>3+</sup>', 2)] },
  };
  Object.keys(REACTIONS).forEach(k => { REACTIONS[k].id = k; });
  const ETATS = { aq: 'aq', l: 'ℓ', s: 's', g: 'g' };
  // équation écrite, avec les états physiques (o.etats : false pour les omettre)
  function equation(r, fleche, o) {
    o = o || {};
    const e = x => kf(x.k, x.f) + (o.etats === false ? '' : `(${ETATS[x.etat]})`);
    return `${r.r.map(e).join(' + ')} ${fleche || '⇄'} ${r.p.map(e).join(' + ')}`;
  }
  const dansQr = x => x.etat === 'aq' || x.etat === 'g';
  const especesQr = r => r.r.concat(r.p).filter(dansQr);
  /* Expression de Q_r (écriture simplifiée) ; o.indice ('i', 'éq') ;
     o.faux : erreur classique pour les QCM : 'sansExp' (exposants oubliés), 'inverse' (fraction
     renversée), 'avecSolides' (solides et eau écrits), 'coef' (nombres stœchiométriques en facteur) */
  function qr(r, o) {
    o = o || {};
    const garde = o.faux === 'avecSolides' ? () => true : dansQr;
    const terme = x => (o.faux === 'coef' ? (x.k > 1 ? x.k : '') + puiss(x.f, 1, o.indice)
      : puiss(x.f, o.faux === 'sansExp' ? 1 : x.k, o.indice));
    let h = r.p.filter(garde).map(terme).join(' '), b = r.r.filter(garde).map(terme).join(' ');
    if (o.faux === 'inverse') [h, b] = [b, h];
    if (!b) return h || '1';
    return fr(h || '1', b);
  }
  // distracteurs possibles d'une expression de Q_r (sans doublon avec la bonne)
  function fauxQr(r) {
    const l = [];
    if (r.r.concat(r.p).some(x => x.k > 1 && dansQr(x))) l.push('sansExp', 'coef');
    if (r.r.concat(r.p).some(x => !dansQr(x))) l.push('avecSolides');
    l.push('inverse');
    return l;
  }
  // valeur de Q_r : c[id] en mol·L⁻¹
  function valeurQr(r, c) {
    let v = 1;
    r.p.filter(dansQr).forEach(x => { v *= Math.pow(c[x.id], x.k); });
    r.r.filter(dansQr).forEach(x => { v /= Math.pow(c[x.id], x.k); });
    return v;
  }
  // sens d'évolution spontanée : 'direct', 'indirect' ou 'equilibre'
  const sens = (Q, K) => (Math.abs(Math.log10(Q / K)) < 1e-9 ? 'equilibre' : Q < K ? 'direct' : 'indirect');

  /* ============================================================
     TABLEAU D'AVANCEMENT
     Même présentation que les tableaux de « Avancement d'une réaction »
     (classes av-tab de avancement-reaction/modules/av.css), repris de
     force-acides-bases/modules/fab.js ; lignes « initial », « final »…
     ============================================================ */
  function entete(o) {
    const esp = o.r.concat(o.p), nR = o.r.length;
    return esp.map((f, j) => {
      const op = j === 0 ? '' : j === nR ? `av-op ${o.fleche === '→' ? 'av-op-fleche' : 'ely-op-eq'}` : 'av-op av-op-plus';
      return `<th class="av-esp ${op}"><span class="av-esp-f">${f}</span></th>`;
    }).join('');
  }
  function tableau(o, cellule) {
    cellule = cellule || (x => x);
    const tete = `<tr><th>État</th><th><span class="av-long">Avancement</span><span class="av-court">Av.</span></th>${entete(o)}</tr>`;
    const corps = o.lignes.map((l, i) => `<tr><td class="etat">${l.etat}</td><td class="x">${l.x}</td>${l.cases.map((x, j) => `<td>${cellule(x, i, j)}</td>`).join('')}</tr>`).join('');
    return `<div class="av-tab-wrap ely-tab"><table class="av-tab"><thead>${tete}</thead><tbody>${corps}</tbody></table>` +
      `<p class="av-tab-unite">en ${o.unite || 'mol'}</p></div>`;
  }
  // étiquettes à placer : toucher une étiquette puis une case (ou la case puis l'étiquette)
  function partieTableau(o) {
    return {
      type: 'perso', q: o.q, solution: o.solution, correction: o.correction,
      monter(zone, api) {
        const trous = [];
        const html = tableau(o, (x, i, j) => {
          if (!x || typeof x !== 'object') return x;
          trous.push({ i, j, bonne: x.bonne, choix: null });
          return `<button type="button" class="ely-trou" data-t="${trous.length - 1}" aria-label="Case à compléter">…</button>`;
        });
        const box = el('div', 'ely-tab-exo');
        box.innerHTML = html + `<p class="er-petit">Touche une étiquette, puis la case où elle va (ou la case, puis l'étiquette).</p>
          <div class="ely-etiquettes-t">${o.etiquettes.map(e => `<button type="button" class="ely-etiq-t" data-e="${e.id}" aria-pressed="false">${e.label}</button>`).join('')}</div>
          <div class="er-actions ph-actions-partie"><button type="button" class="btn-primary" data-a="val">Valider</button></div>`;
        zone.appendChild(box);
        const lab = id => o.etiquettes.find(e => e.id === id).label;
        const bTrous = Array.from(box.querySelectorAll('.ely-trou')), bEt = Array.from(box.querySelectorAll('.ely-etiq-t'));
        let etiq = null, trou = null, fini = false;
        function marquer() {
          bEt.forEach(b => b.setAttribute('aria-pressed', b.dataset.e === etiq ? 'true' : 'false'));
          bTrous.forEach((b, k) => b.classList.toggle('choisi', k === trou));
        }
        function poser(k, id) {
          trous[k].choix = id;
          bTrous[k].innerHTML = lab(id);
          bTrous[k].classList.add('rempli');
          bTrous[k].classList.remove('ok', 'ko');
          etiq = null; trou = null; marquer(); api.effacer();
        }
        bEt.forEach(b => { b.onclick = () => { if (fini) return; if (trou != null) poser(trou, b.dataset.e); else { etiq = etiq === b.dataset.e ? null : b.dataset.e; marquer(); } }; });
        bTrous.forEach((b, k) => { b.onclick = () => { if (fini) return; if (etiq) poser(k, etiq); else { trou = trou === k ? null : k; marquer(); } }; });
        const bVal = box.querySelector('[data-a="val"]');
        bVal.onclick = () => {
          if (fini || api.fini()) return;
          if (trous.some(t => !t.choix)) { secouer(box); api.message('Complète toutes les cases du tableau.'); return; }
          const faux = trous.filter(t => t.choix !== t.bonne);
          trous.forEach((t, k) => { bTrous[k].classList.toggle('ok', t.choix === t.bonne); bTrous[k].classList.toggle('ko', t.choix !== t.bonne); });
          if (!faux.length) { fini = true; bTrous.concat(bEt).forEach(b => { b.disabled = true; }); bVal.parentNode.remove(); api.reussi(); return; }
          const d = o.diag ? o.diag(faux, trous) : null;
          api.erreur(`${faux.length > 1 ? 'Les cases en rouge sont fausses.' : 'La case en rouge est fausse.'}${d ? ' ' + d : ''}`);
          secouer(box);
        };
        return {
          montrer() {
            trous.forEach((t, k) => { bTrous[k].innerHTML = lab(t.bonne); bTrous[k].classList.remove('ko'); bTrous[k].classList.add('ok', 'rempli'); });
            fini = true; bTrous.concat(bEt).forEach(b => { b.disabled = true; });
            if (bVal.parentNode) bVal.parentNode.remove();
          },
        };
      },
    };
  }

  /* ============================================================
     PETITES FIGURES SVG
     ============================================================ */
  const ENCRE = '#16181d', ENCRE2 = '#55585f', ENCRE3 = '#8d8f94';
  /* couleurs des figures (attributs de présentation, comme VEC.C) : une grandeur garde sa couleur partout
     (cours, simulateur, exercices) ; jamais le vert ni le rouge du juste / faux
     e : électrons (accent de la chimie) ; I : courant (encre) ; ions : ions du pont salin (encre 2) ;
     Q : quotient de réaction (fuchsia) ; K : constante d'équilibre (ocre) ; solution : fond des solutions ;
     metal : électrodes ; cuivre, zinc… : métaux du schéma de l'expérience */
  const COUL = { e: '#0a7d57', eTexte: '#075c40', I: '#16181d', ions: '#55585f', Q: '#b0177f', K: '#8a6a00',
    solution: '#e2f1ea', bleu: '#d6e6f2', jaune: '#f3e3b8', metal: '#c9c4b9', cuivre: '#b5651d', zinc: '#a9b0bb', argent: '#ced4da',
    pont: '#dfdbd2', grille: '#dfdbd2', fond: '#e2f1ea' };
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const POLICE = 'Hanken Grotesk, Arial, sans-serif';
  // texte HTML (Zn<sup>2+</sup>, e<sup>−</sup>, H<sub>2</sub>) écrit dans un <text> SVG avec des <tspan>
  function svgTxt(html, taille) {
    const t = taille || 14, d = Math.round(t * .38);
    return String(html).replace(/<sup>(.*?)<\/sup>/g, `<tspan dy="-${d}" font-size="${Math.round(t * .7)}">$1</tspan><tspan dy="${d}">​</tspan>`)
      .replace(/<sub>(.*?)<\/sub>/g, `<tspan dy="${d}" font-size="${Math.round(t * .7)}">$1</tspan><tspan dy="-${d}">​</tspan>`)
      .replace(/<(?!\/?tspan)[^>]+>/g, '');
  }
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
  const svg = (w, h, contenu, aria, cls) => `<div class="ely-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="ely-figure${cls ? ' ' + cls : ''}" style="max-width:${Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${contenu}</svg></div>`;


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
     ELY.fenetre(libelle, titre, html) → code HTML d'un bouton ; un appui ouvre une
     fenêtre (<dialog>) par-dessus la page. ✕, la touche Échap ou un appui en
     dehors la ferment. Styles : th.css (.ely-fen).
     ============================================================ */
  function fenetre(libelle, titre, html) {
    return `<button type="button" class="btn-small ely-fen-b">${libelle}</button><template class="ely-fen-t"><h3 class="ely-fen-titre">${titre}</h3>${html}</template>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.ely-fen-b');
    if (!b) return;
    const t = b.nextElementSibling;
    const d = document.createElement('dialog');
    d.className = 'ely-fen';
    d.setAttribute('aria-label', b.textContent);
    d.innerHTML = `<div class="ely-fen-corps"><button type="button" class="ely-fen-x" aria-label="Fermer">✕</button></div>`;
    d.firstChild.appendChild(t.content.cloneNode(true));
    document.body.appendChild(d);
    d.addEventListener('close', () => { d.remove(); b.focus(); });
    // appui en dehors de la fenêtre (sur le fond) : fermer
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.ely-fen-x')) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  });

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'De la pile à l\'électrolyse', desc: 'Rappel express de la pile, pile usée (Q<sub>r</sub> = K), transformation forcée par un générateur : Q<sub>r</sub> s\'éloigne de K', fiche: 'fiche_1',
      sousModules: true,
      parties: [
        { nom: 'De la pile à l\'électrolyse', slug: 'pile', cours: 'module_1_cours', noms: { cours: 'Cours : de la pile à l\'électrolyse' } },
        { nom: 'Animation', simulation: 'module_1_simulation', noms: { simulation: 'Animation : recharger une pile' } },
        { nom: 'De la pile à l\'électrolyse', questions: 'module_1_questions' }] },
    { n: 2, titre: 'L\'électrolyseur', desc: 'Constitution, électrodes inertes ou non, anode (oxydation, reliée à la borne +) et cathode (réduction, reliée à la borne −), sens des électrons, réaction forcée, électrolyse de l\'eau', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'L\'électrolyseur', slug: 'electrolyseur', cours: 'module_2_cours', noms: { cours: 'Cours : l\'électrolyseur' } },
        { nom: 'Atelier', simulation: 'module_2_simulation', noms: { simulation: 'Atelier : schéma d\'un électrolyseur' } },
        { nom: 'L\'électrolyseur', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Quantité de matière et durée', desc: 'Q = I × Δt = n(e<sup>−</sup>) × F, lien avec les demi-équations, durée d\'un dépôt, masse déposée, intensité, volume de gaz', fiche: 'fiche_3',
      parties: [{ nom: 'Quantité de matière et durée', cours: 'module_3_cours', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Stocker et convertir l\'énergie', desc: 'Transformations forcées et spontanées, accumulateurs, pile à combustible, photosynthèse et respiration, enjeux', fiche: 'fiche_4',
      parties: [{ nom: 'Stocker et convertir l\'énergie', cours: 'module_4_cours', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Exercices', desc: 'Les exercices 1 à 11 de la feuille, guidés pas à pas', exercices: 'module_5', exNom: 'Exercices 1 à 11', nbEx: 11 },
  ];
  window.SOM.init({ nom: 'Électrolyse', id: 'electrolyse', cleEx: 'electrolyse-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  window.ELY = Object.assign(window.ELY || {}, {
    MOINS, fmt, cs, sci, lire, proche, fr, demo, o, fq, el, secouer, melanger, hasard, entre, champ, PARTIES, versCours, boutonValider, CALC,
    question, serie, confettis, fig, monter, outil, cap, fenetre,
    E, MOLL, QR, QRI, QREQ, cc, ci, ceq, puiss, kf, X, REACTIONS, ETATS, equation, dansQr, especesQr, qr, fauxQr, valeurQr, sens,
    tableau, partieTableau,
    ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1, fl, txt, svg, svgTxt,
  });
  window.ELY.PLAN = PLAN; window.ELY.menu = menu; window.ELY.accueil = accueil;
})();
