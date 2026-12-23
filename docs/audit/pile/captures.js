// Captures avant / après de l'audit « pile » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1_pile.html', l: 390, faire: async p => { await pause(p, 300); await p.click('[data-act="checkSchema"]'); return p.locator('[id$="-hints-schema"]'); } },
  { n: '02', page: 'modules/module_1_pile.html', l: 390, faire: async p => { await pause(p, 300); await p.click('[data-act="showAnswer"]'); await pause(p, 600); await p.click('[data-act="nextQ"]'); await pause(p, 400); await p.evaluate(() => document.querySelectorAll('.pile-bloc').forEach((b, i) => { if (i) b.style.display = 'none'; })); return p.locator('.pile-app'); } },
  { n: '03', page: 'modules/fiche_1.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.ox-figure:visible').first(); } },
];
