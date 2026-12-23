// Captures avant / après de l'audit (docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
// ouvre un TP par le menu
const tp = async (p, id) => { await p.locator('.bo-outils select').first().selectOption(id); await pause(p, 500); };
module.exports = [
  { n: '01', page: 'index.html', l: 1280, h: 720, faire: async p => { await tp(p, 'lunette'); return p.locator('.bo-app'); } },
  { n: '03', page: 'index.html', l: 844, h: 390, faire: async p => {
    await tp(p, 'conjugaison');
    if (await p.locator('.bo-tp.replie').count()) { await p.locator('[data-a3="plier"]').click(); await pause(p, 300); }
    return p.locator('.bo-app'); } },
];
