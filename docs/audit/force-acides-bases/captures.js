// Captures avant / après de l'audit « force-acides-bases » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, 'E5', { n: 1 }); await p.locator('.ph-partie').last().locator('button', { hasText: 'NH4' }).first().click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
  { n: '04', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, 'E5', { n: 2 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="E5"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
  { n: '05', page: 'modules/module_3d_cours.html', l: 390, faire: async (p, v) => { await tout(p, false); return p.locator(v === 'avant' ? '.crs-defile' : '.fab-bandes'); } },
  { n: '06', page: 'modules/module_3c_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.fab-distrib').first(); } },
];
