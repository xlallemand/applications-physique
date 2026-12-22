// Audit de bilan-forces : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "bilan-forces",
 "titre": "Audit : bilan des forces",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Application très solide : une méthode unique (diagramme objet-action), 30 situations, tous les mauvais choix expliqués, aucune erreur de physique relevée. Il manque un vrai niveau Terminale.</p><p><b>5 propositions</b> (BF-01 à BF-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 12 cours, les séries 1, 2, 4 et 5 et les 5 fiches ; séries 3 et 6 (choix du niveau) lues dans le code.",
  "25 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "Sens et point de départ des forces, compensations et poids vérifiés.",
  "Atelier ouvert à 390 px, les 30 situations non jouées une à une. Non testé : tracé des forces au doigt, rechargement au milieu d'une série, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "BF-01",
   "t": "Le niveau Terminale est le même que celui de 1re",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Séries 3 et 6 : choisir « 1re » ou « Terminale » donne les mêmes sortes de questions et les mêmes situations. Le mot « galiléen » n'apparaît nulle part : le principe d'inertie est énoncé « dans un référentiel terrestre ».",
   "prop": "Au niveau Terminale : référentiel galiléen dans le cours 5b, puis deux sortes de questions en plus, direction de Σ F à partir du mouvement (deuxième loi) et valeur d'une force à l'équilibre par projection.",
   "ou": "module_5b_cours.html, module_3_questions.html, module_6_questions.html",
   "page": "modules/module_6_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "BF-02",
   "t": "Deux noms pour la même force",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 3d : le texte note la poussée d'Archimède F<sub>archi</sub>, le diagramme et le dessin du bouchon juste en dessous la notent F<sub>eau</sub>.",
   "prop": "Écrire F<sub>archi</sub> partout ; garder F<sub>eau</sub> comme réponse acceptée.",
   "ou": "situations.js",
   "page": "modules/module_3d_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "BF-03",
   "t": "Lettres trop petites sur les dessins des fiches",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les légendes du centre de masse font 5,1 px (fiche 4) et celles du palet et du skieur 7,9 px (fiche 3).",
   "prop": "Une figure par ligne en pleine largeur, ou lettres plus grosses sur petit écran.",
   "ou": "fiche_3.html, fiche_4.html",
   "page": "modules/fiche_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "BF-04",
   "t": "Zéro perdu et accord",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 3a : « 196,2 / 9,81 = 20 kg » au lieu de 20,0 kg. Série 6 : « Quelle est la direction et le sens de la… ».",
   "prop": "Écrire 20,0 kg et « Quels sont la direction et le sens de la… ».",
   "ou": "module_3a_cours.html, module_6_questions.html",
   "page": "modules/module_6_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "BF-05",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "43 espaces manquantes à l'affichage, surtout dans l'atelier (« Étape 1 / 6 », « 0 / 30 »).",
   "prop": "Correction automatique des fichiers.",
   "ou": "situations.js, module_6_questions.html",
   "page": "modules/module_6_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
