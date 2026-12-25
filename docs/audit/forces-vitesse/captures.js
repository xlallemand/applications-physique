// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/fiche_2.html', l: 1100, faire: async p => p.locator('#somme') },
  { n: '02', page: 'modules/module_2_questions.html', l: 600, faire: async p => serie(p, await p.evaluate(() => !!FV.partieDeltaV) ? /reportés depuis un même point/ : /leur somme/, { essais: 8 }) },
  { n: '03', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /freine|ralentit avant/, { essais: 8, faux: /dans le sens du mouvement/ }) },
];
