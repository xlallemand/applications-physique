// Captures avant / après de l'audit « transport-electricite » (voir docs/outils/audit/captures.js)
const { exo, serie, reprise, repondre, bloc, reponses, pause } = require('../../outils/audit/scenes.js');
const derniere = async (p, n) => { await reponses(p, n); await pause(p, 300); return p.locator('.ph-partie:visible').last(); };
module.exports = [
  { n: '01', page: 'modules/module_4_exercices.html', l: 600, faire: async p => { await exo(p, '12'); return derniere(p, 20); } },
  { n: '02', page: 'modules/module_2_questions.html', l: 600, faire: p => serie(p, /de 20 kV à 230 V/, { essais: 30 }) },
  { n: '03', page: 'modules/module_4_exercices.html', l: 600, faire: async p => { await exo(p, '14', { n: 20 }); return bloc(p, '.ph-partie', /Travailler en très basse tension/); } },
  { n: '04', page: 'modules/fiche_2.html', l: 600, faire: async p => p.locator('.er-card', { hasText: 'Faire le schéma' }).last() },
  { n: '05', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').last() },
  { n: '06', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /multipliée par (3|5|10)\./, { essais: 30, faux: /multipliées par (3|5|10)$/ }) },
  { n: '07', page: 'modules/module_4_exercices.html', l: 600, faire: p => reprise(p, '9', 4) },
  { n: '08', page: 'modules/module_4_exercices.html', l: 600, faire: async p => { await exo(p, '12'); return repondre(p, /courant efficace absorbé/, '11'); } },
  { n: '09', page: 'modules/fiche_3.html', l: 390, faire: async p => p.locator('.er-card').last() },
];
