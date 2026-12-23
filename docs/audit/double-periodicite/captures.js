// Captures avant / après de l'audit « double-periodicite » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('.er-page'); } },
  { n: '02', page: 'index.html', l: 1280, faire: async p => { await pause(p, 300); const b = p.locator('#dp-bdefi'); if (await b.count()) { await b.click(); await pause(p, 600); } return p.locator('.er-page'); } },
];
