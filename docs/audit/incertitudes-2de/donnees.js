// Audit de incertitudes-2de : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "incertitudes-2de",
 "titre": "Audit : incertitudes de mesure (2de)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très bonne entrée dans le sujet : on part de la variabilité, on construit l'histogramme, on compare sans z-score. Niveau et vocabulaire bien choisis pour la 2de. La même formulation qu'en 1re est à corriger.</p><p><b>2 propositions</b> (IS-01 à IS-02). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Tous les textes lus ; exemples et corrections des 6 exercices recalculés : justes.",
  "Les quatre séries jouées deux ou trois fois, avec les bonnes réponses puis toutes les mauvaises : aucune anomalie.",
  "17 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : les défis du simulateur (le même qu'en 1re, essayé là-bas), la marche à suivre sur un vrai tableur, le tactile sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "IS-01",
   "t": "« 95 % des mesures se trouveraient dans cet intervalle » : c'est environ 84 %",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Même formulation que IP-01 : le cours 3, la fiche 3 et toutes les barres annoncent que 95 % des nouvelles mesures tomberaient dans la barre. Autour d'une mesure, elle-même décalée, une simulation donne 84 %. Ce qui vaut 95 %, c'est la chance que la barre contienne la vraie valeur, et c'est ce qui sert au module 4.",
   "prop": "« La barre a environ 95 % de chances de contenir la vraie valeur. » Fais le même choix qu'en 1re : le texte des barres est commun aux deux niveaux.",
   "ou": "incertitudes/modules/bases.js, banque.js ; module_3_cours.html, module_4_cours.html, fiche_3.html, fiche_4.html",
   "page": "modules/module_3_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "IS-02",
   "t": "Quatre questions identiques à chaque série",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur 40 tirages, le vrai ou faux (module 1), le passage de 5 à 20 mesures (module 3), les explications d'une mesure non compatible et la barre trois fois plus longue (module 4) ne changent jamais, sauf l'ordre des réponses.",
   "prop": "Deux ou trois variantes de chacune dans la banque commune, avec IP-02 ; pour le vrai ou faux, tirer 3 phrases parmi 8.",
   "ou": "incertitudes/modules/banque.js (vraiFaux, nombre, pourquoi, elargir)",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
