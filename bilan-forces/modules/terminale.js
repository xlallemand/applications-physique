/* ============================================================
   Questions propres au niveau Terminale (séries des modules 3 et 6) :
     BF.TERMINALE.somme()   direction et sens de Σ F⃗ à partir du mouvement (deuxième loi de Newton) ;
     BF.TERMINALE.valeur()  valeur d'une force à l'équilibre, par projection de Σ F⃗ = 0⃗.
   À charger après bf.js et situations.js.
   ============================================================ */
(function () {
  'use strict';
  const { o, fq, cs, hasard, melanger, proche, nomV, scene, sceneRemplie, SITUATIONS: S } = window.BF;
  const SF = 'Σ <span class="vec-nom">F</span>', A = '<span class="vec-nom">a</span>', ZERO = '<span class="vec-nom">0</span>';
  const calc = l => l.map(h => `<p class="ph-calc">${h}</p>`).join('');
  const c = h => `<span class="c">${h}</span>`;

  /* ---------- direction et sens de Σ F⃗ à partir du mouvement ---------- */
  const DIR = {
    nulle: `${SF} = ${ZERO}`, droite: 'horizontale, vers la droite', gauche: 'horizontale, vers la gauche',
    bas: 'verticale, vers le bas', haut: 'verticale, vers le haut', pente: 'parallèle à la pente, vers le bas de la pente',
    perp: 'perpendiculaire à la pente', centre: 'vers l\'intérieur du virage', dehors: 'vers l\'extérieur du virage', avant: 'vers l\'avant (sens du mouvement)',
  };
  // [situation dessinée ou null, énoncé, bonne réponse, mauvaises réponses avec leur explication, raisonnement]
  const UNIF = 'La vitesse change : le mouvement n\'est pas rectiligne uniforme.';
  const MVT = [
    ['voiture', 'Une voiture démarre vers la droite, en ligne droite.', 'droite',
      { gauche: 'La voiture accélère vers la droite, pas vers la gauche.', nulle: UNIF, bas: 'La voiture ne se met pas en mouvement vers le bas.' }, 'La vitesse augmente vers la droite'],
    ['voitureFrein', 'Une voiture roule vers la droite, en ligne droite, et freine.', 'gauche',
      { droite: 'La voiture avance vers la droite, mais elle <b>ralentit</b> : sa vitesse varie dans l\'autre sens.', nulle: UNIF, bas: 'Le mouvement reste horizontal.' }, 'La vitesse est vers la droite et diminue : sa variation est vers la gauche'],
    ['parachute', 'Un parachutiste descend verticalement à vitesse constante.', 'nulle',
      { bas: 'Il descend, mais sa vitesse ne change pas.', haut: 'S\'il était freiné, sa vitesse diminuerait ; ici, elle est constante.', droite: 'Le mouvement est vertical.' }, 'La vitesse ne change pas : mouvement rectiligne uniforme'],
    ['skieurSans', 'Un skieur descend une piste droite, sans frottement, de plus en plus vite.', 'pente',
      { bas: 'Le poids est vertical, mais la somme des deux forces suit la piste, comme la variation de la vitesse.', perp: 'Le skieur ne décolle pas et ne s\'enfonce pas : rien ne change perpendiculairement à la piste.', nulle: UNIF }, 'La vitesse, parallèle à la pente, augmente vers le bas'],
    ['balle', 'Une balle lancée vers le haut a quitté la main. On néglige les frottements de l\'air.', 'bas',
      { haut: 'La balle monte, mais elle ralentit : aucune force ne la pousse plus vers le haut.', nulle: UNIF, droite: 'Aucune force horizontale ne s\'exerce sur la balle.' }, 'La seule force est le poids, vertical vers le bas'],
    [null, 'Une moto prend un virage circulaire à vitesse de valeur constante.', 'centre',
      { dehors: 'La trajectoire se courbe vers l\'intérieur du virage.', nulle: 'La valeur de la vitesse est constante, mais sa <b>direction</b> change.', avant: 'La valeur de la vitesse ne change pas : rien ne pousse la moto vers l\'avant.' }, 'La direction de la vitesse tourne vers l\'intérieur du virage'],
  ];
  function somme() {
    const [id, enonce, bonne, faux, pourquoi] = hasard(MVT);
    return { theme: 'Somme des forces et mouvement', enonce: `<p>${enonce} On l'étudie dans un référentiel galiléen.</p>${id ? `<div class="bf-sc-cadre">${scene(S[id])}</div>` : ''}`,
      parties: [fq.choix(`Quels sont la direction et le sens de la somme des forces ${SF} ?`, melanger([o(bonne, DIR[bonne])].concat(Object.keys(faux).map(k => o(k, DIR[k])))), bonne,
        { colonne: true, indices: faux, solution: `<p>${pourquoi}.</p>` + (bonne === 'nulle' ? `<p>D'après le principe d'inertie, ${SF} = ${ZERO}.</p>` : `<p>Deuxième loi de Newton : ${SF} = m${A}.</p><p>${SF} a la direction et le sens de l'accélération, donc de la variation de la vitesse.</p>`) })] };
  }

  /* ---------- valeur d'une force à l'équilibre, par projection ---------- */
  // solide immobile sur un plan incliné : f = P sin α ou R_N = P cos α
  function plan() {
    const [s, alpha, nom, masses] = hasard([[S.incline, 25, 'une brique', [1.5, 2, 2.4]], [S.livreIncline, 20, 'un livre', [0.4, 0.65, 1.2]]]);
    const m = hasard(masses), P = m * 9.81, a = alpha * Math.PI / 180, frott = Math.random() < .5;
    const v = P * (frott ? Math.sin(a) : Math.cos(a)), autre = P * (frott ? Math.cos(a) : Math.sin(a));
    const F = frott ? 'f' : 'R<sub>N</sub>', tr = frott ? 'sin' : 'cos';
    return { theme: 'Valeur d\'une force à l\'équilibre', enonce: `<p>${window.BF.cap(nom)} de masse m = ${cs(m, 3)} kg est immobile sur un plan incliné d'un angle α = ${alpha}° (g = 9,81 N/kg).</p><div class="bf-sc-cadre">${sceneRemplie(s)}</div>`,
      parties: [fq.nombre(`Projette ${SF} = ${ZERO} sur l'axe ${frott ? 'parallèle' : 'perpendiculaire'} au plan incliné et calcule la valeur ${frott ? 'des frottements' : 'de la réaction normale'} (3 chiffres significatifs).`, `${F} =`, v, 'N',
        { signe: false, calc: true, rel: .01, affiche: cs(v, 3),
          diag: x => proche(x, autre, .015) ? `Tu as calculé ${frott ? 'P cos α, la composante perpendiculaire' : 'P sin α, la composante parallèle'} au plan : regarde sur quel axe tu projettes.` : proche(x, P, .015) ? 'C\'est la valeur du poids : projette-le sur l\'axe.' : proche(x, v / 9.81, .015) ? 'Tu as oublié g : P = m × g.' : `${F} = m × g × ${tr} α. Vérifie que ta calculatrice est en degrés.`,
          solution: calc([`${nomV('P')} + ${nomV('RN')} + ${nomV('f')} = ${ZERO}`, frott ? 'Axe parallèle au plan : f − P sin α = 0' : 'Axe perpendiculaire au plan : R<sub>N</sub> − P cos α = 0', `${F} = m × g × ${tr} α`, `${F} = ${cs(m, 3)} × 9,81 × ${tr} ${alpha}°`, `${F} ≈ ${c(cs(v, 3) + ' N')}`]) })] };
  }
  // ballon d'hélium retenu par une ficelle : T = F_archi − P
  function ballon() {
    const [m, fa] = hasard([[4, 0.095], [5, 0.12], [3.5, 0.08]]), P = m / 1000 * 9.81, v = fa - P;
    return { theme: 'Valeur d\'une force à l\'équilibre', enonce: `<p>${S.helium.enonce}</p><p>Masse du ballon : m = ${cs(m, 3)} g ; poussée d'Archimède : F<sub>archi</sub> = ${cs(fa, 3)} N ; g = 9,81 N/kg.</p><div class="bf-sc-cadre">${sceneRemplie(S.helium)}</div>`,
      parties: [fq.nombre(`Projette ${SF} = ${ZERO} sur un axe vertical vers le haut et calcule la valeur de la tension de la ficelle (2 chiffres significatifs).`, 'T =', v, 'N',
        { signe: false, calc: true, rel: .025, affiche: cs(v, 2),
          diag: x => proche(x, fa + P, .02) ? `${nomV('P')} et ${nomV('T')} sont toutes les deux vers le bas : F<sub>archi</sub> − P − T = 0.` : proche(x, P, .02) ? 'C\'est la valeur du poids.' : Math.abs(x) > 1 ? 'Convertis la masse en kg.' : 'F<sub>archi</sub> − P − T = 0, avec P = m × g et m en kg.',
          solution: calc([`${nomV('P')} + ${nomV('T')} + ${nomV('Farchi')} = ${ZERO}`, 'Axe vertical vers le haut : F<sub>archi</sub> − P − T = 0', 'T = F<sub>archi</sub> − m × g', `T = ${cs(fa, 3)} − ${cs(m / 1000, 3)} × 9,81`, `T ≈ ${c(cs(v, 2) + ' N')}`]) })] };
  }
  const valeur = () => (Math.random() < .7 ? plan() : ballon());

  window.BF.TERMINALE = { somme, valeur, MVT };
})();
