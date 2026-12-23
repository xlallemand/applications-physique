window.AUDIT = {
 "dossier": "energie-puissance",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 1 : Énergie et puissance",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "70 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "PU2-01",
   "t": "Titre de l'axe vertical coupé",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices : « Énergie électrique (J) » est réduit à « rique (J) » sur le graphique de l'énergie consommée. L'élève ne sait pas ce que porte l'axe.",
   "prop": "Écrire le titre au-dessus du graphique, aligné à gauche.",
   "ou": "module_4.html, énergie électrique en fonction du temps",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "captures/01.jpg",
   "apres": ""
  },
  {
   "id": "PU2-02",
   "t": "Ventilateur : un mauvais choix sans explication",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 1, « Quelle forme d'énergie utile un ventilateur fournit-il ? » : la réponse « énergie chimique » donne seulement « Ce n'est pas ça. ».",
   "prop": "Indice : « Aucune réaction chimique dans un ventilateur : regarde ce que font les pales. »",
   "ou": "module_1_cours.html, ligne 94",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
