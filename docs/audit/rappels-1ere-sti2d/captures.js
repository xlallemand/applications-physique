// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').nth(2) },
  { n: '03', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /(glycérol|lactique|diol)[\s\S]*Combien de groupes/, { essais: 14, faux: /^1$/ }) },
  { n: '04', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /Kérosène|kérosène|soude|white-spirit|butane|oxygénée/, { essais: 4 }) },
];
