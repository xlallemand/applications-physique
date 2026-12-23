// Audit de oscilloscope : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "oscilloscope",
 "titre": "Audit : lecture d'oscilloscope",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>, dont 1 selon ta consigne (OS-01). Refusée, donc non appliquée : OS-02. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : 12 pages sans erreur à 390 et 1280 px, typographie, changement de base de temps suivi par la ligne sous l'écran. OS-02 refusé : l'énoncé reste écrit deux fois. Non testé : téléphone réel, Safari sur iPhone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Tolérances relues dans le code (1 à 2,5 %).",
  "Les 7 pages de simulation et les 4 fiches ouvertes à 390 px et à 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : le réglage complet des curseurs jusqu'à la validation, au doigt sur un vrai téléphone, et Safari."
 ],
 "props": [
  {
   "id": "OS-01",
   "t": "Textes de l'écran illisibles sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, les textes que l'élève doit lire pour répondre sont minuscules : sensibilités et base de temps 7,3 px, CH1 et CH2 6,3 px, repères des voies 5,9 px (8,6, 7,4 et 7,0 px dans les fiches).",
   "prop": "Sur petit écran, sortir ces valeurs du dessin et les écrire sous l'écran dans une ligne à taille normale (CH1 1,00 V ; CH2 1,00 V ; Time 200,0 µs), ou les agrandir dans le dessin.",
   "ou": "modules, dessin de l'écran",
   "page": "modules/module_1a_carreaux.html",
   "commit": "9b9aafe",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "modifier",
   "commentaire": "les écrire sous l'écran",
   "fait": "Sur téléphone, CH1, CH2 et Time sont écrits sous l'écran à 16 px, dans les simulateurs et dans les fiches ; ils ne sont plus dans le dessin. Les repères 1 ▸ et 2 ▸ sont agrandis (environ 10 px). Le menu à droite de l'écran (Mode, Type, Source…) n'a pas changé : ses textes restent à 7 px. Sur ordinateur, rien ne change."
  },
  {
   "id": "OS-02",
   "t": "Énoncé écrit deux fois avant l'écran",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Module 1a : « Un même signal arrive sur la voie 1, puis, en retard, sur la voie 2 » est écrit dans l'en-tête, puis redit dans la consigne. À 390 px, l'écran ne commence qu'à 575 px du haut (544 px en 1b).",
   "prop": "Garder la phrase dans la consigne seulement ; l'en-tête ne garde que la définition de la base de temps.",
   "ou": "module_1a et 1b",
   "page": "modules/module_1a_carreaux.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "refuser",
   "commentaire": ""
  },
  {
   "id": "OS-03",
   "t": "Bulle d'information détachée de sa phrase",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, module 1b : après « ΔX », le bouton « i » passe seul à la ligne, suivi d'une espace puis du point (« ΔX / (i) . Place-les… »). Même espace avant le point dans le module 1a, après « voie 2 ».",
   "prop": "Rendre le mot, le bouton et le point inséparables et supprimer l'espace avant le point.",
   "ou": "module_1a et 1b",
   "page": "modules/module_1b_curseurs.html",
   "commit": "21bf4ff",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le mot, le bouton « i » et le point restent ensemble, sans blanc avant le point."
  },
  {
   "id": "OS-04",
   "t": "Espaces insécables manquantes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 95 endroits où une espace ordinaire entoure « = » ou « / », ou précède une ponctuation double. Effet visible à 390 px dans le module 2a : « f = 1 / » en fin de ligne et « T » à la ligne suivante ; dans le module 4 : « U<sub>max</sub> » puis « / R ».",
   "prop": "Corriger avec l'outil du dépôt puis relancer le contrôle des pages affichées.",
   "ou": "modules et fiches",
   "page": "modules/module_2a_carreaux.html",
   "commit": "f227a28",
   "avant": "captures/04.jpg",
   "apres": "captures/04-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Plus de 400 espaces corrigées, code compris ; contrôle des pages affichées : 0 manque."
  }
 ],
 "phase": "resultat"
};
