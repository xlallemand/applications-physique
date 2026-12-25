// Captures avant / après de l'audit « diffraction-interferences » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '4', { n: 1 }); return p.locator('.ph-partie').last(); } },
  { n: '02', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '4', { n: 2 }); await p.locator('.ph-partie').last().locator('.ph-choix button', { hasText: /ℓ\s*\/\s*D$|ℓ\s*D$/ }).first().click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
  { n: '03', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '4', { n: 2 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="4"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
  { n: '05', page: 'modules/module_3b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.di-figure[aria-label^="Sur l’axe x"]').first(); } },
  { n: '06', page: 'modules/module_3d_cours.html', l: 390, faire: async p => { await tout(p, false); const b = p.locator('.di-agrandir'); if (await b.count()) { await b.first().click(); await pause(p, 300); return p.locator('.di-plein'); } return p.locator('.di-fig-cadre:has(.di-fig-regle)').first(); } },
];
