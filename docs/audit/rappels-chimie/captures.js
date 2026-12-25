// Captures avant / après de l'audit « rappels-chimie » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, bloc, exo } = require('../../outils/audit/scenes.js');
// affiche une question d'une série : fabrique « nom », tirée jusqu'à ce que son contenu corresponde à motif
async function fab(p, nom, motif, { rep = true, saisie } = {}) {
  const ok = await p.evaluate(([nom, m]) => {
    const F = eval(nom), R = new RegExp(m);
    for (let k = 0; k < 3000; k++) { const q = F(); if (R.test(JSON.stringify(q))) { RC.serie({ app: document.getElementById('app'), badge: 'MODULE', titre: 'Questions', questions: () => [q] }); return true; } }
    return false;
  }, [nom, motif]);
  if (!ok) throw new Error('aucun tirage pour ' + motif);
  await p.click('[data-a="go"]'); await pause(p, 420);
  if (saisie) { await p.locator('.ph-question input').first().fill(saisie); await p.locator('.ph-question input').first().press('Enter'); await pause(p, 300); }
  if (rep) await reponses(p);
  await pause(p, 300);
  return p.locator('.ph-question');
}
const id = (v, a, b) => (v === 'avant' ? a : b);
module.exports = [
  { n: '01', page: 'modules/module_2_questions.html', l: 600, faire: async p => fab(p, 'gaz', '"valeur":1\\.1(2|199)', { rep: false, saisie: '1,1' }) },
  { n: '02', page: 'modules/module_4_questions.html', l: 600, faire: async (p, v) => fab(p, id(v, 'commerciale', 'laboratoire'), id(v, 'sulfurique', 'chlorhydrique')) },
  { n: '03', page: 'modules/module_3_questions.html', l: 600, faire: async p => fab(p, 'cVersPourcent', 'éthanoïque') },
  { n: '04', page: 'modules/module_3_questions.html', l: 600, faire: async (p, v) => (v === 'avant' ? null : fab(p, 'pourcentVersC', 'phosphorique')) },
  { n: '05', page: 'modules/fiche_1.html', l: 390, faire: async p => p.locator('.som-fiche').first() },
  { n: '06', page: 'modules/module_7.html', l: 600, faire: async (p, v) => { if (v === 'avant') { await exo(p, 'E1', { n: 9 }); return bloc(p, '.ph-partie', /Tableau 4/); } await exo(p, '1', { sous: 3, n: 2 }); return bloc(p, '.ph-partie', /omplète/); } },
  { n: '07', page: 'modules/module_5_cours.html', l: 600, faire: async p => { await tout(p, false); return bloc(p, '.cours-exemple', /sulfate de sodium/); } },
  { n: '08', page: 'modules/module_2_questions.html', l: 600, faire: async p => fab(p, 'densite', 'éthanol') },
  { n: '09', page: 'modules/module_7.html', l: 760, faire: async (p, v) => { await exo(p, id(v, 'E1', '1'), { sous: 0, n: 1 }); await p.reload(); await pause(p, 300); if (v !== 'avant') { await p.locator('.ph-ex-carte[data-id="1"]').click(); await pause(p, 420); } return p.locator('#app'); } },
  { n: '10', page: 'modules/module_2_questions.html', l: 600, faire: async p => fab(p, 'peser', 'sulfate de cuivre|saccharose|glucose') },
  { n: '11', page: 'modules/module_6_cours.html', l: 760, faire: async p => { await tout(p, false); return p.locator('.cours-bloc').first(); } },
  { n: '12', page: 'modules/module_6_questions.html', l: 600, faire: async (p, v) => fab(p, 'limitant', id(v, '"HCl"', '"Zn"')) },
  { n: '13', page: 'modules/module_1_carte.html', l: 1280, h: 800, faire: async p => { await p.evaluate(() => { const g = [...document.querySelectorAll('svg [data-n]')].find(e => e.dataset.n === 'cm'); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await pause(p, 400); return p.locator('[data-a="panneau"]'); } },
  { n: '14', page: 'modules/module_6_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cours-exemple').first(); } },
  { n: '15', page: 'modules/module_1_carte.html', l: 1280, h: 800, faire: async p => p.locator('#zone') },
  { n: '16', page: 'modules/module_5_questions.html', l: 600, faire: async p => fab(p, 'masse', '"valeur":0\\.1[,}].*"valeur":0\\.95') },
  { n: '17', page: 'modules/module_7.html', l: 600, faire: async (p, v) => { await exo(p, id(v, 'EA', 'A')); await p.click('[data-e]'); for (let k = 0; k < 5; k++) { await p.locator('.rc-complexe-etapes .ph-partie-aide button').last().click(); await pause(p, 150); } return p.locator('.ph-question > *').filter({ hasText: 'Masse de dihydrogène produit' }).last(); } },
  { n: '18', page: 'modules/module_6_questions.html', l: 600, faire: async (p, v) => (v === 'avant' ? null : fab(p, 'produit', 'C<sub>3')) },
  { n: '19', page: 'modules/module_4_cours.html', l: 760, faire: async p => { await tout(p, false); return p.locator('.cours-exemple').first(); } },
];
