window.AUDIT = {
 "dossier": "satellites-planetes",
 "serie": "audit2",
 "titre": "Second audit : Mouvement des satellites et des planètes",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "157 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "SP2-01",
   "t": "« autour de Uranus », « Masse de un satellite »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Élisions oubliées quand le nom est tiré au hasard : « Titania décrit autour de Uranus… », « Masse de un satellite Sentinel », « Pour des satellites de Uranus… ».",
   "prop": "« d'Uranus », « d'un satellite Sentinel ».",
   "ou": "module_1_questions.html (lignes 57 à 64), module_2_questions.html (lignes 89 et 93), module_2b_cours.html (lignes 101 et 102)",
   "page": "modules/module_1_questions.html",
   "commit": "0f53b9f",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« d'Uranus », « d'un satellite Sentinel »."
  },
  {
   "id": "SP2-02",
   "t": "Onglet Périodes : écart annoncé arrondi au plus proche",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "« T²/a³ varie de moins de X % » arrondissait X au plus proche : l'écart réel pouvait dépasser la valeur annoncée.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "kepler.js, onglet Périodes",
   "page": "modules/module_2_simulation.html",
   "commit": "a417640",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "X est arrondi par excès : la phrase est toujours vraie.",
   "relecture": true
  }
 ],
 "phase": "resultat"
};
