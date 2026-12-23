// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '04', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /Raie impossible/, { essais: 12, faux: /Hz/ }) },
  { n: '05', page: 'modules/fiche_2.html', l: 390, faire: async p => p.locator('.er-card').nth(1) },
];
