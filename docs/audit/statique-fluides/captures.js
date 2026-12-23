// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
const carte = (p, t) => p.locator('.cours-bloc').filter({ hasText: t }).first();
module.exports = [
  { n: '01', page: 'modules/module_3b_cours.html', l: 600, faire: async p => { await tout(p); return carte(p, 'on isole P'); } },
  { n: '02', page: 'modules/fiche_4.html', l: 600, faire: async p => p.locator('.er-card').filter({ hasText: 'presse et cric' }).first() },
  { n: '05', page: 'modules/module_5.html', l: 600, faire: async p => { await p.locator('.ph-ex-carte[data-id="20"]').click(); return p.locator('.er-page .er-card').last(); } },
  { n: '06', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /le réducteur règle/, { essais: 30 }) },
];
