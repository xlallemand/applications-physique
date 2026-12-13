"""
PROCEDURE.md d'une application : contenu du parcours, import dans Éléa, vérifications,
méthode de secours (paquets SCORM à la main) et mise à jour.
"""

SUIVI = {'serie': 'note sur 20 (meilleure gardée)', 'cours': 'terminé à la fin du cours',
         'vue': 'terminé à l\'ouverture', 'exercices': 'terminé quand tous les exercices sont faits (sans note)'}


def ecrire(chemin, app, appli, sections, acts):
    lignes = []
    for s in sections:
        premiere = True
        for a in acts:
            if a['section'] == s['n']:
                lignes.append(f"| {s['titre'] if premiere else ''} | {a['titre']} | {SUIVI[a['type']]} | `{a['zip'].name}` |")
                premiere = False
    nb_notes = sum(a['type'] == 'serie' for a in acts)
    chemin.write_text(f'''# {app['nom']} dans Éléa : import et vérifications

Fichiers générés par `python3 Elea27/generer.py {appli}` (ne pas les modifier à la main) :

- `{appli}.mbz` : le parcours complet, à restaurer (méthode principale) ;
- `scorm/` : un paquet SCORM par activité (mises à jour, méthode de secours).

## Contenu du parcours

{len(acts)} activités, dont {nb_notes} notées sur 20. Note globale : total du parcours = moyenne des séries faites, sur 20 (les activités non notées ont un coefficient 0).

| Section | Activité | Suivi dans Éléa | Paquet |
|---|---|---|---|
{chr(10).join(lignes)}

## 1. Import (méthode principale)

1. Dans Éléa, crée un nouveau parcours avec le gabarit **« parcours vide »** et donne-lui un nom.
2. Ouvre ce parcours. **Plus → Réutilisation de cours**, puis dans le menu déroulant en haut de la page (« Importation ») choisis **Restauration**.
3. Dépose `{appli}.mbz` dans la zone « Fichiers », puis **Restauration**.
4. Page « Confirmer » : **Continuer** en bas de page.
5. Page « Destination » : coche **« Fusionner le cours sauvegardé avec ce cours »**, puis **Continuer**.
6. Pages « Réglages » et « Schéma » : ne change rien, **Suivant** deux fois.
7. Page « Vérification » : **Effectuer la restauration**. Si la restauration est « en attente », patiente une à deux minutes puis recharge le parcours.

## 2. Vérifications (avec un compte élève de test)

- Une section par module, les activités dans l'ordre du tableau, chacune avec sa mention d'achèvement.
- Chaque activité ouvre directement la bonne page de l'application, sans sommaire ni lien vers les autres pages ; « Quitter l'activité » ramène au parcours.
- Cours : terminé à la dernière carte (ou avec « Afficher tout le cours »). Fiches et exemples : terminés à l'ouverture.
- Séries : note sur 20 dans le carnet, la meilleure est gardée ; total du parcours sur 20.
- Exercices : terminés quand tous les exercices de la liste sont faits ; en revenant, l'élève retrouve ses résultats.

## 3. Méthode de secours : paquets SCORM à la main

Pour chaque zip de `scorm/`, dans la bonne section, mode édition activé : **Ajouter une activité ou une ressource → Paquetage SCORM**, nom du tableau, déposer le zip, puis :

- **Apparence** : afficher le paquetage « Fenêtre courante » ; saut de la page d'accès au contenu « Toujours » ; structure du cours « Désactivé » ; navigation « Non ».
- **Note** : séries : méthode « Note la plus haute », note maximale **20** ; autres activités : méthode « Objets d'apprentissage ».
- **Gestion des tentatives** : tentatives « Illimité », évaluation « Tentative la plus haute » ; forcer une nouvelle tentative « Quand la tentative précédente est terminée, réussie ou échouée » (sauf exercices : « Non »).
- **Achèvement d'activité** : « Ajouter des conditions », **Exiger le statut** « Terminé ».

Puis **Notes → Configuration du carnet de notes** : total du parcours en « Moyenne pondérée des notes », note maximale 20, coefficient 0 pour les activités non notées.

## 4. Mettre à jour l'application dans Éléa

1. Refabrique : `python3 Elea27/generer.py {appli}`.
2. Dans chaque activité concernée : **Paramètres → Paquetage**, remplace le zip par celui de `scorm/` (même nom d'activité), enregistre. Les notes et l'achèvement des élèves sont conservés.

Nouvelle page ajoutée au plan de l'application : ajoute l'activité avec son zip (méthode de secours), ou restaure le nouveau `.mbz` dans un parcours neuf (à la rentrée, par exemple).
''', encoding='utf-8')


def ecrire_mobile(chemin, appli, titre, resultats):
    """PROCEDURE.md d'une application mobile : un parcours par classe, une seule activité."""
    lignes_classes = []
    for r in resultats:
        cfg = r['cfg']
        detail = ' · '.join(f"{f['nom']} ({sum(c['f'] == f['id'] for c in cfg['comps'])})" for f in cfg['familles'])
        lignes_classes.append(f"| {r['nom_classe']} | `{r['mbz'].name}` | `scorm/{r['zip'].name}` | {len(cfg['comps'])} : {detail} |")
    cfg = resultats[0]['cfg']
    lignes_fam = '\n'.join(f"| `{f['obj']}` | {f['nom']} | note sur 20 (la meilleure) |" for f in cfg['familles'])
    lignes_succes = '\n'.join(f"| `{s['obj']}` | {s['nom']} |" for s in cfg['succes'])
    chemin.write_text(f'''# {titre} dans Éléa : import, suivi et vérifications

Fichiers générés par `python3 Elea27/generer.py {appli}` (ne pas les modifier à la main). Un parcours par classe : la classe fixe les compétences notées.

| Classe | Parcours à restaurer | Paquet SCORM (secours, mise à jour) | Compétences notées (par grande compétence) |
|---|---|---|---|
{chr(10).join(lignes_classes)}

## Contenu

Une seule activité « {titre} (classe) » : toute l'application (découverte des méthodes, séances de 5 questions, suivi, fiches), sans la sauvegarde (Éléa garde la progression de l'élève d'une séance à l'autre, sur n'importe quel appareil) et avec un bouton **⛶ Plein écran** (sommaire sur ordinateur, bandeau sur téléphone ; absent sur iPhone, où Safari ne le permet pas).

L'élève garde le réglage « Ma classe » (la classe du parcours au départ) : il peut travailler les compétences des classes suivantes, elles ne sont pas notées.

## Notes

- **Note d'une grande compétence** (sur 20) : moyenne, sur ses compétences de la classe, de taux de réussite × min(nombre de questions ; 4) / 4. Le taux de réussite est celui de « Mon suivi » (10 dernières questions : 1 juste du premier coup, 0,5 après une erreur, 0 solution affichée). Une compétence jamais travaillée compte 0 ; une question juste seule compte 1/4.
- **Meilleure note gardée** : la note d'une grande compétence ne baisse jamais, même si l'élève rate ensuite.
- **Note de l'activité** (carnet de notes) : moyenne des notes des {len(cfg['familles'])} grandes compétences, sur 20.
- Achèvement : l'activité est achevée dès que l'élève a une note.

## Suivi du professeur : rapport « Objectifs »

Dans l'activité : **Rapports**, puis le rapport **Objectifs** (menu déroulant en haut du rapport). Coche l'option qui **affiche le score des objectifs** (« Show objective score ») : chaque objectif a alors une colonne « status » et une colonne « score ». Le rapport se télécharge en tableur (en bas de page).

Grandes compétences :

| Objectif | Grande compétence | Score |
|---|---|---|
{lignes_fam}

Statut : `not attempted` (aucune question), `incomplete`, `passed` (toutes ses compétences de la classe maîtrisées en ce moment).

Succès (sans note) : score = niveau atteint, **0** aucun, **1** bronze, **2** argent, **3** or, **4** platine. Statut : `not attempted` (aucun niveau), `incomplete`, `passed` (platine).

| Objectif | Succès |
|---|---|
{lignes_succes}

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

Mode édition activé : **Ajouter une activité ou une ressource → Paquetage SCORM**, nom « {titre} (classe) », déposer le zip de ta classe, puis :

- **Apparence** : afficher le paquetage « Fenêtre courante » ; saut de la page d'accès au contenu « Toujours » ; structure du cours « Désactivé » ; navigation « Non ».
- **Note** : méthode « Note la plus haute », note maximale **20**.
- **Gestion des tentatives** : forcer une nouvelle tentative « **Non** » (l'activité garde une seule tentative, le suivi continue d'une séance à l'autre).
- **Achèvement d'activité** : « Ajouter des conditions », **Recevoir une note**.

## 4. Mettre à jour l'application dans Éléa

1. Refabrique : `python3 Elea27/generer.py {appli}`.
2. Dans l'activité : **Paramètres → Paquetage**, remplace le zip par celui de ta classe dans `scorm/`, enregistre. Le suivi, les succès et les notes des élèves sont conservés.
''', encoding='utf-8')
