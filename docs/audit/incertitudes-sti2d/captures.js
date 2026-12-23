// captures avant / après de l'audit « Incertitudes de mesure (STI2D) »
const { exo, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_outil.html', l: 360, h: 844, faire: async p => p },
  { n: '02', page: 'modules/module_5_questions.html', l: 600, h: 844, faire: (p, v) => serie(p, v === 'avant' ? /Lire un graphique/ : /Lire un graphique[\s\S]*(puissance|température|intensité)/, { essais: 20 }) },
  { n: '03', page: 'modules/module_3b_cours.html', l: 600, h: 844, faire: async (p, v) => {
      if (v === 'avant') return null;
      await p.goto(p.url().replace('module_3b_cours', 'module_3b2_cours')); await p.waitForTimeout(400);
      return p.locator('#etapes > *').first();
    } },
  { n: '04', page: 'modules/module_6.html', l: 600, h: 844, faire: p => exo(p, '3', { n: 40 }) },
];
