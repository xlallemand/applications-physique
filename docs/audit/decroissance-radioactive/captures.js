// Captures avant / après de l'audit « decroissance-radioactive » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const questions = async p => { await pause(p, 300); await p.click('[data-o="questions"]'); await pause(p, 200); };
module.exports = [
  { n: '01', page: 'index.html', l: 1280, faire: async p => { await questions(p); return p.locator('.dr-sim-panneau').first(); } },
  { n: '02', page: 'index.html', l: 390, faire: async p => { await questions(p); await p.click('[data-q="q5"] [data-v="b"]'); return p.locator('[data-q="q5"]').first(); } },
  { n: '03', page: 'index.html', l: 1280, faire: async p => { await questions(p); await p.click('[data-q="q1"] [data-v="a"]'); await p.click('[data-q="q2"] [data-v="a"]'); await p.reload(); await questions(p); return p.locator('.dr-sim-panneau').first(); } },
];
