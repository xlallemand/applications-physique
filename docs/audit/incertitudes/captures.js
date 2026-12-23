// captures avant / après de l'audit « Incertitudes de mesure » (Terminale spécialité)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_questions.html', l: 600, h: 844, faire: (p, v) => serie(p, v === 'avant' ? /Trier des propositions/ : /Trier des propositions[\s\S]*titre une solution/, { essais: 25 }) },
  { n: '02', page: 'modules/module_3b_cours.html', l: 600, h: 844, faire: async (p, v) => {
      if (v === 'avant') return null;
      await p.goto(p.url().replace('module_3b_cours', 'module_3b2_cours')); await p.waitForTimeout(400);
      return p.locator('#etapes > *').first();
    } },
  { n: '03', page: 'modules/module_3b_cours.html', l: 360, h: 844, faire: async p => { await tout(p, false); return p.locator('#etapes > *').first(); } },
];
