window.AUDIT = {
 "dossier": "chromatographie",
 "serie": "audit2",
 "titre": "Second audit : Chromatographie sur couche mince",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit. La relecture ligne à ligne a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "CM2-01",
   "t": "Allergie à l'aspirine : un conseil dangereux",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible, déjà fait",
   "constat": "Dans la série du module 3, la question « Je suis allergique à l'aspirine : quel(s) médicament(s) puis-je utiliser ? » donnait comme bonne réponse le Brufen (ibuprofène) et le Doliprane. En réalité, l'ibuprofène est contre-indiqué en cas d'allergie à l'aspirine : ce sont deux anti-inflammatoires de la même famille.",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "Module 3, entraînement : question « Médicaments » avec les trois médicaments",
   "page": "modules/module_3_questions.html",
   "commit": "998dd52",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Question conservée : « Je suis allergique à l'aspirine. D'après le chromatogramme, quel(s) médicament(s) puis-je utiliser ? » Réponse juste : le Brufen 400 (ibuprofène) et le Doliprane 500. La correction ajoute une remarque : l'ibuprofène est quand même à éviter, car il agit de la même façon et peut provoquer la même réaction.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "CM2-02",
   "t": "CCM : « Recommencer » pendant la dissolution des dépôts",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Éluant trop haut, puis « Recommencer » avant la fin de l'animation : la nouvelle plaque affichait « Les dépôts se sont dissous ». Même chose pendant le tracé automatique du trait.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "animation.js",
   "page": "modules/module_1_simulation.html",
   "commit": "5aaf3e2",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "L'animation de l'ancienne plaque n'agit plus sur la nouvelle.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
