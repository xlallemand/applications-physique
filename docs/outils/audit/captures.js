// Captures avant / après d'un audit, à partir de docs/audit/DOSSIER/captures.js :
//   module.exports = [{ n: '01', page: 'modules/module_3a_cours.html', l: 760, h: 900,
//     faire: async (p, version) => p.locator('.cours-bloc').first() }];   // version : 'avant' ou 'apres'
//   « faire » amène la page Playwright p dans l'état voulu et renvoie l'élément à photographier (rien : pas de capture).
//
//   git worktree add --detach CHEMIN_AVANT COMMIT_DEPART        (version d'origine, hors du dépôt)
//   node docs/outils/audit/captures.js DOSSIER CHEMIN_AVANT [01 05 …]
//   git worktree remove CHEMIN_AVANT
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [dossier, avant, ...seuls] = process.argv.slice(2), racine = path.resolve(__dirname, '../../..');
const AUDIT = 'docs/' + (process.env.AUDIT || 'audit');          // second audit : AUDIT=audit2 node …
const sortie = path.join(racine, AUDIT, dossier, 'captures');
(async () => {
  const scenes = require(path.join(racine, AUDIT, dossier, 'captures.js')).filter(s => !seuls.length || seuls.includes(s.n));
  fs.mkdirSync(sortie, { recursive: true });
  const nav = await chromium.launch(), taches = scenes.flatMap(s => [['avant', path.resolve(avant)], ['apres', racine]].map(v => [s, ...v]));
  let rate = 0;
  const prendre = async ([s, version, base]) => {
    const c = await nav.newContext({ viewport: { width: s.l || 760, height: s.h || 900 }, deviceScaleFactor: 2 }), p = await c.newPage();
    p.setDefaultTimeout(8000);
    // même tirage au sort avant et après (un autre à chaque rechargement de la page) ; s.graine : tirage choisi
    await p.addInitScript(g => {
      let n = +(sessionStorage.graine || g) + 1; sessionStorage.graine = n;
      let a = n * 7919;
      Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }, s.graine || 1);
    try {
      await p.goto('file://' + path.join(base, dossier, s.page));
      await p.waitForTimeout(300);
      const el = await s.faire(p, version);
      if (el) {
        // le bandeau du sommaire, fixé en haut sur téléphone, masquerait la capture
        await p.addStyleTag({ content: '.som-bandeau,.som-barre{display:none!important}' });
        await p.waitForTimeout(400);
        await el.screenshot({ path: path.join(sortie, s.n + (version === 'avant' ? '' : '-apres') + '.jpg'), type: 'jpeg', quality: 72 });
      }
    } catch (e) { rate++; console.log(`ÉCHEC ${s.n} ${version} : ${e.message.split('\n')[0]}`); }
    await c.close();
  };
  await Promise.all([1, 2, 3, 4].map(async () => { let t; while ((t = taches.shift())) await prendre(t); }));
  await nav.close();
  console.log(`${scenes.length} scène(s), ${rate} échec(s)`);
  process.exit(rate ? 1 : 0);
})();
