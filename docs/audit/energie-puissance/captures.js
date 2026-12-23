// Captures avant / après de l'audit « energie-puissance » (voir docs/outils/audit/captures.js)
const { tout, exo, reprise, repondre } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '13'); return repondre(p, 'en mW', '130'); } },
  { n: '02', page: 'modules/module_3_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.ep-graphe').nth(2); } },
  { n: '04', page: 'modules/module_4.html', l: 600, faire: p => reprise(p, '16', 3) },
  { n: '05', page: 'modules/module_1_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.crs-partie', { hasText: '2 chiffres significatifs' }).first(); } },
  { n: '06', page: 'modules/module_1_cours.html', l: 600, faire: async p => { await tout(p, false); return p.locator('.crs-partie', { hasText: 'schéma de conversion d' }).first(); } },
];
