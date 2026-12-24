window.AUDIT = {
 "dossier": "lois-newton",
 "serie": "audit2",
 "titre": "Second audit : Forces et mouvement : lois de Newton",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit. La relecture ligne à ligne a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs. Le code des simulateurs n'a pas été relu.",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "LN2-01",
   "t": "Exercice 20 : incertitude-type sur C_x, le calcul écrit ne donne pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "Question 5 : la correction écrit « 2 × 5,5 × 10⁻² × (1 / 11) = 9,97 × 10⁻³ ». À la calculatrice, on trouve 1,0 × 10⁻² (9,97 × 10⁻³ vient de C_x non arrondi).",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "exercices.js, exercice 20, question 5",
   "page": "modules/module_5.html",
   "commit": "37b3b4e",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« = 1,0 × 10⁻² », puis u(C_x) = 0,01 comme avant.",
   "relecture": true
  }
 ],
 "phase": "resultat"
};
