# Équations en physique dans Éléa : import, suivi et vérifications

Fichiers générés par `python3 Elea27/generer.py equations-physique-mobile` (ne pas les modifier à la main). Un parcours par classe : la classe fixe les compétences notées.

| Classe | Parcours à restaurer | Paquet SCORM (secours, mise à jour) | Compétences notées (par grande compétence) |
|---|---|---|---|
| 2de | `equations-physique-mobile-2de.mbz` | `scorm/equations-physique-mobile-2de.zip` | 15 : Produits et quotients (4) · Termes additifs (4) · Fonctions réciproques (4) · Combiner des équations (3) |
| 1re | `equations-physique-mobile-1re.mbz` | `scorm/equations-physique-mobile-1re.zip` | 22 : Produits et quotients (4) · Termes additifs (4) · Fonctions réciproques (7) · Combiner des équations (7) |
| Terminale | `equations-physique-mobile-tle.mbz` | `scorm/equations-physique-mobile-tle.zip` | 24 : Produits et quotients (4) · Termes additifs (4) · Fonctions réciproques (8) · Combiner des équations (8) |

## Contenu

Une seule activité « Équations en physique (classe) » : toute l'application (découverte des méthodes, séances de 5 questions, suivi, fiches), sans la sauvegarde (Éléa garde la progression de l'élève d'une séance à l'autre, sur n'importe quel appareil) et avec un bouton **⛶ Plein écran** (sommaire sur ordinateur, bandeau sur téléphone ; absent sur iPhone, où Safari ne le permet pas).

L'élève garde le réglage « Ma classe » (la classe du parcours au départ) : il peut travailler les compétences des classes suivantes, elles ne sont pas notées.

## Notes

- **Note d'une grande compétence** (sur 20) : moyenne, sur ses compétences de la classe, de taux de réussite × min(nombre de questions ; 4) / 4. Le taux de réussite est celui de « Mon suivi » (10 dernières questions : 1 juste du premier coup, 0,5 après une erreur, 0 solution affichée). Une compétence jamais travaillée compte 0 ; une question juste seule compte 1/4.
- **Meilleure note gardée** : la note d'une grande compétence ne baisse jamais, même si l'élève rate ensuite.
- **Note de l'activité** (carnet de notes) : moyenne des notes des 4 grandes compétences, sur 20.
- Achèvement : l'activité est achevée dès que l'élève a une note.

## Suivi du professeur : rapport « Objectifs »

Dans l'activité : **Rapports**, puis le rapport **Objectifs** (menu déroulant en haut du rapport). Coche l'option qui **affiche le score des objectifs** (« Show objective score ») : chaque objectif a alors une colonne « status » et une colonne « score ». Le rapport se télécharge en tableur (en bas de page).

Grandes compétences :

| Objectif | Grande compétence | Score |
|---|---|---|
| `C1-Produits-et-quotients` | Produits et quotients | note sur 20 (la meilleure) |
| `C2-Termes-additifs` | Termes additifs | note sur 20 (la meilleure) |
| `C3-Fonctions-reciproques` | Fonctions réciproques | note sur 20 (la meilleure) |
| `C4-Combiner-des-equations` | Combiner des équations | note sur 20 (la meilleure) |

Statut : `not attempted` (aucune question), `incomplete`, `passed` (toutes ses compétences de la classe maîtrisées en ce moment).

Succès (sans note) : score = niveau atteint, **0** aucun, **1** bronze, **2** argent, **3** or, **4** platine. Statut : `not attempted` (aucun niveau), `incomplete`, `passed` (platine).

| Objectif | Succès |
|---|---|
| `S01-Regulier` | Régulier |
| `S02-Assidu` | Assidu |
| `S03-Infatigable` | Infatigable |
| `S04-Sans-faute` | Sans faute |
| `S05-Inarretable` | Inarrêtable |
| `S06-Autonome` | Autonome |
| `S07-Tenace` | Tenace |
| `S08-Haut-niveau` | Haut niveau |
| `S09-Maitrise` | Maîtrise |
| `S10-Le-defi-d-Isaac` | Le défi d’Isaac |
| `S11-Produits-et-quotients` | Produits et quotients |
| `S12-Termes-additifs` | Termes additifs |
| `S13-Fonctions-reciproques` | Fonctions réciproques |
| `S14-Combiner-des-equations` | Combiner des équations |
| `S15-Explorateur` | Explorateur |
| `S16-Papier-crayon` | Papier-crayon |
| `S17-Hors-ecran` | Hors écran |
| `S18-Copie-propre` | Copie propre |

Un objectif apparaît dans le rapport dès qu'un élève l'a transmis (après sa première question).

## 1. Import (méthode principale)

1. Dans Éléa, crée un nouveau parcours avec le gabarit **« parcours vide »** et donne-lui un nom.
2. Ouvre ce parcours. **Plus → Réutilisation de cours**, puis dans le menu déroulant en haut de la page (« Importation ») choisis **Restauration**.
3. Dépose le `.mbz` de ta classe dans la zone « Fichiers », puis **Restauration**.
4. Page « Confirmer » : **Continuer** en bas de page.
5. Page « Destination » : coche **« Fusionner le cours sauvegardé avec ce cours »**, puis **Continuer**.
6. Pages « Réglages » et « Schéma » : ne change rien, **Suivant** deux fois.
7. Page « Vérification » : **Effectuer la restauration**. Si la restauration est « en attente », patiente une à deux minutes puis recharge le parcours.

## 2. Vérifications (avec un compte élève de test)

- L'activité ouvre directement l'accueil de l'application, la visite guidée au premier passage (sans les écrans sur la sauvegarde et l'installation), sans zone ni pastille « Sauvegarde ».
- Les pages de l'application s'enchaînent dans l'activité (Découverte, Séance, Mon suivi, Fiches).
- ⛶ Plein écran : toute l'application occupe l'écran ; le même bouton (ou Échap) en sort.
- Après une séance : note dans le carnet ; rapport « Objectifs » avec les grandes compétences et les succès.
- « Quitter l'activité », puis revenir (ou se connecter depuis un autre appareil) : la visite ne revient pas, le suivi, les succès et les réglages sont retrouvés.

## 3. Méthode de secours : paquet SCORM à la main

Mode édition activé : **Ajouter une activité ou une ressource → Paquetage SCORM**, nom « Équations en physique (classe) », déposer le zip de ta classe, puis :

- **Apparence** : afficher le paquetage « Fenêtre courante » ; saut de la page d'accès au contenu « Toujours » ; structure du cours « Désactivé » ; navigation « Non ».
- **Note** : méthode « Note la plus haute », note maximale **20**.
- **Gestion des tentatives** : forcer une nouvelle tentative « **Non** » (l'activité garde une seule tentative, le suivi continue d'une séance à l'autre).
- **Achèvement d'activité** : « Ajouter des conditions », **Recevoir une note**.

## 4. Mettre à jour l'application dans Éléa

1. Refabrique : `python3 Elea27/generer.py equations-physique-mobile`.
2. Dans l'activité : **Paramètres → Paquetage**, remplace le zip par celui de ta classe dans `scorm/`, enregistre. Le suivi, les succès et les notes des élèves sont conservés.
