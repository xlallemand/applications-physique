// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/fiche_1.html', l: 390, faire: async p => p.locator('#air') },
  { n: '03', page: 'modules/fiche_3.html', l: 390, faire: async p => p.locator('#niveau') },
  { n: '05', page: 'modules/fiche_4.html', l: 390, faire: async p => p.locator('#audio') },
  { n: '06', page: 'modules/fiche_3.html', l: 390, faire: async p => p.locator('#distance') },
];
