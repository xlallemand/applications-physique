const { serie } = require('../../outils/audit/scenes.js');
const carte = t => async p => { await p.waitForTimeout(400); return p.locator('.er-card', { hasText: t }).first(); };
module.exports = [
  // 01 : un dessin en cours : le nom ne s'affiche plus
  { n: '01', page: 'modules/module_2_questions.html', l: 700, faire: async p => {
    await p.waitForTimeout(300); 
    const q = await serie(p, /Dessine en/, { essais: 6 }); return q; } },
  { n: '03', page: 'modules/fiche_1.html', l: 700, faire: async p => p.locator('.cle', { hasText: 'Développée' }).first() },
  { n: '05', page: 'modules/module_2_nommer.html', l: 390, h: 844, faire: async p => { await p.waitForTimeout(500); return p; } },
];
