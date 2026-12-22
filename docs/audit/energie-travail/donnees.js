// Audit de energie-travail : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "energie-travail",
 "titre": "Audit : énergie et travail",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>Cours clair, méthode bien détaillée et diagnostics d'erreur nombreux : c'est une application solide. 16 propositions.</b></p><p>Les plus urgentes : une question de l'exercice 9 impossible à remplir normalement, une règle trop restrictive sur la conservation de l'énergie mécanique, et une bonne réponse presque toujours placée en premier.</p>",
 "verifie": [
  "Lecture complète du code propre à l'application : 11 pages de cours, fiches, séries, 9 exercices, simulateur, schémas à compléter.",
  "21 pages ouvertes à 1280 px et 390 px : aucune erreur, aucun débordement, cours entièrement dépliés.",
  "5 passages de chaque série et les 9 exercices, en affichant les réponses.",
  "Exercice 9, question 6 : réponse écrite de trois façons. Simulateur : les six défis, valeurs affichées, affichage sur téléphone.",
  "Les mauvaises réponses ont été vérifiées dans le code, pas jouées une par une.",
  "Non testé : Safari sur iPhone, lecteur d'écran réel, glisser au doigt dans le schéma à compléter."
 ],
 "props": [
  {
   "id": "ET-01",
   "t": "Exercice 9 : impossible d'écrire la réponse à la dernière question",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Question 6, réponse attendue de l'ordre de 10<sup>−10</sup> mol. Le champ est un simple nombre : « 10^-10 » et « 1,6×10^-10 » sont refusés avec « Écris un nombre (avec une virgule si besoin) ». Il faut taper 1e-10 ou 0,0000000001, ce que rien n'indique. L'élève est bloqué sur une réponse juste.",
   "prop": "Mettre le champ en écriture scientifique utilisé partout ailleurs (« … × 10 … »), en gardant l'acceptation de l'ordre de grandeur.",
   "ou": "modules/exercices.js (fonction « complexe »)",
   "page": "modules/module_4.html"
  },
  {
   "id": "ET-02",
   "t": "Conservation de l'énergie mécanique réservée à la chute libre",
   "type": "Erreur",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Cours 3b et fiche 3 : « On n'utilise la conservation de E<sub>m</sub> que pour la chute libre (seul le poids agit) ». C'est trop restrictif : l'énergie mécanique se conserve aussi quand les autres forces ne travaillent pas (réaction normale d'une piste, tension du fil d'un pendule).<br>L'application se contredit : la série 3 parle d'un wagonnet de montagnes russes, l'exercice 8 applique la conservation au tremplin de saut à ski, et le simulateur montre un skieur sur une piste.",
   "prop": "Écrire : « E<sub>m</sub> se conserve si seul le poids travaille : chute libre, piste sans frottements, pendule. » Définir en une phrase force conservative (le poids) et non conservative (les frottements), mots du programme déjà utilisés dans l'exercice 8. Ajouter un exemple traité : le skieur sur une piste.",
   "ou": "modules/module_3b_cours.html, fiche_3.html",
   "page": "modules/module_3b_cours.html"
  },
  {
   "id": "ET-03",
   "t": "La bonne réponse est presque toujours la première",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 3 : 43 bonnes réponses sur 45 sont en première position. Série 1 : 21 sur 26. Exercices : 14 sur 16. C'est pareil dans la plupart des « À toi ». Les questions « écris le théorème », elles, sont déjà mélangées.",
   "prop": "Mélanger les choix, sauf quand l'ordre a un sens (moteur / résistant / nul). Pour ceux-là, varier la position de la bonne réponse.",
   "ou": "séries 1 à 3, cours 1a à 3b, modules/exercices.js (fabrique « choix »)",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "ET-04",
   "t": "Le plan incliné n'est jamais travaillé avec le théorème",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les exemples et les questions du module 2 n'utilisent que des trajets verticaux ou horizontaux. La descente d'une pente, situation la plus courante dans les sujets, n'apparaît que dans l'exercice 8 et dans un « À toi » du cours 3c. L'élève n'apprend pas à distinguer la hauteur h (poids) de la longueur AB (frottements).",
   "prop": "Ajouter au cours 2c un exemple 4 « Une luge sur une pente avec frottements » : schéma avec h et AB, travail de chaque force, vitesse en bas. Ajouter cette situation à la série 2, avec le diagnostic « h et AB confondus ».",
   "ou": "modules/module_2c_cours.html, module_2_questions.html, modules/et.js (schéma)",
   "page": "modules/module_2c_cours.html"
  },
  {
   "id": "ET-05",
   "t": "Des questions dont la réponse ne change jamais",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Série 1 : « Travail nul » a toujours pour réponse « nul », et « Angle obtus » b) toujours « résistant ». « Chemin suivi » est identique à chaque fois.<br>Série 2 : « La somme des travaux est… » est toujours négative.<br>Série 3 : « Énergie perdue » et « Force de frottement » (5 réponses à elles deux) ne changent jamais.",
   "prop": "Ajouter des cas contraires (accélération, poids sur une pente, frottements d'un pendule), des contextes variés et de petites valeurs numériques.",
   "ou": "modules/module_1_questions.html, module_2_questions.html, module_3_questions.html",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "ET-06",
   "t": "W = qU : la formule encadrée donne un signe faux pour un électron",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 1d : l'encadré donne W = q U avec « U : tension entre les deux armatures ». Pour un électron accéléré, q U = −e U, alors que le travail vaut +e U. L'explication vient ensuite, mais la fiche et l'exercice 1 mélangent U et U<sub>AB</sub>.",
   "prop": "Écrire W<sub>AB</sub> = q U<sub>AB</sub>, avec U<sub>AB</sub> = V<sub>A</sub> − V<sub>B</sub>, puis garder la « méthode simple » : |q| U et le signe d'après le sens de la force.",
   "ou": "modules/module_1d_cours.html, fiche_1.html, modules/exercices.js (ex. 1)",
   "page": "modules/module_1d_cours.html"
  },
  {
   "id": "ET-07",
   "t": "Grands nombres coupés en deux lignes",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans le simulateur, sur téléphone comme sur ordinateur, « 4 120 J » s'affiche « 4 » en fin de ligne et « 120 J » au début de la suivante. L'espace des milliers est une espace ordinaire dans tous les nombres calculés de l'application.",
   "prop": "Mettre une espace insécable dans la fonction qui écrit les nombres.",
   "ou": "modules/et.js (fmt)",
   "page": "modules/module_3_simulation.html"
  },
  {
   "id": "ET-08",
   "t": "Chiffres significatifs perdus dans les énoncés",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les énoncés tirés au hasard perdent leurs zéros : « 2 kg », « AB = 5 m », « 3 m·s<sup>−1</sup> », alors que l'on demande un résultat avec 3 chiffres significatifs. Les corrections écrites à la main gardent, elles, 5,0 et 0,170.",
   "prop": "Afficher chaque donnée avec le nombre de chiffres significatifs voulu.",
   "ou": "séries 1 à 3, « À toi » des cours",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "ET-09",
   "t": "Défis validés sans rien régler, puis perdus",
   "type": "Fonctionnalité",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Défi 1 : le premier lancer avec les réglages de départ suffit (départ 6 m, alors que le défi demande 5 m).<br>Défi 2 : « calcule z<sub>max</sub> », mais la valeur (4,26 m) s'affiche sur la figure dès qu'on lance ; il suffit de la recopier.<br>Ouvrir l'onglet « Bilan » coche la page comme faite, sans aucun défi. Les défis réussis disparaissent au rechargement.",
   "prop": "Vérifier la situation demandée, masquer z<sub>max</sub> tant que la réponse n'est pas donnée, ne cocher la page qu'après les défis, et garder les défis réussis dans le navigateur.",
   "ou": "modules/energies.js, modules/sim.js",
   "page": "modules/module_3_simulation.html"
  },
  {
   "id": "ET-10",
   "t": "Fin de série : dire quoi revoir",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La fin de série donne la note et un lien « Revoir les cours » qui mène toujours au premier cours du module, même si l'élève n'a raté que les frottements.",
   "prop": "Afficher les thèmes ratés, avec un lien vers le cours correspondant, comme dans « Lois de Newton ».",
   "ou": "modules/et.js, thèmes des séries 1 à 3",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "ET-11",
   "t": "Exercices : progression perdue au rechargement",
   "type": "Fonctionnalité",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'exercice 9 (sujet de bac) compte 11 questions. Si la page se recharge, tout est à refaire : seul un exercice terminé est enregistré.",
   "prop": "Garder les questions déjà faites et proposer « Reprendre à la question 7 ». Séparer l'exercice 9 en deux : l'accélérateur, puis la méthode PIXE.",
   "ou": "modules/module_4.html, modules/exercices.js",
   "page": "modules/module_4.html"
  },
  {
   "id": "ET-12",
   "t": "Exercice 7 : affirmations vraies sans explication",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les affirmations fausses sont corrigées, les vraies ne sont pas justifiées. La 7 (« Au cours du mouvement, ΔE<sub>c</sub> = ΔE<sub>pp</sub> = 0 ») surprend : les énergies varient sans arrêt pendant le mouvement. Elle n'est vraie qu'entre le début et la fin.",
   "prop": "Ajouter une phrase de justification à chaque affirmation vraie, et préciser « entre le début et la fin du mouvement » dans la 7.",
   "ou": "modules/exercices.js (ex. 7)",
   "page": "modules/module_4.html"
  },
  {
   "id": "ET-13",
   "t": "Situations peu crédibles",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 2, distance d'arrêt : un palet de 2 kg lancé à 8 m·s<sup>−1</sup> peut parcourir 320 m. Cours 1c : « on soulève un sac de 2 000 g de 12 m ».",
   "prop": "Restreindre les tirages à des combinaisons réalistes et écrire 2,0 kg.",
   "ou": "modules/module_2_questions.html, module_1c_cours.html",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "ET-14",
   "t": "Égalités qui se coupent en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique trouve 257 espaces ordinaires autour de « = » et « / » dans les pages affichées.",
   "prop": "Passer l'outil de correction du dépôt sur toute l'application, puis contrôler les pages affichées.",
   "ou": "toute l'application",
   "page": "modules/module_3c_cours.html"
  },
  {
   "id": "ET-15",
   "t": "Quelques calculs encore sur une seule ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La plupart des démonstrations ont déjà une étape par ligne. Restent l'exercice 8 1. a. (« Méthode 1 » et « Méthode 2 » en une phrase), les exemples du cours 1a et le premier exemple du cours 3a.",
   "prop": "Les réécrire avec une étape par ligne.",
   "ou": "modules/exercices.js (ex. 8), module_1a_cours.html, module_3a_cours.html",
   "page": "modules/module_4.html"
  },
  {
   "id": "ET-16",
   "t": "Petites retouches",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 3c : « En déduis la force de frottement » est incorrect.<br>Schémas des cours 2c et 3b sur téléphone : « α = 180° » et les graduations font 9 px.<br>Simulateur : au départ, le skieur cache le nom de l'axe z.",
   "prop": "Écrire « Déduis-en la force de frottement », porter ces textes à 12 px, décaler le nom de l'axe.",
   "ou": "modules/module_3c_cours.html, modules/et.js, modules/energies.js",
   "page": "modules/module_3c_cours.html"
  }
 ]
};
