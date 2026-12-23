/* ============================================================
   Module 1 : questions « directe, inverse ou aucune des deux ? »
     PT.serieReconnaitre(niveau) → 10 questions (niveau 1 : vérification, 2 : entraînement)
       6 situations, 2 tableaux de valeurs tirés au hasard, 2 classements de 4 situations.
   Chaque situation : t (texte), b (réponse : 'directe' | 'inverse' | 'aucune'),
   ex (explication : le rapport ou le produit constant, ou un contre-exemple chiffré).
   ============================================================ */
(function () {
  'use strict';
  const { fmt, hasard, melanger } = COURS;

  const NOMS = { directe: 'Proportionnalité directe', inverse: 'Proportionnalité inverse', aucune: 'Aucune des deux' };
  const OPTIONS = Object.keys(NOMS).map(id => ({ id, label: NOMS[id] }));
  const PANIERS = [{ id: 'directe', label: 'Directe' }, { id: 'inverse', label: 'Inverse' }, { id: 'aucune', label: 'Aucune' }];
  const INDICE = 'Imagine que la première grandeur double. L\'autre double aussi : directe. Elle est divisée par 2 : inverse. Autre chose : aucune des deux.';

  const VERIFICATION = [
    { t: 'Une voiture roule à vitesse constante : la distance parcourue et la durée du trajet.', b: 'directe', ex: 'le rapport d / t est constant, c\'est la vitesse. Durée doublée, distance doublée.' },
    { t: 'La masse d\'un objet est fixée : sa masse volumique et son volume.', b: 'inverse', ex: 'le produit ρ × V est constant, c\'est la masse. Volume doublé, masse volumique divisée par 2.' },
    { t: 'Une baignoire se remplit à débit constant : le volume d\'eau versé et la durée de remplissage.', b: 'directe', ex: 'le rapport V / t est constant, c\'est le débit.' },
    { t: 'Un conducteur ohmique de résistance fixée : la tension à ses bornes et l\'intensité qui le traverse.', b: 'directe', ex: 'le rapport U / I est constant, c\'est la résistance R.' },
    { t: 'Le prix d\'une course de taxi (prise en charge fixe + prix au km) et la distance parcourue.', b: 'aucune', ex: 'avec 3 € de prise en charge et 2 € par km, 5 km coûtent 13 € et 10 km coûtent 23 €, pas 26 €.' },
    { t: 'Le poids d\'un objet et sa masse, à un endroit donné (P = m × g, avec g fixé).', b: 'directe', ex: 'le rapport P / m est constant, c\'est g.' },
    { t: 'Une pompe refoule de l\'eau à débit constant : le volume d\'eau pompé et la durée de fonctionnement.', b: 'directe', ex: 'le rapport V / t est constant : deux fois plus de temps, deux fois plus d\'eau.' },
    { t: 'L\'aire d\'un carré et la longueur de son côté.', b: 'aucune', ex: 'un côté de 2 cm donne une aire de 4 cm² ; un côté de 4 cm donne 16 cm², pas 8 cm².' },
    { t: 'Un gaz à pression et température fixées : son volume et sa quantité de matière.', b: 'directe', ex: 'deux fois plus de gaz occupe deux fois plus de place : V / n est constant.' },
    { t: 'La durée pour vider un réservoir et le nombre de pompes identiques utilisées en même temps.', b: 'inverse', ex: 'nombre de pompes × durée est constant : deux fois plus de pompes, deux fois moins de temps.' },
    { t: 'La période d\'un pendule et sa longueur (longueur doublée : période multipliée par 1,41 environ).', b: 'aucune', ex: 'quand la longueur est multipliée par 2, la période n\'est multipliée que par √2 ≈ 1,41.' },
    { t: 'L\'énergie totale disponible (en Wh) dans des piles identiques et le nombre de piles.', b: 'directe', ex: 'chaque pile apporte la même énergie : énergie / nombre de piles est constant.' },
    { t: 'L\'énergie cinétique d\'un objet de masse fixée et sa vitesse (Ec = ½ × m × v²).', b: 'aucune', ex: 'à cause du carré, une vitesse doublée donne une énergie cinétique multipliée par 4.' },
    { t: 'L\'énergie d\'un photon et la fréquence de l\'onde (E = h × f, avec h constante).', b: 'directe', ex: 'le rapport E / f est constant, c\'est la constante de Planck h.' },
    { t: 'Un trajet de distance fixée : la durée du trajet et la vitesse moyenne.', b: 'inverse', ex: 'le produit v × t est constant, c\'est la distance. Vitesse doublée, durée divisée par 2.' },
    { t: 'Un gaz à température fixée : sa pression et le volume qu\'il occupe.', b: 'inverse', ex: 'le produit P × V est constant : volume divisé par 2, pression multipliée par 2.' },
    { t: 'La taille d\'un enfant et son âge.', b: 'aucune', ex: 'un enfant de 5 ans mesure environ 1,10 m ; à 10 ans il mesure environ 1,40 m, pas 2,20 m.' },
    { t: 'On partage une bouteille de 1,5 L : le volume de chaque part et le nombre de parts égales.', b: 'inverse', ex: 'volume d\'une part × nombre de parts est constant, c\'est 1,5 L.' },
  ];

  const ENTRAINEMENT = [
    { t: 'À vitesse de rotation constante : le nombre de tours effectués par une roue et la durée écoulée.', b: 'directe', ex: 'nombre de tours / durée est constant, c\'est la vitesse de rotation.' },
    { t: 'Le prix total d\'une facture d\'électricité (abonnement fixe + prix au kWh) et l\'énergie consommée.', b: 'aucune', ex: 'avec 15 € d\'abonnement et 0,20 € par kWh, 100 kWh coûtent 35 € et 200 kWh coûtent 55 €, pas 70 €.' },
    { t: 'À intensité fixée : la tension aux bornes d\'un conducteur ohmique et sa résistance (U = R × I).', b: 'directe', ex: 'le rapport U / R est constant, c\'est l\'intensité I.' },
    { t: 'À aire fixée : la pression sur une surface et la force appliquée (P = F / S).', b: 'directe', ex: 'le rapport F / P est constant, c\'est l\'aire S. Force doublée, pression doublée.' },
    { t: 'À force fixée : la pression exercée et l\'aire de la surface de contact (P = F / S).', b: 'inverse', ex: 'le produit P × S est constant, c\'est la force. Aire doublée, pression divisée par 2.' },
    { t: 'La masse d\'un échantillon d\'une espèce pure et sa quantité de matière.', b: 'directe', ex: 'le rapport m / n est constant, c\'est la masse molaire M.' },
    { t: 'L\'échelle d\'une carte : la distance réelle et la distance mesurée sur la carte.', b: 'directe', ex: 'le rapport des deux distances est constant : c\'est ce que donne l\'échelle.' },
    { t: 'À distance fixée : la durée du trajet et la vitesse moyenne.', b: 'inverse', ex: 'le produit v × t est constant, c\'est la distance.' },
    { t: 'La distance de freinage d\'une voiture et sa vitesse au début du freinage.', b: 'aucune', ex: 'elle dépend du carré de la vitesse : vitesse doublée, distance de freinage multipliée par 4.' },
    { t: 'L\'énergie totale d\'un système est fixée : son énergie cinétique et son énergie potentielle.', b: 'aucune', ex: 'c\'est leur somme qui est constante. Pour 10 J au total : 2 J et 8 J, puis 4 J et 6 J ; ni le rapport ni le produit n\'est constant.' },
    { t: 'La chaleur reçue par un corps et sa variation de température, à masse et matériau fixés.', b: 'directe', ex: 'le rapport Q / Δθ est constant : il vaut m × c.' },
    { t: 'La température d\'une eau chauffée à puissance constante (20 °C au départ) et la durée de chauffage.', b: 'aucune', ex: 'elle part de 20 °C : si elle passe à 30 °C en 1 min, elle est à 40 °C en 2 min, pas à 60 °C. C\'est l\'élévation de température qui est proportionnelle à la durée.' },
    { t: 'Un appareil de puissance fixée : l\'énergie consommée (en Wh) et la durée de fonctionnement.', b: 'directe', ex: 'le rapport E / t est constant, c\'est la puissance.' },
    { t: 'La fréquence d\'une onde et sa longueur d\'onde, à célérité fixée.', b: 'inverse', ex: 'le produit λ × f est constant, c\'est la célérité.' },
    { t: 'À champ magnétique fixé : la force de Laplace subie par un fil et l\'intensité qui le traverse (F = B × I × L).', b: 'directe', ex: 'le rapport F / I est constant : il vaut B × L.' },
    { t: 'La durée d\'une chute libre et la hauteur de chute (h = ½ × g × t²).', b: 'aucune', ex: 'une durée doublée correspond à une hauteur multipliée par 4.' },
    { t: 'La puissance reçue par un panneau photovoltaïque et sa surface, à éclairement fixé (en W/m²).', b: 'directe', ex: 'le rapport P / S est constant, c\'est l\'éclairement.' },
    { t: 'Le nombre de noyaux radioactifs restants et le temps écoulé.', b: 'aucune', ex: 'il est divisé par 2 à chaque demi-vie : 1 000, puis 500, puis 250. Ni le rapport ni le produit n\'est constant.' },
    { t: 'Des résistances identiques en parallèle, en nombre fixé : l\'intensité totale et l\'intensité dans une branche.', b: 'directe', ex: 'le rapport des deux intensités est constant, c\'est le nombre de branches.' },
    { t: 'Le temps mis pour vider une piscine à débit fixé et le volume à évacuer.', b: 'directe', ex: 'le rapport V / t est constant, c\'est le débit.' },
    { t: 'Le travail d\'une force et la valeur de cette force, pour un déplacement fixé (W = F × d).', b: 'directe', ex: 'le rapport W / F est constant, c\'est la distance d.' },
    { t: 'À énergie fixée : la durée de fonctionnement d\'une batterie et la puissance de l\'appareil alimenté.', b: 'inverse', ex: 'le produit P × t est constant, c\'est l\'énergie de la batterie.' },
  ];

  /* ---------- Une situation écrite ---------- */
  const situation = s => ({
    theme: 'Directe, inverse ou aucune ?', enonce: `<p>${s.t}</p>`,
    parties: [{ type: 'choix', q: 'Ces deux grandeurs sont liées par :', options: OPTIONS, melanger: false, bonne: s.b, indice: INDICE, solution: `<p><b>${NOMS[s.b]}</b> : ${s.ex}</p>` }],
  });

  /* ---------- Un tableau de trois mesures (valeurs tirées au hasard) ---------- */
  const GRANDEURS = {
    directe: [{ x: 'I (A)', y: 'U (V)', k: [4, 6, 12, 15], xs: [[0.5, 1, 2], [1, 2, 5], [0.2, 0.5, 1]] }, { x: 't (s)', y: 'd (m)', k: [3, 5, 12], xs: [[2, 4, 10], [5, 10, 15]] }, { x: 'V (mL)', y: 'm (g)', k: [0.8, 1.2, 2.5], xs: [[10, 20, 50], [20, 40, 100]] }],
    inverse: [{ x: 'V (L)', y: 'P (bar)', k: [12, 24], xs: [[2, 3, 4], [2, 4, 6]] }, { x: 'v (km/h)', y: 't (h)', k: [120, 240], xs: [[20, 40, 60], [30, 40, 80]] }, { x: 'Nombre de pompes', y: 't (h)', k: [12, 24, 36], xs: [[1, 2, 4], [2, 3, 6]] }],
    affine: [{ x: 'd (km)', y: 'Prix (€)', k: [1.5, 2], b: [3, 4], xs: [[2, 4, 10], [5, 10, 20]] }, { x: 't (min)', y: 'θ (°C)', k: [5, 8], b: [20], xs: [[1, 2, 4], [2, 4, 6]] }],
    carre: [{ x: 'v (m/s)', y: 'Ec (J)', k: [0.5, 2, 5], xs: [[1, 2, 4], [2, 4, 6]] }, { x: 'Côté (cm)', y: 'Aire (cm²)', k: [1], xs: [[2, 4, 6], [3, 5, 10]] }],
  };
  function tableau(sorte) {
    const g = hasard(GRANDEURS[sorte]), k = hasard(g.k), b = g.b ? hasard(g.b) : 0, xs = hasard(g.xs);
    const f = x => +(sorte === 'inverse' ? k / x : sorte === 'carre' ? k * x * x : k * x + b).toPrecision(6);
    const ys = xs.map(f), bonne = sorte === 'directe' || sorte === 'inverse' ? sorte : 'aucune';
    const lignes = h => xs.map((x, i) => `<p>${h(x, ys[i])}</p>`).join('');
    const rap = (x, y) => { const q = y / x, r = +q.toPrecision(3); return `${fmt(y)} / ${fmt(x)} ${Math.abs(r - q) < 1e-9 ? '=' : '≈'} ${fmt(r)}`; }, pro = (x, y) => `${fmt(x)} × ${fmt(y)} = ${fmt(+(x * y).toPrecision(6))}`;
    return {
      theme: 'Un tableau de mesures',
      enonce: `<div class="crs-defile"><table class="crs-tab pt-tableau-val"><thead><tr><th>${g.x}</th>${xs.map(x => `<td>${fmt(x)}</td>`).join('')}</tr></thead><tbody><tr><th>${g.y}</th>${ys.map(y => `<td>${fmt(y)}</td>`).join('')}</tr></tbody></table></div>`,
      parties: [{ type: 'choix', q: 'Ces deux grandeurs sont liées par :', options: OPTIONS, melanger: false, bonne,
        indices: {
          directe: `Calcule les rapports : ${rap(xs[0], ys[0])}, mais ${rap(xs[2], ys[2])}. Ils ne sont pas égaux.`,
          inverse: `Calcule les produits : ${pro(xs[0], ys[0])}, mais ${pro(xs[2], ys[2])}. Ils ne sont pas égaux.`,
          aucune: 'Calcule, pour chaque colonne, le rapport puis le produit des deux valeurs : l\'un des deux est toujours le même.' },
        solution: bonne === 'directe' ? `${lignes(rap)}<p>Le <b>rapport</b> est constant : <b>proportionnalité directe</b>.</p>`
          : bonne === 'inverse' ? `${lignes(pro)}<p>Le <b>produit</b> est constant : <b>proportionnalité inverse</b>.</p>`
          : `${lignes(rap)}<p>Le rapport change, et le produit aussi (${pro(xs[0], ys[0])}, puis ${pro(xs[1], ys[1])}) : <b>aucune des deux</b>.</p>` }],
    };
  }

  /* ---------- Quatre situations à classer ---------- */
  const classement = l => ({
    theme: 'Classer des situations',
    parties: [PT.partieTri({ q: 'Range chaque situation dans le bon panier.', paniers: PANIERS, cartes: l.map(s => ({ html: s.t.replace(/\.$/, ''), bon: s.b, ex: `${s.t.replace(/\.$/, '')} : ${s.ex}` })), indice: INDICE })],
  });

  PT.serieReconnaitre = niveau => {
    const B = niveau === 1 ? VERIFICATION : ENTRAINEMENT;
    const de = b => melanger(B.filter(s => s.b === b)), D = de('directe'), I = de('inverse'), A = de('aucune');
    const seules = melanger([D.pop(), D.pop(), I.pop(), I.pop(), A.pop(), A.pop()]);
    // classements : au moins une situation de chaque sorte dans chacun, dans la limite de la réserve
    const t1 = [D.pop(), D.pop(), I.pop(), A.pop()], t2 = [D.pop(), D.pop(), I.pop() || D.pop(), A.pop()];
    const tabs = melanger(['directe', 'inverse', hasard(['affine', 'carre'])]).slice(0, 2).map(tableau);
    const s = seules.map(situation);
    return [s[0], s[1], tabs[0], classement(t1), s[2], s[3], tabs[1], s[4], classement(t2), s[5]];
  };
  PT.situations = { VERIFICATION, ENTRAINEMENT, tableau };
})();
