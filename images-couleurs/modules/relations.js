/* ============================================================
   Questions de calcul sur les relations des lentilles (application « Images et couleurs ») :
   grandissement et relation de conjugaison. Utilisées par les cours (LA.versCours) et les séries.
   Toutes les longueurs sont en cm ; f, a (OA), ap (OA′), h (AB), hp (A′B′) sont des valeurs algébriques.

   IC.CAS_REELS, IC.CAS_LOUPES    [f′, OA] : OA′ et γ tombent juste avec deux chiffres significatifs
                                  (loupes : jamais OA = −f′ / 2, qui mettrait l'image exactement en F)
   IC.cas(liste)                  un cas tiré au hasard → { f, a, ap, g, h, hp }
   IC.donnees(k, ids)             « f′ = 3,0 cm ; OA = −8,0 cm » (ids : 'f', 'a', 'ap', 'h', 'g')
   IC.n(v)                        nombre à deux chiffres significatifs
   IC.demoConj(k), IC.demoFocale(k), IC.demoGamma(k, par), IC.demoTaille(k)   calculs rédigés
   Parties de question : IC.qConj(k), IC.qFocale(k), IC.qObjet(k), IC.qGamma(k, par), IC.qTaille(k),
     IC.qOAp(k) (OA′ à partir de γ), IC.qSensTaille(k) (droite ou renversée, plus grande ou plus petite),
     IC.qReelle(k) (réelle ou virtuelle)
     par : 'tailles' (γ = A′B′ / AB) ou 'distances' (γ = OA′ / OA)
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, IC = window.IC, B = IC.B, c = IC.cal;
  const { o, fr, cs, demo, proche, hasard } = LA;

  const CAS_REELS = [[2, -6], [4, -12], [10, -30], [10, -15], [4, -6], [6, -9], [5, -15], [3, -8], [12, -20], [5, -30], [6, -30], [8, -40]];
  const CAS_LOUPES = [[5, -3], [6, -4], [10, -6], [4, -3], [12, -4], [12, -8], [15, -10], [20, -12]];
  const n = v => cs(v, 2);
  const par_ = v => (v < 0 ? `(${n(v)})` : n(v));                 // nombre négatif entre parenthèses dans un produit
  function cas(liste, h) {
    const [f, a] = hasard(liste), ap = 1 / (1 / f + 1 / a), g = ap / a;
    h = h || hasard([1, 1.2, 2, 3]);
    return { f, a, ap, g, h, hp: g * h };
  }
  const donnees = (k, ids) => ids.map(id => ({ f: `f′ = ${n(k.f)} cm`, a: `${B.OA} = ${n(k.a)} cm`, ap: `${B.OAp} = ${n(k.ap)} cm`, h: `${B.AB} = ${n(k.h)} cm`, hp: `${B.ApBp} = ${n(k.hp)} cm`, g: `γ = ${n(k.g)}` }[id])).join(' ; ');
  const nombre = (q, label, valeur, unite, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, rel: .02, calc: true, affiche: n(valeur) }, opts);
  // calcul intermédiaire à quatre chiffres significatifs, précédé de = (exact) ou ≈ (arrondi)
  const c4 = v => `${Math.abs(v - +v.toPrecision(4)) < 1e-9 ? '=' : '≈'} ${cs(v, 4)} cm<sup>−1</sup>`;
  const inv = x => fr('1', x);
  // résultat x de l'inverse d'une valeur écrite à quatre chiffres : = s'il tombe juste, ≈ sinon
  const fin = x => `${Math.abs(1 / +(1 / x).toPrecision(4) - x) < 1e-9 ? '=' : '≈'} ${c(n(x) + ' cm')}`;

  /* ---------- calculs rédigés ---------- */
  const demoConj = k => demo([`${inv(B.OAp)} − ${inv(B.OA)} = ${inv('f′')}`, `⟺ ${inv(B.OAp)} = ${inv('f′')} + ${inv(B.OA)}`, `${inv(B.OAp)} = ${inv(n(k.f))} + ${inv(n(k.a))}`,
    c4(1 / k.ap), `${B.OAp} = ${inv(cs(1 / k.ap, 4))}`, fin(k.ap),
    k.ap > 0 ? `> ${B.OAp} > 0 : l'image est après la lentille, elle est réelle.` : `> ${B.OAp} < 0 : l'image est avant la lentille, elle est virtuelle.`]);
  const demoFocale = k => demo([`${inv('f′')} = ${inv(B.OAp)} − ${inv(B.OA)}`, `= ${inv(n(k.ap))} − ${inv(n(k.a))}`, c4(1 / k.f), `f′ = ${inv(cs(1 / k.f, 4))}`, fin(k.f)]);
  const demoObjet = k => demo([`${inv(B.OAp)} − ${inv(B.OA)} = ${inv('f′')}`, `⟺ ${inv(B.OA)} = ${inv(B.OAp)} − ${inv('f′')}`, `${inv(B.OA)} = ${inv(n(k.ap))} − ${inv(n(k.f))}`, c4(1 / k.a), `${B.OA} = ${inv(cs(1 / k.a, 4))}`, fin(k.a), `> ${B.OA} < 0 : l'objet est bien avant la lentille.`]);
  const demoGamma = (k, par) => demo([`γ = ${par === 'tailles' ? fr(B.ApBp, B.AB) : fr(B.OAp, B.OA)}`, `= ${par === 'tailles' ? fr(n(k.hp), n(k.h)) : fr(n(k.ap), n(k.a))}`, `= ${c(n(k.g))}`]);
  const demoTaille = k => demo([`γ = ${fr(B.ApBp, B.AB)}`, `⟺ ${B.ApBp} = γ × ${B.AB}`, `${B.ApBp} = ${n(k.g)} × ${par_(k.h)}`, `= ${c(n(k.hp) + ' cm')}`]);

  /* ---------- parties de question ---------- */
  const qConj = k => nombre(`Calcule la position de l'image, ${B.OAp}.`, `${B.OAp} =`, k.ap, 'cm', {
    diag: v => (proche(v, 1 / (1 / k.f - 1 / k.a), .02) ? `Attention au signe : ${B.OA} est négatif, garde son signe dans ${inv(B.OA)}.`
      : proche(v, 1 / k.ap, .03) ? `Tu as calculé ${inv(B.OAp)}. Il reste à prendre l'inverse.`
        : proche(v, -k.ap, .02) ? `La longueur est bonne, pas le signe. Calcule ${inv('f′')} + ${inv(B.OA)} avec ${B.OA} < 0.`
          : proche(v, k.f + k.a, .02) ? 'L\'inverse d\'une somme n\'est pas la somme des nombres : additionne les inverses.'
            : `${inv(B.OAp)} = ${inv('f′')} + ${inv(B.OA)}, puis prends l'inverse du résultat.`),
    solution: demoConj(k) });
  const qFocale = k => nombre('Calcule la distance focale f′ de la lentille.', 'f′ =', k.f, 'cm', { signe: false,
    diag: v => (proche(Math.abs(v), Math.abs(1 / (1 / k.ap + 1 / k.a)), .02) ? `Attention au signe : ${inv(B.OAp)} − ${inv(B.OA)}, avec ${B.OA} < 0. Moins par moins donne plus.`
      : proche(v, 1 / k.f, .03) ? `Tu as calculé ${inv('f′')}. Il reste à prendre l'inverse.` : `${inv('f′')} = ${inv(B.OAp)} − ${inv(B.OA)}, puis prends l'inverse du résultat.`),
    solution: demoFocale(k) });
  const qObjet = k => nombre(`Calcule la position de l'objet, ${B.OA}.`, `${B.OA} =`, k.a, 'cm', {
    diag: v => (proche(v, -k.a, .02) ? `La longueur est bonne, pas le signe : l'objet est avant la lentille.`
      : proche(v, 1 / k.a, .03) ? `Tu as calculé ${inv(B.OA)}. Il reste à prendre l'inverse.` : `${inv(B.OA)} = ${inv(B.OAp)} − ${inv('f′')}, puis prends l'inverse du résultat.`),
    solution: demoObjet(k) });
  function qGamma(k, par) {
    const haut = par === 'tailles' ? B.ApBp : B.OAp, bas = par === 'tailles' ? B.AB : B.OA;
    return nombre('Calcule le grandissement γ.', 'γ =', k.g, '', {
      diag: v => (proche(v, -k.g, .02) ? `La valeur est bonne, pas le signe : regarde les signes de ${haut} et de ${bas}.`
        : proche(Math.abs(v), Math.abs(1 / k.g), .02) ? `Tu as inversé le quotient : γ = ${fr(haut, bas)}, l'image divisée par l'objet.` : `γ = ${fr(haut, bas)}.`),
      solution: demoGamma(k, par) });
  }
  const qTaille = k => nombre(`Calcule la taille algébrique de l'image, ${B.ApBp}.`, `${B.ApBp} =`, k.hp, 'cm', {
    diag: v => (proche(v, -k.hp, .02) ? 'La longueur est bonne, pas le signe : garde le signe de γ.'
      : proche(Math.abs(v), Math.abs(k.h / k.g), .02) ? `${B.ApBp} = γ × ${B.AB} : multiplie au lieu de diviser.` : `γ = ${fr(B.ApBp, B.AB)}, donc ${B.ApBp} = γ × ${B.AB}.`),
    solution: demoTaille(k) });
  const qOAp = k => nombre(`Calcule la position de l'image, ${B.OAp}, à partir de γ.`, `${B.OAp} =`, k.ap, 'cm', {
    diag: v => (proche(v, -k.ap, .02) ? `La longueur est bonne, pas le signe : ${B.OA} est négatif.` : proche(Math.abs(v), Math.abs(k.a / k.g), .02) ? `${B.OAp} = γ × ${B.OA} : multiplie au lieu de diviser.` : `γ = ${fr(B.OAp, B.OA)}, donc ${B.OAp} = γ × ${B.OA}.`),
    solution: demo([`γ = ${fr(B.OAp, B.OA)}`, `⟺ ${B.OAp} = γ × ${B.OA}`, `${B.OAp} = ${n(k.g)} × ${par_(k.a)}`, `= ${c(n(k.ap) + ' cm')}`]) });
  function qSensTaille(k) {
    const grand = Math.abs(k.g) > 1, bonne = (k.g > 0 ? 'd' : 'r') + (grand ? 'g' : 'p');
    const texte = { d: 'droite', r: 'renversée', g: 'plus grande que l\'objet', p: 'plus petite que l\'objet' };
    const indices = {};
    ['dg', 'dp', 'rg', 'rp'].filter(id => id !== bonne).forEach(id => {
      const t = [];
      if (id[0] !== bonne[0]) t.push('Le sens est donné par le signe de γ : γ > 0, image droite ; γ < 0, image renversée.');
      if (id[1] !== bonne[1]) t.push('La taille est donnée par |γ|, la valeur absolue de γ, comparée à 1.');
      indices[id] = t.join(' ');
    });
    return { type: 'choix', q: 'L\'image est :', bonne, indices, options: ['dg', 'dp', 'rg', 'rp'].map(id => o(id, `${texte[id[0]]}, ${texte[id[1]]}`)), colonne: true,
      solution: `<p>γ ${k.g > 0 ? '> 0 : image droite' : '< 0 : image renversée'}.</p><p>|γ| = ${n(Math.abs(k.g))} ${grand ? '> 1 : image plus grande que l\'objet' : '< 1 : image plus petite que l\'objet'}.</p>` };
  }
  const qReelle = k => ({ type: 'choix', q: 'Cette image est-elle réelle ou virtuelle ?', bonne: k.ap > 0 ? 'r' : 'v', options: [o('r', 'réelle : on peut la recueillir sur un écran'), o('v', 'virtuelle : on la voit à travers la lentille')], colonne: true,
    indices: { r: `${B.OAp} < 0 : l'image est avant la lentille, là où on ne peut pas la recueillir sur un écran.`, v: `${B.OAp} > 0 : l'image est après la lentille, on peut y placer un écran.` },
    solution: k.ap > 0 ? `<p>${B.OAp} > 0 : l'image est après la lentille, elle est réelle.</p>` : `<p>${B.OAp} < 0 : l'image est du côté de l'objet, elle est virtuelle.</p>` });

  Object.assign(IC, { CAS_REELS, CAS_LOUPES, cas, donnees, n, demoConj, demoFocale, demoObjet, demoGamma, demoTaille, qConj, qFocale, qObjet, qGamma, qTaille, qOAp, qSensTaille, qReelle });
})();
