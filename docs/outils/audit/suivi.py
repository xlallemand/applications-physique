#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Suivi des audits (docs/audit/suivi.js). Méthode complète : docs/audit/METHODE.md

    python3 docs/outils/audit/suivi.py                          # où en est-on, prochaine action
    python3 docs/outils/audit/suivi.py etape DOSSIER ETAPE [--prefixe XX] [--depart HASH] [--note "…"]
    python3 docs/outils/audit/suivi.py choix < choix.txt        # enregistre les choix copiés depuis un ou plusieurs rapports
    python3 docs/outils/audit/suivi.py jauge AVANT APRES "quoi" # consommation hebdomadaire (en %)

Second audit (docs/audit2) : mêmes commandes, précédées de AUDIT=audit2 (rapport.py compris).
"""
import argparse, datetime, json, os, re, sys

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
AUDIT = os.path.join(RACINE, 'docs', os.environ.get('AUDIT', 'audit'))
SUIVI = os.path.join(AUDIT, 'suivi.js')
# étape : (libellé, qui doit agir)
ETAPES = {
    'a-auditer': ('à auditer', 'claude'),
    'audit-en-cours': ('audit commencé', 'claude'),
    'choix': ('rapport prêt, choix attendus', 'enseignant'),
    'a-appliquer': ('choix enregistrés, modifications à faire', 'claude'),
    'a-verifier': ('modifications faites, avant/après à valider', 'enseignant'),
    'termine': ('terminé', None),
}


def lire(f):
    """Lit un fichier « window.X = {…}; » : renvoie (début, objet, fin)."""
    t = open(f, encoding='utf8').read()
    i, j = t.index('{', t.index('window.')), t.rindex('}') + 1
    return t[:i], json.loads(t[i:j]), t[j:]


def ecrire(f, debut, objet, fin):
    with open(f, 'w', encoding='utf8') as s:
        s.write(debut + json.dumps(objet, ensure_ascii=False, indent=1) + fin)


def donnees(dossier):
    return os.path.join(AUDIT, dossier, 'donnees.js')


def app(suivi, dossier):
    for a in suivi['apps']:
        if a['dossier'] == dossier:
            return a
    sys.exit(f'Dossier absent du suivi : {dossier}')


def etat(s):
    par = lambda e: [a for a in s['apps'] if a['etape'] == e]
    print(f"Branche {s['branche']} · {len(par('termine'))} / {len(s['apps'])} terminées")
    for e, (nom, _) in ETAPES.items():
        if e not in ('a-auditer', 'termine'):
            for a in par(e):
                print(f"- {a['dossier']} : {nom}{' · ' + a['note'] if a.get('note') else ''}")
    lot = [a['dossier'] for a in par('a-auditer')[:s['lot']]]
    if par('a-appliquer'):
        print('PROCHAINE ACTION : appliquer les choix de', ', '.join(a['dossier'] for a in par('a-appliquer')))
    elif par('audit-en-cours'):
        # on termine le lot commencé avant d'en ouvrir un autre
        print("PROCHAINE ACTION : terminer l'audit de", ', '.join(a['dossier'] for a in par('audit-en-cours')))
    elif lot:
        print('PROCHAINE ACTION : auditer', ', '.join(lot))
    else:
        print("PROCHAINE ACTION : aucune pour Claude")


def choix(s, texte):
    blocs = re.split(r'(?m)^(?=Audit [\w-]+\s*:)', texte)
    vus = 0
    for b in blocs:
        t = re.match(r'Audit ([\w-]+)\s*:\s*mes choix( après modification)?', b)
        if not t:
            continue
        a, f = app(s, t[1]), donnees(t[1])
        debut, d, fin = lire(f)
        second = bool(d.get('phase'))
        if second != bool(t[2]):
            sys.exit(f"{t[1]} : ces choix ne sont pas ceux du tour en cours (phase « {d.get('phase', '')} »). Rien n'est enregistré.")
        c, m = ('choix2', 'commentaire2') if second else ('choix', 'commentaire')
        lignes = {x[1]: x for x in re.finditer(r'(?m)^([A-Z0-9]+-\d+)\s*:\s*(VALIDER|MODIFIER|REFUSER|SANS CHOIX)(?:\s*;\s*(.*))?$', b)}
        inconnus = set(lignes) - {p['id'] for p in d['props']}
        if inconnus:
            sys.exit(f"{t[1]} : propositions inconnues {sorted(inconnus)}. Rien n'est enregistré.")
        for p in d['props']:
            if p['id'] in lignes:
                x = lignes[p['id']]
                p[c] = '' if x[2] == 'SANS CHOIX' else x[2].lower()
                p[m] = (x[3] or '').strip()
        ouverts = [p for p in d['props'] if not (second and p.get('choix') == 'refuser')]
        sans = [p['id'] for p in ouverts if not p.get(c)]
        ecrire(f, debut, d, fin)
        fini = second and not sans and all(p[c] == 'valider' and not p.get(m) for p in ouverts)
        # un tour incomplet attend la suite des choix
        if not sans:
            a['etape'] = 'termine' if fini else 'a-appliquer'
        a['note'] = f"{'Second' if second else 'Premier'} tour : " + ', '.join(
            f"{sum(p.get(c) == k for p in ouverts)} {n}" for k, n in (('valider', 'à garder' if second else 'validées'), ('modifier', 'à modifier'), ('refuser', 'à annuler' if second else 'refusées')))
        print(t[1], ':', a['etape'], '·', a['note'], ('· SANS CHOIX : ' + ', '.join(sans)) if sans else '')
        vus += 1
    if not vus:
        sys.exit('Aucun bloc « Audit DOSSIER : mes choix » reconnu.')


def main():
    p = argparse.ArgumentParser()
    q = p.add_subparsers(dest='cmd')
    e = q.add_parser('etape')
    e.add_argument('dossier'); e.add_argument('etape', choices=list(ETAPES))
    for o in ('prefixe', 'depart', 'note'):
        e.add_argument('--' + o)
    q.add_parser('choix')
    j = q.add_parser('jauge')
    j.add_argument('avant', type=float); j.add_argument('apres', type=float); j.add_argument('quoi')
    a = p.parse_args()
    debut, s, fin = lire(SUIVI)
    jour = datetime.date.today().strftime('%d/%m/%Y')
    if a.cmd == 'etape':
        x = app(s, a.dossier)
        if a.prefixe and any(y.get('prefixe') == a.prefixe and y is not x for y in s['apps']):
            sys.exit(f'Préfixe déjà pris : {a.prefixe}')
        if x['etape'] != a.etape:
            x.pop('note', None)
        x['etape'] = a.etape
        for o in ('prefixe', 'depart', 'note'):
            if getattr(a, o) is not None:
                x[o] = getattr(a, o)
    elif a.cmd == 'choix':
        choix(s, sys.stdin.read())
    elif a.cmd == 'jauge':
        s['jauge'].append({'date': jour, 'quoi': a.quoi, 'avant': a.avant, 'apres': a.apres})
    if a.cmd:
        s['maj'] = jour
        ecrire(SUIVI, debut, s, fin)
    etat(s)


if __name__ == '__main__':
    main()
