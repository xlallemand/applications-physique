// Captures avant / après de l'audit « thermodynamique » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/module_6.html', l: 600, faire: async p => { await exo(p, '7', { n: 1 }); await p.locator('.ph-partie').last().locator('.ph-choix button', { hasText: '+' }).last().click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
  { n: '05', page: 'modules/module_4_simulation.html', l: 390, faire: async p => { await pause(p, 500); return p.locator('.th-cadre, .er-page').first(); } },
  { n: '08', page: 'modules/module_1b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cours-exemple .th-demo').first(); } },
];
