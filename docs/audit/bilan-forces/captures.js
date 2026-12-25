// Captures avant / après de l'audit « bilan-forces » (voir docs/outils/audit/captures.js)
const { pause, tout } = require('../../outils/audit/scenes.js');
const D = 'modules/';
module.exports = [
  { n: '01', page: D + 'module_5b_cours.html', l: 390, faire: async p => { await tout(p); await pause(p, 300); return p.locator('.cours-carte, .er-etape').nth(1); } },
  { n: '02', page: D + 'module_3d_cours.html', l: 390, faire: async p => { await tout(p); await pause(p, 300); return p.locator('.bf-ballon, .bf-noms-figs').first(); } },
  { n: '03', page: D + 'fiche_4.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('#homogenes').first(); } },
  { n: '03b', page: D + 'fiche_3.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('#figReaction').first(); } },
];
