// Audit de oxydoreduction-spe : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "oxydoreduction-spe",
 "titre": "Audit : oxydoréduction (spé)",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : progression pas à pas, outils de demi-équation et d'équation, toutes les erreurs expliquées, aucune erreur de chimie relevée. Il ne reste que des retouches.</p><p><b>4 propositions</b> (OX-01 à OX-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 8 cours, les 3 séries, l'entraînement du module 4 et les 3 fiches, réponses et corrections comprises.",
  "17 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "Demi-équations et équations proposées vérifiées (éléments et charges).",
  "Séries tirées de nombreuses fois.",
  "Non testé : glisser-déposer des outils au doigt, flashcards et boîte de révision, rechargement au milieu d'une série, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "OX-01",
   "t": "Flèche ou signe = dans une demi-équation",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Tout le cours 1c écrit « Zn → Zn<sup>2+</sup> + 2 e<sup>−</sup> », jusque dans ses questions, puis conclut : « Dans la suite, on n'écrit jamais de flèche ». L'élève apprend une écriture pour l'abandonner aussitôt.",
   "prop": "Écrire le signe = dès le cours 1c, le sens étant donné par l'espèce placée à gauche ; garder une phrase qui explique pourquoi.",
   "ou": "modules/module_1c_cours.html",
   "page": "modules/module_1c_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "OX-02",
   "t": "Tableau de la fiche 2 trop large",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, le tableau des 4 étapes fait 414 px pour 328 : la fin de la demi-équation est hors de l'écran.",
   "prop": "Sur petit écran, mettre l'étape au-dessus de sa demi-équation.",
   "ou": "modules/fiche_2.html",
   "page": "modules/fiche_2.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "OX-03",
   "t": "« Range les 1 carte »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Quand un cours n'a qu'une flashcard (cours 2b) : « Range les 1 carte de ce cours » et « Ajouter les 1 carte à mes révisions ».",
   "prop": "« Range la carte de ce cours », « Ajouter la carte ». Le texte vient d'un fichier commun : la correction vaut pour toutes les applications.",
   "ou": "assets/revisions.js",
   "page": "modules/module_2b_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "OX-04",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "92 espaces manquantes à l'affichage autour de = et /, surtout dans la méthode en une page.",
   "prop": "Correction automatique des fichiers.",
   "ou": "module_3_cours.html, ox.js, reaction.js",
   "page": "modules/module_4_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
