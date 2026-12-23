// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '05', page: 'modules/fiche_3.html', l: 600, faire: async p => p.locator('.er-card').nth(2) },
  { n: '06', page: 'modules/fiche_2.html', l: 390, faire: async p => p.locator('#figB') },
  { n: '07', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /^\s*Domaine d'une onde/, { essais: 12, faux: /infrarouge|rayons X/ }) },
  { n: '10', page: 'modules/fiche_1.html', l: 390, faire: async p => p.locator('.er-card svg').first() },
];
