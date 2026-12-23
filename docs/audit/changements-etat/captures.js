// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, exo, choisir, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_5c_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.cours-bloc').first(); } },
  { n: '05', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').filter({ hasText: 'Les six changements' }).first() },
  { n: '06', page: 'modules/fiche_3.html', l: 600, faire: async p => p.locator('.er-card').last() },
  { n: '08', page: 'modules/fiche_4.html', l: 390, faire: async p => p.locator('#f-palier') },
  { n: '09', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /On donne c/, { essais: 6 }) },
];
