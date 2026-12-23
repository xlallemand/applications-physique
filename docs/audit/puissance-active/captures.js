// Captures avant / après de l'audit « puissance-active » (voir docs/outils/audit/captures.js)
const { tout, serie, pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_cours.html', l: 700, faire: async p => { await tout(p, false); return p.locator('.cours-bloc', { hasText: 'Très important' }); } },
  { n: '02', page: 'modules/module_3_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.lg-figure').nth(10); } },
  { n: '03', page: 'modules/module_4_cours.html', l: 600, faire: async p => { await tout(p, false); return p.locator('.cours-bloc', { hasText: 'puissance apparente en' }).first(); } },
  { n: '04', page: 'modules/module_4_exercices.html', l: 600, faire: p => serie(p, /absorbe [\d,]+ A\. Sa puissance apparente vaut/, { essais: 30 }) },
  { n: '05', page: 'modules/fiche_2.html', l: 600, faire: async p => p.locator('.er-card').last() },
  { n: '06', page: 'modules/module_4_exercices.html', l: 600, faire: async p => {                    // mauvais résultat choisi à une question « Calcul »
    for (let r = 0; r < 30; r++) {
      if (r) await p.reload();
      await p.locator('[data-a="go"]').click();
      for (let q = 0; q < 10; q++) {
        await pause(p);
        const c = p.locator('.ph-question');
        if (/Sa puissance utile vaut/.test(await c.innerText())) {
          const P = +/active de ([\d\s]+) W/.exec(await c.innerText())[1].replace(/\s/g, ''), b = c.locator('.ph-choix button');
          for (let k = 0; k < await b.count(); k++) if (+(await b.nth(k).innerText()).replace(/[^\d]/g, '') > P) { await b.nth(k).click(); await pause(p, 300); return c; }
        }
        await require('../../outils/audit/scenes.js').reponses(p); await pause(p, 420);
        const s = p.locator('[data-a="suite"] button'); if (!await s.count()) break; await s.click();
      }
    } } },
];
