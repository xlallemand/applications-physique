// captures avant / après de l'audit « Incertitudes (1re) »
const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_2_cours.html', l: 600, h: 844, faire: async p => p.locator('#etapes > *').first() },
  { n: '02', page: 'modules/module_4_questions.html', l: 600, h: 844, faire: (p, v) => serie(p, v === 'avant' ? /Mesure non compatible/ : /vitesse du son[\s\S]*en dehors de la barre/, { essais: 25 }) },
];
