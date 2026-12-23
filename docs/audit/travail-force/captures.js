// Captures avant / après de l'audit « travail-force » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const exo = async (p, n) => {
  await p.evaluate(() => TF.ouvrir('defis')); await pause(p, 300);
  await p.locator('[data-vue="exos"]').click(); await p.locator(`.tf-puce[data-q="${n}"]`).click(); await pause(p, 200);
  return p.locator('.tf-q:visible').first();
};
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: p => exo(p, 4) },
  { n: '02', page: 'index.html', l: 390, faire: async p => { const q = await exo(p, 8); await q.locator('[data-q="aide"]').evaluate(e => e.click()); await pause(p, 400); return q; } },
  { n: '03', page: 'index.html', l: 390, faire: async p => { await p.evaluate(() => TF.ouvrir('poids')); await pause(p, 500); return p.locator('svg:visible').filter({ hasText: 'z (m)' }).first(); } },
];
