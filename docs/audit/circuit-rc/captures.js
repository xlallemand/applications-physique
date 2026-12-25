// Captures avant / après de l'audit « circuit-rc » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
const corr = async p => { await p.getByText('Voir la correction').last().click(); await pause(p, 600); };
module.exports = [
  { n: '02', page: 'modules/module_3_simulation.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('.crc-sim-scene'); } },
  { n: '03', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '8', { n: 2 }); return p.locator('.ph-partie').last(); } },
  { n: '04', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '7', { n: 0 }); await p.locator('.ph-partie').last().locator('.ph-choix button', { hasText: /E\s*=\s*u\s*C\s*−/ }).first().click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
  { n: '05', page: 'modules/module_4.html', l: 600, h: 1000, faire: async p => { await p.locator('.ph-ex-carte[data-id="A"]').click(); await pause(p, 500); return p.locator('.er-card').last(); } },
  { n: '06', page: 'modules/module_2a_cours.html', l: 600, faire: async p => { await tout(p, false); return p.locator('.cours-bloc').first(); } },
  { n: '07', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '14', { n: 6 }); await corr(p); return p.locator('.ph-partie').last(); } },
];
