/* ============================================================
   Entraînements notés sur 20 de « Puissances de 10 »
     P10.serie(zone, num) : série du module num (1 à 4), 10 questions tirées au hasard
     Barème : 2 points du premier coup, 1 point au deuxième essai, 0 ensuite
              (la réponse s'affiche) ou si l'élève demande la réponse.
   Une question = { theme, partie, bilan } ; partie : une partie du moteur commun assets/cours.js
   (choix, nombre, champs) ou 'perso' (classement). Les indices selon l'erreur (diag…)
   sont ceux des cours : COURS_P10.outils (index.html).
   ============================================================ */
(function () {
  'use strict';
  const { hasard, entre, melanger, el, proche } = COURS, nb = COURS.fmt;
  const T = () => COURS_P10.outils;                       // lu au moment du tirage (index.html chargé après)
  const ex = n => String(n).replace('-', '−'), par = n => (n < 0 ? `(${ex(n)})` : ex(n));
  const p10 = n => `10<sup>${ex(n)}</sup>`, sci = (a, n) => `${nb(a)} × ${p10(n)}`;
  const val = (a, n) => +(a * Math.pow(10, n)).toPrecision(12), egal = (a, b) => proche(a, b, 1e-9);
  const calc = (...l) => l.map(x => `<p class="crs-calc">${x}</p>`).join('');
  const fort = x => `<span class="c">${x}</span>`;
  const rangs = n => `${Math.abs(n)} rang${Math.abs(n) > 1 ? 's' : ''}`;
  const sauf = (tirer, refus) => { let x; do { x = tirer(); } while (refus(x)); return x; };
  const TITRES = { 1: 'Définitions et écritures', 2: 'Écriture scientifique', 3: 'Opérations', 4: 'Toutes les notions' };

  /* ============================================================
     PARTIES
     ============================================================ */
  const exposant = (q, avant, valeur, diag, solution) => T().partieExp({ q, avant, valeur, diag, solution });
  const decimale = (q, label, valeur, diag, solution) => T().partieDec({ q, label, valeur, diag, solution });
  // a × 10ⁿ : deux cases, valeurs exactes
  const scientifique = (q, a, n, diag, solution) => ({ type: 'champs', q, ligne: true,
    champs: [{ valeur: a, rel: 1e-9, signe: false, unite: '<span class="p10-x10">× 10</span>', aria: 'Nombre a, entre 1 et 10' }, { valeur: n, tol: 0, entier: true, aria: 'Exposant n' }],
    diag, solution });
  // choix : bonne réponse, puis [réponse fausse, indice] ; les doublons sont retirés, l'ordre est tiré au hasard
  function choix(q, bonne, faux, solution, colonne) {
    const vus = [bonne], garde = faux.filter(f => !vus.includes(f[0]) && vus.push(f[0])).slice(0, 3);
    return { type: 'choix', q, colonne, bonne: 'ok', options: [{ id: 'ok', label: bonne }, ...garde.map((f, i) => ({ id: 'f' + i, label: f[0] }))],
      indices: Object.fromEntries(garde.map((f, i) => ['f' + i, f[1]])), solution };
  }

  /* ---------- Classement : une étiquette par case, du plus petit au plus grand ----------
     items : [{ label, v, calc }] (calc : calcul montré dans la correction) */
  function classement(q, items) {
    const tri = items.slice().sort((a, b) => a.v - b.v);
    return { type: 'perso', q,
      solution: calc(...tri.filter(x => x.calc).map(x => x.calc), tri.map(x => x.label).join(' &lt; ')),
      monter(zone, api) {
        const d = el('div', 'p10-ordre', `<p class="p10-aide">Fais glisser chaque étiquette dans une case, ou touche-la. Le plus petit est à gauche.</p>
          <div class="p10-source"></div><div class="p10-cases">${tri.map((_, i) => `${i ? '<span class="p10-inf">&lt;</span>' : ''}<span class="p10-case"></span>`).join('')}</div>
          <div class="er-actions crs-actions-partie"><button type="button" class="btn-primary">Valider</button></div>`);
        zone.appendChild(d);
        const source = d.querySelector('.p10-source'), cases = [...d.querySelectorAll('.p10-case')], val = d.querySelector('.er-actions');
        const dans = c => c.querySelector('.p10-et');
        // pose l'étiquette dans une zone ; une case occupée renvoie son étiquette à la place laissée libre
        function poser(e, z) {
          if (api.fini()) return;
          const occ = z !== source && dans(z), avant = e.parentElement;
          if (occ && occ !== e) avant.appendChild(occ);
          z.appendChild(e);
          cases.forEach(c => c.classList.remove('ok', 'ko'));
          api.effacer();
        }
        const ets = melanger(items).map(x => {
          const e = el('span', 'p10-et', `<span>${x.label}</span>`);
          e.setAttribute('role', 'button'); e.tabIndex = 0;
          source.appendChild(e);
          DragDrop.enable(e, { zoneSelector: '.p10-case, .p10-source', dragOverClass: 'p10-survol', seuil: 6, onDrop: (i, z) => { if (z && d.contains(z)) poser(i, z); } });
          // simple appui (ou touche Entrée) : première case libre, ou retour en haut
          const bascule = () => { if (e.parentElement !== source) poser(e, source); else { const c = cases.find(k => !dans(k)); if (c) poser(e, c); } };
          e.addEventListener('click', bascule);
          e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); bascule(); } });
          return { e, x };
        });
        const fermer = () => { val.remove(); d.classList.add('p10-fige'); source.hidden = true; cases.forEach(c => { c.classList.remove('ko'); c.classList.add('ok'); }); };
        val.querySelector('button').onclick = () => {
          if (api.fini()) return;
          if (cases.some(c => !dans(c))) { COURS.secouer(d.querySelector('.p10-cases')); api.message('Place d\'abord toutes les étiquettes.'); return; }
          const pose = cases.map(c => ets.find(k => k.e === dans(c)).x);
          const ok = pose.map((x, i) => egal(x.v, tri[i].v));
          if (ok.every(Boolean)) { fermer(); api.reussi(); return; }
          cases.forEach((c, i) => { c.classList.toggle('ok', ok[i]); c.classList.toggle('ko', !ok[i]); });
          const i = pose.findIndex((x, k) => k && x.v < pose[k - 1].v), [a, b] = [pose[i - 1], pose[i]];
          api.erreur(pose.every((x, k) => egal(x.v, tri[tri.length - 1 - k].v)) ? 'Tu as rangé du plus grand au plus petit : commence par le plus petit.'
            : `${a.label} est plus grand que ${b.label}. ${b.v < 1 ? `Un exposant négatif donne un nombre plus petit que 1 : ${p10(-3)} &lt; ${p10(-1)} &lt; 1.` : 'Compare d\'abord les exposants, puis le nombre devant s\'ils sont égaux.'}`);
        };
        return { montrer() { tri.forEach((x, i) => { cases[i].appendChild(ets.find(k => k.x === x).e); }); fermer(); } };
      } };
  }

  /* ============================================================
     QUESTIONS DU MODULE 1
     ============================================================ */
  const Q = {
    // 10ⁿ → nombre
    puissance(n) {
      return { theme: 'De la puissance au nombre', partie: decimale(`Écris ${p10(n)} en écriture décimale.`, `${p10(n)} =`, val(1, n), v => (n > 0 ? T().diagPuisPos(v, n) : T().diagPuisNeg(v, -n)),
        n > 0 ? calc(`${p10(n)} = ${fort(nb(val(1, n)))}`) + `<p>C'est un 1 suivi de ${n} zéro${n > 1 ? 's' : ''}.</p>`
          : calc(`${p10(n)} = ${frac('1', p10(-n))}`, `${p10(n)} = ${fort(nb(val(1, n)))}`) + `<p>Le chiffre 1 est au ${-n === 1 ? '1<sup>er</sup>' : `${-n}<sup>e</sup>`} rang après la virgule.</p>`) };
    },
    // nombre → 10ⁿ
    versPuissance(n) {
      const N = nb(val(1, n));
      return { theme: 'Du nombre à la puissance', partie: exposant(`Écris ${N} sous la forme d'une puissance de 10.`, `${N} = `, n,
        v => v === -n ? (n > 0 ? `${N} est plus grand que 1 : l'exposant est <b>positif</b>.` : `${N} est plus petit que 1 : l'exposant est <b>négatif</b>.`)
          : n > 0 ? (v === n + 1 ? 'Tu as compté tous les chiffres, le 1 compris : compte seulement les zéros.' : 'L\'exposant est le nombre de zéros après le 1.')
          : v === n + 1 ? 'Tu as compté seulement les zéros après la virgule : compte aussi le rang du chiffre 1.' : 'Regarde à quel rang après la virgule se trouve le chiffre 1.',
        calc(`${N} = ${fort(p10(n))}`) + (n > 0 ? `<p>Il y a ${n} zéros après le 1.</p>` : `<p>Le chiffre 1 est au ${-n}<sup>e</sup> rang après la virgule.</p>`)) };
    },
    zero() {
      return { theme: 'Un cas à part', partie: choix(`Combien vaut ${p10(0)} ?`, '1', [['0', `${p10(0)} est un 1 suivi d'aucun zéro.`], ['10', `10 = ${p10(1)}. ${p10(0)} est un 1 suivi d'aucun zéro.`], [ex(-10), 'Une puissance de 10 est toujours un nombre positif.']],
        calc(`${p10(0)} = ${fort('1')}`) + '<p>C\'est un 1 suivi d\'aucun zéro.</p>') };
    },
    extreme() {
      const l = melanger([entre(4, 7), entre(2, 3), 0, -entre(1, 2), -entre(3, 5)]).slice(0, 4), grand = hasard([true, false]);
      const b = grand ? Math.max(...l) : Math.min(...l), abs = Math.max(...l.map(Math.abs));
      return { theme: 'Comparer', partie: choix(`Lequel de ces nombres est le plus ${grand ? 'grand' : 'petit'} ?`, p10(b), l.filter(n => n !== b).map(n => [p10(n),
        n < 0 && Math.abs(n) === abs && grand ? `Ne regarde pas seulement les chiffres de l'exposant : ${p10(n)} = ${nb(val(1, n))} est plus petit que 1.` : `${p10(n)} = ${nb(val(1, n))}. Compare avec les autres en les écrivant en décimal.`]),
        calc(...l.slice().sort((x, y) => x - y).map(n => `${p10(n)} = ${n === b ? fort(nb(val(1, n))) : nb(val(1, n))}`)) + `<p>Le plus ${grand ? 'grand' : 'petit'} a le plus ${grand ? 'grand' : 'petit'} exposant, avec son signe.</p>`) };
    },
    decale(a, n) {
      return { theme: 'Vers l\'écriture décimale', partie: decimale(`Écris ${sci(a, n)} en écriture décimale.`, `${sci(a, n)} =`, val(a, n), v => T().diagDecale(v, a, n),
        calc(`${sci(a, n)} = ${fort(nb(val(a, n)))}`) + `<p>La virgule va de ${rangs(n)} vers la ${n > 0 ? 'droite' : 'gauche'}.</p>`) };
    },
    ordre() {
      const l = melanger([-5, -4, -3, -2, -1]).slice(0, 2).concat(hasard([0, 1]), melanger([2, 3, 4, 5, 6]).slice(0, 2));
      return { theme: 'Classer', partie: classement('Range ces puissances dans l\'ordre croissant.', l.map(n => ({ label: p10(n), v: val(1, n) }))) };
    },

    /* ---------- Module 2 ---------- */
    ecrire(a, n) {
      const N = val(a, n);
      return { theme: 'Mettre en écriture scientifique', partie: scientifique(`Écris ${nb(N)} en écriture scientifique.`, a, n, vs => T().diagSci(vs, N, a, n),
        calc(`${nb(N)} = ${fort(sci(a, n))}`) + `<p>De ${nb(N)} à ${nb(a)}, la virgule va de ${rangs(n)} vers la ${n > 0 ? 'gauche : l\'exposant est positif' : 'droite : l\'exposant est négatif'}.</p>`) };
    },
    reconnaitre() {
      const it = T().itemReconnaitre('', hasard([1, -1]) * entre(3, 8)).parties[0];
      return { theme: 'Reconnaître', partie: it };
    },
    corriger(grand) {
      const m = grand ? hasard([35, 47, 12.8, 62.5, 91]) : hasard([0.63, 0.42, 0.81, 0.27, 0.56]), e = hasard([-6, -5, -4, 3, 4, 5, 6, 7]);
      const k = grand ? 1 : -1, a = val(m, -k), W = sci(m, e);
      return { theme: 'Corriger une écriture', partie: choix(`${W} n'est pas en écriture scientifique. Quelle est la bonne écriture ?`, sci(a, e + k),
        [[sci(a, e), `${nb(a)} est 10 fois plus ${grand ? 'petit' : 'grand'} que ${nb(m)} : l'exposant doit changer aussi.`],
          [sci(a, e - k), grand ? `${nb(m)} = ${nb(a)} × 10 : on <b>ajoute</b> 1 à l'exposant.` : `${nb(m)} = ${nb(a)} × ${p10(-1)} : on <b>enlève</b> 1 à l'exposant.`],
          [sci(m, e + k), `${nb(m)} n'est toujours pas entre 1 et 10.`]],
        calc(`${W} = ${nb(a)} × ${grand ? '10' : p10(-1)} × ${p10(e)}`, `${W} = ${fort(sci(a, e + k))}`)) };
    },
    manque(a, n) {
      const N = val(a, n);
      return { theme: 'L\'exposant manquant', partie: exposant('Complète l\'exposant.', `${nb(N)} = ${nb(a)} × `, n, v => T().diagExposant(v, n, N, a),
        calc(`${nb(N)} = ${fort(sci(a, n))}`) + `<p>De ${nb(a)} à ${nb(N)}, la virgule va de ${rangs(n)} vers la ${n > 0 ? 'droite' : 'gauche'}.</p>`) };
    },
    ordreSci() {
      const d = () => entre(11, 99) / 10, e = melanger([-4, -3, -2, 2, 3, 4, 5, 6]).slice(0, 4), a = d();
      // deux nombres ont le même exposant : il faut alors comparer a
      const l = [[a, e[0]], [sauf(d, x => Math.abs(x - a) < 0.5), e[0]], [d(), e[1]], [1, e[2]]];
      return { theme: 'Classer', partie: classement('Range ces nombres dans l\'ordre croissant.', l.map(([x, n]) => ({ label: x === 1 ? p10(n) : sci(x, n), v: val(x, n) }))) };
    },

    /* ---------- Module 3 ---------- */
    produit(a, b) {
      const g = `${p10(a)} × ${p10(b)}`;
      return { theme: 'Multiplier', partie: exposant('Calcule.', `${g} = `, a + b, v => T().diagMul(v, a, b), calc(`${g} = 10<sup>${ex(a)} + ${par(b)}</sup>`, `${g} = ${fort(p10(a + b))}`) + '<p>On additionne les exposants.</p>') };
    },
    quotient(a, b) {
      const g = frac(p10(a), p10(b));
      return { theme: 'Diviser', partie: exposant('Calcule.', `${g} = `, a - b, v => T().diagDiv(v, a, b), calc(`${g} = 10<sup>${ex(a)} − ${par(b)}</sup>`, `${g} = ${fort(p10(a - b))}`) + '<p>On soustrait les exposants.</p>') };
    },
    inverse(a) {
      const g = frac('1', p10(a));
      return { theme: 'Inverse', partie: exposant('Calcule.', `${g} = `, -a, v => (v === a ? 'Tu as gardé l\'exposant : pour l\'inverse, on <b>change son signe</b>.' : `On change le signe de l'exposant : ${ex(a)} devient ${ex(-a)}.`), calc(`${g} = ${fort(p10(-a))}`) + '<p>L\'inverse change le signe de l\'exposant.</p>') };
    },
    puissance2(a, b) {
      const g = `(${p10(a)})<sup>${ex(b)}</sup>`;
      return { theme: 'Puissance d\'une puissance', partie: exposant('Calcule.', `${g} = `, a * b, v => T().diagPP(v, a, b), calc(`${g} = 10<sup>${ex(a)} × ${par(b)}</sup>`, `${g} = ${fort(p10(a * b))}`) + '<p>On multiplie les exposants.</p>') };
    },
    // quelle expression vaut 10ᵏ ? chaque mauvaise réponse vaut autre chose
    egale() {
      const k = hasard([-6, -5, -4, 4, 5, 6]);
      const faire = {
        produit: v => { const a = entre(-3, 7); return [`${p10(a)} × ${p10(v - a)}`, `10<sup>${ex(a)} + ${par(v - a)}</sup>`, 'On additionne les exposants']; },
        quotient: v => { const b = sauf(() => entre(-4, 4), x => !x); return [frac(p10(v + b), p10(b)), `10<sup>${ex(v + b)} − ${par(b)}</sup>`, 'On soustrait les exposants']; },
        inverse: v => [frac('1', p10(-v)), `10<sup>${ex(v)}</sup>`, 'On change le signe de l\'exposant'],
        puissance: v => { const d = [2, 3].filter(x => v % x === 0); const b = d.length ? hasard(d) : 1; return b === 1 ? null : [`(${p10(v / b)})<sup>${b}</sup>`, `10<sup>${ex(v / b)} × ${b}</sup>`, 'On multiplie les exposants']; },
      };
      const noms = melanger(Object.keys(faire)), bon = noms.find(n => faire[n](k)), B = faire[bon](k);
      const autres = noms.filter(n => n !== bon), vals = melanger([-k, k > 0 ? k + 2 : k - 2, k > 0 ? k - 2 : k + 2]);
      const faux = autres.map((n, i) => { let v = vals[i], r = faire[n](v); if (!r) { v = v % 2 ? v + 1 === k ? v - 1 : v + 1 : v; r = faire[n](v); } return [r[0], `${r[2]} : cette expression vaut ${p10(v)}.`]; });
      return { theme: 'Choisir la bonne règle', partie: choix(`Quelle expression est égale à ${p10(k)} ?`, B[0], faux, calc(`${B[0]} = ${B[1]}`, `${B[0]} = ${fort(p10(k))}`) + `<p>${B[2]}.</p>`) };
    },
    // expressions à calculer avant de les classer ; le classement donne les exposants
    ordreCalcul() {
      const r = melanger([-6, -4, -3, -1, 1, 2, 3, 5, 7]).slice(0, 3), a = sauf(() => entre(-2, 5), x => !x || x === r[0]), b = sauf(() => entre(-3, 4), x => !x);
      const g = hasard([[2, 2], [-2, 2], [2, 4], [-2, 4]].filter(([x, y]) => !r.includes(x * y)));
      const l = [[`${p10(a)} × ${p10(r[0] - a)}`, r[0]], [frac(p10(r[1] + b), p10(b)), r[1]], [frac('1', p10(-r[2])), r[2]], [`(${p10(g[0])})<sup>${g[1]}</sup>`, g[0] * g[1]]];
      return { theme: 'Classer', partie: classement('Calcule chaque expression, puis range-les dans l\'ordre croissant.', l.map(([label, n]) => ({ label, v: val(1, n), calc: `${label} = ${p10(n)}` }))) };
    },

    /* ---------- Module 4 ---------- */
    // plusieurs règles à la suite : haut et bas d'une fraction, chacun étant un produit
    composee(puis) {
      const a = entre(2, 4), b = entre(2, 3), c = -entre(1, 4), d = entre(1, 4), e = -entre(1, 2), x = puis ? a * b : entre(3, 8);
      const H1 = puis ? `(${p10(a)})<sup>${b}</sup>` : p10(x), H = `${H1} × ${p10(c)}`, B = `${p10(d)} × ${p10(e)}`, h = x + c, z = d + e, g = frac(H, B);
      return { theme: 'Plusieurs règles à la suite', partie: exposant('Calcule.', `${g} = `, h - z,
        v => v === h + z && z ? 'Tu as additionné l\'exposant du bas : pour une division, on le <b>soustrait</b>.'
          : v === z - h ? 'Tu as soustrait dans l\'ordre inverse : exposant du haut moins exposant du bas.'
          : puis && v === a + b + c - z ? `Puissance d'une puissance : on <b>multiplie</b> les exposants, ${H1} = ${p10(x)}.`
          : v === x - c - z || v === h - (d - e) ? 'Attention au signe d\'un exposant négatif quand tu additionnes.'
          : `Calcule d'abord le haut seul, puis le bas seul. En haut : ${ex(x)} + ${par(c)}.`,
        calc(...(puis ? [`${H1} = 10<sup>${a} × ${b}</sup> = ${p10(x)}`] : []), `En haut : 10<sup>${ex(x)} + ${par(c)}</sup> = ${p10(h)}`, `En bas : 10<sup>${ex(d)} + ${par(e)}</sup> = ${p10(z)}`, `${frac(p10(h), p10(z))} = 10<sup>${ex(h)} − ${par(z)}</sup>`, `${frac(p10(h), p10(z))} = ${fort(p10(h - z))}`)) };
    },
    suite() {
      const a = entre(2, 4), b = entre(2, 3), c = -entre(1, 4), g = `(${p10(a)})<sup>${b}</sup> × ${p10(c)}`;
      return { theme: 'Plusieurs règles à la suite', partie: exposant('Calcule.', `${g} = `, a * b + c,
        v => v === a + b + c ? `Puissance d'une puissance : on <b>multiplie</b> les exposants, ${a} × ${b}.` : v === a * b * c ? 'Tu as multiplié par le dernier exposant : pour un produit, on <b>additionne</b>.'
          : v === a * b - c ? `Attention au signe : ${a * b} + ${par(c)}.` : `Commence par (${p10(a)})<sup>${b}</sup>, puis multiplie par ${p10(c)}.`,
        calc(`(${p10(a)})<sup>${b}</sup> = 10<sup>${a} × ${b}</sup> = ${p10(a * b)}`, `${p10(a * b)} × ${p10(c)} = 10<sup>${a * b} + ${par(c)}</sup>`, `${p10(a * b)} × ${p10(c)} = ${fort(p10(a * b + c))}`)) };
    },
    // produit de deux écritures scientifiques ; retenue : le produit des deux nombres dépasse 10
    produitSci(retenue) {
      const [x, y] = hasard(retenue ? [[6, 5], [4, 2.5], [8, 3], [2.4, 5], [7, 4]] : [[3, 2], [2, 4], [1.5, 4], [3, 3], [2.5, 2]]), m = entre(3, 7), n = sauf(() => entre(-4, 4), v => !v || v + m === 0);
      const P = val(x * y, 0), a = retenue ? P / 10 : P, e = m + n + (retenue ? 1 : 0), g = `${sci(x, m)} × ${sci(y, n)}`;
      return { theme: 'Multiplier', partie: scientifique(`Calcule ${g} et donne le résultat en écriture scientifique.`, a, e, ([u, v]) => diagCalcul(u, v, a, e, P, m + n, m * n, m - n, `${nb(x)} × ${nb(y)} = ${nb(P)}`, 'additionne'),
        calc(`${nb(x)} × ${nb(y)} = ${nb(P)}`, `${p10(m)} × ${p10(n)} = ${p10(m + n)}`, ...(retenue ? [`${nb(P)} = ${nb(a)} × 10`] : []), `Résultat : ${fort(sci(a, e))}`)) };
    },
    quotientSci() {
      const [x, y] = hasard([[8, 4], [9, 3], [6, 2], [7.5, 2.5], [6, 4]]), m = sauf(() => entre(-3, 8), v => !v), n = sauf(() => entre(-4, 4), v => !v || v === m), a = x / y, e = m - n;
      return { theme: 'Diviser', partie: scientifique(`Calcule ${frac(sci(x, m), sci(y, n))} et donne le résultat en écriture scientifique.`, a, e, ([u, v]) => diagCalcul(u, v, a, e, a, e, null, m + n, `${nb(x)} ÷ ${nb(y)} = ${nb(a)}`, 'soustrait'),
        calc(`${nb(x)} ÷ ${nb(y)} = ${nb(a)}`, `${frac(p10(m), p10(n))} = 10<sup>${ex(m)} − ${par(n)}</sup> = ${p10(e)}`, `Résultat : ${fort(sci(a, e))}`)) };
    },
    // a et la puissance de 10 à part : 1,5 × 10³ × 10²
    simplifier() {
      const a = hasard([1.5, 3.6, 2.4, 7.2]), m = entre(2, 7), n = sauf(() => entre(-4, 4), v => !v || v + m === 0), g = `${sci(a, m)} × ${p10(n)}`;
      return { theme: 'Multiplier', partie: choix(`${g} est égal à :`, sci(a, m + n), [[sci(a, m * n), 'Tu as multiplié les exposants : pour un produit, on les <b>additionne</b>.'], [sci(a, m - n), `Attention au signe : ${ex(m)} + ${par(n)}.`],
        [sci(a * 10, m + n), 'Le nombre devant ne change pas : on multiplie seulement les puissances de 10.'], [sci(a, m + n + 1), `Recompte : ${ex(m)} + ${par(n)}.`]],
        calc(`${p10(m)} × ${p10(n)} = ${p10(m + n)}`, `${g} = ${fort(sci(a, m + n))}`)) };
    },
    grandeur() {
      const n = entre(3, 8), haut = hasard([true, false]), a = haut ? hasard([6.8, 7.4, 8.1]) : hasard([1.3, 2.2, 3.7]), b = entre(2, 9), s = val(a + b / 10, 0), k = haut ? n + 1 : n;
      return { theme: 'Ordre de grandeur', partie: choix(`Quel est l'ordre de grandeur de ${sci(a, n)} + ${sci(b, n - 1)} ?`, p10(k), [[p10(haut ? n : n + 1), `La somme vaut ${sci(s, n)}. ${nb(s)} est-il plus proche de 1 ou de 10 ?`], [p10(2 * n - 1), 'Tu as additionné les exposants : c\'est la règle du produit, pas celle de la somme.'], [p10(n - 1), 'C\'est l\'ordre de grandeur du terme le plus petit : c\'est le plus grand qui compte.']],
        calc(`${sci(b, n - 1)} = ${sci(b / 10, n)}`, `${nb(a)} + ${nb(b / 10)} = ${nb(s)}`, `La somme vaut ${sci(s, n)}.`) + `<p>${nb(s)} est plus ${haut ? 'grand' : 'petit'} que 5 : l'ordre de grandeur est ${fort(p10(k))}.</p>`) };
    },
    ordreMixte() {
      const e = melanger([-4, -3, -2, 2, 3, 4, 5]).slice(0, 2), [g, h] = hasard([[2, 3], [-1, 3], [4, 2], [-3, 2]].filter(([x, y]) => !e.includes(x * y))), x = entre(11, 49) / 10, y = entre(2, 9);
      const r = sauf(() => entre(-3, 6), v => !v || e.includes(v) || v === g * h), c = entre(1, 3);
      const l = [{ label: sci(x, e[0]), v: val(x, e[0]), calc: `${sci(x, e[0])} = ${nb(val(x, e[0]))}` }, { label: sci(y, e[1]), v: val(y, e[1]), calc: `${sci(y, e[1])} = ${nb(val(y, e[1]))}` },
        { label: `(${p10(g)})<sup>${h}</sup>`, v: val(1, g * h), calc: `(${p10(g)})<sup>${h}</sup> = ${p10(g * h)}` }, { label: frac(p10(r + c), p10(c)), v: val(1, r), calc: `${frac(p10(r + c), p10(c))} = ${p10(r)}` }];
      return { theme: 'Classer', partie: classement('Calcule chaque expression, puis range-les dans l\'ordre croissant.', l) };
    },
  };

  // erreurs d'un calcul en écriture scientifique : u × 10ᵛ répondu, a × 10ᵉ attendu
  function diagCalcul(u, v, a, e, brut, somme, produit, autre, calcul, verbe) {
    if (u >= 10 || u < 1) return egal(val(u, v), val(a, e)) ? `La valeur est juste, mais ${nb(u)} n'est pas entre 1 et 10 : ce n'est pas l'écriture scientifique.` : `En écriture scientifique, le nombre devant est entre 1 et 10. ${calcul}.`;
    if (!egal(u, a)) return `Recalcule le nombre devant : ${calcul}.`;
    if (a !== brut && v === somme) return `${nb(brut)} = ${nb(a)} × 10 : il faut ajouter 1 à l'exposant.`;
    if (produit != null && (v === produit || v === produit + (e - somme))) return 'Tu as multiplié les exposants : pour un produit, on les <b>additionne</b>.';
    if (v === autre || v === autre + (e - somme)) return `On ${verbe} les exposants : attention à l'opération et au signe.`;
    if (v === -e) return 'Le signe de l\'exposant est faux.';
    return `On ${verbe} les exposants.`;
  }

  /* ============================================================
     SÉRIES DE 10 QUESTIONS
     ============================================================ */
  const deux = (a, b) => { const x = entre(a, b); return [x, sauf(() => entre(a, b), y => y === x)]; };   // deux entiers différents
  const chiffres3 = () => sauf(() => entre(101, 999), x => x % 10 === 0) / 100;      // 1,01 à 9,99, sans zéro final
  const SERIES = {
    1() {
      const [n1, n2] = deux(2, 6), n3 = -entre(1, 5), [m1, m2] = [sauf(() => entre(2, 6), x => x === n1 || x === n2), sauf(() => -entre(2, 5), x => x === n3)];
      return [Q.puissance(n1), Q.puissance(n3), Q.versPuissance(m1), Q.zero(), Q.puissance(n2), Q.versPuissance(m2), Q.decale(entre(2, 9), entre(2, 5)), Q.extreme(), Q.decale(entre(2, 9), -entre(2, 4)), Q.ordre()];
    },
    2() {
      return [Q.reconnaitre(), Q.ecrire(chiffres3(), entre(3, 7)), Q.ecrire(chiffres3(), -entre(2, 5)), Q.corriger(true), Q.decale(chiffres3(), entre(3, 5)), Q.manque(chiffres3(), hasard([-4, -3, 4, 5])), Q.corriger(false),
        Q.decale(chiffres3(), -entre(2, 4)), Q.ecrire(sauf(() => entre(11, 99), x => x % 10 === 0) / 10, hasard([1, -1]) * entre(3, 5)), Q.ordreSci()];
    },
    3() {
      const b = entre(1, 4), n = entre(3, 7);
      return [Q.produit(entre(2, 6), entre(2, 6)), Q.quotient(entre(b + 1, b + 5), b), Q.produit(n, sauf(() => -entre(1, 6), x => x === -n)), Q.inverse(hasard([1, -1]) * entre(2, 8)), Q.puissance2(entre(2, 5), entre(2, 4)), Q.quotient(entre(-3, 5), -entre(1, 4)),
        Q.egale(), Q.puissance2(...hasard([[-entre(2, 4), entre(2, 3)], [entre(2, 4), -entre(2, 3)], [-entre(2, 3), -entre(2, 3)]])), Q.composee(false), Q.ordreCalcul()];
    },
    4() {
      return [Q.simplifier(), Q.suite(), Q.produitSci(false), Q.egale(), Q.composee(false), Q.quotientSci(), Q.grandeur(), Q.produitSci(true), Q.composee(true), Q.ordreMixte()];
    },
  };

  /* ============================================================
     UNE QUESTION : deux essais
     ============================================================ */
  function poser(zone, partie, fin) {
    const d = el('div', 'ph-partie', `<p class="crs-partie-q">${partie.q}</p><div data-a="zone"></div><div data-a="msg" aria-live="polite"></div><div class="ph-partie-aide"><button type="button" class="btn-small">Afficher la réponse</button></div>`);
    zone.appendChild(d);
    const msg = d.querySelector('[data-a="msg"]'), aide = d.querySelector('.ph-partie-aide');
    let erreurs = 0, finie = false;
    const terminer = (points, titre, indice) => {
      finie = true;
      aide.remove();
      msg.innerHTML = `<div class="${points ? 'callout-success' : indice ? 'callout-danger' : 'callout'} er-retour crs-solution"><p><b class="${points ? 'er-ok' : indice ? 'er-ko' : ''}">${titre}</b> +${points} pt${points > 1 ? 's' : ''}</p>${indice ? `<p>${indice}</p>` : ''}<div>${partie.solution || ''}</div></div>`;
      fin(points);
    };
    const api = {
      fini: () => finie,
      effacer() { if (!finie) msg.innerHTML = ''; },
      message(h) { if (!finie) msg.innerHTML = `<p class="crs-msg">${h}</p>`; },
      erreur(h) {
        if (++erreurs >= 2) { ctx.montrer(); terminer(0, 'Ce n\'est toujours pas ça. Voici la réponse.', h || ' '); return; }
        msg.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h || ''}</p><p class="er-petit">Il te reste un essai.</p></div>`;
        setTimeout(() => msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      },
      reussi() { terminer(erreurs ? 1 : 2, erreurs ? 'C\'est juste, au deuxième essai.' : 'Bravo, juste du premier coup !'); },
    };
    const ctx = COURS.PARTIES[partie.type](d.querySelector('[data-a="zone"]'), partie, api);
    aide.querySelector('button').onclick = () => { if (!finie) { ctx.montrer(); terminer(0, 'Voici la réponse.'); } };
  }

  /* ============================================================
     SÉRIE NOTÉE SUR 20
     ============================================================ */
  function serie(zone, num) {
    let qs, idx, score, recap;
    const badge = `MODULE ${num} · ENTRAÎNEMENT`, pts = v => `${v} pt${v > 1 ? 's' : ''}`;
    const app = el('div', 'er-page p10-cours p10-serie');
    zone.innerHTML = '';
    zone.appendChild(app);
    demarrer();

    function demarrer() { qs = SERIES[num](); idx = score = 0; recap = []; afficher(); }
    function afficher() {
      if (idx >= qs.length) { bilan(); return; }
      const q = window.P10.questionEnCours = qs[idx];       // (utile pour vérifier l'application)
      app.innerHTML = `<div class="er-card p10-tete"><div class="p10-tete-l"><span class="er-badge">${badge}</span><h2 class="er-titre">${TITRES[num]}</h2><p class="er-meta">Question ${idx + 1} / ${qs.length} · Score : <b data-a="score">${pts(score)}</b></p></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${idx * 100 / qs.length}%"></div></div>
          ${idx ? '' : '<p class="er-petit p10-bareme">2 points du premier coup, 1 point au deuxième essai. Note sur 20.</p>'}</div>
        <div class="er-card ph-question"><p class="er-q-nom">${q.theme}</p><div data-a="partie"></div><div class="er-actions" data-a="suite"></div></div>`;
      window.scrollTo(0, 0);
      // évite qu'un double appui sur « Question suivante » réponde à la nouvelle question
      app.style.pointerEvents = 'none';
      setTimeout(() => { app.style.pointerEvents = ''; }, 350);
      poser(app.querySelector('[data-a="partie"]'), q.partie, p => {
        score += p; recap.push(p);
        app.querySelector('[data-a="score"]').textContent = pts(score);
        const s = app.querySelector('[data-a="suite"]');
        s.innerHTML = `<button type="button" class="btn-primary" disabled>${idx === qs.length - 1 ? 'Voir mon score →' : 'Question suivante →'}</button>`;
        const b = s.querySelector('button');
        setTimeout(() => { b.disabled = false; if (matchMedia('(hover: hover)').matches) b.focus({ preventScroll: true }); }, 450);   // Entrée passe à la suite
        b.onclick = () => { idx++; afficher(); };
        setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      });
    }
    function bilan() {
      const note = score / (qs.length * 2) * 20, page = 'training-' + num;
      SOM.marquer({ note }, page);
      const msg = note === 20 ? 'Tout est juste : bravo !' : note >= 14 ? 'Très bien ! Encore un peu d\'entraînement pour le sans-faute.' : note >= 10 ? 'Pas mal ! Recommence pour progresser : les questions changent à chaque fois.' : 'Revois le cours, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin"><span class="er-badge">${badge}</span><h2 class="er-titre">Série terminée !</h2>${note === 20 ? '<p class="er-trophee">🏆 Sans-faute !</p>' : ''}
        <div class="er-score">${nb(note)} / 20</div><p class="er-contexte">${msg}</p>
        <div class="er-recap">${recap.map((p, i) => `<div class="${['ko', 'moyen', 'ok'][p]}">Q${i + 1}<b>${p}/2</b></div>`).join('')}</div>
        <div class="er-actions" style="justify-content:center"><button type="button" class="btn-primary" data-a="re">↺ Recommencer</button>
        ${num < 4 ? `<a class="btn-secondary" href="#course-${num}">Revoir le cours</a><a class="btn-secondary" href="#${num < 3 ? 'course-' + (num + 1) : 'training-4'}">Module ${num + 1} →</a>` : '<a class="btn-secondary" href="#">Accueil</a>'}</div></div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
  }

  window.P10 = { serie, SERIES, Q };
})();
