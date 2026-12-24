window.AUDIT = {
 "dossier": "transferts-thermiques",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 5 : Flux et transferts thermiques",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "122 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs. Le code des simulateurs n'a pas été relu.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "TR2-01",
   "t": "« cède de l'énergie à le glaçon »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 1 : « la pièce cède de l'énergie à le glaçon, qui se réchauffe », « à le bol de soupe ». La faute est dans la bonne réponse : elle peut même la faire repérer.",
   "prop": "« au glaçon », « au bol de soupe ».",
   "ou": "module_1_questions.html, lignes 120 et 121",
   "page": "modules/module_1_questions.html",
   "commit": "ffcdb3a",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« au glaçon », « au bol de soupe »."
  },
  {
   "id": "TR2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 19 p. 77 : 68 × 24 × 3 600 ≈ 5,8 × 10<sup>6</sup> J (on trouve 5,9 × 10<sup>6</sup> J)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_5.html, exercice 19 p. 77",
   "page": "modules/module_5.html",
   "commit": "9232a57",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Q<sub>B</sub> = 67,7 × 24 × 3 600 ≈ 5,8 × 10<sup>6</sup> J : flux gardé avec trois chiffres."
  }
 ],
 "phase": "resultat"
};
