window.AUDIT = {
 "dossier": "diagramme-segre",
 "serie": "audit2",
 "titre": "Second audit : Diagramme de Segré",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit ni à la relecture des textes. La relecture du code du simulateur a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "SG2-01",
   "t": "Double appui sur « Désintégrer » : deux désintégrations identiques comptées",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "Un double appui lançait deux fois la même désintégration : le chemin affichait « 2 désintégrations » avec le même noyau fils écrit deux fois.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "segre.js, désintégration",
   "page": "index.html",
   "commit": "5679733",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le second appui est ignoré tant que l'animation n'est pas finie.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
