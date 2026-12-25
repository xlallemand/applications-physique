// Captures avant / après de l'audit « titrage-conductimetrique » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const P = 'modules/module_1_animation.html';
const verser = async (p, n) => { for (let i = 0; i < n; i++) { const b = p.locator('[data-r="verser"]'); for (let k = 0; k < 60 && !(await b.isEnabled()); k++) await pause(p, 80); await b.click(); } await pause(p, 1800); };
module.exports = [
  { n: '02', page: P, l: 390, faire: async p => { await verser(p, 6); return p.locator('.tc-fig').first(); } },
  { n: '03', page: P, l: 390, faire: async p => { await pause(p, 400); return p.locator('.tc-fig').first(); } },
  { n: '03b', page: P, l: 390, faire: async p => { await verser(p, 3); return p.locator('.tc-defile').first(); } },
];
