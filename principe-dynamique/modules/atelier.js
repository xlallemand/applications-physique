/* ============================================================
   Atelier « somme des forces et accélération » (module 4, page sur un
   écran) : copie simplifiée, pour la Terminale STI2D, de l'atelier de
   l'application « Forces et mouvement : lois de Newton »
   (lois-newton/modules/atelier.js), sans coordonnées.

   PFD.atelierSomme(zone) : sur un quadrillage, des forces données sont
   appliquées au point G (1 carreau = 1 N). Pour chaque situation, des
   tâches, cochées seulement après « Vérifier » ou « Valider » :
     ① tracer Σ F⃗ depuis G (règle du parallélogramme ou bout à bout :
        option « Bout à bout » qui dessine les forces à la suite) ;
     ② donner la valeur de Σ F, quand elle se calcule de tête (Σ F⃗
        horizontale ou verticale) ;
     ③ tracer a⃗ depuis G : pas d'échelle, toute longueur convient si la
        direction et le sens sont ceux de Σ F⃗ (avertissement si a⃗ a la
        même longueur que Σ F⃗ alors qu'une autre longueur était possible) ;
     ④ calculer la valeur de a = Σ F / m (quand ② est demandée).
   Σ F⃗ oblique : les valeurs ne sont pas demandées (on pourrait les
   calculer avec le théorème de Pythagore) et la masse n'est pas donnée.
   Tracé : glisser la pointe (souris, doigt), boutons fléchés, touches
   fléchées ; « Vérifier » valide ou donne un diagnostic. Changer de
   situation resélectionne Σ F⃗ et désactive « Bout à bout ». Situations accessibles à
   tout moment (onglet « Situations ») ; réussies gardées dans le
   navigateur (clé principe-dynamique-atelier, identifiants somme-…).
   Page marquée faite quand toutes les situations sont réussies, ou à
   l'ouverture de l'onglet « Bilan ».
   Cadre de la page (figure à gauche, panneau à onglets à droite ;
   l'un sous l'autre sur téléphone) : copie de LN.cadre
   (lois-newton/modules/sim.js), styles pfd-sim-… et pfd-at-… de pfd.css.
   ============================================================ */
(function () {
  'use strict';
  const PFD = window.PFD;
  const { V, fmt, lire, champ } = PFD;
  const E = 6, MS2 = 'm·s<sup>−2</sup>';
  const SF = `Σ ${V('F')}`;
  const ENCRE = '#16181d', ENCRE2 = '#55585f';
  const CLE = 'principe-dynamique-atelier';
  const lire_ = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
  const noter = id => { try { const r = lire_(); r[id] = true; localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) { /* stockage indisponible */ } };

  // forces : [nom, indice, coordonnées (carreaux = N)] ; m en kg
  // (mêmes situations que l'atelier de « Lois de Newton » ; s11 et s12 ont remplacé s3 et s9)
  // quand le poids est une des forces, la masse vaut P / g avec g ≈ 10 N·kg⁻¹ (P = 4 N : m = 0,40 kg)
  const SITUATIONS = [
    { id: 'somme-s1', titre: 'Deux forces perpendiculaires', m: 1, mTxt: '1,0 kg', forces: [['F', '1', [3, 0]], ['F', '2', [0, 2]]] },
    { id: 'somme-s2', titre: 'Trois forces', m: 2, mTxt: '2,0 kg', forces: [['F', '1', [4, 0]], ['F', '2', [-2, 0]], ['F', '3', [0, 2]]] },
    { id: 'somme-s11', titre: 'Quatre forces, dont deux qui se compensent', m: 2, mTxt: '2,0 kg', forces: [['F', '1', [0, 3]], ['F', '2', [5, 0]], ['F', '3', [0, -3]], ['F', '4', [-1, 0]]] },
    { id: 'somme-s4', titre: 'Petite caisse tirée sur le sol, avec frottements', m: .4, mTxt: '0,40 kg', forces: [['P', '', [0, -4]], ['R', 'N', [0, 4]], ['F', '', [4, 0]], ['f', '', [-2, 0]]] },
    { id: 'somme-s5', titre: 'Deux forces obliques', m: 1, mTxt: '1,0 kg', forces: [['F', '1', [2, 3]], ['F', '2', [-4, 1]]] },
    { id: 'somme-s6', titre: 'Des forces qui se compensent', m: 4, mTxt: '4,0 kg', forces: [['F', '1', [4, 4]], ['F', '2', [0, -4]], ['F', '3', [-4, 0]]] },
    { id: 'somme-s7', titre: 'Chute avec les frottements de l\'air', m: .5, mTxt: '0,50 kg', forces: [['P', '', [0, -5]], ['f', '', [0, 2]]] },
    { id: 'somme-s8', titre: 'Petite luge tirée par une corde inclinée', m: .4, mTxt: '0,40 kg', forces: [['P', '', [0, -4]], ['R', 'N', [0, 2]], ['T', '', [4, 2]], ['f', '', [-2, 0]]] },
    { id: 'somme-s12', titre: 'Quatre forces sur un système léger', m: .5, mTxt: '0,50 kg', forces: [['F', '1', [2, 0]], ['F', '2', [0, -5]], ['F', '3', [-2, 0]], ['F', '4', [0, 2]]] },
    { id: 'somme-s10', titre: 'Petite fusée au décollage', m: .2, mTxt: '0,20 kg', forces: [['P', '', [0, -2]], ['F', '', [0, 6]]] },
  ];
  // couleurs : celles des forces de l'application (poids, réaction, frottements, tension), sinon F⃗₁, F⃗₂…
  const COULS = { P: PFD.COUL.P, R: PFD.COUL.RN, f: PFD.COUL.f, T: PFD.COUL.T };
  const QUAD = ['#d9480f', '#1971c2', '#5c940d', '#862e9c'];
  const coulDe = (f, i) => COULS[f[0]] || QUAD[i % QUAD.length];
  const somme = s => s.forces.reduce((t, f) => [t[0] + f[2][0], t[1] + f[2][1]], [0, 0]);
  // Σ F⃗ horizontale, verticale ou nulle : sa valeur se calcule de tête
  const facile = S => !S[0] || !S[1];
  // a⃗ pouvait-il avoir une autre longueur que Σ F⃗ sur le quadrillage (autre multiple entier de la direction) ?
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const autreLongueur = S => pgcd(Math.abs(S[0]), Math.abs(S[1])) > 1 || (Math.abs(2 * S[0]) <= E && Math.abs(2 * S[1]) <= E);

  /* ---------- Petits dessins SVG ---------- */
  const f1 = v => (Math.round(v * 10) / 10).toString();
  // flèche de (x1, y1) à (x2, y2) : pointe dans l'axe du trait
  function fl(x1, y1, x2, y2, coul, o) {
    o = o || {};
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1) return '';
    const ux = dx / L, uy = dy / L, lt = Math.min(o.lt || 11, L * .6), lw = lt * .45, bx = x2 - ux * lt, by = y2 - uy * lt;
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(bx + ux)}" y2="${f1(by + uy)}" stroke="${coul || ENCRE}" stroke-width="${o.ep || 2.4}" stroke-linecap="round"${o.tirets ? ' stroke-dasharray="5 4"' : ''}/>` +
      `<path d="M${f1(x2)},${f1(y2)} L${f1(bx - uy * lw)},${f1(by + ux * lw)} L${f1(bx + uy * lw)},${f1(by - ux * lw)} Z" fill="${coul || ENCRE}"/>`;
  }
  // nom d'un vecteur centré en x : lettre, indice, petite flèche au-dessus de la lettre
  function nom(x, y, n, s, coul, o) {
    o = o || {};
    const t = o.t || 15, wl = n.length * t * .62, ws = s ? s.length * t * .45 : 0, x0 = x - (wl + ws) / 2, c = coul || ENCRE;
    return `<g fill="${c}" stroke="none"><text x="${f1(x0)}" y="${f1(y)}" font-size="${t}" font-weight="800" font-family="Hanken Grotesk, Arial, sans-serif">${n}${s ? `<tspan dy="${f1(t * .3)}" font-size="${f1(t * .68)}">${s}</tspan>` : ''}</text>` +
      `<path d="M${f1(x0 + 1)},${f1(y - t * .9)} h${f1(wl)} m-3,-2.5 l3,2.5 l-3,2.5" fill="none" stroke="${c}" stroke-width="1.2"/></g>`;
  }
  const txt = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="Hanken Grotesk, Arial, sans-serif">${t}</text>`; };

  /* ---------- Cadre de la page (copie de LN.cadre) ---------- */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="pfd-sim">
      <div class="er-card pfd-sim-tete">
        <div class="pfd-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="pfd-sim-corps">
        <div class="er-card pfd-sim-scene">
          <div class="pfd-sim-bande">${cfg.bande}</div>
          <div class="pfd-sim-fig" data-a="fig"></div>
          <div class="pfd-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card pfd-sim-panneau" aria-label="Réglages">
          <div class="pfd-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false"${o.tel ? ' data-tel' : ''}>${o.nom}</button>`).join('')}</div>
          <div class="pfd-sim-blocs">${cfg.sections.map(s => `<section class="pfd-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    // un onglet montre une ou plusieurs sections ; sur ordinateur, un onglet « tel » est fondu dans le précédent
    function onglet(id) {
      const tel = mq.matches;
      let o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      if (!tel && o.tel) o = cfg.onglets[Math.max(0, cfg.onglets.indexOf(o) - 1)];
      courant = o.id;
      const secs = tel ? o.sections : (o.sectionsOrdi || o.sections);
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', secs.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    const placer = () => {
      onglet(courant);
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.pfd-sim-onglets') : zone.querySelector('.pfd-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} pfd-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches };
  }

  /* ---------- L'atelier ---------- */
  function atelierSomme(zone) {
    const faitsSits = lire_();
    const c = cadre(zone, {
      badge: 'MODULE 4 · ATELIER', titre: 'Somme des forces et accélération',
      bande: '<p class="pfd-at-sit"><b data-a="sitTitre"></b><span data-a="sitInfo"></span></p><div class="pfd-at-vec" data-a="taches"></div>',
      onglets: [{ id: 'tracer', nom: 'Atelier', sections: ['tracer'], sectionsOrdi: ['tracer', 'valeurs'] }, { id: 'valeurs', nom: 'Valeurs', sections: ['valeurs'], tel: true },
        { id: 'sits', nom: 'Situations', sections: ['sits'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'tracer', html: `<p class="pfd-at-consigne"><b>Consigne</b> : depuis G, dessine d'abord le <b>vecteur somme des forces ${SF}</b>, puis le <b>vecteur accélération ${V('a')}</b>.</p>
            <div class="pfd-seg" role="group" aria-label="Vecteur à tracer"><button type="button" data-v="S" aria-pressed="true">${SF}</button><button type="button" data-v="a" aria-pressed="false">${V('a')}</button>
              <button type="button" data-a="bout" aria-pressed="false">Bout à bout</button></div>
            <div class="pfd-at-pad" role="group" aria-label="Déplacer la pointe d'un carreau">
              <button type="button" data-d="0,1" aria-label="Pointe un carreau vers le haut">↑</button><button type="button" data-d="-1,0" aria-label="Pointe un carreau vers la gauche">←</button>
              <button type="button" data-d="1,0" aria-label="Pointe un carreau vers la droite">→</button><button type="button" data-d="0,-1" aria-label="Pointe un carreau vers le bas">↓</button></div>
            <div class="pfd-ligne"><span class="pfd-at-val" data-a="val"></span><button type="button" class="btn-small" data-a="verif">Vérifier</button></div>` },
        { id: 'valeurs', html: `<p class="pfd-lab">Valeurs</p>
            <div data-a="valFacile">
              <div class="pfd-at-champs"><span>Σ F =</span><span data-c="S"></span><span>N</span><button type="button" class="btn-small" data-ok="vS">Valider</button></div>
              <div class="pfd-at-champs"><span>a =</span><span data-c="a"></span><span>${MS2}</span><button type="button" class="btn-small" data-ok="va">Valider</button></div>
            </div>
            <div class="callout pfd-at-pytha" data-a="valPytha"><p>Ici, ${SF} n'est ni horizontale ni verticale : on ne te demande pas de calculer sa valeur, ni celle de a.</p>
              <p>On pourrait les calculer en utilisant le <b>théorème de Pythagore</b>.</p></div>` },
        { id: 'sits', html: `<p class="pfd-lab">Situations (dans n'importe quel ordre)</p><div class="pfd-at-sits" data-a="pastilles"></div><p class="pfd-petit" data-a="compte"></p>` },
        { id: 'bilan', html: `<div class="pfd-bilan"><div class="cle"><p><b>Somme des forces</b> : on met les flèches bout à bout (ou règle du parallélogramme) ; ${SF} va de G à l'extrémité de la dernière flèche.</p>
              <p>Forces de même direction : on ajoute les valeurs si elles sont de même sens, on les retranche si elles sont de sens opposés.</p></div>
            <div class="cle"><p><b>Principe fondamental de la dynamique</b> : ${SF} = m ${V('a')}, donc ${V('a')} = ${SF} / m : même direction, même sens que ${SF} ; a = Σ F / m.</p></div>
            <div class="cle"><p>Si ${SF} = ${V('0')}, alors ${V('a')} = ${V('0')} : principe d'inertie.</p></div>
            <div class="cle"><p>${SF} ni horizontale ni verticale : sa valeur se calcule avec le théorème de Pythagore.</p></div></div>` },
      ],
      surOnglet: id => { if (id === 'bilan') window.SOM.marquer({ fait: true }); },
    });
    const $ = c.$;
    // champs de saisie des valeurs (toujours positives : pas de bouton ±)
    const ch = {};
    ['S', 'a'].forEach(k => { ch[k] = champ({ petit: true, signe: false, aria: k === 'S' ? 'Valeur de la somme des forces, en N' : 'Valeur de l\'accélération, en m·s⁻²' }); zone.querySelector(`[data-c="${k}"]`).appendChild(ch[k].el); ch[k].input.addEventListener('input', () => c.message('')); });

    let sit = null, st = null, sel = 'S', bout = false;
    const svg = () => c.fig.querySelector('svg');

    /* ---------- Choix de la situation ---------- */
    function choisir(i) {
      sit = SITUATIONS[i];
      const S = somme(sit), fac = facile(S);
      // tâches de la situation : valeurs seulement si Σ F⃗ est horizontale, verticale ou nulle
      const taches = fac ? ['S', 'vS', 'a', 'va'] : ['S', 'a'];
      st = { i, S, A: [S[0] / sit.m, S[1] / sit.m], fac, vS: Math.hypot(S[0], S[1]), tip: { S: null, a: null }, ok: {} };
      taches.forEach(k => { st.ok[k] = false; });
      Object.keys(ch).forEach(k => { ch[k].input.value = ''; ch[k].desactiver(false); });
      // nouvelle situation : on repart de Σ F⃗, sans « Bout à bout »
      sel = 'S'; bout = false; $('bout').setAttribute('aria-pressed', 'false');
      $('valFacile').hidden = !fac;
      $('valPytha').hidden = fac;
      $('sitTitre').textContent = `Situation ${i + 1} : ${sit.titre}`;
      // masse donnée seulement quand la valeur de a est à calculer ; pas d'échelle pour a⃗
      $('sitInfo').innerHTML = `${fac ? ` · m = ${sit.mTxt}` : ''} · forces : 1 carreau = 1 N`;
      c.message('');
      pastilles();
      dessiner();
    }
    function pastilles() {
      $('pastilles').innerHTML = SITUATIONS.map((s, i) => `<button type="button" class="pfd-puce${faitsSits[s.id] ? ' fait' : ''}" data-s="${i}" aria-selected="${sit === s}" aria-label="Situation ${i + 1}${faitsSits[s.id] ? ', réussie' : ''}">${i + 1}</button>`).join('');
      $('pastilles').querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { choisir(+b.dataset.s); c.onglet('tracer'); }; });
      const n = SITUATIONS.filter(s => faitsSits[s.id]).length;
      $('compte').textContent = `${n} situation${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''} sur ${SITUATIONS.length}.`;
    }

    /* ---------- Dessin du quadrillage ---------- */
    let geo = null;
    function dessiner() {
      const r = c.fig.getBoundingClientRect(), Wp = Math.max(200, r.width), Hp = Math.max(160, r.height);
      const u = Math.min((Wp - 16) / (2 * E), (Hp - 16) / (2 * E)), ox = Wp / 2, oy = Hp / 2;
      geo = { u, ox, oy, Wp, Hp };
      const X = x => ox + x * u, Y = y => oy - y * u;
      let s = `<rect x="${X(-E)}" y="${Y(E)}" width="${2 * E * u}" height="${2 * E * u}" fill="#fff"/>`;
      for (let k = -E; k <= E; k++) s += `<line x1="${X(k)}" y1="${Y(-E)}" x2="${X(k)}" y2="${Y(E)}" stroke="#dcd7e8"/><line x1="${X(-E)}" y1="${Y(k)}" x2="${X(E)}" y2="${Y(k)}" stroke="#dcd7e8"/>`;
      // horizontale et verticale passant par G (sans nom d'axe)
      s += `<line x1="${X(-E)}" y1="${Y(0)}" x2="${X(E)}" y2="${Y(0)}" stroke="#8d8f94" stroke-width="1.2"/><line x1="${X(0)}" y1="${Y(-E)}" x2="${X(0)}" y2="${Y(E)}" stroke="#8d8f94" stroke-width="1.2"/>`;
      const t = Math.max(12, Math.min(16, u * .5));
      // forces données (option « bout à bout » : chacune part de l'extrémité de la précédente, en pointillés)
      let bx = 0, by = 0;
      sit.forces.forEach((f, i) => {
        const cl = coulDe(f, i);
        s += fl(X(0), Y(0), X(f[2][0]), Y(f[2][1]), cl, { ep: 2.6, lt: Math.max(9, u * .4) });
        s += nom(X(f[2][0] * 1.08) + (f[2][0] >= 0 ? 10 : -10), Y(f[2][1] * 1.08) + (f[2][1] > 0 ? -4 : 16), f[0], f[1], cl, { t });
        if (bout && i > 0) s += fl(X(bx), Y(by), X(bx + f[2][0]), Y(by + f[2][1]), cl, { ep: 1.8, tirets: true, lt: Math.max(8, u * .35) });
        bx += f[2][0]; by += f[2][1];
      });
      // vecteurs tracés par l'élève
      [['S', '#16181d', 'ΣF'], ['a', '#5a3fc4', 'a']].forEach(([k, cl, n]) => {
        const p = st.tip[k];
        if (!p || (!p[0] && !p[1])) return;
        const col = st.ok[k] ? '#16a34a' : cl;
        s += fl(X(0), Y(0), X(p[0]), Y(p[1]), col, { ep: 3.4, lt: Math.max(10, u * .45) });
        // nom près de la pointe, de part et d'autre du vecteur : Σ F⃗ d'un côté, a⃗ de l'autre (jamais l'un sur l'autre)
        const L = Math.hypot(p[0], p[1]), ux = p[0] / L, uy = -p[1] / L, cote = k === 'S' ? 1 : -1;
        const nx = -uy * cote, ny = ux * cote, dist = t * .8 + Math.abs(nx) * (n.length * t * .31 + 2);
        const cx = X(p[0]) - ux * u * .6 + nx * dist, cy = Y(p[1]) - uy * u * .6 + ny * dist;
        s += nom(cx, cy + t * .35, n, '', col, { t });
      });
      const p = st.tip[sel];
      if (p) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${u * .3}" fill="none" stroke="#5a3fc4" stroke-width="1.5" stroke-dasharray="3 2"/>`;
      s += `<circle cx="${X(0)}" cy="${Y(0)}" r="3.5" fill="#16181d"/>` + txt(X(0) - 16, Y(0) + 16, 'G', { g: 800, c: '#16181d', t: 13 });
      // le SVG est créé une seule fois : un glisser en cours garde sa capture du pointeur
      if (!svg()) { c.fig.innerHTML = '<svg class="pfd-sim-svg" tabindex="0" role="img" aria-label="Quadrillage : forces appliquées en G ; glisse la pointe du vecteur choisi"></svg>'; brancher(); }
      svg().setAttribute('viewBox', `0 0 ${Wp} ${Hp}`);
      svg().innerHTML = s;
      majTaches();
    }
    function majTaches() {
      const NOMS = { S: `tracer ${SF}`, vS: 'valeur de Σ F', a: `tracer ${V('a')}`, va: 'valeur de a' }, NUM = ['①', '②', '③', '④'];
      $('taches').innerHTML = Object.keys(st.ok).map((k, i) => `<span class="pfd-at-tache${st.ok[k] ? ' fait' : ''}"><span class="pfd-at-tache-t">${NUM[i]} ${NOMS[k]}</span></span>`).join('');
      zone.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === sel ? 'true' : 'false'));
      const p = st.tip[sel];
      $('val').innerHTML = !p ? 'Glisse la pointe depuis G, ou utilise les flèches.'
        : sel === 'S' ? `Σ F tracé : valeur représentée ≈ ${fmt(+Math.hypot(p[0], p[1]).toFixed(1))} N`
        : `${V('a')} tracé : pas d'échelle, choisis la longueur.`;
      zone.querySelectorAll('[data-ok]').forEach(b => { b.disabled = !!st.ok[b.dataset.ok]; });
    }

    /* ---------- Tracé ---------- */
    function poser(p) {
      if (st.ok[sel]) return;
      p = [Math.max(-E, Math.min(E, p[0])), Math.max(-E, Math.min(E, p[1]))];
      st.tip[sel] = p;
      c.message('');
      dessiner();
    }
    function brancher() {
      const s = svg();
      let drag = null;
      const versGrille = e => { const r = s.getBoundingClientRect(), k = geo.Wp / r.width; return [Math.round(((e.clientX - r.left) * k - geo.ox) / geo.u), Math.round((geo.oy - (e.clientY - r.top) * k) / geo.u)]; };
      s.addEventListener('pointerdown', e => { drag = e.pointerId; try { s.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } poser(versGrille(e)); e.preventDefault(); });
      s.addEventListener('pointermove', e => { if (drag !== e.pointerId) return; const p = versGrille(e), q = st.tip[sel]; if (!q || p[0] !== q[0] || p[1] !== q[1]) poser(p); });
      const fin = e => { if (drag === e.pointerId) drag = null; };
      s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin);
      s.addEventListener('keydown', e => {
        const d = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
        if (!d) return;
        e.preventDefault(); bouger(d);
      });
    }
    function bouger(d) { const q = st.tip[sel] || [0, 0]; poser([q[0] + d[0], q[1] + d[1]]); }
    zone.querySelectorAll('.pfd-at-pad [data-d]').forEach(b => { b.onclick = () => bouger(b.dataset.d.split(',').map(Number)); });
    zone.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { sel = b.dataset.v; dessiner(); }; });
    $('bout').onclick = () => { bout = !bout; $('bout').setAttribute('aria-pressed', bout ? 'true' : 'false'); dessiner(); };
    $('verif').onclick = () => {
      const p = st.tip[sel], bon = sel === 'S' ? st.S : st.A, n = sel === 'S' ? SF : V('a');
      if (st.ok[sel]) { c.message(`${n} est juste.`, 'ok'); return; }
      if (!bon[0] && !bon[1]) {
        // vecteur nul : ni direction ni sens, le message habituel ne convient pas
        reussir(sel, '', `Les forces se compensent : ${SF} = ${V('0')}, donc ${V('a')} = ${V('0')}. Il n'y a rien à tracer : ${sel === 'S' ? 'la flèche revient au point G' : 'principe d\'inertie'}.`); if (sel === 'S' && !st.ok.a) sel = 'a'; dessiner(); return;
      }
      if (!p || (!p[0] && !p[1])) { c.message(`Trace d'abord ${n} depuis G.`, 'refus'); return; }
      const colin = p[0] * bon[1] - p[1] * bon[0] === 0, memeSens = colin && p[0] * bon[0] + p[1] * bon[1] > 0;
      // Σ F⃗ : la pointe exacte ; a⃗ : toute longueur, même direction et même sens que Σ F⃗
      // Σ F⃗ validé : on passe tout seul au tracé de a⃗
      if (sel === 'S' && p[0] === bon[0] && p[1] === bon[1]) { reussir('S'); if (!st.ok.a) sel = 'a'; dessiner(); return; }
      if (sel === 'a' && memeSens) {
        const meme = p[0] === st.S[0] && p[1] === st.S[1];
        reussir('a', meme && autreLongueur(st.S) ? `<br><b>Attention</b> : il n'y a pas de raison que les flèches de ${SF} et de ${V('a')} aient la même longueur (ce ne sont pas les mêmes grandeurs). Une autre longueur aurait aussi convenu.` : '');
        dessiner(); return;
      }
      let m;
      if (colin && !memeSens) m = 'Le sens est inversé.';
      else if (memeSens) m = 'Bonne direction, bon sens, mais pas la bonne longueur : additionne toutes les forces.';
      else if (sel === 'S') m = `Mets les flèches bout à bout (bouton « Bout à bout ») : ${SF} va de G à l'extrémité de la dernière flèche.`;
      else m = `${V('a')} a la même direction et le même sens que ${SF} (sa longueur est libre).`;
      c.message(`<b>Ce n'est pas ça.</b> ${m}`, 'refus');
    };

    /* ---------- Valeurs ---------- */
    zone.querySelectorAll('[data-ok]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.ok, cv = ch[k === 'vS' ? 'S' : 'a'];
        const v = lire(cv.input.value), bon = k === 'vS' ? st.vS : st.vS / sit.m;
        if (isNaN(v)) { c.message('Écris un nombre (avec une virgule si besoin, 0 si la valeur est nulle).', 'info'); return; }
        const eg = (x, y) => Math.abs(x - y) < 1e-6;
        if (eg(v, bon)) { cv.desactiver(true); reussir(k); dessiner(); return; }
        let m;
        if (eg(v, -bon)) m = 'Une valeur est toujours positive.';
        else if (k === 'vS' && eg(v, sit.forces.reduce((t, f) => t + Math.hypot(f[2][0], f[2][1]), 0))) m = `Tu as ajouté les valeurs de toutes les forces : celles de sens opposés se retranchent. Compte les carreaux de ${SF} (1 carreau = 1 N).`;
        else if (k === 'vS') m = `Compte les carreaux de ${SF} (1 carreau = 1 N) : les forces de même sens s'ajoutent, celles de sens opposés se retranchent.`;
        else if (sit.m !== 1 && eg(v, st.vS)) m = `C'est la valeur de Σ F : divise par m = ${sit.mTxt}.`;
        else if (eg(v, st.vS * sit.m)) m = 'a = Σ F / m : on divise par la masse, on ne multiplie pas.';
        else m = `a = Σ F / m, avec m = ${sit.mTxt}.`;
        c.message(`<b>Ce n'est pas ça.</b> ${m}`, 'refus');
      };
    });

    // suite : texte ajouté au message (avertissement sur la longueur de a⃗)
    // texte : remplace le message habituel (vecteur nul)
    function reussir(k, suite, texte) {
      if (st.ok[k]) return;
      suite = suite || '';
      st.ok[k] = true;
      const tous = Object.keys(st.ok).every(x => st.ok[x]);
      const txt = texte || { S: `${SF} est juste.`, a: `${V('a')} est juste : même direction et même sens que ${SF}.`,
        vS: `Σ F = ${fmt(st.vS)} N.`, va: `a = Σ F / m = ${fmt(st.vS)} / ${fmt(sit.m)} = ${fmt(st.vS / sit.m)} ${MS2}.` }[k];
      if (tous) {
        faitsSits[sit.id] = true; noter(sit.id); pastilles();
        const suiv = SITUATIONS.findIndex(s => !faitsSits[s.id]);
        c.message(`<b>Situation ${st.i + 1} réussie !</b> ${suiv >= 0 ? 'Passe à une autre situation (onglet « Situations »).' : 'Toutes les situations sont réussies : ouvre le « Bilan ».'}${suite}`, 'ok');
        if (SITUATIONS.every(s => faitsSits[s.id])) window.SOM.marquer({ fait: true });
      } else c.message(`<b>Juste !</b> ${txt}${suite}`, 'ok');
    }

    const redim = () => { if (sit) dessiner(); };
    if (window.ResizeObserver) new ResizeObserver(() => { const r = c.fig.getBoundingClientRect(); if (!geo || Math.abs(r.width - geo.Wp) > 2 || Math.abs(r.height - geo.Hp) > 2) redim(); }).observe(c.fig);
    else addEventListener('resize', redim);
    const debut = SITUATIONS.findIndex(s => !faitsSits[s.id]);
    choisir(debut >= 0 ? debut : 0);
  }

  PFD.atelierSomme = atelierSomme;
})();
