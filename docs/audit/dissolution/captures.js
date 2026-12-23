// Captures avant / après de l'audit « dissolution » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('.ds-scene').first(); } },
  { n: '03', page: 'index.html', l: 390, faire: async p => { await p.evaluate(() => DS.solide('Fe2(SO4)3')); await pause(p, 400); return p.locator('.ds-eq').first(); } },
];
