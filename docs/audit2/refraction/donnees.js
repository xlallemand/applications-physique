window.AUDIT = {
 "dossier": "refraction",
 "serie": "audit2",
 "titre": "Second audit : Réfraction et loi de Snell-Descartes",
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
   "id": "RF2-01",
   "t": "Prisme : la consigne « choisis une seule couleur » restait affichée",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Après « rouge, verte et bleue ensemble », la consigne restait au-dessus de la question alors qu'une seule couleur était choisie.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "prisme.js, simulation",
   "page": "modules/module_5_simulation.html",
   "commit": "98404be",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "La consigne s'efface dès que la question s'affiche.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
