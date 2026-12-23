/* ============================================================
   Exercices du module 7 (application « Rappels de chimie ») : les
   exercices 1 à 8 de la feuille, même ordre, même numérotation, puis
   l'exercice à questions complexes (lettre A, « Magnésium et montgolfière »).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] }, ou découpé en
   parties séparées (sous: [{ k, titre, desc, parties }]) : format de assets/exercices-feuille.js ;
   chaque partie suit le format de RC.PARTIES (modules/rc.js) avec p.q (question)
   et p.solution (correction détaillée, toujours disponible : « Voir la correction »).
   Outils repris : ER.partieEquilibrer (« Équilibrer une réaction »), AV.partieExercice,
   AV.partieRapports, AV.partieLimitant, AV.partieFinal (« Avancement d'une réaction »),
   DILUTION.schema (outil partagé).

   Valeurs vérifiées par un script. Écarts avec les corrections manuscrites :
     ex. 8 : la correction écrit « c = 0,27 / 17 = 1,6 × 10⁻² mol·L⁻¹ » : avec c_m = 0,27 g·mL⁻¹,
       on obtient 1,6 × 10⁻² mol·mL⁻¹, soit 15,6 mol·L⁻¹ (réponse de la feuille, p. 4) ;
     ex. 7 : quantités initiales arrondies comme dans la correction (n_Fe = 9,0 × 10⁻² mol,
       n_O₂ = 0,16 mol) ; avec n_O₂ = 0,156 mol, n_O₂ final = 9,6 × 10⁻² mol ≈ 0,10 mol.
   ============================================================ */
(function () {
  'use strict';
  const RC = window.RC;
  const { f, fr, demo, CALC, NB, fmt, cs, sci } = RC;
  const o = (id, label) => ({ id, label });
  const i = (g, x) => `${g}<sub>${x}</sub>`;
  const choix = (q, options, bonne, solution, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, solution, colonne: true }, opts);
  const nombre = (q, label, valeur, unite, solution, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, solution, signe: false, rel: .02 }, opts);
  const scient = (q, label, valeur, unite, solution, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, solution, cs: 2, rel: .03 }, opts);
  const pres = (a, b, t) => Math.abs(a - b) <= (t || .02) * Math.abs(b);
  const AVT = (q, etapes, question) => window.AV.partieExercice(Object.assign({ unite: 'mol', mode: 'decimal', etapes }, q), question);

  /* ---------- question complexe ----------
     p = { q, label, valeur, unite, juste(v) (facultatif), affiche, diag, reflexe, etapes: [parties] } :
     la question telle quelle, puis, sur demande, les étapes ; demander les étapes compte comme une erreur,
     et afficher la correction d'une étape comme la correction de la question (0 point). */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = RC.el('div', 'rc-complexe');
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="rc-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = RC.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.rc-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = RC.lire(ch.input.value);
        if (isNaN(v)) { api.message('Écris un nombre (avec une virgule si besoin).'); return; }
        if (p.juste ? p.juste(v) : pres(v, p.valeur, p.rel || .03)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bV.onclick = valider;
      ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg">${p.reflexe}</p><div></div>`;
        RC.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin(_, etat) { finir(); if (etat.vue) { ch.input.value = p.affiche || fmt(p.valeur); api.corrige(); } else api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  /* ---------- schéma de dilution à compléter (DILUTION.schema), partie « perso » ---------- */
  function schemaDil(q, cfg, solution) {
    return { type: 'perso', q, solution, monter(zone, api) {
      const s = window.DILUTION.schema(zone, Object.assign({ aPlacer: true, onRefus: m => api.erreur(m), onPlace: () => api.effacer(), onFini: () => api.reussi() }, cfg));
      return { montrer: () => s.montrer() };
    } };
  }

  /* ============================================================
     EXERCICE 1 : cinq tableaux d'avancement (réponses vérifiées : la dernière ligne
     de la feuille, p. 4, correspond aux tableaux dans l'ordre)
     ============================================================ */
  const TABLEAUX = [
    { r: ['C', 'O2'], p: ['CO'], c: [2, 1, 2], n0: [1.5, 1.0, 0] },
    { r: ['C', 'O2'], p: ['CO2'], c: [1, 1, 1], n0: [1.5, 1.0, 0] },
    { r: ['H2', 'O2'], p: ['H2O'], c: [2, 1, 2], n0: [1.0, 1.0, 1.0] },
    { r: ['CO', 'O2'], p: ['CO2'], c: [2, 1, 2], n0: [2.0, 1.0, 1.0] },
    { r: ['C', 'CO2'], p: ['CO'], c: [1, 1, 2], n0: [2.0, 1.0, 1.0] },
  ];
  // une partie de l'exercice par réaction : chacune a son score et se reprend où l'on s'est arrêté
  const sousEx1 = [];
  TABLEAUX.forEach((t, k) => {
    const K = window.AV.calculer(t);
    const equilibrer = Object.assign(window.ER.partieEquilibrer({ r: t.r, p: t.p, solution: t.c, direct: false, comptes: true, dessins: false }),
      { q: `Tableau ${k + 1} : équilibre la réaction.` });
    const p = AVT(t, ['cours', 'hyp', 'concl', 'final'], `Tableau ${k + 1} : complète la ligne intermédiaire, trouve le réactif limitant, puis la ligne finale.`);
    p.solution = window.AV.calculsRapports(t, 'decimal') + `<p>x<sub>max</sub> = ${fmt(K.xmax)} mol${k === 3 ? ' (les deux hypothèses donnent la même valeur : CO et O<sub>2</sub> sont tous les deux limitants, le mélange est dans les proportions stœchiométriques)' : ` ; réactif limitant : ${f(t.r[K.L])}`}.</p>` + window.AV.calculsFinal(t, 'decimal');
    sousEx1.push({ k: String(k + 1), titre: `${t.r.map(f).join(' + ')} → ${t.p.map(f).join(' + ')}`, desc: 'Équation, réactif limitant, état final', parties: [equilibrer, p] });
  });

  /* ============================================================
     LES EXERCICES
     ============================================================ */
  const M_SAC = RC.M('C12H22O11');       // 342 g/mol
  const EX4 = { r: ['Fe', 'H+'], p: ['H2', 'Fe2+'], c: [1, 2, 1, 1], n0: [0.179, 0.500, 0, 0] };
  const EX5 = { r: ['CuO', 'C'], p: ['Cu', 'CO2'], c: [2, 1, 2, 1], n0: [12.4, 1.40, 0, 0] };
  const EX7 = { r: ['Fe', 'O2'], p: ['Fe3O4'], c: [3, 2, 1], n0: [0.090, 0.16, 0] };
  const tableauDonne = t => `<p class="av-equation">${window.AV.equationHTML(t)}</p>`;

  const EXERCICES = [
    { id: '1', groupe: 'avancement', titre: 'Cinq tableaux d\'avancement', desc: 'Équilibrer, compléter le tableau, réactif limitant, état final',
      contexte: `<p>Pour chaque réaction :</p><ul class="er-liste"><li>équilibrer la réaction ;</li><li>compléter la deuxième ligne du tableau d'avancement ;</li><li>trouver le réactif limitant ;</li><li>compléter la troisième ligne du tableau d'avancement avec les quantités de matière de chaque espèce.</li></ul>
        <p>Les cinq réactions (quantités initiales en mol) :</p>
        <div class="ph-defile"><table class="ph-tableau"><thead><tr><th>Réaction</th><th>Quantités initiales (mol)</th></tr></thead><tbody>
        <tr><td>C(s) + O<sub>2</sub>(g) → CO(g)</td><td>1,5 ; 1,0 ; 0</td></tr><tr><td>C(s) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)</td><td>1,5 ; 1,0 ; 0</td></tr>
        <tr><td>H<sub>2</sub>(g) + O<sub>2</sub>(g) → H<sub>2</sub>O(g)</td><td>1,0 ; 1,0 ; 1,0</td></tr><tr><td>CO(g) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)</td><td>2,0 ; 1,0 ; 1,0</td></tr>
        <tr><td>C(s) + CO<sub>2</sub>(g) → CO(g)</td><td>2,0 ; 1,0 ; 1,0</td></tr></tbody></table></div>`,
      sous: sousEx1 },

    { id: '2', groupe: 'dilution', titre: 'Choisir le matériel', desc: 'Solution dix fois moins concentrée, 50 mL',
      contexte: `<p>On dispose d'une solution de concentration c = 1,0 × 10<sup>−2</sup> mol/L. On veut obtenir 50 mL d'une solution dix fois moins concentrée. Quel matériel doit-on utiliser, à choisir dans la liste de matériel suivante :</p>
        <p>éprouvette graduée de 50 mL ; éprouvette graduée de 10 mL ; pipette jaugée de 5 mL ; pipette jaugée de 10 mL ; pipette jaugée de 20 mL ; erlenmeyer de 50 mL ; erlenmeyer de 100 mL ; fiole jaugée de 50 mL ; fiole jaugée de 100 mL.</p>`,
      parties: [
        schemaDil('Schéma d\'abord : place les données sur le schéma (on note c′ la concentration de la solution fille et V′ son volume).',
          { unite: 'mol/L', mere: { c: 1.0e-2, V: null, noms: { c: 'c', V: 'V' } }, fille: { c: 1.0e-3, V: 50, noms: { c: 'c′', V: 'V′' } } },
          '<p>La solution fille est dix fois moins concentrée : c′ = c / 10 = 1,0 × 10<sup>−3</sup> mol/L ; V′ = 50 mL ; V (volume à prélever) est inconnu.</p>'),
        nombre('Facteur de dilution :', 'f =', 10, '', demo(['f = ' + fr('c', 'c′') + ' = 10', '> c\'est aussi f = V′ / V']), { rel: .001, diag: v => (pres(v, .1) ? 'f = c / c′ (grande c / petite c) : f est plus grand que 1.' : null) }),
        choix('Quel matériel faut-il ?', [['ok', 'pipette jaugée de 5 mL et fiole jaugée de 50 mL'], ['v', 'pipette jaugée de 10 mL et fiole jaugée de 100 mL'], ['ep', 'éprouvette graduée de 10 mL et fiole jaugée de 50 mL'], ['er', 'pipette jaugée de 5 mL et erlenmeyer de 50 mL']], 'ok',
          '<p>Il faut un facteur 10 entre les volumes de la pipette jaugée et de la fiole jaugée, et 50 mL de solution : <b>fiole jaugée de 50 mL</b> et <b>pipette jaugée de 5 mL</b>.</p>',
          { indices: { v: 'f = 100 / 10 = 10, mais on veut 50 mL de solution : fiole jaugée de 50 mL.', ep: 'Une éprouvette graduée n\'est pas assez précise : pour prélever un volume précis, on utilise une pipette jaugée.', er: 'Un erlenmeyer n\'est pas précis : pour un volume précis de solution, on utilise une fiole jaugée.' } }),
      ] },

    { id: '3', groupe: 'dilution', titre: 'Dilution d\'une solution de saccharose', desc: 'Concentration après dilution, mode opératoire, concentration massique',
      contexte: `<p>On prélève à la pipette jaugée un volume V = 10,0 mL d'une solution de saccharose C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> de concentration c = 1,0 × 10<sup>−2</sup> mol/L. On verse le contenu de cette pipette dans une fiole jaugée de volume V<sub>fiole</sub> = 250 mL et on complète avec de l'eau.</p>
        <ol class="er-liste"><li>Quelle est la concentration c′ de la solution obtenue ?</li><li>Indiquer le mode opératoire pour obtenir une solution de concentration molaire c<sub>2</sub> = 5,0 × 10<sup>−4</sup> mol·L<sup>−1</sup> à partir de la solution de concentration c.</li><li>Quelle est la concentration massique c<sub>m2</sub> de la solution du 2. ?</li></ol>`,
      parties: [
        schemaDil('1. Schéma d\'abord : place les données sur le schéma.', { unite: 'mol/L', mere: { c: 1.0e-2, V: 10, noms: { c: 'c', V: 'V' } }, fille: { c: null, V: 250, noms: { c: 'c′', V: 'V<sub>fiole</sub>' } } },
          '<p>c × V = c′ × V<sub>fiole</sub>, et f = V<sub>fiole</sub> / V = c / c′.</p>'),
        scient('1. Concentration c′ de la solution obtenue :', 'c′ =', 4.0e-4, 'mol/L', demo(['f = ' + fr('V<sub>fiole</sub>', 'V<sub>pipette</sub>') + ' = ' + fr('250', '10') + ' = 25', 'donc c′ = ' + fr('c', '25') + ' = ' + fr('1,0 × 10<sup>−2</sup>', '25'), '= <span class="c">4,0 × 10<sup>−4</sup> mol/L</span>']),
          { diag: v => (pres(v, 2.5e-1) ? 'Diluer, c\'est diminuer la concentration : c′ = c / f.' : null) }),
        nombre('2. Facteur de dilution pour obtenir c<sub>2</sub> :', 'f =', 20, CALC, demo(['f = ' + fr('c', 'c<sub>2</sub>') + ' = ' + fr('1,0 × 10<sup>−2</sup>', '5,0 × 10<sup>−4</sup>') + ' = <span class="c">20</span>']),
          { rel: .001, diag: v => (pres(v, .05) ? 'f = c / c<sub>2</sub> : f est plus grand que 1.' : null) }),
        choix('2. Mode opératoire :', [
          ['a', 'Prélever 10,0 mL de la solution de concentration c à l\'aide d\'une pipette jaugée, les introduire dans une fiole jaugée de 200 mL et compléter jusqu\'au trait de jauge avec de l\'eau distillée.'],
          ['b', 'Prélever 5,0 mL de la solution de concentration c à l\'aide d\'une pipette jaugée, les introduire dans une fiole jaugée de 100 mL et compléter jusqu\'au trait de jauge avec de l\'eau distillée.'],
          ['c', 'Prélever 20,0 mL de la solution à l\'aide d\'une pipette jaugée, les introduire dans une fiole jaugée de 200 mL et compléter avec de l\'eau distillée.'],
          ['d', 'Prélever 10 mL de la solution à l\'aide d\'une éprouvette graduée, les verser dans un bécher et ajouter 200 mL d\'eau.']], ['a', 'b'],
          '<p>Il faut une pipette et une fiole dont les volumes ont un facteur 20 (10 et 200 mL par exemple ; 5,0 et 100 mL convient aussi).</p><p>Prélever 10,0 mL de la solution de concentration c à l\'aide d\'une pipette jaugée. Les introduire dans une fiole jaugée de 200 mL et compléter jusqu\'au trait de jauge avec de l\'eau distillée.</p>',
          { indices: { c: 'f = 200 / 20 = 10 : il faut un facteur 20.', d: 'Pipette jaugée pour prélever, fiole jaugée pour la solution fille ; on complète jusqu\'au trait de jauge.' } }),
        nombre('3. Concentration massique c<sub>m2</sub> (M<sub>C</sub> = 12 g/mol, M<sub>H</sub> = 1 g/mol, M<sub>O</sub> = 16 g/mol) :', 'c<sub>m2</sub> =', 5.0e-4 * M_SAC, `g/L ${CALC}`,
          demo(['c<sub>m2</sub> = c<sub>2</sub> × M<sub>C₁₂H₂₂O₁₁</sub>', '> unités : mol/L × g/mol = g/L', '> masse molaire :', 'M<sub>C₁₂H₂₂O₁₁</sub>', '= 12 × 12 + 22 × 1 + 11 × 16', '= 342 g/mol', '> application numérique :', 'c<sub>m2</sub> = 5,0 × 10<sup>−4</sup> × 342', '≈ <span class="c">0,17 g/L</span>']),
          { cs: 2, rel: .03, diag: v => (pres(v, 5e-4 / M_SAC) ? 'c<sub>m</sub> = c × M : on multiplie.' : pres(v, 5e-4 * (12 + 1 + 16), .1) ? 'Masse molaire : chaque atome compte autant de fois que son indice (12 × 12 + 22 × 1 + 11 × 16).' : null) }),
      ] },

    { id: '4', groupe: 'reactions', titre: 'Fer et acide chlorhydrique', desc: 'Équation, quantités initiales, réactif limitant, état final',
      contexte: `<p>Sur une masse m = 10,0 g de fer en poudre (de masse molaire M<sub>Fe</sub> = 55,8 g·mol<sup>−1</sup>) on verse un volume V = 250 mL d'une solution aqueuse d'acide chlorhydrique, contenant des ions H<sup>+</sup> à la concentration c = 2,00 mol·L<sup>−1</sup>. Il se forme du dihydrogène (gazeux) et des ions Fe<sup>2+</sup> en solution.</p>
        <ol class="er-liste"><li>Écrire l'équation de la réaction.</li><li>Déterminer les quantités de matière initiales des réactifs.</li><li>Déterminer le réactif limitant.</li><li>En déduire les quantités de matière de chaque espèce dans l'état final.</li></ol>`,
      parties: [
        choix('1. Équation de la réaction :', [['ok', 'Fe(s) + 2 H<sup>+</sup>(aq) → H<sub>2</sub>(g) + Fe<sup>2+</sup>(aq)'], ['a', 'Fe(s) + H<sup>+</sup>(aq) → H<sub>2</sub>(g) + Fe<sup>2+</sup>(aq)'], ['b', 'Fe(s) + 2 H<sup>+</sup>(aq) → H<sub>2</sub>(g) + Fe<sup>3+</sup>(aq)'], ['c', 'Fe(s) + 2 HCl → FeCl<sub>2</sub> + H<sub>2</sub>(g)']], 'ok',
          '<p class="av-equation">Fe(s) + 2 H<sup>+</sup>(aq) → H<sub>2</sub>(g) + Fe<sup>2+</sup>(aq)</p><p>Atomes : 1 Fe et 2 H de chaque côté ; charges : +2 de chaque côté.</p>',
          { indices: { a: 'Compte les atomes H : 2 dans H<sub>2</sub>, il faut 2 H<sup>+</sup> (et les charges : +2 de chaque côté).', b: 'L\'énoncé dit qu\'il se forme des ions Fe<sup>2+</sup> (et les charges ne seraient pas conservées).', c: 'L\'énoncé parle des ions H<sup>+</sup> et Fe<sup>2+</sup> : on écrit les espèces qui réagissent.' } }),
        { type: 'champs', q: '2. Quantités de matière initiales :', champs: [{ label: `${i('n', 'Fe')} =`, valeur: 10 / 55.8, cs: 3, unite: `mol ${CALC}`, rel: .01 }, { label: `${i('n', 'H⁺')} =`, valeur: 0.500, cs: 3, unite: 'mol', rel: .01 }],
          diag: vs => (pres(vs[1], 500) ? 'V doit être en L : 250 mL = 250 × 10<sup>−3</sup> L.' : pres(vs[0], 558) ? 'n = m / M : on divise.' : null),
          solution: demo([`${i('n', 'Fe')} = ${fr('m', i('M', 'Fe'))} = ${fr('10,0', '55,8')} ≈ <span class="c">0,179 mol</span>`, `${i('n', 'H⁺')} = c × V = 2,00 × 250 × 10<sup>−3</sup> = <span class="c">0,500 mol</span>`]) },
        window.AV.partieRapports(EX4, 'decimal', s => `Si ${s === 'Fe' ? 'Fe' : 'H<sup>+</sup>'} est limitant, x<sub>max</sub> =`, '3. Pour chaque réactif, calcule x<sub>max</sub> dans l\'hypothèse où il est le réactif limitant.'),
        window.AV.partieLimitant(EX4, 'decimal'),
        window.AV.partieFinal(EX4, 'decimal', '4. Quantités de matière à l\'état final :'),
      ] },

    { id: '5', groupe: 'reactions', titre: 'Préparation du cuivre', desc: 'Oxyde de cuivre et carbone : avancement maximal, bilan de matière, masse de cuivre',
      contexte: `<p>Le cuivre peut être préparé à partir du minerai constitué d'oxyde de cuivre (II) de formule CuO(s). On fait réagir ce minerai avec du carbone C(s) (historiquement on utilisait du charbon de bois). Cette réaction produit du cuivre métallique Cu(s) et du dioxyde de carbone CO<sub>2</sub>(g).</p>
        <p>Les conditions initiales sont : m(CuO) = 9,85 × 10<sup>2</sup> g et m(C) = 16,8 g. On donne : M(Cu) = 63,5 g·mol<sup>−1</sup> ; M(O) = 16,0 g·mol<sup>−1</sup> ; M(C) = 12,0 g·mol<sup>−1</sup>.</p>
        <ol class="er-liste"><li>Écrire l'équation de la réaction.</li><li>Déterminer les quantités de matière initiales des réactifs.</li><li>Déterminer le réactif limitant et la valeur de l'avancement maximal.</li><li>Réaliser un bilan de matière dans l'état final.</li><li>Déterminer la masse de cuivre préparé.</li></ol>`,
      parties: [
        Object.assign(window.ER.partieEquilibrer({ r: ['CuO', 'C'], p: ['Cu', 'CO2'], solution: [2, 1, 2, 1], direct: false, comptes: true, dessins: false }), { q: '1. Équilibre l\'équation de la réaction.' }),
        { type: 'champs', q: '2. Quantités de matière initiales :', champs: [{ label: `${i('n', 'CuO')} =`, valeur: 985 / 79.5, cs: 3, unite: `mol ${CALC}`, rel: .01 }, { label: `${i('n', 'C')} =`, valeur: 1.40, cs: 3, unite: `mol ${CALC}`, rel: .01 }],
          diag: vs => (pres(vs[0], 985 / 63.5) ? 'M<sub>CuO</sub> = M<sub>Cu</sub> + M<sub>O</sub> = 63,5 + 16,0 = 79,5 g/mol.' : null),
          solution: demo([`${i('n', 'CuO')} = ${fr(i('m', 'CuO'), i('M', 'CuO'))} = ${fr('9,85 × 10<sup>2</sup>', '63,5 + 16,0')} ≈ <span class="c">12,4 mol</span>`, `${i('n', 'C')} = ${fr(i('m', 'C'), i('M', 'C'))} = ${fr('16,8', '12,0')} = <span class="c">1,40 mol</span>`]) },
        window.AV.partieRapports(EX5, 'decimal', s => `Si ${f(s)} est limitant, x<sub>max</sub> =`, '3. Pour chaque réactif, calcule x<sub>max</sub> dans l\'hypothèse où il est limitant.'),
        window.AV.partieLimitant(EX5, 'decimal'),
        window.AV.partieFinal(EX5, 'decimal', '4. Bilan de matière dans l\'état final :'),
        nombre('5. Masse de cuivre préparé :', `${i('m', 'Cu')} =`, 2.80 * 63.5, `g ${CALC}`, demo([`${i('m', 'Cu')} = ${i('n', 'Cu')} × ${i('M', 'Cu')} = 2,80 × 63,5 ≈ <span class="c">178 g</span>`]),
          { cs: 3, diag: v => (pres(v, 1.40 * 63.5) ? 'n<sub>Cu</sub> = 2 x<sub>max</sub> = 2,80 mol (nombre stœchiométrique 2).' : null) }),
      ] },

    { id: '6', groupe: 'reactions', titre: 'Décomposition de l\'eau oxygénée', desc: 'Quantité et volume de dioxygène formé',
      contexte: `<p>L'eau oxygénée, de formule H<sub>2</sub>O<sub>2</sub>, se décompose spontanément et lentement en donnant du dioxygène et de l'eau.</p>
        <ol class="er-liste"><li>Écrire l'équation de la réaction de décomposition de l'eau oxygénée.</li><li>Un flacon contient un volume V = 100 mL d'une solution d'eau oxygénée de concentration molaire c = 1,0 mol·L<sup>−1</sup>. Déterminer la quantité de matière de dioxygène formé lorsque la décomposition de l'eau oxygénée est terminée.</li><li>Déterminer le volume de dioxygène formé, en L et en m<sup>3</sup>.</li></ol>
        <p class="ph-donnees">Données : volume molaire des gaz dans les conditions usuelles de température et de pression : V<sub>m</sub> = 24 L·mol<sup>−1</sup>.</p>`,
      parties: [
        Object.assign(window.ER.partieEquilibrer({ r: ['H2O2'], p: ['O2', 'H2O'], solution: [2, 1, 2], direct: false, comptes: true, dessins: false }), { q: '1. Équilibre l\'équation de la décomposition.' }),
        nombre('2. Quantité de matière initiale d\'eau oxygénée :', `${i('n', 'H₂O₂')} =`, 0.10, 'mol', demo([`${i('n', 'H₂O₂')} = c × V = 1,0 × 100 × 10<sup>−3</sup> = <span class="c">0,10 mol</span>`]),
          { cs: 2, diag: v => (pres(v, 100) ? 'V en L : 100 mL = 0,100 L.' : null) }),
        nombre('2. Quantité de matière de dioxygène formé :', `${i('n', 'O₂')} =`, 0.050, 'mol',
          demo(['> H₂O₂ est le seul réactif : il est limitant.', '0,10 − 2x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 0,050 mol', `${i('n', 'O₂')} = x<sub>max</sub> = <span class="c">0,050 mol</span>`, '> sans tableau : on forme deux fois moins de O₂ qu\'il n\'y a de H₂O₂, n<sub>O₂</sub> = n<sub>H₂O₂</sub> / 2']),
          { cs: 2, diag: v => (pres(v, .1) ? '2 H<sub>2</sub>O<sub>2</sub> donnent 1 O<sub>2</sub> : n<sub>O₂</sub> = n<sub>H₂O₂</sub> / 2.' : pres(v, .2) ? 'On forme moins de O<sub>2</sub> que de H<sub>2</sub>O<sub>2</sub> : divise par 2.' : null) }),
        nombre('3. Volume de dioxygène formé, en L :', `${i('V', 'O₂')} =`, 1.2, 'L', demo([`${i('V', 'O₂')} = ${i('n', 'O₂')} × V<sub>m</sub> = 0,050 × 24 = <span class="c">1,2 L</span>`]),
          { diag: v => (pres(v, .05 / 24) ? 'V = n × V<sub>m</sub> : on multiplie.' : null) }),
        scient('3. Le même volume en m<sup>3</sup> (1 m<sup>3</sup> = 1 000 L) :', `${i('V', 'O₂')} =`, 1.2e-3, 'm<sup>3</sup>', '<p>1,2 L = 1,2 × 10<sup>−3</sup> m<sup>3</sup>.</p>',
          { sansCalculatrice: true, diag: v => (pres(v, 1.2e3) ? '1 m<sup>3</sup> = 1 000 L : 1 L = 10<sup>−3</sup> m<sup>3</sup>, on divise par 1 000.' : null) }),
      ] },

    { id: '7', groupe: 'reactions', titre: 'Combustion du fer', desc: 'État final, mélange stœchiométrique',
      contexte: `<p>On considère la combustion du fer (Fe) dans le dioxygène. Cette réaction produit uniquement de l'oxyde de fer Fe<sub>3</sub>O<sub>4</sub>.</p>
        <ol class="er-liste"><li>Écrire l'équation chimique de la réaction.</li><li>On fait réagir 5,0 g de fer avec 5,0 g de dioxygène. Calculer les quantités de matière présentes lorsque la réaction est terminée.</li><li>Toujours à partir de 5 g de fer, quelle masse de dioxygène permet d'obtenir un mélange stœchiométrique ?</li></ol>
        <p class="ph-donnees">Données : M<sub>Fe</sub> = 55,8 g·mol<sup>−1</sup> ; M<sub>O</sub> = 16,0 g·mol<sup>−1</sup>.</p>`,
      parties: [
        Object.assign(window.ER.partieEquilibrer({ r: ['Fe', 'O2'], p: ['Fe3O4'], solution: [3, 2, 1], direct: false, comptes: true, dessins: false }), { q: '1. Équilibre l\'équation de la réaction.' }),
        { type: 'champs', q: '2. Quantités de matière initiales :', champs: [{ label: `${i('n', 'Fe')} =`, valeur: 5 / 55.8, cs: 2, unite: `mol ${CALC}`, rel: .02 }, { label: `${i('n', 'O₂')} =`, valeur: 5 / 32, cs: 2, unite: `mol ${CALC}`, rel: .03 }],
          diag: vs => (pres(vs[1], 5 / 16) ? 'Le dioxygène est O<sub>2</sub> : M<sub>O₂</sub> = 2 × 16,0 = 32,0 g/mol.' : null),
          solution: demo([`${i('n', 'Fe')} = ${fr('5,0', '55,8')} ≈ <span class="c">9,0 × 10<sup>−2</sup> mol</span>`, `${i('n', 'O₂')} = ${fr('5,0', '2 × 16,0')} ≈ <span class="c">0,16 mol</span>`]) },
        AVT(EX7, ['cours', 'hyp', 'concl', 'final'], '2. Tableau d\'avancement (quantités initiales arrondies : 0,090 mol et 0,16 mol) : complète-le jusqu\'à l\'état final.'),
        nombre('3. Masse de dioxygène pour un mélange stœchiométrique avec 5,0 g de fer :', `${i('m', 'O₂')} =`, 2 * (5 / 55.8) * 32 / 3, `g ${CALC}`,
          demo([`> mélange stœchiométrique : ${fr(i('n', 'O₂'), '2')} = ${fr(i('n', 'Fe'), '3')}`, `⟺ ${i('n', 'O₂')} = ${fr(`2 × ${i('n', 'Fe')}`, '3')}`, `${i('m', 'O₂')} = ${i('n', 'O₂')} × ${i('M', 'O₂')} = ${fr('2 × 9,0 × 10<sup>−2</sup> × 2 × 16', '3')}`, '≈ <span class="c">1,9 g</span>']),
          { cs: 2, rel: .03, diag: v => (pres(v, 1.5 * (5 / 55.8) * 32) ? `Rapport inversé : ${fr(i('n', 'O₂'), '2')} = ${fr(i('n', 'Fe'), '3')}, donc n<sub>O₂</sub> = 2 n<sub>Fe</sub> / 3.` : pres(v, 2 * (5 / 55.8) * 16 / 3) ? 'M<sub>O₂</sub> = 32,0 g/mol (deux atomes O).' : null) }),
      ] },

    { id: '8', groupe: 'pourcentage', titre: 'Solution commerciale d\'ammoniac', desc: 'Pourcentage massique et densité : fondamental',
      contexte: `<p>L'étiquette d'un flacon contenant une solution commerciale d'ammoniac NH<sub>3</sub> porte les indications suivantes : densité d = 0,95 ; pourcentage massique en ammoniac : 28 %.</p><p>Déterminer la concentration massique et la concentration molaire de cette solution.</p>
        <p class="ph-donnees">Données : M(H) = 1 g·mol<sup>−1</sup> ; M(N) = 14 g·mol<sup>−1</sup>.</p>`,
      parties: [
        nombre('Masse volumique de la solution, en g/L :', `${i('ρ', 'solution')} =`, 950, 'g/L', '<p>d = 0,95, donc ρ<sub>solution</sub> = 0,95 g/mL = 950 g/L.</p>',
          { rel: .005, diag: v => (pres(v, .95) ? '0,95 g/mL ; en g/L : × 1 000 (1 L = 1 000 mL).' : null) }),
        choix('La bonne méthode, avec un volume V quelconque : t = m<sub>NH₃</sub> / m<sub>solution</sub> devient…', [['ok', `t = ${fr('c<sub>m</sub> × V', 'ρ<sub>solution</sub> × V')} = ${fr('c<sub>m</sub>', 'ρ<sub>solution</sub>')}`], ['a', `t = c<sub>m</sub> × ρ<sub>solution</sub>`], ['b', `t = ${fr('ρ<sub>solution</sub>', 'c<sub>m</sub>')}`]], 'ok',
          demo(['t = ' + fr(i('m', 'NH₃'), i('m', 'solution')), '> pour un volume V de solution :', 'm<sub>NH₃</sub> = c<sub>m</sub> × V', 'm<sub>solution</sub> = ρ<sub>solution</sub> × V', '> donc :', 't = ' + fr('c<sub>m</sub> × V', 'ρ<sub>solution</sub> × V'), '= ' + fr('c<sub>m</sub>', 'ρ<sub>solution</sub>')]),
          { indices: { a: 'Seul V se simplifie : c<sub>m</sub> au numérateur, ρ au dénominateur.', b: 'La masse de NH<sub>3</sub> (c<sub>m</sub> × V) est au numérateur.' } }),
        nombre('Concentration massique en ammoniac :', `${i('c', 'm NH₃')} =`, 266, `g/L ${CALC}`,
          demo([`${i('c', 'm NH₃')} = t × ${i('ρ', 'solution')}`, '= 0,28 × 950', '= <span class="c">266 g/L</span>', '> méthode « 1 L de solution » : 1 L pèse 950 g, dont 0,28 × 950 = 266 g de NH₃', RC.deuxCS(266, 'g/L') + ' ; on garde 266 g/L pour la suite du calcul']),
          { rel: .01, deuxCS: true, diag: v => (pres(v, .28 * .95) ? 'ρ en g/L, comme c<sub>m</sub> : 950 g/L.' : pres(v, 28 * 950) ? '28 % ⟺ t = 0,28.' : pres(v, 950) ? 'C\'est la masse volumique de la solution, pas la concentration de NH<sub>3</sub>.' : null) }),
        nombre('Concentration molaire en ammoniac :', `${i('c', 'NH₃')} =`, 266 / 17, `mol/L ${CALC}`,
          demo([`M<sub>NH₃</sub> = 14 + 3 × 1 = 17 g/mol`, `${i('c', 'NH₃')} = ${fr(i('c', 'm NH₃'), i('M', 'NH₃'))} = ${fr('266', '17')}`, '≈ <span class="c">15,6 mol/L</span>', RC.deuxCS(266 / 17, 'mol/L')]),
          { cs: 3, rel: .01, deuxCS: true, diag: v => (pres(v, 266 / 15) ? 'M<sub>NH₃</sub> = 14 + 3 × 1 = 17 g/mol (trois atomes H).' : pres(v, 266 * 17) ? 'c = c<sub>m</sub> / M : on divise.' : pres(v, .266 / 17) ? 'c<sub>m</sub> = 266 g/L (en g/L, pas en g/mL) : c = 266 / 17.' : null) }),
      ] },

    { id: 'A', groupe: 'complexe', titre: 'Magnésium et montgolfière', desc: 'Exercice à questions complexes',
      contexte: `<p>On fait réagir m(Mg) = 1,2 g de poudre de magnésium Mg avec un volume V<sub>acide</sub> = 50 mL d'acide chlorhydrique (contenant des ions H<sup>+</sup>) à la concentration c<sub>acide</sub> = 1,0 mol·L<sup>−1</sup>. Il se forme des ions Mg<sup>2+</sup> et du dihydrogène gazeux.</p>
        <ol class="er-liste"><li>Calculer la masse et le volume de dihydrogène produit par la réaction.</li><li>Estimer quelle masse de poudre de magnésium il faudrait utiliser pour remplir, à l'aide de cette réaction, une montgolfière avec du dihydrogène (même si aujourd'hui personne ne voudrait faire cela après l'accident du zeppelin Hindenburg en 1937 !).</li></ol>
        <p class="ph-donnees">Données : M(Mg) = 24,3 g·mol<sup>−1</sup> ; M(H) = 1,0 g·mol<sup>−1</sup> ; volume molaire des gaz dans les conditions des expériences : V<sub>m</sub> = 24 L·mol<sup>−1</sup>.</p>`,
      parties: [
        complexe({ q: '1. Masse de dihydrogène produit :', label: `${i('m', 'H₂')} =`, valeur: 0.050, unite: 'g', rel: .04, affiche: '0,050',
          reflexe: 'Réflexe : écris d\'abord l\'équation de la réaction, puis calcule les quantités de matière initiales, avant même de chercher comment répondre.',
          diag: v => (pres(v, .025, .05) ? 'Tu as la quantité de matière de H<sub>2</sub> (en mol) : il reste m = n × M, avec M<sub>H₂</sub> = 2,0 g/mol.' : pres(v, .0494 * 2, .05) ? 'Le magnésium n\'est pas le réactif limitant : compare n<sub>Mg</sub> / 1 et n<sub>H⁺</sub> / 2.' : null),
          etapes: [
            choix('Équation de la réaction :', [['ok', 'Mg(s) + 2 H<sup>+</sup>(aq) → Mg<sup>2+</sup>(aq) + H<sub>2</sub>(g)'], ['a', 'Mg(s) + H<sup>+</sup>(aq) → Mg<sup>2+</sup>(aq) + H<sub>2</sub>(g)'], ['b', 'Mg(s) + 2 H<sup>+</sup>(aq) → Mg<sup>+</sup>(aq) + H<sub>2</sub>(g)']], 'ok',
              '<p class="av-equation">Mg(s) + 2 H<sup>+</sup> → Mg<sup>2+</sup> + H<sub>2</sub>(g)</p>', { indices: { a: 'Il faut 2 H pour former H<sub>2</sub> : 2 H<sup>+</sup> (et les charges : +2 de chaque côté).', b: 'L\'énoncé parle des ions Mg<sup>2+</sup>.' } }),
            { type: 'champs', q: 'Quantités de matière initiales :', champs: [{ label: `${i('n', 'Mg')} =`, valeur: 1.2 / 24.3, cs: 2, unite: `mol ${CALC}`, rel: .02 }, { label: `${i('n', 'H⁺')} =`, valeur: 0.050, cs: 2, unite: 'mol', rel: .02 }],
              diag: vs => (pres(vs[1], 50) ? 'V en L : 50 mL = 50 × 10<sup>−3</sup> L.' : null),
              solution: demo([`${i('n', 'Mg')} = ${fr('m(Mg)', 'M(Mg)')} = ${fr('1,2', '24,3')} = 4,9 × 10<sup>−2</sup> mol`, `${i('n', 'H⁺')} = c<sub>acide</sub> × V<sub>acide</sub> = 1,0 × 50 × 10<sup>−3</sup> = 5,0 × 10<sup>−2</sup> mol`]) },
            choix('Réactif limitant :', [['h', 'H<sup>+</sup>'], ['m', 'Mg']], 'h',
              demo(['> si c\'est Mg :', '4,9 × 10<sup>−2</sup> − x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 4,9 × 10<sup>−2</sup> mol', '> si c\'est H⁺ :', '5,0 × 10<sup>−2</sup> − 2x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol', '> x<sub>max</sub> est la plus petite valeur :', 'x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol', 'le réactif limitant est H<sup>+</sup>']),
              { colonne: false, indices: { m: 'n<sub>Mg</sub> / 1 = 4,9 × 10<sup>−2</sup> mol et n<sub>H⁺</sub> / 2 = 2,5 × 10<sup>−2</sup> mol : la plus petite valeur l\'emporte.' } }),
            scient('Quantité de dihydrogène produit :', `${i('n', 'H₂')} =`, 0.025, 'mol', '<p>n<sub>H₂</sub> = x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol.</p>', { sansCalculatrice: true }),
            nombre('Masse de dihydrogène :', `${i('m', 'H₂')} =`, 0.050, 'g', demo([`${i('m', 'H₂')} = ${i('n', 'H₂')} × ${i('M', 'H₂')} = 2,5 × 10<sup>−2</sup> × 2,0 = <span class="c">5,0 × 10<sup>−2</sup> g</span>`]), { cs: 2, rel: .03 }),
          ],
          solution: demo(['Mg(s) + 2 H<sup>+</sup> → Mg<sup>2+</sup> + H<sub>2</sub>(g)', `${i('n', 'Mg')} = ${fr('1,2', '24,3')} = 4,9 × 10<sup>−2</sup> mol ; ${i('n', 'H⁺')} = 1,0 × 50 × 10<sup>−3</sup> = 5,0 × 10<sup>−2</sup> mol`,
            '> si c\'est Mg :', '4,9 × 10<sup>−2</sup> − x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 4,9 × 10<sup>−2</sup> mol', '> si c\'est H⁺ :', '5,0 × 10<sup>−2</sup> − 2x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol', '> le réactif limitant est H⁺ (plus petite valeur) :', 'n<sub>H₂</sub> = x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol',
            `${i('m', 'H₂')} = ${i('n', 'H₂')} × ${i('M', 'H₂')} = 2,5 × 10<sup>−2</sup> × 2,0 = <span class="c">5,0 × 10<sup>−2</sup> g</span>`]) }),
        nombre('1. Volume de dihydrogène produit :', `${i('V', 'H₂')} =`, 0.60, `L ${CALC}`, demo([`${i('V', 'H₂')} = ${i('n', 'H₂')} × V<sub>m</sub> = 2,5 × 10<sup>−2</sup> × 24 = <span class="c">0,60 L</span>`]),
          { cs: 2, rel: .03, diag: v => (pres(v, .025 / 24) ? 'V = n × V<sub>m</sub> : on multiplie.' : pres(v, .0494 * 24, .05) ? 'n<sub>H₂</sub> = x<sub>max</sub> = 2,5 × 10<sup>−2</sup> mol (H<sup>+</sup> est limitant).' : null) }),
        complexe({ q: '2. Estime la masse de magnésium nécessaire pour remplir une montgolfière de dihydrogène, en tonnes.', label: `${i('m', 'Mg')} ≈`, valeur: 0.53, unite: 't', affiche: '0,53',
          juste: v => v >= 0.1 && v <= 5,
          diag: v => (v > 5 && v < 5e4 ? 'Vérifie les conversions : 1 m<sup>3</sup> = 1 000 L et 1 t = 10<sup>6</sup> g (ou 10<sup>3</sup> kg).' : v < .1 ? 'C\'est trop peu : une montgolfière fait plusieurs centaines de m<sup>3</sup>.' : null),
          reflexe: 'Réflexe : il faut d\'abord estimer le volume d\'une montgolfière (une sphère d\'environ 10 m de diamètre), puis remonter jusqu\'au magnésium avec l\'équation. Une estimation raisonnable suffit : c\'est l\'ordre de grandeur qui compte.',
          etapes: [
            nombre('Volume d\'une sphère de 10 m de diamètre (rayon r = 5 m), V = 4/3 π r<sup>3</sup> :', 'V ≈', 4 / 3 * Math.PI * 125, `m<sup>3</sup> ${CALC}`, demo(['V = ' + fr('4', '3') + ' π r<sup>3</sup> = ' + fr('4', '3') + ' × 3,14 × 5<sup>3</sup>', '≈ <span class="c">524 m<sup>3</sup></span> = 524 × 10<sup>3</sup> L']), { cs: 3, rel: .05 }),
            scient('Quantité de dihydrogène correspondante (V<sub>m</sub> = 24 L/mol) :', `${i('n', 'H₂')} =`, 524e3 / 24, 'mol', demo([`${i('n', 'H₂')} = ${fr('V', 'V<sub>m</sub>')} = ${fr('524 × 10<sup>3</sup>', '24')}`, '≈ <span class="c">2,2 × 10<sup>4</sup> mol</span>']),
              { rel: .05, diag: v => (pres(v, 524 / 24, .05) ? 'V<sub>m</sub> est en L/mol : 524 m<sup>3</sup> = 524 × 10<sup>3</sup> L.' : null) }),
            scient('Masse de magnésium (une mole de Mg donne une mole de H<sub>2</sub>), en g :', `${i('m', 'Mg')} =`, 524e3 / 24 * 24.3, 'g', demo([`${i('n', 'Mg')} = ${i('n', 'H₂')} = 2,2 × 10<sup>4</sup> mol`, `${i('m', 'Mg')} = ${i('n', 'Mg')} × ${i('M', 'Mg')} = 2,2 × 10<sup>4</sup> × 24,3`, '≈ <span class="c">5,3 × 10<sup>5</sup> g</span>']), { rel: .05 }),
            nombre('Cette masse en tonnes :', `${i('m', 'Mg')} ≈`, 0.53, 't', '<p>5,3 × 10<sup>5</sup> g = 5,3 × 10<sup>2</sup> kg ≈ <b>0,53 tonne</b> : ce n\'est certainement pas une méthode rentable pour fabriquer du dihydrogène.</p>', { rel: .05 }),
          ],
          solution: demo(['> on modélise la montgolfière par une sphère de 10 m de diamètre (r = 5 m) :', 'V = ' + fr('4', '3') + ' π r<sup>3</sup> = ' + fr('4', '3') + ' × 3,14 × 5<sup>3</sup> ≈ 524 m<sup>3</sup> = 524 × 10<sup>3</sup> L',
            `${i('n', 'H₂')} = ${fr('V', 'V<sub>m</sub>')} = ${fr('524 × 10<sup>3</sup>', '24')} ≈ 2,2 × 10<sup>4</sup> mol`, '> d\'après l\'équation, n<sub>Mg</sub> consommé = n<sub>H₂</sub> produit',
            `${i('m', 'Mg')} = ${i('n', 'Mg')} × ${i('M', 'Mg')} = 2,2 × 10<sup>4</sup> × 24,3 ≈ 5,3 × 10<sup>5</sup> g = <span class="c">0,53 tonne</span>`, '> toute estimation raisonnable (de 0,1 à quelques tonnes) convient : c\'est l\'ordre de grandeur qui compte']) }),
      ] },
  ];

  const GROUPES_EX = [
    { id: 'avancement', titre: 'Tableaux d\'avancement' },
    { id: 'dilution', titre: 'Dilution' },
    { id: 'reactions', titre: 'Réactions : quantités, réactif limitant, état final' },
    { id: 'pourcentage', titre: 'Pourcentage massique' },
    { id: 'complexe', titre: 'Exercice à questions complexes' },
  ];

  Object.assign(RC, { EXERCICES, GROUPES_EX, complexe });
})();
