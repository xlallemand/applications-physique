// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, exo, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/fiche_2.html', l: 600, faire: async p => p.locator('.er-card').nth(2) },
  { n: '02', page: 'modules/module_5_cours.html', l: 390, faire: async p => { await tout(p); return p.locator('.er-card').nth(3).locator('.ox-figure:visible').first(); } },
  { n: '07', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /Quantité consommée ou formée/, { essais: 8 }) },
];
