/* ============================================================
   Moteur de l'application « Incertitudes de mesure » (outil mathématique, Terminale spécialité).
   Repris de « Électrolyse » (electrolyse/modules/ely.js : questions, séries, figures à la largeur
   disponible, fenêtre flottante) ; navigation commune assets/sommaire.js, cours avec assets/cours.js.
   Figures : modules/figures.js ; modes d'emploi des calculatrices : modules/calculatrices.js.

   NOMBRES ET QUESTIONS
   INC.fmt, INC.cs, INC.sci, INC.lire, INC.proche    écriture et lecture des nombres (virgule)
   INC.o, INC.fq.choix, INC.fq.nombre                fabriques d'options et de parties de question
   INC.PARTIES                                       parties : 'choix', 'nombre' (p.calc : icône calculatrice ;
                                                     p.stat : icône fonctions statistiques, écrite en toutes lettres la première fois),
                                                     'gabarit' (expression à trous), 'sci', 'grille', 'resultat', 'perso'
   INC.versCours(p)                                  une de ces parties dans un cours (assets/cours.js)
   INC.question(zone, q, cb, mode), INC.serie(opts)  question en plusieurs parties ; série notée sur 20
   INC.fig(dessin), INC.outil(monter)                figure dessinée à la largeur disponible, outil placé dans du HTML

   ÉCRITURES ET CALCULS
   INC.fr(h, b), INC.rac(x), INC.carre(h, b)         fraction, racine, (fraction)²
   INC.demo(lignes)                                  démonstration, une étape par ligne
   INC.stats(liste)                                  { n, som, som2, moy, s, sigma, u, min, max, med, q1, q3 }
   INC.decimales(u), INC.ecrireU(u), INC.ecrireX(x, u)   2 chiffres significatifs pour u, même décimale pour x
   INC.resultat(nom, x, u, unite, gr)                « x = … avec l'incertitude-type u(x) = … »

   NAVIGATION
   INC.PLAN, INC.menu(cle), INC.accueil(zone)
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
    // espace des milliers aussi, partie entière seulement
    s = s.replace(/^(-?\d+)/, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'));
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
  // une égalité par ligne : « a = b = c » est coupé en « a = b » puis « = c »
  const couper = l => {
    const t = String(l).trim();
    if (t[0] === '>') return [t];
    const m = t.split(/[ \u00a0]=[ \u00a0]/), debut = t[0] === '=' || /^<span class="racine"/.test(t) ? [m[0]] : m.length > 1 ? [m[0] + '\u00a0=\u00a0' + m[1]] : [m[0]];
    return debut.concat(m.slice(debut[0] === m[0] ? 1 : 2).map(x => '=\u00a0' + x));
  };
  const demo = lignes => `<div class="inc-demo">${[].concat(...lignes.filter(Boolean).map(couper)).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="inc-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="inc-demo-suite">${t}</p>` : `<p>${t}</p>`;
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
  // icône statistiques (p.stat : valeur à lire dans le mode statistiques de la calculatrice, charte §7) ;
  // en toutes lettres la première fois : dans chaque exercice, dans chaque série, dans chaque cours
  const STAT = '<span class="stat-icone" role="img" aria-label="Avec les fonctions statistiques de la calculatrice" title="Avec les fonctions statistiques de la calculatrice"></span>';
  let statDit = false;
  // Valeur numérique : p.label, p.valeur, p.tol (écart absolu) ou p.rel (écart relatif), p.unite, p.calc, p.stat, p.diag(v), p.indice
  function pNombre(zone, p, api) {
    const d = el('div', 'ph-valeur');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const ch = champ({ signe: p.signe });
    d.appendChild(ch.el);
    if (p.unite) d.appendChild(el('span', 'ph-unite', p.unite));
    if (p.calc || p.stat) d.insertAdjacentHTML('beforeend', p.stat ? STAT : CALC);
    if (p.stat && !statDit) { statDit = true; zone.appendChild(el('p', 'inc-stat-dit', `${STAT.replace(/role="img" aria-label="[^"]*" title="[^"]*"/, 'aria-hidden="true"')}<span>Utilise les fonctions statistiques de ta calculatrice.</span>`)); }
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
    const d = el('div', 'ph-valeur inc-gab');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    // chaque case forme un groupe insécable avec le texte qui la suit (et le texte d'ouverture
    // avec la première case) : sur un petit écran, la ligne ne se coupe qu'entre deux groupes
    const champs = [];
    let grp = el('span', 'inc-gab-grp');
    d.appendChild(grp);
    p.morceaux.forEach(m => {
      if (typeof m === 'string') { grp.appendChild(el('span', 'inc-gab-txt', m)); return; }
      if (champs.length) { grp = el('span', 'inc-gab-grp'); d.appendChild(grp); }
      const c = champ({ petit: true, signe: p.signe === true, aria: m.aria || 'Nombre à compléter' });
      c.m = m; champs.push(c); grp.appendChild(c.el);
    });
    if (p.calc) d.insertAdjacentHTML('beforeend', CALC);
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

  // Écriture scientifique a × 10ⁿ : p.label, p.valeur, p.unite, p.calc, p.rel (écart relatif, 3 % par défaut), p.cs, p.diag(v)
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
    const g = el('div', 'inc-grille');
    g.innerHTML = p.lignes.map(l => `<div class="inc-grille-l" data-l="${l.id}">
        <div class="inc-grille-nom">${l.label}</div>
        <div class="inc-grille-ch" role="group" aria-label="${String(l.label).replace(/<[^>]+>/g, '').replace(/"/g, '')}">
          ${p.options.map(o => `<button type="button" class="inc-grille-b" data-o="${o.id}" aria-pressed="false">${o.label}</button>`).join('')}</div>
        <div class="inc-grille-apres" hidden></div></div>`).join('');
    zone.appendChild(g);
    const lignes = Array.from(g.querySelectorAll('.inc-grille-l'));
    const choisi = {};
    lignes.forEach(L => {
      L.querySelectorAll('.inc-grille-b').forEach(b => {
        b.onclick = () => {
          if (api.fini() || b.disabled) return;
          choisi[L.dataset.l] = b.dataset.o;
          L.querySelectorAll('.inc-grille-b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          L.classList.remove('ok', 'ko');
          api.effacer();
        };
      });
    });
    const bVal = boutonValider(zone);
    function terminer() {
      lignes.forEach((L, k) => {
        L.classList.remove('ko'); L.classList.add('ok');
        L.querySelectorAll('.inc-grille-b').forEach(b => { b.disabled = true; });
        const a = L.querySelector('.inc-grille-apres');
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
        lignes.forEach((L, k) => L.querySelectorAll('.inc-grille-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === p.lignes[k].bonne))));
        terminer();
      },
    };
  }

  /* Écrire le résultat d'une mesure : p.nom, p.x, p.u (valeurs non arrondies), p.unite, p.gr (nom dans u(…))
     u attendue avec 2 chiffres significatifs, x avec la même dernière décimale : les zéros écrits comptent.
     p.pm : écriture « x = … ± … » sur une seule ligne
     p.uLibre : tolérance relative sur u (arrondis des étapes précédentes), 0,5 % par défaut sur la valeur arrondie */
  function pResultat(zone, p, api) {
    const d = el('div', 'inc-resultat');
    const X = ecrireX(p.x, p.u), U = ecrireU(p.u);
    const cx = champ({ signe: false, aria: 'Valeur de ' + p.nom.replace(/<[^>]+>/g, '') }), cu = champ({ signe: false, aria: 'Incertitude-type' });
    const l1 = el('div', 'ph-valeur', `<span class="ph-lab">${p.nom} =</span>`), l2 = el('div', 'ph-valeur', `<span class="ph-lab">avec l'incertitude-type u(${p.gr || p.nom}) =</span>`);
    l1.appendChild(cx.el); l1.insertAdjacentHTML('beforeend', `<span class="ph-unite">${p.unite}</span>`);
    l2.appendChild(cu.el); l2.insertAdjacentHTML('beforeend', `<span class="ph-unite">${p.unite}</span>`);
    // icône calculatrice quand l'incertitude-type est à calculer
    if (p.calc || /^Calcule/.test(p.q || '')) l2.insertAdjacentHTML('beforeend', CALC);
    if (p.pm) {
      // « x = … ± … unité » : les deux cases sur la même ligne
      l1.querySelector('.ph-unite').remove();
      const s = el('span', 'inc-gab-grp', '<span class="ph-lab">±</span>');
      s.appendChild(cu.el); s.insertAdjacentHTML('beforeend', `<span class="ph-unite">${p.unite}</span>`);
      if (p.calc || /^Calcule/.test(p.q || '')) s.insertAdjacentHTML('beforeend', CALC);
      l1.appendChild(s); d.appendChild(l1);
    } else { d.appendChild(l1); d.appendChild(l2); }
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    [cx, cu].forEach((c, k) => {
      c.input.addEventListener('input', () => { c.el.classList.remove('ko'); api.effacer(); });
      c.input.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); if (k === 0 && !cu.input.value) cu.input.focus(); else valider(); });
    });
    const net = s => s.trim().replace(/[\s\u00a0\u202f]/g, '').replace('.', ',');
    const nbDec = s => (s.split(',')[1] || '').length;
    // chiffres significatifs écrits par l'élève
    const nbCS = s => s.replace(',', '').replace(/^0+/, '').length;
    function valider() {
      if (api.fini()) return;
      const vx = lire(cx.input.value), vu = lire(cu.input.value);
      if (isNaN(vx) || isNaN(vu)) { secouer(d); api.message('Complète les deux cases (avec une virgule si besoin).'); return; }
      const sx = net(cx.input.value), su = net(cu.input.value), okU = su === net(U), okX = sx === net(X);
      if (okX && okU) { cx.desactiver(true); cu.desactiver(true); bVal.fermer(); api.reussi(); return; }
      cx.el.classList.toggle('ko', !okX); cu.el.classList.toggle('ko', !okU);
      let h = '';
      if (!okU) {
        if (proche(vu, p.u, .06) && nbCS(su) !== 2) h = `L'incertitude-type s'écrit avec <b>2 chiffres significatifs</b> : tu en as écrit ${nbCS(su)}.`;
        else if (proche(vu, p.u, .06)) h = 'L\'incertitude-type est mal arrondie : garde 2 chiffres significatifs et regarde le chiffre suivant pour arrondir.';
        else h = (p.diag && p.diag(vx, vu)) || 'La valeur de l\'incertitude-type est fausse : vérifie le calcul et l\'unité.';
      } else if (Math.abs(vx - p.x) <= Math.pow(10, -nbDec(sx)) * .51 + p.u && nbDec(sx) !== nbDec(net(X))) {
        h = `L'incertitude-type a ${nbDec(su)} décimale${nbDec(su) > 1 ? 's' : ''} : la valeur s'arrête à la <b>même décimale</b>${nbDec(sx) < nbDec(net(X)) ? ' (écris les zéros s\'il en faut)' : ''}.`;
      } else h = (p.diag && p.diag(vx, vu)) || 'La valeur est fausse ou mal arrondie.';
      api.erreur(h); secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { cx.input.value = X; cu.input.value = U; [cx, cu].forEach(c => { c.el.classList.remove('ko'); c.desactiver(true); }); bVal.fermer(); } };
  }

  const PARTIES = { choix: pChoix, nombre: pNombre, gabarit: pGabarit, sci: pSci, grille: pGrille, resultat: pResultat, perso: pPerso };
  // une partie de ce moteur dans un cours (assets/cours.js) : elle y devient un outil « perso »
  const versCours = p => ({ type: 'perso', q: p.q, solution: p.solution || p.correction, aide: p.aide, monter: (zone, api) => PARTIES[p.type](zone, p, api) });

  /* ============================================================
     « AFFICHER TOUT LE COURS »
     Les questions et les « À toi » en cours s'inscrivent ici. Quand
     l'élève demande tout le cours, chacun « se déplie » : toutes ses
     parties sont affichées d'un coup, avec le bouton « Afficher la
     réponse » disponible tout de suite. INC.tout reste vrai ensuite :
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
    if (mode === 'exercice') statDit = false;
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
      window.INC.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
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
    partie();
    if (mode === 'cours' && window.INC.tout) inst.deplier();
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
    function demarrer() { statDit = false; qs = SOM.sansDoublon(() => opts.questions(niv)); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (idx >= qs.length) return fin();
      const q = qs[idx];
      window.INC.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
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
        <div class="er-score">${fmt(note)} / 20</div><p class="er-score-pct">${pct} %</p><p class="er-contexte">${msg}</p>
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
     INC.fig(dessin) renvoie un emplacement HTML ; dès qu'il est dans la
     page, dessin(W) y est appelé avec la largeur disponible W (et de
     nouveau quand la largeur change) : les textes gardent leur taille
     et restent lisibles sur un téléphone. Plusieurs figures par page.
     ============================================================ */
  const DESSINS = new Map();
  let nFig = 0, nMotif = 0;
  function fig(dessin, cls) {
    const k = String(++nFig);
    DESSINS.set(k, dessin);
    return `<div class="inc-fig${cls ? ' ' + cls : ''}" data-fig="${k}"></div>`;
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
    const l = racine.matches && racine.matches('.inc-fig[data-fig]') ? [racine] : [];
    racine.querySelectorAll('.inc-fig[data-fig]').forEach(x => l.push(x));
    l.forEach(x => { const f = DESSINS.get(x.dataset.fig); if (f) monter(x, f); });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(chercher))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => chercher(document.body));

  /* ============================================================
     OUTILS INTERACTIFS PLACÉS DANS DU HTML
     INC.outil(monter) renvoie un emplacement HTML ; dès qu'il est dans la
     page, monter(div) y construit l'outil, une seule fois.
     ============================================================ */
  const OUTILS = new Map();
  let nOutil = 0;
  function outil(f) {
    const k = String(++nOutil);
    OUTILS.set(k, f);
    return `<div class="inc-outil" data-outil="${k}"></div>`;
  }
  function chercherOutils(racine) {
    if (!racine || !racine.querySelectorAll) return;
    const l = racine.matches && racine.matches('.inc-outil[data-outil]') ? [racine] : [];
    racine.querySelectorAll('.inc-outil[data-outil]').forEach(x => l.push(x));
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
     ÉCRITURES DE L'APPLICATION
     ============================================================ */
  // racine carrée écrite avec sa barre (repris de energie-cinetique/modules/ec.js, EC.rac)
  const rac = x => '<span class="racine"><span class="racine-signe"><span class="racine-lu">√</span>' +
    '<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0,62 L2.6,55 L5.6,99 L10,0" vector-effect="non-scaling-stroke"/></svg></span>' +
    `<span class="racine-sous">${x}</span></span>`;
  const XB = 'x̄', XREF = 'x<sub>ref</sub>', XEXP = 'x<sub>exp</sub>', SIG = 'σ<sub>n−1</sub>';
  // carré d'une fraction entre parenthèses
  const carre = (h, b) => `<span class="inc-par">${fr(h, b)}</span><sup>2</sup>`;

  /* ---------- Traitement d'une série de mesures (type A) ---------- */
  function stats(L) {
    const n = L.length, som = L.reduce((a, b) => a + b, 0), som2 = L.reduce((a, b) => a + b * b, 0), moy = som / n;
    const sc = L.reduce((a, b) => a + (b - moy) * (b - moy), 0);
    const s = Math.sqrt(sc / (n - 1)), sigma = Math.sqrt(sc / n), tri = L.slice().sort((a, b) => a - b);
    const med = t => (t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2);
    return { n, som, som2, moy, s, sigma, u: s / Math.sqrt(n), min: tri[0], max: tri[n - 1], med: med(tri), q1: med(tri.slice(0, Math.floor(n / 2))), q3: med(tri.slice(Math.ceil(n / 2))), L };
  }

  /* ---------- Écrire un résultat ---------- */
  // position de la dernière décimale gardée pour une incertitude-type à 2 chiffres significatifs
  function decimales(u) {
    let d = 1 - Math.floor(Math.log10(u) + 1e-12);
    if (+u.toFixed(Math.max(0, d)) >= Math.pow(10, 2 - d) - 1e-15) d--;      // 0,0996 → 0,10
    return Math.max(0, d);
  }
  // incertitude-type : 2 chiffres significatifs ; valeur : même dernière décimale
  const ecrireU = u => { const d = decimales(u); return d ? fmt(u, d) : fmt(+u.toPrecision(2)); };
  const ecrireX = (x, u) => { const d = decimales(u); return fmt(d || u < 100 ? +x.toFixed(d) : Math.round(x / 10) * 10, d); };
  const resultat = (nom, x, u, unite, gr) => `${nom} = ${ecrireX(x, u)} ${unite} avec l'incertitude-type u(${gr || nom}) = ${ecrireU(u)} ${unite}`;

  /* ============================================================
     PETITES FIGURES SVG
     ============================================================ */
  const ENCRE = '#16181d', ENCRE2 = '#55585f', ENCRE3 = '#8d8f94';
  /* couleurs des figures (attributs de présentation) : une grandeur garde sa couleur partout ; jamais le
     vert ni le rouge du juste / faux. x : valeur mesurée et u(x) (accent) ; ref : valeur de référence (ocre) ;
     ensuite une couleur par source d'erreur */
  const COUL = { x: '#2952c8', xTexte: '#1c3782', fond: '#e6ecf9', bande: '#c5d2f0', ref: '#8a6a00', refFond: '#f1e6c4', grille: '#dfdbd2',
    sources: ['#2952c8', '#b0177f', '#0e7490', '#8a6a00', '#5a3fc4'] };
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
  const svg = (w, h, contenu, aria, cls) => `<div class="inc-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="inc-figure${cls ? ' ' + cls : ''}" style="max-width:${Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${contenu}</svg></div>`;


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
     INC.fenetre(libelle, titre, html) → code HTML d'un bouton ; un appui ouvre une
     fenêtre (<dialog>) par-dessus la page. ✕, la touche Échap ou un appui en
     dehors la ferment. Styles : inc.css (.inc-fen).
     ============================================================ */
  function fenetre(libelle, titre, html) {
    return `<button type="button" class="btn-small inc-fen-b">${libelle}</button><template class="inc-fen-t"><h3 class="inc-fen-titre">${titre}</h3>${html}</template>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.inc-fen-b');
    if (!b) return;
    const t = b.nextElementSibling;
    const d = document.createElement('dialog');
    d.className = 'inc-fen';
    d.setAttribute('aria-label', b.textContent);
    d.innerHTML = `<div class="inc-fen-corps"><button type="button" class="inc-fen-x" aria-label="Fermer">✕</button></div>`;
    d.firstChild.appendChild(t.content.cloneNode(true));
    document.body.appendChild(d);
    d.addEventListener('close', () => { d.remove(); b.focus(); });
    // appui en dehors de la fenêtre (sur le fond) : fermer
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.inc-fen-x')) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  });

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Vocabulaire et écriture d\'un résultat', desc: 'Valeur de référence, valeur mesurée, incertitude-type, incertitude relative, loi normale ; écrire x = … avec u(x) = …', fiche: 'fiche_1',
      parties: [{ nom: 'Vocabulaire et écriture d\'un résultat', cours: 'module_1_cours', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Incertitude de type A', desc: 'Beaucoup de mesures : moyenne, écart-type et incertitude-type à la calculatrice, mode d\'emploi illustré de ta calculatrice', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Incertitude de type A', slug: 'type-a', cours: 'module_2_cours', noms: { cours: 'Cours : incertitude de type A' } },
        { nom: 'Ma calculatrice', simulation: 'module_2_calculatrice', noms: { simulation: 'Ma calculatrice : mode d\'emploi et vérification' } },
        { nom: 'Incertitude de type A', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Incertitude de type B et grandeur calculée', desc: 'Une seule mesure : graduation, tolérance, notice d\'un appareil (digits et pourcentage) ; grandeur calculée : formule composée ou simulation de Monte-Carlo', fiche: 'fiche_3',
      sousModules: true,
      parties: [
        { nom: 'Incertitude de type B', slug: 'type-b', cours: 'module_3a_cours', noms: { cours: 'Cours a : incertitude de type B' } },
        { nom: 'Notice d\'un appareil', slug: 'notice', cours: 'module_3b_cours', noms: { cours: 'Cours b : le digit et la précision Δ' } },
        { nom: 'Notice : la bonne ligne', slug: 'ligne', cours: 'module_3b2_cours', noms: { cours: 'Cours c : choisir la bonne ligne de la notice' } },
        { nom: 'Grandeur calculée', slug: 'composee', cours: 'module_3c_cours', noms: { cours: 'Cours d : incertitude d\'une grandeur calculée' } },
        { nom: 'Monte-Carlo', simulation: 'module_3_simulation', noms: { simulation: 'Simulateur : Monte-Carlo' } },
        { nom: 'Type B et grandeur calculée', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Exploiter un résultat', desc: 'z-score : comparer à une valeur de référence ; comparer le poids des sources d\'erreur ; améliorer un protocole', fiche: 'fiche_4',
      sousModules: true,
      parties: [
        { nom: 'Comparer à une valeur de référence', slug: 'z-score', cours: 'module_4a_cours', noms: { cours: 'Cours a : le z-score' } },
        { nom: 'Sources d\'erreur et protocole', slug: 'sources', cours: 'module_4b_cours', noms: { cours: 'Cours b : sources d\'erreur, améliorer un protocole' } },
        { nom: 'Exploiter un résultat', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Exercices', desc: 'Situations de laboratoire et de type bac, guidées pas à pas', exercices: 'module_5', exNom: 'Exercices 1 à 7', nbEx: 7 },
  ];
  // une autre application qui utilise ce moteur (incertitudes-sti2d/) déclare son plan avant ce fichier : window.INC_APP
  const APP = window.INC_APP || { nom: 'Incertitudes de mesure', id: 'incertitudes', cleEx: 'incertitudes-exercices', plan: PLAN };
  window.SOM.init(APP);
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  window.INC = Object.assign(window.INC || {}, {
    MOINS, fmt, cs, sci, lire, proche, fr, demo, o, fq, el, secouer, melanger, hasard, entre, champ, PARTIES, versCours, boutonValider, CALC, STAT,
    question, serie, confettis, fig, monter, outil, cap, fenetre,
    rac, carre, XB, XREF, XEXP, SIG, stats, decimales, ecrireU, ecrireX, resultat,
    ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1, fl, txt, svg, svgTxt,
  });
  window.INC.PLAN = APP.plan; window.INC.menu = menu; window.INC.accueil = accueil;
})();
