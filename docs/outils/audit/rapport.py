#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Rapport d'audit : complète docs/audit/DOSSIER/donnees.js et fabrique une copie autonome (un seul fichier).

    python3 docs/outils/audit/rapport.py DOSSIER [--phase resultat] [--copie FICHIER.html]
    python3 docs/outils/audit/rapport.py --suivi FICHIER.html     # copie autonome du tableau de suivi

Remplis automatiquement :
  - commit   : tous les commits dont le titre finit par « (XX-NN) », depuis le commit « depart » du suivi ;
  - avant, apres : captures/NN.jpg et captures/NN-apres.jpg si elles existent.
--phase resultat : second tour de choix (puis resultat-2, resultat-3… après des retouches).
"""
import argparse, base64, copy, json, os, re, subprocess, sys
sys.dont_write_bytecode = True  # pas de dossier __pycache__ dans le dépôt
from suivi import AUDIT, RACINE, SUIVI, app, donnees, ecrire, lire


def autonome(page, objets):
    """Remplace feuilles de style et scripts par leur contenu ; objets : {nom du script : texte}."""
    d = os.path.dirname(page)
    lit = lambda f: open(os.path.join(d, f), encoding='utf8').read()
    h = lit(page)
    h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + lit(m[1]) + '</style>', h)
    return re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + objets.get(m[1], '') + ('' if m[1] in objets else lit(m[1])) + '</script>', h)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('dossier', nargs='?'); p.add_argument('--phase'); p.add_argument('--copie'); p.add_argument('--suivi')
    a = p.parse_args()
    if a.suivi:
        h = autonome(os.path.join(AUDIT, 'index.html'), {'suivi.js': open(SUIVI, encoding='utf8').read() + 'window.AUTONOME = true;'})
        open(a.suivi, 'w', encoding='utf8').write(h)
        return
    s, f = app(lire(SUIVI)[1], a.dossier), donnees(a.dossier)
    debut, d, fin = lire(f)
    log = ''
    if s.get('depart'):
        log = subprocess.run(['git', 'log', '--reverse', '--format=%h %s', s['depart'] + '..HEAD'], cwd=RACINE, capture_output=True, text=True, check=True).stdout
    for x in d['props']:
        n = x['id'].split('-')[1]
        x['commit'] = ' '.join(re.findall(r'(?m)^(\w+) .*\([^()]*\b' + re.escape(x['id']) + r'\b[^()]*\)$', log))
        for c, suite in (('avant', ''), ('apres', '-apres')):
            image = f'captures/{n}{suite}.jpg'
            x[c] = image if os.path.exists(os.path.join(AUDIT, a.dossier, image)) else ''
        if d.get('phase') or a.phase:
            if x.get('choix') in ('valider', 'modifier') and not x['commit']:
                print('Sans commit :', x['id'])
    if a.phase and a.phase != d.get('phase'):
        d['phase'] = a.phase
        # nouveau tour : seuls les résultats validés sans commentaire restent acquis
        for x in d['props']:
            if x.get('choix2') != 'valider' or x.get('commentaire2'):
                x.pop('choix2', None)
                x.pop('commentaire2', None)
    ecrire(f, debut, d, fin)
    if a.copie:
        b = copy.deepcopy(d)
        for x in b['props']:
            x['page'] = ''
            for c in ('avant', 'apres'):
                if x[c]:
                    x[c] = 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(AUDIT, a.dossier, x[c]), 'rb').read()).decode()
        open(a.copie, 'w', encoding='utf8').write(autonome(os.path.join(AUDIT, a.dossier, 'index.html'), {'donnees.js': debut + json.dumps(b, ensure_ascii=False) + fin}))


if __name__ == '__main__':
    main()
