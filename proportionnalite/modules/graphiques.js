/* ============================================================
   Module 3 : représentation graphique
     PT.serieGraphiques()   → 10 questions : reconnaître un graphique, classer, premier coefficient
     PT.serieCoefficients() → 10 coefficients à construire à partir de deux points lus
   Contexte : x et y (s : symbole, u : unité), pas : couples [pas de x, pas de y] réalistes,
   k : nom du coefficient. La droite passe par les nœuds du quadrillage.
   ============================================================ */
(function () {
  'use strict';
  const { fmt, hasard, melanger, entre } = COURS;
  const net = x => +x.toPrecision(6);

  const CONTEXTES = [
    { texte: 'On mesure la masse m et le volume V de plusieurs échantillons d\'un liquide.', x: { s: 'V', u: 'mL' }, y: { s: 'm', u: 'g' }, pas: [[2, 2], [5, 4], [4, 5]], k: 'la masse volumique du liquide' },
    { texte: 'On relève la distance d parcourue par un mobile à vitesse constante et la durée t.', x: { s: 't', u: 's' }, y: { s: 'd', u: 'm' }, pas: [[1, 4], [2, 10], [5, 30]], k: 'la vitesse' },
    { texte: 'On mesure la tension U aux bornes d\'un conducteur ohmique et l\'intensité I.', x: { s: 'I', u: 'A' }, y: { s: 'U', u: 'V' }, pas: [[1, 5], [0.5, 4], [0.2, 3]], k: 'la résistance (1 V/A = 1 Ω)' },
    { texte: 'On mesure la masse m et la quantité de matière n de plusieurs échantillons d\'une espèce chimique.', x: { s: 'n', u: 'mol' }, y: { s: 'm', u: 'g' }, pas: [[1, 18], [0.5, 22], [0.5, 20]], k: 'la masse molaire' },
    { texte: 'On mesure la force F exercée par un ressort et son allongement x.', x: { s: 'x', u: 'cm' }, y: { s: 'F', u: 'N' }, pas: [[2, 5], [5, 2], [4, 6]], k: 'la raideur du ressort' },
    { texte: 'On mesure la masse m de sucre dans différents volumes V d\'une même solution.', x: { s: 'V', u: 'L' }, y: { s: 'm', u: 'g' }, pas: [[0.4, 5], [0.5, 10], [0.2, 3]], k: 'la concentration en masse' },
    { texte: 'On mesure l\'énergie E reçue d\'une source de puissance constante et la durée t.', x: { s: 't', u: 's' }, y: { s: 'E', u: 'J' }, pas: [[2, 15], [5, 100], [10, 600]], k: 'la puissance (1 J/s = 1 W)' },
    { texte: 'On mesure le poids P et la masse m de plusieurs objets.', x: { s: 'm', u: 'kg' }, y: { s: 'P', u: 'N' }, pas: [[1, 9.8], [0.5, 4.9]], k: 'l\'intensité de la pesanteur g', r1: true },
    { texte: 'On mesure la puissance P reçue par des panneaux solaires de surface S.', x: { s: 'S', u: 'm²' }, y: { s: 'P', u: 'W' }, pas: [[1, 400], [2, 900], [0.5, 300]], k: 'l\'éclairement' },
    { texte: 'On relève le prix de l\'électricité (hors abonnement) et l\'énergie E consommée.', x: { s: 'E', u: 'kWh' }, y: { s: 'prix', u: '€' }, pas: [[10, 2], [100, 25]], k: 'le prix d\'un kilowattheure', r1: true },
    { texte: 'On relève la distance d parcourue par un son et la durée t du trajet.', x: { s: 't', u: 's' }, y: { s: 'd', u: 'm' }, pas: [[1, 340], [0.5, 170]], k: 'la célérité du son', r1: true },
    { texte: 'On relève l\'énergie E stockée par des batteries du même type et leur masse m.', x: { s: 'm', u: 'kg' }, y: { s: 'E', u: 'Wh' }, pas: [[0.5, 100], [0.2, 30], [1, 180]], k: 'l\'énergie massique' },
  ];
  const axe = g => `${g.s} (${g.u})`;

  // droite passant par l'origine : r carreaux verticaux pour 1 carreau horizontal
  function droite(c, sansOrigine) {
    const [px, py] = hasard(c.pas), r = c.r1 ? 1 : hasard([1, 1, 2, 0.5]);
    const i = sansOrigine ? hasard([3, 4]) : r === 0.5 ? 4 : r === 2 ? hasard([2, 3]) : hasard([3, 4]);     // abscisse de B, en carreaux
    const x = n => net(n * px), y = n => net(n * r * py);
    if (!sansOrigine) return { B: [x(i), y(i)], A: [0, 0],
      graphe: { xMax: x(i + 1), yMax: net((i * r + 1) * py), nx: i + 1, ny: i * r + 1, xLabel: axe(c.x), yLabel: axe(c.y), k: r * py / px, intercept: 0, showPoints: true, pointA: [0, 0], pointB: [x(i), y(i)] } };
    // les axes commencent à 2 carreaux de l'origine (pentes entières seulement)
    const R = r === 0.5 ? 1 : r, a = 3, b = a + i - 1, X = n => net(n * px), Y = n => net(n * R * py);
    return { A: [X(a), Y(a)], B: [X(b), Y(b)],
      graphe: { xMin: X(2), xMax: X(b + 1), yMin: Y(2), yMax: Y(b + 1), nx: b - 1, ny: b - 1, xLabel: axe(c.x), yLabel: axe(c.y), k: R * py / px, intercept: 0, showPoints: true, pointA: [X(a), Y(a)], pointB: [X(b), Y(b)] } };
  }
  const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
  const quotient = (n, d, u) => { const v = n / d, r = +v.toPrecision(3); return `${Math.abs(v - r) < 1e-9 * v ? '=' : '≈'} ${fmt(r)} ${u}`; };

  /* ---------- Coefficient directeur : deux étiquettes à placer ---------- */
  function coefficient(c, o) {
    o = o || {};
    const g = droite(c, o.sansOrigine), [ax, ay] = g.A, [bx, by] = g.B, uk = `${c.y.u}/${c.x.u}`;
    const dx = net(bx - ax), dy = net(by - ay), num = o.sansOrigine ? dy : by, den = o.sansOrigine ? dx : bx;
    const nomN = o.sansOrigine ? `Δ${c.y.s} = ` : '', nomD = o.sansOrigine ? `Δ${c.x.s} = ` : '';
    const et = (id, v, u, pre, indice) => ({ id, label: `${pre || ''}${fmt(v)} ${u}`, valeur: v, unite: u, indice });
    const E = [et('n', num, c.y.u, nomN), et('d', den, c.x.u, nomD)];
    const pieges = o.sansOrigine
      ? [et('x1', by, c.y.u, '', `« ${fmt(by)} ${c.y.u} » est la valeur au point B. L'origine n'est pas sur le graphique : utilise la <b>variation</b> entre A et B.`), et('x2', bx, c.x.u, '', `« ${fmt(bx)} ${c.x.u} » est la valeur au point B. Utilise la <b>variation</b> entre A et B.`)]
      : [et('x1', g.graphe.yMax, c.y.u, '', `« ${fmt(g.graphe.yMax)} ${c.y.u} » est le bout de l'axe : lis l'ordonnée du point B.`), et('x2', g.graphe.xMax, c.x.u, '', `« ${fmt(g.graphe.xMax)} ${c.x.u} » est le bout de l'axe : lis l'abscisse du point B.`)];
    pieges.forEach(p => { if (!E.some(e => e.label === p.label)) E.push(p); });
    const parties = [ptPartieGlisser({
      q: o.sansOrigine ? 'Construis le calcul du coefficient directeur k avec les variations entre A et B.' : 'Construis le calcul du coefficient directeur k avec le point B.', etiquettes: E,
      cases: { haut: ['n'], bas: ['d'] }, direct: [{ nom: 'k', num: 'haut', den: 'bas' }],
      html: (cv, res) => `<div class="pt-formule"><span>k =</span><span class="pt-frac"><span class="pt-frac-num">${cv('haut')}</span><span class="pt-frac-line"></span><span class="pt-frac-den">${cv('bas')}</span></span> = ${res('k')}</div>`,
      diag: (pl, e) => { const p = Object.keys(pl).map(n => e[pl[n]]).find(z => z && z.indice); return p ? p.indice : `Tu as inversé le quotient : le coefficient directeur est la grandeur verticale (${c.y.s}) divisée par la grandeur horizontale (${c.x.s}).`; },
      solution: `${o.sansOrigine ? `<p class="crs-calc">Δ${c.y.s} = ${fmt(by)} − ${fmt(ay)} = ${fmt(dy)} ${c.y.u}</p><p class="crs-calc">Δ${c.x.s} = ${fmt(bx)} − ${fmt(ax)} = ${fmt(dx)} ${c.x.u}</p>` : ''}<p class="crs-calc">k = ${fr(o.sansOrigine ? `Δ${c.y.s}` : c.y.s, o.sansOrigine ? `Δ${c.x.s}` : c.x.s)} = ${fr(fmt(num), fmt(den))} ${quotient(num, den, uk)}</p>` })];
    if (o.unite) parties.unshift({ type: 'choix', q: 'Quelle est l\'unité du coefficient directeur ?', bonne: 'ok',
      options: [{ id: 'ok', label: uk }, { id: 'inv', label: `${c.x.u}/${c.y.u}` }, { id: 'y', label: c.y.u }, { id: 'x', label: c.x.u }],
      indices: { inv: `Le coefficient directeur est ${c.y.s} divisé par ${c.x.s} : les unités se divisent dans le même ordre.`, y: `C'est l'unité de ${c.y.s} seulement : le coefficient est un quotient.`, x: `C'est l'unité de ${c.x.s} seulement : le coefficient est un quotient.` },
      solution: `<p>${c.y.s} (en ${c.y.u}) divisé par ${c.x.s} (en ${c.x.u}) : l'unité est ${uk}.</p>` });
    return { theme: 'Coefficient directeur', contexte: c, g, parties, bilan: `Ce coefficient, c'est <b>${c.k}</b>.`,
      enonce: `<p>${c.texte} On trace ${c.y.s} en fonction de ${c.x.s}.</p>${ptGraphSvg(g.graphe)}<p>${o.sansOrigine ? `Le graphique ne montre pas l'origine, mais ${c.y.s} et ${c.x.s} sont proportionnelles.` : `La droite passe par l'origine : ${c.y.s} et ${c.x.s} sont proportionnelles.`}</p>` };
  }

  /* ---------- Reconnaître un graphique ---------- */
  const OPT = [{ id: 'oui', label: 'oui : proportionnalité' }, { id: 'affine', label: 'non : droite qui ne passe pas par l\'origine' }, { id: 'courbe', label: 'non : ce n\'est pas une droite' }];
  const G = {
    oui: () => hasard([['Distance et durée, à vitesse constante', 't (s)', 'd (m)', 20], ['Tension et intensité', 'I (A)', 'U (V)', 12], ['Masse et volume d\'un liquide', 'V (mL)', 'm (g)', 10], ['Poids et masse', 'm (kg)', 'P (N)', 100]].map(([titre, xLabel, yLabel, yMax]) => ({
      titre, sorte: 'oui', graphe: { xMax: 10, yMax, nx: 5, ny: 5, xLabel, yLabel, k: yMax * entre(45, 95) / 1000, intercept: 0 } }))),
    affine: () => hasard([['Prix d\'une course de taxi et distance', 'd (km)', 'prix (€)', 25, 1], ['Longueur d\'un ressort et masse accrochée', 'm (kg)', 'L (cm)', 20, 1], ['Facture d\'électricité et énergie', 'E (kWh)', 'prix (€)', 50, 1], ['Niveau d\'un réservoir qui se vide', 't (min)', 'h (cm)', 20, -1]].map(([titre, xLabel, yLabel, yMax, s]) => ({
      titre, sorte: 'affine', graphe: { xMax: 10, yMax, nx: 5, ny: 5, xLabel, yLabel, k: s * yMax * entre(35, 60) / 1000, intercept: yMax * (s > 0 ? entre(20, 35) : entre(75, 95)) / 100 } }))),
    courbe: () => hasard([['Énergie cinétique et vitesse', 'v (m/s)', 'Ec (J)', x => x * x / 100], ['Période d\'un pendule et longueur', 'L (cm)', 'T (s)', x => Math.sqrt(x / 10) * 0.9], ['Distance de chute et durée', 't (s)', 'd (m)', x => x * x / 110], ['Noyaux radioactifs restants et durée', 't (h)', 'N', x => 0.95 * Math.pow(2, -x / 2.5)]].map(([titre, xLabel, yLabel, f]) => ({
      titre, sorte: 'courbe', graphe: { xMax: 10, yMax: 100, nx: 5, ny: 5, xLabel, yLabel, curved: true, curveFn: x => 100 * f(x) } }))),
  };
  const POURQUOI = { oui: 'une droite qui passe par l\'origine : proportionnalité.', affine: 'une droite, mais elle ne passe pas par l\'origine : pas de proportionnalité.', courbe: 'une courbe, pas une droite : pas de proportionnalité.' };
  function reconnaitre(sorte) {
    const g = G[sorte]();
    return { theme: 'Reconnaître un graphique', enonce: `<p>${g.titre}</p>${ptGraphSvg(g.graphe)}`,
      parties: [{ type: 'choix', colonne: true, melanger: false, q: 'Ce graphique représente-t-il une proportionnalité ?', options: OPT, bonne: sorte,
        indices: { oui: sorte === 'affine' ? 'C\'est bien une droite. Regarde où elle coupe l\'axe vertical.' : 'Pose une règle sur le tracé : est-ce une droite ?',
          affine: sorte === 'oui' ? 'Regarde la valeur de y quand x = 0.' : 'Pose une règle sur le tracé : est-ce une droite ?', courbe: 'Pose une règle sur le tracé : c\'est une droite.' },
        solution: `<p>C'est ${POURQUOI[sorte]}</p>` }] };
  }
  function classer() {
    const l = [G.oui(), G.oui(), G.affine(), G.courbe()];
    while (l[1].titre === l[0].titre) l[1] = G.oui();
    return { theme: 'Classer des graphiques', parties: [PT.partieTri({ q: 'Range chaque graphique dans le bon panier.', paniers: [{ id: 'oui', label: 'Proportionnelle' }, { id: 'non', label: 'Non proportionnelle' }],
      cartes: l.map(g => ({ html: ptGraphSvg(Object.assign({ mini: true }, g.graphe)), bon: g.sorte === 'oui' ? 'oui' : 'non', ex: `${g.titre} : ${POURQUOI[g.sorte]}` })), indice: 'Une proportionnalité : une <b>droite</b> qui passe par l\'<b>origine</b>. Vérifie les deux.' })] };
  }
  const choix = (q, bonne, faux, solution) => ({ theme: 'Le coefficient directeur', parties: [{ type: 'choix', colonne: true, q, bonne: 'ok', options: [{ id: 'ok', label: bonne }, ...faux.map((f, i) => ({ id: 'f' + i, label: f[0] }))],
    indices: Object.fromEntries(faux.map((f, i) => ['f' + i, f[1]])), solution: `<p>${solution}</p>` }] });
  const QCM = [
    () => choix('Quel graphique représente une proportionnalité directe ?', 'Une droite qui passe par l\'origine', [['N\'importe quelle droite', 'Le prix d\'un taxi donne une droite, mais il y a un prix de départ.'], ['Une courbe qui monte', 'L\'aire d\'un carré augmente avec son côté, sans être proportionnelle.'], ['Une droite qui descend', 'Si une grandeur double, l\'autre doit doubler aussi.']], 'Il faut une droite, et elle doit passer par l\'origine (0 ; 0).'),
    () => choix('L\'origine n\'est pas visible sur le graphique. Comment calcule-t-on le coefficient directeur ?', 'Avec deux points A et B : Δy / Δx', [['Avec les coordonnées de B : y / x', 'Sans voir l\'origine, on ne sait pas si la droite y passe : il faut deux points.'], ['Avec Δx / Δy', 'La variation verticale est au numérateur.'], ['Avec les valeurs au bout des axes', 'Le bout des axes n\'est pas sur la droite.']], 'On choisit deux points A et B éloignés sur la droite : k = Δy / Δx.'),
    () => choix('Deux droites passent par l\'origine sur le même graphique. La plus inclinée a :', 'le plus grand coefficient directeur', [['le plus petit coefficient directeur', 'Pour un même x, compare les valeurs de y.'], ['le même coefficient directeur', 'Pour un même x, les deux y sont différents, donc y / x aussi.'], ['un coefficient directeur nul', 'Un coefficient nul donne une droite horizontale.']], 'Pour un même x, y est plus grand, donc k = y / x aussi.'),
  ];

  PT.serieGraphiques = () => {
    const c = melanger(CONTEXTES), q = melanger(QCM), r = melanger(['oui', 'affine', 'courbe', hasard(['oui', 'affine'])]);
    return [q[0](), reconnaitre(r[0]), reconnaitre(r[1]), coefficient(c[0]), classer(), reconnaitre(r[2]), coefficient(c[1], { unite: true }), q[1](), coefficient(c[2], { sansOrigine: true }), reconnaitre(r[3])];
  };
  PT.serieCoefficients = () => {
    const c = melanger(CONTEXTES);
    return c.slice(0, 10).map((x, i) => coefficient(x, { unite: i === 1 || i === 5 || i === 8, sansOrigine: i === 3 || i === 7 }));
  };
  PT.graphiques = { CONTEXTES, coefficient, reconnaitre, classer, QCM };
})();
