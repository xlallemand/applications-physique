// Captures avant / après de l'audit « cinetique-chimique » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
const corr = async p => { await p.getByText('Voir la correction').last().click(); await pause(p, 600); };
module.exports = [
  { n: '01', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '9', { n: 4 }); await corr(p); return p.locator('.ph-partie').nth(-2); } },
  { n: '03', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '5', { n: 1 }); await p.locator('.ph-partie').last().locator('.ph-choix button', { hasText: 'réactifs' }).click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
  { n: '05', page: 'modules/module_5.html', l: 600, faire: async (p, version) => { if (version === 'avant') return p.locator('.ph-ex-groupe').last(); await exo(p, 'P', { n: 2 }); return p.locator('.er-page'); } },
  { n: '06', page: 'modules/module_1a_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cch-demo').first(); } },
  { n: '08', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '10', { n: 0 }); await corr(p); return p.locator('.ph-partie').nth(-2); } },
];
