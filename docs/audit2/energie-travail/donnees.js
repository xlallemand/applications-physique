window.AUDIT = {
 "dossier": "energie-travail",
 "serie": "audit2",
 "titre": "Second audit : Énergie et travail",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, dont 1 de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "229 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "ET2-01",
   "t": "Une réponse bien arrondie est refusée",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 2, « Calcule son énergie cinétique » : l'application affiche 1,2 × 10<sup>5</sup> J et refuse 1,2 × 10<sup>5</sup> J (valeur 1,157 × 10<sup>5</sup>) ; même chose pour 1,4 × 10<sup>5</sup> J (1,447 × 10<sup>5</sup>). 22 tirages sur 150.",
   "prop": "Reprendre dans le moteur de l'application la règle déjà en place dans le moteur commun des cours (<code>bienArrondi</code> dans <code>assets/cours.js</code>) : la valeur affichée par « Afficher la réponse » et tout arrondi correct au nombre de chiffres demandé sont acceptés.",
   "ou": "module_2_questions.html, ligne 35",
   "page": "modules/module_2_questions.html",
   "commit": "cac5602",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Tout arrondi correct est accepté (au moins 2 chiffres significatifs), dans les trois séries et dans les exercices. Contrôlé sur 150 tirages de chaque série : plus aucun refus."
  },
  {
   "id": "ET2-02",
   "t": "Étiquettes coupées au bord des schémas",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "« α = 180° » est coupé dans le schéma du lancer vers le haut et dans celui de la distance d'arrêt (cours 2c, fiche 2, exercices). Au cours 1e, il manque le bas de la lettre du poids P.",
   "prop": "Agrandir la zone de dessin (viewBox) du côté coupé.",
   "ou": "module_2c_cours.html, fiche_2.html, module_4.html, module_1e_cours.html",
   "page": "modules/module_2c_cours.html",
   "commit": "e729b62 8280def",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Zone de dessin agrandie : « α = 180° » et le nom du poids sont entiers."
  }
 ],
 "phase": "resultat"
};
