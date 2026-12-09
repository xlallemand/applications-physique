/* Relecture des flashcards de l'application « Chapitre 7 : Théorème de l'énergie cinétique » (energie-cinetique)
   Tour 1 (compétences) : un paquet par cours (le cours du module 1, chaque sous-module de cours des modules 2 à 4).
   Le module 5 (exercices) n'a pas de cours : pas de paquet.
   Toutes les définitions et toutes les formules (deux sens), une ou deux cartes d'autres types par cours au plus. */
(function () {
  RELECTURE({
    dossier: 'energie-cinetique', titre: 'Chapitre 7 : Théorème de l\'énergie cinétique', court: 'Chapitre 7', matiere: 'physique',
    tour: 1, etape: 'competences',
    // pages de cours de l'application (clés du PLAN)
    cours: [
      { cle: 'module_1_simulation', nom: 'Activité : la traînée' },
      { cle: 'module_1_cours', nom: 'Cours : forces de frottement' },
      { cle: 'module_2a_cours', nom: 'Cours : définition et formule (travail)' },
      { cle: 'module_2b_cours', nom: 'Cours : travail moteur, résistant ou nul' },
      { cle: 'module_2c_cours', nom: 'Cours : travail du poids' },
      { cle: 'module_2d_cours', nom: 'Cours : force perpendiculaire au déplacement' },
      { cle: 'module_3a_cours', nom: 'Cours : l\'énergie cinétique' },
      { cle: 'module_3b_cours', nom: 'Cours : vitesse en km/h' },
      { cle: 'module_3c_cours', nom: 'Cours : retrouver la vitesse' },
      { cle: 'module_3d_cours', nom: 'Cours : si la vitesse double' },
      { cle: 'module_4a_cours', nom: 'Cours : énoncé du théorème' },
      { cle: 'module_4b_cours', nom: 'Utilisation : chute' },
      { cle: 'module_4c_cours', nom: 'Utilisation : lancé vers le haut' },
      { cle: 'module_4d_cours', nom: 'Utilisation : freinage' },
      { cle: 'module_4e_cours', nom: 'Utilisation : distance d\'arrêt' },
      { cle: 'module_4f_cours', nom: 'Utilisation : démarrage' },
    ],
    paquets: [
      { id: 'm1', module: 1, titre: 'Forces de frottement', apres: ['module_1_cours'],
        competences: [
          { id: 'c1', texte: 'Définir les frottements solides f⃗ : parallèles au support, opposés au mouvement ; R⃗ = R⃗N + f⃗', types: ['definition'], source: 'fiche_1 · Frottements solides ; cours 1 · étape 1 ; À retenir' },
          { id: 'c2', texte: 'Définir la réaction normale R⃗N : composante de la réaction du support perpendiculaire au support ; sans frottements, R⃗ = R⃗N', types: ['definition'], source: 'fiche_1 · Frottements solides ; cours 1 · étape 1' },
          { id: 'c3', texte: 'Définir la traînée : force de frottement d\'un fluide (air, eau) sur un objet qui s\'y déplace, opposée au mouvement', types: ['definition'], source: 'fiche_1 · Frottements fluides ; cours 1 · étape 2 ; activité · doc. 1' },
          { id: 'c4', texte: 'Utiliser la formule de la traînée fₓ = ½ × ρ × v² × S × Cₓ (donnée), avec l\'unité de chaque grandeur · calculatrice', types: ['formule'], source: 'fiche_1 · tableau des unités ; À retenir ; série 1 · groupes 1 et 3' },
          { id: 'c5', texte: 'Définir la masse volumique ρ du fluide (kg·m−3) ; ρeau = 1 000 kg/m³, ρair ≈ 1 kg/m³', types: ['definition'], source: 'fiche_1 ; À retenir ; série 1 · diagnostic « Dans l\'eau, ρ = 1 000 kg/m³ »' },
          { id: 'c6', texte: 'Définir le maître-couple S : surface vue de face, exposée au flux du fluide, en m²', types: ['definition'], source: 'fiche_1 ; activité · doc. 3' },
          { id: 'c7', texte: 'Définir le coefficient de traînée Cₓ : lié à la forme (au profil) de l\'objet, sans unité', types: ['definition'], source: 'fiche_1 ; activité · doc. 4 ; série 1 · « Coefficient de traînée »' },
          { id: 'c8', texte: 'Définir la portance : force vers le haut sur une aile, due à la différence de pression entre le dessous et le dessus', types: ['definition'], source: 'fiche_1 · Aile d\'avion ; activité · doc. 2 ; série 1 · « Portance »' },
          { id: 'c9', texte: 'Savoir que la traînée varie comme v² (v × 2 → fₓ × 4) et qu\'elle est proportionnelle à S et à Cₓ', types: ['savoir'], source: 'fiche_1 ; À retenir ; série 1 · groupe 2 (3 questions sur 10)' },
          { id: 'c10', texte: 'Réflexe : vitesse en km/h ou maître-couple en cm² → convertir (÷ 3,6 ; × 10−4) avant de calculer fₓ', types: ['reflexe'], source: 'série 1 · diagnostics « Utilise la vitesse en m/s », « Utilise S en m² »' },
        ] },
      { id: 'm2a', module: 2, titre: 'Travail : définition et formule', apres: ['module_2a_cours'],
        competences: [
          { id: 'c1', texte: 'Définir le travail d\'une force : énergie transmise à un solide par cette force au cours d\'un déplacement, en J', types: ['definition'], source: 'fiche_2 · Définition (à connaître) ; À retenir' },
          { id: 'c2', texte: 'Calculer un travail : WAB(F⃗) = F × AB × cos α, avec F en N, AB en m, α angle entre F⃗ et le déplacement · calculatrice', types: ['formule'], source: 'fiche_2 ; À retenir ; série 2 · groupe 1' },
          { id: 'c3', texte: 'Connaître cos 0° = 1, cos 90° = 0, cos 180° = −1', types: ['savoir'], source: 'À retenir du cours 2a ; fiche_2 · tableau du signe' },
          { id: 'c4', texte: 'Réflexe : calculatrice en degrés avant de calculer cos α', types: ['reflexe'], source: 'série 2 · diagnostic « Ta calculatrice est en radians »' },
        ] },
      { id: 'm2b', module: 2, titre: 'Travail moteur, résistant ou nul', apres: ['module_2b_cours'],
        competences: [
          { id: 'c1', texte: 'Définir un travail moteur : W > 0, la vitesse augmente', types: ['definition'], source: 'fiche_2 · Signe du travail ; À retenir' },
          { id: 'c2', texte: 'Définir un travail résistant : W < 0, la vitesse diminue', types: ['definition'], source: 'fiche_2 · Signe du travail ; À retenir' },
          { id: 'c3', texte: 'Trouver le signe du travail d\'après l\'angle α : α < 90° moteur, α = 90° nul, α > 90° résistant', types: ['savoir'], source: 'À retenir ; série 2 · groupe 2' },
        ] },
      { id: 'm2c', module: 2, titre: 'Travail du poids', apres: ['module_2c_cours'],
        competences: [
          { id: 'c1', texte: 'Calculer le travail du poids : WAB(P⃗) = m × g × h à la descente, −m × g × h à la montée (g = 9,81 N/kg) · calculatrice', types: ['formule'], source: 'fiche_2 · Travail du poids ; À retenir ; série 2 · groupe 3' },
          { id: 'c2', texte: 'Réflexe : h est la différence d\'altitude (le dénivelé), pas la longueur du chemin', types: ['reflexe'], source: 'fiche_2 ; série 2 · diagnostic « h est le dénivelé »' },
        ] },
      { id: 'm2d', module: 2, titre: 'Force perpendiculaire au déplacement', apres: ['module_2d_cours'],
        competences: [
          { id: 'c1', texte: 'Savoir qu\'une force perpendiculaire au déplacement ne travaille pas (W = 0, sans calcul) ; exemple : P⃗ et R⃗N sur une route horizontale', types: ['savoir'], source: 'fiche_2 · Force perpendiculaire ; À retenir ; série 2 · groupe 4' },
        ] },
      { id: 'm3a', module: 3, titre: 'L\'énergie cinétique', apres: ['module_3a_cours'],
        competences: [
          { id: 'c1', texte: 'Définir l\'énergie cinétique : énergie liée au mouvement (à la vitesse) d\'un solide, en J ; nulle si le solide est immobile', types: ['definition'], source: 'cours 3a · Définition ; cours 4a' },
          { id: 'c2', texte: 'Calculer une énergie cinétique : Ec = ½ × m × v², Ec en J, m en kg, v en m·s−1 · calculatrice', types: ['formule'], source: 'fiche_3 · Définition (à connaître) ; À retenir ; série 3 · groupe 1' },
          { id: 'c3', texte: 'Réflexe : masse en g ou en t → la convertir en kg (÷ 1 000 ; × 1 000)', types: ['reflexe'], source: 'fiche_3 ; À retenir ; série 3 · diagnostic g ou t non convertis' },
        ] },
      { id: 'm3b', module: 3, titre: 'Vitesse en km/h', apres: ['module_3b_cours'],
        competences: [
          { id: 'c1', texte: 'Convertir une vitesse : v (m/s) = v (km/h) / 3,6 ; v (km/h) = v (m/s) × 3,6', types: ['formule'], source: 'fiche_3 · Vitesse en km/h ; À retenir ; série 3 · diagnostics « On divise par 3,6 », « on multiplie par 3,6 »' },
          { id: 'c2', texte: 'Réflexe : dans Ec = ½ m v², convertir les km/h en m/s avant d\'élever au carré', types: ['reflexe'], source: 'À retenir ; série 3 · diagnostic km/h divisés par 3,6 après le carré' },
        ] },
      { id: 'm3c', module: 3, titre: 'Retrouver la vitesse', apres: ['module_3c_cours'],
        competences: [
          { id: 'c1', texte: 'Calculer la vitesse à partir de l\'énergie cinétique : v = √(2 × Ec / m) · calculatrice', types: ['formule'], source: 'fiche_3 · Retrouver la vitesse ; À retenir ; série 3 · groupe 2' },
        ] },
      { id: 'm3d', module: 3, titre: 'Si la vitesse double', apres: ['module_3d_cours'],
        competences: [
          { id: 'c1', texte: 'Savoir que si v double, Ec est multipliée par 4 (v triple : × 9 ; m double : × 2), donc la distance de freinage aussi', types: ['savoir'], source: 'fiche_3 · Si la vitesse double ; À retenir ; série 3 · groupe 3' },
        ] },
      { id: 'm4a', module: 4, titre: 'Théorème de l\'énergie cinétique', apres: ['module_4a_cours'],
        competences: [
          { id: 'c1', texte: 'Énoncer le théorème : ΔEc = Ec(B) − Ec(A) = Σ WAB, soit ½ m vB² − ½ m vA² = WAB(F⃗1) + WAB(F⃗2) + …', types: ['formule'], source: 'fiche_4 · Le théorème (à connaître) ; À retenir ; série 4' },
          { id: 'c2', texte: 'Savoir que Σ W > 0 : la vitesse augmente ; Σ W < 0 : elle diminue ; Σ W = 0 : elle ne change pas', types: ['savoir'], source: 'fiche_4 ; À retenir ; série 4 · « énoncé du théorème »' },
        ] },
      { id: 'm4b', module: 4, titre: 'Utilisation : chute', apres: ['module_4b_cours'],
        competences: [
          { id: 'c1', texte: 'Appliquer la méthode en 4 étapes : schéma, Ec(A) et Ec(B), travail de chaque force, théorème puis isoler l\'inconnue · crayon', types: ['methode'], source: 'fiche_4 · Méthode (comme au tableau) ; À retenir ; exercices 1 à 4, 18, 19' },
          { id: 'c2', texte: 'Chute sans vitesse initiale : vB = √(2 g h) (la masse se simplifie) · calculatrice', types: ['formule'], source: 'fiche_4 · Utilisation : chute ; À retenir ; série 4 · chute' },
        ] },
      { id: 'm4c', module: 4, titre: 'Utilisation : lancé vers le haut', apres: ['module_4c_cours'],
        competences: [
          { id: 'c1', texte: 'Lancé vers le haut : hauteur atteinte h = vA² / (2 g) · calculatrice', types: ['formule'], source: 'fiche_4 · Utilisation : lancé vers le haut ; À retenir ; série 4' },
          { id: 'c2', texte: 'Réflexe : au sommet de la trajectoire, vB = 0 donc Ec(B) = 0', types: ['reflexe'], source: 'À retenir ; série 4 · diagnostic vB ≠ 0 au sommet' },
        ] },
      { id: 'm4d', module: 4, titre: 'Utilisation : freinage', apres: ['module_4d_cours'],
        competences: [
          { id: 'c1', texte: 'Travail des frottements (α = 180°) : WAB(f⃗) = −f × AB', types: ['formule'], source: 'fiche_4 · Utilisation : freinage ; À retenir ; série 4 · diagnostic signe du travail' },
          { id: 'c2', texte: 'Freinage jusqu\'à l\'arrêt : force de freinage f = ½ m vA² / AB · calculatrice', types: ['formule'], source: 'fiche_4 ; À retenir ; série 4 · freinage ; exercice 18' },
          { id: 'c3', texte: 'Dessiner les forces sur une voiture qui freine sur une route horizontale (P⃗, R⃗N, f⃗) avec leur angle α · crayon', types: ['schema'], source: 'fiche_4 · schéma du freinage ; exercice 18 (outil schéma)' },
        ] },
      { id: 'm4e', module: 4, titre: 'Utilisation : distance d\'arrêt', apres: ['module_4e_cours'],
        competences: [
          { id: 'c1', texte: 'Distance d\'arrêt : AB = ½ m vA² / f · calculatrice', types: ['formule'], source: 'fiche_4 · Utilisation : distance d\'arrêt ; À retenir ; série 4' },
        ] },
      { id: 'm4f', module: 4, titre: 'Utilisation : démarrage', apres: ['module_4f_cours'],
        competences: [
          { id: 'c1', texte: 'Travail de la force motrice (α = 0°) : WAB(F⃗m) = Fm × AB', types: ['formule'], source: 'fiche_4 · Utilisation : démarrage ; À retenir ; série 4 · diagnostic force motrice oubliée' },
          { id: 'c2', texte: 'Démarrage (vA = 0) : ½ m vB² = Fm × AB − f × AB · crayon, calculatrice', types: ['formule'], source: 'fiche_4 ; À retenir ; série 4 · démarrage ; exercice 3' },
        ] },
    ],
  });
})();
