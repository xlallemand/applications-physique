// Captures avant / après de l'audit « equilibre-piles » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/fiche_3.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('#constitution'); } },
  { n: '04', page: 'modules/module_3d_cours.html', l: 600, faire: async p => { await tout(p, false); return p.locator('.cours-bloc').nth(2); } },
  { n: '08', page: 'modules/module_1_simulation.html', l: 390, faire: async p => { await p.getByText('Laisser évoluer').click(); await pause(p, 3500); return p.locator('[data-a="tab"]'); } },
];
