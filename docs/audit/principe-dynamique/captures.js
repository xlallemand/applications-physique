// Captures avant / après de l'audit « principe-dynamique » (voir docs/outils/audit/captures.js)
const { tout, exo, serie, reprise, reponses, pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/fiche_3.html', l: 600, faire: async p => p.locator('#constante') },
  { n: '03', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '5'); await reponses(p, 6); await pause(p, 300); return p.locator('.ph-partie:visible', { hasText: 'attire' }).last(); } },
  { n: '05', page: 'modules/module_5.html', l: 600, faire: p => reprise(p, '5', 4) },
  { n: '06', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /passe de 8 m\/s/, { essais: 60 }) },
  { n: '07', page: 'modules/fiche_4.html', l: 390, faire: async p => p.locator('#direction') },
];
