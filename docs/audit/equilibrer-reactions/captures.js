// Captures avant / après de l'audit « equilibrer-reactions » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: async p => { await pause(p, 600); return p.locator('#accueil, .som-accueil').first(); } },
];
