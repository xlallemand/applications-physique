// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
// question d'une compétence tirée jusqu'à trouver l'énoncé voulu, avec un clic facultatif sur une réponse
const q = async (p, comp, niv, motif, faux) => {
  await p.evaluate(([comp, niv, motif, faux]) => {
    const z = document.getElementById('zone'); z.innerHTML = '<div class="er-card cn-q" id="vue"></div>';
    let x; for (let i = 0; i < 3000; i++) { x = window.CN.C.question(comp, niv); const t = JSON.stringify([x.enonce, x.parties.map(y => [y.q, y.options])]); if (new RegExp(motif).test(t)) break; }
    window.CN.Q.monter(document.getElementById('vue'), x, { sansDefiler: true, surFin() {} });
    if (faux) [...z.querySelectorAll('.cn-choix button')].find(b => new RegExp(faux).test(b.textContent)).click();
  }, [comp, niv, motif, faux]);
  await p.waitForTimeout(400);
  return p.locator('#vue');
};
module.exports = [
  { n: '01', page: 'modules/seance.html', l: 420, faire: p => q(p, 'ES1', 3, '9,99') },
  { n: '02', page: 'modules/seance.html', l: 420, faire: p => q(p, 'CV7', 2, 'autre écriture de <b>kg/m³', '^kg·m.1$') },
  { n: '04', page: 'modules/seance.html', l: 420, faire: async p => { await q(p, 'ES3', 3, '10<sup>7</sup>'); await p.click('text=Afficher la solution'); await p.waitForTimeout(300); return p.locator('#vue'); } },
];
