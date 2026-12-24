window.AUDIT = {
 "dossier": "mecanique-fluides",
 "serie": "audit2",
 "titre": "Second audit : Mouvements d'un fluide",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, dont 1 de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "114 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "MF2-01",
   "t": "Une réponse bien arrondie est refusée",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3, portance d'une aile : la question demande 2 chiffres significatifs, la correction conclut «  = 1 100 Pa », et 1 100 est refusé (valeur 1 137,6). La case affiche « 1 137,6 ». 22 tirages sur 150.",
   "prop": "Reprendre dans le moteur de l'application la règle déjà en place dans le moteur commun des cours (<code>bienArrondi</code> dans <code>assets/cours.js</code>) : la valeur affichée par « Afficher la réponse » et tout arrondi correct au nombre de chiffres demandé sont acceptés.",
   "ou": "module_3_questions.html, ligne 126",
   "page": "modules/module_3_questions.html",
   "commit": "8d3d8e2",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "1 100 est accepté et la case affiche 1 100. La correction écrit « = 1 137,6 Pa », puis « ≈ 1 100 Pa ». La force de la question b) accepte aussi le résultat obtenu avec 1 100 Pa (écart toléré : 5 % au lieu de 3 %)."
  },
  {
   "id": "MF2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 5, question 2.c : 3,6 × 10<sup>2</sup> × 6,0 ≈ 2,1 × 10<sup>3</sup> N (on trouve 2,2 × 10<sup>3</sup> N ; l'application accepte les deux et le signale)</li><li>question 2.d : (2,1 × 10<sup>3</sup>) / 9,81 ≈ 2,2 × 10<sup>2</sup> kg (on trouve 2,1 × 10<sup>2</sup> kg)</li></ul>La case de la question 2.d affiche aussi « 220,234 kg » alors que 2 chiffres sont demandés.",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_4.html, exercice 5",
   "page": "modules/module_4.html",
   "commit": "c952b74",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Question 2.c : 2,2 × 10<sup>3</sup> N (2,1 × 10<sup>3</sup> N reste accepté). Question 2.d : 2,2 × 10<sup>3</sup> / 9,81 ≈ 2,2 × 10<sup>2</sup> kg, case « 220 »."
  }
 ],
 "phase": "resultat"
};
