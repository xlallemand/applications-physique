/* ============================================================
   Programme de révision : contenu des séances (à modifier pour un autre programme)

   PLAN.seances = [{
     date:    'AAAA-MM-JJ',
     titre, matiere ('chimie' | 'physique' : couleur de la page), but (une phrase),
     repos:   true (jour sans séance, sans étapes),
     etapes:  [{ app, page     dossier de l'application et page (modules/<page>.html)
                 type          'cours' | 'serie' | 'fiche'
                 titre, min    durée prévue en minutes
                 fiche         (facultatif) fiche ouverte par le bouton « Fiche » pendant l'étape
                 bonus         true : proposée seulement s'il reste du temps }]
   }]
   Une page n'apparaît qu'une fois dans le programme : app + '/' + page sert de clé.
   ============================================================ */
(function () {
  'use strict';

  // fiches ouvertes pendant une étape, sans perdre la série en cours
  const F = {
    equilibrer: 'equilibrer-reactions/modules/fiche_2.html',
    ions: 'equilibrer-reactions/modules/fiche_5.html',
    titrage: 'titrages-1re/modules/fiche_1.html',
    colorimetrie: 'titrages-1re/modules/fiche_2.html',
    construction: 'images-couleurs/modules/fiche_1.html',
    relations: 'images-couleurs/modules/fiche_2.html',
    syntheses: 'couleurs/modules/fiche_1.html',
    objets: 'couleurs/modules/fiche_2.html',
  };
  const ER = 'equilibrer-reactions', TI = 'titrages-1re', IC = 'images-couleurs', CO = 'couleurs';

  window.PLAN = {
    duree: 30,                                    // minutes par jour
    seances: [
      { date: '2026-12-27', titre: 'Équilibrer une réaction', matiere: 'chimie',
        but: 'Refaire les séries de questions : équilibrer sera utile dès demain pour le titrage.',
        etapes: [
          { app: ER, page: 'fiche_2', type: 'fiche', titre: 'La méthode pour équilibrer', min: 3 },
          { app: ER, page: 'module_3', type: 'serie', titre: 'Réactions faciles', min: 10, fiche: F.equilibrer },
          { app: ER, page: 'module_4', type: 'serie', titre: 'Réactions moins faciles', min: 14, fiche: F.equilibrer },
          { app: ER, page: 'module_5_questions', type: 'serie', titre: 'Équations avec des ions', min: 10, fiche: F.ions, bonus: true },
        ] },
      { date: '2026-12-28', titre: 'Titrage : le principe', matiere: 'chimie',
        but: 'Comprendre l\'équivalence et écrire la réaction de titrage.',
        etapes: [
          { app: TI, page: 'module_1a_cours', type: 'cours', titre: 'Principe du titrage et équivalence', min: 13 },
          { app: TI, page: 'module_1b_cours', type: 'cours', titre: 'Écrire la réaction de titrage', min: 12 },
        ] },
      { date: '2026-12-29', titre: 'Titrage : s\'entraîner', matiere: 'chimie',
        but: 'Passer du schéma à la concentration inconnue, puis repérer l\'équivalence avec la couleur. Prends ta calculatrice et une feuille.',
        etapes: [
          { app: TI, page: 'module_1_questions', type: 'serie', titre: 'Schéma et équation du titrage', min: 20, fiche: F.titrage },
          { app: TI, page: 'module_2_cours', type: 'cours', titre: 'Titrage colorimétrique', min: 8 },
        ] },
      { date: '2026-12-30', titre: 'Lentilles : construire l\'image', matiere: 'physique',
        but: 'Tracer les rayons particuliers et trouver l\'image d\'un objet.',
        etapes: [
          { app: IC, page: 'module_1_cours', type: 'cours', titre: 'Construire l\'image d\'un objet', min: 10 },
          { app: IC, page: 'module_1_questions', type: 'serie', titre: 'Constructions', min: 12, fiche: F.construction },
          { app: IC, page: 'module_2a_cours', type: 'cours', titre: 'Grandeurs algébriques', min: 7 },
        ] },
      { date: '2026-12-31', titre: 'Lentilles : les relations, puis Couleurs', matiere: 'physique',
        but: 'Calculer la taille et la position de l\'image, puis commencer les couleurs.',
        etapes: [
          { app: IC, page: 'module_2b_cours', type: 'cours', titre: 'Grandissement', min: 10 },
          { app: IC, page: 'module_2c_cours', type: 'cours', titre: 'Relation de conjugaison', min: 8 },
          { app: CO, page: 'module_1a_cours', type: 'cours', titre: 'Synthèse additive : les lumières', min: 8 },
        ] },
      { date: '2027-01-01', repos: true, titre: 'Pas de séance' },
      { date: '2027-01-02', titre: 'Lentilles : calculer, puis Couleurs', matiere: 'physique',
        but: 'S\'entraîner sur les deux relations, puis continuer les couleurs. Prends ta calculatrice.',
        etapes: [
          { app: IC, page: 'module_2_questions', type: 'serie', titre: 'Grandissement et conjugaison', min: 20, fiche: F.relations },
          { app: CO, page: 'module_1b_cours', type: 'cours', titre: 'Synthèse soustractive : filtres, peintures', min: 9 },
        ] },
      { date: '2027-01-03', titre: 'Couleurs', matiere: 'physique',
        but: 'Prévoir la couleur obtenue avec des lumières, des filtres et des objets éclairés.',
        etapes: [
          { app: CO, page: 'module_1_questions', type: 'serie', titre: 'Synthèses additive et soustractive', min: 8, fiche: F.syntheses },
          { app: CO, page: 'module_2_cours', type: 'cours', titre: 'Couleur des objets', min: 9 },
          { app: CO, page: 'module_2_questions', type: 'serie', titre: 'Couleur des objets', min: 8, fiche: F.objets },
          { app: TI, page: 'module_2_questions', type: 'serie', titre: 'Titrage : repérer l\'équivalence', min: 10, fiche: F.colorimetrie, bonus: true },
        ] },
    ],
  };
})();
