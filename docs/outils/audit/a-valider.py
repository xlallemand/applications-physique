#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Document unique des points à valider, réunis depuis docs/audit et docs/audit2. Méthode : docs/a-valider/METHODE.md

    python3 docs/outils/audit/a-valider.py                         # régénère docs/a-valider/donnees.js
    python3 docs/outils/audit/a-valider.py --copie FICHIER.html    # et une copie autonome (images réduites)
    python3 docs/outils/audit/a-valider.py choix < choix.txt       # enregistre les choix copiés depuis le document
    python3 docs/outils/audit/a-valider.py refait XX-NN …          # retouche ou annulation demandée : c'est fait

Les rapports (docs/audit*/DOSSIER/donnees.js) restent la seule source : ce document s'en déduit.
"""
import base64, collections, datetime, io, json, os, re, sys
sys.dont_write_bytecode = True  # pas de dossier __pycache__ dans le dépôt
from suivi import RACINE, ecrire, lire

SORTIE = os.path.join(RACINE, 'docs', 'a-valider')
SERIES = ('audit', 'audit2')
GARDES = ('id', 't', 'type', 'prio', 'constat', 'prop', 'fait', 'ou', 'page', 'commit', 'choix', 'commentaire', 'depuis', 'relecture')


def tour(p):
    """« resultat » : modification faite, à valider ; « choix » : proposition sans choix ; None : rien à attendre de l'enseignant."""
    if not p.get('choix'):
        return 'choix'
    if p['choix'] == 'refuser' or not p.get('fait') or p.get('choix2'):
        return None
    return 'resultat'


def a_faire(p):
    """Travail pour Claude : proposition acceptée pas encore appliquée, ou résultat à retoucher ou à annuler."""
    if p.get('choix') in ('valider', 'modifier') and not p.get('fait'):
        return True
    if p.get('annule'):
        return False
    return p.get('choix2') in ('modifier', 'refuser') or bool(p.get('choix2') and p.get('commentaire2'))


def rapports():
    """(série, suivi de l'application, chemin de donnees.js) pour chaque rapport existant."""
    for serie in SERIES:
        for x in lire(os.path.join(RACINE, 'docs', serie, 'suivi.js'))[1]['apps']:
            f = os.path.join(RACINE, 'docs', serie, x['dossier'], 'donnees.js')
            if os.path.exists(f):
                yield serie, x, f


def rassembler():
    apps = collections.OrderedDict()
    for serie, x, f in rapports():
        for p in lire(f)[1]['props']:
            t = tour(p)
            if not t:
                continue
            a = apps.setdefault(x['dossier'], {'dossier': x['dossier'], 'titre': x['titre'], 'groupe': x['groupe'], 'points': []})
            q = {k: p[k] for k in GARDES if p.get(k)}
            q.update(serie=serie, tour=t)
            for c in ('avant', 'apres'):
                if p.get(c):
                    q[c] = f'../{serie}/{x["dossier"]}/{p[c]}'
            a['points'].append(q)
    # les points communs à plusieurs applications d'abord
    l = sorted(apps.values(), key=lambda a: a['dossier'] != 'commun')
    return {'date': datetime.date.today().strftime('%d/%m/%Y'), 'apps': l}


def image(f):
    """Image réduite (850 px de large au plus) en données intégrées."""
    from PIL import Image
    i = Image.open(f).convert('RGB')
    i.thumbnail((850, 1700))
    s = io.BytesIO()
    i.save(s, 'WEBP', quality=58, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(s.getvalue()).decode()


def copie(d, sortie):
    from rapport import autonome
    d = json.loads(json.dumps(d))
    for a in d['apps']:
        for p in a['points']:
            p.pop('page', None)
            for c in ('avant', 'apres'):
                if p.get(c):
                    p[c] = image(os.path.normpath(os.path.join(SORTIE, p[c])))
    h = autonome(os.path.join(SORTIE, 'index.html'), {'donnees.js': 'window.AVALIDER = ' + json.dumps(d, ensure_ascii=False).replace('</script', '<\\/script') + ';'})
    open(sortie, 'w', encoding='utf8').write(h)


def etape(x, d):
    """Met à jour l'étape et la note d'une application ; renvoie ce qui reste à faire par Claude."""
    faire = [p['id'] for p in d['props'] if a_faire(p)]
    attente = [tour(p) for p in d['props'] if tour(p)]
    x['etape'] = 'a-appliquer' if faire else ('choix' if 'choix' in attente else 'a-verifier') if attente else 'termine'
    x['note'] = f"À faire : {', '.join(faire)}" if faire else f'Encore {len(attente)} à valider' if attente else 'Tout est validé'
    return faire


def refait(ids):
    """Modification retouchée : elle revient à valider. Modification annulée : elle est close. Proposition appliquée : étape recalculée."""
    for serie in SERIES:
        fs = os.path.join(RACINE, 'docs', serie, 'suivi.js')
        debut, s, fin = lire(fs)
        for x in s['apps']:
            f = os.path.join(RACINE, 'docs', serie, x['dossier'], 'donnees.js')
            db, d, fn = lire(f) if os.path.exists(f) else ('', {'props': []}, '')
            vus = [p for p in d['props'] if p['id'] in ids]
            for p in vus:
                if not p.get('fait'):
                    sys.exit(f"{p['id']} : remplir d'abord « fait » dans {f}")
                if p.get('choix2') == 'refuser':
                    p['annule'] = True
                elif p.get('choix2'):
                    p['choix'], p['commentaire'] = 'modifier', p.pop('commentaire2', '')
                    p.pop('choix2')
            if vus:
                etape(x, d)
                ecrire(f, db, d, fn)
        ecrire(fs, debut, s, fin)


def choix(texte):
    lignes = {x[1]: x for x in re.finditer(r'(?m)^([A-Z0-9]+-\d+)\s*:\s*(VALIDER|MODIFIER|REFUSER|SANS CHOIX)(?:\s*;\s*(.*))?$', texte.replace('\r', ''))}
    tous = {p['id']: tour(p) for _, _, f in rapports() for p in lire(f)[1]['props']}
    inconnus = sorted(set(lignes) - set(tous))
    if not lignes or inconnus:
        sys.exit(f"Rien n'est enregistré. {'Propositions inconnues : ' + ', '.join(inconnus) if inconnus else 'Aucun choix reconnu.'}")
    fermes = sorted(i for i in lignes if not tous[i])
    if fermes:
        print('Déjà traités, ignorés :', ', '.join(fermes))
    bilan, travail = collections.Counter(), []
    for serie in SERIES:
        fs = os.path.join(RACINE, 'docs', serie, 'suivi.js')
        debut, s, fin = lire(fs)
        for x in s['apps']:
            f = os.path.join(RACINE, 'docs', serie, x['dossier'], 'donnees.js')
            if not os.path.exists(f):
                continue
            db, d, fn = lire(f)
            touche = False
            for p in d['props']:
                l, t = lignes.get(p['id']), tour(p)
                if not l or not t:
                    continue
                c, m = ('choix2', 'commentaire2') if t == 'resultat' else ('choix', 'commentaire')
                com = (l[3] or '').strip()
                if l[2] == 'SANS CHOIX':
                    print(f"{p['id']} : commentaire sans choix, rien n'est enregistré : {com}")
                    continue
                p[c], p[m] = l[2].lower(), com
                bilan[(t, p[c])] += 1
                touche = True
            if not touche:
                continue
            ecrire(f, db, d, fn)
            travail += etape(x, d)
        s['maj'] = datetime.date.today().strftime('%d/%m/%Y')
        ecrire(fs, debut, s, fin)
    for (t, c), n in bilan.items():
        print(f"{'Modifications faites' if t == 'resultat' else 'Propositions'} · {c} : {n}")
    print('À FAIRE :', ', '.join(travail) or 'rien')


def main():
    if sys.argv[1:2] == ['choix']:
        choix(sys.stdin.read())
    if sys.argv[1:2] == ['refait']:
        refait(sys.argv[2:])
    d = rassembler()
    ecrire(os.path.join(SORTIE, 'donnees.js'), '/* Fichier produit par docs/outils/audit/a-valider.py : ne pas le modifier à la main */\nwindow.AVALIDER = ', d, ';\n')
    if '--copie' in sys.argv:
        copie(d, sys.argv[sys.argv.index('--copie') + 1])
    n = collections.Counter((p['serie'], p['tour']) for a in d['apps'] for p in a['points'])
    print(len(d['apps']), 'applications ·', ' · '.join(f"{s} {'à valider' if t == 'resultat' else 'à choisir'} : {k}" for (s, t), k in sorted(n.items())))


if __name__ == '__main__':
    main()
