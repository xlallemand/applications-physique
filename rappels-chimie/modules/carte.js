/* ============================================================
   Carte des grandeurs (module 1 de « Rappels de chimie »)
   À charger après rc.js et assets/cours.js (« À toi » des liens : COURS.aToi).

   Carte mentale en SVG : au centre la quantité de matière n, autour les autres
   grandeurs, reliées par leurs formules ; trois « territoires » comme les titres
   du cours : g ↔ mol, g ↔ mL, mL ↔ mol.
   - toucher une grandeur (nœud) : panneau avec symbole, nom, unités et conversions,
     indices à écrire, pièges, exemple, lien vers le module qui l'entraîne ;
   - toucher une formule (lien) : la formule et ses deux autres formes, les méthodes,
     un exemple traité et un « À toi » court ; un lien vu, puis réussi, se marque sur la carte ;
   - la page est faite quand chaque lien a été ouvert (compteur « n / 12 formules vues »),
     ou quand « Afficher tout » ouvre le récapitulatif de toutes les formules.
   Téléphone : la carte défile dans son cadre, boutons + / − pour zoomer ; le panneau est dessous.

   RC.carte(zone)          la page
   RC.carteSVG(o)          la carte seule (HTML du <svg>), o.statique : sans interaction (fiche)
   RC.carteRecap()         récapitulatif de toutes les formules (HTML)
   Progression des liens : localStorage « rappels-chimie-carte » = { vus: [ids], reussis: [ids] }
   ============================================================ */
(function () {
  'use strict';
  const RC = window.RC;
  const { fr, demo, CALC, NB } = RC;
  const i = (g, x) => `${g}<sub>${x}</sub>`;
  const cm = x => `c<sub>m${x ? ' ' + x : ''}</sub>`;
  const o = (id, label) => ({ id, label });
  const CLE = 'rappels-chimie-carte';

  /* ---------- texte SVG : « _{…} » en indice, « ^{…} » en exposant ---------- */
  function svgTxt(s) {
    return String(s).replace(/_\{([^}]*)\}/g, '<tspan class="rc-ct-ind" dy="4">$1</tspan><tspan dy="-4">​</tspan>')
      .replace(/\^\{([^}]*)\}/g, '<tspan class="rc-ct-ind" dy="-6">$1</tspan><tspan dy="6">​</tspan>');
  }

  /* ============================================================
     GRANDEURS (nœuds)
     ============================================================ */
  const NOEUDS = [
    { id: 'n', x: 400, y: 300, s: 'n', u: 'mol', nom: 'quantité de matière', centre: true },
    { id: 'm', x: 190, y: 225, s: 'm', u: 'g', nom: 'masse' },
    { id: 'xmax', x: 400, y: 52, s: 'x_{max}', u: 'mol', nom: 'avancement maximal' },
    { id: 'Vg', x: 650, y: 150, s: 'V_{gaz}', u: 'L', nom: 'volume d\'un gaz' },
    { id: 'c', x: 650, y: 385, s: 'c', u: 'mol/L', nom: 'concentration molaire' },
    { id: 'ion', x: 720, y: 560, s: '[ion]', u: 'mol/L', nom: 'concentration d\'un ion' },
    { id: 'dil', x: 520, y: 640, s: 'c_{fille}', u: 'mol/L', nom: 'dilution' },
    { id: 'cm', x: 330, y: 560, s: 'c_{m}', u: 'g/L', nom: 'concentration massique' },
    { id: 'rho', x: 90, y: 390, s: 'ρ', u: 'g/mL, g/L', nom: 'masse volumique' },
    { id: 'd', x: 95, y: 590, s: 'd', u: 'sans unité', nom: 'densité' },
    { id: 't', x: 215, y: 665, s: 't', u: '%', nom: 'pourcentage massique' },
  ];
  const TERRITOIRES = [
    { x: 40, y: 150, w: 420, h: 128, t: 'g ↔ mol', st: 'masse molaire', tx: 52, ty: 172 },
    { x: 26, y: 335, w: 404, h: 355, t: 'g ↔ mL', st: 'masse volumique, concentration massique', tx: 418, ty: 357, fin: true },
    { x: 470, y: 100, w: 318, h: 590, t: 'mL ↔ mol', st: 'volume molaire, concentrations', tx: 776, ty: 664, fin: true },
  ];

  /* ============================================================
     FORMULES (liens) : f (texte SVG), html, formes, methodes, exemple, aToi
     ============================================================ */
  const LIENS = [
    { id: 'nm', a: 'n', b: 'm', f: 'n = m / M', html: `n = ${fr('m', 'M')}`,
      formes: [`m = n × M`, `M = ${fr('m', 'n')}`],
      methodes: `<p><b>Par cœur</b>, ou <b>avec les unités</b> : M est en g/mol, donc M = m / n (des grammes divisés par des moles). Ou on isole la grandeur cherchée.</p><p>Sur une copie : ${i('n', 'Fe')} = ${fr(i('m', 'Fe'), i('M', 'Fe'))}.</p>`,
      exemple: demo([`${i('n', 'NaCl')} = ${fr(i('m', 'NaCl'), i('M', 'NaCl'))}`, `= ${fr('5,85', '58,5')}`, '= <span class="c">0,100 mol</span>']),
      aToi: () => [{ parties: [
        { type: 'nombre', q: 'Masse de 0,20 mol d\'eau H<sub>2</sub>O (M = 18 g/mol) :', label: `${i('m', 'H₂O')} =`, valeur: 3.6, unite: 'g', rel: .01,
          diag: v => (Math.abs(v - 0.2 / 18) < .001 ? 'm = n × M : on multiplie.' : null), solution: demo([`${i('m', 'H₂O')} = ${i('n', 'H₂O')} × ${i('M', 'H₂O')} = 0,20 × 18 = <span class="c">3,6 g</span>`]) },
        { type: 'choix', q: 'Avec les unités : M = ?', options: [o('ok', fr('m', 'n')), o('a', fr('n', 'm')), o('b', 'm × n')], bonne: 'ok',
          indices: { a: 'g/mol : des grammes divisés par des moles, donc m / n.', b: 'g/mol : des grammes <b>divisés</b> par des moles.' }, solution: '<p>M = m / n (g/mol).</p>' }] }] },
    { id: 'nx', a: 'n', b: 'xmax', f: 'n_{i} − a x_{max} = 0', html: `n<sub>i</sub> − a × x<sub>max</sub> = 0`,
      formes: [`x<sub>max</sub> = ${fr('n<sub>i</sub>', 'a')} (une hypothèse par réactif)`, `x<sub>max</sub> : la <b>plus petite</b> valeur`],
      methodes: '<p>Pour chaque réactif (nombre stœchiométrique a), on suppose qu\'il est limitant : sa quantité finale est nulle. Le réactif limitant donne la plus petite valeur de x<sub>max</sub>.</p>',
      exemple: `<p>2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O avec 1 mol de H<sub>2</sub> et 2 mol de O<sub>2</sub> :</p>${demo(['> si c\'est H₂ :', '1 − 2 x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 0,5 mol', '> si c\'est O₂ :', '2 − x<sub>max</sub> = 0 ⟺ x<sub>max</sub> = 2 mol', '> la plus petite :', 'x<sub>max</sub> = <span class="c">0,5 mol</span>, H<sub>2</sub> est le réactif limitant'])}`,
      aToi: () => [{ enonce: '<p>N<sub>2</sub> + 3 H<sub>2</sub> → 2 NH<sub>3</sub>, avec 2,0 mol de N<sub>2</sub> et 3,0 mol de H<sub>2</sub>.</p>', parties: [
        { type: 'choix', q: 'Réactif limitant :', options: [o('h', 'H<sub>2</sub>'), o('n', 'N<sub>2</sub>')], bonne: 'h', melanger: false,
          indices: { n: 'N<sub>2</sub> : 2,0 / 1 = 2,0 mol ; H<sub>2</sub> : 3,0 / 3 = 1,0 mol. La plus petite valeur l\'emporte.' }, solution: '<p>N<sub>2</sub> : 2,0 / 1 = 2,0 mol ; H<sub>2</sub> : 3,0 / 3 = 1,0 mol.</p>' },
        { type: 'nombre', q: 'x<sub>max</sub> :', label: 'x<sub>max</sub> =', valeur: 1.0, unite: 'mol', rel: .01,
          diag: v => (Math.abs(v - 3) < .01 ? 'Divise par le nombre stœchiométrique : 3,0 / 3.' : null), solution: '<p>x<sub>max</sub> = 1,0 mol.</p>' }] }] },
    { id: 'nV', a: 'n', b: 'Vg', f: 'n = V / V_{m}', html: `n = ${fr('V', 'V<sub>m</sub>')}`,
      formes: ['V = n × V<sub>m</sub>', `V<sub>m</sub> = ${fr('V', 'n')} (L/mol)`],
      methodes: '<p>V<sub>m</sub> est en L/mol : V = n × V<sub>m</sub> (mol × L/mol = L). Le volume molaire est le même pour beaucoup de gaz : 24 L/mol à 20 °C (22,4 L/mol à 0 °C) ; voir l\'application Thermodynamique (gaz parfaits).</p>',
      exemple: demo([`${i('V', 'O₂')} = ${i('n', 'O₂')} × V<sub>m</sub>`, '= 0,050 × 24', '= <span class="c">1,2 L</span> (exercice 6)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Quantité de matière de 600 mL de dioxyde de carbone (V<sub>m</sub> = 24 L/mol) :', label: `${i('n', 'CO₂')} =`, valeur: 0.025, unite: `mol ${CALC}`, rel: .01,
        diag: v => (Math.abs(v - 25) < .1 ? 'V<sub>m</sub> est en L/mol : 600 mL = 0,600 L.' : Math.abs(v - 14.4) < .1 ? 'n = V / V<sub>m</sub> : on divise.' : null),
        solution: demo([`${i('n', 'CO₂')} = ${fr('V', 'V<sub>m</sub>')} = ${fr('0,600', '24')} = <span class="c">0,025 mol</span>`]) }] }] },
    { id: 'nc', a: 'n', b: 'c', f: 'c = n / V_{solution}', html: `${i('c', 'espèce')} = ${fr(i('n', 'espèce'), i('V', 'solution'))}`,
      formes: [`${i('n', 'espèce')} = ${i('c', 'espèce')} × ${i('V', 'solution')}`, `${i('V', 'solution')} = ${fr(i('n', 'espèce'), i('c', 'espèce'))}`],
      methodes: '<p>c en mol/L : le volume doit être en <b>L</b>. Le volume est celui de la <b>solution</b> (indice !).</p>',
      exemple: demo([`${i('n', 'H⁺')} = ${i('c', 'H⁺')} × ${i('V', 'solution')}`, '= 2,00 × 250 × 10<sup>−3</sup>', '= <span class="c">0,500 mol</span> (exercice 4)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'On dissout 0,020 mol de soluté dans une fiole de 250 mL. Concentration ?', label: 'c =', valeur: 0.080, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - 0.02 / 250) < 1e-6 ? 'Le volume doit être en L : 250 mL = 0,250 L.' : Math.abs(v - 5) < .01 ? 'Tu as calculé V / n : c = n / V.' : null),
        solution: demo([`c = ${fr('n', 'V')} = ${fr('0,020', '0,250')} = <span class="c">0,080 mol/L</span>`]) }] }] },
    { id: 'cion', a: 'c', b: 'ion', p: .55, f: '[ion] = a × c', html: '[ion] = a × c<sub>soluté</sub>',
      formes: ['CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + <b>2</b> Cl<sup>−</sup>(aq)', '[Cu<sup>2+</sup>] = c ; [Cl<sup>−</sup>] = <b>2</b> × c'],
      methodes: '<p>On écrit l\'équation de dissolution (l\'eau n\'y figure pas). Un ion a pour concentration son nombre stœchiométrique × la concentration en soluté apporté. Pour un ion, on écrit [Cu<sup>2+</sup>], pas c<sub>Cu²⁺</sub>.</p>',
      exemple: demo(['Na<sub>2</sub>SO<sub>4</sub>(s) → 2 Na<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)', '> avec c = 2,1 mol/L :', '[Na<sup>+</sup>] = 2 × 2,1 = <span class="c">4,2 mol/L</span>', '[SO<sub>4</sub><sup>2−</sup>] = <span class="c">2,1 mol/L</span>']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Solution de chlorure de magnésium MgCl<sub>2</sub> à c = 0,15 mol/L. [Cl<sup>−</sup>] ?', label: '[Cl<sup>−</sup>] =', valeur: 0.30, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - .15) < .001 ? 'MgCl<sub>2</sub> → Mg<sup>2+</sup> + <b>2</b> Cl<sup>−</sup> : une mole de MgCl<sub>2</sub> donne deux moles de Cl<sup>−</sup>.' : null),
        solution: demo(['MgCl<sub>2</sub>(s) → Mg<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq)', '[Cl<sup>−</sup>] = 2 × 0,15 = <span class="c">0,30 mol/L</span>']) }] }] },
    { id: 'cdil', a: 'c', b: 'dil', p: .55, f: 'c_{mère} V_{mère} = c_{fille} V_{fille}', html: 'c<sub>mère</sub> × V<sub>mère</sub> = c<sub>fille</sub> × V<sub>fille</sub>',
      formes: [`f = ${fr('c<sub>mère</sub>', 'c<sub>fille</sub>')} = ${fr('V<sub>fille</sub>', 'V<sub>mère</sub>')}`, `c<sub>fille</sub> = ${fr('c<sub>mère</sub>', 'f')}`],
      methodes: '<p>Deux méthodes : le facteur de dilution f (plus grand que 1), <b>ou</b> la conservation de la quantité de matière (n<sub>mère</sub> = n<sub>fille</sub>). Schéma d\'abord, avec les noms de l\'énoncé.</p>',
      exemple: demo(['10,0 mL dans une fiole de 50,0 mL :', `f = ${fr('50,0', '10,0')} = 5`, '> la concentration est divisée par 5']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'On dilue 20,0 mL d\'une solution à 0,50 mol/L dans une fiole jaugée de 100,0 mL. c<sub>fille</sub> ?', label: 'c<sub>fille</sub> =', valeur: 0.10, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - 2.5) < .01 ? 'Diluer, c\'est diminuer la concentration : c<sub>fille</sub> = c<sub>mère</sub> / f.' : null),
        solution: demo([`f = ${fr('100,0', '20,0')} = 5`, `c<sub>fille</sub> = ${fr('0,50', '5')} = <span class="c">0,10 mol/L</span>`]) }] }] },
    { id: 'mcm', a: 'm', b: 'cm', f: 'c_{m} = m / V_{solution}', html: `${cm('espèce')} = ${fr(i('m', 'espèce'), i('V', 'solution'))}`,
      formes: [`${i('m', 'espèce')} = ${cm('espèce')} × ${i('V', 'solution')}`, `${i('V', 'solution')} = ${fr(i('m', 'espèce'), cm('espèce'))}`],
      methodes: '<p>Masse de l\'espèce <b>dissoute</b> par volume de <b>solution</b> (parfois notée t, titre massique). Ne pas confondre avec ρ, masse de la solution par volume de solution.</p>',
      exemple: demo([`${cm()} = ${fr('m', 'V')} = ${fr('2,0', '0,500')} = <span class="c">4,0 g/L</span> (2,0 g dans 500 mL)`]),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Masse de glucose dans 250 mL de solution à 20 g/L :', label: `${i('m', 'glucose')} =`, valeur: 5.0, unite: 'g', rel: .01,
        diag: v => (Math.abs(v - 5000) < 1 ? '250 mL = 0,250 L (c<sub>m</sub> est en g/L).' : Math.abs(v - 0.08) < .001 ? 'm = c<sub>m</sub> × V : on multiplie.' : null),
        solution: demo([`${i('m', 'glucose')} = ${cm()} × V = 20 × 0,250 = <span class="c">5,0 g</span>`]) }] }] },
    { id: 'ccm', a: 'c', b: 'cm', f: 'c_{m} = c × M', html: `${cm()} = c × M`,
      formes: [`c = ${fr(cm(), 'M')}`, `M = ${fr(cm(), 'c')}`],
      methodes: `<p>Trois façons : <b>avec les maths</b> (${cm()} = m / V = n × M / V = c × M), <b>avec les unités</b> (g/L → mol/L : on divise par M, en g/mol), <b>par cœur</b> ♡.</p>`,
      exemple: demo([`${cm('2')} = ${i('c', '2')} × M<sub>C₁₂H₂₂O₁₁</sub>`, '= 5,0 × 10<sup>−4</sup> × 342', '≈ <span class="c">0,17 g/L</span> (exercice 3)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Sérum physiologique : 9,0 g/L de chlorure de sodium (M = 58,5 g/mol). Concentration molaire ?', label: `${i('c', 'NaCl')} =`, valeur: 9 / 58.5, unite: `mol/L ${CALC}`, rel: .015,
        diag: v => (Math.abs(v - 9 * 58.5) < 1 ? 'c = c<sub>m</sub> / M : avec les unités, g/L ÷ g/mol = mol/L.' : null),
        solution: demo([`${i('c', 'NaCl')} = ${fr(cm(), 'M')} = ${fr('9,0', '58,5')} ≈ <span class="c">0,15 mol/L</span>`]) }] }] },
    { id: 'mrho', a: 'm', b: 'rho', f: 'ρ = m / V', html: `${i('ρ', 'espèce')} = ${fr(i('m', 'espèce'), i('V', 'espèce'))}`,
      formes: [`${i('m', 'espèce')} = ${i('ρ', 'espèce')} × ${i('V', 'espèce')}`, `${i('V', 'espèce')} = ${fr(i('m', 'espèce'), i('ρ', 'espèce'))}`],
      methodes: '<p>À connaître : ρ<sub>eau</sub> = 1 g/mL = 1 g/cm³ = 1 kg/L = 1 000 kg/m³ (g/mL = g/cm³ ; 1 m³ = 1 000 L). En physique ρ est en kg/m³, en chimie souvent en g/mL, g/L ou g/cm³.</p>',
      exemple: demo([`${i('m', 'éthanol')} = ${i('ρ', 'éthanol')} × ${i('V', 'éthanol')}`, '= 0,79 × 50', '= <span class="c">39,5 g</span> (50 mL d\'éthanol, ρ = 0,79 g/mL)']),
      aToi: () => [{ parties: [
        { type: 'nombre', q: 'Masse de 200 mL d\'eau :', label: `${i('m', 'eau')} =`, valeur: 200, unite: 'g', rel: .005,
          diag: v => (Math.abs(v - .2) < .01 ? 'ρ<sub>eau</sub> = 1 g/mL et V = 200 mL : m = 200 g.' : null), solution: '<p>m = ρ × V = 1 × 200 = 200 g.</p>' },
        { type: 'choix', q: 'Une solution a une masse volumique de 1,05 g/mL. Est-ce la concentration massique du soluté ?', options: [o('non', 'Non'), o('oui', 'Oui')], bonne: 'non', melanger: false,
          indices: { oui: 'ρ est la masse de la <b>solution</b> par volume de solution ; c<sub>m</sub> est la masse de l\'espèce <b>dissoute</b> par volume de solution.' },
          solution: '<p>Non : 1,05 g/mL est la masse volumique de la solution (eau comprise), pas la concentration du soluté.</p>' }] }] },
    { id: 'rhod', a: 'rho', b: 'd', f: 'd = ρ / ρ_{eau}', html: `${i('d', 'espèce')} = ${fr(i('ρ', 'espèce'), i('ρ', 'eau'))}`,
      formes: [`${i('ρ', 'espèce')} = ${i('d', 'espèce')} × ${i('ρ', 'eau')}`, 'd sans unité'],
      methodes: '<p>En pratique : d<sub>cyclohexane</sub> = 0,78, donc ρ<sub>cyclohexane</sub> = 0,78 g/mL (= 780 g/L).</p>',
      exemple: demo(['d = 0,95', '> donc ρ = 0,95 g/mL', '= <span class="c">950 g/L</span> (exercice 8)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Acide chlorhydrique commercial : d = 1,19. Masse volumique en g/L ?', label: 'ρ =', valeur: 1190, unite: 'g/L', rel: .005,
        diag: v => (Math.abs(v - 1.19) < .01 ? '1,19 est la masse volumique en g/mL ; en g/L, multiplie par 1 000.' : null), solution: '<p>ρ = 1,19 g/mL = 1 190 g/L.</p>' }] }] },
    { id: 'mt', a: 'm', b: 't', f: 't = m_{espèce} / m_{solution}', html: `t = ${fr(i('m', 'espèce'), i('m', 'solution'))}`,
      formes: [`${i('m', 'espèce')} = t × ${i('m', 'solution')}`, '28 % ⟺ t = 0,28'],
      methodes: '<p>Pourcentage de la masse de l\'espèce par rapport à la masse totale ; t sans unité (× 100 pour un pourcentage).</p>',
      exemple: demo(['dans 1 kg de solution à 28 % :', `${i('m', 'NH₃')} = 0,28 × 1 000`, '= <span class="c">280 g</span>']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Masse de chlorure d\'hydrogène dans 200 g de solution à 37 % :', label: `${i('m', 'HCl')} =`, valeur: 74, unite: 'g', rel: .01,
        diag: v => (Math.abs(v - 7400) < 1 ? '37 % ⟺ t = 0,37.' : null), solution: demo([`${i('m', 'HCl')} = t × ${i('m', 'solution')} = 0,37 × 200 = <span class="c">74 g</span>`]) }] }] },
    { id: 'tcm', a: 't', b: 'cm', f: 't = c_{m} / ρ_{solution}', html: `t = ${fr(cm(), i('ρ', 'solution'))} = ${fr('c × M', i('ρ', 'solution'))}`,
      formes: [`${cm()} = t × ${i('ρ', 'solution')}`, `c = ${fr(`t × ${i('ρ', 'solution')}`, 'M')}`],
      methodes: `<p><b>La bonne méthode</b> : pour un volume V quelconque, ${i('m', 'espèce')} = ${cm()} × V et ${i('m', 'solution')} = ${i('ρ', 'solution')} × V ; V se simplifie. ${cm()} et ρ dans la même unité (g/L). Fondamental (exercice 8) : module 2.</p>`,
      exemple: demo([`${cm('NH₃')} = t × ${i('ρ', 'solution')} = 0,28 × 950 = 266 g/L`, `${i('c', 'NH₃')} = ${fr('266', '17')} ≈ <span class="c">15,6 mol/L</span>`]),
      aToi: () => [{ parties: [{ type: 'choix', q: 'Pour un volume V de solution, que devient t = m<sub>espèce</sub> / m<sub>solution</sub> ?', colonne: true,
        options: [o('ok', `t = ${fr(`${cm()} × V`, 'ρ × V')} = ${fr(cm(), 'ρ')}`), o('a', `t = ${cm()} × ρ`), o('b', `t = ${fr('ρ', cm())}`)], bonne: 'ok',
        indices: { a: 'Seul V se simplifie : c<sub>m</sub> au numérateur, ρ au dénominateur.', b: 'La masse de l\'espèce (c<sub>m</sub> × V) est au numérateur.' }, solution: `<p>t = ${fr(cm(), 'ρ<sub>solution</sub>')}</p>` },
        { type: 'nombre', q: 'Acide nitrique à 65 %, d = 1,39 : concentration massique ?', label: `${cm('HNO₃')} =`, valeur: 0.65 * 1390, unite: `g/L ${CALC}`, rel: .01,
          diag: v => (Math.abs(v - .65 * 1.39) < .01 ? 'ρ en g/L : 1,39 g/mL = 1 390 g/L.' : Math.abs(v - 65 * 1390) < 100 ? '65 % ⟺ t = 0,65.' : null),
          solution: demo([`${cm('HNO₃')} = t × ${i('ρ', 'solution')} = 0,65 × 1 390 ≈ <span class="c">904 g/L</span>`]) }] }] },
  ];

  /* ---------- fiches des grandeurs ---------- */
  const FICHES = {
    n: { titre: 'n : quantité de matière', unites: 'mol (mmol : 1 mmol = 10<sup>−3</sup> mol)', indices: `${i('n', 'espèce')} : ${i('n', 'Fe')}, ${i('n', 'H⁺')}, ${i('n', 'O₂')}`, piege: 'Presque tous les calculs passent par n : on convertit d\'abord en mol.', module: [2, 'module_2_cours.html'] },
    m: { titre: 'm : masse', unites: 'g (1 kg = 1 000 g ; 1 g = 1 000 mg)', indices: `${i('m', 'espèce')}, ${i('m', 'solution')}`, piege: 'La masse de l\'espèce n\'est pas la masse de la solution (pourcentage massique).', module: [2, 'module_2_cours.html'] },
    xmax: { titre: 'x<sub>max</sub> : avancement maximal', unites: 'mol', indices: 'x (avancement), x<sub>max</sub>', piege: 'Une hypothèse par réactif ; x<sub>max</sub> est la <b>plus petite</b> valeur, pas la plus grande.', module: [5, 'module_5_cours.html'] },
    Vg: { titre: 'V : volume d\'un gaz', unites: 'L (1 L = 1 000 mL ; 1 m³ = 1 000 L)', indices: `${i('V', 'O₂')}, ${i('V', 'H₂')}`, piege: 'V<sub>m</sub> est en L/mol : convertir les mL en L. V<sub>m</sub> = 24 L/mol à 20 °C, 22,4 L/mol à 0 °C (le même pour beaucoup de gaz, voir Thermodynamique).', module: [2, 'module_2_cours.html'] },
    c: { titre: 'c : concentration molaire', unites: 'mol/L (mol·L<sup>−1</sup>)', indices: `${i('c', 'espèce')} = ${i('n', 'espèce')} / ${i('V', 'solution')}`, piege: 'Le volume en L, et c\'est celui de la solution.', module: [2, 'module_2_cours.html'] },
    ion: { titre: '[ion] : concentration d\'un ion', unites: 'mol/L', indices: '[Cu<sup>2+</sup>], [Cl<sup>−</sup>] (crochets, pas c<sub>Cu²⁺</sub>)', piege: 'Ne pas oublier le nombre stœchiométrique de l\'équation de dissolution : [Cl<sup>−</sup>] = 2 c pour CuCl<sub>2</sub>.', module: [4, 'module_4_cours.html'] },
    dil: { titre: 'Dilution : solution fille', unites: 'mol/L ou g/L', indices: 'c<sub>mère</sub>, V<sub>mère</sub>, c<sub>fille</sub>, V<sub>fille</sub> (ou les noms de l\'énoncé : c et c′, c<sub>0</sub> et c<sub>1</sub>…)', piege: 'f est plus grand que 1 : la concentration est divisée par f. Pipette jaugée et fiole jaugée.', module: [3, 'module_3_cours.html'] },
    cm: { titre: 'c<sub>m</sub> : concentration massique', unites: 'g/L (ou g/mL) ; parfois notée t (titre massique)', indices: `${cm('espèce')} = ${i('m', 'espèce')} / ${i('V', 'solution')}`, piege: 'ρ ou c<sub>m</sub> ? ρ : masse de la solution / volume de la solution ; c<sub>m</sub> : masse de l\'espèce dissoute / volume de la solution.', module: [2, 'module_2_cours.html'] },
    rho: { titre: 'ρ : masse volumique', unites: 'kg/m³ (physique) ; g/L, g/mL, g/cm³ (chimie). ρ<sub>eau</sub> = 1 g/mL = 1 g/cm³ = 1 kg/L = 1 000 kg/m³', indices: `${i('ρ', 'espèce')} = ${i('m', 'espèce')} / ${i('V', 'espèce')}`, piege: 'g/mL = g/cm³. Ne pas confondre avec c<sub>m</sub>.', module: [2, 'module_2_cours.html'] },
    d: { titre: 'd : densité', unites: 'sans unité', indices: `${i('d', 'espèce')} = ${i('ρ', 'espèce')} / ${i('ρ', 'eau')}`, piege: 'd = 0,95 donne ρ = 0,95 g/mL = 950 g/L, pas 0,95 g/L.', module: [2, 'module_2_cours.html'] },
    t: { titre: 't : pourcentage massique (titre massique)', unites: 'sans unité ; en % (28 % ⟺ t = 0,28)', indices: `t = ${i('m', 'espèce')} / ${i('m', 'solution')}`, piege: 'Écrire 0,28 et pas 28 dans les calculs. Souvent calculé avec ρ<sub>solution</sub> : t = c<sub>m</sub> / ρ<sub>solution</sub>.', module: [2, 'module_2_cours.html'] },
  };

  /* ============================================================
     DESSIN DE LA CARTE
     ============================================================ */
  const noeud = id => NOEUDS.find(n => n.id === id);
  function carteSVG(o) {
    o = o || {};
    const vus = o.vus || [], reussis = o.reussis || [];
    let g = '';
    TERRITOIRES.forEach(t => {
      const a = t.fin ? ' text-anchor="end"' : '';
      g += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="22" class="rc-terr"/>
        <text x="${t.tx}" y="${t.ty}" class="rc-terr-t"${a}>${t.t}</text><text x="${t.tx}" y="${t.ty + 17}" class="rc-terr-st"${a}>${t.st}</text>`;
    });
    // liens (traits sous les nœuds), puis étiquettes des formules
    LIENS.forEach(l => { const a = noeud(l.a), b = noeud(l.b); g += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="rc-lien${o.choisi === l.id ? ' choisi' : ''}"/>`; });
    NOEUDS.forEach(n => {
      const L = n.centre ? 96 : 86, H = n.centre ? 64 : 56;
      g += `<g class="rc-noeud${n.centre ? ' centre' : ''}${o.choisi === n.id ? ' choisi' : ''}" data-n="${n.id}"${o.statique ? '' : ` tabindex="0" role="button" aria-label="${n.nom}"`}>
        <rect x="${n.x - L / 2}" y="${n.y - H / 2}" width="${L}" height="${H}" rx="16"/>
        <text x="${n.x}" y="${n.y + (n.centre ? 4 : 2)}" class="rc-noeud-s" text-anchor="middle">${svgTxt(n.s)}</text>
        <text x="${n.x}" y="${n.y + H / 2 - 9}" class="rc-noeud-u" text-anchor="middle">${n.u}</text></g>`;
    });
    LIENS.forEach(l => {
      const a = noeud(l.a), b = noeud(l.b), p = l.p || .5, x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
      const w = Math.max(76, l.f.replace(/[_^]\{|\}/g, '').length * 7.9 + 24);
      const etat = reussis.indexOf(l.id) !== -1 ? ' reussi' : vus.indexOf(l.id) !== -1 ? ' vu' : '';
      g += `<g class="rc-formule-l${etat}${o.choisi === l.id ? ' choisi' : ''}" data-l="${l.id}"${o.statique ? '' : ` tabindex="0" role="button" aria-label="Formule ${l.f.replace(/[_^]\{|\}/g, '')}"`}>
        <rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16"/>
        <text x="${x}" y="${y + 5.5}" text-anchor="middle">${svgTxt(l.f)}</text>${etat && !o.statique ? `<text x="${x + w / 2 - 2}" y="${y - 10}" class="rc-coche" text-anchor="middle">✓</text>` : ''}</g>`;
    });
    return `<svg viewBox="0 0 800 700" class="rc-carte-svg" role="img" aria-label="Carte des grandeurs : la quantité de matière n au centre, reliée par les formules aux autres grandeurs">${g}</svg>`;
  }

  // récapitulatif de toutes les formules (sert aussi de fiche)
  function carteRecap() {
    return `<div class="crs-defile"><table class="som-tab rc-recap"><thead><tr><th>Formule</th><th>Autres formes</th><th>Unités</th></tr></thead><tbody>
      ${LIENS.map(l => `<tr><td><b>${l.html}</b></td><td>${l.formes.join('<br>')}</td><td>${[noeud(l.a), noeud(l.b)].map(n => `${svgHtml(n.s)} en ${n.u}`).join('<br>')}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  const svgHtml = s => String(s).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');

  /* ============================================================
     LA PAGE
     ============================================================ */
  function lire() { try { return Object.assign({ vus: [], reussis: [] }, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) { return { vus: [], reussis: [] }; } }
  function ecrire(et) { try { localStorage.setItem(CLE, JSON.stringify(et)); } catch (e) { /* stockage indisponible */ } }

  function carte(zone) {
    const et = lire();
    let choisi = null, zoom = matchMedia('(max-width: 899px)').matches ? .85 : 1;
    zone.innerHTML = `<div class="rc-carte">
      <div class="er-card rc-carte-tete"><div class="rc-carte-titre"><span class="er-badge">MODULE 1 · COURS</span><h2 class="er-titre">Carte des grandeurs</h2></div>
        <p class="rc-carte-compte" data-a="compte"></p></div>
      <div class="rc-carte-corps">
        <div class="er-card rc-carte-scene">
          <div class="rc-carte-zoom"><button type="button" class="btn-small" data-z="-1" aria-label="Dézoomer">−</button><button type="button" class="btn-small" data-z="1" aria-label="Zoomer">+</button></div>
          <div class="rc-carte-cadre" data-a="cadre"></div>
        </div>
        <aside class="er-card rc-carte-panneau" data-a="panneau" aria-live="polite"></aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const cadre = $('cadre'), pan = $('panneau');
    const mq = matchMedia('(max-width: 899px)');

    function dessiner() {
      cadre.innerHTML = carteSVG({ vus: et.vus, reussis: et.reussis, choisi });
      const svg = cadre.querySelector('svg');
      if (mq.matches) svg.style.width = (700 * zoom) + 'px'; else svg.style.width = '';
      cadre.querySelectorAll('[data-n]').forEach(g => activer(g, () => ouvrirNoeud(g.dataset.n)));
      cadre.querySelectorAll('[data-l]').forEach(g => activer(g, () => ouvrirLien(g.dataset.l)));
      $('compte').innerHTML = `<b>${et.vus.length} / ${LIENS.length}</b> formules vues`;
    }
    function activer(g, f) {
      g.addEventListener('click', f);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    }
    // sur téléphone, après un choix, le panneau (sous la carte) est amené à l'écran
    function montrerPanneau() { if (mq.matches) setTimeout(() => pan.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); else pan.scrollTop = 0; }
    function accueilPanneau() {
      pan.innerHTML = `<p class="rc-p-t">Touche une <b>grandeur</b> (case) pour ses unités, ses indices et ses pièges, ou une <b>formule</b> (pastille sur un trait) pour ses autres formes, un exemple et un « À toi ».</p>
        <p>Au centre : la quantité de matière n. Trois territoires, comme dans le cours : <b>g ↔ mol</b>, <b>g ↔ mL</b>, <b>mL ↔ mol</b>.</p>
        <div class="cle"><p><b class="cle-titre">Sur une copie, mettre des indices.</b> ρ<sub>espèce</sub> = m<sub>espèce</sub> / V<sub>espèce</sub> ; c<sub>espèce</sub> = n<sub>espèce</sub> / V<sub>solution</sub>.</p></div>
        <div class="er-actions"><button type="button" class="btn-secondary" data-a="tout">Afficher tout (récapitulatif des formules)</button></div>`;
      $('tout').onclick = recap;
    }
    function recap() {
      choisi = null; dessiner();
      pan.innerHTML = `<p class="rc-p-t"><b>Toutes les formules</b></p>${carteRecap()}<div class="er-actions"><a class="btn-secondary" href="fiche_1.html">Fiche récapitulative</a><button type="button" class="btn-small" data-a="retour">← Retour</button></div>`;
      $('retour').onclick = () => { accueilPanneau(); };
      window.SOM.marquer({ fait: true });
      montrerPanneau();
    }
    function ouvrirNoeud(id) {
      choisi = id; dessiner();
      const n = noeud(id), F = FICHES[id];
      const liens = LIENS.filter(l => l.a === id || l.b === id);
      pan.innerHTML = `<p class="rc-p-kick">Grandeur</p><h3 class="cours-titre">${F.titre}</h3>
        <p><b>Unités</b> : ${F.unites}</p>
        <p><b>Indices à écrire</b> : ${F.indices}</p>
        <div class="callout-danger rc-piege"><p><b>Piège.</b> ${F.piege}</p></div>
        <p><b>Formules</b> : ${liens.map(l => `<button type="button" class="rc-lienf" data-go="${l.id}">${l.html}</button>`).join(' ')}</p>
        <p class="rc-p-mod">S'entraîner : <a href="${F.module[1]}">module ${F.module[0]}</a></p>
        <div class="er-actions"><button type="button" class="btn-small" data-a="retour">← Toute la carte</button></div>`;
      pan.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => ouvrirLien(b.dataset.go); });
      $('retour').onclick = () => { choisi = null; dessiner(); accueilPanneau(); };
      montrerPanneau();
      void n;
    }
    function ouvrirLien(id) {
      choisi = id;
      if (et.vus.indexOf(id) === -1) { et.vus.push(id); ecrire(et); }
      dessiner();
      const l = LIENS.find(x => x.id === id);
      pan.innerHTML = `<p class="rc-p-kick">Formule · ${noeud(l.a).nom} ↔ ${noeud(l.b).nom}</p>
        <p class="rc-formule">${l.html}</p>
        <p class="rc-formes">${l.formes.map(f => `<span>${f}</span>`).join('')}</p>
        ${l.methodes}
        ${COURS.exemple(l.exemple)}
        <div data-a="atoi"></div>
        <div class="er-actions"><button type="button" class="btn-small" data-a="retour">← Toute la carte</button></div>`;
      COURS.aToi($('atoi'), l.aToi(), () => {
        if (et.reussis.indexOf(id) === -1) { et.reussis.push(id); ecrire(et); dessiner(); }
      });
      $('retour').onclick = () => { choisi = null; dessiner(); accueilPanneau(); };
      if (et.vus.length >= LIENS.length) window.SOM.marquer({ fait: true });
      montrerPanneau();
    }
    zone.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { zoom = Math.max(.6, Math.min(2, zoom + (+b.dataset.z) * .25)); dessiner(); }; });
    dessiner(); accueilPanneau();
    // sur téléphone, la carte s'ouvre centrée sur n
    if (mq.matches) setTimeout(() => { cadre.scrollLeft = (cadre.scrollWidth - cadre.clientWidth) / 2; }, 0);
    if (mq.addEventListener) mq.addEventListener('change', dessiner); else mq.addListener(dessiner);
  }

  Object.assign(RC, { carte, carteSVG, carteRecap, LIENS_CARTE: LIENS });
})();
