/* ============================================================
   Animation « Recharger une pile » (module 1), sur un écran.
   Pile cuivre-argent : Cu(s) + 2 Ag⁺(aq) ⇄ Cu²⁺(aq) + 2 Ag(s), K = 2,1 × 10¹⁵ ;
   argent à gauche, cuivre à droite (comme dans le cours) ; [Ag⁺]ᵢ = [Cu²⁺]ᵢ = 1,0 × 10⁻² mol·L⁻¹,
   mêmes volumes dans les deux demi-piles.
   Modèle : d = ([Ag⁺]) / 2, de sorte que [Ag⁺] = 2d et [Cu²⁺] = 0,015 − d ;
     Q_r = (0,015 − d) / (4 d²), et inversement d = 0,03 / (√(1 + 0,24 Q_r) + 1) (sans perte de précision
     quand Q_r est très grand : pile usée, [Ag⁺] ≈ 2,7 × 10⁻⁹ mol·L⁻¹).
   « Débiter » (lampe, R = 20 Ω) : transformation spontanée ; I = U / R avec U = 0,0295 × log(K / Q_r)
     (loi de Nernst) ; log Q_r monte vers log K ; à Q_r = K, I = 0 : la pile est usée.
   « Recharger » (générateur, I = 20 mA imposé) : transformation forcée ; d augmente à vitesse constante
     (courant constant), Q_r diminue et s'éloigne de K ; arrêt quand les ions Cu²⁺ sont presque épuisés.
   Les noms anode / cathode, les signes et les demi-équations changent en direct ; option « À trouver ».
   Lecture / Pause, vitesse × 0,5, × 1, × 2, ↺ Recommencer, Pas à pas (1 s) ; mouvement réduit :
   pas de lecture automatique, les électrons ne défilent pas (flèches fixes).
   Défis (dans n'importe quel ordre) : user la pile ; la recharger (Q_r ≤ 10²) ; nommer anode et cathode
   pendant la décharge, puis pendant la recharge ; Q_r pendant la recharge.
   ELY.simRecharge(zone)   construit la page (cadre ELY.cadre, défis ELY.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;
  const NB = '\u00a0';
  const { fmt, sci, COUL, f1, ENCRE, ENCRE2, POLICE, svgTxt, fl, E, MOLL } = ELY;
  const K = 2.1e15, LK = Math.log10(K), KTXT = '2,1 × 10<sup>15</sup>', QR = 'Q<sub>r</sub>';
  const R_LAMPE = 20, I_RECH = 0.020;                // résistance de la lampe (Ω), intensité de recharge (A)
  const D0 = 0.005, DMAX = 0.0149;                   // état initial ; recharge arrêtée à [Cu²⁺] = 1 × 10⁻⁴ mol·L⁻¹
  const dDe = q => 0.03 / (Math.sqrt(1 + 0.24 * q) + 1);
  const lqDe = d => Math.log10((0.015 - d) / (4 * d * d));
  const D_USEE = dDe(K);
  const tg = (x, y, s, o) => { o = o || {}; const t = o.t || 15;
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${t}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}"${o.fond ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : ''}>${svgTxt(s, t)}</text>`; };
  const p10 = n => `10<sup>${String(n).replace('-', '−')}</sup>`;
  const signe = (x, y, s) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#fff" stroke="${ENCRE}" stroke-width="1.5"/>` + tg(x, y + 5.5, s, { t: 17, g: 800 });
  // mélange de deux couleurs #rrggbb (u = 0 : a ; u = 1 : b)
  const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - u) + parseInt(b.substr(i, 2), 16) * u).toString(16).padStart(2, '0')).join('');

  function simRecharge(zone) {
    const bilan = `<div class="ely-bilan">
      <div class="cle"><p>Une pile qui débite est le siège d'une transformation <b>spontanée</b> : ${QR} augmente jusqu'à K. Quand ${QR} = K, I = 0 : la pile est <b>usée</b>.</p></div>
      <div class="cle"><p>Un générateur impose un courant de sens opposé : la réaction se fait dans le sens inverse, ${QR} <b>s'éloigne</b> de K. C'est une transformation <b>forcée</b> : la pile se recharge.</p></div>
      <div class="cle"><p>Les rôles s'échangent : pendant la recharge, l'argent est oxydé (anode, reliée à la borne + du générateur) et les ions cuivre(II) sont réduits (cathode, borne −).</p></div></div>`;
    const C_ = ELY.cadre(zone, {
      badge: 'MODULE 1 · ANIMATION', titre: 'Recharger une pile', cls: 'ely-sim-recharge',
      bande: '<div class="ely-bande" data-a="valeurs" aria-live="polite"></div>',
      bas: `<div class="ely-anim-ctrl"><button type="button" class="btn-primary ely-lire" data-a="lire">Lecture</button>
        <span class="ely-seg" data-a="vit" role="group" aria-label="Vitesse">${[['0.5', '×' + NB + '0,5'], ['1', '×' + NB + '1'], ['2', '×' + NB + '2']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === '1'}">${n}</button>`).join('')}</span>
        <button type="button" class="btn-secondary" data-a="pas">Pas à pas</button>
        <button type="button" class="btn-secondary" data-a="zero" aria-label="Recommencer">↺<span class="ely-pas-tel"> Recommencer</span></button></div>`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<span class="ely-lab">Circuit</span><div class="ely-seg" data-a="mode" role="group" aria-label="Circuit">
            <button type="button" data-k="deb" aria-pressed="true">Débiter dans une lampe</button><button type="button" data-k="rech" aria-pressed="false">Brancher le générateur</button></div>
          <span class="ely-lab">Noms des électrodes</span><div class="ely-seg" data-a="noms" role="group" aria-label="Noms des électrodes">
            <button type="button" data-k="oui" aria-pressed="true">Montrés</button><button type="button" data-k="non" aria-pressed="false">À trouver</button></div>
          <p class="ely-p ely-petit">Cu(s) + 2 Ag<sup>+</sup>(aq) ⇄ Cu<sup>2+</sup>(aq) + 2 Ag(s) ; K = ${KTXT}.</p>
          <p class="ely-p ely-petit">État initial : [Ag<sup>+</sup>] = [Cu<sup>2+</sup>] = 1,0 × 10<sup>−2</sup> ${MOLL}, soit ${QR} = 1,0 × 10<sup>2</sup>.</p>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
      surOnglet: id => { if (id === 'bilan') window.SOM.marquer({ fait: true }); },
    });
    const $ = C_.$;
    // état : d (voir en-tête), mode, lecture, vitesse, décalage des électrons, souvenirs pour les défis
    const st = { d: D0, mode: 'deb', enMarche: false, vit: 1, s: 0, noms: true, usee: false, aEteUsee: false, useeLampe: false, sensQ: 0, rep: {}, anim: null, t: null };
    const lq = () => (st.d <= D_USEE * 1.0000001 ? LK : lqDe(st.d));
    const intensite = () => (st.mode === 'rech' ? (st.d < DMAX ? I_RECH : 0) : Math.max(0, 0.0295 * (LK - lq()) / R_LAMPE));

    /* ---------- évolution sur une durée dt (s), vitesse comprise ---------- */
    function avancer(dt) {
      if (st.mode === 'deb') {
        if (st.usee) return;
        const l = lq();
        let l2 = l + dt * (0.22 * (LK - l) + 0.3);
        if (LK - l2 < 0.02) { l2 = LK; st.usee = true; st.aEteUsee = true; st.useeLampe = true; }
        st.d = st.usee ? D_USEE : dDe(Math.pow(10, l2));
        st.sensQ = 1;
        if (st.usee) { arreter(); C_.message(`${QR} = K : la pile ne débite plus (I = 0), elle est <b>usée</b>. Branche le générateur pour la recharger.`, 'ok'); }
      } else {
        if (st.d >= DMAX) return;
        st.d = Math.min(DMAX, Math.max(st.d, D_USEE) + dt * 0.0012);
        st.usee = false; st.sensQ = -1;
        if (st.d >= DMAX) { arreter(); C_.message('Les ions Cu<sup>2+</sup> sont presque épuisés : la recharge s\'arrête.'); }
      }
    }
    // décalage des électrons (px de la figure) pour une durée dt
    const glisserE = dt => { st.s += dt * intensite() * 1000 * 3; };

    function boucle(ts) {
      if (st.t == null) st.t = ts;
      const dt = Math.min(0.1, (ts - st.t) / 1000) * st.vit;
      st.t = ts;
      avancer(dt);
      if (!ELY.reduit()) glisserE(dt);
      maj();
      if (st.enMarche) st.anim = requestAnimationFrame(boucle);
    }
    function lancer() {
      if (st.mode === 'deb' && st.usee) { C_.message(`La pile est usée (${QR} = K) : elle ne débite plus. Branche le générateur.`); return; }
      if (st.mode === 'rech' && st.d >= DMAX) { C_.message('Les ions Cu<sup>2+</sup> sont épuisés : débite d\'abord dans la lampe, ou ↺ Recommencer.'); return; }
      st.enMarche = true; st.t = null; majLire();
      if (st.mode === 'deb') C_.message(`La pile débite : transformation spontanée, ${QR} augmente vers K.`);
      else C_.message(`Le générateur force la réaction en sens inverse : ${QR} s'éloigne de K.`);
      st.anim = requestAnimationFrame(boucle);
    }
    function arreter() { st.enMarche = false; if (st.anim) cancelAnimationFrame(st.anim); st.anim = null; majLire(); }
    const majLire = () => { $('lire').textContent = st.enMarche ? 'Pause' : 'Lecture'; };
    $('lire').onclick = () => { if (st.enMarche) arreter(); else lancer(); };
    $('pas').onclick = () => {
      arreter();
      if (st.mode === 'deb' && st.usee) { C_.message(`La pile est usée (${QR} = K) : rien ne change.`); maj(); return; }
      const avant = lq();
      avancer(st.vit);
      glisserE(st.vit * 0.25);
      if (!st.usee && st.d < DMAX) C_.message(`${QR} passe de ${sci(Math.pow(10, avant), 2)} à ${sci(Math.pow(10, lq()), 2)} : il ${lq() > avant ? 'se rapproche de K' : 's\'éloigne de K'}.`);
      maj();
    };
    $('zero').onclick = () => { arreter(); st.d = D0; st.usee = false; st.sensQ = 0; st.s = 0; C_.message(''); maj(); };
    $('vit').querySelectorAll('button').forEach(b => {
      b.onclick = () => { st.vit = +b.dataset.k; $('vit').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
    });
    function mettreMode(m) {
      st.mode = m;
      $('mode').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === m)));
      if (m === 'rech') st.usee = false; else if (lq() >= LK - 1e-9) st.usee = true;
      const marche = st.enMarche;
      arreter();
      C_.message(m === 'rech' ? 'Générateur branché : sa borne + est reliée à l\'argent. ▶ Lecture.' : 'La pile débite dans la lampe. ▶ Lecture.');
      if (marche) lancer();
      maj();
    }
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => mettreMode(b.dataset.k); });
    function mettreNoms(v) {
      st.noms = v;
      $('noms').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.k === 'oui') === v)));
      maj();
    }
    $('noms').querySelectorAll('button').forEach(b => { b.onclick = () => mettreNoms(b.dataset.k === 'oui'); });

    /* ---------- dessin ---------- */
    // pile dessinée dans un repère 480 × 332 (décalé de 16 vers le bas), réduit à la place disponible ; jauge de Q_r dessous, en pixels
    function dessin() {
      const fig = C_.fig, W = Math.max(260, fig.clientWidth), H = Math.max(200, fig.clientHeight);
      const HJ = H < 360 ? 60 : 74, k = Math.min(W / 480, (H - HJ) / 332, 1.5), ox = (W - 480 * k) / 2;
      const I = intensite(), rech = st.mode === 'rech', act = I > 0;
      const cu = 0.015 - st.d;
      // petit écran : textes du schéma agrandis pour rester lisibles
      const fz = Math.max(1, Math.min(1.35, 0.8 / k));
      const T = (x, y, h, o) => tg(x, y, h, Object.assign({}, o, { t: ((o && o.t) || 15) * fz }));
      let s = '';
      // béchers et solutions
      const becher = (x0, coul, lab) => `<rect x="${x0}" y="172" width="160" height="92" fill="${coul}"/>` +
        `<path d="M ${x0} 150 V 264 H ${x0 + 160} V 150" fill="none" stroke="${ENCRE}" stroke-width="2.4"/>` + T(x0 + 80, 256, lab, { t: 14, g: 600, c: ENCRE2 });
      s += becher(40, COUL.solution, 'Ag<sup>+</sup> + NO<sub>3</sub><sup>−</sup>');
      s += becher(280, mix('#eef4f8', '#7fb1db', Math.min(1, cu / 0.015)), 'Cu<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup>');
      // pont salin
      s += `<path d="M 168 214 V 132 H 312 V 214" fill="none" stroke="${ENCRE}" stroke-width="18" stroke-linejoin="round"/><path d="M 168 214 V 132 H 312 V 214" fill="none" stroke="${COUL.pont}" stroke-width="14" stroke-linejoin="round"/>`;
      s += T(240, 112, 'pont salin', { t: 13, g: 600, c: ENCRE2 });
      // électrodes : l'argent s'épaissit quand la pile débite, le cuivre s'amincit (exagéré pour être visible)
      const u = (0.015 - st.d) / 0.015;
      const wAg = 12 + 14 * u, wCu = 12 + 14 * (1 - u);
      s += `<rect x="${f1(95 - wAg / 2)}" y="66" width="${f1(wAg)}" height="176" fill="${COUL.argent}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += `<rect x="${f1(385 - wCu / 2)}" y="66" width="${f1(wCu)}" height="176" fill="${COUL.cuivre}" stroke="${ENCRE}" stroke-width="1.5"/>`;
      s += T(95 - wAg / 2 - 8, 100, 'Ag', { a: 'end', t: 17, g: 800 }) + T(385 + wCu / 2 + 8, 100, 'Cu', { a: 'start', t: 17, g: 800 });
      // fils et dipôle (lampe ou générateur)
      s += `<path d="M 95 66 V 34 H 218 M 262 34 H 385 V 66" fill="none" stroke="${ENCRE}" stroke-width="2.4"/>`;
      if (rech) {
        s += `<circle cx="240" cy="34" r="22" fill="#fff" stroke="${ENCRE}" stroke-width="2.2"/>` + T(240, 40, 'G', { t: 17, g: 800 });
        s += signe(204, 58, '+') + signe(276, 58, '−');
      } else {
        const lum = Math.min(1, I / 0.02);
        s += `<circle cx="240" cy="34" r="22" fill="${mix('#ffffff', COUL.jaune, lum)}" stroke="${ENCRE}" stroke-width="2.2"/><path d="M 224.4 18.4 L 255.6 49.6 M 255.6 18.4 L 224.4 49.6" stroke="${ENCRE}" stroke-width="2"/>`;
        if (st.noms) s += signe(95 + wAg / 2 + 16, 82, '+') + signe(385 - wCu / 2 - 16, 82, '−');
      }
      // électrons qui défilent dans les fils (sens : de l'anode vers la cathode par le circuit extérieur)
      // chemin de Cu vers Ag (décharge) ; parcouru à l'envers pendant la recharge
      const P = [[385, 66], [385, 34], [95, 34], [95, 66]], L = 32 + 290 + 32;
      const pt = t => { let r = t; for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (r <= l) return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; r -= l; } return P[3]; };
      if (act) {
        const pas = 24, dec = ((st.s % pas) + pas) % pas;
        for (let t = dec; t < L; t += pas) {
          const [x, y] = pt(rech ? L - t : t);
          if (Math.abs(x - 240) < 26 && y < 40) continue;
          s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="${COUL.e}"/>`;
        }
        // flèches fixes : électrons (au-dessus du fil, à droite) et courant (à gauche)
        const dirE = rech ? 1 : -1;
        s += fl(335 - dirE * 28, 14, 335 + dirE * 28, 14, COUL.e, { ep: 2.4, lt: 10 }) + T(335, 9 - 4, E, { t: 15, c: COUL.eTexte, g: 800, fond: true });
        s += fl(145 + dirE * 28, 14, 145 - dirE * 28, 14, COUL.I, { ep: 2.4, lt: 10 }) + T(145, 5, 'I', { t: 15, g: 800, fond: true });
      }
      // noms des électrodes et demi-équations (masqués avec « À trouver »)
      const anodeAg = rech;   // pendant la recharge, l'argent est oxydé
      const demiAg = anodeAg ? `Ag → Ag<sup>+</sup> + ${E}` : `Ag<sup>+</sup> + ${E} → Ag`;
      const demiCu = anodeAg ? `Cu<sup>2+</sup> + 2 ${E} → Cu` : `Cu → Cu<sup>2+</sup> + 2 ${E}`;
      const role = a => (a ? 'anode (oxydation)' : 'cathode (réduction)');
      if (st.noms) {
        s += T(120, 286, role(anodeAg), { t: 16, g: 800, c: anodeAg ? COUL.Q : COUL.eTexte }) + T(360, 286, role(!anodeAg), { t: 16, g: 800, c: anodeAg ? COUL.eTexte : COUL.Q });
        if (act) s += T(120, 308, demiAg, { t: 15, g: 600 }) + T(360, 308, demiCu, { t: 15, g: 600 });
        else s += T(240, 308, 'aucune réaction : I = 0', { t: 15, g: 600, c: ENCRE2 });
      } else {
        s += T(120, 286, 'anode ou cathode ?', { t: 16, g: 700, c: ENCRE2 }) + T(360, 286, 'anode ou cathode ?', { t: 16, g: 700, c: ENCRE2 });
      }
      let svg = `<g transform="translate(${f1(ox)} ${f1(16 * k)}) scale(${k.toFixed(4)})">${s}</g>`;
      // jauge logarithmique de Q_r (10⁻² à 10¹⁷)
      const lo = -2, hi = 17, mx = 22, yj = Math.min(H - 24, 332 * k + 46);
      const X = l => mx + (l - lo) / (hi - lo) * (W - 2 * mx);
      let j = fl(mx - 6, yj, W - mx + 10, yj, ENCRE, { ep: 1.5, lt: 8 });
      for (let l = lo; l <= hi; l++) {
        const lab = l % 5 === 0;
        j += `<line x1="${f1(X(l))}" y1="${yj - (lab ? 5 : 3)}" x2="${f1(X(l))}" y2="${yj + (lab ? 5 : 3)}" stroke="${ENCRE}" stroke-width="1.1"/>`;
        if (lab) j += tg(X(l), yj + 19, p10(l), { t: 12, g: 600, c: ENCRE2 });
      }
      const xK = X(LK);
      j += `<line x1="${f1(xK)}" y1="${yj - 14}" x2="${f1(xK)}" y2="${yj + 6}" stroke="${COUL.K}" stroke-width="3"/>` + tg(xK, yj - 18, 'K', { t: 14, c: COUL.K, g: 800, fond: true });
      const l = Math.max(lo, Math.min(hi, lq())), xQ = X(l);
      if (st.enMarche && st.sensQ) j += fl(xQ - st.sensQ * 4, yj - 20, xQ + st.sensQ * 26, yj - 20, COUL.Q, { ep: 2.2, lt: 8 });
      j += `<circle cx="${f1(xQ)}" cy="${yj}" r="7" fill="${COUL.Q}" stroke="#fff" stroke-width="2"/>` + (Math.abs(xQ - xK) < 24 && !(st.enMarche && st.sensQ) ? tg(xQ - 12, yj - 8, QR, { t: 14, c: COUL.Q, g: 800, fond: true, a: 'end' })
        : tg(Math.min(W - 30, Math.max(30, xQ)), yj - (st.enMarche && st.sensQ ? 30 : 14), QR, { t: 14, c: COUL.Q, g: 800, fond: true }));
      svg += j;
      const desc = `Pile cuivre-argent ${rech ? 'reliée à un générateur, borne + du côté de l\'argent' : 'qui débite dans une lampe'} ; Q_r = ${sci(Math.pow(10, lq()), 2).replace(/<sup>/g, '^').replace(/<[^>]+>/g, '')} ; K = 2,1 × 10^15.`;
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="ely-sim-svg" role="img" aria-label="${desc}">${svg}</svg>`;
    }

    function maj() {
      const I = intensite(), q = Math.pow(10, lq());
      const etat = st.mode === 'rech' ? (st.d >= DMAX ? 'recharge terminée' : st.enMarche ? 'recharge (forcée)' : 'générateur branché') : st.usee ? 'pile usée' : st.enMarche ? 'la pile débite (spontanée)' : 'pile prête à débiter';
      $('valeurs').innerHTML = `<span class="ely-etat">${etat}</span><span>[Ag<sup>+</sup>] = <b>${sci(2 * st.d, 2)}</b> ${MOLL}</span><span>[Cu<sup>2+</sup>] = <b>${sci(0.015 - st.d, 2)}</b> ${MOLL}</span>` +
        `<span>${QR} = <b style="color:${COUL.Q}">${st.usee ? KTXT : sci(q, 2)}</b></span><span>K = <b style="color:${COUL.K}">${KTXT}</b></span><span>I ≈ <b>${fmt(Math.round(I * 1000))}</b> mA</span>`;
      dessin();
      D.verifier({ usee: st.useeLampe, aEteUsee: st.aEteUsee, mode: st.mode, lq: lq(), rep: st.rep });
    }

    /* ---------- défis ---------- */
    const DEFIS = [
      { t: '<b>Use la pile</b> : laisse-la débiter dans la lampe jusqu\'à ce qu\'elle ne débite plus.', ok: e => e.usee,
        preparer: () => { mettreMode('deb'); C_.message('▶ Lecture : regarde Q<sub>r</sub> et l\'intensité I.'); } },
      { t: `<b>Recharge la pile usée</b> : ramène ${QR} à 1,0 × 10<sup>2</sup> ou moins.`, ok: e => e.aEteUsee && e.mode === 'rech' && e.lq <= 2 + 1e-9,
        preparer: () => { arreter(); st.d = D_USEE; st.usee = true; st.aEteUsee = true; mettreMode('deb'); C_.message('La pile est usée. Choisis le bon circuit dans les réglages, puis ▶ Lecture.'); C_.onglet('reg'); } },
      { t: 'Pendant la <b>décharge</b>, quelle électrode est l\'anode ?', ok: e => e.rep.dech, q: 'dech', bonne: 'cu',
        preparer: () => { mettreMode('deb'); mettreNoms(false); C_.message('Noms masqués : regarde le sens des électrons dans les fils.'); } },
      { t: 'Pendant la <b>recharge</b>, quelle électrode est l\'anode ?', ok: e => e.rep.rech, q: 'rech', bonne: 'ag',
        preparer: () => { mettreMode('rech'); mettreNoms(false); C_.message('Noms masqués : ▶ Lecture, puis regarde le sens des électrons.'); } },
      { t: `Pendant la recharge, ${QR} :`, ok: e => e.rep.q, q: 'q', bonne: 'loin',
        preparer: () => { mettreMode('rech'); C_.message('▶ Lecture : regarde le point Q<sub>r</sub> sur la jauge.'); } },
    ];
    const REP = { dech: [['ag', 'Ag'], ['cu', 'Cu']], rech: [['ag', 'Ag'], ['cu', 'Cu']], q: [['pres', 'se rapproche de K'], ['loin', 's\'éloigne de K']] };
    const EXPL = {
      dech: 'Pendant la décharge, le cuivre est oxydé (Cu → Cu<sup>2+</sup> + 2 e<sup>−</sup>) : c\'est l\'anode, borne − de la pile ; l\'argent est la cathode.',
      rech: 'Pendant la recharge, l\'argent est oxydé (Ag → Ag<sup>+</sup> + e<sup>−</sup>) : c\'est l\'anode, reliée à la borne + du générateur ; le cuivre est la cathode.',
      q: 'Pendant la recharge, Q<sub>r</sub> diminue et s\'éloigne de K : la transformation est forcée.',
    };
    const D = ELY.defis($('zoneDefis'), DEFIS, {
      bilan: 'Tous les défis sont réussis : la pile se décharge spontanément (Q<sub>r</sub> → K) ; le générateur la recharge en forçant la réaction inverse (Q<sub>r</sub> s\'éloigne de K), et l\'anode change d\'électrode.',
      apres: (i, z) => {
        const d = DEFIS[i];
        if (!d.q || st.rep[d.q]) return;
        const box = document.createElement('div');
        box.className = 'ely-seg';
        box.innerHTML = REP[d.q].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
        z.appendChild(box);
        box.querySelectorAll('button').forEach(b => {
          b.onclick = () => {
            if (b.dataset.k === d.bonne) { st.rep[d.q] = true; C_.message(EXPL[d.q], 'ok'); maj(); }
            else { b.disabled = true; C_.message(d.q === 'q' ? 'Regarde le point Q<sub>r</sub> sur la jauge pendant la recharge : où est K ?' : 'L\'anode est l\'électrode où a lieu l\'oxydation : les électrons en partent dans le fil.', 'refus'); }
          };
        });
      },
    });
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
    majLire();
    maj();
    // pas de lecture automatique quand l'utilisateur demande moins d'animations
    if (!ELY.reduit()) C_.message('▶ Lecture : la pile débite dans la lampe.');
    else C_.message('« Pas à pas » fait avancer la transformation d\'une seconde.');
  }

  ELY.simRecharge = simRecharge;
})();
