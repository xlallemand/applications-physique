// Captures avant / après de l'audit « oscilloscope » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const D = 'modules/';
module.exports = [
  { n: '01', page: D + 'module_1a_carreaux.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.osc-face').first(); } },
  { n: '01b', page: D + 'fiche_1.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('#figCarreaux').first(); } },
  { n: '03', page: D + 'module_1b_curseurs.html', l: 390, faire: async p => { await pause(p, 200); return p.locator('.er-contexte').first(); } },
  { n: '04', page: D + 'module_2a_carreaux.html', l: 390, faire: async p => { await pause(p, 200); return p.locator('.er-card').first(); } },
];
