// Audit de nomenclature-1re : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "nomenclature-1re",
 "titre": "Audit : nomenclature (1re)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application très solide, bâtie sur le même moteur que celle de Terminale : aucun nom faux trouvé. Elle partage aussi ses défauts de séries : le nom s'affiche pendant qu'on dessine, les groupes s'entourent tout seuls, 20 questions d'affilée. À décider en même temps que pour la Terminale.</p><p><b>5 propositions</b> (NP-01 à NP-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "900 molécules fabriquées au hasard (alcanes, alcools, aldéhydes, cétones, acides) : le nom relu par le moteur redonne toujours la même molécule. Ce moteur avait été comparé à un logiciel indépendant pour l'audit de « Nomenclature » (Terminale).",
  "Les 9 cours, les 4 fiches et les données des 5 exercices relus. Flashcards : non relues, tu les avais déjà validées.",
  "Les 4 séries jouées une fois (16 à 18 questions sur 20 atteintes dans le temps du test) : réponses et explications cohérentes.",
  "30 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : dessin et sélection d'atomes au doigt, vidéos."
 ],
 "props": [
  {
   "id": "NP-01",
   "t": "Les outils donnent la réponse dans les questions notées",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans « Du nom à la formule », le nom de ce que l'élève dessine s'affiche en direct (« Ta molécule : 2-méthylhexane ») : il suffit de modifier le dessin jusqu'à lire le bon nom. Même chose à l'exercice 3. C'est le défaut NO-01 de l'application de Terminale, dont le défaut voisin NO-02 (groupes entourés avant « Valider ») vient du même outil.",
   "prop": "Même choix que pour NO-01 et NO-02 : dans les séries et les exercices, pas de nom en direct et pas de cadre avant « Valider ». Les garder dans les cours et les ateliers.",
   "ou": "modules/module_2_questions.html, module_3_questions.html, exercices.js",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NP-02",
   "t": "Séries de 20 questions",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les quatre séries ont 20 questions, contre 10 dans la charte. La série 1 demande plusieurs dessins et conversions, la série 2 commence par des questions faciles et garde les 4 noms sans aide pour la fin : beaucoup d'élèves n'y arriveront pas.",
   "prop": "10 questions par série, sans perdre de type de question (même solution que NO-03).",
   "ou": "modules/module_1, 2, 3, 5_questions.html",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NP-03",
   "t": "Formule développée confondue avec le schéma de Lewis",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours définit la « formule développée (formule de Lewis) » avec tous les doublets non liants. Au programme, ce sont deux représentations différentes : la formule développée montre les atomes et les liaisons, le schéma de Lewis ajoute les doublets non liants. Un élève qui les confond perd des points.",
   "prop": "Distinguer les deux en une phrase : « avec les doublets non liants, c'est le schéma de Lewis ». Les dessins peuvent rester.",
   "ou": "modules/module_1b_cours.html, fiche_1.html",
   "page": "modules/module_1b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NP-04",
   "t": "Trois fautes dans des phrases fabriquées",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Écris la formule brute du éthane » (aussi du heptane, du octane, du hexane), « À quelle famille appartient le acide 2-méthylpentanoïque ? », « Range les 1 carte de ce cours » (cette dernière dans toutes les applications avec flashcards).",
   "prop": "« de l'éthane », « l'acide… », « Range la carte de ce cours ».",
   "ou": "modules/module_2a_cours.html, module_2_questions.html, module_3_questions.html, assets/revisions.js",
   "page": "modules/module_2a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NP-05",
   "t": "Longs modes d'emploi avant les ateliers",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans les ateliers « Nommer » et « Dessiner », un texte d'une trentaine de lignes précède l'outil sur téléphone. L'élève voit un écran entier de consignes, à chaque visite. 26 espaces insécables manquent aussi dans l'application.",
   "prop": "Deux phrases, et le reste dans un bloc « Comment s'entraîner ? » replié.",
   "ou": "modules/module_2_dessiner.html, module_2_nommer.html, module_3_nommer.html",
   "page": "modules/module_2_dessiner.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
