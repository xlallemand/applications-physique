// captures avant / après de l'audit « Spectres et étoiles »
const h = 844;
// affiche une question tirée au sort qui remplit la condition
const question = (module, cond) => async p => {
  await p.evaluate(([m, c]) => {
    const f = new Function('q', 'return ' + c); let q;
    do { q = BANQUE[m]().find(f); } while (!q);
    EX.serie({ app: document.getElementById('app'), badge: '', titre: '', questions: () => [q] });
    document.querySelector('[data-a="go"]').click();
  }, [module, cond]);
  await p.waitForTimeout(500);
  return p.locator('.sp-question');
};
module.exports = [
  { n: '01', page: 'modules/module_1.html', l: 600, h, faire: async (p, v) => {
      if (v === 'avant') return null;
      await p.goto(p.url().replace('module_1.html', 'module_1_cours.html')); await p.waitForTimeout(400);
      return p.locator('.er-etape').first();
    } },
  { n: '02', page: 'modules/module_4.html', l: 600, h, faire: question('module4', '/Type de spectre/.test(q.theme) && /le Soleil|du Soleil/.test(q.consigne)') },
  { n: '04', page: 'modules/module_2.html', l: 600, h, faire: question('module2', 'q.type === "ordre" && q.items.length === 4 && q.items[0].spectre') },
];
