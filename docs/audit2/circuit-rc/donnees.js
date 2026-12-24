window.AUDIT = {
 "dossier": "circuit-rc",
 "serie": "audit2",
 "titre": "Second audit : Circuit RC",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>3 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "190 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "RCC2-01",
   "t": "Une réponse bien arrondie est refusée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3, « Calcule le temps caractéristique τ, en millisecondes » avec 4,7 kΩ et 220 µF : la correction écrit «  ≈ 1,0 s = 1 030 ms », la case affiche 1 034, et 1 000 ms (1,0 s convertie) est refusé. 31 tirages sur 150. L'énoncé ne dit pas combien de chiffres garder.",
   "prop": "Reprendre dans le moteur de l'application la règle déjà en place dans le moteur commun des cours (<code>bienArrondi</code> dans <code>assets/cours.js</code>) : la valeur affichée par « Afficher la réponse » et tout arrondi correct au nombre de chiffres demandé sont acceptés.",
   "ou": "module_3_questions.html, ligne 82",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "RCC2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>question 1.5 : 0,63 × 5,0 ≈ 3,16 V (on trouve 3,15 V, valeur utilisée par la question suivante)</li><li>cartouche d'airbag : 101 / 65,0 / 5 × 101,1 ≈ 31,5 g (on trouve 31,4 g)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_4.html",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "RCC2-03",
   "t": "Quotients de puissances de 10 écrits sans parenthèses",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "6 endroits dans les exercices. Tapée telle quelle à la calculatrice, l'écriture <b>2,0 × 10<sup>−3</sup> / 1,0 × 10<sup>3</sup></b> donne un résultat faux : la division ne porte que sur le premier nombre du dénominateur (sauf avec la touche ×10<sup>x</sup>).",
   "prop": "Écrire une vraie fraction, ou des parenthèses autour du dénominateur, comme le fait déjà l'application « Ondes électromagnétiques ».",
   "ou": "module_4.html",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
