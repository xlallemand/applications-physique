// Captures avant / après de l'audit « nomenclature » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, exo, bloc } = require('../../outils/audit/scenes.js');
// affiche seule une question d'une série ou d'un exercice (code évalué dans la page) dans le mode donné
async function poser(p, code, mode = 'serie') {
  await p.evaluate(([c, m]) => { document.getElementById('app').innerHTML = '<div class="er-card ph-question" id="q"></div>'; const q = eval(c); if (q.enonce) document.getElementById('q').innerHTML = q.enonce; NOM.question(document.getElementById('q'), q, { fin() {} }, m); }, [code, mode]);
  await pause(p, 300);
  return p.locator('#q');
}
// dessine n atomes à la suite dans l'éditeur
async function chaine(p, n) { for (let k = 0; k < n; k++) { await p.locator('.orga-empl-pref + .orga-cible').first().click(); await pause(p); } }
module.exports = [
  { n: '01', page: 'modules/module_2_questions.html', l: 600, faire: async p => { const q = await poser(p, "({ parties: [ORGA.partieDessin(NOM.mol('CCC(C)CC'), { ecriture: 'semi', nom: '3-méthylpentane', nomDirect: 'erreur', q: 'Dessine le 3-méthylpentane.' })] })"); await chaine(p, 4); return q; } },
  { n: '02', page: 'modules/module_3_questions.html', l: 600, faire: async p => { const q = await poser(p, "({ parties: [ORGA.partieEntourer(NOM.mol('CC(C)CC(=O)O'), { ecriture: 'semi', q: 'Entoure le groupe caractéristique.' })] })"); const c = p.locator('#q .orga-cible'); for (let k = await c.count() - 3; k < await c.count(); k++) await c.nth(k).click(); await pause(p, 200); return q; } },
  { n: '03', page: 'modules/module_1_questions.html', l: 600, faire: async (p, v) => { await p.click('[data-a="go"]'); await pause(p, 420); for (let k = 0; k < 3; k++) { await reponses(p); await pause(p, 200); await p.locator('[data-a="suite"] button').click(); await pause(p, 420); } await p.reload(); await pause(p, 300); return p.locator('#app'); } },
  { n: '04', page: 'modules/module_1c_cours.html', l: 760, faire: async (p, v) => { if (v === 'avant') return null; await p.goto(p.url().replace('module_1c_cours', 'module_1d_cours')); await tout(p, false); return p.locator('#etapes > *').first(); } },
  { n: '09', page: 'modules/module_1b_cours.html', l: 760, faire: async p => { await tout(p, false); return p.locator('.nom-mols-3').first(); } },
  { n: '10', page: 'modules/module_2d_cours.html', l: 760, faire: async p => { await tout(p, false); return p.locator('#etapes > *').first(); } },
  { n: '12', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '9a', { n: 3 }); return p.locator('.ph-question'); } },
  { n: '06', page: 'modules/module_2b_cours.html', l: 390, faire: async (p, v) => { if (v === 'avant') return null; await tout(p, false); return bloc(p, '.cours-exemple', /deux chaînes de/); } },
  { n: '15', page: 'modules/module_2b_cours.html', l: 390, faire: async p => { await tout(p, false); return bloc(p, '.cours-exemple', /4,4,5-triméthyl/); } },
];
