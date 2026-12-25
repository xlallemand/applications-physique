// Captures avant / après de l'audit « titrage-ph » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const D = 'modules/';
module.exports = [
  { n: '01', page: D + 'module_4_incertitudes.html', l: 1280, faire: async p => { await p.locator('[data-passer]').click(); await pause(p, 400); return p.locator('#fin').first(); } },
  { n: '02', page: D + 'module_4_incertitudes.html', l: 1280, faire: async p => { await pause(p, 300); return p.locator('.tph-inc-tab').first(); } },
  { n: '03', page: D + 'module_1a_dilution.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('#q1').first(); } },
  { n: '04', page: D + 'module_2_titrage.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.ttr-montage').first(); } },
  { n: '05', page: D + 'module_1a_dilution.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.tph-cartes-mat').first(); } },
];
