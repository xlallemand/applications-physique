/* ============================================================
   Moteur de l'application « Titrages » (Terminale spécialité).
   Moteur de questions repris de « Méthodes physiques d'analyse »
   (analyse-physique/modules/ap.js, lui-même issu de cinematique/modules/cin.js) ;
   navigation commune assets/sommaire.js, cours avec assets/cours.js.

   NOMBRES ET QUESTIONS
   TI.fmt, TI.cs, TI.sci, TI.lire, TI.proche  écriture et lecture des nombres (virgule)
   TI.o, TI.fq.choix, TI.fq.nombre             fabriques d'options et de parties de question
   TI.PARTIES                                  parties : 'choix', 'nombre' (p.calc : icône calculatrice),
                                               'gabarit' (expression à trous), 'sci', 'grille' (un choix
                                               par ligne), 'perso'
   TI.versCours(p)                             une de ces parties dans un cours (assets/cours.js)
   TI.question(zone, q, cb, mode)              question en plusieurs parties (série, exercice)
   TI.serie(opts)                              série de 10 questions notée sur 20
   TI.fig(dessin), TI.outil(monter)            figure dessinée à la largeur disponible, outil placé dans du HTML

   ÉCRITURES
   TI.fr(h, b)                fraction sur deux étages (trait de la longueur du plus long terme)
   TI.demo(lignes)            démonstration ou calcul, une étape par ligne (suites « = », « ⟺ » décalées)
   TI.CALC                    icône calculatrice (après l'unité d'un champ)
   TI.MOLL, TI.SM, TI.MSL …   unités du chapitre

   CHIMIE DU TITRAGE (sans DOM)
   TI.F(f)                    formule compacte → HTML : 'H3O^+' → H₃O⁺, 'S2O3^2-' → S₂O₃²⁻
   TI.atomes(f)               { atomes: { H: 3, O: 1 }, charge: 1 } d'une formule compacte
   TI.equilibree(r, p)        réactifs et produits [[coef, formule]] : atomes et charges conservés ?
   TI.equation(r, p)          HTML de l'équation « a A + b B → … »
   TI.SOLUTIONS               acides et bases usuels : nom → ions apportés et espèce qui réagit (connaitre : formule à connaître)
   TI.esp(nom, o)             nom d'une espèce dans un énoncé, avec sa formule (ou, si elle est à connaître,
                              un indice cliquable qui propose de l'afficher) ; TI.ESPECES : les formules

   SCHÉMA DU TITRAGE
   TI.schema(o)               HTML du schéma burette + bécher + agitateur, deux cadres reliés :
                              o = { bur: [lignes HTML], bec: [lignes HTML], zones: true (cadres vides,
                              attributs data-r="bur" / data-r="bec"), petit }

   FIGURES SVG (couleurs : attributs de présentation, comme VEC.C)
   TI.COUL                    couleurs des grandeurs (burette, bécher, courbes)
   TI.fl, TI.txt, TI.svg      flèche, texte, cadre de figure

   NAVIGATION
   TI.PLAN, TI.menu(cle), TI.accueil(zone)

   Les styles des cartes, boutons et écrans de fin viennent de
   equilibrer-reactions/modules/er.css ; ceux des questions, des
   écritures et des figures de ti.css.
   ============================================================ */
(function () {
  'use strict';

  const MOINS = '−', NB = '\u00a0';

  /* ============================================================
     NOMBRES
     ============================================================ */
  // petite marge avant d'arrondir : 4,05 est rangé 4,0499999… par le navigateur, on veut 4,1
  const marge = v => v * (1 + 1e-12);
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
    let s = (Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : marge(v)).toFixed(dec);
    return s.replace('-', MOINS).replace('.', ',');
  }
  // n chiffres significatifs, zéros finaux gardés : 4,70 ; −0,107
  function cs(v, n) {
    const e = Math.floor(Math.log10(Math.abs(v) || 1));
    if (e >= n) return fmt(Math.round(marge(v)));
    return marge(v).toPrecision(n).replace('-', MOINS).replace('.', ',');
  }
  function sci(v, c) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = +marge(v / Math.pow(10, e)).toFixed((c || 2) - 1);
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
     (suite du calcul), de même qu'une ligne qui commence par « + » (suite d'une somme trop longue) ;
     une ligne qui commence par « > » est un commentaire (« donc », « avec … ») */
  const demo = lignes => `<div class="ti-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="ti-demo-com">${t.slice(1).trim()}</p>`;
    if (/^(=|⟺|⟹|≈|\+)/.test(t)) return `<p class="ti-demo-suite">${t}</p>`;
    // une phrase (au moins 3 mots de 4 lettres) passe à la ligne ; une égalité ne se coupe pas
    return (t.replace(/<[^>]*>/g, '').match(/[a-zà-ÿœ]{4,}/gi) || []).length >= 3 ? `<p class="ti-demo-phrase">${t}</p>` : `<p>${t}</p>`;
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

  // Choix parmi des boutons : p.options [{ id, label }], p.bonne, p.indice ou p.indices[id], p.colonne ;
  // p.surChoix(id) : appelée à chaque choix, juste ou faux (et avec la bonne réponse quand elle est affichée)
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
        if (p.surChoix) p.surChoix(o.id);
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
    return { montrer() { bs.forEach(({ b, o }) => { b.disabled = true; if (o.id === p.bonne) b.classList.add('juste'); }); if (p.surChoix) p.surChoix(p.bonne); } };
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
    const d = el('div', 'ph-valeur ti-gab');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    // chaque case forme un groupe insécable avec le texte qui la suit (et le texte d'ouverture
    // avec la première case) : sur un petit écran, la ligne ne se coupe qu'entre deux groupes
    const champs = [];
    let grp = el('span', 'ti-gab-grp');
    d.appendChild(grp);
    p.morceaux.forEach(m => {
      if (typeof m === 'string') { grp.appendChild(el('span', 'ti-gab-txt', m)); return; }
      if (champs.length) { grp = el('span', 'ti-gab-grp'); d.appendChild(grp); }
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
        let e = Math.floor(Math.log10(Math.abs(p.valeur)) + 1e-12), m = +marge(p.valeur / Math.pow(10, e)).toFixed((p.cs || 2) - 1);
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

  /* ---------- Défilement automatique pendant un glisser : près du haut ou du bas de l'écran, la page défile ---------- */
  const defil = { y: -1, raf: null };
  function suivreY(e) { defil.y = e.clientY; }
  function tick() {
    const h = innerHeight, y = defil.y, haut = 110, bas = 60;
    let dy = 0;
    if (y >= 0 && y < haut) dy = -Math.min(16, Math.ceil((haut - y) / 4));
    else if (y > h - bas) dy = Math.min(16, Math.ceil((y - (h - bas)) / 4));
    if (dy) scrollBy(0, dy);
    defil.raf = requestAnimationFrame(tick);
  }
  function debutDefil() {
    defil.y = -1;
    addEventListener('pointermove', suivreY);
    if (!defil.raf) defil.raf = requestAnimationFrame(tick);
  }
  function finDefil() {
    removeEventListener('pointermove', suivreY);
    if (defil.raf) cancelAnimationFrame(defil.raf);
    defil.raf = null;
  }

  /* Grille de choix : une ligne par élément, un choix par ligne, toutes validées ensemble
     (« Entoure l'adjectif qui convient », angle α de chaque force…)
     p.lignes [{ id, label (HTML), bonne (id d'option), indices { id d'option: diagnostic }, apres (HTML affiché une fois réussi) }]
     p.options [{ id, label }] : les mêmes pour chaque ligne ; p.diag(fausses) → diagnostic d'ensemble (facultatif) */
  function pGrille(zone, p, api) {
    const g = el('div', 'ti-grille');
    g.innerHTML = p.lignes.map(l => `<div class="ti-grille-l" data-l="${l.id}">
        <div class="ti-grille-nom">${l.label}</div>
        <div class="ti-grille-ch" role="group" aria-label="${String(l.label).replace(/<[^>]+>/g, '').replace(/"/g, '')}">
          ${p.options.map(o => `<button type="button" class="ti-grille-b" data-o="${o.id}" aria-pressed="false">${o.label}</button>`).join('')}</div>
        <div class="ti-grille-apres" hidden></div></div>`).join('');
    zone.appendChild(g);
    const lignes = Array.from(g.querySelectorAll('.ti-grille-l'));
    const choisi = {};
    lignes.forEach(L => {
      L.querySelectorAll('.ti-grille-b').forEach(b => {
        b.onclick = () => {
          if (api.fini() || b.disabled) return;
          choisi[L.dataset.l] = b.dataset.o;
          L.querySelectorAll('.ti-grille-b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          L.classList.remove('ok', 'ko');
          api.effacer();
        };
      });
    });
    const bVal = boutonValider(zone);
    function terminer() {
      lignes.forEach((L, k) => {
        L.classList.remove('ko'); L.classList.add('ok');
        L.querySelectorAll('.ti-grille-b').forEach(b => { b.disabled = true; });
        const a = L.querySelector('.ti-grille-apres');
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
        lignes.forEach((L, k) => L.querySelectorAll('.ti-grille-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === p.lignes[k].bonne))));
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
     réponse » disponible tout de suite. TI.tout reste vrai ensuite :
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
      window.TI.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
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
    if (mode === 'cours' && window.TI.tout) inst.deplier();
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
      window.TI.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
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
     TI.fig(dessin) renvoie un emplacement HTML ; dès qu'il est dans la
     page, dessin(W) y est appelé avec la largeur disponible W (et de
     nouveau quand la largeur change) : les textes gardent leur taille
     et restent lisibles sur un téléphone. Plusieurs figures par page.
     ============================================================ */
  const DESSINS = new Map();
  let nFig = 0, nMotif = 0;
  function fig(dessin, cls) {
    const k = String(++nFig);
    DESSINS.set(k, dessin);
    return `<div class="ti-fig${cls ? ' ' + cls : ''}" data-fig="${k}"></div>`;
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
    // pour redessiner après un changement des données de la figure (zone de virage ajoutée…)
    div._redessiner = () => { largeur = 0; tracerIci(); };
    tracerIci();
  }
  // les emplacements ajoutés à la page (cours, questions, exercices) sont dessinés tout seuls
  function chercher(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.ti-fig[data-fig]') ? [racine] : [];
    racine.querySelectorAll('.ti-fig[data-fig]').forEach(x => l.push(x));
    l.forEach(x => { const f = DESSINS.get(x.dataset.fig); if (f) monter(x, f); });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercher))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercher(document.body));

  /* ============================================================
     OUTILS INTERACTIFS PLACÉS DANS DU HTML
     TI.outil(monter) renvoie un emplacement HTML ; dès qu'il est dans la
     page, monter(div) y construit l'outil, une seule fois.
     ============================================================ */
  const OUTILS = new Map();
  let nOutil = 0;
  function outil(f) {
    const k = String(++nOutil);
    OUTILS.set(k, f);
    return `<div class="ti-outil" data-outil="${k}"></div>`;
  }
  function chercherOutils(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.ti-outil[data-outil]') ? [racine] : [];
    racine.querySelectorAll('.ti-outil[data-outil]').forEach(x => l.push(x));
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
     ÉCRITURES
     ============================================================ */
  // unités courantes du chapitre
  const MOLL = 'mol·L<sup>−1</sup>', MOLM3 = 'mol·m<sup>−3</sup>', SM = 'S·m<sup>−1</sup>', LAMBDA = 'S·m<sup>2</sup>·mol<sup>−1</sup>',
    LMOL = 'L·mol<sup>−1</sup>', CM1 = 'cm<sup>−1</sup>', MSCM = 'mS·cm<sup>−1</sup>';

  /* ============================================================
     PETITES FIGURES SVG
     ============================================================ */
  const ENCRE = '#16181d', ENCRE2 = '#55585f', ENCRE3 = '#8d8f94';
  /* couleurs des figures (attributs de présentation, comme VEC.C) : une grandeur garde sa couleur
     partout (figures, simulateur, formules) ; jamais le vert ni le rouge du juste / faux
     k : pente de la droite et coefficient k de la loi ; pt : point (c ; A) mesuré et ses deux lettres ;
     inc : solution inconnue et sa lecture ; spectre : courbe d'un spectre ; grille : quadrillage */
  /* couleurs des figures (attributs de présentation, comme VEC.C) ; jamais le vert ni le rouge du juste / faux
     bur : solution de la burette (titrante) et ses grandeurs ; bec : solution du bécher (titrée) et ses grandeurs ;
     courbe : courbe de titrage ; constr : constructions (tangentes, droites) ; grille : quadrillage */
  const COUL = { bur: '#c2570c', bec: '#0e7490', courbe: '#0a7d57', constr: '#5a3fc4', grille: '#e3ded3', k: '#c2570c', pt: '#5a3fc4', inc: '#0e7490', spectre: '#0a7d57', bande: '#b0177f' };
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const POLICE = 'Hanken Grotesk, Arial, sans-serif';
  // flèche de (x1, y1) à (x2, y2) ; o.ep (épaisseur), o.lt (longueur de la pointe), o.tirets
  function fl(x1, y1, x2, y2, coul, o) {
    o = o || {};
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1) return '';
    const ux = dx / L, uy = dy / L, lt = Math.min(o.lt || 10, L * .6), lw = lt * .45, bx = x2 - ux * lt, by = y2 - uy * lt;
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(bx + ux)}" y2="${f1(by + uy)}" stroke="${coul || ENCRE}" stroke-width="${o.ep || 2.2}" stroke-linecap="round"${o.tirets ? ' stroke-dasharray="5 4"' : ''}/>` +
      `<path d="M${f1(x2)},${f1(y2)} L${f1(bx - uy * lw)},${f1(by + ux * lw)} L${f1(bx + uy * lw)},${f1(by - ux * lw)} Z" fill="${coul || ENCRE}"/>`;
  }
  const txt = (x, y, t, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${t}</text>`; };
  const svg = (w, h, contenu, aria, cls) => `<div class="ti-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="ti-figure${cls ? ' ' + cls : ''}" style="max-width:${Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${contenu}</svg></div>`;

  // case vide d'un schéma, où glisser une étiquette (partie 'schema')
  const slot = id => `<span class="sc-slot" data-slot="${id}"><span class="sc-slot-ph">?</span></span>`;
  const o_ = (id, label) => ({ id, label });

  /* ============================================================
     CHIMIE DU TITRAGE : formules, équations, solutions usuelles
     ============================================================ */
  // formule compacte → HTML : chiffres en indice, charge après « ^ » en exposant (− typographique)
  function F(f) {
    const [corps, ch] = String(f).split('^');
    let h = corps.replace(/(\d+)/g, '<sub>$1</sub>');
    if (ch) h += `<sup>${ch.replace('-', MOINS)}</sup>`;
    return h;
  }
  // atomes et charge d'une formule compacte (parenthèses non utilisées dans ce chapitre)
  function atomes(f) {
    const [corps, ch] = String(f).split('^');
    const at = {};
    corps.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, n) => { at[e] = (at[e] || 0) + (n ? +n : 1); return m; });
    let charge = 0;
    if (ch) { const m = ch.match(/^(\d*)([+-])$/); charge = (m[1] ? +m[1] : 1) * (m[2] === '-' ? -1 : 1); }
    return { atomes: at, charge };
  }
  // bilan d'un membre [[coef, formule]] : { atomes, charge }
  function bilan(membre) {
    const at = {}; let charge = 0;
    membre.forEach(([k, f]) => { const a = atomes(f); for (const e in a.atomes) at[e] = (at[e] || 0) + k * a.atomes[e]; charge += k * a.charge; });
    return { atomes: at, charge };
  }
  // atomes et charges conservés ? renvoie { ok, atome (premier élément non conservé), charge (bool) }
  function equilibree(r, p) {
    const A = bilan(r), B = bilan(p);
    const els = new Set(Object.keys(A.atomes).concat(Object.keys(B.atomes)));
    for (const e of els) if ((A.atomes[e] || 0) !== (B.atomes[e] || 0)) return { ok: false, atome: e };
    if (A.charge !== B.charge) return { ok: false, charge: true };
    return { ok: true };
  }
  // équation écrite : coefficients 1 omis
  const membre = m => m.map(([k, f]) => `${k === 1 ? '' : k + NB}${F(f)}`).join(' + ');
  const equation = (r, p) => `<span class="ti-eq">${membre(r)} → ${membre(p)}</span>`;

  /* acides et bases usuels : nom de la solution → ions (ou molécules) apportés, espèce qui réagit
     (un acide fort ou une base forte est totalement dissocié : on écrit H₃O⁺ ou HO⁻) */
  const SOLUTIONS = {
    'soude':                    { autre: 'hydroxyde de sodium', ions: ['Na^+', 'HO^-'], reagit: 'HO^-', connaitre: true, type: 'base forte' },
    'potasse':                  { autre: 'hydroxyde de potassium', ions: ['K^+', 'HO^-'], reagit: 'HO^-', type: 'base forte' },
    'acide chlorhydrique':      { ions: ['H3O^+', 'Cl^-'], reagit: 'H3O^+', connaitre: true, type: 'acide fort' },
    'acide nitrique':           { ions: ['H3O^+', 'NO3^-'], reagit: 'H3O^+', type: 'acide fort' },
    'acide sulfurique':         { ions: ['H2SO4'], reagit: 'H2SO4', type: 'diacide fort (2 H⁺ par H₂SO₄)' },
    'acide éthanoïque':         { autre: 'acide acétique, vinaigre', ions: ['CH3COOH'], reagit: 'CH3COOH', connaitre: true, type: 'acide faible' },
    'acide méthanoïque':        { ions: ['HCO2H'], reagit: 'HCO2H', connaitre: true, type: 'acide faible' },
    'acide lactique':           { ions: ['C3H6O3'], reagit: 'C3H6O3', type: 'acide faible' },
    'acide ascorbique':         { autre: 'vitamine C', ions: ['C6H8O6'], reagit: 'C6H8O6', type: 'acide faible' },
    'aspirine':                 { autre: 'acide acétylsalicylique, noté HA', ions: ['HA'], reagit: 'HA', type: 'acide faible' },
    'ammoniaque':               { autre: 'solution d\'ammoniac', ions: ['NH3'], reagit: 'NH3', connaitre: true, type: 'base faible' },
    'éthanoate de sodium':      { ions: ['Na^+', 'CH3COO^-'], reagit: 'CH3COO^-', connaitre: true, type: 'base faible' },
  };

  /* tableau « Espèces à connaître par cœur » (cours 1b et fiche 1) : solutions à connaître,
     notation générique d'un acide, ions spectateurs ; o.nature : colonne « Nature » */
  const SPECTATEURS = [['ion sodium', 'Na^+'], ['ion potassium', 'K^+'], ['ion chlorure', 'Cl^-'], ['ion cuivre(II)', 'Cu^2+'], ['ion argent', 'Ag^+']];
  function tableauConnaitre(cls, o) {
    o = o || {};
    const nat = t => (o.nature ? `<td>${t}</td>` : '');
    const sol = Object.keys(SOLUTIONS).filter(n => SOLUTIONS[n].connaitre).map(n => { const s = SOLUTIONS[n];
      return `<tr><td>${n}${s.autre && o.nature ? `<br><span class="ti-petit">(${s.autre})</span>` : ''}</td><td>${s.ions.map(F).join(' + ')}</td><td><b>${F(s.reagit)}</b></td>${nat(s.type)}</tr>`; }).join('');
    const ah = `<tr><td>un acide (notation générique)</td><td>AH</td><td><b>AH</b></td>${nat('acide')}</tr>`;
    const spect = SPECTATEURS.map(([n, f]) => `<tr><td>${n}</td><td>${F(f)}</td><td>aucune</td>${nat('ion spectateur')}</tr>`).join('');
    return `<table class="${cls}"><caption>Espèces à connaître par cœur</caption><thead><tr><th>Solution ou espèce</th><th>Espèces apportées</th><th>Espèce qui réagit</th>${o.nature ? '<th>Nature</th>' : ''}</tr></thead>
      <tbody>${sol}${ah}<tr class="ti-tab-inter"><th colspan="${o.nature ? 4 : 3}">Ions spectateurs (titrages acide-base)</th></tr>${spect}</tbody></table>`;
  }

  /* ============================================================
     ESPÈCES NOMMÉES DANS LES ÉNONCÉS
     TI.esp(nom, o) : le nom suivi de la formule de l'espèce (« acide lactique C₃H₆O₃ »,
     « potasse (K⁺, HO⁻) ») ; pour une espèce à connaître par cœur, la formule n'est pas
     écrite : un indice cliquable à côté du nom rappelle qu'elle est à connaître et propose
     de l'afficher. o.texte : texte affiché à la place du nom (« la soude »).
     ============================================================ */
  const ions = (...l) => `(${l.map(F).join(', ')})`;
  const ESPECES = {
    'soude': { f: ions('Na^+', 'HO^-'), connaitre: true },
    'hydroxyde de sodium': { f: ions('Na^+', 'HO^-'), connaitre: true },
    'acide chlorhydrique': { f: ions('H3O^+', 'Cl^-'), connaitre: true },
    'acide éthanoïque': { f: F('CH3COOH'), connaitre: true },
    'acide méthanoïque': { f: F('HCO2H'), connaitre: true },
    'ammoniaque': { f: F('NH3'), connaitre: true },
    'ammoniac': { f: F('NH3'), connaitre: true },
    'éthanoate de sodium': { f: ions('Na^+', 'CH3COO^-'), connaitre: true },
    'ions éthanoate': { f: F('CH3COO^-'), connaitre: true },
    'acide': { f: 'AH', connaitre: true, nomF: 'notation générique d\'un acide' },
    'potasse': { f: ions('K^+', 'HO^-') },
    'acide nitrique': { f: ions('H3O^+', 'NO3^-') },
    'acide sulfurique': { f: F('H2SO4') },
    'acide lactique': { f: F('C3H6O3') },
    'acide ascorbique': { f: F('C6H8O6') },
    'vitamine C': { f: F('C6H8O6') },
    'aspirine': { f: 'HA' },
    'éthylamine': { f: F('C2H5NH2') },
    'diiode': { f: F('I2') },
    'eau oxygénée': { f: F('H2O2') },
    'thiosulfate de sodium': { f: `(2${NB}${F('Na^+')}, ${F('S2O3^2-')})` },
    'ions thiosulfate': { f: F('S2O3^2-') },
    'permanganate de potassium': { f: ions('K^+', 'MnO4^-') },
    'ions permanganate': { f: F('MnO4^-') },
    'sulfate de fer(II)': { f: ions('Fe^2+', 'SO4^2-') },
    'ions fer(II)': { f: F('Fe^2+') },
    'nitrate d\'argent': { f: ions('Ag^+', 'NO3^-') },
    'chlorure de sodium': { f: ions('Na^+', 'Cl^-') },
    'ions chlorure': { f: F('Cl^-') },
    'sérum physiologique': { f: ions('Na^+', 'Cl^-') },
  };
  function esp(nom, o) {
    o = o || {};
    const e = ESPECES[nom], t = o.texte || nom;
    if (!e) return t;
    if (!e.connaitre) return `${t} ${e.f}`;
    return `<span class="ti-esp">${t}<span class="ti-esp-i" role="button" tabindex="0" data-esp="${nom}" aria-label="Formule ${de(nom)}${NB}: à connaître" title="Formule à connaître">?</span></span>`;
  }
  // indice d'une espèce à connaître : bulle « à connaître », puis la formule sur demande
  function bulleEsp(i) {
    const e = ESPECES[i.dataset.esp];
    if (i._bulle && i._bulle.isConnected) { i._bulle.remove(); i._bulle = null; i.setAttribute('aria-expanded', 'false'); return; }
    const b = el('span', 'ti-esp-bulle', `La formule de cette espèce est à connaître. <button type="button" class="btn-small">Je ne la connais pas${NB}: l'afficher</button>`);
    // le bouton est traité par l'écouteur délégué ci-dessous (phase de capture)
    b._formule = () => { b.innerHTML = `${e.nomF ? cap(e.nomF) : cap(i.dataset.esp)}${NB}: <b>${e.f}</b> <span class="ti-petit">(à apprendre${NB}!)</span>`; };
    i._bulle = b;
    // téléphone : la bulle s'ouvre sous le paragraphe, dans la largeur de l'écran, sans couper la phrase
    const bloc = matchMedia('(max-width: 640px)').matches && i.closest('p, li, td, th, button, div');
    if (bloc) { b.classList.add('dessous'); bloc.append(b); } else i.after(b);
    i.setAttribute('aria-expanded', 'true');
  }
  // délégué (phase de capture : un indice placé dans un bouton ne déclenche pas le bouton)
  document.addEventListener('click', ev => {
    const i = ev.target.closest && ev.target.closest('.ti-esp-i');
    if (i) { ev.stopPropagation(); ev.preventDefault(); bulleEsp(i); return; }
    const bulle = ev.target.closest && ev.target.closest('.ti-esp-bulle');
    if (bulle) { ev.stopPropagation(); if (ev.target.closest('button')) { ev.preventDefault(); bulle._formule(); } }
  }, true);
  document.addEventListener('keydown', ev => {
    const i = ev.target.closest && ev.target.closest('.ti-esp-i');
    if (i && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopPropagation(); bulleEsp(i); }
  }, true);

  /* ============================================================
     SCHÉMA DU TITRAGE : burette, bécher sur l'agitateur magnétique, deux cadres reliés
     (comme le schéma du professeur : on y reporte les données de l'énoncé)
     o = { bur: [lignes], bec: [lignes], zones: true, titreBur, titreBec }
     ============================================================ */
  function schema(o) {
    o = o || {};
    // dessin : burette graduée et robinet, bécher, agitateur ; traits vers les cadres
    const dessin = `<svg class="ti-sch-svg" viewBox="0 0 110 250" role="img" aria-label="Schéma du titrage : burette au-dessus du bécher posé sur un agitateur magnétique">
      <rect x="44" y="6" width="14" height="150" rx="2" fill="#ffffff" stroke="${ENCRE}" stroke-width="2"/>
      <rect x="46" y="40" width="10" height="114" fill="${COUL.bur}" fill-opacity=".22"/>
      ${Array.from({ length: 14 }, (_, i) => `<line x1="44" x2="${i % 2 ? 50 : 53}" y1="${18 + i * 10}" y2="${18 + i * 10}" stroke="${ENCRE}" stroke-width="1"/>`).join('')}
      <path d="M47 156 L49 168 h4 L55 156 Z" fill="#ffffff" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="40" y="160" width="22" height="5" rx="2.5" fill="${ENCRE2}"/>
      <line x1="51" y1="168" x2="51" y2="176" stroke="${ENCRE}" stroke-width="2"/>
      <path d="M22 182 V222 q0 4 4 4 h50 q4 0 4 -4 V182" fill="none" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 196 V221 q0 3 3 3 h48 q3 0 3 -3 V196 Z" fill="${COUL.bec}" fill-opacity=".22"/>
      <rect x="42" y="216" width="18" height="4" rx="2" fill="${ENCRE}"/>
      <rect x="12" y="228" width="80" height="18" rx="4" fill="#f3f1ec" stroke="${ENCRE}" stroke-width="2"/>
      <circle cx="80" cy="237" r="4" fill="#ffffff" stroke="${ENCRE}" stroke-width="1.5"/>
      <line x1="58" y1="80" x2="110" y2="80" stroke="${ENCRE}" stroke-width="2"/><circle cx="58" cy="80" r="2.6" fill="${ENCRE}"/>
      <line x1="80" y1="205" x2="110" y2="205" stroke="${ENCRE}" stroke-width="2"/><circle cx="76" cy="205" r="2.6" fill="${ENCRE}"/>
    </svg>`;
    const cadre = (r, titre, lignes) => `<div class="ti-sch-cadre ti-sch-${r}"${o.zones ? ` data-r="${r}" tabindex="0" role="button" aria-label="${titre}"` : ''}>
        <p class="ti-sch-t">${titre}</p>
        <div class="ti-sch-l" data-l="${r}">${(lignes || []).map(l => `<p>${l}</p>`).join('')}</div></div>`;
    return `<div class="ti-sch${o.petit ? ' petit' : ''}">${dessin}
      <div class="ti-sch-cadres">${cadre('bur', o.titreBur || 'Burette (solution titrante)', o.bur)}${cadre('bec', o.titreBec || 'Bécher (solution titrée)', o.bec)}</div></div>`;
  }

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Schéma et équation du titrage', desc: 'Espèce titrante et espèce titrée, acides et bases usuels, réaction de titrage, relation à l\'équivalence et concentration inconnue', fiche: 'fiche_1',
      sousModules: true,
      parties: [
        { nom: 'Principe du titrage', slug: 'principe', cours: 'module_1a_cours', noms: { cours: 'Cours : principe du titrage et équivalence' } },
        { nom: 'Acides et bases usuels', slug: 'usuels', cours: 'module_1b_cours', noms: { cours: 'Cours : acides et bases usuels' } },
        { nom: 'Réaction de titrage', slug: 'reaction', cours: 'module_1c_cours', noms: { cours: 'Cours : écrire la réaction de titrage' } },
        { nom: 'Atelier', simulation: 'module_1_simulation', noms: { simulation: 'Atelier : schéma du titrage' } },
        { nom: 'Schéma et équation du titrage', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Repérer l\'équivalence', desc: 'À savoir faire : trouver V<sub>éq</sub> par la méthode des tangentes ou le maximum de la dérivée, et relier l\'allure de σ = f(V) aux ions du bécher ; aussi : couleur et indicateur coloré, intersection des droites', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Titrage colorimétrique', slug: 'couleur', cours: 'module_2a_cours', noms: { cours: 'Cours : titrage colorimétrique' } },
        { nom: 'Titrage pH-métrique', slug: 'ph', cours: 'module_2b_cours', noms: { cours: 'Cours : titrage pH-métrique' } },
        { nom: 'Repérer le volume équivalent', externe: { app: 'titrage-ph', page: 'module_3a_equivalence', nom: 'Repérer le volume équivalent', appNom: 'TP : titrage pH-métrique du Destop' } },
        { nom: 'Titrage conductimétrique', slug: 'conductimetrie', cours: 'module_2c_cours', noms: { cours: 'Cours : titrage conductimétrique' } },
        { nom: 'Changement de pente', slug: 'pentes', cours: 'module_2d_cours', noms: { cours: 'Cours : interpréter le changement de pente' } },
        { nom: 'Conductivité pendant un titrage', externe: { app: 'titrage-conductimetrique', page: 'module_1_animation', nom: 'Animation : conductivité pendant un titrage', appNom: 'Titrage conductimétrique' } },
        { nom: 'Simulateur', simulation: 'module_2_simulation', noms: { simulation: 'Simulateur : titrages' } },
        { nom: 'Repérer l\'équivalence', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Exploiter un titrage', desc: 'Composition du système après un ajout, la concentration d\'abord devant une question complexe (titre massique, masse, conformité), incertitudes', fiche: 'fiche_3',
      sousModules: true,
      parties: [
        { nom: 'La concentration d\'abord', slug: 'reflexe', cours: 'module_3b_cours', noms: { cours: 'Cours : la concentration d\'abord' } },
        { nom: 'Incertitudes', slug: 'incertitudes', cours: 'module_3c_cours', noms: { cours: 'Cours : incertitudes' } },
        { nom: 'Exploiter un titrage', questions: 'module_3_questions', noms: { questions: 'Problèmes' } }] },
    { n: 4, titre: 'Exercices', desc: 'Les exercices 1 à 12 de la feuille, guidés pas à pas, en commençant par le schéma du titrage', exercices: 'module_4', exNom: 'Exercices 1 à 12', nbEx: 12 },
  ];
  window.SOM.init({ nom: 'Titrages', id: 'titrages', cleEx: 'titrages-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  // « de » ou « d' » devant un nom (élision devant une voyelle ou un h muet)
  // nom avec son article, en début de phrase : « La soude », « L'acide nitrique », « L'aspirine »
  const avecArticle = n => (/^[aeiouyéèêh]/i.test(n) ? 'L\'' : ['soude', 'potasse'].includes(n) ? 'La ' : 'Le ') + n;
  const de = n => (/^[aeiouyéèêh]/i.test(n.replace(/<[^>]*>/g, '')) ? 'd\'' : 'de ') + n;

  // unités du chapitre
  const MMOLL = 'mmol·L<sup>−1</sup>', GL = 'g·L<sup>−1</sup>', GMOL = 'g·mol<sup>−1</sup>', MSM = 'mS·m<sup>−1</sup>', MSL = 'mS·m<sup>2</sup>·mol<sup>−1</sup>';

  window.TI = Object.assign(window.TI || {}, {
    MOINS, NB, fmt, cs, sci, lire, proche, fr, demo, unite, o, fq, el, secouer, melanger, hasard, entre, champ, PARTIES, versCours, boutonValider, CALC,
    question, serie, confettis, fig, monter, outil, cap, debutDefil, finDefil,
    MOLL, MOLM3, SM, LAMBDA, LMOL, CM1, MSCM, MMOLL, GL, GMOL, MSM, MSL,
    ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1, fl, txt, svg,
    de, avecArticle, F, atomes, equilibree, equation, membre, SOLUTIONS, ESPECES, esp, tableauConnaitre, schema,
    PLAN, menu, accueil,
  });
})();
