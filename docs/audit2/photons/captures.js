// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
// diagramme du sodium, transition E2 → E3 par absorption, dessiné comme dans la série 2
module.exports = [{ n: '01', page: 'modules/module_2_questions.html', l: 560, h: 900, faire: async p => {
  await p.evaluate(() => { document.body.innerHTML = '<div id="cap" style="width:420px;padding:12px;background:#fff">' + PHO.figNiveaux({ niveaux: [{ nom: 'E₁', e: -5.14 }, { nom: 'E₂', e: -3.03 }, { nom: 'E₃', e: -1.94 }, { nom: 'E₄', e: -1.51 }], de: 1, vers: 2, sorte: 'absorption', lambda: 568 }) + '</div>'; });
  return p.locator('#cap'); } }];
