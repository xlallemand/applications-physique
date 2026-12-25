/* ============================================================
   Équations en physique : « Afficher la solution » des entraînements
   (modules 3, 5, 7 et 9). La résolution apparaît étape par étape, avec
   l'opération faite des deux côtés (schémas des fiches : ../fiches.js).

   Écriture d'une résolution : liste de lignes [gauche, droite, opération]
     opération : celle qui mène à la ligne suivante (« ÷ g », « × 2 »,
                 « + P_1 », « − v_0 × t », « √ », « ln »…) ; « ⇄ » : on échange
                 les deux membres ; absente pour la dernière ligne.
   Dans un membre : [a|b] fraction, r{…} racine carrée, c{…} racine cubique,
     p{…} exposant, _x ou _{abc} indice.

   API (objet EPS) :
     EPS.monome(question)        résolution calculée d'une équation sans + ni −
                                 (modules 3 et 5) : deux ou trois facteurs, une fraction
     EPS.m7, EPS.m9              résolutions écrites, dans l'ordre des questions
     EPS.montrer(lignes, suite)  affiche la résolution à la place de l'éditeur ;
                                 suite : HTML du bouton « Question suivante »
     EPS.html(membre)            écriture d'un membre
   ============================================================ */
(function () {
  'use strict';
  const NB = '\u00a0';

  // ── écriture d'un membre ──
  function html(t) {
    let i = 0;
    const groupe = fin => {                       // lit jusqu'au caractère de fin (non compris)
      let r = '';
      while (i < t.length && t[i] !== fin) {
        const c = t[i], deux = t.slice(i, i + 2);
        if (c === '[') { i++; const n = groupe('|'); i++; const d = groupe(']'); i++; r += '<span class="fi-fr"><span>' + n + '</span><span>' + d + '</span></span>'; }
        else if (deux === 'r{' || deux === 'c{' || deux === 'p{') {
          i += 2; const x = groupe('}'); i++;
          r += c === 'p' ? '<sup>' + x + '</sup>' : (c === 'c' ? '<sup class="eps-cub">3</sup>' : '') + '<span class="fi-rac">' + x + '</span>';
        } else if (c === '_') {
          i++;
          let x = '';
          if (t[i] === '{') { i++; while (t[i] !== '}') x += t[i++]; i++; } else x = t[i++];
          r += '<sub>' + x + '</sub>';
        } else { r += c === ' ' ? NB : c; i++; }
      }
      return r;
    };
    return groupe('\0');
  }

  // ── phrase qui dit l'opération faite ──
  function phrase(op) {
    const o = op.charAt(0), x = '<b>' + html(op.slice(2)) + '</b>';
    if (op === '⇄') return 'On échange les deux membres, pour avoir la grandeur cherchée à gauche.';
    if (op === '√') return 'On prend la racine carrée des deux membres (les grandeurs sont positives).';
    if (op === '∛') return 'On prend la racine cubique des deux membres.';
    if (op === 'ln') return 'On applique ln aux deux membres' + NB + ': ln annule l\'exponentielle.';
    if (op === 'Arcsin') return 'On applique Arcsin aux deux membres' + NB + ': Arcsin annule sin.';
    if (op === '10p{x}') return 'On prend 10 puissance chaque membre' + NB + ': cela annule log.';
    if (o === '×') return 'On multiplie les deux membres par ' + x + '.';
    if (o === '÷') return 'On divise les deux membres par ' + x + '.';
    if (o === '+') return 'On ajoute ' + x + ' aux deux membres.';
    return 'On soustrait ' + x + ' aux deux membres.';
  }

  // ── équations sans + ni − : y = produit / produit (modules 3 et 5) ──
  const compact = l => l.replace(/<sub>(.*?)<\/sub>/g, '_{$1}').replace(/<[^>]+>/g, '');
  const prod = l => l.join(' × ');
  const quotient = (n, d) => d.length ? '[' + prod(n) + '|' + prod(d) + ']' : prod(n);
  // lignes à partir de y (nom) = facteurs num / facteurs den ; depart : [gauche, droite] tels qu'ils sont dans l'énoncé
  function lignesMonome(y, num, den, cible, depart) {
    const l = [], ech = depart && depart[2];       // équation donnée avec y à droite
    const pousser = (yCote, autre, op) => l.push(ech ? [autre, yCote, op] : [yCote, autre, op]);
    const seulDans = num.length === 1 && num[0] === cible;
    if (cible === y) { l.push([depart[0], depart[1], '⇄'], [y, depart[0]]); return l; }
    let yF = [y];
    if (den.length) {
      l.push([depart[0], depart[1], '× ' + prod(den)]);
      yF = den.every(d => /^\d/.test(d)) ? den.concat(y) : [y].concat(den);
    } else l.push([depart[0], depart[1], null]);
    // y × den = num ; on garde la cible seule dans son membre
    const membreCible = num.includes(cible) ? num : yF, autre = membreCible === num ? yF : num;
    const reste = membreCible.filter(x => x !== cible);
    if (!den.length) l.pop();
    const op1 = reste.length ? '÷ ' + (reste.length > 1 ? '(' + prod(reste) + ')' : reste[0]) : null;
    const fin = quotient(autre, reste);
    const cibleDuCoteY = membreCible === yF;
    if (reste.length) {
      if (den.length) pousser(prod(yF), prod(num), op1); else l.push([depart[0], depart[1], op1]);
      if (cibleDuCoteY) pousser(cible, fin); else pousser(fin, cible);
    } else if (cibleDuCoteY) pousser(cible, prod(num)); else pousser(prod(yF), prod(num));
    const der = l[l.length - 1];
    if (der[0] !== cible) { der[2] = '⇄'; l.push([cible, der[0]]); }
    return l;
  }
  function monome(q) {
    const lab = {};
    q.tiles.forEach(t => { lab[t.id] = compact(t.label); });
    if (!q.initialLeft) {
      // module 3 : trois grandeurs ; celle qui vaut le produit des deux autres est repérée par les valeurs
      const v = q.sample(), ids = q.tiles.map(t => t.id);
      const P = ids.find(k => { const a = ids.filter(x => x !== k); return Math.abs(v[a[0]] * v[a[1]] / v[k] - 1) < 1e-9; });
      const [gauche, droite] = q.staticEqHtml.split('<span class="eq-sign">=</span>');
      const fracG = gauche.includes('frac-wrap'), fracD = droite.includes('frac-wrap');
      const labs = h => { const c = compact(h.replace(/<\/span>/g, ' ')); return ids.map(k => [c.indexOf(lab[k]), k]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
      const L = { g: labs(gauche), d: labs(droite) };
      const ecr = (l, fr) => fr ? '[' + lab[l[0]] + '|' + lab[l[1]] + ']' : prod(l.map(k => lab[k]));
      const dep = [ecr(L.g, fracG), ecr(L.d, fracD), fracG || L.g.length > 1];
      if (fracG || fracD) { const f = fracG ? L.g : L.d, y = fracG ? L.d[0] : L.g[0]; return lignesMonome(lab[y], [lab[f[0]]], [lab[f[1]]], lab[q.target], dep); }
      return lignesMonome(lab[P], ids.filter(k => k !== P).sort((a, b) => (L.g.length > 1 ? L.g : L.d).indexOf(a) - (L.g.length > 1 ? L.g : L.d).indexOf(b)).map(k => lab[k]), [], lab[q.target], dep);
    }
    // module 5 : une grandeur à gauche ; à droite, facteurs et une fraction
    const y = compact(q.initialLeft().slots[0].items[0].label), num = [], den = [];
    const dep = q.initialRight().slots.map(s => {
      const w = l => l.items.map(i => compact(i.label));
      if (s.kind === 'frac') { num.push(...w(s.num)); den.push(...w(s.den)); return '[' + prod(w(s.num)) + '|' + prod(w(s.den)) + ']'; }
      num.push(...w(s)); return prod(w(s));
    }).join(' × ');
    const sansUn = num.filter(x => x !== '1');
    const carre = q.hasSqrt ? compact(q.sqrtTargetLabel) : null, cible = carre || lab[q.target];
    const l = lignesMonome(y, sansUn, den, cible, [y, dep]);
    if (carre) { const d = l[l.length - 1]; d[2] = '√'; l.push([compact(q.sqrtPlainLabel).replace(/^\((.*)\)$/, '$1'), 'r{' + d[1] + '}']); }
    return l;
  }

  // ── module 7 (termes additifs) ──
  const PRES = 'ρ × g × (z_1 − z_2)', DP = '[P_2 − P_1|ρ × g]', QMC = '[Q|m × c]', EMG = '[E_p|m × g]', EC = '[1|2] × m × v²';
  const ecart = (y, prodt, q, plus, moins, cible) => {   // y = produit × (plus − moins)
    const l = [[y, prodt + ' × (' + plus + ' − ' + moins + ')', '÷ (' + prodt + ')'], [q, plus + ' − ' + moins, '+ ' + moins]];
    if (cible === plus) l.push([q + ' + ' + moins, plus, '⇄'], [plus, q + ' + ' + moins]);
    else l.push([q + ' + ' + moins, plus, '− ' + q], [moins, plus + ' − ' + q]);
    return l;
  };
  const CHUTE = 'y_0 + v_0 × t − [1|2] × g × t²', GT = '[1|2] × g × t²', EM = EC + ' + m × g × z';
  const m7 = [
    [['P_2 − P_1', PRES, '+ P_1'], ['P_2', PRES + ' + P_1']],
    [['P_2 − P_1', PRES, '+ P_1'], ['P_2', PRES + ' + P_1', '− ' + PRES], ['P_2 − ' + PRES, 'P_1', '⇄'], ['P_1', 'P_2 − ' + PRES]],
    ecart('Q', 'm × c', QMC, 'T_f', 'T_i', 'T_f'), ecart('Q', 'm × c', QMC, 'T_f', 'T_i', 'T_i'),
    ecart('E_p', 'm × g', EMG, 'z', 'z_0', 'z'), ecart('E_p', 'm × g', EMG, 'z', 'z_0', 'z_0'),
    ecart('P_2 − P_1', 'ρ × g', DP, 'z_1', 'z_2', 'z_1'), ecart('P_2 − P_1', 'ρ × g', DP, 'z_1', 'z_2', 'z_2'),
    [['E_m', EM, '− ' + EC], ['E_m − ' + EC, 'm × g × z', '÷ (m × g)'], ['[E_m − ' + EC + '|m × g]', 'z', '⇄'], ['z', '[E_m − ' + EC + '|m × g]']],
    [['E_m', EM, '− m × g × z'], ['E_m − m × g × z', EC, '× 2'], ['2 × (E_m − m × g × z)', 'm × v²', '÷ m'], ['[2 × (E_m − m × g × z)|m]', 'v²', '⇄'], ['v²', '[2 × (E_m − m × g × z)|m]']],
    [['E_m', EM, '− ' + EC], ['E_m − ' + EC, 'm × g × z', '÷ (m × z)'], ['[E_m − ' + EC + '|m × z]', 'g', '⇄'], ['g', '[E_m − ' + EC + '|m × z]']],
    [['y', CHUTE, '− v_0 × t'], ['y − v_0 × t', 'y_0 − ' + GT, '+ ' + GT], ['y − v_0 × t + ' + GT, 'y_0', '⇄'], ['y_0', 'y − v_0 × t + ' + GT]],
    [['y', CHUTE, '− y_0'], ['y − y_0', 'v_0 × t − ' + GT, '+ ' + GT], ['y − y_0 + ' + GT, 'v_0 × t', '÷ t'], ['[y − y_0 + ' + GT + '|t]', 'v_0', '⇄'], ['v_0', '[y − y_0 + ' + GT + '|t]']],
  ];

  // ── module 9 (fonctions réciproques) ──
  const expo = cible => { const a = cible === 't' ? 'λ' : 't'; return [['N', 'N_0 × ep{−λ × t}', '÷ N_0'], ['[N|N_0]', 'ep{−λ × t}', 'ln'], ['ln([N|N_0])', '−λ × t', '÷ (−' + a + ')'], ['−[ln([N|N_0])|' + a + ']', cible, '⇄'], [cible, '−[ln([N|N_0])|' + a + ']']]; };
  const SAT = '[G × M_T × M_S|F]';
  const m9 = [
    [['pH', '−log([C|C_0])', '× (−1)'], ['−pH', 'log([C|C_0])', '10p{x}'], ['10p{−pH}', '[C|C_0]', '× C_0'], ['C_0 × 10p{−pH}', 'C', '⇄'], ['C', 'C_0 × 10p{−pH}']],
    expo('t'), expo('λ'),
    [['u_C', 'E × ep{−t/τ}', '÷ E'], ['[u_C|E]', 'ep{−t/τ}', 'ln'], ['ln([u_C|E])', '−[t|τ]', '× (−τ)'], ['−τ × ln([u_C|E])', 't', '⇄'], ['t', '−τ × ln([u_C|E])']],
    [['n_1 × sin(i_1)', 'n_2 × sin(i_2)', '÷ n_1'], ['sin(i_1)', '[n_2 × sin(i_2)|n_1]', 'Arcsin'], ['i_1', 'Arcsin([n_2 × sin(i_2)|n_1])']],
    [['[T²|a³]', 'k', '× a³'], ['T²', 'k × a³', '√'], ['T', 'r{k × a³}']],
    [['[T²|a³]', 'k', '× a³'], ['T²', 'k × a³', '÷ k'], ['[T²|k]', 'a³', '∛'], ['c{[T²|k]}', 'a', '⇄'], ['a', 'c{[T²|k]}']],
    [['F', 'G × [M_T × M_S|(R_T + h)²]', '× (R_T + h)²'], ['F × (R_T + h)²', 'G × M_T × M_S', '÷ F'], ['(R_T + h)²', SAT, '√'], ['R_T + h', 'r{' + SAT + '}', '− R_T'], ['h', 'r{' + SAT + '} − R_T']],
  ];

  // ── affichage étape par étape, à la place de l'éditeur ──
  function montrer(lignes, suite) {
    const zone = document.getElementById('doneMsg'), n = lignes.length;
    document.getElementById('workZone').classList.add('hidden');
    document.getElementById('stepsHistory').innerHTML = '';
    document.getElementById('feedback').innerHTML = '';
    document.querySelectorAll('.ep-annuler').forEach(b => { b.parentElement.classList.add('hidden'); });
    zone.className = 'eps';
    let vues = 1;                                   // lignes affichées
    function dessiner() {
      const fini = vues >= n;
      // l'opération est écrite quand la ligne suivante est là ; ⇄ : phrase seulement
      const calc = lignes.slice(0, vues).map(([g, d, op], k) => EPF.ligne(html(g), html(d), op && op !== '⇄' && k < vues - 1 ? { op: html(op).replace(/"/g, '\'') } : null));
      zone.innerHTML = '<p class="eps-t">Solution, étape par étape (0 point pour cette question)</p>' +
        '<div class="fi-bloc">' + EPF.calc(...calc) + '</div>' +
        '<p class="eps-p" aria-live="polite">' + (vues === 1 ? 'Équation de départ.' : phrase(lignes[vues - 2][2])) + (fini ? ' <b>La grandeur est isolée.</b>' : '') + '</p>' +
        '<div class="eps-b">' + (fini ? suite : '<button type="button" class="btn-primary" data-eps="1">Étape suivante (' + (vues + 1) + '/' + n + ')</button>') + '</div>';
      EPF.monter(zone);
      ajuster(zone.querySelector('.fi-bloc'));
      const b = zone.querySelector('[data-eps]');
      if (b) b.onclick = () => { vues++; dessiner(); };
      const bas = zone.querySelector('.eps-b');
      setTimeout(() => { if (zone.offsetHeight > innerHeight - 90) bas.scrollIntoView({ behavior: 'smooth', block: 'end' }); else zone.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 40);
    }
    dessiner();
  }
  // calcul trop large pour l'écran : flèches rapprochées, puis taille réduite
  function ajuster(b) {
    const c = b.querySelector('.fi-calc');
    for (let z = 1; z > 0.5 && b.scrollWidth > b.clientWidth + 1; z -= 0.08) c.style.fontSize = (1.15 * z) + 'rem';
  }

  window.EPS = { monome, m7, m9, montrer, html };
})();
