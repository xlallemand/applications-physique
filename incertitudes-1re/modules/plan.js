/* ============================================================
   Plan de l'application « Incertitudes de mesure (1re spé) » (outil mathématique, Première spécialité).
   Moteur, figures et modes d'emploi des calculatrices : incertitudes/modules/ (inc.js, figures.js, situations.js,
   calculatrices.js, inc.css). Communs à la 2de et à la 1re : bases.js, etapes.js, banque.js, tableur.js, repeter.js,
   bases.css (voir incertitudes-2de/modules/plan.js). Propres à cette application : donnees.js (situations, évaluation
   de type B), exercices.js. Ce fichier se charge AVANT inc.js.
   Programme de 1re : type A, type B sur une mesure unique (formules fournies), comparaison qualitative sur un graphique ;
   ni z-score, ni incertitude composée (programme de Terminale).
   ============================================================ */
(function () {
  'use strict';
  const PLAN = [
    { n: 1, titre: 'Exploiter une série de mesures', desc: 'Variabilité, histogramme, moyenne et écart-type ; au tableur et à la calculatrice', fiche: 'fiche_1',
      sousModules: true,
      parties: [
        { nom: 'Variabilité, histogramme, écart-type', slug: 'serie', cours: 'module_1_cours', noms: { cours: 'Cours : variabilité, histogramme, écart-type' } },
        { nom: 'Histogramme au tableur', simulation: 'module_1_tableur', noms: { simulation: 'Atelier : histogramme au tableur' } },
        { nom: 'Ma calculatrice', simulation: 'module_1_calculatrice', noms: { simulation: 'Ma calculatrice : mode d\'emploi et vérification' } },
        { nom: 'Exploiter une série de mesures', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Incertitude-type de type A', desc: 'Plusieurs mesures : sens de u(x), calcul avec l\'écart-type, écriture du résultat', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Évaluation de type A', slug: 'type-a', cours: 'module_2_cours', noms: { cours: 'Cours : évaluation de type A' } },
        { nom: 'Répéter une mesure', simulation: 'module_2_simulation', noms: { simulation: 'Simulateur : répéter une mesure' } },
        { nom: 'Incertitude-type de type A', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Incertitude-type de type B', desc: 'Une seule mesure : graduation, tolérance, précision d\'un appareil (formules fournies)', fiche: 'fiche_3',
      parties: [{ nom: 'Incertitude-type de type B', cours: 'module_3_cours', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Comparer à une valeur de référence', desc: 'Sur un graphique : la valeur de référence est-elle dans la barre ?', fiche: 'fiche_4',
      parties: [{ nom: 'Comparer à une valeur de référence', cours: 'module_4_cours', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Exercices', desc: 'Expériences de Première, guidées pas à pas', exercices: 'module_5', exNom: 'Exercices 1 à 6', nbEx: 6 },
  ];
  window.INC_APP = { nom: 'Incertitudes de mesure (1re spé)', id: 'incertitudes-1re', cleEx: 'incertitudes-1re-exercices', plan: PLAN };
})();
