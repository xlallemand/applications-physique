// Captures avant / après de l'audit « montage-electrique » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const D = 'modules/';
module.exports = [
  // montage RC câblé, chargé puis en décharge (avant : dernière ligne de la liste des schémas)
  { n: '01', page: D + 'module_1b_simulateur.html#schema-13', l: 1280, faire: async p => {
    await pause(p, 300);
    if (!await p.evaluate(() => !!ME.posteEnCours)) return p.locator('.me-liste').first();
    await p.evaluate(() => {
      const a = ME.posteEnCours;
      [['G.plus', 'P1.1'], ['P1.2', 'P2.1'], ['P2.2', 'P3.1'], ['P3.2', 'G.moins'], ['P1.3', 'P3.2'], ['P3.1', 'O1.1'], ['P3.2', 'O1.2']].forEach(f => a.fil(...f));
      a.commande('G', 'marche'); a.commande('P1', 'bascule');
    });
    await pause(p, 5000);
    await p.evaluate(() => ME.posteEnCours.commande('P1', 'bascule'));
    await pause(p, 1500);
    return p.locator('.mt-poste').first();
  } },
  { n: '02', page: D + 'module_2_manip.html', l: 390, faire: async p => {
    await p.evaluate(() => localStorage.setItem('montage-electrique-lire', JSON.stringify({ faits: ME.LECTURES.slice(0, 2).map(x => x.titre) })));
    await p.reload(); await pause(p, 300);
    return p.locator('.me-sit-tete').first().locator('..');
  } },
  { n: '03', page: D + 'module_1b_simulateur.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.me-liste').first(); } },
];
