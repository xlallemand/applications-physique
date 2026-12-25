/* ============================================================
   Plan de l'application « Incertitudes de mesure (STI2D) » (outil mathématique, Terminale STI2D).
   Le moteur (questions, séries, figures, modes d'emploi des calculatrices, notice d'un appareil) est celui de
   l'application de Terminale spécialité : incertitudes/modules/ (inc.js, figures.js, situations.js, calculatrices.js,
   notice.js, inc.css). Ce fichier se charge AVANT inc.js, qui utilise window.INC_APP à la place de son propre plan.
   Propres à cette application : sti.js (situations), glisser.js (étiquettes à glisser), outil.js (outil numérique :
   simulation de Monte-Carlo simplifiée), comparer.js (écart en nombre d'incertitudes-types), exercices.js, sti.css.
   ============================================================ */
(function () {
  'use strict';
  const PLAN = [
    { n: 1, titre: 'Vocabulaire et écriture d\'un résultat', desc: 'Valeur de référence, valeur mesurée, incertitude-type, incertitude relative, loi normale ; écrire x = … avec u(x) = …', fiche: 'fiche_1',
      parties: [{ nom: 'Vocabulaire et écriture d\'un résultat', cours: 'module_1_cours', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Incertitude de type A', desc: 'Beaucoup de mesures : moyenne, écart-type et incertitude-type à la calculatrice, mode d\'emploi illustré de ta calculatrice', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Incertitude de type A', slug: 'type-a', cours: 'module_2_cours', noms: { cours: 'Cours : incertitude de type A' } },
        { nom: 'Ma calculatrice', simulation: 'module_2_calculatrice', noms: { simulation: 'Ma calculatrice : mode d\'emploi et vérification' } },
        { nom: 'Incertitude de type A', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Incertitude de type B : la notice d\'un appareil', desc: 'Une seule mesure : graduation, formule fournie, notice d\'un appareil avec un pourcentage et des digits', fiche: 'fiche_3',
      sousModules: true,
      parties: [
        { nom: 'Incertitude de type B', slug: 'type-b', cours: 'module_3a_cours', noms: { cours: 'Cours a : incertitude de type B' } },
        { nom: 'Notice d\'un appareil', slug: 'notice', cours: 'module_3b_cours', noms: { cours: 'Cours b : le digit et la précision Δ' } },
        { nom: 'Notice : la bonne ligne', slug: 'ligne', cours: 'module_3b2_cours', noms: { cours: 'Cours c : choisir la bonne ligne de la notice' } },
        { nom: 'Incertitude de type B', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Incertitude d\'une grandeur calculée', desc: 'Outil numérique : glisser les valeurs, lancer la simulation, lire l\'incertitude-type composée ; sources d\'erreur ; améliorer un protocole', fiche: 'fiche_4',
      sousModules: true,
      parties: [
        { nom: 'Avec un outil numérique', slug: 'outil', cours: 'module_4a_cours', noms: { cours: 'Cours a : utiliser un outil numérique' } },
        { nom: 'Outil numérique', simulation: 'module_4_outil', noms: { simulation: 'Simulateur : incertitude composée' } },
        { nom: 'Sources d\'erreur et protocole', slug: 'sources', cours: 'module_4b_cours', noms: { cours: 'Cours b : sources d\'erreur, améliorer un protocole' } },
        { nom: 'Grandeur calculée', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Comparer à une valeur de référence', desc: 'Écart en nombre d\'incertitudes-types ; valeurs compatibles ou non ; reconnaître la question sous ses différentes formes', fiche: 'fiche_5',
      sousModules: true,
      parties: [
        { nom: 'Écart en nombre d\'incertitudes-types', slug: 'ecart', cours: 'module_5a_cours', noms: { cours: 'Cours a : l\'écart en nombre d\'incertitudes-types' } },
        { nom: 'S\'adapter à l\'énoncé', slug: 'enonces', cours: 'module_5b_cours', noms: { cours: 'Cours b : s\'adapter à l\'énoncé' } },
        { nom: 'Comparer à une valeur de référence', questions: 'module_5_questions' }] },
    { n: 6, titre: 'Exercices', desc: 'Situations du type de celles du bac STI2D, guidées pas à pas', exercices: 'module_6', exNom: 'Exercices 1 à 11', nbEx: 11 },
  ];
  window.INC_APP = { nom: 'Incertitudes de mesure (STI2D)', id: 'incertitudes-sti2d', cleEx: 'incertitudes-sti2d-exercices', plan: PLAN };
})();
