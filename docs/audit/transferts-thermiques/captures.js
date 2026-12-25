// Captures avant / après de l'audit « transferts-thermiques » (voir docs/outils/audit/captures.js)
const { tout, exo, serie, reprise, reponses, pause, carte } = require('../../outils/audit/scenes.js');
const derniere = async (p, n) => { await reponses(p, n); await pause(p, 300); return p.locator('.ph-partie:visible').last(); };
module.exports = [
  { n: '01', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '19'); return derniere(p, 20); } },
  { n: '02', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('svg:has(.tt-md-main)').first() },
  { n: '03', page: 'modules/fiche_4.html', l: 600, faire: async p => p.locator('.er-card', { hasText: 'Double vitrage et isolation' }).last() },
  { n: '04', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /(poignée|cuillère|béton)/, { essais: 30, faux: /rayonnement/ }) },
  { n: '05', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /Calcule ΔT/, { essais: 30 }) },
  { n: '07', page: 'modules/module_5.html', l: 600, faire: p => reprise(p, '19', 4) },
];
