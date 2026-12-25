// Audit de incertitudes-1re : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "incertitudes-1re",
 "titre": "Audit : incertitudes de mesure (1re spé)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits.</p><p>La barre est présentée comme ayant environ 95 % de chances de contenir la vraie valeur ; trois questions ont des variantes.</p>",
 "verifie": [
  "Tous les textes lus ; exemples et corrections des 6 exercices recalculés : justes.",
  "Les quatre séries jouées deux ou trois fois, avec les bonnes réponses puis toutes les mauvaises : aucune anomalie.",
  "17 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; simulateur essayé au premier défi et avec le chronomètre mal réglé.",
  "Affirmation des 95 % contrôlée par une simulation d'un million de tirages.",
  "Non testé : les défis 2 à 6 du simulateur, la marche à suivre sur un vrai Excel ou LibreOffice, le tactile sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "IP-01",
   "t": "« 95 % des mesures se trouveraient dans cet intervalle » : c'est environ 84 %",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours, la fiche 2 et toutes les barres disent que, si on recommençait, environ 95 % des mesures tomberaient entre x − 2 u(x) et x + 2 u(x). C'est vrai autour de la vraie valeur, pas autour de ta mesure, qui est elle-même décalée : la simulation donne 84 %. Ce qui vaut 95 %, c'est la chance que la barre contienne la vraie valeur ; c'est d'ailleurs ce qui sert au module 4. Le simulateur, lui, est prudent : « dans un intervalle de cette largeur ».",
   "prop": "Écrire « la barre a environ 95 % de chances de contenir la vraie valeur », et sur les barres « environ 95 % de chances ». La phrase est écrite une seule fois pour la 2de et la 1re. Si tu préfères la simplification actuelle, refuse.",
   "ou": "incertitudes/modules/bases.js, banque.js ; module_2_cours.html, fiche_2.html, fiche_4.html",
   "page": "modules/module_2_cours.html",
   "commit": "0ea4a23",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "« La barre a environ 95 % de chances de contenir la vraie valeur » dans le cours, les fiches, les questions et les corrections ; « environ 95 % de chances » sur les barres. Le simulateur, déjà prudent, garde sa phrase.",
   "depuis": "Des espaces insécables ont été ajoutées sur les mêmes lignes. Ce résultat reste valable."
  },
  {
   "id": "IP-02",
   "t": "Trois questions identiques à chaque série",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur 40 tirages, le passage de 5 à 20 mesures (module 2), les explications d'une mesure non compatible et la barre trois fois plus longue (module 4) ne changent jamais, sauf l'ordre des réponses.",
   "prop": "Deux ou trois variantes de chacune dans la banque commune : elles serviront aussi en 2de.",
   "ou": "incertitudes/modules/banque.js (nombre, pourquoi, elargir)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Trois variantes pour le nombre de mesures (plus de mesures, moins de mesures, autre instrument), trois pour les explications d'une mesure non compatible, trois pour la barre plus longue. Les réponses affichées sont maintenant expliquées."
  },
  {
   "id": "IP-03",
   "t": "Nombre et unité séparés en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Quelques nombres ont une espace ordinaire devant l'unité. Sur un écran de 360 px, « 24,6371 | mL » (cours 2) et « 10 | mL » (cours 3) sont coupés par le retour à la ligne.",
   "prop": "Espace insécable entre le nombre et l'unité.",
   "ou": "modules/module_2_cours.html, module_3_cours.html",
   "page": "modules/module_2_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Espace insécable entre le nombre et l'unité dans toute l'application."
  }
 ],
 "phase": "resultat"
};
