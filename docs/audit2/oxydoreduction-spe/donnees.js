window.AUDIT = {
 "dossier": "oxydoreduction-spe",
 "serie": "audit2",
 "titre": "Second audit : Oxydoréduction",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit ni à la relecture des textes. La relecture du code du simulateur a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "OX2-01",
   "t": "Les aides annonçaient encore un point de moins après la fin",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Une fois la demi-équation terminée, le bouton restait « Afficher les aides (1 point de moins) » alors que le point n'est plus en jeu.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "module 3, questions, « Dans le sens de la réaction »",
   "page": "modules/module_3_questions.html",
   "commit": "b736855",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le bouton devient « Afficher les aides » dès que la demi-équation est terminée.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
