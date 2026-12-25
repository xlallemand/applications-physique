/* ============================================================
   Carte des grandeurs (module 1 de « Rappels de chimie »)
   À charger après rc.js et assets/cours.js (« À toi » des liens : COURS.aToi).

   Carte mentale en SVG : au centre la quantité de matière n, autour quatre
   zones bien séparées, leur nom en grand en haut à gauche de chacune :
   g/mol (masse molaire), réaction (proportions stœchiométriques), g/L (masse
   volumique, concentration massique, titre massique) et mol/L (concentrations,
   volume molaire). Les grandeurs (cases) ressortent nettement plus que les
   formules (pastilles sur les traits).
   - toucher une grandeur : panneau avec unités, indices, formules, lien vers
     le module qui l'entraîne ;
   - toucher une formule : la formule et la grandeur isolée, les méthodes, un
     exemple traité et un « À toi » court ; un lien vu, puis réussi, se marque ;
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
  const { fr, demo, CALC } = RC;
  const i = (g, x) => `${g}<sub>${x}</sub>`;
  const cm = x => `c<sub>m${x ? ' ' + x : ''}</sub>`;
  const o = (id, label) => ({ id, label });
  const CLE = 'rappels-chimie-carte';
  const LARGEUR = 840, HAUTEUR = 880;                  // viewBox de la carte

  /* ---------- texte SVG : « _{…} » en indice, « ^{…} » en exposant ---------- */
  function svgTxt(s) {
    return String(s).replace(/_\{([^}]*)\}/g, '<tspan class="rc-ct-ind" dy="4">$1</tspan><tspan dy="-4">​</tspan>')
      .replace(/\^\{([^}]*)\}/g, '<tspan class="rc-ct-ind" dy="-6">$1</tspan><tspan dy="6">​</tspan>');
  }
  // largeur approchée d'un texte SVG (indices plus petits), pour les pastilles
  function largeurTxt(s, taille) {
    let w = 0;
    String(s).replace(/_\{([^}]*)\}|\^\{([^}]*)\}|([^_^]+|[_^])/g, (m, a, b, c) => { w += ((a || b || '').length * .75 + (c || '').length) * taille * .53; return m; });
    return w;
  }

  /* ---------- formule d'une pastille : « A = B / C » dessiné en vraie fraction (barre droite) ----------
     renvoie { w, h, svg(x, y) } ; f2 : deuxième ligne (formule longue sur deux lignes) */
  const TP = 18;                                       // taille du texte des pastilles (12 px au moins à l'écran : la carte est réduite à 0,7)
  // tag : étiquette en petit au-dessus de la formule (ex. « dissolution »)
  function formuleSVG(f, f2, tag) {
    if (tag) {
      const F = formuleSVG(f, f2), d = 10;
      return { w: Math.max(F.w, largeurTxt(tag, 15)), h: F.h + 2 * d,
        svg: (x, y) => `<text x="${x}" y="${y - F.h / 2 - d + 17}" class="rc-tag" text-anchor="middle">${tag}</text>${F.svg(x, y + d)}` };
    }
    if (f2) {
      const w = Math.max(largeurTxt(f, TP), largeurTxt(f2, TP));
      return { w, h: 54, svg: (x, y) => `<text x="${x}" y="${y - 5}" text-anchor="middle">${svgTxt(f)}</text><text x="${x}" y="${y + 18}" text-anchor="middle">${svgTxt(f2)}</text>` };
    }
    // morceaux : texte ou fraction {num, den}
    // sans fraction : un seul texte
    if (f.indexOf(' / ') === -1) return { w: largeurTxt(f, TP), h: 34, svg: (x, y) => `<text x="${x}" y="${y + 6}" text-anchor="middle">${svgTxt(f)}</text>` };
    const morceaux = [];
    f.split(' = ').forEach((cote, k) => {
      if (k) morceaux.push({ t: ' = ' });
      const p = cote.split(' / ');
      if (p.length === 2) morceaux.push({ num: p[0], den: p[1] }); else morceaux.push({ t: cote });
    });
    morceaux.forEach(m => { m.w = m.t !== undefined ? largeurTxt(m.t, TP) : Math.max(largeurTxt(m.num, TP), largeurTxt(m.den, TP)) + 6; });
    const w = morceaux.reduce((s, m) => s + m.w, 0);
    return { w, h: 56, svg: (x, y) => {
      let cx = x - w / 2, g = '';
      morceaux.forEach(m => {
        if (m.t !== undefined) g += `<text x="${cx + m.w / 2}" y="${y + 6}" text-anchor="middle">${svgTxt(m.t.trim())}</text>`;
        else g += `<text x="${cx + m.w / 2}" y="${y - 7}" text-anchor="middle">${svgTxt(m.num)}</text><line x1="${cx + 1}" y1="${y}" x2="${cx + m.w - 1}" y2="${y}" class="rc-barre"/><text x="${cx + m.w / 2}" y="${y + 19}" text-anchor="middle">${svgTxt(m.den)}</text>`;
        cx += m.w;
      });
      return g;
    } };
  }

  /* ============================================================
     ZONES : rectangle, nom (en haut à gauche), couleur (--orga-ram-1 à 4)
     ============================================================ */
  const ZONES = [
    { id: 'gmol', x: 16, y: 16, w: 324, h: 236, t: 'g/mol', c: 1, d: 'masse molaire : la masse ↔ la quantité de matière' },
    { id: 'reac', x: 500, y: 16, w: 324, h: 246, t: 'réaction', c: 2, d: 'proportions stœchiométriques, réactif limitant' },
    { id: 'gL', x: 16, y: 300, w: 324, h: 564, t: 'g/L', c: 3, d: 'masse volumique, densité, concentration massique, titre massique' },
    { id: 'molL', x: 500, y: 300, w: 324, h: 564, t: 'mol/L', c: 4, d: 'concentrations, dilution, ions ; volume molaire d\'un gaz (L/mol)' },
  ];

  /* ============================================================
     GRANDEURS (nœuds) : z = zone
     ============================================================ */
  const NOEUDS = [
    { id: 'n', x: 420, y: 335, s: 'n', u: 'mol', nom: 'quantité de matière', centre: true },
    { id: 'm', x: 189, y: 116, s: 'm', u: 'g', nom: 'masse', z: 'gmol' },
    { id: 'nB', x: 760, y: 126, s: 'n_{B}', u: 'mol', nom: 'quantité d\'un autre réactif', z: 'reac' },
    { id: 'Vg', x: 744, y: 438, s: 'V_{gaz}', u: 'L', nom: 'volume d\'un gaz', z: 'molL' },
    { id: 'c', x: 674, y: 532, s: 'c', u: 'mol/L', nom: 'concentration molaire', z: 'molL' },
    { id: 'ion', x: 747, y: 759, s: '[ion]', u: 'mol/L', nom: 'concentration d\'un ion', z: 'molL' },
    { id: 'dil', x: 593, y: 818, s: 'c_{fille}', u: 'mol/L', nom: 'dilution', z: 'molL' },
    { id: 'cm', x: 277, y: 604, s: 'c_{m}', u: 'g/L', nom: 'concentration massique', z: 'gL' },
    { id: 'rho', x: 85, y: 509, s: 'ρ', u: 'g/mL, g/L', nom: 'masse volumique', z: 'gL' },
    { id: 'd', x: 83, y: 658, s: 'd', u: 'sans unité', nom: 'densité', z: 'gL' },
    { id: 't', x: 166, y: 774, s: 't', u: 'sans unité', nom: 'titre massique', z: 'gL' },
  ];

  /* ============================================================
     FORMULES (liens) : f (texte SVG, f2 : deuxième ligne), html, formes,
     methodes, exemple, aToi ; p : position de la pastille sur le trait (0 à 1)
     ============================================================ */
  const LIENS = [
    { id: 'nm', a: 'n', b: 'm', p: 0.69, f: 'n = m / M', html: `n = ${fr('m', 'M')}`,
      formes: [`m = n × M`, `M = ${fr('m', 'n')}`],
      methodes: `<p>On part de la formule de base (ou on la retrouve <b>avec les unités</b> : M est en g/mol, donc M = m / n), on <b>entoure</b> la grandeur cherchée et on l'<b>isole</b>.</p><p>Sur une copie : ${i('n', 'Fe')} = ${fr(i('m', 'Fe'), i('M', 'Fe'))}.</p>`,
      exemple: demo([`${i('n', 'NaCl')} = ${fr(i('m', 'NaCl'), i('M', 'NaCl'))}`, `= ${fr('5,85', '58,5')}`, '= <span class="c">0,100 mol</span>']),
      aToi: () => [{ parties: [
        { type: 'nombre', q: 'Masse de 0,20 mol d\'eau H<sub>2</sub>O (M = 18 g/mol) :', label: `${i('m', 'H₂O')} =`, valeur: 3.6, dec: 1, unite: 'g', rel: .01,
          diag: v => (Math.abs(v - 0.2 / 18) < .001 ? 'm = n × M : on multiplie.' : null), solution: demo([`${i('n', 'H₂O')} = ${fr(`<span class="rc-entoure">${i('m', 'H₂O')}</span>`, i('M', 'H₂O'))}`, `⟺ <span class="rc-entoure">${i('m', 'H₂O')}</span> = ${i('n', 'H₂O')} × ${i('M', 'H₂O')}`, '= 0,20 × 18', '= <span class="c">3,6 g</span>']) },
        { type: 'choix', q: 'Avec les unités : M = ?', options: [o('ok', fr('m', 'n')), o('a', fr('n', 'm')), o('b', 'm × n')], bonne: 'ok',
          indices: { a: 'g/mol : des grammes divisés par des moles, donc m / n.', b: 'g/mol : des grammes <b>divisés</b> par des moles.' }, solution: '<p>M = m / n (g/mol).</p>' }] }] },
    { id: 'nreac', a: 'n', b: 'nB', p: 0.62, tag: 'proportions stœchiométriques', f: 'n_{A} / a = n_{B} / b', html: `${fr('n<sub>A</sub>', 'a')} = ${fr('n<sub>B</sub>', 'b')}`,
      formes: [`sinon : le plus petit ${fr('n<sub>i</sub>', 'a<sub>i</sub>')} donne x<sub>max</sub>`],
      methodes: `<p>Pour a A + b B → …, les réactifs sont dans les <b>proportions stœchiométriques</b> si ${fr('n<sub>A</sub>', 'a')} = ${fr('n<sub>B</sub>', 'b')} : ils sont tous épuisés à la fin.</p>
        <div class="cle"><p><b class="cle-titre">Avancement maximal x<sub>max</sub>.</b> Sinon, un réactif est limitant. Une hypothèse par réactif (nombre stœchiométrique a<sub>i</sub>) : s'il est limitant, sa quantité finale est nulle, n<sub>i</sub> − a<sub>i</sub> x<sub>max</sub> = 0, donc x<sub>max</sub> = ${fr('n<sub>i</sub>', 'a<sub>i</sub>')}. Le réactif limitant donne la <b>plus petite</b> valeur : c'est x<sub>max</sub>. Puis l'état final.</p></div>`,
      exemple: `<p>Mélange stœchiométrique : 2 H<sup>+</sup> + Mg → H<sub>2</sub> + Mg<sup>2+</sup> avec 2 mol de Mg :</p>${demo([`${fr('n<sub>H⁺</sub>', '2')} = ${fr('n<sub>Mg</sub>', '1')}`, '⟺ n<sub>H⁺</sub> = 2 × 2', '= <span class="c">4 mol</span>'])}
        <p>Réactif limitant : 2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O avec 1 mol de H<sub>2</sub> et 2 mol de O<sub>2</sub> :</p>${demo(['> si c\'est H₂ :', `x<sub>max</sub> = ${fr('1', '2')} = 0,5 mol`, '> si c\'est O₂ :', `x<sub>max</sub> = ${fr('2', '1')} = 2 mol`, '> la plus petite valeur :', 'x<sub>max</sub> = <span class="c">0,5 mol</span>, H<sub>2</sub> est le réactif limitant'])}`,
      aToi: () => [{ enonce: '<p>N<sub>2</sub> + 3 H<sub>2</sub> → 2 NH<sub>3</sub>.</p>', parties: [
        { type: 'nombre', q: 'Quelle quantité de dihydrogène faut-il pour 0,50 mol de diazote, dans les proportions stœchiométriques ?', label: 'n<sub>H₂</sub> =', valeur: 1.5, dec: 1, unite: 'mol', rel: .01,
          diag: v => (Math.abs(v - .5 / 3) < .01 ? `${fr('n<sub>H₂</sub>', '3')} = ${fr('n<sub>N₂</sub>', '1')}, donc n<sub>H₂</sub> = 3 × n<sub>N₂</sub>.` : Math.abs(v - .5) < .01 ? 'Il faut 3 H<sub>2</sub> pour 1 N<sub>2</sub>.' : null),
          solution: demo([`${fr('n<sub>H₂</sub>', '3')} = ${fr('n<sub>N₂</sub>', '1')}`, '⟺ n<sub>H₂</sub> = 3 × 0,50', '= <span class="c">1,5 mol</span>']) },
        { type: 'choix', q: 'Avec 2,0 mol de N<sub>2</sub> et 3,0 mol de H<sub>2</sub>, quel est le réactif limitant ?', options: [o('h', 'H<sub>2</sub>'), o('n', 'N<sub>2</sub>')], bonne: 'h',
          indices: { n: 'N<sub>2</sub> : 2,0 / 1 = 2,0 mol ; H<sub>2</sub> : 3,0 / 3 = 1,0 mol. La plus petite valeur l\'emporte.' }, solution: demo(['> N₂ : 2,0 / 1 = 2,0 mol', '> H₂ : 3,0 / 3 = 1,0 mol', 'H<sub>2</sub> est limitant, x<sub>max</sub> = 1,0 mol']) }] }] },
    { id: 'nV', a: 'n', b: 'Vg', p: 0.57, f: 'n = V / V_{m}', html: `n = ${fr('V', 'V<sub>m</sub>')}`,
      formes: ['V = n × V<sub>m</sub>', `V<sub>m</sub> = ${fr('V', 'n')} (L/mol)`],
      methodes: '<p>V<sub>m</sub> est en L/mol : V = n × V<sub>m</sub> (mol × L/mol = L). Le volume molaire est le même pour beaucoup de gaz : 24 L/mol à 20 °C (22,4 L/mol à 0 °C) ; voir l\'application Thermodynamique (gaz parfaits).</p>',
      exemple: demo([`${i('V', 'O₂')} = ${i('n', 'O₂')} × V<sub>m</sub>`, '= 0,050 × 24', '= <span class="c">1,2 L</span> (exercice 6)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Quantité de matière de 600 mL de dioxyde de carbone (V<sub>m</sub> = 24 L/mol) :', label: `${i('n', 'CO₂')} =`, valeur: 0.025, dec: 3, unite: `mol ${CALC}`, rel: .01,
        diag: v => (Math.abs(v - 25) < .1 ? 'V<sub>m</sub> est en L/mol : 600 mL = 0,600 L.' : Math.abs(v - 14.4) < .1 ? 'n = V / V<sub>m</sub> : on divise.' : null),
        solution: demo([`${i('n', 'CO₂')} = ${fr('V', 'V<sub>m</sub>')} = ${fr('0,600', '24')} = <span class="c">0,025 mol</span>`]) }] }] },
    { id: 'nc', a: 'n', b: 'c', p: 0.63, f: 'c = n / V_{solution}', html: `${i('c', 'espèce')} = ${fr(i('n', 'espèce'), i('V', 'solution'))}`,
      formes: [`${i('n', 'espèce')} = ${i('c', 'espèce')} × ${i('V', 'solution')}`, `${i('V', 'solution')} = ${fr(i('n', 'espèce'), i('c', 'espèce'))}`],
      methodes: '<p>c en mol/L : le volume doit être en <b>L</b>. Le volume est celui de la <b>solution</b> (indice !).</p>',
      exemple: demo([`${i('n', 'H⁺')} = ${i('c', 'H⁺')} × ${i('V', 'solution')}`, '= 2,00 × 250 × 10<sup>−3</sup>', '= <span class="c">0,500 mol</span> (exercice 4)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'On dissout 0,020 mol de soluté dans une fiole de 250 mL. Concentration ?', label: 'c =', valeur: 0.080, dec: 3, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - 0.02 / 250) < 1e-6 ? 'Le volume doit être en L : 250 mL = 0,250 L.' : Math.abs(v - 5) < .01 ? 'Tu as calculé V / n : c = n / V.' : null),
        solution: demo([`c = ${fr('n', 'V')} = ${fr('0,020', '0,250')} = <span class="c">0,080 mol/L</span>`]) }] }] },
    { id: 'cion', a: 'c', b: 'ion', p: 0.5, tag: 'dissolution', f: '[ion] = a × c', html: '[ion] = a × c<sub>soluté</sub>',
      formes: ['CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + <b>2</b> Cl<sup>−</sup>(aq)', '[Cu<sup>2+</sup>] = c ; [Cl<sup>−</sup>] = <b>2</b> × c'],
      methodes: '<p>On écrit l\'équation de dissolution (l\'eau n\'y figure pas). Un ion a pour concentration son nombre stœchiométrique × la concentration en soluté apporté. Pour un ion, on écrit [Cu<sup>2+</sup>], pas c<sub>Cu²⁺</sub>.</p>',
      exemple: demo(['Na<sub>2</sub>SO<sub>4</sub>(s) → 2 Na<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)', '> avec c = 0,21 mol/L :', '[Na<sup>+</sup>] = 2 × 0,21 = <span class="c">0,42 mol/L</span>', '[SO<sub>4</sub><sup>2−</sup>] = <span class="c">0,21 mol/L</span>']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Solution de chlorure de magnésium MgCl<sub>2</sub> à c = 0,15 mol/L. [Cl<sup>−</sup>] ?', label: '[Cl<sup>−</sup>] =', valeur: 0.30, dec: 2, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - .15) < .001 ? 'MgCl<sub>2</sub> → Mg<sup>2+</sup> + <b>2</b> Cl<sup>−</sup> : une mole de MgCl<sub>2</sub> donne deux moles de Cl<sup>−</sup>.' : null),
        solution: demo(['MgCl<sub>2</sub>(s) → Mg<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq)', '[Cl<sup>−</sup>] = 2 × 0,15 = <span class="c">0,30 mol/L</span>']) }] }] },
    { id: 'cdil', a: 'c', b: 'dil', p: 0.68, f: 'c_{mère} V_{mère}', f2: '= c_{fille} V_{fille}', html: 'c<sub>mère</sub> × V<sub>mère</sub> = c<sub>fille</sub> × V<sub>fille</sub>',
      formes: [`f = ${fr('c<sub>mère</sub>', 'c<sub>fille</sub>')} = ${fr('V<sub>fille</sub>', 'V<sub>mère</sub>')}`, `c<sub>fille</sub> = ${fr('c<sub>mère</sub>', 'f')}`],
      methodes: '<p>Deux méthodes : le facteur de dilution f (plus grand que 1), <b>ou</b> la conservation de la quantité de matière (n<sub>mère</sub> = n<sub>fille</sub>). Schéma d\'abord, avec les noms de l\'énoncé.</p>',
      exemple: demo(['10,0 mL dans une fiole de 50,0 mL :', `f = ${fr('50,0', '10,0')} = 5`, '> la concentration est divisée par 5']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'On dilue 20,0 mL d\'une solution à 0,50 mol/L dans une fiole jaugée de 100,0 mL. c<sub>fille</sub> ?', label: 'c<sub>fille</sub> =', valeur: 0.10, dec: 2, unite: 'mol/L', rel: .01,
        diag: v => (Math.abs(v - 2.5) < .01 ? 'Diluer, c\'est diminuer la concentration : c<sub>fille</sub> = c<sub>mère</sub> / f.' : null),
        solution: demo([`f = ${fr('100,0', '20,0')} = 5`, `c<sub>fille</sub> = ${fr('0,50', '5')} = <span class="c">0,10 mol/L</span>`]) }] }] },
    { id: 'mcm', a: 'm', b: 'cm', p: 0.79, f: 'c_{m} = m / V_{solution}', html: `${cm('espèce')} = ${fr(i('m', 'espèce'), i('V', 'solution'))}`,
      formes: [`${i('m', 'espèce')} = ${cm('espèce')} × ${i('V', 'solution')}`, `${i('V', 'solution')} = ${fr(i('m', 'espèce'), cm('espèce'))}`],
      methodes: '<p>Masse de l\'espèce <b>dissoute</b> par volume de <b>solution</b>. On dit aussi <b>concentration en masse</b>. Ne pas confondre avec ρ, masse de la solution par volume de solution.</p>',
      exemple: demo([`${cm()} = ${fr('m', 'V')} = ${fr('2,0', '0,500')} = <span class="c">4,0 g/L</span> (2,0 g dans 500 mL)`]),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Masse de glucose dans 250 mL de solution à 20 g/L :', label: `${i('m', 'glucose')} =`, valeur: 5.0, dec: 1, unite: 'g', rel: .01,
        diag: v => (Math.abs(v - 5000) < 1 ? '250 mL = 0,250 L (c<sub>m</sub> est en g/L).' : Math.abs(v - 0.08) < .001 ? 'm = c<sub>m</sub> × V : on multiplie.' : null),
        solution: demo([`${i('m', 'glucose')} = ${cm()} × V = 20 × 0,250 = <span class="c">5,0 g</span>`]) }] }] },
    { id: 'ccm', a: 'c', b: 'cm', p: 0.59, f: 'c_{m} = c × M', html: `${cm()} = c × M`,
      formes: [`c = ${fr(cm(), 'M')}`, `M = ${fr(cm(), 'c')}`],
      methodes: `<p>On la retrouve <b>avec les maths</b> (${cm()} = m / V = n × M / V = c × M) ou <b>avec les unités</b> (mol/L × g/mol = g/L). Moyen mnémotechnique :</p>${RC.mnemo()}<p>Pour c, on entoure c et on l'isole : c = ${cm()} / M.</p>`,
      exemple: demo([`${cm('2')} = ${i('c', '2')} × M<sub>C₁₂H₂₂O₁₁</sub>`, '= 5,0 × 10<sup>−4</sup> × 342', '≈ <span class="c">0,17 g/L</span> (exercice 3)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Sérum physiologique : 9,0 g/L de chlorure de sodium (M = 58,5 g/mol). Concentration molaire ?', label: `${i('c', 'NaCl')} =`, valeur: 9 / 58.5, dec: 2, unite: `mol/L ${CALC}`, rel: .015,
        diag: v => (Math.abs(v - 9 * 58.5) < 1 ? 'c = c<sub>m</sub> / M : avec les unités, g/L ÷ g/mol = mol/L.' : null),
        solution: demo([`${i('c', 'NaCl')} = ${fr(cm(), 'M')} = ${fr('9,0', '58,5')} ≈ <span class="c">0,15 mol/L</span>`]) }] }] },
    { id: 'mrho', a: 'm', b: 'rho', p: 0.67, f: 'ρ = m / V', html: `${i('ρ', 'espèce')} = ${fr(i('m', 'espèce'), i('V', 'espèce'))}`,
      formes: [`${i('m', 'espèce')} = ${i('ρ', 'espèce')} × ${i('V', 'espèce')}`, `${i('V', 'espèce')} = ${fr(i('m', 'espèce'), i('ρ', 'espèce'))}`],
      methodes: '<p>À connaître : ρ<sub>eau</sub> = 1 g/mL = 1 g/cm³ = 1 kg/L = 1 000 kg/m³ (g/mL = g/cm³ ; 1 m³ = 1 000 L). En physique ρ est en kg/m³, en chimie souvent en g/mL, g/L ou g/cm³.</p>',
      exemple: demo(['> 50 mL d\'éthanol, ρ = 0,79 g/mL :', `${i('m', 'éthanol')} = ${i('ρ', 'éthanol')} × ${i('V', 'éthanol')}`, '= 0,79 × 50', '= <span class="c">39,5 g</span>']),
      aToi: () => [{ parties: [
        { type: 'nombre', q: 'Masse de 200 mL d\'eau :', label: `${i('m', 'eau')} =`, valeur: 200, unite: 'g', rel: .005,
          diag: v => (Math.abs(v - .2) < .01 ? 'ρ<sub>eau</sub> = 1 g/mL et V = 200 mL : m = 200 g.' : null), solution: '<p>m = ρ × V = 1 × 200 = 200 g.</p>' },
        { type: 'choix', q: 'Une solution a une masse volumique de 1,05 g/mL. Est-ce la concentration massique du soluté ?', options: [o('oui', 'Oui'), o('non', 'Non')], bonne: 'non', melanger: false,
          indices: { oui: 'ρ est la masse de la <b>solution</b> par volume de solution ; c<sub>m</sub> est la masse de l\'espèce <b>dissoute</b> par volume de solution.' },
          solution: '<p>Non : 1,05 g/mL est la masse volumique de la solution (eau comprise), pas la concentration du soluté.</p>' }] }] },
    { id: 'rhod', a: 'rho', b: 'd', p: 0.48, f: 'd = ρ / ρ_{eau}', html: `${i('d', 'espèce')} = ${fr(i('ρ', 'espèce'), i('ρ', 'eau'))}`,
      formes: [`${i('ρ', 'espèce')} = ${i('d', 'espèce')} × ${i('ρ', 'eau')}`, 'd sans unité'],
      methodes: '<p>En pratique : d<sub>cyclohexane</sub> = 0,78, donc ρ<sub>cyclohexane</sub> = 0,78 g/mL (= 780 g/L).</p>',
      exemple: demo(['d = 0,95', '> donc ρ = 0,95 g/mL', '= <span class="c">950 g/L</span> (exercice 8)']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Acide chlorhydrique commercial : d = 1,19. Masse volumique en g/L ?', label: 'ρ =', valeur: 1190, unite: 'g/L', rel: .005,
        diag: v => (Math.abs(v - 1.19) < .01 ? '1,19 est la masse volumique en g/mL ; en g/L, multiplie par 1 000.' : null), solution: '<p>ρ = 1,19 g/mL = 1 190 g/L.</p>' }] }] },
    { id: 'mt', a: 'm', b: 't', p: 0.49, f: 't = m_{espèce} / m_{solution}', html: `t = ${fr(i('m', 'espèce'), i('m', 'solution'))}`,
      formes: [`${i('m', 'espèce')} = t × ${i('m', 'solution')}`, '28 % ⟺ t = 0,28'],
      methodes: '<p>Pourcentage de la masse de l\'espèce par rapport à la masse totale ; t sans unité (× 100 pour un pourcentage).</p>',
      exemple: demo(['dans 1 kg de solution à 28 % :', `${i('m', 'NH₃')} = 0,28 × 1 000`, '= <span class="c">280 g</span>']),
      aToi: () => [{ parties: [{ type: 'nombre', q: 'Masse de chlorure d\'hydrogène dans 200 g de solution à 37 % :', label: `${i('m', 'HCl')} =`, valeur: 74, unite: 'g', rel: .01,
        diag: v => (Math.abs(v - 7400) < 1 ? '37 % ⟺ t = 0,37.' : null), solution: demo([`${i('m', 'HCl')} = t × ${i('m', 'solution')} = 0,37 × 200 = <span class="c">74 g</span>`]) }] }] },
    { id: 'tcm', a: 't', b: 'cm', p: 0.44, methode: true, f: 'méthode', html: 'Pas de formule : la méthode avec un volume V quelconque',
      formes: [`pour un volume V : ${i('m', 'espèce')} = ${cm()} × V`, `${i('m', 'solution')} = ${i('ρ', 'solution')} × V`, `t = ${fr(i('m', 'espèce'), i('m', 'solution'))} : V se simplifie`],
      methodes: `<p>On ne retient pas de formule entre t, ${cm()} et ρ : <b>on refait la méthode à chaque fois</b>. Pour un volume V quelconque de solution, ${i('m', 'espèce')} = ${cm()} × V (ou c × V × M) et ${i('m', 'solution')} = ${i('ρ', 'solution')} × V ; on remplace dans t et V se simplifie. ${cm()} et ρ dans la même unité (g/L). Module 3.</p>`,
      exemple: `<p>Ammoniaque à 28 %, d = 0,95, M = 17 g/mol (exercice 8) :</p>${demo(['> pour un volume V de solution :', `${i('m', 'NH₃')} = t × ${i('m', 'solution')}`, `⟺ ${i('c', 'NH₃')} × V × M = t × ${i('ρ', 'solution')} × V`, '> V se simplifie :', `${i('c', 'NH₃')} = ${fr(`t × ${i('ρ', 'solution')}`, 'M')}`, `= ${fr('0,28 × 950', '17')}`, '≈ <span class="c">15,6 mol/L</span>'])}`,
      aToi: () => [{ parties: [{ type: 'choix', q: 'Pour un volume V de solution, que devient t = m<sub>espèce</sub> / m<sub>solution</sub> ?', colonne: true,
        options: [o('ok', `t = ${fr(`${cm()} × V`, 'ρ × V')} = ${fr(cm(), 'ρ')}`), o('a', `t = ${cm()} × ρ`), o('b', `t = ${fr('ρ', cm())}`)], bonne: 'ok',
        indices: { a: 'Seul V se simplifie : c<sub>m</sub> au numérateur, ρ au dénominateur.', b: 'La masse de l\'espèce (c<sub>m</sub> × V) est au numérateur.' }, solution: demo([`t = ${fr(`${cm()} × V`, `${i('ρ', 'solution')} × V`)}`, `= ${fr(cm(), i('ρ', 'solution'))}`]) },
        { type: 'nombre', q: 'Acide nitrique à 65 %, d = 1,39 : concentration massique ?', label: `${cm('HNO₃')} =`, valeur: 0.65 * 1390, dec: 0, unite: `g/L ${CALC}`, rel: .01,
          diag: v => (Math.abs(v - .65 * 1.39) < .01 ? 'ρ en g/L : 1,39 g/mL = 1 390 g/L.' : Math.abs(v - 65 * 1390) < 100 ? '65 % ⟺ t = 0,65.' : null),
          solution: demo(['> pour un volume V de solution :', `${i('m', 'HNO₃')} = t × ${i('m', 'solution')}`, `⟺ ${cm('HNO₃')} × V = t × ${i('ρ', 'solution')} × V`, '> V se simplifie :', `${cm('HNO₃')} = t × ${i('ρ', 'solution')}`, '= 0,65 × 1 390', '≈ <span class="c">904 g/L</span>']) }] }] },
  ];

  /* ---------- fiches des grandeurs (attention : seulement ρ et c_m, à ne pas confondre) ---------- */
  const CONFUSION = `Ne pas confondre deux grandeurs en g/L : ρ<sub>solution</sub> = m<sub>solution</sub> / V<sub>solution</sub> (masse de la solution) et ${cm('espèce')} = m<sub>espèce</sub> / V<sub>solution</sub> (masse de l'espèce dissoute).`;
  const FICHES = {
    n: { titre: 'n : quantité de matière', unites: 'mol (mmol : 1 mmol = 10<sup>−3</sup> mol)', indices: `${i('n', 'espèce')} : ${i('n', 'Fe')}, ${i('n', 'H⁺')}, ${i('n', 'O₂')}`, module: [2, 'module_2_cours.html'] },
    m: { titre: 'm : masse', unites: 'g (1 kg = 1 000 g ; 1 g = 1 000 mg)', indices: `${i('m', 'espèce')}, ${i('m', 'solution')}`, module: [2, 'module_2_cours.html'] },
    nB: { titre: 'n<sub>B</sub> : quantité d\'un autre réactif', unites: 'mol', indices: 'n<sub>A</sub>, n<sub>B</sub> : une par espèce de l\'équation', module: [6, 'module_6_cours.html'] },
    Vg: { titre: 'V : volume d\'un gaz', unites: 'L (1 L = 1 000 mL ; 1 m³ = 1 000 L) ; V<sub>m</sub> = 24 L/mol à 20 °C, 22,4 L/mol à 0 °C', indices: `${i('V', 'O₂')}, ${i('V', 'H₂')}`, module: [2, 'module_2_cours.html'] },
    c: { titre: 'c : concentration molaire', autre: 'concentration en quantité de matière', unites: 'mol/L (mol·L<sup>−1</sup>)', indices: `${i('c', 'espèce')} = ${i('n', 'espèce')} / ${i('V', 'solution')}`, module: [2, 'module_2_cours.html'] },
    ion: { titre: '[ion] : concentration d\'un ion', unites: 'mol/L', indices: '[Cu<sup>2+</sup>], [Cl<sup>−</sup>] (crochets, pas c<sub>Cu²⁺</sub>)', module: [5, 'module_5_cours.html'] },
    dil: { titre: 'Dilution : solution fille', unites: 'mol/L ou g/L', indices: 'c<sub>mère</sub>, V<sub>mère</sub>, c<sub>fille</sub>, V<sub>fille</sub> (ou les noms de l\'énoncé : c et c′, c<sub>0</sub> et c<sub>1</sub>…)', module: [4, 'module_4_cours.html'] },
    cm: { titre: 'c<sub>m</sub> : concentration massique', autre: 'concentration en masse', unites: 'g/L (ou g/mL)', indices: `${cm('espèce')} = ${i('m', 'espèce')} / ${i('V', 'solution')}`, attention: CONFUSION, module: [2, 'module_2_cours.html'] },
    rho: { titre: 'ρ : masse volumique', unites: 'kg/m³ (physique) ; g/L, g/mL, g/cm³ (chimie). ρ<sub>eau</sub> = 1 g/mL = 1 g/cm³ = 1 kg/L = 1 000 kg/m³', indices: `${i('ρ', 'espèce')} = ${i('m', 'espèce')} / ${i('V', 'espèce')}`, attention: CONFUSION, module: [2, 'module_2_cours.html'] },
    d: { titre: 'd : densité', unites: 'sans unité (d = 0,95 donne ρ = 0,95 g/mL = 950 g/L)', indices: `${i('d', 'espèce')} = ${i('ρ', 'espèce')} / ${i('ρ', 'eau')}`, module: [2, 'module_2_cours.html'] },
    t: { titre: 't : titre massique (pourcentage massique)', unites: 'sans unité ; en % (28 % ⟺ t = 0,28)', indices: `t = ${i('m', 'espèce')} / ${i('m', 'solution')}`, module: [3, 'module_3_cours.html'] },
  };

  /* ============================================================
     DESSIN DE LA CARTE
     ============================================================ */
  const noeud = id => NOEUDS.find(n => n.id === id);
  const zone = id => ZONES.find(z => z.id === id);
  // position et taille de la pastille d'un lien
  function pastille(l) {
    const a = noeud(l.a), b = noeud(l.b), p = l.p || .5, F = formuleSVG(l.f, l.f2, l.tag);
    return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: Math.max(64, F.w + 22), h: F.h, F };
  }
  function carteSVG(o) {
    o = o || {};
    const vus = o.vus || [], reussis = o.reussis || [];
    let g = '';
    // zones : rectangle et nom en grand, en haut à gauche
    ZONES.forEach(z => {
      g += `<g class="rc-zone rc-z${z.c}"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="24"/>
        <text x="${z.x + 18}" y="${z.y + 40}" class="rc-zone-t">${z.t}</text></g>`;
    });
    // équation générale dans la zone « réaction »
    const zr = zone('reac');
    g += `<text x="${zr.x + 18}" y="${zr.y + 74}" class="rc-zone-eq">a A + b B → c C + d D</text>`;
    // liens (traits sous les nœuds)
    LIENS.forEach(l => { const a = noeud(l.a), b = noeud(l.b); g += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="rc-lien${o.choisi === l.id ? ' choisi' : ''}"/>`; });
    // grandeurs : grandes cases, bord de la couleur de la zone
    NOEUDS.forEach(n => {
      const L = n.centre ? 124 : 108, H = n.centre ? 84 : 76, z = n.z ? zone(n.z) : null;
      g += `<g class="rc-noeud${n.centre ? ' centre' : ''}${z ? ' rc-z' + z.c : ''}${o.choisi === n.id ? ' choisi' : ''}" data-n="${n.id}"${o.statique ? '' : ` tabindex="0" role="button" aria-label="${n.nom}"`}>
        <rect x="${n.x - L / 2}" y="${n.y - H / 2}" width="${L}" height="${H}" rx="18"/>
        <text x="${n.x}" y="${n.y + (n.centre ? 8 : 6)}" class="rc-noeud-s" text-anchor="middle">${svgTxt(n.s)}</text>
        <text x="${n.x}" y="${n.y + H / 2 - 9}" class="rc-noeud-u" text-anchor="middle">${n.u}</text></g>`;
    });
    // formules : petites pastilles discrètes sur les traits
    LIENS.forEach(l => {
      const P = pastille(l);
      const etat = reussis.indexOf(l.id) !== -1 ? ' reussi' : vus.indexOf(l.id) !== -1 ? ' vu' : '';
      const nomF = (l.f + (l.f2 ? ' ' + l.f2 : '')).replace(/[_^]\{|\}/g, '');
      const txt = P.F.svg(P.x, P.y);
      g += `<g class="rc-formule-l${l.methode ? ' methode' : ''}${etat}${o.choisi === l.id ? ' choisi' : ''}" data-l="${l.id}"${o.statique ? '' : ` tabindex="0" role="button" aria-label="${l.methode ? 'Méthode : titre massique et concentration massique' : 'Formule ' + nomF}"`}>
        <rect x="${P.x - P.w / 2}" y="${P.y - P.h / 2}" width="${P.w}" height="${P.h}" rx="14"/>${txt}${etat && !o.statique ? `<text x="${P.x + P.w / 2 - 2}" y="${P.y - P.h / 2 + 6}" class="rc-coche" text-anchor="middle">✓</text>` : ''}</g>`;
    });
    return `<svg viewBox="0 0 ${LARGEUR} ${HAUTEUR}" class="rc-carte-svg" role="img" aria-label="Carte des grandeurs : la quantité de matière n au centre, quatre zones (g/mol, réaction, g/L, mol/L) reliées par les formules">${g}</svg>`;
  }

  // récapitulatif de toutes les formules (sert aussi de fiche)
  function carteRecap() {
    return `<div class="som-defile"><table class="som-tab rc-recap"><thead><tr><th>Formule de base</th><th>Grandeur isolée, méthode</th><th>Unités</th></tr></thead><tbody>
      ${LIENS.map(l => `<tr><td>${l.tag ? `<span class="rc-tag-h">${l.tag}</span><br>` : ''}<b>${l.html}</b></td><td>${l.formes.join('<br>')}</td><td>${[noeud(l.a), noeud(l.b)].map(n => `${svgHtml(n.s)} en ${n.u}`).join('<br>')}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  const svgHtml = s => String(s).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
  // description des quatre zones (accueil du panneau, fiche)
  const zonesTxt = () => `<ul class="rc-zones-l">${ZONES.map(z => `<li class="rc-z${z.c}"><b>${z.t}</b> : ${z.d}</li>`).join('')}</ul>`;

  /* ============================================================
     LA PAGE
     ============================================================ */
  function lire() { try { return Object.assign({ vus: [], reussis: [] }, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) { return { vus: [], reussis: [] }; } }
  function ecrire(et) { try { localStorage.setItem(CLE, JSON.stringify(et)); } catch (e) { /* stockage indisponible */ } }

  function carte(zoneP) {
    const et = lire();
    let choisi = null, zoom = matchMedia('(max-width: 1239px)').matches ? .85 : 1;
    zoneP.innerHTML = `<div class="rc-carte">
      <div class="er-card rc-carte-tete"><div class="rc-carte-titre"><span class="er-badge">MODULE 1 · COURS</span><h2 class="er-titre">Carte des grandeurs</h2></div>
        <p class="rc-carte-compte" data-a="compte"></p></div>
      <div class="rc-carte-corps">
        <div class="er-card rc-carte-scene">
          <div class="rc-carte-zoom"><button type="button" class="btn-small" data-z="-1" aria-label="Dézoomer">−</button><button type="button" class="btn-small" data-z="1" aria-label="Zoomer">+</button></div>
          <div class="rc-carte-cadre" data-a="cadre"></div>
        </div>
        <aside class="er-card rc-carte-panneau" data-a="panneau" aria-live="polite"></aside>
      </div></div>`;
    const $ = a => zoneP.querySelector(`[data-a="${a}"]`);
    const cadre = $('cadre'), pan = $('panneau');
    const mq = matchMedia('(max-width: 1239px)');      // en dessous, le panneau passe sous la carte (même largeur dans rc.css)

    function dessiner() {
      cadre.innerHTML = carteSVG({ vus: et.vus, reussis: et.reussis, choisi });
      const svg = cadre.querySelector('svg');
      if (mq.matches) svg.style.width = (720 * zoom) + 'px'; else svg.style.width = '';
      cadre.querySelectorAll('[data-n]').forEach(g => activer(g, () => ouvrirNoeud(g.dataset.n)));
      cadre.querySelectorAll('[data-l]').forEach(g => activer(g, () => ouvrirLien(g.dataset.l)));
      $('compte').innerHTML = `<b>${et.vus.length} / ${LIENS.length}</b> formules vues`;
    }
    function activer(g, f) {
      g.addEventListener('click', f);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    }
    // sur téléphone, après un choix, le panneau (sous la carte) est amené à l'écran
    function montrerPanneau() { if (mq.matches) setTimeout(() => pan.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); else pan.scrollTop = 0; }
    function accueilPanneau() {
      pan.innerHTML = `<p class="rc-p-t">Touche une <b>grandeur</b> (case) pour ses unités et ses indices, ou une <b>formule</b> (pastille sur un trait) pour la grandeur isolée, un exemple et un « À toi ».</p>
        <p>Au centre : la quantité de matière n. Quatre zones :</p>${zonesTxt()}
        <div class="cle"><p><b class="cle-titre">Sur une copie, mettre des indices.</b> ρ<sub>espèce</sub> = m<sub>espèce</sub> / V<sub>espèce</sub> ; c<sub>espèce</sub> = n<sub>espèce</sub> / V<sub>solution</sub>.</p></div>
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
      const F = FICHES[id];
      const liens = LIENS.filter(l => l.a === id || l.b === id);
      pan.innerHTML = `<p class="rc-p-kick">Grandeur</p><h3 class="cours-titre">${F.titre}</h3>
        ${F.autre ? `<p><b>Autre nom</b> (énoncés, programme) : ${F.autre}</p>` : ''}
        <p><b>Unités</b> : ${F.unites}</p>
        <p><b>Indices à écrire</b> : ${F.indices}</p>
        ${F.attention ? `<div class="callout-danger rc-piege"><p><b>Attention.</b> ${F.attention}</p></div>` : ''}
        <p><b>Formules</b> : ${liens.map(l => `<button type="button" class="rc-lienf" data-go="${l.id}">${l.methode ? 'méthode (titre massique)' : (l.tag ? l.tag + ' : ' : '') + l.html}</button>`).join(' ')}</p>
        <p class="rc-p-mod">S'entraîner : <a href="${F.module[1]}">module ${F.module[0]}</a></p>
        <div class="er-actions"><button type="button" class="btn-small" data-a="retour">← Toute la carte</button></div>`;
      pan.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => ouvrirLien(b.dataset.go); });
      $('retour').onclick = () => { choisi = null; dessiner(); accueilPanneau(); };
      montrerPanneau();
    }
    function ouvrirLien(id) {
      choisi = id;
      if (et.vus.indexOf(id) === -1) { et.vus.push(id); ecrire(et); }
      dessiner();
      const l = LIENS.find(x => x.id === id);
      pan.innerHTML = `<p class="rc-p-kick">${l.methode ? 'Méthode' : 'Formule'} · ${noeud(l.a).nom} ↔ ${noeud(l.b).nom}</p>
        ${l.tag ? `<p class="rc-tag-p">${l.tag}</p>` : ''}<p class="rc-formule">${l.html}</p>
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
    zoneP.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { zoom = Math.max(.6, Math.min(2, zoom + (+b.dataset.z) * .25)); dessiner(); }; });
    dessiner(); accueilPanneau();
    // sur téléphone, la carte s'ouvre centrée sur n
    if (mq.matches) setTimeout(() => { cadre.scrollLeft = (cadre.scrollWidth - cadre.clientWidth) / 2; }, 0);
    if (mq.addEventListener) mq.addEventListener('change', dessiner); else mq.addListener(dessiner);
  }

  Object.assign(RC, { carte, carteSVG, carteRecap, carteZones: zonesTxt, LIENS_CARTE: LIENS });
})();
