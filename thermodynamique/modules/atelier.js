/* ============================================================
   Atelier « bilan d'énergie » (module 2), sur un écran.
   Cinq situations (glaçon, réfrigérateur, bouilloire, pièce métallique, gaz dans un piston) : un système
   et ses partenaires d'échange autour de lui (schéma TH.bilanSVG). Pour chaque échange, l'élève choisit
   le type (travail W ou transfert thermique Q), le sens (reçu par le système ou cédé) et le signe ;
   la flèche se dessine en direct sur le schéma (un appui sur un partenaire change aussi le sens).
   Il choisit ensuite l'écriture du bilan ΔU (onglet « Premier principe »), puis « Vérifier » :
   diagnostics sur le type, le sens et le signe de chaque échange, et sur le bilan.
   Défis = les cinq situations, réussies dans n'importe quel ordre.
   TH.simAtelier(zone)   construit la page (cadre TH.cadre, défis TH.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const TH = window.TH;
  const NB = ' ';
  const ind = x => `${x.charAt(0)}<sub>${x.slice(1)}</sub>`;     // Qf → Q<sub>f</sub>
  const svgNom = x => x.length > 1 ? `${x.charAt(0)}<tspan font-size="9" dy="3">${x.slice(1)}</tspan><tspan dy="-3"></tspan>` : x;

  /* Situations : e = échanges { avec, nom, type, recu, pourquoi } ; bilans : écritures proposées, bonne = id */
  const SITUATIONS = [
    { id: 'glacon', nom: 'Glaçon', systeme: 'glaçon', texte: 'Un glaçon à −10 °C est posé dans un verre d\'eau à 20 °C (il ne fond pas encore). Système : le glaçon.',
      e: [{ avec: 'eau', nom: 'Q', type: 'Q', recu: true, pourquoi: 'L\'eau est plus chaude que le glaçon : elle lui cède de l\'énergie par transfert thermique.' }],
      bilans: [['a', 'ΔU = Q > 0'], ['b', 'ΔU = W + Q, W > 0'], ['c', 'ΔU = Q < 0']], bonne: 'a', diagB: 'Pas de travail ; le glaçon reçoit Q > 0 : sa température monte.' },
    { id: 'frigo', nom: 'Réfrigérateur', systeme: 'fluide', texte: 'Le fluide d\'un réfrigérateur décrit un cycle : le compresseur le fait circuler, il prend de l\'énergie aux aliments froids et en donne à l\'air de la cuisine. Système : le fluide, sur un cycle.',
      e: [{ avec: 'aliments', nom: 'Qf', type: 'Q', recu: true, pourquoi: 'Le fluide, très froid, prend de l\'énergie aux aliments : transfert thermique reçu.' },
        { avec: 'cuisine', nom: 'Qc', type: 'Q', recu: false, pourquoi: 'Le fluide, chaud après la compression, cède de l\'énergie à la cuisine (grille à l\'arrière).' },
        { avec: 'compresseur', nom: 'W', type: 'W', recu: true, pourquoi: 'Le compresseur fournit un travail au fluide.' }],
      bilans: [['a', `ΔU = W + ${ind('Qf')} + ${ind('Qc')} = 0`], ['b', `ΔU = W + ${ind('Qf')} + ${ind('Qc')} > 0`], ['c', `ΔU = ${ind('Qf')} + ${ind('Qc')} = 0`]], bonne: 'a', diagB: 'Sur un cycle, le fluide revient dans le même état : ΔU = 0, et les trois échanges comptent.' },
    { id: 'bouilloire', nom: 'Bouilloire', systeme: 'eau', texte: 'Dans une bouilloire, la résistance chauffante chauffe l\'eau, qui perd un peu d\'énergie vers l\'air de la pièce à travers la paroi. Système : l\'eau.',
      e: [{ avec: 'résistance', nom: 'Q1', type: 'Q', recu: true, pourquoi: 'La résistance est plus chaude que l\'eau : transfert thermique vers l\'eau. (Le travail électrique est reçu par la résistance, pas par l\'eau.)' },
        { avec: 'air', nom: 'Q2', type: 'Q', recu: false, pourquoi: 'L\'eau chaude cède un peu d\'énergie à l\'air plus froid.' }],
      bilans: [['a', `ΔU = ${ind('Q1')} + ${ind('Q2')} > 0`], ['b', `ΔU = W + ${ind('Q1')}`], ['c', `ΔU = ${ind('Q1')} − ${ind('Q2')}`]], bonne: 'a', diagB: `On additionne les échanges avec leur signe (${ind('Q2')} est déjà négatif) ; l'eau chauffe : ΔU > 0.` },
    { id: 'piece', nom: 'Pièce métallique', systeme: 'pièce', texte: 'Une pièce métallique sortie d\'un four refroidit à l\'air libre. Système : la pièce.',
      e: [{ avec: 'air', nom: 'Q', type: 'Q', recu: false, pourquoi: 'La pièce, plus chaude que l\'air, lui cède de l\'énergie par transfert thermique.' }],
      bilans: [['a', 'ΔU = Q < 0'], ['b', 'ΔU = Q > 0'], ['c', 'ΔU = 0']], bonne: 'a', diagB: 'La pièce perd de l\'énergie : ΔU = Q < 0, sa température baisse.' },
    { id: 'piston', nom: 'Gaz comprimé', systeme: 'gaz', texte: 'On enfonce le piston d\'une pompe à vélo bouchée : le gaz s\'échauffe et cède un peu d\'énergie à l\'air ambiant à travers le corps de pompe. Système : le gaz.',
      e: [{ avec: 'piston', nom: 'W', type: 'W', recu: true, pourquoi: 'Le piston pousse le gaz : il lui fournit un travail.' },
        { avec: 'air', nom: 'Q', type: 'Q', recu: false, pourquoi: 'Le gaz, échauffé, cède de l\'énergie à l\'air plus froid.' }],
      bilans: [['a', 'ΔU = W + Q'], ['b', 'ΔU = W − Q'], ['c', 'ΔU = Q']], bonne: 'a', diagB: 'Premier principe : ΔU = W + Q, chaque échange avec son signe (ici Q < 0).' },
  ];

  function simAtelier(zone) {
    const bilan = `<div class="th-bilan">
      <div class="cle"><p>On choisit un <b>système</b> ; tout le reste est l'extérieur. Une flèche par échange : vers le système si l'énergie est <b>reçue</b> (comptée positive), vers l'extérieur si elle est <b>cédée</b> (négative).</p></div>
      <div class="cle"><p>Travail W : action mécanique (piston, compresseur) ou électrique. Transfert thermique Q : dû à un écart de température, du chaud vers le froid.</p></div>
      <div class="cle"><p><span class="th-nobr">ΔU${NB}=${NB}W${NB}+${NB}Q</span> (somme de tous les échanges, avec leur signe) ; sur un cycle, ΔU${NB}=${NB}0.</p></div></div>`;
    const C_ = TH.cadre(zone, {
      badge: 'MODULE 2 · ATELIER', titre: 'Bilan d\'énergie',
      bande: `<div class="th-seg" data-a="sit" role="group" aria-label="Situation">${SITUATIONS.map((s, i) => `<button type="button" data-k="${i}" aria-pressed="${i === 0}">${s.nom}</button>`).join('')}</div><p class="th-p" data-a="texte"></p>`,
      onglets: [
        { id: 'ech', nom: 'Échanges', sections: ['ech'] },
        { id: 'pp', nom: 'Premier principe', sections: ['pp'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'ech', html: '<div data-a="echanges"></div>' },
        { id: 'pp', html: '<p class="th-p">Écris le bilan d\'énergie du système :</p><div class="th-seg" data-a="bilans" role="group" aria-label="Bilan" style="flex-direction:column;align-items:stretch"></div><div class="th-anim-ctrl" style="margin-top:8px"><button type="button" class="btn-primary" data-a="verifier">Vérifier</button></div>' },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$;
    const st = { i: 0, rep: [], bilan: null, reussi: SITUATIONS.map(() => false) };
    const sit = () => SITUATIONS[st.i];

    function choisir(i) {
      st.i = i;
      st.rep = sit().e.map(() => ({ type: null, recu: null, signe: null }));
      st.bilan = null;
      $('sit').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === i ? 'true' : 'false'));
      $('texte').innerHTML = sit().texte;
      C_.message(st.reussi[i] ? 'Situation déjà réussie : tu peux la refaire.' : '');
      construire(); dessin();
      C_.onglet('ech');
    }
    $('sit').querySelectorAll('button').forEach(b => { b.onclick = () => choisir(+b.dataset.k); });

    // une ligne de boutons par échange : type, sens, signe
    function construire() {
      const seg = (j, cle, opts) => `<div class="th-seg" data-j="${j}" data-c="${cle}" role="group">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join('')}</div>`;
      $('echanges').innerHTML = sit().e.map((e, j) => `<div class="th-at-ech"><p class="th-lab">Échange avec : ${e.avec}</p>
          ${seg(j, 'type', [['W', 'travail W'], ['Q', 'transfert thermique Q']])}
          <div class="th-at-l">${seg(j, 'recu', [['1', 'reçu'], ['0', 'cédé']])}
          ${seg(j, 'signe', [['+', `${ind(e.nom)} > 0`], ['-', `${ind(e.nom)} < 0`]])}</div>`).join('') +
        '<p class="th-p th-petit">Tu peux aussi toucher un partenaire sur le schéma pour changer le sens de la flèche.</p>' +
        '<div class="th-anim-ctrl"><button type="button" class="btn-secondary" data-a="versPP">Premier principe →</button></div>';
      $('echanges').querySelectorAll('[data-j] button').forEach(b => {
        b.onclick = () => {
          const g = b.parentNode, j = +g.dataset.j, c = g.dataset.c, v = b.dataset.v;
          st.rep[j][c] = c === 'recu' ? v === '1' : v;
          majBoutons(); dessin(); C_.message('');
        };
      });
      $('versPP').onclick = () => C_.onglet('pp');
      $('bilans').innerHTML = sit().bilans.map(([id, t]) => `<button type="button" data-b="${id}" aria-pressed="false">${t}</button>`).join('');
      $('bilans').querySelectorAll('button').forEach(b => { b.onclick = () => { st.bilan = b.dataset.b; majBoutons(); C_.message(''); }; });
      majBoutons();
    }
    function majBoutons() {
      $('echanges').querySelectorAll('[data-j]').forEach(g => {
        const r = st.rep[+g.dataset.j], v = g.dataset.c === 'recu' ? (r.recu == null ? null : r.recu ? '1' : '0') : r[g.dataset.c];
        g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'));
      });
      $('bilans').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === st.bilan ? 'true' : 'false'));
    }

    // schéma : système au centre, partenaires autour ; flèche selon le sens choisi (pointillés tant qu'il n'est pas choisi)
    let places = [];
    function dessin() {
      const fig = C_.fig, W = Math.max(280, fig.clientWidth), H = Math.max(150, fig.clientHeight);
      const o = { systeme: sit().systeme, echanges: sit().e.map((e, j) => {
        const r = st.rep[j];
        return { nom: svgNom(r.type === 'W' ? 'W' : r.type === 'Q' ? e.nom : '?'), type: r.type || 'Q', avec: e.avec, recu: r.recu, signe: r.signe ? (r.signe === '+' ? '> 0' : '< 0') : '' };
      }) };
      // le schéma garde ses proportions et se centre dans la figure
      const L = Math.min(W - 8, 560), svgB = TH.bilanSVG(L, o);
      const vb = svgB.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), Hb = +vb[2];
      const k = Math.min(1.6, (H - 8) / Hb, (W - 8) / L), dx = (W - L * k) / 2, dy = (H - Hb * k) / 2;
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="th-sim-svg" role="img" aria-label="Schéma du système et de l'extérieur, avec une flèche par échange d'énergie"><g transform="translate(${TH.f1(dx)},${TH.f1(dy)}) scale(${TH.f1(k * 100) / 100})">${svgB.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
      // zones des partenaires (pour les toucher) : même calcul que TH.bilanSVG
      const pl = ['g', 'd', 'b', 'h'], sw = Math.min(150, L * .34), pw = Math.min(118, (L - sw) / 2 - 34);
      const cy = (sit().e.some((e, j) => pl[j] === 'h') ? 88 : 24) + 29, Hs = Hb;
      places = sit().e.map((e, j) => {
        const p = pl[j];
        const r = p === 'g' ? [4, cy - 20, pw, 40] : p === 'd' ? [L - 4 - pw, cy - 20, pw, 40] : p === 'b' ? [L / 2 - pw / 2, Hs - 44, pw, 40] : [L / 2 - pw / 2, 4, pw, 40];
        return [dx + r[0] * k, dy + r[1] * k, r[2] * k, r[3] * k];
      });
    }
    TH.glisser(C_.fig, pt => {
      const j = places.findIndex(([x, y, w, h]) => pt.x >= x && pt.x <= x + w && pt.y >= y && pt.y <= y + h);
      if (j < 0) return null;
      return { fin() { const r = st.rep[j]; r.recu = r.recu == null ? true : !r.recu; majBoutons(); dessin(); C_.message(''); } };
    });

    // vérification : le premier défaut trouvé est expliqué
    $('verifier').onclick = () => {
      const s = sit();
      for (let j = 0; j < s.e.length; j++) {
        const e = s.e[j], r = st.rep[j];
        if (!r.type || r.recu == null || !r.signe) { C_.onglet('ech'); C_.message(`Complète l'échange avec « ${e.avec} » : type, sens et signe.`, 'refus'); return; }
        if (r.type !== e.type) { C_.onglet('ech'); C_.message(`Échange avec « ${e.avec} » : ${e.type === 'W' ? 'c\'est un travail (action mécanique ou électrique).' : 'c\'est un transfert thermique (écart de température, pas de pièce mobile).'}`, 'refus'); return; }
        if (r.recu !== e.recu) { C_.onglet('ech'); C_.message(`Échange avec « ${e.avec} » : sens faux. ${e.pourquoi}`, 'refus'); return; }
        if ((r.signe === '+') !== r.recu) { C_.onglet('ech'); C_.message(`Échange avec « ${e.avec} » : une énergie ${r.recu ? 'reçue est positive' : 'cédée est négative'}.`, 'refus'); return; }
      }
      if (!st.bilan) { C_.onglet('pp'); C_.message('Choisis l\'écriture du bilan.', 'refus'); return; }
      if (st.bilan !== s.bonne) { C_.message(s.diagB, 'refus'); return; }
      st.reussi[st.i] = true;
      C_.message(`Juste ! ${s.diagB}`, 'ok');
      D.verifier(st.reussi);
    };

    const D = TH.defis($('zoneDefis'), SITUATIONS.map((s, i) => ({ t: `<b>${s.nom}</b> : place les flèches, donne les signes et écris le bilan.`, ok: r => r[i], preparer: () => choisir(i) })), {
      bilan: 'Les cinq bilans sont justes : une flèche par échange, reçu > 0, cédé < 0, et ΔU = W + Q.',
    });
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
    choisir(0);
  }

  TH.simAtelier = simAtelier;
})();
