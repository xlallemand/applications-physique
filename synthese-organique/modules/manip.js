/* ============================================================
   Manipulation « Montage à reflux et ampoule à décanter » (module 2), sur un écran.
   Synthèse de l'acétate d'isoamyle (arôme de banane), avec l'outil partagé SYNTHESE en mode 'tle'
   (assets/synthese.js) et l'outil CCM (chromatographie/modules/ccm.js).
   Cinq temps, choisis dans la bande du haut :
     1. Montage   assembler le montage à reflux (gestes dans l'ordre, refus expliqués)
     2. Reflux    animation : ébullition, vapeurs condensées, horloge, avancement ; couper l'eau
     3. Légendes  placer les noms des éléments du montage
     4. Ampoule   extraction (relargage à l'eau salée), phases et espèces, séchage
     5. CCM       lire la CCM de suivi (R1 alcool isoamylique, M0, M30, P_ref acétate d'isoamyle)
   Avancement affiché : x / x_max = 0,67 × (x / x_éq de l'outil), estérification équimolaire (K = 4).
   Défis « À essayer » (un par temps, et l'expérience sans eau) ; page faite quand tous sont réussis.
   SOR.manipSynthese(zone)
   ============================================================ */
(function () {
  'use strict';
  const SOR = window.SOR;
  const NB = '\u00a0';
  const { fmt } = SOR;
  const REACTIFS = [{ id: 'alcool', nom: 'alcool isoamylique' }, { id: 'acide', nom: 'acide éthanoïque' }, { id: 'sulfurique', nom: 'acide sulfurique (quelques gouttes)' }];
  const ESPECES = [
    { id: 'ester', nom: 'acétate d\'isoamyle', densite: .87 },
    { id: 'alcool', nom: 'alcool isoamylique', densite: .81 },
    { id: 'acide', nom: 'acide éthanoïque', densite: 1.05, soluble: true },
    { id: 'sulfurique', nom: 'acide sulfurique', densite: 1.83, soluble: true },
  ];
  const ETIQUETTES = ['refrigerant', 'entree', 'sortie', 'ballon', 'melange', 'chauffe', 'support', 'potence'];
  // espèces de la CCM (hauteurs relatives)
  const CCM_ESP = { sorAlcool: { nom: 'alcool isoamylique', h: .34 }, sorAcide: { nom: 'acide éthanoïque', h: .12 }, sorEster: { nom: 'acétate d\'isoamyle', h: .72 } };

  function manipSynthese(zone) {
    Object.assign(window.CCM.ESPECES, CCM_ESP);
    const TEMPS = [['montage', '1. Montage'], ['reflux', '2. Reflux'], ['legendes', '3. Légendes'], ['ampoule', '4. Ampoule'], ['ccm', '5. CCM']];
    const bilan = `<div class="sor-bilan">
      <div class="cle"><p>Montage à reflux : support élévateur, chauffe-ballon, ballon sec avec les réactifs et les grains de pierre ponce, fixé à la potence, réfrigérant à boules ; eau entrant <b>en bas</b>, sortant en haut ; on ouvre l'eau <b>avant</b> de chauffer ; le haut reste ouvert.</p></div>
      <div class="cle"><p>Reflux : les vapeurs se condensent et retombent : on chauffe sans perte de matière, la réaction est plus rapide. Sans eau, les vapeurs s'échappent.</p></div>
      <div class="cle"><p>Ampoule : l'ester (d = 0,87) est dans la phase organique, en haut ; l'eau salée (d = 1,2) et les acides, en bas. On sèche la phase organique au sulfate de magnésium anhydre puis on filtre.</p></div>
      <div class="cle"><p>CCM : la tache de M30 à la hauteur de P<sub>ref</sub> montre que l'ester s'est formé ; la tache de l'alcool encore présente : la transformation n'est pas totale.</p></div></div>`;
    const C_ = SOR.cadre(zone, {
      badge: 'MODULE 2 · MANIPULATION', titre: 'Montage à reflux et ampoule à décanter', cls: 'sor-manip',
      bande: `<div class="sor-seg sor-temps" role="group" aria-label="Étape de la manipulation">${TEMPS.map(([k, n], i) => `<button type="button" data-t="${k}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div><div class="sor-manip-etat" data-a="etat" aria-live="polite"></div>`,
      bas: '<div class="sor-anim-ctrl" data-a="ctrl"></div>',
      onglets: [
        { id: 'gestes', nom: 'Gestes', sections: ['gestes'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'gestes', html: '<div data-a="consigne" class="sor-manip-consigne"></div><div data-a="palette"></div>' },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$, fig = C_.fig;
    fig.classList.add('sor-manip-fig');
    let outil = null, temps = 'montage';
    // état des défis
    const st = { monte: false, t: 0, sansEau: 0, legendes: false, ampoule: false, ccm: { forme: null, fini: null } };

    function fermer() { if (outil && outil.detruire) outil.detruire(); outil = null; fig.innerHTML = ''; $('palette').innerHTML = ''; $('ctrl').innerHTML = ''; $('etat').innerHTML = ''; }
    function choisir(k) {
      fermer(); temps = k;
      zone.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === k)));
      C_.message('');
      ({ montage, reflux, legendes, ampoule, ccm })[k]();
      C_.onglet('gestes');
    }
    zone.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => choisir(b.dataset.t); });
    const ctrlBtn = (html) => { $('ctrl').innerHTML = html; };

    // montage à reflux (gestes propres à l'application : aucun ; textes par défaut de l'outil en mode 'tle')
    function nouveauReflux(o) {
      return window.SYNTHESE.reflux(fig, Object.assign({ niveau: 'tle', palette: $('palette'), reactifs: REACTIFS,
        ballonMouille: 'Le ballon doit être sec : l\'eau est un produit de l\'estérification, elle ferait baisser le rendement.',
        onRefus: m => C_.message(m, 'refus'), onAvance: () => C_.message('') }, o));
    }
    function montage() {
      $('consigne').innerHTML = '<p>Synthèse de l\'acétate d\'isoamyle : monte le chauffage à reflux, dans l\'ordre. Touche un objet puis sa place sur le dessin (ou glisse-le), ou touche un geste.</p>';
      outil = nouveauReflux({ onFin: () => { st.monte = true; C_.message('Montage terminé et chauffage lancé. Passe à « 2. Reflux ».', 'ok'); D.verifier(st); } });
      ctrlBtn('<button type="button" class="btn-secondary" data-a="rec">↺ Recommencer le montage</button>');
      $('rec').onclick = () => { outil.recommencer(); C_.message(''); };
    }
    function reflux() {
      $('consigne').innerHTML = '<p>Le montage est prêt. Lance le chauffage à reflux et observe : les vapeurs montent, se condensent dans le réfrigérant et retombent dans le ballon.</p><p>Essaie aussi de <b>couper l\'eau</b> pendant le chauffage.</p>';
      // l'outil donne x / x_éq (de 0 à 1) ; estérification équimolaire : x_éq = 0,67 x_max
      outil = nouveauReflux({ onTemps: (t, x) => {
        $('etat').innerHTML = `t = <b>${fmt(Math.floor(t))}${NB}min</b> · x / x<sub>max</sub> = <b>${fmt(Math.round(x * 67))}${NB}%</b>${!outil || outil.etat.eau ? '' : ' · <b>eau coupée : les vapeurs s\'échappent !</b>'}`;
        if (outil && outil.etat.chauffage) { if (outil.etat.eau) st.t = Math.max(st.t, t); else st.sansEau += 1; }
        D.verifier(st);
      } });
      outil.assembler();
      $('palette').innerHTML = '';
      const r = SOR.reduit();
      ctrlBtn(`${r ? '' : '<button type="button" class="btn-primary" data-a="lire">▶ Lecture</button>'}<button type="button" class="btn-secondary" data-a="pas">+2${NB}min</button>
        <button type="button" class="btn-secondary" data-a="eau" aria-pressed="true">Couper l'eau</button><button type="button" class="btn-secondary" data-a="zero">↺ t = 0</button>`);
      if (!r) $('lire').onclick = () => { if (outil.anim.enCours()) { outil.anim.pause(); $('lire').textContent = '▶ Lecture'; } else { outil.anim.lecture(); $('lire').textContent = '⏸ Pause'; } };
      $('pas').onclick = () => outil.anim.pas();
      $('eau').onclick = () => {
        const ouvrir = !outil.etat.eau; outil.anim.eau(ouvrir);
        $('eau').textContent = ouvrir ? 'Couper l\'eau' : 'Rouvrir l\'eau';
        C_.message(ouvrir ? 'L\'eau circule à nouveau : les vapeurs se condensent.' : 'Sans eau, le réfrigérant ne refroidit plus : les vapeurs s\'échappent par le haut, on perd de la matière (et des vapeurs inflammables se répandent).', ouvrir ? '' : 'refus');
      };
      $('zero').onclick = () => outil.anim.zero();
      outil.anim.temps && C_.message('▶ Lecture : 1 s ≈ 1,2 min de chauffage. L\'avancement plafonne vers 67 % : l\'estérification est non totale.');
      outil.anim.pas(); outil.anim.zero();
    }
    function legendes() {
      $('consigne').innerHTML = '<p>Touche un nom, puis l\'emplacement numéroté qui lui correspond (ou glisse le nom sur l\'emplacement).</p>';
      outil = nouveauReflux({});
      outil.assembler();
      const L = window.SYNTHESE.LEGENDES;
      outil.legender($('palette'), { etiquettes: ETIQUETTES.map(id => ({ id, texte: L[id] })),
        onJuste: () => C_.message(''), onFaux: m => C_.message(m, 'refus'),
        onFin: () => { st.legendes = true; C_.message('Toutes les légendes sont en place.', 'ok'); D.verifier(st); } });
      ctrlBtn('<button type="button" class="btn-secondary" data-a="rec">↺ Recommencer</button>');
      $('rec').onclick = () => choisir('legendes');
    }
    function ampoule() {
      $('consigne').innerHTML = '<p>Après refroidissement, on extrait l\'ester avec de l\'<b>eau salée</b> (relargage). Densités : ester 0,87 ; alcool isoamylique 0,81 ; eau salée 1,2.</p>';
      outil = window.SYNTHESE.ampoule(fig, { palette: $('palette'), especes: ESPECES, relargage: true, sechage: true,
        onRefus: m => C_.message(m, 'refus'), onAvance: () => C_.message(''),
        onFin: () => { st.ampoule = true; C_.message('Phase organique séchée et filtrée : il reste à purifier l\'ester (distillation).', 'ok'); D.verifier(st); } });
      ctrlBtn('<button type="button" class="btn-secondary" data-a="rec">↺ Recommencer</button>');
      $('rec').onclick = () => choisir('ampoule');
    }
    function ccm() {
      fig.classList.add('sor-manip-ccm');
      window.CCM.plaque(fig, { depots: [{ nom: 'R1', especes: ['sorAlcool'] }, { nom: 'M0', especes: ['sorAlcool', 'sorAcide'] }, { nom: 'M30', especes: ['sorAlcool', 'sorAcide', 'sorEster'] }, { nom: 'Pref', especes: ['sorEster'] }],
        noms: true, front: 'final', frontTrait: 'final', rendu: 'figure', aria: 'CCM de suivi : R1 alcool isoamylique, M0 mélange initial, M30 mélange au bout de 30 min, Pref acétate d\'isoamyle' });
      $('consigne').innerHTML = '<p>CCM de suivi : R1 alcool isoamylique, M0 mélange au début, M30 au bout de 30 min, P<sub>ref</sub> acétate d\'isoamyle pur. Révélation : vapeurs de diiode.</p>';
      const q = (id, texte, opts) => `<p class="sor-lab">${texte}</p><div class="sor-seg" data-q="${id}" role="group" aria-label="${texte}">${opts.map(([k, l]) => `<button type="button" data-r="${k}" aria-pressed="false">${l}</button>`).join('')}</div>`;
      $('palette').innerHTML = q('forme', 'L\'ester s\'est-il formé au bout de 30 min ?', [['o', 'oui'], ['n', 'non']]) + q('fini', 'La transformation est-elle totale ?', [['o', 'oui'], ['n', 'non']]);
      const JUSTE = { forme: 'o', fini: 'n' };
      const EXPL = { forme: ['M30 a une tache à la hauteur de P<sub>ref</sub> : l\'ester est présent.', 'Regarde M30 : une tache est-elle à la hauteur de P<sub>ref</sub> ?'],
        fini: ['M30 garde la tache de l\'alcool (et de l\'acide) : réactifs et produit coexistent, l\'estérification est non totale.', 'M30 contient-il encore la tache de R1 ?'] };
      $('palette').querySelectorAll('[data-q]').forEach(g => g.querySelectorAll('button').forEach(b => {
        b.onclick = () => {
          const id = g.dataset.q, ok = b.dataset.r === JUSTE[id];
          g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          st.ccm[id] = ok;
          C_.message(ok ? EXPL[id][0] : EXPL[id][1], ok ? 'ok' : 'refus');
          D.verifier(st);
        };
      }));
    }

    const D = SOR.defis($('zoneDefis'), [
      { t: 'Monte le <b>chauffage à reflux</b> jusqu\'à allumer le chauffage.', ok: e => e.monte, preparer: () => choisir('montage') },
      { t: 'Chauffe à reflux pendant <b>30 min</b> (eau ouverte) : l\'avancement atteint-il 100 % ?', ok: e => e.t >= 30, preparer: () => choisir('reflux') },
      { t: 'Pendant le chauffage, <b>coupe l\'eau</b> du réfrigérant : que deviennent les vapeurs ?', ok: e => e.sansEau >= 3, preparer: () => { choisir('reflux'); C_.message('Chauffe, puis « Couper l\'eau ».'); } },
      { t: '<b>Légende</b> le montage à reflux.', ok: e => e.legendes, preparer: () => choisir('legendes') },
      { t: 'Sépare l\'ester à l\'<b>ampoule à décanter</b>, puis sèche la phase organique.', ok: e => e.ampoule, preparer: () => choisir('ampoule') },
      { t: 'Lis la <b>CCM de suivi</b> : l\'ester s\'est-il formé ? la transformation est-elle totale ?', ok: e => e.ccm.forme && e.ccm.fini, preparer: () => choisir('ccm') },
    ], { bilan: 'Tous les défis sont réussis : montage, reflux, extraction et suivi par CCM de la synthèse de l\'arôme de banane.' });
    choisir('montage');
  }

  SOR.manipSynthese = manipSynthese;
})();
