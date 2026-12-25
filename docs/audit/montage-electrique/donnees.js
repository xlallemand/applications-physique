// Audit de montage-electrique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "montage-electrique",
 "titre": "Audit : réaliser un montage électrique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : 5 pages et les 12 pages de « Circuit RC » (même dessin de schémas) sans erreur à 390 et 1280 px, typographie, montage RC câblé en entier avec 9 erreurs de branchement, 6 schémas du module 2 et 4 branchements d'oscilloscope faits jusqu'au bout. Non testé : fils tirés au doigt sur un vrai téléphone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Les 5 pages ouvertes à 390 px et à 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Sauvegarde des réussites relue dans le code.",
  "Non testé : le câblage complet des 12 montages, les 5 mesures au multimètre et les 4 branchements d'oscilloscope ; le tirage des fils au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "ME-01",
   "t": "Aucun montage avec condensateur",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le portail propose cette application dans le chapitre « Circuit RC » de terminale, mais aucun des 12 montages du simulateur ne contient de condensateur. Le dessin existe déjà pour les schémas (« schéma seulement » dans assets/montage.js), pas sur la table.",
   "prop": "Ajouter le condensateur et l'inverseur sur la table, puis un treizième montage : circuit RC avec un oscilloscope aux bornes du condensateur.",
   "ou": "me.js, assets/montage.js",
   "page": "modules/module_1b_simulateur.html",
   "commit": "7db8966 7337afb",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Treizième montage : générateur 6 V, inverseur, résistance de 10 kΩ, condensateur de 100 µF (RC = 1 s) et oscilloscope. L'élève câble la boucle, relie le plot 2, branche la voie CH1, puis bascule l'inverseur : la charge et la décharge se tracent en temps réel à l'écran (1 s par division). Le montage est validé après une charge et une décharge complètes.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "ME-02",
   "t": "Situations réussies oubliées en quittant la page",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le simulateur garde les montages réussis, mais pas les autres pages : la liste des schémas lus (6), des mesures (5) et des branchements d'oscilloscope (4) n'est qu'en mémoire. Un élève qui revient repart de la situation 1, et la page n'est cochée que si tout est fait en une seule fois.",
   "prop": "Enregistrer les situations réussies comme dans le simulateur et rouvrir la page sur la première situation à faire.",
   "ou": "me.js (module 2 et module 3)",
   "page": "modules/module_2_manip.html",
   "commit": "d6df7fb",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Modules 2 et 3 : les situations réussies sont gardées et la page se rouvre sur la première à faire. Une rangée de pastilles numérotées permet de revenir à une situation déjà réussie.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "ME-03",
   "t": "Schémas à choisir illisibles sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les vignettes du choix de schéma ont des textes de 4 à 5 px (« 390 Ω », « G », « A », « M »).",
   "prop": "Sur téléphone, une seule vignette par ligne, ou des lettres plus grandes dans les vignettes.",
   "ou": "me.js, me.css",
   "page": "modules/module_1b_simulateur.html",
   "commit": "559b681",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Sur téléphone, une vignette par ligne : les textes des schémas font 8 à 11 px au lieu de 4 à 5 px. Sur ordinateur, rien ne change.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
