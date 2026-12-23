/* ============================================================
   Figures du cours et de la fiche du module 1 (outils de figure.js et construction.js)
   LT.EX                      situation suivie dans le cours : f′ = 2 cm, OA = 6 cm, AB = 2 cm (1 carreau = 1 cm)
   LT.figFoyer(zone, s)       faisceau parallèle à l'axe qui converge en F′ (s = 1), ou rayons issus de F
                              qui ressortent parallèles à l'axe (s = −1)
   LT.figRayon(zone, type)    un rayon particulier issu de B ('parallele', 'centre', 'foyer')
   LT.figEtape(zone, n)       construction pas à pas, étape n : 1 rayon parallèle, 2 rayon par O, 3 point B′, 4 image A′B′
   ============================================================ */
(function () {
  'use strict';

  // f′ = 2 cm, OA = 6 cm, AB = 2 cm → OA′ = 3 cm, A′B′ = 1 cm, γ = 0,5
  const EX = LT.donnees({ f: 2, OA: 6 }, 2, 1);

  function figFoyer(zone, s) {
    const f = 3, F = LT.figure(zone, { f, xmin: -7, xmax: 7, ymax: 3.5, aria: s > 0 ? 'Rayons parallèles à l\'axe optique qui convergent au foyer image F′' : 'Rayons issus du foyer objet F qui ressortent parallèles à l\'axe optique' });
    [2, 1, -1, -2].forEach(y => {
      const I = [0, y];
      if (s > 0) { F.rayon('rayons', [-7, y], I); F.rayon('rayons', I, [f, 0]); F.rayon('rayons', [f, 0], F.bord([f, 0], [f, -y])); }
      else { F.rayon('rayons', [-f, 0], I); F.rayon('rayons', I, [7, y]); }
    });
    LT.sensLumiere(F);
    return F;
  }
  const figRayon = (zone, type) => {
    const ctx = { d: EX, foyersVus: true };
    LT.figureAB(ctx, zone, { aria: 'Rayon issu de B ' + LT.TYPES[type].label });
    LT.dessinerRayon(ctx, type);
  };
  function figEtape(zone, n) {
    const ctx = { d: EX, foyersVus: true }, d = EX;
    const F = LT.figureAB(ctx, zone, { aria: 'Construction de l\'image A′B′, étape ' + n });
    LT.dessinerRayon(ctx, 'parallele');
    if (n >= 2) LT.dessinerRayon(ctx, 'centre');
    const nom = (p, t, dy) => F.S.texte('textes', F.c([p[0] + 0.45, p[1] + dy]), t, { cls: 'opt-nom-pt' });
    if (n >= 3) { F.S.cercle('textes', F.c(d.Bi), 4.5, 'opt-pose'); nom(d.Bi, 'B′', -0.45); }
    if (n >= 4) { F.fleche('textes', d.Ai, d.Bi, 'opt-image'); nom(d.Ai, 'A′', 0.55); }
  }
  Object.assign(LT, { EX, figFoyer, figRayon, figEtape });
})();
