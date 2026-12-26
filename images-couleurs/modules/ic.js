/* ============================================================
   Application « Images et couleurs » (Première spécialité, chapitre 8).
   Partie faite : les lentilles minces convergentes.

   Le moteur (nombres, questions, séries, écritures, figures sur quadrillage, grandeurs
   algébriques) est celui de « Lunette astronomique », objet LA :
     ../../lunette-astronomique/modules/la.js, construction.js, figures.js, algebrique.js
   Ce fichier, chargé juste après la.js, donne à l'application son propre plan
   (SOM.init remplace celui de la lunette).
   Constructions de l'image et figures du cours : modules/construction-image.js (objet IC).

   IC.PLAN, IC.menu(cle), IC.accueil(zone)
   IC.cal(h)      résultat mis en valeur dans un calcul
   IC.B           grandeurs algébriques déjà surmontées de leur barre : IC.B.OA, OAp, AB, ApBp, OF, OFp
   IC.CONJ        relation de conjugaison (HTML)
   ============================================================ */
(function () {
  'use strict';

  const PLAN = [
    { n: 1, titre: 'Construire l\'image d\'un objet', desc: 'Foyers et trois rayons particuliers, image réelle, image virtuelle (loupe) ; série de constructions sur la figure', fiche: 'fiche_1',
      parties: [{ nom: 'Construire l\'image d\'un objet', cours: 'module_1_cours', questions: 'module_1_questions', noms: { questions: 'Questions : constructions' } }] },
    { n: 2, titre: 'Grandissement et relation de conjugaison', desc: 'Grandeurs algébriques et leur signe, grandissement γ et retournement de l\'image, relation de conjugaison', fiche: 'fiche_2', sousModules: true,
      parties: [
        { nom: 'Grandeurs algébriques', slug: 'algebrique', cours: 'module_2a_cours', noms: { cours: 'Cours : grandeurs algébriques' } },
        { nom: 'Grandissement', slug: 'grandissement', cours: 'module_2b_cours', noms: { cours: 'Cours : grandissement' } },
        { nom: 'Relation de conjugaison', slug: 'conjugaison', cours: 'module_2c_cours', noms: { cours: 'Cours : relation de conjugaison' } },
        { nom: 'Relations', questions: 'module_2_questions', noms: { questions: 'Questions : relations' } }] },
    { n: 3, titre: 'Constructions et relations', desc: 'Construire l\'image, la mesurer sur la figure, puis la retrouver par le calcul (ou l\'inverse)',
      parties: [{ nom: 'Constructions et relations', questions: 'module_3_questions', noms: { questions: 'Questions : constructions et relations' } }] },
    { n: 4, titre: 'L\'infini et le plan focal sont conjugués', desc: 'À savoir faire : dire où est l\'image d\'un objet très éloigné et celle d\'un objet placé au foyer objet, puis construire ces images. Indispensable pour la lunette astronomique de terminale', fiche: 'fiche_4', sousModules: true,
      parties: [
        { nom: 'L\'infini et le plan focal', slug: 'infini', cours: 'module_4_cours', noms: { cours: 'Cours : l\'infini et le plan focal' } },
        { nom: 'Préparer la terminale', externe: { app: 'lunette-astronomique', page: 'module_2_cours', nom: 'Préparer la terminale : l\'infini et le plan focal sont conjugués', appNom: 'Lunette astronomique' } }] },
    // module 5 : le simulateur est dans l'application « Modèle de l'œil » (page externe ↗, assets/sommaire.js)
    { n: 5, titre: 'L\'œil', desc: 'À savoir faire : expliquer comment l\'œil accommode, reconnaître un œil myope ou hypermétrope et choisir la lentille qui corrige sa vision',
      parties: [{ nom: 'Voir net : accommoder, corriger', externe: { app: 'modele-oeil', page: 'module_2_simulation', nom: 'Simulateur : accommodation et correction de la vision', appNom: 'Modèle de l\'œil' } }] },
  ];
  window.SOM.init({ nom: 'Images et couleurs', id: 'images-couleurs', plan: PLAN });

  const LA = window.LA, B = {};
  if (LA) {
    Object.assign(B, { OA: LA.bar('OA'), OAp: LA.bar('OA′'), AB: LA.bar('AB'), ApBp: LA.bar('A′B′'), OF: LA.bar('OF'), OFp: LA.bar('OF′') });
  }
  window.IC = {
    PLAN, B,
    menu: cle => window.SOM.menu(cle),
    accueil: zone => window.SOM.accueil(zone),
    cal: h => `<span class="c">${h}</span>`,
    CONJ: LA ? `${LA.fr('1', B.OAp)} − ${LA.fr('1', B.OA)} = ${LA.fr('1', 'f′')}` : '',
  };
})();
