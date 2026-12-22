// Ouvre toutes les pages d'une application à 1280 px et 390 px :
// erreurs JavaScript, fichiers locaux manquants, débordement horizontal, « NaN » ou « undefined » affichés.
//   node docs/outils/audit/pages.js DOSSIER
// Déplie aussi les cours (« Afficher tout le cours »). Code de sortie 1 si un problème est trouvé.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const lister = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? lister(path.join(d, e.name)) : /\.html$/.test(e.name) ? [path.join(d, e.name)] : []);
(async () => {
  const racine = path.resolve(process.argv[2]), pages = lister(racine), nav = await chromium.launch();
  let pb = 0;
  const taches = pages.flatMap(f => [1280, 390].map(l => [f, l]));
  const voir = async ([f, l]) => {
    const p = await nav.newPage({ viewport: { width: l, height: 800 } }), dire = t => { pb++; console.log(`${path.relative(racine, f)} (${l} px) : ${t}`); };
    p.on('pageerror', e => dire('erreur ' + e.message));
    p.on('requestfailed', r => { if (r.url().startsWith('file:')) dire('fichier absent ' + r.url()); });
    try {
      await p.goto('file://' + f, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(400);
      const b = p.getByRole('button', { name: 'Afficher tout le cours' }).first();
      if (await b.isVisible()) { await b.click(); await p.waitForTimeout(300); }
      const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, (document.body.innerText.match(/.{0,30}\b(NaN|undefined)\b.{0,30}/) || [])[0]]);
      if (r[0] > 0) dire(`débordement de ${r[0]} px`);
      if (r[1]) dire('texte suspect : ' + r[1]);
    } catch (e) { dire(e.message.split('\n')[0]); }
    await p.close();
  };
  await Promise.all([1, 2, 3, 4].map(async () => { let t; while ((t = taches.shift())) await voir(t); }));
  await nav.close();
  console.log(`${pages.length} pages, ${pb} problème(s)`);
  process.exit(pb ? 1 : 0);
})();
