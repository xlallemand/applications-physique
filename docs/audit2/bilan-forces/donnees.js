window.AUDIT = {
 "dossier": "bilan-forces",
 "serie": "audit2",
 "titre": "Second audit : Bilan des forces",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (BF2-02), aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (1). 1 proposition de priorité basse attend ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "560 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses. Non applicable aux séries 3 et 6.",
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
   "id": "BF2-01",
   "t": "Marteau : le point 2 sur la légende",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 4 : le numéro 2 est écrit sur « manche en bois ».",
   "prop": "Placer la légende sous le manche.",
   "ou": "module_4_questions.html, marteau",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "captures/01.jpg",
   "apres": ""
  },
  {
   "id": "BF2-02",
   "t": "Le diagramme objets-actions se bloque à six bulles",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 2 et 3b, « À toi » : si l'élève coche les trois objets à distance (Terre, aimant, objet électrisé) puis les trois objets de contact, une erreur JavaScript survient et le diagramme n'est plus mis à jour : la sixième bulle n'apparaît pas. Sur la capture, « La crosse » est cochée mais absente du diagramme. Même chose si la première question a déjà été validée. L'élève qui coche tout se trompe, mais c'est justement lui qui a besoin de voir ses bulles.",
   "prop": "Prévoir trois places en haut du diagramme (le code n'en a que deux).",
   "ou": "modules/bf.js, ligne 802 (XH)",
   "page": "modules/module_2_cours.html",
   "commit": "8d53620",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le diagramme montre toutes les bulles cochées, même si l'élève coche tout : au-delà de trois par rangée, elles sont réparties sur la largeur."
  },
  {
   "id": "BF2-03",
   "t": "« objets-actions » ou « objet-action » ?",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le titre du module écrit « diagramme objets-actions », tous les autres textes « diagramme objet-action ».",
   "prop": "Écrire « objets-actions » partout. Si tu préfères « objet-action », choisis « Modifier » et écris-le.",
   "ou": "titre du module et textes",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "relecture": true
  }
 ]
};
