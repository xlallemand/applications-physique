const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/fiche_3.html', l: 700, faire: async p => p.locator('#curseurs .cle').first() },
  { n: '04', page: 'modules/fiche_1.html', l: 800, faire: async (p, v) => v === 'apres' ? p.locator('.er-page') : null },
];
