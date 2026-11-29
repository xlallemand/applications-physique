/* ============================================================
   Manipulation : l'échange du proton H⁺ (module 2), page sur un écran
   À charger après tab.js et proton.js ; styles tab-sim… de tab.css
   (cadre repris de energie-travail/modules/sim.js, modèle atome-ions/).

   TAB.cadre(zone, cfg) → { $, zone, onglet, message, fig, tel() }
     ordinateur : figure à gauche, panneau à onglets à droite ; téléphone : figure en haut, panneau dessous.
   TAB.manip(zone)  la page : trois situations (onglets au-dessus de la figure, dans n'importe quel ordre),
     réponse « par le geste » ou « au clavier », compteur de réussites ; page faite après
     3 réussites dans chaque situation, ou à l'affichage du bilan.
     1. Demi-équation d'un couple : un acide → sa base conjuguée (ou l'inverse), puis la demi-équation ;
     2. Réaction entre deux couples : le H⁺ passe de l'acide à la base ; équation (méthode 1 : H entouré
        et flèche) et méthode 2 (les deux couples l'un sous l'autre, acide et base entourés) ;
     3. Amphotère : l'eau (ou HCO₃⁻, HS⁻, C₂HO₄⁻) donne ou capte le proton ; autoprotolyse.
   ============================================================ */
(function () {
  'use strict';
  const TAB = window.TAB;
  const { F, fam, charge, qTexte, hasard, melanger } = TAB;
  const NB = ' ';

  /* ---------- Cadre de la page sur un écran ---------- */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="tab-sim">
      <div class="er-card tab-sim-tete">
        <div class="tab-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="tab-sim-corps">
        <div class="er-card tab-sim-scene">
          ${cfg.bande ? `<div class="tab-sim-bande">${cfg.bande}</div>` : ''}
          <div class="tab-sim-fig" data-a="fig"></div>
          <div class="tab-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card tab-sim-panneau" aria-label="Panneau">
          <div class="tab-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
          <div class="tab-sim-blocs">${cfg.sections.map(s => `<section class="tab-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    function onglet(id) {
      const o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      courant = o.id;
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', o.sections.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    const placer = () => {
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.tab-sim-onglets') : zone.querySelector('.tab-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} tab-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches };
  }

  /* ---------- Situations ---------- */
  // réactions entre deux couples : acide [famille, nH] + base [famille, nH]
  const REACTIONS = [
    [['ethanoique', 1], ['ammonium', 3]], [['ethanoique', 1], ['eau', 1]], [['methanoique', 1], ['eau', 1]],
    [['eau', 3], ['sulfure', 1]], [['ascorbique', 1], ['carbonique', 1]], [['ammonium', 4], ['phosphorique', 0]],
    [['benzoique', 1], ['ammonium', 3]], [['eau', 3], ['eau', 1]], [['eau', 3], ['ethanoique', 0]],
    [['oxalique', 2], ['ammonium', 3]], [['ammonium', 4], ['oxalique', 0]], [['methylamine', 3], ['eau', 1]],
    [['chlorhydrique', 1], ['ammonium', 3]], [['lactique', 1], ['carbonique', 1]], [['methanoique', 1], ['methylamine', 2]],
    [['eau', 3], ['methylamine', 2]], [['nitrique', 1], ['eau', 1]],
  ];
  // espèce amphotère face à un partenaire : role = rôle de l'espèce amphotère ('base', 'acide' ou 'deux')
  const AMPHO = [
    { a: ['eau', 2], p: ['ethanoique', 1], role: 'base' }, { a: ['eau', 2], p: ['ammonium', 4], role: 'base' },
    { a: ['eau', 2], p: ['chlorhydrique', 1], role: 'base' }, { a: ['eau', 2], p: ['nitrique', 1], role: 'base' },
    { a: ['eau', 2], p: ['ammonium', 3], role: 'acide' }, { a: ['eau', 2], p: ['ethanoique', 0], role: 'acide' },
    { a: ['eau', 2], p: ['carbonique', 0], role: 'acide' }, { a: ['eau', 2], p: ['methylamine', 2], role: 'acide' },
    { a: ['eau', 2], p: ['eau', 2], role: 'deux' }, { a: ['eau', 2], p: ['eau', 2], role: 'deux' },
    { a: ['carbonique', 1], p: ['eau', 3], role: 'base' }, { a: ['carbonique', 1], p: ['eau', 1], role: 'acide' },
    { a: ['sulfure', 1], p: ['eau', 3], role: 'base' }, { a: ['sulfure', 1], p: ['eau', 1], role: 'acide' },
    { a: ['oxalique', 1], p: ['oxalique', 1], role: 'deux' },
  ];
  const fx = x => F(x[0], x[1]);
  const o = (id, label) => ({ id, label });

  function manip(zone) {
    const SITS = [
      { id: 'demi', nom: 'Demi-équation', court: 'Demi-équation d\'un couple' },
      { id: 'reac', nom: 'Réaction', court: 'Réaction entre deux couples' },
      { id: 'amph', nom: 'Amphotère', court: 'Espèce amphotère' },
    ];
    const reussites = { demi: 0, reac: 0, amph: 0 };
    let sit = 'demi', mode = 'geste', marque = false, precedente = {};
    const C = cadre(zone, {
      badge: 'MODULE 2 · MANIPULATION', titre: 'L\'échange du proton H<sup>+</sup>',
      bande: `<div class="tab-sits" role="tablist" aria-label="Situations">${SITS.map((s, k) => `<button type="button" role="tab" data-sit="${s.id}" aria-selected="false">${k + 1}. ${s.nom} <small data-n="${s.id}">0/3</small></button>`).join('')}</div>`,
      onglets: [{ id: 'situation', nom: 'Situation', sections: ['mode', 'travail'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'mode', html: `<div class="tab-sim-ligne"><span class="tab-lab">Réponse :</span> <span class="tab-seg" data-a="mode"><button type="button" data-m="geste" aria-pressed="true">par le geste</button><button type="button" data-m="clavier" aria-pressed="false">au clavier</button></span></div>` },
        { id: 'travail', html: '<p class="tab-consigne" data-a="consigne"></p><div class="tab-etapes" data-a="etapes"></div><div data-a="bilanSit"></div><div class="tab-suite" data-a="suite"></div>' },
        { id: 'bilan', html: `<div class="tab-bilan">
          <div class="cle"><p><b>Un acide libère un proton H<sup>+</sup></b> : il perd un H <b>et</b> une charge +.</p><p>CH<sub>3</sub>COOH (charge 0) → CH<sub>3</sub>COO<sup>−</sup> (charge 0 − 1 = −1)</p></div>
          <div class="cle"><p><b>Une base capte un proton H<sup>+</sup></b> avec un doublet non liant : elle gagne un H <b>et</b> une charge +.</p><p>NH<sub>3</sub> (charge 0) → NH<sub>4</sub><sup>+</sup> (charge 0 + 1 = +1)</p></div>
          <div class="cle"><p><b>Demi-équation :</b> AH ⇄ A<sup>−</sup> + H<sup>+</sup> (H<sup>+</sup> du côté de la base). Seul un H change : les autres atomes restent.</p></div>
          <div class="cle"><p><b>Réaction acide-base :</b> la base d'un couple capte le proton libéré par l'acide d'un autre couple.</p></div>
          <div class="cle"><p><b>Espèce amphotère :</b> acide d'un couple et base d'un autre (H<sub>2</sub>O, HCO<sub>3</sub><sup>−</sup>, HS<sup>−</sup>). Autoprotolyse : 2 H<sub>2</sub>O → H<sub>3</sub>O<sup>+</sup> + HO<sup>−</sup>.</p></div></div>` },
      ],
      // afficher le bilan marque la page comme faite (règle des pages de manipulation)
      surOnglet(id) { if (id === 'bilan') marquer(); },
    });
    function marquer() { if (!marque) { marque = true; window.SOM.marquer({ fait: true }); } }
    const consigne = C.$('consigne'), etapes = C.$('etapes'), suite = C.$('suite'), bilanSit = C.$('bilanSit');
    C.fig.innerHTML = '<div class="tab-manip-fig"><div data-a="scene"></div><div class="tab-eqs" data-a="eqs"></div></div>';
    const zScene = C.fig.querySelector('[data-a="scene"]'), eqs = C.fig.querySelector('[data-a="eqs"]');
    let sc = null, actif = null;     // scène en cours ; partie « geste » qui reçoit les gestes de la scène

    zone.querySelectorAll('[data-sit]').forEach(b => { b.onclick = () => { sit = b.dataset.sit; nouvelle(); }; });
    C.$('mode').querySelectorAll('[data-m]').forEach(b => {
      b.onclick = () => { mode = b.dataset.m; C.$('mode').querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); nouvelle(true); };
    });
    function compteurs() {
      SITS.forEach(s => {
        const b = zone.querySelector(`[data-sit="${s.id}"]`);
        b.setAttribute('aria-selected', s.id === sit ? 'true' : 'false');
        b.classList.toggle('fait', reussites[s.id] >= 3);
        zone.querySelector(`[data-n="${s.id}"]`).textContent = `${reussites[s.id] >= 3 ? '✓ ' : ''}${Math.min(reussites[s.id], 3)}/3`;
      });
      if (SITS.every(s => reussites[s.id] >= 3)) marquer();
    }

    // une situation tirée au hasard (pas deux fois la même de suite)
    function tirer(liste, cle) {
      let x, k = 0;
      do { x = hasard(liste); } while (precedente[cle] === x && k++ < 10);
      precedente[cle] = x;
      return x;
    }
    // scène de la situation ; les gestes passent par la partie active
    function monterScene(especes, reservoir) {
      if (sc) sc.detruire();
      zScene.innerHTML = '';
      sc = TAB.scene(zScene, {
        especes, reservoir, taille: C.tel() ? 30 : 48, hauteur: () => Math.max(110, C.fig.clientHeight - (C.tel() ? 70 : 120)),
        message(h, t) {
          if (t === 'refus' && actif && actif.refus) { actif.refus(h); return; }
          C.message(h, t);
        },
        autoriser: g => (actif && actif.autoriser ? actif.autoriser(g) : (mode === 'clavier' ? 'Réponds d\'abord au clavier, dans le panneau.' : null)),
        apres: g => { if (actif && actif.apres) actif.apres(g); },
      });
      if (mode === 'clavier') sc.figer();
    }
    // partie « geste » d'une question : la figure reçoit les gestes ; montrer() fait le geste tout seul
    function partieGeste(q, regles) {
      return {
        type: 'perso', q, aide: false,
        monter(z, api) {
          z.insertAdjacentHTML('beforeend', '<p class="er-petit">Touche ou glisse le H, puis touche le doublet non liant qui le capte.</p>');
          actif = {
            refus(h) { api.erreur(h); },
            autoriser(g) { return regles.autoriser ? regles.autoriser(g) : null; },
            apres(g) {
              if (g.retour) return;
              if (regles.fini(g)) { actif = null; sc.figer(); api.reussi(); }
            },
          };
          return { montrer() { actif = null; regles.auto(); sc.figer(); } };
        },
      };
    }
    // partie « clavier » : écrire le conjugué ; une fois juste, le geste se fait tout seul dans la figure
    function partieClavier(depart, vers, q, apresJuste) {
      const p = TAB.partieFormule({ id: depart[0], n: depart[1], vers, q });
      const monter = p.monter;
      p.monter = (z, api) => {
        const api2 = Object.assign({}, api, { reussi() { apresJuste(); api.reussi(); } });
        const r = monter(z, api2);
        return { montrer() { r.montrer(); apresJuste(); } };
      };
      return p;
    }

    /* ---------- 1. Demi-équation d'un couple ---------- */
    function sitDemi() {
      const cp = tirer(TAB.COUPLES, 'demi');
      const versBase = Math.random() < .6;
      const acide = [cp.id, cp.n], base = [cp.id, cp.n - 1], dep = versBase ? acide : base;
      monterScene([{ id: dep[0], n: dep[1], role: versBase ? 'acide' : 'base' }], !versBase);
      const nomD = fam(dep[0]).etats[dep[1]].nom;
      consigne.innerHTML = versBase
        ? `${fx(acide)} (${nomD}) est un acide. ${mode === 'geste' ? 'Détache son proton H<sup>+</sup> : touche ou glisse un H acide.' : 'Écris sa base conjuguée.'}`
        : `${fx(base)} (${nomD}) est une base. ${mode === 'geste' ? 'Fais-lui capter le proton H<sup>+</sup> disponible : glisse-le sur un doublet non liant (ou touche-le, puis touche le doublet).' : 'Écris son acide conjugué.'}`;
      const auto = () => (versBase ? sc.auto(0) : sc.auto(-1, 0));
      const p1 = mode === 'geste'
        ? partieGeste(versBase ? 'Obtiens la base conjuguée.' : 'Obtiens l\'acide conjugué.', {
          autoriser: g => (versBase ? (g.type === 'deposer' ? 'Ici, on cherche la base conjuguée : le proton quitte l\'acide.' : null)
            : (g.type === 'detacher' ? `Ici, ${fx(base)} joue le rôle de la base : elle <b>capte</b> le proton H<sup>+</sup> disponible, elle ne le libère pas.` : null)),
          fini: g => (versBase ? g.type === 'detacher' : g.type === 'deposer'),
          auto,
        })
        : partieClavier(dep, versBase ? 'base' : 'acide', `${versBase ? 'Base conjuguée' : 'Acide conjugué'} de ${fx(dep)} (formule et charge) :`, () => { if (!sc.jeton && sc.nH(0) === dep[1]) auto(); });
      // la demi-équation : où placer H⁺ ?
      const p2 = { type: 'choix', q: 'Choisis la demi-équation du couple :', colonne: true,
        options: melanger([o('ok', `${fx(acide)} ⇄ ${fx(base)} + H<sup>+</sup>`), o('cote', `${fx(acide)} + H<sup>+</sup> ⇄ ${fx(base)}`), o('inv', `${fx(base)} ⇄ ${fx(acide)} + H<sup>+</sup>`)]),
        melanger: false, bonne: 'ok',
        indices: {
          cote: `H<sup>+</sup> est du mauvais côté : l'acide ${fx(acide)} <b>libère</b> H<sup>+</sup>, qui apparaît donc du côté de la base, avec ${fx(base)}. Compte les H et les charges des deux côtés : ils doivent être les mêmes.`,
          inv: `C'est la base ${fx(base)} qui est écrite à gauche : elle ne libère pas de H<sup>+</sup>. On écrit AH ⇄ A<sup>−</sup> + H<sup>+</sup> : l'acide d'un côté, sa base et H<sup>+</sup> de l'autre.`,
        },
        solution: `<p>${TAB.demi(acide[0], acide[1])}</p>` };
      return { parties: [p1, p2], fin() { eqs.innerHTML = `<div>${TAB.demi(acide[0], acide[1])}</div><div class="er-petit">couple ${TAB.couple(acide[0], acide[1])}</div>`; } };
    }

    // équation d'une réaction (méthode 1 : H entouré et flèche) et méthode 2 (couples l'un sous l'autre)
    function ecrireReaction(gauche, droite, iA) {
      eqs.innerHTML = '';
      const d = TAB.reaction(eqs, gauche, droite, iA, { m2: true, auto: gauche[0] === 'eau' && droite[0] === 'eau' });
      while (d.firstChild) eqs.appendChild(d.firstChild);
      d.remove();
    }

    /* ---------- 2. Réaction entre deux couples ---------- */
    function sitReac() {
      const [a, b] = tirer(REACTIONS, 'reac');
      const iA = Math.random() < .5 ? 0 : 1, iB = 1 - iA;
      const L = iA === 0 ? [a, b] : [b, a];
      monterScene(L.map((x, k) => ({ id: x[0], n: x[1], role: k === iA ? 'acide' : 'base' })), false);
      consigne.innerHTML = `${fx(L[0])} réagit avec ${fx(L[1])}. ${mode === 'geste' ? 'Fais passer le proton H<sup>+</sup> de l\'acide à la base : glisse le H acide sur le doublet non liant de la base (ou touche le H, puis le doublet).' : 'Trouve l\'acide, puis écris les produits.'}`;
      const auto = () => sc.auto(iA, iB);
      const fin = () => ecrireReaction(L[0], L[1], iA);
      let parties;
      if (mode === 'geste') {
        parties = [partieGeste('Fais passer le proton de l\'acide à la base.', {
          autoriser(g) {
            if (g.type === 'detacher' && g.i !== iA) return `${fx(L[g.i])} est ici la base : c'est elle qui capte le proton, avec un doublet non liant. Cherche l'acide, l'espèce qui le libère.`;
            if (g.type === 'deposer' && g.i !== iB) return 'Le proton passe sur l\'autre espèce : la base, qui le capte avec un doublet non liant.';
            return null;
          },
          fini: g => g.type === 'deposer' && g.i === iB,
          auto,
        })];
      } else {
        const pb = [b[0], b[1] + 1];
        let fait = 0;
        const animer = () => { if (++fait === 2) auto(); };
        parties = [
          { type: 'choix', q: 'Quel réactif est l\'acide (celui qui libère H<sup>+</sup>) ?', melanger: false, options: [o('0', fx(L[0])), o('1', fx(L[1]))], bonne: String(iA),
            indice: `L'acide possède un H<sup>+</sup> de plus que sa base conjuguée ; la base capte H<sup>+</sup> avec un doublet non liant. ${fx(b)} est la base du couple ${TAB.couple(pb[0], pb[1])}.` },
          partieClavier(a, 'base', `Produit formé par l'acide ${fx(a)} (sa base conjuguée) :`, animer),
          partieClavier(b, 'acide', `Produit formé par la base ${fx(b)} (son acide conjugué) :`, animer),
        ];
      }
      return { parties, fin };
    }

    /* ---------- 3. Espèce amphotère ---------- */
    function sitAmph() {
      const x = tirer(AMPHO, 'amph');
      const deux = x.role === 'deux';
      const nomA = fam(x.a[0]).etats[x.a[1]].nom;
      monterScene([{ id: x.a[0], n: x.a[1] }, { id: x.p[0], n: x.p[1] }], false);
      const iA = x.role === 'acide' ? 0 : 1;        // espèce qui libère le proton (pour « deux », l'une ou l'autre)
      consigne.innerHTML = deux
        ? `${fx(x.a)} (${nomA}) est amphotère : elle peut réagir avec elle-même. ${mode === 'geste' ? 'Fais passer un proton d\'une espèce à l\'autre.' : ''}`
        : `${fx(x.a)} (${nomA}) est amphotère. Face à ${fx(x.p)}, donne-t-elle ou capte-t-elle le proton H<sup>+</sup> ? ${mode === 'geste' ? 'Fais passer le H<sup>+</sup> dans le bon sens.' : ''}`;
      let sens = null;     // espèce qui a libéré le proton (geste)
      const fin = () => ecrireReaction(x.a, x.p, sens == null ? iA : sens);
      const role = {
        type: 'choix', q: `Dans cette réaction, ${fx(x.a)} joue le rôle :`, colonne: true, melanger: false,
        options: [o('acide', 'd\'un acide : elle libère H<sup>+</sup>'), o('base', 'd\'une base : elle capte H<sup>+</sup>'), o('deux', 'des deux : une espèce libère H<sup>+</sup>, l\'autre le capte')],
        bonne: x.role,
        indices: {
          acide: deux ? 'Il y a deux espèces identiques : l\'une libère le proton, l\'autre le capte.' : `Face à l'acide ${fx(x.p)}, ${fx(x.a)} capte le proton : c'est une base.`,
          base: deux ? 'Il y a deux espèces identiques : l\'une libère le proton, l\'autre le capte.' : `Face à la base ${fx(x.p)}, ${fx(x.a)} libère un proton : c'est un acide.`,
          deux: `Une seule espèce ${fx(x.a)} réagit ici, avec ${fx(x.p)} : elle joue un seul rôle dans cette réaction.`,
        },
        solution: deux ? `<p>${fx(x.a)} est à la fois l'acide et la base : c'est une espèce amphotère${x.a[0] === 'eau' ? ' (autoprotolyse de l\'eau)' : ''}.</p>`
          : `<p>${fx(x.a)} est ${x.role === 'acide' ? 'l\'acide' : 'la base'} du couple ${x.role === 'acide' ? TAB.couple(x.a[0], x.a[1]) : TAB.couple(x.a[0], x.a[1] + 1)} ; avec un autre partenaire, elle serait ${x.role === 'acide' ? 'la base' : 'l\'acide'} de l'autre couple.</p>`,
      };
      let parties;
      if (mode === 'geste') {
        parties = [partieGeste('Fais passer le proton dans le bon sens.', {
          autoriser(g) {
            if (deux) return null;
            if (g.type === 'detacher' && g.i !== iA) return iA === 1
              ? `${fx(x.p)} est un acide : c'est lui qui libère le proton. Ici, ${fx(x.a)} joue le rôle de base et le capte.`
              : `${fx(x.p)} est une base : elle capte le proton. Ici, c'est ${fx(x.a)} qui joue le rôle d'acide et le libère.`;
            if (g.type === 'deposer' && g.i === iA) return 'Le proton passe sur l\'autre espèce, qui le capte avec un doublet non liant.';
            return null;
          },
          fini(g) { if (g.type === 'detacher') sens = g.i; return g.type === 'deposer' && g.i !== sens; },
          auto() { sens = iA; sc.auto(iA, 1 - iA); },
        }), role];
      } else {
        const animer = () => { sens = iA; sc.auto(iA, 1 - iA); };
        parties = deux
          ? [role, TAB.partieFormule({ id: x.a[0], n: x.a[1], vers: 'base', q: `L'espèce qui libère H<sup>+</sup> devient sa base conjuguée : écris-la.` }),
            partieClavier(x.a, 'acide', 'L\'espèce qui capte H<sup>+</sup> devient son acide conjugué : écris-le.', animer)]
          : [role, partieClavier(x.a, x.role === 'acide' ? 'base' : 'acide', `Ce que devient ${fx(x.a)} dans cette réaction (${x.role === 'acide' ? 'sa base conjuguée' : 'son acide conjugué'}) :`, animer)];
      }
      return { parties, fin };
    }

    /* ---------- Une situation : étapes dans le panneau ---------- */
    function nouvelle(garderSit) {
      void garderSit;
      actif = null;
      C.message('');
      etapes.innerHTML = ''; suite.innerHTML = ''; bilanSit.innerHTML = ''; eqs.innerHTML = '';
      compteurs();
      C.onglet('situation');
      const s = sit === 'demi' ? sitDemi() : sit === 'reac' ? sitReac() : sitAmph();
      TAB.question(etapes, { parties: s.parties }, {
        fin(points) {
          actif = null;
          sc.figer();
          s.fin();
          if (points > 0) reussites[sit]++;
          compteurs();
          bilanSit.innerHTML = points > 0
            ? `<div class="callout-success er-retour"><p><b class="er-ok">Situation réussie.</b> ${reussites[sit] >= 3 ? 'Les trois réussites de cet onglet sont faites : essaie les autres situations.' : `Encore ${3 - reussites[sit]} pour cet onglet.`}</p></div>`
            : '<div class="callout er-retour"><p>La réponse a été affichée : essaie une autre situation.</p></div>';
          suite.innerHTML = '<button type="button" class="btn-primary" data-a="nouv">Situation suivante →</button>';
          suite.querySelector('button').onclick = () => nouvelle();
          setTimeout(() => suite.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80);
        },
      }, 'cours');
      suite.innerHTML = '<button type="button" class="btn-small" data-a="autre">↺ Une autre situation</button>';
      suite.querySelector('button').onclick = () => nouvelle();
      if (mode === 'clavier') sc.figer();
    }
    nouvelle();
    return { nouvelle };
  }

  Object.assign(TAB, { cadre, manip, REACTIONS, AMPHO });
})();
