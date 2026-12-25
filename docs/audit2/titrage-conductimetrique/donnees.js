window.AUDIT = {
 "dossier": "titrage-conductimetrique",
 "serie": "audit2",
 "titre": "Second audit : Titrage conductimétrique",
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
   "id": "TC2-01",
   "t": "Conductimétrie : justification affichée après « Recommencer »",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Après la bonne réponse à la dernière question, la justification s'affiche 1,8 s plus tard. En appuyant entre-temps sur « Recommencer » (ou en changeant de titrage), elle s'affichait au début du nouveau titrage, compté comme réussi.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "tc.js, mode « À toi », dernière question",
   "page": "modules/module_1_animation.html",
   "commit": "b1a842d",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Rien ne s'affiche si le titrage a été recommencé ou changé entre-temps.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
