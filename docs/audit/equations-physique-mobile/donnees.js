// Audit de equations-physique-mobile : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "equations-physique-mobile",
 "titre": "Audit : équations en physique (smartphone)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p><b>1 modification réalisée</b>. Chaque modification a ses propres commits.</p><p>Sur téléphone, la question, l'éditeur et « Vérifier l'étape » tiennent dans l'écran pour la plupart des équations.</p>",
 "verifie": [
  "110 résolutions vérifiées ligne par ligne avec 5 jeux de valeurs chacune (2 015 lignes) : toutes les égalités sont justes, toutes les résolutions finissent sur la grandeur demandée.",
  "108 questions de combinaison : la résolution affichée et la forme attendue donnent la même valeur dans tous les cas.",
  "Contextes, légendes et unités des 76 équations relus : justes.",
  "5 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; découverte, séance, fiches et accueil regardés.",
  "Non testé : résolutions menées au doigt dans l'éditeur, installation, usage hors connexion, sauvegarde."
 ],
 "props": [
  {
   "id": "EPM-01",
   "t": "« Ma classe » ne filtre pas les formules",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "En 2de, le réglage retire des compétences, mais pas des situations. Un élève de 2de qui travaille « Une grandeur qui multiplie » ou « au dénominateur » peut tomber sur la demi-vie radioactive, le condensateur, l'énergie d'un photon ou Beer-Lambert. Les questions de combinaison, elles, ont déjà une classe chacune.",
   "prop": "Donner une classe à chacune des 76 équations, et ne tirer que celles de la classe choisie ou des classes précédentes.",
   "ou": "modules/equations.js, modules/question.js (choisir)",
   "page": "modules/seance.html#comp=MU3",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "refuser",
   "commentaire": ""
  },
  {
   "id": "EPM-02",
   "t": "Le log : 1re ou Terminale ?",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La compétence « log et 10ˣ » est proposée dès la 1re, alors que la page Découverte affiche « Niveau Terminale » pour la même méthode. Les situations (pH, niveau sonore, Henderson) sont de Terminale.",
   "prop": "La passer en Terminale.",
   "ou": "modules/competences.js (FO6)",
   "page": "modules/decouverte.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "refuser",
   "commentaire": ""
  },
  {
   "id": "EPM-03",
   "t": "L'éditeur est sous l'écran au début de chaque question",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 × 844 px, la même équation est écrite trois fois (énoncé, « Ta résolution », éditeur). La réserve d'outils est coupée et le bouton « Vérifier l'étape » est à 879 px : il faut faire défiler à chaque question avant de pouvoir travailler.",
   "prop": "Tant que l'élève n'a rien fait, ne pas répéter l'équation dans « Ta résolution » ; mettre les quatre boutons d'aide sur une seule ligne.",
   "ou": "modules/question.js, epm.css",
   "page": "modules/seance.html",
   "commit": "3343600 acac638",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Les quatre aides sont sur une ligne, l'équation n'apparaît dans « Ta résolution » qu'après la première étape juste, l'en-tête et la consigne sont plus courts. « Vérifier l'étape » reste collé en bas de l'écran tant que l'éditeur dépasse : le bouton est visible dès que l'éditeur l'est, pour les 24 compétences (360 à 1 280 px de large), questions à plusieurs équations comprises.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
