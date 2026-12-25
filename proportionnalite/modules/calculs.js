/* ============================================================
   Module 2 : construire un calcul de proportionnalité
     PT.serieVerification() → 10 questions : 4 choix sur les méthodes, 6 calculs (méthode imposée)
     PT.serieCalculs()      → 10 calculs : 5 avec une valeur pour 1 unité, 3 sans, 2 inverses ;
                              méthode au choix, sauf pour trois d'entre eux
   Une situation = fonction qui tire ses valeurs et renvoie
     { texte, A: { s, u, n }, B: { s, u, n }, a1, b1, a2, inverse, k: { nom, u } }
     s : symbole, u : unité, n : nom de la grandeur ; a1 ↔ b1 valeurs connues, a2 ↔ ? ; k : le coefficient.
     Une valeur est un nombre ou { v, t } (t : texte affiché, par exemple 7,5 × 10⁻⁴).
   ============================================================ */
(function () {
  'use strict';
  const { fmt, hasard, melanger, entre } = COURS;
  const net = x => +x.toPrecision(6);

  /* ---------- Directes, avec une valeur pour 1 unité ---------- */
  const AVEC_1 = [
    () => { const v = hasard([4, 5, 6, 8]), d = v * entre(4, 9);
      return { texte: `Un cycliste roule à la vitesse constante de ${v} m/s : il parcourt ${v} m en 1 s. Combien de temps met-il pour parcourir ${d} m ?`,
        A: { s: 'd', u: 'm', n: 'une distance' }, B: { s: 't', u: 's', n: 'une durée' }, a1: v, b1: 1, a2: d, k: { u: 's/m' } }; },
    () => { const R = hasard([5, 10, 15, 20]), I = hasard([0.2, 0.4, 0.6, 0.8]);
      return { texte: `Un conducteur ohmique a une résistance de ${R} Ω : la tension à ses bornes est de ${R} V pour 1 A. Quelle est la tension pour ${fmt(I)} A ?`,
        A: { s: 'I', u: 'A', n: 'une intensité' }, B: { s: 'U', u: 'V', n: 'une tension' }, a1: 1, b1: R, a2: I, k: { nom: 'la résistance', u: 'V/A' } }; },
    () => { const c = hasard([12, 15, 25, 30]), m = c * hasard([2, 3, 4]);
      return { texte: `Une solution a une concentration en masse de ${c} g/L : 1 L de solution contient ${c} g de soluté. Quel volume contient ${m} g de soluté ?`,
        A: { s: 'm', u: 'g', n: 'une masse' }, B: { s: 'V', u: 'L', n: 'un volume' }, a1: c, b1: 1, a2: m, k: { u: 'L/g' } }; },
    () => { const [nom, M] = hasard([['l\'hydroxyde de sodium', 40], ['l\'eau', 18], ['le dioxyde de carbone', 44], ['le chlorure de sodium', 58.5]]), mg = hasard([200, 500, 800]);
      return { texte: `La masse molaire de ${nom} est de ${fmt(M)} g/mol : 1 mol a une masse de ${fmt(M)} g. Quelle quantité de matière y a-t-il dans ${mg} mg, soit ${fmt(mg / 1000)} g ?`.replace('de le ', 'du '),
        A: { s: 'm', u: 'g', n: 'une masse' }, B: { s: 'n', u: 'mol', n: 'une quantité de matière' }, a1: M, b1: 1, a2: mg / 1000, k: { u: 'mol/g' } }; },
    () => { const k = hasard([20, 25, 40, 50]), cm = hasard([4, 6, 8, 12]);
      return { texte: `Un ressort a une raideur de ${k} N/m : il faudrait ${k} N pour l'allonger de 1 m. Quelle force faut-il pour l'allonger de ${cm} cm, soit ${fmt(cm / 100)} m ?`,
        A: { s: 'x', u: 'm', n: 'un allongement' }, B: { s: 'F', u: 'N', n: 'une force' }, a1: 1, b1: k, a2: cm / 100, k: { nom: 'la raideur', u: 'N/m' } }; },
    () => { const v = hasard([750, 250, 500]), t = { 750: '7,5', 250: '2,5', 500: '5,0' }[v];
      return { texte: `La masse volumique de l'air est de 1,2 kg/m³ : 1 m³ d'air a une masse de 1 200 g. Quelle est la masse de ${v} cm³ d'air, soit ${t} × 10⁻⁴ m³ ?`,
        A: { s: 'V', u: 'm³', n: 'un volume' }, B: { s: 'm', u: 'g', n: 'une masse' }, a1: 1, b1: 1200, a2: { v: v * 1e-6, t: `${t} × 10⁻⁴` }, k: { nom: 'la masse volumique', u: 'g/m³' } }; },
    () => { const P = hasard([800, 1200, 1500, 2000]), mn = hasard([2, 3, 5]);
      return { texte: `Un radiateur a une puissance de ${fmt(P)} W : il consomme ${fmt(P)} J en 1 s. Quelle énergie consomme-t-il en ${mn} min, soit ${mn * 60} s ?`,
        A: { s: 't', u: 's', n: 'une durée' }, B: { s: 'E', u: 'J', n: 'une énergie' }, a1: 1, b1: P, a2: mn * 60, k: { nom: 'la puissance', u: 'J/s' } }; },
    () => { const e = hasard([600, 750, 900]), cm = hasard([2000, 3000, 4000]);
      return { texte: `Un panneau solaire reçoit un éclairement de ${e} W/m² : 1 m² reçoit ${e} W. Quelle puissance reçoit une surface de ${fmt(cm)} cm², soit ${fmt(cm / 10000)} m² ?`,
        A: { s: 'S', u: 'm²', n: 'une surface' }, B: { s: 'P', u: 'W', n: 'une puissance' }, a1: 1, b1: e, a2: cm / 10000, k: { nom: 'l\'éclairement', u: 'W/m²' } }; },
  ];

  /* ---------- Directes, sans valeur pour 1 unité ---------- */
  const SANS_1 = [
    () => { const [m, E] = hasard([[0.4, 60], [0.5, 100], [0.2, 36], [0.8, 200]]), m2 = hasard([1.4, 2.5, 3]);
      return { texte: `Une batterie de ${fmt(m)} kg stocke ${E} Wh. Quelle énergie stocke une batterie du même type de ${fmt(m2)} kg ?`,
        A: { s: 'm', u: 'kg', n: 'une masse' }, B: { s: 'E', u: 'Wh', n: 'une énergie' }, a1: m, b1: E, a2: m2, k: { nom: 'l\'énergie massique', u: 'Wh/kg' } }; },
    () => { const [V, m] = hasard([[50, 45], [50, 40], [20, 25]]), V2 = hasard([200, 250, 400]);
      return { texte: `Un volume de ${V} mL d'un liquide a une masse de ${m} g. Quelle est la masse de ${V2} mL de ce liquide ?`,
        A: { s: 'V', u: 'mL', n: 'un volume' }, B: { s: 'm', u: 'g', n: 'une masse' }, a1: V, b1: m, a2: V2, k: { nom: 'la masse volumique', u: 'g/mL' } }; },
    () => { const [d, V] = hasard([[100, 6], [100, 5], [50, 3]]), d2 = hasard([250, 350, 420]);
      return { texte: `Une voiture consomme ${V} L de carburant pour ${d} km. Combien consomme-t-elle pour ${d2} km ?`,
        A: { s: 'd', u: 'km', n: 'une distance' }, B: { s: 'V', u: 'L', n: 'un volume' }, a1: d, b1: V, a2: d2, k: { u: 'L/km' } }; },
    () => { const [t, E] = hasard([[4, 120], [5, 300], [8, 400]]), t2 = hasard([12, 15, 20]);
      return { texte: `Une résistance chauffante dissipe ${E} J en ${t} s. Quelle énergie dissipe-t-elle en ${t2} s ?`,
        A: { s: 't', u: 's', n: 'une durée' }, B: { s: 'E', u: 'J', n: 'une énergie' }, a1: t, b1: E, a2: t2, k: { nom: 'la puissance', u: 'J/s' } }; },
    () => { const [V, m] = hasard([[300, 12], [200, 5], [250, 10]]), V2 = hasard([500, 750, 400]);
      return { texte: `${V} mL d'une solution contiennent ${m} g de soluté. Quelle masse de soluté y a-t-il dans ${V2} mL de cette solution ?`,
        A: { s: 'V', u: 'mL', n: 'un volume' }, B: { s: 'm', u: 'g', n: 'une masse' }, a1: V, b1: m, a2: V2, k: { u: 'g/mL' } }; },
    () => { const [D, V] = hasard([[40, 200], [30, 180], [25, 200]]), D2 = hasard([100, 75, 60]);
      return { texte: `Pour préparer un sirop, on verse ${D} mL de sirop pour ${V} mL d'eau. Quel volume d'eau faut-il pour ${D2} mL de sirop ?`,
        A: { s: 'D', u: 'mL de sirop', n: 'un volume de sirop' }, B: { s: 'V', u: 'mL d\'eau', n: 'un volume d\'eau' }, a1: D, b1: V, a2: D2, k: { u: 'mL d\'eau par mL de sirop' } }; },
    () => { const n = hasard([3, 4, 6]), u = hasard([1.5, 3, 2]), n2 = hasard([5, 8, 7]);
      return { texte: `${n} lampes identiques en série se partagent une tension de ${fmt(n * u)} V. Quelle tension faut-il pour ${n2} de ces lampes en série ?`,
        A: { s: 'n', u: 'lampes', n: 'un nombre de lampes' }, B: { s: 'U', u: 'V', n: 'une tension' }, a1: n, b1: n * u, a2: n2, k: { nom: 'la tension d\'une lampe', u: 'V/lampe' } }; },
  ];

  /* ---------- Inverses ---------- */
  const INVERSES = [
    () => { const [P, V, V2] = hasard([[6, 2, 3], [5, 4, 2], [3, 8, 6], [1, 12, 5]]);
      return { texte: `À température fixée, la pression et le volume d'un gaz sont inversement proportionnels. Un gaz occupe ${V} L sous ${P} bar. Quelle est sa pression s'il occupe ${V2} L ?`,
        A: { s: 'V', u: 'L', n: 'un volume' }, B: { s: 'P', u: 'bar', n: 'une pression' }, a1: V, b1: P, a2: V2, inverse: true, k: { u: 'L·bar' }, sens: 'quand le volume augmente, la pression diminue' }; },
    () => { const [v, t, v2] = hasard([[80, 3, 60], [90, 2, 120], [50, 3, 75], [100, 3, 120]]);
      return { texte: `Un trajet dure ${t} h à la vitesse moyenne de ${v} km/h. Combien de temps dure le même trajet à ${v2} km/h ?`,
        A: { s: 'v', u: 'km/h', n: 'une vitesse' }, B: { s: 't', u: 'h', n: 'une durée' }, a1: v, b1: t, a2: v2, inverse: true, k: { nom: 'la distance', u: 'km' }, sens: 'plus on roule vite, moins le trajet dure' }; },
    () => { const [n, t, n2] = hasard([[3, 8, 4], [2, 9, 3], [4, 6, 3], [5, 6, 2]]);
      return { texte: `${n} pompes identiques vident un bassin en ${t} h. Combien de temps faut-il avec ${n2} pompes ?`,
        A: { s: 'n', u: 'pompes', n: 'un nombre de pompes' }, B: { s: 't', u: 'h', n: 'une durée' }, a1: n, b1: t, a2: n2, inverse: true, k: { u: 'pompe·h' }, sens: 'plus il y a de pompes, moins cela dure' }; },
    () => { const [P, t, P2] = hasard([[10, 12, 15], [20, 6, 8], [5, 10, 2]]);
      return { texte: `Une batterie alimente un appareil de ${P} W pendant ${t} h. Combien de temps alimente-t-elle un appareil de ${P2} W ?`,
        A: { s: 'P', u: 'W', n: 'une puissance' }, B: { s: 't', u: 'h', n: 'une durée' }, a1: P, b1: t, a2: P2, inverse: true, k: { nom: 'l\'énergie', u: 'Wh' }, sens: 'plus la puissance est grande, plus la batterie se vide vite' }; },
    () => { const [f, l, f2] = hasard([[170, 2, 340], [100, 3.4, 400], [500, 0.68, 200]]);
      return { texte: `Dans l'air, la fréquence et la longueur d'onde d'un son sont inversement proportionnelles. Un son de ${f} Hz a une longueur d'onde de ${fmt(l)} m. Quelle est la longueur d'onde d'un son de ${f2} Hz ?`,
        A: { s: 'f', u: 'Hz', n: 'une fréquence' }, B: { s: 'λ', u: 'm', n: 'une longueur d\'onde' }, a1: f, b1: l, a2: f2, inverse: true, k: { nom: 'la célérité', u: 'm/s' }, sens: 'plus la fréquence est grande, plus la longueur d\'onde est petite' }; },
  ];

  /* ---------- Étiquettes : les trois données et deux pièges (nombre juste, mauvaise unité) ---------- */
  const val = x => (typeof x === 'object' ? x.v : x), txt = x => (typeof x === 'object' ? x.t : fmt(x));
  function etiquettes(S) {
    const E = [
      { id: 'a1', label: `${txt(S.a1)} ${S.A.u}`, valeur: val(S.a1), unite: S.A.u },
      { id: 'b1', label: `${txt(S.b1)} ${S.B.u}`, valeur: val(S.b1), unite: S.B.u },
      { id: 'a2', label: `${txt(S.a2)} ${S.A.u}`, valeur: val(S.a2), unite: S.A.u },
    ];
    const piege = (id, x, u, vrai) => ({ id, label: `${txt(x)} ${u}`, valeur: val(x), unite: u, indice: `« ${txt(x)} ${u} » n'est pas une donnée : ${txt(x)} ${vrai.u}, c'est ${vrai.n}.` });
    [piege('x1', S.a2, S.B.u, S.A), piege('x2', S.b1, S.A.u, S.B), piege('x3', S.a1, S.B.u, S.A)].forEach(p => {
      if (E.length < 5 && !E.some(e => e.label === p.label)) E.push(p);
    });
    return E;
  }
  const piegePose = (pl, E) => { const e = Object.keys(pl).map(n => E[pl[n]]).find(x => x && x.indice); return e ? e.indice : ''; };
  const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
  const L = (x, g) => `${txt(x)} ${g.u}`;
  // réponse numérique, donnée à la fin (la question porte sur la construction du calcul)
  function resultat(S) {
    const x = S.inverse ? val(S.a1) * val(S.b1) / val(S.a2) : val(S.b1) * val(S.a2) / val(S.a1), r = +x.toPrecision(3);
    return `${Math.abs(r - x) < 1e-9 * Math.abs(x) ? '=' : '≈'} ${fmt(r)} ${S.B.u}`;
  }

  /* ---------- Les trois méthodes : parties de glisser-déposer ---------- */
  const METHODES = {
    tableau(S) {
      const E = etiquettes(S), n = S.inverse ? ['a1', 'b1'] : ['a2', 'b1'], d = S.inverse ? 'a2' : 'a1';
      return [
        ptPartieGlisser({ q: 'Place les grandeurs dans le tableau.', etiquettes: E, cases: { c1: ['a1'], c2: ['b1'], c3: ['a2'] },
          html: cv => `<div class="crs-defile"><table class="crs-tab"><thead><tr><th>${S.A.s} (${S.A.u})</th><th>${S.B.s} (${S.B.u})</th></tr></thead><tbody><tr><td>${cv('c1')}</td><td>${cv('c2')}</td></tr><tr><td>${cv('c3')}</td><td class="pt-inconnue">?</td></tr></tbody></table></div>`,
          diag: ptDiagTableau({ c1: S.A.u, c2: S.B.u, c3: S.A.u }, `Sur une même ligne, deux valeurs qui vont ensemble : ${L(S.a1, S.A)} et ${L(S.b1, S.B)}.`),
          solution: `<p>Première ligne : ${L(S.a1, S.A)} et ${L(S.b1, S.B)} vont ensemble.</p><p>Seconde ligne : ${L(S.a2, S.A)}, en face de l'inconnue.</p>` }),
        ptPartieGlisser({ q: `Construis le calcul de ${S.B.s}.`, etiquettes: E, cases: { n1: n, n2: n, d: [d] },
          html: cv => `<div class="pt-formule"><span>${S.B.s} =</span><span class="pt-frac"><span class="pt-frac-num">${cv('n1')} × ${cv('n2')}</span><span class="pt-frac-line"></span><span class="pt-frac-den">${cv('d')}</span></span></div>`,
          diag: (pl, e) => piegePose(pl, e) || (S.inverse
            ? `${pl.d === 'a1' ? 'C\'est le calcul d\'une proportionnalité directe. ' : ''}Ici ${S.sens} : le produit d'une ligne est constant. On multiplie les deux valeurs de la ligne complète, puis on divise par l'autre valeur.`
            : `${pl.d === 'a2' ? 'C\'est le calcul d\'une proportionnalité inverse. ' : ''}Produit en croix : on multiplie les deux valeurs en diagonale (${L(S.a2, S.A)} et ${L(S.b1, S.B)}), puis on divise par la troisième.`),
          solution: `<p class="crs-calc">${S.B.s} = ${fr(`${txt(n[0] === 'a1' ? S.a1 : S.a2)} × ${txt(S.b1)}`, txt(S.inverse ? S.a2 : S.a1))} ${resultat(S)}</p>` }),
      ];
    },
    coef(S) {
      const E = etiquettes(S), nomK = S.k.nom ? `k, c'est ici ${S.k.nom}.` : '';
      if (S.inverse) return [ptPartieGlisser({ q: `Construis le calcul de ${S.B.s} avec le coefficient k.`, etiquettes: E, cases: { m1: ['a1', 'b1'], m2: ['a1', 'b1'], d: ['a2'] },
        direct: [{ nom: 'k', num: 'm1', den: 'm2', produit: true, unite: S.k.u }],
        html: (cv, res) => `<div class="pt-formule"><span>k =</span>${cv('m1')} × ${cv('m2')} = ${res('k')}</div><div class="pt-formule"><span>${S.B.s} =</span><span class="pt-frac"><span class="pt-frac-num">k</span><span class="pt-frac-line"></span><span class="pt-frac-den">${cv('d')}</span></span></div>`,
        diag: (pl, e) => piegePose(pl, e) || `Ici ${S.sens} : c'est le produit qui est constant. k est le produit des deux valeurs qui vont ensemble, ${L(S.a1, S.A)} et ${L(S.b1, S.B)}.`,
        solution: `<p class="crs-calc">k = ${txt(S.a1)} × ${txt(S.b1)} = ${fmt(net(val(S.a1) * val(S.b1)))} ${S.k.u}</p><p class="crs-calc">${S.B.s} = ${fr('k', txt(S.a2))} ${resultat(S)}</p>${nomK ? `<p>${nomK}</p>` : ''}` })];
      return [ptPartieGlisser({ q: `Construis le calcul de ${S.B.s} avec le coefficient k.`, etiquettes: E, cases: { n: ['b1'], d: ['a1'], f: ['a2'] },
        direct: [{ nom: 'k', num: 'n', den: 'd' }],
        html: (cv, res) => `<div class="pt-formule"><span>k =</span><span class="pt-frac"><span class="pt-frac-num">${cv('n')}</span><span class="pt-frac-line"></span><span class="pt-frac-den">${cv('d')}</span></span> = ${res('k')}</div><div class="pt-formule"><span>${S.B.s} = k ×</span>${cv('f')}</div>`,
        diag: (pl, e) => piegePose(pl, e) || (pl.n === 'a1' && pl.d === 'b1' ? `Tu as inversé le quotient : on veut ${S.B.s} = k × ${S.A.s}, donc k = ${S.B.s} / ${S.A.s}.` : `k se calcule avec les deux valeurs qui vont ensemble : ${L(S.b1, S.B)} et ${L(S.a1, S.A)}.`),
        solution: `<p class="crs-calc">k = ${fr(txt(S.b1), txt(S.a1))} = ${ptFmt(val(S.b1) / val(S.a1), 4)} ${S.k.u}</p><p class="crs-calc">${S.B.s} = k × ${txt(S.a2)} ${resultat(S)}</p>${nomK ? `<p>${nomK}</p>` : ''}` })];
    },
    unite(S) {
      const E = etiquettes(S), un = `1 ${S.A.u.replace(/^(lampe|pompe)s$/, '$1')}`;
      return [ptPartieGlisser({ q: `Construis le calcul de ${S.B.s} par retour à l'unité.`, etiquettes: E, cases: { n: ['b1'], d: ['a1'], f: ['a2'] },
        direct: [{ nom: 'k', num: 'n', den: 'd', unite: S.B.u }],
        html: (cv, res) => `<div class="pt-formule"><span>Pour ${un} :</span><span class="pt-frac"><span class="pt-frac-num">${cv('n')}</span><span class="pt-frac-line"></span><span class="pt-frac-den">${cv('d')}</span></span> = ${res('k')}</div><div class="pt-formule"><span>${S.B.s} = (valeur pour ${un}) ×</span>${cv('f')}</div>`,
        diag: (pl, e) => piegePose(pl, e) || (pl.n === 'a1' && pl.d === 'b1' ? `Tu as calculé la valeur pour 1 ${S.B.u}. On cherche ${S.B.s} pour ${un} : on partage ${L(S.b1, S.B)} en ${txt(S.a1)}.` : `La valeur pour ${un} se calcule avec les deux valeurs qui vont ensemble : ${L(S.b1, S.B)} et ${L(S.a1, S.A)}.`),
        solution: `<p class="crs-calc">Pour ${un} : ${fr(txt(S.b1), txt(S.a1))} = ${ptFmt(val(S.b1) / val(S.a1), 4)} ${S.B.u}</p><p class="crs-calc">${S.B.s} = ${ptFmt(val(S.b1) / val(S.a1), 4)} × ${txt(S.a2)} ${resultat(S)}</p>` })];
    },
  };
  const NOMS = { tableau: 'Tableau', coef: 'Coefficient', unite: 'Retour à l\'unité' };

  // question à partir d'une situation ; methode : imposée, ou null (l'élève choisit)
  function calcul(S, methode) {
    const q = { theme: 'Construire un calcul', S,
      enonce: `${methode ? `<p class="pt-methode-imposee">Méthode : ${NOMS[methode].toLowerCase()}</p>` : ''}<p>${S.texte}</p>`,
      bilan: `${S.B.s} ${resultat(S)}` };
    if (methode) q.parties = METHODES[methode](S);
    // retour à l'unité : seulement pour une proportionnalité directe (comme dans le cours)
    else q.methodes = Object.keys(METHODES).filter(m => !(S.inverse && m === 'unite')).map(id => ({ id, label: NOMS[id], parties: () => METHODES[id](S) }));
    return q;
  }

  /* ---------- Choix sur les méthodes ---------- */
  const choix = (q, bonne, faux, solution) => ({ theme: 'Les méthodes', parties: [{ type: 'choix', colonne: true, q, bonne: 'ok',
    options: [{ id: 'ok', label: bonne }, ...faux.map((f, i) => ({ id: 'f' + i, label: f[0] }))], indices: Object.fromEntries(faux.map((f, i) => ['f' + i, f[1]])), solution: `<p>${solution}</p>` }] });
  const QCM = [
    () => choix('Une grandeur y est proportionnelle à x : y = k × x. Comment calcule-t-on k ?', 'k = y / x',
      [['k = x / y', 'Vérifie avec y = k × x : si on divise les deux membres par x, que trouve-t-on ?'], ['k = y × x', 'C\'est le coefficient d\'une proportionnalité inverse.'], ['k = y + x', 'k est un rapport, pas une somme.']], 'On divise les deux membres de y = k × x par x : k = y / x.'),
    () => choix('Que calcule-t-on en premier avec la méthode du « retour à l\'unité » ?', 'La valeur de B qui correspond à 1 unité de A',
      [['Le produit des valeurs du tableau', 'Un produit sert au produit en croix, avec le tableau.'], ['La somme des deux grandeurs', 'On n\'ajoute jamais deux grandeurs différentes.'], ['La moyenne des deux grandeurs', 'Relis le nom de la méthode : on revient à 1 unité.']], 'On calcule la valeur pour 1 unité, puis on multiplie par le nombre d\'unités voulu.'),
    () => choix('Pourquoi écrit-on les unités dans un tableau de proportionnalité ?', 'Pour voir si une conversion est nécessaire avant de calculer',
      [['Seulement pour la présentation', 'Que se passerait-il avec des minutes sur une ligne et des secondes sur l\'autre ?'], ['Elles ne servent à rien dans le calcul', 'Si les deux lignes n\'ont pas la même unité, le résultat est faux.'], ['Pour remplacer les nombres', 'Il faut le nombre et son unité.']], 'Dans une même colonne, toutes les valeurs ont la même unité : sinon, on convertit d\'abord.'),
    () => choix('Deux grandeurs a et b sont inversement proportionnelles. Que vaut leur produit a × b ?', 'Toujours la même valeur',
      [['Toujours 0', 'Prends 2 L sous 6 bar : le produit vaut 12, pas 0.'], ['Toujours 1', 'Prends 2 L sous 6 bar : le produit vaut 12, pas 1.'], ['Cela dépend de la ligne du tableau', 'C\'est le cas d\'une proportionnalité directe : là, c\'est le rapport qui est constant.']], 'Pour une proportionnalité inverse, le produit d\'une ligne est constant.'),
    () => { const c = hasard([12, 15, 20, 35]); return choix(`On a calculé k = ${c} g/L pour une solution. Que représente ce nombre ?`, `La masse, en g, dissoute dans 1 L de solution`,
      [['Le volume, en L, qui contient 1 g de soluté', 'Lis l\'unité : des grammes par litre, donc pour 1 litre.'], ['La masse de soluté, quel que soit le volume', 'La masse de soluté dépend du volume : c\'est la masse par litre qui ne change pas.'], ['La masse d\'un litre de solution', 'La solution contient aussi le solvant : ici, c\'est seulement la masse de soluté.']], `${c} g/L : il y a ${c} g de soluté dans 1 L de solution.`); },
    () => { const n = entre(3, 6); return choix(`Deux grandeurs A et B sont proportionnelles. A est multipliée par ${n}. Que fait B ?`, `Elle est multipliée par ${n}`,
      [[`Elle augmente de ${n}`, 'Prends B = 2 × A : pour A = 1, B = 2. Calcule B quand A est multipliée.'], [`Elle est divisée par ${n}`, 'Ce serait une proportionnalité inverse.'], ['Elle ne change pas', 'B = k × A : si A change, B change.']], `Le rapport B / A est constant : si A est multipliée par ${n}, B aussi.`); },
    () => { const n = entre(2, 5); return choix(`Deux grandeurs A et B sont inversement proportionnelles. A est multipliée par ${n}. Que fait B ?`, `Elle est divisée par ${n}`,
      [[`Elle diminue de ${n}`, 'Le produit A × B est constant : ce n\'est pas une soustraction.'], [`Elle est multipliée par ${n}`, 'Ce serait une proportionnalité directe.'], ['Elle ne change pas', 'Le produit A × B est constant : si A change, B change.']], `Le produit A × B est constant : si A est multipliée par ${n}, B est divisée par ${n}.`); },
    () => choix('Proportionnalité inverse : une ligne du tableau contient a et b, l\'autre c et « ? ». Quel calcul donne « ? » ?', '(a × b) / c',
      [['(b × c) / a', 'C\'est le produit en croix d\'une proportionnalité directe.'], ['(a × c) / b', 'Le produit d\'une ligne est constant : a × b = c × ?.'], ['a × b × c', 'a × b = c × ? : pour trouver « ? », on divise par c.']], 'a × b = c × ?, donc ? = (a × b) / c.'),
  ];

  PT.serieVerification = () => {
    const q = melanger(QCM).slice(0, 4).map(f => f()), d = melanger(SANS_1), a = melanger(AVEC_1), v = melanger(INVERSES);
    return [q[0], calcul(d[0](), 'tableau'), q[1], calcul(d[1](), 'coef'), q[2], calcul(d[2](), 'unite'), calcul(v[0](), 'tableau'), q[3], calcul(a[0](), 'tableau'), calcul(v[1](), 'coef')];
  };
  PT.serieCalculs = () => {
    const a = melanger(AVEC_1), d = melanger(SANS_1), v = melanger(INVERSES);
    return [calcul(a[0](), 'tableau'), calcul(a[1](), null), calcul(d[0](), 'unite'), calcul(a[2](), null), calcul(v[0](), null),
      calcul(d[1](), 'coef'), calcul(a[3](), null), calcul(v[1](), null), calcul(d[2](), null), calcul(a[4](), null)];
  };
  PT.calculs = { AVEC_1, SANS_1, INVERSES, QCM, METHODES, calcul };
})();
