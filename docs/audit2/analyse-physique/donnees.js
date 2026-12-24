window.AUDIT = {
 "dossier": "analyse-physique",
 "serie": "audit2",
 "titre": "Second audit : Méthodes physiques d'analyse",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (AP2-01), aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "AP2-01",
   "t": "Sérum physiologique : l'écart relatif accepte 0",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 4 : quand l'écart attendu vaut 0,11 %, la tolérance est de 0,61. Répondre 0, ou 0,011 (erreur de facteur 10), est compté juste.",
   "prop": "Réduire la tolérance pour les petits écarts : accepter les arrondis corrects seulement.",
   "ou": "module_4_questions.html (conforme, série « Sérum physiologique »)",
   "page": "modules/module_4_questions.html",
   "commit": "e54c712",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Pour un écart inférieur à 1 %, la tolérance est de 15 % de la valeur : 0 et l'erreur de facteur 10 sont refusés, avec l'indication « Multiplie par 100 »."
  },
  {
   "id": "AP2-02",
   "t": "Exercice 12 (diiode) : k arrondi à 9,0 × 10⁻⁴ au lieu de 8,95 × 10⁻⁴",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "La régression par l'origine donne k = 8,95 × 10<sup>−4</sup> L·µmol<sup>−1</sup>. Le cours, la fiche 3, le module 4 et l'exercice écrivent 9,0 × 10<sup>−4</sup>. La concentration trouvée change de 0,6 % (571 au lieu de 574 µmol·L<sup>−1</sup>).",
   "prop": "Écrire 8,95 × 10<sup>−4</sup> partout, et sur ta feuille. « Refuser » garde 9,0 × 10<sup>−4</sup>.",
   "ou": "exercices.js, fiche_3.html, module_3b_cours.html, module_4_questions.html",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "relecture": true
  },
  {
   "id": "AP2-03",
   "t": "Droite d'étalonnage : point dessiné trop bas",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "La mesure à 40 mmol·L⁻¹ (407,5 mS·m⁻¹) dépassait le haut du graphique, gradué jusqu'à 400 : le point était dessiné à 400.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "sim-etalon.js, conductimétrie",
   "page": "modules/module_3_simulation.html",
   "commit": "e4aaa89",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le graphique va jusqu'à 450 mS·m⁻¹.",
   "relecture": true
  }
 ]
};
