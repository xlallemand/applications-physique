/* ============================================================
   Moteur de l'application « Transformations acide-base » (Terminale spécialité)

   Repris du moteur de l'application « pH » (ph.js ; application supprimée :
   son contenu est maintenant dans les modules 5, 6 et 7 de cette application).
   Les cours utilisent le moteur commun assets/cours.js (COURS) ; les équations
   à manipuler, l'éditeur commun assets/equations.js (EQ) à la place de
   l'ancien éditeur eq.js de « pH ».

   TAB.fmt, TAB.cs, TAB.sci, TAB.lire, TAB.proche   écriture et lecture des nombres
   TAB.H3O, TAB.C0, TAB.UNITE  écritures communes ([H₃O⁺], c°, mol·L⁻¹)
   TAB.G                       libellés des grandeurs pour EQ ({ pH, c, c0 })
   TAB.eq(texte, g)            équation figée (HTML) à partir de l'écriture compacte de EQ (puis EQ.finir)
   TAB.demo(lignes)            démonstration, une étape par ligne (« = », « ⟺ » décalés, « > » commentaire)
   TAB.CALC                    icône calculatrice (charte §7)
   TAB.PARTIES                 parties de question : 'choix', 'nombre' (p.calc : icône calculatrice),
                               'sci' (icône calculatrice sauf p.sansCalculatrice), 'tableau' (exercice 11),
                               'equation' (éditeur EQ : p.eq = EQ.exercice(…), p.etapes, p.g),
                               'perso' (p.monter(zone, api) : outils de proton.js, lewis.js, EQ.partie)
   TAB.question(zone, q, cb, mode)   question en plusieurs parties (série, exercice)
   TAB.serie(opts)             série de questions notée sur 20
   TAB.diagPH, TAB.diagC       erreurs fréquentes sur un pH ou une concentration
   TAB.repere, TAB.courbeLog   repère et courbe de la fonction log (SVG)
   TAB.PLAN, TAB.menu(cle), TAB.accueil(zone)   navigation (assets/sommaire.js)

   Ce fichier (avec tab.css et proton.js) est aussi chargé par l'application
   « Force des acides et des bases » (force-acides-bases/modules/fab.js), qui
   rappelle ensuite SOM.init avec son propre plan : toute modification doit
   rester compatible.

   Autres fichiers du moteur : proton.js (espèces, manipulation de l'échange
   du proton H⁺, clavier de formules), lewis.js (schémas de Lewis, polarisation).
   Les styles des cartes, boutons et écrans de fin viennent de
   equilibrer-reactions/modules/er.css ; ceux des questions de tab.css
   (classes ph-… reprises de l'application « pH », classes tab-… propres).
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     NOMBRES
     ============================================================ */
  const MOINS = '−';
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
  // nombre écrit avec n chiffres significatifs, zéros finaux gardés : 4,70 ; −0,107
  function cs(v, n) {
    return v.toPrecision(n).replace('-', MOINS).replace('.', ',');
  }
  // mantisse et exposant avec cs chiffres significatifs
  function decomposer(v, cs) {
    if (v === 0) return { m: 0, e: 0 };
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    let m = +(v / Math.pow(10, e)).toFixed(cs - 1);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return { m, e };
  }
  // écriture scientifique : 6,3 × 10⁻⁶ (HTML)
  function sci(v, cs) {
    const d = decomposer(v, cs || 2);
    return `${fmt(d.m, (cs || 2) - 1)} × 10<sup>${String(d.e).replace('-', MOINS)}</sup>`;
  }
  // puissance de 10 seule : 10⁻³
  const p10 = n => `10<sup>${fmt(n)}</sup>`;
  // lecture d'une saisie : « 2,3 », « −0,5 », « 2.5e-3 »
  function lire(s) {
    const t = String(s == null ? '' : s).trim().replace(/[\s  ]/g, '').replace(',', '.').replace(/[−–]/g, '-');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  }
  const proche = (a, b, rel) => Math.abs(a - b) <= (rel == null ? .01 : rel) * Math.abs(b) + 1e-300;

  // écritures communes
  const H3O = '[H<sub>3</sub>O<sup>+</sup>]';
  const C0 = 'c°';
  const UNITE = 'mol·L<sup>−1</sup>';

  /* ============================================================
     ERREURS FRÉQUENTES
     ============================================================ */
  // pH attendu ph, valeur proposée v, concentration c (mol/L) qui a servi au calcul
  function diagPH(v, ph, c) {
    if (Math.abs(v + ph) < .06 && Math.abs(ph) > .06) return `Attention au signe : pH = ${MOINS}log(${H3O}/c°). Le log d'un nombre plus petit que 1 est négatif, le signe ${MOINS} rend le pH positif.`;
    if (c && Math.abs(v - (-Math.log(c))) < .06) return 'Tu as utilisé la touche <b>ln</b> : le pH se calcule avec <b>log</b>, le logarithme décimal.';
    if (Math.abs(v - Math.round(ph)) < 1e-9 && Math.abs(ph - Math.round(ph)) > .05) return 'Donne le pH avec <b>une décimale</b> (au dixième près).';
    return null;
  }
  // concentration attendue c (mol/L), valeur proposée v, pH qui a servi au calcul
  function diagC(v, c, ph) {
    if (ph != null && proche(v, Math.pow(10, ph), .03)) return `L'exposant doit être <b>négatif</b> : ${H3O} = c° × 10<sup>${MOINS}pH</sup>.`;
    if (ph != null && (Math.abs(v - ph) < .01 || Math.abs(v + ph) < .01)) return `Tu as écrit le pH : la concentration se calcule avec la fonction 10<sup>x</sup> : ${H3O} = c° × 10<sup>${MOINS}pH</sup>.`;
    if (ph != null && proche(v, Math.exp(-ph), .03)) return 'Tu as utilisé la touche <b>e<sup>x</sup></b> : il faut la touche <b>10<sup>x</sup></b>.';
    const r = v / c, k = Math.round(Math.log10(r));
    if (k !== 0 && proche(r, Math.pow(10, k), .03)) return 'Le nombre devant la puissance de 10 est juste, mais pas l\'exposant : vérifie la puissance de 10.';
    return null;
  }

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

  // Champ de saisie d'un nombre, avec un bouton ± (le pavé numérique
  // des smartphones n'a pas toujours de touche « − »)
  function champ(opts) {
    opts = opts || {};
    const d = el('span', 'ph-champ-box' + (opts.petit ? ' petit' : ''));
    d.innerHTML = `${opts.signe === false ? '' : `<button type="button" class="ph-pm" aria-label="Changer le signe" title="Changer le signe">±</button>`}
      <input type="text" class="ph-champ" inputmode="${opts.entier ? 'numeric' : 'decimal'}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${opts.aria || 'Réponse'}">`;
    const input = d.querySelector('input'), pm = d.querySelector('.ph-pm');
    if (pm) {
      pm.addEventListener('click', () => {
        if (input.disabled) return;
        const v = input.value.trim();
        input.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : MOINS + v;
        input.dispatchEvent(new Event('input'));
        // pas de focus sur smartphone : le clavier masquerait la question
        if (matchMedia('(hover: hover)').matches) input.focus();
      });
    }
    return { el: d, input, desactiver(b) { input.disabled = b; if (pm) pm.disabled = b; } };
  }

  /* ============================================================
     PARTIES DE QUESTION
     Chaque partie reçoit (zone, p, api) et renvoie { montrer() }.
     api.reussi() · api.erreur(indice) · api.effacer() · api.message(h) · api.fini()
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

  // Valeur numérique : p.label (« pH = »), p.valeur, p.tol (écart absolu accepté) ou p.rel (écart relatif),
  // p.unite, p.entier, p.diag(v) → indice, p.indice
  function pNombre(zone, p, api) {
    const d = el('div', 'ph-valeur');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const ch = champ({ entier: p.entier, signe: p.signe });
    d.appendChild(ch.el);
    if (p.unite) d.appendChild(el('span', 'ph-unite', p.unite));
    if (p.calc) d.insertAdjacentHTML('beforeend', CALC);
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    ch.input.addEventListener('input', () => api.effacer());
    ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
    function juste(v) {
      if (p.tol != null) return Math.abs(v - p.valeur) <= p.tol + 1e-12;
      return proche(v, p.valeur, p.rel == null ? .005 : p.rel);
    }
    function valider() {
      if (api.fini()) return;
      const v = lire(ch.input.value);
      if (isNaN(v)) { secouer(d); api.message('Écris un nombre (avec une virgule si besoin).'); return; }
      if (juste(v) || bienArrondi(ch.input.value, p.valeur, p, affichage(p))) { ch.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return {
      montrer() { ch.input.value = affichage(p); ch.desactiver(true); bVal.fermer(); },
    };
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

  // Réponse affichée dans le champ (« Afficher la réponse ») : arrondie comme la réponse attendue
  function affichage(p) {
    if (p.affiche) return p.affiche;
    if (p.cs) return cs(p.valeur, p.cs);
    if (p.dec != null) return fmt(p.valeur, p.dec);
    const arrondi = commeCorrection(p);                        // sinon : arrondie comme dans la correction
    if (arrondi) return arrondi;
    if (p.tol != null && p.tol >= 1e-4) return fmt(p.valeur, Math.max(0, Math.ceil(-Math.log10(2 * p.tol) - 1e-9)));
    return fmt(p.valeur);
  }

  // Écriture scientifique a × 10ⁿ : p.label, p.valeur, p.unite, p.rel (écart relatif, 3 % par défaut),
  // p.cs (chiffres significatifs de la réponse affichée), p.diag(v)
  function champsSci(petit) {
    const d = el('span', 'ph-sci');
    const a = champ({ aria: 'Nombre devant la puissance de 10', petit });
    const n = champ({ aria: 'Exposant de la puissance de 10', entier: true, petit: true });
    n.el.classList.add('ph-exposant');
    d.appendChild(a.el);
    d.appendChild(el('span', 'ph-x10', '× 10'));
    d.appendChild(n.el);
    return {
      el: d, a, n,
      valeur() {
        const va = lire(a.input.value), sn = n.input.value.trim();
        if (isNaN(va)) return { err: 'mantisse' };
        if (sn === '') return { err: 'exposant' };
        const vn = lire(sn);
        if (isNaN(vn) || !Number.isInteger(vn)) return { err: 'exposant' };
        return { v: va * Math.pow(10, vn) };
      },
      remplir(v, cs) { const x = decomposer(v, cs || 2); a.input.value = fmt(x.m, (cs || 2) - 1); n.input.value = String(x.e).replace('-', MOINS); },
      desactiver(b) { a.desactiver(b); n.desactiver(b); },
    };
  }
  function pSci(zone, p, api) {
    const d = el('div', 'ph-valeur ph-valeur-sci');      // place réservée à l'exposant, au-dessus du champ
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const s = champsSci(true);
    d.appendChild(s.el);
    if (p.unite) d.appendChild(el('span', 'ph-unite', p.unite));
    if (!p.sansCalculatrice) d.insertAdjacentHTML('beforeend', CALC);
    zone.appendChild(d);
    const bVal = boutonValider(zone);
    [s.a.input, s.n.input].forEach(i => {
      i.addEventListener('input', () => api.effacer());
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
    });
    function valider() {
      if (api.fini()) return;
      const r = s.valeur();
      if (r.err) {
        secouer(d);
        const calc = p.sansCalculatrice ? '' : ' Utilise la calculatrice : elle donne le résultat en écriture scientifique (par exemple 3,2E−3 signifie 3,2 × 10<sup>−3</sup>).';
        api.message((r.err === 'mantisse' ? 'Écris le nombre devant la puissance de 10.' : 'Écris l\'exposant de la puissance de 10 (un nombre entier, avec le bouton ± s\'il est négatif).') + calc);
        return;
      }
      if (proche(r.v, p.valeur, p.rel == null ? .03 : p.rel) || bienArrondi(s.a.input.value, p.valeur / Math.pow(10, lire(s.n.input.value)), p)) { s.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(r.v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { s.remplir(p.valeur, p.cs); s.desactiver(true); bVal.fermer(); } };
  }

  // Tableau [H₃O⁺] / pH (exercice 11) : p.cols [{ c, ph, trouver: 'c' | 'ph' }]
  // Une colonne par case du tableau du cours ; sur smartphone, les colonnes passent à la ligne.
  function pTableau(zone, p, api) {
    if (p.calc) zone.appendChild(el('p', 'er-petit', `${CALC} Avec la calculatrice.`));
    const g = el('div', 'ph-tab');
    zone.appendChild(g);
    const cases = p.cols.map((col, k) => {
      const c = el('div', 'ph-tab-col');
      c.innerHTML = `<div class="ph-tab-l"><span class="ph-tab-t">${H3O} en ${UNITE}</span><div class="ph-tab-v" data-v="c"></div></div>
        <div class="ph-tab-l"><span class="ph-tab-t">pH</span><div class="ph-tab-v" data-v="ph"></div></div>`;
      g.appendChild(c);
      const vc = c.querySelector('[data-v="c"]'), vp = c.querySelector('[data-v="ph"]');
      let saisie;
      if (col.trouver === 'c') {
        vp.innerHTML = `<b>${fmt(col.ph, 1)}</b>`;
        saisie = champsSci(true);
        vc.appendChild(saisie.el);
        [saisie.a.input, saisie.n.input].forEach(i => i.addEventListener('input', () => { c.classList.remove('ok', 'ko'); api.effacer(); }));
      } else {
        vc.innerHTML = `<b>${col.cTxt || sci(col.c, 2)}</b>`;
        saisie = champ({ aria: 'pH, colonne ' + (k + 1), petit: true });
        vp.appendChild(saisie.el);
        saisie.input.addEventListener('input', () => { c.classList.remove('ok', 'ko'); api.effacer(); });
      }
      return { col, c, saisie };
    });
    const bVal = boutonValider(zone);
    bVal.onclick = () => {
      if (api.fini()) return;
      let vide = false;
      const faux = [];
      cases.forEach((x, k) => {
        let ok, v;
        if (x.col.trouver === 'c') {
          const r = x.saisie.valeur();
          if (r.err) { vide = true; return; }
          v = r.v; ok = proche(v, x.col.c, .03) || bienArrondi(x.saisie.a.input.value, x.col.c / Math.pow(10, lire(x.saisie.n.input.value)), {});
          if (!ok) faux.push({ k, d: diagC(v, x.col.c, x.col.ph) });
        } else {
          v = lire(x.saisie.input.value);
          if (isNaN(v)) { vide = true; return; }
          ok = Math.abs(v - x.col.ph) <= .051;
          if (!ok) faux.push({ k, d: diagPH(v, x.col.ph, x.col.c) });
        }
        x.c.classList.toggle('ok', ok); x.c.classList.toggle('ko', !ok);
      });
      if (vide) { secouer(g); api.message('Complète toutes les cases du tableau.'); return; }
      if (!faux.length) { cases.forEach(x => x.saisie.desactiver(true)); bVal.fermer(); api.reussi(); return; }
      const d = faux.find(f => f.d);
      api.erreur(`${faux.length > 1 ? 'Les cases en rouge sont fausses.' : 'La case en rouge est fausse.'}${d ? ' ' + d.d : ''}`);
      secouer(g);
    };
    return {
      montrer() {
        cases.forEach(x => {
          if (x.col.trouver === 'c') x.saisie.remplir(x.col.c, 2); else x.saisie.input.value = fmt(x.col.ph, 1);
          x.saisie.desactiver(true); x.c.classList.remove('ko'); x.c.classList.add('ok');
        });
        bVal.fermer();
      },
    };
  }

  // Manipulation d'une équation avec l'éditeur commun EQ (assets/equations.js) :
  // p.eq = EQ.exercice({ eq, g, cible, valeurs, outils, aides }), p.etapes (correction : étapes de EQ.demo), p.g
  function pEquation(zone, p, api) {
    return window.EQ.partie(p.eq, { etapes: p.etapes, g: p.g }).monter(zone, api);
  }
  // Outil propre à l'application (manipulation du proton, schéma de Lewis…) : p.monter(zone, api) → { montrer() }
  function pPerso(zone, p, api) { return p.monter(zone, api); }

  const PARTIES = { choix: pChoix, nombre: pNombre, sci: pSci, tableau: pTableau, equation: pEquation, perso: pPerso };

  /* ============================================================
     UNE QUESTION : parties successives
     q = { parties: [p] } ; p = { type, q (texte), solution (HTML affiché après), … }
     mode : 'serie'    bouton « Afficher la réponse » (0 point pour la question)
            'exercice' bouton « Voir la correction » toujours disponible
            'cours'    « Afficher la réponse » proposé après une erreur
                       (ou tout de suite quand tout le cours est affiché)
     cb.fin(points) : 2 sans erreur, 1 après au moins une erreur, 0 si une réponse est affichée
     ============================================================ */
  // « Afficher tout le cours » : les questions et les « À toi » en cours s'inscrivent ici ;
  // quand l'élève demande tout le cours, chacun se déplie (TAB.tout reste vrai ensuite)
  const vivants = new Set();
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
      window.TAB.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
      const d = el('div', 'ph-partie', `${p.q ? `<p class="ph-partie-q">${p.q}</p>` : ''}<div class="ph-partie-zone"></div><div class="ph-partie-retour"></div>
        <div class="ph-partie-aide${mode === 'cours' && !deplie ? ' hidden' : ''}"><button type="button" class="btn-small">${libAide}</button></div>`);
      zone.appendChild(d);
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
        reussi(silencieux) { terminer(false, silencieux); },
      };
      const ctx = PARTIES[p.type](d.querySelector('.ph-partie-zone'), p, api);
      if (window.EQ) window.EQ.finir(d);
      bRep.onclick = () => { if (finie) return; ctx.montrer(); etat.vue = true; terminer(true); };
      function terminer(vue, silencieux) {
        if (finie) return;                 // une partie ne compte qu'une fois
        finie = true;
        aide.remove();
        etat.details.push({ vue, erreurs: erreursIci });
        const titre = vue ? (mode === 'exercice' ? 'Correction' : 'Réponse') : (erreursIci ? 'C\'est juste.' : 'Juste !');
        const sol = p.solution || p.correction;
        if (sol || vue) {
          ret.innerHTML = `<div class="${vue ? 'callout' : 'callout-success'} er-retour ph-solution"><p><b class="${vue ? '' : 'er-ok'}">${titre}</b></p>${sol ? `<div>${sol}</div>` : ''}</div>`;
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
        const p = q.parties[rendues++], bon = p.options && p.options.find(y => y.id === p.bonne), sol = p.solution || p.correction;
        d.appendChild(el('div', 'ph-partie', `${p.q ? `<p class="ph-partie-q">${p.q}</p>` : ''}<div class="callout er-retour ph-solution"><p><b>Correction</b></p><div>${sol || (bon ? `<p>${bon.label}</p>` : '<p>Question déjà faite.</p>')}</div></div>`));
        finies++; etat.erreurs += x.erreurs; etat.vue = etat.vue || x.vue; etat.details.push(x);
      });
    }
    partie();
    if (deja.length) setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    if (mode === 'cours' && window.TAB.tout) inst.deplier();
  }

  /* ============================================================
     SÉRIE DE QUESTIONS NOTÉE SUR 20
     opts = { app, badge, titre, intro, questions: () => [q], suite: { href, label } }
     q = { theme, consigne, enonce, parties, bilan }
     ============================================================ */
  function serie(opts) {
    const app = opts.app;
    let qs = [], idx = 0, score = 0, recap = [];
    const pts = v => `${v} pt${v > 1 ? 's' : ''}`;

    function intro() {
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>${opts.intro || ''}
        <div class="cle" style="margin:14px 0"><p><b class="cle-titre">Barème</b> · 10 questions de difficulté croissante, notées sur 20 :</p>
          <ul class="er-liste"><li><b>2 points</b> si tout est juste du premier coup ;</li><li><b>1 point</b> si tu y arrives après au moins une erreur ;</li><li><b>0 point</b> si tu affiches la réponse.</li></ul></div>
        <button type="button" class="btn-primary" data-a="go">Commencer →</button></div>`;
      app.querySelector('[data-a="go"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    function demarrer() { qs = SOM.sansDoublon(opts.questions); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (window.DragDrop) window.DragDrop.cleanupGhosts();
      if (idx >= qs.length) return fin();
      const q = qs[idx];
      window.TAB.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>
          <p class="er-meta">Question ${idx + 1}/${qs.length} · Score : <b data-a="score">${pts(score)}</b></p>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(idx / qs.length * 100)}%"></div></div></div>
        <div class="er-card ph-question">
          ${q.theme ? `<p class="er-q-nom">${q.theme}</p>` : ''}
          ${q.consigne ? `<p class="er-consigne">${q.consigne}</p>` : ''}
          ${q.enonce ? `<div class="ph-enonce">${q.enonce}</div>` : ''}
          <div data-a="parties"></div>
          <div data-a="retour"></div>
          <div class="er-actions" data-a="suite"></div>
        </div>`;
      window.scrollTo(0, 0);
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
      const max = qs.length * 2, pct = Math.round(score / max * 100);
      SOM.marquer({ note: Math.round(score / max * 20 * 2) / 2 });     // meilleure note sur 20 (sommaire, accueil)
      const msg = score === max ? 'Tout est juste : bravo !' : pct >= 70 ? 'Très bien ! Encore un peu d\'entraînement pour le sans-faute.'
        : pct >= 50 ? 'Pas mal ! Recommence pour progresser : les questions changent à chaque fois.' : 'Continue à t\'entraîner : relis le cours, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">Série terminée !</h2>
        ${score === max ? '<p class="er-trophee">🏆 Sans-faute !</p>' : ''}
        <div class="er-score">${score} / ${max}</div><p class="er-score-pct">${pct} %</p><p class="er-contexte">${msg}</p>
        <div class="er-recap">${recap.map(r => `<div class="${r.p === 2 ? 'ok' : r.p === 1 ? 'moyen' : 'ko'}">Q${r.n}<b>${r.p}/2</b></div>`).join('')}</div>
        <div class="er-actions" style="justify-content:center"><button type="button" class="btn-secondary" data-a="re">↺ Recommencer avec d'autres questions</button>
        ${opts.revoir ? `<a class="btn-secondary" style="text-decoration:none" href="${opts.revoir.href}">${opts.revoir.label}</a>` : ''}
        ${opts.suite ? `<a class="btn-primary" style="text-decoration:none" href="${opts.suite.href}">${opts.suite.label}</a>` : ''}</div></div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      window.scrollTo(0, 0);
      if (score === max) confettis();
    }
    intro();
  }


  /* ============================================================
     ÉCRITURES ET ÉQUATIONS (éditeur commun EQ)
     ============================================================ */
  // icône calculatrice après l'unité d'un champ (charte §7)
  const CALC = '<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>';
  // grandeurs de la relation du pH pour EQ : [H₃O⁺] et c° en caractères droits (espèce chimique, constante)
  const G = { pH: 'pH', c: '<span class="eq-droit">' + H3O + '</span>', c0: '<span class="eq-droit">c°</span>', cc: 'c' };
  /* Démonstration ou résolution d'équation : une étape par ligne (repris de energie-travail, ET.demo).
     lignes : tableau de chaînes HTML ; une ligne qui commence par « = », « ⟺ », « ⟹ » ou « ≈ » est décalée,
     une ligne qui commence par « > » est un commentaire */
  const demo = lignes => `<div class="tab-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="tab-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="tab-demo-suite">${t}</p>` : `<p>${t}</p>`;
  }).join('')}</div>`;
  // équation figée à partir de l'écriture compacte de EQ : eq('pH = - log([c|c0])')
  function eq(texte, g) {
    const q = window.EQ.lire(texte, g || G);
    return `<span class="tab-eq">${window.EQ.ligne(q.left, q.right)}</span>`;
  }

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Acides et bases de Brönsted', desc: 'Proton H⁺, acide, base, couple, demi-équation ; couples à connaître, espèce amphotère', fiche: 'fiche_1', sousModules: true,
      parties: [
        { nom: 'Acide, base et couple', slug: 'couple', cours: 'module_1a_cours', noms: { cours: 'Cours : acide, base et couple' } },
        { nom: 'Les couples à connaître', slug: 'couples', cours: 'module_1b_cours', noms: { cours: 'Cours : les couples à connaître' } },
        { nom: 'Acides et bases de Brönsted', questions: 'module_1_questions' }] },
    { n: 2, titre: 'L\'échange du proton H⁺', desc: 'Un acide perd un H et une charge + ; une base gagne un H et une charge +',
      parties: [{ nom: 'L\'échange du proton', entrainement: 'module_2_manip', noms: { entrainement: 'Manipulation : l\'échange du proton H⁺' } }] },
    { n: 3, titre: 'Polarisation et caractère acide', desc: 'Électronégativité, liaison polarisée ; pourquoi un acide carboxylique est un acide et une amine une base', fiche: 'fiche_3', sousModules: true,
      parties: [
        { nom: 'Électronégativité et polarisation', slug: 'polarisation', cours: 'module_3a_cours', noms: { cours: 'Cours : électronégativité et polarisation' } },
        { nom: 'Caractère acide ou basique', slug: 'caractere', cours: 'module_3b_cours', noms: { cours: 'Cours : caractère acide ou basique' } },
        { nom: 'Polarisation et caractère acide', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Réactions acide-base', desc: 'La base d\'un couple capte le proton libéré par l\'acide d\'un autre couple ; autoprotolyse de l\'eau', fiche: 'fiche_4',
      parties: [{ nom: 'Réactions acide-base', cours: 'module_4_cours', questions: 'module_4_questions' }] },
    { n: 5, titre: 'La fonction logarithme décimal', desc: 'Courbe, fonction réciproque 10<sup>x</sup>, propriétés de log', fiche: 'fiche_5', sousModules: true,
      parties: [
        { nom: 'Définition et courbe', slug: 'definition', cours: 'module_5a_cours', noms: { cours: 'Cours : définition et courbe' } },
        { nom: 'Propriétés', slug: 'proprietes', cours: 'module_5b_cours', noms: { cours: 'Cours : propriétés du logarithme' } },
        { nom: 'La fonction log', questions: 'module_5_questions' }] },
    { n: 6, titre: 'Définition du pH', desc: 'pH = −log([H₃O⁺]/c°), passer du pH à la concentration et inversement, dilution', fiche: 'fiche_6', sousModules: true,
      parties: [
        { nom: 'Définition du pH', slug: 'definition', cours: 'module_6a_cours', noms: { cours: 'Cours : définition du pH' } },
        { nom: 'Du pH à la concentration', slug: 'reciproque', cours: 'module_6b_cours', noms: { cours: 'Cours : du pH à la concentration' } },
        { nom: 'Dilution et validité', slug: 'dilution', cours: 'module_6c_cours', noms: { cours: 'Cours : dilution et validité' } },
        { nom: 'Définition du pH', questions: 'module_6_questions' }] },
    { n: 7, titre: 'Exercices', desc: 'Exercices 1 à 18 de la feuille et exercices supplémentaires, correction détaillée', exercices: 'module_7', exNom: 'Exercices 1 à 18', nbEx: 27 },
  ];
  window.SOM.init({ nom: 'Transformations acide-base', id: 'transformations-acide-base', cleEx: 'transformations-acide-base-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  /* ---------- Confettis (sans-faute) ---------- */
  function confettis() {
    const col = ['#0a7d57', '#16a34a', '#e8890c', '#d61f69', '#2952c8'];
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
     COURBE DE LA FONCTION log (SVG)
     opts = { xmax: 11, ymin: -2, ymax: 1.3, w: 600, h: 300, reperes: true }
     Renvoie { svg (HTML), px(x), py(y) } pour placer d'autres éléments.
     ============================================================ */
  function repere(opts) {
    const o = Object.assign({ xmin: 0, xmax: 11, ymin: -2, ymax: 1.4, w: 620, h: 300, m: { g: 34, d: 18, h: 16, b: 26 } }, opts);
    const L = o.w - o.m.g - o.m.d, H = o.h - o.m.h - o.m.b;
    const px = x => o.m.g + (x - o.xmin) / (o.xmax - o.xmin) * L;
    const py = y => o.m.h + (o.ymax - y) / (o.ymax - o.ymin) * H;
    return Object.assign(o, { px, py, L, H });
  }
  function courbeLog(opts) {
    const o = repere(opts);
    const { px, py } = o;
    let g = '';
    // quadrillage
    for (let x = Math.ceil(o.xmin); x <= o.xmax; x++) g += `<line x1="${px(x)}" y1="${py(o.ymax)}" x2="${px(x)}" y2="${py(o.ymin)}" class="ph-grille"/>`;
    for (let y = Math.ceil(o.ymin); y <= o.ymax; y++) g += `<line x1="${px(o.xmin)}" y1="${py(y)}" x2="${px(o.xmax)}" y2="${py(y)}" class="ph-grille"/>`;
    // axes
    g += `<line x1="${px(o.xmin)}" y1="${py(0)}" x2="${px(o.xmax) + 8}" y2="${py(0)}" class="ph-axe" marker-end="url(#ph-fl)"/>`;
    g += `<line x1="${px(0)}" y1="${py(o.ymin)}" x2="${px(0)}" y2="${py(o.ymax) - 8}" class="ph-axe" marker-end="url(#ph-fl)"/>`;
    for (let x = Math.ceil(o.xmin); x <= o.xmax; x++) if (x) g += `<text x="${px(x)}" y="${py(0) + 17}" class="ph-graduation" text-anchor="middle">${x}</text>`;
    for (let y = Math.ceil(o.ymin); y <= o.ymax; y++) g += `<text x="${px(0) - 7}" y="${py(y) + 4}" class="ph-graduation" text-anchor="end">${String(y).replace('-', MOINS)}</text>`;
    g += `<text x="${px(o.xmax) + 4}" y="${py(0) - 8}" class="ph-axe-nom" text-anchor="end">x</text>`;
    g += `<text x="${px(0) + 8}" y="${py(o.ymax) + 6}" class="ph-axe-nom">log(x)</text>`;
    // courbe
    let d = '';
    const x0 = Math.pow(10, o.ymin - .15);
    for (let i = 0; i <= 400; i++) {
      const t = Math.log10(x0) + (Math.log10(o.xmax) - Math.log10(x0)) * i / 400;
      const x = Math.pow(10, t);
      d += (i ? 'L' : 'M') + px(x).toFixed(1) + ',' + py(Math.log10(x)).toFixed(1);
    }
    g += `<path d="${d}" class="ph-courbe"/>`;
    if (o.reperes) {
      g += `<line x1="${px(0)}" y1="${py(1)}" x2="${px(10)}" y2="${py(1)}" class="ph-pointille"/><line x1="${px(10)}" y1="${py(1)}" x2="${px(10)}" y2="${py(0)}" class="ph-pointille"/>`;
      g += `<circle cx="${px(1)}" cy="${py(0)}" r="5" class="ph-point"/><circle cx="${px(10)}" cy="${py(1)}" r="5" class="ph-point"/>`;
    }
    o.svg = `<svg viewBox="0 0 ${o.w} ${o.h}" class="ph-graphe" role="img" aria-label="Courbe de la fonction logarithme décimal">
      <defs><marker id="ph-fl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ph-fleche"/></marker></defs>
      <clipPath id="ph-clip"><rect x="${px(o.xmin)}" y="${py(o.ymax)}" width="${o.L}" height="${o.H}"/></clipPath>
      ${g}<g data-x="dyn"></g></svg>`;
    return o;
  }


  /* ============================================================
     PAS DE RETOUR À LA LIGNE AUTOUR DE « = » ET DE « / »
     Les espaces qui entourent = et / dans les textes affichés (y compris ceux
     produits pendant les réponses : messages, corrections) deviennent des espaces
     insécables. Les sources sont déjà écrites ainsi ; ceci rattrape le reste.
     ============================================================ */
  // toute espace ordinaire juste avant ou juste après = ou / (début ou fin de ligne de calcul, étiquette « pH = »…)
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

  /* ---------- Flèches courbes : pointe alignée sur la fin du trait ----------
     flecheCourbe(pts, o) : pts = points de contrôle d'une courbe de Bézier ({x, y}, 2 = segment,
     3 = quadratique, 4 = cubique), la pointe est à pts[pts.length − 1].
     La direction de la pointe est celle du trait sur la longueur de la pointe (de l'extrémité au point
     de la courbe situé à la distance L), jamais un angle fixe : la pointe prolonge le trait.
     o = { L : longueur de la pointe (10), w : demi-largeur (5), plein : triangle plein (le trait s'arrête
     alors à sa base) } ; renvoie { trait, pointe } : attributs d de deux <path>. */
  function bezier(pts, t) {
    let p = pts.slice();
    while (p.length > 1) p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t }));
    return p[0];
  }
  // sous-courbe de 0 à t (algorithme de De Casteljau)
  function couper(pts, t) {
    const res = [pts[0]];
    let p = pts.slice();
    while (p.length > 1) {
      p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t }));
      res.push(p[0]);
    }
    return res;
  }
  function flecheCourbe(pts, o) {
    o = o || {};
    const L = o.L || 10, w = o.w || 5, f = pts[pts.length - 1];
    // point de la courbe à la distance L de l'extrémité (recherche en reculant le long de la courbe)
    let t = 1, p = f;
    while (t > 0 && Math.hypot(p.x - f.x, p.y - f.y) < L) { t -= 0.002; p = bezier(pts, Math.max(t, 0)); }
    const d = Math.hypot(f.x - p.x, f.y - p.y) || 1, ux = (f.x - p.x) / d, uy = (f.y - p.y) / d;
    const bx = f.x - ux * L, by = f.y - uy * L;
    const r = v => Math.round(v * 10) / 10;
    const pointe = `M${r(bx - uy * w)},${r(by + ux * w)} L${r(f.x)},${r(f.y)} L${r(bx + uy * w)},${r(by - ux * w)}` + (o.plein ? ' Z' : '');
    const c = o.plein ? couper(pts, Math.max(t + (1 - t) * 0.2, 0)) : pts;     // trait raccourci sous une pointe pleine
    const lettre = { 2: 'L', 3: 'Q', 4: 'C' }[c.length];
    const trait = `M${r(c[0].x)},${r(c[0].y)} ${lettre}` + c.slice(1).map(q => `${r(q.x)},${r(q.y)}`).join(' ');
    return { trait, pointe };
  }

  window.TAB = Object.assign(window.TAB || {}, {
    fmt, cs, sci, p10, lire, proche, decomposer, H3O, C0, UNITE, MOINS, diagPH, diagC, CALC, G, eq, demo,
    el, secouer, melanger, hasard, entre, champ, champsSci, PARTIES, question, serie, menu, accueil, PLAN, confettis,
    repere, courbeLog, flecheCourbe,
  });
})();
