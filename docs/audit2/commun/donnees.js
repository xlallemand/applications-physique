window.AUDIT = {
 "dossier": "commun",
 "serie": "audit2",
 "titre": "Second audit : Points communs à plusieurs applications",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Défauts mineurs partagés par plusieurs applications, regroupés ici pour ne pas les répéter dans chaque rapport.</p><p><b>4 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Mise en page relevée automatiquement à 390 px dans les 85 applications.",
  "Ordre des réponses relevé dans le code (questions dont l'ordre est fixé) et en rejouant les séries.",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "GE2-01",
   "t": "La bonne réponse en premier : les cas isolés",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (15 000 à 40 000 tokens)",
   "constat": "26 autres questions à trois choix ou plus commencent toujours par la bonne réponse, une à trois par application :<ul><li>cinematique : module_1_cours.html l. 99</li><li>cinetique-chimique : module_2b_cours.html l. 100</li><li>circuit-rc : module_1_cours.html l. 79</li><li>energie-cinetique : module_1_cours.html l. 144, 165 ; module_4a_cours.html l. 60</li><li>energie-nucleaire : module_1a_cours.html l. 58, 84</li><li>equilibre-piles : module_1_questions.html l. 92</li><li>incertitudes : etapes.js l. 106, 179 ; variantes.js l. 24</li><li>mecanique-fluides : module_3_questions.html l. 76, 81</li><li>mouvements-rotation : module_3a_cours.html l. 94, 148 ; module_4_cours.html l. 147</li><li>nomenclature-1re : module_2b_cours.html l. 69</li><li>nomenclature : module_2b_cours.html l. 77</li><li>oxydoreduction-spe : module_1_questions.html l. 130</li><li>principe-dynamique : module_3_questions.html l. 87</li><li>satellites-planetes : module_2a_cours.html l. 85</li><li>synthese-organique : module_1a_cours.html l. 111, 114 ; module_2_questions.html l. 46</li><li>transferts-thermiques : module_4_cours.html l. 142</li></ul>Les applications qui en ont quatre ou plus, et « Électrolyse », ont une proposition dans leur rapport.",
   "prop": "Même règle : mélange par défaut.",
   "ou": "Pages et lignes ci-dessus",
   "page": "",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "GE2-02",
   "t": "Boutons ± et « ← Liste des exercices » petits au doigt",
   "type": "Présentation",
   "prio": "basse",
   "cout": "moyen (40 000 à 80 000 tokens)",
   "constat": "Sur un écran de 390 px, le bouton ± à côté des réponses mesure 28 × 38 px dans une trentaine de séries (26 × 34 px pour les exposants). La charte (§8) demande 38 × 42 px, ou 32 × 38 px dans les petits champs. « ← Liste des exercices » ne fait que 29 px de haut dans une quarantaine de pages.",
   "prop": "Remettre 32 px de large au bouton ±, et une zone tactile de 46 px de haut à « ← Liste des exercices » sans changer le texte. Les styles sont copiés dans chaque application : même modification partout.",
   "ou": "Feuilles de style de chaque application (.ph-pm, .ph-retour-liste)",
   "page": "",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "GE2-03",
   "t": "Figures : textes de moins de 7 px sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "moyen (40 000 à 80 000 tokens)",
   "constat": "À 390 px, des textes de figures sont trop petits pour être lus sans agrandir :<ul><li>règle graduée : chiffres de 3,5 à 4 px (« Lecture graphique », modules 1 à 3 et fiche 1), 4,1 px (« Période et fréquence », fiche 2), 5,3 px (« Puissance active », cours 3)</li><li>écran d'oscilloscope : 5,9 px (« Oscilloscope », « Période et fréquence » module 3)</li><li>banc optique : règle à 5,4 px (« Lentilles », simulation)</li><li>transformateur : 6,0 px (« Transport d'électricité », simulation)</li><li>tableau du module 8 de « Proportionnalité » : 6,1 px ; table de montage et schéma : 6,1 à 6,4 px (« Montage électrique »)</li><li>exercices : 6,6 px (« Changements d'état » circuit du dégivrage, « Cinématique » parachutiste), 6,8 px (« Lunette astronomique »)</li></ul>",
   "prop": "Commencer par la règle graduée : à cette taille, n'écrire qu'un chiffre sur deux ou sur cinq, en plus gros. Pour les autres, grossir le texte quand la figure est étroite.",
   "ou": "Figures citées ci-dessus",
   "page": "",
   "commit": "",
   "avant": "captures/03.jpg",
   "apres": ""
  },
  {
   "id": "GE2-04",
   "t": "Espaces insécables oubliées autour de = et de :",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Contrôle des pages rendues sur les 85 applications : 79 sans défaut, 17 oublis dans les six autres.<ul><li>changements-etat : cours 5a, 5b, 5c et entraînement du module 5 (calculs, description du schéma des étapes)</li><li>refraction : module_1_manip et module_3b_manip (« n = 1,00 », « n = 1,33 » sur la figure)</li><li>spectre-signal : fiche_1 et module_1_simulation (« valeur moyenne = 1 V »)</li><li>oxydoreduction-STI2D : module_3b_cours ; titrage-ph : module_3c_titre ; equations-physique-mobile : découverte (« U ÷ U = 1 »)</li></ul>",
   "prop": "Ajouter les espaces insécables.",
   "ou": "Pages citées ci-dessus",
   "page": "",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
