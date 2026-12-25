// Captures avant / après de l'audit « analyse-physique » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, exo, bloc, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /Attribuer une bande/) },
  { n: '04', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /Sérum physiologique/) },
  { n: '10', page: 'modules/module_1_simulation.html', l: 1000, faire: async (p, v) => { await p.click(v === 'avant' ? '[data-sit="myst"]' : '[data-sit="azote"]'); await p.locator('.ap-sim-onglets button', { hasText: 'Molécule' }).click(); await pause(p, 200); return p.locator('body'); } },
  { n: '11', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /Pourquoi λ|Identifier une espèce/) },
  { n: '13', page: 'modules/fiche_4.html', l: 390, faire: async p => p.locator('#reflexe') },
  { n: '15', page: 'modules/module_1b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cours-exemple').nth(1); } },
  { n: '16', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '19', { n: 3 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="19"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
];
