window.AUDIT = {
 "dossier": "decroissance-radioactive",
 "serie": "audit2",
 "titre": "Second audit : Désintégration radioactive",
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
   "id": "DR2-01",
   "t": "Activité : la barre touchée n'était pas toujours la bonne",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "En touchant la moitié gauche d'une barre, le message donnait les valeurs de la barre précédente.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "dr.js, graphique A(t)",
   "page": "index.html",
   "commit": "e81c75e",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le message et le repère correspondent à la barre touchée.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
