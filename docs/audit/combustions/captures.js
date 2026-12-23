// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/module_2_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-card').filter({ hasText: /4\.\sL'équation/ }).locator('.cours-bloc').first(); } },
  { n: '06', page: 'modules/module_4_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-card').filter({ hasText: 'recette' }).locator('.cours-bloc, .cours-exemple, .cle').last(); } },
  { n: '07', page: 'modules/module_1.html', l: 390, faire: async p => { await tout(p); return p.locator('.co-pourquoi').first(); } },
];
