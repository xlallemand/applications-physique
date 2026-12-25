window.AUDIT = {
 "dossier": "titrage-ph",
 "serie": "audit2",
 "titre": "Second audit : TP : titrage pH-métrique du Destop",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (TP2-01), aucune de priorité haute.</p>",
 "verifie": [
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "TP2-01",
   "t": "« NaN % » avec un volume équivalent très petit",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Module 4, tableau des groupes : si l'élève saisit 0,05 mL (accepté, comme tout volume entre 0 et 25 mL), la moyenne et l'écart-type restent vides et l'incertitude s'affiche « NaN % ».",
   "prop": "Refuser un volume trop éloigné du volume équivalent attendu, avec un message.",
   "ou": "module_4_incertitudes.html, vers la ligne 96",
   "page": "modules/module_4_incertitudes.html",
   "commit": "198388f2",
   "avant": "",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Un volume hors de l'intervalle 4,5 à 18 mL est refusé, avec un message.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ]
};
