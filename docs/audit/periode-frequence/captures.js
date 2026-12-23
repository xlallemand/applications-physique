const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/fiche_3.html', l: 700, faire: async p => p.locator('#curseurs .cle').first() },
  // 03 : une question d'une seule étape (avant : les mesures complètes se suivent)
  { n: '03', page: 'modules/module_4_questions.html', l: 700, faire: (p, v) => v === 'apres' ? serie(p, /surligné/, { essais: 4 }) : null },
  { n: '04', page: 'modules/fiche_1.html', l: 800, faire: async (p, v) => v === 'apres' ? p.locator('.er-page') : null },
];
