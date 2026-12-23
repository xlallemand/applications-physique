// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /Relation stœchiométrique/, { essais: 12 }) },
  { n: '02', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /Qui réagit avec qui/, { essais: 12 }) },
  { n: '05', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /Quantité de matière/, { essais: 12 }) },
];
