/* ============================================================
   Plan de l'application « Incertitudes de mesure (2de) » (outil mathématique, Seconde).
   Moteur, figures et modes d'emploi des calculatrices : incertitudes/modules/ (inc.js, figures.js, situations.js,
   calculatrices.js, inc.css). Communs à la 2de et à la 1re : bases.js (histogrammes, barre de 2 u de chaque côté, page
   d'exercices), etapes.js (étapes de cours), banque.js (questions), tableur.js, repeter.js (simulateur), bases.css.
   Propres à cette application : donnees.js (situations), exercices.js. Ce fichier se charge AVANT inc.js.
   Programme de 2de : calculs légers, comparaison qualitative sur un graphique, ni type A ou B, ni z-score.
   ============================================================ */
(function () {
  'use strict';
  const PLAN = [
    { n: 1, titre: 'La mesure varie', desc: 'Mesures resserrées ou étalées, influence de l\'instrument et du protocole', fiche: 'fiche_1',
      parties: [{ nom: 'La mesure varie', cours: 'module_1_cours', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Exploiter une série de mesures', desc: 'Histogramme, moyenne, écart-type ; au tableur et à la calculatrice', fiche: 'fiche_2',
      sousModules: true,
      parties: [
        { nom: 'Histogramme, moyenne, écart-type', slug: 'serie', cours: 'module_2_cours', noms: { cours: 'Cours : histogramme, moyenne, écart-type' } },
        { nom: 'Histogramme au tableur', simulation: 'module_2_tableur', noms: { simulation: 'Atelier : histogramme au tableur' } },
        { nom: 'Ma calculatrice', simulation: 'module_2_calculatrice', noms: { simulation: 'Ma calculatrice : mode d\'emploi et vérification' } },
        { nom: 'Exploiter une série de mesures', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Incertitude-type et écriture d\'un résultat', desc: 'Ce que veut dire u(x), la barre de 2 u(x) de chaque côté, écrire x = … avec u(x) = …', fiche: 'fiche_3',
      parties: [{ nom: 'Incertitude-type et écriture d\'un résultat', cours: 'module_3_cours', questions: 'module_3_questions' }] },
    { n: 4, titre: 'Comparer à une valeur de référence', desc: 'Sur un graphique : la valeur de référence est-elle dans la barre ?', fiche: 'fiche_4',
      sousModules: true,
      parties: [
        { nom: 'Comparer sur un graphique', slug: 'comparer', cours: 'module_4_cours', noms: { cours: 'Cours : comparer sur un graphique' } },
        { nom: 'Répéter une mesure', simulation: 'module_4_simulation', noms: { simulation: 'Simulateur : répéter une mesure' } },
        { nom: 'Comparer à une valeur de référence', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Exercices', desc: 'Expériences de Seconde, guidées pas à pas', exercices: 'module_5', exNom: 'Exercices 1 à 6', nbEx: 6 },
  ];
  window.INC_APP = { nom: 'Incertitudes de mesure (2de)', id: 'incertitudes-2de', cleEx: 'incertitudes-2de-exercices', plan: PLAN };
})();
