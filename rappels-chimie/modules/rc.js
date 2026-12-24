/* ============================================================
   Moteur de l'application « Rappels de chimie » (Terminale spécialité)

   Questions et séries reprises du moteur de « Transformations acide-base »
   (transformations-acide-base/modules/tab.js, lui-même issu de cinematique/
   modules/cin.js) ; les cours utilisent le moteur commun assets/cours.js
   (COURS), la navigation assets/sommaire.js (SOM).

   RC.fmt, RC.cs, RC.sci, RC.lire, RC.proche   écriture et lecture des nombres
   RC.f(formule)          formule chimique en HTML : 'CuSO4' → CuSO₄, 'SO4^2-' → SO₄²⁻
   RC.M(formule)          masse molaire (g/mol) à partir des masses atomiques RC.MA
   RC.Mdetail(formule)    calcul de la masse molaire écrit (« 2 × 23,0 + 32,1 + 4 × 16,0 »)
   RC.fr(a, b)            fraction (trait de la longueur du plus long terme)
   RC.demo(lignes)        démonstration, une étape par ligne (« = », « ⟺ » décalés, « > » commentaire)
   RC.mnemo()             moyen mnémotechnique de c_m = c × M (« c m » à gauche, « c M » à droite)
   RC.CALC                icône calculatrice (charte §7)
   RC.deuxCS(v, unite)    ligne de RC.demo : résultat avec 2 chiffres significatifs, comme les données
   RC.egal(v, n)          « = » ou « ≈ » devant un résultat écrit avec n chiffres significatifs
   RC.PARTIES             parties de question : 'choix', 'nombre' (p.calc : icône calculatrice),
                          'champs' (plusieurs nombres validés ensemble), 'sci' (a × 10ⁿ, icône
                          calculatrice sauf p.sansCalculatrice), 'perso' (p.monter(zone, api))
   RC.question(zone, q, cb, mode)   question en plusieurs parties (série, exercice)
   RC.serie(opts)         série de questions notée sur 20
   RC.PLAN, RC.menu(cle), RC.accueil(zone)   navigation (assets/sommaire.js)

   RC.SOLIDES             banque de solides ioniques (questions du module 5) : { F, nom, ions: [{ x, n }], M }

   Autres fichiers : carte.js (carte des grandeurs, module 1), exercices.js (module 7) ;
   les simulateurs du module 4 (dilution) et du module 5 (dissolution) sont les applications
   dilution/ et dissolution/ (pages externes ↗) ; outils
   partagés assets/dilution.js (DILUTION) et assets/paillasse.js (PAILLASSE).
   Styles : rc.css (classes ph-… reprises des applications de chimie, classes rc-… propres).
   ============================================================ */
(function () {
  'use strict';

  const NB = ' ';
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
      e = e.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
      return (neg ? MOINS : '') + (d ? e + ',' + d : e);
    }
    const s = (Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : v).toFixed(dec);
    const [e, d] = s.replace('-', '').split('.');
    return (v < 0 && +s !== 0 ? MOINS : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (d ? ',' + d : '');
  }
  // mantisse et exposant avec n chiffres significatifs
  function decomposer(v, n) {
    if (v === 0) return { m: 0, e: 0 };
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    let m = +(v / Math.pow(10, e)).toFixed(n - 1);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return { m, e };
  }
  // écriture scientifique : 6,3 × 10⁻⁶ (HTML)
  function sci(v, n) {
    const d = decomposer(v, n || 2);
    return `${fmt(d.m, (n || 2) - 1)}${NB}×${NB}10<sup>${String(d.e).replace('-', MOINS)}</sup>`;
  }
  // nombre avec n chiffres significatifs, écrit simplement (0,171 ; 15,6 ; 266) ou en écriture
  // scientifique quand il est très petit ou très grand (4,0 × 10⁻⁴)
  function cs(v, n) {
    if (v === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    if (e < -2 || e >= 5) return sci(v, n);
    const dec = Math.max(0, n - 1 - e);
    return fmt(+v.toPrecision(n), dec);
  }
  // même arrondi, toujours en écriture décimale (réponse écrite dans un champ : 0,0050)
  const decimal = (v, n) => (v === 0 ? '0' : fmt(+v.toPrecision(n), Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(+v.toPrecision(n))) + 1e-12))));
  // lecture d'une saisie : « 2,3 », « −0,5 », « 2.5e-3 »
  function lire(s) {
    const t = String(s == null ? '' : s).trim().replace(/[\s  ]/g, '').replace(',', '.').replace(/[−–]/g, '-');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  }
  const proche = (a, b, rel) => Math.abs(a - b) <= (rel == null ? .01 : rel) * Math.abs(b) + 1e-300;

  /* ============================================================
     FORMULES CHIMIQUES ET MASSES MOLAIRES
     ============================================================ */
  // masses atomiques (g/mol), valeurs des énoncés du professeur
  const MA = { H: 1.0, C: 12.0, N: 14.0, O: 16.0, Na: 23.0, Mg: 24.3, Al: 27.0, P: 31.0, S: 32.1, Cl: 35.5,
    K: 39.1, Ca: 40.1, Cr: 52.0, Mn: 54.9, Fe: 55.8, Cu: 63.5, Zn: 65.4, Ag: 107.9, I: 126.9 };
  // formule en HTML : chiffres en indice, charge (après ^) en exposant : 'Al2(SO4)3', 'Cu^2+', 'Cl^-'
  function f(formule) {
    const [corps, charge] = String(formule).split('^');
    let h = corps.replace(/(\d+)/g, '<sub>$1</sub>');
    if (charge) h += `<sup>${charge.replace('-', MOINS)}</sup>`;
    return h;
  }
  // atomes d'une formule (parenthèses comprises) : { Al: 2, S: 3, O: 12 }
  function atomes(formule) {
    const s = String(formule).split('^')[0];
    let i = 0;
    function groupe() {
      const r = {};
      while (i < s.length && s[i] !== ')') {
        let sous;
        if (s[i] === '(') { i++; sous = groupe(); i++; }
        else {
          const m = /^[A-Z][a-z]?/.exec(s.slice(i));
          if (!m) { i++; continue; }
          sous = { [m[0]]: 1 }; i += m[0].length;
        }
        const n = /^\d+/.exec(s.slice(i));
        const k = n ? +n[0] : 1;
        if (n) i += n[0].length;
        Object.keys(sous).forEach(e => { r[e] = (r[e] || 0) + sous[e] * k; });
      }
      return r;
    }
    return groupe();
  }
  const M = formule => { const a = atomes(formule); return Object.keys(a).reduce((s, e) => s + a[e] * MA[e], 0); };
  // calcul écrit : « 2 × 23,0 + 32,1 + 4 × 16,0 »
  function Mdetail(formule) {
    const a = atomes(formule);
    return Object.keys(a).map(e => (a[e] > 1 ? `${a[e]}${NB}×${NB}` : '') + fmt(MA[e], 1)).join(' + ');
  }
  // charge d'un ion : 'SO4^2-' → −2, 'Na^+' → 1
  function charge(formule) {
    const c = String(formule).split('^')[1];
    if (!c) return 0;
    const n = parseInt(c, 10) || 1;
    return /-/.test(c) ? -n : n;
  }

  /* ---------- Banque de solides ioniques : formule, nom, ions [formule, nombre stœchiométrique] ----------
     (questions du module 5 ; la même banque est dans le simulateur dissolution/modules/ds.js) */
  const SOLIDES = [
    ['NaCl', 'chlorure de sodium', [['Na^+', 1], ['Cl^-', 1]]],
    ['KCl', 'chlorure de potassium', [['K^+', 1], ['Cl^-', 1]]],
    ['CuSO4', 'sulfate de cuivre (II)', [['Cu^2+', 1], ['SO4^2-', 1]]],
    ['CuCl2', 'chlorure de cuivre (II)', [['Cu^2+', 1], ['Cl^-', 2]]],
    ['Na2SO4', 'sulfate de sodium', [['Na^+', 2], ['SO4^2-', 1]]],
    ['FeCl3', 'chlorure de fer (III)', [['Fe^3+', 1], ['Cl^-', 3]]],
    ['Al2(SO4)3', 'sulfate d\'aluminium', [['Al^3+', 2], ['SO4^2-', 3]]],
    ['K2Cr2O7', 'dichromate de potassium', [['K^+', 2], ['Cr2O7^2-', 1]]],
    ['KMnO4', 'permanganate de potassium', [['K^+', 1], ['MnO4^-', 1]]],
    ['MgCl2', 'chlorure de magnésium', [['Mg^2+', 1], ['Cl^-', 2]]],
    ['CaCl2', 'chlorure de calcium', [['Ca^2+', 1], ['Cl^-', 2]]],
    ['Na3PO4', 'phosphate de sodium', [['Na^+', 3], ['PO4^3-', 1]]],
    ['(NH4)2SO4', 'sulfate d\'ammonium', [['NH4^+', 2], ['SO4^2-', 1]]],
    ['Fe2(SO4)3', 'sulfate de fer (III)', [['Fe^3+', 2], ['SO4^2-', 3]]],
    ['NaOH', 'hydroxyde de sodium', [['Na^+', 1], ['HO^-', 1]]],
  ].map(([F, nom, ions]) => ({ F, nom, ions: ions.map(([x, n]) => ({ x, n })), M: +M(F).toPrecision(4) }));

  /* ============================================================
     ÉCRITURES
     ============================================================ */
  // fraction : le trait a la longueur du plus long des deux termes (charte §7)
  const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
  // icône calculatrice après l'unité d'un champ (charte §7)
  const CALC = '<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>';
  /* Démonstration ou résolution : une étape par ligne (repris de energie-travail, ET.demo).
     Une ligne qui commence par « = », « ⟺ », « ⟹ » ou « ≈ » est décalée, une ligne qui commence
     par « > » est un commentaire, une ligne qui commence par « - » est un point d'une liste (décalé, puce). */
  // une étape par ligne : une suite d'égalités « A = B = C », une équivalence « … ⟺ … » ou deux calculs
  // séparés par « ; » sont coupés ici (hors balises, indices, fractions et parenthèses)
  function etapes(l) {
    const t = String(l).trim(), S = '[ \u00a0]';
    if (/^(>|- )/.test(t)) return [t];
    const signe = new RegExp(`^${S}(=|≈|⟺)${S}`), pv = new RegExp(`^${S}?;${S}`), l_ = [];
    let prof = 0, debut = 0, relations = /^(=|≈)/.test(t) ? 1 : 0;
    for (let k = /^(=|≈|⟺)/.test(t) ? 1 : 0; k < t.length; k++) {
      if (t[k] === '<') { const fin = t.indexOf('>', k); prof += t[k + 1] === '/' ? -1 : t.slice(k, k + 3) === '<br' ? 0 : 1; k = fin; continue; }
      if (t[k] === '(' || t[k] === '[') prof++;
      else if (t[k] === ')' || t[k] === ']') prof--;
      if (prof) continue;
      const m = signe.exec(t.slice(k, k + 3)), p = !m && pv.exec(t.slice(k, k + 3));
      if (m && (relations || m[1] === '⟺')) { l_.push(t.slice(debut, k)); debut = k + 1; k++; relations = m[1] === '⟺' ? 0 : 1; }
      else if (m) { relations = 1; k++; }
      else if (p) { l_.push(t.slice(debut, k)); debut = k + p[0].length; k = debut - 1; relations = 0; }
    }
    return l_.concat(t.slice(debut));
  }
  // ligne écrite en toutes lettres (trois mots ou plus) ou égalité très longue : elle peut aller à la ligne, un calcul non
  const phrase = t => t.replace(/<[^>]+>/g, '').length > 36 || (t.replace(/<su[bp]>.*?<\/su[bp]>/g, '').replace(/<[^>]+>/g, ' ').match(/[a-zà-ÿœ]{4,}/gi) || []).length > 2;
  const demo = lignes => `<div class="rc-demo">${[].concat(...lignes.filter(Boolean).map(etapes)).map(l => {
    const t = String(l).trim().replace(/^(=|≈|⟺) /, `$1${NB}`);
    if (t[0] === '>') return `<p class="rc-demo-com">${t.slice(1).trim()}</p>`;
    if (t.slice(0, 2) === '- ') return `<p class="rc-demo-pt">• ${t.slice(2)}</p>`;
    const c = [/^(=|⟺|⟹|≈)/.test(t) ? 'rc-demo-suite' : '', phrase(t) ? 'rc-demo-txt' : ''].filter(Boolean).join(' ');
    return `<p${c ? ` class="${c}"` : ''}>${t}</p>`;
  }).join('')}</div>`;
  // résultat avec 2 chiffres significatifs, comme les données (ligne de commentaire de RC.demo)
  const deuxCS = (v, unite) => `> 2 chiffres significatifs, comme les données : ${cs(v, 2)} ${unite}`;
  // signe devant un résultat écrit avec n chiffres significatifs : « = » s'il est exact, « ≈ » s'il est arrondi
  const egal = (v, n) => (Math.abs(+v.toPrecision(n) - v) <= 1e-9 * Math.abs(v) ? '=' : '≈');
  // unités usuelles
  const U = { molL: `mol${NB}/${NB}L`, gL: `g${NB}/${NB}L`, gmol: `g${NB}/${NB}mol`, Lmol: `L${NB}/${NB}mol`, gmL: `g${NB}/${NB}mL` };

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
  // articles devant un nom d'espèce : « de chlorure », « d'hydroxyde » ; « du chlorure », « de l'hydroxyde »
  const voyelle = nom => /^[aeiouyhéèêâ]/i.test(nom);
  const de = nom => (voyelle(nom) ? 'd\'' : 'de ') + nom;
  const du = nom => (voyelle(nom) ? 'de l\'' : 'du ') + nom;
  // valeur « ronde » tirée dans une liste puis multipliée par une puissance de 10
  const tirer = (liste, p) => hasard(liste) * Math.pow(10, p || 0);

  // Champ de saisie d'un nombre, avec un bouton ± (le pavé numérique
  // des smartphones n'a pas toujours de touche « − »)
  function champ(opts) {
    opts = opts || {};
    const d = el('span', 'ph-champ-box' + (opts.petit ? ' petit' : ''));
    d.innerHTML = `${opts.signe === false ? '' : '<button type="button" class="ph-pm" aria-label="Changer le signe" title="Changer le signe">±</button>'}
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
     api.reussi() · api.erreur(indice) · api.compterErreur() · api.effacer() · api.message(h) · api.fini()
     ============================================================ */

  // Choix parmi des boutons : p.options [{ id, label }], p.bonne (id ou liste d'ids), p.indice ou p.indices[id], p.colonne
  function pChoix(zone, p, api) {
    const box = el('div', 'ph-choix' + (p.colonne ? ' ph-choix-col' : ''));
    zone.appendChild(box);
    const bonnes = [].concat(p.bonne);
    const opts = p.melanger === false ? p.options : melanger(p.options);
    const bs = opts.map(o => {
      const b = el('button', 'btn-secondary', o.label);
      b.type = 'button';
      b.dataset.id = o.id;
      box.appendChild(b);
      b.onclick = () => {
        if (api.fini() || b.disabled) return;
        if (bonnes.indexOf(o.id) !== -1) {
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
    return { montrer() { bs.forEach(({ b, o }) => { b.disabled = true; if (bonnes.indexOf(o.id) !== -1) b.classList.add('juste'); }); } };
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
  // réponse arrondie à 2 chiffres significatifs (p.deuxCS) : 1,1 pour 1,12, ou 1,2 et 1,3 pour 1,25
  function arrondiDeux(v, valeur) {
    if (!v || !valeur || +v.toPrecision(2) !== v) return false;
    return Math.abs(v - valeur) <= .5 * Math.pow(10, Math.floor(Math.log10(Math.abs(valeur)) + 1e-12) - 1) * (1 + 1e-6);
  }
  const justeNombre = (p, v) => (p.tol != null ? Math.abs(v - p.valeur) <= p.tol + 1e-12 : proche(v, p.valeur, p.rel == null ? .01 : p.rel)) || (!!p.deuxCS && arrondiDeux(v, p.valeur));
  // séries : 2 chiffres significatifs acceptés pour tout résultat calculé (pas pour une valeur exacte, rel ≤ 0,5 %)
  function accepterDeuxCS(q) {
    const marquer = x => { if (x.deuxCS == null && x.tol == null && !(x.rel <= .005)) x.deuxCS = true; };
    q.parties.forEach(p => { if (p.type === 'nombre' || p.type === 'sci') marquer(p); else if (p.type === 'champs') p.champs.forEach(marquer); });
    return q;
  }

  // Valeur numérique : p.label (« c = »), p.valeur, p.tol (écart absolu) ou p.rel (écart relatif, 1 % par défaut),
  // p.unite, p.calc (icône calculatrice), p.entier, p.diag(v) → indice, p.indice, p.aussi [{ valeur, note }]
  function pNombre(zone, p, api) {
    const d = el('div', 'ph-valeur');
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const ch = champ({ entier: p.entier, signe: p.signe, aria: p.aria });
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
      const autre = (p.aussi || []).find(a => justeNombre(Object.assign({}, p, a), v));
      if (justeNombre(p, v) || autre || v === lire(affichage(p))) { ch.desactiver(true); bVal.fermer(); api.reussi(autre && autre.note); return; }
      api.erreur((p.diag && p.diag(v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { ch.input.value = affichage(p); ch.desactiver(true); bVal.fermer(); } };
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
  const tolere = (p, v) => (p.tol != null ? p.tol : v * (p.rel == null ? .01 : p.rel)) + 1e-12;

  // Réponse affichée dans le champ (« Afficher la réponse ») : arrondie comme dans la correction :
  // p.cs (chiffres significatifs) ou p.dec (décimales)
  function affichage(p) {
    if (p.affiche) return p.affiche;
    if (p.cs) return decimal(p.valeur, p.cs);
    if (p.dec != null) return fmt(p.valeur, p.dec);
    const arrondi = commeCorrection(p);                        // sinon : arrondie comme dans la correction
    if (arrondi) return arrondi;
    return fmt(p.valeur);
  }

  // Plusieurs nombres validés ensemble : p.champs [{ label, valeur, tol, rel, unite, calc }], p.diag(valeurs) → diagnostic
  function pChamps(zone, p, api) {
    const g = el('div', 'ph-champs' + (p.ligne ? ' ligne' : ''));
    zone.appendChild(g);
    const cs_ = p.champs.map(c => {
      const d = el('div', 'ph-valeur');
      if (c.label) d.appendChild(el('span', 'ph-lab', c.label));
      const ch = champ({ signe: c.signe, aria: c.aria || (c.label || '').replace(/<[^>]+>/g, '') });
      d.appendChild(ch.el);
      if (c.unite) d.appendChild(el('span', 'ph-unite', c.unite));
      if (c.calc) d.insertAdjacentHTML('beforeend', CALC);
      g.appendChild(d);
      ch.input.addEventListener('input', () => { d.classList.remove('ok', 'ko'); api.effacer(); });
      ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      return { c, d, ch };
    });
    const bVal = boutonValider(zone);
    function valider() {
      if (api.fini()) return;
      const vs = cs_.map(x => lire(x.ch.input.value));
      if (vs.some(isNaN)) { secouer(g); api.message('Complète toutes les cases (avec un nombre).'); return; }
      const ok = cs_.map((x, k) => justeNombre(x.c, vs[k]));
      cs_.forEach((x, k) => { x.d.classList.toggle('ok', ok[k]); x.d.classList.toggle('ko', !ok[k]); });
      if (ok.every(Boolean)) { cs_.forEach(x => x.ch.desactiver(true)); bVal.fermer(); api.reussi(); return; }
      const nb = ok.filter(o => !o).length;
      api.erreur((cs_.length > 1 ? (nb > 1 ? 'Les cases en rouge sont fausses. ' : 'La case en rouge est fausse. ') : '') + ((p.diag && p.diag(vs, ok)) || 'Vérifie ton calcul.'));
      secouer(g);
    }
    bVal.onclick = valider;
    return { montrer() { cs_.forEach(x => { x.ch.input.value = affichage(x.c); x.ch.desactiver(true); x.d.classList.remove('ko'); x.d.classList.add('ok'); }); bVal.fermer(); } };
  }

  // Écriture scientifique a × 10ⁿ : p.label, p.valeur, p.unite, p.rel (écart relatif, 2 % par défaut),
  // p.cs (chiffres significatifs de la réponse affichée), p.diag(v)
  function champsSci() {
    const d = el('span', 'ph-sci');
    const a = champ({ aria: 'Nombre devant la puissance de 10', petit: true });
    const n = champ({ aria: 'Exposant de la puissance de 10', entier: true, petit: true });
    n.el.classList.add('ph-exposant');
    d.appendChild(a.el);
    d.appendChild(el('span', 'ph-x10', '×' + NB + '10'));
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
      remplir(v, n_) { const x = decomposer(v, n_ || 2); a.input.value = fmt(x.m, (n_ || 2) - 1); n.input.value = String(x.e).replace('-', MOINS); },
      desactiver(b) { a.desactiver(b); n.desactiver(b); },
    };
  }
  function pSci(zone, p, api) {
    const d = el('div', 'ph-valeur ph-valeur-sci');      // place réservée à l'exposant, au-dessus du champ
    if (p.label) d.appendChild(el('span', 'ph-lab', p.label));
    const s = champsSci();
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
        api.message((r.err === 'mantisse' ? 'Écris le nombre devant la puissance de 10.' : 'Écris l\'exposant de la puissance de 10 (un nombre entier, avec le bouton ± s\'il est négatif).') +
          ' La calculatrice donne le résultat en écriture scientifique : 3,2E−3 signifie 3,2 × 10<sup>−3</sup>.');
        return;
      }
      if (justeNombre({ valeur: p.valeur, rel: p.rel == null ? .02 : p.rel, deuxCS: p.deuxCS }, r.v)) { s.desactiver(true); bVal.fermer(); api.reussi(); return; }
      api.erreur((p.diag && p.diag(r.v)) || p.indice || 'Vérifie ton calcul.');
      secouer(d);
    }
    bVal.onclick = valider;
    return { montrer() { s.remplir(p.valeur, p.cs); s.desactiver(true); bVal.fermer(); } };
  }

  // Outil propre à l'application (schéma de dilution, tableau d'avancement…) : p.monter(zone, api) → { montrer() }
  function pPerso(zone, p, api) {
    const ctx = p.monter(zone, api) || {};
    return { montrer() { if (ctx.montrer) ctx.montrer(); } };
  }

  const PARTIES = { choix: pChoix, nombre: pNombre, champs: pChamps, sci: pSci, perso: pPerso };

  /* ============================================================
     UNE QUESTION : parties successives
     q = { parties: [p] } ; p = { type, q (texte), solution (HTML affiché après), … }
     mode : 'serie'    bouton « Afficher la réponse » (0 point pour la question)
            'exercice' bouton « Voir la correction » toujours disponible
     cb.fin(points, etat) : 2 sans erreur, 1 après au moins une erreur, 0 si une réponse est affichée ;
     cb.apres(etat) après chaque partie, et q.reprise (détails des parties déjà faites) : exercices repris en route
     ============================================================ */
  function question(zone, q, cb, mode) {
    mode = mode || 'serie';
    if (window.DragDrop) window.DragDrop.cleanupGhosts();
    const etat = { erreurs: 0, vue: false, fini: false, details: [] };
    const n = q.parties.length;
    let rendues = 0, finies = 0;
    const libAide = mode === 'exercice' ? 'Voir la correction' : 'Afficher la réponse';
    function partie() {
      const p = q.parties[rendues++];
      window.RC.partieEnCours = p;          // partie en cours (utile pour vérifier l'application)
      const d = el('div', 'ph-partie', `${p.q ? `<p class="ph-partie-q">${p.q}</p>` : ''}<div class="ph-partie-zone"></div><div class="ph-partie-retour"></div>
        <div class="ph-partie-aide"><button type="button" class="btn-small">${libAide}</button></div>`);
      zone.appendChild(d);
      const ret = d.querySelector('.ph-partie-retour'), aide = d.querySelector('.ph-partie-aide'), bRep = aide.querySelector('button');
      let finie = false, erreursIci = 0;
      const api = {
        fini: () => finie || etat.fini,
        effacer() { if (!finie) ret.innerHTML = ''; },
        message(h) { if (!finie) ret.innerHTML = `<p class="ph-msg">${h}</p>`; },
        compterErreur() { etat.erreurs++; erreursIci++; },
        erreur(h) {
          api.compterErreur();
          ret.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h || ''}</p>${erreursIci >= 2 ? `<p class="er-petit">Corrige ta réponse, ou ${mode === 'exercice' ? 'regarde la correction' : 'affiche la réponse'} (0 point pour cette ${mode === 'exercice' ? 'partie' : 'question'}).</p>` : ''}</div>`;
        },
        reussi(note) { terminer(false, note); },
        corrige() { etat.vue = true; terminer(true); },      // une étape a été corrigée : 0 point, titre « Correction »
      };
      window.RC.apiEnCours = api;           // (idem)
      const ctx = PARTIES[p.type](d.querySelector('.ph-partie-zone'), p, api);
      bRep.onclick = () => { if (finie) return; ctx.montrer(); etat.vue = true; terminer(true); };
      function terminer(vue, note) {
        finie = true;
        aide.remove();
        etat.details.push({ vue, erreurs: erreursIci });
        const titre = vue ? (mode === 'exercice' ? 'Correction' : 'Réponse') : (erreursIci ? 'C\'est juste.' : 'Juste !');
        const sol = p.solution;
        ret.innerHTML = sol || vue || note
          ? `<div class="${vue ? 'callout' : 'callout-success'} er-retour ph-solution"><p><b class="${vue ? '' : 'er-ok'}">${titre}</b>${note ? ' ' + note : ''}</p>${sol ? `<div>${sol}</div>` : ''}</div>`
          : '<p class="ph-ok">✓ Juste</p>';
        finies++;
        if (cb.apres) cb.apres(etat);      // exercices : garde les questions déjà faites
        if (finies < n) {
          partie();
          const s = zone.lastElementChild;
          setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
        } else {
          etat.fini = true;
          cb.fin(etat.vue ? 0 : etat.erreurs ? 1 : 2, etat);
        }
      }
    }
    // exercice repris en route (q.reprise : détails des questions déjà faites) : elles sont repliées, avec leur correction
    const deja = (q.reprise || []).slice(0, n - 1);
    if (deja.length) {
      const d = el('details', 'ph-faites', `<summary>${deja.length > 1 ? `Questions 1 ${deja.length > 2 ? 'à' : 'et'} ${deja.length}` : 'Question 1'} : déjà fait (revoir)</summary>`);
      zone.appendChild(d);
      deja.forEach(x => {
        const p = q.parties[rendues++];
        d.appendChild(el('div', 'ph-partie', `${p.q ? `<p class="ph-partie-q">${p.q}</p>` : ''}<div class="callout er-retour ph-solution"><p><b>Correction</b></p><div>${p.solution || ''}</div></div>`));
        finies++; etat.erreurs += x.erreurs; etat.vue = etat.vue || x.vue; etat.details.push(x);
      });
    }
    partie();
    if (deja.length) setTimeout(() => zone.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
  }

  /* ============================================================
     SÉRIE DE QUESTIONS NOTÉE SUR 20
     opts = { app, badge, titre, intro, questions: () => [q], suite: { href, label }, revoir: { href, label } }
     q = { theme, consigne, enonce, parties, bilan }
     ============================================================ */
  function serie(opts) {
    const app = opts.app;
    let qs = [], idx = 0, score = 0, recap = [];
    const pts = v => `${v}${NB}pt${v > 1 ? 's' : ''}`;

    function intro() {
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>${opts.intro || ''}
        <div class="cle" style="margin:14px 0"><p><b class="cle-titre">Barème</b> · 10 questions, notées sur 20 :</p>
          <ul class="er-liste"><li><b>2 points</b> si tout est juste du premier coup ;</li><li><b>1 point</b> si tu y arrives après au moins une erreur ;</li><li><b>0 point</b> si tu affiches la réponse.</li></ul></div>
        <button type="button" class="btn-primary" data-a="go">Commencer →</button></div>`;
      app.querySelector('[data-a="go"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    function demarrer() { qs = SOM.sansDoublon(opts.questions).map(accepterDeuxCS); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (window.DragDrop) window.DragDrop.cleanupGhosts();
      if (idx >= qs.length) return fin();
      const q = qs[idx];
      window.RC.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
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
      window.SOM.marquer({ note: Math.round(score / max * 20 * 2) / 2 });     // meilleure note sur 20 (sommaire, accueil)
      const msg = score === max ? 'Tout est juste : bravo !' : pct >= 70 ? 'Très bien ! Encore un peu d\'entraînement pour le sans-faute.'
        : pct >= 50 ? 'Pas mal ! Recommence pour progresser : les questions changent à chaque fois.' : 'Continue à t\'entraîner : relis le cours, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">Série terminée !</h2>
        ${score === max ? '<p class="er-trophee">🏆 Sans-faute !</p>' : ''}
        <div class="er-score">${Math.round(score / max * 20 * 2) / 2 === 20 ? '20' : fmt(Math.round(score / max * 20 * 2) / 2)} / 20</div><p class="er-score-pct">${pct} %</p><p class="er-contexte">${msg}</p>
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
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Carte des grandeurs', desc: 'Les grandeurs reliées par leurs formules, en quatre zones : g/mol, g/L, mol/L, réaction', fiche: 'fiche_1',
      parties: [{ nom: 'Carte des grandeurs', cours: 'module_1_carte', noms: { cours: 'Carte des grandeurs' } }] },
    { n: 2, titre: 'Utiliser les formules', desc: 'Mettre les indices, retrouver une formule avec les unités, entourer et isoler la grandeur cherchée', fiche: 'fiche_2',
      parties: [{ nom: 'Utiliser les formules', cours: 'module_2_cours', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Titre massique', desc: 'Pourcentage massique : la méthode avec un volume V quelconque, à partir de c, M et ρ', fiche: 'fiche_3',
      parties: [{ nom: 'Titre massique', cours: 'module_3_cours', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Dilution', desc: 'À savoir faire : placer les données de l\'énoncé sur le schéma pipette → fiole, calculer f = c<sub>mère</sub> / c<sub>fille</sub> = V<sub>fille</sub> / V<sub>mère</sub>, choisir la pipette jaugée et la fiole jaugée, rédiger le protocole', fiche: 'fiche_4', sousModules: true,
      // le simulateur (application « Dilution d'une solution », page externe ↗) entre le cours et les questions
      parties: [
        { nom: 'Dilution', slug: 'dilution', cours: 'module_4_cours', noms: { cours: 'Cours : dilution' } },
        { nom: 'Simulateur', externe: { app: 'dilution', page: 'index', nom: 'Simulateur : dilution', appNom: 'Dilution d\'une solution' } },
        { nom: 'Dilution', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Dissolution et concentration des ions', desc: 'À savoir faire : écrire l\'équation de dissolution d\'un solide ionique (1 CuCl<sub>2</sub> libère 1 Cu<sup>2+</sup> et 2 Cl<sup>−</sup>), puis calculer c et chaque [ion] = nombre stœchiométrique × c', fiche: 'fiche_5', sousModules: true,
      // le simulateur (application « Dissolution d'un solide ionique », page externe ↗) entre le cours et les questions
      parties: [
        { nom: 'Dissolution', slug: 'dissolution', cours: 'module_5_cours', noms: { cours: 'Cours : dissolution et concentration des ions' } },
        { nom: 'Simulateur', externe: { app: 'dissolution', page: 'index', nom: 'Simulateur : dissolution', appNom: 'Dissolution d\'un solide ionique' } },
        { nom: 'Dissolution', questions: 'module_5_questions' }] },
    { n: 6, titre: 'Tableau d\'avancement', desc: 'Réactif limitant, x<sub>max</sub>, état final, mélange stœchiométrique', fiche: 'fiche_6',
      parties: [{ nom: 'Tableau d\'avancement', cours: 'module_6_cours', questions: 'module_6_questions' }] },
    { n: 7, titre: 'Exercices', desc: 'Exercices 1 à 8 de la feuille et exercice à questions complexes, correction détaillée', exercices: 'module_7', exNom: 'Exercices 1 à 8', nbEx: 9 },
  ];
  window.SOM.init({ nom: 'Rappels de chimie', id: 'rappels-chimie', cleEx: 'rappels-chimie-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  /* ============================================================
     PAS DE RETOUR À LA LIGNE AUTOUR DE « = » ET DE « / »
     Les espaces qui entourent = et / dans les textes affichés (y compris ceux
     produits pendant les réponses) deviennent des espaces insécables
     (repris de transformations-acide-base).
     ============================================================ */
  const R_TEST = / [=\/]|[=\/] /;
  const corriger = t => t.replace(/ (?=[=\/])/g, NB).replace(/([=\/]) /g, '$1' + NB);
  function insecables(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) {
      if (R_TEST.test(racine.nodeValue)) racine.nodeValue = corriger(racine.nodeValue);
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

  /* ---------- Flèches courbes : pointe alignée sur la fin du trait (repris de transformations-acide-base, TAB.flecheCourbe) ----------
     flecheCourbe(pts, o) : pts = points de contrôle d'une courbe de Bézier ({x, y}, 2 à 4 points), pointe au dernier ;
     direction de la pointe : de l'extrémité vers le point de la courbe situé à la distance L (jamais un angle fixe).
     o = { L : longueur de la pointe (10), w : demi-largeur (5) } ; renvoie { trait, pointe } (attributs d). */
  function bezier(pts, t) {
    let p = pts.slice();
    while (p.length > 1) p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t }));
    return p[0];
  }
  function couper(pts, t) {
    const res = [pts[0]];
    let p = pts.slice();
    while (p.length > 1) { p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t })); res.push(p[0]); }
    return res;
  }
  function flecheCourbe(pts, o) {
    o = o || {};
    const L = o.L || 10, w = o.w || 5, fin = pts[pts.length - 1];
    let t = 1, p = fin;
    while (t > 0 && Math.hypot(p.x - fin.x, p.y - fin.y) < L) { t -= 0.002; p = bezier(pts, Math.max(t, 0)); }
    const d = Math.hypot(fin.x - p.x, fin.y - p.y) || 1, ux = (fin.x - p.x) / d, uy = (fin.y - p.y) / d;
    const bx = fin.x - ux * L, by = fin.y - uy * L, r = v => Math.round(v * 10) / 10;
    const pointe = `M${r(bx - uy * w)},${r(by + ux * w)} L${r(fin.x)},${r(fin.y)} L${r(bx + uy * w)},${r(by - ux * w)} Z`;
    const c = couper(pts, Math.max(t + (1 - t) * 0.2, 0));       // trait raccourci sous la pointe pleine
    const lettre = { 2: 'L', 3: 'Q', 4: 'C' }[c.length];
    return { trait: `M${r(c[0].x)},${r(c[0].y)} ${lettre}` + c.slice(1).map(q => `${r(q.x)},${r(q.y)}`).join(' '), pointe };
  }

  /* Moyen mnémotechnique de c_m = c × M : les mêmes lettres de chaque côté,
     « c m » à gauche (m minuscule : masse), « c M » à droite (M majuscule : masse molaire). */
  const mnemo = () => `<div class="rc-mnemo"><p class="rc-mnemo-f"><span class="rc-mnemo-g"><b>c</b><sub><b>m</b></sub></span> = <span class="rc-mnemo-d"><b>c</b> × <b>M</b></span></p>
    <p class="rc-mnemo-t">À gauche, « <b>c m</b> » ; à droite, « <b>c M</b> » : les mêmes lettres de chaque côté, m minuscule (masse) à gauche, M majuscule (masse molaire) à droite.</p></div>`;

  window.RC = Object.assign(window.RC || {}, {
    NB, MOINS, fmt, cs, decimal, sci, decomposer, lire, proche, MA, f, atomes, M, Mdetail, charge, SOLIDES, fr, CALC, demo, deuxCS, egal, U,
    el, secouer, melanger, hasard, entre, tirer, de, du, champ, champsSci, PARTIES, question, serie, confettis,
    menu, accueil, PLAN, flecheCourbe, mnemo,
  });
})();
