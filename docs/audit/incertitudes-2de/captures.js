// captures avant / après de l'audit « Incertitudes (2de) »
const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_3_cours.html', l: 600, h: 844, faire: async p => p.locator('#etapes > *').first() },
  { n: '02', page: 'modules/module_1_questions.html', l: 600, h: 844, faire: p => serie(p, /Vrai ou faux/) },
];
