// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, exo, serie, bloc, carte } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_2b_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.cours-bloc').first(); } },
  { n: '02', page: 'modules/module_4e_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.cle').filter({ hasText: /distance d.arrêt/i }).first(); } },
  { n: '03', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '5', { n: 7 }); return p.locator('.ec-sch').last(); } },
  { n: '07', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /vers le bas avec une vitesse/, { essais: 30 }) },
];
